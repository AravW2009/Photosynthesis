"use client";

import PSIExcitationStage from "@/components/ui/PSIExcitationStage";
import { closePsiStage } from "@/lib/journeyScroll";
import { useJourneyProgress } from "@/lib/useJourneyProgress";

/** Full-screen PSI experience driven by journey psiFocus (2D SVG animation). */
export default function PSIStage() {
  const { psiFocus } = useJourneyProgress();
  return (
    <PSIExcitationStage open={psiFocus > 0.05} onClose={closePsiStage} />
  );
}
