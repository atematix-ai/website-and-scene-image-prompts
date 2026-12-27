"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { plates } from "@/content/scenes";
import { hot } from "@/lib/hot";
import { heroFx } from "@/lib/hero-fx";
import { useIdleHints } from "@/lib/idle";
import { soundCue } from "@/lib/sound";

const { desktop: D, mobile: M } = plates.hero;

// The Ring's upper half, above the waterline, as a hit area.
const RING_W = 0.42;
const RING_MW = 0.84;
const ringH = (hz: number, apex: number) => hz - apex + 0.03;

// A press on any of these is the control's, not the water's.
const CONTROLS = "a, button, input, textarea, select, label, summary, [role=button]";

/**
 * The hero's hidden interactions: touch the water to send ripples through the
 * reflection, and press and hold the Ring (mouse, touch, Space or Enter) to
 * spread its glass panes in the air. Hints appear after four idle seconds.
 *
 * The water answers a press anywhere below the horizon, the headline
 * included (on a phone the copy covers most of the sea), but never one on a
 * link or a button.
 */
export function HeroTouch({ hints, help }: { hints: { water: string; ring: string }; help: string }) {
  const uid = useId();
  const [usedWater, setUsedWater] = useState(false);
  const [usedRing, setUsedRing] = useState(false);
  const holding = useRef(false);
  const delay = useRef(0);
  useIdleHints();

  const start = () => {
    window.clearTimeout(delay.current);
    if (holding.current) return;
    holding.current = true;
    heroFx.hold(true);
    soundCue("panes");
    setUsedRing(true);
  };
  const stop = () => {
    window.clearTimeout(delay.current);
    if (!holding.current) return;
    holding.current = false;
    heroFx.hold(false);
    soundCue("settle");
  };
  const isHoldKey = (k: string) => k === " " || k === "Enter";

  const anchor = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const scene = anchor.current?.closest<HTMLElement>(".scene");
    if (!scene) return;
    const down = (e: PointerEvent) => {
      if (e.button > 0 || !e.isPrimary) return;
      if ((e.target as Element).closest(CONTROLS)) return;
      if (!heroFx.ripple(e.clientX, e.clientY)) return;
      setUsedWater(true);
      soundCue("drop", { pan: (e.clientX / innerWidth) * 2 - 1 });
    };
    scene.addEventListener("pointerdown", down);
    return () => scene.removeEventListener("pointerdown", down);
  }, []);

  return (
    <>
      <button
        type="button"
        className="hot ring-hold"
        aria-describedby={`${uid}-help`}
        style={hot(
          [D.ringApex[0], (D.ringApex[1] + D.horizon) / 2],
          [M.ringApex[0], (M.ringApex[1] + M.horizon) / 2],
          { "--w": RING_W, "--mw": RING_MW, "--h": ringH(D.horizon, D.ringApex[1]), "--mh": ringH(M.horizon, M.ringApex[1]) },
        )}
        onPointerEnter={heroFx.want}
        onFocus={heroFx.want}
        onPointerDown={(e) => {
          if (e.button > 0) return;
          heroFx.want();
          e.currentTarget.setPointerCapture(e.pointerId);
          // On touch, wait a moment: a finger that starts to scroll is not a hold.
          if (e.pointerType === "touch") delay.current = window.setTimeout(start, 160);
          else start();
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onKeyDown={(e) => {
          if (!isHoldKey(e.key)) return;
          e.preventDefault();
          if (!e.repeat) start();
        }}
        onKeyUp={(e) => {
          if (!isHoldKey(e.key)) return;
          e.preventDefault();
          stop();
        }}
        onBlur={stop}
        onContextMenu={(e) => e.preventDefault()}
      >
        <span className="visually-hidden">{hints.ring}</span>
      </button>
      <span id={`${uid}-help`} hidden>
        {help}
      </span>

      <span
        ref={anchor}
        className="hot idle-hint hint-water"
        data-used={usedWater || undefined}
        aria-hidden="true"
        style={hot([D.boat[0] + 0.13, D.boat[1] + 0.07], [M.boat[0] + 0.3, M.boat[1] - 0.025])}
      >
        {hints.water}
      </span>
      <span
        className="hot idle-hint hint-ring"
        data-used={usedRing || undefined}
        aria-hidden="true"
        style={hot([D.ringApex[0], D.horizon - 0.11], [M.ringApex[0], M.horizon - 0.08]) as CSSProperties}
      >
        {hints.ring}
      </span>
    </>
  );
}
