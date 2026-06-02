"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { closeStromaStage } from "@/lib/journeyScroll";
import {
  focalZoomTransform,
  layerOpacities,
  STROMA_LEAF_ZOOM,
} from "@/lib/journeyProgress";
import { progressStore } from "@/lib/progressStore";
import { STROMA_LEAF_FOCAL } from "@/lib/stromaDiagramLayout";
import { STROMA_STAGE_BODY, STROMA_STAGE_FORMULA } from "@/lib/stromaStage";
import StromaDiagram2D from "@/components/ui/StromaDiagram2D";

export default function StromaStageView() {
  const rootRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [reveal, setReveal] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    const inner = innerRef.current;
    if (!root || !inner) return;

    const sync = () => {
      const z = progressStore.zoom;
      const chloro = progressStore.chloroplastFocus;
      const thyla = progressStore.thylakoidFocus;
      const stroma = progressStore.stromaFocus;
      const calvin = progressStore.calvinFocus;
      const layers = layerOpacities(z, chloro, thyla, stroma);
      const calvinOpen = calvin > 0.05;
      const stromaVisible = calvinOpen ? 0 : layers.stroma;

      setReveal(calvinOpen ? 0 : layers.stromaReveal);
      root.style.opacity = String(stromaVisible);
      root.style.visibility = calvinOpen || stromaVisible <= 0.02 ? "hidden" : "visible";
      root.style.pointerEvents =
        layers.stroma > 0.12 && !calvinOpen ? "auto" : "none";
      root.dataset.calvinHidden = calvinOpen ? "1" : "0";
      root.dataset.stromaBloom = layers.stromaReveal > 0.5 ? "1" : "0";

      const leafT = Math.max(0, Math.min(1, (stroma - 0.38) / 0.62));
      const dive = focalZoomTransform(
        STROMA_LEAF_FOCAL,
        leafT,
        STROMA_LEAF_ZOOM
      );
      const scale = 0.62 + (dive.scale - 1) * 0.38;
      inner.style.transformOrigin = `${dive.originX}% ${dive.originY}%`;
      inner.style.transform = `scale(${scale})`;
    };

    sync();
    return progressStore.subscribe(sync);
  }, []);

  return (
    <div
      ref={rootRef}
      className="journey-stroma-layer pointer-events-none absolute inset-0 z-[19] opacity-0"
      aria-label="Leaf mesophyll cross-section — stroma"
    >
      <div className="stroma-immersive relative h-full w-full overflow-hidden bg-[#020806]">
        <div className="stroma-fx-grid pointer-events-none absolute inset-0" aria-hidden />
        <div className="stroma-fx-scan pointer-events-none absolute inset-0" aria-hidden />
        <div className="stroma-fx-vignette pointer-events-none absolute inset-0" aria-hidden />

        <div
          ref={innerRef}
          className="stroma-2d-canvas absolute inset-0 flex items-center justify-center will-change-transform"
          style={{
            opacity: Math.min(1, Math.max(0, (reveal - 0.32) / 0.68)),
          }}
        >
          <StromaDiagram2D reveal={reveal} />
        </div>

        <div
          className="stroma-hud-corner pointer-events-none absolute left-4 top-4 z-20 max-w-[min(92vw,22rem)] sm:left-6 sm:top-6"
          style={{ opacity: Math.min(1, reveal * 1.4) }}
        >
          <button
            type="button"
            onClick={() => closeStromaStage()}
            className="stroma-hud-btn pointer-events-auto mb-4 flex items-center gap-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to thylakoid
          </button>

          <div className="stroma-hud-panel px-4 py-3.5">
            <p className="stroma-stage-badge mb-2 inline-block rounded-full border border-cyan-400/40 bg-cyan-400/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-cyan-200/95">
              Stage 5
            </p>
            <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              Stroma
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-emerald-100/75 sm:text-sm">
              {STROMA_STAGE_BODY}
            </p>
          </div>
        </div>

        <div
          className="stroma-hud-formula pointer-events-none absolute bottom-0 left-0 right-0 z-20 flex justify-center px-4 pb-6 sm:pb-8"
          style={{ opacity: Math.min(1, (reveal - 0.25) * 1.5) }}
        >
          <p className="stroma-hud-formula-text font-mono text-xs font-semibold sm:text-sm">
            {STROMA_STAGE_FORMULA}
          </p>
        </div>
      </div>
    </div>
  );
}
