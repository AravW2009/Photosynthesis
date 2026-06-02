"use client";

import { Canvas } from "@react-three/fiber";
import { REDUCTION_CAMERA } from "@/lib/calvinReduction3d";
import CalvinReductionScene from "./CalvinReductionScene";

export default function CalvinReductionCanvas({ sequenceMs }: { sequenceMs: number }) {
  return (
    <div className="calvin-fixation-canvas absolute inset-0 z-[3]">
      <Canvas
        className="h-full w-full touch-none"
        camera={{
          position: REDUCTION_CAMERA.position,
          fov: REDUCTION_CAMERA.fov,
          near: 0.1,
          far: 40,
        }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: false }}
        frameloop="always"
      >
        <CalvinReductionScene sequenceMs={sequenceMs} />
      </Canvas>
    </div>
  );
}
