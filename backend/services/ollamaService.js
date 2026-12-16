
const OLLAMA_URL =
  process.env.OLLAMA_URL || "http://127.0.0.1:11434";

const OLLAMA_MODEL =
  process.env.OLLAMA_MODEL || "qwen2.5-coder:3b";

// Detect requested word count
function getWordLimit(prompt = "") {
  const match = prompt.match(
    /(?:in|within|under|around|approximately)?\s*(\d+)\s+words?/i
  );

  return match ? Number(match[1]) : null;
}

// Detect requested line count
function getLineLimit(prompt = "") {
  const match = prompt.match(
    /(?:in|within)?\s*(\d+)\s+lines?/i
  );

  return match ? Number(match[1]) : null;
}

// Calculate output token limit
function getMaxTokens(prompt, mode) {
  const words = getWordLimit(prompt);
  const lines = getLineLimit(prompt);

  if (words) {
    return Math.min(
      2048,
      Math.max(120, Math.ceil(words * 2.2) + 50)
    );
  }

  if (lines) {
    return Math.min(1024, Math.max(80, lines * 45));
  }

  if (mode === "generate") return 4096;
  if (mode === "practice") return 1500;

  return 1200;
}

// AI modes
const modeInstructions = {
  generate: `
You are a professional programming assistant.
Generate correct, complete and clean code.
Use Markdown code blocks.
Explain code only when requested.
`,

  explain: `
You are a friendly AI tutor like ChatGPT.
Explain concepts clearly and naturally.
Use simple beginner-friendly language.
Give relevant details without unnecessary information.
`,

  bug: `
You are an expert debugging assistant.
Find the actual error.
Explain its cause and provide corrected code.
`,

  optimize: `
You are an expert code optimization assistant.
Improve performance, readability and maintainability.
Preserve the original functionality.
`,

  practice: `
You are a programming practice coach.
Follow the requested number and difficulty of questions.
`,

};

// Build final prompt
function buildPrompt({ prompt, language, mode, wordLimit, lineLimit }) {
  const instructions =
    modeInstructions[mode] || modeInstructions.generate;

  let lengthInstruction = `
RESPONSE STYLE:
- Respond naturally like ChatGPT.
- Understand what the user actually wants.
- Short question = short and direct answer.
- Detailed question = detailed explanation.
- Follow requested lines, sentences or format.
- Avoid unnecessary headings and examples.
- Do not add filler or repeat information.
- Use simple language when appropriate.
- Do not add code unless requested or necessary.
`;

  if (wordLimit) {
    lengthInstruction += `
WORD COUNT:
The user requested approximately ${wordLimit} words.
Target: ${Math.floor(wordLimit * 0.9)} to ${Math.ceil(wordLimit * 1.1)} words.
Do not give a very short answer.
Cover the important points naturally.
Avoid unnecessary content.
`;
  }

  if (lineLimit) {
    lengthInstruction += `
LINE COUNT:
The user requested ${lineLimit} lines.
Keep the answer within approximately ${lineLimit} lines.
Do not add unnecessary paragraphs.
`;
  }

  return `
You are CODEMentor AI, an intelligent and helpful assistant.

Your response quality and conversational style should resemble ChatGPT.

MODE:
${mode}

PROGRAMMING LANGUAGE:
${language || "Not specified"}

TASK:
${instructions}

${lengthInstruction}

IMPORTANT:
- Answer the user's actual question.
- Be accurate and clear.
- Do not invent information.
- Use headings only when they improve readability.
- Respect the requested response length.
- Never add unrelated conclusions.
- Make the answer easy to understand.

USER REQUEST:
${prompt}

Now provide the best possible response.
`;
}

// Stream response from Ollama
async function* generateCodeStream({
  prompt,
  language = "Python",
  mode = "generate",
}) {
  if (!prompt || !prompt.trim()) {
    throw new Error("Prompt is required.");
  }

  const wordLimit = getWordLimit(prompt);
  const lineLimit = getLineLimit(prompt);

  const finalPrompt = buildPrompt({
    prompt: prompt.trim(),
    language,
    mode,
    wordLimit,
    lineLimit,
  });

  const response = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt: finalPrompt,
      stream: true,
      keep_alive: "30m",
      options: {
        temperature: 0.3,
        top_k: 30,
        top_p: 0.85,
        num_predict: getMaxTokens(prompt, mode),
        num_ctx: 4096,
      },
    }),
    signal: AbortSignal.timeout(600000),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Ollama error (${response.status}): ${errorText}`
    );
  }

  if (!response.body) {
    throw new Error("Ollama did not return a response stream.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (!line.trim()) continue;

        const data = JSON.parse(line);

        if (data.error) {
          throw new Error(data.error);
        }

        yield data;

        if (data.done) return;
      }
    }

    if (buffer.trim()) {
      const data = JSON.parse(buffer);

      if (data.error) {
        throw new Error(data.error);
      }

      yield data;
    }
  } finally {
    reader.releaseLock();
  }
}

// Non-streaming helper
async function generateCode(options) {
  let result = "";

  for await (const chunk of generateCodeStream(options)) {
    result += chunk.response || "";
  }

  return result;
}

module.exports = {
  generateCodeStream,
  generateCode,
  buildPrompt,
  getWordLimit,
  getLineLimit,
};
