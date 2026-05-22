# 🏗️ Interview Agent Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                               │
│                   (UnifiedInterviewer.tsx)                           │
│                                                                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │
│  │   Persona    │  │  Fast/Deep   │  │  Mode Select │              │
│  │   Selector   │  │    Toggle    │  │  Cam/Screen  │              │
│  └──────────────┘  └──────────────┘  └──────────────┘              │
│                                                                       │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │                    Chat Transcript                             │  │
│  │  ┌─────────────────────────────────────────────────────────┐  │  │
│  │  │ User: What is a closure in JavaScript?                   │  │  │
│  │  └─────────────────────────────────────────────────────────┘  │  │
│  │  ┌─────────────────────────────────────────────────────────┐  │  │
│  │  │ AI: A closure is a function that has access to...       │  │  │
│  │  │     [Streaming with markdown + code blocks]             │  │  │
│  │  └─────────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                       │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  [Type message...] 🎤 [Send]                                  │  │
│  └───────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ User Input
                              ▼
                    ┌─────────────────┐
                    │  Input Router   │
                    └─────────────────┘
                              │
                ┌─────────────┴─────────────┐
                │                           │
         TEXT INPUT                   VOICE INPUT
                │                           │
                ▼                           ▼
```

## Text Path (Fast - Direct Groq)

```
┌──────────────────────────────────────────────────────────────────┐
│                         TEXT PATH                                 │
│                    (300ms - 3 seconds)                            │
└──────────────────────────────────────────────────────────────────┘

User types message
       │
       ▼
┌─────────────────┐
│  submitTurn()   │  ← UnifiedInterviewer.tsx
└─────────────────┘
       │
       ▼
┌─────────────────┐
│ useStreamingChat│  ← src/hooks/useStreamingChat.ts
│    .send()      │
└─────────────────┘
       │
       │ POST /api/chat
       │ { messages, model, stream: true }
       ▼
┌─────────────────┐
│  /api/chat      │  ← src/app/api/chat/route.ts
│  (Next.js API)  │
└─────────────────┘
       │
       │ HTTP Request
       ▼
┌─────────────────┐
│   Groq API      │  ← https://api.groq.com
│                 │
│ Models:         │
│ • llama-3.1-8b  │  (Fast: 200-400ms TTFT)
│ • llama-3.3-70b │  (Deep: 400-800ms TTFT)
└─────────────────┘
       │
       │ Server-Sent Events (SSE)
       │ Streaming chunks
       ▼
┌─────────────────┐
│  ReadableStream │
│  Text chunks    │
└─────────────────┘
       │
       │ Real-time updates
       ▼
┌─────────────────┐
│  currentStream  │  ← State updates in real-time
│  state update   │
└─────────────────┘
       │
       │ On completion
       ▼
┌─────────────────┐
│  onComplete()   │  ← Add to messages array
│  Add to history │
└─────────────────┘
       │
       ▼
   Display in UI
```

## Voice Path (Immersive - Python + Groq + TTS)

```
┌──────────────────────────────────────────────────────────────────┐
│                        VOICE PATH                                 │
│                     (2 - 5 seconds)                               │
└──────────────────────────────────────────────────────────────────┘

User speaks into microphone
       │
       ▼
┌─────────────────┐
│  useSimpleVAD   │  ← src/hooks/useSimpleVAD.ts
│  Voice Activity │
│   Detection     │
└─────────────────┘
       │
       │ Detects speech start/end
       │ Records audio
       ▼
┌─────────────────┐
│  MediaRecorder  │  ← Browser API
│  Captures audio │
└─────────────────┘
       │
       │ On silence detected
       │ Convert to base64
       ▼
┌─────────────────┐
│  audioB64       │  ← Base64 encoded audio
│  (WebM format)  │
└─────────────────┘
       │
       │ POST /api/voice
       │ { prompt, input, audio, persona }
       ▼
┌─────────────────┐
│  /api/voice     │  ← src/app/api/voice/route.ts
│  (Next.js API)  │
└─────────────────┘
       │
       │ Spawn Python subprocess
       │ Send JSON via stdin
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                    PYTHON SCRIPT                                 │
│                  (cosy_reply.py)                                 │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ PHASE 1: Speech-to-Text (STT)                           │   │
│  │                                                           │   │
│  │  Audio base64 → Decode → BytesIO                        │   │
│  │       │                                                   │   │
│  │       ▼                                                   │   │
│  │  ┌──────────────────┐                                    │   │
│  │  │  Groq Whisper    │  ← whisper-large-v3               │   │
│  │  │  Large V3        │     500-1000ms                     │   │
│  │  └──────────────────┘                                    │   │
│  │       │                                                   │   │
│  │       ▼                                                   │   │
│  │  Transcribed text                                        │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ PHASE 2: Language Model (LLM)                           │   │
│  │                                                           │   │
│  │  System prompt + User text                              │   │
│  │       │                                                   │   │
│  │       ▼                                                   │   │
│  │  ┌──────────────────┐                                    │   │
│  │  │  Groq LLaMA      │  ← llama-3.3-70b-versatile        │   │
│  │  │  3.3 70B         │     1000-2000ms                    │   │
│  │  │  max_tokens=150  │     (Brief for TTS)               │   │
│  │  └──────────────────┘                                    │   │
│  │       │                                                   │   │
│  │       ▼                                                   │   │
│  │  AI response text                                        │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ PHASE 3: Text-to-Speech (TTS)                           │   │
│  │                                                           │   │
│  │  AI text + Persona voice mapping                        │   │
│  │       │                                                   │   │
│  │       ▼                                                   │   │
│  │  ┌──────────────────┐                                    │   │
│  │  │  Edge TTS        │  ← Microsoft Edge TTS             │   │
│  │  │  (async)         │     500-1500ms                     │   │
│  │  │                  │     Free, reliable                 │   │
│  │  └──────────────────┘                                    │   │
│  │       │                                                   │   │
│  │       ▼                                                   │   │
│  │  Audio file (MP3) → Base64 encode                       │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                   │
│  Output JSON:                                                    │
│  {                                                                │
│    "text": "AI response...",                                     │
│    "audioB64": "base64_audio_data...",                          │
│    "mimeType": "audio/mpeg"                                      │
│  }                                                                │
└─────────────────────────────────────────────────────────────────┘
       │
       │ Return to Node.js
       ▼
┌─────────────────┐
│  Parse JSON     │  ← /api/voice route
│  response       │
└─────────────────┘
       │
       │ Send to frontend
       ▼
┌─────────────────┐
│  Play audio     │  ← new Audio().play()
│  Show text      │     Add to messages
└─────────────────┘
       │
       ▼
   Display in UI
```

## Voice Persona Mapping

```
┌─────────────────────────────────────────────────────────────┐
│                    VOICE PERSONAS                            │
└─────────────────────────────────────────────────────────────┘

Persona: "architect"
    ↓
Voice: en-US-AvaNeural
    ↓
Character: Professional female, authoritative
    ↓
Use case: Technical systems interview

Persona: "coach"
    ↓
Voice: en-GB-SoniaNeural
    ↓
Character: British female, supportive
    ↓
Use case: Behavioral coaching

Persona: "peer"
    ↓
Voice: en-US-AndrewNeural
    ↓
Character: Casual male, friendly
    ↓
Use case: Peer technical discussion
```

## Data Flow Comparison

```
┌─────────────────────────────────────────────────────────────┐
│                    TEXT vs VOICE                             │
└─────────────────────────────────────────────────────────────┘

TEXT PATH:
User → Frontend → /api/chat → Groq API → Stream → UI
       ↑_____________________________________________↑
                    300ms - 3s

VOICE PATH:
User → Mic → VAD → Frontend → /api/voice → Python:
                                              ├─ Groq Whisper (STT)
                                              ├─ Groq LLaMA (LLM)
                                              └─ Edge TTS (TTS)
                                           → Audio + Text → UI
       ↑_____________________________________________________↑
                         2s - 5s
```

## State Management

```
┌─────────────────────────────────────────────────────────────┐
│                   REACT STATE FLOW                           │
└─────────────────────────────────────────────────────────────┘

UnifiedInterviewer Component:
├─ messages: Message[]           ← Chat history
├─ inputVal: string              ← Current input
├─ isActive: boolean             ← Session active?
├─ activePersona: Persona        ← Selected persona
├─ modelSpeed: ModelSpeed        ← Fast/Deep toggle
├─ mediaStream: MediaStream      ← Camera/screen
└─ connected: boolean            ← Connection status

useStreamingChat Hook:
├─ isStreaming: boolean          ← Currently streaming?
├─ currentStream: string         ← Live stream content
└─ abortRef: AbortController     ← Cancel requests

useSimpleVAD Hook:
├─ isSpeaking: boolean           ← User speaking?
├─ audioContextRef: AudioContext ← Audio processing
└─ mediaRecorderRef: MediaRecorder ← Recording
```

## Error Handling Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    ERROR HANDLING                            │
└─────────────────────────────────────────────────────────────┘

Request Error
    │
    ├─ Network Error
    │   └─ Show: "Connection error: Check internet"
    │
    ├─ API Key Invalid
    │   └─ Show: "Invalid API key. Update .env.local"
    │
    ├─ Rate Limit
    │   └─ Show: "Rate limit exceeded. Try again later"
    │
    ├─ Model Error
    │   └─ Show: "Model unavailable. Try different model"
    │
    └─ Unknown Error
        └─ Show: "Error: [message]" + log to console

Voice Error
    │
    ├─ Python Not Found
    │   └─ Show: "Python not installed"
    │
    ├─ Dependencies Missing
    │   └─ Show: "Run: pip install -r requirements.txt"
    │
    ├─ STT Failed
    │   └─ Show: "Speech recognition failed"
    │
    ├─ TTS Failed
    │   └─ Show text only, no audio
    │
    └─ Microphone Error
        └─ Show: "Microphone permission denied"
```

## Performance Optimization

```
┌─────────────────────────────────────────────────────────────┐
│                  OPTIMIZATION POINTS                         │
└─────────────────────────────────────────────────────────────┘

1. Text Streaming
   ├─ Direct Groq API (no middleware)
   ├─ Server-Sent Events (SSE)
   └─ Real-time UI updates

2. Voice Processing
   ├─ Parallel processing where possible
   ├─ Brief responses (max_tokens=150)
   └─ Edge TTS (fast, free)

3. State Management
   ├─ Abort previous requests
   ├─ Clear stream on completion
   └─ Prevent duplicate requests

4. Caching (Future)
   ├─ Cache common responses
   ├─ Cache TTS audio
   └─ Preload frequent queries
```

## Security Considerations

```
┌─────────────────────────────────────────────────────────────┐
│                      SECURITY                                │
└─────────────────────────────────────────────────────────────┘

API Keys:
├─ Stored in .env.local (not committed)
├─ NEXT_PUBLIC_ prefix for client access
└─ Validated before use

User Input:
├─ Sanitized before sending to API
├─ No code execution from responses
└─ Rate limiting (future)

Audio Data:
├─ Not stored permanently
├─ Processed in memory
└─ Deleted after response

Permissions:
├─ Microphone: Requested on demand
├─ Camera: Requested on demand
└─ User can revoke anytime
```

---

**Legend:**
- `→` : Data flow
- `├─` : Branch/option
- `└─` : End of branch
- `▼` : Next step
- `↑` : Return/feedback
- `←` : Reference/note
