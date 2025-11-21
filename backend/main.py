# backend/main.py

from fastapi import FastAPI, UploadFile, File
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from auth import register_user, login_user
from database import init_db
from debate_engine.manager import run_debate  # Remove extract_winner from this line
from debate_engine.agents.opp import OppositionAgent
from debate_engine.agents.judge import JudgeAgent
from speech.stt import transcribe_audio
from speech.tts import generate_tts
import os
import re


app = FastAPI()


# ---------------------------------
# CORS
# ---------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------
# INITIALIZE DATABASE
# ---------------------------------
init_db()


# ---------------------------------
# STATIC FILES (for TTS audio)
# ---------------------------------
if not os.path.exists("audio_files"):
    os.makedirs("audio_files")

app.mount("/audio", StaticFiles(directory="audio_files"), name="audio")


# ---------------------------------
# AUTH
# ---------------------------------
@app.post("/register")
def register(data: dict):
    return register_user(data)


@app.post("/login")
def login(data: dict):
    return login_user(data)


# ---------------------------------
# DEBATE
# ---------------------------------
@app.post("/start_debate")
def start_debate(payload: dict):
    try:
        topic = payload.get("topic", "")
        rounds = payload.get("rounds", 2)
        mode = payload.get("mode", "ai-vs-ai")
        user_input = payload.get("user_input", None)

        if not topic:
            return {"error": "Topic is required"}

        result = run_debate(topic, num_rounds=rounds, mode=mode, user_input=user_input)
        return result

    except Exception as e:
        return {"error": f"Debate failed: {str(e)}", "details": str(e)}


# ---------------------------------
# SPEECH-TO-TEXT (STT)
# ---------------------------------
@app.post("/stt")
async def stt(file: UploadFile = File(...)):
    print("\n[API] /stt endpoint hit")
    print("[API] Received File:", file.filename, file.content_type)
    return transcribe_audio(file)


# ---------------------------------
# TEXT-TO-SPEECH (TTS)
# ---------------------------------
@app.post("/tts")
def tts(payload: dict):
    text = payload["text"]
    audio_file = generate_tts(text)
    return audio_file


# ---------------------------------
# USER → Opposition round
# ---------------------------------
@app.post("/respond")
def respond(payload: dict):
    topic = payload.get("topic", "")
    user_input = payload.get("user_input", "")

    if not topic or not user_input:
        return {"status": "error", "message": "Both topic and user_input are required."}

    try:
        opp = OppositionAgent(model="phi3")
        opp_response = opp.generate_argument(topic, previous_argument=user_input)
        return {"status": "success", "opposition": opp_response}
    except Exception as e:
        return {"status": "error", "message": str(e)}


# ---------------------------------
# JUDGE
# ---------------------------------
@app.post("/judge")
def judge(payload: dict):
    prop_arguments = payload.get("prop_arguments", "")
    opp_arguments = payload.get("opp_arguments", "")
    topic = payload.get("topic", "")

    if not prop_arguments and not opp_arguments:
        return {"status": "error", "message": "Provide at least one side's arguments."}

    try:
        judge_agent = JudgeAgent(model="phi3")
        judge_output = judge_agent.judge_winner(
            topic=topic,
            prop_arguments=prop_arguments,
            opp_arguments=opp_arguments
        )
        winner_match = re.search(r'Winner:\s*(Proposition|Opposition)', judge_output)
        winner = winner_match.group(1) if winner_match else None
        return {"status": "success", "judge_summary": judge_output, "winner": winner}

    except Exception as e:
        return {"status": "error", "message": str(e)}

# ---------------------------------
# HOME
# ---------------------------------
@app.get("/")
def home():
    return {"message": "Clash of Thoughts FastAPI Backend Running"}