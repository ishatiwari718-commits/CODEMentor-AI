
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Code2,
  Mail,
  Lock,
  Eye,
  EyeOff
} from "lucide-react";
import "./Auth.css";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(
    location.state?.email || ""
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(
    location.state?.registered
      ? "Account created successfully! Please sign in."
      : ""
  );

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      const users = JSON.parse(
        localStorage.getItem("codementor_users") || "[]"
      );

      if (!Array.isArray(users)) {
        throw new Error("Invalid user data");
      }

      const normalizedEmail = email.trim().toLowerCase();

      const user = users.find(
        (item) =>
          item.email?.toLowerCase() === normalizedEmail &&
          item.password === password
      );

      if (!user) {
        setError("Invalid email or password. Please try again.");
        return;
      }

      localStorage.setItem(
        "codementor_current_user",
        JSON.stringify({
          name: user.name,
          email: user.email
        })
      );

      navigate("/dashboard", { replace: true });

    } catch (err) {
      console.error("Login error:", err);
      setError("Unable to login. Please try again.");
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-glow auth-glow-one" />
      <div className="auth-glow auth-glow-two" />

      <section className="auth-card">

        <Link to="/login" className="auth-brand">
          <span className="brand-icon">
            <Code2 size={25} />
          </span>

          <span>
            CODE<span>Mentor</span> AI
          </span>
        </Link>

        <div className="auth-heading">
          <h1>Welcome Back!</h1>
          <p>
            Sign in to continue your AI-powered coding journey.
          </p>
        </div>

        <form onSubmit={handleLogin}>

          <div className="auth-field">
            <label>Email Address</label>

            <div className="auth-input-wrap">
              <Mail size={18} />

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label>Password</label>

            <div className="auth-input-wrap">
              <Lock size={18} />

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="auth-success" role="status">
              {success}
            </p>
          )}

          <div className="auth-options">
            <label>
              <input type="checkbox" />
              Remember me
            </label>

            <span>Secure Login</span>
          </div>

          <button type="submit" className="auth-submit">
            Sign In
          </button>

        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <p className="auth-switch">
          Don't have an account?
          <Link to="/signup"> Create Account</Link>
        </p>

        <p className="auth-footer">
          Your AI coding journey starts here.
        </p>

      </section>
    </main>
  );
}
