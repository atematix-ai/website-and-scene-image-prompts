import type { CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import type { SiteCopy, WebProject, AppProject } from "@/content/site";
import { plates } from "@/content/scenes";
import { hot } from "@/lib/hot";
import { Header, SceneLink } from "../Header";
import { Stage } from "../Stage";
import { AppScreen } from "../AppScreen";
import { WebScreen } from "../WebScreen";
import { Gull } from "../Gull";
import { Dawn } from "../scenes/Dawn";
import { Fog, Glow } from "../scenes/Ambient";
import { PageLife } from "./PageLife";

const { desktop: LD, mobile: LM } = plates.apps;

type Entry = ({ kind: "websites" } & WebProject) | ({ kind: "apps" } & AppProject);

/** Every concept project, websites first, in the order the film shows them. */
export function allProjects(t: SiteCopy): Entry[] {
  return [
    ...t.websites.projects.map((p) => ({ kind: "websites" as const, ...p })),
    ...t.apps.projects.map((p) => ({ kind: "apps" as const, ...p })),
  ];
}

/** A project's district: its city block under the tide, or the lens room
 *  with its screen lit in the glass. */
function District({ p, alt, priority = false }: { p: Entry; alt?: string; priority?: boolean }) {
  if (p.kind === "websites")
    return (
      <Stage
        plate={p.plate}
        alt={alt}
        focus={{ x: 0.5, y: 0.55 }}
        mobileFocus={{ x: 0.5, y: 0.45 }}
        priority={priority}
        fx={<Fog top={0.72} />}
      />
    );
  const lens = [LD.lens.x, (LD.lens.top + LD.lens.bottom) / 2] as const;
  const mLens = [LM.lens.x, (LM.lens.top + LM.lens.bottom) / 2] as const;
  return (
    <Stage
      plate="app-lensroom"
      alt={alt}
      focus={{ x: 0.6, y: 0.5 }}
      mobileFocus={{ x: 0.5, y: 0.3 }}
      priority={priority}
      fx={<Glow at={lens} mAt={mLens} size={LD.lens.r * 2.2} kind="breathe" />}
    >
      <div
        className="hot lens-screen"
        aria-hidden="true"
        style={hot([LD.facet.x, LD.facet.y], [LM.facet.x, LM.facet.y], { "--lr": LD.lens.r, "--mlr": LM.lens.r })}
      >
        <div className="lens-drum">
          <div className="lens-face" style={{ "--i": 0 } as CSSProperties}>
            <AppScreen app={p.name} screen={p.screens[0].screen} />
          </div>
        </div>
      </div>
    </Stage>
  );
}

/**
 * /work/[project]: a concept case study. It opens in the project's district,
 * then tells the problem, the idea and the key screens, and hands over to the
 * next project. There is no results section: none of these are real clients.
 */
export function CasePage({ t, slug }: { t: SiteCopy; slug: string }) {
  const all = allProjects(t);
  const i = all.findIndex((p) => p.slug === slug);
  const p = all[i];
  const next = all[(i + 1) % all.length];
  const c = t.work.cases[slug];
  const web = p.kind === "websites";

  return (
    <>
      <a href="#main" className="skip-link">
        {t.ui.skip}
      </a>
      <Header t={t} />
      <main id="main" tabIndex={-1} className="inner inner-case" data-kind={p.kind}>
        <section className="scene case-open" aria-labelledby="page-title">
          <District p={p} alt={t.alts[p.kind === "websites" ? p.plate : "app-lensroom"]} priority />
          <div className="copy case-open-copy">
            <p className="t-eyebrow">{web ? t.work.website : t.work.app}</p>
            <h1 id="page-title" className="t-h1" tabIndex={-1}>
              {p.name}
            </h1>
            <p className="case-type">{p.type}</p>
            <p className="t-body">{p.line}</p>
            <p className="concept-tag t-mono">{t.ui.concept}</p>
          </div>
        </section>

        <section className="case-story">
          <div className="story-row">
            <h2 className="t-eyebrow">{t.work.problem}</h2>
            <p className="story-problem">{c.problem}</p>
          </div>
          <div className="story-row story-idea">
            <h2 className="t-eyebrow">{t.work.idea}</h2>
            <p className="story-idea-text t-display">{c.idea}</p>
          </div>
        </section>

        <section className="case-screens" aria-labelledby="screens-title">
          <h2 id="screens-title" className="t-eyebrow">
            {t.work.screens}
          </h2>
          <ol className="screens-row" data-kind={p.kind}>
            {p.kind === "websites"
              ? (c.screens ?? []).map((s) => (
                  <li key={s.label}>
                    <figure>
                      <WebScreen site={c.site ?? ""} slug={p.slug} brand={p.name} screen={s.screen} />
                      <figcaption className="t-mono">{s.label}</figcaption>
                    </figure>
                  </li>
                ))
              : p.screens.map((s) => (
                  <li key={s.label}>
                    <figure>
                      <div className="phone">
                        <AppScreen app={p.name} screen={s.screen} />
                      </div>
                      <figcaption className="t-mono">{s.label}</figcaption>
                    </figure>
                  </li>
                ))}
          </ol>
          <p className="concept-note t-mono">{t.work.note}</p>
        </section>

        <section className="case-ask" aria-labelledby="ask-title">
          <h2 id="ask-title" className="t-h2">
            {t.work.ask}
          </h2>
          <div className="button-row">
            <SceneLink home={false} scene="start" className="btn btn-primary t-btn">
              <span>{t.ui.start}</span>
            </SceneLink>
            <Link prefetch={false} href={`/how/${p.kind}`} className="btn btn-secondary t-btn">
              <span>{web ? t.websites.how : t.apps.how}</span>
            </Link>
          </div>
          <SceneLink home={false} scene={p.kind} className="link t-btn case-back">
            {t.work.back[p.kind]}
          </SceneLink>
        </section>

        <Link prefetch={false} href={`/work/${next.slug}`} className="scene case-next">
          <District p={next} />
          <span className="copy case-next-copy">
            <span className="t-eyebrow">{t.work.next}</span>
            <span className="t-h1">{next.name}</span>
            <span className="case-type">{next.type}</span>
          </span>
        </Link>
      </main>
      <Dawn t={t} />
      <PageLife t={t} sound={web ? "websites" : "apps"} />
      <Gull t={t} />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
