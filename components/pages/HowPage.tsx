import { Link } from "@/i18n/navigation";
import type { SiteCopy } from "@/content/site";
import { Header, SceneLink } from "../Header";
import { Stage } from "../Stage";
import { Gull } from "../Gull";
import { Dawn } from "../scenes/Dawn";
import { Fog } from "../scenes/Ambient";
import { PageLife } from "./PageLife";
import { HowLocks } from "./HowLocks";

/** /how/websites and /how/apps: the Five Locks journey in detail. */
export function HowPage({ t, kind }: { t: SiteCopy; kind: "websites" | "apps" }) {
  const other = kind === "websites" ? "apps" : "websites";
  return (
    <>
      <a href="#main" className="skip-link">
        {t.ui.skip}
      </a>
      <Header t={t} />
      <main id="main" tabIndex={-1} className="inner inner-how" data-kind={kind}>
        <section className="scene how-open" aria-labelledby="page-title">
          <Stage
            plate="process-locks"
            alt={t.alts["process-locks"]}
            focus={{ x: 0.62, y: 0.6 }}
            mobileFocus={{ x: 0.55, y: 0.5 }}
            priority
            fx={<Fog top={0.62} />}
          />
          <div className="copy how-open-copy">
            <p className="t-eyebrow">{t.process.eyebrow}</p>
            <h1 id="page-title" className="t-h1" tabIndex={-1}>
              {t[kind].how}
            </h1>
            <p className="t-body">{t.how.intro[kind]}</p>
          </div>
        </section>

        <HowLocks t={t} steps={t.how[kind]} />

        <section className="how-end" aria-labelledby="end-title">
          <h2 id="end-title" className="t-h2">
            {t.how.end.title}
          </h2>
          <p className="t-body">{t.how.end.text}</p>
          <div className="button-row">
            <SceneLink home={false} scene="start" className="btn btn-primary t-btn">
              <span>{t.ui.start}</span>
            </SceneLink>
            <Link prefetch={false} href={`/how/${other}`} className="btn btn-secondary t-btn">
              <span>{t.how.other[kind]}</span>
            </Link>
          </div>
        </section>
      </main>
      <Dawn t={t} />
      <PageLife t={t} sound="process" />
      <Gull t={t} />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
