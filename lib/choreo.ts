import gsap from "gsap";

/**
 * Camera moves for each scene, as GSAP timelines of length 1 that the
 * director scrubs across the scene's pinned stretch (0 = the scene arrives,
 * 1 = it hands over). `intro` and `outro` are the parts covered by the veils.
 *
 * The camera is three CSS variables on the frame (--cam-s scale, --cam-x and
 * --cam-y shifts of the plate), read by every stage in the scene, so the
 * painted plate and the live hotspots on it move together. Keep the scale at
 * least 1 + 2 × the largest shift (+ a little for pointer parallax), or the
 * plate's edge shows.
 */

type Spans = { intro: number; outro: number };
type Cam = { s: number; x?: number; y?: number };

const CAMERA = "power2.inOut"; // cubic-bezier(.65, 0, .35, 1)

export function choreograph(id: string, track: HTMLElement, { intro, outro }: Spans) {
  const frame = track.querySelector<HTMLElement>(":scope > .scene");
  if (!frame) return null;
  const q = gsap.utils.selector(frame);
  const tl = gsap.timeline({ defaults: { ease: "none" }, paused: true });
  const end = 1 - outro;
  // the plates are mirrored in Arabic, so sideways moves are too
  const flip = document.documentElement.dir === "rtl" ? -1 : 1;
  // the camera settles a little after the veil has cleared
  const settle = Math.max(0.01, Math.min(intro * 1.5, end - 0.05));

  const cam = (c: Cam) => ({ "--cam-s": c.s, "--cam-x": `${c.x ?? 0}%`, "--cam-y": `${c.y ?? 0}%` });
  const set = (c: Cam) => tl.set(frame, cam(c), 0);
  const move = (c: Cam, at: number, duration: number, ease = CAMERA) =>
    tl.to(frame, { ...cam(c), duration, ease }, at);

  switch (id) {
    case "hero": {
      // Slow push towards the Ring, the boat drifting on; then into the seam.
      set({ s: 1.04 });
      move({ s: 1.08, y: -1 }, 0, end);
      tl.to(q(".hl-ring"), { scale: 1.1, duration: end, ease: CAMERA }, 0)
        .to(q(".hl-boat"), { xPercent: 2.5 * flip, yPercent: -1.2, scale: 0.94, duration: end, ease: "power1.inOut" }, 0)
        .to(q(".hl-fog"), { xPercent: -4 * flip, duration: 1 }, 0)
        .to(q(".hl-sky"), { yPercent: 1.5, duration: 1 }, 0)
        .to(q(".copy-hero"), { opacity: 0, y: -48, duration: 0.2, ease: "power2.in" }, end - 0.22);
      move({ s: 1.42, y: -2 }, end, outro, "power2.in");
      tl.to(q(".hl-ring"), { scale: 1.55, duration: outro, ease: "power2.in" }, end);
      tl.to(q(".hl-boat"), { yPercent: 6, opacity: 0, duration: outro, ease: "power2.in" }, end);
      break;
    }
    case "passage": {
      // Forward through the Ring: panes slide past at different depths.
      set({ s: 1.06 });
      move({ s: 1.24 }, 0, 1, "power1.inOut");
      const panes = q<HTMLElement>(".pane").map((el) => ({
        el,
        z0: Number(el.dataset.z),
        r: Number(el.dataset.r),
      }));
      const P = 1000; // the panes' perspective, px
      const travel = 2600;
      const proxy = { k: 0 };
      const place = () => {
        for (const p of panes) {
          const z = p.z0 + proxy.k * travel;
          const near = z > P * 0.78 ? 1 - (z - P * 0.78) / (P * 0.16) : 1;
          const far = (z + 2600) / 700;
          p.el.style.transform = `translate3d(0, 0, ${z.toFixed(1)}px) rotateY(${p.r}deg)`;
          p.el.style.opacity = String(Math.max(0, Math.min(1, near, far)));
        }
      };
      place();
      tl.to(proxy, { k: 1, duration: 1, ease: "none", onUpdate: place }, 0);
      tl.to(q(".copy-center"), { opacity: 0, y: -24, duration: 0.14, ease: "power2.in" }, end - 0.12);
      break;
    }
    case "websites": {
      // The camera tilts down towards the light under the water.
      set({ s: 1.16, y: 3 });
      move({ s: 1.1, y: 0 }, 0, settle, "power2.out");
      move({ s: 1.12, y: -3 }, settle, end - settle);
      move({ s: 1.2, x: -2, y: -4 }, end, outro, "power2.in");
      break;
    }
    case "apps": {
      // A slow drift around the lens, closing in on it.
      set({ s: 1.14, x: 3 });
      move({ s: 1.1, x: 2 }, 0, settle, "power2.out");
      move({ s: 1.16, x: -2 }, settle, end - settle);
      move({ s: 1.3, x: -1, y: -1 }, end, outro, "power2.in");
      break;
    }
    case "process": {
      // The camera tilts up the cliff with the boat.
      set({ s: 1.14, y: -4 });
      move({ s: 1.12, y: 4 }, intro, end - intro);
      move({ s: 1.12, y: 5 }, end, outro, "power2.in");
      break;
    }
    case "start": {
      // A small push in towards the telegraph and the logbook. The focus
      // sits low (the desk), so the camera only ever moves down here.
      set({ s: 1.12, y: 1 });
      move({ s: 1.06, y: 0 }, 0, settle, "power2.out");
      move({ s: 1.1, y: 1.5 }, settle, end - settle);
      move({ s: 1.14, y: 2 }, end, outro, "power2.in");
      break;
    }
    case "contact": {
      // The camera rises over the coast as the light comes up.
      set({ s: 1.16, y: -5 });
      move({ s: 1.04, y: 0 }, 0, 1, "power2.out");
      tl.fromTo(q(".dawn-glow"), { opacity: 0.2 }, { opacity: 1, duration: 1, ease: "power1.out" }, 0);
      break;
    }
    default:
      return null;
  }
  // Every timeline spans exactly 0..1, so progress maps straight onto the stretch.
  tl.set({}, {}, 1);
  return tl;
}
