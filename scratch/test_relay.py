import asyncio
import websockets
import json

async def test_connect():
    try:
        async with websockets.connect("ws://localhost:9001") as websocket:
            print("Connected to relay!")
            await websocket.send(json.dumps({"text": "Hello"}))
            print("Sent hello")
            # Wait for a response or timeout
            try:
                response = await asyncio.wait_for(websocket.recv(), timeout=5)
                print(f"Received: {response}")
            except asyncio.TimeoutError:
                print("Timed out waiting for response")
    except Exception as e:
        print(f"Connection failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_connect())
