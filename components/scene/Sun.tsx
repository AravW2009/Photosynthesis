"use client";



import { useRef } from "react";

import { useFrame } from "@react-three/fiber";

import type { Group, Mesh, MeshBasicMaterial, PointLight } from "three";

import { progressStore } from "@/lib/progressStore";
import { stage1TransitionVisuals } from "@/lib/stage1Transition";
import { SUN_POSITION, SUN_RADIUS } from "@/lib/scenePaths";



interface SunProps {

  photonInteractive?: boolean;

  onPhotonClick?: () => void;

}



export default function Sun(_props: SunProps) {

  const group = useRef<Group>(null);

  const coreRef = useRef<Mesh>(null);

  const haloRef = useRef<Mesh>(null);

  const light = useRef<PointLight>(null);



  useFrame(() => {
    const fade = stage1TransitionVisuals(progressStore.zoom).bundleOpacity;
    const active = fade > 0.03;

    if (group.current) group.current.visible = active;

    // Stage 1 uses the SVG sun in PhotonWaveRays — hide 3D meshes to avoid double circles.
    if (coreRef.current) coreRef.current.visible = false;
    if (haloRef.current) haloRef.current.visible = false;

    if (light.current) {
      light.current.visible = active;
      light.current.intensity = active ? 5.2 * (0.6 + fade * 0.4) : 0;
    }
  });



  return (

    <group ref={group} position={SUN_POSITION.toArray()}>

      <mesh ref={haloRef} renderOrder={8}>

        <sphereGeometry args={[SUN_RADIUS * 0.72, 32, 32]} />

        <meshBasicMaterial

          color="#fbbf24"

          transparent

          opacity={0.38}

          toneMapped={false}

          depthWrite={false}

        />

      </mesh>

      <mesh ref={coreRef} renderOrder={9}>

        <sphereGeometry args={[SUN_RADIUS * 0.34, 32, 32]} />

        <meshBasicMaterial

          color="#fde047"

          transparent

          opacity={0.95}

          toneMapped={false}

          depthWrite={false}

        />

      </mesh>

      <pointLight

        ref={light}

        position={[0, 0, 0]}

        intensity={5.2}

        color="#fde68a"

        distance={50}

        decay={2}

      />

    </group>

  );

}


