"use client";

/** Invisible scroll anchor — stage UI is shown via StageCardOverlay */
interface ScrollSectionProps {
  id: string;
  className?: string;
}

export default function ScrollSection({ id, className = "" }: ScrollSectionProps) {
  return (
    <section
      id={id}
      className={`pointer-events-none relative min-h-screen w-full ${className}`}
      aria-hidden
    />
  );
}
