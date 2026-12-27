import type { WebScreen as Screen } from "@/content/site";

/**
 * A small, original website page drawn in HTML, inside a plain browser
 * frame. Each concept site has its own colours (data-site).
 */
export function WebScreen({ site, slug, brand, screen }: { site: string; slug: string; brand: string; screen: Screen }) {
  return (
    <div className="web-screen" data-site={slug}>
      <div className="ws-bar" aria-hidden="true">
        <span className="ws-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="ws-url" dir="ltr">
          {site}
        </span>
      </div>
      <div className="ws-page">
        <div className="ws-nav" aria-hidden="true">
          <b>{brand}</b>
          <span />
          <span />
          <span />
        </div>
        <div className="ws-title">{screen.title}</div>
        <Body screen={screen} />
      </div>
    </div>
  );
}

function Body({ screen }: { screen: Screen }) {
  switch (screen.kind) {
    case "grid":
      return (
        <ul className="ws-grid">
          {screen.items.map((it, i) => (
            <li key={it.a}>
              <span className="ws-img" data-i={i} aria-hidden="true" />
              <span className="ws-a">{it.a}</span>
              <span className="ws-b">{it.b}</span>
              {it.c ? <span className="ws-c">{it.c}</span> : null}
            </li>
          ))}
        </ul>
      );
    case "detail":
      return (
        <div className="ws-detail">
          <span className="ws-img" data-i={1} aria-hidden="true" />
          <div>
            <div className="ws-sub">{screen.sub}</div>
            <dl>
              {screen.rows.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <span className="ws-cta">{screen.action}</span>
          </div>
        </div>
      );
    case "plan":
      return (
        <div className="ws-plan">
          <ol className="ws-floors" dir="ltr">
            {screen.floors.map((f, i) => (
              <li key={f} data-on={i === screen.picked || undefined}>
                {f}
              </li>
            ))}
          </ol>
          <div>
            <ul className="ws-units" dir="ltr">
              {screen.units.map((u) => (
                <li key={u.name} data-free={u.free || undefined}>
                  {u.name}
                </li>
              ))}
            </ul>
            <p className="ws-legend">
              <span data-free="">{screen.legend[0]}</span>
              <span>{screen.legend[1]}</span>
            </p>
          </div>
        </div>
      );
    case "viewer":
      return (
        <div className="ws-viewer">
          <svg className="ws-chair" viewBox="0 0 120 120" aria-hidden="true">
            <ellipse cx="60" cy="104" rx="38" ry="6" className="shadow" />
            <path d="M38 30c0-8 6-14 22-14s22 6 22 14l-4 38H42z" className="back" />
            <path d="M30 66h60l-6 14H36z" className="seat" />
            <path d="M38 80l-4 24M82 80l4 24M46 80l-1 18M74 80l1 18" className="legs" />
          </svg>
          <svg className="ws-orbit" viewBox="0 0 200 40" aria-hidden="true">
            <path d="M20 12c40 22 120 22 160 0" />
            <circle cx="100" cy="28.5" r="4" />
          </svg>
          <div className="ws-hint">{screen.hint}</div>
          <div className="ws-swatches" aria-hidden="true">
            {Array.from({ length: screen.swatches }, (_, i) => (
              <i key={i} data-on={i === 0 || undefined} data-i={i} />
            ))}
          </div>
          <span className="ws-cta">{screen.action}</span>
        </div>
      );
    case "book":
      return (
        <div className="ws-book">
          <ul className="ws-days">
            {screen.days.map((d, i) => (
              <li key={d} data-on={i === screen.picked || undefined}>
                {d}
              </li>
            ))}
          </ul>
          <ul className="ws-times" dir="ltr">
            {screen.times.map((x, i) => (
              <li key={x} data-on={i === screen.time || undefined}>
                {x}
              </li>
            ))}
          </ul>
          <span className="ws-cta">{screen.action}</span>
        </div>
      );
  }
}
