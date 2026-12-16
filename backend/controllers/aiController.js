
const { generateCodeStream } = require("../services/ollamaService");

const generateAI = async (req, res) => {
  try {
    const { prompt, language, mode } = req.body;

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid coding prompt.",
      });
    }

    res.status(200);
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    if (typeof res.flushHeaders === "function") {
      res.flushHeaders();
    }

    const stream = await generateCodeStream({
      prompt: prompt.trim(),
      language: language || "Python",
      mode: mode || "generate",
    });

    for await (const chunk of stream) {
      if (res.destroyed || res.writableEnded) {
        break;
      }

      const text = chunk?.response || "";

      if (text) {
        res.write(text);
      }

      if (chunk?.done) {
        break;
      }
    }

    if (!res.destroyed && !res.writableEnded) {
      res.end();
    }
  } catch (error) {
    console.error("AI Streaming Error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "AI generation failed.",
        error: error.message,
      });
    }

    if (!res.destroyed && !res.writableEnded) {
      res.end();
    }
  }
};

module.exports = { generateAI };
