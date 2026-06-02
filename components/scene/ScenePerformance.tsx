"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { progressStore } from "@/lib/progressStore";

/** Lowers GPU cost during leaf zoom (DPR + pause render when scene is faded out). */
export default function ScenePerformance() {
  const { gl, invalidate } = useThree();
  const lastDpr = useRef(0);
  const wasActive = useRef(true);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "visible") invalidate();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [invalidate]);

  useFrame(() => {
    const z = progressStore.zoom;
    const sceneVisible = z < 0.56;
    const inZoom = z > 0.08 && z < 0.55;

    const maxDpr = inZoom ? 1 : Math.min(window.devicePixelRatio, 1.15);
    if (Math.abs(lastDpr.current - maxDpr) > 0.05) {
      lastDpr.current = maxDpr;
      gl.setPixelRatio(maxDpr);
    }

    const canvas = gl.domElement;
    if (!sceneVisible) {
      canvas.style.visibility = "hidden";
      if (wasActive.current) wasActive.current = false;
      return;
    }

    canvas.style.visibility = "visible";
    if (!wasActive.current) {
      wasActive.current = true;
      invalidate();
    }
  });

  return null;
}
