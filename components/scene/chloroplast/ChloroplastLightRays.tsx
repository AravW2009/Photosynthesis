"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { progressStore } from "@/lib/progressStore";
import { chloroplastVisualState } from "@/lib/chloroplastProgress";

const TARGET = new THREE.Vector3(0.14, 0.04, 0.1);
const RAY_ORIGINS: [number, number, number][] = [
  [-0.42, 1.05, 0.28],
  [-0.12, 1.18, 0.34],
  [0.16, 1.16, 0.3],
  [0.42, 1.02, 0.24],
  [0.04, 1.24, 0.36],
];

export default function ChloroplastLightRays() {
  const [opacity, setOpacity] = useState(0);
  const lastOpacity = useRef(0);

  const rays = useMemo(
    () =>
      RAY_ORIGINS.map((origin) => [
        new THREE.Vector3(...origin),
        TARGET.clone(),
      ]),
    []
  );

  useFrame(() => {
    const { lightBeams, visible } = chloroplastVisualState(
      progressStore.zoom,
      progressStore.chloroplastFocus,
      progressStore.thylakoidFocus,
      progressStore.stromaFocus
    );
    const target = visible ? lightBeams : 0;
    const next = THREE.MathUtils.lerp(lastOpacity.current, target, 0.12);
    lastOpacity.current = next;

    if (Math.abs(next - opacity) > 0.02) {
      setOpacity(next);
    }
  });

  if (opacity < 0.04) return null;

  return (
    <group renderOrder={5}>
      {rays.map((points, i) => (
        <Line
          key={i}
          points={points}
          color="#fde047"
          lineWidth={1.4}
          transparent
          opacity={opacity * (0.55 + (i % 2) * 0.15)}
          depthWrite={false}
          depthTest={false}
        />
      ))}
      <mesh position={TARGET} renderOrder={6}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshBasicMaterial
          color="#fef08a"
          transparent
          opacity={opacity * 0.85}
          toneMapped={false}
          depthWrite={false}
          depthTest={false}
        />
      </mesh>
    </group>
  );
}
