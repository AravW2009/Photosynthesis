"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  STAGE3_SCROLL_START,
  STAGE4_SCROLL_START,
  stage3FocusFromScroll,
  stage4FocusFromScroll,
} from "@/lib/journeyProgress";
import { FOCAL_CHLOROPLAST_TARGET } from "@/lib/microscopicLeafData";
import { CHLOROPLAST_THYLAKOID_TARGET } from "@/lib/thylakoidMembraneData";
import { progressStore } from "@/lib/progressStore";
gsap.registerPlugin(ScrollTrigger);

interface JourneyScrollSetupProps {
  trackRef: React.RefObject<HTMLElement | null>;
  pinRef: React.RefObject<HTMLElement | null>;
  enabled: boolean;
}

const STAGE2_ZOOM_END = 0.94;

function applyJourneyProgress(progress: number) {
  const p = Math.max(0, Math.min(1, progress));

  if (p < STAGE3_SCROLL_START) {
    const t = p / STAGE3_SCROLL_START;
    progressStore.setZoom(t * STAGE2_ZOOM_END);
    progressStore.setChloroplastFocus(0);
    progressStore.setThylakoidFocus(0);
    if (p < STAGE3_SCROLL_START - 0.04) {
      progressStore.setChloroplastTarget(null);
    }
    return;
  }

  if (p < STAGE4_SCROLL_START) {
    const segmentT = (p - STAGE3_SCROLL_START) / (STAGE4_SCROLL_START - STAGE3_SCROLL_START);
    progressStore.setChloroplastTarget(FOCAL_CHLOROPLAST_TARGET);
    progressStore.setZoom(STAGE2_ZOOM_END);
    progressStore.setChloroplastFocus(stage3FocusFromScroll(segmentT));
    progressStore.setThylakoidFocus(0);
    return;
  }

  const segmentT = (p - STAGE4_SCROLL_START) / (1 - STAGE4_SCROLL_START);
  progressStore.setChloroplastTarget(CHLOROPLAST_THYLAKOID_TARGET);
  progressStore.setZoom(STAGE2_ZOOM_END);
  progressStore.setChloroplastFocus(1);
  progressStore.setThylakoidFocus(stage4FocusFromScroll(segmentT));
}

/**
 * Scroll journey:
 * 0–46% stages 1–2 | 46–70% chloroplast | 70–100% thylakoid ETC
 */
export default function JourneyScrollSetup({
  trackRef,
  pinRef,
  enabled,
}: JourneyScrollSetupProps) {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (!enabled) {
      progressStore.reset();
      timelineRef.current?.scrollTrigger?.kill();
      timelineRef.current?.kill();
      timelineRef.current = null;
      return;
    }

    const track = trackRef.current;
    const pin = pinRef.current;
    if (!track || !pin) return;

    const proxy = { progress: 0 };
    applyJourneyProgress(0);

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        id: "journey-zoom",
        trigger: track,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.65,
        pin,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
      onUpdate: () => {
        applyJourneyProgress(proxy.progress);
      },
    });

    tl.fromTo(proxy, { progress: 0 }, { progress: 1, ease: "none", duration: 1 }, 0);

    timelineRef.current = tl;

    const refresh = () => ScrollTrigger.refresh();
    const raf = requestAnimationFrame(refresh);
    const t = window.setTimeout(refresh, 120);
    window.addEventListener("resize", refresh);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
      window.removeEventListener("resize", refresh);
      tl.scrollTrigger?.kill();
      tl.kill();
      timelineRef.current = null;
    };
  }, [enabled, trackRef, pinRef]);

  return null;
}
