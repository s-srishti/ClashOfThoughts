// frontend/src/pages/ModeSelect.jsx

import React from "react";

const ModeSelect = ({ onSelectMode }) => {
  return (
    <div className="mode-select-container">
      <div className="mode-header">
        <h1>Select Debate Mode</h1>
        <p>Choose how you want to debate</p>
      </div>

      <div className="mode-grid">
        <div 
          className="mode-card"
          onClick={() => onSelectMode("ai-vs-ai")}
        >
          <div className="mode-icon">🤖 vs 🤖</div>
          <h3>AI vs AI</h3>
          <p>Watch two AI agents debate on any topic</p>
          <button className="btn-primary">Select</button>
        </div>

        <div 
          className="mode-card"
          onClick={() => onSelectMode("user-vs-ai")}
        >
          <div className="mode-icon">👤 vs 🤖</div>
          <h3>User vs AI</h3>
          <p>Debate against an intelligent AI opponent</p>
          <button className="btn-primary">Select</button>
        </div>
      </div>
    </div>
  );
};

export default ModeSelect;
