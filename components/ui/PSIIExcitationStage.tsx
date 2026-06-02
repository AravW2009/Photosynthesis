"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import {
  PSII_ELECTRON_POSITIONS,
  PSII_EXCITATION_BODY,
  PSII_EXCITATION_LABELS,
  PSII_OUTERMOST_RING_R,
  PSII_PHASE_TIMINGS,
  PSII_RING_RADII,
  type PsiiExcitationPhase,
} from "@/lib/psiiExcitation";

interface PSIIExcitationStageProps {
  open: boolean;
  onClose: () => void;
  /** Hook for the next journey stage (Stage 5+) */
  onGoToNextStage?: () => void;
}

function phaseAtTime(elapsed: number): PsiiExcitationPhase {
  if (elapsed >= PSII_PHASE_TIMINGS.complete) return "complete";
  if (elapsed >= PSII_PHASE_TIMINGS.transfer) return "transfer";
  if (elapsed >= PSII_PHASE_TIMINGS.excite) return "excite";
  if (elapsed >= PSII_PHASE_TIMINGS.photon) return "photon";
  if (elapsed >= PSII_PHASE_TIMINGS.zoom) return "zoom";
  return "idle";
}

function EnergyRings({
  active,
  highlightOutermost,
}: {
  active: boolean;
  highlightOutermost: boolean;
}) {
  return (
    <g className="psii-energy-rings">
      {PSII_RING_RADII.map((r, i) => {
        const isOutermost = i === PSII_RING_RADII.length - 1;
        return (
          <circle
            key={r}
            cx={0}
            cy={0}
            r={r}
            fill="none"
            stroke={
              isOutermost && highlightOutermost
                ? "rgba(125, 211, 252, 0.85)"
                : "rgba(125, 211, 252, 0.45)"
            }
            strokeWidth={isOutermost && highlightOutermost ? 0.65 : 0.5}
            className={`psii-ring${active ? " psii-ring--active" : ""}${
              isOutermost && highlightOutermost ? " psii-ring--outer-highlight" : ""
            }`}
          />
        );
      })}
    </g>
  );
}

function electronPositionForPhase(phase: PsiiExcitationPhase) {
  if (phase === "transfer" || phase === "complete") {
    return PSII_ELECTRON_POSITIONS.pheophytin;
  }
  if (phase === "photon" || phase === "excite") {
    return PSII_ELECTRON_POSITIONS.outerRingRight;
  }
  return PSII_ELECTRON_POSITIONS.ground;
}

function P680Cluster({ glowing }: { glowing: boolean }) {
  return (
    <g className={`psii-p680${glowing ? " psii-p680--glow" : ""}`}>
      <ellipse cx={-6} cy={2} rx={10} ry={14} fill="url(#p680Grad)" />
      <ellipse cx={6} cy={-2} rx={10} ry={14} fill="url(#p680Grad)" />
      <ellipse cx={0} cy={0} rx={14} ry={18} fill="none" stroke="rgba(190, 255, 140, 0.5)" strokeWidth={0.4} />
      <text y={28} textAnchor="middle" className="psii-structure-label">
        P680
      </text>
    </g>
  );
}

function PheophytinNode({ receiving }: { receiving: boolean }) {
  return (
    <g className={`psii-pheophytin${receiving ? " psii-pheophytin--active" : ""}`}>
      <ellipse cx={0} cy={0} rx={12} ry={16} fill="rgba(34, 100, 55, 0.85)" stroke="rgba(134, 255, 170, 0.55)" strokeWidth={0.45} />
      <ellipse cx={0} cy={0} rx={8} ry={11} fill="rgba(22, 80, 45, 0.6)" />
      <text y={26} textAnchor="middle" className="psii-structure-label">
        Pheophytin
      </text>
    </g>
  );
}

export default function PSIIExcitationStage({
  open,
  onClose,
  onGoToNextStage,
}: PSIIExcitationStageProps) {
  const [phase, setPhase] = useState<PsiiExcitationPhase>("idle");

  useEffect(() => {
    if (!open) {
      setPhase("idle");
      return;
    }

    const start = performance.now();
    setPhase("zoom");

    const tick = () => {
      const ms = performance.now() - start;
      setPhase(phaseAtTime(ms));
      if (ms < PSII_PHASE_TIMINGS.complete + 800) {
        requestAnimationFrame(tick);
      }
    };

    const id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [open]);

  const showPhoton = phase !== "idle" && phase !== "zoom";
  const showExcite = ["excite", "transfer", "complete"].includes(phase);
  const showTransfer = ["transfer", "complete"].includes(phase);
  const showCta = phase === "complete";
  const onOutermostRing = phase === "photon" || phase === "excite";
  const electronPos = electronPositionForPhase(phase);
  const p680CenterX = 48;
  const transferStartX = p680CenterX + PSII_OUTERMOST_RING_R;

  const handleNext = useCallback(() => {
    onGoToNextStage?.();
    onClose();
  }, [onGoToNextStage, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="psii-excitation-overlay fixed inset-0 z-[45] flex items-center justify-center p-4 pb-24 pt-16 md:pr-[min(32vw,520px)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="psii-excitation-title"
        >
          <div
            className="absolute inset-0 bg-[#030f0c]/88 backdrop-blur-md"
            onClick={onClose}
            aria-hidden
          />

          <motion.div
            className="psii-excitation-panel glass-card-strong relative z-10 flex w-full max-w-3xl flex-col overflow-hidden"
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-3 top-3 z-20 rounded-full border border-white/15 bg-black/30 p-1.5 text-emerald-100/80 transition hover:border-emerald-400/40 hover:text-white"
              aria-label="Close PSII view"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="border-b border-emerald-400/15 px-5 py-4 pr-12 sm:px-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300/85">
                Photosystem II — reaction center
              </p>
              <h2
                id="psii-excitation-title"
                className="mt-1 text-lg font-bold text-white sm:text-xl"
              >
                Electron excitation at P680
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-emerald-100/75">
                {PSII_EXCITATION_BODY}
              </p>
            </div>

            <div className="relative aspect-[2/1] w-full min-h-[220px] bg-[radial-gradient(ellipse_at_50%_50%,rgba(34,120,70,0.2),rgba(3,15,12,0.95))]">
              <svg
                viewBox="0 0 200 100"
                preserveAspectRatio="xMidYMid meet"
                className="h-full w-full"
              >
                <defs>
                  <linearGradient id="p680Grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#166534" />
                    <stop offset="100%" stopColor="#4ade80" />
                  </linearGradient>
                  <linearGradient id="photonGradPsii" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="rgba(253, 224, 71, 0.95)" />
                    <stop offset="100%" stopColor="rgba(251, 191, 36, 0.2)" />
                  </linearGradient>
                  <marker id="psiiArrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill="rgba(125, 211, 252, 0.9)" />
                  </marker>
                </defs>

                <motion.g
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  {showPhoton && (
                    <g className="psii-photon-beam-group">
                      <line
                        x1={48}
                        y1={4}
                        x2={48}
                        y2={38}
                        stroke="url(#photonGradPsii)"
                        strokeWidth={1.2}
                        strokeLinecap="round"
                        className="psii-photon-line"
                      />
                      <polygon
                        points="48,38 44,32 52,32"
                        fill="rgba(253, 224, 71, 0.9)"
                      />
                    </g>
                  )}

                  <g transform={`translate(${p680CenterX} 52)`}>
                    <EnergyRings active highlightOutermost={onOutermostRing} />
                    <P680Cluster glowing={showPhoton || showExcite} />
                    <circle
                      r={2.2}
                      className={`psii-electron${onOutermostRing ? " psii-electron--outer-ring psii-electron--jump" : ""}`}
                      cx={electronPos.x}
                      cy={electronPos.y}
                    />
                  </g>

                  {showTransfer && (
                    <path
                      d={`M ${transferStartX} 52 Q ${transferStartX + 14} 46 118 52`}
                      fill="none"
                      stroke="rgba(125, 211, 252, 0.7)"
                      strokeWidth={0.6}
                      markerEnd="url(#psiiArrow)"
                      className="psii-transfer-path"
                    />
                  )}

                  <g transform="translate(118 52)">
                    <PheophytinNode receiving={showTransfer} />
                  </g>

                  <g className="psii-caption-plates" aria-hidden>
                    <rect x={24} y={84.2} width={48} height={6} rx={3} className={showPhoton ? "psii-caption-plate psii-caption-plate--on" : "psii-caption-plate"} />
                    <rect x={22} y={90.4} width={52} height={5.6} rx={2.8} className={showExcite ? "psii-caption-plate psii-caption-plate--on" : "psii-caption-plate"} />
                    <rect x={93} y={84.2} width={50} height={6} rx={3} className={showTransfer ? "psii-caption-plate psii-caption-plate--on" : "psii-caption-plate"} />
                  </g>

                  <text
                    x={48}
                    y={88}
                    textAnchor="middle"
                    className={`psii-step-label${showPhoton ? " psii-step-label--on" : ""}`}
                  >
                    {PSII_EXCITATION_LABELS.p680Absorb}
                  </text>
                  <text
                    x={48}
                    y={94}
                    textAnchor="middle"
                    className={`psii-step-label psii-step-label--sm${showExcite ? " psii-step-label--on" : ""}`}
                  >
                    {showExcite
                      ? PSII_EXCITATION_LABELS.higherState
                      : showPhoton
                        ? PSII_EXCITATION_LABELS.photonExcite
                        : ""}
                  </text>
                  <text
                    x={118}
                    y={88}
                    textAnchor="middle"
                    className={`psii-step-label${showTransfer ? " psii-step-label--on" : ""}`}
                  >
                    {PSII_EXCITATION_LABELS.pheophytinAccept}
                  </text>
                </motion.g>
              </svg>
            </div>

            <div className="flex flex-col items-stretch gap-3 border-t border-emerald-400/15 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-emerald-200/55">
                Click outside or ✕ to return to the thylakoid diagram
              </p>
              <AnimatePresence>
                {showCta && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    onClick={handleNext}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-amber-400/45 bg-amber-400/15 px-5 py-2.5 text-sm font-semibold text-amber-100 transition hover:bg-amber-400/25"
                  >
                    Go to Next Stage
                    <ArrowRight className="h-4 w-4" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
