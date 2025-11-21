# backend/speech/stt.py

import whisper
import shutil
import uuid
import os
import tempfile

# Load Whisper model once at module import time (cached for reuse)
_whisper_model = None

def get_whisper_model():
    """Lazy-load and cache Whisper model to avoid repeated slow initialization."""
    global _whisper_model
    if _whisper_model is None:
        print("[STT] Loading Whisper 'tiny' model... (this happens once)")
        _whisper_model = whisper.load_model("tiny")
    return _whisper_model

# Check for system ffmpeg availability (used by whisper to decode many formats)
FFMPEG_AVAILABLE = shutil.which("ffmpeg") is not None
if not FFMPEG_AVAILABLE:
    print("[STT] ffmpeg not found in PATH — non-WAV formats (webm/mp3/ogg) may fail. Install ffmpeg to enable all audio formats.")

def transcribe_audio(uploaded_file):
    """
    Converts speech audio to text using OpenAI Whisper.
    Simple and direct - no conversion, Whisper handles most formats natively.
    """
    temp_filename = None
    try:
        print(f"\n[STT] ===== NEW STT REQUEST =====")
        print(f"[STT] File name: {uploaded_file.filename}, content type: {uploaded_file.content_type}")
        
        content = uploaded_file.file.read()
        print(f"[STT] Read {len(content)} bytes from uploaded file")
        
        if not content or len(content) < 100:
            msg = f"Audio file too short or empty ({len(content)} bytes). Please record a longer argument."
            print(f"[STT] ERROR: {msg}")
            return {"status": "error", "message": msg}
        
        # Save to system temp directory - keep original format
        # Get file extension from uploaded filename (default to .wav)
        file_ext = os.path.splitext(uploaded_file.filename)[-1].lower() or '.wav'
        temp_filename = os.path.join(tempfile.gettempdir(), f"clash_audio_{uuid.uuid4()}{file_ext}")
        print(f"[STT] Saving audio to: {temp_filename}")
        
        with open(temp_filename, "wb") as f:
            f.write(content)
        
        if not os.path.exists(temp_filename):
            raise FileNotFoundError(f"Failed to save file to {temp_filename}")

        print(f"[STT] File saved successfully, file size: {os.path.getsize(temp_filename)} bytes")

        # If a non-wav file arrived and ffmpeg is not available, give a helpful error instead of failing
        if file_ext not in ['.wav'] and not FFMPEG_AVAILABLE:
            msg = (
                f"STT requires ffmpeg to process '{file_ext}' files. "
                "Install ffmpeg (e.g., 'choco install ffmpeg -y') or configure your browser to record WAV."
            )
            print(f"[STT] ERROR: {msg}")
            return {"status": "error", "message": msg}
        print(f"[STT] Getting Whisper model...")
        
        # Use cached model
        model = get_whisper_model()
        print(f"[STT] Model loaded. Starting transcription...")
        
        # Whisper will auto-detect the audio format
        result = model.transcribe(temp_filename, language="en")
        text = result.get("text", "").strip()
        
        print(f"[STT] Whisper result: '{text}'")

        # If transcription is empty, provide helpful feedback
        if not text:
            msg = "Whisper could not detect speech. Please try again with clearer audio or type manually."
            print(f"[STT] ERROR: {msg}")
            return {"status": "error", "message": msg}

        print(f"[STT] SUCCESS: Transcription = '{text[:80]}'...")
        return {"status": "success", "transcription": text}
        
    except Exception as e:
        msg = f"Transcription failed: {str(e)}"
        print(f"[STT] ERROR: {msg}")
        import traceback
        traceback.print_exc()
        return {"status": "error", "message": msg}
    finally:
        # Clean up temp file
        if temp_filename and os.path.exists(temp_filename):
            try:
                os.remove(temp_filename)
                print(f"[STT] Cleaned up temp file")
            except Exception as e:
                print(f"[STT] Warning: Could not delete temp file: {e}")

