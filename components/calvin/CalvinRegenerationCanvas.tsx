"use client";

import { Canvas } from "@react-three/fiber";
import { REGENERATION_CAMERA } from "@/lib/calvinRegeneration3d";
import CalvinRegenerationScene from "./CalvinRegenerationScene";

export default function CalvinRegenerationCanvas({ sequenceMs }: { sequenceMs: number }) {
  return (
    <div className="calvin-fixation-canvas absolute inset-0 z-[3]">
      <Canvas
        className="h-full w-full touch-none"
        camera={{
          position: REGENERATION_CAMERA.position,
          fov: REGENERATION_CAMERA.fov,
          near: 0.1,
          far: 40,
        }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: false }}
        frameloop="always"
      >
        <CalvinRegenerationScene sequenceMs={sequenceMs} />
      </Canvas>
    </div>
  );
}
