/** Model-local anchor + label positions (normalized plant-cell GLB space). */
export type PlantCellLabelDef = {
  id: string;
  text: string;
  anchor: [number, number, number];
  label: [number, number, number];
  /** Stagger order for fade-in (0 = first). */
  order: number;
};

/** ~0.30 model-units between left-column labels prevents Html overlap. */
const LEFT_LABEL_X = -1.58;
const LEFT_LABEL_GAP = 0.3;

/** Click target on the labelled chloroplast in the plant-cell GLB. */
export const PLANT_CELL_CHLOROPLAST_ANCHOR: [number, number, number] = [
  -0.87, -0.02, 0.47,
];

/** Model-local hit radius around the anchor — covers the green chloroplast body. */
export const PLANT_CELL_CHLOROPLAST_CLICK_RADIUS = 1.05;

export const PLANT_CELL_LABELS: PlantCellLabelDef[] = [
  {
    id: "chloroplast",
    text: "Chloroplast",
    anchor: PLANT_CELL_CHLOROPLAST_ANCHOR,
    label: [LEFT_LABEL_X - 0.04, 1.28, -0.06],
    order: 0,
  },
  {
    id: "cell-wall",
    text: "Cell wall",
    anchor: [-0.96, 0.54, 0.5],
    label: [LEFT_LABEL_X, 1.28 - LEFT_LABEL_GAP, -0.08],
    order: 1,
  },
  {
    id: "mitochondrion",
    text: "Mitochondrion",
    anchor: [-0.3, 0.34, 0.3],
    label: [LEFT_LABEL_X + 0.02, 1.28 - LEFT_LABEL_GAP * 2, -0.1],
    order: 2,
  },
  {
    id: "plasma-membrane",
    text: "Cell membrane",
    anchor: [-0.76, 0.24, 0.44],
    label: [LEFT_LABEL_X + 0.04, 1.28 - LEFT_LABEL_GAP * 3, -0.12],
    order: 3,
  },
  {
    id: "tonoplast",
    text: "Tonoplast",
    anchor: [0.5, 0.3, 0.4],
    label: [1.56, 0.88, -0.1],
    order: 4,
  },
  {
    id: "golgi",
    text: "Golgi apparatus",
    anchor: [0.74, 0.1, 0.38],
    label: [1.54, 0.22, -0.12],
    order: 5,
  },
  {
    id: "nuclear-envelope",
    text: "Nuclear envelope",
    anchor: [0.08, -0.14, 0.36],
    label: [1.52, -0.48, -0.1],
    order: 6,
  },
];
