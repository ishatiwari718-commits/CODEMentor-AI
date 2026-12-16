
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Code2,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff
} from "lucide-react";
import "./Auth.css";

export default function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = (e) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    try {
      const users = JSON.parse(
        localStorage.getItem("codementor_users") || "[]"
      );

      if (!Array.isArray(users)) {
        throw new Error("Invalid user data");
      }

      const existingUser = users.find(
        (user) => user.email?.toLowerCase() === normalizedEmail
      );

      if (existingUser) {
        setError("This email is already registered. Please sign in.");
        return;
      }

      const newUser = {
        id: Date.now().toString(),
        name: name.trim(),
        email: normalizedEmail,
        password,
      };

      users.push(newUser);

      localStorage.setItem(
        "codementor_users",
        JSON.stringify(users)
      );

      navigate("/login", {
        replace: true,
        state: { registered: true, email: normalizedEmail },
      });

    } catch (err) {
      console.error("Signup error:", err);
      setError("Unable to create account. Please try again.");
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
          <h1>Create Account</h1>
          <p>Join CODEMentor AI and start coding smarter.</p>
        </div>

        <form onSubmit={handleSignup}>

          <div className="auth-field">
            <label>Full Name</label>
            <div className="auth-input-wrap">
              <User size={18} />
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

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
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          <div className="auth-field">
            <label>Confirm Password</label>
            <div className="auth-input-wrap">
              <Lock size={18} />
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="auth-submit">
            Create Account
          </button>

        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <p className="auth-switch">
          Already have an account?
          <Link to="/login"> Sign In</Link>
        </p>

        <p className="auth-footer">
          Build. Learn. Improve with CODEMentor AI.
        </p>

      </section>
    </main>
  );
}
