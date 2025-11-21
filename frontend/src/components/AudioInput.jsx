// frontend/src/components/AudioInput.jsx

import React, { useState } from "react";

/**
 * AudioInput
 * Props:
 * - onTranscription(text): called when autoSend=true and STT completes
 * - onRecorded(blob): called when autoSend=false with raw audio blob
 * - autoSend (default true): if true, AudioInput will call backend STT itself
 */
const AudioInput = ({ onTranscription, onRecorded, autoSend = true, disabled = false }) => {
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);

  const startRecording = async () => {
    if (disabled) return;
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);

    const chunks = [];

    recorder.ondataavailable = (e) => chunks.push(e.data);

    recorder.onstop = async () => {
      const audioBlob = new Blob(chunks, { type: "audio/wav" });

      if (autoSend) {
        if (onTranscription) {
          onTranscription(audioBlob);
        }
      } else {
        if (onRecorded) {
          onRecorded(audioBlob);
        }
      }
    };

    recorder.start();
    setMediaRecorder(recorder);
    setRecording(true);
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
    }
    setRecording(false);
  };

  return (
    <div>
      {!recording ? (
        <button className="speak-button" onClick={startRecording} disabled={disabled}>🎙 Start Recording</button>
      ) : (
        <button className="speak-button" onClick={stopRecording} disabled={disabled}>🛑 Stop Recording</button>
      )}
    </div>
  );
};

export default AudioInput;
