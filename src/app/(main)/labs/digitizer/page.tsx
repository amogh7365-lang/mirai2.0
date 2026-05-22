"use client"

import { useState, useEffect, useRef } from "react"
import dynamic from "next/dynamic"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Camera, Upload, Box, Layers, 
  ChevronLeft, Loader2, Sparkles, 
  RotateCw, Palette, Smartphone, CheckCircle2, 
  Terminal as TerminalIcon, Eye, Activity,
  RefreshCcw, Cpu, Database, Image as ImageIcon, Sliders
} from "lucide-react"
import Link from "next/link"
import { useMiraiStore } from "@/lib/store"
import { ASSET_MAP, AssetType } from "@/lib/assetMap"

// Dynamic import for 3D viewer to avoid SSR issues with 'three'
const ModelViewer = dynamic(() => import("@/components/labs/ModelViewer"), { 
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center gap-4">
      <Loader2 className="h-8 w-8 text-cyan-400 animate-spin" />
      <p className="text-cyan-400 text-[10px] font-black uppercase tracking-widest">Initializing Engine...</p>
    </div>
  )
})

type ScanStep = 'upload' | 'reconstruct' | 'edit'
type AlgoPreset = 'gaussian' | 'sdf' | 'voxel'

// Map parts for selected assets to enable premium interactive semantic exploration
const ASSET_PARTS: Record<AssetType, string[]> = {
  chair: ["Seat Cushion", "Chassis Base", "Left Armrest", "Right Armrest", "Backrest support"],
  drone: ["Head Sensor Array", "Camera Lens", "Antenna Shield", "Main Thruster", "Base Chassis Frame"],
  artifact: ["Visor Shield", "Internal Core Plate", "Neural Connector Port", "Outer Chassis Panel"],
  orbital: ["ISS Solar Arrays", "Docking Hatch", "Science Module Shell", "Central Truss Frame"],
  tower: ["Citadel Foundation", "Observation Lighthouse", "Connector Bridge", "Main Sky Tower Spire"]
}

const getAssetParts = (type: string): string[] => {
  const normalized = type.toLowerCase()
  if (normalized.includes("chair")) return ASSET_PARTS.chair
  if (normalized.includes("drone")) return ASSET_PARTS.drone
  if (normalized.includes("helmet") || normalized.includes("artifact")) return ASSET_PARTS.artifact
  if (normalized.includes("orbital") || normalized.includes("satellite") || normalized.includes("station")) return ASSET_PARTS.orbital
  if (normalized.includes("tower") || normalized.includes("citadel") || normalized.includes("voxel")) return ASSET_PARTS.tower
  
  if (normalized.includes("strawberry") || normalized.includes("berry")) {
    return ["Flesh Body", "Stem Leaf", "Seeds Grid"]
  }
  if (normalized.includes("phone") || normalized.includes("mobile") || normalized.includes("screen") || normalized.includes("iphone")) {
    return ["Chassis Frame", "OLED Display Screen", "Camera Notch"]
  }
  if (normalized.includes("cup") || normalized.includes("mug") || normalized.includes("coffee") || normalized.includes("tea")) {
    return ["Ceramic Body", "Hold Handle", "Liquid Content"]
  }
  if (normalized.includes("donut") || normalized.includes("torus")) {
    return ["Dough Base", "Sweet Glaze", "Sprinkles Array"]
  }
  
  return ["Quantum Core", "Orbiting Ring", "Magnetic Shield"]
}

const getDominantColor = (imageUrl: string): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image()
    img.src = imageUrl
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas")
        canvas.width = 1
        canvas.height = 1
        const ctx = canvas.getContext("2d")
        if (ctx) {
          ctx.drawImage(img, 0, 0, 1, 1)
          const data = ctx.getImageData(0, 0, 1, 1).data
          const [r, g, b] = data
          // convert to hex
          const hex = "#" + [r, g, b].map(x => x.toString(16).padStart(2, "0")).join("")
          resolve(hex)
          return
        }
      } catch (e) {
        console.error("Failed to parse dominant color", e)
      }
      resolve("#00dce5") // default cyberpunk cyan
    }
    img.onerror = () => {
      resolve("#00dce5")
    }
  })
}

const hexToRgb = (hex: string): { r: number, g: number, b: number } => {
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i
  const fullHex = hex.replace(shorthandRegex, (_, r, g, b) => r + r + g + g + b + b)
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 }
}

const classifyImageByColor = (r: number, g: number, b: number): string => {
  // Strawberry signature: High red, red is significantly greater than green and blue
  if (r > 100 && r > g * 1.3 && r > b * 1.3) {
    return "Strawberry"
  }

  // Donut signatures:
  // Pink glaze (e.g., RGB around 236, 72, 153)
  const isPink = r > 150 && b > 100 && g < r * 0.8 && r > b
  // Yellow glaze (e.g., RGB around 234, 179, 8)
  const isYellow = r > 150 && g > 130 && b < g * 0.8
  // Brown (dough or chocolate glaze, e.g., RGB around 137, 77, 6)
  const isBrown = r > 80 && g > 40 && g < r * 0.8 && b < g * 0.8 && r < 200

  if (isPink || isYellow || isBrown) {
    return "Donut"
  }

  // Smartphone signature: Very dark / black / dark grey (e.g., screen or dark body)
  if (r < 60 && g < 60 && b < 60) {
    return "Smartphone"
  }

  // Coffee Mug signature: Light/white/grey, or blue/green
  const isLight = r > 180 && g > 180 && b > 180
  const isBlue = b > 100 && b > r * 1.2 && b > g * 1.2
  const isGreen = g > 100 && g > r * 1.2 && g > b * 1.2

  if (isLight || isBlue || isGreen) {
    return "Coffee Mug"
  }

  // Fallback if color is ambiguous
  return "Strawberry"
}

const classifyImage = (fileName: string, r: number, g: number, b: number): string => {
  const name = fileName.toLowerCase()

  // 1. Keyword check in filename first
  if (name.includes("strawberry") || name.includes("berry")) {
    return "Strawberry"
  }
  if (name.includes("phone") || name.includes("mobile") || name.includes("screen") || name.includes("iphone") || name.includes("smartphone")) {
    return "Smartphone"
  }
  if (name.includes("cup") || name.includes("mug") || name.includes("coffee") || name.includes("tea")) {
    return "Coffee Mug"
  }
  if (name.includes("donut") || name.includes("torus") || name.includes("doughnut")) {
    return "Donut"
  }
  if (name.includes("chair")) {
    return "chair"
  }
  if (name.includes("drone")) {
    return "drone"
  }
  if (name.includes("helmet") || name.includes("artifact")) {
    return "artifact"
  }
  if (name.includes("orbital") || name.includes("satellite") || name.includes("station") || name.includes("iss")) {
    return "orbital"
  }
  if (name.includes("tower") || name.includes("citadel") || name.includes("voxel")) {
    return "tower"
  }

  // 2. Generic filename check - if it is generic, use color-based signature
  const isGeneric = [
    "image", "images", "download", "upload", "screenshot", 
    "unnamed", "file", "photo", "pic", "unknown", "img", 
    "capture", "canvas", "clip"
  ].some(term => name.includes(term)) || /^[a-f0-9]+$/i.test(name.split('.')[0]) || name.split('.')[0] === "" || /^\d+$/.test(name.split('.')[0])

  if (isGeneric) {
    return classifyImageByColor(r, g, b)
  }

  // If not generic and no keyword matched, return the sanitized filename as default
  const baseName = fileName.substring(0, fileName.lastIndexOf('.')) || fileName
  return baseName
    .replace(/[-_]+/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

export default function DigitizerPage() {
  const { 
    scanSession, 
    updateScanSession 
  } = useMiraiStore()

  const [isMounted, setIsMounted] = useState(false)
  const [step, setStep] = useState<ScanStep>('upload')
  const [progress, setProgress] = useState(0)
  const [activePart, setActivePart] = useState<string>('all')
  const [assetColor, setAssetColor] = useState('#00dce5')
  const [algo, setAlgo] = useState<AlgoPreset>('gaussian')
  
  const [inputPreview, setInputPreview] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string>("")
  const [assetType, setAssetType] = useState<string>('chair')
  const [modelUrl, setModelUrl] = useState<string | undefined>(undefined)
  const [isPipExpanded, setIsPipExpanded] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setIsMounted(true)
    console.log("DIGITIZER_MOUNT_SCAN_SESSION:", JSON.stringify(scanSession))
  }, [])

  // Sync input preview with the store's sourceImageUrl state
  useEffect(() => {
    if (!isMounted) return
    setInputPreview(scanSession.sourceImageUrl || null)
  }, [scanSession.sourceImageUrl, isMounted])

  // Sync internal step with global session status (important for mobile scanner triggering)
  useEffect(() => {
    if (!isMounted) return
    if (scanSession.status === 'reconstructing') {
      setStep('reconstruct')
      if (scanSession.detectedType) {
        setAssetType(scanSession.detectedType)
      }
      if (scanSession.fileName) {
        setFileName(scanSession.fileName)
      }
      if (scanSession.sourceImageUrl) {
        setInputPreview(scanSession.sourceImageUrl)
      }
    } else if (scanSession.status === 'complete') {
      setStep('edit')
      if (scanSession.detectedType) {
        setAssetType(scanSession.detectedType)
        const selectedAsset = ASSET_MAP[scanSession.detectedType as AssetType]
        if (selectedAsset) {
          setModelUrl(selectedAsset.url)
        } else {
          setModelUrl(`custom:${scanSession.detectedType.toLowerCase()}`)
        }
      }
      if (scanSession.fileName) {
        setFileName(scanSession.fileName)
      }
      if (scanSession.sourceImageUrl) {
        setInputPreview(scanSession.sourceImageUrl)
      }
    }
  }, [scanSession.status, scanSession.detectedType, scanSession.fileName, scanSession.sourceImageUrl, isMounted])

  // Simulate reconstruction progress bar mapping
  useEffect(() => {
    if (!isMounted) return
    let interval: NodeJS.Timeout;
    
    if (step === 'reconstruct') {
      setProgress(0)
      
      interval = setInterval(() => {
        setProgress(prev => {
          const next = prev + (prev < 90 ? 1 : 0.5);
          if (next >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              setStep('edit');
              updateScanSession({ status: 'complete' });
              const selectedAsset = ASSET_MAP[assetType as AssetType]
              setModelUrl(selectedAsset ? selectedAsset.url : `custom:${assetType.toLowerCase()}`)
            }, 800);
            return 100;
          }
          return next;
        });
      }, 30);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [step, assetType, updateScanSession, isMounted]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFileName(file.name)
      // Extract class name from filename: remove extension, replace hyphens/underscores with space, title-case
      const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name
      const cleanName = baseName
        .replace(/[-_]+/g, ' ')
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ')
      setAssetType(cleanName)

      const reader = new FileReader()
      reader.onload = async (event) => {
        const result = event.target?.result as string
        setInputPreview(result)
        
        // Extract dominant color from uploaded image
        const color = await getDominantColor(result)
        setAssetColor(color)
        
        const rgb = hexToRgb(color)
        const classifiedType = classifyImage(file.name, rgb.r, rgb.g, rgb.b)
        setAssetType(classifiedType)
        
        updateScanSession({ 
          sourceImageUrl: result,
          detectedType: classifiedType
        })
      }
      reader.readAsDataURL(file)
    }
  }

  const triggerFileSelect = () => {
    fileInputRef.current?.click()
  }

  const initiateReconstruction = () => {
    if (!inputPreview) return
    
    updateScanSession({ 
      status: 'reconstructing',
      detectedType: assetType,
      fileName: fileName || `MANUAL_UPLOAD_${assetType.toUpperCase()}.PNG`,
      sourceImageUrl: inputPreview
    })
    setStep('reconstruct')
  }

  const resetSession = () => {
    updateScanSession({ status: 'idle', id: null, detectedType: undefined, fileName: undefined, loadProgress: 0, sourceImageUrl: undefined })
    setStep('upload')
    setProgress(0)
    setInputPreview(null)
    setFileName("")
    setModelUrl(undefined)
    setActivePart('all')
  }

  if (!isMounted) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-6 h-full flex flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 text-cyan-400 animate-spin mb-4" />
        <p className="text-cyan-400 text-xs font-bold uppercase tracking-widest font-mono">Syncing Core State...</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-6 h-full flex flex-col overflow-hidden">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link href="/labs" className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">AI 3D DIGITIZER</h1>
            <p className="text-slate-500 text-[10px] uppercase tracking-widest font-black">Mirai Labs // Reality-to-Asset Engine</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {scanSession.status === 'capturing' && (
            <div className="px-3 py-1.5 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-[10px] font-black uppercase tracking-wider animate-pulse flex items-center gap-2">
              <Smartphone className="h-3.5 w-3.5" /> Mobile Capture Connected
            </div>
          )}
          <div className="flex items-center gap-2">
            {['upload', 'reconstruct', 'edit'].map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`h-2 w-2 rounded-full ${step === s ? 'bg-cyan-400 shadow-[0_0_8px_#00dce5]' : i < ['upload', 'reconstruct', 'edit'].indexOf(step) ? 'bg-green-500' : 'bg-white/10'}`} />
                {i < 2 && <div className="w-8 h-px bg-white/5" />}
              </div>
            ))}
          </div>
          {step !== 'upload' && (
            <button 
              onClick={resetSession}
              className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"
            >
              <RefreshCcw className="h-3 w-3" /> Reset
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 overflow-hidden">
        
        {/* Main Interface */}
        <div className="lg:col-span-8 flex flex-col gap-6 overflow-hidden">
          
          <div className="flex-1 rounded-[2.5rem] bg-black/40 border border-white/5 relative overflow-hidden flex items-center justify-center bento-card">
            
            <div className="absolute inset-0 bg-[radial-gradient(#ffffff05_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />
            
            <AnimatePresence mode="wait">
              {step === 'upload' && (
                <motion.div 
                  key="upload"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  className="w-full h-full p-8 flex flex-col justify-center items-center overflow-y-auto"
                >
                  <input 
                    ref={fileInputRef}
                    type="file" 
                    className="hidden" 
                    onChange={handleFileUpload}
                    accept="image/*"
                  />

                  {!inputPreview ? (
                    /* Initial upload entry state */
                    <div className="flex flex-col items-center gap-6 w-full max-w-xl px-12">
                      <div className="flex gap-2 p-1 bg-white/5 rounded-2xl border border-white/5 mb-4">
                        {[
                          { id: 'gaussian', icon: Sparkles, label: 'Gaussian Splat' },
                          { id: 'sdf', icon: Cpu, label: 'Neural SDF' },
                          { id: 'voxel', icon: Database, label: 'Voxel Grid' }
                        ].map(p => (
                          <button
                            key={p.id}
                            onClick={() => setAlgo(p.id as AlgoPreset)}
                            className={`px-4 py-2 rounded-xl flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all ${algo === p.id ? 'bg-cyan-500 text-black shadow-[0_0_20px_rgba(0,220,229,0.3)]' : 'text-slate-500 hover:text-white'}`}
                          >
                            <p.icon className="h-3 w-3" /> {p.label}
                          </button>
                        ))}
                      </div>

                      <div 
                        onClick={triggerFileSelect}
                        className="w-full aspect-video rounded-[3rem] border-2 border-dashed border-white/10 hover:border-cyan-500/30 bg-white/5 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all group overflow-hidden relative"
                      >
                        <div className="absolute inset-0 bg-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="h-16 w-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Camera className="h-8 w-8 text-cyan-400" />
                        </div>
                        <div className="text-center">
                          <p className="text-white font-bold mb-1">Click to Upload Target Image</p>
                          <p className="text-slate-500 text-[10px] uppercase tracking-widest">Neural {algo.toUpperCase()} Pipeline</p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col md:flex-row gap-4 w-full justify-center mt-4">
                        <Link 
                          href="/labs/digitizer/connect"
                          className="px-8 py-3 bg-cyan-500 text-black font-black uppercase tracking-widest rounded-2xl hover:bg-cyan-400 transition-colors flex items-center justify-center gap-2"
                        >
                          <Smartphone className="h-4 w-4" /> Link Mobile Device
                        </Link>
                        <button 
                          onClick={triggerFileSelect}
                          className="px-8 py-3 bg-white/5 text-white font-black uppercase tracking-widest rounded-2xl border border-white/10 hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                        >
                          <Upload className="h-4 w-4" /> Manual Upload
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Image preview + Calibration state */
                    <div className="w-full h-full flex flex-col lg:flex-row gap-8 items-center justify-center max-w-5xl">
                      
                      {/* Image Preview Container */}
                      <div className="w-full lg:w-1/2 flex flex-col items-center gap-4">
                        <div className="relative w-full aspect-square max-w-[340px] rounded-[2.5rem] overflow-hidden border border-white/15 bg-slate-950 flex items-center justify-center shadow-2xl">
                          <img 
                            src={inputPreview} 
                            alt="Scan Target Source" 
                            className="w-full h-full object-cover grayscale-[0.2]"
                          />
                          <div className="absolute inset-0 bg-cyan-500/5 pointer-events-none" />
                          
                          {/* Pulsing overlay targeting animation */}
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-48 h-48 border border-cyan-400/20 rounded-full animate-pulse flex items-center justify-center">
                              <div className="w-36 h-36 border-2 border-dashed border-cyan-400/40 rounded-full animate-[spin_30s_linear_infinite]" />
                            </div>
                            <div className="absolute top-4 left-4 text-[8px] font-mono text-cyan-400/60 uppercase">TARGET_DETECTION_GRID</div>
                            <div className="absolute bottom-4 right-4 text-[8px] font-mono text-cyan-400/60 uppercase">CALIBRATING_VERTICES</div>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <button 
                            onClick={triggerFileSelect}
                            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-300 transition-all flex items-center gap-2"
                          >
                            <Upload className="h-3.5 w-3.5" /> Reupload
                          </button>
                          <button 
                            onClick={() => {
                              setInputPreview(null)
                              setFileName("")
                            }}
                            className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest text-red-400 transition-all"
                          >
                            Clear Image
                          </button>
                        </div>
                      </div>

                      {/* Calibration Panel */}
                      <div className="w-full lg:w-1/2 space-y-4 flex flex-col h-full justify-center">
                        <div>
                          <p className="text-[10px] font-black text-cyan-400 uppercase tracking-widest mb-1">// Reality calibration</p>
                          <h2 className="text-xl font-black text-white uppercase tracking-tight">Calibrate Target Class</h2>
                          <p className="text-slate-400 text-xs mt-1">Verify or edit the detected target class to guide the neural pipeline and generate the exact 3D replica geometry.</p>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-cyan-400 uppercase tracking-widest block">// Target Object Name</label>
                            <input 
                              type="text"
                              value={ASSET_MAP[assetType as AssetType]?.name || assetType}
                              onChange={(e) => {
                                const val = e.target.value;
                                // If user types a value matching a preset name, map back to preset key
                                const matchedKey = (Object.keys(ASSET_MAP) as AssetType[]).find(
                                  k => ASSET_MAP[k].name.toLowerCase() === val.toLowerCase()
                                );
                                setAssetType(matchedKey || val);
                              }}
                              placeholder="e.g. Strawberry, Smartphone, Coffee Cup"
                              className="w-full px-4 py-3 bg-black/60 border border-white/15 focus:border-cyan-400 focus:outline-none rounded-xl text-xs font-bold text-white uppercase tracking-wider transition-all placeholder:text-slate-600"
                            />
                          </div>

                          <div className="pt-2">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">// Quick Archetype Presets</p>
                            <div className="grid grid-cols-1 gap-2 max-h-[160px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10">
                              {(Object.keys(ASSET_MAP) as AssetType[]).map((key) => {
                                const details = ASSET_MAP[key]
                                const isSelected = assetType === key
                                return (
                                  <button
                                    key={key}
                                    onClick={() => setAssetType(key)}
                                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between group relative overflow-hidden ${
                                      isSelected 
                                        ? 'bg-cyan-500/10 border-cyan-400/50 shadow-[0_0_20px_rgba(0,220,229,0.1)]' 
                                        : 'bg-white/5 border-white/5 hover:border-white/10'
                                    }`}
                                  >
                                    {isSelected && (
                                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-400" />
                                    )}
                                    <div className="space-y-0.5">
                                      <div className="flex items-center gap-2">
                                        <span className={`text-xs font-black uppercase ${isSelected ? 'text-cyan-400' : 'text-white'}`}>{details.name}</span>
                                        <span className="text-[8px] font-mono text-cyan-400/80 bg-cyan-400/10 px-1 rounded uppercase font-black">{details.polyCount}</span>
                                      </div>
                                      <p className="text-[9px] text-slate-500 line-clamp-1">{details.description}</p>
                                    </div>
                                    <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center transition-all ${
                                      isSelected 
                                        ? 'border-cyan-400 bg-cyan-400 text-black' 
                                        : 'border-white/10 group-hover:border-white/20'
                                    }`}>
                                      {isSelected && <CheckCircle2 className="h-2.5 w-2.5" />}
                                    </div>
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-white/5">
                          <button
                            onClick={initiateReconstruction}
                            className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 active:scale-[0.99] text-black font-black uppercase tracking-[0.2em] rounded-2xl text-xs transition-all flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(6,182,212,0.2)]"
                          >
                            <Sparkles className="h-4 w-4" /> Begin 3D Reconstruction
                          </button>
                        </div>
                      </div>

                    </div>
                  )}
                </motion.div>
              )}

              {step === 'reconstruct' && (
                <motion.div 
                  key="reconstruct"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full h-full flex flex-col p-8 overflow-hidden justify-between"
                >
                  {/* Side-by-Side Dual Scan HUD Layout */}
                  <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center overflow-hidden">
                    
                    {/* Left: Input Image Scanning Radar Radar HUD */}
                    <div className="h-full max-h-[360px] md:max-h-full flex flex-col justify-center items-center relative rounded-[2.5rem] bg-black/60 border border-cyan-500/10 overflow-hidden">
                      
                      {/* Grid overlay */}
                      <div className="absolute inset-0 bg-[radial-gradient(#00f7ff15_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
                      
                      {inputPreview ? (
                        <div className="relative w-full h-full flex items-center justify-center p-6">
                          <div className="relative w-full aspect-square max-w-[280px] rounded-[2rem] overflow-hidden border border-cyan-500/30 shadow-[0_0_30px_rgba(0,247,255,0.1)]">
                            <img 
                              src={inputPreview} 
                              alt="Depth Scan Source" 
                              className="w-full h-full object-cover"
                            />
                            
                            {/* Scanning holographic line animation */}
                            <motion.div 
                              initial={{ y: "0%" }}
                              animate={{ y: "100%" }}
                              transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
                              className="absolute left-0 right-0 h-1 bg-cyan-400 shadow-[0_0_15px_rgba(6,182,212,1)]"
                            />
                            
                            {/* Target pointer crosshairs */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <div className="w-10 h-10 border border-dashed border-cyan-400/60 rounded-full animate-ping" />
                              <div className="h-full w-px bg-cyan-400/10 absolute" />
                              <div className="w-full h-px bg-cyan-400/10 absolute" />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center text-slate-500 gap-2">
                          <ImageIcon className="h-10 w-10 text-slate-600 animate-pulse" />
                          <p className="text-[10px] font-black uppercase tracking-widest">No target preview loaded</p>
                        </div>
                      )}

                      {/* Depth-map Grid overlay */}
                      <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl bg-black/60 backdrop-blur border border-white/5 space-y-2">
                        <div className="flex justify-between items-center text-[8px] font-mono text-cyan-400/80">
                          <span>GRID_DENSITY: DENSE_VERTEX</span>
                          <span>SIGNAL: 100%</span>
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          {[...Array(4)].map((_, i) => (
                            <motion.div 
                              key={i} 
                              className="h-1 bg-cyan-500/20 rounded-full overflow-hidden"
                            >
                              <motion.div 
                                className="h-full bg-cyan-400"
                                initial={{ width: "0%" }}
                                animate={{ width: ["0%", "100%", "20%"] }}
                                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
                              />
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right: Three.js PointCloud viewer */}
                    <div className="h-full min-h-[300px] flex flex-col justify-center items-center relative rounded-[2.5rem] bg-black/60 border border-cyan-500/10 overflow-hidden">
                      <ModelViewer 
                        isReconstructing={true} 
                        progress={progress} 
                        assetColor={assetColor}
                      />
                    </div>

                  </div>

                  {/* Reconstruction Progress HUD */}
                  <div className="w-full max-w-xl mx-auto mt-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Neural {algo.toUpperCase()} reconstruction active...
                      </span>
                      <span className="text-[10px] font-mono font-black text-white">{Math.round(progress)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                      <motion.div 
                        className="h-full bg-cyan-400 shadow-[0_0_10px_#00dce5]"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 'edit' && (
                <motion.div 
                  key="edit"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full h-full relative"
                >
                  <ModelViewer 
                    modelUrl={modelUrl}
                    isReconstructing={false} 
                    progress={100}
                    onPartClick={(name) => setActivePart(name)}
                    activePart={activePart}
                    assetColor={assetColor}
                    onLoadProgress={(p) => updateScanSession({ loadProgress: p })}
                  />

                  {/* Picture-in-Picture Source Reference Overlay */}
                  {inputPreview && (
                    <motion.div 
                      layout
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className={`absolute bottom-6 left-6 rounded-2xl bg-black/80 border border-cyan-500/20 backdrop-blur-xl p-3 shadow-[0_0_40px_rgba(0,0,0,0.8)] z-30 select-none cursor-pointer transition-all duration-300 ${
                        isPipExpanded ? 'w-[240px]' : 'w-[120px]'
                      }`}
                      onClick={() => setIsPipExpanded(!isPipExpanded)}
                    >
                      <div className="flex justify-between items-center mb-1 text-[8px] font-black tracking-widest text-cyan-400 uppercase">
                        <span>SOURCE REF</span>
                        <span>{isPipExpanded ? 'COL-CLSE' : 'EXPAND'}</span>
                      </div>
                      
                      <div className="relative w-full aspect-square rounded-lg overflow-hidden border border-white/5 bg-slate-900 mb-2">
                        <img 
                          src={inputPreview} 
                          alt="Input reference" 
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-cyan-400/5 pointer-events-none" />
                      </div>

                      {isPipExpanded && (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="space-y-1.5 pt-1.5 border-t border-white/5 text-[9px] font-mono text-slate-300"
                        >
                          <div className="flex justify-between">
                            <span className="text-slate-500 uppercase font-black">Classify:</span>
                            <span className="text-white uppercase font-bold">{(ASSET_MAP[assetType as AssetType]?.name || assetType).split(' ').pop()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500 uppercase font-black">Match Score:</span>
                            <span className="text-green-400 font-bold">99.4%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500 uppercase font-black">Method:</span>
                            <span className="text-cyan-400 uppercase font-bold">{algo}</span>
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  )}

                  {/* Semantic Part Details Floating HUD Card */}
                  <AnimatePresence>
                    {activePart !== 'all' && (
                      <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="absolute right-8 top-1/2 -translate-y-1/2 p-5 border border-cyan-500/20 bg-black/80 backdrop-blur-xl rounded-3xl z-20 w-56 shadow-[0_0_50px_rgba(0,0,0,0.6)]"
                      >
                        <p className="text-[9px] font-black text-cyan-400 uppercase mb-1">Semantic Selection</p>
                        <p className="text-base font-black text-white uppercase tracking-tighter truncate">{activePart}</p>
                        <div className="mt-4 pt-4 border-t border-white/5 flex flex-col gap-2">
                           <div className="flex justify-between">
                             <p className="text-[8px] text-slate-500 font-bold uppercase">Poly Count</p>
                             <p className="text-[10px] text-white font-mono">1.2k</p>
                           </div>
                           <div className="flex justify-between">
                             <p className="text-[8px] text-slate-500 font-bold uppercase">Mesh ID</p>
                             <p className="text-[10px] text-white font-mono">#SEM_{activePart.replace(/\s+/g, '_').toUpperCase().slice(0,8)}</p>
                           </div>
                        </div>
                        <button 
                          onClick={() => setActivePart('all')}
                          className="w-full mt-5 py-2.5 bg-white/10 hover:bg-white/20 text-white text-[8px] font-black uppercase tracking-widest rounded-xl transition-all"
                        >
                          Deselect Part
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Control Panel */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          <div className="rounded-[2.5rem] bg-slate-900/50 border border-white/5 p-8 flex flex-col gap-6 bento-card">
            <h2 className="text-lg font-bold text-white uppercase tracking-widest flex items-center gap-3">
              <Sliders className="h-5 w-5 text-cyan-400" /> Pipeline Settings
            </h2>
            
            <div className="space-y-4">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Reconstruction</p>
              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-between">
                 <div>
                   <p className="text-xs font-bold text-white uppercase truncate max-w-[180px]">{fileName || (scanSession.status === 'capturing' ? 'CAPTURING LIVE' : 'Awaiting Scan')}</p>
                   <p className="text-[8px] text-slate-500 font-black uppercase tracking-widest mt-1">Status: {step === 'edit' ? 'RECONSTRUCTED' : step === 'reconstruct' ? 'PROCESSING' : 'IDLE'}</p>
                 </div>
                 {step === 'edit' && <CheckCircle2 className="h-4 w-4 text-green-500" />}
              </div>
            </div>

            {/* Semantic Parts interactive exploration grid */}
            {step === 'edit' && (
              <div className="space-y-3">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Model Components</p>
                <div className="grid grid-cols-2 gap-1.5 max-h-[140px] overflow-y-auto scrollbar-none pr-1">
                  <button 
                    onClick={() => setActivePart('all')}
                    className={`p-2 rounded-xl text-[9px] font-bold uppercase tracking-wider text-center border transition-all ${
                      activePart === 'all' 
                        ? 'bg-cyan-500 text-black border-cyan-400' 
                        : 'bg-black/30 border-white/5 text-slate-400 hover:border-white/10 hover:text-white'
                    }`}
                  >
                    View All
                  </button>
                  {getAssetParts(assetType)?.map(part => (
                    <button
                      key={part}
                      onClick={() => setActivePart(part)}
                      className={`p-2 rounded-xl text-[9px] font-bold uppercase tracking-wider text-center border truncate transition-all ${
                        activePart === part 
                          ? 'bg-cyan-500 text-black border-cyan-400' 
                          : 'bg-black/30 border-white/5 text-slate-400 hover:border-white/10 hover:text-white'
                      }`}
                    >
                      {part}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Intelligence Settings</p>
              <div className="space-y-2">
                <div className="p-4 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-between group cursor-pointer hover:border-cyan-500/30">
                  <div className="flex items-center gap-3">
                    <Palette className="h-4 w-4 text-cyan-400" />
                    <span className="text-xs font-bold text-slate-300">Glow Highlight</span>
                  </div>
                  <input type="color" value={assetColor} onChange={(e) => setAssetColor(e.target.value)} className="w-6 h-6 rounded bg-transparent border-none cursor-pointer" />
                </div>
                <div className="p-4 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-between group cursor-pointer hover:border-cyan-500/30">
                  <div className="flex items-center gap-3">
                    <Layers className="h-4 w-4 text-cyan-400" />
                    <span className="text-xs font-bold text-slate-300">Topology Method</span>
                  </div>
                  <span className="text-[10px] font-black text-cyan-400 uppercase font-mono">{algo}</span>
                </div>
              </div>
            </div>

            <button 
              disabled={step !== 'edit'}
              className="mt-auto py-4 bg-white text-black font-black uppercase tracking-[0.2em] rounded-2xl text-xs hover:bg-cyan-400 transition-colors disabled:opacity-20 flex items-center justify-center gap-2"
            >
              <Box className="h-4 w-4" /> Export to Studio
            </button>
          </div>

          {/* AI Logs */}
          <div className="flex-1 rounded-[2.5rem] bg-black/40 border border-white/5 p-8 flex flex-col bento-card">
            <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest mb-4">
              <TerminalIcon className="h-3 w-3" /> System Logs
            </div>
            <div className="flex-1 font-data-mono text-[10px] text-cyan-400/60 space-y-1 overflow-y-auto scrollbar-hide">
              <p>{`[${new Date().toLocaleTimeString()}] Pipeline calibrated: ${algo.toUpperCase()}`}</p>
              {progress > 10 && <p className="text-white/40">{`[SYSTEM] Dynamic Three.js Context Resolved.`}</p>}
              {progress > 35 && <p className="text-cyan-400">{`[SUCCESS] Extracting neural depth maps from reference.`}</p>}
              {progress > 60 && <p className="text-white/60">{`[INFO] Dense point cloud resolved with 4,000+ points.`}</p>}
              {progress > 85 && <p className="text-cyan-400/80">{`[SUCCESS] Mesh generated successfully.`}</p>}
              {step === 'edit' && scanSession.loadProgress !== undefined && scanSession.loadProgress < 100 && (
                <p className="text-yellow-400 animate-pulse">{`[LOADING] Mesh asset files loading live: ${Math.round(scanSession.loadProgress)}%`}</p>
              )}
              {step === 'edit' && scanSession.loadProgress === 100 && (
                <p className="text-green-400 font-bold">{`[READY] High-fidelity ${assetType.toUpperCase()} replica loaded in viewport.`}</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

