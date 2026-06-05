import { layerOpacities, smoothstep } from "@/lib/journeyProgress";



export type ChloroplastVisualState = {

  reveal: number;

  opacity: number;

  scale: number;

  visible: boolean;

  labels: number;

  lightBeams: number;

  structureReveal: number;

};



export function chloroplastVisualState(

  zoom: number,

  chloroplastFocus = 0,

  thylakoidFocus = 0,

  stromaFocus = 0

): ChloroplastVisualState {

  const layers = layerOpacities(

    zoom,

    chloroplastFocus,

    thylakoidFocus,

    stromaFocus

  );

  const reveal = layers.chloroplast;

  const grow = smoothstep(0.08, 0.55, chloroplastFocus);



  return {

    reveal,

    opacity: reveal,

    scale: 0.7 + grow * 0.1,

    visible: reveal > 0.02,

    labels: layers.labels,

    lightBeams: layers.lightBeams,

    structureReveal: layers.structureReveal,

  };

}

