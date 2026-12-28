"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteCopy } from "@/content/site";

/** Noury, the folded-metal gull: a small guide with four answers. */
export function GullMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" className={className} aria-hidden="true">
      {/* far wing */}
      <path d="M13.5 25.5 17.6 9.4l5 14.6z" fill="#1b2740" />
      {/* tail */}
      <path d="M11 26.2 3.6 23.4l4.6 6.1z" fill="#3a4d6e" />
      {/* body, two folds */}
      <path d="M11 26.2 30.4 22.4 27.6 30.2 14.6 30.6z" fill="#5d6f91" />
      <path d="M14.6 30.6 27.6 30.2 30.4 22.4 34.4 25z" fill="#2c3b58" />
      {/* near wing, raised */}
      <path d="M16.4 26.3 25.2 6.6 28.6 23.4z" fill="#8a94ab" />
      <path d="M25.2 6.6 28.6 23.4 22.6 24.6z" fill="#c3cbdd" />
      {/* head and beak */}
      <path d="M30.4 22.4 35.1 16.6 39.2 18.8 34.4 25z" fill="#aeb8cc" />
      <path d="M39.2 18.8 43.2 20.4 38 21.2z" fill="#e9dec4" />
      <circle className="gull-eye" cx="35.8" cy="19.4" r="1" />
    </svg>
  );
}

export function Gull({ t }: { t: SiteCopy }) {
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  // A blink every few seconds while the page is alive (not paused, not
  // hidden, motion allowed): one class for a tenth of a second.
  useEffect(() => {
    const root = document.documentElement;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let off = 0;
    const id = window.setInterval(() => {
      const b = button.current;
      const alive = root.classList.contains("motion-ready") || root.classList.contains("living");
      if (!b || !alive || calm.matches || root.dataset.still || document.hidden) return;
      b.dataset.blink = "";
      off = window.setTimeout(() => delete b.dataset.blink, 110);
    }, 6500);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(off);
    };
  }, []);

  useEffect(() => {
    if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
      void import("@oddbird/popover-polyfill");
    }
    const el = panel.current;
    if (!el) return;
    const onToggle = (e: Event) => setOpen((e as ToggleEvent).newState === "open");
    el.addEventListener("toggle", onToggle);
    return () => el.removeEventListener("toggle", onToggle);
  }, []);

  return (
    <div className="gull-wrap">
      <button
        ref={button}
        type="button"
        className="gull-button t-btn"
        popoverTarget="noury"
        aria-expanded={open}
      >
        <GullMark />
        <span className="label">{t.guide.button}</span>
      </button>
      <div ref={panel} id="noury" popover="auto" className="guide-panel" aria-labelledby="noury-title">
        <h2 id="noury-title">{t.guide.title}</h2>
        <p className="intro">{t.guide.intro}</p>
        {t.guide.qa.map((item) => (
          <details key={item.q} name="noury-qa">
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
        <button
          type="button"
          className="close t-btn"
          aria-label={t.guide.close}
          onClick={() => {
            panel.current?.hidePopover();
            button.current?.focus();
          }}
        >
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.3" />
          </svg>
        </button>
      </div>
    </div>
  );
}
