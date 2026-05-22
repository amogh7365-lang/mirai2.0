import sys
import os
import json
import base64
import time
import traceback
import subprocess
import io
import asyncio
from dotenv import load_dotenv
from groq import Groq
import edge_tts

# Load environment variables from .env.local
load_dotenv(dotenv_path=".env.local")

async def generate_voice(text, persona, output_file):
    # Map personas to realistic Edge TTS voices
    voice_map = {
        "architect": "en-US-AvaNeural",
        "coach": "en-GB-SoniaNeural",
        "peer": "en-US-AndrewNeural",
        "default": "en-US-AvaNeural"
    }
    voice = voice_map.get(persona.lower(), voice_map["default"])
    communicate = edge_tts.Communicate(text, voice)
    await communicate.save(output_file)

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
        
        # Phase 1: STT (Whisper via Groq)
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

        # Phase 2: LLM (Llama 3.3 via Groq)
        chat_completion = client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_input}
            ],
            model="llama-3.3-70b-versatile",
            max_tokens=500,
        )
        ai_reply_text = chat_completion.choices[0].message.content

        # Phase 3: TTS (Edge TTS - High Quality Neural)
        full_audio = None
        try:
            output_wav = f"temp_tts_{int(time.time())}.mp3"
            asyncio.run(generate_voice(ai_reply_text, persona, output_wav))
            
            if os.path.exists(output_wav):
                with open(output_wav, "rb") as f:
                    full_audio = f.read()
                os.remove(output_wav)
        except Exception as e:
            sys.stderr.write(f"Edge TTS failed: {e}\n")
            traceback.print_exc()

        output = {
            "text": ai_reply_text,
            "audioB64": base64.b64encode(full_audio).decode('utf-8') if full_audio else None,
            "mimeType": "audio/mpeg" # Edge TTS generates MP3
        }
        
        sys.stdout.write(json.dumps(output))
        sys.stdout.flush()
        
    except Exception as e:
        sys.stdout.write(json.dumps({"error": str(e), "trace": traceback.format_exc()}))
        sys.stdout.flush()

if __name__ == "__main__":
    run_chat()
