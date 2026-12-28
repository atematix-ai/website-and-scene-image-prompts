"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { motion } from "@/lib/motion";
import { FILM, GPU_KEY, VEIL } from "@/lib/film";
import { choreograph } from "@/lib/choreo";

/** Below this distance |t| the veil covers the screen completely. */
const SOLID = 0.4;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Drives the scroll film: smooth scrolling (Lenis), each scene's camera
 * timeline (GSAP ScrollTrigger), which frame is on screen, the transition
 * veils between scenes, text reveals, in-page links, and pointer parallax.
 * Renders nothing. With reduced motion it never starts and the page stays a
 * plain stack of still scenes. On a weak GPU (html.lite, see GPU_CHECK) it
 * never starts either; and if the film runs but cannot hold its frame rate,
 * it steps down to that same lite page, staying on the scene in view.
 */
export function Director() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = document.documentElement;
    if (root.classList.contains("lite")) return;
    const mm = gsap.matchMedia();
    let down = 0;
    const stepDown = () => {
      down = window.setTimeout(() => {
        const scene = document.querySelector<HTMLElement>(".track[data-on]")?.dataset.scene;
        mm.revert();
        root.classList.add("lite");
        try {
          sessionStorage.setItem(GPU_KEY, "lite");
        } catch {}
        if (scene) document.querySelector(`.track[data-scene="${scene}"]`)?.scrollIntoView({ block: "start" });
      });
    };
    mm.add(FILM, (context) => start(context, stepDown));
    return () => {
      clearTimeout(down);
      mm.revert();
    };
  }, []);
  return null;
}

/** Frame gaps (ms) above which the film is judged too slow for this device:
 *  the middle gap of the first 90 frames drawn while scrolling. */
const SLOW_FRAME = 45;
const JUDGE_FRAMES = 90;

function start(context: gsap.Context, stepDown: () => void) {
  const root = document.documentElement;
  root.classList.add("motion");
  (window as unknown as { __nawwaFilm?: boolean }).__nawwaFilm = true;

  const tracks = [...document.querySelectorAll<HTMLElement>(".track")];
  if (!tracks.length) return;
  const ids = tracks.map((t) => t.dataset.scene ?? "");
  const lens = tracks.map((t) => parseFloat(getComputedStyle(t).getPropertyValue("--len")) || 1);
  const kinds = tracks.map((t) => t.dataset.into ?? "");
  const veil = document.querySelector<HTMLElement>(".veil");
  const last = tracks.length - 1;

  // When each scene's copy appears: after the veil has mostly cleared, or
  // at the point a scene asks for (data-reveal-at), as a fraction of its stretch.
  const revealAt = tracks.map((t, i) => {
    const own = parseFloat(t.dataset.revealAt ?? "");
    if (!Number.isNaN(own)) return own;
    return i === 0 ? 0 : (VEIL * 0.7) / Math.max(0.1, lens[i] - 1);
  });
  const revealed = tracks.map(() => false);

  // Smooth scrolling. Dialogs, popovers and anything marked data-lenis-prevent
  // keep native scrolling, so the page under an open dialog never moves.
  const lenis = new Lenis({
    autoRaf: false,
    prevent: (node) => !!node.closest?.("dialog, [popover], [data-lenis-prevent]"),
  });
  lenis.on("scroll", ScrollTrigger.update);
  const raf = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  // Positions, measured again on every ScrollTrigger refresh.
  let vh = innerHeight;
  let tops: number[] = [];
  let spans: number[] = [];
  const measure = () => {
    vh = tracks[0].offsetHeight / lens[0];
    tops = tracks.map((t) => t.getBoundingClientRect().top + scrollY);
    spans = tracks.map((t, i) => Math.max(1, (i < last ? tops[i + 1] : tops[i] + t.offsetHeight - vh) - tops[i]));
  };
  measure();

  // One camera timeline per scene, scrubbed by its pinned stretch. Setting
  // one up reads the scene's styles, so they are built as needed: the scene
  // on screen and its neighbours at once, the rest one per idle moment.
  const built = tracks.map(() => false);
  const build = (i: number) => {
    if (i < 0 || i > last || built[i]) return;
    built[i] = true;
    const track = tracks[i];
    const span = Math.max(0.1, lens[i] - 1);
    context.add(() => {
      const tl = choreograph(ids[i], track, {
        intro: i ? VEIL / span : 0,
        outro: i < last ? VEIL / span : 0,
      });
      if (!tl) return;
      ScrollTrigger.create({
        trigger: track,
        start: "top top",
        // the stretch while the frame is pinned: track height less one screen
        end: () => `+=${Math.max(1, track.offsetHeight - tracks[0].offsetHeight / lens[0])}`,
        scrub: true,
        animation: tl,
      });
    });
  };
  const near = (i: number) => {
    build(i);
    build(i + 1);
    build(i - 1);
  };
  let idleId = 0;
  const later = (fn: () => void) =>
    typeof requestIdleCallback === "function"
      ? requestIdleCallback(fn, { timeout: 2000 })
      : setTimeout(fn, 150) as unknown as number;
  const buildRest = () => {
    const i = built.indexOf(false);
    if (i < 0) return;
    build(i);
    idleId = later(buildRest);
  };

  // Has the visitor entered (closed the threshold)? The hero copy waits for it.
  let entered = !!root.dataset.returning || !document.querySelector("dialog.threshold[open]");
  if (!root.dataset.returning) {
    // The threshold opens in its own effect; check again once it has.
    queueMicrotask(() => {
      entered = !document.querySelector("dialog.threshold[open]");
      tick();
    });
  }
  const onEnter = () => {
    entered = true;
    tick();
  };
  window.addEventListener("nawwa:enter", onEnter);

  const reveal = (i: number) => {
    revealed[i] = true;
    tracks[i].querySelectorAll(".copy").forEach((c) => c.classList.add("shown"));
  };

  let current = -1;
  const tick = () => {
    const s = scrollY;
    let a = 0;
    for (let i = 1; i < tracks.length; i++) if (s >= tops[i] - 0.5) a = i;
    if (a !== current) {
      near(a);
      if (current >= 0) tracks[current].removeAttribute("data-on");
      tracks[a].setAttribute("data-on", "");
      current = a;
      motion.setActive(ids[a]);
    }
    const p = clamp((s - tops[a]) / spans[a]);
    motion.emitProgress(ids[a], p);
    if (!revealed[a] && p >= revealAt[a] && (a > 0 || entered)) reveal(a);

    // The veil between two scenes: t runs -1..1 across the junction.
    if (veil) {
      let kind = "";
      let t = 0;
      for (let k = 1; k < tracks.length; k++) {
        const d = (s - tops[k]) / (VEIL * vh);
        if (Math.abs(d) < 1) {
          kind = kinds[k];
          t = d;
          break;
        }
      }
      if (veil.dataset.kind !== kind) veil.dataset.kind = kind;
      if (kind) {
        // e: how far the veil has moved off the screen (signed); it stays at
        // 0 near the junction, where one frame cuts to the next behind it.
        const e = Math.sign(t) * clamp((Math.abs(t) - SOLID) / (1 - SOLID));
        const v = 1 - Math.abs(e);
        veil.style.setProperty("--t", t.toFixed(4));
        veil.style.setProperty("--a", Math.abs(t).toFixed(4));
        veil.style.setProperty("--e", e.toFixed(4));
        veil.style.setProperty("--v", (v * v * (3 - 2 * v)).toFixed(4));
      }
    }
  };

  const onRefresh = () => {
    measure();
    tick();
  };
  ScrollTrigger.addEventListener("refresh", onRefresh);
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: tick });

  // In-page links: arrive just after the scene's veil has cleared. Far jumps
  // pass through darkness instead of fast-forwarding through every scene.
  const entry = (i: number) => tops[i] + (i ? VEIL * vh * 1.05 : 0);
  let travelTimer = 0;
  const travel = (i: number, instant = false) => {
    const y = Math.round(entry(i));
    window.clearTimeout(travelTimer);
    if (instant) {
      lenis.scrollTo(y, { immediate: true, force: true });
      tick();
      return;
    }
    if (Math.abs(y - scrollY) <= vh * 1.6) {
      lenis.scrollTo(y, { duration: 1.4, easing: easeInOutCubic, force: true });
      return;
    }
    root.classList.add("traveling");
    travelTimer = window.setTimeout(() => {
      lenis.scrollTo(y, { immediate: true, force: true });
      ScrollTrigger.update();
      tick();
      requestAnimationFrame(() => root.classList.remove("traveling"));
    }, 380);
  };
  motion.setScroller((id, at, done) => {
    const i = ids.indexOf(id);
    if (i < 0) return;
    if (at === undefined) return travel(i);
    lenis.scrollTo(Math.round(tops[i] + clamp(at) * spans[i]), {
      duration: 1.1,
      easing: easeInOutCubic,
      force: true,
      onComplete: () => done?.(),
    });
  });

  tracks.forEach((t) => (t.tabIndex = -1));
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
    const hash = a?.getAttribute("href");
    if (!a || !hash || hash === "#" || hash === "#main") return;
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    const track = hash === "#top" ? tracks[0] : target?.closest<HTMLElement>(".track");
    if (!track) return;
    e.preventDefault();
    a.closest("dialog")?.close();
    history.pushState(null, "", hash);
    travel(tracks.indexOf(track));
    track.focus({ preventScroll: true });
  };
  document.addEventListener("click", onClick);

  // Keyboard focus that lands in a scene not on screen brings that scene in.
  const onFocus = (e: FocusEvent) => {
    const track = (e.target as Element | null)?.closest?.<HTMLElement>(".track");
    if (!track || track.hasAttribute("data-on") || e.target === track) return;
    travel(tracks.indexOf(track), true);
  };
  document.addEventListener("focusin", onFocus);

  // The film places the page itself when the visitor goes back or forward.
  const restoration = history.scrollRestoration;
  history.scrollRestoration = "manual";
  const onPop = () => {
    const i = tracks.findIndex((t) => `#${t.id}` === location.hash);
    if (i >= 0) travel(i, true);
  };
  window.addEventListener("popstate", onPop);

  // Pointer parallax and the soft light that follows the pointer in scenes.
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const light = document.querySelector<HTMLElement>(".pointer-light");
  let tx = 0, ty = 0, px = 0, py = 0, lx = innerWidth / 2, ly = innerHeight / 2, tlx = lx, tly = ly;
  const onPointer = (e: PointerEvent) => {
    tx = (e.clientX / innerWidth) * 2 - 1;
    ty = (e.clientY / innerHeight) * 2 - 1;
    tlx = e.clientX;
    tly = e.clientY;
    const inScene = !!(e.target as Element | null)?.closest?.(".scene") && !(e.target as Element).closest(".header");
    light?.toggleAttribute("data-on", inScene);
  };
  const onLeave = () => light?.removeAttribute("data-on");
  const follow = () => {
    const dx = tx - px, dy = ty - py;
    if (Math.abs(dx) + Math.abs(dy) > 0.0004) {
      px += dx * 0.045;
      py += dy * 0.045;
      // on the scene on screen only, so the rest of the page is not restyled
      const frame = tracks[Math.max(0, current)].firstElementChild as HTMLElement | null;
      frame?.style.setProperty("--px", px.toFixed(4));
      frame?.style.setProperty("--py", py.toFixed(4));
    }
    if (light && (Math.abs(tlx - lx) + Math.abs(tly - ly) > 0.3)) {
      lx += (tlx - lx) * 0.12;
      ly += (tly - ly) * 0.12;
      light.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`;
    }
  };
  if (fine) {
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    gsap.ticker.add(follow);
  }

  // Frame-rate guard: judged once, on frames drawn while the film scrolls
  // (gaps over 250ms are a hidden tab or a stall, not the frame rate).
  let forced = false;
  try {
    forced = localStorage.getItem(GPU_KEY) === "ok";
  } catch {}
  const gaps: number[] = [];
  let lastFrame = 0;
  const watch = () => {
    const now = performance.now();
    if (lastFrame && Math.abs(lenis.velocity) > 0.5) {
      const gap = now - lastFrame;
      if (gap < 250) gaps.push(gap);
      if (gaps.length >= JUDGE_FRAMES) {
        gsap.ticker.remove(watch);
        gaps.sort((a, b) => a - b);
        if (gaps[gaps.length >> 1] > SLOW_FRAME) stepDown();
      }
    }
    lastFrame = now;
  };
  if (!forced) gsap.ticker.add(watch);

  // Ready: hidden frames, copy waiting for its reveal.
  near(tops.findLastIndex((top) => scrollY >= top - 0.5));
  ScrollTrigger.refresh();
  root.classList.add("motion-ready");
  motion.setEnabled(true);
  if (location.hash && location.hash !== "#main") onPop();
  tick();
  // Arriving from another page, the address (and its #scene) may change just
  // after the film starts.
  const arrive = requestAnimationFrame(() => {
    if (location.hash && location.hash !== "#main") onPop();
  });
  idleId = later(buildRest);

  return () => {
    cancelAnimationFrame(arrive);
    if (typeof cancelIdleCallback === "function") cancelIdleCallback(idleId);
    clearTimeout(idleId);
    motion.setEnabled(false);
    motion.setScroller(null);
    history.scrollRestoration = restoration;
    window.clearTimeout(travelTimer);
    ScrollTrigger.removeEventListener("refresh", onRefresh);
    window.removeEventListener("nawwa:enter", onEnter);
    window.removeEventListener("popstate", onPop);
    window.removeEventListener("pointermove", onPointer);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    document.removeEventListener("click", onClick);
    document.removeEventListener("focusin", onFocus);
    gsap.ticker.remove(raf);
    gsap.ticker.remove(follow);
    gsap.ticker.remove(watch);
    lenis.destroy();
    tracks.forEach((t) => {
      t.removeAttribute("data-on");
      t.removeAttribute("tabindex");
      t.querySelectorAll(".copy.shown").forEach((c) => c.classList.remove("shown"));
    });
    if (veil) veil.dataset.kind = "";
    tracks.forEach((t) => {
      (t.firstElementChild as HTMLElement | null)?.style.removeProperty("--px");
      (t.firstElementChild as HTMLElement | null)?.style.removeProperty("--py");
    });
    root.classList.remove("motion", "motion-ready", "traveling");
  };
}
