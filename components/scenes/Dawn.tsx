"use client";

import { useRef, useState, type CSSProperties } from "react";
import { company, type SiteCopy } from "@/content/site";
import { plates } from "@/content/scenes";
import { hot } from "@/lib/hot";
import { Stage } from "../Stage";
import { SceneLink } from "../Header";
import { Track } from "../Track";
import { Fog, Glow } from "./Ambient";

const { desktop: D, mobile: M } = plates.dawn;

function legacyCopy(text: string) {
  const previous = document.activeElement as HTMLElement | null;
  const field = Object.assign(document.createElement("textarea"), { value: text });
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    previous?.focus({ preventScroll: true });
  }
}

export function Dawn({ t, home = false }: { t: SiteCopy; home?: boolean }) {
  const [status, setStatus] = useState("");
  const timer = useRef<number | undefined>(undefined);
  const last = useRef("");

  const copy = async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(company.email);
    } catch {
      ok = legacyCopy(company.email);
    }
    let msg = ok ? t.ui.copied : t.ui.copyFailed;
    if (msg === last.current) msg += "\u00A0";
    last.current = msg;
    window.clearTimeout(timer.current);
    setStatus("");
    requestAnimationFrame(() => setStatus(msg));
    timer.current = window.setTimeout(() => setStatus(""), 2200);
  };

  return (
    <Track as="footer" id="contact" scene="contact" len={1.7} into="dawn" labelledBy="contact-title">
      <Stage
        plate="footer-dawn"
        alt={t.alts["footer-dawn"]}
        focus={{ x: 0.5, y: 0.5 }}
        mobileFocus={{ x: 0.5, y: 0.5 }}
        fx={
          <>
            <span
              className="dawn-glow"
              style={{ "--hy": D.ring[1], "--mhy": M.ring[1] } as CSSProperties}
              aria-hidden="true"
            />
            <Fog top={0.42} tone="warm" />
            <Glow at={D.harbour} mAt={M.harbour} size={0.06} kind="breathe" />
          </>
        }
      >
        <p className="hot harbour t-mono" style={hot(D.harbour, M.harbour)}>
          {t.company.city}
        </p>
        <ul className="buoys" aria-label={t.contact.socialsLabel}>
          {company.socials.map((s, i) => (
            <li key={s.name} className="hot buoy" style={hot(D.wake[i], M.wake[i])}>
              <a href={s.href}>
                <span className="float" aria-hidden="true" />
                <span className="t-mono">{s.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </Stage>

      <div className="copy copy-contact">
        <h2 id="contact-title" className="t-eyebrow">
          {t.contact.eyebrow}
        </h2>
        <div className="email-row">
          <a className="email t-display" href={`mailto:${company.email}`} dir="ltr">
            {company.email}
          </a>
          <span className="copy-wrap">
            <button type="button" className="copy-btn t-btn" onClick={copy} data-copied={status ? "" : undefined}>
              {t.ui.copy}
            </button>
            <span className="copy-tip t-mono" role="status">
              {status}
            </span>
          </span>
        </div>
        <p className="t-body tagline">{t.company.tagline}</p>
        <p className="t-body whatsapp">
          <a className="link" href={`https://wa.me/${company.whatsapp.number}`} rel="noopener">
            {t.ui.whatsapp}&nbsp;&nbsp;<span dir="ltr">{company.whatsapp.display}</span>
          </a>
        </p>
      </div>

      <nav className="foot-row t-btn" aria-label={t.contact.eyebrow}>
        <SceneLink home={home} scene="websites" className="link">
          {t.contact.links.websites}
        </SceneLink>
        <SceneLink home={home} scene="apps" className="link">
          {t.contact.links.apps}
        </SceneLink>
        <SceneLink home={home} scene="process" className="link">
          {t.contact.links.process}
        </SceneLink>
        <span className="spacer" />
        <a className="link" href="#top">
          {t.ui.backToTop}
        </a>
      </nav>
      <p className="foot-note t-mono">
        © {new Date().getFullYear()} {t.company.name}. <span className="rights">{t.contact.rights}</span>
      </p>
    </Track>
  );
}
