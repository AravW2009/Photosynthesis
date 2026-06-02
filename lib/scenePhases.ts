import type { ScenePhase } from "@/data/photosynthesisSections";

export function phaseAtLeast(
  current: ScenePhase,
  target: ScenePhase,
  order: ScenePhase[]
): boolean {
  return order.indexOf(current) >= order.indexOf(target);
}

export const PHASE_ORDER: ScenePhase[] = ["sun", "leaf-cell"];

export function getPhaseOpacity(
  phase: ScenePhase,
  activePhase: ScenePhase,
  visibleFrom: ScenePhase,
  hiddenAfter?: ScenePhase
): number {
  const idx = PHASE_ORDER.indexOf(activePhase);
  const from = PHASE_ORDER.indexOf(visibleFrom);
  const hide = hiddenAfter ? PHASE_ORDER.indexOf(hiddenAfter) : PHASE_ORDER.length;

  if (idx < from) return 0;
  if (idx >= hide) return 0.15;
  if (idx === from) return 0.5 + 0.5 * Math.min(1, (idx - from + 1));
  return 1;
}
