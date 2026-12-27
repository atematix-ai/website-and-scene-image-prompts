import type { Screen } from "@/content/site";

/** A small, original app screen drawn in HTML, shown inside the lens. */
export function AppScreen({ app, screen }: { app: string; screen: Screen }) {
  return (
    <div className="app-screen">
      <div className="as-bar">
        <span>{app}</span>
        <i aria-hidden="true" />
      </div>
      <div className="as-title">{screen.title}</div>
      <div className="as-body">
        <Body screen={screen} />
      </div>
    </div>
  );
}

function Body({ screen }: { screen: Screen }) {
  switch (screen.kind) {
    case "list":
      return (
        <ul className="as-list">
          {screen.items.map((it) => (
            <li key={it.a}>
              <span className="as-dot" aria-hidden="true" />
              <span className="as-a">{it.a}</span>
              <span className="as-b">{it.b}</span>
              {it.tag ? <span className="as-tag">{it.tag}</span> : null}
            </li>
          ))}
        </ul>
      );
    case "slots":
      return (
        <>
          <div className="as-sub">
            {screen.who}
            <br />
            {screen.day}
          </div>
          <div className="as-slots">
            {screen.slots.map((s, i) => (
              <span key={s} data-on={i === screen.picked || undefined} dir="ltr">
                {s}
              </span>
            ))}
          </div>
          <span className="as-cta">{screen.action}</span>
        </>
      );
    case "queue":
      return (
        <div className="as-queue">
          <span className="as-ring" aria-hidden="true" />
          <span className="as-number" dir="ltr">
            {screen.number}
          </span>
          <span className="as-sub">{screen.ahead}</span>
          <span className="as-note">{screen.note}</span>
        </div>
      );
    case "map":
      return (
        <>
          <svg className="as-map" viewBox="0 0 100 120" aria-hidden="true">
            <path d="M0 30h100M0 72h100M30 0v120M68 0v120M0 104 100 12" className="road" />
            <path d="M14 104C30 92 30 74 48 72s20-16 20-40" className="route" />
            <circle cx="48" cy="72" r="4.5" className="rider" />
            <circle cx="68" cy="30" r="3.2" className="home" />
          </svg>
          <div className="as-eta">
            <strong dir="auto">{screen.eta}</strong>
            <span>{screen.who}</span>
          </div>
        </>
      );
    case "done":
      return (
        <div className="as-done">
          <span className="as-check" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M6 12.5l4 4 8-9" />
            </svg>
          </span>
          <span className="as-big">{screen.big}</span>
          <span className="as-note">{screen.note}</span>
          <span className="as-cta ghost">{screen.action}</span>
        </div>
      );
    case "calendar":
      return (
        <>
          <div className="as-sub">{screen.month}</div>
          <div className="as-cal">
            {screen.days.map((d, i) => (
              <span key={i} className="as-dow">
                {d}
              </span>
            ))}
            {Array.from({ length: 21 }, (_, i) => i + 1).map((n) => (
              <span
                key={n}
                data-marked={screen.marked.includes(n) || undefined}
                data-today={n === screen.today || undefined}
              >
                {n}
              </span>
            ))}
          </div>
        </>
      );
    case "lesson":
      return (
        <div className="as-lesson">
          <span className="as-big">{screen.subject}</span>
          <span className="as-sub">{screen.when}</span>
          <span className="as-teacher">
            <span className="as-avatar" aria-hidden="true" />
            {screen.teacher}
          </span>
          <span className="as-cta">{screen.action}</span>
        </div>
      );
  }
}
