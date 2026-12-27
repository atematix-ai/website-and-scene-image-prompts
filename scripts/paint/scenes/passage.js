/* Scene 2 — Passage: through the Ring. Centred composition, depth of field.
 * A corridor of hanging glass sheets; the open sea straight ahead. */
(function () {
  const { pal, rgba, mix, clamp, smooth, v3 } = P;

  SCENES.passage = function (W, H, mode) {
    const m = mode === 'mobile';
    const u = Math.min(W, H) / 1440;
    const out = P.canvas(W, H), o = out.getContext('2d');
    const fovY = m ? 1.2 : 0.9;
    const cam = P.camera({ pos: [0, 0, 0], fovY, W, H });
    const hyF = m ? 0.52 : 0.55;
    const f0 = H / 2 / Math.tan(fovY / 2);
    const seaCam = P.camera({ pos: [0, 6, 0], pitch: Math.atan((hyF * H - H / 2) / f0), fovY, W, H });
    const hy = seaCam.horizonY();
    const sky = P.nightSea({ W, H, u, hy, cam: seaCam, camH: 6, seed: 23, moon: { x: W * 0.5, y: -H * 0.6 }, cliffs: false, warmth: 0.04, waveAmp: 0.03 });
    o.drawImage(sky, 0, 0);
    // darken the sky toward the frame: we are inside the glass
    P.radial(o, W / 2, hy, Math.hypot(W, H) * 0.62, [[0, [2, 3, 10], 0], [0.45, [2, 3, 10], 0.35], [1, [2, 3, 10], 0.92]], 'source-over', 1, m ? 1.2 : 0.75);
    // a warm rumour under the horizon
    P.radial(o, W * 0.5, hy + H * 0.05, W * (m ? 0.42 : 0.22), [[0, pal.amber, 0.26], [0.4, pal.ember, 0.1], [1, pal.ember, 0]], 'lighter', 1, 0.2);
    o.drawImage(P.seaFog({ W, H, u, hy, seed: 81, thick: 0.8, warmAt: [W * 0.5, hy + H * 0.03] }), 0, 0);

    const r = P.rng(37);
    const panes = [];
    const K = m ? 26 : 30;
    for (let i = 0; i < K; i++) {
      const side = i % 2 ? 1 : -1;
      const z = 1.4 + Math.pow(i / K, 1.15) * 26 + r() * 1.5;
      const aspect = m ? 0.62 : 1.5;
      const x = side * (1.05 + r() * 1.3 + z * 0.035) * aspect * 1.25;
      const y = (r() - 0.45) * (m ? 3.4 : 2.2) + (r() < 0.2 ? 1.6 : 0);
      const wdt = (m ? 1.5 : 2.4) + r() * 1.6, hgt = wdt * (0.62 + r() * 0.12) * (m ? 1.6 : 1);
      panes.push({ c: [x, y, z], wdt, hgt, side, yaw: side * (0.35 + r() * 0.5), roll: (r() - 0.5) * 0.08, amber: r() < 0.45, win: r() < 0.35, k: r(), z });
    }
    panes.sort((a, b) => b.z - a.z);
    const bins = [[16, 99, 1.4], [8, 16, 0.3], [4.5, 8, 0], [2.6, 4.5, 5], [0, 2.6, 18]];
    const light = P.canvas(W, H), lg = light.getContext('2d');
    for (const [z0, z1, blur] of bins) {
      const L = P.canvas(W, H), g = L.getContext('2d');
      const LL = P.canvas(W, H), gl = LL.getContext('2d');
      for (const p of panes) {
        if (p.z < z0 || p.z >= z1) continue;
        const tx = v3.norm([Math.cos(p.yaw) * Math.cos(p.roll), Math.sin(p.roll), Math.sin(p.yaw)]);
        const ty = v3.norm([-Math.sin(p.roll), Math.cos(p.roll), 0]);
        const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => v3.add(p.c, v3.add(v3.mul(tx, a * p.wdt / 2), v3.mul(ty, b * p.hgt / 2))));
        const pts = corners.map((q) => cam.project(q));
        if (pts.some((q) => !q)) continue;
        const fogK = smooth(5, 28, p.z);
        const base = mix([3, 5, 12], [16, 22, 40], 0.3 + p.k * 0.3);
        P.path(g, pts);
        const gr = g.createLinearGradient(pts[0][0], pts[0][1], pts[1][0], pts[1][1]);
        const al = 0.72 * (1 - fogK * 0.55);
        gr.addColorStop(0, rgba(base, al));
        gr.addColorStop(0.55, rgba(mix(base, [40, 54, 86], 0.25), al * 0.6));
        gr.addColorStop(1, rgba(mix(base, [90, 108, 150], 0.3), al * 0.85));
        g.fillStyle = gr; g.fill();
        g.lineJoin = 'round';
        g.strokeStyle = rgba([196, 210, 246], (0.08 + 0.1 * p.k) * (1 - fogK * 0.6));
        g.lineWidth = Math.max(0.7, 3 / p.z) * u; g.stroke();
        if (p.win) {
          const a = cam.project(v3.add(p.c, v3.add(v3.mul(tx, -p.wdt * 0.47), v3.mul(ty, p.hgt * 0.36))));
          const b = cam.project(v3.add(p.c, v3.add(v3.mul(tx, p.wdt * 0.47), v3.mul(ty, p.hgt * 0.36))));
          g.strokeStyle = rgba([196, 210, 246], 0.07 * (1 - fogK)); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
        }
        if (p.amber) {
          // the inner vertical edge, nearest the open centre, refracts the seam's light
          const inner = p.side < 0 ? [pts[1], pts[2]] : [pts[0], pts[3]];
          const ag = 1 * (1 - fogK * 0.5);
          const grd = gl.createLinearGradient(inner[0][0], inner[0][1], inner[1][0], inner[1][1]);
          grd.addColorStop(0, rgba(pal.amber, 0)); grd.addColorStop(0.35, rgba(pal.amber, ag)); grd.addColorStop(0.7, rgba(pal.core, ag)); grd.addColorStop(1, rgba(pal.amber, 0));
          gl.strokeStyle = grd; gl.lineWidth = Math.max(0.9, 6 / p.z) * u; gl.lineCap = 'round';
          gl.beginPath(); gl.moveTo(inner[0][0], inner[0][1]); gl.lineTo(inner[1][0], inner[1][1]); gl.stroke();
        }
      }
      o.save(); o.filter = blur ? `blur(${blur * u}px)` : 'none'; o.drawImage(L, 0, 0); o.restore();
      lg.save(); lg.filter = blur ? `blur(${blur * u}px)` : 'none'; lg.drawImage(LL, 0, 0); lg.restore();
    }
    o.drawImage(light, 0, 0);
    P.bloom(o, light, u, [[3, 0.9], [12, 0.6], [40, 0.4], [120, 0.24]]);
    P.radial(o, W * 0.5, H * (m ? 0.6 : 0.6), W * (m ? 0.6 : 0.3), [[0, [2, 3, 10], 0.5], [1, [2, 3, 10], 0]], 'source-over', 1, m ? 0.3 : 0.38);
    P.dither(o, W, H);
    return { passage: out };
  };
})();
