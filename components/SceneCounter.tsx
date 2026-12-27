"use client";

import { useEffect, useState } from "react";
import { sceneOrder, type SiteCopy } from "@/content/site";

export function SceneCounter({ t }: { t: SiteCopy }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const els = sceneOrder
      .map((id) => document.querySelector<HTMLElement>(`[data-scene="${id}"]`))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setIndex(sceneOrder.indexOf(e.target.getAttribute("data-scene") as never));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const id = sceneOrder[index];
  return (
    <div className="scene-counter t-mono" aria-hidden="true">
      <span className="name">{t.scenes[id]}</span>
      <span>
        <span className="num">{String(index + 1).padStart(2, "0")}</span>
        <span>&nbsp;/&nbsp;{String(sceneOrder.length).padStart(2, "0")}</span>
      </span>
    </div>
  );
}
