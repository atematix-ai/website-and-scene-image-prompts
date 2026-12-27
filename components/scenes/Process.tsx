"use client";

import { useState } from "react";
import type { SiteCopy } from "@/content/site";
import { plates } from "@/content/scenes";
import { hot } from "@/lib/hot";
import { Stage } from "../Stage";
import { Button } from "../Buttons";

const { desktop: D, mobile: M } = plates.process;
const two = (n: number) => String(n).padStart(2, "0");

export function Process({ t }: { t: SiteCopy }) {
  const p = t.process;
  const [active, setActive] = useState(0);
  const step = p.steps[active];
  const last = active === p.steps.length - 1;

  return (
    <section id="process" className="scene scene-process" data-scene="process" aria-labelledby="process-title">
      <Stage plate="process-locks" focus={{ x: 0.62, y: 0.6 }} mobileFocus={{ x: 0.55, y: 0.5 }}>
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
              <button type="button" tabIndex={-1} className="lock-label t-mono" onClick={() => setActive(i)}>
                <span className="n">{two(i + 1)}</span>
                {i === active ? <span>{p.steps[i].name}</span> : null}
              </button>
              {i === active ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="lock-boat desktop-only" src="/scenes/boat.webp" alt="" loading="lazy" />
              ) : null}
            </div>
          );
        })}
      </Stage>

      <div className="copy copy-process">
        <p className="t-eyebrow">{p.eyebrow}</p>
        <h2 id="process-title" className="t-h2">
          {p.title}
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
                onClick={() => setActive(i)}
              >
                <span className="t-mono n">{two(i + 1)}</span>
                <span className="name">{s.name}</span>
              </button>
            </li>
          ))}
        </ol>
        <div id="process-step" className="step-detail" aria-live="polite">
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
          <Button variant="process" onClick={() => setActive(last ? 0 : active + 1)}>
            {last ? p.first : p.next}
          </Button>
        </div>
      </div>
    </section>
  );
}
