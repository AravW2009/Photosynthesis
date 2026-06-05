"use client";

import { useCanvasScrollPassthrough } from "@/lib/useCanvasScrollPassthrough";

/** Forwards canvas wheel events to Lenis so journey scroll keeps working. */
export default function CanvasScrollPassthrough() {
  useCanvasScrollPassthrough();
  return null;
}
