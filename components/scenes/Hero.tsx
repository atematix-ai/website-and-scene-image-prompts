import type { SiteCopy } from "@/content/site";
import { Lines } from "@/lib/lines";
import { Stage } from "../Stage";
import { ButtonLink } from "../Buttons";

export function Hero({ t }: { t: SiteCopy }) {
  return (
    <section id="hero" className="scene scene-hero" data-scene="hero" aria-labelledby="hero-title">
      <Stage plate="hero" focus={{ x: 0.6, y: 0.55 }} mobileFocus={{ x: 0.45, y: 0.4 }} priority />
      <div className="copy copy-hero">
        <h1 id="hero-title" className="t-h1">
          <Lines text={t.hero.title} />
        </h1>
        <p className="t-body">{t.hero.text}</p>
        <div className="button-row">
          <ButtonLink href="#websites" variant="primary">
            {t.hero.primary}
          </ButtonLink>
          <ButtonLink href="#start" variant="secondary">
            {t.hero.secondary}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
