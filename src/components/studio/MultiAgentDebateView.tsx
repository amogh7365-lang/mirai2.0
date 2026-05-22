"use client"

import { useState, useRef, useEffect } from "react"
import { Send, Network, Shield, Cpu, Zap, Activity } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useMiraiStore } from "@/lib/store"
import { getGroqStreamingCompletion } from "@/lib/groq"

export function MultiAgentDebateView() {
  const { addAgentInsight, agentInsights } = useMiraiStore()
  const [input, setInput] = useState("")
  const [isDebating, setIsDebating] = useState(false)
  const [debateHistory, setDebateHistory] = useState<{agent: 'Astra' | 'Vax' | 'User', content: string}[]>([])
  const [currentSpeaker, setCurrentSpeaker] = useState<'Astra' | 'Vax' | null>(null)
  const [currentStream, setCurrentStream] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [debateHistory, currentStream])

  const triggerDebate = async () => {
    if (!input.trim() || isDebating) return
    
    const userCode = input
    setDebateHistory([{ agent: 'User', content: userCode }])
    setInput("")
    setIsDebating(true)

    const neuralContext = agentInsights.length > 0 
      ? `\nNEURAL LEDGER OBSERVATIONS:\n${agentInsights.map(a => `[${a.source}]: ${a.insight}`).join("\n")}`
      : "";

    let currentHistory: { agent: 'User' | 'Astra' | 'Vax', content: string }[] = [{ agent: 'User', content: userCode }]
    let round = 1
    const MAX_ROUNDS = 6
    let concluded = false

    try {
      while (round <= MAX_ROUNDS && !concluded) {
        // --- TURN A: ASTRA (Groq/Architect) ---
        setCurrentSpeaker('Astra')
        let astraResponse = ""
        const astraContext = currentHistory.map(h => `${h.agent}: ${h.content}`).join("\n")
        const astraPrompt = `You are ASTRA, the Visionary Architect. 
        Topic: "${userCode}".
        Current Debate History:
        ${astraContext}
        
        Instruction: Defend the architectural integrity of the system. Focus on scalability, SOLID, and type safety.
        Round ${round}/${MAX_ROUNDS}. Keep it sharp and under 3 sentences.
        ${round < 3 ? "Do NOT conclude yet." : "If the debate has reached a logical end, end with '[CONCLUDE]'."}
        ${neuralContext}`;

        await getGroqStreamingCompletion([{ role: "system", content: astraPrompt }], (chunk) => {
          astraResponse += chunk
          setCurrentStream(astraResponse)
        });
        
        const finalAstra = astraResponse.trim()
        setDebateHistory(prev => [...prev, { agent: 'Astra', content: finalAstra }])
        currentHistory.push({ agent: 'Astra', content: finalAstra })
        setCurrentStream("")
        
        if (finalAstra.includes("[CONCLUDE]") && round >= 3) {
          concluded = true
          break
        }

        // --- TURN B: VAX (Gemini/Optimizer) ---
        setCurrentSpeaker('Vax')
        let vaxResponse = ""
        const vaxContext = currentHistory.map(h => `${h.agent}: ${h.content}`).join("\n")
        const vaxPrompt = `You are VAX, the Pragmatic Optimizer. 
        Topic: "${userCode}".
        Current Debate History:
        ${vaxContext}
        
        Instruction: Counter Astra's architectural idealism. Focus on memory, CPU, and pragmatism.
        Round ${round}/${MAX_ROUNDS}. Keep it tactical and under 3 sentences.
        ${round < 3 ? "Do NOT conclude yet." : "If you rest your case, end with '[CONCLUDE]'."}
        ${neuralContext}`;

        const vaxModel = "llama-3.1-8b-instant"; 
        await getGroqStreamingCompletion([{ role: "system", content: vaxPrompt }], (chunk) => {
          vaxResponse += chunk
          setCurrentStream(vaxResponse)
        }, vaxModel);

        const finalVax = vaxResponse.trim()
        setDebateHistory(prev => [...prev, { agent: 'Vax', content: finalVax }])
        currentHistory.push({ agent: 'Vax', content: finalVax })
        setCurrentStream("")

        if (finalVax.includes("[CONCLUDE]") && round >= 3) {
          concluded = true
          break
        }

        round++
        // No artificial delay — Groq streaming is fast enough
      }

      setCurrentSpeaker(null)
      addAgentInsight("War Room", `Conflict resolved after ${round} rounds.`);
      
    } catch (e) {
      console.error(e)
    } finally {
      setIsDebating(false)
      setCurrentSpeaker(null)
      setCurrentStream("")
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
      className="flex-1 flex flex-col bg-transparent p-8 relative overflow-hidden"
    >
      <div className="flex items-center justify-between mb-10 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_10px_var(--neural-cyan)] animate-pulse" />
          <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-white">Neural War Room v2.0</h3>
        </div>
        <div className="flex gap-6">
          <div className="flex items-center gap-3">
             <div className="h-1.5 w-10 bg-cyan-500/20 rounded-full overflow-hidden">
                <motion.div 
                  animate={{ x: isDebating && currentSpeaker === 'Astra' ? [0, 20, 0] : 0 }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="h-full w-full bg-cyan-500 shadow-[0_0_8px_var(--neural-cyan)]" 
                />
             </div>
             <span className="text-[9px] font-black text-cyan-400 uppercase tracking-widest">Astra: Architect</span>
          </div>
          <div className="flex items-center gap-3">
             <div className="h-1.5 w-10 bg-magenta-500/20 rounded-full overflow-hidden">
                <motion.div 
                   animate={{ x: isDebating && currentSpeaker === 'Vax' ? [0, 20, 0] : 0 }}
                   transition={{ repeat: Infinity, duration: 1.5 }}
                   className="h-full w-full bg-magenta-500 shadow-[0_0_8px_var(--neural-magenta)]" 
                />
             </div>
             <span className="text-[9px] font-black text-magenta-400 uppercase tracking-widest">Vax: Optimizer</span>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-8 scrollbar-hide py-4 relative z-10">
        <AnimatePresence mode="popLayout">
          {debateHistory.length === 0 && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 0.1, scale: 1 }}
              className="h-full flex flex-col items-center justify-center text-center space-y-6"
            >
              <Network className="h-24 w-24" />
              <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white">Awaiting Conflict Signal</p>
            </motion.div>
          )}
          
          {debateHistory.map((msg, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              key={i} 
              className={`flex flex-col ${msg.agent === 'User' ? 'items-center' : msg.agent === 'Astra' ? 'items-start' : 'items-end'}`}
            >
              <div className={`text-[9px] font-black uppercase tracking-[0.2em] mb-3 flex items-center gap-2 ${msg.agent === 'Astra' ? 'text-cyan-400' : msg.agent === 'Vax' ? 'text-magenta-400' : 'text-slate-500'}`}>
                {msg.agent === 'Astra' && <Shield className="h-3 w-3" />}
                {msg.agent === 'Vax' && <Cpu className="h-3 w-3" />}
                {msg.agent}
              </div>
              <div className={`text-[12px] p-5 rounded-[2rem] max-w-[85%] border shadow-2xl backdrop-blur-3xl leading-relaxed ${
                msg.agent === 'User' 
                  ? 'bg-white/5 border-white/10 text-slate-300 italic text-center font-medium' 
                  : msg.agent === 'Astra' 
                    ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-50 shadow-[0_0_30px_rgba(6,182,212,0.1)]' 
                    : 'bg-magenta-500/10 border-magenta-500/20 text-magenta-50 shadow-[0_0_30px_rgba(217,70,239,0.1)] text-right'
              }`}>
                {msg.content.replace("[CONCLUDE]", "")}
                {msg.content.includes("[CONCLUDE]") && (
                  <div className="mt-3 pt-3 border-t border-current/10 flex items-center gap-2 text-[9px] font-black uppercase tracking-widest opacity-60">
                    <Zap className="h-3 w-3" /> Synthesis Reached
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {currentStream && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex flex-col ${currentSpeaker === 'Astra' ? 'items-start' : 'items-end'}`}>
              <div className={`text-[9px] font-black uppercase tracking-widest mb-3 flex items-center gap-2 animate-pulse ${currentSpeaker === 'Astra' ? 'text-cyan-400' : 'text-magenta-400'}`}>
                <Activity className="h-3 w-3" />
                {currentSpeaker} is synthesizing...
              </div>
              <div className={`text-[12px] p-5 rounded-[2rem] max-w-[85%] border shadow-2xl backdrop-blur-3xl leading-relaxed ${currentSpeaker === 'Astra' ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-50' : 'bg-magenta-500/10 border-magenta-500/20 text-magenta-50 text-right'}`}>
                {currentStream}
                <span className={`inline-block w-1.5 h-3.5 ml-1 animate-pulse ${currentSpeaker === 'Astra' ? 'bg-cyan-500' : 'bg-magenta-500'}`} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-8 relative group z-10">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-transparent to-magenta-500/10 opacity-0 group-focus-within:opacity-100 transition-opacity rounded-2xl" />
        <div className="relative flex items-center bg-[#050508] border border-white/10 rounded-2xl overflow-hidden focus-within:border-cyan-500/40 transition-all shadow-2xl">
          <input 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            onKeyDown={(e) => e.key === 'Enter' && triggerDebate()} 
            placeholder="Introduce code or architecture choice to trigger conflict..." 
            className="w-full bg-transparent pl-6 pr-14 py-5 text-[12px] font-medium text-white placeholder:text-slate-600 focus:outline-none" 
          />
          <button 
            onClick={triggerDebate} 
            disabled={isDebating || !input.trim()} 
            className="absolute right-3 p-2.5 bg-white text-black rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg disabled:opacity-30 disabled:hover:scale-100"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}
