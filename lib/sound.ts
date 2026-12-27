"use client";

import { useSyncExternalStore } from "react";

// Sound preference, shared by the threshold and the header toggle.
// Audio itself arrives in a later build step; this keeps the choice.
const KEY = "nawwa:sound";
const listeners = new Set<() => void>();
let value: boolean | null = null;

function read(): boolean {
  if (value !== null) return value;
  try {
    value = localStorage.getItem(KEY) === "on";
  } catch {
    value = false;
  }
  return value;
}

export function setSound(on: boolean) {
  value = on;
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* storage can be unavailable; the choice still holds for this visit */
  }
  listeners.forEach((l) => l());
}

export function useSound(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => false,
  );
}
