# debate_engine/agents/opp.py
import os
import httpx
import logging
import concurrent.futures
import ollama
log = logging.getLogger("opp_agent")

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434").rstrip("/")
DEFAULT_MODEL = "phi3"
REQUEST_TIMEOUT = float(os.getenv("OLLAMA_TIMEOUT_SEC", "300.0"))  # seconds

def _call_ollama_with_timeout(prompt: str, model: str = DEFAULT_MODEL) -> str:
    """
    Robust synchronous call to Ollama REST API with timeout and fallbacks.
    Returns assistant text or raises Exception on hard failure.
    """
    # Try /api/chat first
    try:
        payload = {"model": model, "messages": [{"role": "user", "content": prompt}], "stream": False}
        r = httpx.post(f"{OLLAMA_URL}/api/chat", json=payload, timeout=REQUEST_TIMEOUT)
        if r.status_code == 200:
            j = r.json()
            # parse common shapes
            if isinstance(j, dict):
                if "response" in j and j["response"]:
                    return str(j["response"]).strip()
                if "choices" in j and j["choices"]:
                    first = j["choices"][0]
                    if isinstance(first, dict):
                        if "message" in first and isinstance(first["message"], dict) and "content" in first["message"]:
                            return str(first["message"]["content"]).strip()
                        if "content" in first:
                            return str(first["content"]).strip()
            # fallback to full json string
            return str(j)
        else:
            log.warning("Ollama /api/chat returned status %s; trying /api/generate", r.status_code)
    except Exception as e:
        log.warning("Ollama /api/chat call failed: %s", e)

    # Try /api/generate as fallback
    try:
        payload2 = {"model": model, "prompt": prompt, "stream": False}
        r2 = httpx.post(f"{OLLAMA_URL}/api/generate", json=payload2, timeout=REQUEST_TIMEOUT)
        r2.raise_for_status()
        j2 = r2.json()
        if isinstance(j2, dict) and "response" in j2:
            return str(j2["response"]).strip()
        return str(j2)
    except Exception as e:
        log.error("Ollama /api/generate failed: %s", e)
        raise

class OppositionAgent:
    def __init__(self, model="phi3"):
        self.model = model
        self.role = "Opposition"

    def generate_argument(self, topic, previous_argument=None, timeout=300):
        """
        Generates opposition argument AGAINST the motion.
        """
        prompt = f"""
You are the OPPOSITION debater arguing AGAINST the motion.

Topic: "{topic}"

Proposition said (if any): "{previous_argument}"

Write a strong rebuttal and argument in 4–6 sentences.
"""
        def ollama_call():
            return ollama.chat(
                model=self.model,
                messages=[{"role": "user", "content": prompt}]
            )

        with concurrent.futures.ThreadPoolExecutor() as executor:
            future = executor.submit(ollama_call)
            try:
                response = future.result(timeout=timeout)
                return response["message"]["content"]
            except concurrent.futures.TimeoutError:
                return "[Opposition generation timed out. Please try again or check Ollama server.]"
            except Exception as e:
                return f"[Opposition generation failed: {str(e)}]"