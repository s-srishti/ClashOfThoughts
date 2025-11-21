# backend/speech/tts.py

from gtts import gTTS
import uuid
import os

def generate_tts(text):
    """
    Converts text → speech using gTTS.
    Saves mp3 file and returns filename.
    """
    try:
        # Create audio_files directory if it doesn't exist
        if not os.path.exists("audio_files"):
            os.makedirs("audio_files")

        filename = f"tts_{uuid.uuid4()}.mp3"
        filepath = os.path.join("audio_files", filename)

        # Generate audio file
        tts = gTTS(text=text, lang="en")
        tts.save(filepath)

        return {
            "status": "success",
            "audio_file": filename,
            "message": "TTS generated successfully."
        }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }
