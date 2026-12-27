"use client";

import { useEffect, useRef, useState } from "react";
import { setSound } from "@/lib/sound";
import { vars } from "@/lib/hot";
import type { SiteCopy } from "@/content/site";
import { Button } from "./Buttons";

const VISITED = "nawwa:visited";
const MAX_WAIT = 4000;

/**
 * Scene 0. Covers the page until the first scene is ready (fonts and the
 * hero plate), then asks how to enter. Return visitors skip it: a script in
 * the document head marks them before the first paint.
 */
export function Threshold({ t }: { t: SiteCopy }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || document.documentElement.dataset.returning) return;
    dialog.showModal();

    let finished = 0;
    const tasks: Promise<unknown>[] = [
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((res) => {
        const img = document.querySelector<HTMLImageElement>("#hero .stage img");
        if (!img || img.complete) return res();
        img.addEventListener("load", () => res(), { once: true });
        img.addEventListener("error", () => res(), { once: true });
      }),
      new Promise<void>((res) =>
        document.readyState === "complete" ? res() : window.addEventListener("load", () => res(), { once: true }),
      ),
    ];
    let alive = true;
    tasks.forEach((p) =>
      p.then(() => {
        if (!alive) return;
        finished += 1;
        setProgress(finished / tasks.length);
      }),
    );
    Promise.all(tasks).then(() => alive && setReady(true));
    const cap = window.setTimeout(() => {
      if (!alive) return;
      setProgress(1);
      setReady(true);
    }, MAX_WAIT);
    return () => {
      alive = false;
      window.clearTimeout(cap);
    };
  }, []);

  const enter = (withSound: boolean) => {
    setSound(withSound);
    try {
      localStorage.setItem(VISITED, "1");
    } catch {
      /* private mode: they will see the threshold again next time */
    }
    setDone(true);
    // the film starts the hero's text as the threshold fades
    window.dispatchEvent(new Event("nawwa:enter"));
    window.setTimeout(() => ref.current?.close(), 900);
  };

  return (
    <dialog
      ref={ref}
      className="threshold"
      aria-labelledby="threshold-title"
      data-ready={ready || undefined}
      data-done={done || undefined}
      onCancel={(e) => {
        e.preventDefault();
        if (ready) enter(false);
      }}
    >
      <div className="threshold-inner">
        <h1 id="threshold-title" className="t-wordmark">
          {t.company.wordmark}
        </h1>
        <div
          className="progress"
          role="progressbar"
          aria-label={t.threshold.loading}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          style={vars({ "--p": progress })}
        >
          <i />
        </div>
        <div className="choices">
          <Button variant="primary" onClick={() => enter(true)} disabled={!ready}>
            {t.threshold.withSound}
          </Button>
          <Button variant="secondary" onClick={() => enter(false)} disabled={!ready}>
            {t.threshold.quietly}
          </Button>
        </div>
        <p className="note">{t.threshold.note}</p>
      </div>
    </dialog>
  );
}
