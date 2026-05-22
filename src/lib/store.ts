import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export type PersonalityType = 'strict' | 'chill' | 'interviewer'
export type CognitiveMode = 'trial' | 'copy' | 'logical' | 'ai-dependent'

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

interface MiraiState {
  isSidebarOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (isOpen: boolean) => void

  personality: PersonalityType
  setPersonality: (p: PersonalityType) => void
  
  // Interview Agent State
  interviewHistory: ChatMessage[]
  addInterviewMessage: (msg: ChatMessage) => void
  resetInterview: () => void
  
  // User Profile / Skills
  username?: string
  displayName?: string
  bio?: string
  buildStreak?: number
  projectsCompleted?: { title: string; tech: string[] }[]

  skillScore: number
  skills: { name: string; value: number }[]
  updateSkillScore: (score: number) => void

  // AI Reality-to-Asset Engine
  scanSession: {
    id: string | null
    status: 'idle' | 'connected' | 'capturing' | 'reconstructing' | 'complete'
    framesCaptured: number
    framesTarget: number
    lastUploadedFrame?: string
    detectedType?: string
    fileName?: string
    sourceImageUrl?: string
    loadProgress?: number
    sessionId?: string
  }
  updateScanSession: (updates: Partial<MiraiState['scanSession']>) => void
  
  // Studio Lab State
  strugglePatterns: { concept: string; count: number }[]
  addStruggle: (concept: string) => void
  struggleScore: number
  setStruggleScore: (score: number) => void
  cognitiveMode: CognitiveMode
  setCognitiveMode: (mode: CognitiveMode) => void
  keystrokeLatency: number
  setKeystrokeLatency: (latency: number) => void
  deleteFrequency: number
  setDeleteFrequency: (freq: number) => void
  trialLoops: number
  setTrialLoops: (loops: number) => void
  
  lastKeystrokeTime: number
  logKeyPress: (timestamp: number) => void
  logDelete: () => void

  // Project Evolution
  evolutionLevel: number
  setEvolutionLevel: (level: number) => void
  projectConcept: string
  setProjectConcept: (concept: string) => void
  evolutionTree: { id: string; title: string; desc: string; unlocked: boolean }[]
  setEvolutionTree: (tree: { id: string; title: string; desc: string; unlocked: boolean }[]) => void
  
  // Failure Replay
  failureHistory: { code: string; timestamp: number; error?: string }[]
  addFailure: (failure: { code: string; timestamp: number; error?: string }) => void

  // Opportunities
  readinessScores: Record<string, number>
  setReadinessScore: (hackathonId: string, score: number) => void

  // Global Actions
  executionTrigger: number
  triggerExecution: () => void
  proactiveHintTrigger: number
  triggerProactiveHint: (line: number) => void
  
  // Activity Tracking
  lastActionLine: number
  lastActionTimestamp: number
  setLastAction: (line: number, timestamp: number) => void
  
  // Agent Memory
  agentInsights: { source: string; insight: string; timestamp: number }[]
  addAgentInsight: (source: string, insight: string) => void

  // Proctoring State
  proctoringResults: {
    gaze: 'center' | 'left' | 'right' | 'up' | 'down' | 'diverted'
    posture: 'stable' | 'slouching' | 'moving' | 'absent'
    cheatingScore: number
    alerts: string[]
  }
  updateProctoring: (results: Partial<MiraiState['proctoringResults']>) => void
}

export const useMiraiStore = create<MiraiState>()(
  persist(
    (set, get) => ({
      isSidebarOpen: false,
      toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
      setSidebarOpen: (isOpen) => set({ isSidebarOpen: isOpen }),

      agentInsights: [],
      addAgentInsight: (source, insight) => set((state) => ({
        agentInsights: [...state.agentInsights, { source, insight, timestamp: Date.now() }]
      })),
      executionTrigger: 0,
      triggerExecution: () => set((state) => ({ executionTrigger: state.executionTrigger + 1 })),
      proactiveHintTrigger: 0,
      triggerProactiveHint: (line) => set((state) => ({ 
        proactiveHintTrigger: state.proactiveHintTrigger + 1,
        lastActionLine: line 
      })),
      lastActionLine: 1,
      lastActionTimestamp: Date.now(),
      setLastAction: (line, timestamp) => set({ lastActionLine: line, lastActionTimestamp: timestamp }),
      personality: 'strict',
      setPersonality: (p) => set({ personality: p }),
      
      interviewHistory: [
        { role: 'assistant', content: "Welcome back. I've analyzed your recent projects in the Studio Lab. Let's dive into your Next.js expertise: How would you handle race conditions when pre-fetching data in a dynamic dashboard like Mirai?" }
      ],
      addInterviewMessage: (msg) => set((state) => ({ 
        interviewHistory: [...state.interviewHistory, msg] 
      })),
      resetInterview: () => set({ interviewHistory: [] }),
      
      // Developer Intelligence Profile
      username: "thejaswi",
      displayName: "Thejaswi A",
      bio: "Reverse learning engineer specializing in AI/UX.",
      buildStreak: 14,
      projectsCompleted: [
        { title: "Mirai OS", tech: ["Next.js", "AI", "Tailwind"] },
        { title: "Sentinel", tech: ["Python", "FastAPI"] }
      ],

      skillScore: 82,
      // The true Cognitive Skill Graph
      skills: [
        { name: 'Frontend Arch', value: 88 },
        { name: 'Backend', value: 45 },
        { name: 'Debugging', value: 92 },
        { name: 'DSA Thinking', value: 65 }
      ],
      updateSkillScore: (score) => set({ skillScore: score }),
      
      // AI Reality-to-Asset Engine
      scanSession: {
        id: null,
        status: 'idle',
        framesCaptured: 0,
        framesTarget: 80,
        loadProgress: 0,
        sourceImageUrl: undefined,
      },
      updateScanSession: (updates) => set((state) => ({
        scanSession: { ...state.scanSession, ...updates }
      })),

      strugglePatterns: [],
      addStruggle: (concept) => set((state) => {
        const existing = state.strugglePatterns.find(p => p.concept === concept);
        if (existing) {
          return {
            strugglePatterns: state.strugglePatterns.map(p => 
              p.concept === concept ? { ...p, count: p.count + 1 } : p
            )
          };
        }
        return { strugglePatterns: [...state.strugglePatterns, { concept, count: 1 }] };
      }),
      struggleScore: 12,
      setStruggleScore: (score) => set({ struggleScore: score }),
      cognitiveMode: 'logical',
      setCognitiveMode: (mode) => set({ cognitiveMode: mode }),
      keystrokeLatency: 120, // default ms delay
      setKeystrokeLatency: (latency) => set({ keystrokeLatency: latency }),
      deleteFrequency: 5,
      setDeleteFrequency: (freq) => set({ deleteFrequency: freq }),
      trialLoops: 0,
      setTrialLoops: (loops) => set({ trialLoops: loops }),
      
      lastKeystrokeTime: Date.now(),
      logKeyPress: (timestamp) => set((state) => {
        const latency = timestamp - state.lastKeystrokeTime;
        const newLatency = state.keystrokeLatency === 0 ? latency : (state.keystrokeLatency * 0.8) + (latency * 0.2);
        let newStruggle = state.struggleScore;
        if (latency > 3000 && latency < 10000) newStruggle = Math.min(100, newStruggle + 5);
        
        return { 
          lastKeystrokeTime: timestamp, 
          keystrokeLatency: newLatency,
          struggleScore: newStruggle
        };
      }),
      logDelete: () => set((state) => {
        const newFreq = state.deleteFrequency + 1;
        let newStruggle = state.struggleScore;
        if (newFreq > 20) newStruggle = Math.min(100, newStruggle + 3);
        return { deleteFrequency: newFreq, struggleScore: newStruggle };
      }),
      
      evolutionLevel: 1,
      setEvolutionLevel: (level) => set({ evolutionLevel: level }),
      projectConcept: "",
      setProjectConcept: (concept) => set({ projectConcept: concept }),
      evolutionTree: [],
      setEvolutionTree: (tree) => set({ evolutionTree: tree }),
      
      failureHistory: [],
      addFailure: (failure) => set((state) => ({ 
        failureHistory: [...state.failureHistory, failure] 
      })),

      readinessScores: {},
      setReadinessScore: (hackathonId, score) => set((state) => ({
        readinessScores: { ...state.readinessScores, [hackathonId]: score }
      })),
      proctoringResults: {
        gaze: 'center',
        posture: 'stable',
        cheatingScore: 0,
        alerts: []
      },
      updateProctoring: (results) => set((state) => ({
        proctoringResults: { ...state.proctoringResults, ...results }
      }))
    }),
    {
      name: 'mirai-storage',
      storage: createJSONStorage(() => ({
        getItem: (name) => {
          if (typeof window === 'undefined') return null
          const value = localStorage.getItem(name)
          if (value) {
            (window as any).__mirai_hydrated = true
          }
          return value
        },
        setItem: (name, value) => {
          if (typeof window === 'undefined') return
          if (!(window as any).__mirai_hydrated) {
            if (localStorage.getItem(name)) {
              return
            }
            (window as any).__mirai_hydrated = true
          }
          localStorage.setItem(name, value)
        },
        removeItem: (name) => {
          if (typeof window === 'undefined') return
          localStorage.removeItem(name)
        }
      })),
    }
  )
)
