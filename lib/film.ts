/**
 * Constants shared by the server layout and the client director.
 *
 * The film (pinned scenes, camera moves) runs only for people who have not
 * asked for less motion, on screens tall enough to hold a scene.
 */
export const FILM = "(prefers-reduced-motion: no-preference) and (min-height: 540px)";

/**
 * Where the weak-GPU verdict is kept: "lite" (still scenes with simple fades)
 * or "ok" (the film). Session storage holds the boot check's verdict for the
 * visit; local storage, set by hand, overrides it.
 */
export const GPU_KEY = "nawwa:gpu";

/**
 * Judges the GPU, once a visit: a weak or missing one gets html.lite, the
 * still scenes with simple fades and no living layers. Weak means: the
 * visitor asked to save data, the device reports one gigabyte of memory or
 * two cores at most, there is no WebGL, or WebGL is drawn in software
 * (SwiftShader, llvmpipe and the like), which means the page itself is
 * composited without a GPU. The verdict is kept for the visit, so the WebGL
 * probe (about 5ms) runs once; "ok" or "lite" in local storage overrides it.
 * Self-contained: GPU_CHECK inlines its source into the boot script.
 */
export function judgeGpu(key: string): boolean {
  let v: string | null = null;
  try {
    v = localStorage.getItem(key) || sessionStorage.getItem(key);
  } catch {}
  let lite = v === "lite";
  if (!v) {
    const n = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    if (n.connection?.saveData || (n.deviceMemory && n.deviceMemory <= 1) || (n.hardwareConcurrency && n.hardwareConcurrency <= 2)) {
      lite = true;
    } else {
      let g: WebGLRenderingContext | null = null;
      try {
        g = document.createElement("canvas").getContext("webgl");
      } catch {}
      if (!g) lite = true;
      else {
        const x = g.getExtension("WEBGL_debug_renderer_info");
        const r = String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER));
        if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(r)) lite = true;
        g.getExtension("WEBGL_lose_context")?.loseContext();
      }
    }
    try {
      sessionStorage.setItem(key, lite ? "lite" : "ok");
    } catch {}
  }
  if (lite) document.documentElement.classList.add("lite");
  return lite;
}

/** judgeGpu, for the boot script that runs before the first paint of every
 *  server-rendered page (see the locale layout). */
export const GPU_CHECK = `try{(${judgeGpu.toString()})(${JSON.stringify(GPU_KEY)})}catch(e){}`;

/** Whether this visit is on the weak-GPU version. Pages the browser renders
 *  wholly itself, like the 404, never ran the boot script, so this judges
 *  the GPU there if no verdict is kept yet. */
export function gpuLite(): boolean {
  return document.documentElement.classList.contains("lite") || judgeGpu(GPU_KEY);
}

/** Half the length of a transition veil between two scenes, in screens. */
export const VEIL = 0.35;

/** The share of a scene's pinned stretch covered by one veil. `len` is the
 *  scene's track length in screens. */
export const veilShare = (len: number) => VEIL / Math.max(0.1, len - 1);
