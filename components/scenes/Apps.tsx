"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import type { SiteCopy } from "@/content/site";
import { plates } from "@/content/scenes";
import { hot } from "@/lib/hot";
import { Stage } from "../Stage";
import { ButtonLink } from "../Buttons";
import { AppScreen } from "../AppScreen";
import { Track } from "../Track";
import { Lines } from "@/lib/lines";
import { Beams, Glow } from "./Ambient";

const { desktop: D, mobile: M } = plates.apps;

export function Apps({ t }: { t: SiteCopy }) {
  const a = t.apps;
  const [app, setApp] = useState(0);
  const [screen, setScreen] = useState(0);
  const project = a.projects[app];
  const current = project.screens[screen];

  return (
    <Track id="apps" scene="apps" len={2.3} into="fog" labelledBy="apps-title">
      <Stage plate="app-lensroom" focus={{ x: 0.6, y: 0.5 }} mobileFocus={{ x: 0.5, y: 0.3 }} fx={
          <>
            <Beams
              at={[D.lens.x, (D.lens.top + D.lens.bottom) / 2]}
              mAt={[M.lens.x, (M.lens.top + M.lens.bottom) / 2]}
            />
            <Glow
              at={[D.lens.x, (D.lens.top + D.lens.bottom) / 2]}
              mAt={[M.lens.x, (M.lens.top + M.lens.bottom) / 2]}
              size={D.lens.r * 2.2}
              kind="breathe"
            />
          </>
        }
      >
        <div
          className="hot lens-screen"
          style={hot([D.facet.x, D.facet.y], [M.facet.x, M.facet.y])}
          aria-live="polite"
        >
          <span className="visually-hidden">
            {project.name}, {current.label}
          </span>
          <div aria-hidden="true">
            <AppScreen app={project.name} screen={current.screen} />
          </div>
        </div>
        <div
          className="hot lens-tabs"
          style={hot([D.lens.x, D.lens.bottom + 0.06], [M.lens.x, M.lens.bottom - 0.005])}
        >
          <span className="t-mono lens-tabs-label">{a.screensLabel}</span>
          <div className="lens-tab-row">
            {project.screens.map((s, i) => (
              <button
                key={s.label}
                type="button"
                className="t-mono"
                aria-pressed={i === screen}
                onClick={() => setScreen(i)}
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
              <button
                type="button"
                aria-pressed={i === app}
                onClick={() => {
                  setApp(i);
                  setScreen(0);
                }}
              >
                <span className="tick" aria-hidden="true" />
                {p.name}
              </button>
            </li>
          ))}
        </ul>
        <div className="case case-small" aria-live="polite">
          <p className="case-type">{project.type}</p>
          <p className="t-body">{project.line}</p>
          <p className="concept-tag t-mono">{t.ui.concept}</p>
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
