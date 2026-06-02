"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import CytochromeB6fModel from "./CytochromeB6fModel";

export default function CytochromeB6fViewer() {
  return (
    <div
      className="cytb6f-viewer relative h-[min(42vh,300px)] w-full overflow-hidden rounded-xl border border-emerald-400/10 bg-[#030f0c]"
      role="application"
      aria-label="Interactive 3D model of the cytochrome b6f complex. Drag to rotate."
    >
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,rgba(45,212,191,0.12)_0%,transparent_70%)]"
        aria-hidden
      />
      <p className="pointer-events-none absolute bottom-2 left-0 right-0 z-[2] text-center text-[10px] text-teal-200/55">
        Drag to rotate · scroll to zoom
      </p>
      <Canvas
        className="relative z-[1] h-full w-full touch-none"
        camera={{ position: [0, 0.2, 6.2], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <CytochromeB6fModel />
        </Suspense>
      </Canvas>
    </div>
  );
}
