"use client"

import { motion } from "framer-motion"
import { Database, Brain, History, Target, ChevronLeft, Sparkles, Zap, Lock } from "lucide-react"
import Link from "next/link"
import { useMiraiStore } from "@/lib/store"

export default function MemoryHubPage() {
  const { strugglePatterns, agentInsights } = useMiraiStore()

  return (
    <div className="max-w-7xl mx-auto py-8 px-6 h-full flex flex-col overflow-hidden">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/labs" className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">NEURAL MEMORY HUB</h1>
            <p className="text-slate-500 text-[10px] uppercase tracking-widest font-black">Mirai Labs // Context Engine</p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-400 text-[10px] font-black uppercase tracking-widest">
           <Brain className="h-3 w-3" /> Synthesis Active
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 overflow-hidden">
        
        {/* Memory Timeline */}
        <div className="lg:col-span-8 flex flex-col gap-6 overflow-hidden">
          <div className="flex-1 rounded-[2.5rem] bg-black/40 border border-white/5 p-8 overflow-y-auto scrollbar-hide bento-card">
            <h2 className="text-lg font-bold text-white uppercase tracking-widest mb-8 flex items-center gap-3">
              <History className="h-5 w-5 text-indigo-400" /> Cognitive History
            </h2>

            <div className="space-y-8 relative">
              <div className="absolute left-4 top-2 bottom-2 w-px bg-white/5" />
              
              {agentInsights.length > 0 ? agentInsights.map((insight, i) => (
                <div key={i} className="flex gap-8 group">
                  <div className="mt-1 h-8 w-8 rounded-full bg-slate-900 border border-white/10 flex items-center justify-center z-10 shrink-0 group-hover:border-indigo-500/50 transition-colors">
                    <div className="h-2 w-2 rounded-full bg-indigo-500" />
                  </div>
                  <div className="flex-1 p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-indigo-500/20 transition-all">
                    <div className="flex items-center justify-between mb-2">
                       <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{insight.source}</span>
                       <span className="text-[9px] text-slate-500">{new Date(insight.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-slate-300 text-sm italic">"{insight.insight}"</p>
                  </div>
                </div>
              )) : (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                    <Database className="h-8 w-8 text-slate-600" />
                  </div>
                  <p className="text-slate-500 font-data-mono text-sm">No neural markers detected in current session.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Cognitive Patterns */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="p-8 rounded-[2.5rem] bg-slate-900/50 border border-white/5 bento-card">
            <h2 className="text-lg font-bold text-white uppercase tracking-widest mb-6 flex items-center gap-3">
              <Target className="h-5 w-5 text-indigo-400" /> Struggle Patterns
            </h2>
            <div className="space-y-4">
              {strugglePatterns.length > 0 ? strugglePatterns.map((pattern, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                    <span className="text-slate-300">{pattern.concept}</span>
                    <span className="text-indigo-400">{pattern.count} Markers</span>
                  </div>
                  <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-indigo-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, pattern.count * 10)}%` }}
                    />
                  </div>
                </div>
              )) : (
                <p className="text-slate-600 text-xs italic">Optimal performance detected. No significant struggle patterns recorded.</p>
              )}
            </div>
          </div>

          <div className="flex-1 p-8 rounded-[2.5rem] bg-indigo-500/10 border border-indigo-500/20 relative overflow-hidden bento-card">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Sparkles className="h-48 w-48 text-indigo-400" />
            </div>
            <div className="relative z-10">
              <h2 className="text-xl font-bold text-white mb-4">Memory Encryption</h2>
              <p className="text-slate-400 text-sm leading-relaxed mb-8">
                Your cognitive data is semantically encrypted. Mirai uses this local memory to adapt project difficulty and AI coaching tone.
              </p>
              <div className="flex items-center gap-2 text-indigo-400 text-[10px] font-black uppercase tracking-widest">
                <Lock className="h-3 w-3" /> Secure Endpoint
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
