"use client";

import { useRef } from "react";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { setSound, useSound } from "@/lib/sound";
import { company, type SiteCopy } from "@/content/site";
import { ButtonLink } from "./Buttons";

export function Header({ t }: { t: SiteCopy }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <>
      <header className="site-header">
        <Link prefetch={false} href="/" className="wordmark t-wordmark" aria-label={t.company.name}>
          {t.company.wordmark}
        </Link>
        <div className="header-actions">
          <a href="#start" className="link t-btn header-start">
            {t.ui.start}
          </a>
          <button
            type="button"
            className="link t-btn header-menu"
            aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}
          >
            {t.ui.menu}
          </button>
          <SoundToggle t={t} />
          <LangSwitch t={t} />
        </div>
      </header>

      <dialog ref={dialog} className="menu" aria-labelledby="menu-title">
        <div className="menu-top">
          <span className="wordmark t-wordmark" aria-hidden="true">
            {t.company.wordmark}
          </span>
          <h1 id="menu-title" className="visually-hidden">
            {t.menu.title}
          </h1>
          <button type="button" className="link t-btn menu-close" onClick={close} autoFocus>
            {t.ui.close}
          </button>
        </div>

        <ol className="menu-rows">
          {t.menu.rows.map((row, i) => (
            <li key={row.id} className="menu-row">
              <span className="num t-mono" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <a href={row.href} className="name t-menu" onClick={close}>
                {row.name}
              </a>
              <ul className="menu-sub" aria-label={row.name}>
                {row.id === "websites" &&
                  t.websites.projects.map((p) => (
                    <li key={p.slug}>
                      <a href="#websites" onClick={close}>
                        {p.name}
                      </a>
                    </li>
                  ))}
                {row.id === "websites" && (
                  <li>
                    <Link prefetch={false} href="/how/websites" className="dim">
                      {t.websites.how}
                    </Link>
                  </li>
                )}
                {row.id === "apps" &&
                  t.apps.projects.map((p) => (
                    <li key={p.slug}>
                      <a href="#apps" onClick={close}>
                        {p.name}
                      </a>
                    </li>
                  ))}
                {row.id === "apps" && (
                  <li>
                    <Link prefetch={false} href="/how/apps" className="dim">
                      {t.apps.how}
                    </Link>
                  </li>
                )}
                {row.id === "process" &&
                  t.process.steps.map((s) => (
                    <li key={s.name}>
                      <a href="#process" onClick={close}>
                        {s.name}
                      </a>
                    </li>
                  ))}
              </ul>
            </li>
          ))}
        </ol>

        <div className="menu-foot">
          <a className="link" href={`mailto:${company.email}`}>
            {company.email}
          </a>
          <a className="link" href={`https://wa.me/${company.whatsapp.number}`} rel="noopener">
            {t.ui.whatsapp}&nbsp;&nbsp;<span dir="ltr">{company.whatsapp.display}</span>
          </a>
          <span className="spacer" />
          <ButtonLink href="#start" variant="primary" onClick={close}>
            {t.ui.start}
          </ButtonLink>
        </div>
      </dialog>
    </>
  );
}

function SoundToggle({ t }: { t: SiteCopy }) {
  const on = useSound();
  return (
    <button
      type="button"
      className="sound-toggle t-btn"
      aria-pressed={on}
      onClick={() => setSound(!on)}
    >
      <span className="bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="label">{t.ui.sound}</span>
    </button>
  );
}

function LangSwitch({ t }: { t: SiteCopy }) {
  const locale = useLocale();
  const pathname = usePathname();
  const other = locale === "ar" ? "en" : "ar";
  const codes = { ar: "AR", en: "EN" } as const;
  return (
    <span className="lang-switch t-btn">
      {(["ar", "en"] as const).map((code, i) => (
        <span key={code} style={{ display: "contents" }}>
          {i === 1 && <span className="sep" aria-hidden="true" />}
          {code === locale ? (
            <span className="current" lang={code}>
              {codes[code]}
            </span>
          ) : (
            <Link prefetch={false} href={pathname} locale={other} lang={other} hrefLang={other} aria-label={t.ui.langSwitch}>
              {codes[code]}
            </Link>
          )}
        </span>
      ))}
    </span>
  );
}
