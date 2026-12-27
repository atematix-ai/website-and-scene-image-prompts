"use client";

import { useSyncExternalStore } from "react";

/**
 * Shared state between the scroll director and the scenes. The director
 * (components/motion/Director.tsx) owns scrolling; scenes only listen.
 *
 * - `enabled`: the film runs (pinned scenes, camera moves). False with
 *   reduced motion, on short screens and before the director starts.
 * - `active`: the scene on screen now.
 * - progress: 0..1 through each scene's pinned stretch, sent every frame to
 *   listeners (never stored in React state).
 */

type Fn = () => void;
type ProgressFn = (p: number) => void;

let enabled = false;
let active = "hero";
const enabledSubs = new Set<Fn>();
const activeSubs = new Set<Fn>();
const progressSubs = new Map<string, Set<ProgressFn>>();
const lastProgress = new Map<string, number>();
let goTo: ((scene: string, at?: number, done?: () => void) => void) | null = null;

const sub = (set: Set<Fn>) => (fn: Fn) => {
  set.add(fn);
  return () => void set.delete(fn);
};

export const motion = {
  setEnabled(v: boolean) {
    if (v === enabled) return;
    enabled = v;
    enabledSubs.forEach((f) => f());
  },
  setActive(id: string) {
    if (id === active) return;
    active = id;
    activeSubs.forEach((f) => f());
  },
  emitProgress(id: string, p: number) {
    lastProgress.set(id, p);
    progressSubs.get(id)?.forEach((f) => f(p));
  },
  onProgress(id: string, fn: ProgressFn) {
    let set = progressSubs.get(id);
    if (!set) progressSubs.set(id, (set = new Set()));
    set.add(fn);
    const p = lastProgress.get(id);
    if (p !== undefined) fn(p);
    return () => void set.delete(fn);
  },
  /** Scroll to a point (0..1) of a scene's pinned stretch. `done` runs when
   *  the scroll arrives (not if another scroll takes over). */
  scrollToScene(id: string, at?: number, done?: () => void) {
    goTo?.(id, at, done);
  },
  setScroller(fn: typeof goTo) {
    goTo = fn;
  },
  get enabled() {
    return enabled;
  },
  get active() {
    return active;
  },
};

const subEnabled = sub(enabledSubs);
const subActive = sub(activeSubs);

export function useMotionEnabled() {
  return useSyncExternalStore(subEnabled, () => enabled, () => false);
}

export function useActiveScene() {
  return useSyncExternalStore(subActive, () => active, () => "hero");
}
