"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { progressStore } from "@/lib/progressStore";
import { useScrollState } from "@/lib/scrollContext";
import { SUN_POSITION, buildPhotonRaySeeds } from "@/lib/scenePaths";
import InteractivePhotonParticles from "./InteractivePhotonParticles";

interface LightParticlesProps {
  interactive?: boolean;
  onPhotonClick?: () => void;
}

export default function LightParticles({
  interactive = false,
  onPhotonClick,
}: LightParticlesProps) {
  const { isMobile } = useScrollState();
  const activeRef = useRef(1);

  useFrame(() => {
    const progress = progressStore.zoom;
    activeRef.current =
      progress < 0.55 ? 1 : Math.max(0, 1 - (progress - 0.55) * 2.5);
  });
  const rayCount = isMobile ? 3 : 4;
  const rays = useMemo(
    () => buildPhotonRaySeeds(rayCount, 1),
    [rayCount]
  );

  const seeds = useMemo(
    () =>
      rays.map((ray, i) => ({
        curve: ray.curve,
        speed: ray.speed * 0.9,
        phase: ray.phase + i * 0.15,
      })),
    [rays]
  );

  const seedsRef = useRef(seeds);
  seedsRef.current = seeds;

  const updateInstances = useMemo(
    () =>
      (
        dummy: THREE.Object3D,
        temp: THREE.Vector3,
        i: number,
        t: number,
        act: number
      ) => {
        void act;
        const strength = activeRef.current;
        const s = seedsRef.current[i];
        const u = Math.min(0.98, (s.phase + t * s.speed) % 1);
        const leafFade =
          u > 0.84 ? Math.max(0, 1 - (u - 0.84) / 0.12) : 1;
        s.curve.getPointAt(Math.max(0, u), temp);
        temp.add(SUN_POSITION);
        dummy.position.copy(temp);
        dummy.scale.setScalar(
          (0.012 + (i % 2) * 0.004) * strength * leafFade
        );
      },
    []
  );

  if (progressStore.zoom > 0.42) return null;

  return (
    <InteractivePhotonParticles
      count={seeds.length}
      interactive={interactive}
      getActive={() => activeRef.current}
      onPhotonClick={onPhotonClick}
      updateInstances={updateInstances}
      color="#fef08a"
      opacity={0.55}
    />
  );
}
