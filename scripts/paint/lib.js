/* Procedural scene painter — shared helpers (Canvas 2D, runs in Chromium).
 * Every plate in /public/scenes is painted from these. They are placeholders
 * in the brief's palette until real renders replace them (same file names). */
(function () {
  const P = {};

  P.pal = {
    void: [2, 3, 10], abyss: [6, 10, 24], indigo: [11, 18, 48], steel: [36, 52, 79],
    moon: [240, 244, 255], mist: [195, 203, 221], slate: [138, 148, 171],
    champagne: [233, 222, 196], amber: [255, 176, 74], ember: [200, 105, 28],
    core: [255, 226, 176],
  };

  P.rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  P.mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  P.lerp = (a, b, t) => a + (b - a) * t;
  P.clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  P.smooth = (e0, e1, x) => { const t = P.clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

  P.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  P.noise = function (seed) {
    const r = P.rng(seed);
    const p = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    const perm = new Uint8Array(512);
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
    const val = new Float32Array(256);
    for (let i = 0; i < 256; i++) val[i] = r() * 2 - 1;
    const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
    function n2(x, y) {
      const xi = Math.floor(x), yi = Math.floor(y);
      const xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
      const a = val[perm[X + perm[Y]]], b = val[perm[X + 1 + perm[Y]]];
      const c = val[perm[X + perm[Y + 1]]], d = val[perm[X + 1 + perm[Y + 1]]];
      const u = fade(xf), v = fade(yf);
      const ab = a + (b - a) * u, cd = c + (d - c) * u;
      return ab + (cd - ab) * v;
    }
    function fbm(x, y, oct = 5, lac = 2.03, gain = 0.5) {
      let s = 0, amp = 0.5, f = 1, n = 0;
      for (let i = 0; i < oct; i++) { s += amp * n2(x * f + i * 17.3, y * f - i * 9.1); n += amp; amp *= gain; f *= lac; }
      return s / n;
    }
    return { n2, fbm };
  };

  P.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  P.vgrad = (ctx, x0, y0, x1, y1, stops) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [t, c, a = 1] of stops) g.addColorStop(P.clamp(t), P.rgba(c, a));
    return g;
  };

  P.radial = (ctx, x, y, r, stops, op = 'source-over', sx = 1, sy = 1) => {
    ctx.save();
    ctx.globalCompositeOperation = op;
    ctx.translate(x, y); ctx.scale(sx, sy);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    for (const [t, c, a = 1] of stops) g.addColorStop(P.clamp(t), P.rgba(c, a));
    ctx.fillStyle = g;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  };

  /** Additive bloom of a light layer. */
  P.bloom = (ctx, src, u, passes = [[2, 1], [8, 0.8], [26, 0.55], [80, 0.4], [200, 0.25]]) => {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [r, a] of passes) {
      ctx.filter = `blur(${Math.max(0.5, r * u)}px)`;
      ctx.globalAlpha = a;
      ctx.drawImage(src, 0, 0);
    }
    ctx.restore();
  };

  P.blurred = (src, px) => {
    const c = P.canvas(src.width, src.height), g = c.getContext('2d');
    g.filter = `blur(${px}px)`; g.drawImage(src, 0, 0);
    return c;
  };

  /** Noise field rendered at low res and upscaled: fog, mist, cloud. */
  P.field = (W, H, { seed = 1, res = 4, fn }) => {
    const w = Math.ceil(W / res), h = Math.ceil(H / res);
    const c = P.canvas(w, h), g = c.getContext('2d');
    const img = g.createImageData(w, h), d = img.data;
    const N = P.noise(seed);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const out = fn(x * res, y * res, N);
        if (!out) continue;
        const i = (y * w + x) * 4;
        d[i] = out[0]; d[i + 1] = out[1]; d[i + 2] = out[2]; d[i + 3] = out[3] * 255;
      }
    }
    g.putImageData(img, 0, 0);
    const big = P.canvas(W, H), bg = big.getContext('2d');
    bg.imageSmoothingEnabled = true; bg.imageSmoothingQuality = 'high';
    bg.filter = `blur(${Math.max(1, res * 0.6)}px)`;
    bg.drawImage(c, 0, 0, W, H);
    return big;
  };

  P.stars = (ctx, W, H, { seed = 7, count = 2600, top = 0, bottom = 0.6, u = 1, fadeBottom = 0.2, band = null, warm = 0.08 }) => {
    const r = P.rng(seed), N = P.noise(seed + 3);
    ctx.save();
    for (let i = 0; i < count; i++) {
      const x = r() * W;
      const yn = top + Math.pow(r(), 1.15) * (bottom - top);
      const y = yn * H;
      let a = 0.25 + 0.75 * Math.pow(r(), 2.2);
      // haze toward the horizon
      a *= 1 - P.smooth(bottom - fadeBottom, bottom, yn) * 0.92;
      // a faint diagonal band of denser, dimmer stars
      if (band) {
        const d = Math.abs((x / W) * band.k - yn + band.c);
        const inBand = Math.exp(-(d * d) / (band.w * band.w));
        a *= 0.55 + 0.45 * inBand + 0.25 * N.fbm(x * 0.004, y * 0.004);
      }
      if (a <= 0.02) continue;
      const big = Math.pow(r(), 9);
      const rad = (0.35 + big * 1.9) * u;
      const col = r() < warm ? [255, 226, 196] : r() < 0.4 ? [205, 220, 255] : [236, 240, 255];
      ctx.fillStyle = P.rgba(col, P.clamp(a));
      ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      if (big > 0.35) P.radial(ctx, x, y, rad * 7, [[0, col, 0.25 * a], [1, col, 0]], 'lighter');
    }
    // a dense dust of sub-pixel stars inside the band
    if (band) {
      for (let i = 0; i < count * 2.2; i++) {
        const t = r();
        const x = t * W;
        const yc = (t * band.k + band.c);
        const y = (yc + (r() - 0.5) * band.w * 1.6) * H;
        const yn = y / H;
        if (yn < top || yn > bottom) continue;
        const a = 0.18 * r() * (1 - P.smooth(bottom - fadeBottom, bottom, yn));
        ctx.fillStyle = P.rgba([214, 224, 255], a);
        ctx.fillRect(x, y, 0.9 * u, 0.9 * u);
      }
    }
    ctx.restore();
  };

  /** Perspective camera. Y up, Z forward. pitch > 0 looks up. */
  P.camera = ({ pos, yaw = 0, pitch = 0, fovY = 0.7, W, H, cx = W / 2, cy = H / 2 }) => {
    const f = H / 2 / Math.tan(fovY / 2);
    const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    return {
      f, cx, cy, pos,
      view(p) {
        const dx = p[0] - pos[0], dy = p[1] - pos[1], dz = p[2] - pos[2];
        const x1 = dx * cyw - dz * syw, z1 = dx * syw + dz * cyw;
        const y2 = dy * cp - z1 * sp, z2 = dy * sp + z1 * cp;
        return [x1, y2, z2];
      },
      project(p) {
        const [x, y, z] = this.view(p);
        if (z <= 0.01) return null;
        return [cx + (f * x) / z, cy - (f * y) / z, z];
      },
      horizonY() { return cy + f * Math.tan(pitch); },
    };
  };

  P.v3 = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  };

  /** Clip a 3D polygon to y >= y0 (keep what is above the water). */
  P.clipAbove = (poly, y0 = 0) => {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const ina = a[1] >= y0, inb = b[1] >= y0;
      if (ina) out.push(a);
      if (ina !== inb) {
        const t = (y0 - a[1]) / (b[1] - a[1]);
        out.push([a[0] + (b[0] - a[0]) * t, y0, a[2] + (b[2] - a[2]) * t]);
      }
    }
    return out;
  };

  P.path = (ctx, pts) => {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
  };

  /** Mirror everything above waterY into the water, rippled and darkened. */
  P.reflect = (dst, src, waterY, { u = 1, seed = 3, amp = 3, freq = 0.09, dark = 0.45, blur = 1.2, fade = 0.6, squash = 1, tint = null }) => {
    const W = src.width, H = src.height;
    const tmp = P.canvas(W, H), t = tmp.getContext('2d');
    const N = P.noise(seed);
    for (let y = Math.ceil(waterY); y < H; y++) {
      const dy = y - waterY;
      const sy = waterY - dy / squash;
      if (sy < 0) break;
      const k = 1 + dy / (H * 0.08);
      const off = amp * u * k * (N.n2(y * freq / Math.sqrt(k), 0.5) + 0.5 * N.n2(y * freq * 3.1, 4.2));
      t.drawImage(src, 0, sy, W, 1, off, y, W, 1);
    }
    t.globalCompositeOperation = 'destination-in';
    t.fillStyle = P.vgrad(t, 0, waterY, 0, waterY + H * fade, [[0, [0, 0, 0], dark], [1, [0, 0, 0], 0]]);
    t.fillRect(0, waterY, W, H);
    if (tint) {
      t.globalCompositeOperation = 'source-atop';
      t.fillStyle = P.rgba(tint[0], tint[1]);
      t.fillRect(0, waterY, W, H);
    }
    dst.save();
    dst.filter = `blur(${blur * u}px)`;
    dst.drawImage(tmp, 0, 0);
    dst.restore();
  };

  /** A column of glints on rippled water under a light. */
  P.glints = (ctx, { x, y0, y1, w0, w1, color, a0 = 0.9, a1 = 0.05, count = 600, seed = 11, u = 1, hMin = 0.8, hMax = 3 }) => {
    const r = P.rng(seed);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < count; i++) {
      const t = Math.pow(r(), 1.6);
      const y = y0 + t * (y1 - y0);
      const w = P.lerp(w0, w1, t);
      const gx = x + (r() + r() + r() - 1.5) * w * 0.55;
      const len = (0.15 + r() * 0.85) * w * 0.35 * (0.6 + t);
      const h = P.lerp(hMin, hMax, t) * u;
      const a = P.lerp(a0, a1, t) * (0.35 + 0.65 * r());
      ctx.fillStyle = P.rgba(color, a);
      ctx.beginPath(); ctx.ellipse(gx, y, len / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  };

  /** Ordered dither — kills banding in dark gradients. */
  P.dither = (ctx, W, H, amt = 1.6, seed = 5) => {
    const img = ctx.getImageData(0, 0, W, H), d = img.data, r = P.rng(seed);
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const n = (r() - 0.5) * amt;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
  };

  /** Ridge silhouette (cliffs, coast). Returns array of [x, y]. */
  P.ridge = (x0, x1, base, height, { seed = 4, step = 3, freq = 0.004, rough = 0.5, shape = null }) => {
    const N = P.noise(seed), pts = [];
    for (let x = x0; x <= x1 + step; x += step) {
      const t = (x - x0) / (x1 - x0);
      let h = N.fbm(x * freq, 0.3, 6, 2.1, rough) * 0.5 + 0.5;
      h = Math.pow(h, 1.3);
      if (shape) h *= shape(t);
      pts.push([x, base - h * height]);
    }
    return pts;
  };

  /* --- Figures ------------------------------------------------------- */

  /** The Pilot, seen from behind. (x, y) = feet. h = figure height. */
  P.pilot = (ctx, x, y, h, { lampSide = 1, coat = [7, 9, 15], rimWarm = 0.9, rimCold = 0.5, pole = true, poleLean = 0.12, lamp = true, lift = 0 } = {}) => {
    const s = h / 100;
    ctx.save();
    ctx.translate(x, y); ctx.scale(s * lampSide, s);
    // proportions: 100 units tall. Long oilskin coat, sou'wester hat, seen from behind.
    const body = new Path2D();
    body.moveTo(-14.5, -1.5);                       // hem, left
    body.bezierCurveTo(-15.5, -20, -14.6, -45, -14.2, -62);
    body.bezierCurveTo(-14, -70, -13.4, -74, -11, -76.2); // left shoulder
    body.bezierCurveTo(-8, -78, -5, -78.6, -3.4, -79.6); // collar
    body.lineTo(3.6, -79.6);
    body.bezierCurveTo(5.2, -78.6, 8.6, -78, 11.4, -76.2);   // right shoulder
    body.bezierCurveTo(13.8, -74, 14.6, -70, 14.8, -62);
    body.bezierCurveTo(15.2, -45, 16.4, -20, 15.6, -1.5);    // hem, right
    body.bezierCurveTo(6, 0.2, -6, 0.2, -14.5, -1.5);
    // boots under the hem
    const boots = new Path2D();
    boots.rect(-8.5, -2, 6, 2.6); boots.rect(2.6, -2, 6, 2.6);
    // head and collar
    const head = new Path2D();
    head.ellipse(0, -86.4, 5.2, 6.4, 0, 0, Math.PI * 2);
    head.rect(-2.8, -82, 5.6, 3);
    // sou'wester: crown + brim that dips at the back
    const hat = new Path2D();
    hat.moveTo(-9.4, -87.6);
    hat.bezierCurveTo(-8.4, -89.8, -6.6, -90.8, -5.4, -91);
    hat.bezierCurveTo(-5.2, -98.6, 5.4, -98.8, 5.6, -91);
    hat.bezierCurveTo(7, -90.8, 8.8, -89.8, 9.8, -87.6);
    hat.bezierCurveTo(6.4, -88.8, -6, -88.8, -9.4, -87.6);
    ctx.fillStyle = P.rgba(coat);
    ctx.fill(body); ctx.fill(boots); ctx.fill(head); ctx.fill(hat);
    // the arm raised to the pole; the other arm hangs, a soft fold line
    ctx.strokeStyle = P.rgba(coat); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 6.4;
    ctx.beginPath(); ctx.moveTo(11, -73); ctx.quadraticCurveTo(18.5, -64, 19.5, -56); ctx.lineTo(19.6, -61); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,170,220,0.10)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-10.5, -74); ctx.bezierCurveTo(-11.5, -60, -11.2, -48, -10.5, -40); ctx.stroke();
    // oilskin sheen: a centre seam and a vent
    ctx.strokeStyle = 'rgba(160,180,220,0.10)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(0.3, -80); ctx.bezierCurveTo(0.6, -50, 0.2, -26, 0.5, -2); ctx.stroke();
    // rims: warm on the lamp side, cold on the other
    ctx.save(); ctx.clip(body);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = P.rgba(P.pal.amber, 0.6 * rimWarm);
    ctx.beginPath(); ctx.moveTo(14.2, -76); ctx.bezierCurveTo(15.2, -50, 16.6, -20, 16, 0); ctx.stroke();
    ctx.strokeStyle = P.rgba(P.pal.amber, 0.3 * rimWarm);
    ctx.beginPath(); ctx.moveTo(3.6, -79.6); ctx.bezierCurveTo(8.6, -78.4, 11.6, -77, 13.8, -73.5); ctx.stroke();
    ctx.strokeStyle = P.rgba([150, 175, 230], 0.3 * rimCold);
    ctx.beginPath(); ctx.moveTo(-13.6, -74); ctx.bezierCurveTo(-14.8, -50, -16, -20, -15, 0); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.clip(head);
    ctx.strokeStyle = P.rgba(P.pal.amber, 0.45 * rimWarm); ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, -86.4, 5.4, -0.9, 0.9); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.clip(hat);
    ctx.strokeStyle = P.rgba(P.pal.amber, 0.55 * rimWarm); ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(4.6, -97.8); ctx.bezierCurveTo(5.8, -94, 7.6, -90.6, 10.2, -88); ctx.stroke();
    ctx.restore();
    let lampPos = null;
    if (pole) {
      const top = [20 + poleLean * 150, -150 - lift];
      ctx.strokeStyle = 'rgba(14,14,18,1)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(20 - poleLean * 70, 18); ctx.lineTo(top[0], top[1]); ctx.stroke();
      ctx.strokeStyle = P.rgba(P.pal.amber, 0.35); ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(19 + poleLean * 40, -52); ctx.lineTo(top[0], top[1]); ctx.stroke();
      if (lamp) {
        // hanging signal lamp
        const lx = top[0] + 2, ly = top[1] + 9;
        ctx.strokeStyle = 'rgba(30,24,18,1)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.lineTo(lx, ly - 4); ctx.stroke();
        ctx.fillStyle = 'rgba(24,18,12,1)';
        ctx.fillRect(lx - 3.4, ly - 5, 6.8, 2.2);
        ctx.fillStyle = P.rgba(P.pal.core);
        ctx.fillRect(lx - 2.6, ly - 3, 5.2, 6.2);
        ctx.fillStyle = 'rgba(24,18,12,1)';
        ctx.fillRect(lx - 3, ly + 3, 6, 1.6);
        lampPos = ctx.getTransform().transformPoint(new DOMPoint(lx, ly));
      }
    }
    ctx.restore();
    return lampPos ? [lampPos.x, lampPos.y] : null;
  };

  /** Narrow wooden boat, three-quarter rear view. (x, y) = waterline centre. */
  P.boat = (ctx, x, y, len, { dir = 1, u = 1, warm = 1 } = {}) => {
    const s = len / 100;
    ctx.save();
    ctx.translate(x, y); ctx.scale(s * dir, s);
    const hull = new Path2D();
    hull.moveTo(-50, -3);
    hull.bezierCurveTo(-46, 3.5, -20, 5.5, 8, 4);
    hull.bezierCurveTo(30, 2.8, 44, -1, 52, -9.5);
    hull.lineTo(49.5, -7.4);
    hull.bezierCurveTo(30, -4.6, -10, -4.2, -45, -6);
    hull.closePath();
    ctx.fillStyle = 'rgb(9,9,13)';
    ctx.fill(hull);
    // gunwale catching the lamp
    ctx.strokeStyle = P.rgba(P.pal.amber, 0.55 * warm); ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(-44, -6); ctx.bezierCurveTo(-10, -4.4, 28, -4.7, 50, -8.2); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,175,230,0.16)'; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.moveTo(-49, -2); ctx.bezierCurveTo(-40, 3, -10, 4.8, 10, 3.6); ctx.stroke();
    ctx.restore();
  };

  window.P = P;
})();
