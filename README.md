# Clash Of Thoughts

Clash Of Thoughts is a debate platform powered by AI, enabling users to engage in structured debates with automated agents acting as proposition, opposition, and judge. The project features both a Python backend and a JavaScript frontend.

## Features

- **AI Debate Engine:** Automated agents for proposition, opposition, and judging.
- **Speech Integration:** Text-to-speech (TTS) and speech-to-text (STT) capabilities.
- **Audio Storage:** Stores debate audio files for playback.
- **User Authentication:** Secure login and registration.
- **Frontend Interface:** User-friendly web interface for debate participation.

## Project Structure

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

## Getting Started

### Prerequisites

- Python 3.12+
- Node.js & npm

### Backend Setup

1. Navigate to the backend folder:
    ```bash
    cd backend
    ```
2. (Optional) Create and activate a virtual environment:
    ```bash
    python -m venv venv
    .\venv\Scripts\activate
    ```
3. Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4. Run the backend server:
    ```bash
    python main.py
    ```

### Frontend Setup

1. Navigate to the frontend folder:
    ```bash
    cd frontend
    ```
2. Install dependencies:
    ```bash
    npm install
    ```
3. Start the frontend server:
    ```bash
    npm start
    ```

## Usage

- Access the web interface via your browser (default: `http://localhost:3000`).
- Register or log in to participate in debates.
- Choose a debate topic and interact with AI agents.
- Listen to debate audio or use speech features.

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository.
2. Create a new branch (`git checkout -b feature-name`).
3. Commit your changes.
4. Push to your branch.
5. Open a pull request.

## License

This project is licensed under the MIT License.

## Contact

For questions or feedback, please open an issue or contact the maintainer.

Enjoy debating with AI!
