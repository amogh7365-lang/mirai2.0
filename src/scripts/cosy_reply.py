import sys
import os
import json
import base64
import time
import traceback
import io
import asyncio
from dotenv import load_dotenv
from groq import Groq
from gradio_client import Client

# Load environment variables from .env.local
load_dotenv(dotenv_path=".env.local")

import edge_tts

VOX_CLIENT = None

async def generate_cosy_voice(text, persona, output_file):
    # Bypass CosyVoice (VoxCPM) due to latency/timeouts, go straight to Edge TTS
    pass
    
    # Fallback to Edge TTS (Highly reliable and extremely fast)
    voice_map = {
        "architect": "en-US-AvaNeural",
        "coach": "en-GB-SoniaNeural",
        "peer": "en-US-AndrewNeural",
        "default": "en-US-AvaNeural"
    }
    voice = voice_map.get(persona.lower(), voice_map["default"])
    communicate = edge_tts.Communicate(text, voice)
    await communicate.save(output_file)
    
    if os.path.exists(output_file):
        with open(output_file, "rb") as f:
            data = f.read()
        os.remove(output_file)
        return data, "audio/mpeg"
        
    return None, "audio/wav"

def run_chat():
    try:
        input_str = sys.stdin.read()
        if not input_str.strip():
            print(json.dumps({"error": "No input provided"}))
            return
            
        data = json.loads(input_str)
        
        groq_api_key = os.environ.get("GROQ_API_KEY", "")
        if not groq_api_key:
            raise ValueError("GROQ_API_KEY not found in .env.local")
            
        client = Groq(api_key=groq_api_key)

        system_prompt = data.get("prompt", "You are an AI interviewer.")
        user_input = data.get("input", "")
        audio_b64 = data.get("audio", None)
        persona = data.get("persona", "architect")
        
        # Phase 1: STT (Whisper via Groq) - The "Fast Brain"
        if audio_b64:
            try:
                val = audio_b64.split(",")[1] if "," in audio_b64 else audio_b64
                audio_data = base64.b64decode(val)
                audio_file = io.BytesIO(audio_data)
                audio_file.name = "input.wav" 
                
                transcription = client.audio.transcriptions.create(
                    file=audio_file,
                    model="whisper-large-v3",
                    response_format="text",
                )
                user_input = transcription
            except Exception as e:
                sys.stderr.write(f"STT failed: {e}\n")

        # Phase 2: LLM (Llama 3.3 via Groq) - The "Smart Brain"
        chat_completion = client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt + " CRITICAL: Your response will be converted to Text-to-Speech. You MUST keep your answer extremely brief, under 2 short sentences. Do not use markdown. Speak naturally."},
                {"role": "user", "content": user_input}
            ],
            model="llama-3.3-70b-versatile",
            max_tokens=150,
        )
        ai_reply_text = chat_completion.choices[0].message.content

        # Phase 3: TTS (CosyVoice/VoxCPM via Gradio) - The "Expressive Voice"
        full_audio = None
        mime_type = "audio/wav"
        try:
            output_wav = f"temp_tts_{int(time.time())}.mp3"
            full_audio, mime_type = asyncio.run(generate_cosy_voice(ai_reply_text, persona, output_wav))
        except Exception as e:
            sys.stderr.write(f"TTS Engine failed entirely: {e}\n")
            traceback.print_exc()

        output = {
            "text": ai_reply_text,
            "audioB64": base64.b64encode(full_audio).decode('utf-8') if full_audio else None,
            "mimeType": mime_type 
        }
        
        sys.stdout.write(json.dumps(output))
        sys.stdout.flush()
        
    except Exception as e:
        sys.stdout.write(json.dumps({"error": str(e), "trace": traceback.format_exc()}))
        sys.stdout.flush()

if __name__ == "__main__":
    run_chat()
