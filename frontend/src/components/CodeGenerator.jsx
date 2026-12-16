
import { useState, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import "./CodeGenerator.css";

const API_URL = "http://localhost:5000/api/ai/generate";

const LANGUAGES = [
  "JavaScript",
  "Python",
  "Java",
  "C++",
  "TypeScript",
  "HTML",
  "CSS",
  "React",
  "Node.js",
  "SQL",
];

const EXAMPLES = [
  "Create a secure JWT authentication system",
  "Build a responsive React dashboard",
  "Implement a binary search algorithm",
  "Explain HTML in 200 words with its features and uses",
];

// Automatically detect the user's requested AI mode
function detectMode(text) {
  const value = text.toLowerCase();

  if (
    /\b(explain|describe|what is|define|meaning|how does|how do)\b/.test(value)
  ) {
    return "explain";
  }

  if (
    /\b(debug|fix|find error|find bug|troubleshoot)\b/.test(value)
  ) {
    return "bug";
  }

  if (
    /\b(optimize|optimise|improve performance|refactor)\b/.test(value)
  ) {
    return "optimize";
  }

  if (
    /\b(practice questions|quiz|test me|give me questions)\b/.test(value)
  ) {
    return "practice";
  }

  return "generate";
}

// Extract text from React elements for copying code blocks
function getPlainText(node) {
  if (
    node === null ||
    node === undefined ||
    typeof node === "boolean"
  ) {
    return "";
  }

  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(getPlainText).join("");
  }

  if (node.props?.children !== undefined) {
    return getPlainText(node.props.children);
  }

  return "";
}

export default function CodeGenerator() {
  const [prompt, setPrompt] = useState("");
  const [language, setLanguage] = useState("JavaScript");
  const [code, setCode] = useState("");
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const abortRef = useRef(null);

  const sendActivity = (detail) => {
    window.dispatchEvent(
      new CustomEvent("codementor:activity", { detail })
    );
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();

      if (!loading) {
        generateCode();
      }
    }
  };

  const generateCode = async () => {
    if (loading) return;

    const cleanPrompt = prompt.trim();

    if (!cleanPrompt) {
      setError("Please enter your instructions.");
      return;
    }

    if (cleanPrompt.length < 10) {
      setError("Please provide a more detailed requirement.");
      return;
    }

    setLoading(true);
    setError("");
    setCode("");
    setExplanation("");
    setCopied(false);

    const controller = new AbortController();
    abortRef.current = controller;

    const timeoutId = setTimeout(
      () => controller.abort(),
      900000
    );

    // Detect the appropriate AI mode
    const selectedMode = detectMode(cleanPrompt);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/plain",
        },
        body: JSON.stringify({
          prompt: cleanPrompt,
          language,
          mode: selectedMode,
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
          // Keep original error text
        }

        throw new Error(
          message || `Request failed: ${response.status}`
        );
      }

      if (!response.body) {
        throw new Error("Streaming response is unavailable.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let fullResponse = "";

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) break;

          const chunk = decoder.decode(value, {
            stream: true,
          });

          if (chunk) {
            fullResponse += chunk;
            setCode((previous) => previous + chunk);
          }
        }

        const remaining = decoder.decode();

        if (remaining) {
          fullResponse += remaining;
          setCode((previous) => previous + remaining);
        }
      } finally {
        reader.releaseLock();
      }

      if (!fullResponse.trim()) {
        throw new Error("AI returned an empty response.");
      }

      setExplanation(
        `Response generated successfully in ${selectedMode} mode.`
      );

      sendActivity({
        type: "generate",
        title: "AI Response Generated",
        message: `${language} response generated successfully.`,
      });
    } catch (err) {
      const errorMessage =
        err.name === "AbortError"
          ? "AI response timed out. Please try again."
          : err.message === "Failed to fetch"
          ? "Backend connection failed. Please check your backend server."
          : err.message || "Something went wrong.";

      setError(errorMessage);

      sendActivity({
        type: "error",
        title: "AI Generation Failed",
        message: errorMessage,
      });
    } finally {
      clearTimeout(timeoutId);
      abortRef.current = null;
      setLoading(false);
    }
  };

  const copyResponse = async () => {
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);

      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Unable to copy response.");
    }
  };

  const downloadResponse = () => {
    if (!code) return;

    const blob = new Blob([code], {
      type: "text/markdown;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "codementor-ai-response.md";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const printResponse = () => {
    if (!code) return;
    window.print();
  };

  const clearWorkspace = () => {
    if (loading) return;

    setPrompt("");
    setCode("");
    setExplanation("");
    setError("");
    setCopied(false);
  };

  // Markdown rendering and individual code block copying
  const markdownComponents = {
    pre({ children }) {
      const child = Array.isArray(children)
        ? children[0]
        : children;

      const className = child?.props?.className || "";

      const languageName =
        className
          .replace("language-", "")
          .replace("hljs", "")
          .trim() || "code";

      const codeText = getPlainText(
        child?.props?.children ?? children
      );

      const copyBlock = async () => {
        try {
          await navigator.clipboard.writeText(codeText);
        } catch {
          setError("Unable to copy this code block.");
        }
      };

      return (
        <div className="markdown-code-wrap">
          <div className="markdown-code-toolbar">
            <span>{languageName}</span>

            <button type="button" onClick={copyBlock}>
              ▢ Copy code
            </button>
          </div>

          <pre className="markdown-code-block">
            {children}
          </pre>
        </div>
      );
    },

    code({ className, children, ...props }) {
      return (
        <code className={className || ""} {...props}>
          {children}
        </code>
      );
    },
  };

  return (
    <div className="code-generator">
      <div className="generator-heading">
        <div>
          <span className="eyebrow">
            AI DEVELOPMENT STUDIO
          </span>

          <h1>
            AI Code Generator <span>✦</span>
          </h1>

          <p>
            Transform your ideas into clean, intelligent and
            production-ready code.
          </p>
        </div>

        <div className="ai-status">
          <span className="status-dot"></span>
          AI Workspace
        </div>
      </div>

      <div className="generator-layout">
        <section className="generator-panel">
          <div className="panel-heading">
            <div>
              <h2>Describe your idea</h2>
              <p>Tell AI what you want to build.</p>
            </div>

            <span className="sparkle">✧</span>
          </div>

          <label htmlFor="language">
            Programming Language
          </label>

          <select
            id="language"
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

          <label htmlFor="prompt">
            Your Instructions
          </label>

          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => {
              setPrompt(e.target.value);
              setError("");
            }}
            onKeyDown={handleKeyDown}
            placeholder="Example: Explain HTML in 200 words..."
            rows={9}
            maxLength={5000}
            disabled={loading}
          />

          <div className="prompt-footer">
            <span>
              {prompt.length}/5000 characters
            </span>

            <button
              type="button"
              className="clear-btn"
              onClick={clearWorkspace}
              disabled={loading}
            >
              Clear workspace
            </button>
          </div>

          <div className="examples-section">
            <h3>Try these prompts</h3>

            <div className="example-list">
              {EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => {
                    setPrompt(example);
                    setError("");
                  }}
                  disabled={loading}
                >
                  + {example}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="generator-error" role="alert">
              ⚠ {error}
            </div>
          )}

          <button
            type="button"
            className="generate-btn"
            onClick={generateCode}
            disabled={loading || !prompt.trim()}
          >
            {loading ? (
              <>
                <span className="loader"></span>
                Generating Response...
              </>
            ) : (
              <>
                ✦ Generate Response <span>→</span>
              </>
            )}
          </button>

          <p className="security-note">
            ✧ Your request is processed through your AI backend.
          </p>
        </section>

        <section className="output-panel">
          <div className="output-heading">
            <div>
              <h2>Generated Output</h2>
              <p>Your AI-generated response appears here.</p>
            </div>

            <div className="output-actions">
              <button
                type="button"
                className="copy-btn"
                onClick={copyResponse}
                disabled={!code}
              >
                {copied ? "✓ Copied" : "▢ Copy response"}
              </button>

              <button
                type="button"
                className="copy-btn"
                onClick={downloadResponse}
                disabled={!code}
              >
                ↓ Download
              </button>

              <button
                type="button"
                className="copy-btn print-btn"
                onClick={printResponse}
                disabled={!code || loading}
              >
                ⎙ Print / PDF
              </button>
            </div>
          </div>

          <div className="editor-window">
            <div className="editor-toolbar">
              <div className="window-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>

              <span>CODEMentor AI · response</span>

              <span className="editor-ready">
                {loading
                  ? "Generating..."
                  : code
                  ? "Generated"
                  : "Ready"}
              </span>
            </div>

            <div className="editor-content">
              {code ? (
                <div className="markdown-output">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeHighlight]}
                    components={markdownComponents}
                  >
                    {code}
                  </ReactMarkdown>

                  {loading && (
                    <span className="typing-cursor">
                      ▋
                    </span>
                  )}
                </div>
              ) : (
                <div className="empty-output">
                  {loading ? (
                    <>
                      <div className="loader large-loader"></div>
                      <h3>Connecting to AI...</h3>
                      <p>
                        Waiting for the AI response...
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="code-icon">
                        {"</>"}
                      </div>

                      <h3>Ready to generate</h3>

                      <p>
                        Enter your instructions and let AI
                        build something amazing.
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {explanation && (
            <div className="explanation-box">
              <h3>✦ AI Status</h3>
              <p>{explanation}</p>
            </div>
          )}

          <div className="output-tips">
            <span>✦ AI Powered</span>
            <span>⌘ Multiple Languages</span>
            <span>▤ Copy & Use</span>
          </div>
        </section>
      </div>
    </div>
  );
}
