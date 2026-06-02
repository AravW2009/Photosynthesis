"use client";

import CalvinStageModal from "@/components/ui/CalvinStageModal";
import { useJourneyProgress } from "@/lib/useJourneyProgress";

/** Full-screen Calvin carbon-fixation animation driven by journey calvinFocus. */
export default function CalvinStage() {
  const { calvinFocus } = useJourneyProgress();
  return <CalvinStageModal open={calvinFocus > 0.05} />;
}
