import { layerOpacities } from "@/lib/journeyProgress";
import { plantCellVisualState } from "@/lib/plantCellProgress";
import { progressStore } from "@/lib/progressStore";

/** Photon info modal only opens during Stage 1 — before the plant cell appears */
export const PHOTON_MODAL_MAX_ZOOM = 0.24;
export const PHOTON_MODAL_MAX_PLANT_CELL = 0.08;

export function canOpenPhotonModal(
  zoom = progressStore.zoom,
  chloroplastFocus = progressStore.chloroplastFocus,
  thylakoidFocus = progressStore.thylakoidFocus,
  stromaFocus = progressStore.stromaFocus
): boolean {
  const layers = layerOpacities(
    zoom,
    chloroplastFocus,
    thylakoidFocus,
    stromaFocus
  );
  const { reveal } = plantCellVisualState(zoom, chloroplastFocus);
  return (
    layers.photons > 0.03 &&
    zoom < PHOTON_MODAL_MAX_ZOOM &&
    layers.plantCell < PHOTON_MODAL_MAX_PLANT_CELL &&
    reveal < 0.06
  );
}

/** True once the 3D plant cell (or zoom into it) is on screen */
export function isPlantCellViewActive(
  zoom = progressStore.zoom,
  chloroplastFocus = progressStore.chloroplastFocus
): boolean {
  const { reveal } = plantCellVisualState(zoom, chloroplastFocus);
  const layers = layerOpacities(zoom, chloroplastFocus);
  return reveal > 0.06 || layers.plantCell > 0.08;
}
