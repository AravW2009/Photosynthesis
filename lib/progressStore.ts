import { applyJourneyLayerStyles } from "@/lib/journeyLayerStyles";

export type JourneyStage = 0 | 1 | 2 | 3 | 4 | 5;

export type JourneySnapshot = {
  zoom: number;
  stage: JourneyStage;
  chloroplastFocus: number;
  thylakoidFocus: number;
  stromaFocus: number;
  photolysisFocus: number;
  psiFocus: number;
  calvinFocus: number;
};

export type ChloroplastTarget = { cx: number; cy: number };

type Listener = () => void;

const SERVER_SNAPSHOT: JourneySnapshot = {
  zoom: 0,
  stage: 0,
  chloroplastFocus: 0,
  thylakoidFocus: 0,
  stromaFocus: 0,
  photolysisFocus: 0,
  psiFocus: 0,
  calvinFocus: 0,
};

const REACT_ZOOM_STEP = 0.04;
const REACT_FOCUS_STEP = 0.03;

let zoom = 0;
let chloroplastFocus = 0;
let thylakoidFocus = 0;
let stromaFocus = 0;
let photolysisFocus = 0;
let psiFocus = 0;
let calvinFocus = 0;
let chloroplastTarget: ChloroplastTarget | null = null;

let reactSnapshot: JourneySnapshot = {
  zoom: 0,
  stage: 0,
  chloroplastFocus: 0,
  thylakoidFocus: 0,
  stromaFocus: 0,
  photolysisFocus: 0,
  psiFocus: 0,
  calvinFocus: 0,
};

const listeners = new Set<Listener>();
let emitScheduled = false;
let pinRoot: HTMLElement | null = null;

function stageFromState(
  value: number,
  chloro: number,
  thyla: number,
  stroma: number,
  photo: number
): JourneyStage {
  if (photo >= 0.1) return 4;
  if (stroma >= 0.1) return 5;
  if (thyla >= 0.1) return 3;
  if (chloro >= 0.1) return 2;
  if (value >= 0.55) return 1;
  return 0;
}

function snapForReact(value: number, step: number) {
  return Math.round(value / step) * step;
}

function flushListeners() {
  emitScheduled = false;
  const reactZoom = snapForReact(zoom, REACT_ZOOM_STEP);
  const reactChloro = snapForReact(chloroplastFocus, REACT_FOCUS_STEP);
  const reactThyla = snapForReact(thylakoidFocus, REACT_FOCUS_STEP);
  const reactStroma = snapForReact(stromaFocus, REACT_FOCUS_STEP);
  const reactPhoto = snapForReact(photolysisFocus, REACT_FOCUS_STEP);
  const reactPsi = snapForReact(psiFocus, REACT_FOCUS_STEP);
  const reactCalvin = snapForReact(calvinFocus, REACT_FOCUS_STEP);
  const stage = stageFromState(reactZoom, reactChloro, reactThyla, reactStroma, reactPhoto);

  if (
    Math.abs(reactSnapshot.zoom - reactZoom) < 0.001 &&
    Math.abs(reactSnapshot.chloroplastFocus - reactChloro) < 0.001 &&
    Math.abs(reactSnapshot.thylakoidFocus - reactThyla) < 0.001 &&
    Math.abs(reactSnapshot.stromaFocus - reactStroma) < 0.001 &&
    Math.abs(reactSnapshot.photolysisFocus - reactPhoto) < 0.001 &&
    Math.abs(reactSnapshot.psiFocus - reactPsi) < 0.001 &&
    Math.abs(reactSnapshot.calvinFocus - reactCalvin) < 0.001 &&
    reactSnapshot.stage === stage
  ) {
    return;
  }

  reactSnapshot = {
    zoom: reactZoom,
    stage,
    chloroplastFocus: reactChloro,
    thylakoidFocus: reactThyla,
    stromaFocus: reactStroma,
    photolysisFocus: reactPhoto,
    psiFocus: reactPsi,
    calvinFocus: reactCalvin,
  };
  listeners.forEach((l) => l());
}

function scheduleEmit() {
  if (emitScheduled) return;
  emitScheduled = true;
  requestAnimationFrame(flushListeners);
}

function emitNow() {
  emitScheduled = false;
  reactSnapshot = {
    zoom: 0,
    stage: 0,
    chloroplastFocus: 0,
    thylakoidFocus: 0,
    stromaFocus: 0,
    photolysisFocus: 0,
    psiFocus: 0,
    calvinFocus: 0,
  };
  listeners.forEach((l) => l());
}

function syncLayers() {
  if (pinRoot)
    applyJourneyLayerStyles(
      pinRoot,
      zoom,
      chloroplastFocus,
      thylakoidFocus,
      stromaFocus,
      photolysisFocus,
      psiFocus,
      calvinFocus
    );
  scheduleEmit();
}

export const progressStore = {
  get zoom() {
    return zoom;
  },
  get chloroplastFocus() {
    return chloroplastFocus;
  },
  get thylakoidFocus() {
    return thylakoidFocus;
  },
  get stromaFocus() {
    return stromaFocus;
  },
  get photolysisFocus() {
    return photolysisFocus;
  },
  get psiFocus() {
    return psiFocus;
  },
  get calvinFocus() {
    return calvinFocus;
  },
  get chloroplastTarget(): ChloroplastTarget | null {
    return chloroplastTarget;
  },
  get stage(): JourneyStage {
    return reactSnapshot.stage;
  },
  registerPin(root: HTMLElement | null) {
    pinRoot = root;
    if (pinRoot)
      applyJourneyLayerStyles(
        pinRoot,
        zoom,
        chloroplastFocus,
        thylakoidFocus,
        stromaFocus,
        photolysisFocus,
        psiFocus,
        calvinFocus
      );
  },
  setZoom(value: number) {
    zoom = Math.max(0, Math.min(1, value));
    syncLayers();
  },
  setChloroplastFocus(value: number) {
    chloroplastFocus = Math.max(0, Math.min(1, value));
    syncLayers();
  },
  setThylakoidFocus(value: number) {
    thylakoidFocus = Math.max(0, Math.min(1, value));
    syncLayers();
  },
  setStromaFocus(value: number) {
    stromaFocus = Math.max(0, Math.min(1, value));
    syncLayers();
  },
  setPhotolysisFocus(value: number) {
    photolysisFocus = Math.max(0, Math.min(1, value));
    syncLayers();
  },
  setPsiFocus(value: number) {
    psiFocus = Math.max(0, Math.min(1, value));
    syncLayers();
  },
  setCalvinFocus(value: number) {
    calvinFocus = Math.max(0, Math.min(1, value));
    syncLayers();
  },
  setChloroplastTarget(target: ChloroplastTarget | null) {
    chloroplastTarget = target;
    syncLayers();
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot(): JourneySnapshot {
    return reactSnapshot;
  },
  getServerSnapshot(): JourneySnapshot {
    return SERVER_SNAPSHOT;
  },
  reset() {
    zoom = 0;
    chloroplastFocus = 0;
    thylakoidFocus = 0;
    stromaFocus = 0;
    photolysisFocus = 0;
    psiFocus = 0;
    calvinFocus = 0;
    chloroplastTarget = null;
    if (pinRoot) applyJourneyLayerStyles(pinRoot, 0, 0, 0, 0, 0, 0, 0);
    emitNow();
  },
};
