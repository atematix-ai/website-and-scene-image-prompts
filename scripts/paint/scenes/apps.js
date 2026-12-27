/* Scene 4 — Applications: "The lens room". Inside the lantern room of a giant lighthouse. */
(function () {
  const { pal, rgba, mix, clamp, smooth, lerp } = P;

  SCENES.apps = function (W, H, mode) {
    const m = mode === 'mobile';
    const u = Math.min(W, H) / 1440;
    const out = P.canvas(W, H), o = out.getContext('2d');
    const cx = m ? W * 0.5 : W * 0.645;
    const top = m ? H * 0.07 : H * 0.1, bot = m ? H * 0.5 : H * 0.76;
    const LH = bot - top, R = LH * (m ? 0.36 : 0.36);
    const cy = top + LH * 0.5;
    const eyeY = m ? H * 0.47 : H * 0.7;
    const hy = m ? H * 0.38 : H * 0.54;

    // outside: the night sea through tall glazing
    const fovY = m ? 1.15 : 0.8;
    const f0 = H / 2 / Math.tan(fovY / 2);
    const seaCam = P.camera({ pos: [0, 40, 0], pitch: Math.atan((hy - H / 2) / f0), fovY, W, H });
    const sea = P.nightSea({ W, H, u, hy: seaCam.horizonY(), cam: seaCam, camH: 40, seed: 61, moon: { x: m ? W * 0.15 : W * 0.12, y: H * 0.18 }, warmth: 0.12, cliffs: true });
    o.drawImage(sea, 0, 0);
    // beams sweeping out over the sea
    const beams = P.canvas(W, H), bg = beams.getContext('2d');
    const beam = (ang, spread, len, a) => {
      const g2 = bg.createRadialGradient(cx, cy, 0, cx, cy, len);
      g2.addColorStop(0, rgba(pal.core, a)); g2.addColorStop(0.25, rgba(pal.amber, a * 0.55)); g2.addColorStop(1, rgba(pal.champagne, 0));
      bg.fillStyle = g2;
      bg.beginPath(); bg.moveTo(cx, cy);
      bg.lineTo(cx + Math.cos(ang - spread) * len, cy + Math.sin(ang - spread) * len);
      bg.lineTo(cx + Math.cos(ang + spread) * len, cy + Math.sin(ang + spread) * len);
      bg.closePath(); bg.fill();
    };
    beam(m ? -0.25 : -0.12, 0.08, W * 1.1, 0.85);
    beam(m ? Math.PI + 0.32 : Math.PI + 0.16, 0.06, W * 1.0, m ? 0.22 : 0.14);
    o.save(); o.globalCompositeOperation = 'lighter'; o.filter = `blur(${18 * u}px)`; o.drawImage(beams, 0, 0); o.restore();
    o.drawImage(P.seaFog({ W, H, u, hy: seaCam.horizonY(), seed: 63, thick: 0.9, warmAt: [m ? W * 0.9 : W * 0.95, seaCam.horizonY()] }), 0, 0);

    // the lantern room: glazing bars and helical astragals, the room darker than the night
    const frame = P.canvas(W, H), fg = frame.getContext('2d');
    const winTop = m ? H * 0.02 : H * 0.06, winBot = m ? H * 0.6 : H * 0.8;
    fg.fillStyle = 'rgba(3,4,9,0.5)'; fg.fillRect(0, 0, W, H);
    fg.globalCompositeOperation = 'destination-out';
    fg.fillStyle = 'rgba(0,0,0,0.5)'; fg.fillRect(0, winTop, W, winBot - winTop);
    fg.globalCompositeOperation = 'source-over';
    fg.strokeStyle = 'rgb(6,7,12)'; fg.lineCap = 'butt';
    const bay = m ? W * 0.42 : W * 0.21;
    for (let x = (cx % bay) - bay; x < W + bay; x += bay) {
      // curved glazing: bars lean slightly toward the centre of the room
      const lean = (x - W / 2) / W * 0.08;
      fg.lineWidth = 16 * u;
      fg.beginPath(); fg.moveTo(x, winTop); fg.lineTo(x + lean * H, winBot); fg.stroke();
      fg.strokeStyle = 'rgba(140,156,200,0.12)'; fg.lineWidth = 1.2 * u;
      fg.beginPath(); fg.moveTo(x - 8 * u, winTop); fg.lineTo(x - 8 * u + lean * H, winBot); fg.stroke();
      fg.strokeStyle = 'rgb(6,7,12)';
    }
    fg.lineWidth = 5 * u;
    for (let x = -W; x < W * 2; x += bay * 0.5) {
      fg.beginPath(); fg.moveTo(x, winTop); fg.lineTo(x + (winBot - winTop) * 0.55, winBot); fg.stroke();
    }
    // gallery rail outside
    fg.lineWidth = 6 * u; fg.beginPath(); fg.moveTo(0, winBot - (winBot - winTop) * 0.2); fg.lineTo(W, winBot - (winBot - winTop) * 0.2); fg.stroke();
    fg.lineWidth = 3 * u; fg.beginPath(); fg.moveTo(0, winBot - (winBot - winTop) * 0.12); fg.lineTo(W, winBot - (winBot - winTop) * 0.12); fg.stroke();
    // ceiling with ribs
    fg.fillStyle = P.vgrad(fg, 0, 0, 0, winTop + 12 * u, [[0, [2, 2, 6]], [1, [8, 9, 16]]]);
    fg.fillRect(0, 0, W, winTop);
    fg.fillStyle = 'rgb(7,8,13)'; fg.fillRect(0, winTop - 4 * u, W, 14 * u);
    // parapet and floor
    fg.fillStyle = P.vgrad(fg, 0, winBot, 0, H, [[0, [9, 10, 16]], [0.08, [4, 5, 9]], [1, [2, 2, 5]]]);
    fg.fillRect(0, winBot, W, H - winBot);
    o.drawImage(frame, 0, 0);
    // floor grating in perspective
    o.strokeStyle = 'rgba(120,136,180,0.06)'; o.lineWidth = 1 * u;
    const fl = m ? H * 0.62 : H * 0.84;
    for (let i = -30; i <= 30; i++) { o.beginPath(); o.moveTo(cx + i * 10 * u, fl); o.lineTo(cx + i * 90 * u, H); o.stroke(); }
    for (let t = 0; t < 1; t += 0.07) { const y = fl + (H - fl) * t * t; o.beginPath(); o.moveTo(0, y); o.lineTo(W, y); o.stroke(); }
    // amber reflected on the floor
    P.radial(o, cx, fl + (H - fl) * 0.3, R * 2.2, [[0, pal.amber, 0.16], [0.5, pal.ember, 0.06], [1, pal.ember, 0]], 'lighter', 1, 0.28);

    // pedestal
    const pedTop = bot - LH * 0.01, pedBot = m ? H * 0.64 : H * 0.88;
    o.fillStyle = P.vgrad(o, 0, pedTop, 0, pedBot, [[0, [18, 16, 18]], [1, [5, 5, 8]]]);
    o.beginPath(); o.moveTo(cx - R * 0.5, pedTop); o.lineTo(cx + R * 0.5, pedTop); o.lineTo(cx + R * 0.7, pedBot); o.lineTo(cx - R * 0.7, pedBot); o.closePath(); o.fill();
    o.strokeStyle = rgba(pal.amber, 0.3); o.lineWidth = 1.2 * u;
    o.beginPath(); o.moveTo(cx + R * 0.5, pedTop); o.lineTo(cx + R * 0.7, pedBot); o.stroke();
    o.fillStyle = 'rgb(14,12,14)'; o.beginPath(); o.ellipse(cx, pedTop, R * 0.62, R * 0.08, 0, 0, Math.PI * 2); o.fill();

    // ---- the Fresnel lens
    const lens = P.canvas(W, H), lg = lens.getContext('2d');
    const glow = P.canvas(W, H), gg = glow.getContext('2d');
    const prof = (t) => { // radius over normalised height 0(top)..1(bottom)
      if (t < 0.36) return R * (0.62 + 0.38 * Math.sin((t / 0.36) * Math.PI / 2));
      if (t > 0.66) return R * (0.74 + 0.26 * Math.cos(((t - 0.66) / 0.34) * Math.PI / 2));
      return R;
    };
    const tiltK = 0.16;
    const arc = (y, r, n = 64) => {
      const b = clamp((eyeY - y) / LH, -1, 1) * r * tiltK; // >0 above eye: front bulges up
      const pts = [];
      for (let i = 0; i <= n; i++) { const a = Math.PI - (i / n) * Math.PI; pts.push([cx + Math.cos(a) * r, y - Math.sin(a) * b]); }
      return pts;
    };
    // core glow behind the glass
    P.radial(lg, cx, cy, R * 1.6, [[0, pal.amber, 0.5], [0.3, pal.ember, 0.3], [1, pal.ember, 0]], 'lighter', 0.8, 1.2);
    // body: dark glass silhouette
    const outline = [];
    for (let i = 0; i <= 80; i++) { const t = i / 80; outline.push([cx - prof(t), top + t * LH]); }
    for (let i = 80; i >= 0; i--) { const t = i / 80; outline.push([cx + prof(t), top + t * LH]); }
    P.path(lg, outline);
    lg.fillStyle = 'rgba(26,16,10,0.85)'; lg.fill();
    // prism bands (upper and lower catadioptric rings)
    const bands = [];
    const belt0 = 0.36, belt1 = 0.66;
    const nUp = 13, nLo = 9;
    for (let i = 0; i < nUp; i++) bands.push([(i / nUp) * belt0, ((i + 1) / nUp) * belt0, 'up']);
    for (let i = 0; i < nLo; i++) bands.push([belt1 + (i / nLo) * (1 - belt1), belt1 + ((i + 1) / nLo) * (1 - belt1), 'lo']);
    const N = P.noise(71);
    for (const [t0, t1, kind] of bands) {
      const y0 = top + t0 * LH, y1 = top + t1 * LH;
      const a0 = arc(y0, prof(t0)), a1 = arc(y1, prof(t1));
      const poly = a0.concat(a1.slice().reverse());
      P.path(lg, poly);
      const vg = lg.createLinearGradient(0, y0, 0, y1);
      const lit = 0.55 + 0.45 * N.n2(t0 * 30, 1);
      if (kind === 'up') { vg.addColorStop(0, rgba([20, 12, 8], 0.9)); vg.addColorStop(0.7, rgba([120, 62, 24], 0.85 * lit)); vg.addColorStop(1, rgba(pal.amber, 0.95 * lit)); }
      else { vg.addColorStop(0, rgba(pal.amber, 0.9 * lit)); vg.addColorStop(0.3, rgba([120, 62, 24], 0.8 * lit)); vg.addColorStop(1, rgba([20, 12, 8], 0.9)); }
      lg.fillStyle = vg; lg.fill();
      // darken toward the sides (cylinder falloff) and add moonlight on the far-left rim
      const hg = lg.createLinearGradient(cx - prof(t0), 0, cx + prof(t0), 0);
      hg.addColorStop(0, 'rgba(4,6,14,0.75)'); hg.addColorStop(0.1, 'rgba(30,40,70,0.25)'); hg.addColorStop(0.3, 'rgba(4,4,8,0.05)'); hg.addColorStop(0.62, 'rgba(4,4,8,0)'); hg.addColorStop(1, 'rgba(4,4,8,0.85)');
      lg.fillStyle = hg; lg.fill();
      // the bright refracting edge
      const edge = kind === 'up' ? a1 : a0;
      const eg = gg.createLinearGradient(cx - prof(t1), 0, cx + prof(t1), 0);
      eg.addColorStop(0, rgba(pal.amber, 0)); eg.addColorStop(0.35, rgba(pal.core, 0.75 * lit)); eg.addColorStop(0.55, rgba(pal.core, 0.95 * lit)); eg.addColorStop(0.85, rgba(pal.amber, 0.35 * lit)); eg.addColorStop(1, rgba(pal.amber, 0));
      gg.strokeStyle = eg; gg.lineWidth = 1.6 * u;
      gg.beginPath(); edge.forEach((p, i) => (i ? gg.lineTo(p[0], p[1]) : gg.moveTo(p[0], p[1]))); gg.stroke();
    }
    // the belt: refracting panels; the facing panel is the screen facet
    const by0 = top + belt0 * LH, by1 = top + belt1 * LH;
    const panelAng = Math.PI / 4;
    const facetL = cx - Math.sin(panelAng / 2) * R * 1.02, facetR = cx + Math.sin(panelAng / 2) * R * 1.02;
    {
      const poly = arc(by0, R).concat(arc(by1, R).slice().reverse());
      P.path(lg, poly);
      const vg = lg.createLinearGradient(0, by0, 0, by1);
      vg.addColorStop(0, 'rgba(70,36,14,0.9)'); vg.addColorStop(0.5, 'rgba(110,56,20,0.85)'); vg.addColorStop(1, 'rgba(60,30,12,0.9)');
      lg.fillStyle = vg; lg.fill();
      const hg = lg.createLinearGradient(cx - R, 0, cx + R, 0);
      hg.addColorStop(0, 'rgba(4,6,14,0.8)'); hg.addColorStop(0.12, 'rgba(30,40,70,0.25)'); hg.addColorStop(0.35, 'rgba(0,0,0,0)'); hg.addColorStop(0.65, 'rgba(0,0,0,0)'); hg.addColorStop(1, 'rgba(4,4,8,0.85)');
      lg.fillStyle = hg; lg.fill();
      // side panels' bullseyes (seen obliquely)
      for (const s of [-1, 1]) {
        const px = cx + s * Math.sin(panelAng) * R * 0.98;
        for (let k = 1; k <= 6; k++) {
          gg.strokeStyle = rgba(pal.amber, 0.32 - k * 0.035); gg.lineWidth = 1.2 * u;
          gg.beginPath(); gg.ellipse(px, (by0 + by1) / 2, (k / 6) * R * 0.3 * Math.cos(panelAng), (k / 6) * (by1 - by0) * 0.46, 0, 0, Math.PI * 2); gg.stroke();
        }
      }
      // the facing facet: concentric rings around a quieter centre, ready for screens
      const fcx = cx, fcy = (by0 + by1) / 2;
      const fr = (facetR - facetL) / 2;
      P.radial(lg, fcx, fcy, fr * 1.25, [[0, [255, 186, 100], 0.28], [0.6, [200, 110, 40], 0.18], [1, [120, 60, 20], 0]], 'lighter', 1, (by1 - by0) / (fr * 2.3));
      for (let k = 2; k <= 9; k++) {
        const rr = (k / 9) * fr * 1.05;
        gg.strokeStyle = rgba(k > 6 ? pal.core : pal.amber, 0.12 + k * 0.025); gg.lineWidth = 1.1 * u;
        gg.beginPath(); gg.ellipse(fcx, fcy, rr, Math.min(rr, (by1 - by0) * 0.5) * 0.98, 0, 0, Math.PI * 2); gg.stroke();
      }
      // brass frame bars between panels
      for (let k = -2; k <= 2; k++) {
        const a = (k + 0.5) * panelAng;
        if (Math.abs(a) > Math.PI / 2) continue;
        const x = cx + Math.sin(a) * R;
        const w = Math.max(2, 10 * u * Math.cos(a));
        lg.fillStyle = 'rgb(26,20,14)'; lg.fillRect(x - w / 2, top + LH * 0.02, w, LH * 0.96);
        lg.fillStyle = rgba(pal.amber, 0.4 * Math.cos(a)); lg.fillRect(x + w / 2 - 1.2 * u, top + LH * 0.02, 1.2 * u, LH * 0.96);
        lg.fillStyle = rgba([180, 196, 236], 0.16 * Math.cos(a)); lg.fillRect(x - w / 2, top + LH * 0.02, 1 * u, LH * 0.96);
      }
      // horizontal brass rings at belt edges
      for (const y of [by0, by1]) {
        lg.strokeStyle = 'rgb(30,22,14)'; lg.lineWidth = 9 * u;
        const a2 = arc(y, R * 1.01);
        lg.beginPath(); a2.forEach((p, i) => (i ? lg.lineTo(p[0], p[1]) : lg.moveTo(p[0], p[1]))); lg.stroke();
        gg.strokeStyle = rgba(pal.amber, 0.45); gg.lineWidth = 1.4 * u;
        gg.beginPath(); a2.forEach((p, i) => (i ? gg.lineTo(p[0], p[1] - 4 * u) : gg.moveTo(p[0], p[1] - 4 * u))); gg.stroke();
      }
    }
    // top cap and vent
    lg.fillStyle = 'rgb(20,16,14)';
    lg.beginPath(); lg.ellipse(cx, top, prof(0) * 1.02, prof(0) * 0.08, 0, 0, Math.PI * 2); lg.fill();
    lg.fillStyle = 'rgb(14,12,12)'; lg.fillRect(cx - R * 0.08, top - LH * 0.06, R * 0.16, LH * 0.06);
    o.drawImage(lens, 0, 0);
    o.drawImage(glow, 0, 0);
    P.bloom(o, glow, u, [[3, 0.6], [12, 0.45], [40, 0.35], [140, 0.25]]);
    // the core, glimpsed through the facet's centre
    P.radial(o, cx, (by0 + by1) / 2, R * 0.16, [[0, pal.core, 0.35], [1, pal.amber, 0]], 'lighter');

    // the Pilot, a third of the lens's height, seen from behind
    const fh = LH / 3;
    const fx = m ? cx - R * 0.72 : cx - R * 0.95, fy = m ? H * 0.635 : H * 0.905;
    const lamp = P.pilot(o, fx, fy, fh, { poleLean: 0.05, rimWarm: 1.3, rimCold: 0.8, lamp: false, pole: true });
    P.radial(o, fx, fy, fh * 0.6, [[0, [0, 0, 0], 0.55], [1, [0, 0, 0], 0]], 'source-over', 1, 0.15);
    // text zone
    if (!m) P.radial(o, W * 0.18, H * 0.58, W * 0.34, [[0, [2, 3, 10], 0.75], [1, [2, 3, 10], 0]], 'source-over', 1, 1.3);
    else P.radial(o, W * 0.5, H * 0.86, W * 0.9, [[0, [2, 3, 10], 0.75], [1, [2, 3, 10], 0]], 'source-over', 1, 0.5);
    P.dither(o, W, H);
    const fcyN = ((by0 + by1) / 2) / H;
    return {
      'app-lensroom': out,
      __meta: { facet: { x: cx / W, y: fcyN, w: (facetR - facetL) / W, h: (by1 - by0) / H }, lens: { x: cx / W, top: top / H, bottom: bot / H, r: R / W } },
    };
  };
})();
