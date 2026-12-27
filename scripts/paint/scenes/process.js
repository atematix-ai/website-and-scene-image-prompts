/* Scene 5 — Process: "Five locks". A flight of five gigantic canal locks up a black cliff.
 * The plate is painted with every chamber dark; the site lights chambers and places the boat
 * as live overlays (positions exported in meta), so scroll can fill them one at a time. */
(function () {
  const { pal, rgba, mix, clamp, smooth, lerp } = P;

  function quad(g, cam, pts, fill, stroke, lw) {
    const pr = pts.map((p) => cam.project(p));
    if (pr.some((p) => !p)) return null;
    P.path(g, pr);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
    return pr;
  }

  SCENES.process = function (W, H, mode) {
    const m = mode === 'mobile';
    const u = Math.min(W, H) / 1440;
    const out = P.canvas(W, H), o = out.getContext('2d');
    const L = m ? 24 : 40, S = m ? 34 : 31, Wd = 24, n = 5;
    const fovY = m ? 1.2 : 0.82;
    const cam = m
      ? P.camera({ pos: [36, 150, -330], yaw: 0.0, pitch: -0.12, fovY, W, H })
      : P.camera({ pos: [70, 104, -235], yaw: -0.1, pitch: 0.07, fovY, W, H });
    const hy = cam.horizonY();
    // sky + sea beyond the cliff's end
    const sky = P.nightSea({ W, H, u, hy, cam, camH: 74, seed: 91, moon: { x: m ? W * 0.18 : W * 0.1, y: H * 0.12 }, warmth: 0.2, cliffs: false, waveAmp: 0.03 });
    o.drawImage(sky, 0, 0);
    // the cliff: a sheer black wall behind the flight
    const N = P.noise(93);
    const cliffTop = (x) => 176 + 26 * N.fbm(x * 0.012, 1.3, 5) + 14 * smooth(150, 260, x);
    const cliffL = m ? -40 : -36;
    const cpts = [];
    for (let x = cliffL; x <= 900; x += 4) cpts.push([x, cliffTop(x) + (x < cliffL + 30 ? -(cliffL + 30 - x) * 2.5 : 0), Wd + 2]);
    cpts.push([900, -10, Wd + 2], [cliffL - 10, -10, Wd + 2]);
    const cliffPr = cpts.map((p) => cam.project(p));
    const cliffC = P.canvas(W, H), cg = cliffC.getContext('2d');
    P.path(cg, cliffPr);
    cg.fillStyle = 'rgb(6,7,12)'; cg.fill();
    cg.save(); cg.clip();
    // striations and moonlit ledges
    const tex = P.field(W, H, {
      seed: 95, res: 3, fn: (x, y, N2) => {
        const v = N2.fbm(x * 0.006 / u, y * 0.0035 / u, 6);
        const ledge = Math.max(0, N2.fbm(x * 0.0025 / u, y * 0.018 / u, 4));
        const crack = smooth(0.02, 0, Math.abs(N2.fbm(x * 0.004 / u + 3, y * 0.0012 / u, 4)));
        const a = 0.1 * smooth(-0.15, 0.5, v) + ledge * 0.14 - crack * 0.08;
        if (a <= 0) return [0, 0, 0, Math.min(0.5, -a * 4)];
        return [70, 82, 118, a];
      },
    });
    cg.drawImage(tex, 0, 0);
    cg.fillStyle = P.vgrad(cg, 0, 0, 0, H, [[0, [40, 50, 84], 0.2], [0.5, [0, 0, 0], 0], [1, [0, 0, 0], 0.5]]);
    cg.fillRect(0, 0, W, H);
    cg.restore();
    // rim of the cliff edge
    cg.strokeStyle = rgba([150, 170, 220], 0.22); cg.lineWidth = 1.4 * u;
    cg.beginPath(); cliffPr.slice(0, -2).forEach((p, i) => (i ? cg.lineTo(p[0], p[1]) : cg.moveTo(p[0], p[1]))); cg.stroke();
    o.drawImage(cliffC, 0, 0);
    o.drawImage(P.seaFog({ W, H, u, hy, seed: 97, thick: 1, band: [0.05, 0.12] }), 0, 0);

    // ---- the flight of locks
    const stone = (k) => rgba(mix([14, 16, 26], [24, 26, 36], k));
    const chambers = [];
    const falls = [];
    for (let i = 0; i < n; i++) {
      const x0 = i * L, x1 = (i + 1) * L;
      const floor = i * S, wallTop = i * S + S + 3, water = i * S + S - 1.5;
      // masonry under and beside the chamber
      quad(o, cam, [[x0, -6, 0], [x1, -6, 0], [x1, wallTop, 0], [x0, wallTop, 0]], stone(0.4));
      // block courses
      o.save();
      const fr = [[x0, -6, 0], [x1, -6, 0], [x1, wallTop, 0], [x0, wallTop, 0]].map((p) => cam.project(p));
      P.path(o, fr); o.clip();
      o.strokeStyle = 'rgba(120,136,180,0.1)'; o.lineWidth = 1 * u;
      for (let y = -6; y < wallTop; y += 3.2) {
        const a = cam.project([x0, y, 0]), b = cam.project([x1, y, 0]);
        o.beginPath(); o.moveTo(a[0], a[1]); o.lineTo(b[0], b[1]); o.stroke();
        const rr = P.rng(i * 100 + Math.round(y * 10));
        for (let x = x0 + rr() * 4; x < x1; x += 4 + rr() * 3) {
          const c = cam.project([x, y, 0]), d = cam.project([x, y + 3.2, 0]);
          o.beginPath(); o.moveTo(c[0], c[1]); o.lineTo(d[0], d[1]); o.stroke();
        }
      }
      // wet streaks down the wall
      const wr = P.rng(i + 7);
      for (let k = 0; k < 18; k++) {
        const x = lerp(x0, x1, wr()), a = cam.project([x, wallTop, 0]), b = cam.project([x, wallTop - (4 + wr() * 30), 0]);
        const gr = o.createLinearGradient(a[0], a[1], b[0], b[1]);
        gr.addColorStop(0, 'rgba(150,166,210,0.12)'); gr.addColorStop(1, 'rgba(150,166,210,0)');
        o.strokeStyle = gr; o.lineWidth = (0.6 + wr()) * u; o.beginPath(); o.moveTo(a[0], a[1]); o.lineTo(b[0], b[1]); o.stroke();
      }
      o.restore();
      // buttresses: monumental piers on the face
      for (let k = 1; k < 4; k++) {
        const x = lerp(x0, x1, k / 4);
        quad(o, cam, [[x - 1.4, -6, -1.6], [x + 1.4, -6, -1.6], [x + 1.4, wallTop - 1, -1.6], [x - 1.4, wallTop - 1, -1.6]], stone(0.55));
        const a = cam.project([x - 1.4, -6, -1.6]), b = cam.project([x - 1.4, wallTop - 1, -1.6]);
        o.strokeStyle = 'rgba(160,178,220,0.16)'; o.lineWidth = 1 * u; o.beginPath(); o.moveTo(a[0], a[1]); o.lineTo(b[0], b[1]); o.stroke();
        quad(o, cam, [[x + 1.4, -6, -1.6], [x + 1.4, -6, 0], [x + 1.4, wallTop - 1, 0], [x + 1.4, wallTop - 1, -1.6]], 'rgb(6,7,11)');
      }
      // coping stones along the top edge
      quad(o, cam, [[x0, wallTop, -1.2], [x1, wallTop, -1.2], [x1, wallTop, Wd], [x0, wallTop, Wd]], stone(0.8), 'rgba(170,186,226,0.16)', 1 * u);
      // the dark water inside (the site lights it)
      const wq = quad(o, cam, [[x0 + 1.5, water, 1.2], [x1 - 1.5, water, 1.2], [x1 - 1.5, water, Wd - 1], [x0 + 1.5, water, Wd - 1]], 'rgb(4,5,11)');
      // moon on the water
      if (wq) {
        const gr = o.createLinearGradient(wq[0][0], wq[0][1], wq[2][0], wq[2][1]);
        gr.addColorStop(0, 'rgba(80,96,140,0.25)'); gr.addColorStop(1, 'rgba(10,12,24,0)');
        P.path(o, wq); o.fillStyle = gr; o.fill();
      }
      // inner front wall lip (thickness)
      quad(o, cam, [[x0, wallTop, -1.2], [x1, wallTop, -1.2], [x1, wallTop + 0.01, 1.2], [x0, wallTop + 0.01, 1.2]], stone(1));
      const mid = cam.project([(x0 + x1) / 2, water, Wd / 2]);
      const ql = cam.project([x0 + 1.5, water, Wd / 2]), qr = cam.project([x1 - 1.5, water, Wd / 2]);
      chambers.push({ c: [mid[0] / W, mid[1] / H], w: Math.abs(qr[0] - ql[0]) / W, x0, x1, water });
    }
    // gates: dark steel mitre gates at the top of each chamber, water spilling over
    for (let i = 0; i <= n; i++) {
      const x = i * L;
      const lo = i === 0 ? -6 : (i - 1) * S, hi = Math.min(n - 1, i) * S + S + 4;
      const g = quad(o, cam, [[x - 1.6, lo, -0.6], [x + 1.6, lo, -0.6], [x + 1.6, hi, -0.6], [x - 1.6, hi, -0.6]], 'rgb(9,10,16)', 'rgba(170,186,226,0.14)', 1 * u);
      // the beam, lit edge, rivets
      const a = cam.project([x + 1.6, lo, -0.6]), b = cam.project([x + 1.6, hi, -0.6]);
      o.strokeStyle = 'rgba(255,176,74,0.22)'; o.lineWidth = 1.2 * u; o.beginPath(); o.moveTo(a[0], a[1]); o.lineTo(b[0], b[1]); o.stroke();
      const top = quad(o, cam, [[x - 2.2, hi, -2], [x + 2.2, hi, -2], [x + 2.2, hi, Wd + 1], [x - 2.2, hi, Wd + 1]], 'rgb(16,17,26)', 'rgba(170,186,226,0.2)', 1 * u);
      // balance beam reaching out over the coping
      quad(o, cam, [[x - 0.8, hi + 1.4, -14], [x + 0.8, hi + 1.4, -14], [x + 0.8, hi + 2.6, -14], [x - 0.8, hi + 2.6, -14]], 'rgb(10,10,16)');
      const bb0 = cam.project([x, hi + 2, -14]), bb1 = cam.project([x, hi + 2, 2]);
      o.strokeStyle = 'rgb(10,10,16)'; o.lineWidth = Math.max(1.5, cam.f * 1.4 / cam.view([x, hi, -6])[2]); o.beginPath(); o.moveTo(bb0[0], bb0[1]); o.lineTo(bb1[0], bb1[1]); o.stroke();
      if (i > 0 && i < n) falls.push({ x, from: i * S + S - 1.5, to: (i - 1) * S + S - 1.5 });
    }
    // spill: water pouring over each gate into the chamber below
    const fr = P.rng(5);
    for (const f of falls) {
      for (let k = 0; k < 70; k++) {
        const z = 1.5 + fr() * (Wd - 3);
        const a = cam.project([f.x - 1.6, f.from + 0.5, z]), b = cam.project([f.x - 1.6 - fr() * 2, f.to, z]);
        if (!a || !b) continue;
        const gr = o.createLinearGradient(a[0], a[1], b[0], b[1]);
        const al = 0.08 + fr() * 0.22;
        gr.addColorStop(0, rgba([214, 226, 252], al)); gr.addColorStop(1, rgba([150, 168, 210], al * 0.3));
        o.strokeStyle = gr; o.lineWidth = (0.5 + fr()) * u; o.beginPath(); o.moveTo(a[0], a[1]); o.lineTo(b[0], b[1]); o.stroke();
      }
      const p = cam.project([f.x - 4, f.to, Wd / 2]);
      if (p) P.radial(o, p[0], p[1], 30 * u, [[0, [180, 196, 236], 0.18], [1, [180, 196, 236], 0]], 'lighter', 1, 0.5);
    }
    // the sea at the foot of the flight
    o.drawImage(P.seaFog({ W, H, u, hy: cam.project([0, 0, 0])[1], seed: 99, thick: 0.8, band: [0.03, 0.08] }), 0, 0);
    // text zone
    if (!m) P.radial(o, W * 0.16, H * 0.55, W * 0.34, [[0, [2, 3, 10], 0.8], [1, [2, 3, 10], 0]], 'source-over', 1, 1.4);
    else P.radial(o, W * 0.5, H * 0.86, W * 0.9, [[0, [2, 3, 10], 0.8], [1, [2, 3, 10], 0]], 'source-over', 1, 0.5);
    P.dither(o, W, H);

    // boat sprite for the overlays (transparent)
    const bs = P.canvas(600, 300), bgc = bs.getContext('2d');
    P.boat(bgc, 300, 240, 360, {});
    const lamp = P.pilot(bgc, 300 - 360 * 0.22, 240 - 360 * 0.035, 150, { poleLean: 0.1 });
    if (lamp) { P.radial(bgc, lamp[0], lamp[1], 30, [[0, pal.core, 1], [0.3, pal.amber, 0.6], [1, pal.amber, 0]], 'lighter'); }
    return {
      'process-locks': out,
      ...(m ? {} : { boat: bs }),
      __meta: { chambers: chambers.map((c) => ({ x: +c.c[0].toFixed(4), y: +c.c[1].toFixed(4), w: +c.w.toFixed(4) })) },
    };
  };
})();
