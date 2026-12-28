import { Link } from "@/i18n/navigation";
import type { SiteCopy } from "@/content/site";
import { plates } from "@/content/scenes";
import { Header } from "../Header";
import { Stage } from "../Stage";
import { Glow } from "../scenes/Ambient";
import { PageLife } from "./PageLife";
import { asset } from "@/lib/base";

const { desktop: D, mobile: M } = plates.hero;

function Layer({ name }: { name: string }) {
  return (
    <picture className={`lost-layer lost-${name}`}>
      <source media="(max-aspect-ratio: 1/1)" srcSet={asset(`/scenes/hero-${name}-m.webp`)} />
      <img src={asset(`/scenes/hero-${name}.webp`)} alt="" decoding="async" />
    </picture>
  );
}

/** 404: the boat alone in thick fog, its lamp the only light. */
export function LostPage({ t }: { t: SiteCopy }) {
  return (
    <>
      <a href="#main" className="skip-link">
        {t.ui.skip}
      </a>
      <Header t={t} />
      <main id="main" tabIndex={-1} className="inner inner-lost">
        <section className="scene lost" aria-labelledby="page-title">
          <Stage
            plate="hero-sky"
            alt={t.alts.lost}
            focus={{ x: 0.5, y: 0.62 }}
            mobileFocus={{ x: 0.42, y: 0.5 }}
            priority
            fx={
              <>
                <span className="lost-veil" />
                <Layer name="boat" />
                <Glow at={D.lamp} mAt={M.lamp} size={0.05} kind="flicker" />
                <Layer name="fog" />
                <span className="lost-bank">
                  <span className="alive" />
                  <span className="alive" />
                  <span className="alive" />
                </span>
              </>
            }
          />
          <div className="copy lost-copy">
            <h1 id="page-title" className="t-h1" tabIndex={-1}>
              {t.notFound.title}
            </h1>
            <p className="t-body">{t.notFound.text}</p>
            <div className="button-row">
              <Link prefetch={false} href="/" className="btn btn-primary t-btn">
                <span>{t.notFound.back}</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <PageLife t={t} sound="fog" />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
