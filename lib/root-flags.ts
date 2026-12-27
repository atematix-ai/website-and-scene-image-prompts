"use client";

import { applyStill } from "./still";

/**
 * Flags on <html> that the head script sets before the first paint:
 * data-returning (skip the threshold) and data-still (motion paused).
 * Changing language replaces <html>'s attributes, so they are put back
 * after every page change, before anything reads them.
 */
const VISITED = "nawwa:visited";
let entered = false;

export function markEntered() {
  entered = true;
  document.documentElement.dataset.returning = "1";
  try {
    localStorage.setItem(VISITED, "1");
  } catch {
    /* private mode: the threshold returns next visit, not this one */
  }
}

export function applyRootFlags() {
  let visited = entered;
  try {
    visited ||= !!localStorage.getItem(VISITED);
  } catch {
    /* storage unavailable */
  }
  if (visited) document.documentElement.dataset.returning = "1";
  applyStill();
}
