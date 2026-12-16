
import { useState } from "react";
import {
  Bug,
  Sparkles,
  Copy,
  Trash2,
  Loader2,
  Check,
  AlertCircle,
  ShieldCheck,
  Download,
} from "lucide-react";

import "./SmartTools.css";

const API_URL = "http://localhost:5000/api/ai/generate";

const languages = [
  "Python",
  "JavaScript",
  "Java",
  "C++",
  "TypeScript",
  "React",
  "Node.js",
  "HTML",
  "CSS",
  "SQL",
];

const toolConfig = {
  bug: {
    title: "AI Bug Detector",
    subtitle: "Find coding errors and get intelligent solutions.",
    button: "Detect Bugs",
    loading: "Detecting Bugs...",
    heading: "Bug Analysis Report",
    activityType: "bug",
    successTitle: "Bug Detection Completed",
    instruction: `
You are CODEMentor AI, an expert software debugging engineer.

Analyze the supplied source code carefully.

Provide these sections:
1. CODE SUMMARY
2. BUGS AND ERRORS FOUND
3. ERROR TYPE (Syntax, Runtime, Logical or Security)
4. EXACT ERROR LOCATION
5. WHY THE ERROR OCCURS
6. HOW TO FIX EACH ERROR
7. CORRECTED COMPLETE CODE
8. PREVENTION TIPS

If no bugs are found, clearly state that.
Be accurate and beginner-friendly.
Never claim that you executed the code.
Never return only a tagline or footer.
`,
  },

  optimize: {
    title: "AI Code Optimizer",
    subtitle: "Improve code quality, readability and performance.",
    button: "Optimize Code",
    loading: "Optimizing Code...",
    heading: "Optimization Report",
    activityType: "optimize",
    successTitle: "Code Optimization Completed",
    instruction: `
You are a senior software optimization engineer.

Analyze and improve the supplied code.

Provide:
1. ORIGINAL CODE ANALYSIS
2. PERFORMANCE ISSUES
3. CODE QUALITY ISSUES
4. OPTIMIZATION STRATEGY
5. OPTIMIZED COMPLETE CODE
6. TIME AND SPACE COMPLEXITY where applicable
7. IMPROVEMENTS MADE

Preserve the original functionality.
Explain changes in beginner-friendly language.
Never claim that you executed the code.
Never return only a tagline or footer.
`,
  },

  practice: {
    title: "AI Practice Questions",
    subtitle: "Generate coding questions to improve your skills.",
    button: "Generate Questions",
    loading: "Generating Questions...",
    heading: "Practice Questions",
    activityType: "practice",
    successTitle: "Practice Questions Generated",
    instruction: `
You are a professional programming instructor.

Generate 10 useful programming practice questions for the supplied topic.

Include:
1. 3 Beginner Questions
2. 4 Intermediate Questions
3. 3 Advanced Questions
4. Clear problem statements
5. Sample input and output
6. Important concepts tested
7. Answers and explanations in a separate section

Use beginner-friendly explanations.
Never return only a tagline or footer.
`,
  },
};

export default function SmartTools({ mode = "bug" }) {
  const config = toolConfig[mode] || toolConfig.bug;

  const [language, setLanguage] = useState("Python");
  const [content, setContent] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Dashboard notification integration
  const sendActivity = (detail) => {
    window.dispatchEvent(
      new CustomEvent("codementor:activity", {
        detail,
      })
    );
  };

  const generate = async () => {
    if (!content.trim()) {
      setError(
        mode === "practice"
          ? "Please enter a programming topic first."
          : "Please paste your code first."
      );
      return;
    }

    setLoading(true);
    setError("");
    setResult("");
    setCopied(false);

    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 900000);

    try {
      const prompt = `
${config.instruction}

Programming Language: ${language}

User Input:
${content}

IMPORTANT:
Return the complete requested response.
Do not return a short acknowledgment.
Do not return only a footer or model name.
`;

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/plain",
        },
        body: JSON.stringify({
          prompt,
          language,
          mode,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorText = await response.text();

        let message = errorText;

        try {
          const errorData = JSON.parse(errorText);
          message =
            errorData?.message ||
            errorData?.error ||
            errorText;
        } catch {
          // Backend may return plain-text errors.
        }

        throw new Error(
          message || `AI request failed (${response.status}).`
        );
      }

      if (!response.body) {
        throw new Error("AI streaming is not available.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let fullResult = "";

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) break;

          const chunk = decoder.decode(value, {
            stream: true,
          });

          fullResult += chunk;
          setResult(fullResult);
        }

        fullResult += decoder.decode();
      } finally {
        reader.releaseLock();
      }

      if (!fullResult.trim()) {
        throw new Error("AI returned an empty response.");
      }

      setResult(fullResult.trim());

      // Successful operation: update Dashboard and Bell
      sendActivity({
        type: config.activityType,
        title: config.successTitle,
        message: `${config.title} completed successfully for ${language}.`,
      });

    } catch (err) {
      let errorMessage;

      if (err.name === "AbortError") {
        errorMessage =
          "Request timed out after 15 minutes. Please try a shorter prompt.";
      } else if (err.message === "Failed to fetch") {
        errorMessage =
          "Backend server is not reachable. Check that backend and Ollama are running.";
      } else {
        errorMessage =
          err.message || "Unable to connect to AI server.";
      }

      setError(errorMessage);

      // Error notification
      sendActivity({
        type: "error",
        title: `${config.title} Failed`,
        message: errorMessage,
      });

    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };

  const copyResult = async () => {
    if (!result) return;

    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy result.");
    }
  };

  const downloadResult = () => {
    if (!result) return;

    const blob = new Blob([result], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${mode}-report.txt`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const clearWorkspace = () => {
    setContent("");
    setResult("");
    setError("");
    setCopied(false);
  };

  return (
    <div className="smart-tools-workspace">
      <div className="smart-tools-heading">
        <div className="smart-tools-icon">
          {mode === "bug" ? (
            <Bug size={25} />
          ) : (
            <Sparkles size={25} />
          )}
        </div>

        <div>
          <h2>{config.title}</h2>
          <p>{config.subtitle}</p>
        </div>
      </div>

      <div className="smart-tools-grid">
        <section className="smart-tools-panel">
          <div className="smart-tools-panel-header">
            <div>
              <h3>
                {mode === "practice"
                  ? "Programming Topic"
                  : "Source Code"}
              </h3>

              <p>
                {mode === "practice"
                  ? "Enter a topic to generate questions"
                  : "Paste your code to analyze"}
              </p>
            </div>

            <button
              type="button"
              onClick={clearWorkspace}
              className="smart-tools-clear"
              disabled={loading}
            >
              <Trash2 size={15} />
              Clear
            </button>
          </div>

          <label htmlFor="smart-language">
            Programming Language
          </label>

          <select
            id="smart-language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            disabled={loading}
          >
            {languages.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <label htmlFor="smart-code">
            {mode === "practice" ? "Topic / Concept" : "Your Code"}
          </label>

          <textarea
            id="smart-code"
            className="smart-tools-input"
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setError("");
            }}
            placeholder={
              mode === "practice"
                ? "Example: Python loops, functions, arrays..."
                : "Paste your code here..."
            }
            spellCheck="false"
            disabled={loading}
          />

          <button
            type="button"
            className="smart-tools-generate"
            onClick={generate}
            disabled={loading || !content.trim()}
          >
            {loading ? (
              <>
                <Loader2
                  className="smart-tools-spin"
                  size={18}
                />
                {config.loading}
              </>
            ) : (
              <>
                <Sparkles size={18} />
                {config.button}
              </>
            )}
          </button>

          {error && (
            <div className="smart-tools-error" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}
        </section>

        <section className="smart-tools-panel">
          <div className="smart-tools-panel-header">
            <div>
              <h3>{config.heading}</h3>
              <p>Powered by CODEMentor AI</p>
            </div>

            <div className="smart-tools-actions">
              <button
                type="button"
                className="smart-tools-copy"
                onClick={copyResult}
                disabled={!result}
              >
                {copied ? (
                  <Check size={15} />
                ) : (
                  <Copy size={15} />
                )}
                {copied ? "Copied" : "Copy"}
              </button>

              <button
                type="button"
                className="smart-tools-copy"
                onClick={downloadResult}
                disabled={!result}
                title="Download report"
              >
                <Download size={15} />
              </button>
            </div>
          </div>

          <div className="smart-tools-output">
            {result ? (
              <div className="smart-tools-result">
                <pre>{result}</pre>

                <p className="smart-tools-footer">
                  Generated by CODEMentor AI using Qwen 2.5 Coder.
                </p>
              </div>
            ) : loading ? (
              <div className="smart-tools-empty">
                <Loader2
                  className="smart-tools-spin"
                  size={35}
                />

                <h3>AI is working...</h3>
                <p>Waiting for the first response...</p>
              </div>
            ) : (
              <div className="smart-tools-empty">
                <ShieldCheck size={38} />

                <h3>Ready to Analyze</h3>

                <p>
                  Enter your code or topic and click the button
                  to receive an AI-generated report.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
