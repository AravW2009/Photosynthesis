"use client";

import { useRef, useMemo, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, Sparkles, Float } from "@react-three/drei";
import * as THREE from "three";
import type { PhotolysisPhase, PhotolysisTooltipId } from "@/lib/photolysisStage";
import {
  photolysisBindTension,
  photolysisElectronToP680,
  photolysisSplitProgress,
  photolysisWaterApproach,
} from "@/lib/photolysisSplit";
import { OEC_ORIGIN } from "@/lib/photolysisLayout";
import { WaterPhotolysisCluster } from "./WaterPhotolysisEffect";
import OxygenEvolvingComplexModel from "./OxygenEvolvingComplexModel";
import PhotolysisElectronPath from "./PhotolysisElectronPath";
import O2Molecule from "./O2Molecule";

type Vec3 = [number, number, number];

function P680Center({
  regenerated,
  highlightNeed,
  electronArrival,
  onHover,
}: {
  regenerated: boolean;
  highlightNeed: boolean;
  electronArrival: number;
  onHover?: (id: PhotolysisTooltipId | null) => void;
}) {
  const glow = regenerated
    ? 1.4
    : highlightNeed
      ? 0.45
      : 0.7 + electronArrival * 0.85;
  const label = regenerated ? "P680" : "P680+";

  return (
    <group
      position={[-2.2, 0, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover?.("p680plus");
      }}
      onPointerOut={() => onHover?.(null)}
    >
      <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.25}>
        <mesh position={[-0.35, 0.1, 0]}>
          <sphereGeometry args={[0.55, 32, 32]} />
          <meshStandardMaterial
            color="#166534"
            emissive="#4ade80"
            emissiveIntensity={glow}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0.35, -0.1, 0.15]}>
          <sphereGeometry args={[0.52, 32, 32]} />
          <meshStandardMaterial
            color="#15803d"
            emissive="#86efac"
            emissiveIntensity={glow * 0.95}
            roughness={0.3}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.75, 0.04, 16, 48]} />
          <meshStandardMaterial
            color="#4ade80"
            emissive="#4ade80"
            emissiveIntensity={regenerated ? 0.8 : 0.25}
            transparent
            opacity={0.55}
          />
        </mesh>
      </Float>
      <Html center position={[0, -1.15, 0]} distanceFactor={8}>
        <span
          className={`rounded-full border px-2 py-0.5 text-[11px] font-bold tracking-wide ${
            regenerated
              ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-100"
              : "border-amber-400/50 bg-amber-500/15 text-amber-100"
          }`}
        >
          {label}
        </span>
      </Html>
      {electronArrival > 0.25 && electronArrival < 0.95 && !regenerated && (
        <Html center position={[0, 0.95, 0]} distanceFactor={9}>
          <span className="text-[8px] font-medium text-sky-200/80">receiving e⁻</span>
        </Html>
      )}
    </group>
  );
}

function ProtonParticles({
  count,
  phase,
  origin,
}: {
  count: number;
  phase: PhotolysisPhase;
  origin: Vec3;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        ox: origin[0] + (i % 4) * 0.22,
        oy: origin[1] + 0.15 + Math.floor(i / 4) * 0.2,
        oz: origin[2] + (i % 3) * 0.15 - 0.15,
        speed: 0.45 + (i % 5) * 0.12,
      })),
    [count, origin]
  );

  useFrame((state) => {
    if (!ref.current || phase !== "hRelease" && phase !== "electronTransfer" && phase !== "regenerate" && phase !== "complete") return;
    const t = state.clock.elapsedTime;
    seeds.forEach((s, i) => {
      dummy.position.set(s.ox, s.oy + ((t * s.speed) % 2.2), s.oz);
      dummy.scale.setScalar(0.08);
      dummy.updateMatrix();
      ref.current!.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });

  if (phase !== "hRelease" && phase !== "electronTransfer" && phase !== "regenerate" && phase !== "complete") {
    return null;
  }

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.12, 8, 8]} />
      <meshStandardMaterial
        color="#fef08a"
        emissive="#fde047"
        emissiveIntensity={1.5}
      />
    </instancedMesh>
  );
}

function CinematicCamera({
  phase,
  splitProgress,
  electronProgress,
}: {
  phase: PhotolysisPhase;
  splitProgress: number;
  electronProgress: number;
}) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 0.2, 0));
  const desiredPos = useRef(new THREE.Vector3(0, 1.8, 7.5));
  const shake = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    const burstShake =
      splitProgress > 0.05 && splitProgress < 0.75
        ? Math.sin(splitProgress * Math.PI) * 0.12
        : 0;
    if (burstShake > 0) {
      const t = state.clock.elapsedTime * 42;
      shake.current.set(
        (Math.sin(t) * 0.04 + Math.sin(t * 1.7) * 0.02) * burstShake,
        (Math.cos(t * 1.3) * 0.03) * burstShake,
        0
      );
    } else {
      shake.current.set(0, 0, 0);
    }

    if (phase === "oecFocus" || phase === "waterBind" || phase === "split") {
      desiredPos.current.set(2.2, 1.2, 5.5);
      target.current.set(0.8, 0, 0);
    } else if (phase === "electronTransfer" || phase === "regenerate") {
      desiredPos.current.set(-0.35, 1.25, 6.5);
      target.current.set(-1.0, 0.1, 0);
    } else if (electronProgress > 0.08) {
      desiredPos.current.set(0.6, 1.3, 6);
      target.current.set(0.2, 0.1, 0);
    } else if (phase === "enter") {
      desiredPos.current.set(0, 2.2, 9.5);
      target.current.set(0, 0, 0);
    } else {
      desiredPos.current.set(0, 1.6, 7.8);
      target.current.set(0, 0.1, 0);
    }
    camera.position.lerp(desiredPos.current, 1 - Math.exp(-2.5 * delta));
    camera.position.add(shake.current);
    camera.lookAt(target.current);
  });

  return null;
}

export interface PhotolysisSceneProps {
  phase: PhotolysisPhase;
  sequenceMs: number;
  onHoverTarget: (id: PhotolysisTooltipId | null) => void;
  onOecClick?: () => void;
  oecInfoOpen?: boolean;
}

export default function PhotolysisScene({
  phase,
  sequenceMs,
  onHoverTarget,
  onOecClick,
  oecInfoOpen = false,
}: PhotolysisSceneProps) {
  const [userOrbiting, setUserOrbiting] = useState(false);

  const splitProgress = photolysisSplitProgress(sequenceMs, phase);
  const bindTension = photolysisBindTension(sequenceMs, phase);
  const waterApproach = photolysisWaterApproach(sequenceMs, phase);
  const electronProgress = photolysisElectronToP680(
    sequenceMs,
    phase,
    splitProgress
  );

  const showWater =
    phase === "waterBind" ||
    phase === "split" ||
    phase === "o2Release" ||
    phase === "hRelease";
  const showO2 =
    splitProgress > 0.62 ||
    phase === "o2Release" ||
    phase === "hRelease" ||
    phase === "electronTransfer" ||
    phase === "regenerate" ||
    phase === "complete";
  const o2Fade = splitProgress > 0.62 ? Math.min(1, (splitProgress - 0.62) / 0.25) : 0;
  const o2Drift =
    phase === "complete" ? 1.8 : phase === "regenerate" ? 1.2 : 0.6;
  const oecActive =
    phase === "oecFocus" ||
    phase === "waterBind" ||
    phase === "split" ||
    phase === "o2Release";
  const regenerated =
    phase === "regenerate" || phase === "complete";
  const highlightNeed = phase === "need" || phase === "enter";

  const showWaterReaction =
    showWater && (waterApproach > 0.12 || splitProgress > 0);

  return (
    <>
      <color attach="background" args={["#030f0c"]} />
      <fog attach="fog" args={["#030f0c", 6, 20]} />
      <ambientLight intensity={0.25} />
      <pointLight position={[4, 5, 4]} intensity={2.2} color="#4ade80" />
      <pointLight position={[-5, 2, 3]} intensity={1.4} color="#38bdf8" />
      <pointLight position={[0, -2, 2]} intensity={0.6} color="#14b8a6" />

      <Sparkles count={80} scale={12} size={1.2} speed={0.2} opacity={0.35} color="#4ade80" />

      <CinematicCamera
        phase={phase}
        splitProgress={splitProgress}
        electronProgress={electronProgress}
      />

      <OrbitControls
        enablePan={false}
        minDistance={4.5}
        maxDistance={14}
        maxPolarAngle={Math.PI / 1.85}
        onStart={() => setUserOrbiting(true)}
        onEnd={() => setUserOrbiting(false)}
        autoRotate={!userOrbiting && phase !== "complete"}
        autoRotateSpeed={0.35}
      />

      {/* Thylakoid membrane plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.35, 0]}>
        <planeGeometry args={[14, 10]} />
        <meshStandardMaterial
          color="#052e1a"
          emissive="#064e3b"
          emissiveIntensity={0.15}
          roughness={0.85}
          metalness={0.1}
          transparent
          opacity={0.7}
        />
      </mesh>

      <P680Center
        regenerated={regenerated}
        highlightNeed={highlightNeed}
        electronArrival={electronProgress}
        onHover={onHoverTarget}
      />

      <OxygenEvolvingComplexModel
        active={oecActive}
        catalyticIntensity={Math.max(bindTension, splitProgress)}
        splitProgress={splitProgress}
        onOecClick={onOecClick}
        oecInfoOpen={oecInfoOpen}
      >
        {showWaterReaction && (
          <WaterPhotolysisCluster
            splitProgress={splitProgress}
            bindTension={bindTension}
            approachT={waterApproach}
            visible
            onHover={onHoverTarget}
          />
        )}
      </OxygenEvolvingComplexModel>

      <O2Molecule
        position={[
          OEC_ORIGIN[0] + 0.55 + o2Fade * 0.3,
          OEC_ORIGIN[1] + 0.55 + o2Fade * 0.5,
          OEC_ORIGIN[2] + 0.25,
        ]}
        visible={showO2}
        opacity={o2Fade}
        drift={o2Drift * o2Fade}
        onHover={onHoverTarget}
      />

      <ProtonParticles count={12} phase={phase} origin={OEC_ORIGIN} />

      <PhotolysisElectronPath
        progress={electronProgress}
        visible={electronProgress > 0.03}
        onHover={onHoverTarget}
      />
    </>
  );
}
