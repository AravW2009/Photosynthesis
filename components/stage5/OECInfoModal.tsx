"use client";

import { useCallback, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { lockBodyScroll } from "@/lib/bodyScrollLock";
import { OEC_MODAL } from "@/lib/photolysisStage";
import OECLewisDiagram from "./OECLewisDiagram";

interface OECInfoModalProps {
  open: boolean;
  onClose: () => void;
}

export default function OECInfoModal({ open, onClose }: OECInfoModalProps) {
  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (!open) return;
    document.addEventListener("keydown", handleEscape);
    const unlockScroll = lockBodyScroll();
    return () => {
      document.removeEventListener("keydown", handleEscape);
      unlockScroll();
    };
  }, [open, handleEscape]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="oec-modal-title"
        >
          <motion.button
            type="button"
            className="absolute inset-0 cursor-default bg-[#020807]/80 backdrop-blur-md"
            aria-label="Close dialog"
            onClick={onClose}
          />

          <motion.div
            className="glass-card glass-card-accent relative z-10 max-h-[min(90vh,640px)] w-full max-w-md overflow-y-auto p-5 shadow-2xl sm:p-6"
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-emerald-100/80 transition hover:border-teal-400/40 hover:text-white"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-teal-300/90">
              Oxygen-evolving complex
            </p>
            <h3 id="oec-modal-title" className="mt-1 pr-8 text-lg font-bold text-white">
              {OEC_MODAL.title}
            </h3>

            <div className="mt-4">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-emerald-300/80">
                Lewis schematic
              </p>
              <OECLewisDiagram />
            </div>

            <div className="mt-4 space-y-2 text-sm leading-relaxed text-emerald-50/90">
              <p className="font-medium text-teal-100">{OEC_MODAL.roleHeading}</p>
              <p>{OEC_MODAL.roleBody}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
