"use client";

import { useSyncExternalStore } from "react";
import { createSound, FADE, MAX_VOLUME, type Cue, type Sound, type SoundScene } from "./audio";

/**
 * Sound: the visitor's choice (shared by the threshold and the header
 * toggle, and remembered), and the live audio it drives.
 *
 * Off until the visitor chooses. Browsers only let audio start from a click,
 * a tap or a key press, so `setSound(true)` must be called from one; a
 * returning visitor who left sound on hears it from their first click or key
 * press. The sound pauses while the tab is hidden.
 */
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
  if (on) play();
  else pause();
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

/* ---------- The live audio ---------- */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let sound: Sound | null = null;
let scene: SoundScene = "hero";

function ensure(): boolean {
  if (sound) return true;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return false;
  try {
    // Ambient: respects the phone's silent switch and mixes with other audio.
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = "ambient";
    ctx = new AC({ latencyHint: "playback" });
  } catch {
    return false;
  }
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  sound = createSound(ctx, master);
  sound.scene(scene);
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else if (read()) void ctx.resume();
  });
  return true;
}

function level(to: number, dur: number) {
  if (!ctx || !master) return;
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(master.gain.value, t);
  master.gain.linearRampToValueAtTime(to, t + dur);
}

let sleep = 0;
function play() {
  if (!ensure() || !ctx) return;
  window.clearTimeout(sleep);
  if (!document.hidden) void ctx.resume();
  level(MAX_VOLUME, FADE);
}

function pause() {
  if (!ctx) return;
  level(0, 0.6);
  window.clearTimeout(sleep);
  sleep = window.setTimeout(() => {
    if (!read()) void ctx?.suspend();
  }, 700);
}

const live = () => !!sound && !!ctx && ctx.state === "running" && read();

/** For a visitor who left sound on: start it at their first click or key. */
export function armSound() {
  if (!read() || sound) return () => {};
  const go = () => {
    off();
    if (read()) play();
  };
  const off = () => {
    window.removeEventListener("pointerdown", go, true);
    window.removeEventListener("keydown", go, true);
  };
  window.addEventListener("pointerdown", go, true);
  window.addEventListener("keydown", go, true);
  return off;
}

/** The scene (or page) on screen: its layer crossfades in. */
export function soundScene(id: SoundScene) {
  scene = id;
  sound?.scene(id);
}

/** Move a layer's control (the tide's flow, the lens's turn). */
export function soundSet(layer: SoundScene, param: string, v: number, dur?: number) {
  if (live()) sound?.set(layer, param, v, dur);
}

/** A short sound for an interaction. Silent unless sound is on. */
export function soundCue(name: Cue, o?: { pan?: number; i?: number }) {
  if (live()) sound?.cue(name, o);
}
