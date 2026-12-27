"use client";

/**
 * Page changes pass through water: the next page rises over the last like a
 * tide (a same-document view transition), where the browser supports it and
 * the visitor has not asked for less motion. Elsewhere the page simply
 * changes. Either way the new page's heading takes the focus, so screen
 * reader and keyboard users start at the top of what changed.
 */
type Nav = (href: string, replace: boolean) => void;

let nav: Nav | null = null;
let arrived: (() => void) | null = null;

export function registerTide(n: Nav | null) {
  nav = n;
}

/** Called by the layout once the new page is in the document. */
export function tideArrived() {
  const fn = arrived;
  arrived = null;
  fn?.();
}

function focusArrival() {
  // The new page's heading, or the heading of the scene the address names
  // (the film brings that scene in).
  const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
  if (location.hash && !target) return;
  const h = target ? target.querySelector<HTMLElement>("h1, h2") : document.querySelector<HTMLElement>("main h1");
  if (!h) return;
  if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1");
  h.focus({ preventScroll: true });
}

/** Wait (briefly) for the new page's first painted plate, so the tide does
 *  not uncover an empty frame. */
function platesReady(): Promise<void> {
  const img = document.querySelector<HTMLImageElement>("main .stage img");
  if (!img || img.complete) return Promise.resolve();
  return Promise.race([img.decode().catch(() => undefined), new Promise((r) => setTimeout(r, 700))]).then(() => undefined);
}

export function tideTo(href: string, replace = false): boolean {
  const go = nav;
  if (!go) return false;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || calm) {
    arrived = () => requestAnimationFrame(focusArrival);
    go(href, replace);
    return true;
  }
  const vt = document.startViewTransition(
    () =>
      new Promise<void>((done) => {
        const late = window.setTimeout(done, 2500);
        arrived = () => {
          window.clearTimeout(late);
          void platesReady().then(done);
        };
        go(href, replace);
      }),
  );
  vt.finished.then(focusArrival, focusArrival);
  return true;
}
