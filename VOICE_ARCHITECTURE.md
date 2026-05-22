# 🎤 Interview Agent Voice Architecture

## Overview

The Mirai Interview Agent uses a **hybrid architecture** that optimizes for speed and quality:

- **🧠 Brain (Text Generation)**: Groq API with LLaMA 3.3 70B
- **🎤 Voice (Speech)**: Python with Edge TTS

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    UNIFIED INTERVIEWER                       │
│                  (UnifiedInterviewer.tsx)                    │
└─────────────────────────────────────────────────────────────┘
                            │
                            ├─── TEXT INPUT
                            │    (Keyboard/Topic Chips)
                            │         │
                            │         ▼
                            │    ┌──────────────────┐
                            │    │  /api/chat       │
                            │    │  (Next.js API)   │
                            │    └──────────────────┘
                            │         │
                            │         ▼
                            │    ┌──────────────────┐
                            │    │  Groq API        │
                            │    │  LLaMA 3.3 70B   │
                            │    │  Streaming       │
                            │    └──────────────────┘
                            │         │
                            │         ▼
                            │    Real-time text stream
                            │    (~300-800ms TTFT)
                            │
                            └─── VOICE INPUT
                                 (Microphone/VAD)
                                      │
                                      ▼
                                 ┌──────────────────┐
                                 │  /api/voice      │
                                 │  (Next.js API)   │
                                 └──────────────────┘
                                      │
                                      ▼
                                 ┌──────────────────┐
                                 │  cosy_reply.py   │
                                 │  (Python Script) │
                                 └──────────────────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
                    ▼                 ▼                 ▼
            ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
            │ Phase 1: STT │  │ Phase 2: LLM │  │ Phase 3: TTS │
            │              │  │              │  │              │
            │ Groq Whisper │  │ Groq LLaMA   │  │  Edge TTS    │
            │ Large V3     │  │ 3.3 70B      │  │  (Microsoft) │
            │              │  │              │  │              │
            │ Audio → Text │  │ Text → Text  │  │ Text → Audio │
            └──────────────┘  └──────────────┘  └──────────────┘
                    │                 │                 │
                    └─────────────────┴─────────────────┘
                                      │
                                      ▼
                            { text, audioB64, mimeType }
                                      │
                                      ▼
                            Play audio + Show text
```

## Path Comparison

### 📝 Text Path (Fast)
**Use Case**: Typing questions, clicking topic chips

**Flow**:
1. User types message
2. Frontend calls `/api/chat` with streaming enabled
3. Groq API streams response in real-time
4. Text appears word-by-word in UI

**Performance**:
- ⚡ **TTFT**: 300-800ms (Time To First Token)
- 🚀 **Total**: 1-3 seconds for full response
- 📊 **Tokens/sec**: ~100-150 tokens/sec

**Models**:
- Fast: `llama-3.1-8b-instant` (~200-400ms TTFT)
- Deep: `llama-3.3-70b-versatile` (~400-800ms TTFT)

### 🎤 Voice Path (Multimodal)
**Use Case**: Speaking into microphone, voice interview simulation

**Flow**:
1. User speaks (VAD detects speech)
2. Audio captured as base64
3. Frontend calls `/api/voice` with audio payload
4. Python script processes in 3 phases:
   - **Phase 1 (STT)**: Groq Whisper converts audio → text
   - **Phase 2 (LLM)**: Groq LLaMA generates response
   - **Phase 3 (TTS)**: Edge TTS converts text → audio
5. Audio plays + text displays

**Performance**:
- 🎤 **STT**: ~500-1000ms (Whisper Large V3)
- 🧠 **LLM**: ~1-2 seconds (LLaMA 3.3 70B)
- 🔊 **TTS**: ~500-1500ms (Edge TTS)
- ⏱️ **Total**: 2-5 seconds end-to-end

**Voice Personas**:
- `architect`: en-US-AvaNeural (Professional female)
- `coach`: en-GB-SoniaNeural (British female)
- `peer`: en-US-AndrewNeural (Casual male)

## Why This Architecture?

### ✅ Advantages

1. **Speed Optimization**
   - Text path bypasses Python subprocess overhead
   - Streaming provides instant feedback
   - Voice path only used when needed

2. **Quality**
   - Groq provides state-of-the-art LLaMA models
   - Whisper Large V3 for accurate transcription
   - Edge TTS for natural-sounding voices

3. **Reliability**
   - Edge TTS is free, fast, and doesn't require API keys
   - Groq has 99.9% uptime
   - Fallback paths for errors

4. **Cost Efficiency**
   - Groq is free for reasonable usage
   - Edge TTS is completely free
   - No expensive TTS APIs needed

### ⚠️ Trade-offs

1. **Voice Latency**
   - 2-5 seconds for voice responses
   - Acceptable for interview simulation
   - Text path is instant alternative

2. **Python Dependency**
   - Requires Python 3.10+ installed
   - Need to install dependencies
   - Subprocess overhead (~200-500ms)

3. **Voice Quality**
   - Edge TTS is good but not perfect
   - CosyVoice/VoxCPM disabled due to latency
   - Could upgrade to ElevenLabs for premium quality

## Setup Instructions

### 1. Install Python Dependencies

```bash
# Make sure Python 3.10+ is installed
python --version

# Install dependencies
pip install -r requirements.txt
```

### 2. Configure Environment Variables

Ensure `.env.local` has:

```env
GROQ_API_KEY="your_groq_api_key_here"
NEXT_PUBLIC_GROQ_API_KEY="your_groq_api_key_here"
```

Get your Groq API key from: https://console.groq.com

### 3. Test Voice System

```bash
# Test Python script directly
echo '{"prompt":"You are a technical interviewer","input":"What is React?","persona":"architect"}' | python src/scripts/cosy_reply.py
```

Expected output:
```json
{
  "text": "React is a JavaScript library for building user interfaces...",
  "audioB64": "base64_encoded_audio_data...",
  "mimeType": "audio/mpeg"
}
```

### 4. Test in Browser

1. Start dev server: `npm run dev`
2. Navigate to: http://localhost:3000/grooming
3. Click "Execute Synapse"
4. Try both:
   - **Text**: Type a question and press Enter
   - **Voice**: Click microphone and speak

## Troubleshooting

### Voice Not Working

**Symptom**: Microphone button doesn't respond or no audio plays

**Solutions**:
1. Check browser console for errors
2. Verify Python is installed: `python --version`
3. Install dependencies: `pip install -r requirements.txt`
4. Check API key is set in `.env.local`
5. Test Python script directly (see above)

### Slow Voice Responses

**Symptom**: Voice takes >10 seconds to respond

**Solutions**:
1. Check internet connection
2. Verify Groq API is accessible
3. Try text path to isolate issue
4. Check Python script logs in terminal

### Audio Not Playing

**Symptom**: Text appears but no audio

**Solutions**:
1. Check browser audio permissions
2. Verify audio output device is working
3. Check browser console for audio errors
4. Try different browser (Chrome recommended)

### STT Not Transcribing

**Symptom**: Voice input not converted to text

**Solutions**:
1. Check microphone permissions
2. Verify VAD is detecting speech (watch for visual indicator)
3. Speak clearly and wait for VAD to finish
4. Check Groq API quota/limits

## Performance Benchmarks

### Text Path (Groq Direct)
```
Fast Model (llama-3.1-8b-instant):
├─ TTFT: 200-400ms
├─ Tokens/sec: 150-200
└─ Total (100 tokens): 0.7-1.2s

Deep Model (llama-3.3-70b-versatile):
├─ TTFT: 400-800ms
├─ Tokens/sec: 100-150
└─ Total (100 tokens): 1.4-2.5s
```

### Voice Path (Python + Groq + Edge TTS)
```
Full Pipeline:
├─ STT (Whisper): 500-1000ms
├─ LLM (LLaMA): 1000-2000ms
├─ TTS (Edge): 500-1500ms
├─ Overhead: 200-500ms
└─ Total: 2.2-5.0s
```

## Future Improvements

### Short Term
- [ ] Add voice activity detection (VAD) visual feedback
- [ ] Implement audio queue for multiple responses
- [ ] Add voice speed/pitch controls
- [ ] Cache common TTS responses

### Medium Term
- [ ] Upgrade to ElevenLabs for premium voice quality
- [ ] Add voice cloning for personalized interviewer
- [ ] Implement real-time voice streaming (no wait)
- [ ] Add emotion detection from voice tone

### Long Term
- [ ] Full duplex voice conversation (interrupt support)
- [ ] Multi-language support (Spanish, French, etc.)
- [ ] Voice biometrics for candidate identification
- [ ] Real-time accent adaptation

## API Reference

### POST /api/chat
**Purpose**: Text-based chat with streaming

**Request**:
```json
{
  "messages": [
    { "role": "system", "content": "You are a technical interviewer" },
    { "role": "user", "content": "What is a closure?" }
  ],
  "model": "llama-3.3-70b-versatile",
  "stream": true
}
```

**Response**: Server-Sent Events (SSE) stream of text chunks

### POST /api/voice
**Purpose**: Voice-based chat with TTS

**Request**:
```json
{
  "prompt": "You are a technical interviewer",
  "input": "What is a closure?",
  "audio": "base64_encoded_audio_data",
  "persona": "architect"
}
```

**Response**:
```json
{
  "text": "A closure is a function that has access to variables...",
  "audioB64": "base64_encoded_audio_data",
  "mimeType": "audio/mpeg"
}
```

## Credits

- **Groq**: LLaMA 3.3 70B, Whisper Large V3
- **Microsoft**: Edge TTS
- **Meta**: LLaMA models
- **OpenAI**: Whisper architecture

## License

This voice system is part of the Mirai Interview Agent and follows the same license as the main project.
