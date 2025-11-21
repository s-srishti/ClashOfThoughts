// frontend/src/pages/DebatePage.jsx

import React, { useState, useEffect } from "react";
import { startDebate, convertTextToSpeech, convertSpeechToText, getOppositionResponse, evaluateJudge } from "../api/api";
import AudioInput from "../components/AudioInput";
import AudioPlayer from "../components/AudioPlayer";

const DebatePage = ({ config, onFinish }) => {
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [ttsAudio, setTtsAudio] = useState({});
  const [speakingRound, setSpeakingRound] = useState(null);

  // Interactive user-vs-ai state
  const [currentRound, setCurrentRound] = useState(1);
  const [userBlob, setUserBlob] = useState(null);
  const [userTranscription, setUserTranscription] = useState("");
  const [audioPreviewUrl, setAudioPreviewUrl] = useState(null);
  const [interactiveTranscript, setInteractiveTranscript] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [useTextFallback, setUseTextFallback] = useState(false);

  useEffect(() => {
    const fetchDebate = async () => {
      try {
        if (config.mode === "ai-vs-ai") {
          const res = await startDebate(config);
          if (res && res.transcript) {
            setResult(res);
          } else {
            setResult({
              error: res?.error || "Failed to generate debate",
              transcript: [],
              judge_verdict: "Error",
              judge_summary: res?.judge_summary || "No results available"
            });
          }
        } else {
          // User-vs-AI: initialize interactive state
          setResult({ transcript: [] });
        }
      } catch (error) {
        console.error("Debate error:", error);
        setResult({
          error: error.message,
          transcript: [],
          judge_verdict: "Error",
          judge_summary: "Failed to fetch debate results"
        });
      }
      setLoading(false);
    };

    fetchDebate();
  }, [config]);

  const retryDebate = async () => {
    setLoading(true);
    try {
      const res = await startDebate(config);
      if (res && res.transcript) setResult(res);
      else setResult({ error: res?.error || 'Failed to generate debate', transcript: [], judge_verdict: 'Error', judge_summary: res?.judge_summary || 'No results available', raw: res });
    } catch (e) {
      setResult({ error: e.message || String(e), transcript: [], judge_verdict: 'Error', judge_summary: 'Exception when retrying', raw: null });
    }
    setLoading(false);
  };

  const speak = async (text, roundId) => {
    setSpeakingRound(roundId);
    const audioFile = await convertTextToSpeech(text);
    if (audioFile) {
      setTtsAudio((prev) => ({
        ...prev,
        [roundId]: audioFile
      }));
    }
    setSpeakingRound(null);
  };

  // --- Interactive helpers for user-vs-ai ---
  const handleRecorded = async (blob) => {
    console.log("[DebatePage] handleRecorded called with blob:", blob.size, "bytes");
    setUserBlob(blob);
    const url = URL.createObjectURL(blob);
    setAudioPreviewUrl(url);
    setProcessing(true);
    try {
      console.log("[DebatePage] Starting STT...");
      const text = await convertSpeechToText(blob);
      console.log("[DebatePage] STT returned:", text);
      if (text && text.trim()) {
        setUserTranscription(text);
      } else {
        console.warn("STT returned empty/null transcription");
        alert("STT did not return transcription. Try again or type manually.");
      }
    } catch (err) {
      console.error("STT error:", err);
      alert("STT failed: " + (err.message || "unknown error") + ".\n\nNote: First transcription can take 30-60 seconds while loading the model. Try again or type manually.");
    }
    setProcessing(false);
  };

  const handleRetake = () => {
    setUserBlob(null);
    setUserTranscription("");
    setAudioPreviewUrl(null);
  };

  const handleConfirmAndGetResponse = async () => {
    // send userTranscription to backend to get opposition response
    if (!userTranscription || !userTranscription.trim()) {
      alert("Please provide a spoken or typed argument before confirming.");
      return;
    }

    setProcessing(true);
    const payload = { topic: config.topic, user_input: userTranscription };
    const res = await getOppositionResponse(payload);
    setProcessing(false);

    if (res?.status === "success") {
      const opposition = res.opposition;
      const entry = { round: currentRound, proposition: userTranscription, opposition };
      setInteractiveTranscript((prev) => [...prev, entry]);

      // reset user input for next round
      setUserBlob(null);
      setUserTranscription("");
      setAudioPreviewUrl(null);

      if (currentRound >= config.rounds) {
        // finished all rounds - call judge
        const prop_args = [...interactiveTranscript.map(r=>r.proposition), userTranscription].join("\n");
        const opp_args = [...interactiveTranscript.map(r=>r.opposition), opposition].join("\n");
        const judgeRes = await evaluateJudge({ topic: config.topic, prop_arguments: prop_args, opp_arguments: opp_args });
        const final = {
          topic: config.topic,
          rounds: config.rounds,
          transcript: [...interactiveTranscript, entry],
          judge_verdict: judgeRes?.winner || (judgeRes?.judge_summary ? (judgeRes.judge_summary.includes("Proposition")?"Proposition":"Opposition") : "Unknown"),
          judge_summary: judgeRes?.judge_summary || judgeRes?.message || "",
          mode: "user-vs-ai"
        };
        onFinish(final);
        return;
      }

      setCurrentRound((r) => r + 1);
    } else {
      alert("Failed to get AI response: " + (res?.message || "unknown error"));
    }
  };

  if (loading) return <div className="debate-container"><h2 style={{ color: "white", textAlign: "center", marginTop: "50px" }}>🎤 Debate in progress...</h2></div>;

  if (!result) {
    return <div className="debate-container"><h2 style={{ color: "white", textAlign: "center", marginTop: "50px" }}>Error: Unable to load debate results</h2></div>;
  }

  // If in user-vs-ai mode, show interactive recording UI (skip error check for initial empty state)
  if (config.mode === "user-vs-ai") {
    return (
      <div className="debate-container">
        <div className="debate-header">
          <h2>User vs AI Debate</h2>
          <p>{config.topic}</p>
          <p style={{ color: "#fff", marginTop: 6 }}>Round {currentRound} of {config.rounds}</p>
        </div>

        <div style={{ maxWidth: 720, margin: "0 auto", background: "white", padding: 20, borderRadius: 8 }}>
          <h3>Record your argument</h3>

          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
            <label style={{ fontSize: 14, fontWeight: 600 }}>Input Mode:</label>
            <button className="btn-primary" onClick={() => setUseTextFallback(false)} style={{ background: useTextFallback ? "#eee" : undefined, color: useTextFallback ? "#333" : undefined }} disabled={processing}>🎙 Voice</button>
            <button className="btn-primary" onClick={() => setUseTextFallback(true)} style={{ background: useTextFallback ? undefined : "#eee", color: useTextFallback ? undefined : "#333" }} disabled={processing}>⌨️ Text</button>
            {processing && (
              <div style={{ marginLeft: "auto", display: "flex", alignItems: "center" }}>
                <svg width="20" height="20" viewBox="0 0 50 50">
                  <circle cx="25" cy="25" r="20" stroke="#555" strokeWidth="4" fill="none" strokeLinecap="round">
                    <animateTransform attributeName="transform" type="rotate" dur="1s" from="0 25 25" to="360 25 25" repeatCount="indefinite" />
                  </circle>
                </svg>
                <span style={{ marginLeft: 8 }}>Processing…</span>
              </div>
            )}
          </div>

          {!useTextFallback && (
            <>
              {!userBlob && (
                <div style={{ marginBottom: 12 }}>
                  <AudioInput autoSend={false} onRecorded={handleRecorded} disabled={processing} />
                </div>
              )}

              {audioPreviewUrl && (
                <div style={{ marginBottom: 12 }}>
                  <audio controls src={audioPreviewUrl} />
                  {!userTranscription && (
                    <button className="btn-primary" onClick={async () => {
                      setProcessing(true);
                      try {
                        const text = await convertSpeechToText(userBlob);
                        if (text) setUserTranscription(text);
                        else alert("STT returned empty transcription");
                      } catch (err) {
                        alert("STT failed: " + err.message + ".\n\nNote: First transcription can take 30-60 seconds. Try again or type manually.");
                      }
                      setProcessing(false);
                    }} style={{ marginTop: 8, width: "100%" }} disabled={processing}>
                      {processing ? "Transcribing..." : "Transcribe"}
                    </button>
                  )}
                </div>
              )}
            </>
          )}

          <div>
            <label style={{ fontWeight: 600 }}>Your Argument</label>
            <textarea
              placeholder={useTextFallback ? "Type your argument here..." : "Transcription will appear here after recording (or edit to change)"}
              value={userTranscription}
              onChange={(e) => setUserTranscription(e.target.value)}
              rows={6}
              style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 8, border: "1px solid #ddd" }}
            />
          </div>

          <div style={{ marginTop: 12 }}>
            <button className="btn-primary" onClick={handleConfirmAndGetResponse} disabled={processing || (!userTranscription || !userTranscription.trim())}>
              {processing ? "Processing..." : "Confirm & Get AI Response"}
            </button>
            <button className="btn-primary" style={{ marginLeft: 12, background: "#eee", color: "#333" }} onClick={handleRetake} disabled={processing}>
              Retake
            </button>
          </div>
        </div>

        <div style={{ maxWidth: 900, margin: "30px auto" }}>
          <h3 style={{ color: "#fff" }}>Transcript so far</h3>
          {interactiveTranscript.map((r) => (
            <div key={r.round} className="debate-round" style={{ marginBottom: 12 }}>
              <div className="round-header">Round {r.round}</div>
              <div className="speech-block proposition"><div className="speaker-label prop">🎯 Proposition</div><p className="speech-text">{r.proposition}</p></div>
              <div className="speech-block opposition"><div className="speaker-label opp">⚡ Opposition</div><p className="speech-text">{r.opposition}</p></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state for ai-vs-ai mode
  if (result.error || !result.transcript || result.transcript.length === 0) {
    return (
      <div className="debate-container">
        <div style={{ background: "white", padding: "40px", borderRadius: "12px", marginTop: "40px", textAlign: "center" }}>
          <h2 style={{ color: "red" }}>Error: {result.error || "No debate results available"}</h2>
          <p style={{ color: "#333", marginBottom: 12 }}>{result.judge_summary}</p>
          {result.raw && (
            <details style={{ textAlign: "left", margin: "10px auto", maxWidth: 800 }}>
              <summary style={{ cursor: "pointer" }}>Developer details (click to expand)</summary>
              <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", fontSize: 12 }}>{JSON.stringify(result.raw, null, 2)}</pre>
            </details>
          )}

          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 12 }}>
            <button className="btn-primary" onClick={retryDebate}>Retry</button>
            <button className="btn-primary" style={{ background: "#eee", color: "#333" }} onClick={() => window.location.href = "/"}>Back to Home</button>
          </div>
        </div>
      </div>
    );
  }

  // Default: AI vs AI results view
  return (
    <div className="debate-container">
      <div className="debate-header">
        <h2>Debate Results</h2>
        <p>{config.topic}</p>
      </div>

      {result.transcript.map((round, idx) => {
        const roundKey = `round_${round.round}_prop`;
        const oppRoundKey = `round_${round.round}_opp`;
        
        return (
          <div key={idx} className="debate-round">
            <div className="round-header">
              Round {round.round}
            </div>

            <div className="speech-block proposition">
              <div className="speaker-label prop">🎯 Proposition</div>
              <p className="speech-text">{round.proposition}</p>
              <div>
                <button 
                  className="speak-button"
                  onClick={() => speak(round.proposition, roundKey)}
                  disabled={speakingRound === roundKey}
                >
                  {speakingRound === roundKey ? "🔊 Generating..." : "🔊 Speak"}
                </button>
              </div>
              {ttsAudio[roundKey] && (
                <div className="audio-player-wrapper">
                  <AudioPlayer src={ttsAudio[roundKey]} />
                </div>
              )}
            </div>

            <div className="speech-block opposition">
              <div className="speaker-label opp">⚡ Opposition</div>
              <p className="speech-text">{round.opposition}</p>
              <div>
                <button 
                  className="speak-button"
                  onClick={() => speak(round.opposition, oppRoundKey)}
                  disabled={speakingRound === oppRoundKey}
                >
                  {speakingRound === oppRoundKey ? "🔊 Generating..." : "🔊 Speak"}
                </button>
              </div>
              {ttsAudio[oppRoundKey] && (
                <div className="audio-player-wrapper">
                  <AudioPlayer src={ttsAudio[oppRoundKey]} />
                </div>
              )}
            </div>
          </div>
        );
      })}

      <div style={{ textAlign: "center", marginTop: "30px", marginBottom: "30px" }}>
        <button 
          className="btn-primary btn-large"
          onClick={() => onFinish(result)}
        >
          See Final Verdict 🏆
        </button>
      </div>
    </div>
  );
};

export default DebatePage;
