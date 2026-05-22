"""
Test if the API key works with standard Gemini API
This will help us determine if the issue is with the Live API specifically
"""

import os
from google import genai

API_KEY = os.environ.get("GEMINI_API_KEY", "AIzaSyCe1aj_MZrlpyd6FeMmYWbJ8Dfg_VlQ8hM")

print(f"✅ Testing API Key: {API_KEY[:10]}...")
print("\n" + "="*50)
print("Testing Standard Gemini API")
print("="*50 + "\n")

try:
    # Initialize client with v1alpha
    client = genai.Client(
        api_key=API_KEY,
        http_options={"api_version": "v1alpha"}
    )
    print("✅ Client initialized (v1alpha)")
    
    # List available models first
    print("\n📋 Listing available models...")
    try:
        models = client.models.list()
        print("\nAvailable models:")
        for model in models:
            print(f"  - {model.name}")
    except Exception as e:
        print(f"⚠️  Could not list models: {e}")
    
    # Try to generate content
    print("\n📤 Sending test prompt with gemini-2.5-flash...")
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents="Hello! Please respond with a brief greeting."
    )
    
    print("✅ Response received!")
    print("\n" + "="*50)
    print("🎉 SUCCESS! API Key works with standard Gemini API")
    print("="*50)
    print(f"\nResponse: {response.text}")
    print("\n⚠️  However, the Live API still returns errors.")
    print("This suggests the API key doesn't have Live API access.")
    print("\nNext steps:")
    print("1. Check if Live API requires special enrollment")
    print("2. Verify billing is enabled")
    print("3. Try requesting Live API access at:")
    print("   https://ai.google.dev/gemini-api/docs/live-api")
    
except Exception as e:
    print(f"\n❌ Error: {e}")
    print("\nThis means the API key itself has issues.")
    print("Please verify:")
    print("1. The API key is correct")
    print("2. The API key hasn't been restricted or revoked")
    print("3. You have internet connection")
    import traceback
    traceback.print_exc()
