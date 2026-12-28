"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { plates } from "@/content/scenes";
import { heroFx } from "@/lib/hero-fx";
import { asset } from "@/lib/base";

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
 * fetched only if the visitor reaches for the Ring (heroFx.want()).
 *
 * Two canvases ride on the layers: the sea's ripples, between the Ring and
 * the fog, and the Ring's loose panes, inside the Ring's own layer so they
 * move with it. lib/hero-fx.ts draws both.
 */
export function HeroLayers() {
  const box = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const now = () => setLoad(true);
    window.addEventListener("nawwa:layers", now, { once: true });
    if (!document.documentElement.classList.contains("motion")) return () => window.removeEventListener("nawwa:layers", now);
    let idle = 0;
    const go = () => {
      const ric = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 200));
      idle = ric(() => setLoad(true)) as number;
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("nawwa:layers", now);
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
      const stage = el.closest<HTMLElement>(".stage");
      if (!alive || !stage) return;
      stage.setAttribute("data-layers", "");
      const q = <T extends Element>(s: string) => el.querySelector<T>(s)!;
      heroFx.attach({
        stage,
        ringBox: q<HTMLElement>(".hl-ring"),
        sky: q<HTMLImageElement>(".hl-sky img"),
        ring: q<HTMLImageElement>(".hl-ring img"),
        water: q<HTMLCanvasElement>(".hl-water"),
        panes: q<HTMLCanvasElement>(".hl-panes"),
      });
    });
    return () => {
      alive = false;
      heroFx.detach();
    };
  }, [load]);

  return (
    <div
      ref={box}
      className="hero-layers"
      style={{ "--hz": D.horizon, "--mhz": M.horizon } as CSSProperties}
    >
      {LAYERS.map((l) => (
        <Fragment key={l.name}>
          {l.name === "fog" && load ? <canvas className="hl-water" aria-hidden="true" /> : null}
          <div
            className={`hl hl-${l.name}`}
            style={{ "--ox": l.o[0], "--oy": l.o[1], "--mox": l.mo[0], "--moy": l.mo[1] } as CSSProperties}
          >
            {load ? (
              <picture>
                <source media="(max-aspect-ratio: 1/1)" srcSet={asset(`/scenes/hero-${l.name}-m.webp`)} />
                <img src={asset(`/scenes/hero-${l.name}.webp`)} alt="" decoding="async" />
              </picture>
            ) : null}
            {l.name === "ring" && load ? <canvas className="hl-panes" aria-hidden="true" /> : null}
          </div>
        </Fragment>
      ))}
    </div>
  );
}
