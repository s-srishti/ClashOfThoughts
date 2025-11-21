// frontend/src/pages/Login.jsx

import React, { useState } from "react";
import { registerUser, loginUser } from "../api/api";

const Login = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!form.email || !form.password || (isRegister && !form.name)) {
      setMsg("Please fill all fields");
      return;
    }

    setLoading(true);
    const apiFunc = isRegister ? registerUser : loginUser;
    const res = await apiFunc(form);

    if (res.status === "success") {
      onLogin(res.user);
    } else {
      setMsg(res.message);
    }
    setLoading(false);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>⚔️ Clash of Thoughts</h1>
          <p>AI Debate Platform</p>
        </div>

        <div className="login-form">
          <h2>{isRegister ? "Create Account" : "Welcome Back"}</h2>

          {isRegister && (
            <input
              className="input-field"
              placeholder="Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          )}

          <input
            className="input-field"
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />

          <input
            className="input-field"
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          <button 
            className="btn-primary" 
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Loading..." : (isRegister ? "Create Account" : "Login")}
          </button>

          {msg && <p className="error-message">{msg}</p>}

          <p className="toggle-auth">
            {isRegister ? "Already have an account? " : "Don't have an account? "}
            <span 
              className="toggle-link"
              onClick={() => {
                setIsRegister(!isRegister);
                setMsg("");
              }}
            >
              {isRegister ? "Login" : "Register"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
