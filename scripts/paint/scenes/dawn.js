/* Scene 7 — Contact and footer: "First dawn". High above the coast at first light.
 * The wake crosses the whole sea from the Ring on the horizon to the harbour. */
(function () {
  const { pal, rgba, mix, clamp, smooth, lerp } = P;

  SCENES.dawn = function (W, H, mode) {
    const m = mode === 'mobile';
    const u = Math.min(W, H) / 1440;
    const out = P.canvas(W, H), o = out.getContext('2d');
    const fovY = m ? 1.15 : 0.8;
    const hyF = m ? 0.3 : 0.47;
    const f0 = H / 2 / Math.tan(fovY / 2);
    const camH = 900;
    const cam = P.camera({ pos: [0, camH, 0], pitch: Math.atan((hyF * H - H / 2) / f0), fovY, W, H });
    const hy = cam.horizonY();
    // dawn sky: indigo above, a thin warm line at the horizon
    const sky = P.canvas(W, H), sg = sky.getContext('2d');
    sg.fillStyle = P.vgrad(sg, 0, 0, 0, hy, [[0, [5, 8, 22]], [0.45, [12, 18, 44]], [0.78, [34, 42, 74]], [0.93, [96, 84, 96]], [0.985, [214, 150, 92]], [1, [255, 196, 120]]]);
    sg.fillRect(0, 0, W, H);
    P.stars(sg, W, H, { seed: 121, count: 900, bottom: hy / H * 0.6, u, fadeBottom: 0.25 });
    // the sun not yet risen: a glow under the horizon, right of centre
    const sunX = m ? W * 0.62 : W * 0.6;
    P.radial(sg, sunX, hy + H * 0.02, W * 0.5, [[0, [255, 176, 74], 0.4], [0.3, [200, 105, 28], 0.18], [1, [60, 40, 60], 0]], 'lighter', 1, 0.22);
    // high clouds catching first light underneath
    const cl = P.field(W, hy, {
      seed: 123, res: 4, fn: (x, y, N) => {
        const n = N.fbm(x * 0.0007 / u, y * 0.006 / u, 5);
        const d = smooth(0.1, 0.5, n + 0.05) * smooth(0.25, 0.75, y / hy) * (1 - smooth(0.92, 1, y / hy));
        if (d <= 0) return null;
        const warm = Math.exp(-(((x - sunX) / (W * 0.4)) ** 2)) * smooth(0.5, 0.95, y / hy);
        const c = mix([30, 36, 64], [210, 140, 90], warm * 0.8);
        return [c[0], c[1], c[2], d * 0.5];
      },
    });
    sg.drawImage(cl, 0, 0);
    // the sea seen from very high: a reflection of the sky, large slow swell
    const sd = sg.getImageData(0, 0, W, H).data;
    const res = 2, ww = Math.ceil(W / res), y0 = Math.floor(hy), wh = Math.ceil((H - y0) / res);
    const wc = P.canvas(ww, wh), wg = wc.getContext('2d'), img = wg.createImageData(ww, wh), d = img.data;
    const N = P.noise(125), f = cam.f;
    for (let j = 0; j < wh; j++) {
      const y = y0 + j * res + 0.5;
      const dyp = Math.max(0.6, y - hy);
      const z = (f * camH) / dyp;
      const elev0 = Math.atan(dyp / f);
      for (let i = 0; i < ww; i++) {
        const x = i * res + 0.5, X = ((x - cam.cx) * z) / f;
        const hx = (a, b) => N.fbm(a * 0.012, b * 0.03, 3);
        const e = 1.5;
        const nz = (hx(X, z + e) - hx(X, z - e)) / (2 * e);
        const nx = (hx(X + e, z) - hx(X - e, z)) / (2 * e);
        const A = 1.2 / (1 + (z / f) * 0.8);
        const elev = Math.max(0.0005, elev0 + nz * A * 3);
        let sy = Math.round(hy - f * Math.tan(elev));
        let sx = Math.round(x + f * Math.tan(nx * A * 2));
        sy = clamp(sy, 0, y0 - 1); sx = clamp(sx, 0, W - 1);
        const k = (sy * W + sx) * 4;
        const fres = 0.03 + 0.97 * Math.pow(1 - Math.sin(elev), 6);
        const o2 = (j * ww + i) * 4;
        d[o2] = 3 * (1 - fres) + sd[k] * fres; d[o2 + 1] = 5 * (1 - fres) + sd[k + 1] * fres; d[o2 + 2] = 12 * (1 - fres) + sd[k + 2] * fres; d[o2 + 3] = 255;
      }
    }
    wg.putImageData(img, 0, 0);
    sg.save(); sg.filter = `blur(${0.6 * u}px)`; sg.drawImage(wc, 0, y0, ww * res, wh * res); sg.restore();
    o.drawImage(sky, 0, 0);

    const proj = (X, Z) => cam.project([X, 0, Z]);
    const toWorld = (sx, sy) => { const dyp = sy - hy; const z = (f * camH) / dyp; return [((sx - cam.cx) * z) / f, z]; };

    // the coast: a rugged headland on the right, lit only at its edge
    const coast = [];
    const NC = P.noise(127);
    const cx0 = m ? 0.7 : 0.7;
    for (let t = 0; t <= 1.0001; t += 0.004) {
      const sy = lerp(hy + 1.5 * u, H * 1.05, Math.pow(t, 2.2));
      const bay = Math.exp(-(((t - 0.55) / 0.08) ** 2)) * W * 0.06;
      const sx = W * (cx0 + (m ? 0.2 : 0.22) * Math.pow(t, 1.1)) + NC.fbm(t * 7, 0.4, 5) * W * 0.06 * (0.15 + t) + bay;
      coast.push([sx, sy]);
    }
    const land = P.canvas(W, H), lg = land.getContext('2d');
    lg.beginPath(); lg.moveTo(W + 10, hy); coast.forEach((p) => lg.lineTo(p[0], p[1])); lg.lineTo(W + 10, H + 10); lg.closePath();
    lg.fillStyle = P.vgrad(lg, 0, hy, 0, H, [[0, [70, 62, 76]], [0.04, [36, 34, 48]], [0.25, [14, 14, 22]], [1, [5, 5, 10]]]); lg.fill();
    lg.save(); lg.clip();
    const relief = P.field(W, H, { seed: 129, res: 3, fn: (x, y, N2) => { if (y < hy) return null; const k = Math.max(0.15, (y - hy) / (H - hy)); const v = N2.fbm(x * 0.004 / u / k, y * 0.012 / u / k, 5); return [90, 92, 120, 0.16 * smooth(-0.15, 0.6, v)]; } });
    lg.drawImage(relief, 0, 0);
    lg.restore();
    // surf line along the shore
    lg.strokeStyle = 'rgba(200,214,250,0.22)'; lg.lineWidth = 1.2 * u;
    lg.beginPath(); coast.forEach((p, i) => (i ? lg.lineTo(p[0] - 2 * u, p[1]) : lg.moveTo(p[0] - 2 * u, p[1]))); lg.stroke();
    lg.strokeStyle = rgba([255, 196, 130], 0.18); lg.lineWidth = 1 * u;
    lg.beginPath(); coast.slice(0, 120).forEach((p, i) => (i ? lg.lineTo(p[0], p[1] - 1.5 * u) : lg.moveTo(p[0], p[1] - 1.5 * u))); lg.stroke();
    o.drawImage(land, 0, 0);
    // the harbour of Alexandria: breakwaters and a city of lights along the shore
    const hIdx = Math.round(coast.length * 0.57);
    const hp = coast[hIdx];
    const harbour = [hp[0] - W * 0.012, hp[1]];
    const lights = P.canvas(W, H), li = lights.getContext('2d');
    const r = P.rng(131);
    for (let i = 0; i < (m ? 700 : 1300); i++) {
      const t = 0.2 + r() * 0.78;
      const c = coast[Math.min(coast.length - 1, Math.round(t * (coast.length - 1)))];
      const near = Math.exp(-(((t - 0.57) / 0.12) ** 2));
      if (r() > 0.25 + near * 0.75) continue;
      const dx = r() * W * 0.12 * (0.3 + t) * (r() < 0.8 ? 1 : 2);
      const x = c[0] + 4 * u + dx, y = c[1] + (r() - 0.5) * 10 * u * t;
      li.fillStyle = rgba(r() < 0.8 ? pal.amber : pal.core, (0.25 + r() * 0.6) * (0.4 + near * 0.6));
      const s = (0.6 + r() * 1.2) * u * (0.6 + t);
      li.fillRect(x, y, s, s);
    }
    // breakwater arms
    li.strokeStyle = 'rgba(30,30,40,1)'; li.lineWidth = 3 * u;
    li.beginPath(); li.moveTo(harbour[0] + W * 0.012, harbour[1] - H * 0.02); li.quadraticCurveTo(harbour[0] - W * 0.03, harbour[1] - H * 0.02, harbour[0] - W * 0.04, harbour[1] + H * 0.006); li.stroke();
    li.beginPath(); li.moveTo(harbour[0] + W * 0.014, harbour[1] + H * 0.035); li.quadraticCurveTo(harbour[0] - W * 0.02, harbour[1] + H * 0.03, harbour[0] - W * 0.03, harbour[1] + H * 0.014); li.stroke();
    for (const [a, b] of [[-0.04, 0.006], [-0.03, 0.014]]) P.radial(li, harbour[0] + W * a, harbour[1] + H * b, 5 * u, [[0, pal.core, 1], [1, pal.amber, 0]], 'lighter');
    P.radial(li, harbour[0] + W * 0.02, harbour[1] + H * 0.006, W * 0.05, [[0, pal.amber, 0.35], [1, pal.ember, 0]], 'lighter', 1, 0.5);
    o.drawImage(lights, 0, 0);
    P.bloom(o, lights, u, [[2, 0.8], [8, 0.6], [30, 0.4], [100, 0.25]]);

    // the Ring, tiny on the far horizon
    const ringX = m ? W * 0.18 : W * 0.17;
    const rr = 0.028 * H;
    const rc = P.canvas(W, H), rcg = rc.getContext('2d');
    rcg.lineWidth = rr * 0.22; rcg.strokeStyle = 'rgba(18,22,40,0.95)';
    rcg.beginPath(); rcg.ellipse(ringX, hy, rr * 0.9, rr, 0, Math.PI, Math.PI * 1.62); rcg.stroke();
    rcg.beginPath(); rcg.ellipse(ringX, hy, rr * 0.9, rr, 0, Math.PI * 1.74, Math.PI * 2); rcg.stroke();
    rcg.lineWidth = 1 * u; rcg.strokeStyle = rgba(pal.amber, 0.9);
    rcg.beginPath(); rcg.ellipse(ringX, hy, rr * 0.9, rr, 0, Math.PI, Math.PI * 1.62); rcg.stroke();
    rcg.beginPath(); rcg.ellipse(ringX, hy, rr * 0.9, rr, 0, Math.PI * 1.74, Math.PI * 2); rcg.stroke();
    o.drawImage(rc, 0, 0);
    P.bloom(o, rc, u, [[3, 0.3], [12, 0.2]]);

    // the wake: from the Ring, across the whole sea, into the harbour
    const boatS = [harbour[0] - W * 0.065, harbour[1] + H * 0.02];
    const pts = m
      ? [[ringX + rr * 0.5, hy + 2 * u], [W * 0.2, hy + H * 0.06], [W * 0.13, H * 0.42], [W * 0.3, H * 0.53], [W * 0.56, H * 0.51], boatS]
      : [[ringX + rr * 0.5, hy + 2 * u], [W * 0.22, hy + H * 0.08], [W * 0.2, H * 0.68], [W * 0.37, H * 0.8], [W * 0.56, H * 0.76], boatS];
    const spline = (t) => {
      const n = pts.length - 1, s = Math.min(n - 1e-6, t * n), i = Math.floor(s), k = s - i;
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
      const cr = (a, b, c, d2) => 0.5 * (2 * b + (-a + c) * k + (2 * a - 5 * b + 4 * c - d2) * k * k + (-a + 3 * b - 3 * c + d2) * k * k * k);
      return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
    };
    const wake = P.canvas(W, H), wkg = wake.getContext('2d');
    let prev = null; const samples = [];
    for (let i = 0; i <= 1200; i++) {
      const t = i / 1200; const p = spline(t);
      samples.push([p[0] / W, p[1] / H]);
      if (prev) {
        const depth = clamp((p[1] - hy) / (H - hy));
        const wdt = (0.5 + depth * 3.2) * u;
        const a = 0.3 + 0.6 * smooth(0, 0.3, depth);
        wkg.strokeStyle = rgba(mix(pal.champagne, pal.amber, smooth(0.55, 1, t)), a); wkg.lineWidth = wdt; wkg.lineCap = 'round';
        wkg.beginPath(); wkg.moveTo(prev[0], prev[1]); wkg.lineTo(p[0], p[1]); wkg.stroke();
      }
      prev = p;
    }
    o.drawImage(wake, 0, 0);
    P.bloom(o, wake, u, [[3, 0.8], [10, 0.5], [30, 0.3], [90, 0.2]]);
    // the boat, a speck with a lamp, entering the harbour
    P.radial(o, boatS[0], boatS[1], 3 * u, [[0, pal.core, 1], [1, pal.amber, 0]], 'lighter');
    P.radial(o, boatS[0], boatS[1], 16 * u, [[0, pal.amber, 0.5], [1, pal.amber, 0]], 'lighter');
    o.fillStyle = 'rgb(8,8,12)'; o.save(); o.translate(boatS[0], boatS[1]); o.rotate(-0.5); o.fillRect(-5 * u, -1.2 * u, 10 * u, 2.4 * u); o.restore();
    // haze over the far sea
    o.drawImage(P.seaFog({ W, H, u, hy, seed: 133, thick: 0.6, band: [0.02, 0.06], warmAt: [sunX, hy] }), 0, 0);
    // quiet zone for the email: upper centre on desktop, bottom on mobile
    if (!m) P.radial(o, W * 0.5, H * 0.24, W * 0.42, [[0, [4, 6, 18], 0.55], [1, [4, 6, 18], 0]], 'source-over', 1, 0.45);
    else P.radial(o, W * 0.5, H * 0.82, W * 0.9, [[0, [2, 3, 10], 0.7], [1, [2, 3, 10], 0]], 'source-over', 1, 0.55);
    P.dither(o, W, H);
    // points along the wake for the social buoys
    const at = (t) => samples[Math.min(samples.length - 1, Math.round(t * (samples.length - 1)))].map((v) => +v.toFixed(4));
    return {
      'footer-dawn': out,
      __meta: { harbour: [+(harbour[0] / W).toFixed(4), +(harbour[1] / H).toFixed(4)], ring: [+(ringX / W).toFixed(4), +(hy / H).toFixed(4)], wake: [0.3, 0.45, 0.6, 0.75].map(at), boat: [+(boatS[0] / W).toFixed(4), +(boatS[1] / H).toFixed(4)] },
    };
  };
})();
