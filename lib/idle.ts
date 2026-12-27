"use client";

import { useEffect } from "react";

/**
 * Marks the page idle (`html[data-idle]`) after 4 seconds without input, so
 * scenes can show their tiny hints (`.idle-hint`). Any pointer, key, wheel or
 * scroll input clears it and starts the count again. Shared by every scene
 * that has hints; it runs once however many use it.
 */

const IDLE_MS = 4000;
const EVENTS = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;
let users = 0;
let timer = 0;

function poke() {
  const root = document.documentElement;
  if (root.hasAttribute("data-idle")) root.removeAttribute("data-idle");
  window.clearTimeout(timer);
  timer = window.setTimeout(() => root.setAttribute("data-idle", ""), IDLE_MS);
}

export function useIdleHints() {
  useEffect(() => {
    if (users++ === 0) {
      EVENTS.forEach((e) => window.addEventListener(e, poke, { passive: true, capture: true }));
      poke();
    }
    return () => {
      if (--users > 0) return;
      EVENTS.forEach((e) => window.removeEventListener(e, poke, { capture: true }));
      window.clearTimeout(timer);
      document.documentElement.removeAttribute("data-idle");
    };
  }, []);
}
