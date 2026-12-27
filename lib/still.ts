"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether the visitor paused the living motion (fog, rain, lights):
 * html[data-still], set before the first paint by the layout's head script
 * from the remembered choice, so the server always renders "Pause".
 */
const KEY = "nawwa:still";
const subs = new Set<() => void>();

let value: boolean | null = null;
const isStill = () => (value ??= document.documentElement.dataset.still === "1");

/** Put the flag back on <html> (a change of language replaces its attributes). */
export function applyStill() {
  if (isStill()) document.documentElement.dataset.still = "1";
  else delete document.documentElement.dataset.still;
}

export function setStill(still: boolean) {
  value = still;
  applyStill();
  try {
    if (still) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {
    /* the choice lasts for this visit only */
  }
  subs.forEach((fn) => fn());
}

export function useStill(): boolean {
  return useSyncExternalStore(
    (fn) => {
      subs.add(fn);
      return () => void subs.delete(fn);
    },
    isStill,
    () => false,
  );
}
