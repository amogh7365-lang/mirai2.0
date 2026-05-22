"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import CodeEditorPanel from "@/components/studio/CodeEditorPanel"
import AIAssistantSidebar from "@/components/studio/AIAssistantSidebar"
import AlgorithmVisualizer from "@/components/studio/AlgorithmVisualizer"
import { useMiraiStore } from "@/lib/store"
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from "react-resizable-panels"
import { 
  ChevronRight,
  Code2,
  Cpu,
  BrainCircuit,
  Lightbulb,
  Settings
} from "lucide-react"

const LANGUAGES = [
  { id: "html", name: "HTML" },
  { id: "javascript", name: "JavaScript" },
  { id: "typescript", name: "TypeScript" },
  { id: "python", name: "Python" },
  { id: "cpp", name: "C++" },
  { id: "java", name: "Java" },
]

const TEMPLATES: Record<string, string> = {
  html: `<html>\n  <head>\n    <style>\n      body { background: #011627; color: white; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; font-family: 'Inter', sans-serif; }\n      .card { padding: 3rem; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 2rem; backdrop-filter: blur(20px); text-align: center; }\n      h1 { font-size: 3rem; color: #82aaff; font-weight: 800; }\n      p { color: #4b6479; text-transform: uppercase; letter-spacing: 0.2em; font-size: 0.8rem; }\n    </style>\n  </head>\n  <body>\n    <div class="card">\n      <h1>Studio 3.0</h1>\n      <p>A-B-C Layout Active</p>\n    </div>\n  </body>\n</html>`,
  javascript: 'console.log("Mirai Engine: Unified Logic Stream Attached.");\n',
  typescript: 'const engine: string = "Mirai Core";\nconsole.log(`Running on ${engine} v3.0`);',
  python: 'print("Mirai Subsystem: Python Runtime Connected.")',
}

export default function StudioPage() {
  const [language, setLanguage] = useState("html")
  const [code, setCode] = useState(TEMPLATES["html"])
  
  const { struggleScore, setStruggleScore, personality, executionTrigger } = useMiraiStore()
  const [lastKeystrokeTime, setLastKeystrokeTime] = useState(Date.now())
  const [isExecuting, setIsExecuting] = useState(false)

  // Trigger execution when the store's executionTrigger changes
  useEffect(() => {
    if (executionTrigger > 0) {
      setIsExecuting(true)
    }
  }, [executionTrigger])

  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang)
    setCode(TEMPLATES[newLang] || "")
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      const now = Date.now()
      const latency = now - lastKeystrokeTime
      if (code.length > 0 && code !== TEMPLATES[language]) {
        if (latency > 5000) {
          setStruggleScore(Math.min(100, struggleScore + 2))
        } else {
          setStruggleScore(Math.max(0, struggleScore - 1))
        }
      }
    }, 2000)
    setLastKeystrokeTime(Date.now())
    return () => clearTimeout(timer)
  }, [code])

  return (
    <div className="flex flex-col w-full h-full bg-[#09090b] text-[#fafafa] overflow-y-auto lg:overflow-hidden relative">
      <div className="prismatic-bg" />
      
      {/* Top Breadcrumb / Language Bar */}
      <div className="h-14 flex-shrink-0 flex items-center px-8 bg-black/40 backdrop-blur-3xl border-b border-white/5 gap-6 z-40 relative">
        <div className="flex items-center gap-4">
           <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.1)]">
             <Code2 className="h-5 w-5 text-cyan-400" />
           </div>
           <div className="flex flex-col">
             <span className="text-[10px] font-black uppercase text-white tracking-[0.3em] leading-tight">Mirai Studio <span className="text-cyan-400">2.0</span></span>
             <span className="text-[8px] font-mono text-slate-500 leading-tight uppercase tracking-widest mt-0.5">Node: Core_Alpha_v2</span>
           </div>
        </div>

        <div className="ml-auto flex items-center gap-8">
           <div className="flex items-center gap-4 px-5 py-2 bg-white/5 border border-white/10 rounded-2xl shadow-inner group hover:border-cyan-500/30 transition-colors">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest group-hover:text-cyan-400 transition-colors">Runtime:</span>
              <select 
                value={language} 
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="bg-transparent outline-none text-[10px] font-black uppercase tracking-[0.2em] text-white cursor-pointer"
              >
                {LANGUAGES.map(l => <option key={l.id} value={l.id} className="bg-[#0b2942]">{l.name}</option>)}
              </select>
           </div>
           
           <div className="flex items-center gap-6 pl-8 border-l border-white/5">
              <div className="flex flex-col items-end">
                <span className="text-[8px] font-black uppercase text-slate-500 tracking-[0.2em]">Neural Sync State</span>
                <div className="flex items-center gap-3 mt-1">
                  <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      className={`h-full ${struggleScore > 60 ? 'bg-gradient-to-r from-rose-500 to-magenta-500' : 'bg-gradient-to-r from-cyan-500 to-blue-500'}`}
                      animate={{ width: `${struggleScore}%` }}
                      transition={{ type: "spring", stiffness: 50 }}
                    />
                  </div>
                  <span className={`text-[10px] font-mono font-black ${struggleScore > 60 ? 'text-rose-400' : 'text-cyan-400'}`}>
                    {struggleScore}%
                  </span>
                </div>
              </div>
              <div className={`p-2 rounded-lg ${struggleScore > 60 ? 'bg-rose-500/10' : 'bg-cyan-500/10'} transition-colors`}>
                <Cpu className={`h-5 w-5 ${struggleScore > 60 ? 'text-rose-400 animate-pulse' : 'text-cyan-400'}`} />
              </div>
           </div>
        </div>
      </div>

      {/* Vertical Studio Rail + 3-Column Layout */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Studio Command Rail */}
        <div className="w-16 flex-shrink-0 bg-black/20 backdrop-blur-2xl border-r border-white/5 flex flex-col items-center py-8 gap-10 z-40 relative">
           <div className="flex flex-col items-center gap-2 group cursor-pointer">
             <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:border-cyan-500/40 transition-all duration-500">
               <BrainCircuit className="h-5 w-5 text-cyan-400" />
             </div>
             <div className="w-1.5 h-1.5 rounded-full bg-cyan-500/40 group-hover:bg-cyan-500 transition-colors" />
           </div>

           <div className="flex flex-col items-center gap-2 group cursor-pointer">
             <div className="w-10 h-10 rounded-2xl bg-magenta-500/10 border border-magenta-500/20 flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:border-magenta-500/40 transition-all duration-500">
               <Lightbulb className="h-5 w-5 text-magenta-400" />
             </div>
             <div className="w-1.5 h-1.5 rounded-full bg-magenta-500/40 group-hover:bg-magenta-500 transition-colors" />
           </div>

           <div className="mt-auto flex flex-col items-center gap-2 group cursor-pointer pb-2">
             <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-white/10 transition-all duration-500">
               <Settings className="h-5 w-5 text-slate-500 group-hover:text-white transition-colors" />
             </div>
           </div>
        </div>

        {/* The Actual Panel System */}
        {/* @ts-ignore */}
        <PanelGroup direction="horizontal" className="flex-1 min-w-0">
          
          {/* Column A: AI Assisted Suggestions */}
          <Panel defaultSize={22} minSize={18} maxSize={35} id="mentor-panel">
            <div className="h-full border-r border-white/5 overflow-hidden">
              <AIAssistantSidebar code={code} language={language} />
            </div>
          </Panel>

          <CustomResizeHandle />

          {/* Column B: Actual Code Editor */}
          <Panel defaultSize={53} minSize={30} id="editor-panel">
            <div className="h-full bg-[#0a0a0a]/50 flex min-w-0 overflow-hidden">
               <CodeEditorPanel code={code} language={language} onChange={(val) => setCode(val || "")} />
            </div>
          </Panel>

          <CustomResizeHandle />

          {/* Column C: Live Output Preview */}
          <Panel defaultSize={25} minSize={20} id="visualizer-panel">
            <div className="h-full border-l border-white/5 overflow-hidden">
               <AlgorithmVisualizer 
                  code={code} 
                  language={language} 
                  isExecuting={isExecuting} 
                  onExecutionComplete={() => setIsExecuting(false)} 
                />
            </div>
          </Panel>

        </PanelGroup>
      </div>

      {/* Global Status Bar */}
      <div className="h-10 flex-shrink-0 bg-black/60 backdrop-blur-xl border-t border-white/5 flex items-center px-8 gap-8 text-[9px] font-black uppercase tracking-[0.25em] text-slate-500 z-50">
         <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="h-2 w-2 rounded-full bg-cyan-500 shadow-[0_0_10px_#06b6d4] animate-pulse" />
              <span className="text-white">Neural Catalyst Online</span>
            </div>
            <div className="w-px h-4 bg-white/10" />
            <span className="text-magenta-400">Active Personality: {personality}</span>
         </div>
         
         <div className="ml-auto flex items-center gap-10">
            <div className="flex items-center gap-2">
               <span className="opacity-50">Latency:</span>
               <span className="text-cyan-300 font-mono">12.04ms</span>
            </div>
            <div className="flex items-center gap-2">
               <span className="opacity-50">Cluster:</span>
               <span className="text-gold-300">Alpha_Primary</span>
            </div>
         </div>
      </div>

    </div>
  )
}

function CustomResizeHandle() {
  return (
    <PanelResizeHandle className="w-0.5 h-full bg-white/5 hover:bg-indigo-500/30 transition-all duration-300 group relative active:bg-indigo-500">
       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-24 bg-transparent flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
         <div className="w-0.5 h-8 bg-indigo-400/40 rounded-full" />
       </div>
    </PanelResizeHandle>
  )
}
