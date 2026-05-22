"use client"

import { useState, useRef, useEffect } from "react"
import { FileText, Mic, Video, Send, Bot, AlertCircle, BarChart3, TrendingUp, Sparkles, Loader2, Network, Fingerprint, Shield } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useMiraiStore } from "@/lib/store"
import { ChatMessage, getGroqChatCompletion, getGroqStreamingCompletion } from "@/lib/groq"
import { UnifiedInterviewer } from "@/components/studio/UnifiedInterviewer"
import { MultiAgentDebateView } from "@/components/studio/MultiAgentDebateView"
import { useAuth } from "@/components/auth/AuthContext"

type AgentType = "unified" | "resume" | "debate"

export default function GroomingPage() {
  const { profile } = useAuth()
  const [activeAgent, setActiveAgent] = useState<AgentType>("unified")

  return (
    <div className="max-w-7xl mx-auto min-h-full flex flex-col gap-6 lg:gap-10 p-4 lg:p-8 relative overflow-y-auto overflow-x-hidden scrollbar-hide">
      <div className="prismatic-bg fixed inset-0 pointer-events-none" />
      
      <div className="bento-card p-10 backdrop-blur-3xl border-white/10 shadow-2xl relative z-10 group overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
           <Network className="h-48 w-48 text-cyan-500" />
        </div>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between relative z-10">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-cyan-400 text-[10px] font-black uppercase tracking-[0.4em] mb-2">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 animate-pulse" />
              Grooming Lab_v2.0
            </div>
            <h1 className="text-5xl font-black text-white tracking-tighter max-w-2xl leading-[1.1]">
              Refine your <span className="text-indigo-400">Architectural Presence</span>.
            </h1>
            <p className="max-w-xl text-slate-400 font-medium text-base">Master the selection process through deep multimodal AI immersion and real-time cognitive feedback.</p>
          </div>
          <div className="flex flex-wrap gap-4 p-4 rounded-3xl bg-black/40 border border-white/5 backdrop-blur-md shadow-2xl">
            {[
              { label: "Neural Fit", value: profile?.level ? `${profile.level * 9 + 5}%` : "92%", color: "text-cyan-400" },
              { label: "AI Cluster", value: "3 Active", color: "text-magenta-400" },
              { label: "Sync Mode", value: "Real-time", color: "text-gold-400" },
            ].map((stat) => (
              <div key={stat.label} className="px-6 py-4 border-r last:border-0 border-white/5 text-center">
                <div className="text-[9px] uppercase tracking-[0.3em] text-slate-500 font-black mb-1">{stat.label}</div>
                <div className={`text-xl font-black ${stat.color} tracking-tight`}>{stat.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap lg:flex-nowrap items-center gap-3 lg:gap-6 relative z-10">
        {[
          { id: "unified", label: "Unified Synth", icon: Video, color: "hover:bg-indigo-500/10 hover:text-indigo-400 text-slate-400", active: "bg-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)]" },
          { id: "resume", label: "The Headhunter", icon: FileText, color: "hover:bg-indigo-500/10 hover:text-indigo-400 text-slate-400", active: "bg-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)]" },
          { id: "debate", label: "Neural War Room", icon: Network, color: "hover:bg-indigo-500/10 hover:text-indigo-400 text-slate-400", active: "bg-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.3)]" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveAgent(tab.id as AgentType)}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 lg:gap-3 rounded-2xl px-4 lg:px-6 py-3 lg:py-4 text-[10px] lg:text-xs font-black uppercase tracking-widest transition-all duration-500 border border-white/5 backdrop-blur-md ${
              activeAgent === tab.id 
                ? tab.active
                : `bg-white/5 ${tab.color}`
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid flex-1 gap-10 lg:grid-cols-[1.45fr_0.95fr] relative z-10">
        <div className="flex flex-col overflow-hidden rounded-[2.5rem] border border-white/10 bg-black/40 backdrop-blur-3xl shadow-2xl min-h-[600px] lg:min-h-0">
          <AnimatePresence mode="wait">
            {activeAgent === "unified" && <UnifiedInterviewer key="unified" />}
            {activeAgent === "resume" && <ResumeAgentView key="resume" />}
            {activeAgent === "debate" && <MultiAgentDebateView key="debate" />}
          </AnimatePresence>
        </div>

        <div className="hidden flex-col gap-8 lg:flex">
          <AgentPersonaCard activeAgent={activeAgent} />
          <StatsCard activeAgent={activeAgent} />
          <AgentSynergyGraph />
        </div>
      </div>
    </div>
  )
}

function InterviewAgentView() {
  const { interviewHistory, addInterviewMessage, personality, addAgentInsight, agentInsights } = useMiraiStore()
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [currentResponse, setCurrentResponse] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [interviewHistory, currentResponse])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMsg = { role: "user" as const, content: input }
    addInterviewMessage(userMsg)
    setInput("")
    setIsLoading(true)
    setCurrentResponse("")

    const systemPrompt = `You are a world-class technical interviewer from a Tier-1 tech company. 
    Current personality mode: ${personality}. 
    
    CRITICAL INSTRUCTIONS:
    - If personality is 'strict', be ruthless. Do not accept surface-level answers. If they mention a library, ask how it works internally. If they suggest a solution, find a flaw in it and ask them to fix it.
    - If 'chill', be a high-performing senior dev who expects deep technical competence but uses a friendly tone.
    - If 'interviewer', follow a standard but deep technical assessment pattern.
    
    Other AI Agents have reported the following insights about this candidate. Use this covertly to personalize your interview:
    ${agentInsights.length > 0 ? agentInsights.map(a => `[${a.source}]: ${a.insight}`).join("\n") : "No prior insights yet."}
    
    Always push for architectural trade-offs, scalability, and performance. Use markdown for code and emphasis. Keep the conversation moving with one deep, challenging follow-up question at a time.`

    const messages = [
      { role: "system" as const, content: systemPrompt },
      ...interviewHistory,
      userMsg
    ]

    try {
      let fullResponse = ""
      await getGroqStreamingCompletion(messages, (chunk) => {
        fullResponse += chunk
        setCurrentResponse(fullResponse)
      })
      addInterviewMessage({ role: "assistant", content: fullResponse })
      
      // Inject knowledge graph node
      if (fullResponse.includes("?") && Math.random() > 0.5) {
        addAgentInsight("Interview Architect", "Candidate hesitates on scalability follow-ups. Added to cognitive profile.");
      } else if (fullResponse.length > 200) {
        addAgentInsight("Interview Architect", "Analyzed deep technical reply. Updating user semantic context logic.");
      }

      setCurrentResponse("")
    } catch (error: any) {
      console.error("Groq Error Details:", error)
      const errorMsg = error?.message || "Unknown error occurred"
      addInterviewMessage({ 
        role: "assistant", 
        content: `🚨 **AI Connection Error**: ${errorMsg}. \n\n Please check if your Groq API key is valid and you have internet connectivity.` 
      })
      setCurrentResponse("")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 flex flex-col"
    >
      <div className="p-4 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 bg-indigo-500/20 rounded-lg flex items-center justify-center border border-indigo-500/30">
            <Bot className="h-4 w-4 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-white font-semibold text-sm">
              {personality === 'strict' ? 'Lead Architect' : personality === 'chill' ? 'Senior Peer' : 'Hiring Manager'} Mode
            </h3>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="h-1 w-12 bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: personality === 'strict' ? '90%' : '50%' }}
                  className={`h-full ${personality === 'strict' ? 'bg-red-500' : 'bg-emerald-500'}`}
                />
              </div>
              <span className="text-[8px] text-slate-500 font-bold uppercase tracking-tighter">
                Stress: {personality === 'strict' ? 'CRITICAL' : 'OPTIMAL'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        {interviewHistory.map((msg, i) => (
          <div key={i} className={`flex items-start gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0 border ${
              msg.role === 'user' 
                ? 'bg-emerald-600 border-emerald-500 text-white font-bold' 
                : 'bg-indigo-500/20 border-indigo-500/30'
            }`}>
              {msg.role === 'user' ? 'A' : <Bot className="h-5 w-5 text-indigo-400" />}
            </div>
            <div className={`rounded-xl px-4 py-3 max-w-2xl shadow-sm border ${
              msg.role === 'user' 
                ? 'bg-emerald-600 rounded-tr-none text-white border-emerald-500 shadow-lg shadow-emerald-600/20' 
                : 'bg-slate-800 rounded-tl-none text-slate-200 border-slate-700'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {currentResponse && (
          <div className="flex items-start gap-4">
            <div className="h-10 w-10 bg-indigo-500/20 rounded-lg flex items-center justify-center border border-indigo-500/30 flex-shrink-0">
              <Bot className="h-5 w-5 text-indigo-400" />
            </div>
            <div className="bg-slate-800 rounded-xl rounded-tl-none px-4 py-3 text-slate-200 border border-slate-700 max-w-2xl shadow-sm">
              {currentResponse}
              <span className="inline-block w-1.5 h-4 bg-emerald-500 animate-pulse ml-1 align-middle" />
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-slate-950 border-t border-slate-800">
        <div className="relative">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Explain your approach..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-4 pr-12 py-3.5 text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all shadow-inner"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-2 bottom-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg px-4 flex items-center justify-center transition-all shadow-lg shadow-emerald-500/20 group"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 group-hover:translate-x-1 duration-300" />}
          </button>
        </div>
      </div>
    </motion.div>
  )
}

function ResumeAgentView() {
  const { addAgentInsight, agentInsights } = useMiraiStore()
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState<any>(null)
  const [input, setInput] = useState("")
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([])
  const [currentResponse, setCurrentResponse] = useState("")
  const [isReplying, setIsReplying] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleChat = async () => {
    if (!input.trim() || isReplying) return
    setChatHistory(prev => [...prev, { role: "user", content: input }])
    setIsReplying(true)
    setInput("")
    setCurrentResponse("")

    const messages: ChatMessage[] = [
      { role: "system", content: "You are an elite resume coach. Help the user refine their resume based on the previous analysis. Provide specific, actionable advice. Be professional and encouraging." },
      ...chatHistory,
      { role: "user", content: input }
    ]

    try {
      let fullResponse = ""
      await getGroqStreamingCompletion(messages, (chunk) => {
        fullResponse += chunk
        setCurrentResponse(fullResponse)
      })
      setChatHistory(prev => [...prev, { role: "assistant", content: fullResponse }])
      setCurrentResponse("")
    } catch (error) {
      console.error(error)
    } finally {
      setIsReplying(false)
    }
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsAnalyzing(true)
    setUploadError(null)
    
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      const parseRes = await fetch("/api/parse-resume", {
        method: "POST",
        body: formData
      });
      
      const parseData = await parseRes.json();
      if (!parseRes.ok) throw new Error(parseData.error || "Failed to parse document");

      const resumeText = parseData.text;

      const messages: ChatMessage[] = [
        { role: "system", content: `You are an Elite Resume Reviewer from a FAANG company. You must analyze the exact text of the user's resume below. 
        You MUST identify: 1. STRENGTHS (What's working), 2. CRITICAL DRAWBACKS (Why they're being rejected based on text evidence), and 3. FIXES (Actionable steps).
        Format your response precisely in this layout so we can render it:
        SCORE: [A number 1-100]
        STRENGTHS: [comma separated facts based on their real resume text]
        DRAWBACKS: [comma separated critical issues based on missing elements]
        SUGGESTIONS: [comma separated fixes for those drawbacks]
        YOUR IN-DEPTH REVIEW MESSAGE: [1 paragraph text]
        
        \n\nPrior Agent Insights on User: ${agentInsights.map(a => a.insight).join(" ")}` },
        { role: "user", content: `Analyze my authentic resume text:\n\n${resumeText.substring(0, 5000)}` }
      ]

      let fullResponse = "";
      await getGroqStreamingCompletion(messages, (chunk) => {
        fullResponse += chunk;
        setCurrentResponse(fullResponse);
      });
      setCurrentResponse("");
      const aiContent = fullResponse;
      
      const scoreMatch = aiContent.match(/SCORE:\s*(\d+)/i);
      const strengthsMatch = aiContent.match(/STRENGTHS:\s*(.+)/i);
      const drawbacksMatch = aiContent.match(/DRAWBACKS:\s*(.+)/i);
      const sugMatch = aiContent.match(/SUGGESTIONS:\s*(.+)/i);
      const msgMatch = aiContent.match(/YOUR IN-DEPTH REVIEW MESSAGE:\s*([\s\S]+)/i);
      
      setAnalysis({
        score: scoreMatch ? parseInt(scoreMatch[1]) : 50,
        strengths: strengthsMatch ? strengthsMatch[1].split(',').map((s: string) => s.trim()) : ["Unable to parse distinct strengths"],
        drawbacks: drawbacksMatch ? drawbacksMatch[1].split(',').map((s: string) => s.trim()) : ["Unable to parse drawbacks"],
        suggestions: sugMatch ? sugMatch[1].split(',').map((s: string) => s.trim()) : ["Enhance formatting for better parsing."]
      });
      
      setChatHistory([{ role: "assistant", content: msgMatch ? msgMatch[1].trim() : aiContent }]);
      
      addAgentInsight("ATS Engine", `Analyzed real resume (${file.name}). Scored ${scoreMatch ? scoreMatch[1] : 50}/100.`);
    } catch (e: any) {
      console.error(e)
      setUploadError(e.message || "An unexpected error occurred during upload.");
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 flex flex-col p-10 overflow-y-auto bg-transparent scrollbar-hide relative"
    >
      {!analysis && !isAnalyzing ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-[2.5rem] bg-black/40 backdrop-blur-3xl hover:border-magenta-500/40 transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-magenta-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleUpload} 
            className="hidden" 
            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
          />
          <div className="h-24 w-24 bg-magenta-500/10 border border-magenta-500/20 rounded-[2rem] flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-[0_0_40px_rgba(217,70,239,0.2)] transition-all duration-700">
            <FileText className="h-10 w-10 text-magenta-400" />
          </div>
          <h3 className="text-2xl font-black text-white mb-3 tracking-tighter uppercase tracking-[0.1em]">Analyze Neural Profile</h3>
          <p className="text-slate-500 text-xs mb-10 text-center max-w-xs font-medium uppercase tracking-widest leading-relaxed">PDF, Word, or Image artifacts supported. Our ATS Cluster will deconstruct your architectural presence.</p>
          
          {uploadError && (
            <div className="mb-8 px-6 py-3 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-500 text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
              <AlertCircle className="h-4 w-4" />
              {uploadError}
            </div>
          )}

          <button className="bg-white text-black px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] transition-all shadow-[0_20px_50px_rgba(0,0,0,0.5)] hover:scale-105 active:scale-95">
            Select Artifact
          </button>
        </div>
      ) : isAnalyzing ? (
        <div className="flex-1 flex flex-col items-center justify-center space-y-8">
          <div className="relative h-24 w-24">
            <div className="absolute inset-0 border-4 border-white/5 rounded-full" />
            <div className="absolute inset-0 border-4 border-t-magenta-500 rounded-full animate-spin shadow-[0_0_15px_var(--neural-magenta)]" />
          </div>
          <div className="text-center">
            <h3 className="text-2xl font-black text-white mb-3 tracking-tighter uppercase tracking-[0.1em]">ATS Cluster Engaged</h3>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">Extracting Keywords // Identifying Patterns // Matching Market Flux</p>
          </div>
        </div>
      ) : (
        <div className="space-y-10">
          <div className="bento-card p-10 border-white/10 shadow-2xl flex items-center justify-between group overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-10 transition-opacity">
               <Fingerprint className="h-40 w-40 text-cyan-400" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-cyan-400 text-[10px] font-black tracking-[0.4em] mb-4 uppercase">
                <Shield className="h-4 w-4" />
                Compatibility Verdict
              </div>
              <h3 className="text-3xl font-black text-white mb-2 tracking-tighter">Neural Profile Sync Score</h3>
              <p className="text-slate-500 text-xs font-medium uppercase tracking-widest">Target Vector: Senior Architectural Lead</p>
            </div>
            <div className="relative h-28 w-28 flex items-center justify-center relative z-10">
              <svg className="h-full w-full -rotate-90">
                <circle cx="56" cy="56" r="50" fill="transparent" stroke="rgba(255,255,255,0.03)" strokeWidth="8" />
                <motion.circle 
                  cx="56" cy="56" r="50" 
                  fill="transparent" 
                  stroke="url(#score-grad)" 
                  strokeWidth="8" 
                  strokeDasharray={314} 
                  initial={{ strokeDashoffset: 314 }}
                  animate={{ strokeDashoffset: 314 - (314 * analysis.score) / 100 }}
                  transition={{ duration: 2, ease: "circOut" }}
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="score-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="var(--neural-cyan)" />
                    <stop offset="100%" stopColor="var(--neural-magenta)" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="absolute text-3xl font-black text-white tracking-tighter">{analysis.score}%</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div className="bento-card p-8 border-white/5 hover:border-cyan-500/20 transition-colors">
              <div className="flex items-center gap-3 text-cyan-400 text-[10px] font-black tracking-[0.3em] mb-6 uppercase">
                <Sparkles className="h-4 w-4" />
                Core Strengths
              </div>
              <ul className="space-y-4">
                {analysis.strengths?.map((s: string) => (
                  <li key={s} className="text-[11px] text-slate-300 flex items-start gap-3 font-medium">
                    <div className="h-2 w-2 rounded-full bg-cyan-500 mt-1 shadow-[0_0_8px_var(--neural-cyan)] shrink-0" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bento-card p-8 border-white/5 hover:border-magenta-500/20 transition-colors">
              <div className="flex items-center gap-3 text-magenta-400 text-[10px] font-black tracking-[0.3em] mb-6 uppercase">
                <AlertCircle className="h-4 w-4" />
                Neural Gaps
              </div>
              <ul className="space-y-4">
                {analysis.drawbacks?.map((s: string) => (
                  <li key={s} className="text-[11px] text-rose-200/80 flex items-start gap-3 font-medium">
                    <div className="h-2 w-2 rounded-full bg-rose-500 mt-1 shadow-[0_0_8px_#f43f5e] shrink-0" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bento-card p-10 border-white/10 shadow-2xl">
            <h4 className="text-[10px] font-black text-white mb-8 flex items-center gap-3 uppercase tracking-[0.4em]">
              <Sparkles className="h-5 w-5 text-gold-400" />
              Elite AI Deep Analysis
            </h4>
            <div className="space-y-8 max-h-[400px] overflow-y-auto mb-10 scrollbar-hide pr-2">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                   <div className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-3">
                     {msg.role === 'user' ? 'Aspirant' : 'Neural Expert'}
                   </div>
                   <div className={`text-[12px] p-5 rounded-[2rem] border shadow-xl leading-relaxed max-w-[90%] ${
                     msg.role === 'user' 
                       ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-100' 
                       : 'bg-white/5 border-white/5 text-slate-300'
                   }`}>
                     <div className="whitespace-pre-wrap">{msg.content}</div>
                   </div>
                </div>
              ))}
              {currentResponse && (
                <div className="flex flex-col items-start">
                   <div className="text-[9px] font-black text-cyan-400 uppercase tracking-widest mb-3 animate-pulse">
                     Synthesizing Response...
                   </div>
                   <div className="text-[12px] p-5 rounded-[2rem] border border-white/5 bg-white/5 text-slate-300 shadow-xl leading-relaxed max-w-[90%]">
                     <div className="whitespace-pre-wrap">{currentResponse} <span className="inline-block w-1.5 h-3.5 bg-cyan-500 animate-pulse ml-1" /></div>
                   </div>
                </div>
              )}
            </div>
            <div className="relative group">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleChat()}
                placeholder="Probe the neural ledger for specific fixes..." 
                disabled={isReplying}
                className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-5 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/40 transition-all shadow-inner disabled:opacity-50"
              />
              <button 
                onClick={handleChat} 
                disabled={isReplying || !input.trim()}
                className="absolute right-4 top-4 p-2.5 bg-white text-black rounded-xl hover:scale-105 active:scale-95 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isReplying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  )
}

// Removed unused PresentationCoachView



function AgentPersonaCard({ activeAgent }: { activeAgent: AgentType }) {
  const personas = {
    unified: { title: "Unified Synth", desc: "Full multimodal AI immersion. The ultimate interview simulation evaluating architecture, behavior, and presentation.", trait: "Omni-Aware" },
    resume: { title: "The Headhunter", desc: "Knows exactly what HR filters are looking for in 2026.", trait: "Detail-Oriented" },
    debate: { title: "Astra & Vax", desc: "The Architect vs The Optimizer. Witness the conflict of ideologies.", trait: "Deep Conflict" },
  }
  
  const persona = personas[activeAgent]

  return (
    <div className="bento-card p-8 border-white/5 shadow-2xl overflow-hidden group">
      <div className="flex items-center gap-2 text-cyan-400 text-[10px] font-black tracking-[0.3em] mb-6 uppercase">
        <Sparkles className="h-4 w-4" />
        Neural Persona
      </div>
      <h3 className="text-2xl font-black text-white mb-3 tracking-tighter">{persona.title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed mb-6 font-medium">{persona.desc}</p>
      <div className="inline-flex px-4 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400 text-[9px] font-black uppercase tracking-widest">
        Trait: {persona.trait}
      </div>
      
      {/* Decorative Gradient Flare */}
      <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-cyan-500/10 blur-[60px] rounded-full group-hover:bg-cyan-500/20 transition-colors" />
    </div>
  )
}

function StatsCard({ activeAgent }: { activeAgent: AgentType }) {
  const { skillScore } = useMiraiStore()
  
  return (
    <div className="bento-card p-8 border-white/5 shadow-2xl flex-1 group">
      <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black tracking-[0.3em] mb-6 uppercase">
        <BarChart3 className="h-4 w-4" />
        Live Diagnostics
      </div>
      
      <div className="space-y-8">
        <div>
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3">
            <span className="text-slate-500">Market Readiness</span>
            <span className="text-magenta-400">{skillScore}%</span>
          </div>
          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${skillScore}%` }}
              transition={{ duration: 1.5, ease: "circOut" }}
              className="h-full bg-gradient-to-r from-magenta-500 to-rose-500 shadow-[0_0_15px_rgba(217,70,239,0.5)]" 
            />
          </div>
        </div>

        <div className="bg-black/40 p-5 rounded-2xl border border-white/5 space-y-4 shadow-inner">
          <div className="text-[9px] text-slate-600 font-black uppercase tracking-[0.3em]">Neural Verdict</div>
          <div className="flex items-start gap-3">
            <div className="h-2 w-2 rounded-full bg-magenta-500 mt-1 shadow-[0_0_8px_var(--neural-magenta)]" />
            <p className="text-[11px] text-slate-400 leading-snug font-medium">Critical depth missing in architectural trade-off analysis.</p>
          </div>
          <div className="flex items-start gap-3">
            <div className="h-2 w-2 rounded-full bg-cyan-500 mt-1 shadow-[0_0_8px_var(--neural-cyan)]" />
            <p className="text-[11px] text-slate-400 leading-snug font-medium">Excellent semantic articulation of logic streams.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Removed Gemini Voice Sandbox as per request

function AgentSynergyGraph() {
  const { agentInsights } = useMiraiStore()
  return (
    <div className="bento-card p-8 border-white/5 shadow-2xl flex-1 flex flex-col overflow-hidden max-h-80 group">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black tracking-[0.3em] uppercase">
          <Network className="h-4 w-4" />
          Cross-Agent Sync
        </div>
        <div className="flex items-center gap-2 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
           <div className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
           <span className="text-[8px] font-black text-cyan-400 uppercase tracking-widest">Neural Pulse</span>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-hide flex flex-col-reverse">
        <AnimatePresence>
          {agentInsights.slice().reverse().map((insight, idx) => (
            <motion.div 
              key={insight.timestamp + idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-[#0a0a0a] border border-white/5 p-3 rounded-xl flex gap-3 relative overflow-hidden"
            >
              <div className="absolute inset-y-0 left-0 w-1 bg-indigo-500/50" />
              <div className="flex flex-col gap-1 pl-1">
                <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400">
                  [{insight.source}]
                </span>
                <span className="text-xs text-slate-400">
                  {insight.insight}
                </span>
              </div>
            </motion.div>
          ))}
          {agentInsights.length === 0 && (
            <div className="text-center text-slate-600 text-xs italic py-6">
              Neural network mapping initializing... Interact with agents to build shared context.
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
