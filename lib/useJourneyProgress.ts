"use client";

import { useSyncExternalStore } from "react";
import { progressStore } from "@/lib/progressStore";

export function useJourneyProgress() {
  return useSyncExternalStore(
    progressStore.subscribe,
    progressStore.getSnapshot,
    progressStore.getServerSnapshot
  );
}
