"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { AmbientLight, DirectionalLight, HemisphereLight } from "three";
import { progressStore } from "@/lib/progressStore";
import { plantCellVisualState } from "@/lib/plantCellProgress";

export default function PlantCellLighting() {
  const ambientRef = useRef<AmbientLight>(null);
  const hemiRef = useRef<HemisphereLight>(null);
  const keyRef = useRef<DirectionalLight>(null);
  const fillRef = useRef<DirectionalLight>(null);

  useFrame(() => {
    const { reveal } = plantCellVisualState(
      progressStore.zoom,
      progressStore.chloroplastFocus
    );
    const intensity = Math.min(1, reveal * 1.1);
    const active = reveal > 0.02;

    if (ambientRef.current) {
      ambientRef.current.intensity = (0.32 + intensity * 0.22) * reveal;
      ambientRef.current.visible = active;
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = (0.42 + intensity * 0.28) * reveal;
      hemiRef.current.visible = active;
    }
    if (keyRef.current) {
      keyRef.current.intensity = (0.48 + intensity * 0.38) * reveal;
      keyRef.current.visible = active;
    }
    if (fillRef.current) {
      fillRef.current.intensity = (0.22 + intensity * 0.2) * reveal;
      fillRef.current.visible = active;
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0} color="#d8e8da" visible={false} />
      <hemisphereLight
        ref={hemiRef}
        args={["#c8dcc8", "#0a1a12", 0]}
        position={[0, 6, 0]}
        visible={false}
      />
      <directionalLight
        ref={keyRef}
        position={[2.8, 7.5, 5.2]}
        intensity={0}
        color="#eef2ea"
        visible={false}
      />
      <directionalLight
        ref={fillRef}
        position={[-4.2, 3.6, -2.4]}
        intensity={0}
        color="#5a9e82"
        visible={false}
      />
    </>
  );
}
