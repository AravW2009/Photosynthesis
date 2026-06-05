"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type {
  AmbientLight,
  DirectionalLight,
  HemisphereLight,
  PointLight,
  SpotLight,
} from "three";
import { progressStore } from "@/lib/progressStore";
import { chloroplastVisualState } from "@/lib/chloroplastProgress";
import { plantCellVisualState } from "@/lib/plantCellProgress";
import { getPlantCenterWorld } from "@/lib/plantConfig";
import { SUN_POSITION } from "@/lib/scenePaths";

const plantCenter = getPlantCenterWorld();

export default function SceneLighting() {
  const ambientRef = useRef<AmbientLight>(null);
  const hemiRef = useRef<HemisphereLight>(null);
  const sunDirRef = useRef<DirectionalLight>(null);
  const fillDirRef = useRef<DirectionalLight>(null);
  const interiorRef = useRef<PointLight>(null);
  const innerRef = useRef<PointLight>(null);
  const spotRef = useRef<SpotLight>(null);

  useFrame(() => {
    const progress = progressStore.zoom;
    const { reveal: plantCellReveal } = plantCellVisualState(
      progress,
      progressStore.chloroplastFocus
    );
    const { reveal: chloroplastReveal } = chloroplastVisualState(
      progress,
      progressStore.chloroplastFocus,
      progressStore.thylakoidFocus,
      progressStore.stromaFocus
    );
    const interiorView = Math.max(plantCellReveal, chloroplastReveal);
    const exterior = Math.max(0, 1 - interiorView * 1.08);
    const interior =
      plantCellReveal > 0.06
        ? 0
        : Math.min(1, Math.max(0, (progress - 0.3) * 2.5));
    const thylakoid = Math.min(1, Math.max(0, (progress - 0.45) * 3));
    const opening = Math.max(0, 1 - progress * 1.5) * exterior;

    if (ambientRef.current) {
      ambientRef.current.intensity = 0.42 + opening * 0.18;
      ambientRef.current.visible = exterior > 0.02;
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = 0.82 + interior * 0.2 + opening * 0.22;
      hemiRef.current.visible = exterior > 0.02;
    }
    if (sunDirRef.current) {
      sunDirRef.current.intensity = 2.35 + opening * 0.55;
      sunDirRef.current.visible = exterior > 0.02;
    }
    if (fillDirRef.current) {
      fillDirRef.current.intensity = 0.4 + interior * 0.25;
      fillDirRef.current.visible = exterior > 0.02;
    }
    if (interiorRef.current) {
      interiorRef.current.intensity = interior * 0.55;
    }
    if (innerRef.current) {
      innerRef.current.intensity = interior * 1.2;
    }
    if (spotRef.current) {
      spotRef.current.intensity = thylakoid * 2.2 * exterior;
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.44} color="#1a4d3a" />
      <hemisphereLight
        ref={hemiRef}
        args={["#3d6b42", "#04120e", 0.8]}
        position={[0, 8, 0]}
      />

      <directionalLight
        ref={sunDirRef}
        position={[SUN_POSITION.x + 2, SUN_POSITION.y + 2, 6]}
        intensity={2.15}
        color="#fffbeb"
      />
      <directionalLight
        ref={fillDirRef}
        position={[-6, 5, -3]}
        intensity={0.4}
        color="#5eead4"
      />

      <pointLight
        ref={interiorRef}
        position={[plantCenter.x + 0.2, plantCenter.y + 0.5, plantCenter.z + 0.5]}
        intensity={0}
        color="#2f5c38"
        distance={12}
        decay={2}
      />

      <pointLight
        ref={innerRef}
        position={[0, 0.2, 0]}
        intensity={0}
        color="#2d5a32"
        distance={6}
        decay={2}
      />

      <spotLight
        ref={spotRef}
        position={[0.5, 1.5, 1.2]}
        angle={0.5}
        penumbra={0.85}
        intensity={0}
        color="#fef08a"
        distance={6}
      >
        <object3D attach="target" position={[0, 0.1, 0]} />
      </spotLight>
    </>
  );
}
