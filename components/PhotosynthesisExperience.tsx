"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PhotosynthesisScene from "@/components/scene/PhotosynthesisScene";
import { ChevronDown, ZoomIn } from "lucide-react";
import {
  photosynthesisSections,
  SITE_TITLE,
  OVERALL_EQUATION,
  PLANNED_STAGE_TOTAL,
} from "@/data/photosynthesisSections";
import { JOURNEY_SCROLL_VH, layerOpacities } from "@/lib/journeyProgress";
import { progressStore } from "@/lib/progressStore";
import {
  advanceJourneyZoom,
  enterChloroplastStage,
  enterThylakoidStage,
  goToPhotosynthesisStage,
} from "@/lib/journeyScroll";
import { useJourneyProgress } from "@/lib/useJourneyProgress";
import StageCardOverlay from "@/components/ui/StageCardOverlay";
import ProgressNav from "@/components/ui/ProgressNav";
import MobileProgress from "@/components/ui/MobileProgress";
import FormulaPanel from "@/components/ui/FormulaPanel";
import PhotonWaveRays from "@/components/ui/PhotonWaveRays";
import PhotonInfoModal from "@/components/ui/PhotonInfoModal";
import { canOpenPhotonModal } from "@/lib/photonInteraction";
import MicroscopicLeafView from "@/components/ui/MicroscopicLeafView";
import ChloroplastStructureView from "@/components/ui/ChloroplastStructureView";
import ThylakoidLightReactionStage from "@/components/ui/ThylakoidLightReactionStage";
import StromaStageView from "@/components/ui/StromaStageView";
import PSIStage from "@/components/psi/PSIStage";
import CalvinStage from "@/components/calvin/CalvinStage";
import PhotolysisStage3D from "@/components/stage5/PhotolysisStage3D";
import { DEFAULT_CHLOROPLAST_TARGET } from "@/lib/chloroplastStructureData";
import JourneyScrollSetup from "@/components/JourneyScrollSetup";
import SmoothScroll from "@/components/SmoothScroll";

function subscribeWebGL(callback: () => void) {
  callback();
  return () => {};
}

function getWebGLSnapshot() {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

function StageCardsCrossfade({
  visible,
  onZoomIntoLeaf,
  onZoomIntoChloroplast,
  onZoomIntoThylakoid,
}: {
  visible: boolean;
  onZoomIntoLeaf: () => void;
  onZoomIntoChloroplast: () => void;
  onZoomIntoThylakoid: () => void;
}) {
  const { zoom, chloroplastFocus, thylakoidFocus, stage } = useJourneyProgress();
  const layers = layerOpacities(zoom, chloroplastFocus, thylakoidFocus);

  const activeIndex =
    stage >= 3 ? 3 : stage >= 2 ? 2 : stage >= 1 ? 1 : 0;

  const opacity =
    activeIndex === 0
      ? layers.stage1Card
      : activeIndex === 1
        ? layers.stage2Card
        : activeIndex === 2
          ? layers.stage3Card
          : layers.stage4Card;

  if (!visible || opacity < 0.02) return null;

  return (
    <StageCardOverlay
      activeIndex={activeIndex}
      visible
      opacity={opacity}
      onZoomIntoLeaf={onZoomIntoLeaf}
      showZoomAction={activeIndex === 0 && zoom < 0.18}
      onZoomIntoChloroplast={onZoomIntoChloroplast}
      showChloroplastAction={
        activeIndex === 1 && stage === 1 && chloroplastFocus < 0.08
      }
      onZoomIntoThylakoid={onZoomIntoThylakoid}
      showThylakoidAction={
        activeIndex === 2 && stage === 2 && thylakoidFocus < 0.1
      }
    />
  );
}

export default function PhotosynthesisExperience() {
  const scrollTrackRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [showIntro, setShowIntro] = useState(true);
  const [photonModalOpen, setPhotonModalOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (!showIntro) {
      const refresh = () => {
        import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
          ScrollTrigger.refresh();
        });
      };
      requestAnimationFrame(refresh);
      const t = window.setTimeout(refresh, 250);
      return () => window.clearTimeout(t);
    }
  }, [showIntro]);

  const journeyEnabled = !showIntro;

  useEffect(() => {
    if (!journeyEnabled) {
      progressStore.registerPin(null);
      return;
    }
    progressStore.registerPin(pinRef.current);
    return () => progressStore.registerPin(null);
  }, [journeyEnabled]);

  const { zoom, stage, chloroplastFocus, thylakoidFocus, stromaFocus, photolysisFocus } =
    useJourneyProgress();

  const webglSupported = useSyncExternalStore(
    subscribeWebGL,
    getWebGLSnapshot,
    () => true
  );

  const photonInteractive = journeyEnabled && canOpenPhotonModal();
  const plantCellSceneInteractive =
    journeyEnabled && zoom >= 0.38 && chloroplastFocus < 0.08;

  const openPhotonModal = useCallback(() => {
    if (!canOpenPhotonModal()) return;
    setPhotonModalOpen(true);
  }, []);
  const closePhotonModal = useCallback(() => setPhotonModalOpen(false), []);

  useEffect(() => {
    if (!journeyEnabled) return;
    const dismissIfNeeded = () => {
      if (!canOpenPhotonModal()) {
        setPhotonModalOpen(false);
      }
    };
    dismissIfNeeded();
    return progressStore.subscribe(dismissIfNeeded);
  }, [journeyEnabled]);

  const runZoomToStage2 = useCallback(() => advanceJourneyZoom(), []);

  const runZoomToStage3 = useCallback(() => {
    enterChloroplastStage(DEFAULT_CHLOROPLAST_TARGET);
  }, []);

  const runZoomToStage4 = useCallback(() => {
    enterThylakoidStage();
  }, []);

  const goToStage = useCallback((index: number) => {
    goToPhotosynthesisStage(index);
  }, []);

  const navSectionIndex = stage >= 4 ? photosynthesisSections.length - 1 : Math.min(stage, photosynthesisSections.length - 1);
  const currentSection =
    photosynthesisSections[navSectionIndex] ?? photosynthesisSections[0];
  const journeyStageNumber =
    stage >= 4 ? photosynthesisSections.length : stage + 1;
  const navProgress =
    stage === 5
      ? 5 + stromaFocus * 0.12
      : stage === 4
        ? 4 + photolysisFocus * 0.15
        : stage === 3
          ? 3 + thylakoidFocus * 0.2
          : stage === 2
            ? 2 + chloroplastFocus * 0.2
            : stage + zoom * 0.25;

  return (
    <SmoothScroll>
      <div className="relative bg-[#030f0c]">
        {!showIntro && (
          <section
            ref={scrollTrackRef}
            className="journey-scroll-track relative w-full"
            style={{ height: `${JOURNEY_SCROLL_VH}vh` }}
            aria-label="Photosynthesis journey scroll"
          >
            <div
              ref={pinRef}
              className="journey-pin-viewport relative z-0 flex h-svh min-h-screen w-full flex-col overflow-hidden"
            >
              <div
                className="journey-scene-layer absolute inset-0 z-0"
                style={
                  plantCellSceneInteractive
                    ? { zIndex: 10 }
                    : undefined
                }
              >
                {webglSupported ? (
                  <PhotosynthesisScene
                    isMobile={isMobile}
                    photonInteractive={photonInteractive}
                    onPhotonClick={photonInteractive ? openPhotonModal : undefined}
                    onLeafClick={runZoomToStage2}
                    onChloroplastClick={runZoomToStage3}
                    leafClickable
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center p-6 text-center">
                    <p className="text-sm text-emerald-100/80">
                      Scroll to explore the microscopic leaf view.
                    </p>
                  </div>
                )}
              </div>

              <div
                className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_50%_0%,rgba(34,197,94,0.12),transparent_55%)]"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#030f0c]/40 via-transparent to-[#030f0c]/80"
                aria-hidden
              />

              {photonInteractive && (
                <PhotonWaveRays onPhotonClick={openPhotonModal} />
              )}

              <MicroscopicLeafView />
              <ChloroplastStructureView />
              <StromaStageView />
              <ThylakoidLightReactionStage />

              <header className="pointer-events-none relative z-30 flex items-start justify-between gap-3 p-4 sm:p-5 md:p-6">
                <div className="min-w-0 max-w-[70%] sm:max-w-lg">
                  <motion.h1
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-base font-bold leading-snug text-white sm:text-lg md:text-xl"
                  >
                    {SITE_TITLE}
                  </motion.h1>
                  <p className="mt-1 hidden text-[11px] text-emerald-200/55 sm:block">
                    {stage === 0 && zoom < 0.12
                      ? "Scroll to zoom into the leaf"
                      : stage === 1 && zoom >= 0.48
                        ? "Click the plant cell or scroll to enter a chloroplast"
                        : stage === 1
                          ? "Zooming into a plant cell…"
                        : stage === 2
                        ? "Click a thylakoid disc — light-dependent reactions"
                        : stage === 3
                          ? "Thylakoid membrane — click PSII or PSI to explore"
                          : stage === 5
                            ? "Stroma — ATP and NADPH power sugar synthesis"
                            : stage === 4
                              ? "Thylakoid membrane — light reactions and energy carriers"
                              : "Zooming into the leaf…"}
                  </p>
                </div>
                {stage === 0 && zoom < 0.2 && (
                  <button
                    type="button"
                    onClick={runZoomToStage2}
                    className="glass-card pointer-events-auto flex shrink-0 items-center gap-1.5 px-3 py-2 text-[11px] text-emerald-100 transition hover:border-amber-400/35 hover:text-amber-200 sm:text-xs"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Zoom into leaf</span>
                  </button>
                )}
              </header>

              <ProgressNav
                activeIndex={navSectionIndex}
                progress={navProgress / Math.max(1, photosynthesisSections.length - 1)}
                onSelect={goToStage}
              />

              <FormulaPanel
                formula={currentSection?.formula ?? OVERALL_EQUATION}
                sectionTitle={currentSection?.title ?? ""}
                stageNumber={journeyStageNumber}
                totalStages={PLANNED_STAGE_TOTAL}
              />

              <MobileProgress
                activeIndex={navSectionIndex}
                progress={navProgress / Math.max(1, photosynthesisSections.length - 1)}
                onSelect={goToStage}
              />

              <StageCardsCrossfade
                visible={journeyEnabled}
                onZoomIntoLeaf={runZoomToStage2}
                onZoomIntoChloroplast={runZoomToStage3}
                onZoomIntoThylakoid={runZoomToStage4}
              />

              <AnimatePresence>
                {stage === 2 && thylakoidFocus < 0.06 && chloroplastFocus >= 0.5 && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="pointer-events-none absolute bottom-24 left-1/2 z-[25] -translate-x-1/2 md:bottom-12"
                  >
                    <div className="flex flex-col items-center gap-1 text-emerald-200/60">
                      <span className="text-[10px] font-medium uppercase tracking-[0.2em]">
                        Drag to orbit the chloroplast
                      </span>
                      <span className="text-[9px] uppercase tracking-[0.16em] text-emerald-200/45">
                        Click a thylakoid disc to continue
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {stage === 1 && chloroplastFocus < 0.06 && zoom >= 0.48 && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="pointer-events-none absolute bottom-24 left-1/2 z-[25] -translate-x-1/2 md:bottom-12"
                  >
                    <div className="flex flex-col items-center gap-1 text-emerald-200/60">
                      <span className="text-[10px] font-medium uppercase tracking-[0.2em]">
                        Drag to rotate the plant cell
                      </span>
                      {zoom >= 0.55 && (
                        <span className="text-[9px] uppercase tracking-[0.16em] text-emerald-200/45">
                          Click the cell to enter a chloroplast
                        </span>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {stage === 0 && zoom < 0.1 && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="pointer-events-none absolute bottom-24 left-1/2 z-[25] -translate-x-1/2 md:bottom-10"
                  >
                    <div className="flex flex-col items-center gap-1 text-emerald-200/60">
                      <span className="text-[10px] font-medium uppercase tracking-[0.2em]">
                        Scroll to zoom
                      </span>
                      <ChevronDown className="h-5 w-5 animate-bounce text-amber-300/80" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <JourneyScrollSetup
              trackRef={scrollTrackRef}
              pinRef={pinRef}
              enabled={journeyEnabled}
            />
          </section>
        )}

        <PhotonInfoModal open={photonModalOpen} onClose={closePhotonModal} />
        <PhotolysisStage3D />
        <PSIStage />
        <CalvinStage />

        {showIntro && (
          <motion.div
            className="fixed inset-0 z-50 flex min-h-svh items-center justify-center bg-[#030f0c]/92 p-5 backdrop-blur-sm sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="glass-card-strong max-w-lg p-7 text-center sm:p-10">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-400/80">
                Interactive 3D experience
              </p>
              <h2 className="mb-4 text-xl font-bold text-white sm:text-2xl">
                {SITE_TITLE}
              </h2>
              <p className="mb-6 font-mono text-sm leading-relaxed text-amber-100/90">
                {OVERALL_EQUATION}
              </p>
              <p className="mb-8 text-sm leading-relaxed text-emerald-100/75">
                Stage 1: sunlight reaches the leaf. Scroll smoothly to zoom
                into leaf cells — like a cinematic scroll journey.
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowIntro(false);
                  progressStore.reset();
                  window.scrollTo({ top: 0 });
                }}
                className="inline-flex items-center gap-2 rounded-full border border-amber-400/45 bg-amber-400/10 px-6 py-3 text-sm font-semibold text-amber-100 transition hover:bg-amber-400/18"
              >
                Begin Stage 1
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </SmoothScroll>
  );
}
