import os
from groq import Groq
from dotenv import load_dotenv

load_dotenv(dotenv_path=".env.local")

def check_groq():
    api_key = os.environ.get("GROQ_API_KEY", "")
    if not api_key:
        print("No GROQ_API_KEY found")
        return
    
    client = Groq(api_key=api_key)
    try:
        completion = client.chat.completions.create(
            messages=[{"role": "user", "content": "Hello"}],
            model="llama-3.3-70b-versatile",
        )
        print(f"Groq Success: {completion.choices[0].message.content}")
    except Exception as e:
        print(f"Groq Error: {e}")

if __name__ == "__main__":
    check_groq()
