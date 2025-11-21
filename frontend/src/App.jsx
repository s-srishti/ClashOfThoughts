// frontend/src/App.jsx

import React, { useState } from "react";
import Login from "./pages/Login";
import ModeSelect from "./pages/ModeSelect";
import DebateSetup from "./pages/DebateSetup";
import DebatePage from "./pages/DebatePage";
import ResultsPage from "./pages/ResultsPage";

const App = () => {
  // Global app state controller
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState(null);
  const [debateConfig, setDebateConfig] = useState(null);
  const [debateResult, setDebateResult] = useState(null);

  // -------- PAGE FLOW CONTROL --------
  if (!user) {
    return <Login onLogin={setUser} />;
  }

  if (!mode) {
    return <ModeSelect onSelectMode={setMode} />;
  }

  if (!debateConfig) {
    return (
      <DebateSetup
        mode={mode}
        onStart={(config) => setDebateConfig(config)}
      />
    );
  }

  if (!debateResult) {
    return (
      <DebatePage
        config={debateConfig}
        onFinish={(result) => setDebateResult(result)}
      />
    );
  }

  return <ResultsPage result={debateResult} />;
};

export default App;
