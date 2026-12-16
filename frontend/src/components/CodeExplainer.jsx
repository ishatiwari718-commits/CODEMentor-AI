
import { useState } from "react";
import "./CodeExplainer.css";

const API_URL = "http://localhost:5000/api/ai/generate";

const LANGUAGES = [
  "Python",
  "JavaScript",
  "Java",
  "C++",
  "TypeScript",
  "React",
  "Node.js",
  "SQL",
  "HTML",
  "CSS",
];

export default function CodeExplainer() {
  const [language, setLanguage] = useState("Python");
  const [sourceCode, setSourceCode] = useState("");
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Connect activities with Dashboard
  const sendActivity = (detail) => {
    window.dispatchEvent(
      new CustomEvent("codementor:activity", {
        detail,
      })
    );
  };

  const explainCode = async () => {
    if (!sourceCode.trim()) {
      setError("Please paste your code first.");
      return;
    }

    setLoading(true);
    setError("");
    setExplanation("");

    const controller = new AbortController();

    const timeout = setTimeout(
      () => controller.abort(),
      600000
    );

    const prompt = `
You are an expert programming teacher.

Explain the following ${language} code in simple beginner-friendly English.

Follow this structure:

1. CODE OVERVIEW
2. LINE-BY-LINE EXPLANATION
3. FUNCTIONS AND VARIABLES
4. EXECUTION FLOW
5. TIME COMPLEXITY
6. SPACE COMPLEXITY
7. POSSIBLE IMPROVEMENTS

Use headings, bullet points and simple examples.
Do not execute the code.
Do not generate a replacement program.

CODE TO EXPLAIN:

${sourceCode}
`;

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/plain",
        },
        body: JSON.stringify({
          prompt,
          language,
          mode: "explain",
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorText = await response.text();

        let message = errorText;

        try {
          const errorData = JSON.parse(errorText);

          message =
            errorData.message ||
            errorData.error ||
            errorText;
        } catch {
          // Backend may return plain-text errors.
        }

        throw new Error(
          message || "Explanation failed."
        );
      }

      if (!response.body) {
        throw new Error(
          "AI streaming is not available."
        );
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let fullExplanation = "";

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) break;

          const chunk = decoder.decode(value, {
            stream: true,
          });

          fullExplanation += chunk;

          setExplanation(fullExplanation);
        }

        fullExplanation += decoder.decode();
      } finally {
        reader.releaseLock();
      }

      if (!fullExplanation.trim()) {
        throw new Error(
          "AI returned an empty explanation."
        );
      }

      setExplanation(fullExplanation.trim());

      // Successful explanation: Dashboard + Bell
      sendActivity({
        type: "explain",
        title: "Code Explained Successfully",
        message: `${language} code explanation completed successfully.`,
      });

    } catch (err) {
      let errorMessage;

      if (err.name === "AbortError") {
        errorMessage =
          "AI response timed out. Please try again.";
      } else if (err.message === "Failed to fetch") {
        errorMessage =
          "Backend server is not reachable.";
      } else {
        errorMessage =
          err.message || "Something went wrong.";
      }

      setError(errorMessage);

      // Error notification
      sendActivity({
        type: "error",
        title: "Code Explanation Failed",
        message: errorMessage,
      });

    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };

  const clearWorkspace = () => {
    setSourceCode("");
    setExplanation("");
    setError("");
  };

  const copyExplanation = async () => {
    if (!explanation) return;

    try {
      await navigator.clipboard.writeText(explanation);

      // Avoid browser alert; show inline feedback
      setError("");
      sendActivity({
        type: "copy",
        title: "Explanation Copied",
        message: "AI explanation copied to clipboard.",
      });
    } catch {
      setError("Unable to copy explanation.");
    }
  };

  return (
    <div className="code-explainer">
      <div className="explainer-heading">
        <div>
          <span className="eyebrow">
            AI LEARNING STUDIO
          </span>

          <h1>
            Code <span>Explainer</span> ✦
          </h1>

          <p>
            Understand complex code with simple AI-powered
            explanations.
          </p>
        </div>

        <div className="explainer-status">
          <span className="status-dot"></span>
          AI Connected
        </div>
      </div>

      <div className="explainer-grid">
        <section className="explainer-input-panel">
          <div className="explainer-panel-heading">
            <div>
              <h2>Paste Your Code</h2>
              <p>Enter the code you want AI to explain.</p>
            </div>

            <span>✧</span>
          </div>

          <label htmlFor="explainer-language">
            Programming Language
          </label>

          <select
            id="explainer-language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            disabled={loading}
          >
            {LANGUAGES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <label htmlFor="source-code">
            Your Code
          </label>

          <textarea
            id="source-code"
            value={sourceCode}
            onChange={(e) => {
              setSourceCode(e.target.value);
              setError("");
            }}
            placeholder="Paste your code here..."
            rows={15}
            disabled={loading}
          />

          <div className="explainer-input-footer">
            <span>{sourceCode.length} characters</span>

            <button
              type="button"
              onClick={clearWorkspace}
              disabled={loading}
            >
              Clear
            </button>
          </div>

          {error && (
            <div className="explainer-error" role="alert">
              ⚠ {error}
            </div>
          )}

          <button
            className="explain-button"
            type="button"
            onClick={explainCode}
            disabled={loading || !sourceCode.trim()}
          >
            {loading ? (
              <>
                <span className="explainer-loader"></span>
                Analyzing Code...
              </>
            ) : (
              <>✦ Explain My Code →</>
            )}
          </button>

          <p className="explainer-note">
            Powered by your local Ollama AI model.
          </p>
        </section>

        <section className="explainer-output-panel">
          <div className="explainer-output-heading">
            <div>
              <h2>AI Explanation</h2>
              <p>Your code analysis will appear here.</p>
            </div>

            <button
              type="button"
              onClick={copyExplanation}
              disabled={!explanation}
            >
              Copy Explanation
            </button>
          </div>

          <div className="explanation-result">
            {explanation ? (
              <pre className="explanation-text">
                {explanation}
              </pre>
            ) : loading ? (
              <div className="explainer-empty">
                <span className="explainer-loader big"></span>

                <h3>AI is analyzing your code</h3>

                <p>Waiting for the first response...</p>
              </div>
            ) : (
              <div className="explainer-empty">
                <div className="explainer-code-icon">
                  {"</>"}
                </div>

                <h3>Ready to explain</h3>

                <p>
                  Paste your code and click Explain My Code.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
