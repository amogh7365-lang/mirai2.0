"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Smartphone, QrCode, ChevronLeft, CheckCircle2, Loader2, Sparkles, Box, ArrowRight } from "lucide-react"
import Link from "next/link"
import { useMiraiStore } from "@/lib/store"
import { useRouter } from "next/navigation"

export default function DesktopConnectPage() {
  const { scanSession, updateScanSession } = useMiraiStore()
  const router = useRouter()
  const [sessionID] = useState(() => `MIRAI-X-${Math.floor(Math.random() * 9000 + 1000)}`)

  // Initialize Session
  useEffect(() => {
    updateScanSession({ id: sessionID, status: 'idle', framesCaptured: 0 })
  }, [])

  // Listen for connection / progress
  useEffect(() => {
    if (scanSession.framesCaptured > 0 && scanSession.status === 'capturing') {
      // If capturing starts on mobile, we can show progress or auto-redirect
    }
    if (scanSession.status === 'reconstructing') {
       // Auto-redirect to the digitizer viewer once scan is done
       const timer = setTimeout(() => {
         router.push('/labs/digitizer')
       }, 2000)
       return () => clearTimeout(timer)
    }
  }, [scanSession.status, scanSession.framesCaptured, router])

  return (
    <div className="max-w-7xl mx-auto py-12 px-6 h-full flex flex-col items-center justify-center">
      
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        
        {/* Left: QR Pairing UI */}
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-black uppercase tracking-[0.3em] mb-4">
            Link Mobile Device
          </div>
          <h1 className="text-5xl font-black text-white tracking-tighter leading-tight">
            Digitize Your <br /> Reality.
          </h1>
          <p className="text-slate-400 text-lg leading-relaxed">
            Scan the QR code with your smartphone to link your mobile camera to the Mirai Labs Cloud Reconstruction Engine.
          </p>

          <div className="space-y-4 pt-4">
             <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 group">
                <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center text-white">1</div>
                <p className="text-sm text-slate-300 font-bold">Open your camera app on mobile.</p>
             </div>
             <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 group">
                <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center text-white">2</div>
                <p className="text-sm text-slate-300 font-bold">Scan the QR and open the Mirai Mobile link.</p>
             </div>
             <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 group">
                <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center text-white">3</div>
                <p className="text-sm text-slate-300 font-bold">Begin your scan. Data will sync live here.</p>
             </div>
          </div>
        </div>

        {/* Right: The QR Code Card */}
        <div className="relative">
          <div className="p-12 rounded-[3.5rem] bg-white border border-slate-200 shadow-[0_0_80px_rgba(255,255,255,0.1)] flex flex-col items-center justify-center relative overflow-hidden bento-card">
            
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(#00000010_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
            
            <div className="relative z-10 w-full flex flex-col items-center">
              {/* QR Placeholder */}
              <div className="w-64 h-64 bg-white rounded-3xl p-4 flex items-center justify-center mb-8 border-4 border-slate-900/5 shadow-inner">
                 <img 
                   src={`https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(
                     typeof window !== 'undefined' 
                       ? `${window.location.origin}/labs/digitizer/mobile?sessionID=${sessionID}` 
                       : ''
                   )}`} 
                   alt="Scan to Connect"
                   className="w-full h-full"
                 />
              </div>
              
              <div className="text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Session ID</p>
                <p className="text-xl font-black text-slate-900 font-data-mono">{sessionID}</p>
              </div>

              {/* Live Connection Status */}
              <div className="mt-8 flex flex-col items-center gap-3">
                 <div className="flex items-center gap-2">
                    <div className={`h-2 w-2 rounded-full ${scanSession.framesCaptured > 0 ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-slate-300 animate-pulse'}`} />
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">
                       {scanSession.framesCaptured > 0 ? 'Syncing Frames...' : 'Waiting for Device...'}
                    </span>
                 </div>
                 
                 {scanSession.framesCaptured > 0 && (
                   <div className="w-full w-48 mt-2">
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-cyan-500"
                          initial={{ width: 0 }}
                          animate={{ width: `${(scanSession.framesCaptured / scanSession.framesTarget) * 100}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-center mt-2 font-bold text-slate-400">{scanSession.framesCaptured} / {scanSession.framesTarget} Frames</p>
                   </div>
                 )}
              </div>
            </div>
          </div>

          {/* Floating UI Elements */}
          <div className="absolute -top-6 -right-6 p-6 rounded-3xl bg-slate-950 border border-white/10 shadow-2xl z-20">
             <Smartphone className="h-8 w-8 text-cyan-400" />
          </div>
        </div>

      </div>

      {/* Navigation Footer */}
      <div className="mt-20 flex gap-4">
        <Link href="/labs/digitizer" className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 border border-white/5 text-slate-400 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest">
          <ChevronLeft className="h-4 w-4" /> Back to Lab
        </Link>
        {/* Bypass for dev */}
        <Link href="/labs/digitizer/mobile" className="flex items-center gap-2 px-6 py-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20 transition-all text-xs font-bold uppercase tracking-widest">
          Simulate Mobile <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Reconstruction Started Transition Overlay */}
      <AnimatePresence>
        {scanSession.status === 'reconstructing' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-xl z-[200] flex flex-col items-center justify-center"
          >
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="flex flex-col items-center gap-6"
             >
                <div className="h-24 w-24 rounded-full border-4 border-cyan-500 border-t-transparent animate-spin flex items-center justify-center">
                  <Box className="h-10 w-10 text-cyan-400" />
                </div>
                <div className="text-center">
                  <h2 className="text-3xl font-black text-white mb-2">Capture Complete.</h2>
                  <p className="text-slate-400 uppercase tracking-widest text-xs font-bold">Initializing Cloud Reconstruction Engine...</p>
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  )
}
