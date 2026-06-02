"use client";

import { useScrollState } from "@/lib/scrollContext";
import { getPlantCenterWorld } from "@/lib/plantConfig";
import { SUN_POSITION } from "@/lib/scenePaths";

const plantCenter = getPlantCenterWorld();

export default function SceneLighting() {
  const { progress } = useScrollState();
  const interior = Math.min(1, Math.max(0, (progress - 0.3) * 2.5));
  const thylakoid = Math.min(1, Math.max(0, (progress - 0.45) * 3));
  const opening = Math.max(0, 1 - progress * 1.5);

  return (
    <>
      <ambientLight intensity={0.32 + opening * 0.12} color="#1a4d3a" />
      <hemisphereLight
        args={["#3d6b42", "#04120e", 0.65 + interior * 0.2 + opening * 0.15]}
        position={[0, 8, 0]}
      />

      <directionalLight
        position={[SUN_POSITION.x + 2, SUN_POSITION.y + 2, 6]}
        intensity={1.75 + opening * 0.4}
        color="#fffbeb"
      />
      <directionalLight
        position={[-6, 5, -3]}
        intensity={0.4 + interior * 0.25}
        color="#5eead4"
      />

      <pointLight
        position={SUN_POSITION.toArray()}
        intensity={3.2 * (1 - progress * 0.25)}
        color="#fde047"
        distance={45}
        decay={2}
      />

      <pointLight
        position={[plantCenter.x + 0.2, plantCenter.y + 0.5, plantCenter.z + 0.5]}
        intensity={0.35 * opening + 0.2}
        color="#2f5c38"
        distance={12}
        decay={2}
      />

      <pointLight
        position={[0, 0.2, 0]}
        intensity={0.45 + interior * 1.2}
        color="#2d5a32"
        distance={6}
        decay={2}
      />

      <spotLight
        position={[0.5, 1.5, 1.2]}
        angle={0.5}
        penumbra={0.85}
        intensity={thylakoid * 2.2}
        color="#fef08a"
        distance={6}
      >
        <object3D attach="target" position={[0, 0.1, 0]} />
      </spotLight>
    </>
  );
}
