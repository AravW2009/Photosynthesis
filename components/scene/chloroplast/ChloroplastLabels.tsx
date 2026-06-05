"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Line } from "@react-three/drei";
import * as THREE from "three";
import { progressStore } from "@/lib/progressStore";
import { chloroplastVisualState } from "@/lib/chloroplastProgress";
import {
  CHLOROPLAST_3D_LABELS,
  type ChloroplastLabelDef,
} from "@/lib/chloroplastLabels";

const GOLD_LINE = "#fbbf24";
const GOLD_DOT = "#fde047";

function ChloroplastCallout({
  def,
  opacity,
}: {
  def: ChloroplastLabelDef;
  opacity: number;
}) {
  const points = useMemo(
    () => [new THREE.Vector3(...def.anchor), new THREE.Vector3(...def.label)],
    [def.anchor, def.label]
  );

  if (opacity < 0.03) return null;

  return (
    <group renderOrder={20}>
      <Line
        points={points}
        color={GOLD_LINE}
        lineWidth={1.1}
        transparent
        opacity={opacity * 0.82}
        depthWrite={false}
        depthTest={false}
        renderOrder={21}
      />
      <mesh position={def.anchor} renderOrder={22}>
        <sphereGeometry args={[0.024, 8, 8]} />
        <meshBasicMaterial
          color={GOLD_DOT}
          transparent
          opacity={opacity * 0.95}
          toneMapped={false}
          depthWrite={false}
          depthTest={false}
        />
      </mesh>
      <Html
        position={def.label}
        center
        occlude={false}
        distanceFactor={10}
        zIndexRange={[50, 0]}
        style={{
          opacity,
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        <span
          className={
            def.small ? "plant-cell-label plant-cell-label--compact" : "plant-cell-label"
          }
        >
          {def.text}
        </span>
      </Html>
    </group>
  );
}

export default function ChloroplastLabels() {
  const [opacity, setOpacity] = useState(0);
  const lastOpacity = useRef(0);

  useFrame(() => {
    const { labels, visible } = chloroplastVisualState(
      progressStore.zoom,
      progressStore.chloroplastFocus,
      progressStore.thylakoidFocus,
      progressStore.stromaFocus
    );
    const focus = progressStore.chloroplastFocus;
    const target =
      visible && focus > 0.3 ? Math.max(labels, 0.92) : 0;
    const next = THREE.MathUtils.lerp(lastOpacity.current, target, 0.18);
    lastOpacity.current = next;

    if (Math.abs(next - opacity) > 0.005) {
      setOpacity(next);
    }
  });

  if (opacity < 0.03) return null;

  return (
    <group>
      {CHLOROPLAST_3D_LABELS.map((def) => (
        <ChloroplastCallout key={def.id} def={def} opacity={opacity} />
      ))}
    </group>
  );
}
