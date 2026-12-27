"use client";

import { useState, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import type { SiteCopy } from "@/content/site";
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

export function Websites({ t }: { t: SiteCopy }) {
  const w = t.websites;
  const [lowered, setLowered] = useState(false);
  const [active, setActive] = useState(0);
  const project = w.projects[active];

  return (
    <Track
      id="websites"
      scene="websites"
      len={2.3}
      into="water"
      labelledBy="websites-title"
      frame={{ "data-lowered": lowered || undefined }}
    >
      <div className="layer" data-on={!lowered || undefined}>
        <Stage
          plate="web-surface"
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
      {w.projects.map((p, i) => (
        <div key={p.slug} className="layer" data-on={(lowered && i === active) || undefined}>
          <Stage plate={p.plate} focus={{ x: 0.6, y: 0.6 }} mobileFocus={{ x: 0.55, y: 0.35 }} fx={WEATHER[p.slug]} />
        </div>
      ))}

      <div className="copy copy-websites-surface" hidden={lowered}>
        <p className="t-eyebrow">{w.eyebrow}</p>
        <h2 id="websites-title" className="t-h2">
          <Lines text={w.title} />
        </h2>
        <p className="t-body">{w.text}</p>
        <div className="button-row">
          <Button variant="web" onClick={() => setLowered(true)} aria-controls="websites-cases">
            {w.lower}
          </Button>
        </div>
      </div>

      <div id="websites-cases" className="copy copy-websites-city" hidden={!lowered}>
        <p className="t-eyebrow">{w.eyebrow}</p>
        <ul className="case-selector" aria-label={w.selector}>
          {w.projects.map((p, i) => (
            <li key={p.slug}>
              <button
                type="button"
                aria-pressed={i === active}
                aria-controls="websites-case"
                onClick={() => setActive(i)}
              >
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
        <button type="button" className="link t-btn raise" onClick={() => setLowered(false)}>
          {w.raise}
        </button>
      </div>
    </Track>
  );
}
