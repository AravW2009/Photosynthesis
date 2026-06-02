"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import {
  PHOTOLYSIS_BODY,
  PHOTOLYSIS_LABELS,
  PHOTOLYSIS_PHASE_TIMINGS,
  PHOTOLYSIS_TITLE,
  PHOTOLYSIS_TOOLTIPS,
  photolysisPhaseAtTime,
  type PhotolysisPhase,
  type PhotolysisTooltipId,
} from "@/lib/photolysisStage";
import { closePhotolysisStage, goToNextFromPhotolysis } from "@/lib/journeyScroll";
import { useJourneyProgress } from "@/lib/useJourneyProgress";
import { PLANNED_STAGE_TOTAL } from "@/data/photosynthesisSections";
import OECInfoModal from "@/components/stage5/OECInfoModal";

const PhotolysisCanvas = dynamic(
  () => import("@/components/stage5/PhotolysisCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#030f0c]">
        <p className="text-sm text-emerald-200/60">Loading 3D scene…</p>
      </div>
    ),
  }
);

function phaseCaption(phase: PhotolysisPhase): string {
  switch (phase) {
    case "need":
      return PHOTOLYSIS_LABELS.needElectron;
    case "o2Release":
      return PHOTOLYSIS_LABELS.oxygenReleased;
    case "hRelease":
      return PHOTOLYSIS_LABELS.hPlusLumen;
    case "regenerate":
      return PHOTOLYSIS_LABELS.replacement;
    case "complete":
      return PHOTOLYSIS_LABELS.regenerated;
    case "electronTransfer":
      return PHOTOLYSIS_LABELS.electronFromWater;
    case "split":
      return PHOTOLYSIS_LABELS.waterSplitsAtOec;
    case "waterBind":
      return PHOTOLYSIS_LABELS.waterSplitProcess;
    default:
      return "";
  }
}

export default function PhotolysisStage3D() {
  const { photolysisFocus } = useJourneyProgress();
  const open = photolysisFocus > 0.05;
  const [phase, setPhase] = useState<PhotolysisPhase>("idle");
  const [sequenceMs, setSequenceMs] = useState(0);
  const [hoverId, setHoverId] = useState<PhotolysisTooltipId | null>(null);
  const [oecModalOpen, setOecModalOpen] = useState(false);
  const tooltip =
    hoverId && hoverId !== "oec" ? PHOTOLYSIS_TOOLTIPS[hoverId] : null;

  useEffect(() => {
    if (!open) {
      setPhase("idle");
      setSequenceMs(0);
      setOecModalOpen(false);
      return;
    }

    const start = performance.now();
    setPhase("enter");

    const tick = () => {
      const ms = performance.now() - start;
      setSequenceMs(ms);
      setPhase(photolysisPhaseAtTime(ms));
      if (ms < PHOTOLYSIS_PHASE_TIMINGS.complete + 1000) {
        requestAnimationFrame(tick);
      }
    };

    const id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [open]);

  const handleClose = useCallback(() => {
    closePhotolysisStage();
  }, []);

  const handleContinue = useCallback(() => {
    goToNextFromPhotolysis();
    closePhotolysisStage();
  }, []);

  const caption = phaseCaption(phase);
  const showCta = phase === "complete";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="photolysis-stage fixed inset-0 z-[50] flex flex-col bg-[#030f0c]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="photolysis-title"
        >
          <div className="relative z-10 flex shrink-0 items-start justify-between gap-3 border-b border-emerald-400/15 bg-[#030f0c]/80 px-4 py-3 backdrop-blur-md sm:px-6">
            <div className="min-w-0 pr-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-400/85">
                Stage 5 of {PLANNED_STAGE_TOTAL}
              </p>
              <h2 id="photolysis-title" className="text-lg font-bold text-white sm:text-xl">
                {PHOTOLYSIS_TITLE}
              </h2>
              <p className="mt-1 hidden max-w-2xl text-sm leading-relaxed text-emerald-100/75 sm:block">
                {PHOTOLYSIS_BODY}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/30 p-1.5 text-emerald-100/80 transition hover:border-emerald-400/40 hover:text-white"
              aria-label="Close photolysis view"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="relative min-h-0 flex-1">
            <PhotolysisCanvas
              phase={phase}
              sequenceMs={sequenceMs}
              onHoverTarget={setHoverId}
              onOecClick={() => setOecModalOpen(true)}
              oecInfoOpen={oecModalOpen}
            />

            <OECInfoModal open={oecModalOpen} onClose={() => setOecModalOpen(false)} />

            <AnimatePresence>
              {caption && (
                <motion.p
                  key={caption}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute bottom-28 left-1/2 z-20 max-w-lg -translate-x-1/2 rounded-xl border border-emerald-400/25 bg-black/55 px-4 py-2.5 text-center text-xs font-medium leading-relaxed text-emerald-50/95 backdrop-blur-sm sm:text-sm md:bottom-8"
                >
                  {caption}
                </motion.p>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {tooltip && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="glass-card pointer-events-none absolute left-4 top-4 z-20 max-w-xs px-3 py-2 md:left-auto md:right-[min(28%,320px)] md:top-20"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300/90">
                    {tooltip.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-50/85">
                    {tooltip.body}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative z-10 flex shrink-0 flex-col gap-2 border-t border-emerald-400/15 bg-[#030f0c]/85 px-4 py-3 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-emerald-200/55 sm:hidden">{PHOTOLYSIS_BODY}</p>
            <p className="hidden text-xs text-emerald-200/50 sm:block">
              Drag to orbit · Click Mn₄CaO₅ for details · Hover other structures
            </p>
            <AnimatePresence>
              {showCta && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  onClick={handleContinue}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-amber-400/45 bg-amber-400/15 px-5 py-2.5 text-sm font-semibold text-amber-100 transition hover:bg-amber-400/25"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
