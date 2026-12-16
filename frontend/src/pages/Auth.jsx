
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Code2,
  Eye,
  EyeOff,
  Sparkles,
  Zap,
  ArrowRight
} from "lucide-react";
import "./Auth.css";

export default function Auth() {
  const location = useLocation();
  const isSignup = location.pathname === "/signup";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setMessage("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isSignup && form.password !== form.confirmPassword) {
      setMessage("Passwords do not match!");
      return;
    }

    setMessage(
      "Form validated! Backend authentication integration is next."
    );
  };

  return (
    <div className="auth-page">

      <div className="auth-glow glow-one"></div>
      <div className="auth-glow glow-two"></div>

      <div className="auth-brand">
        <div className="brand-icon">
          <Zap size={25} fill="#a78bfa" />
        </div>
        <span>CODEMentor <b>AI</b></span>
      </div>

      <div className="auth-card">

        <div className="auth-icon">
          <Code2 size={32} />
        </div>

        <div className="auth-heading">
          <div className="auth-tag">
            <Sparkles size={14} />
            AI DEVELOPMENT STUDIO
          </div>

          <h1>
            {isSignup ? "Create Account" : "Welcome Back"}
            <span> ✦</span>
          </h1>

          <p>
            {isSignup
              ? "Join CODEMentor AI and start building smarter."
              : "Sign in to continue your AI coding journey."}
          </p>
        </div>

        <form onSubmit={handleSubmit}>

          {isSignup && (
            <div className="auth-field">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label>Password</label>

            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                required
              />

              <button
                type="button"
                className="eye-button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </div>

          {isSignup && (
            <div className="auth-field">
              <label>Confirm Password</label>

              <div className="password-wrapper">
                <input
                  type={showConfirm ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="eye-button"
                  onClick={() => setShowConfirm(!showConfirm)}
                >
                  {showConfirm ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>
          )}

          {!isSignup && (
            <div className="auth-options">
              <label className="remember">
                <input type="checkbox" />
                Remember me
              </label>

              <a href="mailto:support@example.com">
                Need help?
              </a>
            </div>
          )}

          {message && (
            <div className="auth-message" role="status">
              {message}
            </div>
          )}

          <button type="submit" className="auth-submit">
            {isSignup ? "Create Account" : "Sign In"}
            <ArrowRight size={18} />
          </button>

        </form>

        <div className="auth-switch">
          {isSignup
            ? "Already have an account?"
            : "Don't have an account?"}

          <Link to={isSignup ? "/login" : "/signup"}>
            {isSignup ? "Login" : "Create Account"}
          </Link>
        </div>

        <div className="auth-footer">
          <span>✦</span> Powered by CODEMentor AI
        </div>

      </div>

      <div className="auth-bottom">
        © 2026 CODEMentor AI. All rights reserved.
      </div>

    </div>
  );
}
