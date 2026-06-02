"use client";

import { Canvas } from "@react-three/fiber";
import PhotolysisScene, { type PhotolysisSceneProps } from "./PhotolysisScene";

export default function PhotolysisCanvas(
  props: PhotolysisSceneProps & { sequenceMs: number }
) {
  return (
    <Canvas
      className="h-full w-full touch-none"
      camera={{ position: [0, 1.8, 8], fov: 48, near: 0.1, far: 40 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false }}
    >
      <PhotolysisScene {...props} />
    </Canvas>
  );
}
