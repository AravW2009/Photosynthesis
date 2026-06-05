export type ScenePhase = "sun" | "leaf-cell" | "chloroplast" | "thylakoid";

export interface PhotosynthesisSection {
  id: string;
  index: number;
  title: string;
  shortTitle: string;
  description: string;
  formula: string;
  scenePhase: ScenePhase;
}

export const SITE_TITLE =
  "Inside Photosynthesis: A 3D Journey from Sunlight to Sugar";

export const OVERALL_EQUATION =
  "6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂";

/** Total stages planned for the full journey (only some are built so far) */
export const PLANNED_STAGE_TOTAL = 11;

export const photosynthesisSections: PhotosynthesisSection[] = [
  {
    id: "sunlight",
    index: 0,
    title: "Sunlight Reaches the Leaf",
    shortTitle: "Sunlight",
    description:
      "Solar energy travels to Earth as photons. Green plants absorb wavelengths that drive photosynthesis, especially red and blue light.",
    formula: "Light energy → chlorophyll absorption",
    scenePhase: "sun",
  },
  {
    id: "leaf-cell",
    index: 1,
    title: "Inside the Plant Cell",
    shortTitle: "Plant cell",
    description:
      "Zooming into the leaf reveals plant cells packed with chloroplasts. Chlorophyll inside the chloroplasts absorbs specific wavelengths of light, especially red and blue light.",
    formula: "Chlorophyll → red & blue light absorption",
    scenePhase: "leaf-cell",
  },
  {
    id: "chloroplast",
    index: 2,
    title: "Inside the Chloroplast",
    shortTitle: "Chloroplast",
    description:
      "Zooming further in reveals the chloroplast’s internal structure. Inside are stacks of thylakoids, where chlorophyll captures light energy and begins the light-dependent reactions of photosynthesis.",
    formula: "Light → thylakoid membrane → ATP & NADPH",
    scenePhase: "chloroplast",
  },
  {
    id: "thylakoid-etc",
    index: 3,
    title: "Light-Dependent Reactions Begin",
    shortTitle: "Thylakoid ETC",
    description:
      "Inside the thylakoid membrane, photons excite electrons in photosystem II and photosystem I. These electrons move through the electron transport chain, powering ATP synthase and producing ATP and NADPH.",
    formula: "Light → ETC → ATP + NADPH",
    scenePhase: "thylakoid",
  },
  {
    id: "stroma",
    index: 4,
    title: "Inside the Stroma",
    shortTitle: "Stroma",
    description:
      "The stroma is the fluid-filled space surrounding the thylakoids. Light reactions release ATP and NADPH here, powering the Calvin cycle to build sugars from carbon dioxide.",
    formula: "ATP + NADPH + CO₂ → C₆H₁₂O₆",
    scenePhase: "chloroplast",
  },
];

export const SECTION_COUNT = photosynthesisSections.length;
