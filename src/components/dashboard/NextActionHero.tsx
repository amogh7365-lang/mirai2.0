import { ArrowRight, Sparkles, Zap } from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"

export default function NextActionHero() {
  return (
    <div className="neural-cell p-10 overflow-hidden group border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
      <div className="absolute top-0 right-0 p-8 text-cyan-500/10 group-hover:text-cyan-500/20 transition-colors duration-700">
        <Sparkles className="h-64 w-64 animate-spin-slow" />
      </div>
      
      <div className="relative z-10 flex flex-col items-start gap-6">
        <div className="flex items-center gap-2 bg-cyan-500/10 text-cyan-400 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] border border-cyan-500/20 w-fit shadow-inner">
          <Zap className="h-3 w-3 fill-cyan-400" />
          <span>Neural Engine Priority</span>
        </div>
        
        <div className="space-y-3">
          <h2 className="text-4xl font-black text-white max-w-xl leading-[1.1] tracking-tighter">
            Architect the <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Neural Interface</span> project.
          </h2>
          
          <p className="text-slate-400 text-base max-w-lg leading-relaxed font-medium">
            Project status: <span className="text-cyan-400 font-bold">65% Synced</span>. Next logic loop involves wiring the real-time feedback stream to the core orchestrator.
          </p>
        </div>

        <Link 
          href="/studio"
          className="mt-4 group/btn relative flex items-center gap-3 bg-white text-black px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.2)]"
        >
          <span className="relative z-10 flex items-center gap-2">
            Initialize Studio
            <ArrowRight className="h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-magenta-400 opacity-0 group-hover/btn:opacity-10 transition-opacity rounded-2xl" />
        </Link>
      </div>

      {/* Decorative Light Streak */}
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
    </div>
  )
}
