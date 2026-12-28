"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { tideTo } from "@/lib/tide";
import { armSound, setSound, useSound } from "@/lib/sound";
import { company, type SiteCopy } from "@/content/site";

/**
 * A link to a scene of the home page: an in-page anchor on the home page
 * (the film travels there), a link home everywhere else.
 */
export function SceneLink({
  home,
  scene,
  ...rest
}: { home: boolean; scene: string } & Omit<ComponentProps<"a">, "href">) {
  if (home) return <a href={`#${scene}`} {...rest} />;
  return <Link prefetch={false} href={{ pathname: "/", hash: scene }} {...rest} />;
}

export function Header({ t, home = false }: { t: SiteCopy; home?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <>
      <header className="site-header">
        <Link prefetch={false} href="/" className="wordmark t-wordmark" aria-label={t.company.name}>
          {t.company.wordmark}
        </Link>
        <div className="header-actions">
          <SceneLink home={home} scene="start" className="link t-btn header-start">
            {t.ui.start}
          </SceneLink>
          <button
            type="button"
            className="link t-btn header-menu"
            aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}
          >
            {t.ui.menu}
          </button>
          <SoundToggle t={t} />
          <LangSwitch t={t} home={home} />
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
          <div className="menu-top-actions">
            {/* On phones the language switch lives here, so the header keeps
                room for "Start a project". */}
            <LangSwitch t={t} home={home} onGo={close} />
            <button type="button" className="link t-btn menu-close" onClick={close} autoFocus>
              {t.ui.close}
            </button>
          </div>
        </div>

        <ol className="menu-rows">
          {t.menu.rows.map((row, i) => (
            <li key={row.id} className="menu-row">
              <span className="num t-mono" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <SceneLink home={home} scene={row.id} className="name t-menu" onClick={close}>
                {row.name}
              </SceneLink>
              <ul className="menu-sub" aria-label={row.name}>
                {row.id === "websites" &&
                  t.websites.projects.map((p) => (
                    <li key={p.slug}>
                      <Link prefetch={false} href={`/work/${p.slug}`} onClick={close}>
                        {p.name}
                      </Link>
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
                      <Link prefetch={false} href={`/work/${p.slug}`} onClick={close}>
                        {p.name}
                      </Link>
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
                      <SceneLink home={home} scene="process" onClick={close}>
                        {s.name}
                      </SceneLink>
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
          <SceneLink home={home} scene="start" className="btn btn-primary t-btn" onClick={close}>
            <span>{t.ui.start}</span>
          </SceneLink>
        </div>
      </dialog>
    </>
  );
}

function SoundToggle({ t }: { t: SiteCopy }) {
  const on = useSound();
  // A visitor who left sound on hears it from their first click or key press.
  useEffect(() => armSound(), []);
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

/** The scene of the home page on screen now, to come back to it. */
function sceneNow(): string | null {
  const on = document.querySelector<HTMLElement>(".track[data-on]");
  if (on) return on.id || null;
  const mid = document.elementsFromPoint(innerWidth / 2, innerHeight / 2);
  for (const el of mid) {
    const track = el.closest<HTMLElement>(".track");
    if (track) return track.id || null;
  }
  return null;
}

/** AR | EN. Switching keeps the page, and on the home page the scene. */
function LangSwitch({ t, home, onGo }: { t: SiteCopy; home: boolean; onGo?: () => void }) {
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
            <Link
              prefetch={false}
              href={pathname}
              locale={other}
              hrefLang={other}
              data-tide="self"
              onClick={(e) => {
                if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                onGo?.();
                // The same page in the other language, at the same scene.
                const scene = home ? sceneNow() : null;
                const url = new URL(e.currentTarget.href);
                if (tideTo(url.pathname + (scene ? `#${scene}` : ""), true)) e.preventDefault();
              }}
            >
              {/* The name starts with what is on screen ("AR"), so voice
                  control can find it, then says the language in itself. */}
              {codes[code]}
              <span className="visually-hidden" lang={other}>
                {" "}
                {t.ui.langSwitch}
              </span>
            </Link>
          )}
        </span>
      ))}
    </span>
  );
}
