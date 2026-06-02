"use client";

import { motion, AnimatePresence } from "framer-motion";

interface FormulaPanelProps {
  formula: string;
  sectionTitle: string;
  stageNumber: number;
  totalStages: number;
}

export default function FormulaPanel({
  formula,
  sectionTitle,
  stageNumber,
  totalStages,
}: FormulaPanelProps) {
  return (
    <div className="journey-formula-panel pointer-events-none fixed bottom-20 left-3 z-40 max-w-[min(calc(100vw-1.5rem),22rem)] sm:bottom-6 sm:left-5 md:bottom-6 md:left-6">
      <div className="glass-card px-4 py-3.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-400/70">
            Formula
          </p>
          <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-emerald-200/50">
            {stageNumber}/{totalStages}
          </span>
        </div>
        <p className="mb-2 line-clamp-2 text-xs leading-snug text-emerald-100/70">
          {sectionTitle}
        </p>
        <AnimatePresence mode="wait">
          <motion.p
            key={formula}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="font-mono text-[13px] leading-relaxed text-amber-100/95 sm:text-sm"
          >
            {formula}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
