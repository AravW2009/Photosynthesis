"use client";

import { photosynthesisSections } from "@/data/photosynthesisSections";

interface ProgressNavProps {
  activeIndex: number;
  progress: number;
  onSelect: (index: number) => void;
}

/** Compact vertical dots on the far right (desktop) */
export default function ProgressNav({
  activeIndex,
  progress,
  onSelect,
}: ProgressNavProps) {
  return (
    <nav
      className="journey-progress-nav fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 md:block lg:right-4"
      aria-label="Journey progress"
    >
      <div className="relative flex flex-col items-center gap-2.5 py-2">
        <div
          className="absolute left-1/2 top-2 w-px -translate-x-1/2 bg-white/10"
          style={{ height: "calc(100% - 16px)" }}
          aria-hidden
        />
        <div
          className="absolute left-1/2 top-2 w-px -translate-x-1/2 origin-top bg-gradient-to-b from-amber-400 to-emerald-400 transition-all duration-500"
          style={{ height: `calc((100% - 16px) * ${progress})` }}
          aria-hidden
        />

        {photosynthesisSections.map((section, i) => {
          const isActive = i === activeIndex;
          const isPast = i < activeIndex;

          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onSelect(i)}
              className="group relative z-10 flex items-center justify-center p-1"
              aria-label={`Go to ${section.shortTitle}`}
              aria-current={isActive ? "step" : undefined}
              title={section.shortTitle}
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? "h-3 w-3 border border-amber-200 bg-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.65)]"
                    : isPast
                      ? "h-2.5 w-2.5 border border-emerald-400/50 bg-emerald-500/90"
                      : "h-2 w-2 border border-white/25 bg-[#041612]/90 group-hover:border-emerald-300/50 group-hover:bg-emerald-900/80"
                }`}
              />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
