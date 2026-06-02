"use client";

import { photosynthesisSections } from "@/data/photosynthesisSections";

interface MobileProgressProps {
  activeIndex: number;
  progress: number;
  onSelect: (index: number) => void;
}

export default function MobileProgress({
  activeIndex,
  progress,
  onSelect,
}: MobileProgressProps) {
  const current = photosynthesisSections[activeIndex];

  return (
    <div className="journey-mobile-progress safe-bottom fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-[#030f0c]/90 backdrop-blur-xl md:hidden">
      <div
        className="h-0.5 bg-gradient-to-r from-amber-400 via-emerald-400 to-cyan-400 transition-all duration-300"
        style={{ width: `${progress * 100}%` }}
      />
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400/80">
            Stage {activeIndex + 1} / {photosynthesisSections.length}
          </p>
          <p className="truncate text-sm font-medium text-white">
            {current?.shortTitle}
          </p>
        </div>
        <div className="flex gap-1">
          {photosynthesisSections.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelect(i)}
              className={`h-2 w-2 rounded-full transition-all ${
                i === activeIndex
                  ? "w-5 bg-amber-400"
                  : i < activeIndex
                    ? "bg-emerald-500"
                    : "bg-white/20"
              }`}
              aria-label={s.shortTitle}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
