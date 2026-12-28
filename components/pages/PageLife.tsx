"use client";

import { useEffect } from "react";
import type { SiteCopy } from "@/content/site";
import type { SoundScene } from "@/lib/audio";
import { soundScene } from "@/lib/sound";
import { gpuLite } from "@/lib/film";
import { MotionToggle } from "../MotionToggle";

/**
 * For the pages outside the film: lets their fog and lights move (unless the
 * visitor asked for less motion, or the GPU is weak: html.lite),
 * chooses the sound's layer, and keeps the pause control in the corner where
 * the scene counter sits on the home page.
 */
export function PageLife({ t, sound }: { t: SiteCopy; sound: SoundScene }) {
  useEffect(() => {
    const root = document.documentElement;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const lite = gpuLite();
    const apply = () => root.classList.toggle("living", !calm.matches && !lite);
    apply();
    calm.addEventListener("change", apply);
    return () => {
      calm.removeEventListener("change", apply);
      root.classList.remove("living");
    };
  }, []);

  useEffect(() => soundScene(sound), [sound]);

  return (
    <div className="scene-counter t-mono">
      <MotionToggle t={t} />
    </div>
  );
}
