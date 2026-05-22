"use client"

import { useState } from "react"
import NextActionHero from "@/components/dashboard/NextActionHero"
import WeeklyPlanner from "@/components/dashboard/WeeklyPlanner"
import ActiveProjectCard from "@/components/dashboard/ActiveProjectCard"
import SkillDNAGraph from "@/components/dashboard/SkillDNAGraph"
import GeekWidget from "@/components/dashboard/GeekWidget"
import { Briefcase, Trophy, ArrowRight, Sparkles, FileText, Terminal, Loader2, Cpu, Network } from "lucide-react"
import { useAuth } from "@/components/auth/AuthContext"
import ResumeUpload from "@/components/dashboard/ResumeUpload"
import AssessmentWizard from "@/components/dashboard/AssessmentWizard"
import { motion, AnimatePresence } from "framer-motion"

export default function DashboardPage() {
  const { profile, loading } = useAuth()
  const [initMode, setInitMode] = useState<'choice' | 'resume' | 'assessment'>('choice')

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-emerald-500 animate-spin" />
      </div>
    )
  }

  // If new user, show Initialization
  if (profile && !profile.hasSeenOnboarding) {
    return (
      <div className="h-full flex flex-col items-center justify-center max-w-4xl mx-auto py-12 px-6">
        <AnimatePresence mode="wait">
          {initMode === 'choice' && (
            <motion.div 
              key="choice"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="w-full space-y-12"
            >
              <div className="text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-[0.3em]">
                  Welcome to Mirai
                </div>
                <h1 className="text-5xl font-black text-white tracking-tight">Initialize Your Profile</h1>
                <p className="text-slate-400 text-lg max-w-xl mx-auto">Establish your technical baseline to unlock personalized projects, AI coaching, and elite job matches.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button 
                  onClick={() => setInitMode('resume')}
                  className="group relative p-8 rounded-[2.5rem] bg-slate-900/50 border border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all text-left overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Sparkles className="h-6 w-6 text-indigo-400" />
                  </div>
                  <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <FileText className="h-7 w-7 text-indigo-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">Sync via Resume</h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-6">Our AI will deconstruct your resume and establish your neural profile instantly.</p>
                  <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-widest">
                    Recommended <ArrowRight className="h-3 w-3" />
                  </div>
                </button>

                <button 
                  onClick={() => setInitMode('assessment')}
                  className="group relative p-8 rounded-[2.5rem] bg-slate-900/50 border border-white/10 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all text-left overflow-hidden"
                >
                  <div className="h-14 w-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <Terminal className="h-7 w-7 text-emerald-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">Live Assessment</h3>
                  <p className="text-slate-400 text-sm leading-relaxed mb-6">Answer a few architectural questions to manual configure your environment.</p>
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-widest">
                    Manual Config <ArrowRight className="h-3 w-3" />
                  </div>
                </button>
              </div>
            </motion.div>
          )}

          {initMode === 'resume' && (
            <motion.div 
              key="resume"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full"
            >
              <ResumeUpload onComplete={() => location.reload()} />
              <button 
                onClick={() => setInitMode('choice')}
                className="mt-6 text-slate-500 hover:text-white text-sm font-bold flex items-center gap-2 transition-colors mx-auto"
              >
                Go Back
              </button>
            </motion.div>
          )}

          {initMode === 'assessment' && (
            <AssessmentWizard onComplete={() => location.reload()} />
          )}
        </AnimatePresence>
      </div>
    )
  }

  // Active Dashboard
  return (
    <div className="grid grid-cols-12 gap-cell-gap p-4 md:p-8 pb-12 pt-8">
      
      {/* Hero Neural Blueprint Section */}
      <section className="col-span-12 lg:col-span-8 rounded-lg relative overflow-hidden min-h-[400px] bg-transparent cyber-panel flex flex-col justify-end p-6">
        <div className="caution-stripe caution-tl"></div>
        <div className="caution-stripe caution-br"></div>
        
        <div className="relative z-10 flex flex-col gap-4">
          <p className="font-label-caps text-[10px] text-primary-fixed-dim tracking-[0.3em] uppercase flicker">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary-fixed-dim mr-2 animate-pulse" />
            Neural Node: Operational
          </p>
          <h1 className="font-display-xl text-headline-lg-mobile md:text-headline-lg text-primary tracking-tighter">
            Welcome back, <span className="text-primary-fixed-dim">{(profile?.displayName || "Builder").split(' ')[0]}</span>.
          </h1>
          <div className="mt-4">
            <NextActionHero />
          </div>
        </div>
      </section>

      {/* Evolution Readiness Metrics */}
      <aside className="col-span-12 lg:col-span-4 flex flex-col gap-cell-gap">
        <div className="rounded-lg p-6 flex-1 cyber-panel flex flex-col items-center justify-center relative group">
          <div className="caution-stripe caution-tl"></div>
          <div className="caution-stripe caution-br"></div>
          
          <div className="font-label-caps text-[10px] uppercase tracking-[0.3em] text-on-surface-variant font-bold mb-4 w-full text-left">Evolution Readiness</div>
          <div className="relative h-32 w-32 flex items-center justify-center">
            <svg className="h-full w-full -rotate-90">
              <circle cx="64" cy="64" r="56" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
              <circle 
                cx="64" 
                cy="64" 
                r="56" 
                fill="transparent" 
                stroke="#00dce5" 
                strokeWidth="8" 
                strokeDasharray={351} 
                strokeDashoffset={351 - (351 * (profile?.level ? Math.min(100, profile.level * 10 + 20) : 0)) / 100} 
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute font-data-mono text-headline-lg font-bold text-on-surface data-readout">
              {profile?.level ? Math.min(100, profile.level * 10 + 20) : 0}
            </span>
          </div>
          <div className="mt-4 text-center">
            <p className="font-label-caps text-[10px] text-secondary">Optimizing for {profile?.primaryStack || 'full-stack'} synthesis.</p>
          </div>
        </div>
        
        <div className="rounded-lg p-6 h-32 flex flex-col justify-center items-center text-center cyber-panel overflow-hidden relative group cursor-pointer hover:bg-primary-fixed-dim/5 transition-colors">
          <div className="caution-stripe caution-tl"></div>
          <div className="caution-stripe caution-br"></div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 bg-primary-fixed-dim/20 rounded-lg flex items-center justify-center border border-primary-fixed-dim/30">
              <Briefcase className="h-5 w-5 text-primary-fixed-dim" />
            </div>
            <div className="text-left">
              <h4 className="font-bold text-on-surface text-sm uppercase tracking-tight">
                {profile?.primaryStack ? `${profile.primaryStack} Architect` : 'SWE Associate'}
              </h4>
              <p className="font-label-caps text-[9px] text-on-surface-variant leading-tight mt-1">Matched Opportunity</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Cognitive Load & Studio Synergy Readouts */}
      <section className="col-span-12 md:col-span-4 rounded-lg p-6 cyber-panel group">
        <div className="caution-stripe caution-tl"></div>
        <div className="caution-stripe caution-br"></div>
        <div className="flex items-center justify-between mb-4">
          <p className="font-label-caps text-[10px] uppercase tracking-[0.3em] text-on-surface-variant">Studio Synergy</p>
          <Terminal className="h-4 w-4 text-primary-fixed-dim opacity-50 group-hover:opacity-100 transition-opacity" />
        </div>
        <div className="font-data-mono text-headline-lg font-bold text-primary data-readout">{profile?.level ? profile.level * 8 + 10 : 0}%</div>
        <div className="mt-4 h-1 w-full bg-surface-variant rounded-full overflow-hidden">
           <motion.div 
             initial={{ width: 0 }}
             animate={{ width: `${profile?.level ? profile.level * 8 + 10 : 0}%` }}
             className="h-full bg-primary-fixed-dim"
           />
        </div>
      </section>

      <section className="col-span-12 md:col-span-4 rounded-lg p-6 border-l-4 border-secondary cyber-panel group">
        <div className="caution-stripe caution-tl"></div>
        <div className="caution-stripe caution-br"></div>
        <div className="flex items-center justify-between mb-4">
          <p className="font-label-caps text-[10px] uppercase tracking-[0.3em] text-on-surface-variant">Project Momentum</p>
          <Sparkles className="h-4 w-4 text-secondary opacity-50 group-hover:opacity-100 transition-opacity" />
        </div>
        <div className="font-data-mono text-headline-lg font-bold text-on-surface data-readout">+{profile?.experienceYears || 1} Loop</div>
        <p className="mt-4 font-label-caps text-[9px] text-on-surface-variant/80">Est. weekly architectural progression.</p>
      </section>

      <section className="col-span-12 md:col-span-4 rounded-lg p-6 bg-primary-container/5 cyber-panel group">
        <div className="caution-stripe caution-tl"></div>
        <div className="caution-stripe caution-br"></div>
        <div className="flex items-center justify-between mb-4">
          <p className="font-label-caps text-[10px] uppercase tracking-[0.3em] text-on-surface-variant">Cognitive Load</p>
          <Cpu className="h-4 w-4 text-primary-fixed-dim opacity-50 group-hover:opacity-100 transition-opacity" />
        </div>
        <div className="font-data-mono text-headline-lg font-bold text-primary-fixed-dim glitch-text">OPTIMAL</div>
        <p className="mt-4 font-label-caps text-[9px] text-on-surface-variant/80">Balanced for max neural efficiency.</p>
      </section>

      {/* Activity Feed / Upgrades */}
      <section className="col-span-12 rounded-lg p-gutter cyber-panel relative">
        <div className="caution-stripe caution-tl"></div>
        <div className="caution-stripe caution-br"></div>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 xl:col-span-3">
            <SkillDNAGraph />
          </div>
          <div className="lg:col-span-8 xl:col-span-6">
            <WeeklyPlanner />
          </div>
          <div className="lg:col-span-12 xl:col-span-3">
            <GeekWidget />
          </div>
        </div>
      </section>

    </div>
  )
}

