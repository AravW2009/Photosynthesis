"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { ChevronRight, RotateCcw, X } from "lucide-react";
import dynamic from "next/dynamic";
import {
  CALVIN_BODY,
  CALVIN_PHASE_TIMINGS,
  CALVIN_SUMMARY,
  CALVIN_TITLE,
  calvinCaption,
  calvinPhaseAtTime,
  calvinSegmentT,
  type CalvinPhase,
} from "@/lib/calvinStage";

const CalvinFixationCanvas = dynamic(
  () => import("@/components/calvin/CalvinFixationCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="calvin-fixation-canvas absolute inset-0 z-[3] flex items-center justify-center bg-[#061910]">
        <p className="text-sm text-emerald-200/60">Loading 3D scene…</p>
      </div>
    ),
  }
);

const CalvinReductionCanvas = dynamic(
  () => import("@/components/calvin/CalvinReductionCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="calvin-fixation-canvas absolute inset-0 z-[3] flex items-center justify-center bg-[#061910]">
        <p className="text-sm text-emerald-200/60">Loading 3D scene…</p>
      </div>
    ),
  }
);

const CalvinRegenerationCanvas = dynamic(
  () => import("@/components/calvin/CalvinRegenerationCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="calvin-fixation-canvas absolute inset-0 z-[3] flex items-center justify-center bg-[#061910]">
        <p className="text-sm text-emerald-200/60">Loading 3D scene…</p>
      </div>
    ),
  }
);
import { closeCalvinStage } from "@/lib/journeyScroll";
import { STROMA_LEAF_FOCAL } from "@/lib/stromaDiagramLayout";
import { calvinReductionCaption3d } from "@/lib/calvinReduction3d";
import { calvinRegenerationCaption3d, REGENERATION_STAGE3 } from "@/lib/calvinRegeneration3d";

type SceneStage = "stage1" | "stage2" | "stage3";

const STAGE2_END = 19600;
const STAGE3 = REGENERATION_STAGE3;

export default function CalvinStageModal({ open }: { open: boolean }) {
  const [mounted, setMounted] = useState(false);
  const [sceneStage, setSceneStage] = useState<SceneStage>("stage1");
  const [phase, setPhase] = useState<CalvinPhase>("idle");
  const [stage1Ms, setStage1Ms] = useState(0);
  const [stage2Ms, setStage2Ms] = useState(0);
  const [stage3Ms, setStage3Ms] = useState(0);
  const [runKey, setRunKey] = useState(0);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    void import("@/components/calvin/CalvinFixationCanvas");
    void import("@/components/calvin/CalvinReductionCanvas");
    void import("@/components/calvin/CalvinRegenerationCanvas");
  }, [open]);

  useEffect(() => {
    if (!open) {
      setSceneStage("stage1");
      setPhase("idle");
      setStage1Ms(0);
      setStage2Ms(0);
      setStage3Ms(0);
      return;
    }
    document.body.classList.add("calvin-active");
    return () => document.body.classList.remove("calvin-active");
  }, [open]);

  useEffect(() => {
    if (!open || sceneStage !== "stage1") return;
    const start = performance.now();
    let frame = 0;
    const tick = () => {
      const ms = performance.now() - start;
      setStage1Ms(ms);
      setPhase(calvinPhaseAtTime(ms));
      if (ms < CALVIN_PHASE_TIMINGS.complete + 1500) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [open, sceneStage, runKey]);

  useEffect(() => {
    if (!open || sceneStage !== "stage2") return;
    const start = performance.now();
    let frame = 0;
    const tick = () => {
      const ms = performance.now() - start;
      setStage2Ms(ms);
      if (ms < STAGE2_END + 2200) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [open, sceneStage, runKey]);

  useEffect(() => {
    if (!open || sceneStage !== "stage3") return;
    const start = performance.now();
    let frame = 0;
    const tick = () => {
      const ms = performance.now() - start;
      setStage3Ms(ms);
      if (ms < STAGE3.summary + 2400) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [open, sceneStage, runKey]);

  const stage1Done = phase === "complete" || stage1Ms >= CALVIN_PHASE_TIMINGS.complete;
  const stage2Done = stage2Ms >= STAGE2_END;
  const stage3Done = stage3Ms >= STAGE3.summary;

  const s2Summary = calvinSegmentT(stage2Ms, 17600, STAGE2_END);

  const s3Summary = calvinSegmentT(stage3Ms, STAGE3.reset, STAGE3.summary);

  const replayCurrentStage = () => {
    setRunKey((k) => k + 1);
    if (sceneStage === "stage1") {
      setStage1Ms(0);
      setPhase("idle");
      return;
    }
    if (sceneStage === "stage2") {
      setStage2Ms(0);
      return;
    }
    setStage3Ms(0);
  };

  const restartCycle = () => {
    setSceneStage("stage1");
    setRunKey((k) => k + 1);
    setStage1Ms(0);
    setStage2Ms(0);
    setStage3Ms(0);
    setPhase("idle");
  };

  const nextStage = () => {
    if (sceneStage === "stage1") {
      if (!stage1Done) return;
      setSceneStage("stage2");
      setRunKey((k) => k + 1);
      setStage2Ms(0);
      return;
    }
    if (sceneStage === "stage2") {
      if (!stage2Done) return;
      setSceneStage("stage3");
      setRunKey((k) => k + 1);
      setStage3Ms(0);
      return;
    }
    restartCycle();
  };

  const stageTitle =
    sceneStage === "stage1"
      ? CALVIN_TITLE
      : sceneStage === "stage2"
        ? "Calvin Cycle — Reduction"
        : "Calvin Cycle — Regeneration of RuBP";
  const stageSub =
    sceneStage === "stage1"
      ? "Calvin cycle · Stage 1 · Carbon fixation"
      : sceneStage === "stage2"
        ? "Calvin cycle · Stage 2 · Reduction"
        : "Calvin cycle · Stage 3 · Regeneration";

  if (!mounted || !open) return null;

  return createPortal(
    <motion.div className="calvin-immersive fixed inset-0 z-[80] flex flex-col overflow-hidden" role="dialog" aria-modal="true">
      <div className="calvin-immersive-backdrop absolute inset-0" />
      <motion.div
        className="calvin-immersive-frame relative z-10 flex min-h-0 flex-1 flex-col"
        style={{ transformOrigin: `${STROMA_LEAF_FOCAL.cx}% ${STROMA_LEAF_FOCAL.cy}%` }}
      >
        <div className="calvin-immersive-header relative z-20 shrink-0 border-b border-fuchsia-400/20 px-4 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 pr-10">
              <p className="calvin-header-eyebrow">{stageSub}</p>
              <h2 className="calvin-header-title">{stageTitle}</h2>
              <p className="calvin-header-body mt-1.5 hidden max-w-2xl sm:block">
                {sceneStage === "stage1"
                  ? CALVIN_BODY
                  : sceneStage === "stage2"
                    ? "ATP and NADPH from light-dependent reactions reduce 3-PGA into G3P."
                    : "Five G3P molecules are recycled, ATP powers rearrangement, and RuBP is regenerated."}
              </p>
            </div>
            <button
              type="button"
              onClick={closeCalvinStage}
              className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/30 p-1.5 text-fuchsia-100/80 transition hover:border-fuchsia-400/40 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="calvin-immersive-stage relative min-h-0 flex-1">
          <div className="calvin-stage-vignette pointer-events-none absolute inset-0 z-[5]" />
          <div className="calvin-stage-aurora pointer-events-none absolute inset-0 z-[1]" />

          {sceneStage === "stage1" ? (
            <CalvinFixationCanvas sequenceMs={stage1Ms} phase={phase} />
          ) : sceneStage === "stage2" ? (
            <CalvinReductionCanvas sequenceMs={stage2Ms} />
          ) : (
            <CalvinRegenerationCanvas sequenceMs={stage3Ms} />
          )}

          <p
            className={`calvin-caption pointer-events-none absolute bottom-24 left-1/2 z-20 max-w-xl -translate-x-1/2 sm:bottom-10 ${
              sceneStage === "stage1" && phase === "complete"
                ? "calvin-caption--complete"
                : "calvin-caption--stage2"
            }`}
          >
            {sceneStage === "stage1"
              ? calvinCaption(phase) || CALVIN_SUMMARY
              : sceneStage === "stage2"
                ? calvinReductionCaption3d(stage2Ms)
                : calvinRegenerationCaption3d(stage3Ms)}
          </p>

          {sceneStage === "stage2" && stage2Done && (
            <motion.div
              className="calvin-summary-card pointer-events-none absolute right-4 top-3 z-20 w-[min(92vw,25rem)] rounded-xl px-4 py-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: s2Summary + 0.25, y: 0 }}
            >
              <h3 className="calvin-summary-title">Reduction</h3>
              <p>ATP adds phosphate energy to 3-PGA.</p>
              <p>NADPH donates electrons, reducing the molecules.</p>
              <p>3-PGA becomes G3P, a high-energy 3-carbon sugar.</p>
              <p>For every 3 CO₂ molecules, 6 G3P form: 1 exits, 5 stay in the cycle.</p>
            </motion.div>
          )}

          {sceneStage === "stage3" && stage3Done && (
            <motion.div
              className="calvin-summary-card pointer-events-none absolute right-4 top-3 z-20 w-[min(92vw,25rem)] rounded-xl px-4 py-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: s3Summary + 0.25, y: 0 }}
            >
              <h3 className="calvin-summary-title">Regeneration of RuBP</h3>
              <p>5 remaining G3P molecules are rearranged.</p>
              <p>ATP is used to power the regeneration process.</p>
              <p>15 total carbons are reorganized into 3 RuBP molecules.</p>
              <p>The cycle is reset and ready to begin again.</p>
            </motion.div>
          )}
        </div>

        <div className="calvin-immersive-footer relative z-20 flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-fuchsia-400/20 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={sceneStage === "stage3" ? () => setStage3Ms(0) : replayCurrentStage}
            className="calvin-btn-secondary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {sceneStage === "stage1" ? "Replay" : sceneStage === "stage2" ? "Replay Stage 2" : "Replay Stage 3"}
          </button>

          {sceneStage === "stage3" ? (
            <button
              type="button"
              onClick={restartCycle}
              className="calvin-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              Restart Calvin Cycle
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={nextStage}
              disabled={sceneStage === "stage1" ? !stage1Done : !stage2Done}
              className="calvin-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-40"
            >
              Next Stage
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

