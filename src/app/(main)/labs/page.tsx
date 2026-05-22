"use client"

import { motion } from "framer-motion"
import { Box, Layers, Cpu, Sparkles, ChevronRight, Zap, Database } from "lucide-react"
import Link from "next/link"

const LAB_PROJECTS = [
  {
    id: "digitizer",
    title: "AI-Native 3D Digitizer",
    desc: "Convert real-world objects into semantic, editable 3D structures. Reality is now your asset library.",
    status: "BETA",
    icon: Box,
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/10",
    borderColor: "border-cyan-500/20"
  },
  {
    id: "battles",
    title: "AI Build Battles",
    desc: "Real-time, social build competitions with automated AI judging for performance and creativity.",
    status: "STAGING",
    icon: Zap,
    color: "text-yellow-400",
    bgColor: "bg-yellow-500/10",
    borderColor: "border-yellow-500/20"
  },
  {
    id: "memory",
    title: "Neural Memory Hub",
    desc: "Cross-session user memory engine. AI that evolves with your learning mistakes and preferences.",
    status: "ALPHA",
    icon: Database,
    color: "text-magenta-400",
    bgColor: "bg-magenta-500/10",
    borderColor: "border-magenta-500/20"
  }
]

export default function LabsPage() {
  return (
    <div className="max-w-7xl mx-auto py-12 px-6 h-full overflow-y-auto scrollbar-hide">
      <div className="mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em] mb-4">
          Experimental Pillars
        </div>
        <h1 className="text-5xl font-black text-white tracking-tighter mb-4 glitch-text">MIRAI LABS</h1>
        <p className="text-slate-400 text-lg max-w-2xl">
          Where we digitize reality and rethink the engineering lifecycle. These are the product pillars that turn Mirai into a world-scale startup.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {LAB_PROJECTS.map((project) => (
          <Link 
            key={project.id} 
            href={`/labs/${project.id}`}
            className={`group relative p-8 rounded-[2.5rem] bg-slate-900/50 border ${project.borderColor} hover:bg-slate-900/80 transition-all text-left overflow-hidden bento-card`}
          >
            <div className={`absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity`}>
              <project.icon className={`h-48 w-48 ${project.color}`} />
            </div>

            <div className="flex items-center justify-between mb-6 relative z-10">
              <div className={`h-14 w-14 rounded-2xl ${project.bgColor} border ${project.borderColor} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <project.icon className={`h-7 w-7 ${project.color}`} />
              </div>
              <span className={`px-2 py-0.5 rounded text-[8px] font-black tracking-widest ${project.bgColor} ${project.color} border ${project.borderColor}`}>
                {project.status}
              </span>
            </div>

            <h3 className="text-2xl font-bold text-white mb-2 relative z-10">{project.title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-8 relative z-10">
              {project.desc}
            </p>

            <div className={`flex items-center gap-2 ${project.color} text-xs font-bold uppercase tracking-widest relative z-10`}>
              Enter Lab <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-20 p-12 rounded-[3rem] bg-gradient-to-br from-indigo-500/10 to-transparent border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-5">
          <Cpu className="h-64 w-64 text-indigo-400" />
        </div>
        <div className="max-w-2xl relative z-10">
          <h2 className="text-3xl font-black text-white mb-4 italic">"Making reality editable."</h2>
          <p className="text-slate-400 leading-relaxed">
            The Mirai Labs mission is to bridge the gap between real-world observation and digital creation. We are building the tools that allow engineers to capture the world and build on top of it.
          </p>
        </div>
      </div>
    </div>
  )
}
