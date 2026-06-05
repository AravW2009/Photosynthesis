"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { progressStore } from "@/lib/progressStore";
import { plantCellVisualState } from "@/lib/plantCellProgress";
import { stage1TransitionVisuals } from "@/lib/stage1Transition";
import type { Group } from "three";
import { PLANT_POSITION, PLANT_SCALE } from "@/lib/plantConfig";
import Pot from "./plant/Pot";
import StemCluster from "./plant/StemCluster";
import InstancedLeaves from "./plant/InstancedLeaves";

interface PlantProps {
  opacity?: number;
  interiorMode?: number;
  photonGlow?: number;
  onLeafClick?: () => void;
  leafClickable?: boolean;
}

export default function Plant({
  opacity = 1,
  interiorMode = 0,
  onLeafClick,
  leafClickable = false,
}: PlantProps) {
  const group = useRef<Group>(null);
  const exteriorOpacityRef = useRef(1);

  useFrame((state) => {
    if (!group.current) return;
    const zoom = progressStore.zoom;
    const { reveal: plantCellReveal } = plantCellVisualState(
      zoom,
      progressStore.chloroplastFocus
    );
    const exterior =
      stage1TransitionVisuals(zoom).plantExterior *
      (1 - interiorMode * 0.55) *
      Math.max(0, 1 - plantCellReveal * 1.15);
    exteriorOpacityRef.current = exterior;

    group.current.visible = exterior > 0.02;
    if (!group.current.visible) return;

    if (zoom <= 0.1) {
      const t = state.clock.elapsedTime;
      group.current.rotation.y = Math.sin(t * 0.2) * 0.025;
      group.current.rotation.z = Math.sin(t * 0.15) * 0.012;
    }
  });

  return (
    <group
      ref={group}
      position={PLANT_POSITION.toArray()}
      scale={PLANT_SCALE}
    >
      <Pot />
      <StemCluster />
      <InstancedLeaves getOpacity={() => exteriorOpacityRef.current} />

      {leafClickable && onLeafClick && progressStore.zoom < 0.22 && (
        <mesh
          position={[0, 2.75, 0.35]}
          scale={[1.35, 1.1, 0.95]}
          onClick={(e) => {
            e.stopPropagation();
            onLeafClick();
          }}
          onPointerOver={() => {
            if (typeof document !== "undefined") {
              document.body.style.cursor = "pointer";
            }
          }}
          onPointerOut={() => {
            if (typeof document !== "undefined") {
              document.body.style.cursor = "";
            }
          }}
        >
          <sphereGeometry args={[1, 16, 16]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {interiorMode > 0.25 && (
        <group>
          {Array.from({ length: 6 }).map((_, i) => (
            <mesh
              key={i}
              position={[
                Math.sin(i * 1.4) * 0.9,
                1.2 + (i % 3) * 0.5,
                Math.cos(i * 1.1) * 0.7,
              ]}
            >
              <sphereGeometry args={[0.18 + (i % 2) * 0.06, 10, 10]} />
              <meshStandardMaterial
                color="#2d5a32"
                transparent
                opacity={0.2 * interiorMode * opacity}
                emissive="#1a4d2e"
                emissiveIntensity={0.2}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
