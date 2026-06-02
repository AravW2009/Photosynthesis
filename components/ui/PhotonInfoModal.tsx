"use client";

import { useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { lockBodyScroll } from "@/lib/bodyScrollLock";
import PhotonWaveAnimation from "./PhotonWaveAnimation";

interface PhotonInfoModalProps {
  open: boolean;
  onClose: () => void;
}

export default function PhotonInfoModal({ open, onClose }: PhotonInfoModalProps) {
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
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="photon-modal-title"
        >
          <motion.button
            type="button"
            className="absolute inset-0 cursor-default bg-[#020807]/75 backdrop-blur-md"
            aria-label="Close dialog"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            className="glass-card glass-card-accent relative z-10 max-h-[min(90vh,720px)] w-full max-w-lg overflow-y-auto p-5 shadow-2xl sm:p-7"
            initial={{
              opacity: 0,
              scale: 0.9,
              y: 30,
              filter: "blur(10px)",
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              filter: "blur(0px)",
            }}
            exit={{
              opacity: 0,
              scale: 0.94,
              y: 16,
              filter: "blur(6px)",
            }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-emerald-100/80 transition hover:border-amber-400/40 hover:bg-amber-400/10 hover:text-amber-100"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-5 flex flex-col items-center pt-2 text-center">
              <div className="photon-modal-sphere mb-2 h-14 w-14 rounded-full bg-gradient-to-br from-[#fef08a] to-[#f59e0b] shadow-[0_0_32px_rgba(251,191,36,0.55)]" />
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                Photon
              </p>
            </div>

            <div className="mb-5">
              <PhotonWaveAnimation />
            </div>

            <div className="mb-5 space-y-3 text-sm leading-relaxed text-emerald-50/85">
              <p>
                Light can be described in two useful ways: as{" "}
                <strong className="text-amber-100">particles (photons)</strong>{" "}
                and as{" "}
                <strong className="text-amber-100">electromagnetic waves</strong>.
                Both models help explain how energy reaches a leaf.
              </p>
              <p>
                A photon&apos;s energy is tied to its{" "}
                <strong className="text-amber-100">wavelength</strong> (and
                frequency). Shorter wavelengths generally carry more energy per
                photon; wavelength also determines the color we perceive.
              </p>
            </div>

            <h3
              id="photon-modal-title"
              className="mb-2 text-base font-bold text-white sm:text-lg"
            >
              Why wavelength matters
            </h3>
            <p className="mb-5 text-sm leading-relaxed text-emerald-50/80">
              Photosynthesis depends on the wavelengths of light absorbed by
              pigments such as chlorophyll. Chlorophyll absorbs red and blue
              light strongly, while much green light is reflected or transmitted.
              That is why leaves appear green and why not every wavelength powers
              photosynthesis equally.
            </p>

            <div className="rounded-xl bg-[#041612]/70 p-4 ring-1 ring-white/8">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-300/75">
                Light absorption by chlorophyll (simplified)
              </p>
              <div className="relative h-5 overflow-hidden rounded-full">
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to right, #7c3aed 0%, #3b82f6 18%, #22d3ee 32%, #22c55e 48%, #84cc16 58%, #eab308 72%, #ef4444 88%, #b91c1c 100%)",
                  }}
                />
                <div
                  className="absolute bottom-0 top-0 w-[14%] rounded-sm bg-blue-500/35 ring-1 ring-blue-300/50"
                  style={{ left: "8%" }}
                  title="Blue — absorbed strongly"
                />
                <div
                  className="absolute bottom-0 top-0 w-[14%] rounded-sm bg-red-500/35 ring-1 ring-red-300/50"
                  style={{ left: "78%" }}
                  title="Red — absorbed strongly"
                />
                <div
                  className="absolute bottom-0 top-0 w-[18%] rounded-sm bg-green-400/20 ring-1 ring-green-300/35"
                  style={{ left: "40%" }}
                  title="Green — mostly reflected"
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-3 text-[10px] text-emerald-100/70">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-400/80" />
                  Blue — absorbed strongly
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-green-400/60" />
                  Green — mostly reflected
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-400/80" />
                  Red — absorbed strongly
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-emerald-200/55">
              In advanced biology, wave-like models can also describe how
              excitation energy moves between pigment molecules after light is
              absorbed — but the key idea for photosynthesis is which wavelengths
              chlorophyll captures in the first place.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
