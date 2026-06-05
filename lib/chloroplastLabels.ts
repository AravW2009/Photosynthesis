export type ChloroplastLabelDef = {
  id: string;
  text: string;
  anchor: [number, number, number];
  label: [number, number, number];
  order: number;
  small?: boolean;
};

/** Keep callout text inside the viewport while still offset from anchors. */
const LEFT_X = -0.72;
const RIGHT_X = 0.7;

/** Model-local anchors — tuned after GLB normalization. */
export const CHLOROPLAST_3D_LABELS: ChloroplastLabelDef[] = [
  {
    id: "chloroplast",
    text: "Chloroplast",
    anchor: [0, 0.58, 0.02],
    label: [0, 0.86, 0.06],
    order: 0,
  },
  {
    id: "stroma",
    text: "Stroma",
    anchor: [-0.42, 0.12, 0.12],
    label: [LEFT_X, 0.2, 0.14],
    order: 1,
  },
  {
    id: "grana",
    text: "Grana",
    anchor: [0.22, 0.04, 0.04],
    label: [RIGHT_X, 0.18, 0.08],
    order: 2,
  },
  {
    id: "thylakoids",
    text: "Thylakoids",
    anchor: [0.26, -0.08, 0.02],
    label: [RIGHT_X - 0.02, -0.04, 0.06],
    order: 3,
  },
  {
    id: "light",
    text: "Light is absorbed here",
    anchor: [0.08, 0.02, 0.1],
    label: [LEFT_X + 0.02, -0.16, 0.1],
    order: 4,
    small: true,
  },
];
