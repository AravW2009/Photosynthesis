"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, X } from "lucide-react";
import { lockBodyScroll } from "@/lib/bodyScrollLock";
import {
  CYTOCHROME_PUMP_BODY,
  CYTOCHROME_PUMP_TITLE,
  CYTOCHROME_STRUCTURE_BODY,
  CYTOCHROME_STRUCTURE_CAPTION,
} from "@/lib/cytochromePump";
import CytochromePumpDiagram from "./CytochromePumpDiagram";

const CytochromeB6fViewer = dynamic(() => import("./CytochromeB6fViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[min(42vh,300px)] items-center justify-center rounded-xl border border-emerald-400/10 bg-[#030f0c]">
      <p className="text-sm text-emerald-200/60">Loading 3D model…</p>
    </div>
  ),
});

type ModalView = "pump" | "structure";

interface CytochromePumpModalProps {
  open: boolean;
  onClose: () => void;
}

export default function CytochromePumpModal({ open, onClose }: CytochromePumpModalProps) {
  const [view, setView] = useState<ModalView>("pump");

  const handleClose = useCallback(() => {
    setView("pump");
    onClose();
  }, [onClose]);

  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (view === "structure") {
        setView("pump");
        return;
      }
      handleClose();
    },
    [view, handleClose]
  );

  useEffect(() => {
    if (!open) {
      setView("pump");
      return;
    }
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
          className="fixed inset-0 z-[55] flex items-center justify-center p-4 pb-24 pt-16 md:pr-[min(32vw,520px)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cyt-pump-title"
        >
          <motion.button
            type="button"
            className="absolute inset-0 cursor-default bg-[#030f0c]/82 backdrop-blur-md"
            aria-label="Close dialog"
            onClick={handleClose}
          />

          <motion.div
            className="glass-card glass-card-accent relative z-10 w-full max-w-lg overflow-hidden p-5 shadow-2xl sm:p-6"
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleClose}
              className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/30 text-emerald-100/80 transition hover:border-amber-400/40 hover:text-white"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            {view === "structure" && (
              <button
                type="button"
                onClick={() => setView("pump")}
                className="absolute left-3 top-3 z-20 flex items-center gap-1 rounded-full border border-white/10 bg-black/30 px-2.5 py-1.5 text-[11px] font-medium text-emerald-100/85 transition hover:border-emerald-400/40 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
            )}

            <AnimatePresence mode="wait">
              {view === "pump" ? (
                <motion.div
                  key="pump"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.25 }}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300/90">
                    Electron transport chain
                  </p>
                  <h3 id="cyt-pump-title" className="mt-1 pr-8 text-lg font-bold text-white">
                    {CYTOCHROME_PUMP_TITLE}
                  </h3>

                  <div className="mt-4 rounded-xl border border-emerald-400/15 bg-black/25 p-3">
                    <CytochromePumpDiagram onCytClick={() => setView("structure")} />
                    <p className="mt-2 text-center text-[10px] text-teal-200/60">
                      Click <span className="font-semibold text-teal-100/90">Cyt b₆f</span>{" "}
                      for the 3D structure
                    </p>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-emerald-50/90">
                    {CYTOCHROME_PUMP_BODY}
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="structure"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.25 }}
                >
                  <p className="pl-10 text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-300/90">
                    Structure
                  </p>
                  <h3 className="mt-1 pr-8 text-lg font-bold text-white">Cytochrome b₆f</h3>

                  <div className="mt-4">
                    <CytochromeB6fViewer />
                    <p className="mt-2 text-center text-[11px] leading-relaxed text-teal-200/75">
                      {CYTOCHROME_STRUCTURE_CAPTION} Based on PDB{" "}
                      <span className="font-medium text-teal-100/85">4H13</span>.
                    </p>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-emerald-50/90">
                    {CYTOCHROME_STRUCTURE_BODY}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
