# backend/debate_engine/manager.py
from debate_engine.agents.prop import PropositionAgent
from debate_engine.agents.opp import OppositionAgent
from debate_engine.agents.judge import JudgeAgent
import re
from speech.tts import generate_tts

def run_debate(topic: str, num_rounds: int = 2, mode: str = "ai-vs-ai", user_input: str = None):
    """
    Orchestrates a complete debate:
    - Proposition opening
    - Opposition opening
    - Rebuttal rounds
    - Conclusions
    - Judge decides winner
    
    Modes:
    - ai-vs-ai: Two AI agents debate
    - user-vs-ai: User inputs speech, AI responds
    """
    try:
        # Initialize agents (Ollama models)
        prop = PropositionAgent(model="phi3")
        opp = OppositionAgent(model="phi3")
        judge = JudgeAgent(model="phi3")

        transcript = []
        prop_history = []
        opp_history = []

        # Generate debate based on mode
        if mode == "user-vs-ai":
            # User vs AI mode - generate AI vs AI (frontend handles user input separately)
            try:
                prop_open = prop.generate_argument(topic)
                prop_audio = generate_tts(prop_open)
            except Exception as e:
                prop_open = f"[Proposition generation failed: {str(e)}]"
                prop_audio = None

            try:
                opp_open = opp.generate_argument(topic, previous_argument=prop_open)
                opp_audio = generate_tts(opp_open)
            except Exception as e:
                opp_open = f"[Opposition generation failed: {str(e)}]"
                opp_audio = None

            transcript.append({
                "round": 1,
                "proposition": prop_open,
                "proposition_audio": prop_audio,
                "opposition": opp_open,
                "opposition_audio": opp_audio,
                "speaker": "ai"
            })
            
            prop_history.append(prop_open)
            opp_history.append(opp_open)

            # Following rounds
            for r in range(2, num_rounds):
                last_opp = opp_history[-1]
                try:
                    prop_turn = prop.generate_argument(topic, previous_argument=last_opp)
                    prop_audio = generate_tts(prop_turn)
                except Exception as e:
                    prop_turn = f"[Proposition generation failed: {str(e)}]"
                    prop_audio = None

                try:
                    opp_turn = opp.generate_argument(topic, previous_argument=prop_turn)
                    opp_audio = generate_tts(opp_turn)
                except Exception as e:
                    opp_turn = f"[Opposition generation failed: {str(e)}]"
                    opp_audio = None

                transcript.append({
                    "round": r,
                    "proposition": prop_turn,
                    "proposition_audio": prop_audio,
                    "opposition": opp_turn,
                    "opposition_audio": opp_audio,
                    "speaker": "ai"
                })

                prop_history.append(prop_turn)
                opp_history.append(opp_turn)
        else:
            # AI vs AI mode (default)
            try:
                prop_open = prop.generate_argument(topic)
                prop_audio = generate_tts(prop_open)
            except Exception as e:
                prop_open = f"[Proposition generation failed: {str(e)}]"
                prop_audio = None

            try:
                opp_open = opp.generate_argument(topic, previous_argument=prop_open)
                opp_audio = generate_tts(opp_open)
            except Exception as e:
                opp_open = f"[Opposition generation failed: {str(e)}]"
                opp_audio = None

            transcript.append({
                "round": 1,
                "proposition": prop_open,
                "proposition_audio": prop_audio,
                "opposition": opp_open,
                "opposition_audio": opp_audio
            })
            prop_history.append(prop_open)
            opp_history.append(opp_open)

            # Following rounds
            for r in range(2, num_rounds+1):
                last_opp = opp_history[-1]
                try:
                    prop_turn = prop.generate_argument(topic, previous_argument=last_opp)
                    prop_audio = generate_tts(prop_turn)
                except Exception as e:
                    prop_turn = f"[Proposition generation failed: {str(e)}]"
                    prop_audio = None

                try:
                    opp_turn = opp.generate_argument(topic, previous_argument=prop_turn)
                    opp_audio = generate_tts(opp_turn)
                except Exception as e:
                    opp_turn = f"[Opposition generation failed: {str(e)}]"
                    opp_audio = None

                transcript.append({
                    "round": r,
                    "proposition": prop_turn,
                    "proposition_audio": prop_audio,
                    "opposition": opp_turn,
                    "opposition_audio": opp_audio
                })

                prop_history.append(prop_turn)
                opp_history.append(opp_turn)

        # Judge decision
        try:
            judge_result = judge.judge_winner(topic, prop_history, opp_history)
        except Exception as e:
            judge_result = f"[Judge decision failed: {str(e)}]"

        # Extract winner and summary from judge_result
        winner_match = re.search(r'Winner:\s*(Proposition|Opposition)', judge_result)
        summary_match = re.search(r'Summary:\s*(.*)', judge_result, re.DOTALL)
        winner = winner_match.group(1) if winner_match else "Unknown"
        summary = summary_match.group(1).strip() if summary_match else judge_result

        return {
            "transcript": transcript,
            "judge_verdict": winner,
            "judge_summary": summary
        }
    except Exception as e:
        return {"error": f"Debate failed: {str(e)}", "details": str(e)}