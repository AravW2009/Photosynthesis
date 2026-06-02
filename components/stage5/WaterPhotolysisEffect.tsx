"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import type { PhotolysisTooltipId } from "@/lib/photolysisStage";
import { easeOutCubic } from "@/lib/photolysisSplit";
import { PHOTOLYSIS_WATER_SITES, type Vec3 } from "@/lib/photolysisLayout";

const O_POS: Vec3 = [0, 0.05, 0];
const H1_REST: Vec3 = [-0.38, -0.22, 0.08];
const H2_REST: Vec3 = [0.38, -0.22, -0.06];

function BondCylinder({
  from,
  to,
  opacity,
  color = "#7dd3fc",
}: {
  from: THREE.Vector3;
  to: THREE.Vector3;
  opacity: number;
  color?: string;
}) {
  const mid = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);
  const quat = useMemo(() => new THREE.Quaternion(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  mid.addVectors(from, to).multiplyScalar(0.5);
  dir.subVectors(to, from);
  const len = dir.length();
  if (len < 0.001) return null;
  quat.setFromUnitVectors(up, dir.normalize());

  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[0.045, 0.045, len, 10]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.85}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </mesh>
  );
}

function OHBonds({
  oPos,
  h1,
  h2,
  opacity,
}: {
  oPos: THREE.Vector3;
  h1: THREE.Vector3;
  h2: THREE.Vector3;
  opacity: number;
}) {
  if (opacity < 0.02) return null;
  return (
    <>
      <BondCylinder from={oPos} to={h1} opacity={opacity} />
      <BondCylinder from={oPos} to={h2} opacity={opacity} />
    </>
  );
}

function WaterLabel({ children, opacity = 1 }: { children: string; opacity?: number }) {
  return (
    <Html
      center
      distanceFactor={10}
      style={{ pointerEvents: "none", userSelect: "none" }}
    >
      <span
        className="whitespace-nowrap rounded-md border border-white/12 bg-black/65 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-white/95 shadow-sm backdrop-blur-sm"
        style={{ opacity }}
      >
        {children}
      </span>
    </Html>
  );
}

function SingleWaterMolecule({
  site,
  approachFrom,
  approachT,
  splitP,
  tension,
  moleculeIndex,
  label,
  onHover,
}: {
  site: Vec3;
  approachFrom: Vec3;
  approachT: number;
  splitP: number;
  tension: number;
  moleculeIndex: number;
  label: string;
  onHover?: (id: PhotolysisTooltipId | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const oVec = useMemo(() => new THREE.Vector3(), []);
  const h1Vec = useMemo(() => new THREE.Vector3(), []);
  const h2Vec = useMemo(() => new THREE.Vector3(), []);

  const bindPos = useMemo(() => {
    const t = easeOutCubic(approachT);
    return [
      site[0] + approachFrom[0] * (1 - t),
      site[1] + approachFrom[1] * (1 - t),
      site[2] + approachFrom[2] * (1 - t),
    ] as Vec3;
  }, [site, approachFrom, approachT]);

  const p = easeOutCubic(splitP);
  const bondFade = Math.max(0, 1 - easeOutCubic(Math.min(1, p / 0.42)));
  const burst = Math.max(0, Math.sin(p * Math.PI) * (1 - p * 0.35));
  const fragmentFade =
    splitP > 0.88 ? Math.max(0, 1 - (splitP - 0.88) / 0.12) : 1;
  const labelOpacity =
    approachT > 0.2 ? Math.min(1, (approachT - 0.2) / 0.35) * fragmentFade : 0;
  const showLabel = labelOpacity > 0.08;

  const hSpread = 1.35 + moleculeIndex * 0.12;
  const oLift = 0.55;
  const zSpread = 0.45;

  oVec.set(
    O_POS[0] + bindPos[0] + p * 0.15 * (moleculeIndex === 0 ? -1 : 1),
    O_POS[1] + bindPos[1] + p * oLift,
    O_POS[2] + bindPos[2] + p * zSpread * (moleculeIndex === 0 ? 1 : -1)
  );
  h1Vec.set(
    H1_REST[0] + bindPos[0] - p * hSpread * 0.9,
    H1_REST[1] + bindPos[1] - p * 0.65,
    H1_REST[2] + bindPos[2] + p * zSpread
  );
  h2Vec.set(
    H2_REST[0] + bindPos[0] + p * hSpread * 0.85,
    H2_REST[1] + bindPos[1] - p * 0.55,
    H2_REST[2] + bindPos[2] - p * zSpread * 0.8
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const shake =
      tension > 0.05 && splitP < 0.08
        ? Math.sin(state.clock.elapsedTime * 28 + moleculeIndex) * 0.025 * tension
        : 0;
    groupRef.current.position.set(shake, shake * 0.6, 0);
  });

  return (
    <group ref={groupRef}>
      <OHBonds oPos={oVec} h1={h1Vec} h2={h2Vec} opacity={bondFade} />
      <mesh
        position={oVec}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover?.("h2o");
        }}
        onPointerOut={() => onHover?.(null)}
      >
        <sphereGeometry args={[0.28, 28, 28]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#f87171"
          emissiveIntensity={0.5 + burst * 2.2 + tension * 0.8}
          roughness={0.3}
          transparent
          opacity={fragmentFade}
        />
        {showLabel && (
          <group position={[0.24, 0.34, 0.05]}>
            <WaterLabel opacity={labelOpacity}>{label}</WaterLabel>
          </group>
        )}
      </mesh>
      <mesh position={h1Vec}>
        <sphereGeometry args={[0.15, 20, 20]} />
        <meshStandardMaterial
          color="#e2e8f0"
          emissive="#bae6fd"
          emissiveIntensity={0.35 + burst * 1.4}
          transparent
          opacity={fragmentFade}
        />
      </mesh>
      <mesh position={h2Vec}>
        <sphereGeometry args={[0.15, 20, 20]} />
        <meshStandardMaterial
          color="#e2e8f0"
          emissive="#bae6fd"
          emissiveIntensity={0.35 + burst * 1.4}
          transparent
          opacity={fragmentFade}
        />
      </mesh>
    </group>
  );
}

function PhotolysisVFX({ splitP, tension }: { splitP: number; tension: number }) {
  const flashRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const burstPeak = splitP > 0.05 && splitP < 0.72;
  const flashIntensity = burstPeak
    ? Math.sin(((splitP - 0.05) / 0.67) * Math.PI) * 2.5
    : tension * 0.4;

  const seeds = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const angle = (i / 24) * Math.PI * 2;
        return { angle, speed: 0.8 + (i % 5) * 0.15, phase: i * 0.4 };
      }),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    if (flashRef.current) {
      const s = 0.2 + flashIntensity * 1.8;
      flashRef.current.scale.setScalar(s);
      const mat = flashRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = Math.min(0.85, flashIntensity * 0.45);
      mat.emissiveIntensity = flashIntensity;
    }

    if (ringRef.current) {
      const ringT = Math.max(0, (splitP - 0.08) / 0.85);
      const scale = 0.4 + ringT * 3.2;
      ringRef.current.scale.set(scale, scale, scale);
      const mat = ringRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = burstPeak ? Math.max(0, 0.7 * (1 - ringT)) : 0;
    }

    if (lightRef.current) {
      lightRef.current.intensity = 0.5 + flashIntensity * 4;
    }

    if (particlesRef.current && splitP > 0.06) {
      const radial = splitP * 2.2;
      seeds.forEach((s, i) => {
        const r = radial * (0.5 + (i % 4) * 0.2);
        dummy.position.set(
          Math.cos(s.angle + t * s.speed) * r,
          Math.sin(t * 2 + s.phase) * 0.35 + splitP * 0.5,
          Math.sin(s.angle + t * s.speed) * r
        );
        dummy.scale.setScalar(0.06 * (1 - splitP * 0.5));
        dummy.updateMatrix();
        particlesRef.current!.setMatrixAt(i, dummy.matrix);
      });
      particlesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0.1, 0]}>
      <pointLight
        ref={lightRef}
        color="#2dd4bf"
        distance={6}
        intensity={0.5}
      />
      <mesh ref={flashRef}>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial
          color="#5eead4"
          emissive="#2dd4bf"
          emissiveIntensity={0}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.55, 0.03, 16, 48]} />
        <meshStandardMaterial
          color="#67e8f9"
          emissive="#22d3ee"
          emissiveIntensity={1.2}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>
      {splitP > 0.04 && (
        <instancedMesh ref={particlesRef} args={[undefined, undefined, 24]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshStandardMaterial
            color="#a5f3fc"
            emissive="#38bdf8"
            emissiveIntensity={2}
            transparent
            opacity={0.85}
          />
        </instancedMesh>
      )}
      {burstPeak && (
        <Sparkles
          count={40}
          scale={2.2}
          size={2.5}
          speed={2.5}
          opacity={0.65}
          color="#5eead4"
        />
      )}
    </group>
  );
}

export function WaterPhotolysisCluster({
  splitProgress,
  bindTension,
  approachT,
  visible,
  onHover,
}: {
  splitProgress: number;
  bindTension: number;
  approachT: number;
  visible: boolean;
  onHover?: (id: PhotolysisTooltipId | null) => void;
}) {
  if (!visible) return null;

  return (
    <group>
      <PhotolysisVFX splitP={splitProgress} tension={bindTension} />
      {PHOTOLYSIS_WATER_SITES.map((ws, i) => (
        <SingleWaterMolecule
          key={i}
          site={ws.site}
          approachFrom={ws.approachFrom}
          approachT={approachT}
          splitP={splitProgress}
          tension={bindTension}
          moleculeIndex={i}
          label={ws.label}
          onHover={onHover}
        />
      ))}
    </group>
  );
}
