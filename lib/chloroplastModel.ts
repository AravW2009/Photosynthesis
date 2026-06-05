import { PLANT_CELL_CAMERA, PLANT_CELL_POSITION } from "@/lib/plantCellModel";



/** GLB served from public/models/ */

export const CHLOROPLAST_GLB_URL = "/models/Chloroplast.glb";



/** World position — near the plant-cell chloroplast cluster the user zooms from. */

export const CHLOROPLAST_POSITION: [number, number, number] = [

  PLANT_CELL_POSITION[0] - 0.42,

  PLANT_CELL_POSITION[1] + 0.06,

  PLANT_CELL_POSITION[2] + 0.18,

];



/** Target bounding size after auto-normalization. */
export const CHLOROPLAST_TARGET_SIZE = 2.05;



/** Present the long axis horizontally, membrane opening toward the camera. */

export const CHLOROPLAST_ROTATION: [number, number, number] = [0.12, 0.42, 0];



export const CHLOROPLAST_LOOK_AT: [number, number, number] = [

  CHLOROPLAST_POSITION[0],

  CHLOROPLAST_POSITION[1] + 0.04,

  CHLOROPLAST_POSITION[2],

];



/** Stage-3 hero camera — centered on the chloroplast interior. */

export const CHLOROPLAST_CAMERA = {
  position: [0.05, 1.02, 5.15] as [number, number, number],
  lookAt: CHLOROPLAST_LOOK_AT,
  fov: 42,

  approach: {

    position: [...PLANT_CELL_CAMERA.position] as [number, number, number],

    lookAt: [...PLANT_CELL_CAMERA.lookAt] as [number, number, number],

    fov: PLANT_CELL_CAMERA.fov,

  },

} as const;



/** Local-space hotspot for thylakoid / grana click (normalized model). */

export const CHLOROPLAST_THYLAKOID_CLICK: [number, number, number] = [

  0.32,

  -0.02,

  0.08,

];

