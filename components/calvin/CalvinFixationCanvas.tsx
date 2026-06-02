"use client";

import { Canvas } from "@react-three/fiber";
import { CALVIN_CAMERA } from "@/lib/calvinFixation3d";
import type { CalvinPhase } from "@/lib/calvinStage";
import CalvinFixationScene from "./CalvinFixationScene";

export interface CalvinFixationCanvasProps {
  sequenceMs: number;
  phase: CalvinPhase;
}

export default function CalvinFixationCanvas({ sequenceMs, phase }: CalvinFixationCanvasProps) {
  return (
    <div className="calvin-fixation-canvas absolute inset-0 z-[3]">
      <Canvas
        className="h-full w-full touch-none"
        camera={{
          position: CALVIN_CAMERA.position,
          fov: CALVIN_CAMERA.fov,
          near: 0.1,
          far: 40,
        }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: false }}
        frameloop="always"
      >
        <CalvinFixationScene sequenceMs={sequenceMs} phase={phase} />
      </Canvas>
    </div>
  );
}
