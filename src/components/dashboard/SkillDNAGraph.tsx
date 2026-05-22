"use client"

import { motion } from "framer-motion"
import { Target, Zap, Search, Layers, Fingerprint, Hexagon } from "lucide-react"
import { useMiraiStore } from "@/lib/store"
import { useAuth } from "@/components/auth/AuthContext"

export default function SkillDNAGraph() {
  const { skills: storeSkills, cognitiveMode } = useMiraiStore()
  const { profile } = useAuth()

  // Use Firestore profile skills if available and not empty, fallback to store skills
  const skills = profile?.skills && profile.skills.length > 0 ? profile.skills : storeSkills
  
  const cognitiveLabels = {
    trial: "Trial-and-Error",
    copy: "Pattern Matcher",
    logical: "Structural Thinker",
    "ai-dependent": "AI Augmented"
  }

  // Ensure we have exactly 4 skills for the diamond/cross layout
  const displaySkills = skills.slice(0, 4)
  
  return (
    <div className="neural-cell p-6 border border-white/5 bg-slate-950 hover:border-primary-fixed-dim/30 group overflow-hidden relative h-full flex flex-col bento-card">
      {/* Background Tech Elements */}
      <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-10 transition-all duration-1000 scale-150 rotate-12">
        <Hexagon className="h-64 w-64 text-primary-fixed-dim" strokeWidth={0.5} />
      </div>

      <div className="flex items-center justify-between mb-2 relative z-10">
        <div className="flex items-center gap-2 text-primary-fixed-dim text-[10px] font-black uppercase tracking-[0.3em] glitch-text">
          <Fingerprint className="h-4 w-4" />
          Neural Signature
        </div>
        <div className="h-8 w-8 rounded-full bg-primary-fixed-dim/10 flex items-center justify-center border border-primary-fixed-dim/30 shadow-[0_0_15px_rgba(0,220,229,0.2)]">
           <Zap className="h-4 w-4 text-primary-fixed-dim" />
        </div>
      </div>

      {/* Holographic Radar Container */}
      <div className="relative flex-1 w-full flex items-center justify-center my-4 min-h-[200px]">
        
        {/* Core Glow */}
        <div className="absolute inset-0 bg-radial-gradient from-primary-fixed-dim/10 via-transparent to-transparent blur-2xl" />
        
        {/* Rotating UI Rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[80%] h-[80%] rounded-full border border-primary-fixed-dim/20 animate-[spin_20s_linear_infinite] border-dashed" />
          <div className="absolute w-[60%] h-[60%] rounded-full border border-indigo-500/30 animate-[spin_15s_linear_infinite_reverse] border-dotted border-4" />
          <div className="absolute w-[40%] h-[40%] rounded-full border border-primary-fixed-dim/10" />
          
          {/* Center Core */}
          <div className="absolute w-2 h-2 bg-white rounded-full shadow-[0_0_15px_#00dce5] animate-pulse" />
          <div className="absolute w-8 h-8 border border-primary-fixed-dim/50 rounded-full animate-ping opacity-20" />
        </div>

        <svg viewBox="0 0 240 240" className="w-full h-full transform -rotate-90 relative z-10 overflow-visible">
          <defs>
            <linearGradient id="neon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00dce5" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Radar Grid Axes */}
          {displaySkills.map((_, i) => {
            const angle = (Math.PI * 2 * i) / 4;
            return (
              <line 
                key={`axis-${i}`} 
                x1="120" y1="120" 
                x2={120 + Math.cos(angle) * 110} 
                y2={120 + Math.sin(angle) * 110} 
                stroke="rgba(0, 220, 229, 0.1)" 
                strokeWidth="1"
                strokeDasharray="2 4"
              />
            )
          })}

          {/* DNA Polygon Path */}
          <motion.path
            initial={{ pathLength: 0, opacity: 0, scale: 0.8 }}
            animate={{ pathLength: 1, opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            d={`M ${displaySkills.map((skill, i) => {
              const angle = (Math.PI * 2 * i) / 4;
              const radius = Math.max(20, (skill.value / 100) * 90); 
              return `${120 + Math.cos(angle) * radius} ${120 + Math.sin(angle) * radius}`;
            }).join(' L ')} Z`}
            fill="rgba(99, 102, 241, 0.15)"
            stroke="url(#neon-grad)"
            strokeWidth="2"
            strokeLinejoin="bevel"
            filter="url(#glow)"
          />

          {/* Data Nodes & HUD Lines */}
          {displaySkills.map((skill, i) => {
            const angle = (Math.PI * 2 * i) / 4;
            const radius = Math.max(20, (skill.value / 100) * 90);
            const x = 120 + Math.cos(angle) * radius;
            const y = 120 + Math.sin(angle) * radius;
            
            // Calculate label position (pushed out from the node)
            const labelX = 120 + Math.cos(angle) * 115;
            const labelY = 120 + Math.sin(angle) * 115;

            return (
              <g key={`node-${i}`}>
                {/* Connecting HUD Line */}
                <motion.line 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.3 }}
                  transition={{ delay: 1 }}
                  x1={x} y1={y} x2={labelX} y2={labelY} 
                  stroke="#00dce5" strokeWidth="1" strokeDasharray="2 2"
                />

                {/* Glowing Node */}
                <circle cx={x} cy={y} r="3" fill="#fff" filter="url(#glow)" />
                <circle cx={x} cy={y} r="8" fill="none" stroke="#00dce5" strokeWidth="1" className="animate-[spin_3s_linear_infinite_reverse]" strokeDasharray="4 4" style={{ transformOrigin: `${x}px ${y}px` }} />
                
                {/* Embedded HTML for Labels to keep text crisp and un-rotated */}
                <foreignObject 
                  x={labelX - 40} 
                  y={labelY - 10} 
                  width="80" 
                  height="20" 
                  className="overflow-visible"
                  style={{ transform: 'rotate(90deg)', transformOrigin: `${labelX}px ${labelY}px` }}
                >
                  <div className={`flex items-center justify-center w-full h-full`}>
                    <div className="text-[8px] font-black text-primary-fixed-dim bg-[#0a0a0a]/90 border border-primary-fixed-dim/30 px-2 py-0.5 rounded uppercase tracking-widest backdrop-blur-md shadow-[0_0_10px_rgba(0,220,229,0.2)] whitespace-nowrap">
                      {skill.name}
                    </div>
                  </div>
                </foreignObject>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="mt-2 pt-4 border-t border-white/10 flex items-center justify-between relative z-10">
        <div className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Cognitive Blueprint</div>
        <div className="text-[10px] font-black text-indigo-400 flex items-center gap-2 uppercase tracking-tighter">
          <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1] animate-pulse" />
          {cognitiveLabels[cognitiveMode]}
        </div>
      </div>
    </div>
  )
}
