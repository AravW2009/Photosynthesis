"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import type { Group } from "three";

interface LeafProps {
  opacity?: number;
  interiorMode?: number;
}

export default function Leaf({ opacity = 1, interiorMode = 0 }: LeafProps) {
  const group = useRef<Group>(null);

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.15) * 0.05;
    }
  });

  const veins = useMemo(() => {
    const paths: [number, number, number][][] = [];
    for (let i = -2; i <= 2; i++) {
      paths.push([
        [0, 0.02, 0],
        [i * 0.4, 0.02, -1.5],
        [i * 0.6, 0.02, -3],
      ]);
    }
    paths.push([
      [0, 0.02, 0],
      [0, 0.02, -3.5],
    ]);
    return paths;
  }, []);

  const leafOpacity = THREE.MathUtils.lerp(0.92, 0.35, interiorMode) * opacity;

  return (
    <group ref={group} position={[0, 0, 0]}>
      <mesh rotation={[-Math.PI / 2 + 0.2, 0, 0]} scale={[4.5, 5.5, 1]}>
        <sphereGeometry args={[1, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#16a34a"
          emissive="#14532d"
          emissiveIntensity={0.3}
          roughness={0.6}
          metalness={0.1}
          transparent
          opacity={leafOpacity}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2 + 0.2, 0, 0]} scale={[4.3, 5.3, 0.98]}>
        <sphereGeometry args={[0.98, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#22c55e"
          transparent
          opacity={leafOpacity * 0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      {veins.map((points, i) => (
        <Line
          key={i}
          points={points}
          color="#86efac"
          lineWidth={1}
          transparent
          opacity={0.5 * opacity}
        />
      ))}
      {interiorMode > 0.2 && (
        <group>
          {Array.from({ length: 8 }).map((_, i) => (
            <mesh
              key={i}
              position={[
                Math.sin(i * 1.2) * 1.5,
                0.1 + (i % 3) * 0.15,
                Math.cos(i * 0.9) * 1.2 - 0.5,
              ]}
            >
              <sphereGeometry args={[0.25 + (i % 3) * 0.08, 12, 12]} />
              <meshStandardMaterial
                color="#4ade80"
                transparent
                opacity={0.25 * interiorMode}
                emissive="#166534"
                emissiveIntensity={0.5}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
