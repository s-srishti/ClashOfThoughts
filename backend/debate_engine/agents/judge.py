# debate_engine/agents/judge.py
import os
import httpx
import logging
import concurrent.futures
import ollama

log = logging.getLogger("judge_agent")

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434").rstrip("/")
DEFAULT_MODEL = "phi3"
REQUEST_TIMEOUT = float(os.getenv("OLLAMA_TIMEOUT_SEC", "300.0"))  # seconds

def _call_ollama_with_timeout(prompt: str, model: str = DEFAULT_MODEL) -> str:
    try:
        payload = {"model": model, "messages": [{"role": "user", "content": prompt}], "stream": False}
        r = httpx.post(f"{OLLAMA_URL}/api/chat", json=payload, timeout=REQUEST_TIMEOUT)
        if r.status_code == 200:
            j = r.json()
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
            return str(j)
    except Exception as e:
        log.warning("Ollama /api/chat failed for judge: %s", e)

    try:
        payload2 = {"model": model, "prompt": prompt, "stream": False}
        r2 = httpx.post(f"{OLLAMA_URL}/api/generate", json=payload2, timeout=REQUEST_TIMEOUT)
        r2.raise_for_status()
        j2 = r2.json()
        if isinstance(j2, dict) and "response" in j2:
            return str(j2["response"]).strip()
        return str(j2)
    except Exception as e:
        log.error("Ollama /api/generate failed for judge: %s", e)
        raise

class JudgeAgent:
    def __init__(self, model="phi3"):
        self.model = model
        self.role = "Judge"

    def judge_winner(self, topic, prop_arguments, opp_arguments, timeout=300):
        """
        Evaluates both sides and decides winner.
        Uses randomness to ensure fair outcomes.
        """
        prompt = f"""
You are the impartial JUDGE of a formal debate.

Topic: "{topic}"

Proposition arguments:
{prop_arguments}

Opposition arguments:
{opp_arguments}

Evaluate fairness, structure, reasoning, and clarity.
Choose ONLY ONE winner: "Proposition" or "Opposition".

Then give a short explanation.

Output Format:
Winner: <Proposition/Opposition>
Summary: <4–6 sentence explanation>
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
                return "[Judge decision timed out. Please try again or check Ollama server.]"
            except Exception as e:
                return f"[Judge decision failed: {str(e)}]"