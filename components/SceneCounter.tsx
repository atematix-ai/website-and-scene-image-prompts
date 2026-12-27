"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { sceneOrder, type SiteCopy } from "@/content/site";
import { useActiveScene, useMotionEnabled } from "@/lib/motion";

const STILL = "nawwa:still";

// Whether the visitor paused the motion: html[data-still], set before the
// first paint by the head script, so the server always renders "Pause".
const stillSubs = new Set<() => void>();
const subStill = (fn: () => void) => {
  stillSubs.add(fn);
  return () => void stillSubs.delete(fn);
};
const isStill = () => document.documentElement.dataset.still === "1";
const setStill = (still: boolean) => {
  if (still) document.documentElement.dataset.still = "1";
  else delete document.documentElement.dataset.still;
  try {
    if (still) localStorage.setItem(STILL, "1");
    else localStorage.removeItem(STILL);
  } catch {
    /* the choice lasts for this visit only */
  }
  stillSubs.forEach((fn) => fn());
};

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
  const still = useSyncExternalStore(subStill, isStill, () => false);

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

  const toggle = () => setStill(!still);

  const index = film ? Math.max(0, sceneOrder.indexOf(active as never)) : seen;
  const id = sceneOrder[index];
  return (
    <div className="scene-counter t-mono">
      <button type="button" className="motion-toggle t-mono" onClick={toggle}>
        <span className="motion-icon" aria-hidden="true" data-still={still || undefined} />
        {still ? t.ui.playMotion : t.ui.pauseMotion}
      </button>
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
