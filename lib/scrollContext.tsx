"use client";

import { createContext, useContext, type ReactNode } from "react";

export interface ScrollState {
  progress: number;
  activeSection: number;
  isMobile: boolean;
}

const defaultState: ScrollState = {
  progress: 0,
  activeSection: 0,
  isMobile: false,
};

export const ScrollContext = createContext<ScrollState>(defaultState);

export function ScrollProvider({
  value,
  children,
}: {
  value: ScrollState;
  children: ReactNode;
}) {
  return (
    <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>
  );
}

export function useScrollState() {
  return useContext(ScrollContext);
}
