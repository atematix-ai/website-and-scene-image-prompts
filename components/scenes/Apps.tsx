"use client";

import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import gsap from "gsap";
import { Link } from "@/i18n/navigation";
import type { SiteCopy } from "@/content/site";
import { plates } from "@/content/scenes";
import { hot } from "@/lib/hot";
import { motion, useMotionEnabled } from "@/lib/motion";
import { soundCue, soundSet } from "@/lib/sound";
import { veilShare } from "@/lib/film";
import { useIdleHints } from "@/lib/idle";
import { Stage } from "../Stage";
import { ButtonLink } from "../Buttons";
import { AppScreen } from "../AppScreen";
import { Track } from "../Track";
import { Lines } from "@/lib/lines";
import { Beams, Glow } from "./Ambient";

const { desktop: D, mobile: M } = plates.apps;

const LEN = 3;
const EDGE = veilShare(LEN);
/** The stretch of the pinned scroll over which the lens turns. */
const SPAN = [EDGE + 0.06, 1 - EDGE - 0.06] as const;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const facetAt = (i: number, n: number) => SPAN[0] + (i / (n - 1)) * (SPAN[1] - SPAN[0]);
/** Scroll turns the lens in soft steps: it rests on each facet for a while. */
const fromScroll = (p: number, n: number) => {
  const x = clamp((p - SPAN[0]) / (SPAN[1] - SPAN[0]), 0, 1) * (n - 1);
  const k = Math.min(n - 2, Math.floor(x));
  return k + smooth(0.28, 0.72, x - k);
};
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rtl = () => document.documentElement.dir === "rtl";

/**
 * "The lens room". The Fresnel lens is a drum with one app on each facet.
 * Its turn (`--rot`, in facets) comes from the scroll, a drag, the arrow keys
 * or the app buttons; it always comes to rest softly on a facet, and the
 * facet facing the viewer lights up.
 */
export function Apps({ t }: { t: SiteCopy }) {
  const a = t.apps;
  const n = a.projects.length;
  const film = useMotionEnabled();
  const [app, setApp] = useState(0);
  const [screens, setScreens] = useState<number[]>(() => a.projects.map(() => 0));
  const [turned, setTurned] = useState(false);
  const project = a.projects[app];
  useIdleHints();

  const drum = useRef<HTMLDivElement>(null);
  const rot = useRef(0);
  const current = useRef(0);
  const pending = useRef(0);
  const tween = useRef<gsap.core.Tween | null>(null);
  const drag = useRef<{ x: number; r: number; moved: boolean; t: number; v: number } | null>(null);
  const dragged = useRef(false);

  const render = (r: number) => {
    rot.current = r;
    const el = drum.current;
    if (!el) return;
    el.style.setProperty("--rot", r.toFixed(4));
    el.querySelectorAll<HTMLElement>(".lens-face").forEach((f, i) => {
      const lit = Math.pow(Math.max(0, Math.cos(((i - r) * 2 * Math.PI) / n)), 2);
      f.style.setProperty("--lit", lit.toFixed(3));
    });
    const i = Math.round(clamp(r, 0, n - 1));
    if (i !== current.current) {
      current.current = i;
      setApp(i);
      soundCue("facet", { i });
    }
  };

  const onScroll = useEffectEvent((p: number) => {
    if (pending.current || drag.current) return;
    tween.current?.kill();
    render(fromScroll(p, n));
  });
  const onMount = useEffectEvent(() => render(rot.current));

  useEffect(() => {
    onMount();
    return () => {
      tween.current?.kill();
    };
  }, []);

  useEffect(() => {
    if (!film) return;
    return motion.onProgress("apps", onScroll);
  }, [film]);

  const go = (target: number) => {
    const i = clamp(Math.round(target), 0, n - 1);
    setTurned(true);
    tween.current?.kill();
    const o = { r: rot.current };
    soundSet("apps", "turn", 1, 0.2);
    window.setTimeout(() => soundSet("apps", "turn", 0, 1.2), 500);
    const turn = () =>
      (tween.current = gsap.to(o, { r: i, duration: reduced() ? 0 : 0.75, ease: "power3.out", onUpdate: () => render(o.r) }));
    if (!film) return void turn();
    // Turn now, and bring the scroll to the same facet so the two agree.
    const token = ++pending.current;
    const release = () => {
      if (pending.current === token) pending.current = 0;
    };
    turn();
    motion.scrollToScene("apps", facetAt(i, n), release);
    window.setTimeout(release, 1500);
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button > 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    tween.current?.kill();
    dragged.current = false;
    drag.current = { x: e.clientX, r: rot.current, moved: false, t: performance.now(), v: 0 };
  };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 5) return;
    d.moved = true;
    e.currentTarget.dataset.dragging = "";
    // One facet per lens-width of travel, with a little give past the ends.
    const per = e.currentTarget.getBoundingClientRect().width * 0.9;
    let r = d.r - (dx / per) * (rtl() ? -1 : 1);
    if (r < 0) r *= 0.3;
    if (r > n - 1) r = n - 1 + (r - (n - 1)) * 0.3;
    const now = performance.now();
    d.v = (r - rot.current) / Math.max(1, now - d.t);
    d.t = now;
    render(r);
  };
  const onPointerEnd = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    delete e.currentTarget.dataset.dragging;
    if (!d.moved) return;
    dragged.current = true;
    go(rot.current + clamp(d.v * 180, -0.6, 0.6));
  };

  return (
    <Track id="apps" scene="apps" len={LEN} into="fog" labelledBy="apps-title">
      <Stage
        plate="app-lensroom"
        alt={t.alts["app-lensroom"]}
        focus={{ x: 0.6, y: 0.5 }}
        mobileFocus={{ x: 0.5, y: 0.3 }}
        fx={
          <>
            <Beams at={[D.lens.x, (D.lens.top + D.lens.bottom) / 2]} mAt={[M.lens.x, (M.lens.top + M.lens.bottom) / 2]} />
            <Glow
              at={[D.lens.x, (D.lens.top + D.lens.bottom) / 2]}
              mAt={[M.lens.x, (M.lens.top + M.lens.bottom) / 2]}
              size={D.lens.r * 2.2}
              kind="breathe"
            />
          </>
        }
      >
        {/* The drum of facets, one app on each */}
        <div
          className="hot lens-screen"
          aria-hidden="true"
          style={hot([D.facet.x, D.facet.y], [M.facet.x, M.facet.y], { "--lr": D.lens.r, "--mlr": M.lens.r })}
        >
          <div ref={drum} className="lens-drum">
            {a.projects.map((p, i) => (
              <div key={p.slug} className="lens-face" style={{ "--i": i } as CSSProperties}>
                <AppScreen app={p.name} screen={p.screens[screens[i]].screen} />
              </div>
            ))}
          </div>
        </div>

        {/* The handle: the whole lens. Drag it, click it, or use the arrow keys. */}
        <button
          type="button"
          className="hot lens-handle"
          style={hot(
            [D.lens.x, (D.lens.top + D.lens.bottom) / 2],
            [M.lens.x, (M.lens.top + M.lens.bottom) / 2],
            { "--w": D.lens.r * 2, "--h": D.lens.bottom - D.lens.top, "--mw": M.lens.r * 2, "--mh": M.lens.bottom - M.lens.top },
          )}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onLostPointerCapture={onPointerEnd}
          onClick={() => {
            if (dragged.current) {
              dragged.current = false;
              return;
            }
            go((current.current + 1) % n);
          }}
          onKeyDown={(e) => {
            const fwd = rtl() ? "ArrowLeft" : "ArrowRight";
            const back = rtl() ? "ArrowRight" : "ArrowLeft";
            const to =
              e.key === fwd ? current.current + 1 : e.key === back ? current.current - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
            if (to === null) return;
            e.preventDefault();
            go(to);
          }}
        >
          <span className="visually-hidden">
            {a.turn}. {a.turnKeys}
          </span>
        </button>
        <span
          className="hot idle-hint hint-lens"
          aria-hidden="true"
          data-used={turned || undefined}
          style={hot([D.lens.x + D.lens.r + 0.035, (D.lens.top + D.lens.bottom) / 2], [M.lens.x, M.facet.y + M.facet.h / 2 + 0.05])}
        >
          {a.turn}
        </span>

        <div className="hot lens-tabs" style={hot([D.lens.x, D.lens.bottom + 0.06], [M.lens.x, M.lens.bottom - 0.05])}>
          <span className="t-mono lens-tabs-label">{a.screensLabel}</span>
          <div className="lens-tab-row">
            {project.screens.map((s, i) => (
              <button
                key={s.label}
                type="button"
                className="t-mono"
                aria-pressed={i === screens[app]}
                aria-label={`${project.name}: ${s.label}`}
                onClick={() => setScreens((v) => v.map((x, j) => (j === app ? i : x)))}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </Stage>

      <div className="copy copy-apps">
        <p className="t-eyebrow">{a.eyebrow}</p>
        <h2 id="apps-title" className="t-h2">
          <Lines text={a.title} />
        </h2>
        <p className="t-body">{a.text}</p>

        <ul className="case-selector case-selector-row" aria-label={a.selector}>
          {a.projects.map((p, i) => (
            <li key={p.slug}>
              <button type="button" aria-pressed={i === app} onClick={() => go(i)}>
                <span className="tick" aria-hidden="true" />
                {p.name}
              </button>
            </li>
          ))}
        </ul>
        <div className="case case-small" aria-live="polite">
          <p className="visually-hidden">
            {a.position.replace("{name}", project.name).replace("{i}", String(app + 1)).replace("{n}", String(n))}
          </p>
          <p className="case-type">{project.type}</p>
          <p className="t-body">{project.line}</p>
          <p className="concept-tag t-mono">{t.ui.concept}</p>
          <Link prefetch={false} href={`/work/${project.slug}`} className="link case-link t-btn">
            {t.websites.caseStudy}
          </Link>
        </div>

        <div className="button-row">
          <ButtonLink href="#start" variant="app">
            {a.discuss}
          </ButtonLink>
          <Link prefetch={false} href="/how/apps" className="btn btn-secondary t-btn">
            <span>{a.how}</span>
          </Link>
        </div>
      </div>
    </Track>
  );
}
