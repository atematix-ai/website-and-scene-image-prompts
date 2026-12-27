/* Scene 6 — Start a project: "The signal desk". A ship's bridge at night.
 * The lever, the dial pointer and the logbook's ink are live HTML/SVG over this plate. */
(function () {
  const { pal, rgba, mix, clamp, smooth, lerp } = P;

  SCENES.desk = function (W, H, mode) {
    const m = mode === 'mobile';
    const u = Math.min(W, H) / 1440;
    const out = P.canvas(W, H), o = out.getContext('2d');
    // the night sea through the bridge window
    const winTop = 0, winBot = m ? H * 0.5 : H * 0.6;
    const hyF = m ? 0.3 : 0.4;
    const fovY = m ? 1.1 : 0.75;
    const f0 = H / 2 / Math.tan(fovY / 2);
    const cam = P.camera({ pos: [0, 12, 0], pitch: Math.atan((hyF * H - H / 2) / f0), fovY, W, H });
    const sea = P.nightSea({ W, H, u, hy: cam.horizonY(), cam, camH: 12, seed: 101, moon: { x: m ? W * 0.2 : W * 0.3, y: H * 0.12 }, warmth: 0.3, cliffs: true });
    o.drawImage(sea, 0, 0);
    // the Ring, far away on the horizon
    const ringCam = cam;
    const D = 9000, R = 0.06 * H * D / cam.f;
    const ring = P.ring({ W, H, u, cam: ringCam, C: [((m ? 0.78 : 0.47) * W - W / 2) * D / cam.f, 0, D], R, yaw: -0.3, seed: 8, perLayer: 60, layers: 4, column: true });
    o.save(); o.globalAlpha = 0.85; o.drawImage(ring.layer, 0, 0); o.restore();
    // rain on the glass
    const rain = P.canvas(W, H), rg = rain.getContext('2d');
    const r = P.rng(103);
    const blurSea = P.blurred(out, 6 * u);
    o.drawImage(blurSea, 0, 0);
    for (let i = 0; i < (m ? 900 : 1600); i++) {
      const x = r() * W, y = r() * winBot, s = (1 + Math.pow(r(), 3) * 5) * u;
      rg.fillStyle = 'rgba(4,6,14,0.35)';
      rg.beginPath(); rg.ellipse(x, y, s, s * 1.15, 0, 0, Math.PI * 2); rg.fill();
      rg.strokeStyle = rgba([180, 196, 236], 0.18 + r() * 0.25); rg.lineWidth = 0.7 * u;
      rg.beginPath(); rg.arc(x, y, s, Math.PI * 0.9, Math.PI * 1.6); rg.stroke();
      rg.fillStyle = rgba([220, 230, 255], 0.35); rg.fillRect(x - s * 0.3, y - s * 0.45, 0.8 * u, 0.8 * u);
      if (r() < 0.06) {
        const l = (30 + r() * 140) * u;
        const gr = rg.createLinearGradient(x, y, x, y + l);
        gr.addColorStop(0, 'rgba(170,186,226,0.22)'); gr.addColorStop(1, 'rgba(170,186,226,0)');
        rg.strokeStyle = gr; rg.lineWidth = s * 0.7; rg.beginPath(); rg.moveTo(x, y); rg.bezierCurveTo(x + 2 * u, y + l * 0.4, x - 2 * u, y + l * 0.7, x + u, y + l); rg.stroke();
      }
    }
    o.drawImage(rain, 0, 0);
    // window frame and bridge interior
    o.fillStyle = 'rgb(5,6,10)';
    const mull = m ? [W * 0.5] : [W * 0.33, W * 0.66];
    for (const x of mull) o.fillRect(x - 12 * u, 0, 24 * u, winBot);
    o.fillStyle = P.vgrad(o, 0, winBot - 30 * u, 0, winBot + 40 * u, [[0, [5, 6, 10]], [1, [3, 3, 6]]]);
    o.fillRect(0, winBot - 22 * u, W, H - winBot + 22 * u);
    o.strokeStyle = 'rgba(150,170,220,0.12)'; o.lineWidth = 1.2 * u;
    o.beginPath(); o.moveTo(0, winBot - 22 * u); o.lineTo(W, winBot - 22 * u); o.stroke();
    // the desk: dark wood, a warm pool from the lamp
    const deskY = m ? H * 0.56 : H * 0.66;
    o.fillStyle = P.vgrad(o, 0, deskY, 0, H, [[0, [20, 14, 12]], [1, [8, 6, 6]]]);
    o.beginPath(); o.moveTo(0, deskY); o.lineTo(W, deskY); o.lineTo(W, H); o.lineTo(0, H); o.closePath(); o.fill();
    const N = P.noise(107);
    const grain = P.field(W, H - deskY, { seed: 109, res: 2, fn: (x, y, N2) => { const v = N2.fbm(x * 0.0015 / u, y * 0.05 / u, 4); return [60, 40, 28, 0.12 + 0.12 * v]; } });
    o.save(); o.globalCompositeOperation = 'overlay'; o.drawImage(grain, 0, deskY); o.restore();
    o.strokeStyle = 'rgba(255,176,74,0.25)'; o.lineWidth = 1.2 * u;
    o.beginPath(); o.moveTo(0, deskY + 1); o.lineTo(W, deskY + 1); o.stroke();

    // ---- the engine-order telegraph
    const tx = m ? W * 0.66 : W * 0.735, ty = m ? H * 0.22 : H * 0.42, TR = m ? W * 0.22 : H * 0.235;
    // pedestal
    o.fillStyle = P.vgrad(o, tx - TR * 0.25, 0, tx + TR * 0.25, 0, [[0, [120, 96, 60]], [0.2, [60, 44, 26]], [0.6, [30, 22, 14]], [1, [150, 100, 50]]]);
    o.beginPath(); o.moveTo(tx - TR * 0.2, ty + TR * 0.9); o.lineTo(tx + TR * 0.2, ty + TR * 0.9); o.lineTo(tx + TR * 0.32, H); o.lineTo(tx - TR * 0.32, H); o.closePath(); o.fill();
    for (const k of [0.95, 1.25, 1.7]) {
      const y = ty + TR * k;
      if (y > H) continue;
      o.fillStyle = 'rgb(70,52,30)'; o.fillRect(tx - TR * 0.28, y, TR * 0.56, 8 * u);
      o.fillStyle = 'rgba(255,200,130,0.35)'; o.fillRect(tx - TR * 0.28, y, TR * 0.56, 1.5 * u);
    }
    // drum (brass body)
    const drum = o.createRadialGradient(tx - TR * 0.4, ty - TR * 0.4, TR * 0.1, tx, ty, TR * 1.1);
    drum.addColorStop(0, 'rgb(190,160,110)'); drum.addColorStop(0.35, 'rgb(96,72,40)'); drum.addColorStop(0.8, 'rgb(36,26,16)'); drum.addColorStop(1, 'rgb(150,96,48)');
    o.fillStyle = drum; o.beginPath(); o.arc(tx, ty, TR, 0, Math.PI * 2); o.fill();
    // moonlight on the rim
    o.strokeStyle = 'rgba(200,214,250,0.45)'; o.lineWidth = 3 * u; o.beginPath(); o.arc(tx, ty, TR - 2 * u, Math.PI * 1.05, Math.PI * 1.55); o.stroke();
    o.strokeStyle = 'rgba(255,176,74,0.55)'; o.lineWidth = 2 * u; o.beginPath(); o.arc(tx, ty, TR - 2 * u, -0.2, 0.9); o.stroke();
    // bezel rings
    for (const [k, c] of [[0.86, 'rgb(46,34,20)'], [0.8, 'rgb(150,116,70)'], [0.76, 'rgb(40,28,16)']]) { o.fillStyle = c; o.beginPath(); o.arc(tx, ty, TR * k, 0, Math.PI * 2); o.fill(); }
    // glowing blank dial
    const dial = o.createRadialGradient(tx, ty + TR * 0.1, TR * 0.05, tx, ty, TR * 0.74);
    dial.addColorStop(0, 'rgb(222,186,128)'); dial.addColorStop(0.5, 'rgb(176,128,70)'); dial.addColorStop(0.88, 'rgb(96,62,30)'); dial.addColorStop(1, 'rgb(50,32,16)');
    o.fillStyle = dial; o.beginPath(); o.arc(tx, ty, TR * 0.74, 0, Math.PI * 2); o.fill();
    // three blank sectors across the top arc (Website / App / Both live in HTML)
    o.strokeStyle = 'rgba(70,44,20,0.5)'; o.lineWidth = 1.5 * u;
    const secA = [-Math.PI * 0.86, -Math.PI * 0.62, -Math.PI * 0.38, -Math.PI * 0.14];
    for (const a of secA) { o.beginPath(); o.moveTo(tx + Math.cos(a) * TR * 0.3, ty + Math.sin(a) * TR * 0.3); o.lineTo(tx + Math.cos(a) * TR * 0.72, ty + Math.sin(a) * TR * 0.72); o.stroke(); }
    o.beginPath(); o.arc(tx, ty, TR * 0.3, Math.PI, Math.PI * 2); o.stroke();
    o.beginPath(); o.arc(tx, ty, TR * 0.66, -Math.PI * 0.9, -Math.PI * 0.1); o.stroke();
    // glass sheen
    o.fillStyle = 'rgba(255,255,255,0.08)'; o.beginPath(); o.ellipse(tx - TR * 0.25, ty - TR * 0.35, TR * 0.38, TR * 0.16, -0.5, 0, Math.PI * 2); o.fill();
    // hub
    o.fillStyle = 'rgb(40,28,16)'; o.beginPath(); o.arc(tx, ty, TR * 0.09, 0, Math.PI * 2); o.fill();
    o.strokeStyle = 'rgba(255,200,130,0.6)'; o.lineWidth = 1.5 * u; o.beginPath(); o.arc(tx, ty, TR * 0.09, Math.PI, Math.PI * 1.7); o.stroke();
    // bloom from the dial
    const dl = P.canvas(W, H), dg = dl.getContext('2d');
    P.radial(dg, tx, ty, TR * 0.6, [[0, pal.amber, 0.35], [1, pal.amber, 0]], 'lighter');
    P.bloom(o, dl, u, [[30, 0.5], [120, 0.35]]);

    // ---- the logbook, open on the desk
    const bx = m ? W * 0.5 : W * 0.37, by = m ? H * 0.79 : H * 0.84;
    const bw = m ? W * 0.8 : W * 0.4, bh = m ? H * 0.28 : H * 0.3;
    const persp = 0.1;
    const page = (side) => {
      // a slightly curled page in mild perspective: near edge wider than far edge
      const x0 = bx + (side < 0 ? -bw / 2 : 0), x1 = bx + (side < 0 ? 0 : bw / 2);
      const yT = by - bh / 2, yB = by + bh / 2;
      const inset = bw * persp * 0.5;
      const pts = side < 0
        ? [[x0 + inset, yT], [x1, yT + bh * 0.02], [x1, yB], [x0 - inset * 0.2, yB - bh * 0.02]]
        : [[x0, yT + bh * 0.02], [x1 - inset, yT], [x1 + inset * 0.2, yB - bh * 0.02], [x0, yB]];
      return pts;
    };
    // shadow + cover
    o.save(); o.filter = `blur(${18 * u}px)`; o.fillStyle = 'rgba(0,0,0,0.7)';
    o.fillRect(bx - bw * 0.52, by - bh * 0.46, bw * 1.04, bh * 1.02); o.restore();
    o.fillStyle = 'rgb(40,20,14)';
    P.path(o, [[bx - bw * 0.5 + bw * persp * 0.45, by - bh * 0.52], [bx + bw * 0.5 - bw * persp * 0.45, by - bh * 0.52], [bx + bw * 0.52, by + bh * 0.52], [bx - bw * 0.52, by + bh * 0.52]]); o.fill();
    const pages = [page(-1), page(1)];
    for (const [i, pts] of pages.entries()) {
      // stacked page edges
      for (let k = 4; k >= 1; k--) {
        P.path(o, pts.map((p) => [p[0], p[1] + k * 1.6 * u]));
        o.fillStyle = `rgb(${150 - k * 12},${130 - k * 12},${100 - k * 12})`; o.fill();
      }
      P.path(o, pts);
      const gr = o.createLinearGradient(pts[0][0], 0, pts[1][0], 0);
      if (i === 0) { gr.addColorStop(0, 'rgb(96,82,64)'); gr.addColorStop(0.8, 'rgb(150,132,104)'); gr.addColorStop(1, 'rgb(104,88,66)'); }
      else { gr.addColorStop(0, 'rgb(104,88,66)'); gr.addColorStop(0.15, 'rgb(152,134,106)'); gr.addColorStop(1, 'rgb(92,78,60)'); }
      o.fillStyle = gr; o.fill();
      const vg = o.createLinearGradient(0, pts[0][1], 0, pts[3][1]);
      vg.addColorStop(0, 'rgba(0,0,0,0.35)'); vg.addColorStop(0.5, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.4)');
      o.fillStyle = vg; o.fill();
      o.fillStyle = 'rgba(0,0,0,0)';
      o.fillStyle = gr; o.fill();
      // ruled lines
      o.save(); o.clip();
      o.strokeStyle = 'rgba(90,100,140,0.16)'; o.lineWidth = 1 * u;
      for (let k = 1; k < 16; k++) { const y = lerp(pts[0][1], pts[3][1], k / 16); o.beginPath(); o.moveTo(Math.min(pts[0][0], pts[3][0]), y); o.lineTo(Math.max(pts[1][0], pts[2][0]), y); o.stroke(); }
      o.strokeStyle = 'rgba(160,60,40,0.18)';
      const mx = i === 0 ? lerp(pts[0][0], pts[1][0], 0.12) : lerp(pts[0][0], pts[1][0], 0.1);
      o.beginPath(); o.moveTo(mx, pts[0][1]); o.lineTo(mx, pts[3][1]); o.stroke();
      o.restore();
    }
    // spine
    o.fillStyle = 'rgba(60,40,24,0.5)'; o.fillRect(bx - 2 * u, by - bh / 2, 4 * u, bh);
    // the lamp and its pool, falling across the pages
    const lx = m ? W * 0.16 : W * 0.155, ly = m ? H * 0.62 : H * 0.74;
    const lu = u * (m ? 1.6 : 2.2);
    o.fillStyle = 'rgb(16,12,10)';
    o.beginPath(); o.moveTo(lx - 30 * lu, ly + 70 * lu); o.lineTo(lx + 30 * lu, ly + 70 * lu); o.lineTo(lx + 22 * lu, ly + 60 * lu); o.lineTo(lx - 22 * lu, ly + 60 * lu); o.closePath(); o.fill();
    o.strokeStyle = 'rgb(20,14,10)'; o.lineWidth = 6 * lu; o.lineCap = 'round';
    o.beginPath(); o.moveTo(lx, ly + 62 * lu); o.quadraticCurveTo(lx - 10 * lu, ly - 40 * lu, lx + 40 * lu, ly - 60 * lu); o.stroke();
    o.fillStyle = 'rgb(26,18,12)';
    o.beginPath(); o.moveTo(lx + 20 * lu, ly - 74 * lu); o.lineTo(lx + 70 * lu, ly - 64 * lu); o.lineTo(lx + 82 * lu, ly - 30 * lu); o.lineTo(lx + 22 * lu, ly - 40 * lu); o.closePath(); o.fill();
    const lampLight = P.canvas(W, H), ll = lampLight.getContext('2d');
    P.radial(ll, lx + 52 * lu, ly - 36 * lu, 14 * lu, [[0, pal.core, 1], [1, pal.amber, 0]], 'lighter', 1.6, 0.6);
    o.drawImage(lampLight, 0, 0);
    P.bloom(o, lampLight, u, [[6, 0.8], [24, 0.5], [80, 0.35]]);
    P.radial(o, bx - bw * 0.1, by - bh * 0.15, bw * 0.75, [[0, pal.amber, 0.22], [0.5, pal.ember, 0.08], [1, pal.ember, 0]], 'lighter', 1, 0.7);
    // vignette into the room
    o.fillStyle = P.vgrad(o, 0, H * 0.9, 0, H, [[0, [0, 0, 0], 0], [1, [0, 0, 0], 0.5]]); o.fillRect(0, H * 0.9, W, H * 0.1);
    // H2 zone
    if (!m) P.radial(o, W * 0.15, H * 0.3, W * 0.3, [[0, [2, 3, 10], 0.65], [1, [2, 3, 10], 0]], 'source-over', 1, 0.8);
    P.dither(o, W, H);
    const pg = (pts) => pts.map((p) => [+(p[0] / W).toFixed(4), +(p[1] / H).toFixed(4)]);
    return {
      'contact-desk': out,
      __meta: { dial: { x: tx / W, y: ty / H, r: TR / W, rh: TR / H, sectors: secA }, pages: { left: pg(pages[0]), right: pg(pages[1]) } },
    };
  };
})();
