/* Scene 1 — Hero, midnight. Layers: hero-sky, hero-ring, hero-fog, hero-boat (+ composite "hero"). */
(function () {
  const { pal, rgba, mix, lerp, clamp, smooth, v3 } = P;

  /* Sky + sea painter, shared with other night scenes. */
  P.nightSea = function ({ W, H, u, hy, cam, camH, seed = 1, moon, warmth = 0, cliffs = true, extraSky = null, waveAmp = 0.05, stars = true }) {
    const sky = P.canvas(W, H), g = sky.getContext('2d');
    const top = mix([2, 3, 10], [6, 6, 12], warmth);
    const mid = mix([6, 9, 24], [12, 12, 26], warmth);
    const low = mix([12, 19, 44], [30, 26, 40], warmth);
    const hor = mix([28, 38, 70], [70, 52, 48], warmth);
    g.fillStyle = P.vgrad(g, 0, 0, 0, hy, [[0, top], [0.42, mid], [0.82, low], [1, hor]]);
    g.fillRect(0, 0, W, H);
    // moon behind high haze
    if (moon) {
      P.radial(g, moon.x, moon.y, H * 0.75, [[0, [92, 108, 158], 0.26], [0.35, [40, 52, 92], 0.16], [1, [10, 16, 40], 0]], 'lighter', 1.25, 0.8);
      P.radial(g, moon.x, moon.y, H * 0.09, [[0, [235, 240, 255], 0.32], [0.3, [190, 205, 240], 0.14], [1, [120, 140, 190], 0]], 'lighter');
    }
    if (stars) P.stars(g, W, H, { seed: seed + 9, count: Math.round(2600 * (W * H) / (2560 * 1440)), bottom: hy / H, u, fadeBottom: 0.16, band: { k: -0.32, c: 0.42, w: 0.09 } });
    // thin high cloud — dims stars, catches the moon
    const cloud = P.field(W, hy, {
      seed: seed + 21, res: 4, fn: (x, y, N) => {
        const n = N.fbm(x * 0.00055 / u, y * 0.0042 / u + N.n2(x * 0.0004 / u, 3) * 0.6, 5);
        const d = smooth(0.08, 0.55, n + 0.12);
        if (d <= 0) return null;
        const mp = moon ? Math.exp(-(((x - moon.x) / (W * 0.45)) ** 2 + ((y - moon.y) / (H * 0.38)) ** 2)) : 0;
        const c = mix([12, 18, 38], [118, 132, 176], mp * 0.9);
        return [c[0], c[1], c[2], d * (0.32 + 0.3 * mp) * smooth(0, 0.18, y / hy) * (1 - 0.6 * smooth(0.6, 1, y / hy))];
      },
    });
    g.drawImage(cloud, 0, 0);
    if (extraSky) extraSky(g);
    // horizon haze
    g.fillStyle = P.vgrad(g, 0, hy - H * 0.08, 0, hy, [[0, hor, 0], [1, mix(hor, [60, 74, 110], 0.3), 0.55]]);
    g.fillRect(0, hy - H * 0.08, W, H * 0.08);
    // distant cliffs
    if (cliffs) {
      const layers = [
        { x0: -10, x1: W * 0.34, h: H * 0.055, base: hy + 1, col: [13, 19, 40], seed: seed + 31, shape: (t) => 1 - smooth(0.55, 1, t) * 0.85, freq: 0.0035 },
        { x0: W * 0.80, x1: W + 10, h: H * 0.03, base: hy + 1, col: [15, 22, 46], seed: seed + 37, shape: (t) => smooth(0, 0.45, t), freq: 0.005 },
        { x0: -10, x1: W * 0.2, h: H * 0.085, base: hy + 1, col: [6, 9, 20], seed: seed + 33, shape: (t) => 1 - smooth(0.25, 1, t), freq: 0.0028 },
      ];
      for (const L of layers) {
        const pts = P.ridge(L.x0, L.x1, L.base, L.h, { seed: L.seed, step: 2 * u, freq: L.freq / u, rough: 0.55, shape: L.shape });
        g.beginPath(); g.moveTo(L.x0, L.base + 2);
        for (const p of pts) g.lineTo(p[0], p[1]);
        g.lineTo(L.x1, L.base + 2); g.closePath();
        g.fillStyle = rgba(L.col); g.fill();
        // moon-catching rim on the ridgeline
        g.strokeStyle = rgba([120, 140, 190], 0.10); g.lineWidth = 1 * u;
        g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
      }
    }
    // ---- the mirror sea, shaded per pixel by reflecting the painted sky
    const sd = g.getImageData(0, 0, W, H).data;
    const res = 2, ww = Math.ceil(W / res), y0 = Math.floor(hy), wh = Math.ceil((H - y0) / res);
    const wc = P.canvas(ww, wh), wg = wc.getContext('2d'), img = wg.createImageData(ww, wh), d = img.data;
    const N = P.noise(seed + 50), f = cam.f;
    const deep = mix([2, 3, 8], [6, 5, 8], warmth);
    const e = 0.06;
    for (let j = 0; j < wh; j++) {
      const y = y0 + j * res + 0.5;
      const dyp = Math.max(0.6, y - hy);
      const z = (f * camH) / dyp;
      const foot = z / f; // world units per pixel
      const A = waveAmp / (1 + foot * 22);
      const elev0 = Math.atan(dyp / f);
      for (let i = 0; i < ww; i++) {
        const x = i * res + 0.5;
        const X = ((x - cam.cx) * z) / f;
        const hx = (a, b) => N.fbm(a * 0.22, b * 0.75, 3) + 0.35 * N.n2(a * 0.06, b * 0.18);
        const nx = (hx(X + e, z) - hx(X - e, z)) / (2 * e);
        const nz = (hx(X, z + e) - hx(X, z - e)) / (2 * e);
        const elev = Math.max(0.0005, elev0 + nz * A * 2.2);
        const az = nx * A * 1.6;
        let sy = Math.round(hy - f * Math.tan(elev));
        let sx = Math.round(x + f * Math.tan(az));
        sy = clamp(sy, 0, Math.floor(hy) - 1); sx = clamp(sx, 0, W - 1);
        const k = (sy * W + sx) * 4;
        const fres = 0.03 + 0.97 * Math.pow(1 - Math.sin(elev), 6);
        const o = (j * ww + i) * 4;
        d[o] = deep[0] * (1 - fres) + sd[k] * fres * 0.92;
        d[o + 1] = deep[1] * (1 - fres) + sd[k + 1] * fres * 0.92;
        d[o + 2] = deep[2] * (1 - fres) + sd[k + 2] * fres * 0.96;
        d[o + 3] = 255;
      }
    }
    wg.putImageData(img, 0, 0);
    g.save();
    g.imageSmoothingQuality = 'high';
    g.filter = `blur(${0.6 * u}px)`;
    g.drawImage(wc, 0, y0, ww * res, wh * res);
    g.restore();
    // a hairline of horizon light
    g.fillStyle = P.vgrad(g, 0, hy - 2 * u, 0, hy + 3 * u, [[0, hor, 0], [0.5, mix(hor, [120, 135, 175], 0.35), 0.5], [1, hor, 0]]);
    g.fillRect(0, hy - 2 * u, W, 5 * u);
    return sky;
  };

  /* The Ring: hundreds of dark-glass panes stacked face-on around a broken band, one amber seam. */
  P.ring = function ({ W, H, u, cam, C, R, yaw, band = 0.085, layers = 6, perLayer = 92, seed = 5, gap = [2.0, 2.42], seamGain = 1, reflect = true, column = true, tilt = 0.06, drift = 1 }) {
    const layer = P.canvas(W, H), g = layer.getContext('2d');
    const light = P.canvas(W, H), lg = light.getContext('2d');
    const r = P.rng(seed), N = P.noise(seed);
    const U = [Math.cos(yaw), 0, -Math.sin(yaw)];
    const V = v3.norm([0, Math.cos(tilt), Math.sin(tilt)]);
    const A = v3.norm(v3.cross(U, V));
    const Ldir = v3.norm([-0.5, 0.62, 0.62]);
    const camP = cam.pos;
    const TAU = Math.PI * 2;
    const wrap = (th) => ((th % TAU) + TAU) % TAU;
    const inGap = (th) => { const t = wrap(th); return t > gap[0] && t < gap[1]; };
    const pt = (th, rad, ax) => v3.add(C, v3.add(v3.mul(U, Math.cos(th) * rad), v3.add(v3.mul(V, Math.sin(th) * rad), v3.mul(A, ax))));
    // which side of the band faces the camera along the axis
    const camSide = Math.sign(v3.dot(v3.sub(camP, C), A)) || 1;
    const hw = R * band;
    const panes = [];
    for (let L = 0; L < layers; L++) {
      const axBase = (L - (layers - 1) / 2) * hw * 0.34;
      const n = perLayer + Math.round((r() - 0.5) * 10);
      const phase = r() * TAU;
      for (let i = 0; i < n; i++) {
        let th = phase + (i / n) * TAU + (r() - 0.5) * (TAU / n) * 0.6;
        const tg = wrap(th);
        let off = [0, 0, 0], drifting = false, scale = 1;
        const dg = Math.min(Math.abs(tg - gap[0]), Math.abs(tg - gap[1]));
        if (inGap(th)) {
          if (r() > 0.2 * drift) continue;
          drifting = true; scale = 0.5 + r() * 0.5;
          const outw = (0.6 + r() * 1.8) * hw;
          off = v3.add(v3.add(v3.mul(U, Math.cos(th) * outw), v3.mul(V, Math.sin(th) * outw)), v3.mul(A, camSide * (r() * 2.5) * hw));
        }
        const radial = v3.add(v3.mul(U, Math.cos(th)), v3.mul(V, Math.sin(th)));
        const tang = v3.add(v3.mul(U, -Math.sin(th)), v3.mul(V, Math.cos(th)));
        // pane proportions: landscape sheets, like windows
        const len = (TAU * R / n) * (1.25 + r() * 0.9) * scale;
        const ht = hw * (0.7 + r() * 0.9) * scale;
        const roff = (r() - 0.5) * hw * 0.9;
        const c = v3.add(pt(th, R + roff, axBase + (r() - 0.5) * hw * 0.12), off);
        // tilt each sheet a little so it catches light differently
        const a1 = (r() - 0.5) * (drifting ? 1.4 : 0.34), a2 = (r() - 0.5) * (drifting ? 1.2 : 0.22), a3 = (r() - 0.5) * (drifting ? 1.5 : 0.08) + (dg < 0.1 ? (r() - 0.5) * 0.3 : 0);
        let tt = tang, rr = radial;
        // in-plane spin
        tt = v3.add(v3.mul(tang, Math.cos(a3)), v3.mul(radial, Math.sin(a3)));
        rr = v3.add(v3.mul(radial, Math.cos(a3)), v3.mul(tang, -Math.sin(a3)));
        // rock about tangent and radial axes
        const rr2 = v3.norm(v3.add(v3.mul(rr, Math.cos(a1)), v3.mul(A, Math.sin(a1))));
        const tt2 = v3.norm(v3.add(v3.mul(tt, Math.cos(a2)), v3.mul(A, Math.sin(a2))));
        const nrm = v3.norm(v3.cross(tt2, rr2));
        const q = [
          v3.add(c, v3.add(v3.mul(tt2, -len / 2), v3.mul(rr2, -ht / 2))),
          v3.add(c, v3.add(v3.mul(tt2, len / 2), v3.mul(rr2, -ht / 2))),
          v3.add(c, v3.add(v3.mul(tt2, len / 2), v3.mul(rr2, ht / 2))),
          v3.add(c, v3.add(v3.mul(tt2, -len / 2), v3.mul(rr2, ht / 2))),
        ];
        const clipped = P.clipAbove(q, 0);
        if (clipped.length < 3) continue;
        const ax = v3.dot(v3.sub(c, C), A) * camSide; // >0: in front of the seam
        panes.push({ c, n: nrm, q: clipped, vz: cam.view(c)[2], front: ax > hw * 0.05, drifting, win: r() < 0.16, tt2, rr2, len, ht, k: r() });
      }
    }
    panes.sort((a, b) => b.vz - a.vz);
    const drawPane = (p) => {
      const Vd = v3.norm(v3.sub(p.c, camP));
      let n = p.n; let ndv = v3.dot(n, Vd);
      if (ndv > 0) { n = v3.mul(n, -1); ndv = -ndv; }
      const fres = Math.pow(1 - Math.abs(ndv), 4);
      const Rv = v3.sub(Vd, v3.mul(n, 2 * v3.dot(Vd, n)));
      const spec = Math.pow(Math.max(0, v3.dot(Rv, Ldir)), 18);
      const pts = p.q.map((q) => cam.project(q)).filter(Boolean);
      if (pts.length < 3) return;
      const base = mix([6, 9, 20], [28, 38, 66], 0.2 + fres * 0.6 + p.k * 0.15);
      const hi = mix(base, [168, 184, 226], 0.18 + spec * 0.7);
      g.save();
      P.path(g, pts);
      const a0 = cam.project(v3.add(p.c, v3.mul(p.rr2, -p.ht / 2))), a1 = cam.project(v3.add(p.c, v3.mul(p.rr2, p.ht / 2)));
      const gr = g.createLinearGradient(a0[0], a0[1], a1[0], a1[1]);
      const al = p.drifting ? 0.66 : 0.46 + 0.2 * p.k;
      gr.addColorStop(0, rgba(base, al));
      gr.addColorStop(0.6, rgba(mix(base, hi, 0.3), al * 0.85));
      gr.addColorStop(1, rgba(hi, al + 0.12));
      g.fillStyle = gr; g.fill();
      g.lineJoin = 'round';
      g.strokeStyle = rgba([200, 214, 248], 0.06 + 0.5 * spec + 0.08 * fres + (p.drifting ? 0.08 : 0));
      g.lineWidth = 0.75 * u; g.stroke();
      if (p.win) {
        // a quiet title-bar line: the browser-window reference
        const e0 = cam.project(v3.add(p.c, v3.add(v3.mul(p.tt2, -p.len * 0.46), v3.mul(p.rr2, p.ht * 0.3))));
        const e1 = cam.project(v3.add(p.c, v3.add(v3.mul(p.tt2, p.len * 0.46), v3.mul(p.rr2, p.ht * 0.3))));
        if (e0 && e1) { g.strokeStyle = rgba([200, 214, 248], 0.07 + 0.2 * spec); g.beginPath(); g.moveTo(e0[0], e0[1]); g.lineTo(e1[0], e1[1]); g.stroke(); }
      }
      g.restore();
    };
    for (const p of panes) if (!p.front) drawPane(p);
    // the seam, between the back and front sheets
    const steps = 1400, seamPts = [];
    for (let i = 0; i <= steps; i++) {
      const th = (i / steps) * Math.PI;
      const p3 = pt(th, R, 0);
      if (p3[1] < 0) continue;
      seamPts.push({ th, pr: cam.project(p3), gap: inGap(th) });
    }
    const heat = (th) => clamp(0.5 + 0.9 * N.fbm(th * 5, 2.3, 4) + 0.55 * Math.exp(-(((th - gap[0]) / 0.04) ** 2)) + 0.55 * Math.exp(-(((th - gap[1]) / 0.04) ** 2)), 0.2, 1.4) * seamGain;
    lg.lineCap = 'round';
    for (let i = 1; i < seamPts.length; i++) {
      const a = seamPts[i - 1], b = seamPts[i];
      if (a.gap || b.gap) continue;
      const h = heat(b.th);
      for (const [col, al, w] of [[pal.ember, 0.55, 4.5], [pal.amber, 0.95, 1.9], [pal.core, 0.95, 0.8]]) {
        lg.strokeStyle = rgba(col, al * (col === pal.core ? clamp(h - 0.35) : h)); lg.lineWidth = w * u;
        lg.beginPath(); lg.moveTo(a.pr[0], a.pr[1]); lg.lineTo(b.pr[0], b.pr[1]); lg.stroke();
      }
    }
    for (const th of gap) {
      const pr = cam.project(pt(th + (th === gap[0] ? -0.003 : 0.003), R, 0));
      if (pr) P.radial(lg, pr[0], pr[1], 8 * u, [[0, pal.core, 1], [0.4, pal.amber, 0.7], [1, pal.ember, 0]], 'lighter');
    }
    g.drawImage(light, 0, 0);
    P.bloom(g, light, u, [[3, 0.8], [10, 0.6], [28, 0.42], [80, 0.3], [220, 0.2]]);
    // amber spill inside the glass around the seam
    g.save(); g.globalCompositeOperation = 'source-atop'; g.filter = `blur(${16 * u}px)`; g.globalAlpha = 0.7; g.drawImage(light, 0, 0); g.restore();
    for (const p of panes) if (p.front) drawPane(p);
    // the seam still shines through the front sheets
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55; g.drawImage(light, 0, 0); g.restore();
    P.bloom(g, light, u, [[6, 0.25], [40, 0.18]]);

    const base = cam.project(C);
    if (reflect) {
      const top = P.canvas(W, H); top.getContext('2d').drawImage(layer, 0, 0);
      const wl = base[1];
      P.reflect(g, top, wl, { u, amp: 4.2, freq: 0.13, dark: 0.36, blur: 2.2, fade: 0.42, seed: seed + 2 });
      if (column) {
        const apex = cam.project(pt(Math.PI / 2, R, 0));
        const right = cam.project(pt(0.03, R, 0)), left = cam.project(pt(Math.PI - 0.03, R, 0));
        P.glints(g, { x: apex[0], y0: wl + 2 * u, y1: H, w0: 50 * u, w1: 380 * u, color: pal.amber, a0: 0.75, a1: 0.1, count: Math.round(1600 * u), seed: seed + 5, u, hMin: 0.7, hMax: 3.2 });
        P.glints(g, { x: right[0], y0: wl + 1 * u, y1: wl + H * 0.16, w0: 16 * u, w1: 80 * u, color: pal.amber, a0: 0.6, a1: 0.05, count: Math.round(260 * u), seed: seed + 6, u });
        P.glints(g, { x: left[0], y0: wl + 1 * u, y1: wl + H * 0.14, w0: 16 * u, w1: 70 * u, color: pal.amber, a0: 0.5, a1: 0.05, count: Math.round(220 * u), seed: seed + 7, u });
        g.save(); g.globalCompositeOperation = 'lighter';
        g.fillStyle = P.vgrad(g, 0, wl, 0, H, [[0, pal.ember, 0.16], [0.5, pal.ember, 0.05], [1, pal.ember, 0]]);
        g.filter = `blur(${40 * u}px)`;
        g.beginPath(); g.moveTo(apex[0] - 30 * u, wl); g.lineTo(apex[0] + 30 * u, wl); g.lineTo(apex[0] + 240 * u, H); g.lineTo(apex[0] - 240 * u, H); g.closePath(); g.fill();
        g.restore();
      }
    }
    return { layer, seamApex: cam.project(pt(Math.PI / 2, R, 0)), base, pt };
  };

  /* Low sea fog, lit amber near a light. */
  P.seaFog = function ({ W, H, u, hy, seed = 61, warmAt = null, thick = 1, band = [0.06, 0.2] }) {
    return P.field(W, H, {
      seed, res: 4, fn: (x, y, N) => {
        const above = (hy - y) / H, below = (y - hy) / H;
        let prof = below >= 0 ? Math.exp(-((below / band[1]) ** 2)) : Math.exp(-((above / band[0]) ** 2));
        if (prof < 0.01) return null;
        const n = N.fbm(x * 0.0011 / u + N.n2(y * 0.003 / u, 1) * 0.8, y * 0.0085 / u, 5);
        let a = smooth(-0.12, 0.45, n) * prof * 0.55 * thick;
        let c = [52, 66, 98];
        if (warmAt) {
          const w = Math.exp(-((((x - warmAt[0]) / (W * 0.16)) ** 2) + (((y - warmAt[1]) / (H * 0.1)) ** 2)));
          c = mix(c, [150, 96, 50], w * 0.75);
          a *= 1 + w * 0.4;
        }
        return [c[0], c[1], c[2], clamp(a)];
      },
    });
  };

  /* Boat + Pilot + lamp + wake, on its own transparent layer. */
  P.boatLayer = function ({ W, H, u, bx, by, len, fig, wakeTo, hy, seed = 71, reflect = true, wake = true }) {
    const layer = P.canvas(W, H), g = layer.getContext('2d');
    const light = P.canvas(W, H), lg = light.getContext('2d');
    // warm pool on the water
    P.radial(g, bx + len * 0.05, by + 2 * u, len * 1.4, [[0, pal.amber, 0.16], [0.5, pal.ember, 0.06], [1, pal.ember, 0]], 'lighter', 1, 0.16);
    // wake
    if (wake && wakeTo) {
      const sx = bx - len * 0.48, sy = by + 1.5 * u;
      const cx1 = P.lerp(sx, wakeTo[0], 0.35) - len * 0.6, cy1 = P.lerp(sy, wakeTo[1], 0.35);
      const cx2 = P.lerp(sx, wakeTo[0], 0.75) + len * 0.2, cy2 = P.lerp(sy, wakeTo[1], 0.7);
      const seg = 160;
      let prev = null;
      for (let i = 0; i <= seg; i++) {
        const t = i / seg, mt = 1 - t;
        const x = mt ** 3 * sx + 3 * mt * mt * t * cx1 + 3 * mt * t * t * cx2 + t ** 3 * wakeTo[0];
        const y = mt ** 3 * sy + 3 * mt * mt * t * cy1 + 3 * mt * t * t * cy2 + t ** 3 * wakeTo[1];
        if (prev) {
          const a = 0.42 * (1 - t * 0.5) * smooth(0, 0.04, t + 0.01);
          const wdt = (0.55 + t * 1.3) * u;
          g.strokeStyle = rgba(mix(pal.amber, pal.champagne, smooth(0, 0.25, t)), a);
          g.lineWidth = wdt; g.lineCap = 'round';
          g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(x, y); g.stroke();
          lg.strokeStyle = rgba(mix(pal.amber, pal.champagne, smooth(0, 0.3, t)), a * 0.3);
          lg.lineWidth = wdt * 2;
          lg.beginPath(); lg.moveTo(prev[0], prev[1]); lg.lineTo(x, y); lg.stroke();
        }
        prev = [x, y];
      }
      // Kelvin ridges, very faint
      g.strokeStyle = rgba([160, 180, 220], 0.09); g.lineWidth = 0.8 * u;
      for (const s of [-1, 1]) {
        g.beginPath(); g.moveTo(sx, sy);
        g.quadraticCurveTo(sx - len * 1.2, sy + s * len * 0.08 + len * 0.12, sx - len * 2.6, sy + s * len * 0.25 + len * 0.42);
        g.stroke();
      }
    }
    // boat + pilot
    const figX = bx - len * 0.22, figY = by - len * 0.035;
    P.boat(g, bx, by, len, { u });
    const lamp = P.pilot(g, figX, figY, fig, { poleLean: 0.1 });
    if (lamp) {
      P.radial(lg, lamp[0], lamp[1], 5 * u, [[0, pal.core, 1], [0.5, pal.amber, 0.8], [1, pal.amber, 0]], 'lighter');
      P.radial(g, lamp[0], lamp[1], 70 * u, [[0, pal.amber, 0.35], [0.4, pal.ember, 0.12], [1, pal.ember, 0]], 'lighter');
    }
    g.drawImage(light, 0, 0);
    P.bloom(g, light, u, [[2, 1], [7, 0.8], [22, 0.5], [60, 0.3]]);
    if (reflect) {
      const top = P.canvas(W, H), tg = top.getContext('2d');
      tg.drawImage(layer, 0, 0, W, by, 0, 0, W, by);
      P.reflect(g, top, by + 0.5 * u, { u, amp: 1.2, freq: 0.5, dark: 0.5, blur: 0.8, fade: 0.08, seed: seed + 1 });
      if (lamp) P.glints(g, { x: lamp[0], y0: by + 2 * u, y1: by + (lamp[1] < by ? (by - lamp[1]) * 3.2 : 60 * u), w0: 6 * u, w1: 26 * u, color: pal.amber, a0: 0.9, a1: 0.1, count: 140, seed: seed + 3, u, hMin: 0.6, hMax: 1.6 });
    }
    return { layer, lamp };
  };

  SCENES.hero = function (W, H, mode) {
    const m = mode === 'mobile';
    const u = Math.min(W, H) / 1440;
    const hyF = m ? 0.44 : 0.6;
    const fovY = m ? 1.15 : 0.7;
    const f0 = H / 2 / Math.tan(fovY / 2);
    const pitch = Math.atan((hyF * H - H / 2) / f0);
    const camH = 6;
    const cam = P.camera({ pos: [0, camH, 0], pitch, fovY, W, H });
    const hy = cam.horizonY();
    const D = 6000;
    const ringR = (m ? 0.25 : 0.47) * H * D / cam.f;
    const ringX = ((m ? 0.5 : 0.69) * W - W / 2) * D / cam.f;
    const moon = m ? { x: W * 0.26, y: H * 0.06 } : { x: W * 0.3, y: H * 0.07 };

    const sky = P.nightSea({ W, H, u, hy, cam, camH, seed: 11, moon });
    const ring = P.ring({ W, H, u, cam, C: [ringX, 0, D], R: ringR, yaw: m ? -0.34 : -0.32, seed: 5, band: 0.1 });
    const fog = P.seaFog({ W, H, u, hy, warmAt: [ring.base[0], hy + H * 0.01] });
    const bx = m ? 0.4 * W : 0.5 * W, by = m ? 0.535 * H : 0.8 * H;
    const len = m ? 0.15 * W : 0.064 * W;
    const fig = m ? 0.034 * H : 0.052 * H;
    const boat = P.boatLayer({ W, H, u, bx, by, len, fig, hy, wakeTo: m ? [W * 0.2, H + 20] : [W * 0.36, H + 20] });

    const out = P.canvas(W, H), o = out.getContext('2d');
    o.drawImage(sky, 0, 0); o.drawImage(ring.layer, 0, 0); o.drawImage(fog, 0, 0); o.drawImage(boat.layer, 0, 0);
    P.dither(sky.getContext('2d'), W, H);
    P.dither(o, W, H);
    return {
      'hero-sky': sky, 'hero-ring': ring.layer, 'hero-fog': fog, 'hero-boat': boat.layer, hero: out,
      __meta: { boat: [bx / W, by / H], lamp: boat.lamp && [boat.lamp[0] / W, boat.lamp[1] / H], ringApex: [ring.seamApex[0] / W, ring.seamApex[1] / H], horizon: hy / H },
    };
  };
})();
