"use client";

import { plates } from "@/content/scenes";

/**
 * The hero's two hidden interactions, drawn over its depth layers:
 *
 * - Ripples ("Touch the water"): one WebGL canvas over the sea. It redraws the
 *   sky and Ring layers under it with each ripple's rings bending them, and is
 *   transparent everywhere the water is still, so it only costs while a ripple
 *   lives.
 * - Panes ("Hold the Ring"): one 2D canvas inside the Ring layer. On hold it
 *   cuts the Ring above the waterline into panes and spreads them in the air;
 *   on release they fly back and the canvas clears.
 *
 * Both read the layer images already on the page (components/scenes/
 * HeroLayers.tsx), so nothing new is downloaded. Scenes talk to this module
 * only through `heroFx`.
 */

const { desktop: D, mobile: M } = plates.hero;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobileArt = (img: HTMLImageElement) => /-m\.webp/.test(img.currentSrc || img.src);
const rtl = () => document.documentElement.dir === "rtl";
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

type Parts = {
  stage: HTMLElement;
  ringBox: HTMLElement;
  sky: HTMLImageElement;
  ring: HTMLImageElement;
  water: HTMLCanvasElement;
  panes: HTMLCanvasElement;
};

/* ---------- Ripples ---------------------------------------------------- */

const MAX_RIPPLES = 6;
const RIPPLE_LIFE = 4.2;

const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision mediump float;
varying vec2 v;
uniform sampler2D uSky;uniform sampler2D uRing;
uniform vec4 uCan;uniform vec4 uSkyR;uniform vec4 uRingR;
uniform float uFlip;uniform float uS;
uniform vec4 uRip[${MAX_RIPPLES}];
vec4 tex(sampler2D t,vec4 r,vec2 p){vec2 uv=(p-r.xy)/r.zw;if(uFlip>.5)uv.x=1.-uv.x;return texture2D(t,clamp(uv,0.,1.));}
void main(){
  vec2 s=uCan.xy+vec2(v.x,1.-v.y)*uCan.zw;
  vec2 disp=vec2(0.);float env=0.;float crest=0.;
  for(int i=0;i<${MAX_RIPPLES};i++){
    vec4 r=uRip[i];
    if(r.z<=0.)continue;
    vec2 d=s-r.xy;d.y/=r.w;
    float dist=length(d);
    float front=r.z*.17*uS;
    float x=dist-front;
    float w=.045*uS+front*.2;
    float pk=exp(-x*x/(w*w));
    float life=exp(-r.z*.85)*smoothstep(0.,.12,r.z)/(1.+front/(.3*uS));
    float wav=sin(x*6.2831/(.024*uS+front*.025))*pk*life;
    vec2 dir=d/max(dist,1.);dir.y*=r.w;
    disp+=dir*wav*.02*uS;
    env+=pk*life;crest+=wav;
  }
  float a=clamp(env*2.6,0.,1.);
  if(a<.004){gl_FragColor=vec4(0.);return;}
  vec2 p=s+disp;
  vec4 sk=tex(uSky,uSkyR,p);vec4 rg=tex(uRing,uRingR,p);
  vec3 c=rg.rgb+sk.rgb*(1.-rg.a);
  // Crests catch the moon and the amber column; troughs fall dark.
  float k=max(crest,0.);
  c*=1.+crest*.45;
  c+=c*k*.8+vec3(.42,.48,.66)*k*.11;
  gl_FragColor=vec4(c*a,a);
}`;

type Ripple = { u: number; v: number; t0: number; sq: number };

class Water {
  gl: WebGLRenderingContext;
  loc: Record<string, WebGLUniformLocation | null> = {};
  tex: WebGLTexture[] = [];
  srcs = ["", ""];
  list: Ripple[] = [];
  raf = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private sky: HTMLImageElement,
    private ring: HTMLImageElement,
    private hz: () => number,
  ) {
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) throw new Error("no webgl");
    this.gl = gl;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    for (const n of ["uSky", "uRing", "uCan", "uSkyR", "uRingR", "uFlip", "uS", "uRip"]) this.loc[n] = gl.getUniformLocation(prog, n);
    gl.uniform1i(this.loc.uSky, 0);
    gl.uniform1i(this.loc.uRing, 1);
    this.tex = [gl.createTexture()!, gl.createTexture()!];
  }

  private upload() {
    const { gl } = this;
    [this.sky, this.ring].forEach((img, i) => {
      const src = img.currentSrc || img.src;
      if (this.srcs[i] === src) return;
      this.srcs[i] = src;
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, this.tex[i]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    });
  }

  /** A ripple at a screen point (clientX/Y). Kept in sky-image space, so it
   *  stays on its spot of water while the camera moves. */
  add(x: number, y: number): boolean {
    const r = this.sky.getBoundingClientRect();
    if (!r.width) return false;
    const v = (y - r.top) / r.height;
    const hz = this.hz();
    if (v < hz) return false;
    // Rings on the water are flat ellipses: flatter towards the horizon.
    const sq = 0.2 + 0.55 * clamp01((v - hz) / (1 - hz));
    this.list.push({ u: (x - r.left) / r.width, v, t0: performance.now(), sq });
    if (this.list.length > MAX_RIPPLES) this.list.shift();
    this.upload();
    this.canvas.dataset.live = "";
    if (!this.raf) this.raf = requestAnimationFrame(this.frame);
    return true;
  }

  frame = (now: number) => {
    this.raf = 0;
    const { gl, canvas } = this;
    this.list = this.list.filter((r) => (now - r.t0) / 1000 < RIPPLE_LIFE);
    if (!this.list.length) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      delete canvas.dataset.live;
      return;
    }
    const c = canvas.getBoundingClientRect();
    const s = this.sky.getBoundingClientRect();
    const g = this.ring.getBoundingClientRect();
    const pr = Math.min(window.devicePixelRatio || 1, 1.25);
    const w = Math.max(1, Math.round(c.width * pr));
    const h = Math.max(1, Math.round(c.height * pr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform4f(this.loc.uCan, c.left, c.top, c.width, c.height);
    gl.uniform4f(this.loc.uSkyR, s.left, s.top, s.width, s.height);
    gl.uniform4f(this.loc.uRingR, g.left, g.top, g.width, g.height);
    gl.uniform1f(this.loc.uFlip, rtl() ? 1 : 0);
    gl.uniform1f(this.loc.uS, Math.sqrt(s.width * s.height) * 1.2);
    const data = new Float32Array(MAX_RIPPLES * 4);
    this.list.forEach((r, i) => {
      data.set([s.left + r.u * s.width, s.top + r.v * s.height, (now - r.t0) / 1000, r.sq], i * 4);
    });
    gl.uniform4fv(this.loc.uRip, data);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    this.raf = requestAnimationFrame(this.frame);
  };

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.list = [];
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}

/* ---------- Panes ------------------------------------------------------ */

type Pane = {
  poly: number[]; // x,y pairs, image fractions
  x0: number; y0: number; x1: number; y1: number;
  cx: number; cy: number;
  dx: number; dy: number; // spread offset, fractions of the image
  rot: number; sc: number; sx: number;
  delay: number; ph: number; glint: number;
};

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** Cut the Ring above the waterline into a jittered grid of panes, keeping the
 *  cells that hold glass. Read once from a small copy of the layer image. */
function cutPanes(img: HTMLImageElement, hz: number, apex: readonly [number, number]): Pane[] {
  const w = 480;
  const h = Math.round((w * img.naturalHeight) / img.naturalWidth);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, w, h);
  const a = g.getImageData(0, 0, w, h).data;
  const yMax = Math.floor(hz * h);
  let minx = w, maxx = 0, miny = yMax;
  for (let y = 0; y < yMax; y++)
    for (let x = 0; x < w; x++)
      if (a[(y * w + x) * 4 + 3] > 10) {
        if (x < minx) minx = x;
        if (x > maxx) maxx = x;
        if (y < miny) miny = y;
      }
  if (maxx <= minx) return [];
  const cols = mobileArt(img) ? 13 : 16;
  const cell = (maxx - minx + 2) / cols;
  const rows = Math.ceil((yMax - miny + 1) / cell);
  const r = rng(7);
  // Grid corners, jittered so the panes break unevenly. The bottom row sits
  // exactly on the waterline, where the layer's own Ring takes over.
  const vx: [number, number][][] = [];
  for (let j = 0; j <= rows; j++) {
    vx[j] = [];
    for (let i = 0; i <= cols; i++) {
      const edgeX = i === 0 || i === cols;
      const edgeY = j === 0 || j === rows;
      vx[j][i] = [
        minx - 1 + i * cell + (edgeX ? 0 : (r() - 0.5) * cell * 0.55),
        yMax - (rows - j) * cell + (edgeY ? 0 : (r() - 0.5) * cell * 0.55),
      ];
    }
  }
  const V = (i: number, j: number) => vx[j][i];
  const C = [apex[0] * w, hz * h];
  const R = (hz - apex[1]) * h;
  const panes: Pane[] = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const q = [V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)];
      const xs = q.map((p) => p[0]);
      const ys = q.map((p) => p[1]);
      const x0 = Math.max(0, Math.floor(Math.min(...xs)));
      const x1 = Math.min(w, Math.ceil(Math.max(...xs)));
      const y0 = Math.max(0, Math.floor(Math.min(...ys)));
      const y1 = Math.min(yMax, Math.ceil(Math.max(...ys)));
      let n = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (a[(y * w + x) * 4 + 3] > 16) n++;
      if (n < cell * cell * 0.05) continue;
      const cx = xs.reduce((s, v) => s + v, 0) / 4;
      const cy = ys.reduce((s, v) => s + v, 0) / 4;
      let ux = cx - C[0];
      let uy = cy - C[1];
      const len = Math.hypot(ux, uy) || 1;
      ux /= len;
      uy /= len;
      const out = R * (0.1 + 0.24 * r());
      const tang = (r() - 0.5) * R * 0.08;
      const ang = Math.atan2(cy - C[1], cx - C[0]);
      // The Ring is already broken at its upper left; it opens from there.
      let da = Math.abs(ang + 2.25);
      if (da > Math.PI) da = 2 * Math.PI - da;
      panes.push({
        poly: q.flatMap((p) => [p[0] / w, p[1] / h]),
        x0: (x0 - 1) / w, y0: (y0 - 1) / h, x1: (x1 + 1) / w, y1: Math.min(yMax, y1 + 1) / h,
        cx: cx / w, cy: cy / h,
        dx: (ux * out - uy * tang) / w,
        dy: (uy * out + ux * tang - R * 0.07 * r()) / h,
        rot: (r() - 0.5) * 0.8,
        sc: 0.95 + r() * 0.4,
        sx: 0.55 + r() * 0.45,
        delay: 0.3 * (da / Math.PI),
        ph: r() * 6.283,
        glint: r(),
      });
    }
  return panes;
}

const easeOut = (x: number) => 1 - Math.pow(1 - x, 4);
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

class Panes {
  ctx: CanvasRenderingContext2D;
  panes: Pane[] = [];
  src = "";
  S = 0; // 0 assembled .. 1 spread
  target = 0;
  from = 0;
  t0 = 0;
  dur = 1;
  raf = 0;
  onClosed?: () => void;

  constructor(
    private canvas: HTMLCanvasElement,
    private box: HTMLElement,
    private img: HTMLImageElement,
  ) {
    this.ctx = canvas.getContext("2d")!;
  }

  private prepare() {
    const src = this.img.currentSrc || this.img.src;
    if (src === this.src) return;
    this.src = src;
    const m = mobileArt(this.img);
    this.panes = cutPanes(this.img, m ? M.horizon : D.horizon, m ? M.ringApex : D.ringApex);
  }

  hold(on: boolean) {
    const t = on ? 1 : 0;
    if (t === this.target && (this.raf || this.S === t)) return;
    if (on) this.prepare();
    if (!this.panes.length) return;
    this.target = t;
    this.from = this.S;
    this.t0 = performance.now();
    const still = reduced();
    this.dur = still ? 0.3 : on ? 1.6 : 1.15;
    // Draw the first frame now, in the same frame the layer hides its Ring,
    // so the Ring never blinks out.
    cancelAnimationFrame(this.raf);
    this.box.dataset.open = "";
    this.frame(performance.now());
  }

  frame = (now: number) => {
    this.raf = 0;
    const { canvas, ctx, img } = this;
    const still = reduced();
    const k = clamp01((now - this.t0) / 1000 / this.dur);
    this.S = this.from + (this.target - this.from) * k;
    const r = canvas.getBoundingClientRect();
    const pr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(r.width * pr));
    const h = Math.max(1, Math.round(r.height * pr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (this.S <= 0.0005 && this.target === 0) {
      // Fully back together: hand the Ring back to its own layer.
      delete this.box.dataset.open;
      this.S = 0;
      this.onClosed?.();
      return;
    }

    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const t = now / 1000;
    const dmax = 0.3;
    const ease = this.target ? easeOut : easeInOut;
    const draw = (p: number, alpha: number, float: number) => {
      ctx.globalAlpha = alpha;
      for (const q of this.panes) {
        // Each pane leaves a little after the one before it, from the break.
        const e = still ? p : ease(clamp01(p * (1 + dmax) - q.delay));
        const fx = float * Math.sin(t * 0.7 + q.ph) * 0.0022;
        const fy = float * Math.cos(t * 0.55 + q.ph) * 0.003;
        ctx.save();
        ctx.translate((q.cx + q.dx * e + fx) * w, (q.cy + q.dy * e + fy) * h);
        ctx.rotate(q.rot * e + float * Math.sin(t * 0.4 + q.ph) * 0.03);
        const sc = 1 + (q.sc - 1) * e;
        ctx.scale(sc * (1 - (1 - q.sx) * e), sc);
        ctx.beginPath();
        for (let i = 0; i < q.poly.length; i += 2) {
          const x = (q.poly[i] - q.cx) * w;
          const y = (q.poly[i + 1] - q.cy) * h;
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.closePath();
        ctx.save();
        ctx.clip();
        ctx.drawImage(
          img,
          q.x0 * iw, q.y0 * ih, (q.x1 - q.x0) * iw, (q.y1 - q.y0) * ih,
          (q.x0 - q.cx) * w, (q.y0 - q.cy) * h, (q.x1 - q.x0) * w, (q.y1 - q.y0) * h,
        );
        ctx.restore();
        if (e > 0.02 && q.glint > 0.35) {
          // Some separated panes catch the moonlight on their edges.
          ctx.globalCompositeOperation = "lighter";
          ctx.strokeStyle = `rgba(200, 214, 248, ${(0.03 + 0.16 * (q.glint - 0.35)) * e * alpha})`;
          ctx.lineWidth = pr;
          ctx.stroke();
          ctx.globalCompositeOperation = "source-over";
        }
        ctx.restore();
      }
    };

    if (still) {
      // Reduced motion: the panes do not travel; the spread Ring fades in.
      draw(0, 1 - this.S, 0);
      draw(1, this.S, 0);
    } else {
      draw(this.S, 1, this.target ? clamp01(this.S) : 0);
    }
    ctx.globalAlpha = 1;

    const settling = k < 1;
    const floating = this.target === 1 && !still;
    if (settling || floating || this.target === 0) this.raf = requestAnimationFrame(this.frame);
  };

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    delete this.box.dataset.open;
  }
}

/* ---------- Public API -------------------------------------------------- */

let parts: Parts | null = null;
let water: Water | null = null;
let panes: Panes | null = null;
let wantHold = false;

export const heroFx = {
  /** Ask for the hero's layers (they load by themselves when the film runs). */
  want() {
    if (!parts) window.dispatchEvent(new Event("nawwa:layers"));
  },
  attach(p: Parts) {
    parts = p;
    try {
      // On a weak GPU (html.lite) the sea keeps still: its ripples are WebGL.
      water = document.documentElement.classList.contains("lite")
        ? null
        : new Water(p.water, p.sky, p.ring, () => (mobileArt(p.sky) ? M.horizon : D.horizon));
    } catch {
      water = null;
    }
    panes = new Panes(p.panes, p.ringBox, p.ring);
    panes.onClosed = () => {
      // The panes settle back into place and the sea answers.
      if (reduced() || !parts) return;
      const r = parts.sky.getBoundingClientRect();
      const m = mobileArt(parts.sky);
      const ax = m ? M.ringApex[0] : D.ringApex[0];
      const hz = m ? M.horizon : D.horizon;
      const u = rtl() ? 1 - ax : ax;
      water?.add(r.left + u * r.width, r.top + (hz + 0.025) * r.height);
    };
    if (wantHold) panes.hold(true);
  },
  detach() {
    water?.stop();
    panes?.stop();
    water = null;
    panes = null;
    parts = null;
  },
  /** Touch the water at a screen point. True if the sea answered. */
  ripple(x: number, y: number): boolean {
    if (reduced() || !water) return false;
    return water.add(x, y);
  },
  hold(on: boolean) {
    wantHold = on;
    panes?.hold(on);
  },
};
