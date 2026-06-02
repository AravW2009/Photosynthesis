"use client";

interface InfoCardProps {
  title: string;
  description: string;
  stageNumber?: number;
  totalStages?: number;
}

export default function InfoCard({
  title,
  description,
  stageNumber,
  totalStages,
}: InfoCardProps) {
  return (
    <article className="stage-info-card glass-card glass-card-accent p-4 shadow-2xl sm:p-5">
      {stageNumber != null && totalStages != null && (
        <div className="mb-2.5 flex items-center gap-2">
          <span className="inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-amber-400/15 px-2 text-[10px] font-bold text-amber-300">
            {stageNumber}
          </span>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-300/75">
            Stage {stageNumber} of {totalStages}
          </p>
        </div>
      )}
      <h2 className="mb-2.5 bg-gradient-to-r from-white to-emerald-100 bg-clip-text text-lg font-bold text-transparent sm:text-xl md:text-2xl">
        {title}
      </h2>
      <p className="text-sm leading-relaxed text-emerald-50/80 sm:text-[0.9rem] md:leading-6">
        {description}
      </p>
    </article>
  );
}
