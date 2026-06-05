"use client";



import { useEffect, useRef } from "react";

import gsap from "gsap";

import { ScrollTrigger } from "gsap/ScrollTrigger";

import {
  applyJourneyScrollProgress,
  setThylakoidFocusFromScrollEnabled,
} from "@/lib/applyJourneyScrollProgress";
import { isThylakoidFocusDrivenByScroll } from "@/lib/journeyScroll";
import { getJourneyScroller } from "@/lib/journeyScroller";
import { progressStore } from "@/lib/progressStore";

gsap.registerPlugin(ScrollTrigger);



interface JourneyScrollSetupProps {

  trackRef: React.RefObject<HTMLElement | null>;

  pinRef: React.RefObject<HTMLElement | null>;

  enabled: boolean;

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

    applyJourneyScrollProgress(0);



    const scroller = getJourneyScroller();

    if (!scroller) return;



    const tl = gsap.timeline({

      defaults: { ease: "none" },

      scrollTrigger: {

        id: "journey-zoom",

        scroller,

        trigger: track,

        start: "top top",

        end: "bottom bottom",

        scrub: 0.85,

        pin,

        pinSpacing: true,

        anticipatePin: 1,

        invalidateOnRefresh: true,

      },

      onUpdate: () => {

        setThylakoidFocusFromScrollEnabled(isThylakoidFocusDrivenByScroll());

        applyJourneyScrollProgress(proxy.progress);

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

