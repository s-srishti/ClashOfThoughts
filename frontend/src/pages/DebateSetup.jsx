// frontend/src/pages/DebateSetup.jsx

import React, { useState } from "react";

const DebateSetup = ({ mode, onStart }) => {
  const [topic, setTopic] = useState("");
  const [rounds, setRounds] = useState(2);

  const handleStart = () => {
    if (!topic.trim()) {
      alert("Please enter a debate topic");
      return;
    }
    onStart({ topic, rounds, mode });
  };

  const modeTitle = mode === "ai-vs-ai" ? "AI vs AI Debate" : "User vs AI Debate";
  const modeEmoji = mode === "ai-vs-ai" ? "🤖 vs 🤖" : "👤 vs 🤖";

  return (
    <div className="setup-container">
      <div className="setup-card">
        <div className="setup-header">
          <h1>{modeEmoji}</h1>
          <h2>{modeTitle}</h2>
        </div>

        <div className="form-group">
          <label>Debate Topic *</label>
          <input
            className="input-field"
            placeholder="e.g., Should AI be regulated? / Remote work is better than office work"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Number of Rounds: {rounds}</label>
          <div className="slider-container">
            <input
              type="range"
              min="1"
              max="5"
              value={rounds}
              onChange={(e) => setRounds(Number(e.target.value))}
              className="slider"
            />
            <div className="round-display">
              {rounds} {rounds === 1 ? "Round" : "Rounds"}
            </div>
          </div>
        </div>

        <button 
          className="btn-primary btn-large"
          onClick={handleStart}
        >
          Start Debate
        </button>
      </div>
    </div>
  );
};

export default DebateSetup;
