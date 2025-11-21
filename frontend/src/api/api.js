// frontend/src/api/api.js

import axios from "axios";

// ------------------------------------------------------------
// BASE AXIOS INSTANCE  (FIXED: removed global Content-Type)
// ------------------------------------------------------------
const api = axios.create({
  baseURL: "http://localhost:8000",
  timeout: 600000, //seconds (STT/TTS safe)
});


// ------------------------------------------------------------
// AUTH APIs (Register / Login)
// ------------------------------------------------------------
export const registerUser = async (userData) => {
  try {
    const res = await api.post("/register", userData);
    return res.data;
  } catch (err) {
    return { status: "error", message: err.message };
  }
};

export const loginUser = async (userData) => {
  try {
    const res = await api.post("/login", userData);
    return res.data;
  } catch (err) {
    return { status: "error", message: err.message };
  }
};


// ------------------------------------------------------------
// START DEBATE
// ------------------------------------------------------------
export const startDebate = async (payload) => {
  try {
    const res = await api.post("/start_debate", payload);
    return res.data;
  } catch (err) {
    console.error("Error starting debate:", err);
    return null;
  }
};


// ------------------------------------------------------------
// SPEECH-TO-TEXT (Whisper)
// ------------------------------------------------------------
export const convertSpeechToText = async (audioBlob) => {
  console.log("[API] Converting speech to text. Blob size:", audioBlob.size, "bytes, type:", audioBlob.type);

  const formData = new FormData();
  formData.append("file", audioBlob, "audio.wav");  // correct filename

  try {
    console.log("[API] Sending STT request...");

    const res = await api.post("/stt", formData, {
      headers: { "Content-Type": "multipart/form-data" },  // correct override only here
    });

    console.log("[API] STT response:", res.data);

    if (res.data.status === "error") {
      throw new Error(res.data.message || "STT failed");
    }

    if (!res.data.transcription) {
      throw new Error("Backend returned success but no transcription field");
    }

    console.log("[API] STT success:", res.data.transcription.substring(0, 50));
    return res.data.transcription;

  } catch (err) {
    console.error("[API] STT Error:", err);
    // Provide actionable hint for ffmpeg missing (common on Windows)
    if (err.message && err.message.toLowerCase().includes("ffmpeg")) {
      err.message += " — ffmpeg not found. On Windows, install with 'choco install ffmpeg -y' or add ffmpeg to PATH.";
    }
    throw err;
  }
};


// ------------------------------------------------------------
// TEXT-TO-SPEECH (gTTS)
// ------------------------------------------------------------
export const convertTextToSpeech = async (text) => {
  try {
    const res = await api.post("/tts", { text });
    return res.data.audio_file;
  } catch (err) {
    console.error("TTS Error:", err);
    return null;
  }
};


// ------------------------------------------------------------
// USER ROUND → AI Opposition
// ------------------------------------------------------------
export const getOppositionResponse = async (payload) => {
  try {
    const res = await api.post("/respond", payload);
    return res.data;
  } catch (err) {
    console.error("Opposition response error:", err);
    return { status: "error", message: err.message };
  }
};


// ------------------------------------------------------------
// JUDGE API
// ------------------------------------------------------------
export const evaluateJudge = async (payload) => {
  try {
    const res = await api.post("/judge", payload);
    return res.data;
  } catch (err) {
    console.error("Judge error:", err);
    return { status: "error", message: err.message };
  }
};


export default api;
