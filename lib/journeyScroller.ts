/** Lenis + ScrollTrigger scroller — must match SmoothScroll scrollerProxy target. */
export function getJourneyScroller(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  return document.documentElement;
}
