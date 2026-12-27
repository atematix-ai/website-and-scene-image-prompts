/* Scene 3 — Websites: "The city under the tide".
 * web-surface: high three-quarter view, the city glowing deep under black water.
 * web-city-1..3: the sea drained, one district each with its own object and weather. */
(function () {
  const { pal, rgba, mix, clamp, smooth, lerp, v3 } = P;

  /* ---------- boxes (buildings) ---------- */
  function genCity(seed, { x0, x1, z0, z1, y = 0, hMin, hMax, street = 30, keepClear = null, terraces = true, density = 0.85 }) {
    const r = P.rng(seed), boxes = [];
    for (let x = x0; x < x1; x += street) {
      for (let z = z0; z < z1; z += street) {
        if (r() > density) continue;
        const cx = x + street / 2, cz = z + street / 2;
        if (keepClear && keepClear(cx, cz)) continue;
        const bw = street * (0.45 + r() * 0.3), bd = street * (0.45 + r() * 0.3);
        let h = hMin + Math.pow(r(), 2.2) * (hMax - hMin);
        let w = bw, d = bd, base = y;
        const tiers = terraces ? 2 + Math.floor(r() * 3) : 1;
        for (let t = 0; t < tiers; t++) {
          const th = h / tiers * (1 + (r() - 0.5) * 0.3);
          boxes.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, y0: base, y1: base + th, s: r(), tier: t, tiers });
          base += th; w *= 0.72; d *= 0.72;
        }
      }
    }
    return boxes;
  }

  function drawBoxes(g, cam, boxes, { u, W, H, lit = 0.25, top = [30, 34, 44], side = [12, 14, 22], winCol = pal.amber, fog = null, wet = 0, falls = null, light = null, mirror = false }) {
    const sorted = boxes.slice().sort((a, b) => cam.view([(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2])[2] - cam.view([(a.x0 + a.x1) / 2, (a.y0 + a.y1) / 2, (a.z0 + a.z1) / 2])[2]);
    const camP = cam.pos;
    for (const b of sorted) {
      const ys = mirror ? [-b.y1, -b.y0] : [b.y0, b.y1];
      const C = (x, y, z) => cam.project([x, y, z]);
      const faces = [];
      // top (or bottom, when mirrored)
      const yTop = mirror ? ys[0] : ys[1];
      faces.push({ q: [[b.x0, yTop, b.z0], [b.x1, yTop, b.z0], [b.x1, yTop, b.z1], [b.x0, yTop, b.z1]], kind: 'top', vis: mirror ? camP[1] < yTop : camP[1] > yTop });
      faces.push({ q: [[b.x0, ys[0], b.z0], [b.x1, ys[0], b.z0], [b.x1, ys[1], b.z0], [b.x0, ys[1], b.z0]], kind: 'front', vis: camP[2] < b.z0, nx: 0 });
      faces.push({ q: [[b.x0, ys[0], b.z1], [b.x1, ys[0], b.z1], [b.x1, ys[1], b.z1], [b.x0, ys[1], b.z1]], kind: 'back', vis: camP[2] > b.z1 });
      faces.push({ q: [[b.x0, ys[0], b.z0], [b.x0, ys[0], b.z1], [b.x0, ys[1], b.z1], [b.x0, ys[1], b.z0]], kind: 'left', vis: camP[0] < b.x0 });
      faces.push({ q: [[b.x1, ys[0], b.z0], [b.x1, ys[0], b.z1], [b.x1, ys[1], b.z1], [b.x1, ys[1], b.z0]], kind: 'right', vis: camP[0] > b.x1 });
      const dist = cam.view([(b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2])[2];
      const fk = fog ? fog(dist) : 0;
      for (const f of faces) {
        if (!f.vis) continue;
        const pts = f.q.map((q) => C(...q));
        if (pts.some((p) => !p)) continue;
        let col = f.kind === 'top' ? top : f.kind === 'front' ? side : mix(side, [4, 5, 9], 0.45);
        col = mix(col, fog ? [14, 20, 40] : col, fk);
        P.path(g, pts);
        g.fillStyle = rgba(col); g.fill();
        // wet sheen: a vertical gradient catching the street light from below
        if (wet && f.kind !== 'top') {
          const gr = g.createLinearGradient(0, Math.max(pts[0][1], pts[1][1]), 0, Math.min(pts[2][1], pts[3][1]));
          gr.addColorStop(0, rgba(pal.ember, 0.22 * wet * (1 - fk)));
          gr.addColorStop(0.35, rgba(pal.ember, 0.0));
          g.fillStyle = gr; g.fill();
        }
        g.strokeStyle = rgba([150, 165, 205], (f.kind === 'top' ? 0.1 : 0.05) * (1 - fk)); g.lineWidth = 0.7 * u; g.stroke();
        // windows
        if (f.kind !== 'top' && light) {
          const r = P.rng(Math.floor(b.s * 1e6) + f.kind.length);
          const rows = Math.max(1, Math.floor((b.y1 - b.y0) / 3.2)), cols = Math.max(1, Math.floor(((f.kind === 'front' || f.kind === 'back') ? (b.x1 - b.x0) : (b.z1 - b.z0)) / 3));
          for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
            if (r() > lit) continue;
            const ty = ys[0] + ((i + 0.5) / rows) * (ys[1] - ys[0]);
            let p3;
            const tt = (j + 0.5) / cols;
            if (f.kind === 'front') p3 = [lerp(b.x0, b.x1, tt), ty, b.z0];
            else if (f.kind === 'back') p3 = [lerp(b.x0, b.x1, tt), ty, b.z1];
            else if (f.kind === 'left') p3 = [b.x0, ty, lerp(b.z0, b.z1, tt)];
            else p3 = [b.x1, ty, lerp(b.z0, b.z1, tt)];
            const p = C(...p3);
            if (!p) continue;
            const s = Math.max(0.55 * u, (cam.f * 0.32) / p[2]);
            const a = (0.35 + r() * 0.5) * (1 - fk * 0.9);
            light.fillStyle = rgba(r() < 0.85 ? winCol : pal.core, a);
            light.fillRect(p[0] - s * 0.3, p[1] - s * 0.5, s * 0.6, s);
          }
        }
      }
      // waterfalls pouring off terrace lips
      if (falls && !mirror && b.tier < b.tiers - 1 && b.s > 0.3 && camP[2] < b.z0) {
        const lip = [[b.x0 + (b.x1 - b.x0) * 0.15, b.y1, b.z0], [b.x1 - (b.x1 - b.x0) * 0.15, b.y1, b.z0]];
        const a0 = C(...lip[0]), a1 = C(...lip[1]);
        const bot0 = C(lip[0][0], 0, b.z0 - 0.5), bot1 = C(lip[1][0], 0, b.z0 - 0.5);
        if (a0 && a1 && bot0 && bot1) falls.push({ a0, a1, bot0, bot1, fk, s: b.s });
      }
    }
  }

  function drawFalls(g, falls, u, seed = 3) {
    const r = P.rng(seed);
    for (const f of falls) {
      const n = Math.max(6, Math.round(Math.abs(f.a1[0] - f.a0[0]) / (2.2 * u)));
      for (let i = 0; i < n; i++) {
        const t = (i + r()) / n;
        const x0 = lerp(f.a0[0], f.a1[0], t), y0 = lerp(f.a0[1], f.a1[1], t);
        const x1 = lerp(f.bot0[0], f.bot1[0], t) + (r() - 0.5) * 3 * u, y1 = lerp(f.bot0[1], f.bot1[1], t);
        const gr = g.createLinearGradient(0, y0, 0, y1);
        if (r() < 0.35) continue;
        const a = (0.07 + Math.pow(r(), 2) * 0.22) * (1 - f.fk * 0.85);
        gr.addColorStop(0, rgba([210, 222, 250], a * 1.4)); gr.addColorStop(0.4, rgba([170, 186, 226], a)); gr.addColorStop(1, rgba([140, 158, 200], a * 0.4));
        g.strokeStyle = gr; g.lineWidth = (0.5 + r() * 1.1) * u;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      }
      // mist at the foot
      const mx = (f.bot0[0] + f.bot1[0]) / 2, my = (f.bot0[1] + f.bot1[1]) / 2, mw = Math.abs(f.bot1[0] - f.bot0[0]);
      P.radial(g, mx, my, mw * 0.9 + 6 * u, [[0, [170, 186, 226], 0.22 * (1 - f.fk)], [1, [170, 186, 226], 0]], 'lighter', 1, 0.45);
    }
  }

  /* ---------- web-surface ---------- */
  function surface(W, H, mode) {
    const m = mode === 'mobile';
    const u = Math.min(W, H) / 1440;
    const out = P.canvas(W, H), o = out.getContext('2d');
    const fovY = m ? 1.2 : 0.85;
    const pitch = m ? -0.62 : -0.5;
    const cam = P.camera({ pos: [0, 70, 0], pitch, fovY, W, H });
    const hy = cam.horizonY();
    const sea = P.nightSea({ W, H, u, hy, cam, camH: 70, seed: 41, moon: { x: W * 0.25, y: hy - H * 0.5 }, cliffs: false, waveAmp: 0.025, warmth: 0.08 });
    o.drawImage(sea, 0, 0);

    // the city, far below the surface
    const city = P.canvas(W, H), cg = city.getContext('2d');
    const glow = P.canvas(W, H), gg = glow.getContext('2d');
    const deep = -95;
    const ccam = P.camera({ pos: [0, 70, 0], pitch, fovY, W, H });
    const shift = m ? 0 : 60;
    // street grid light
    const r = P.rng(9);
    gg.lineCap = 'round';
    for (let x = -260 + shift; x <= 420 + shift; x += 34) {
      for (let z = 40; z < 700; z += 8) {
        const a = ccam.project([x, deep, z]), b = ccam.project([x, deep, z + 8]);
        if (!a || !b) continue;
        const k = 0.5 + 0.5 * Math.sin(z * 0.05 + x) * r();
        gg.strokeStyle = rgba(pal.amber, 0.85 * k); gg.lineWidth = Math.max(0.6, 700 / a[2]) * u;
        gg.beginPath(); gg.moveTo(a[0], a[1]); gg.lineTo(b[0], b[1]); gg.stroke();
      }
    }
    for (let z = 40; z <= 700; z += 34) {
      for (let x = -260 + shift; x < 420 + shift; x += 8) {
        const a = ccam.project([x, deep, z]), b = ccam.project([x + 8, deep, z]);
        if (!a || !b) continue;
        gg.strokeStyle = rgba(pal.amber, 0.6 * (0.4 + r() * 0.6)); gg.lineWidth = Math.max(0.6, 600 / a[2]) * u;
        gg.beginPath(); gg.moveTo(a[0], a[1]); gg.lineTo(b[0], b[1]); gg.stroke();
      }
    }
    // a great boulevard and a round plaza: a sense of plan
    for (let i = 0; i < 300; i++) {
      const t = i / 300, th = t * Math.PI * 2;
      const p = ccam.project([60 + shift + Math.cos(th) * 46, deep, 260 + Math.sin(th) * 46]);
      if (p) P.radial(gg, p[0], p[1], 3 * u, [[0, pal.core, 0.3], [1, pal.amber, 0]], 'lighter');
    }
    cg.fillStyle = 'rgb(3,3,6)'; cg.fillRect(0, 0, W, H);
    cg.drawImage(glow, 0, 0);
    const boxes = genCity(12, { x0: -260 + shift, x1: 420 + shift, z0: 40, z1: 700, y: deep, hMin: 6, hMax: 48, street: 34, keepClear: (x, z) => Math.hypot(x - 60 - shift, z - 260) < 52 });
    const lightW = P.canvas(W, H), lw = lightW.getContext('2d');
    drawBoxes(cg, ccam, boxes, { u, W, H, lit: 0.1, top: [14, 11, 12], side: [5, 5, 8], light: lw, wet: 0.8 });
    cg.drawImage(lightW, 0, 0);
    P.bloom(cg, glow, u, [[6, 0.6], [24, 0.5], [70, 0.4]]);
    // water: scatter, refract, absorb
    const N = P.noise(5);
    const ref = P.canvas(W, H), rg = ref.getContext('2d');
    const blurred = P.blurred(city, 7 * u);
    for (let y = 0; y < H; y += 2) {
      const off = 7 * u * N.fbm(y * 0.006 / u, 1.7, 3);
      rg.drawImage(blurred, 0, y, W, 2, off, y, W, 2);
    }
    const tmp = P.canvas(W, H), tg = tmp.getContext('2d');
    for (let x = 0; x < W; x += 2) {
      const off = 5 * u * N.fbm(x * 0.005 / u, 7.3, 3);
      tg.drawImage(ref, x, 0, 2, H, x, off, 2, H);
    }
    // absorption: the farther up the frame, the deeper the water we look through
    tg.globalCompositeOperation = 'destination-in';
    tg.fillStyle = P.vgrad(tg, 0, hy, 0, H, [[0, [0, 0, 0], 0], [0.2, [0, 0, 0], 0.5], [0.55, [0, 0, 0], 1], [1, [0, 0, 0], 0.85]]);
    tg.fillRect(0, 0, W, H);
    // the glow pools where the water is shallowest; elsewhere it sinks into black
    const mask = P.canvas(W, H), mg = mask.getContext('2d');
    P.radial(mg, m ? W * 0.55 : W * 0.62, m ? H * 0.42 : H * 0.48, m ? W * 0.75 : W * 0.42, [[0, [0, 0, 0], 1], [0.55, [0, 0, 0], 0.6], [1, [0, 0, 0], 0]], 'source-over', 1, m ? 1.25 : 0.95);
    tg.drawImage(mask, 0, 0);
    tg.globalCompositeOperation = 'source-over';
    // keep the text zone (bottom-left) quiet
    o.save(); o.globalCompositeOperation = 'screen'; o.drawImage(tmp, 0, 0); o.globalAlpha = 0.6; o.drawImage(tmp, 0, 0); o.restore();
    P.bloom(o, P.blurred(tmp, 10 * u), u, [[30, 0.6], [90, 0.45], [220, 0.3]]);
    // caustic shimmer on the surface
    const shimmer = P.field(W, H, {
      seed: 44, res: 3, fn: (x, y, N2) => {
        if (y < hy) return null;
        const n = Math.abs(N2.fbm(x * 0.006 / u, y * 0.02 / u, 3));
        const a = smooth(0.0, 0.05, 0.05 - n) * 0.18 * smooth(hy, hy + H * 0.2, y);
        return a > 0 ? [210, 220, 250, a] : null;
      },
    });
    // the boat, from high above
    const bx = m ? W * 0.56 : W * 0.6, by = m ? H * 0.3 : H * 0.36;
    const len = m ? W * 0.13 : W * 0.06;
    // ripple rings
    for (let i = 1; i <= 5; i++) {
      o.strokeStyle = rgba([180, 196, 236], 0.09 / i * 2); o.lineWidth = 1 * u;
      o.beginPath(); o.ellipse(bx, by, len * 0.55 * i * 0.8, len * 0.22 * i * 0.8, -0.18, 0, Math.PI * 2); o.stroke();
    }
    const bl = P.boatLayer({ W, H, u, bx, by, len, fig: len * 0.42, hy, wake: true, wakeTo: m ? [-20, H * 0.5] : [-20, H * 0.5] });
    o.drawImage(bl.layer, 0, 0);
    // the text zone
    P.radial(o, m ? W * 0.5 : W * 0.2, m ? H * 0.88 : H * 0.86, m ? W * 0.9 : W * 0.36, [[0, [2, 3, 10], 0.7], [1, [2, 3, 10], 0]], 'source-over', 1, m ? 0.5 : 0.55);
    P.dither(o, W, H);
    return out;
  }

  /* ---------- objects ---------- */
  function cup(g, x, base, h, u, light) {
    const w = h * 0.95;
    // saucer
    const sw = w * 1.45, sh = h * 0.12;
    g.fillStyle = 'rgb(20,22,30)';
    g.beginPath(); g.ellipse(x, base - sh * 0.3, sw / 2, sh * 0.55, 0, 0, Math.PI * 2); g.fill();
    const sgr = g.createLinearGradient(x - sw / 2, 0, x + sw / 2, 0);
    sgr.addColorStop(0, 'rgba(170,186,224,0.75)'); sgr.addColorStop(0.45, 'rgba(70,78,100,0.6)'); sgr.addColorStop(1, 'rgba(200,120,60,0.55)');
    g.fillStyle = sgr;
    g.beginPath(); g.ellipse(x, base - sh * 0.55, sw / 2, sh * 0.42, 0, 0, Math.PI * 2); g.fill();
    // body: tapered, glazed ceramic
    const topY = base - h, rt = w / 2, rb = w * 0.36;
    const body = new Path2D();
    body.moveTo(x - rt, topY);
    body.bezierCurveTo(x - rt * 1.0, topY + h * 0.55, x - rb * 1.25, base - h * 0.12, x - rb, base - sh * 0.6);
    body.lineTo(x + rb, base - sh * 0.6);
    body.bezierCurveTo(x + rb * 1.25, base - h * 0.12, x + rt * 1.0, topY + h * 0.55, x + rt, topY);
    body.closePath();
    // handle
    g.save();
    g.strokeStyle = 'rgb(16,18,26)'; g.lineWidth = h * 0.085; g.lineCap = 'round';
    g.beginPath(); g.ellipse(x + rt * 0.98, topY + h * 0.4, h * 0.2, h * 0.24, 0, -1.25, 1.3); g.stroke();
    g.strokeStyle = 'rgba(255,170,90,0.45)'; g.lineWidth = h * 0.02;
    g.beginPath(); g.ellipse(x + rt * 0.98, topY + h * 0.4, h * 0.24, h * 0.28, 0, -1.0, 1.1); g.stroke();
    g.restore();
    const gr = g.createLinearGradient(x - rt, 0, x + rt, 0);
    gr.addColorStop(0, 'rgb(150,162,196)'); gr.addColorStop(0.16, 'rgb(104,112,140)'); gr.addColorStop(0.45, 'rgb(36,38,50)'); gr.addColorStop(0.8, 'rgb(20,19,26)'); gr.addColorStop(1, 'rgb(130,80,44)');
    g.fillStyle = gr; g.fill(body);
    g.save(); g.clip(body);
    // specular stripe + warm bounce from the street
    g.fillStyle = 'rgba(240,244,255,0.32)'; g.fillRect(x - rt * 0.74, topY, rt * 0.05, h);
    const bg = g.createLinearGradient(0, base, 0, base - h * 0.5);
    bg.addColorStop(0, 'rgba(255,150,70,0.35)'); bg.addColorStop(1, 'rgba(255,150,70,0)');
    g.fillStyle = bg; g.fillRect(x - rt, base - h, rt * 2, h);
    g.restore();
    // rim + coffee
    g.fillStyle = 'rgb(168,178,206)';
    g.beginPath(); g.ellipse(x, topY, rt, rt * 0.2, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgb(22,12,8)';
    g.beginPath(); g.ellipse(x, topY + rt * 0.02, rt * 0.9, rt * 0.165, 0, 0, Math.PI * 2); g.fill();
    P.radial(g, x + rt * 0.2, topY + rt * 0.03, rt * 0.6, [[0, [200, 110, 40], 0.5], [1, [200, 110, 40], 0]], 'lighter', 1, 0.18);
    return { top: [x, topY], rt };
  }

  function steam(g, x, y, rt, h, u, seed) {
    const N = P.noise(seed);
    const S = P.field(g.canvas.width, g.canvas.height, {
      seed, res: 3, fn: (px, py) => {
        const dy = y - py;
        if (dy < 0 || dy > h) return null;
        const t = dy / h;
        const sway = N.fbm(dy * 0.004 / u, 3.1, 3) * rt * 1.4 * t;
        const wdt = rt * (0.55 + t * 0.9);
        const dx = (px - x - sway) / wdt;
        if (Math.abs(dx) > 1.3) return null;
        const n = N.fbm((px - sway) * 0.006 / u, py * 0.004 / u + 9, 4);
        const a = Math.exp(-dx * dx * 2.2) * smooth(0.05, 0.4, n + 0.25) * (1 - t) * smooth(0, 0.08, t) * 0.5;
        return a > 0.005 ? [214, 222, 244, a] : null;
      },
    });
    g.drawImage(S, 0, 0);
  }

  function key(g, x, base, h, u) {
    const ring = h * 0.19, shaftW = h * 0.075;
    const top = base - h;
    const col = (a = 1) => `rgba(24,20,18,${a})`;
    const metal = (x0, x1) => { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, 'rgb(130,140,170)'); gr.addColorStop(0.3, 'rgb(46,44,50)'); gr.addColorStop(0.7, 'rgb(28,24,24)'); gr.addColorStop(1, 'rgb(190,120,60)'); return gr; };
    // bit (teeth) at the foot
    g.fillStyle = metal(x, x + h * 0.2);
    g.beginPath();
    g.moveTo(x + shaftW / 2, base - h * 0.04); g.lineTo(x + h * 0.17, base - h * 0.04); g.lineTo(x + h * 0.17, base - h * 0.09); g.lineTo(x + h * 0.12, base - h * 0.09);
    g.lineTo(x + h * 0.12, base - h * 0.12); g.lineTo(x + h * 0.17, base - h * 0.12); g.lineTo(x + h * 0.17, base - h * 0.19); g.lineTo(x + shaftW / 2, base - h * 0.19); g.closePath(); g.fill();
    // shaft
    g.fillStyle = metal(x - shaftW / 2, x + shaftW / 2);
    g.fillRect(x - shaftW / 2, top + ring * 2, shaftW, h - ring * 2);
    // collars
    for (const yy of [top + ring * 2.05, top + ring * 2.35, base - h * 0.24]) { g.fillStyle = metal(x - shaftW, x + shaftW); g.fillRect(x - shaftW * 0.95, yy, shaftW * 1.9, h * 0.022); }
    // ornate bow: a ring with a quatrefoil
    const cy = top + ring;
    g.save();
    g.lineWidth = h * 0.045; g.strokeStyle = metal(x - ring, x + ring);
    g.beginPath(); g.arc(x, cy, ring, 0, Math.PI * 2); g.stroke();
    g.lineWidth = h * 0.022;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      g.beginPath(); g.arc(x + Math.cos(a) * ring * 0.42, cy + Math.sin(a) * ring * 0.42, ring * 0.36, 0, Math.PI * 2); g.stroke();
    }
    g.beginPath(); g.arc(x, cy, ring * 0.12, 0, Math.PI * 2); g.fillStyle = metal(x - ring * 0.12, x + ring * 0.12); g.fill();
    // rims
    g.strokeStyle = 'rgba(255,176,74,0.55)'; g.lineWidth = h * 0.006;
    g.beginPath(); g.arc(x, cy, ring + h * 0.022, -0.9, 0.9); g.stroke();
    g.strokeStyle = 'rgba(200,215,250,0.45)';
    g.beginPath(); g.arc(x, cy, ring + h * 0.022, Math.PI - 0.6, Math.PI + 1.1); g.stroke();
    g.restore();
    g.strokeStyle = 'rgba(255,176,74,0.5)'; g.lineWidth = h * 0.005;
    g.beginPath(); g.moveTo(x + shaftW / 2, top + ring * 2.4); g.lineTo(x + shaftW / 2, base - h * 0.25); g.stroke();
    g.strokeStyle = 'rgba(200,215,250,0.35)';
    g.beginPath(); g.moveTo(x - shaftW / 2, top + ring * 2.4); g.lineTo(x - shaftW / 2, base - h * 0.25); g.stroke();
  }

  function chair(g, x, base, h, u) {
    const s = h / 100;
    g.save(); g.translate(x, base); g.scale(s, s);
    const wood = (x0, x1, warm = 1) => { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, 'rgb(120,128,156)'); gr.addColorStop(0.25, 'rgb(52,36,28)'); gr.addColorStop(0.7, 'rgb(34,22,16)'); gr.addColorStop(1, `rgb(${170 * warm},${96 * warm},${48 * warm})`); return gr; };
    // back legs + backrest posts, sweeping
    g.lineCap = 'round';
    const post = (px, lean, w) => { g.strokeStyle = wood(px - 3, px + 3); g.lineWidth = w; g.beginPath(); g.moveTo(px, 0); g.bezierCurveTo(px + lean * 0.2, -30, px + lean * 0.6, -60, px + lean, -98); g.stroke(); };
    post(-22, -6, 3.6); post(16, -4, 3.6);
    // curved top rail
    g.strokeStyle = wood(-34, 20); g.lineWidth = 5.5;
    g.beginPath(); g.moveTo(-31, -96); g.bezierCurveTo(-18, -104, 2, -104, 15, -97); g.stroke();
    // spindles
    g.lineWidth = 1.6;
    for (let i = 1; i < 7; i++) { const t = i / 7; const px = lerp(-27, 12, t); g.strokeStyle = wood(px - 1, px + 1, 0.8); g.beginPath(); g.moveTo(px - 1, -52); g.quadraticCurveTo(px - 3, -76, px - 2.5, -99 + Math.sin(t * Math.PI) * -3); g.stroke(); }
    // seat (sculpted saddle, seen three-quarter)
    const seat = new Path2D();
    seat.moveTo(-34, -50); seat.bezierCurveTo(-30, -58, 22, -60, 30, -52); seat.bezierCurveTo(34, -46, 26, -40, 14, -40); seat.bezierCurveTo(-6, -40, -30, -42, -34, -50);
    const sg = g.createLinearGradient(0, -60, 0, -40); sg.addColorStop(0, 'rgb(96,72,56)'); sg.addColorStop(1, 'rgb(28,18,12)');
    g.fillStyle = sg; g.fill(seat);
    g.strokeStyle = 'rgba(255,176,74,0.6)'; g.lineWidth = 0.8; g.stroke(seat);
    // front legs, splayed
    for (const [px, lean] of [[-28, -6], [24, 6], [6, 3], [-12, -3]]) { g.strokeStyle = wood(px - 2, px + 2); g.lineWidth = px === 6 || px === -12 ? 2.6 : 3.4; g.beginPath(); g.moveTo(px, -44); g.lineTo(px + lean, 0); g.stroke(); }
    // stretchers
    g.strokeStyle = 'rgb(30,20,14)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(-30, -16); g.lineTo(28, -14); g.stroke();
    g.restore();
  }

  /* ---------- a drained district ---------- */
  function district(W, H, mode, k) {
    const m = mode === 'mobile';
    const u = Math.min(W, H) / 1440;
    const out = P.canvas(W, H), o = out.getContext('2d');
    const fovY = m ? 1.15 : 0.82;
    const cam = P.camera({ pos: [0, 4, 0], pitch: 0.12, fovY, W, H });
    const hy = cam.horizonY();
    const weather = ['drizzle', 'clear', 'dust'][k];
    const warmth = [0.22, 0.12, 0.16][k];
    // sky
    const sky = P.canvas(W, H), sg = sky.getContext('2d');
    const top = [2, 3, 10], low = mix([14, 18, 40], [44, 30, 30], warmth);
    sg.fillStyle = P.vgrad(sg, 0, 0, 0, hy, [[0, top], [0.6, mix(top, low, 0.5)], [1, low]]);
    sg.fillRect(0, 0, W, H);
    if (weather !== 'drizzle') P.stars(sg, W, H, { seed: 90 + k, count: weather === 'clear' ? 3200 : 1200, bottom: hy / H, u, fadeBottom: 0.2, band: weather === 'clear' ? { k: -0.25, c: 0.5, w: 0.08 } : null });
    if (weather === 'dust') P.radial(sg, W * 0.12, -H * 0.1, H * 0.9, [[0, [120, 140, 200], 0.4], [0.4, [50, 64, 110], 0.18], [1, [10, 16, 40], 0]], 'lighter');
    if (weather === 'drizzle') P.radial(sg, W * 0.6, hy, W * 0.7, [[0, pal.ember, 0.28], [0.5, [80, 44, 30], 0.12], [1, pal.ember, 0]], 'lighter', 1, 0.45);
    o.drawImage(sky, 0, 0);

    const objX = m ? 0.56 : 0.64;
    const objZ = 70;
    const objWX = ((objX * W - W / 2) / cam.f) * objZ;
    const clear = (x, z) => Math.abs(x - objWX) < 34 && z < 160 && z > 20 || (Math.abs(x) < 14 && z < 300);
    const far = genCity(200 + k, { x0: -420, x1: 520, z0: 260, z1: 620, hMin: 30, hMax: 110, street: 42, density: 0.7 });
    const leftRow = genCity(300 + k, { x0: m ? -60 : -110, x1: -18, z0: 30, z1: 260, hMin: 10, hMax: 44, street: 22, keepClear: clear, density: 0.9 });
    const rightRow = genCity(400 + k, { x0: objWX + 36, x1: objWX + 160, z0: 40, z1: 260, hMin: 20, hMax: 90, street: 26, keepClear: clear, density: 0.9 });
    const fog = (d) => 0.25 + smooth(40, 420, d) * 0.65;
    const winLight = P.canvas(W, H), wl = winLight.getContext('2d');
    const falls = [];
    // reflections of the city on the wet ground first
    const refl = P.canvas(W, H), rg = refl.getContext('2d');
    drawBoxes(rg, cam, far.concat(leftRow, rightRow), { u, W, H, lit: 0.05, fog, mirror: true, light: rg });
    // distant city lights for the clear night
    if (weather === 'clear') {
      const r = P.rng(77);
      for (let i = 0; i < 900; i++) {
        const x = r() * W, y = hy - Math.pow(r(), 3) * H * 0.03;
        wl.fillStyle = rgba(r() < 0.7 ? pal.amber : [200, 214, 250], 0.4 + r() * 0.5);
        wl.fillRect(x, y, 1.2 * u, 1.2 * u);
      }
    }
    drawBoxes(o, cam, far, { u, W, H, lit: 0.07, fog, light: wl, falls, wet: 0.6 });
    drawBoxes(o, cam, leftRow.concat(rightRow), { u, W, H, lit: 0.05, fog: (d) => fog(d) * 0.6, light: wl, falls, wet: 1, top: [22, 24, 32], side: [8, 9, 15] });
    // wet ground
    const gy = hy;
    const ground = P.canvas(W, H), gg = ground.getContext('2d');
    gg.fillStyle = P.vgrad(gg, 0, gy, 0, H, [[0, mix([10, 12, 22], [30, 22, 22], warmth)], [1, [3, 3, 7]]]);
    gg.fillRect(0, gy, W, H - gy);
    // paving lines
    gg.strokeStyle = 'rgba(140,156,200,0.05)'; gg.lineWidth = 1 * u;
    for (let x = -200; x <= 200; x += 6) { const a = cam.project([x, 0, 6]), b = cam.project([x, 0, 400]); if (a && b) { gg.beginPath(); gg.moveTo(a[0], a[1]); gg.lineTo(b[0], b[1]); gg.stroke(); } }
    for (let z = 6; z < 400; z *= 1.12) { const a = cam.project([-300, 0, z]), b = cam.project([300, 0, z]); if (a && b) { gg.beginPath(); gg.moveTo(a[0], a[1]); gg.lineTo(b[0], b[1]); gg.stroke(); } }
    o.drawImage(ground, 0, 0);
    o.save(); o.filter = `blur(${2.5 * u}px)`; o.globalAlpha = 0.6; o.drawImage(refl, 0, 0); o.restore();
    drawFalls(o, falls, u, 5 + k);
    // puddles of street light: lamps along the plaza
    const lamps = P.canvas(W, H), lg = lamps.getContext('2d');
    const r = P.rng(55 + k);
    for (let i = 0; i < 16; i++) {
      const side = i % 2 ? 1 : -1;
      const z = 18 + (i >> 1) * 24 + r() * 6;
      const x = side < 0 ? -16 - r() * 4 : objWX + 30 + r() * 6;
      const p = cam.project([x, 3.2, z]), q = cam.project([x, 0, z]);
      if (!p || !q) continue;
      const s = cam.f / p[2];
      lg.strokeStyle = 'rgba(10,10,14,1)'; lg.lineWidth = Math.max(0.8, s * 0.12);
      lg.beginPath(); lg.moveTo(q[0], q[1]); lg.lineTo(p[0], p[1]); lg.stroke();
      P.radial(lg, p[0], p[1], s * 0.25 + 1.5 * u, [[0, pal.core, 1], [0.5, pal.amber, 0.8], [1, pal.amber, 0]], 'lighter');
      P.radial(o, q[0], q[1] + s * 0.4, s * 5, [[0, pal.amber, 0.22], [1, pal.ember, 0]], 'lighter', 1, 0.3);
      P.glints(o, { x: p[0], y0: q[1] + 1, y1: q[1] + (q[1] - p[1]) * 2.4, w0: s * 0.3, w1: s * 1.2, color: pal.amber, a0: 0.7, a1: 0.05, count: 50, seed: i + k * 30, u, hMin: 0.6, hMax: 1.8 });
    }
    // the monumental object
    const baseP = cam.project([objWX, 0, objZ]);
    const objH = H * (m ? 0.4 : 0.66);
    const objC = P.canvas(W, H), oc = objC.getContext('2d');
    let cupTop = null;
    if (k === 0) cupTop = cup(oc, baseP[0], baseP[1], objH * 0.62, u);
    if (k === 1) key(oc, baseP[0], baseP[1], objH * (m ? 1.18 : 1.04), u);
    if (k === 2) chair(oc, baseP[0], baseP[1], objH * 0.98, u);
    // its reflection in the wet stone
    P.reflect(o, objC, baseP[1], { u, amp: 1.5, freq: 0.2, dark: 0.45, blur: 2.5, fade: 0.35, seed: 9 });
    // cast light pool and contact shadow
    P.radial(o, baseP[0], baseP[1], objH * 0.5, [[0, [0, 0, 0], 0.6], [1, [0, 0, 0], 0]], 'source-over', 1, 0.12);
    o.drawImage(objC, 0, 0);
    if (cupTop) steam(o, cupTop.top[0], cupTop.top[1] - cupTop.rt * 0.05, cupTop.rt, objH * 0.75, u, 17);
    // a warm pool on the wet stone at the object's foot
    P.radial(o, baseP[0] - W * 0.03, baseP[1] + H * 0.035, objH * 0.9, [[0, pal.amber, 0.3], [0.4, pal.ember, 0.14], [1, pal.ember, 0]], 'lighter', 1, 0.16);
    // tiny figure looking up, silhouetted against the pool
    const fx = baseP[0] - (m ? W * 0.14 : W * 0.075);
    const fy = baseP[1] + H * (m ? 0.055 : 0.07);
    const fh = H * (m ? 0.032 : 0.05);
    P.radial(o, fx, fy, fh * 2.2, [[0, pal.amber, 0.22], [1, pal.ember, 0]], 'lighter', 1, 0.2);
    const lamp = P.pilot(o, fx, fy, fh, { poleLean: 0.08, rimWarm: 1.2 });
    if (lamp) {
      P.radial(winLight.getContext('2d'), lamp[0], lamp[1], 4 * u, [[0, pal.core, 1], [1, pal.amber, 0]], 'lighter');
      P.radial(o, lamp[0], lamp[1], 50 * u, [[0, pal.amber, 0.3], [1, pal.ember, 0]], 'lighter');
    }
    o.drawImage(winLight, 0, 0);
    P.bloom(o, winLight, u, [[3, 0.7], [12, 0.5], [40, 0.3]]);
    o.drawImage(lamps, 0, 0);
    P.bloom(o, lamps, u, [[4, 0.7], [16, 0.5], [60, 0.3]]);
    // weather
    if (weather === 'drizzle') {
      const rr = P.rng(4);
      for (let i = 0; i < 2200; i++) {
        const x = rr() * W * 1.1, y = rr() * H, l = (8 + rr() * 22) * u;
        o.strokeStyle = rgba(rr() < 0.6 ? [255, 190, 120] : [200, 214, 250], 0.05 + rr() * 0.12); o.lineWidth = 0.7 * u;
        o.beginPath(); o.moveTo(x, y); o.lineTo(x - l * 0.22, y + l); o.stroke();
      }
      o.drawImage(P.seaFog({ W, H, u, hy, seed: 3, thick: 1.1, warmAt: [W * 0.6, hy], band: [0.12, 0.1] }), 0, 0);
    }
    if (weather === 'dust') {
      // moonbeams through the gaps, and dust caught in them
      o.save(); o.globalCompositeOperation = 'lighter'; o.filter = `blur(${30 * u}px)`;
      for (const [x0, w0, a] of [[0.05, 0.08, 0.11], [0.22, 0.05, 0.08], [0.36, 0.1, 0.1]]) {
        o.fillStyle = P.vgrad(o, 0, 0, 0, H, [[0, [160, 180, 230], a], [1, [160, 180, 230], 0]]);
        o.beginPath(); o.moveTo(W * x0, -10); o.lineTo(W * (x0 + w0), -10); o.lineTo(W * (x0 + w0 + 0.42), H); o.lineTo(W * (x0 + 0.42), H); o.closePath(); o.fill();
      }
      o.restore();
      const rr = P.rng(8);
      for (let i = 0; i < 900; i++) {
        const x = rr() * W, y = rr() * H, s = (0.4 + Math.pow(rr(), 4) * 2.4) * u;
        o.fillStyle = rgba([214, 224, 255], 0.1 + rr() * 0.4);
        o.beginPath(); o.arc(x, y, s, 0, Math.PI * 2); o.fill();
      }
    }
    if (weather === 'clear') o.drawImage(P.seaFog({ W, H, u, hy, seed: 5, thick: 0.6, band: [0.05, 0.04] }), 0, 0);
    // text zone (left column, low)
    P.radial(o, m ? W * 0.5 : W * 0.16, m ? H * 0.86 : H * 0.6, m ? W * 0.9 : W * 0.34, [[0, [2, 3, 10], 0.72], [1, [2, 3, 10], 0]], 'source-over', 1, m ? 0.5 : 1.3);
    P.dither(o, W, H);
    return out;
  }

  SCENES.websites = function (W, H, mode) {
    return {
      'web-surface': surface(W, H, mode),
      'web-city-1': district(W, H, mode, 0),
      'web-city-2': district(W, H, mode, 1),
      'web-city-3': district(W, H, mode, 2),
    };
  };
})();
