export type AssetType = 'chair' | 'drone' | 'artifact' | 'orbital' | 'tower';

export interface AssetDetails {
  name: string;
  url: string;
  polyCount: string;
  description: string;
}

export const ASSET_MAP: Record<AssetType, AssetDetails> = {
  chair: {
    name: "Ergonomic Cyber-Chair",
    url: "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/SheenChair.glb",
    polyCount: "12.4k",
    description: "High-density polymers, ergonomic frame, and carbon fiber structural support."
  },
  drone: {
    name: "Tactical Recon Drone",
    url: "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/RobotExpressive/RobotExpressive.glb",
    polyCount: "8.6k",
    description: "Autonomous exploration unit equipped with multi-spectral sensors and thrusters."
  },
  artifact: {
    name: "Precursor Helmet",
    url: "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/DamagedHelmet/glTF/DamagedHelmet.gltf",
    polyCount: "14.2k",
    description: "Damaged relic with integrated cybernetic neural interfaces."
  },
  orbital: {
    name: "ISS Orbital Module",
    url: "https://raw.githubusercontent.com/srcejon/sdrangel-3d-models/main/iss.glb",
    polyCount: "18.1k",
    description: "Low-Earth orbit communications and research outpost replica (3.5MB Web-Optimized)."
  },
  tower: {
    name: "Miniature Voxel Citadel",
    url: "https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/LittlestTokyo.glb",
    polyCount: "48.2k",
    description: "Urban architecture network, modeled with dense volumetric features."
  }
};
