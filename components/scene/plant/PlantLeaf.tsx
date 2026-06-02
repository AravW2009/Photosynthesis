"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Group, MeshStandardMaterial } from "three";
import { useScrollState } from "@/lib/scrollContext";
import {
  getHeroLeafGeometry,
  getSharedLeafGeometry,
  leafColor,
  leafVeinColor,
} from "./createLeafGeometry";

interface PlantLeafProps {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  lightness: number;
  isHero?: boolean;
  /** Center canopy fill — shared leaf shape, muted color, subtle vein */
  variant?: "default" | "canopy";
  opacity?: number;
  swayPhase?: number;
  photonGlow?: number;
}

export default function PlantLeaf({
  position,
  rotation,
  scale,
  lightness,
  isHero = false,
  variant = "default",
  opacity = 1,
  swayPhase = 0,
  photonGlow = 1,
}: PlantLeafProps) {
  const isCanopy = variant === "canopy";
  const group = useRef<Group>(null);
  const leafMat = useRef<MeshStandardMaterial>(null);
  const veinMat = useRef<MeshStandardMaterial>(null);
  const glowMesh = useRef<THREE.Mesh>(null);
  const glowLevel = useRef(0);
  const geometry = useMemo(() => {
    if (isHero) return getHeroLeafGeometry();
    return getSharedLeafGeometry();
  }, [isHero]);
  const color = useMemo(
    () => (isCanopy ? new THREE.Color("#2a5c32") : leafColor(lightness)),
    [isCanopy, lightness]
  );
  const veinColor = useMemo(() => leafVeinColor(lightness), [lightness]);
  const baseRot = useMemo(() => new THREE.Euler(...rotation), [rotation]);
  const { progress } = useScrollState();

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime + swayPhase;
    const sway = isHero ? 0.05 : 0.03;
    group.current.rotation.set(
      baseRot.x + Math.sin(t * 0.9) * sway,
      baseRot.y + Math.sin(t * 0.6 + 1) * sway * 0.45,
      baseRot.z + Math.cos(t * 0.7) * sway * 0.28
    );

    const photonActive =
      progress < 0.42 ? 1 : Math.max(0, 1 - (progress - 0.42) * 2.5);
    const targetGlow = isHero
      ? photonGlow * photonActive * (0.5 + Math.sin(t * 4.2) * 0.3)
      : 0;
    glowLevel.current = THREE.MathUtils.lerp(glowLevel.current, targetGlow, 0.12);

    if (leafMat.current) {
      const base = isCanopy ? 0.16 : isHero ? 0.24 : 0.18;
      leafMat.current.emissiveIntensity = base + glowLevel.current * 0.75;
    }
    if (veinMat.current) {
      const veinBase = isCanopy ? 0.2 : 0.35;
      veinMat.current.emissiveIntensity = veinBase + glowLevel.current * 0.55;
    }
    if (glowMesh.current) {
      const mat = glowMesh.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.14 * glowLevel.current * opacity;
      glowMesh.current.visible = isHero && glowLevel.current > 0.04;
    }
  });

  return (
    <group ref={group} position={position} scale={scale}>
      <mesh
        geometry={geometry}
        castShadow={false}
        renderOrder={isCanopy || isHero ? 0 : 1}
      >
        <meshStandardMaterial
          ref={leafMat}
          color={color}
          emissive={isCanopy ? "#142e1a" : color}
          emissiveIntensity={isCanopy ? 0.06 : isHero ? 0.24 : 0.18}
          roughness={0.32}
          metalness={0.04}
          transparent={opacity < 1}
          opacity={opacity}
          side={THREE.FrontSide}
        />
      </mesh>
      {(isHero || isCanopy) && (
        <mesh
          position={[0, 0.05, 0.042]}
          scale={[0.012, 0.78, 0.003]}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            ref={veinMat}
            color={veinColor}
            emissive={veinColor}
            emissiveIntensity={isCanopy ? 0.2 : 0.22}
            roughness={0.42}
            transparent={opacity < 1}
            opacity={opacity * 0.88}
          />
        </mesh>
      )}
      {!isHero && !isCanopy && (
        <mesh position={[0, 0.08, 0.045]} scale={[0.018, 0.82, 0.018]}>
          <cylinderGeometry args={[1, 1, 1, 6]} />
          <meshStandardMaterial
            ref={veinMat}
            color={veinColor}
            emissive={veinColor}
            emissiveIntensity={0.35}
            roughness={0.38}
            transparent={opacity < 1}
            opacity={opacity * 0.92}
          />
        </mesh>
      )}
      {isHero && (
        <mesh
          ref={glowMesh}
          visible={false}
          position={[0, 0.35, 0.08]}
          scale={[0.7, 1.1, 0.15]}
        >
          <sphereGeometry args={[0.55, 12, 12]} />
          <meshBasicMaterial
            color="#bef264"
            transparent
            opacity={0}
            toneMapped={false}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}
