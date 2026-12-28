"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteCopy } from "@/content/site";
import { plates } from "@/content/scenes";
import { hot } from "@/lib/hot";
import { Stage } from "../Stage";
import { Button } from "../Buttons";
import { Track } from "../Track";
import { Lines } from "@/lib/lines";
import { motion, useMotionEnabled } from "@/lib/motion";
import { soundCue } from "@/lib/sound";
import { veilShare } from "@/lib/film";
import { asset } from "@/lib/base";
import { Fog } from "./Ambient";

const { desktop: D, mobile: M } = plates.process;
const two = (n: number) => String(n).padStart(2, "0");

/** Track length in screens. With motion on, the scroll climbs the five locks:
 *  between the veils, each step gets an equal share of the pinned stretch. */
const LEN = 3.3;
const EDGE = veilShare(LEN);
const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Where in the stretch (0..1) step i sits, with its lock mostly full. */
const stepAt = (i: number, n: number) => EDGE + ((i + 0.62) / n) * (1 - 2 * EDGE);

export function Process({ t }: { t: SiteCopy }) {
  const p = t.process;
  const [active, setActive] = useState(0);
  const step = p.steps[active];
  const n = p.steps.length;
  const last = active === n - 1;
  const film = useMotionEnabled();

  // With motion on, the scroll position chooses the step and fills its lock.
  useEffect(() => {
    if (!film) return;
    const frame = document.querySelector<HTMLElement>(".scene-process");
    return motion.onProgress("process", (prog) => {
      const f = clamp((prog - EDGE) / (1 - 2 * EDGE)) * n;
      const i = Math.min(n - 1, Math.floor(f));
      frame?.style.setProperty("--fill", clamp(f - i).toFixed(3));
      setActive((was) => (was === i ? was : i));
    });
  }, [film, n]);

  const go = (i: number) => (film ? motion.scrollToScene("process", stepAt(i, n)) : setActive(i));

  // Each lock that opens is heard (not more than one gate at a time).
  const heard = useRef({ step: 0, at: 0 });
  useEffect(() => {
    const h = heard.current;
    if (active === h.step) return;
    h.step = active;
    const now = performance.now();
    if (now - h.at < 700) return;
    h.at = now;
    soundCue("gate");
  }, [active]);

  return (
    <Track id="process" scene="process" len={LEN} into="flare" labelledBy="process-title">
      <Stage
        plate="process-locks"
        alt={t.alts["process-locks"]}
        focus={{ x: 0.62, y: 0.6 }}
        mobileFocus={{ x: 0.55, y: 0.5 }}
        fx={<Fog top={0.62} />}
      >
        {D.chambers.map((c, i) => {
          const m = M.chambers[i];
          const state = i < active ? "done" : i === active ? "active" : "ahead";
          return (
            <div
              key={i}
              className="hot lock"
              data-state={state}
              style={hot([c.x, c.y], [m.x, m.y], { "--w": c.w, "--mw": m.w })}
              aria-hidden="true"
            >
              <span className="lock-water" />
              <button type="button" tabIndex={-1} className="lock-label t-mono" onClick={() => go(i)}>
                <span className="n">{two(i + 1)}</span>
                {i === active ? <span>{p.steps[i].name}</span> : null}
              </button>
              {i === active ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="lock-boat desktop-only" src={asset("/scenes/boat.webp")} alt="" loading="lazy" />
              ) : null}
            </div>
          );
        })}
      </Stage>

      <div className="copy copy-process">
        <p className="t-eyebrow">{p.eyebrow}</p>
        <h2 id="process-title" className="t-h2">
          <Lines text={p.title} />
        </h2>
        <p className="t-body">{p.text}</p>
      </div>

      <div className="copy copy-process-steps">
        <ol className="steps">
          {p.steps.map((s, i) => (
            <li key={s.name}>
              <button
                type="button"
                aria-pressed={i === active}
                aria-controls="process-step"
                onClick={() => go(i)}
              >
                <span className="t-mono n">{two(i + 1)}</span>
                <span className="name">{s.name}</span>
              </button>
            </li>
          ))}
        </ol>
        <div id="process-step" className="step-detail" aria-live="polite">
          <div key={active} className="step-swap">
          <h3 className="step-name">
            <span className="t-mono">
              {p.stepLabel} {two(active + 1)}
            </span>
            {step.name}
          </h3>
          <dl>
            <div>
              <dt className="t-mono">{p.labels.weDo}</dt>
              <dd>{step.weDo}</dd>
            </div>
            <div>
              <dt className="t-mono">{p.labels.youApprove}</dt>
              <dd>{step.youApprove}</dd>
            </div>
            <div>
              <dt className="t-mono">{p.labels.weNeed}</dt>
              <dd>{step.weNeed}</dd>
            </div>
          </dl>
          </div>
          <Button variant="process" onClick={() => go(last ? 0 : active + 1)}>
            {last ? p.first : p.next}
          </Button>
        </div>
      </div>
    </Track>
  );
}
