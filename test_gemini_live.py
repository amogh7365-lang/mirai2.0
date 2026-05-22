"""
Quick test of Gemini Live API without PyAudio
This tests the API connection and text-based interaction
"""

import os
import asyncio
from google import genai
from google.genai import types

# Check API key
api_key = os.environ.get("GEMINI_API_KEY")
if not api_key:
    print("❌ GEMINI_API_KEY not found in environment")
    print("Please set it in .env.local or export it:")
    print('  export GEMINI_API_KEY="your_key_here"')
    exit(1)

print(f"✅ API Key found: {api_key[:10]}...")

# Initialize client with v1alpha
try:
    client = genai.Client(
        http_options={"api_version": "v1alpha"},
        api_key=api_key,
    )
    print("✅ Gemini client initialized (v1alpha)")
except Exception as e:
    print(f"❌ Failed to initialize client: {e}")
    exit(1)

# Test configuration
MODEL = "gemini-3.1-flash-live-preview"

config = {
    "response_modalities": ["TEXT"]  # Text only for testing
}

print(f"✅ Using model: {MODEL}")
print("✅ Configuration created")
print("\n" + "="*50)
print("Testing Gemini Live API Connection...")
print("="*50 + "\n")

async def test_connection():
    """Test basic connection to Gemini Live API"""
    try:
        print("Connecting to Gemini Live API...")
        async with client.aio.live.connect(model=MODEL, config=config) as session:
            print("✅ Connected successfully!")
            
            # Send a test message
            test_message = "Hello! Can you hear me? Please respond with a brief greeting."
            print(f"\n📤 Sending: {test_message}")
            
            await session.send_realtime_input(text=test_message)
            print("✅ Message sent")
            
            # Receive response
            print("\n📥 Waiting for response...")
            
            response_text = ""
            async for response in session.receive():
                content = response.server_content
                if content:
                    if content.output_transcription:
                        text = content.output_transcription.text
                        response_text += text
                        print(text, end="", flush=True)
                    
                    if content.turn_complete:
                        print("\n\n✅ Turn complete!")
                        break
            
            if response_text:
                print("\n" + "="*50)
                print("🎉 SUCCESS! Gemini Live API is working!")
                print("="*50)
                print(f"\nFull response: {response_text}")
                return True
            else:
                print("\n⚠️  No text response received")
                return False
                
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return False

# Run the test
if __name__ == "__main__":
    print("Starting test...\n")
    success = asyncio.run(test_connection())
    
    if success:
        print("\n✅ All tests passed!")
        print("\nNext steps:")
        print("1. Install PyAudio for audio support:")
        print("   - Download wheel from: https://www.lfd.uci.edu/~gohlke/pythonlibs/#pyaudio")
        print("   - Or install Visual C++ Build Tools")
        print("2. Run full interview agent:")
        print("   python src/scripts/gemini_live_interview.py")
    else:
        print("\n❌ Test failed. Check your API key and internet connection.")
