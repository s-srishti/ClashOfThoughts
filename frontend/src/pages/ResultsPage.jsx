// frontend/src/pages/ResultsPage.jsx

import React from "react";

const ResultsPage = ({ result }) => {
  if (!result) return <h2>No results available</h2>;

  const isPropositionWinner = result.judge_verdict === "Proposition";
  const winnerEmoji = isPropositionWinner ? "✅ Proposition" : "✅ Opposition";

  return (
    <div className="results-container">
      <div className="verdict-card">
        <h1>🏆 Final Verdict</h1>
        
        <div className={`winner-display ${isPropositionWinner ? "prop" : "opp"}`}>
          <div>{winnerEmoji}</div>
          <p className="winner-label">WINS THE DEBATE</p>
        </div>

        <div className="judge-summary">
          <h3>📋 Judge's Analysis</h3>
          <p>{result.judge_summary}</p>
        </div>
      </div>

      <div className="transcript-card">
        <h2>📜 Full Transcript</h2>
        <div className="transcript-list">
          {result.transcript.map((round) => (
            <div key={round.round} className="transcript-round">
              <h4>Round {round.round}</h4>

              <div className="transcript-speech prop">
                <div className="transcript-speaker prop">🎯 Proposition</div>
                <p className="transcript-text">{round.proposition}</p>
              </div>

              <div className="transcript-speech opp">
                <div className="transcript-speaker opp">⚡ Opposition</div>
                <p className="transcript-text">{round.opposition}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ textAlign: "center", marginTop: "30px", marginBottom: "30px" }}>
        <button 
          className="back-button"
          onClick={() => window.location.href = "/"}
        >
          ← Start New Debate
        </button>
      </div>
    </div>
  );
};

export default ResultsPage;
