"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useScrollState } from "@/lib/scrollContext";
import { buildPhotonRaySeeds } from "@/lib/scenePaths";
import InteractivePhotonParticles from "./InteractivePhotonParticles";

interface PhotonStreamProps {
  active?: number;
  interactive?: boolean;
  onPhotonClick?: () => void;
}

export default function PhotonStream({
  active = 1,
  interactive = false,
  onPhotonClick,
}: PhotonStreamProps) {
  const { isMobile, progress } = useScrollState();
  const rayCount = isMobile ? 4 : 5;
  const particlesPerRay = isMobile ? 3 : 4;

  const rays = useMemo(
    () => buildPhotonRaySeeds(rayCount, particlesPerRay),
    [rayCount, particlesPerRay]
  );

  const totalParticles = rayCount * particlesPerRay;
  const particleMeta = useMemo(() => {
    const meta: { rayIndex: number; speed: number; phase: number }[] = [];
    rays.forEach((ray, ri) => {
      for (let s = 0; s < ray.particleCount; s++) {
        meta.push({
          rayIndex: ri,
          speed: ray.speed,
          phase: ray.phase + (s / ray.particleCount) * 0.75,
        });
      }
    });
    return meta;
  }, [rays]);

  const metaRef = useRef(particleMeta);
  metaRef.current = particleMeta;
  const raysRef = useRef(rays);
  raysRef.current = rays;

  const updateInstances = useMemo(
    () =>
      (
        dummy: THREE.Object3D,
        temp: THREE.Vector3,
        i: number,
        t: number,
        act: number
      ) => {
        const boost =
          progress < 0.55 ? 1 : Math.max(0.35, 1 - (progress - 0.55) * 2);
        const p = metaRef.current[i];
        const ray = raysRef.current[p.rayIndex];
        const u = Math.min(0.99, (p.phase + t * p.speed) % 1);
        ray.curve.getPointAt(Math.max(0, u), temp);
        dummy.position.copy(temp);
        const atSun = u < 0.12;
        const pulse = 0.75 + Math.sin(t * 5 + i) * 0.1;
        dummy.scale.setScalar(
          0.016 * act * boost * pulse * (atSun ? 1.2 : 1)
        );
      },
    [progress]
  );

  if (active < 0.02) return null;

  return (
    <group>
      <InteractivePhotonParticles
        count={totalParticles}
        interactive={interactive}
        active={active}
        onPhotonClick={onPhotonClick}
        updateInstances={updateInstances}
        color="#fde047"
        opacity={0.9}
      />
    </group>
  );
}
