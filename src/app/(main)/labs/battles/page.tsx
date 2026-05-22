"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Zap, Trophy, Users, Timer, 
  ChevronLeft, Award, Flame, 
  Code2, Eye, Star, Layout, 
  MessageSquare, Loader2
} from "lucide-react"
import Link from "next/link"

const LIVE_BATTLES = [
  { id: 1, title: "Fintech Dashboard", category: "React / UI", players: 24, prize: "500 XP", time: "12m left" },
  { id: 2, title: "Auth Flow Speedrun", category: "Next.js", players: 12, prize: "300 XP", time: "05m left" },
  { id: 3, title: "CSS Art Contest", category: "Vanilla CSS", players: 45, prize: "Badge", time: "Starting soon" }
]

export default function BuildBattlesPage() {
  const [inArena, setInArena] = useState(false)
  const [battleProgress, setBattleProgress] = useState(0)

  // Arena Simulation
  useEffect(() => {
    if (inArena) {
      const interval = setInterval(() => {
        setBattleProgress(prev => {
          if (prev >= 100) return 100
          return prev + 0.5
        })
      }, 100)
      return () => clearInterval(interval)
    }
  }, [inArena])

  return (
    <div className="max-w-7xl mx-auto py-8 px-6 h-full flex flex-col overflow-hidden">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/labs" className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">AI BUILD BATTLES</h1>
            <p className="text-slate-500 text-[10px] uppercase tracking-widest font-black">Mirai Labs // Competitive Mode</p>
          </div>
        </div>

        {!inArena && (
          <div className="flex gap-4">
            <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 px-4 py-2 rounded-full">
               <Trophy className="h-4 w-4 text-yellow-400" />
               <span className="text-xs font-black text-yellow-400">Rank: #42</span>
            </div>
            <div className="flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-4 py-2 rounded-full">
               <Users className="h-4 w-4 text-indigo-400" />
               <span className="text-xs font-black text-indigo-400">2.4k Online</span>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!inArena ? (
          <motion.div 
            key="lobby"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 overflow-hidden"
          >
            {/* Featured Challenge */}
            <div className="lg:col-span-8 space-y-6">
              <div className="p-12 rounded-[3rem] bg-gradient-to-br from-yellow-500/20 to-transparent border border-yellow-500/10 relative overflow-hidden bento-card">
                <div className="absolute top-0 right-0 p-12 opacity-10">
                  <Flame className="h-64 w-64 text-yellow-500" />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-2 text-yellow-400 text-[10px] font-black uppercase tracking-[0.3em] mb-4">
                    <Star className="h-4 w-4" /> Global Tournament
                  </div>
                  <h2 className="text-4xl font-black text-white mb-4">Fintech Dashboard Challenge</h2>
                  <p className="text-slate-400 text-lg mb-8 max-w-xl">
                    Build a secure, responsive payment dashboard with real-time charts in 30 minutes. AI judges for performance, accessibility, and design.
                  </p>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => setInArena(true)}
                      className="px-8 py-4 bg-yellow-500 text-black font-black uppercase tracking-widest rounded-2xl hover:bg-yellow-400 transition-colors flex items-center gap-2"
                    >
                      <Zap className="h-4 w-4" /> Join Arena
                    </button>
                    <button className="px-8 py-4 bg-white/5 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-white/10 transition-colors border border-white/10">
                      Spectate
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {LIVE_BATTLES.slice(1).map(battle => (
                   <div key={battle.id} className="p-6 rounded-[2rem] bg-slate-900/50 border border-white/5 hover:border-white/20 transition-all cursor-pointer group bento-card">
                      <div className="flex justify-between items-start mb-4">
                        <span className="px-3 py-1 rounded bg-white/5 text-[9px] font-black text-slate-400 uppercase tracking-widest">{battle.category}</span>
                        <div className="flex items-center gap-1 text-yellow-400 text-[10px] font-bold">
                           <Award className="h-3 w-3" /> {battle.prize}
                        </div>
                      </div>
                      <h3 className="text-xl font-bold text-white group-hover:text-yellow-400 transition-colors">{battle.title}</h3>
                      <div className="flex items-center justify-between mt-6">
                        <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold">
                          <Users className="h-3 w-3" /> {battle.players} Active
                        </div>
                        <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold">
                          <Timer className="h-3 w-3" /> {battle.time}
                        </div>
                      </div>
                   </div>
                 ))}
              </div>
            </div>

            {/* Leaderboard */}
            <div className="lg:col-span-4 h-full flex flex-col gap-6">
               <div className="flex-1 rounded-[2.5rem] bg-black/40 border border-white/5 p-8 flex flex-col bento-card">
                  <h2 className="text-lg font-bold text-white uppercase tracking-widest mb-6 flex items-center gap-3">
                    <Trophy className="h-5 w-5 text-yellow-400" /> Leaderboard
                  </h2>
                  <div className="space-y-4 flex-1 overflow-y-auto scrollbar-hide">
                    {[
                      { name: "thejaswi", rank: 1, xp: "12,450", color: "text-yellow-400" },
                      { name: "amogh", rank: 2, xp: "11,200", color: "text-slate-400" },
                      { name: "sarah_codes", rank: 3, xp: "9,800", color: "text-amber-700" },
                      { name: "dev_hero", rank: 4, xp: "8,500", color: "text-slate-600" },
                      { name: "builder_12", rank: 5, xp: "7,900", color: "text-slate-600" }
                    ].map(user => (
                      <div key={user.name} className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5">
                        <div className="flex items-center gap-4">
                          <span className={`text-lg font-black ${user.color}`}>#{user.rank}</span>
                          <div className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold text-white uppercase">{user.name[0]}</div>
                          <span className="text-sm font-bold text-slate-300">{user.name}</span>
                        </div>
                        <span className="text-xs font-black text-slate-500">{user.xp} XP</span>
                      </div>
                    ))}
                  </div>
               </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="arena"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="flex-1 flex flex-col gap-8 overflow-hidden"
          >
            {/* Battle Info Bar */}
            <div className="flex items-center justify-between px-8 py-4 rounded-full bg-slate-900 border border-yellow-500/20">
               <div className="flex items-center gap-6">
                 <div className="flex items-center gap-2">
                   <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                   <span className="text-[10px] font-black text-white uppercase tracking-widest">Live Arena</span>
                 </div>
                 <div className="h-6 w-px bg-white/10" />
                 <span className="text-xs font-bold text-slate-400 italic">"Build a Fintech Dashboard"</span>
               </div>
               
               <div className="flex items-center gap-8">
                 <div className="flex items-center gap-3">
                   <Timer className="h-4 w-4 text-yellow-400" />
                   <span className="text-xl font-black text-white data-readout">29:45</span>
                 </div>
                 <button 
                  onClick={() => setInArena(false)}
                  className="px-4 py-1.5 rounded-lg border border-white/10 text-[10px] font-black text-slate-500 uppercase hover:text-white hover:bg-red-500/10 transition-all"
                 >
                   Forfeit
                 </button>
               </div>
            </div>

            {/* Split Screen Arena */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 overflow-hidden">
               {/* Player 1 (You) */}
               <div className="relative flex flex-col gap-4 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <div className="h-10 w-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
                         <Users className="h-5 w-5 text-cyan-400" />
                       </div>
                       <div>
                         <p className="text-xs font-bold text-white">You (thejaswi)</p>
                         <p className="text-[8px] font-black text-cyan-400 uppercase tracking-widest">Active Coding</p>
                       </div>
                    </div>
                    <div className="flex gap-2">
                       <span className="px-2 py-1 rounded bg-black/40 border border-white/10 text-[8px] font-bold text-slate-400">FPS: 60</span>
                       <span className="px-2 py-1 rounded bg-black/40 border border-white/10 text-[8px] font-bold text-slate-400">Latency: 12ms</span>
                    </div>
                  </div>
                  <div className="flex-1 rounded-[2rem] bg-black/40 border border-cyan-500/20 relative overflow-hidden p-6">
                     {/* Simulated Code Streaming */}
                     <div className="font-data-mono text-xs text-cyan-400/80 space-y-1">
                        <p className="text-white/40">{"// Initializing Dashboard UI"}</p>
                        <p>{"const Dashboard = () => {"}</p>
                        <p className="ml-4">{"const [stats, setStats] = useState([]);"}</p>
                        <p className="ml-4">{"return ("}</p>
                        <p className="ml-8 text-cyan-400">{"<div className=\"grid grid-cols-12 gap-4\">"}</p>
                        <motion.div 
                          className="w-1 h-4 bg-cyan-400 inline-block ml-8 animate-pulse"
                        />
                     </div>
                  </div>
               </div>

               {/* Player 2 (Opponent) */}
               <div className="relative flex flex-col gap-4 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                       <div className="h-10 w-10 rounded-xl bg-magenta-500/20 border border-magenta-500/30 flex items-center justify-center">
                         <Users className="h-5 w-5 text-magenta-400" />
                       </div>
                       <div>
                         <p className="text-xs font-bold text-white">Opponent (amogh)</p>
                         <p className="text-[8px] font-black text-magenta-400 uppercase tracking-widest">Implementing Logic</p>
                       </div>
                    </div>
                  </div>
                  <div className="flex-1 rounded-[2rem] bg-black/40 border border-magenta-500/20 relative overflow-hidden p-6 opacity-80">
                     {/* Simulated Opponent Code */}
                     <div className="font-data-mono text-xs text-magenta-400/60 space-y-1">
                        <p className="text-white/20">{"// Handling Payments API"}</p>
                        <p>{"async function processPayment(id) {"}</p>
                        <p className="ml-4">{"try {"}</p>
                        <p className="ml-8 text-magenta-400">{"const res = await api.post('/pay', { id });"}</p>
                        <p className="ml-8">{"return res.data;"}</p>
                        <motion.div 
                          className="w-1 h-4 bg-magenta-400 inline-block ml-8 animate-pulse"
                        />
                     </div>
                  </div>
               </div>
            </div>

            {/* AI Judging Panel */}
            <div className="h-48 rounded-[2rem] bg-slate-900/80 border border-white/10 p-8 flex gap-12 bento-card">
               <div className="flex items-center gap-4 border-r border-white/5 pr-12">
                  <div className="h-16 w-16 rounded-full bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center">
                     <Award className="h-8 w-8 text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">AI Judge</p>
                    <p className="text-sm font-bold text-white">Analyzing Architectural Integrity...</p>
                  </div>
               </div>

               <div className="flex-1 flex gap-8">
                  {[
                    { label: "Performance", icon: Zap, score: 88, color: "text-cyan-400" },
                    { label: "Design", icon: Layout, score: 92, color: "text-magenta-400" },
                    { label: "Quality", icon: Code2, score: 75, color: "text-yellow-400" }
                  ].map(stat => (
                    <div key={stat.label} className="flex-1 flex flex-col justify-center">
                       <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                             <stat.icon className={`h-4 w-4 ${stat.color}`} />
                             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</span>
                          </div>
                          <span className="text-xs font-bold text-white">{stat.score}%</span>
                       </div>
                       <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            className={`h-full ${stat.color.replace('text', 'bg')}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${stat.score}%` }}
                          />
                       </div>
                    </div>
                  ))}
               </div>

               <div className="flex items-center gap-4 border-l border-white/5 pl-12">
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Live Score</p>
                    <p className="text-3xl font-black text-white data-readout">2,450</p>
                  </div>
               </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
