"use client";

import { useEffect, useRef, useState } from "react";
import type { HowStep, SiteCopy } from "@/content/site";
import { soundCue } from "@/lib/sound";

/**
 * The five locks, one after another down a canal. Each chamber fills with
 * water when the visitor reaches it (and stays full), and its gate opens:
 * you can only rise to the next lock through the one below.
 */
export function HowLocks({ t, steps }: { t: SiteCopy; steps: HowStep[] }) {
  const list = useRef<HTMLOListElement>(null);
  const [reached, setReached] = useState(-1);

  useEffect(() => {
    const items = [...(list.current?.children ?? [])] as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = items.indexOf(e.target as HTMLElement);
          setReached((was) => Math.max(was, i));
        }
      },
      // A lock fills once its top passes 60% of the screen.
      { rootMargin: "0px 0px -40% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // A gate is heard when the water reaches a new lock (not for the first).
  const heard = useRef(-1);
  useEffect(() => {
    if (reached <= heard.current) return;
    if (heard.current >= 0) soundCue("gate");
    heard.current = reached;
  }, [reached]);

  const labels = { ...t.process.labels, youGet: t.how.youGet };
  return (
    <ol ref={list} className="canal">
      {steps.map((s, i) => (
        <li key={s.name} className="canal-lock" data-filled={i <= reached || undefined}>
          <div className="canal-chamber" aria-hidden="true">
            <span className="water" />
            <span className="gate" />
          </div>
          <div className="canal-head">
            <p className="canal-num t-mono" aria-hidden="true">
              {t.how.lock} {String(i + 1).padStart(2, "0")}
            </p>
            <h2 className="t-h2 canal-name">
              <span className="visually-hidden">
                {t.how.lock} {i + 1}:{" "}
              </span>
              {s.name}
            </h2>
          </div>
          <dl className="canal-fields">
            {(["weDo", "youApprove", "weNeed", "youGet"] as const).map((k) => (
              <div key={k} data-field={k}>
                <dt className="t-eyebrow">{labels[k]}</dt>
                <dd className="t-body">{s[k]}</dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ol>
  );
}
