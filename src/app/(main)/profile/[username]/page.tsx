"use client"

import { useMiraiStore } from "@/lib/store"
import { useParams } from "next/navigation"
import SkillDNAGraph from "@/components/dashboard/SkillDNAGraph"
import { Terminal, BrainCircuit, Activity, GitCommit, ExternalLink, Map, Trophy, ChevronRight } from "lucide-react"
import { useAuth } from "@/components/auth/AuthContext"

export default function PublicProfilePage() {
  const params = useParams()
  const { username } = params
  const { profile, user } = useAuth()

  const loggedInUsername = profile?.email 
    ? profile.email.split('@')[0] 
    : (user?.email?.split('@')[0] || '')

  const isSelf = username
    ? username.toString().toLowerCase() === loggedInUsername.toLowerCase()
    : false

  const { 
    displayName: storeDisplayName, 
    bio: storeBio, 
    buildStreak, 
    projectsCompleted, 
    skillScore,
    cognitiveMode,
    struggleScore,
    deleteFrequency,
    keystrokeLatency
  } = useMiraiStore()

  // Dynamic user details
  const displayBio = isSelf && profile ? profile.bio : (username === 'thejaswi' ? storeBio : 'Setting up my Mirai workspace...')
  const displayName = isSelf && profile ? profile.displayName : (username === 'thejaswi' ? storeDisplayName : (username?.toString() || 'Builder'))
  const displayScore = isSelf && profile?.level ? Math.min(100, profile.level * 10 + 20) : skillScore

  // Generate the AI Thinking Report based on live metrics
  const generateThinkingReport = () => {
    if (struggleScore > 30) {
      return "Exhibits high latency during state management implementations. Tends to over-delete and backtrack when logic gets complex. Strong foundation, but needs practice holding large architectures in working memory."
    }
    if (cognitiveMode === 'logical') {
      return "Structural Thinker: Approaches problems by outlining architecture first. Low backtracking (delete frequency). High consistency in writing modular code."
    }
    if (cognitiveMode === 'trial') {
      return "Trial-and-Error Thinker: Prefers executing code repeatedly to find the solution. High reliance on immediate feedback loops. Fast iteration speed, but prone to edge-case bugs."
    }
    return "Balanced Builder: Uses AI for scaffolding but maintains strong control over core logic. Highly efficient problem solver."
  }

  // Generate Roadmap
  const roadmapSteps = [
    { title: "Advanced State Management", type: "Concept", status: "Next" },
    { title: "Distributed Systems Architecture", type: "System Design", status: "Locked" },
    { title: "Build a WebRTC Chat Clone", type: "Project", status: "Locked" }
  ]

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-12 pt-8 px-4 h-full overflow-y-auto scrollbar-hide">
      
      {/* Header Profile */}
      <div className="rounded-3xl border border-white/10 bg-slate-950 p-8 relative overflow-hidden bento-card">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <Terminal className="h-64 w-64 text-primary-fixed-dim" />
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div className="flex items-center gap-6">
            <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-primary-fixed-dim/20 border border-primary-fixed-dim/30 flex items-center justify-center backdrop-blur-xl">
              <span className="text-4xl font-black text-white">{displayName?.charAt(0) || username?.[0]?.toUpperCase()}</span>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-4xl font-black text-white tracking-tight">{displayName || username}</h1>
                <span className="px-3 py-1 bg-green-500/10 text-green-400 text-[10px] font-bold uppercase tracking-widest rounded border border-green-500/20 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" /> Live
                </span>
              </div>
              <p className="text-slate-400 font-data-mono">@{username}</p>
              <p className="text-slate-300 mt-2 max-w-lg">{displayBio}</p>
            </div>
          </div>

          <div className="flex gap-6">
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold mb-1">Readiness Score</p>
              <p className="text-3xl font-black text-primary-fixed-dim data-readout">{displayScore}</p>
            </div>
            <div className="w-px bg-white/10" />
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold mb-1">Build Streak</p>
              <p className="text-3xl font-black text-white data-readout flex items-center justify-end gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" /> {buildStreak}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Col: Skill DNA */}
        <div className="lg:col-span-4 h-[400px]">
          <SkillDNAGraph />
        </div>

        {/* Middle Col: AI Thinking Analysis & Projects */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* AI Thinking Report */}
          <div className="neural-cell p-6 border-white/5 bg-slate-900/50 bento-card">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded bg-indigo-500/10 border border-indigo-500/20">
                <BrainCircuit className="h-5 w-5 text-indigo-400" />
              </div>
              <h2 className="text-lg font-bold text-white uppercase tracking-widest">AI Thinking Report</h2>
            </div>
            <div className="space-y-6">
              <p className="text-slate-300 leading-relaxed font-data-mono text-sm p-4 bg-black/40 rounded-xl border border-white/5">
                "{generateThinkingReport()}"
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-black/40 border border-white/5">
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Backtrack Rate</p>
                  <p className="text-xl font-bold text-white">{deleteFrequency} <span className="text-xs text-slate-500">del/min</span></p>
                </div>
                <div className="p-4 rounded-xl bg-black/40 border border-white/5">
                  <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Cognitive Latency</p>
                  <p className="text-xl font-bold text-white">{Math.round(keystrokeLatency)} <span className="text-xs text-slate-500">ms</span></p>
                </div>
              </div>
            </div>
          </div>

          {/* Projects */}
          <div className="neural-cell p-6 border-white/5 bg-slate-900/50 bento-card">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20">
                <GitCommit className="h-5 w-5 text-emerald-400" />
              </div>
              <h2 className="text-lg font-bold text-white uppercase tracking-widest">Execution History</h2>
            </div>
            <div className="space-y-3">
              {projectsCompleted?.map((proj, i) => (
                <div key={i} className="group p-4 rounded-xl bg-black/40 border border-white/5 hover:border-emerald-500/30 transition-colors flex items-center justify-between cursor-pointer">
                  <div>
                    <h3 className="font-bold text-white group-hover:text-emerald-400 transition-colors">{proj.title}</h3>
                    <div className="flex gap-2 mt-2">
                      {proj.tech.map((t, idx) => (
                        <span key={idx} className="text-[9px] uppercase tracking-widest text-slate-400 bg-white/5 px-2 py-0.5 rounded">{t}</span>
                      ))}
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-slate-600 group-hover:text-emerald-400 transition-colors" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: AI Roadmap Generator */}
        <div className="lg:col-span-3">
          <div className="neural-cell p-6 border-white/5 bg-slate-900/50 h-full bento-card">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded bg-yellow-500/10 border border-yellow-500/20">
                <Map className="h-5 w-5 text-yellow-400" />
              </div>
              <h2 className="text-lg font-bold text-white uppercase tracking-widest">AI Roadmap</h2>
            </div>
            
            <div className="relative">
              <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-yellow-500/50 to-white/5" />
              
              <div className="space-y-6 relative">
                {roadmapSteps.map((step, i) => (
                  <div key={i} className="flex gap-4 group">
                    <div className={`mt-1 h-6 w-6 rounded-full border-2 flex items-center justify-center bg-slate-950 z-10 shrink-0 ${step.status === 'Next' ? 'border-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.3)]' : 'border-white/10'}`}>
                      {step.status === 'Next' && <div className="h-2 w-2 rounded-full bg-yellow-400 animate-ping" />}
                    </div>
                    <div>
                      <span className={`text-[9px] uppercase tracking-widest font-bold ${step.status === 'Next' ? 'text-yellow-400' : 'text-slate-600'}`}>{step.type}</span>
                      <p className={`font-bold mt-1 ${step.status === 'Next' ? 'text-white' : 'text-slate-400'}`}>{step.title}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button className="w-full mt-8 py-3 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border border-yellow-500/20 rounded-xl text-xs font-bold tracking-widest uppercase transition-colors flex items-center justify-center gap-2">
              Generate New Path <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
