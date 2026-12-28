import type { SiteCopy } from "@/content/site";
import { Lines } from "@/lib/lines";
import { Stage } from "../Stage";
import { ButtonLink } from "../Buttons";
import { Track } from "../Track";
import { HeroLayers } from "./HeroLayers";
import { HeroTouch } from "./HeroTouch";
import { Fog, Glow } from "./Ambient";
import { plates } from "@/content/scenes";

const { desktop: D, mobile: M } = plates.hero;

export function Hero({ t }: { t: SiteCopy }) {
  return (
    <Track id="hero" scene="hero" len={2.3} labelledBy="hero-title">
      <Stage
        plate="hero"
        alt={t.alts.hero}
        focus={{ x: 0.6, y: 0.55 }}
        mobileFocus={{ x: 0.45, y: 0.4 }}
        priority
        fx={
          <>
            <HeroLayers />
            <Fog top={0.56} />
            <Glow at={[D.ringApex[0], D.horizon + 0.12]} mAt={[M.ringApex[0], M.horizon + 0.1]} size={0.05} kind="shimmer" />
            {D.lamp && M.lamp ? <Glow at={D.lamp} mAt={M.lamp} size={0.03} /> : null}
          </>
        }
      >
        <HeroTouch hints={t.hero.hints} help={t.hero.ringHelp} />
      </Stage>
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
    </Track>
  );
}
