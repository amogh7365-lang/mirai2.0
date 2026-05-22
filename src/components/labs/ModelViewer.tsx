"use client"

import { Suspense, useState, useEffect } from "react"
import { Canvas } from "@react-three/fiber"
import { 
  OrbitControls, 
  Stage, 
  useGLTF, 
  PerspectiveCamera, 
  Environment,
  ContactShadows,
  Float,
  Text,
  Html,
  useProgress
} from "@react-three/drei"
import * as THREE from "three"
import { Box } from "lucide-react"

interface ModelProps {
  url: string
  onPartClick?: (partName: string) => void
  highlightColor?: string
  activePart?: string
}

function Model({ url, onPartClick, highlightColor = "#00dce5", activePart }: ModelProps) {
  const { scene } = useGLTF(url)
  const [hovered, setHovered] = useState<string | null>(null)

  // Apply colors, highlights, transparency, and hover glow to the 3D meshes dynamically
  useEffect(() => {
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        // Store the original material so we can restore/clone it cleanly without leaking mutations
        if (!child.userData.originalMaterial) {
          child.userData.originalMaterial = child.material;
        }

        const original = child.userData.originalMaterial as THREE.MeshStandardMaterial;
        if (!original) return;

        // Clone the material to apply instance-specific visual updates
        const material = original.clone();
        
        // If a specific part is semantically selected
        if (activePart && activePart !== "all") {
          const isSelected = child.name === activePart || child.parent?.name === activePart || child.parent?.parent?.name === activePart;
          
          if (isSelected) {
            // Give the selected part the high-tech highlight color with a strong emissive glow
            material.color = new THREE.Color(highlightColor);
            if ('emissive' in material) {
              material.emissive = new THREE.Color(highlightColor);
              material.emissiveIntensity = 0.6;
            }
            material.transparent = false;
            material.opacity = 1.0;
          } else {
            // Dim and ghost the rest of the model for a cool blueprint/x-ray aesthetic
            material.transparent = true;
            material.opacity = 0.15;
            if ('emissive' in material) {
              material.emissiveIntensity = 0;
            }
          }
        } else {
          // If no specific part is selected, color the entire model and add a subtle glowing cyber-overlay
          material.color = new THREE.Color(highlightColor);
          if ('emissive' in material) {
            material.emissive = new THREE.Color(highlightColor);
            material.emissiveIntensity = 0.15;
          }
          material.transparent = false;
          material.opacity = 1.0;
        }

        // Apply dynamic hover state overlay
        const isHovered = hovered && (child.name === hovered || child.parent?.name === hovered || child.parent?.parent?.name === hovered);
        if (isHovered) {
          if ('emissive' in material) {
            material.emissiveIntensity = (activePart && activePart !== "all") ? 1.0 : 0.5;
          }
        }

        child.material = material;
      }
    });
  }, [scene, activePart, highlightColor, hovered]);

  return (
    <primitive 
      object={scene} 
      scale={1}
      onClick={(e: any) => {
        e.stopPropagation()
        // Walk up to find the closest named part if the clicked object itself has no name
        let target = e.object;
        let partName = target.name;
        while (!partName && target.parent && target.parent !== scene) {
          target = target.parent;
          partName = target.name;
        }
        if (onPartClick) onPartClick(partName || "Base Chassis");
      }}
      onPointerOver={(e: any) => {
        e.stopPropagation()
        let target = e.object;
        let partName = target.name;
        while (!partName && target.parent && target.parent !== scene) {
          target = target.parent;
          partName = target.name;
        }
        setHovered(partName || null);
      }}
      onPointerOut={() => setHovered(null)}
    />
  )
}

interface ProceduralModelProps {
  type: string
  highlightColor: string
  activePart: string
  onPartClick?: (partName: string) => void
}

function ProceduralModel({ type, highlightColor, activePart, onPartClick }: ProceduralModelProps) {
  const normalized = type.toLowerCase()

  // 1. STRAWBERRY
  if (normalized.includes("strawberry") || normalized.includes("berry")) {
    const isBodySelected = activePart === "Flesh Body"
    const isStemSelected = activePart === "Stem Leaf"
    const isSeedsSelected = activePart === "Seeds Grid"

    // Generate random seed points around a cone shape
    const seedCount = 60
    const seedPositions: [number, number, number][] = []
    for (let i = 0; i < seedCount; i++) {
      const theta = Math.random() * Math.PI * 2
      const y = (Math.random() - 0.5) * 1.5 // -0.75 to 0.75
      const radius = (0.95 - y) * 0.55
      const x = Math.cos(theta) * radius
      const z = Math.sin(theta) * radius
      seedPositions.push([x, y, z])
    }

    return (
      <group position={[0, -0.2, 0]}>
        {/* Flesh Body */}
        <mesh onClick={(e) => { e.stopPropagation(); onPartClick?.("Flesh Body"); }}>
          <coneGeometry args={[0.9, 1.8, 24]} />
          <meshStandardMaterial 
            color={isBodySelected ? highlightColor : (activePart && activePart !== "all" ? "#3a0c0c" : "#ff3b30")} 
            emissive={isBodySelected ? highlightColor : "#ff3b30"}
            emissiveIntensity={isBodySelected ? 0.8 : 0.25}
            roughness={0.15}
            metalness={0.05}
            transparent={activePart && activePart !== "all" && !isBodySelected}
            opacity={activePart && activePart !== "all" && !isBodySelected ? 0.15 : 1}
          />
        </mesh>
        
        {/* Stem Leaf */}
        <mesh position={[0, 0.95, 0]} onClick={(e) => { e.stopPropagation(); onPartClick?.("Stem Leaf"); }}>
          <cylinderGeometry args={[0.08, 0.1, 0.3, 8]} />
          <meshStandardMaterial 
            color={isStemSelected ? highlightColor : "#4cd964"} 
            emissive={isStemSelected ? highlightColor : "#2ec045"}
            emissiveIntensity={isStemSelected ? 0.8 : 0.3}
            transparent={activePart && activePart !== "all" && !isStemSelected}
            opacity={activePart && activePart !== "all" && !isStemSelected ? 0.15 : 1}
          />
        </mesh>
        <group position={[0, 0.9, 0]} onClick={(e) => { e.stopPropagation(); onPartClick?.("Stem Leaf"); }}>
          {[0, 120, 240].map((rot) => (
            <mesh key={rot} rotation={[0.2, (rot * Math.PI) / 180, 0]}>
              <boxGeometry args={[0.7, 0.05, 0.25]} />
              <meshStandardMaterial 
                color={isStemSelected ? highlightColor : "#4cd964"} 
                emissive={isStemSelected ? highlightColor : "#2ec045"}
                emissiveIntensity={isStemSelected ? 0.8 : 0.3}
                transparent={activePart && activePart !== "all" && !isStemSelected}
                opacity={activePart && activePart !== "all" && !isStemSelected ? 0.15 : 1}
              />
            </mesh>
          ))}
        </group>

        {/* Seeds Grid */}
        <group onClick={(e) => { e.stopPropagation(); onPartClick?.("Seeds Grid"); }}>
          {seedPositions.map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <sphereGeometry args={[0.025, 8, 8]} />
              <meshStandardMaterial 
                color={isSeedsSelected ? highlightColor : "#ffd700"} 
                emissive={isSeedsSelected ? highlightColor : "#d4af37"}
                emissiveIntensity={isSeedsSelected ? 0.9 : 0.4}
                transparent={activePart && activePart !== "all" && !isSeedsSelected}
                opacity={activePart && activePart !== "all" && !isSeedsSelected ? 0.15 : 1}
              />
            </mesh>
          ))}
        </group>
      </group>
    )
  }

  // 2. SMARTPHONE
  if (normalized.includes("phone") || normalized.includes("mobile") || normalized.includes("screen") || normalized.includes("iphone")) {
    const isChassisSelected = activePart === "Chassis Frame"
    const isScreenSelected = activePart === "OLED Display Screen"
    const isNotchSelected = activePart === "Camera Notch"

    return (
      <group position={[0, 0, 0]} rotation={[0.2, 0.5, 0]}>
        {/* Chassis Frame */}
        <mesh onClick={(e) => { e.stopPropagation(); onPartClick?.("Chassis Frame"); }}>
          <boxGeometry args={[0.9, 1.7, 0.08]} />
          <meshStandardMaterial 
            color={isChassisSelected ? highlightColor : (activePart && activePart !== "all" ? "#1e293b" : "#475569")} 
            roughness={0.1}
            metalness={0.9}
            transparent={activePart && activePart !== "all" && !isChassisSelected}
            opacity={activePart && activePart !== "all" && !isChassisSelected ? 0.15 : 1}
          />
        </mesh>

        {/* OLED Screen */}
        <mesh position={[0, 0, 0.045]} onClick={(e) => { e.stopPropagation(); onPartClick?.("OLED Display Screen"); }}>
          <boxGeometry args={[0.82, 1.62, 0.01]} />
          <meshStandardMaterial 
            color={isScreenSelected ? highlightColor : (activePart && activePart !== "all" ? "#030712" : "#0f172a")} 
            emissive={isScreenSelected ? highlightColor : highlightColor}
            emissiveIntensity={isScreenSelected ? 0.9 : 0.3}
            roughness={0.05}
            transparent={activePart && activePart !== "all" && !isScreenSelected}
            opacity={activePart && activePart !== "all" && !isScreenSelected ? 0.15 : 1}
          />
        </mesh>

        {/* Camera Notch */}
        <mesh position={[0, 0.74, 0.051]} onClick={(e) => { e.stopPropagation(); onPartClick?.("Camera Notch"); }}>
          <boxGeometry args={[0.25, 0.05, 0.005]} />
          <meshStandardMaterial 
            color={isNotchSelected ? highlightColor : "#000000"} 
            roughness={0.9}
            transparent={activePart && activePart !== "all" && !isNotchSelected}
            opacity={activePart && activePart !== "all" && !isNotchSelected ? 0.15 : 1}
          />
        </mesh>
      </group>
    )
  }

  // 3. COFFEE MUG
  if (normalized.includes("cup") || normalized.includes("mug") || normalized.includes("coffee") || normalized.includes("tea")) {
    const isBodySelected = activePart === "Ceramic Body"
    const isHandleSelected = activePart === "Hold Handle"
    const isLiquidSelected = activePart === "Liquid Content"

    return (
      <group position={[0, -0.4, 0]}>
        {/* Ceramic Body */}
        <mesh position={[0, 0.5, 0]} onClick={(e) => { e.stopPropagation(); onPartClick?.("Ceramic Body"); }}>
          <cylinderGeometry args={[0.55, 0.55, 1.0, 32, 1, true]} />
          <meshStandardMaterial 
            color={isBodySelected ? highlightColor : (activePart && activePart !== "all" ? "#1e293b" : "#f8fafc")} 
            roughness={0.1}
            side={THREE.DoubleSide}
            transparent={activePart && activePart !== "all" && !isBodySelected}
            opacity={activePart && activePart !== "all" && !isBodySelected ? 0.15 : 1}
          />
        </mesh>
        {/* Bottom plate */}
        <mesh position={[0, 0.01, 0]} onClick={(e) => { e.stopPropagation(); onPartClick?.("Ceramic Body"); }}>
          <cylinderGeometry args={[0.55, 0.55, 0.02, 32]} />
          <meshStandardMaterial 
            color={isBodySelected ? highlightColor : (activePart && activePart !== "all" ? "#1e293b" : "#f8fafc")} 
            roughness={0.1}
            transparent={activePart && activePart !== "all" && !isBodySelected}
            opacity={activePart && activePart !== "all" && !isBodySelected ? 0.15 : 1}
          />
        </mesh>

        {/* Hold Handle */}
        <mesh position={[-0.6, 0.5, 0]} rotation={[0, 0, Math.PI / 2]} onClick={(e) => { e.stopPropagation(); onPartClick?.("Hold Handle"); }}>
          <torusGeometry args={[0.25, 0.08, 8, 24, Math.PI]} />
          <meshStandardMaterial 
            color={isHandleSelected ? highlightColor : (activePart && activePart !== "all" ? "#1e293b" : "#f8fafc")} 
            roughness={0.1}
            transparent={activePart && activePart !== "all" && !isHandleSelected}
            opacity={activePart && activePart !== "all" && !isHandleSelected ? 0.15 : 1}
          />
        </mesh>

        {/* Liquid Content */}
        <mesh position={[0, 0.85, 0]} onClick={(e) => { e.stopPropagation(); onPartClick?.("Liquid Content"); }}>
          <cylinderGeometry args={[0.52, 0.52, 0.05, 32]} />
          <meshStandardMaterial 
            color={isLiquidSelected ? highlightColor : "#78350f"} 
            emissive={isLiquidSelected ? highlightColor : "#3f1a04"}
            emissiveIntensity={isLiquidSelected ? 0.8 : 0.3}
            roughness={0.05}
            transparent={activePart && activePart !== "all" && !isLiquidSelected}
            opacity={activePart && activePart !== "all" && !isLiquidSelected ? 0.15 : 1}
          />
        </mesh>
      </group>
    )
  }

  // 4. DONUT
  if (normalized.includes("donut") || normalized.includes("torus")) {
    const isDoughSelected = activePart === "Dough Base"
    const isGlazeSelected = activePart === "Sweet Glaze"
    const isSprinklesSelected = activePart === "Sprinkles Array"

    // Generate random sprinkles position on top of the torus glaze
    const sprinklePositions: [number, number, number, [number, number, number]][] = []
    const sprinkleColors = ["#f43f5e", "#0ea5e9", "#eab308", "#10b981", "#a855f7"]
    for (let i = 0; i < 40; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = (Math.random() - 0.5) * 1.2 // top of torus
      const majorRadius = 0.65
      const minorRadius = 0.28
      
      const r = majorRadius + Math.cos(phi) * minorRadius
      const x = Math.cos(theta) * r
      const y = Math.sin(phi) * minorRadius + 0.05
      const z = Math.sin(theta) * r
      sprinklePositions.push([x, y, z, [Math.random() * 2, Math.random() * 2, Math.random() * 2]])
    }

    return (
      <group position={[0, 0, 0]} rotation={[0.4, 0, 0]}>
        {/* Dough Base */}
        <mesh onClick={(e) => { e.stopPropagation(); onPartClick?.("Dough Base"); }}>
          <torusGeometry args={[0.65, 0.28, 16, 48]} />
          <meshStandardMaterial 
            color={isDoughSelected ? highlightColor : (activePart && activePart !== "all" ? "#451a03" : "#d97706")} 
            roughness={0.7}
            transparent={activePart && activePart !== "all" && !isDoughSelected}
            opacity={activePart && activePart !== "all" && !isDoughSelected ? 0.15 : 1}
          />
        </mesh>

        {/* Glaze */}
        <mesh position={[0, 0.03, 0]} onClick={(e) => { e.stopPropagation(); onPartClick?.("Sweet Glaze"); }}>
          <torusGeometry args={[0.65, 0.25, 12, 48, Math.PI * 2]} />
          <meshStandardMaterial 
            color={isGlazeSelected ? highlightColor : (activePart && activePart !== "all" ? "#f472b6" : "#ec4899")} 
            emissive={isGlazeSelected ? highlightColor : "#db2777"}
            emissiveIntensity={isGlazeSelected ? 0.6 : 0.15}
            roughness={0.1}
            transparent={activePart && activePart !== "all" && !isGlazeSelected}
            opacity={activePart && activePart !== "all" && !isGlazeSelected ? 0.15 : 1}
          />
        </mesh>

        {/* Sprinkles Array */}
        <group onClick={(e) => { e.stopPropagation(); onPartClick?.("Sprinkles Array"); }}>
          {sprinklePositions.map((pos, idx) => (
            <mesh key={idx} position={[pos[0], pos[1], pos[2]]} rotation={pos[3] as [number, number, number]}>
              <boxGeometry args={[0.03, 0.03, 0.1]} />
              <meshStandardMaterial 
                color={isSprinklesSelected ? highlightColor : sprinkleColors[idx % sprinkleColors.length]} 
                emissive={isSprinklesSelected ? highlightColor : sprinkleColors[idx % sprinkleColors.length]}
                emissiveIntensity={isSprinklesSelected ? 0.9 : 0.4}
                transparent={activePart && activePart !== "all" && !isSprinklesSelected}
                opacity={activePart && activePart !== "all" && !isSprinklesSelected ? 0.15 : 1}
              />
            </mesh>
          ))}
        </group>
      </group>
    )
  }

  // 5. DEFAULT FUTURISTIC ABSTRACT CORE (FALLBACK)
  const isCoreSelected = activePart === "Quantum Core"
  const isRingSelected = activePart === "Orbiting Ring"
  const isShieldSelected = activePart === "Magnetic Shield"

  return (
    <group position={[0, 0, 0]}>
      {/* Morphing Torus Knot Core */}
      <Float speed={3} rotationIntensity={1.5} floatIntensity={1}>
        <mesh onClick={(e) => { e.stopPropagation(); onPartClick?.("Quantum Core"); }}>
          <torusKnotGeometry args={[0.45, 0.16, 64, 8, 3, 4]} />
          <meshStandardMaterial 
            color={isCoreSelected ? highlightColor : highlightColor} 
            emissive={highlightColor}
            emissiveIntensity={isCoreSelected ? 0.9 : 0.4}
            roughness={0.1}
            metalness={0.8}
            wireframe
            transparent={activePart && activePart !== "all" && !isCoreSelected}
            opacity={activePart && activePart !== "all" && !isCoreSelected ? 0.15 : 1}
          />
        </mesh>
      </Float>

      {/* Orbiting Ring */}
      <Float speed={1.5} rotationIntensity={2} floatIntensity={0.5}>
        <mesh rotation={[Math.PI / 2, 0.5, 0]} onClick={(e) => { e.stopPropagation(); onPartClick?.("Orbiting Ring"); }}>
          <torusGeometry args={[0.85, 0.04, 8, 48]} />
          <meshStandardMaterial 
            color={isRingSelected ? highlightColor : "#ffffff"} 
            emissive={isRingSelected ? highlightColor : "#ffffff"}
            emissiveIntensity={isRingSelected ? 0.9 : 0.2}
            transparent={activePart && activePart !== "all" && !isRingSelected}
            opacity={activePart && activePart !== "all" && !isRingSelected ? 0.15 : 0.8}
          />
        </mesh>
      </Float>

      {/* Outer Magnetic Wireframe Shield */}
      <mesh onClick={(e) => { e.stopPropagation(); onPartClick?.("Magnetic Shield"); }}>
        <sphereGeometry args={[1.2, 16, 16]} />
        <meshStandardMaterial 
          color={isShieldSelected ? highlightColor : highlightColor} 
          emissive={highlightColor}
          emissiveIntensity={isShieldSelected ? 0.5 : 0.1}
          wireframe 
          transparent 
          opacity={activePart && activePart !== "all" && !isShieldSelected ? 0.05 : 0.25} 
        />
      </mesh>
    </group>
  )
}

// Point Cloud representation for "In-Progress" feel
function PointCloud({ progress }: { progress: number }) {
  const count = 2000
  const points = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    points[i * 3] = (Math.random() - 0.5) * 4
    points[i * 3 + 1] = (Math.random() - 0.5) * 4
    points[i * 3 + 2] = (Math.random() - 0.5) * 4
  }

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={points}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial 
        size={0.02} 
        color="#00dce5" 
        transparent 
        opacity={progress / 100} 
        blending={THREE.AdditiveBlending} 
      />
    </points>
  )
}

// Custom Loader that reads real Three.js loading progress
function CanvasLoader({ onProgressChange }: { onProgressChange?: (progress: number) => void }) {
  const { progress } = useProgress()

  useEffect(() => {
    if (onProgressChange) {
      onProgressChange(progress)
    }
  }, [progress, onProgressChange])

  return (
    <Html center>
      <div className="flex flex-col items-center gap-4 bg-black/90 p-6 rounded-[2rem] border border-cyan-500/20 backdrop-blur-xl min-w-[220px] shadow-[0_0_50px_rgba(0,0,0,0.8)] text-center select-none">
        <div className="h-10 w-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center animate-pulse mb-1">
          <Box className="h-5 w-5 text-cyan-400 animate-spin" />
        </div>
        <div className="space-y-1">
          <p className="text-cyan-400 text-[9px] font-black uppercase tracking-[0.25em]">Compiling Mesh</p>
          <p className="text-white text-xs font-mono font-black">{Math.round(progress)}%</p>
        </div>
        <div className="h-1 w-32 bg-white/5 rounded-full overflow-hidden border border-white/5">
          <div className="h-full bg-cyan-400 transition-all duration-200" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </Html>
  )
}

export default function ModelViewer({ 
  modelUrl, 
  isReconstructing, 
  progress,
  onPartClick,
  activePart,
  assetColor,
  onLoadProgress
}: { 
  modelUrl?: string
  isReconstructing: boolean
  progress: number
  onPartClick?: (partName: string) => void
  activePart?: string
  assetColor?: string
  onLoadProgress?: (progress: number) => void
}) {
  return (
    <div className="w-full h-full relative min-h-[400px]">
      <Canvas dpr={[1, 2]} shadows camera={{ position: [0, 0, 5], fov: 45 }} gl={{ alpha: true }}>
        <PerspectiveCamera makeDefault position={[0, 2, 5]} />
        
        <Suspense fallback={<CanvasLoader onProgressChange={onLoadProgress} />}>
          <Environment preset="city" />
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} />
          
          {isReconstructing ? (
            <Float speed={2} rotationIntensity={1} floatIntensity={1}>
              <PointCloud progress={progress} />
              <mesh>
                <sphereGeometry args={[1, 32, 32]} />
                <meshStandardMaterial 
                  color="#00dce5" 
                  wireframe 
                  transparent 
                  opacity={progress / 200} 
                />
              </mesh>
            </Float>
          ) : modelUrl ? (
            modelUrl.startsWith("custom:") ? (
              <Stage environment="city" intensity={0.6} contactShadow={{ opacity: 0.2, blur: 2 }}>
                <ProceduralModel 
                  type={modelUrl.replace("custom:", "")}
                  highlightColor={assetColor || "#00dce5"}
                  activePart={activePart || "all"}
                  onPartClick={onPartClick}
                />
              </Stage>
            ) : (
              <Stage environment="city" intensity={0.6} contactShadow={{ opacity: 0.2, blur: 2 }}>
                <Model 
                  url={modelUrl} 
                  onPartClick={onPartClick} 
                  highlightColor={assetColor}
                  activePart={activePart}
                />
              </Stage>
            )
          ) : (
            <Text
              position={[0, 0, 0]}
              fontSize={0.2}
              color="#333"
            >
              WAITING FOR DATA
            </Text>
          )}

          <OrbitControls 
            makeDefault 
            autoRotate={!isReconstructing} 
            autoRotateSpeed={0.5}
            enableDamping
            dampingFactor={0.05}
          />
          <ContactShadows position={[0, -1.5, 0]} opacity={0.4} scale={10} blur={2.5} far={4} />
        </Suspense>
      </Canvas>

      {/* 3D UI Overlay */}
      <div className="absolute top-6 left-6 pointer-events-none">
        <div className="px-3 py-1 bg-black/60 backdrop-blur-md border border-cyan-500/30 rounded-lg">
          <p className="text-[8px] font-black text-cyan-400 uppercase tracking-widest">3D Viewport</p>
          <p className="text-[10px] font-bold text-white uppercase">{isReconstructing ? 'Reconstructing...' : 'Real-Time Render'}</p>
        </div>
      </div>
    </div>
  )
}
