# 🎤 Mirai Interview Agent - Complete Guide

> **Status**: ✅ Fully Functional | **Version**: 2.0 | **Last Updated**: 2026-05-22

## 🎯 What Is This?

The Mirai Interview Agent is an AI-powered technical interview simulator that uses:
- **🧠 Groq API** for intelligent responses (LLaMA 3.3 70B)
- **🎤 Python + Edge TTS** for natural voice conversations
- **📹 Real-time proctoring** for authentic interview experience

## ⚡ Quick Start (5 Minutes)

### 1. Install Dependencies

```bash
# Node.js dependencies
npm install

# Python dependencies (Windows)
setup-voice.bat

# Python dependencies (macOS/Linux)
chmod +x setup-voice.sh && ./setup-voice.sh
```

### 2. Configure API Key

Create `.env.local`:
```env
GROQ_API_KEY="your_groq_api_key_here"
NEXT_PUBLIC_GROQ_API_KEY="your_groq_api_key_here"
```

Get your free key: https://console.groq.com

### 3. Start Application

```bash
npm run dev
```

Open: http://localhost:3000/grooming

### 4. Start Interview

1. Click **"Execute Synapse"**
2. Choose mode: Webcam / Screen / Audio
3. Select persona: Architect / Coach / Peer
4. Start chatting!

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| **`INTERVIEW_AGENT_SUMMARY.md`** | 📋 Complete overview and checklist |
| **`VOICE_ARCHITECTURE.md`** | 🏗️ Detailed architecture explanation |
| **`VOICE_SETUP_GUIDE.md`** | 🔧 Setup and troubleshooting |
| **`ARCHITECTURE_DIAGRAM.md`** | 📊 Visual diagrams and flows |
| **`INTERVIEW_AGENT_FIXES.md`** | 🐛 What was fixed and why |

## 🎮 Features

### Text Mode (Fast)
- ⚡ Real-time streaming responses
- 🚀 300ms - 3s response time
- 📝 Markdown + code highlighting
- 💬 Full conversation history

### Voice Mode (Immersive)
- 🎤 Voice input (Speech-to-Text)
- 🔊 Voice output (Text-to-Speech)
- 👤 Multiple voice personas
- ⏱️ 2s - 5s response time

### Interview Features
- 🎯 Topic quick chips (System Design, DSA, etc.)
- 👁️ Gaze tracking (proctoring)
- 📊 Cognitive metrics
- 🎨 Beautiful UI with animations

## 🏗️ Architecture

### Text Path (Direct Groq)
```
User → /api/chat → Groq LLaMA → Streaming → UI
        ⚡ 300ms - 3s
```

### Voice Path (Python Pipeline)
```
User → Mic → /api/voice → Python:
                           ├─ Groq Whisper (STT)
                           ├─ Groq LLaMA (LLM)
                           └─ Edge TTS (TTS)
                         → Audio + Text → UI
        ⏱️ 2s - 5s
```

See `ARCHITECTURE_DIAGRAM.md` for detailed diagrams.

## 🔧 Troubleshooting

### ❌ Text not streaming?
1. Check browser console for errors
2. Verify `GROQ_API_KEY` in `.env.local`
3. Check Groq API status: https://status.groq.com
4. Try toggling Fast/Deep model

### ❌ Voice not working?
1. Verify Python installed: `python --version`
2. Install dependencies: `pip install -r requirements.txt`
3. Test script: `echo '{"prompt":"test","input":"hi","persona":"architect"}' | python src/scripts/cosy_reply.py`
4. Check microphone permissions in browser

### ❌ Slow responses?
1. Use **Fast** model instead of Deep
2. Check internet connection
3. Use text mode (much faster than voice)

See `VOICE_SETUP_GUIDE.md` for complete troubleshooting.

## 📊 Performance

| Mode | Model | Response Time | Quality |
|------|-------|---------------|---------|
| Text | Fast (8B) | 0.7-1.2s | Good |
| Text | Deep (70B) | 1.4-2.5s | Excellent |
| Voice | Deep (70B) | 2.2-5.0s | Excellent + Audio |

## 🎯 Use Cases

### For Candidates
- 🎓 Practice technical interviews
- 💪 Build confidence
- 📈 Track progress
- 🎤 Improve communication skills

### For Recruiters
- 🔍 Screen candidates efficiently
- 📊 Standardized evaluation
- 🎥 Record sessions
- 📝 Automated scoring (future)

### For Educators
- 👨‍🏫 Teach interview skills
- 📚 Provide practice platform
- 🎯 Customize scenarios
- 📊 Track student progress

## 🚀 Advanced Usage

### Custom Personas

Edit `src/scripts/cosy_reply.py`:
```python
voice_map = {
    "architect": "en-US-AvaNeural",
    "coach": "en-GB-SoniaNeural",
    "peer": "en-US-AndrewNeural",
    "custom": "en-US-JennyNeural",  # Add your own!
}
```

### Adjust Voice Speed

```python
communicate = edge_tts.Communicate(
    text, 
    voice,
    rate="+20%"  # Faster speech
)
```

### Change Models

Edit `src/lib/models.ts`:
```typescript
export const GROQ_FAST_MODEL = "llama-3.1-8b-instant"
export const GROQ_DEEP_MODEL = "llama-3.3-70b-versatile"
```

## 🧪 Testing

### Test Text API
```bash
# Open test-interview-agent.html in browser
# Or use curl:
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"What is React?"}],"model":"llama-3.3-70b-versatile","stream":false}'
```

### Test Voice API
```bash
echo '{"prompt":"You are a technical interviewer","input":"What is a closure?","persona":"architect"}' | python src/scripts/cosy_reply.py
```

### Test in Browser
1. Open DevTools (F12)
2. Go to Console
3. Run test commands (see `test-interview-agent.html`)

## 📦 Dependencies

### Node.js
- `next` - React framework
- `groq-sdk` - Groq API client
- `framer-motion` - Animations
- `lucide-react` - Icons

### Python
- `groq` - Groq API client
- `edge-tts` - Text-to-Speech
- `python-dotenv` - Environment variables

See `package.json` and `requirements.txt` for complete lists.

## 🔐 Security

- ✅ API keys stored in `.env.local` (not committed)
- ✅ No audio data stored permanently
- ✅ User permissions requested on-demand
- ✅ Input sanitization
- ✅ Rate limiting (future)

## 🌟 Future Enhancements

### Short Term
- [ ] Voice speed/pitch controls
- [ ] Response caching
- [ ] More personas
- [ ] Better VAD sensitivity

### Medium Term
- [ ] Premium TTS (ElevenLabs)
- [ ] Voice cloning
- [ ] Multi-language support
- [ ] Real-time voice streaming

### Long Term
- [ ] Full duplex conversation
- [ ] Emotion detection
- [ ] Voice biometrics
- [ ] Custom voice training

## 🤝 Contributing

Contributions welcome! Please:
1. Read the documentation
2. Test your changes
3. Update relevant docs
4. Submit PR with description

## 📄 License

This project is part of Mirai and follows the same license.

## 🙏 Credits

- **Groq**: LLaMA 3.3 70B, Whisper Large V3
- **Microsoft**: Edge TTS
- **Meta**: LLaMA models
- **OpenAI**: Whisper architecture

## 📞 Support

- **Documentation**: Read the guides in this folder
- **Issues**: Check console logs and terminal output
- **API Status**: https://status.groq.com
- **Community**: Share your experience!

## 🎓 Learning Resources

- [Groq Documentation](https://console.groq.com/docs)
- [Edge TTS GitHub](https://github.com/rany2/edge-tts)
- [LLaMA Models](https://ai.meta.com/llama/)
- [Whisper Paper](https://openai.com/research/whisper)

---

**Made with ❤️ for better technical interviews**

**Questions?** Read the docs or check the console logs!

**Working?** Great! Now go ace that interview! 🚀
