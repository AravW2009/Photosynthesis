import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { applyJourneyScrollProgress } from "@/lib/applyJourneyScrollProgress";
import { getLenis } from "@/lib/smoothScrollController";
import { JOURNEY_STAGE_SCROLL, STAGE2_ZOOM_END } from "@/lib/journeyProgress";
import { plantCellOrbitStore } from "@/lib/plantCellOrbit";
import { getJourneyScroller } from "@/lib/journeyScroller";
import { progressStore, type ChloroplastTarget } from "@/lib/progressStore";
import {
  DEFAULT_CHLOROPLAST_TARGET,
} from "@/lib/chloroplastStructureData";
import { DEFAULT_STROMA_TARGET } from "@/lib/stromaStage";
import { CHLOROPLAST_THYLAKOID_TARGET } from "@/lib/thylakoidMembraneData";

let stromaTransitionTween: gsap.core.Timeline | null = null;
let thylakoidTransitionTween: gsap.core.Timeline | null = null;

/** Stop GSAP stage dives so scroll-driven progress stays authoritative. */
export function cancelJourneyScrollAnimations() {
  stromaTransitionTween?.kill();
  thylakoidTransitionTween?.kill();
  stromaTransitionTween = null;
  thylakoidTransitionTween = null;
}

/** While a thylakoid dive tween runs, scroll must not overwrite focus. */
export function isThylakoidFocusDrivenByScroll(): boolean {
  return thylakoidTransitionTween === null;
}

function syncJourneyTimelineProgress(clamped: number) {
  const st = ScrollTrigger.getById("journey-zoom");
  const tl = st?.animation as gsap.core.Timeline | undefined;
  if (tl) {
    tl.progress(clamped);
  }
  applyJourneyScrollProgress(clamped);
}

export function journeyProgressForStage(index: number): number {
  if (index <= 0) return JOURNEY_STAGE_SCROLL.stage1;
  if (index === 1) return JOURNEY_STAGE_SCROLL.stage2Full;
  if (index === 2) return JOURNEY_STAGE_SCROLL.stage3Full;
  return JOURNEY_STAGE_SCROLL.stage4;
}

/** Advance zoom by one UI stage based on the current journey position. */
export function advanceJourneyZoom() {
  const stage = progressStore.stage;
  if (stage <= 0) {
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage2);
    return;
  }
  if (stage === 1) {
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage3);
    return;
  }
  if (stage === 2) {
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage3Full);
    return;
  }
  if (stage === 3) {
    enterThylakoidStage();
  }
}

export function scrollToJourneyProgress(
  target: number,
  options?: { duration?: number; immediate?: boolean }
) {
  const clamped = Math.max(0, Math.min(1, target));
  const st = ScrollTrigger.getById("journey-zoom");
  if (!st) return;

  cancelJourneyScrollAnimations();

  const y = st.start + (st.end - st.start) * clamped;
  const immediate = options?.immediate ?? false;
  const duration = immediate ? 0 : (options?.duration ?? 0.9);
  const lenis = getLenis();
  const scroller = getJourneyScroller();

  const finish = () => {
    ScrollTrigger.update();
    if (immediate) {
      syncJourneyTimelineProgress(clamped);
    }
  };

  if (lenis) {
    lenis.scrollTo(y, {
      immediate,
      duration: immediate ? undefined : duration,
      onComplete: finish,
    });
    if (immediate) finish();
    return;
  }

  if (scroller) {
    scroller.scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" });
    if (immediate) finish();
    return;
  }

  window.scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" });
  if (immediate) finish();
}

export function goToPhotosynthesisStage(index: number) {
  if (index >= 4) {
    progressStore.setChloroplastTarget(DEFAULT_STROMA_TARGET);
    progressStore.setChloroplastFocus(1);
    progressStore.setThylakoidFocus(0);
    progressStore.setStromaFocus(1);
    progressStore.setPsiFocus(0);
    progressStore.setCalvinFocus(0);
    progressStore.setPhotolysisFocus(0);
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage4Full);
    return;
  }
  progressStore.setPhotolysisFocus(0);
  progressStore.setPsiFocus(0);
  progressStore.setCalvinFocus(0);
  progressStore.setStromaFocus(0);
  if (index >= 5) {
  progressStore.setChloroplastTarget(DEFAULT_STROMA_TARGET);
    progressStore.setChloroplastFocus(1);
    progressStore.setThylakoidFocus(0);
    progressStore.setStromaFocus(1);
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage4Full);
    return;
  }
  if (index >= 3) {
    progressStore.setChloroplastTarget(CHLOROPLAST_THYLAKOID_TARGET);
    progressStore.setChloroplastFocus(1);
    progressStore.setThylakoidFocus(0);
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage4);
    return;
  }
  if (index === 2) {
    progressStore.setChloroplastTarget(DEFAULT_CHLOROPLAST_TARGET);
    progressStore.setChloroplastFocus(0);
    progressStore.setThylakoidFocus(0);
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage3);
    return;
  }
  if (index === 1) {
    progressStore.setChloroplastTarget(null);
    progressStore.setChloroplastFocus(0);
    progressStore.setThylakoidFocus(0);
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage2Full);
    return;
  }
  progressStore.setChloroplastTarget(null);
  progressStore.setChloroplastFocus(0);
  progressStore.setThylakoidFocus(0);
  scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage1);
}

export function enterChloroplastStage(
  target: ChloroplastTarget = DEFAULT_CHLOROPLAST_TARGET
) {
  cancelJourneyScrollAnimations();
  plantCellOrbitStore.setUserOrbiting(false, { blockClicks: false });
  plantCellOrbitStore.setChloroplastPress(false);
  progressStore.setStromaFocus(0);
  progressStore.setThylakoidFocus(0);
  progressStore.setChloroplastTarget(target);
  progressStore.setZoom(STAGE2_ZOOM_END);
  progressStore.setChloroplastFocus(1);
  scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage3Full, { immediate: true });
}

/** Open Stage 5 photolysis 3D view after PSII excitation. */
export function goToNextStageFromPsii() {
  stromaTransitionTween?.kill();
  thylakoidTransitionTween?.kill();
  progressStore.setStromaFocus(0);
  progressStore.setPsiFocus(0);
  progressStore.setCalvinFocus(0);
  progressStore.setChloroplastFocus(1);
  progressStore.setThylakoidFocus(1);
  progressStore.setPhotolysisFocus(1);
}

export function closePhotolysisStage() {
  progressStore.setPhotolysisFocus(0);
}

/** Open full-screen PSI 3D animation from thylakoid diagram. */
export function openPsiStage() {
  progressStore.setPhotolysisFocus(0);
  progressStore.setCalvinFocus(0);
  progressStore.setChloroplastFocus(1);
  progressStore.setThylakoidFocus(1);
  progressStore.setPsiFocus(1);
}

export function closePsiStage() {
  progressStore.setPsiFocus(0);
}

/** Open Calvin cycle carbon-fixation animation from stroma diagram. */
export function openCalvinStage() {
  progressStore.setPsiFocus(0);
  progressStore.setPhotolysisFocus(0);
  progressStore.setStromaFocus(1);
  progressStore.setCalvinFocus(1);
}

export function closeCalvinStage() {
  progressStore.setCalvinFocus(0);
}

/** Continue to next Calvin cycle phase (reduction) — reserved. */
export function goToNextFromCalvin() {
  progressStore.setCalvinFocus(0);
}

/** Placeholder — next stage after photolysis (Stage 6+). */
export function goToNextFromPhotolysis() {
  enterStromaStage();
}

export function enterThylakoidStage() {
  cancelJourneyScrollAnimations();
  progressStore.setStromaFocus(0);
  progressStore.setChloroplastTarget(CHLOROPLAST_THYLAKOID_TARGET);
  progressStore.setChloroplastFocus(1);
  progressStore.setThylakoidFocus(0);

  const runThylakoidDive = () => {
    const proxy = { thyla: progressStore.thylakoidFocus };
    thylakoidTransitionTween = gsap
      .timeline({
        onComplete: () => {
          thylakoidTransitionTween = null;
        },
      })
      .to(proxy, {
        thyla: 1,
        duration: 3.4,
        ease: "power2.out",
        onUpdate: () => {
          progressStore.setThylakoidFocus(proxy.thyla);
        },
      });
  };

  if (progressStore.chloroplastFocus < 0.85) {
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage3Full, { duration: 0.85 });
    window.setTimeout(() => {
      scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage4, { duration: 0.9 });
      window.setTimeout(runThylakoidDive, 350);
    }, 900);
    return;
  }

  if (progressStore.thylakoidFocus < 0.92) {
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage4, { duration: 0.75 });
    window.setTimeout(runThylakoidDive, 300);
    return;
  }

  scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage4Full);
}

/** Pull back from thylakoid (stage 4), pan to stroma marker in chloroplast, then into stroma (stage 5). */
export function enterStromaStage() {
  stromaTransitionTween?.kill();
  thylakoidTransitionTween?.kill();
  progressStore.setPsiFocus(0);
  progressStore.setCalvinFocus(0);
  progressStore.setPhotolysisFocus(0);
  progressStore.setChloroplastFocus(1);
  progressStore.setChloroplastTarget(DEFAULT_STROMA_TARGET);

  const proxy = {
    thyla: progressStore.thylakoidFocus,
    stroma: progressStore.stromaFocus,
  };

  stromaTransitionTween = gsap
    .timeline({
      onComplete: () => {
        stromaTransitionTween = null;
      },
    })
    .to(proxy, {
      thyla: 0,
      duration: 3.4,
      ease: "power2.inOut",
      onUpdate: () => {
        progressStore.setThylakoidFocus(proxy.thyla);
      },
    })
    .to(
      proxy,
      {
        stroma: 0.48,
        duration: 3.6,
        ease: "power2.inOut",
        onUpdate: () => {
          progressStore.setStromaFocus(proxy.stroma);
        },
      },
      "-=0.5"
    )
    .to(proxy, {
      stroma: 1,
      duration: 3.8,
      ease: "power2.inOut",
      onUpdate: () => {
        progressStore.setStromaFocus(proxy.stroma);
      },
    });
}

export function closeStromaStage() {
  stromaTransitionTween?.kill();
  stromaTransitionTween = null;
  const proxy = { stroma: progressStore.stromaFocus, thyla: 0 };
  gsap.to(proxy, {
    stroma: 0,
    duration: 0.85,
    ease: "power2.in",
    onUpdate: () => {
      progressStore.setStromaFocus(proxy.stroma);
    },
    onComplete: () => {
      progressStore.setThylakoidFocus(1);
      progressStore.setChloroplastTarget(DEFAULT_CHLOROPLAST_TARGET);
    },
  });
}
