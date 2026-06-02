"use client";

import { motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { OVERALL_EQUATION } from "@/data/photosynthesisSections";

interface SummaryPanelProps {
  isActive: boolean;
  onReplay: () => void;
}

const FLOW = [
  { label: "Light", color: "bg-amber-400/20 text-amber-200 ring-amber-400/30" },
  { label: "H₂O", color: "bg-cyan-400/20 text-cyan-200 ring-cyan-400/30" },
  { label: "CO₂", color: "bg-slate-400/20 text-slate-200 ring-slate-400/30" },
  { label: "Glucose", color: "bg-yellow-400/20 text-yellow-200 ring-yellow-400/30" },
  { label: "O₂", color: "bg-white/10 text-white ring-white/20" },
] as const;

export default function SummaryPanel({ isActive, onReplay }: SummaryPanelProps) {
  return (
    <motion.div
      initial={false}
      animate={{
        opacity: isActive ? 1 : 0.25,
        y: isActive ? 0 : 20,
        scale: isActive ? 1 : 0.98,
      }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="glass-card-strong pointer-events-auto mx-auto w-full max-w-2xl p-6 text-center sm:p-10"
    >
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-amber-400/80">
        Summary
      </p>
      <h2 className="mb-5 text-2xl font-bold text-white sm:text-3xl">
        Light → Chemical Energy
      </h2>

      <motion.p
        animate={isActive ? { opacity: 1 } : { opacity: 0.5 }}
        className="mb-8 font-mono text-base leading-relaxed text-amber-50/95 sm:text-lg md:text-xl"
      >
        {OVERALL_EQUATION}
      </motion.p>

      <div className="mb-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
        {FLOW.slice(0, 3).map((item) => (
          <span
            key={item.label}
            className={`rounded-full px-3 py-1.5 text-xs font-medium ring-1 sm:text-sm ${item.color}`}
          >
            {item.label}
          </span>
        ))}
        <span className="text-lg text-emerald-400/80" aria-hidden>
          →
        </span>
        {FLOW.slice(3).map((item) => (
          <span
            key={item.label}
            className={`rounded-full px-3 py-1.5 text-xs font-medium ring-1 sm:text-sm ${item.color}`}
          >
            {item.label}
          </span>
        ))}
      </div>

      <div className="mb-8 grid gap-3 text-left text-sm text-emerald-50/75 sm:grid-cols-2 sm:gap-4">
        <div className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-yellow-300/80">
            Thylakoid
          </p>
          <p>Light reactions split water, release O₂, make ATP & NADPH.</p>
        </div>
        <div className="rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-emerald-300/80">
            Stroma
          </p>
          <p>Calvin cycle fixes CO₂ using ATP & NADPH to build sugar.</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onReplay}
        className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-7 py-3.5 text-sm font-semibold text-emerald-100 transition hover:border-emerald-300/50 hover:bg-emerald-500/20"
      >
        <RotateCcw className="h-4 w-4" />
        Replay journey
      </button>
    </motion.div>
  );
}
