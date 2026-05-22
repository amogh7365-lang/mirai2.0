"use client"

import { useState, useRef, useEffect, useCallback, type ReactNode } from "react"
import { Bot, Mic, Video, Send, Loader2, Sparkles, Shield, Activity, Terminal, MessageSquare, Zap, Target, Network, Cpu, Fingerprint } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useMiraiStore } from "@/lib/store"
import { useProctoring } from "@/hooks/useProctoring"
import { useSimpleVAD } from "@/hooks/useSimpleVAD"
import { useStreamingChat, type StreamChatMessage } from "@/hooks/useStreamingChat"
import { resolveModel, type ModelSpeed } from "@/lib/models"

export type ChatMessage = { role: "system" | "user" | "assistant", content: string }
type Message = ChatMessage & { timestamp: number }
type Persona = "architect" | "coach" | "peer"

// ─── Topic chips ───────────────────────────────────────────────────────────
const TOPIC_CHIPS = [
  { label: "System Design",     prompt: "Give me a system design challenge: design a globally distributed rate-limiter from scratch. Walk me through it." },
  { label: "DSA",               prompt: "Give me a medium-hard algorithmic problem with constraints. I'll walk you through my approach." },
  { label: "Behavioral",        prompt: "Ask me a challenging behavioral question about technical disagreement or project leadership." },
  { label: "Live Coding",       prompt: "Give me a 20-minute coding challenge. Start with the problem statement and edge cases." },
  { label: "Cloud Architecture",prompt: "Quiz me on cloud-native patterns: reliability, observability, and cost optimization trade-offs." },
]

// ─── Markdown renderer ─────────────────────────────────────────────────────
function renderInline(text: string): ReactNode {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return parts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`"))
      return <code key={i} className="bg-white/10 text-cyan-300 px-1.5 py-0.5 rounded text-[11px] font-mono break-all">{part.slice(1, -1)}</code>
    if (part.startsWith("**") && part.endsWith("**"))
      return <strong key={i} className="text-white font-bold">{part.slice(2, -2)}</strong>
    if (part.startsWith("*") && part.endsWith("*"))
      return <em key={i} className="text-slate-300 italic">{part.slice(1, -1)}</em>
    return <span key={i}>{part}</span>
  })
}

function MarkdownText({ content }: { content: string }) {
  const lines = content.split("\n")
  const result: ReactNode[] = []
  let inCodeBlock = false
  let codeLang = ""
  let codeLines: string[] = []

  lines.forEach((line, i) => {
    if (line.startsWith("```")) {
      if (!inCodeBlock) {
        inCodeBlock = true
        codeLang = line.slice(3).trim()
        codeLines = []
      } else {
        inCodeBlock = false
        result.push(
          <div key={`cb-${i}`} className="my-3 rounded-xl overflow-hidden border border-white/10">
            {codeLang && (
              <div className="bg-white/5 px-4 py-1.5 text-[9px] font-mono text-cyan-400 uppercase tracking-wider border-b border-white/10">{codeLang}</div>
            )}
            <pre className="bg-black/50 px-4 py-3 text-[11px] font-mono text-slate-300 overflow-x-auto scrollbar-hide whitespace-pre">
              <code>{codeLines.join("\n")}</code>
            </pre>
          </div>
        )
        codeLines = []
        codeLang = ""
      }
      return
    }
    if (inCodeBlock) { codeLines.push(line); return }
    if (!line.trim()) { result.push(<div key={`br-${i}`} className="h-1.5" />); return }

    const bulletMatch = line.match(/^[-*]\s(.*)/)
    if (bulletMatch) {
      result.push(
        <div key={i} className="flex gap-2 items-start my-0.5">
          <span className="text-cyan-500 mt-0.5 shrink-0 text-xs">•</span>
          <span>{renderInline(bulletMatch[1])}</span>
        </div>
      )
      return
    }
    const numMatch = line.match(/^(\d+)\.\s(.*)/)
    if (numMatch) {
      result.push(
        <div key={i} className="flex gap-2 items-start my-0.5">
          <span className="text-cyan-500 font-mono text-[10px] mt-0.5 shrink-0 w-4">{numMatch[1]}.</span>
          <span>{renderInline(numMatch[2])}</span>
        </div>
      )
      return
    }
    result.push(<div key={i}>{renderInline(line)}</div>)
  })

  return <div className="text-[12px] leading-relaxed space-y-0.5">{result}</div>
}

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

// ─── Main component ────────────────────────────────────────────────────────
export function UnifiedInterviewer() {
  const { addAgentInsight } = useMiraiStore()
  const [isActive, setIsActive]       = useState(false)
  const [isStarting, setIsStarting]   = useState(false)
  const [activePersona, setActivePersona] = useState<Persona>("architect")
  const [mode, setMode]               = useState<"camera" | "screen" | "none">("camera")
  const [modelSpeed, setModelSpeed]   = useState<ModelSpeed>("deep")

  const [messages, setMessages]       = useState<Message[]>([])
  const [inputVal, setInputVal]       = useState("")
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null)
  const [mediaError, setMediaError]   = useState<string | null>(null)
  const [connected, setConnected]     = useState(false)

  const { proctoringResults } = useMiraiStore()
  const scrollRef  = useRef<HTMLDivElement>(null)
  const videoRef   = useRef<HTMLVideoElement>(null)
  const canvasRef  = useRef<HTMLCanvasElement>(null)

  const { isStreaming, currentStream, send, abort } = useStreamingChat()

  // Ref so VAD callback always has latest submitTurn (avoids stale closure)
  const submitTurnRef = useRef<(text: string, isCmd: boolean, audio: string | null) => void>(() => {})

  useProctoring(videoRef, isActive)

  const personaConfig = {
    architect: {
      label: "Lead Architect", icon: Shield,
      color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/20",
      prompt: "You are a Lead Architect conducting a rigorous technical systems interview. Be concise and sharp. Probe for scalability constraints, trade-offs, and real-world failure modes. Talk like a real senior engineer — direct, no filler. Use markdown with code blocks and bullet points where it helps clarity.",
    },
    coach: {
      label: "Behavioral Coach", icon: Target,
      color: "text-magenta-400", bg: "bg-magenta-500/10", border: "border-magenta-500/20",
      prompt: "You are a Behavioral Coach evaluating a candidate's soft skills and leadership. Use STAR method questions. Be supportive but push for specific outcomes and metrics. Use markdown for structure.",
    },
    peer: {
      label: "Senior Peer", icon: Zap,
      color: "text-gold-400", bg: "bg-gold-500/10", border: "border-gold-500/20",
      prompt: "You are a Senior Engineer doing a collaborative peer interview. Be friendly but technically unforgiving on edge cases, complexity, and production considerations. Use markdown for code examples.",
    },
  }

  // ── Media helpers ──────────────────────────────────────────────────────
  const startMedia = async () => {
    try {
      setMediaError(null)
      let s: MediaStream
      if (mode === "camera")       s = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      else if (mode === "screen")  s = await (navigator.mediaDevices as any).getDisplayMedia({ video: true, audio: false })
      else return null
      setMediaStream(s)
      if (videoRef.current) videoRef.current.srcObject = s
      return s
    } catch (err: any) {
      setMediaError(err.name === "NotAllowedError"
        ? "Permission denied. Please allow camera/microphone access."
        : `Media initialization failed: ${err.message}`)
      return null
    }
  }

  const stopMedia = () => {
    mediaStream?.getTracks().forEach(t => t.stop())
    setMediaStream(null)
  }

  const captureFrame = () => {
    if (videoRef.current && canvasRef.current && mode !== "none") {
      const canvas = canvasRef.current
      const video  = videoRef.current
      canvas.width  = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext("2d")
      if (ctx) { ctx.drawImage(video, 0, 0, canvas.width, canvas.height); return canvas.toDataURL("image/jpeg", 0.7) }
    }
    return null
  }

  // ── Core submit ────────────────────────────────────────────────────────
  const submitTurn = useCallback(async (userText: string, isSystemCommand: boolean, audioB64: string | null) => {
    console.log("submitTurn called", { userText, isSystemCommand, audioB64, isStreaming })
    if ((!userText.trim() && !audioB64) || isStreaming) {
      console.log("submitTurn early return", { hasText: !!userText.trim(), hasAudio: !!audioB64, isStreaming })
      return
    }

    const userMsg: Message = { role: "user", content: userText || "[Voice Input]", timestamp: Date.now() }
    if (!isSystemCommand) {
      console.log("Adding user message to state:", userMsg)
      setMessages(prev => [...prev, userMsg])
    }

    // ── Audio path: keep using /api/voice for STT + TTS ──────────────
    if (audioB64) {
      try {
        console.log("Voice path: sending audio to /api/voice")
        const res  = await fetch("/api/voice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: personaConfig[activePersona].prompt, input: userText, image: captureFrame(), audio: audioB64, persona: activePersona }),
        })
        console.log("Voice API response status:", res.status)
        const data = await res.json()
        console.log("Voice API response data:", { hasText: !!data.text, hasAudio: !!data.audioB64, error: data.error })
        
        if (data.error) throw new Error(data.error)
        
        // Play audio with better error handling
        if (data.audioB64) {
          console.log("Playing audio response...")
          const audio = new Audio(`data:${data.mimeType};base64,${data.audioB64}`)
          audio.play()
            .then(() => console.log("Audio playback started successfully"))
            .catch(err => {
              console.error("Audio playback failed:", err)
              alert("Audio playback blocked by browser. Please click anywhere on the page to enable audio.")
            })
        } else {
          console.warn("No audio in response")
        }
        
        setMessages(prev => [...prev, { role: "assistant", content: data.text || "[Voice transmission]", timestamp: Date.now() }])
      } catch (e: any) {
        console.error("Audio path error:", e)
        setMessages(prev => [...prev, { role: "assistant", content: `[Error: ${e.message}]`, timestamp: Date.now() }])
      }
      return
    }

    // ── Text path: stream directly through /api/chat ──────────────────
    // Bypasses Python subprocess entirely — ~300ms vs 3-5s
    const chatMessages: StreamChatMessage[] = [
      { role: "system", content: personaConfig[activePersona].prompt },
      ...messages.map(m => ({ role: m.role, content: m.content })),
      { role: "user", content: userText },
    ]

    console.log("Calling send with chatMessages:", chatMessages, "model:", resolveModel(modelSpeed))
    await send({
      messages: chatMessages,
      model: resolveModel(modelSpeed),
      onComplete: (text) => {
        console.log("send onComplete", text)
        if (text && text.trim()) {
          setMessages(prev => [...prev, { role: "assistant", content: text, timestamp: Date.now() }])
          if (text.includes("?") && Math.random() > 0.5)
            addAgentInsight("Neural Synth", "Candidate probed on technical depth. Cognitive profile updated.")
        } else {
          console.warn("onComplete called with empty text")
        }
      },
      onError: (err) => {
        console.error("send onError", err)
        setMessages(prev => [...prev, { role: "assistant", content: `🚨 **Error**: ${err.message}`, timestamp: Date.now() }])
      },
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isStreaming, messages, activePersona, modelSpeed, send, addAgentInsight])

  // Keep ref in sync so VAD callback is never stale
  submitTurnRef.current = submitTurn

  // ── Session toggle ─────────────────────────────────────────────────
  const toggleSession = async () => {
    setIsStarting(true)
    try {
      if (isActive) {
        abort(); stopMedia(); setIsActive(false); setConnected(false)
      } else {
        await startMedia(); setIsActive(true); setConnected(true); setMessages([])
      }
    } catch (e: any) { console.warn(e.message) }
    finally { setIsStarting(false) }
  }

  const handleSend = () => { if (!inputVal.trim()) return; submitTurn(inputVal, false, null); setInputVal("") }

  // VAD uses the ref so it always has the latest submitTurn
  const { isSpeaking } = useSimpleVAD(isActive, (audioB64) => {
    if (!isStreaming) submitTurnRef.current("", false, audioB64)
  })

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages, currentStream])

  // ── Render ─────────────────────────────────────────────────────────
  return (
    <div className="flex-1 flex overflow-hidden bg-[#020308] relative">
      <div className="flex-1 flex flex-col relative">

        {/* Header */}
        <div className="h-14 border-b border-white/5 bg-[#020308]/40 backdrop-blur-3xl flex items-center justify-between px-8 z-30 gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_10px_var(--neural-cyan)] animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Neural Stream v2.0</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Fast / Deep toggle */}
            <button
              onClick={() => setModelSpeed(s => s === "fast" ? "deep" : "fast")}
              title={modelSpeed === "fast" ? "Fast — llama-3.1-8b-instant" : "Deep — llama-3.3-70b-versatile"}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border ${
                modelSpeed === "fast"
                  ? "bg-gold-500/10 border-gold-500/30 text-gold-400"
                  : "bg-indigo-500/10 border-indigo-500/30 text-indigo-400"
              }`}
            >
              {modelSpeed === "fast" ? <Zap className="h-3 w-3" /> : <Cpu className="h-3 w-3" />}
              {modelSpeed}
            </button>

            {!isActive ? (
              <div className="flex items-center gap-2">
                {(["architect", "coach", "peer"] as Persona[]).map((p) => {
                  const C = personaConfig[p]
                  return (
                    <button key={p} onClick={() => setActivePersona(p)}
                      className={`flex items-center gap-2 px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border ${
                        activePersona === p ? `${C.bg} ${C.border} ${C.color}` : "border-white/5 text-slate-500 hover:text-slate-300 bg-white/5"
                      }`}>
                      <C.icon className="h-3 w-3" />{C.label}
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="flex items-center gap-3 px-4 py-1.5 bg-white/5 rounded-full border border-white/10">
                <div className={`h-2 w-2 rounded-full ${connected ? "bg-cyan-500 animate-pulse shadow-[0_0_8px_var(--neural-cyan)]" : "bg-rose-500"}`} />
                <span className="text-[9px] font-black text-white/70 uppercase tracking-widest">
                  {connected ? "Synapse Sync ACTIVE" : "Establishing Neural Link..."}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Main stage */}
        <div className="flex-1 relative flex items-center justify-center p-12 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(6,182,212,0.05)_0%,_transparent_70%)]" />

          <AnimatePresence mode="wait">
            {!isActive ? (
              <motion.div key="setup"
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }}
                className="max-w-lg w-full text-center space-y-8 relative z-10"
              >
                <div className="relative mx-auto w-40 h-40">
                  <div className="absolute inset-0 bg-cyan-500/10 rounded-full blur-[60px] animate-pulse" />
                  <div className="relative h-full w-full rounded-[3rem] border border-white/10 flex items-center justify-center bg-black/40 backdrop-blur-3xl shadow-2xl group overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-magenta-500/10 opacity-50" />
                    <Bot className="h-16 w-16 text-cyan-400 relative z-10 group-hover:scale-110 transition-transform duration-700" />
                  </div>
                </div>

                <div className="space-y-3">
                  <h2 className="text-4xl font-black text-white tracking-tighter italic leading-none">Initialize Synthesis</h2>
                  <p className="text-slate-500 text-xs font-medium uppercase tracking-widest leading-relaxed">
                    Full multimodal immersion. Synchronizing vision, voice, and logic.
                  </p>
                </div>

                {/* Topic chips — setup view */}
                <div className="flex flex-wrap gap-2 justify-center">
                  {TOPIC_CHIPS.map((chip) => (
                    <button key={chip.label}
                      onClick={() => setInputVal(chip.prompt)}
                      className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-[9px] font-black uppercase tracking-wider text-slate-400 hover:text-white hover:border-white/20 hover:bg-white/10 transition-all"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                {/* Mode selector */}
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { id: "camera", label: "Webcam", icon: Video },
                    { id: "screen", label: "Screen", icon: Terminal },
                    { id: "none",   label: "Audio",  icon: Mic },
                  ].map((m) => (
                    <button key={m.id} onClick={() => setMode(m.id as any)}
                      className={`flex flex-col items-center gap-3 p-5 rounded-2xl border transition-all duration-500 ${
                        mode === m.id
                          ? "bg-cyan-500/10 border-cyan-500/40 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.15)]"
                          : "bg-white/5 border-white/5 text-slate-500 hover:bg-white/10 hover:border-white/10"
                      }`}>
                      <m.icon className="h-5 w-5" />
                      <span className="text-[9px] font-black uppercase tracking-[0.2em]">{m.label}</span>
                    </button>
                  ))}
                </div>

                <button onClick={toggleSession} disabled={isStarting}
                  className="w-full bg-white text-black py-5 rounded-2xl font-black uppercase tracking-[0.3em] shadow-[0_20px_50px_rgba(255,255,255,0.1)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-4 group"
                >
                  {isStarting ? <Loader2 className="h-6 w-6 animate-spin" /> : <><Sparkles className="h-6 w-6 fill-black group-hover:animate-pulse" /> Execute Synapse</>}
                </button>

                {mediaError && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className="p-5 bg-rose-500/5 border border-rose-500/20 rounded-2xl flex items-center gap-4 text-rose-500 text-[10px] font-black uppercase tracking-widest text-left"
                  >
                    <Shield className="h-5 w-5 shrink-0" />
                    <div>
                      <p className="mb-1">Access Protocol Failed</p>
                      <p className="font-medium opacity-60 normal-case">{mediaError}</p>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <motion.div key="active" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="w-full h-full flex flex-col items-center justify-center gap-10 relative z-10"
              >
                {/* Presence ring */}
                <div className="relative">
                  <div className="absolute -inset-20 bg-cyan-500/5 rounded-full blur-[80px] animate-pulse" />
                  <div className="relative h-64 w-64 rounded-full border-4 border-white/5 flex items-center justify-center overflow-hidden bg-black/40 backdrop-blur-3xl shadow-[0_0_100px_rgba(0,0,0,0.5)]">
                    {mode !== "none" && (
                      <video ref={videoRef} autoPlay playsInline muted
                        className="absolute inset-0 w-full h-full object-cover opacity-50 grayscale hover:grayscale-0 transition-all duration-1000 scale-105"
                      />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <div className="flex items-center gap-1.5 h-24">
                        {[...Array(16)].map((_, i) => (
                          <motion.div key={i}
                            animate={{ height: (isStreaming || connected) ? [24, 60 + Math.random() * 80, 24] : 12 }}
                            transition={{ repeat: Infinity, duration: 0.4 + Math.random() * 0.4 }}
                            className={`w-1.5 rounded-full ${personaConfig[activePersona].color.replace("text-", "bg-")} opacity-80 shadow-[0_0_15px_currentColor]`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="absolute top-5 left-0 right-0 flex justify-center">
                      <div className={`px-4 py-1.5 ${personaConfig[activePersona].bg} border ${personaConfig[activePersona].border} rounded-full text-[9px] font-black ${personaConfig[activePersona].color} uppercase tracking-[0.2em] backdrop-blur-md`}>
                        Persona: {activePersona}
                      </div>
                    </div>
                  </div>
                </div>

                <canvas ref={canvasRef} className="hidden" />

                <div className="flex items-center gap-10">
                  <div className="flex flex-col items-center gap-4">
                    <div className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">Gaze Vector</div>
                    <div className="flex gap-2">
                      {(["left", "center", "right"] as const).map(dir => (
                        <div key={dir} className={`w-10 h-1.5 rounded-full transition-all duration-500 ${proctoringResults.gaze === dir ? "bg-cyan-500 shadow-[0_0_12px_var(--neural-cyan)]" : "bg-white/5"}`} />
                      ))}
                    </div>
                  </div>
                  <button onClick={toggleSession}
                    className="px-10 py-4 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-2xl font-black uppercase tracking-[0.25em] text-[10px] hover:bg-rose-500/20 transition-all shadow-2xl active:scale-95"
                  >
                    Terminate Session
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── Transcript sidebar ── */}
      <div className="w-[440px] border-l border-white/5 bg-black/40 backdrop-blur-3xl flex flex-col z-20 h-full">

        {/* Sidebar header */}
        <div className="h-14 shrink-0 border-b border-white/5 flex items-center justify-between px-8 bg-black/20">
          <div className="flex items-center gap-3">
            <MessageSquare className="h-4 w-4 text-cyan-400" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60">Neural Transcript</span>
          </div>
          {messages.length > 0 && (
            <span className="text-[9px] text-slate-600 font-black uppercase tracking-widest">{messages.length} exchanges</span>
          )}
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide flex flex-col">
          {!isActive && messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-10 space-y-4">
              <Fingerprint className="h-16 w-16" />
              <p className="text-[10px] uppercase font-black tracking-[0.3em] leading-relaxed">System Idle.<br/>Synchronize to stream.</p>
            </div>
          ) : (
            messages.map((m, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, x: m.role === "user" ? -10 : 10 }} animate={{ opacity: 1, x: 0 }}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className="max-w-[90%] space-y-1">
                  <div className={`text-[12px] leading-relaxed font-medium p-5 rounded-[2rem] shadow-xl ${
                    m.role === "user"
                      ? "bg-cyan-500/10 text-cyan-100 border border-cyan-500/20 backdrop-blur-2xl"
                      : "bg-white/5 text-slate-300 border border-white/5 backdrop-blur-2xl"
                  }`}>
                    {m.role === "assistant" ? <MarkdownText content={m.content} /> : m.content}
                  </div>
                  <div className={`text-[9px] text-slate-700 font-mono px-2 ${m.role === "user" ? "text-right" : "text-left"}`}>
                    {formatTime(m.timestamp)}
                  </div>
                </div>
              </motion.div>
            ))
          )}

          {/* Live streaming bubble */}
          {isStreaming && currentStream && (
            <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="flex justify-start">
              <div className="max-w-[90%] bg-white/5 text-slate-300 border border-white/5 backdrop-blur-2xl p-5 rounded-[2rem] shadow-xl">
                <MarkdownText content={currentStream} />
                <span className="inline-block w-1.5 h-3.5 bg-cyan-500 animate-pulse ml-1 align-middle" />
              </div>
            </motion.div>
          )}
          {isStreaming && !currentStream && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
              <div className="px-5 py-3 bg-white/5 border border-white/5 rounded-[2rem]">
                <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
              </div>
            </motion.div>
          )}
        </div>

        {/* Input area (visible when active) */}
        {isActive && (
          <div className="shrink-0 border-t border-white/5 bg-black/40 backdrop-blur-3xl">
            {/* Topic chips — active sidebar */}
            <div className="px-6 pt-4 flex flex-wrap gap-1.5">
              {TOPIC_CHIPS.map((chip) => (
                <button key={chip.label}
                  onClick={() => setInputVal(chip.prompt)}
                  disabled={isStreaming}
                  className="px-2.5 py-1 bg-white/5 border border-white/10 rounded-full text-[8px] font-black uppercase tracking-wider text-slate-500 hover:text-slate-300 hover:border-white/20 hover:bg-white/10 transition-all disabled:opacity-30"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <div className="p-6 pt-3">
              <div className="relative flex items-center bg-[#050508] border border-white/10 rounded-2xl overflow-hidden focus-within:border-cyan-500/40 transition-all shadow-2xl">
                <input
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Transmit response..."
                  className="w-full bg-transparent pl-6 pr-20 py-4 text-[12px] font-medium text-white placeholder-slate-600 focus:outline-none"
                />
                <button 
                  onClick={() => {
                    // Toggle voice input - for now just show a message
                    alert("Voice input is active! Speak now and the system will detect your speech automatically via VAD (Voice Activity Detection).")
                  }}
                  disabled={isStreaming}
                  title={isSpeaking ? "Speaking detected..." : "Voice input active (VAD)"}
                  className={`absolute right-14 p-2 transition-all cursor-pointer ${isSpeaking ? "text-cyan-400 scale-110 shadow-[0_0_15px_var(--neural-cyan)]" : "text-slate-400 hover:text-cyan-400"} disabled:opacity-30 disabled:cursor-not-allowed`}
                >
                  <Mic className={`h-4 w-4 ${isSpeaking ? "animate-pulse" : ""}`} />
                </button>
                <button onClick={handleSend} disabled={!inputVal.trim() || isStreaming}
                  className="absolute right-3 p-2 bg-white text-black rounded-xl disabled:opacity-30 transition-all hover:scale-105 active:scale-95"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bottom metrics */}
        <div className="shrink-0 p-8 border-t border-white/5 space-y-6 bg-black/40 backdrop-blur-3xl">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 border border-white/5 rounded-2xl p-4 group">
              <div className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-2 group-hover:text-cyan-400 transition-colors">Cognitive Load</div>
              <div className="text-sm font-black text-cyan-400 tracking-tight uppercase">Optimal Sync</div>
            </div>
            <div className="bg-white/5 border border-white/5 rounded-2xl p-4 group">
              <div className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-2 group-hover:text-magenta-400 transition-colors">Stress Ratio</div>
              <div className={`text-sm font-black tracking-tight ${proctoringResults.cheatingScore > 30 ? "text-rose-500 animate-pulse" : "text-magenta-400"}`}>
                {proctoringResults.cheatingScore}% Trace
              </div>
            </div>
          </div>
          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div animate={{ width: isActive ? "85%" : "5%" }}
              className="h-full bg-gradient-to-r from-cyan-500 to-magenta-500 shadow-[0_0_15px_rgba(6,182,212,0.5)]"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
