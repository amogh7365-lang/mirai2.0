# 🎤 Voice Setup Guide - Mirai Interview Agent

## Quick Start (5 minutes)

### 1. Install Python Dependencies

**Windows:**
```bash
setup-voice.bat
```

**macOS/Linux:**
```bash
chmod +x setup-voice.sh
./setup-voice.sh
```

**Manual Installation:**
```bash
pip install -r requirements.txt
```

### 2. Verify Setup

Test the voice script directly:

```bash
echo '{"prompt":"You are a technical interviewer","input":"What is React?","persona":"architect"}' | python src/scripts/cosy_reply.py
```

Expected output:
```json
{
  "text": "React is a JavaScript library...",
  "audioB64": "base64_audio_data...",
  "mimeType": "audio/mpeg"
}
```

### 3. Start the Application

```bash
npm run dev
```

Navigate to: http://localhost:3000/grooming

### 4. Test Voice Features

1. Click **"Execute Synapse"** button
2. Choose a mode:
   - **Webcam**: Uses camera for proctoring
   - **Screen**: Shares screen
   - **Audio**: Voice only (recommended for testing)
3. Select a persona (Architect/Coach/Peer)
4. Try both input methods:
   - **Text**: Type and press Enter (fast, 1-3s)
   - **Voice**: Click mic and speak (slower, 2-5s)

## Architecture

### Text Input → Groq API (Fast Path)
```
User types → /api/chat → Groq LLaMA → Streaming response
⚡ 300ms - 3s
```

### Voice Input → Python + Groq + TTS (Voice Path)
```
User speaks → /api/voice → Python script:
  1. STT (Groq Whisper) → Audio to text
  2. LLM (Groq LLaMA) → Generate response
  3. TTS (Edge TTS) → Text to audio
→ Audio plays + text displays
⏱️ 2s - 5s
```

## Dependencies

### Required
- **Python 3.10+**: Core runtime
- **groq**: Groq API client for LLM and STT
- **edge-tts**: Microsoft Edge TTS for voice synthesis
- **python-dotenv**: Environment variable management

### Optional
- **pypdfium2**: PDF processing for resume parsing
- **gradio-client**: Advanced TTS (currently disabled)

## Configuration

### Environment Variables (.env.local)

```env
# Required for both text and voice
GROQ_API_KEY="your_groq_api_key_here"
NEXT_PUBLIC_GROQ_API_KEY="your_groq_api_key_here"

# Optional: Other services
GEMINI_API_KEY="your_gemini_key"
NEXT_PUBLIC_GEMINI_API_KEY="your_gemini_key"
```

Get your Groq API key: https://console.groq.com

### Voice Personas

Edit `src/scripts/cosy_reply.py` to customize voices:

```python
voice_map = {
    "architect": "en-US-AvaNeural",      # Professional female
    "coach": "en-GB-SoniaNeural",        # British female
    "peer": "en-US-AndrewNeural",        # Casual male
    "default": "en-US-AvaNeural"
}
```

Available Edge TTS voices: https://speech.microsoft.com/portal/voicegallery

## Troubleshooting

### ❌ "Python not found"

**Solution:**
- **Windows**: `winget install Python.Python.3.12`
- **macOS**: `brew install python3`
- **Ubuntu**: `sudo apt install python3`

Verify: `python --version` or `python3 --version`

### ❌ "pip: command not found"

**Solution:**
```bash
# Windows
python -m ensurepip --upgrade

# macOS/Linux
python3 -m ensurepip --upgrade
```

### ❌ "GROQ_API_KEY not found"

**Solution:**
1. Create `.env.local` in project root
2. Add: `GROQ_API_KEY="your_key_here"`
3. Get key from: https://console.groq.com
4. Restart dev server

### ❌ Voice script fails with "ModuleNotFoundError"

**Solution:**
```bash
# Reinstall dependencies
pip install -r requirements.txt

# Or install individually
pip install groq edge-tts python-dotenv
```

### ❌ "Permission denied" on setup script

**Solution (macOS/Linux):**
```bash
chmod +x setup-voice.sh
./setup-voice.sh
```

### ❌ Audio doesn't play

**Checklist:**
1. ✅ Browser audio permissions granted?
2. ✅ Audio output device working?
3. ✅ Check browser console for errors
4. ✅ Try different browser (Chrome recommended)
5. ✅ Volume not muted?

### ❌ Microphone not working

**Checklist:**
1. ✅ Browser microphone permissions granted?
2. ✅ Microphone connected and working?
3. ✅ Check browser console for errors
4. ✅ Try different browser
5. ✅ Test microphone in system settings

### ❌ Voice responses are slow (>10s)

**Possible causes:**
1. Slow internet connection
2. Groq API rate limiting
3. Python subprocess overhead
4. TTS generation delay

**Solutions:**
- Use text input instead (much faster)
- Check internet speed
- Verify Groq API status
- Try Fast model instead of Deep

### ❌ "Invalid JSON from voice module"

**Solution:**
1. Test Python script directly (see Verify Setup)
2. Check for Python print statements in script
3. Ensure all output is valid JSON
4. Check Python dependencies are installed

## Performance Optimization

### For Faster Voice Responses

1. **Use Fast Model**
   - Toggle to "Fast" mode in UI
   - Uses `llama-3.1-8b-instant` (~200-400ms)

2. **Reduce Response Length**
   - Edit `src/scripts/cosy_reply.py`
   - Change `max_tokens=150` to lower value

3. **Cache Common Responses**
   - Implement response caching
   - Store frequently asked questions

4. **Upgrade TTS**
   - Consider ElevenLabs API (premium)
   - Or use local TTS models

### For Better Voice Quality

1. **Upgrade to Premium TTS**
   ```python
   # In cosy_reply.py, replace Edge TTS with:
   # - ElevenLabs (best quality, paid)
   # - Google Cloud TTS (good quality, paid)
   # - Azure TTS (good quality, paid)
   ```

2. **Enable CosyVoice**
   - Uncomment CosyVoice code in `cosy_reply.py`
   - Install: `pip install gradio-client`
   - Note: Adds 2-3s latency

3. **Adjust Voice Settings**
   ```python
   # Add rate/pitch/volume to Edge TTS
   communicate = edge_tts.Communicate(
       text, 
       voice,
       rate="+10%",    # Faster speech
       pitch="+5Hz"    # Higher pitch
   )
   ```

## Advanced Configuration

### Custom Voice Personas

Add new personas in `src/scripts/cosy_reply.py`:

```python
voice_map = {
    "architect": "en-US-AvaNeural",
    "coach": "en-GB-SoniaNeural",
    "peer": "en-US-AndrewNeural",
    "friendly": "en-US-JennyNeural",      # Add this
    "professional": "en-US-GuyNeural",    # Add this
    "default": "en-US-AvaNeural"
}
```

Then update `UnifiedInterviewer.tsx` to add UI option.

### Multi-Language Support

```python
# In cosy_reply.py
voice_map = {
    "spanish": "es-ES-ElviraNeural",
    "french": "fr-FR-DeniseNeural",
    "german": "de-DE-KatjaNeural",
    "japanese": "ja-JP-NanamiNeural",
}
```

### Voice Speed Control

```python
# Faster speech
communicate = edge_tts.Communicate(text, voice, rate="+20%")

# Slower speech
communicate = edge_tts.Communicate(text, voice, rate="-20%")
```

## Testing

### Unit Test Voice Script

```bash
# Test STT only
echo '{"prompt":"Test","input":"","audio":"base64_audio_here","persona":"architect"}' | python src/scripts/cosy_reply.py

# Test LLM only
echo '{"prompt":"You are a test","input":"What is 2+2?","persona":"architect"}' | python src/scripts/cosy_reply.py

# Test full pipeline
python src/scripts/cosy_reply.py < scratch/voice_test_silent.json
```

### Integration Test

Use the test page: `test-interview-agent.html`

Or test in browser:
1. Open DevTools (F12)
2. Go to Console
3. Run:
```javascript
fetch('/api/voice', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    prompt: 'You are a technical interviewer',
    input: 'What is React?',
    persona: 'architect'
  })
}).then(r => r.json()).then(console.log)
```

## FAQ

### Q: Why is voice slower than text?

**A:** Voice requires 3 steps (STT → LLM → TTS) while text only needs LLM. This is normal for voice systems.

### Q: Can I use a different TTS provider?

**A:** Yes! Edit `src/scripts/cosy_reply.py` and replace Edge TTS with your preferred provider (ElevenLabs, Google, Azure, etc.)

### Q: Does voice work offline?

**A:** No, it requires internet for Groq API (STT + LLM) and Edge TTS.

### Q: Can I use my own voice?

**A:** Yes! Use voice cloning services like ElevenLabs or Resemble AI, then integrate their API.

### Q: Why Python instead of Node.js?

**A:** Python has better ML/AI library support. We could port to Node.js but would lose some features.

### Q: Is my voice data stored?

**A:** No, audio is processed in real-time and not stored. Groq may log requests per their privacy policy.

## Support

- **Documentation**: See `VOICE_ARCHITECTURE.md`
- **Issues**: Check browser console and terminal logs
- **API Status**: https://status.groq.com
- **Edge TTS Docs**: https://github.com/rany2/edge-tts

## Next Steps

1. ✅ Complete setup (you're here!)
2. 🎤 Test voice features
3. 🎨 Customize personas
4. 🚀 Deploy to production
5. 📊 Monitor performance
6. 🔧 Optimize as needed

Happy interviewing! 🚀
