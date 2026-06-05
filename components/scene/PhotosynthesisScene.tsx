"use client";

import { memo, Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { Stars } from "@react-three/drei";
import { progressStore } from "@/lib/progressStore";
import { ScrollProvider } from "@/lib/scrollContext";
import ScrollCameraController from "./ScrollCameraController";
import ScenePerformance from "./ScenePerformance";
import SceneLighting from "./SceneLighting";
import Sun from "./Sun";
import Plant from "./Plant";
import PlantCellModel from "./PlantCellModel";
import PlantCellLighting from "./PlantCellLighting";
import PlantCellOrbitControls from "./PlantCellOrbitControls";
import ChloroplastOrbitControls from "./ChloroplastOrbitControls";
import ChloroplastModel from "./ChloroplastModel";
import ChloroplastLighting from "./ChloroplastLighting";
import CanvasScrollPassthrough from "./CanvasScrollPassthrough";

interface SceneContentProps {
  photonInteractive?: boolean;
  onPhotonClick?: () => void;
  onLeafClick?: () => void;
  leafClickable?: boolean;
  onChloroplastClick?: () => void;
}

function SceneContent({
  photonInteractive = false,
  onPhotonClick,
  onLeafClick,
  leafClickable = false,
  onChloroplastClick,
}: SceneContentProps) {
  const showExtras = progressStore.zoom < 0.38;

  return (
    <>
      <ScenePerformance />
      <CanvasScrollPassthrough />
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
      <Plant
        onLeafClick={onLeafClick}
        leafClickable={leafClickable}
      />

      <PlantCellLighting />
      <PlantCellModel onChloroplastClick={onChloroplastClick} />
      <PlantCellOrbitControls />
      <ChloroplastOrbitControls />
      <ChloroplastLighting />
      <ChloroplastModel />
    </>
  );
}

interface PhotosynthesisSceneProps {
  isMobile: boolean;
  photonInteractive?: boolean;
  onPhotonClick?: () => void;
  onLeafClick?: () => void;
  leafClickable?: boolean;
  onChloroplastClick?: () => void;
}

function PhotosynthesisScene({
  isMobile,
  photonInteractive = false,
  onPhotonClick,
  onLeafClick,
  leafClickable = false,
  onChloroplastClick,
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
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
          stencil: false,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor("#050d18", 1);
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1;
        }}
        dpr={1}
        frameloop="always"
        style={{ width: "100%", height: "100%", touchAction: "pan-y", pointerEvents: "auto" }}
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
            onChloroplastClick={onChloroplastClick}
          />
        </Suspense>
      </Canvas>
    </ScrollProvider>
  );
}

export default memo(PhotosynthesisScene);
