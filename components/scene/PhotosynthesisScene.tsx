"use client";

import { memo, Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { progressStore } from "@/lib/progressStore";
import { ScrollProvider } from "@/lib/scrollContext";
import ScrollCameraController from "./ScrollCameraController";
import ScenePerformance from "./ScenePerformance";
import SceneLighting from "./SceneLighting";
import Sun from "./Sun";
import Plant from "./Plant";
import LightParticles from "./LightParticles";

interface SceneContentProps {
  photonInteractive?: boolean;
  onPhotonClick?: () => void;
  onLeafClick?: () => void;
  leafClickable?: boolean;
}

function SceneContent({
  photonInteractive = false,
  onPhotonClick,
  onLeafClick,
  leafClickable = false,
}: SceneContentProps) {
  const showExtras = progressStore.zoom < 0.38;

  return (
    <>
      <ScenePerformance />
      <SceneLighting />
      <ScrollCameraController />
      {showExtras && (
        <Stars
          radius={70}
          depth={35}
          count={180}
          factor={2}
          saturation={0}
          fade
          speed={0.3}
        />
      )}

      <Sun
        photonInteractive={photonInteractive}
        onPhotonClick={onPhotonClick}
      />
      <LightParticles
        interactive={photonInteractive}
        onPhotonClick={onPhotonClick}
      />

      <Plant
        onLeafClick={onLeafClick}
        leafClickable={leafClickable}
      />
    </>
  );
}

interface PhotosynthesisSceneProps {
  isMobile: boolean;
  photonInteractive?: boolean;
  onPhotonClick?: () => void;
  onLeafClick?: () => void;
  leafClickable?: boolean;
}

function PhotosynthesisScene({
  isMobile,
  photonInteractive = false,
  onPhotonClick,
  onLeafClick,
  leafClickable = false,
}: PhotosynthesisSceneProps) {
  const scrollState = useMemo(
    () => ({
      progress: 0,
      activeSection: 0,
      isMobile,
    }),
    [isMobile]
  );

  return (
    <ScrollProvider value={scrollState}>
      <Canvas
        camera={{ position: [0, 2.2, 18], fov: 48, near: 0.1, far: 100 }}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: "high-performance",
          stencil: false,
        }}
        dpr={1}
        frameloop="always"
        style={{ width: "100%", height: "100%", touchAction: "pan-y" }}
        onPointerMissed={() => {
          if (typeof document !== "undefined") {
            document.body.style.cursor = "";
          }
        }}
      >
        <Suspense fallback={null}>
          <SceneContent
            photonInteractive={photonInteractive}
            onPhotonClick={onPhotonClick}
            onLeafClick={onLeafClick}
            leafClickable={leafClickable}
          />
        </Suspense>
      </Canvas>
    </ScrollProvider>
  );
}

export default memo(PhotosynthesisScene);
