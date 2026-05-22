import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv(dotenv_path=".env.local")

def check_groq_vision():
    api_key = os.environ.get("GROQ_API_KEY", "")
    client = Groq(api_key=api_key)
    try:
        # Try a vision model
        completion = client.chat.completions.create(
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": "What is this?"},
                        {"type": "image_url", "image_url": {"url": "https://upload.wikimedia.org/wikipedia/commons/4/47/PNG_transparency_demonstration_1.png"}}
                    ]
                }
            ],
            model="llama-3.2-90b-vision-preview",
        )
        print(f"Groq Vision Success: {completion.choices[0].message.content}")
    except Exception as e:
        print(f"Groq Vision Error: {e}")

if __name__ == "__main__":
    check_groq_vision()
