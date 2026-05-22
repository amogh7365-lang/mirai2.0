"""
Test Gemini Live API using raw WebSockets (as per official docs)
"""

import asyncio
import websockets
import json
import os

API_KEY = os.environ.get("GEMINI_API_KEY", "AIzaSyCe1aj_MZrlpyd6FeMmYWbJ8Dfg_VlQ8hM")
MODEL_NAME = "gemini-live-2.5-flash-native-audio"
WS_URL = f"wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key={API_KEY}"

print(f"✅ API Key: {API_KEY[:10]}...")
print(f"✅ Model: {MODEL_NAME}")
print(f"✅ WebSocket URL: {WS_URL[:80]}...")
print("\n" + "="*50)
print("Testing Gemini Live API with Raw WebSockets")
print("="*50 + "\n")

async def test_connection():
    try:
        print("Connecting to WebSocket...")
        async with websockets.connect(WS_URL) as websocket:
            print("✅ WebSocket Connected!")

            # 1. Send the initial configuration (minimal)
            config_message = {
                "setup": {
                    "model": f"models/{MODEL_NAME}"
                }
            }
            
            print("\n📤 Sending configuration...")
            await websocket.send(json.dumps(config_message))
            print("✅ Configuration sent")
            
            # Wait for setup confirmation
            print("\n📥 Waiting for setup confirmation...")
            setup_response = await websocket.recv()
            print(f"✅ Setup response: {setup_response}")
            
            # 2. Send a test message
            test_message = {
                "realtimeInput": {
                    "text": "Hello! Can you hear me? Please respond with a brief greeting."
                }
            }
            
            print("\n📤 Sending test message...")
            await websocket.send(json.dumps(test_message))
            print("✅ Message sent")
            
            # 3. Receive responses
            print("\n📥 Waiting for responses...")
            response_count = 0
            full_text = ""
            
            async for message in websocket:
                response_count += 1
                response = json.loads(message)
                print(f"\n--- Response {response_count} ---")
                print(json.dumps(response, indent=2))
                
                # Extract text if available
                if "serverContent" in response:
                    server_content = response["serverContent"]
                    
                    # Check for output transcription (text response)
                    if "outputTranscription" in server_content:
                        text = server_content["outputTranscription"]["text"]
                        full_text += text
                        print(f"\n🤖 Gemini: {text}")
                    
                    # Check for turn complete
                    if "turnComplete" in server_content:
                        print("\n✅ Turn complete!")
                        break
                
                # Limit responses to prevent infinite loop
                if response_count >= 10:
                    print("\n⚠️  Reached max responses, stopping...")
                    break
            
            if full_text:
                print("\n" + "="*50)
                print("🎉 SUCCESS! Gemini Live API is working!")
                print("="*50)
                print(f"\nFull response: {full_text}")
                return True
            else:
                print("\n⚠️  No text response received")
                return False
                
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    print("Starting test...\n")
    success = asyncio.run(test_connection())
    
    if success:
        print("\n✅ All tests passed!")
        print("\nNext steps:")
        print("1. Install PyAudio for audio support")
        print("2. Run full interview agent with audio")
    else:
        print("\n❌ Test failed")
