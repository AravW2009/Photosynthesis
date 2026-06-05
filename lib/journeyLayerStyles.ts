import {
  effectiveChloroplastFocus,
  layerOpacities,
} from "@/lib/journeyProgress";

export function applyJourneyLayerStyles(
  root: HTMLElement,
  zoom: number,
  chloroplastFocus = 0,
  thylakoidFocus = 0,
  stromaFocus = 0,
  photolysisFocus = 0,
  psiFocus = 0,
  calvinFocus = 0
) {
  const focus = effectiveChloroplastFocus(zoom, chloroplastFocus);
  const layers = layerOpacities(zoom, chloroplastFocus, thylakoidFocus, stromaFocus);
  const overlayDim = Math.max(0, 1 - Math.max(photolysisFocus, psiFocus, calvinFocus) * 0.92);
  const photoDim = overlayDim;
  const inZoom =
    zoom > 0.1 &&
    zoom < 0.72 &&
    chloroplastFocus < 0.08 &&
    thylakoidFocus < 0.05;

  root.style.setProperty("--zoom", String(zoom));
  root.style.setProperty("--chloroplast-focus", String(focus));
  root.style.setProperty("--thylakoid-focus", String(thylakoidFocus));
  root.style.setProperty("--stroma-focus", String(stromaFocus));
  root.style.setProperty("--chloroplast-zoom", String(layers.chloroplastZoom));
  root.style.setProperty("--scene-opacity", String(layers.scene3d));
  root.style.setProperty("--photon-opacity", String(layers.photons));
  root.style.setProperty("--plant-cell-opacity", String(layers.plantCell));
  root.style.setProperty("--micro-opacity", String(layers.micro));
  root.style.setProperty("--chloroplast-opacity", String(layers.chloroplast));
  root.style.setProperty(
    "--thylakoid-opacity",
    String(layers.thylakoid * photoDim)
  );
  root.style.setProperty(
    "--thylakoid-reveal",
    String(layers.thylakoidReveal * photoDim)
  );
  root.style.setProperty(
    "--thylakoid-anim",
    String(layers.thylakoidAnim * photoDim)
  );
  const calvinDim = Math.max(0, 1 - calvinFocus * 0.98);
  root.style.setProperty("--stroma-opacity", String(layers.stroma * calvinDim));
  root.style.setProperty("--stroma-reveal", String(layers.stromaReveal * calvinDim));
  root.style.setProperty("--micro-opacity", String(layers.micro * calvinDim));
  root.style.setProperty("--chloroplast-opacity", String(layers.chloroplast * calvinDim));
  root.style.setProperty(
    "--thylakoid-opacity",
    String(layers.thylakoid * photoDim * calvinDim)
  );
  root.style.setProperty("--grana-dim", String(layers.granaDim));
  root.style.setProperty("--photolysis-focus", String(photolysisFocus));
  root.style.setProperty("--psi-focus", String(psiFocus));
  root.style.setProperty("--calvin-focus", String(calvinFocus));
  root.style.setProperty("--stage1-card-opacity", String(layers.stage1Card));
  root.style.setProperty("--stage2-card-opacity", String(layers.stage2Card));
  root.style.setProperty("--stage3-card-opacity", String(layers.stage3Card));
  root.style.setProperty("--stage4-card-opacity", String(layers.stage4Card));
  root.style.setProperty("--stage5-card-opacity", String(layers.stage5Card));
  root.style.setProperty(
    "--chloroplast-structure",
    String(layers.structureReveal * calvinDim)
  );
  root.style.setProperty(
    "--chloroplast-light",
    String(layers.lightBeams * calvinDim)
  );
  root.style.setProperty(
    "--chloroplast-labels",
    String(layers.labels * calvinDim)
  );

  root.dataset.journeyPhase =
    photolysisFocus >= 0.1
      ? "stage5-photolysis"
      : calvinFocus >= 0.1
        ? "calvin"
        : psiFocus >= 0.1
          ? "psi"
          : stromaFocus >= 0.88
          ? "stage5-stroma"
          : stromaFocus > 0.06
            ? "zooming-stroma"
            : thylakoidFocus >= 0.88
              ? "stage4"
              : thylakoidFocus > 0.06
                ? "zooming-thylakoid"
                : focus >= 0.88
                  ? "stage3"
                  : focus > 0.06
                    ? "zooming-chloroplast"
                    : layers.plantCell > 0.55
                      ? "stage2"
                      : layers.plantCell > 0.06
                        ? "zooming-plant-cell"
                        : zoom < 0.12
                          ? "stage1"
                          : zoom < 0.58
                            ? "zooming"
                            : "stage2";

  root.dataset.sceneActive =
    layers.scene3d > 0.06 ||
    layers.plantCell > 0.04 ||
    chloroplastFocus > 0.02 ||
    thylakoidFocus > 0.02
      ? "1"
      : "0";
  root.dataset.plantCellActive = layers.plantCell > 0.04 ? "1" : "0";
  root.dataset.photonActive = layers.photons > 0.04 ? "1" : "0";
  root.dataset.microActive = layers.micro > 0.04 ? "1" : "0";
  root.dataset.chloroplastActive = layers.chloroplast > 0.04 ? "1" : "0";
  root.dataset.thylakoidActive = layers.thylakoid > 0.04 ? "1" : "0";
  root.dataset.stromaActive = layers.stroma > 0.04 ? "1" : "0";
  root.dataset.stromaFullscreen =
    layers.stromaFullscreen > 0.35 ? "1" : "0";
  root.toggleAttribute("data-journey-zooming", inZoom);
  root.toggleAttribute(
    "data-chloroplast-zooming",
    focus > 0.04 && focus < 0.96 && thylakoidFocus < 0.08 && stromaFocus < 0.08
  );
  root.toggleAttribute(
    "data-thylakoid-zooming",
    thylakoidFocus > 0.04 && thylakoidFocus < 0.96 && stromaFocus < 0.08
  );
  root.toggleAttribute(
    "data-stroma-zooming",
    stromaFocus > 0.04 && stromaFocus < 0.96
  );
}
