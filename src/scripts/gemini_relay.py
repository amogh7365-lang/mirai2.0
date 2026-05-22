import os
import asyncio
import base64
import json
import traceback
from google import genai
from google.genai import types
import websockets
from dotenv import load_dotenv

# Load environment variables
load_dotenv(dotenv_path=".env.local")

# Configuration
MODEL = "gemini-3.1-flash-live-preview"
API_KEY = os.environ.get("GEMINI_API_KEY")

client = genai.Client(
    http_options={"api_version": "v1beta"},
    api_key=API_KEY,
)

CONFIG = types.LiveConnectConfig(
    response_modalities=["AUDIO"],
    media_resolution="MEDIA_RESOLUTION_MEDIUM",
    speech_config=types.SpeechConfig(
        voice_config=types.VoiceConfig(
            prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name="Zephyr")
        )
    ),
)

async def gemini_relay(websocket):
    print("Browser connected to Gemini Relay")
    
    async with client.aio.live.connect(model=MODEL, config=CONFIG) as session:
        
        async def browser_to_gemini():
            try:
                async for message in websocket:
                    data = json.loads(message)
                    
                    # Relay Audio
                    if "audio" in data:
                        audio_data = base64.b64decode(data["audio"])
                        await session.send(input={"data": audio_data, "mime_type": "audio/pcm;rate=16000"})
                    
                    # Relay Video
                    if "video" in data:
                        video_data = base64.b64decode(data["video"])
                        await session.send(input={"data": video_data, "mime_type": "image/jpeg"})
                        
                    # Relay Text Fallback
                    if "text" in data:
                        await session.send(input=data["text"], end_of_turn=True)
                        
            except Exception as e:
                print(f"Browser-to-Gemini Error: {e}")

        async def gemini_to_browser():
            try:
                async for response in session.receive():
                    output = {}
                    
                    if response.data:
                        output["audio"] = base64.b64encode(response.data).decode()
                        output["mimeType"] = "audio/pcm;rate=24000"
                    
                    if response.text:
                        output["text"] = response.text
                        
                    if output:
                        await websocket.send(json.dumps(output))
                        
            except Exception as e:
                print(f"Gemini-to-Browser Error: {e}")

        # Run both tasks concurrently
        await asyncio.gather(browser_to_gemini(), gemini_to_browser())

async def main():
    print("Starting Gemini Live Relay on ws://localhost:9001")
    async with websockets.serve(gemini_relay, "127.0.0.1", 9001):
        await asyncio.Future()  # run forever

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        pass
    except Exception as e:
        traceback.print_exc()
