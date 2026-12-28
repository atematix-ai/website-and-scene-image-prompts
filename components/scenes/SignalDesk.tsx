"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { company, type SiteCopy } from "@/content/site";
import { plates } from "@/content/scenes";
import { hot, vars } from "@/lib/hot";
import { Stage } from "../Stage";
import { Track } from "../Track";
import { Lines } from "@/lib/lines";
import { Glow, Rain } from "./Ambient";
import { soundCue } from "@/lib/sound";

const { desktop: D, mobile: M } = plates.desk;
type Kind = "website" | "app" | "both";
const KINDS: Kind[] = ["website", "app", "both"];

// Sector centres on the telegraph dial, between the painted dividers.
const sectorAngles = D.dial.sectors.slice(0, 3).map((a, i) => (a + D.dial.sectors[i + 1]) / 2);
const armDeg = (rad: number) => `${(rad * 180) / Math.PI + 90}deg`;
const ARM_MIN = sectorAngles[0] - 0.18;
const ARM_MAX = sectorAngles[2] + 0.18;

type Values = { what: string; who: string; when: string; budget: string; name: string; email: string; phone: string };
const EMPTY: Values = { what: "", who: "", when: "", budget: "", name: "", email: "", phone: "" };
type Errors = Partial<Record<"what" | "contact" | "email", string>>;

const QUESTIONS = ["what", "who", "when", "budget", "contact"] as const;

function bbox(q: readonly (readonly [number, number])[]) {
  const xs = q.map((p) => p[0]);
  const ys = q.map((p) => p[1]);
  return { x0: Math.max(...[xs[0], xs[3]]), x1: Math.min(xs[1], xs[2]), y0: Math.max(ys[0], ys[1]), y1: Math.min(ys[2], ys[3]) };
}

function pageStyle(dq: readonly (readonly [number, number])[], mq: readonly (readonly [number, number])[], inset = 0.012) {
  const d = bbox(dq);
  const m = bbox(mq);
  return hot([(d.x0 + d.x1) / 2, (d.y0 + d.y1) / 2], [(m.x0 + m.x1) / 2, (m.y0 + m.y1) / 2], {
    "--pw": d.x1 - d.x0 - inset * 2,
    "--ph": d.y1 - d.y0 - inset * 3,
    "--mpw": m.x1 - m.x0 - inset * 3,
    "--mph": m.y1 - m.y0 - inset * 2,
  });
}

export function SignalDesk({ t }: { t: SiteCopy }) {
  const s = t.start;
  const uid = useId();
  const [kind, setKind] = useState<Kind>("website");
  // The lever's detent clicks whenever the choice changes.
  const lastKind = useRef(kind);
  useEffect(() => {
    if (kind === lastKind.current) return;
    lastKind.current = kind;
    soundCue("lever", { pan: 0.25 });
  }, [kind]);
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [q, setQ] = useState(0);
  const [sent, setSent] = useState(false);
  const simple = useRef<HTMLDialogElement>(null);
  const dial = useRef<HTMLFieldSetElement>(null);
  const grip = useRef<{ moved: boolean } | null>(null);

  // The lever can be pulled: the arm follows the pointer around the dial and
  // drops into the nearest sector. The radios underneath stay the real control.
  const leverAngle = (e: PointerEvent) => {
    const r = dial.current!.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * (document.documentElement.dir === "rtl" ? -1 : 1);
    let a = Math.atan2(e.clientY - (r.top + r.height / 2), dx);
    if (a > Math.PI / 2) a -= 2 * Math.PI; // the lower left belongs with the left end
    return Math.min(ARM_MAX, Math.max(ARM_MIN, a));
  };
  const nearest = (a: number) =>
    sectorAngles.reduce((best, s, i) => (Math.abs(s - a) < Math.abs(sectorAngles[best] - a) ? i : best), 0);
  const onGripDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button > 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    grip.current = { moved: false };
  };
  const onGripMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!grip.current || !dial.current) return;
    grip.current.moved = true;
    dial.current.setAttribute("data-dragging", "");
    dial.current.style.setProperty("--a", armDeg(leverAngle(e)));
  };
  const onGripUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!grip.current || !dial.current) return;
    grip.current = null;
    const k = KINDS[nearest(leverAngle(e))];
    dial.current.removeAttribute("data-dragging");
    dial.current.style.setProperty("--a", armDeg(sectorAngles[KINDS.indexOf(k)]));
    setKind(k);
  };
  const onGripCancel = () => {
    if (!grip.current || !dial.current) return;
    grip.current = null;
    dial.current.removeAttribute("data-dragging");
    dial.current.style.setProperty("--a", armDeg(sectorAngles[KINDS.indexOf(kind)]));
  };

  const set = (k: keyof Values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (k === "what" && errors.what) setErrors((x) => ({ ...x, what: undefined }));
    if ((k === "email" || k === "phone") && (errors.contact || errors.email))
      setErrors((x) => ({ ...x, contact: undefined, email: undefined }));
  };

  const check = (v: Values, only?: (typeof QUESTIONS)[number]): Errors => {
    const e: Errors = {};
    if ((!only || only === "what") && !v.what.trim()) e.what = s.errors.what;
    if (!only || only === "contact") {
      if (!v.email.trim() && !v.phone.trim()) e.contact = s.errors.contact;
      else if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = s.errors.email;
    }
    return e;
  };

  const message = () => {
    const k = s.kinds[kind];
    return [
      `${s.lever} ${k}`,
      `${s.questions.what.label} ${values.what}`,
      `${s.questions.who.label} ${values.who}`,
      `${s.questions.when.label} ${values.when}`,
      `${s.questions.budget.label} ${values.budget}`,
      `${s.questions.contact.name}: ${values.name}`,
      `${s.questions.contact.email}: ${values.email}`,
      `${s.questions.contact.phone}: ${values.phone}`,
    ].join("\n");
  };

  const focusFirstError = (e: Errors, root: HTMLElement | null, prefix: string) => {
    const first = e.what ? "what" : e.contact || e.email ? "email" : null;
    if (!first) return;
    if (prefix === "log") setQ(first === "what" ? 0 : 4);
    requestAnimationFrame(() => root?.querySelector<HTMLElement>(`#${CSS.escape(`${uid}-${prefix}-${first}`)}`)?.focus());
  };

  const submit = (via: "mail" | "whatsapp", root: HTMLElement | null, prefix: string) => {
    const e = check(values);
    setErrors(e);
    if (Object.keys(e).length) return focusFirstError(e, root, prefix);
    if (via === "mail") {
      const href = `mailto:${company.email}?subject=${encodeURIComponent(`${s.mailSubject}: ${s.kinds[kind]}`)}&body=${encodeURIComponent(message())}`;
      window.location.href = href;
    } else {
      window.open(`https://wa.me/${company.whatsapp.number}?text=${encodeURIComponent(message())}`, "_blank", "noopener");
    }
    setSent(true);
    simple.current?.close();
  };

  const onLogSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const via = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "whatsapp" ? "whatsapp" : "mail";
    submit(via, e.currentTarget, "log");
  };

  const next = (root: HTMLElement | null) => {
    const key = QUESTIONS[q];
    const e = key === "what" || key === "contact" ? check(values, key) : {};
    setErrors(e);
    if (Object.keys(e).length) return focusFirstError(e, root, "log");
    setQ((n) => Math.min(n + 1, QUESTIONS.length - 1));
    requestAnimationFrame(() => root?.querySelector<HTMLElement>(".log-right :is(input, textarea)")?.focus());
  };

  const field = (prefix: string, key: keyof Values, opts: { area?: boolean; label: string; hint?: string; type?: string; auto?: string; err?: string; required?: boolean; labelElsewhere?: string }) => {
    const id = `${uid}-${prefix}-${key}`;
    const hintId = opts.hint ? `${id}-hint` : undefined;
    const errId = `${id}-err`;
    const common = {
      id,
      name: key,
      value: values[key],
      onChange: set(key),
      "aria-invalid": opts.err ? true : undefined,
      "aria-describedby": [hintId, opts.labelElsewhere, opts.err ? errId : null].filter(Boolean).join(" ") || undefined,
      required: opts.required,
      autoComplete: opts.auto,
    };
    return (
      <div className="field">
        {opts.labelElsewhere ? null : (
          <label htmlFor={id}>
            {opts.label}
            {opts.required ? <span aria-hidden="true"> *</span> : null}
          </label>
        )}
        {opts.area ? <textarea rows={3} {...common} /> : <input type={opts.type ?? "text"} {...common} />}
        {opts.hint ? (
          <span id={hintId} className="hint">
            {opts.hint}
          </span>
        ) : null}
        <span id={errId} className="err" aria-live="polite">
          {opts.err}
        </span>
      </div>
    );
  };

  const contactErr = errors.contact ?? errors.email;
  const qs = s.questions;
  const key = QUESTIONS[q];
  const label = key === "contact" ? qs.contact.label : qs[key].label;
  const hint = key === "contact" ? qs.contact.hint : qs[key].hint;

  return (
    <Track id="start" scene="start" len={2} into="dark" labelledBy="start-title">
      <Stage
        plate="contact-desk"
        alt={t.alts["contact-desk"]}
        focus={{ x: 0.5, y: 0.82 }}
        mobileFocus={{ x: 0.5, y: 0.6 }}
        fx={
          <>
            <Rain bottom={0.6} />
            <Glow at={[0.175, 0.715]} mAt={[0.196, 0.606]} size={0.05} />
            <Glow at={[D.dial.x, D.dial.y]} mAt={[M.dial.x, M.dial.y]} size={D.dial.r * 2.4} kind="breathe" />
          </>
        }
      >
        {/* The telegraph: a real radio group set into the dial */}
        <fieldset
          ref={dial}
          className="hot dial"
          style={hot([D.dial.x, D.dial.y], [M.dial.x, M.dial.y], {
            "--r": D.dial.r,
            "--mr": M.dial.r,
            "--a": armDeg(sectorAngles[KINDS.indexOf(kind)]),
          })}
        >
          <legend className="visually-hidden">{s.lever}</legend>
          <span className="dial-light" aria-hidden="true" />
          <div
            className="dial-grip"
            aria-hidden="true"
            onPointerDown={onGripDown}
            onPointerMove={onGripMove}
            onPointerUp={onGripUp}
            onPointerCancel={onGripCancel}
            onLostPointerCapture={onGripCancel}
          />
          <svg className="lever" viewBox="-50 -50 100 100" aria-hidden="true">
            <g className="arm">
              <path d="M-2.6 12 L-1.3 -21 L0 -25 L1.3 -21 L2.6 12 Z" />
              <circle r="6.5" className="hub" />
              <circle r="2.4" className="pin" />
            </g>
          </svg>
          {KINDS.map((k, i) => {
            const a = sectorAngles[i];
            const id = `${uid}-kind-${k}`;
            return (
              <span
                key={k}
                className="dial-opt"
                style={vars({ "--ox": 0.5 + Math.cos(a) * 0.32, "--oy": 0.5 + Math.sin(a) * 0.32 })}
              >
                <input
                  type="radio"
                  id={id}
                  name={`${uid}-kind`}
                  value={k}
                  checked={kind === k}
                  onChange={() => setKind(k)}
                  className="visually-hidden"
                />
                <label htmlFor={id} className="t-btn">
                  <span className="dial-plate">{s.kinds[k]}</span>
                </label>
              </span>
            );
          })}
        </fieldset>

        {/* The logbook: one question at a time, written on the open pages */}
        <form className="logbook" noValidate onSubmit={onLogSubmit} aria-labelledby={`${uid}-log-title`}>
          <div className="hot page log-left" style={pageStyle(D.pages.left, M.pages.left)}>
            {sent ? (
              <div className="log-sent" role="status">
                <p className="log-q">{s.success.title}</p>
                <p className="hint">{s.success.text}</p>
              </div>
            ) : (
              <>
                <p className="log-head t-mono">
                  <span id={`${uid}-log-title`}>{s.logbook}</span>
                  <span>
                    {s.nav.question} {q + 1}/{QUESTIONS.length}
                  </span>
                </p>
                {key === "contact" ? (
                  <p className="log-q">{label}</p>
                ) : (
                  <label className="log-q" htmlFor={`${uid}-log-${key}`}>
                    {label}
                    {key === "what" ? <span aria-hidden="true"> *</span> : null}
                  </label>
                )}
                <p className="hint" id={`${uid}-log-hint`}>
                  {hint}
                </p>
                <div className="log-steps" aria-hidden="true">
                  {QUESTIONS.map((x, i) => (
                    <i key={x} data-on={i <= q || undefined} />
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="hot page log-right" style={pageStyle(D.pages.right, M.pages.right)}>
            {sent ? (
              <button type="button" className="log-btn" onClick={() => { setSent(false); setQ(0); setValues(EMPTY); }}>
                {s.success.again}
              </button>
            ) : (
              <>
                {key === "what" && field("log", "what", { area: true, label, labelElsewhere: `${uid}-log-hint`, err: errors.what, required: true })}
                {key === "who" && field("log", "who", { area: true, label, labelElsewhere: `${uid}-log-hint` })}
                {key === "when" && field("log", "when", { label, labelElsewhere: `${uid}-log-hint` })}
                {key === "budget" && field("log", "budget", { label, labelElsewhere: `${uid}-log-hint` })}
                {key === "contact" && (
                  <div className="log-contact">
                    {field("log", "name", { label: qs.contact.name, auto: "name" })}
                    {field("log", "email", { label: qs.contact.email, type: "email", auto: "email", err: contactErr })}
                    {field("log", "phone", { label: qs.contact.phone, type: "tel", auto: "tel" })}
                  </div>
                )}
                <div className="log-nav">
                  {q > 0 ? (
                    <button type="button" className="log-link" onClick={() => setQ(q - 1)}>
                      {s.nav.back}
                    </button>
                  ) : (
                    <span />
                  )}
                  {key === "contact" ? (
                    <span className="log-send">
                      <button type="submit" value="whatsapp" className="log-link">
                        {s.sendWhatsapp}
                      </button>
                      <button type="submit" value="mail" className="log-btn">
                        {s.send}
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="log-btn"
                      onClick={(e) => next(e.currentTarget.closest("form"))}
                    >
                      {s.nav.next}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </form>
      </Stage>

      <div className="copy copy-start">
        <p className="t-eyebrow">{s.eyebrow}</p>
        <h2 id="start-title" className="t-h2">
          <Lines text={s.title} />
        </h2>
        <p className="t-body">{s.text}</p>
        <button type="button" className="link t-btn simple-link" aria-haspopup="dialog" onClick={() => simple.current?.showModal()}>
          {s.simple}
        </button>
        <noscript>
          <p className="t-body nojs-contact">
            {s.noscript.split(/(\{email\}|\{whatsapp\})/).map((part, i) =>
              part === "{email}" ? (
                <a key={i} className="link" href={`mailto:${company.email}`} dir="ltr">
                  {company.email}
                </a>
              ) : part === "{whatsapp}" ? (
                <a key={i} className="link" href={`https://wa.me/${company.whatsapp.number}`} rel="noopener">
                  {t.ui.whatsapp}
                </a>
              ) : (
                part
              ),
            )}
          </p>
        </noscript>
      </div>

      <dialog ref={simple} className="simple-form" aria-labelledby={`${uid}-simple-title`}>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const via = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "whatsapp" ? "whatsapp" : "mail";
            submit(via, e.currentTarget, "simple");
          }}
        >
          <div className="simple-head">
            <h1 id={`${uid}-simple-title`} className="t-h2">
              {s.simpleTitle}
            </h1>
            <button type="button" className="link t-btn" onClick={() => simple.current?.close()}>
              {t.ui.close}
            </button>
          </div>
          <fieldset className="simple-kind">
            <legend>{s.lever}</legend>
            {KINDS.map((k) => (
              <label key={k}>
                <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} />
                {s.kinds[k]}
              </label>
            ))}
          </fieldset>
          {field("simple", "what", { area: true, label: qs.what.label, hint: qs.what.hint, err: errors.what, required: true })}
          {field("simple", "who", { area: true, label: qs.who.label, hint: qs.who.hint })}
          {field("simple", "when", { label: qs.when.label, hint: qs.when.hint })}
          {field("simple", "budget", { label: qs.budget.label, hint: qs.budget.hint })}
          <fieldset className="simple-contact">
            <legend>{qs.contact.label}</legend>
            <p className="hint">{qs.contact.hint}</p>
            {field("simple", "name", { label: qs.contact.name, auto: "name" })}
            {field("simple", "email", { label: qs.contact.email, type: "email", auto: "email", err: contactErr })}
            {field("simple", "phone", { label: qs.contact.phone, type: "tel", auto: "tel" })}
          </fieldset>
          <div className="button-row">
            <button type="submit" value="mail" className="btn btn-primary t-btn">
              <span>{s.send}</span>
            </button>
            <button type="submit" value="whatsapp" className="btn btn-secondary t-btn">
              <span>{s.sendWhatsapp}</span>
            </button>
          </div>
        </form>
      </dialog>
    </Track>
  );
}
