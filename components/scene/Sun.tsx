"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, PointLight } from "three";
import { progressStore } from "@/lib/progressStore";
import { SUN_POSITION } from "@/lib/scenePaths";
import PhotonStream from "./PhotonStream";

interface SunProps {
  photonInteractive?: boolean;
  onPhotonClick?: () => void;
}

export default function Sun({
  photonInteractive = false,
  onPhotonClick,
}: SunProps) {
  const group = useRef<Group>(null);
  const light = useRef<PointLight>(null);
  const photonStrength = useRef(1);

  useFrame(() => {
    const progress = progressStore.zoom;
    const fade = Math.max(0, 1 - progress * 1.15);
    photonStrength.current = fade * Math.max(0, 1 - progress * 0.85);
    if (light.current) {
      light.current.intensity = 7 * (0.55 + fade * 0.45);
    }
  });

  return (
    <group ref={group} position={SUN_POSITION.toArray()}>
      <pointLight
        ref={light}
        position={[0, 0, 0]}
        intensity={7}
        color="#fde68a"
        distance={50}
        decay={2}
      />
      <PhotonStream
        active={photonStrength.current}
        interactive={photonInteractive && progressStore.zoom < 0.22}
        onPhotonClick={onPhotonClick}
      />
    </group>
  );
}
