clash-of-thoughts/
│
├── frontend/                           # React Web App (UI)
│   ├── public/
│   └── src/
│       ├── pages/
│       │   ├── Login.jsx               # User login/register page
│       │   ├── ModeSelect.jsx          # User vs AI / User vs User / AI vs AI
│       │   ├── DebateSetup.jsx         # Topic + rounds + time
│       │   ├── DebatePage.jsx          # Live debate + STT/TTS (optional)
│       │   └── ResultsPage.jsx         # Shows transcript + verdict
│       │
│       ├── components/
│       │   ├── AudioInput.jsx          # Mic → STT (optional)
│       │   └── AudioPlayer.jsx         # TTS audio play (optional)
│       │
│       ├── api/
│       │   └── api.js                  # All API calls to FastAPI backend
│       │
│       ├── App.jsx
│       └── index.js
│
│   ├── package.json
│   └── README.md
│
│
├── backend/                            # FastAPI Backend (Python)
│   ├── main.py                         # All routes: auth, debate, stt, tts
│   │
│   ├── auth.py                         # register/login logic
│   │
│   ├── database.py                     # SQLite DB for users + debates
│   │
│   ├── models.py                       # SQLAlchemy models (User, Debate)
│   │
│   ├── debate_engine/
│   │   ├── manager.py                  # controls debate rounds + flow
│   │   ├── prompts.py                  # all LLM prompts here
│   │   └── agents/
│   │       ├── prop.py                 # Proposition agent
│   │       ├── opp.py                  # Opposition agent
│   │       └── judge.py                # Judge agent logic
│   │
│   ├── speech/
│   │   ├── stt.py                      # Whisper STT simple wrapper
│   │   └── tts.py                      # Google/ELEVEN TTS simple wrapper
│   │
│   ├── requirements.txt
│   └── README.md
│
│
└── README.md                           # Main project documentation
