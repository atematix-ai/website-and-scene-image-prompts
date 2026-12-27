"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { plates } from "@/content/scenes";

const { desktop: D, mobile: M } = plates.hero;

/** The hero's separate depth layers, back to front, and the point each one
 *  scales around (the Ring's centre, the boat). */
const LAYERS = [
  { name: "sky", o: [0.5, D.horizon], mo: [0.5, M.horizon] },
  { name: "ring", o: [D.ringApex[0], D.horizon], mo: [M.ringApex[0], M.horizon] },
  { name: "fog", o: [0.5, D.horizon], mo: [0.5, M.horizon] },
  { name: "boat", o: D.boat, mo: M.boat },
] as const;

/**
 * With motion on, the hero swaps its single painted plate for its four depth
 * layers once the page has loaded, so they move apart with the pointer and
 * the camera. The plate stays the first thing to load (it is the LCP image);
 * the layers follow when the network is quiet. With reduced motion they are
 * never fetched.
 */
export function HeroLayers() {
  const box = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    if (!document.documentElement.classList.contains("motion")) return;
    let idle = 0;
    const go = () => {
      const ric = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 200));
      idle = ric(() => setLoad(true)) as number;
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      (window.cancelIdleCallback ?? window.clearTimeout)(idle);
    };
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!load || !el) return;
    const imgs = [...el.querySelectorAll("img")];
    let alive = true;
    Promise.all(imgs.map((i) => i.decode().catch(() => undefined))).then(() => {
      if (alive) el.closest(".stage")?.setAttribute("data-layers", "");
    });
    return () => {
      alive = false;
    };
  }, [load]);

  return (
    <div ref={box} className="hero-layers">
      {LAYERS.map((l) => (
        <div
          key={l.name}
          className={`hl hl-${l.name}`}
          style={{ "--ox": l.o[0], "--oy": l.o[1], "--mox": l.mo[0], "--moy": l.mo[1] } as CSSProperties}
        >
          {load ? (
            <picture>
              <source media="(max-aspect-ratio: 1/1)" srcSet={`/scenes/hero-${l.name}-m.webp`} />
              <img src={`/scenes/hero-${l.name}.webp`} alt="" decoding="async" />
            </picture>
          ) : null}
        </div>
      ))}
    </div>
  );
}
