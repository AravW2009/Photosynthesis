"use client";

import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getCameraAtProgress } from "@/lib/cameraPath";
import { progressStore } from "@/lib/progressStore";
import { useScrollState } from "@/lib/scrollContext";

const desiredPos = new THREE.Vector3();
const desiredTarget = new THREE.Vector3();
const lastProgress = { value: 0 };

export default function ScrollCameraController() {
  const { camera } = useThree();
  const { isMobile } = useScrollState();

  useFrame((_, delta) => {
    const progress = progressStore.zoom;
    const { position, target, fov } = getCameraAtProgress(progress, isMobile);
    const scrollSpeed = Math.abs(progress - lastProgress.value) / Math.max(delta, 0.001);
    lastProgress.value = progress;

    desiredPos.copy(position);
    desiredTarget.copy(target);

    if (camera instanceof THREE.PerspectiveCamera) {
      if (scrollSpeed > 0.35) {
        camera.fov = fov;
      } else {
        camera.fov = THREE.MathUtils.damp(camera.fov, fov, 12, delta);
      }
      camera.updateProjectionMatrix();
    }

    if (scrollSpeed > 0.35) {
      camera.position.copy(desiredPos);
      camera.lookAt(desiredTarget);
    } else {
      const follow = 1 - Math.exp(-36 * delta);
      camera.position.lerp(desiredPos, follow);
      camera.lookAt(desiredTarget);
    }
  });

  return null;
}
