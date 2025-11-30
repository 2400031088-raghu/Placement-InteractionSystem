import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getUsers } from "../utils/storage.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [info, setInfo] = useState("");

  function validate() {
    const err = {};
    if (!form.email) err.email = "Email is required";
    if (!form.password) err.password = "Password is required";
    return err;
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
    setServerError("");
    setInfo("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    const err = validate();
    if (Object.keys(err).length) {
      setErrors(err);
      return;
    }
    try {
      const user = login(form); // login() returns user from AuthContext
      setServerError("");
      if (user.role === "tpo") navigate("/tpo");
      else navigate("/student");
    } catch (e) {
      setServerError(e.message);
    }
  }

  // Forgot password – simulated email
  function handleForgotPassword() {
    if (!form.email) {
      setServerError("Please enter your registered email first.");
      setInfo("");
      return;
    }
    const users = getUsers();
    const exists = users.find(u => u.email === form.email);
    if (!exists) {
      setServerError("No account found with this email.");
      setInfo("");
      return;
    }
    setServerError("");
    setInfo(
      "A password reset link has been sent to your registered email (simulation for this project)."
    );
  }

  return (
    <div className="auth-layout">
      {/* LEFT SIDE – logo + description */}
      <div className="auth-left">
        <h1>
          Welcome to
          <br />
          Placement Interaction System
        </h1>
        <p>
          A simple, student-friendly portal to view open company roles, check
          eligibility and track your application status.
        </p>
        <ul>
          <li>📌 View all active placement drives posted by TPO</li>
          <li>✅ Automatically see where your CGPA is eligible</li>
          <li>📊 Get live updates on shortlisting and selection</li>
        </ul>
      </div>

      {/* RIGHT SIDE – login card */}
      <div className="auth-right">
        <div className="card auth-card">
          <h2>Login</h2>

          {serverError && <div className="alert error">{serverError}</div>}
          {info && <div className="alert">{info}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@college.com"
            />
            {errors.email && <p className="error-text">{errors.email}</p>}

            <label>Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
            />
            {errors.password && <p className="error-text">{errors.password}</p>}

            {/* Row under password: Register + Forgot */}
            <div className="auth-links-row">
              <button
                type="button"
                className="text-link"
                onClick={() => navigate("/register")}
              >
                New user? Register
              </button>
              <button
                type="button"
                className="text-link"
                onClick={handleForgotPassword}
              >
                Forgot password?
              </button>
            </div>

            <button type="submit" className="btn-primary full">
              Login
            </button>
          </form>

          <p className="hint" style={{ marginTop: "10px" }}>
            Default TPO: <b>tpo@college.com</b> / <b>tpo123</b>
          </p>
        </div>
      </div>
    </div>
  );
}
