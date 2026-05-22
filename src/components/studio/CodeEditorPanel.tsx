"use client"

import Editor from "@monaco-editor/react"
import { Monitor, Cpu, Sparkles, Play, Terminal, Zap } from "lucide-react"
import { useMiraiStore } from "@/lib/store"
import { motion, AnimatePresence } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { Brain, Code2 } from "lucide-react"

interface CodeEditorPanelProps {
  code: string;
  language: string;
  onChange: (value: string | undefined) => void;
}

export default function CodeEditorPanel({ code, language, onChange }: CodeEditorPanelProps) {
  const { personality, struggleScore, logKeyPress, logDelete, triggerExecution, setLastAction, triggerProactiveHint, lastActionTimestamp } = useMiraiStore()
  const editorRef = useRef<any>(null)
  const [currentLine, setCurrentLine] = useState(1)
  
  // AI Flashcard State
  const [cursorCoords, setCursorCoords] = useState<{top: number, left: number} | null>(null)
  const [explanation, setExplanation] = useState<{ text: string; concept: string; line: number } | null>(null)
  const [isExplaining, setIsExplaining] = useState(false)
  const explanationCache = useRef<Map<string, { text: string; concept: string }>>(new Map())
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  const handleEditorChange = (value: string | undefined) => {
    setLastAction(currentLine, Date.now())
    if (value) {
      if (value.length < code.length) logDelete()
      else logKeyPress(Date.now())
    }
    onChange(value)
  }

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor
    
    const updateCoords = () => {
      const pos = editor.getPosition()
      if (pos) {
        const coords = editor.getScrolledVisiblePosition(pos)
        if (coords) setCursorCoords({ top: coords.top, left: coords.left })
      }
    }

    editor.onDidChangeCursorPosition((e: any) => {
      const newLine = e.position.lineNumber
      setCurrentLine(newLine)
      setLastAction(newLine, Date.now())
      updateCoords()
    })

    editor.onDidScrollChange(() => {
      updateCoords()
    })
    
    // Initial coord update
    setTimeout(updateCoords, 100)
  }

  // AI Flashcard Fetching Logic
  useEffect(() => {
    const lines = code.split('\n')
    if (!currentLine || !code.trim() || currentLine > lines.length) return

    const lineText = lines[currentLine - 1]?.trim() || ""
    
    if (debounceRef.current) clearTimeout(debounceRef.current)

    debounceRef.current = setTimeout(async () => {
      const cacheKey = `${language}-${currentLine}-${lineText}`
      
      if (explanationCache.current.has(cacheKey)) {
        setExplanation({ ...explanationCache.current.get(cacheKey)!, line: currentLine })
        return
      }

      if (!lineText) {
        setExplanation(null)
        return
      }

      setIsExplaining(true)
      setExplanation({ text: "Analyzing line logic...", concept: "Processing", line: currentLine })

      try {
        const res = await fetch('/api/studio/explain-line', {
          method: 'POST',
          body: JSON.stringify({ code, line: currentLine, language, lineText })
        })
        const data = await res.json()
        if (data.explanation) {
          const result = { text: data.explanation, concept: data.concept || "Code Logic" }
          explanationCache.current.set(cacheKey, result)
          setExplanation({ ...result, line: currentLine })
        } else {
           setExplanation({ text: "Neural Link Divergence. Cannot analyze this line right now.", concept: "Offline", line: currentLine })
        }
      } catch (err) {
        console.error("AI line explanation failed", err)
        setExplanation({ text: "Error connecting to Neural Analyst.", concept: "Error", line: currentLine })
      } finally {
        setIsExplaining(false)
      }
    }, 1500)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [currentLine, code, language])

  useEffect(() => {
    const checkInactivity = setInterval(() => {
      const now = Date.now()
      const diff = now - lastActionTimestamp
      if (diff >= 15000 && diff < 16000) triggerProactiveHint(currentLine)
    }, 1000)
    return () => clearInterval(checkInactivity)
  }, [lastActionTimestamp, currentLine])

  const beforeMount = (monaco: any) => {
    monaco.editor.defineTheme('neural-catalyst', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '637777', fontStyle: 'italic' },
        { token: 'keyword', foreground: '06b6d4' },
        { token: 'operator', foreground: 'd946ef' },
        { token: 'string', foreground: 'eab308' },
        { token: 'function', foreground: '3b82f6' },
        { token: 'number', foreground: 'f43f5e' },
        { token: 'tag', foreground: '10b981' },
      ],
      colors: {
        'editor.background': '#020308',
        'editor.foreground': '#e2e8f0',
        'editor.lineHighlightBackground': '#080a12',
        'editorCursor.foreground': '#06b6d4',
        'editorLineNumber.foreground': '#334155',
        'editor.selectionBackground': 'rgba(6, 182, 212, 0.2)',
        'editorIndentGuide.background': 'rgba(255, 255, 255, 0.05)',
      }
    });
  }

  return (
    <div className="flex flex-col h-full bg-[#020308] relative overflow-hidden group w-full border-x border-white/5">
      {/* Editor Header */}
      <div className="h-14 flex items-center justify-between px-8 border-b border-white/5 bg-[#020308]/40 backdrop-blur-3xl z-30">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shadow-inner">
              <Terminal className="h-4 w-4 text-cyan-400" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white leading-tight">{language}</span>
              <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest mt-0.5">Stream: Live_Logic</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4 border-l border-white/10 pl-6">
            <Cpu className="h-4 w-4 text-magenta-400/60" />
            <span className="text-[9px] text-slate-500 font-black tracking-[0.2em] uppercase">
              Mode: <span className="text-magenta-400">{personality}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-5">
          {struggleScore > 70 && (
            <motion.div 
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 px-3 py-1 bg-rose-500/10 border border-rose-500/20 rounded-full"
            >
              <Zap className="h-3 w-3 text-rose-500 fill-rose-500 animate-pulse" />
              <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest">Cognitive Peak</span>
            </motion.div>
          )}
          <div className="text-[9px] font-mono text-slate-500">
            Line: <span className="text-white">{currentLine}</span>
          </div>
        </div>
      </div>
      
      <div className="flex-1 w-full relative z-20">
        <Editor
          height="100%"
          language={language}
          value={code}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          theme="neural-catalyst"
          beforeMount={beforeMount}
          loading={<div className="h-full w-full flex items-center justify-center text-slate-500 text-[10px] font-black uppercase tracking-[0.4em] animate-pulse">Synchronizing Neural Logic...</div>}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            roundedSelection: true,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 24 },
            fontFamily: "'JetBrains Mono', monospace",
            renderLineHighlight: 'all',
            cursorBlinking: 'smooth',
            smoothScrolling: true,
            cursorStyle: 'line',
            scrollbar: {
              vertical: 'visible',
              horizontal: 'visible',
              useShadows: false,
              verticalScrollbarSize: 8,
              horizontalScrollbarSize: 8,
            }
          }}
        />
        
        {/* Floating Run Button */}
        <motion.button
          whileHover={{ scale: 1.05, y: -4 }}
          whileTap={{ scale: 0.95 }}
          onClick={triggerExecution}
          className="absolute bottom-10 right-10 z-50 flex items-center gap-3 px-10 py-4 bg-white text-black rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] group overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-magenta-400 opacity-0 group-hover:opacity-10 transition-opacity" />
          <Play className="h-4 w-4 fill-black relative z-10" />
          <span className="text-[11px] font-black uppercase tracking-[0.3em] relative z-10">Execute Logic</span>
        </motion.button>

        {/* Floating Inline Flashcard */}
        <AnimatePresence mode="wait">
          {explanation && cursorCoords && (
            <motion.div 
              key={explanation.line}
              initial={{ opacity: 0, x: -20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 250, damping: 25 }}
              // Position it just below and to the right of the cursor
              style={{ top: cursorCoords.top + 36, right: 30 }}
              className="absolute p-5 w-[360px] bg-[#050a15]/95 border border-cyan-500/30 rounded-2xl z-50 shadow-[0_30px_80px_rgba(6,182,212,0.2)] backdrop-blur-3xl flex gap-5 pointer-events-none"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-indigo-500/5 rounded-2xl pointer-events-none" />
              
              {/* AI Tutor Avatar */}
              <div className="relative shrink-0">
                <div className="w-14 h-14 rounded-[1rem] bg-cyan-950 border border-cyan-400/50 overflow-hidden shadow-[0_0_20px_rgba(6,182,212,0.3)] relative z-20">
                  <img 
                    src="/api/avatar" 
                    alt="AI Tutor" 
                    className={`w-full h-full object-cover transform scale-110 transition-opacity duration-300 ${isExplaining ? 'opacity-40' : 'opacity-100'}`}
                  />
                  {/* Overlay when thinking */}
                  {isExplaining && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm">
                      <Brain className="h-6 w-6 text-cyan-300 animate-pulse" />
                    </div>
                  )}
                </div>
                {/* Glowing dot indicator */}
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-black rounded-full flex items-center justify-center">
                  <div className={`w-2.5 h-2.5 rounded-full ${isExplaining ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]'}`} />
                </div>
              </div>
              
              <div className="flex-1 flex flex-col justify-center space-y-2 relative z-10">
                <div className="flex items-center gap-3">
                  <span className="text-[9px] font-black uppercase text-cyan-400 tracking-[0.2em]">
                    Line {explanation.line}
                  </span>
                  <div className="w-1 h-1 rounded-full bg-slate-600" />
                  <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">{explanation.concept}</span>
                </div>
                <p className="text-[12px] text-slate-200 leading-relaxed font-medium">
                  {explanation.text}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
