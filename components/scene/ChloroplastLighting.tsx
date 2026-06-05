"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { AmbientLight, DirectionalLight, HemisphereLight, PointLight } from "three";
import { progressStore } from "@/lib/progressStore";
import { chloroplastVisualState } from "@/lib/chloroplastProgress";
import { CHLOROPLAST_POSITION } from "@/lib/chloroplastModel";

export default function ChloroplastLighting() {
  const ambientRef = useRef<AmbientLight>(null);
  const hemiRef = useRef<HemisphereLight>(null);
  const keyRef = useRef<DirectionalLight>(null);
  const fillRef = useRef<DirectionalLight>(null);
  const glowRef = useRef<PointLight>(null);

  useFrame(() => {
    const { reveal, visible } = chloroplastVisualState(
      progressStore.zoom,
      progressStore.chloroplastFocus,
      progressStore.thylakoidFocus,
      progressStore.stromaFocus
    );
    const intensity = Math.min(1, reveal * 1.15);
    const active = visible;

    if (ambientRef.current) {
      ambientRef.current.intensity = (0.28 + intensity * 0.2) * reveal;
      ambientRef.current.visible = active;
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = (0.38 + intensity * 0.32) * reveal;
      hemiRef.current.visible = active;
    }
    if (keyRef.current) {
      keyRef.current.intensity = (0.52 + intensity * 0.45) * reveal;
      keyRef.current.visible = active;
    }
    if (fillRef.current) {
      fillRef.current.intensity = (0.18 + intensity * 0.22) * reveal;
      fillRef.current.visible = active;
    }
    if (glowRef.current) {
      glowRef.current.intensity = (0.35 + intensity * 0.55) * reveal;
      glowRef.current.visible = active;
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0} color="#d4e8c8" visible={false} />
      <hemisphereLight
        ref={hemiRef}
        args={["#b8dcc0", "#061410", 0]}
        position={[0, 5, 0]}
        visible={false}
      />
      <directionalLight
        ref={keyRef}
        position={[1.8, 6.5, 4.8]}
        intensity={0}
        color="#f5f9ef"
        visible={false}
      />
      <directionalLight
        ref={fillRef}
        position={[-3.6, 2.8, -2.2]}
        intensity={0}
        color="#4ade80"
        visible={false}
      />
      <pointLight
        ref={glowRef}
        position={[
          CHLOROPLAST_POSITION[0] + 0.12,
          CHLOROPLAST_POSITION[1] + 0.35,
          CHLOROPLAST_POSITION[2] + 0.2,
        ]}
        intensity={0}
        color="#fef08a"
        distance={5}
        decay={2}
        visible={false}
      />
    </>
  );
}
