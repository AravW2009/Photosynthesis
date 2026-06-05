"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { chloroplastOrbitStore } from "@/lib/chloroplastOrbit";
import { plantCellOrbitStore } from "@/lib/plantCellOrbit";
import { getLenis } from "@/lib/smoothScrollController";

/** Forward wheel events to Lenis when the canvas sits above the scroll track. */
export function useCanvasScrollPassthrough() {
  const { gl } = useThree();

  useEffect(() => {
    const canvas = gl.domElement;

    const onWheel = (event: WheelEvent) => {
      if (
        plantCellOrbitStore.userOrbiting ||
        chloroplastOrbitStore.userOrbiting
      ) {
        return;
      }

      const lenis = getLenis();
      if (!lenis) return;

      lenis.scrollTo(lenis.scroll + event.deltaY * 0.55, { immediate: true });
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
    };

    canvas.addEventListener("wheel", onWheel, { passive: false, capture: true });
    return () => canvas.removeEventListener("wheel", onWheel, true);
  }, [gl]);
}
