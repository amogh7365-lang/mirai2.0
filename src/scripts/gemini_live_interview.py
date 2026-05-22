"""
Gemini Live API Interview Agent
Based on: https://github.com/google-gemini/cookbook/blob/main/quickstarts/Get_started_LiveAPI.py

Setup:
pip install google-genai opencv-python pyaudio pillow mss
"""

import os
import asyncio
import base64
import io
import traceback
import sys
import json
import cv2
import pyaudio
import PIL.Image
from google import genai
from google.genai import types

# Audio configuration
FORMAT = pyaudio.paInt16
CHANNELS = 1
SEND_SAMPLE_RATE = 16000
RECEIVE_SAMPLE_RATE = 24000
CHUNK_SIZE = 1024

# Model configuration
MODEL = "models/gemini-3.1-flash-live-preview"

# Initialize Gemini client
client = genai.Client(
    http_options={"api_version": "v1beta"},
    api_key=os.environ.get("GEMINI_API_KEY"),
)

# Voice personas mapping
VOICE_PERSONAS = {
    "architect": "Puck",      # Professional, authoritative
    "coach": "Charon",        # Supportive, encouraging
    "peer": "Kore",           # Casual, friendly
    "default": "Puck"
}

pya = pyaudio.PyAudio()


class InterviewAgent:
    def __init__(self, persona="architect", video_mode="camera", system_prompt=None):
        self.persona = persona
        self.video_mode = video_mode
        self.system_prompt = system_prompt or "You are a technical interviewer."
        self.audio_in_queue = None
        self.out_queue = None
        self.session = None
        self.audio_stream = None
        self.video_cap = None
        
        # Get voice for persona
        voice_name = VOICE_PERSONAS.get(persona, VOICE_PERSONAS["default"])
        
        # Configure Gemini Live API
        self.config = types.LiveConnectConfig(
            response_modalities=["AUDIO"],
            media_resolution="MEDIA_RESOLUTION_MEDIUM",
            speech_config=types.SpeechConfig(
                voice_config=types.VoiceConfig(
                    prebuilt_voice_config=types.PrebuiltVoiceConfig(
                        voice_name=voice_name
                    )
                )
            ),
            system_instruction=types.Content(
                parts=[types.Part(text=self.system_prompt)]
            ),
        )

    def _get_frame(self, cap):
        """Capture frame from camera"""
        ret, frame = cap.read()
        if not ret:
            return None
        
        # Convert BGR to RGB
        frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        img = PIL.Image.fromarray(frame_rgb)
        img.thumbnail([1024, 1024])
        
        image_io = io.BytesIO()
        img.save(image_io, format="jpeg")
        image_io.seek(0)
        
        image_bytes = image_io.read()
        return {
            "mime_type": "image/jpeg",
            "data": base64.b64encode(image_bytes).decode()
        }

    async def get_frames(self):
        """Continuously capture frames from camera"""
        self.video_cap = await asyncio.to_thread(cv2.VideoCapture, 0)
        
        while True:
            frame = await asyncio.to_thread(self._get_frame, self.video_cap)
            if frame is None:
                break
            
            await asyncio.sleep(1.0)
            
            if self.out_queue is not None:
                await self.out_queue.put(frame)
        
        self.video_cap.release()

    def _get_screen(self):
        """Capture screen"""
        try:
            import mss
        except ImportError as e:
            raise ImportError("Please install mss: pip install mss") from e
        
        sct = mss.mss()
        monitor = sct.monitors[0]
        i = sct.grab(monitor)
        
        image_bytes = mss.tools.to_png(i.rgb, i.size)
        img = PIL.Image.open(io.BytesIO(image_bytes))
        
        image_io = io.BytesIO()
        img.save(image_io, format="jpeg")
        image_io.seek(0)
        
        image_bytes = image_io.read()
        return {
            "mime_type": "image/jpeg",
            "data": base64.b64encode(image_bytes).decode()
        }

    async def get_screen(self):
        """Continuously capture screen"""
        while True:
            frame = await asyncio.to_thread(self._get_screen)
            if frame is None:
                break
            
            await asyncio.sleep(1.0)
            
            if self.out_queue is not None:
                await self.out_queue.put(frame)

    async def send_realtime(self):
        """Send audio/video to Gemini"""
        while True:
            if self.out_queue is not None:
                msg = await self.out_queue.get()
                if self.session is not None:
                    await self.session.send(input=msg)

    async def listen_audio(self):
        """Capture audio from microphone"""
        mic_info = pya.get_default_input_device_info()
        self.audio_stream = await asyncio.to_thread(
            pya.open,
            format=FORMAT,
            channels=CHANNELS,
            rate=SEND_SAMPLE_RATE,
            input=True,
            input_device_index=mic_info["index"],
            frames_per_buffer=CHUNK_SIZE,
        )
        
        kwargs = {"exception_on_overflow": False} if __debug__ else {}
        
        while True:
            data = await asyncio.to_thread(
                self.audio_stream.read, CHUNK_SIZE, **kwargs
            )
            if self.out_queue is not None:
                await self.out_queue.put({
                    "data": data,
                    "mime_type": "audio/pcm"
                })

    async def receive_audio(self):
        """Receive audio from Gemini and queue for playback"""
        while True:
            if self.session is not None:
                turn = self.session.receive()
                async for response in turn:
                    if data := response.data:
                        self.audio_in_queue.put_nowait(data)
                        continue
                    
                    if text := response.text:
                        # Print transcription to stderr for debugging
                        print(text, end="", file=sys.stderr)
                    
                    # Handle interruptions
                    while not self.audio_in_queue.empty():
                        self.audio_in_queue.get_nowait()

    async def play_audio(self):
        """Play audio from Gemini"""
        stream = await asyncio.to_thread(
            pya.open,
            format=FORMAT,
            channels=CHANNELS,
            rate=RECEIVE_SAMPLE_RATE,
            output=True,
        )
        
        while True:
            if self.audio_in_queue is not None:
                bytestream = await self.audio_in_queue.get()
                await asyncio.to_thread(stream.write, bytestream)

    async def run(self):
        """Main interview loop"""
        try:
            async with (
                client.aio.live.connect(model=MODEL, config=self.config) as session,
                asyncio.TaskGroup() as tg,
            ):
                self.session = session
                self.audio_in_queue = asyncio.Queue()
                self.out_queue = asyncio.Queue(maxsize=5)
                
                # Start all tasks
                tg.create_task(self.send_realtime())
                tg.create_task(self.listen_audio())
                
                # Start video capture if needed
                if self.video_mode == "camera":
                    tg.create_task(self.get_frames())
                elif self.video_mode == "screen":
                    tg.create_task(self.get_screen())
                
                tg.create_task(self.receive_audio())
                tg.create_task(self.play_audio())
                
                # Keep running until interrupted
                await asyncio.Event().wait()
                
        except asyncio.CancelledError:
            pass
        except Exception as e:
            if self.audio_stream is not None:
                self.audio_stream.close()
            if self.video_cap is not None:
                self.video_cap.release()
            traceback.print_exception(e)
            raise

    def cleanup(self):
        """Cleanup resources"""
        if self.audio_stream is not None:
            self.audio_stream.close()
        if self.video_cap is not None:
            self.video_cap.release()


def main():
    """CLI entry point"""
    import argparse
    
    parser = argparse.ArgumentParser(description="Gemini Live Interview Agent")
    parser.add_argument(
        "--persona",
        type=str,
        default="architect",
        choices=["architect", "coach", "peer"],
        help="Interview persona"
    )
    parser.add_argument(
        "--mode",
        type=str,
        default="camera",
        choices=["camera", "screen", "none"],
        help="Video mode"
    )
    parser.add_argument(
        "--prompt",
        type=str,
        default="You are a technical interviewer conducting a rigorous systems interview.",
        help="System prompt"
    )
    
    args = parser.parse_args()
    
    agent = InterviewAgent(
        persona=args.persona,
        video_mode=args.mode,
        system_prompt=args.prompt
    )
    
    try:
        asyncio.run(agent.run())
    except KeyboardInterrupt:
        print("\nInterview ended.")
    finally:
        agent.cleanup()


if __name__ == "__main__":
    main()
