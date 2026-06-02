"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Float } from "@react-three/drei";
import * as THREE from "three";
import type { PhotolysisTooltipId } from "@/lib/photolysisStage";

export const O2_LABEL = "O₂";

type Vec3 = [number, number, number];

const O_ATOM = {
  color: "#e0f2fe",
  emissive: "#38bdf8",
  radius: 0.17,
};

const BOND = {
  color: "#7dd3fc",
  emissive: "#0ea5e9",
};

function OAtom({ position }: { position: Vec3 }) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[O_ATOM.radius, 32, 32]} />
      <meshStandardMaterial
        color={O_ATOM.color}
        emissive={O_ATOM.emissive}
        emissiveIntensity={0.85}
        metalness={0.35}
        roughness={0.22}
      />
    </mesh>
  );
}

function ODoubleBond({ halfSep = 0.26, bondOffset = 0.028 }: { halfSep?: number; bondOffset?: number }) {
  const mid = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(1, 0, 0), []);
  const quat = useMemo(() => new THREE.Quaternion(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  const bondLen = halfSep * 2 - O_ATOM.radius * 1.35;

  mid.set(0, 0, 0);
  quat.setFromUnitVectors(up, dir);

  const bondBar = (y: number) => (
    <mesh position={[0, y, 0]} quaternion={quat}>
      <cylinderGeometry args={[0.032, 0.032, bondLen, 12]} />
      <meshStandardMaterial
        color={BOND.color}
        emissive={BOND.emissive}
        emissiveIntensity={0.65}
        metalness={0.25}
        roughness={0.3}
      />
    </mesh>
  );

  return (
    <group>
      {bondBar(bondOffset)}
      {bondBar(-bondOffset)}
    </group>
  );
}

export default function O2Molecule({
  position,
  drift = 0,
  opacity = 1,
  visible,
  onHover,
}: {
  position: Vec3;
  drift?: number;
  opacity?: number;
  visible: boolean;
  onHover?: (id: PhotolysisTooltipId | null) => void;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const halfSep = 0.28;

  useFrame((state) => {
    if (!rootRef.current) return;
    const t = state.clock.elapsedTime;
    rootRef.current.rotation.y = Math.sin(t * 0.55) * 0.2;
    rootRef.current.rotation.z = Math.cos(t * 0.4) * 0.08;
  });

  if (!visible || opacity < 0.02) return null;

  const yLift = position[1] + drift * 1.2;
  const zShift = position[2] + drift * 0.4;

  return (
    <Float speed={1.4} rotationIntensity={0.18} floatIntensity={0.3}>
      <group
        ref={rootRef}
        position={[position[0], yLift, zShift]}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover?.("o2");
        }}
        onPointerOut={() => onHover?.(null)}
      >
        <pointLight color="#7dd3fc" intensity={0.6 * opacity} distance={2.5} decay={2} />

        <mesh scale={1.15}>
          <sphereGeometry args={[0.55, 24, 24]} />
          <meshStandardMaterial
            color="#0ea5e9"
            emissive="#38bdf8"
            emissiveIntensity={0.35}
            transparent
            opacity={0.07 * opacity}
            depthWrite={false}
          />
        </mesh>

        <group scale={opacity}>
          <OAtom position={[-halfSep, 0, 0]} />
          <OAtom position={[halfSep, 0, 0]} />
          <ODoubleBond halfSep={halfSep} />
        </group>

        <Html
          position={[0, 0.42, 0]}
          center
          distanceFactor={10}
          style={{ pointerEvents: "none", userSelect: "none", opacity }}
        >
          <span className="whitespace-nowrap rounded-md border border-sky-300/25 bg-slate-950/75 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-sky-100 shadow-md shadow-sky-500/20 backdrop-blur-sm">
            {O2_LABEL}
          </span>
        </Html>
      </group>
    </Float>
  );
}
