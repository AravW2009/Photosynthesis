"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useScrollState } from "@/lib/scrollContext";
import { progressStore } from "@/lib/progressStore";
import { buildPhotonRaySeeds } from "@/lib/scenePaths";
import InteractivePhotonParticles from "./InteractivePhotonParticles";

interface PhotonStreamProps {
  active?: number;
  getActive?: () => number;
  interactive?: boolean;
  onPhotonClick?: () => void;
}

export default function PhotonStream({
  active = 1,
  getActive,
  interactive = false,
  onPhotonClick,
}: PhotonStreamProps) {
  const { isMobile } = useScrollState();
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
        const zoom = progressStore.zoom;
        const boost =
          zoom < 0.55 ? 1 : Math.max(0.35, 1 - (zoom - 0.55) * 2);
        const p = metaRef.current[i];
        const ray = raysRef.current[p.rayIndex];
        const u = Math.min(0.99, (p.phase + t * p.speed) % 1);
        const leafFade =
          u > 0.84 ? Math.max(0, 1 - (u - 0.84) / 0.12) : 1;
        ray.curve.getPointAt(Math.max(0, u), temp);
        dummy.position.copy(temp);
        const atSun = u < 0.12;
        const pulse = 0.75 + Math.sin(t * 5 + i) * 0.1;
        dummy.scale.setScalar(
          0.38 * act * boost * pulse * (atSun ? 1.15 : 1) * leafFade
        );
      },
    []
  );

  const initialActive = getActive?.() ?? active;
  if (initialActive < 0.02) return null;

  return (
    <group>
      <InteractivePhotonParticles
        count={totalParticles}
        interactive={interactive}
        active={initialActive}
        getActive={getActive}
        onPhotonClick={onPhotonClick}
        updateInstances={updateInstances}
        color="#fde047"
        opacity={0.92}
      />
    </group>
  );
}
