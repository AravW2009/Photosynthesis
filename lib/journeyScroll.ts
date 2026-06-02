import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getLenis } from "@/lib/smoothScrollController";
import {
  JOURNEY_STAGE_SCROLL,
  STAGE3_SCROLL_START,
} from "@/lib/journeyProgress";
import { progressStore, type ChloroplastTarget } from "@/lib/progressStore";
import {
  DEFAULT_CHLOROPLAST_TARGET,
} from "@/lib/chloroplastStructureData";
import { DEFAULT_STROMA_TARGET } from "@/lib/stromaStage";
import { CHLOROPLAST_THYLAKOID_TARGET } from "@/lib/thylakoidMembraneData";

let stromaTransitionTween: gsap.core.Timeline | null = null;
let thylakoidTransitionTween: gsap.core.Timeline | null = null;

export function journeyProgressForStage(index: number): number {
  if (index <= 0) return JOURNEY_STAGE_SCROLL.stage1;
  if (index === 1) return JOURNEY_STAGE_SCROLL.stage2;
  if (index === 2) return JOURNEY_STAGE_SCROLL.stage3;
  return JOURNEY_STAGE_SCROLL.stage4;
}

export function scrollToJourneyProgress(target: number) {
  const clamped = Math.max(0, Math.min(1, target));
  const st = ScrollTrigger.getById("journey-zoom");
  if (!st) return;

  const y = st.start + (st.end - st.start) * clamped;
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(y, { duration: 0.9 });
  } else {
    window.scrollTo({ top: y, behavior: "smooth" });
  }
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
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage4);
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
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage4);
    return;
  }
  if (index >= 3) {
    progressStore.setChloroplastTarget(DEFAULT_CHLOROPLAST_TARGET);
    progressStore.setChloroplastFocus(1);
    progressStore.setThylakoidFocus(1);
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage4);
    return;
  }
  if (index === 2) {
    progressStore.setChloroplastTarget(DEFAULT_CHLOROPLAST_TARGET);
    progressStore.setThylakoidFocus(0);
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage3);
    return;
  }
  if (index === 1) {
    progressStore.setChloroplastTarget(null);
    progressStore.setChloroplastFocus(0);
    progressStore.setThylakoidFocus(0);
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage2);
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
  stromaTransitionTween?.kill();
  thylakoidTransitionTween?.kill();
  progressStore.setStromaFocus(0);
  progressStore.setChloroplastTarget(target);
  progressStore.setThylakoidFocus(0);
  progressStore.setChloroplastFocus(1);
  if (progressStore.zoom < 0.52) {
    scrollToJourneyProgress(STAGE3_SCROLL_START);
    window.setTimeout(
      () => scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage3),
      900
    );
    return;
  }
  scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage3);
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
  stromaTransitionTween?.kill();
  thylakoidTransitionTween?.kill();
  progressStore.setStromaFocus(0);
  progressStore.setChloroplastTarget(CHLOROPLAST_THYLAKOID_TARGET);
  progressStore.setChloroplastFocus(1);

  const proxy = { thyla: progressStore.thylakoidFocus };

  const runThylakoidDive = () => {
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
    scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage3);
    window.setTimeout(() => {
      scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage4);
      runThylakoidDive();
    }, 800);
    return;
  }

  if (progressStore.thylakoidFocus < 0.92) {
    runThylakoidDive();
    return;
  }

  progressStore.setThylakoidFocus(1);
  scrollToJourneyProgress(JOURNEY_STAGE_SCROLL.stage4);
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
