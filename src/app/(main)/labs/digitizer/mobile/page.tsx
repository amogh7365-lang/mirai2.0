"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Camera, Zap, Smartphone, CheckCircle2, RotateCw, AlertCircle, Loader2, ChevronRight, Box } from "lucide-react"
import { useMiraiStore } from "@/lib/store"
import { ASSET_MAP, AssetType } from "@/lib/assetMap"

export default function MobileDigitizerPage() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { scanSession, updateScanSession } = useMiraiStore()
  const [isCameraReady, setIsCameraReady] = useState(false)
  const [selectedType, setSelectedType] = useState<AssetType | undefined>(undefined)

  // Initialize Camera
  useEffect(() => {
    async function setupCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' }, 
          audio: false 
        })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          setIsCameraReady(true)
        }
      } catch (err) {
        console.error("Camera access denied", err)
      }
    }
    setupCamera()
  }, [selectedType]) // Re-run when view shifts to camera

  const startScanning = () => {
    if (!selectedType) return
    updateScanSession({ status: 'capturing', framesCaptured: 0, detectedType: selectedType })
    
    let frames = 0
    const interval = setInterval(() => {
      frames += 1
      updateScanSession({ framesCaptured: frames })
      
      if (frames >= scanSession.framesTarget) {
        clearInterval(interval)
        updateScanSession({ 
          status: 'reconstructing',
          detectedType: selectedType,
          fileName: `MOBILE_SCAN_${selectedType.toUpperCase()}_${Date.now()}.RAW`,
          sourceImageUrl: "/images/digitizer/mobile_scan.png" // Placeholder indicator
        })
      }
    }, 150) // Snap capture rate (150ms) for snappy testing feedback
  }

  const resetTarget = () => {
    setSelectedType(undefined)
    updateScanSession({ status: 'idle', framesCaptured: 0, detectedType: undefined })
  }

  return (
    <div className="fixed inset-0 bg-black flex flex-col z-[100] text-white overflow-hidden">
      
      {/* Mobile Header */}
      <div className="p-6 flex items-center justify-between border-b border-white/10 bg-black/50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <Zap className="h-4 w-4 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-widest uppercase">Reality Capture</h1>
            <p className="text-[8px] text-slate-500 font-bold">Session ID: {scanSession.id || 'MIRAI-X-99'}</p>
          </div>
        </div>
        
        {selectedType && (
          <button 
            onClick={resetTarget}
            className="px-3 py-1 bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest rounded-lg hover:bg-red-500/10 hover:text-red-400 transition-all"
          >
            Reset
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!selectedType ? (
          /* Selection Step */
          <motion.div 
            key="selection-step"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col justify-center max-w-md mx-auto w-full"
          >
            <div>
              <p className="text-[9px] font-black text-cyan-400 uppercase tracking-[0.3em] mb-1">Step 1 // Target Config</p>
              <h2 className="text-2xl font-black text-white uppercase tracking-tight">Select Scan Class</h2>
              <p className="text-slate-500 text-xs mt-1">Calibrate the reconstruction engine for the object you are scanning to yield the exact 3D replica.</p>
            </div>

            <div className="space-y-3">
              {(Object.keys(ASSET_MAP) as AssetType[]).map((key) => {
                const details = ASSET_MAP[key]
                return (
                  <button
                    key={key}
                    onClick={() => setSelectedType(key)}
                    className="w-full text-left p-4 bg-white/5 border border-white/5 hover:border-cyan-500/30 rounded-2xl transition-all flex items-center justify-between group active:scale-[0.98]"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-white uppercase">{details.name}</span>
                        <span className="text-[8px] font-mono text-cyan-400 bg-cyan-400/10 px-1.5 py-0.5 rounded uppercase">{details.polyCount}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1 line-clamp-1">{details.description}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-600 group-hover:text-cyan-400 transition-colors" />
                  </button>
                )
              })}
            </div>

            <div className="pt-4 border-t border-white/5 flex items-center gap-3 text-slate-500">
              <Smartphone className="h-5 w-5 text-cyan-400/50" />
              <p className="text-[9px] font-bold uppercase tracking-wider leading-relaxed">
                Linked device stream // Calibration maps directly to your active desktop workstation session.
              </p>
            </div>
          </motion.div>
        ) : (
          /* Active Scanner Viewport */
          <motion.div 
            key="scanner-step"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col relative"
          >
            {/* Camera Viewport */}
            <div className="relative flex-1 bg-slate-900">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-cover grayscale-[0.2]"
              />
              
              {/* AR Overlay - Tracking Points */}
              <div className="absolute inset-0 pointer-events-none">
                 {[...Array(12)].map((_, i) => (
                   <motion.div 
                     key={i}
                     initial={{ opacity: 0 }}
                     animate={{ 
                       opacity: [0, 0.4, 0],
                       x: Math.random() * 100 + "%",
                       y: Math.random() * 100 + "%"
                     }}
                     transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                     className="absolute h-1 w-1 bg-cyan-400 rounded-full"
                   />
                 ))}

                 {/* Scan Ring UI */}
                 <div className="absolute inset-0 flex items-center justify-center">
                   <div className="w-64 h-64 border border-white/20 rounded-full flex items-center justify-center">
                     <div className="w-56 h-56 border-2 border-dashed border-cyan-500/30 rounded-full animate-[spin_20s_linear_infinite]" />
                   </div>
                 </div>
              </div>
            </div>

            {/* Floating Metrics */}
            <div className="absolute top-6 left-6 space-y-2 z-20">
               <div className="px-3 py-1 bg-black/60 backdrop-blur-md rounded-lg border border-white/10">
                 <p className="text-[8px] font-black text-slate-500 uppercase">Target Object</p>
                 <p className="text-xs font-bold text-cyan-400 uppercase">{ASSET_MAP[selectedType].name}</p>
               </div>
               <div className="px-3 py-1 bg-black/60 backdrop-blur-md rounded-lg border border-white/10">
                 <p className="text-[8px] font-black text-slate-500 uppercase">Surface Coverage</p>
                 <p className="text-xs font-bold text-white">{Math.min(100, Math.round((scanSession.framesCaptured / scanSession.framesTarget) * 120))}% <span className="text-green-500">Optimal</span></p>
               </div>
            </div>

            {/* Capture Requirements Overlay */}
            <div className="absolute bottom-40 left-6 right-6 p-4 bg-cyan-500/10 backdrop-blur-xl border border-cyan-500/20 rounded-2xl">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[8px] font-black text-cyan-400 uppercase">Capture Guide</p>
                <p className="text-[8px] font-bold text-white">High-Density Mode</p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {['Front', 'Back', 'Sides'].map(angle => (
                  <div key={angle} className={`h-1 rounded-full ${scanSession.framesCaptured > 20 ? 'bg-cyan-500 shadow-[0_0_10px_#00dce5]' : 'bg-white/10'}`} />
                ))}
                {['Top', 'Bottom', 'Details'].map(angle => (
                  <div key={angle} className={`h-1 rounded-full ${scanSession.framesCaptured > 50 ? 'bg-cyan-500 shadow-[0_0_10px_#00dce5]' : 'bg-white/10'}`} />
                ))}
              </div>
            </div>

            {/* Capture Controls */}
            <div className="p-8 pb-12 bg-black border-t border-white/10">
              <div className="flex flex-col gap-6">
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Reconstruction Data</p>
                    <h3 className="text-lg font-bold">
                      {scanSession.status === 'idle' && "Ready to Scan"}
                      {scanSession.status === 'capturing' && "Capturing Dense Frames..."}
                      {scanSession.status === 'reconstructing' && "Finalizing Geometry..."}
                    </h3>
                  </div>
                  <div className="text-right">
                     <p className="text-2xl font-black text-cyan-400 font-data-mono">{scanSession.framesCaptured}<span className="text-xs text-slate-600">/{scanSession.framesTarget}</span></p>
                  </div>
                </div>

                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                   <motion.div 
                     className="h-full bg-cyan-500"
                     initial={{ width: 0 }}
                     animate={{ width: `${(scanSession.framesCaptured / scanSession.framesTarget) * 100}%` }}
                   />
                </div>

                <div className="grid grid-cols-4 gap-4">
                  <button onClick={resetTarget} className="col-span-1 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10">
                     <RotateCw className="h-6 w-6 text-slate-400" />
                  </button>
                  
                  {scanSession.status === 'idle' ? (
                    <button 
                      onClick={startScanning}
                      className="col-span-3 h-16 bg-cyan-500 rounded-2xl flex items-center justify-center gap-3 text-black font-black uppercase tracking-widest active:scale-95 transition-transform"
                    >
                      <div className="h-4 w-4 rounded-full bg-red-600 animate-pulse" /> Start {selectedType.toUpperCase()} Scan
                    </button>
                  ) : (
                    <div className="col-span-3 h-16 bg-white/5 border border-cyan-500/30 rounded-2xl flex items-center justify-center gap-3 text-cyan-400 font-black uppercase tracking-widest">
                      <Loader2 className="h-5 w-5 animate-spin" /> {scanSession.status === 'capturing' ? 'Capturing...' : 'Uploading...'}
                    </div>
                  )}
                </div>

                <p className="text-center text-[10px] text-slate-600 font-bold uppercase tracking-widest">
                  Orbit the object slowly. The neural engine will load the {selectedType} replica on finish.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success Notification */}
      <AnimatePresence>
        {scanSession.status === 'reconstructing' && selectedType && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            className="absolute bottom-6 left-6 right-6 p-6 rounded-3xl bg-green-500 text-black flex items-center gap-4 shadow-[0_0_40px_rgba(34,197,94,0.4)] z-50"
          >
            <CheckCircle2 className="h-8 w-8" />
            <div>
              <p className="font-black uppercase tracking-widest text-[10px]">Sync Complete</p>
              <p className="font-bold text-sm leading-tight">{ASSET_MAP[selectedType].name} uploaded. Reconstruction active.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  )
}
