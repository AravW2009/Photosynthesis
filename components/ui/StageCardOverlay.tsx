"use client";

import {
  photosynthesisSections,
  PLANNED_STAGE_TOTAL,
} from "@/data/photosynthesisSections";
import InfoCard from "./InfoCard";

interface StageCardOverlayProps {
  activeIndex: number;
  visible: boolean;
  opacity?: number;
  onZoomIntoLeaf?: () => void;
  showZoomAction?: boolean;
  onZoomIntoChloroplast?: () => void;
  showChloroplastAction?: boolean;
  onZoomIntoThylakoid?: () => void;
  showThylakoidAction?: boolean;
}

export default function StageCardOverlay({
  activeIndex,
  visible,
  opacity = 1,
  onZoomIntoLeaf,
  showZoomAction = false,
  onZoomIntoChloroplast,
  showChloroplastAction = false,
  onZoomIntoThylakoid,
  showThylakoidAction = false,
}: StageCardOverlayProps) {
  const section = photosynthesisSections[activeIndex];

  if (!section) return null;

  const card = (
    <div className="pointer-events-auto space-y-4">
      <InfoCard
        title={section.title}
        description={section.description}
        stageNumber={activeIndex + 1}
        totalStages={PLANNED_STAGE_TOTAL}
      />
      {showZoomAction && onZoomIntoLeaf && (
        <button
          type="button"
          onClick={onZoomIntoLeaf}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-4 py-2.5 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/20"
        >
          Zoom into leaf
        </button>
      )}
      {showChloroplastAction && onZoomIntoChloroplast && (
        <button
          type="button"
          onClick={onZoomIntoChloroplast}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-4 py-2.5 text-sm font-semibold text-amber-100 transition hover:bg-amber-400/18"
        >
          Zoom into chloroplast
        </button>
      )}
      {showThylakoidAction && onZoomIntoThylakoid && (
        <button
          type="button"
          onClick={onZoomIntoThylakoid}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-4 py-2.5 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-500/18"
        >
          Zoom into thylakoid
        </button>
      )}
    </div>
  );

  return (
    <>
      <div
        className="pointer-events-none absolute inset-0 z-20 hidden md:block"
        aria-live="polite"
        style={{ opacity }}
      >
        <div className="absolute right-[5vw] top-1/2 w-full max-w-[min(500px,calc(100vw-5vw-4.5rem))] -translate-y-1/2">
          {visible ? card : null}
        </div>
      </div>

      <div
        className="pointer-events-none absolute inset-x-0 bottom-[4.5rem] z-20 px-4 md:hidden"
        aria-live="polite"
        style={{ opacity }}
      >
        {visible ? <div className="mx-auto w-full max-w-md">{card}</div> : null}
      </div>
    </>
  );
}
