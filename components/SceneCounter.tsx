"use client";

import { useEffect, useState } from "react";
import { sceneOrder, type SiteCopy } from "@/content/site";
import { useActiveScene, useMotionEnabled } from "@/lib/motion";
import { soundScene } from "@/lib/sound";
import { MotionToggle } from "./MotionToggle";

/**
 * Bottom-right: the scene counter, and the control that pauses the scenes'
 * living motion (fog, rain, lights). WCAG 2.2.2 asks for one, since that
 * motion starts by itself and never ends. The choice is remembered; the head
 * script applies it before the first paint.
 */
export function SceneCounter({ t }: { t: SiteCopy }) {
  const film = useMotionEnabled();
  const active = useActiveScene();
  const [seen, setSeen] = useState(0);

  // Without the film, follow the scene that crosses the middle of the screen.
  useEffect(() => {
    if (film) return;
    const els = sceneOrder
      .map((id) => document.querySelector<HTMLElement>(`[data-scene="${id}"]`))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setSeen(sceneOrder.indexOf(e.target.getAttribute("data-scene") as never));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [film]);

  const index = film ? Math.max(0, sceneOrder.indexOf(active as never)) : seen;
  const id = sceneOrder[index];
  // The scene on screen chooses the sound's layer.
  useEffect(() => soundScene(id), [id]);
  return (
    <div className="scene-counter t-mono">
      <MotionToggle t={t} />
      <span className="count" aria-hidden="true">
        <span className="name">{t.scenes[id]}</span>
        <span>
          <span className="num">{String(index + 1).padStart(2, "0")}</span>
          <span>&nbsp;/&nbsp;{String(sceneOrder.length).padStart(2, "0")}</span>
        </span>
      </span>
    </div>
  );
}
