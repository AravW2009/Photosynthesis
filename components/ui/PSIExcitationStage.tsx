"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import {
  PSI_BODY,
  PSI_LABELS,
  PSI_PHASE_TIMINGS,
  PSI_STRUCTURE_MODAL,
  PSI_TITLE,
  psiPhaseAtTime,
  psiSegmentT,
  type PsiPhase,
} from "@/lib/psiStage";
import {
  PSI_DIAGRAM,
  PSI_ETC_PATH_D,
  acceptorArcPoint,
  pointOnRelay,
} from "@/lib/psiDiagramLayout";
import PsiStructureDiagram, { type PsiDiagramView } from "./PsiStructureDiagram";

interface PSIExcitationStageProps {
  open: boolean;
  onClose: () => void;
}

function electronPosition(phase: PsiPhase, ms: number) {
  const { p700, acceptor, nadpReductase } = PSI_DIAGRAM;

  if (phase === "idle" || phase === "photon" || phase === "flash") {
    return p700;
  }
  if (phase === "excite") {
    const t = psiSegmentT(ms, PSI_PHASE_TIMINGS.excite, PSI_PHASE_TIMINGS.acceptor);
    return { x: p700.x + t * 4, y: p700.y - t * 10 };
  }
  if (phase === "acceptor") {
    const t = psiSegmentT(ms, PSI_PHASE_TIMINGS.acceptor, PSI_PHASE_TIMINGS.etc);
    return acceptorArcPoint(t);
  }
  if (phase === "etc") {
    const t = psiSegmentT(ms, PSI_PHASE_TIMINGS.etc, PSI_PHASE_TIMINGS.nadph);
    return pointOnRelay(0.12 + t * 0.75);
  }
  if (phase === "nadph" || phase === "complete") {
    const t = psiSegmentT(ms, PSI_PHASE_TIMINGS.nadph, PSI_PHASE_TIMINGS.complete);
    return {
      x: nadpReductase.x - 4 + t * 2,
      y: nadpReductase.y - 2,
    };
  }
  return acceptor;
}

function MembraneBilayer() {
  const yTop = 56;
  const yBot = 64;
  const dots: { x: number; y: number }[] = [];
  for (let x = 12; x <= 228; x += 5) {
    dots.push({ x, y: yTop });
    dots.push({ x: x + 2.5, y: yBot });
  }
  return (
    <g className="psi-membrane">
      <rect x={8} y={52} width={224} height={16} rx={2} fill="rgba(6, 78, 59, 0.35)" />
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={1.1} fill="#f87171" opacity={0.85} />
      ))}
    </g>
  );
}

function P700Cluster({ glow, flash }: { glow: number; flash: number }) {
  return (
    <g className={`psi-p700${glow > 0.4 ? " psi-p700--glow" : ""}`}>
      <ellipse cx={-5} cy={1} rx={7} ry={9} fill="url(#p700GradPsi)" />
      <ellipse cx={5} cy={-1} rx={7} ry={9} fill="url(#p700GradPsi)" />
      <ellipse cx={0} cy={0} rx={10} ry={12} fill="none" stroke="rgba(110, 231, 183, 0.55)" strokeWidth={0.4} />
      {flash > 0.05 && (
        <circle r={14 + flash * 10} fill="rgba(254, 240, 138, 0.35)" className="psi-flash-ring" />
      )}
      <text y={18} textAnchor="middle" className="psi-structure-label">
        P700
      </text>
    </g>
  );
}

function MolecularSite({
  x,
  y,
  label,
  color,
  active,
  w = 14,
  h = 12,
}: {
  x: number;
  y: number;
  label: string;
  color: string;
  active?: boolean;
  w?: number;
  h?: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`} className={active ? "psi-site--active" : ""}>
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={3}
        fill={color}
        fillOpacity={active ? 0.55 : 0.35}
        stroke={active ? "rgba(167, 243, 208, 0.8)" : "rgba(52, 211, 153, 0.4)"}
        strokeWidth={0.4}
      />
      <text y={h / 2 + 8} textAnchor="middle" className="psi-structure-label-sm">
        {label}
      </text>
    </g>
  );
}

export default function PSIExcitationStage({ open, onClose }: PSIExcitationStageProps) {
  const [phase, setPhase] = useState<PsiPhase>("idle");
  const [sequenceMs, setSequenceMs] = useState(0);
  const [structureOpen, setStructureOpen] = useState(false);
  const [structureView, setStructureView] = useState<PsiDiagramView>("top");

  useEffect(() => {
    if (!open) {
      setPhase("idle");
      setSequenceMs(0);
      setStructureOpen(false);
      return;
    }

    const start = performance.now();
    const tick = () => {
      const ms = performance.now() - start;
      setSequenceMs(ms);
      setPhase(psiPhaseAtTime(ms));
      if (ms < PSI_PHASE_TIMINGS.complete + 1200) {
        requestAnimationFrame(tick);
      }
    };
    const id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    if (!structureOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setStructureOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [structureOpen]);

  const showPhoton = ["photon", "flash", "excite"].includes(phase);
  const showFlash = phase === "flash" || (phase === "excite" && sequenceMs < PSI_PHASE_TIMINGS.excite + 400);
  const flashT =
    phase === "flash"
      ? psiSegmentT(sequenceMs, PSI_PHASE_TIMINGS.flash, PSI_PHASE_TIMINGS.excite)
      : 0;
  const showExcite = ["excite", "acceptor", "etc", "nadph", "complete"].includes(phase);
  const showPath =
    ["acceptor", "etc", "nadph", "complete"].includes(phase);
  const showEtcElectrons = ["etc", "nadph", "complete"].includes(phase);
  const showNadph =
    phase === "nadph" || phase === "complete";
  const nadphT = psiSegmentT(
    sequenceMs,
    PSI_PHASE_TIMINGS.nadph,
    PSI_PHASE_TIMINGS.complete
  );

  const electron = electronPosition(phase, sequenceMs);
  const p700Glow =
    phase === "idle" ? 0.3 : showPhoton || showFlash ? 0.7 + flashT : 0.85;

  const caption = PSI_LABELS[phase];

  const handleBackdrop = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) onClose();
    },
    [onClose]
  );

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="psi-excitation-overlay fixed inset-0 z-[52] flex items-center justify-center p-4 pb-24 pt-16 md:pr-[min(32vw,520px)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="psi-excitation-title"
            onClick={handleBackdrop}
          >
            <motion.div
              className="psi-excitation-panel glass-card-strong relative z-10 flex w-full max-w-4xl flex-col overflow-hidden"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={onClose}
                className="absolute right-3 top-3 z-20 rounded-full border border-white/15 bg-black/30 p-1.5 text-emerald-100/80 transition hover:border-emerald-400/40 hover:text-white"
                aria-label="Close PSI view"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="border-b border-emerald-400/15 px-5 py-4 pr-12 sm:px-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300/85">
                  Photosystem I
                </p>
                <h2 id="psi-excitation-title" className="mt-1 text-lg font-bold text-white sm:text-xl">
                  {PSI_TITLE}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-emerald-100/75">{PSI_BODY}</p>
              </div>

              <div className="relative aspect-[2/1] w-full min-h-[240px] bg-[radial-gradient(ellipse_at_50%_45%,rgba(34,120,70,0.22),rgba(3,15,12,0.96))]">
                <svg viewBox="0 0 240 120" preserveAspectRatio="xMidYMid meet" className="h-full w-full">
                  <defs>
                    <linearGradient id="p700GradPsi" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#065f46" />
                      <stop offset="100%" stopColor="#4ade80" />
                    </linearGradient>
                    <linearGradient id="photonGradPsi" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="rgba(253, 224, 71, 0.95)" />
                      <stop offset="100%" stopColor="rgba(251, 191, 36, 0.15)" />
                    </linearGradient>
                    <marker id="psiArrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
                      <path d="M0,0 L5,2.5 L0,5 Z" fill="rgba(192, 132, 252, 0.9)" />
                    </marker>
                  </defs>

                  <text x={120} y={14} textAnchor="middle" className="psi-region-label">
                    Thylakoid interior (lumen)
                  </text>

                  {showPhoton && (
                    <g className="psi-photon-beam">
                      <line
                        x1={PSI_DIAGRAM.photonTop.x}
                        y1={PSI_DIAGRAM.photonTop.y}
                        x2={PSI_DIAGRAM.p700.x}
                        y2={PSI_DIAGRAM.p700.y - 12}
                        stroke="url(#photonGradPsi)"
                        strokeWidth={1.4}
                        strokeLinecap="round"
                      />
                      <polygon
                        points={`${PSI_DIAGRAM.p700.x},${PSI_DIAGRAM.p700.y - 12} ${PSI_DIAGRAM.p700.x - 3},${PSI_DIAGRAM.p700.y - 17} ${PSI_DIAGRAM.p700.x + 3},${PSI_DIAGRAM.p700.y - 17}`}
                        fill="rgba(253, 224, 71, 0.95)"
                      />
                    </g>
                  )}

                  <MembraneBilayer />

                  <rect
                    x={PSI_DIAGRAM.psiBlock.x}
                    y={PSI_DIAGRAM.psiBlock.y}
                    width={PSI_DIAGRAM.psiBlock.w}
                    height={PSI_DIAGRAM.psiBlock.h}
                    rx={4}
                    fill="rgba(148, 163, 184, 0.18)"
                    stroke="rgba(148, 163, 184, 0.35)"
                    strokeWidth={0.35}
                  />
                  <text
                    x={PSI_DIAGRAM.psiBlock.x + PSI_DIAGRAM.psiBlock.w / 2}
                    y={PSI_DIAGRAM.psiBlock.y - 3}
                    textAnchor="middle"
                    className="psi-structure-label"
                  >
                    Photosystem I
                  </text>

                  <g transform={`translate(${PSI_DIAGRAM.p700.x} ${PSI_DIAGRAM.p700.y})`}>
                    <P700Cluster glow={p700Glow} flash={showFlash ? 0.5 + flashT : 0} />
                  </g>

                  <MolecularSite
                    x={PSI_DIAGRAM.acceptor.x}
                    y={PSI_DIAGRAM.acceptor.y}
                    label="Primary e⁻ acceptor"
                    color="rgba(124, 58, 237, 0.85)"
                    active={["acceptor", "etc", "nadph", "complete"].includes(phase)}
                    w={18}
                    h={11}
                  />

                  {PSI_DIAGRAM.carriers.map((c, i) => (
                    <MolecularSite
                      key={i}
                      x={c.x}
                      y={c.y}
                      label={i === 0 ? "ETC" : ""}
                      color="rgba(6, 182, 212, 0.8)"
                      active={showEtcElectrons && sequenceMs > PSI_PHASE_TIMINGS.etc + i * 400}
                      w={12}
                      h={10}
                    />
                  ))}

                  <MolecularSite
                    x={PSI_DIAGRAM.nadpReductase.x}
                    y={PSI_DIAGRAM.nadpReductase.y}
                    label="NADP⁺ reductase"
                    color="rgba(245, 158, 11, 0.85)"
                    active={showNadph}
                    w={20}
                    h={12}
                  />

                  {showPath && (
                    <path
                      d={PSI_ETC_PATH_D}
                      fill="none"
                      stroke="rgba(192, 132, 252, 0.65)"
                      strokeWidth={0.55}
                      strokeDasharray="2 1"
                      markerEnd="url(#psiArrow)"
                      className="psi-etc-path"
                    />
                  )}

                  {phase === "excite" &&
                    [0, 0.12, 0.24].map((delay) => {
                      const t = psiSegmentT(
                        sequenceMs - delay * 400,
                        PSI_PHASE_TIMINGS.excite,
                        PSI_PHASE_TIMINGS.acceptor
                      );
                      if (t <= 0) return null;
                      return (
                        <circle
                          key={delay}
                          cx={PSI_DIAGRAM.p700.x + t * 5}
                          cy={PSI_DIAGRAM.p700.y - t * 11}
                          r={1.8}
                          className="psi-electron psi-electron--blast"
                        />
                      );
                    })}

                  {showExcite && phase !== "excite" && (
                    <circle
                      cx={electron.x}
                      cy={electron.y}
                      r={2}
                      className={`psi-electron${showEtcElectrons ? " psi-electron--hop" : ""}`}
                    />
                  )}

                  {showNadph && (
                    <g
                      transform={`translate(${PSI_DIAGRAM.nadpReductase.x + 8} ${PSI_DIAGRAM.nadpReductase.y - 6})`}
                      className="psi-nadph-product"
                      style={{ opacity: nadphT }}
                    >
                      <circle r={3} fill="#fde047" className="psi-nadph-glow" />
                      <text x={6} y={2} className="psi-structure-label-sm">
                        NADPH
                      </text>
                    </g>
                  )}

                  {phase === "nadph" && nadphT < 0.7 && (
                    <text
                      x={PSI_DIAGRAM.nadpReductase.x - 18}
                      y={PSI_DIAGRAM.nadpReductase.y - 10}
                      className="psi-formula-sm"
                    >
                      NADP⁺ + H⁺
                    </text>
                  )}

                  <rect
                    x={100}
                    y={42}
                    width={88}
                    height={22}
                    fill="transparent"
                    className="psi-etc-hit cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label="Open PSI electron transfer structure"
                    onClick={() => setStructureOpen(true)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setStructureOpen(true);
                      }
                    }}
                  />

                  <text x={120} y={108} textAnchor="middle" className="psi-region-label">
                    Stroma
                  </text>
                </svg>

                <p
                  className={`pointer-events-none absolute bottom-3 left-1/2 max-w-md -translate-x-1/2 rounded-lg border border-emerald-400/20 bg-black/50 px-3 py-1.5 text-center text-[11px] font-medium text-emerald-50/95 transition-opacity ${
                    caption ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {caption}
                </p>
              </div>

              <div className="border-t border-emerald-400/15 px-5 py-3 text-center text-xs text-emerald-200/55">
                Click the electron transport chain (cyan/purple region) for the PSI structure diagram
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {structureOpen && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-[#030f0c]/88 backdrop-blur-md"
              aria-label="Close"
              onClick={() => setStructureOpen(false)}
            />
            <motion.div
              className="glass-card relative z-10 w-full max-w-lg overflow-hidden p-4"
              initial={{ scale: 0.94, y: 10, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setStructureOpen(false)}
                className="absolute right-2 top-2 rounded-full border border-white/15 bg-black/30 p-1.5 text-emerald-100/80"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
              <h3 className="pr-8 text-base font-bold text-white">{PSI_STRUCTURE_MODAL.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-emerald-100/75">
                {PSI_STRUCTURE_MODAL.body}
              </p>
              <div className="mt-3 flex gap-2">
                {(["top", "side"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setStructureView(v)}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                      structureView === v
                        ? "bg-cyan-500/25 text-cyan-100"
                        : "text-emerald-200/60 hover:text-emerald-100"
                    }`}
                  >
                    {v === "top" ? "Top View" : "Side View"}
                  </button>
                ))}
              </div>
              <div className="mt-3 aspect-square w-full rounded-lg bg-[#030f0c] p-2">
                <PsiStructureDiagram view={structureView} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
