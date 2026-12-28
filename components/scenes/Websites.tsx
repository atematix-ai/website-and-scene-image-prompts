"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { Link } from "@/i18n/navigation";
import type { SiteCopy } from "@/content/site";
import { motion, useMotionEnabled } from "@/lib/motion";
import { soundCue, soundSet } from "@/lib/sound";
import { veilShare } from "@/lib/film";
import { Stage } from "../Stage";
import { Button } from "../Buttons";
import { Track } from "../Track";
import { Lines } from "@/lib/lines";
import { Dust, Fog, Glow, Rain } from "./Ambient";

/** Each district has its own weather. */
const WEATHER: Record<string, ReactNode> = {
  "bonn-house": <Rain />,
  korsi: <Dust />,
};

const LEN = 3;
const EDGE = veilShare(LEN);
/** The stretch of the pinned scroll over which the sea drains. */
const DRAIN = [0.34, 0.56] as const;
const LOWER_AT = 0.64;
const RAISE_AT = EDGE + 0.05;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * "The city under the tide". `--tide` (0 full sea .. 1 drained) lives on the
 * scene frame and drives the picture in CSS: the sea's surface slides down
 * like a falling sheet of water, water runs down the towers above it and the
 * stone it leaves shines wet. With the film on, scrolling drains it and the
 * button scrolls to the drained part. Without it, the button plays the drain
 * (with reduced motion it simply shows the city).
 */
export function Websites({ t }: { t: SiteCopy }) {
  const w = t.websites;
  const film = useMotionEnabled();
  const [lowered, setLowered] = useState(false);
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const project = w.projects[active];

  const anchor = useRef<HTMLDivElement>(null);
  const tide = useRef(0);
  const low = useRef(false);
  const tween = useRef<gsap.core.Tween | null>(null);
  const wet = useRef(0);
  const focusNext = useRef<"city" | "surface" | null>(null);
  const lowerBtn = useRef<HTMLButtonElement>(null);
  const cases = useRef<HTMLUListElement>(null);

  const apply = (v: number) => {
    const frame = anchor.current?.closest<HTMLElement>(".scene");
    if (!frame) return;
    if (Math.abs(v - tide.current) > 0.0005) {
      // While the water moves, it pours down the towers (and you hear it).
      if (!frame.hasAttribute("data-draining")) soundSet("websites", "flow", 0.6, 0.4);
      frame.setAttribute("data-draining", "");
      window.clearTimeout(wet.current);
      wet.current = window.setTimeout(() => {
        frame.removeAttribute("data-draining");
        soundSet("websites", "flow", 0.14, 1.6);
      }, 600);
    }
    tide.current = v;
    frame.style.setProperty("--tide", v.toFixed(4));
    frame.toggleAttribute("data-full", v <= 0.001);
    frame.toggleAttribute("data-drained", v >= 0.999);
    const l = v >= 0.5;
    if (l !== low.current) {
      low.current = l;
      setLowered(l);
    }
  };

  // With the film on, the tide follows the scroll.
  useEffect(() => {
    if (!film) return;
    tween.current?.kill();
    return motion.onProgress("websites", (p) => apply(clamp01((p - DRAIN[0]) / (DRAIN[1] - DRAIN[0]))));
  }, [film]);

  useEffect(() => {
    apply(tide.current);
    return () => {
      tween.current?.kill();
      window.clearTimeout(wet.current);
    };
  }, []);

  // Keep the keyboard where the visitor is: on the cases after lowering, on
  // the button after raising.
  useEffect(() => {
    if (focusNext.current === "city" && lowered) {
      cases.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus({ preventScroll: true });
      focusNext.current = null;
    } else if (focusNext.current === "surface" && !lowered) {
      lowerBtn.current?.focus({ preventScroll: true });
      focusNext.current = null;
    }
  }, [lowered]);

  const setTide = (to: 0 | 1) => {
    if (film) {
      motion.scrollToScene("websites", to ? LOWER_AT : RAISE_AT);
      return;
    }
    tween.current?.kill();
    if (reduced()) return apply(to);
    const o = { v: tide.current };
    tween.current = gsap.to(o, {
      v: to,
      duration: 2.4 * Math.abs(to - o.v) + 0.2,
      ease: "power2.inOut",
      onUpdate: () => apply(o.v),
    });
  };

  const choose = (i: number) => {
    if (i === active) return;
    setPrev(reduced() ? null : active);
    setActive(i);
    soundCue("wave", { pan: document.dir === "rtl" ? -1 : 1 });
  };

  return (
    <Track
      id="websites"
      scene="websites"
      len={LEN}
      into="water"
      labelledBy="websites-title"
      frame={{ "data-lowered": lowered || undefined }}
    >
      {/* The districts, under the sea. A new one arrives on a wave. */}
      <div ref={anchor} className="districts">
        {w.projects.map((p, i) => (
          <div
            key={p.slug}
            className="district"
            data-on={i === active || i === prev || undefined}
            data-wave={(i === active && prev !== null) || undefined}
          >
            <div
              className="wave-clip"
              onAnimationEnd={(e) => {
                if (e.animationName === "wave-clip") setPrev(null);
              }}
            >
              <div className="wave-in">
                <Stage
                  plate={p.plate}
                  alt={i === active ? t.alts[p.plate] : undefined}
                  focus={{ x: 0.6, y: 0.6 }}
                  mobileFocus={{ x: 0.55, y: 0.35 }}
                  fx={WEATHER[p.slug]}
                />
              </div>
              <span className="wave-crest" aria-hidden="true" />
            </div>
          </div>
        ))}
      </div>

      <div className="falls" aria-hidden="true">
        <i />
        <i />
      </div>

      {/* The sea's surface, held in a box that slides down as the tide drains */}
      <div className="tide">
        <div className="tide-in">
          <Stage
            plate="web-surface"
            alt={t.alts["web-surface"]}
            focus={{ x: 0.58, y: 0.45 }}
            mobileFocus={{ x: 0.5, y: 0.4 }}
            fx={
              <>
                <Glow at={[0.6, 0.74]} mAt={[0.5, 0.7]} size={0.42} kind="breathe" />
                <Fog top={0.5} />
              </>
            }
          />
        </div>
        <span className="tide-edge" aria-hidden="true" />
      </div>

      <div className="copy copy-websites-surface" hidden={lowered}>
        <p className="t-eyebrow">{w.eyebrow}</p>
        <h2 id="websites-title" className="t-h2">
          <Lines text={w.title} />
        </h2>
        <p className="t-body">{w.text}</p>
        <div className="button-row">
          <Button
            ref={lowerBtn}
            variant="web"
            aria-controls="websites-cases"
            onClick={() => {
              focusNext.current = "city";
              setTide(1);
            }}
          >
            {w.lower}
          </Button>
        </div>
      </div>

      <div id="websites-cases" className="copy copy-websites-city" hidden={!lowered}>
        <p className="t-eyebrow">{w.eyebrow}</p>
        <ul ref={cases} className="case-selector" aria-label={w.selector}>
          {w.projects.map((p, i) => (
            <li key={p.slug}>
              <button type="button" aria-pressed={i === active} aria-controls="websites-case" onClick={() => choose(i)}>
                <span className="tick" aria-hidden="true" />
                {p.name}
              </button>
            </li>
          ))}
        </ul>
        <div id="websites-case" className="case" aria-live="polite">
          <h3 className="t-h2 case-name">{project.name}</h3>
          <p className="case-type">{project.type}</p>
          <p className="t-body">{project.line}</p>
          <p className="concept-tag t-mono">{t.ui.concept}</p>
        </div>
        <div className="button-row">
          <Link prefetch={false} href={`/work/${project.slug}`} className="btn btn-primary t-btn">
            <span>{w.caseStudy}</span>
          </Link>
          <Link prefetch={false} href="/how/websites" className="btn btn-web t-btn">
            <span className="ticks" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span>{w.how}</span>
          </Link>
        </div>
        <button
          type="button"
          className="link t-btn raise"
          onClick={() => {
            focusNext.current = "surface";
            setTide(0);
          }}
        >
          {w.raise}
        </button>
      </div>
    </Track>
  );
}
