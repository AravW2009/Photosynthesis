"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { CHLOROPLAST_LOOK_AT } from "@/lib/chloroplastModel";
import {
  chloroplastOrbitStore,
  isChloroplastOrbitEnabled,
} from "@/lib/chloroplastOrbit";
import { progressStore } from "@/lib/progressStore";

const target = new THREE.Vector3(...CHLOROPLAST_LOOK_AT);

export default function ChloroplastOrbitControls() {
  const { camera, gl } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const wasActive = useRef(false);
  const hasSynced = useRef(false);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.PAN,
    };
  }, []);

  useFrame(() => {
    const active = isChloroplastOrbitEnabled(
      progressStore.chloroplastFocus,
      progressStore.thylakoidFocus,
      progressStore.stromaFocus,
      progressStore.zoom
    );
    const controls = controlsRef.current;
    if (controls) {
      controls.enabled = active;
    }

    if (!active) {
      if (wasActive.current) {
        gl.domElement.style.touchAction = "pan-y";
        wasActive.current = false;
      }
      hasSynced.current = false;
      return;
    }

    if (!wasActive.current) {
      gl.domElement.style.touchAction = "none";
      wasActive.current = true;
    }

    if (controls) {
      // Only do an initial sync when entering orbit-mode.
      // During pan/rotate, OrbitControls must be allowed to update its own target.
      if (!hasSynced.current) {
        controls.target.copy(target);
        hasSynced.current = true;
      }
      controls.update();
    }
  });

  useEffect(() => {
    gl.domElement.style.touchAction = "pan-y";
    return () => {
      gl.domElement.style.touchAction = "pan-y";
      chloroplastOrbitStore.setUserOrbiting(false);
    };
  }, [gl]);

  const syncControlsToCamera = () => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.target.copy(target);
    controls.update();
  };

  return (
    <OrbitControls
      ref={controlsRef}
      target={target}
      enabled={false}
      enablePan
      enableRotate
      enableZoom={false}
      enableDamping={false}
      panSpeed={1.1}
      rotateSpeed={0.85}
      minDistance={3.1}
      maxDistance={5.6}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI / 1.65}
      onStart={() => {
        syncControlsToCamera();
        chloroplastOrbitStore.setUserOrbiting(true);
      }}
      onEnd={() => chloroplastOrbitStore.setUserOrbiting(false)}
      mouseButtons={{
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      }}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.PAN,
      }}
    />
  );
}
