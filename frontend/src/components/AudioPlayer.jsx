// frontend/src/components/AudioPlayer.jsx

import React from "react";

const AudioPlayer = ({ src }) => {
  if (!src) return null;

  return (
    <div className="audio-player-wrapper">
      <audio controls>
        <source src={`http://localhost:8000/audio/${src}`} type="audio/mpeg" />
        Your browser does not support the audio element.
      </audio>
    </div>
  );
};

export default AudioPlayer;
