/**
 * The film's sound, synthesised in the browser with Web Audio: there are no
 * sound files to download.
 *
 * - A bed that plays whenever sound is on: deep sea, distant wind and a soft
 *   drone in open fifths.
 * - One layer per scene, crossfaded over 1.5s when the scene changes: the
 *   Ring's low glass tone, the water under the passage, running water in the
 *   drowned city, the lens's glass hum, water in the locks, rain on the
 *   signal desk window, a light tone at dawn, and fog wind for the 404.
 * - Short cues for interactions: a drop on the water, the Ring's panes, the
 *   wave between districts, a lens facet, a lock gate, the lever.
 *
 * The master volume never goes above 35%. `createSound` builds everything on
 * any audio context (also an OfflineAudioContext, to measure levels).
 */

export const MAX_VOLUME = 0.35;
export const FADE = 1.5;

export type SoundScene =
  | "hero"
  | "passage"
  | "websites"
  | "apps"
  | "process"
  | "start"
  | "contact"
  | "fog";

export type Cue = "drop" | "panes" | "settle" | "wave" | "facet" | "gate" | "lever" | "foghorn";

type Ctx = BaseAudioContext;
type Built = { stop: () => void; params?: Record<string, AudioParam> };

/* ---------- Buffers ---------- */

/** Noise that loops without a seam: the end is crossfaded into the start. */
function noise(c: Ctx, kind: "white" | "pink" | "brown", seconds: number): AudioBuffer {
  const len = Math.floor(c.sampleRate * seconds);
  const tail = Math.floor(c.sampleRate * 0.25);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const g = new Float32Array(len + tail);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < g.length; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === "white") g[i] = w * 0.5;
      else if (kind === "pink") {
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856;
        b4 = 0.55 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.016898;
        g[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      } else {
        last = (last + 0.02 * w) / 1.02;
        g[i] = last * 3.5;
      }
    }
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = g[i];
    for (let i = 0; i < tail; i++) {
      const k = i / tail;
      d[i] = g[i] * k + g[len + i] * (1 - k);
    }
  }
  return buf;
}

/** A slow, uneven wobble in -1..1 (smoothed random points), for modulation
 *  that does not sound like a sine LFO. Loops seamlessly. */
function wobble(c: Ctx, pointsPerSecond: number, seconds: number): AudioBuffer {
  const rate = 3000; // the lowest rate an audio buffer may have
  const len = Math.floor(rate * seconds);
  const buf = c.createBuffer(1, len, rate);
  const n = Math.max(3, Math.round(seconds * pointsPerSecond));
  const pts = Array.from({ length: n }, () => Math.random() * 2 - 1);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const x = (i / len) * n;
    const a = Math.floor(x);
    const t = x - a;
    const s = (1 - Math.cos(t * Math.PI)) / 2;
    d[i] = pts[a % n] * (1 - s) + pts[(a + 1) % n] * s;
  }
  return buf;
}

/** Rain on a window pane: many tiny drops, baked into a loop. */
function rain(c: Ctx, seconds: number): AudioBuffer {
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    const drops = Math.round(seconds * 55);
    for (let k = 0; k < drops; k++) {
      const at = Math.floor(Math.random() * len);
      const amp = 0.04 + Math.random() ** 3 * 0.35;
      const decay = c.sampleRate * (0.002 + Math.random() * 0.006);
      let lp = 0;
      const tone = 0.25 + Math.random() * 0.5;
      for (let i = 0; i < decay * 6; i++) {
        const w = (Math.random() * 2 - 1) * amp * Math.exp(-i / decay);
        lp += (w - lp) * tone;
        d[(at + i) % len] += lp;
      }
    }
  }
  return buf;
}

/** A hall made of decaying noise, darker as it fades. */
function hall(c: Ctx, seconds: number): AudioBuffer {
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / c.sampleRate;
      const k = 0.55 - 0.5 * (t / seconds);
      lp += ((Math.random() * 2 - 1) - lp) * k;
      d[i] = lp * Math.exp(-t / (seconds / 4.2)) * 0.6;
    }
  }
  return buf;
}

/* ---------- The sound ---------- */

export type Sound = ReturnType<typeof createSound>;

/**
 * Builds the bed and gets the scene layers ready on `c`, mixed into `dest`.
 * The caller owns the master volume (dest).
 */
export function createSound(c: Ctx, dest: AudioNode, opts: { live?: boolean } = {}) {
  const live = opts.live ?? true;
  const B = {
    white: noise(c, "white", 5.3),
    pink: noise(c, "pink", 6.1),
    brown: noise(c, "brown", 7.7),
    slow: wobble(c, 0.35, 41),
    mid: wobble(c, 2.2, 17),
    fast: wobble(c, 11, 7),
    rain: rain(c, 6.7),
  };

  // Everything passes a gentle limiter, so stacked layers and cues never clip.
  const limiter = c.createDynamicsCompressor();
  limiter.threshold.value = -14;
  limiter.knee.value = 10;
  limiter.ratio.value = 5;
  limiter.attack.value = 0.01;
  limiter.release.value = 0.4;
  limiter.connect(dest);
  const bus = c.createGain();
  bus.connect(limiter);

  const verb = c.createConvolver();
  verb.buffer = hall(c, 4.2);
  const verbIn = c.createGain();
  verbIn.gain.value = 0.55;
  verbIn.connect(verb).connect(bus);

  /* helpers */
  const src = (b: AudioBuffer, rate = 1) => {
    const s = c.createBufferSource();
    s.buffer = b;
    s.loop = true;
    s.playbackRate.value = rate;
    s.start(c.currentTime, Math.random() * b.duration);
    return s;
  };
  const filter = (type: BiquadFilterType, freq: number, q = 0.7) => {
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
  };
  const gain = (v: number) => {
    const g = c.createGain();
    g.gain.value = v;
    return g;
  };
  /** Modulate `param` by a wobble buffer: param = base + depth * wobble. */
  const mod = (b: AudioBuffer, depth: number, param: AudioParam, rate = 1) => {
    const s = src(b, rate);
    const g = gain(depth);
    s.connect(g).connect(param);
    return s;
  };
  const osc = (type: OscillatorType, freq: number) => {
    const o = c.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    o.start(c.currentTime);
    return o;
  };
  const send = (node: AudioNode, amount: number) => {
    const g = gain(amount);
    node.connect(g).connect(verbIn);
  };
  const stopAll = (nodes: AudioScheduledSourceNode[]) => () =>
    nodes.forEach((n) => {
      try {
        n.stop();
      } catch {
        /* already stopped */
      }
    });

  /* The bed: deep sea, distant wind, a soft drone. */
  const bedOut = gain(1);
  bedOut.connect(bus);
  const bedNodes: AudioScheduledSourceNode[] = [];
  {
    // Deep sea: low-passed brown noise with slow, uneven swells.
    const s = src(B.brown);
    const f = filter("lowpass", 420, 0.3);
    const g = gain(0.7);
    s.connect(f).connect(g).connect(bedOut);
    bedNodes.push(s, mod(B.slow, 0.26, g.gain), mod(B.slow, 120, f.frequency, 1.37));
    // The wash at the top of each swell.
    const w = src(B.pink);
    const wf = filter("bandpass", 620, 0.5);
    const wg = gain(0.03);
    w.connect(wf).connect(wg).connect(bedOut);
    bedNodes.push(w, mod(B.slow, 0.028, wg.gain, 1.11));
    send(wg, 0.4);
    // Wind: a narrow band of pink noise that wanders far off.
    const n = src(B.pink, 0.97);
    const nf = filter("bandpass", 430, 1.4);
    const ng = gain(0.022);
    const pan = c.createStereoPanner();
    n.connect(nf).connect(ng).connect(pan).connect(bedOut);
    bedNodes.push(n, mod(B.slow, 200, nf.frequency, 0.83), mod(B.slow, 0.016, ng.gain, 0.61), mod(B.slow, 0.6, pan.pan, 0.47));
    send(ng, 0.6);
    // Drone: open fifths, low and slow, breathing.
    const df = filter("lowpass", 480, 0.5);
    const dg = gain(0.8);
    df.connect(dg).connect(bedOut);
    send(dg, 0.35);
    bedNodes.push(mod(B.slow, 0.22, dg.gain, 0.53));
    (
      [
        ["sine", 55, 0.1],
        ["sine", 82.41, 0.065],
        ["triangle", 110.25, 0.03],
        ["sine", 164.6, 0.014],
      ] as const
    ).forEach(([type, fr, v], i) => {
      const o = osc(type, fr);
      const g = gain(v);
      o.connect(g).connect(df);
      bedNodes.push(o, mod(B.slow, v * 0.35, g.gain, 0.7 + i * 0.23), mod(B.slow, fr * 0.002, o.frequency, 0.5 + i * 0.31));
    });
  }

  /* Scene layers, built when first needed and torn down after fading out. */
  const builders: Record<SoundScene, (out: GainNode) => Built> = {
    // The Ring: a low glass tone with a slow beat.
    hero(out) {
      const nodes: AudioScheduledSourceNode[] = [];
      [
        [146.83, 0.035],
        [147.1, 0.03],
        [293.66, 0.016],
        [440.4, 0.006],
      ].forEach(([fr, v]) => {
        const o = osc("sine", fr);
        const g = gain(v);
        o.connect(g).connect(out);
        nodes.push(o, mod(B.slow, v * 0.5, g.gain, 1.7));
      });
      send(out, 0.7);
      return { stop: stopAll(nodes) };
    },
    // Below the surface: a muffled rumble and the odd bubble.
    passage(out) {
      const s = src(B.brown, 0.8);
      const f = filter("lowpass", 170, 0.6);
      const g = gain(0.5);
      s.connect(f).connect(g).connect(out);
      const timer = live ? every(0.5, 1.8, () => bubble(out)) : null;
      return { stop: () => (stopAll([s, mod(B.mid, 0.15, g.gain)])(), timer?.()) };
    },
    // The drowned city: running water, louder while the tide drains.
    websites(out) {
      const flow = gain(0.14);
      flow.connect(out);
      const s = src(B.white);
      const hp = filter("highpass", 420, 0.5);
      const bp = filter("bandpass", 1500, 0.55);
      const flutter = gain(0.55);
      s.connect(hp).connect(bp).connect(flutter).connect(flow);
      const g2 = src(B.brown, 1.2);
      const gf = filter("bandpass", 260, 1.1);
      const gg = gain(0.35);
      g2.connect(gf).connect(gg).connect(flow);
      send(flow, 0.3);
      const nodes = [s, g2, mod(B.fast, 0.4, flutter.gain), mod(B.mid, 0.2, gg.gain), mod(B.slow, 500, bp.frequency, 1.9)];
      return { stop: stopAll(nodes), params: { flow: flow.gain } };
    },
    // The lens: a glass hum, brighter while it turns.
    apps(out) {
      const nodes: AudioScheduledSourceNode[] = [];
      const f0 = 293.66;
      const body = gain(0.8);
      body.connect(out);
      [
        [1, 0.03],
        [2.01, 0.018],
        [3.02, 0.01],
        [4.05, 0.005],
      ].forEach(([k, v], i) => {
        for (const det of [-0.16, 0.16]) {
          const o = osc("sine", f0 * k + det * (i + 1));
          const g = gain(v / 2);
          o.connect(g).connect(body);
          nodes.push(o);
        }
      });
      // Ringing partials that come up as the lens turns.
      const turn = gain(0);
      turn.connect(out);
      [5.4, 7.1].forEach((k) => {
        const o = osc("sine", f0 * k);
        const g = gain(0.008);
        o.connect(g).connect(turn);
        nodes.push(o, mod(B.fast, 0.004, g.gain));
      });
      nodes.push(mod(B.slow, 0.2, body.gain, 1.3));
      send(out, 0.8);
      return { stop: stopAll(nodes), params: { turn: turn.gain } };
    },
    // The locks: water lapping against stone.
    process(out) {
      const s = src(B.brown, 1.1);
      const f = filter("lowpass", 680, 0.5);
      const g = gain(0.38);
      s.connect(f).connect(g).connect(out);
      const w = src(B.pink, 1.05);
      const wf = filter("bandpass", 1100, 1.4);
      const wg = gain(0.035);
      w.connect(wf).connect(wg).connect(out);
      send(out, 0.35);
      const timer = live ? every(1.6, 4.2, () => drip(out)) : null;
      const nodes = [s, w, mod(B.mid, 0.25, g.gain, 0.8), mod(B.mid, 0.03, wg.gain, 0.9)];
      return { stop: () => (stopAll(nodes)(), timer?.()) };
    },
    // The signal desk: rain on the window.
    start(out) {
      const s = src(B.rain);
      const f = filter("bandpass", 3200, 0.45);
      const g = gain(2.4);
      s.connect(f).connect(g).connect(out);
      const h = src(B.white, 1);
      const hf = filter("highpass", 5200, 0.4);
      const hg = gain(0.02);
      h.connect(hf).connect(hg).connect(out);
      send(out, 0.25);
      return { stop: stopAll([s, h, mod(B.mid, 0.5, g.gain)]) };
    },
    // First dawn: a light, open chord.
    contact(out) {
      const nodes: AudioScheduledSourceNode[] = [];
      [
        [220, 0.016],
        [329.63, 0.012],
        [440, 0.008],
        [554.37, 0.005],
        [659.26, 0.003],
      ].forEach(([fr, v], i) => {
        const o = osc(i % 2 ? "triangle" : "sine", fr);
        const g = gain(v);
        o.connect(g).connect(out);
        nodes.push(o, mod(B.slow, v * 0.7, g.gain, 0.9 + i * 0.27));
      });
      send(out, 0.9);
      return { stop: stopAll(nodes) };
    },
    // The 404: thick fog, more wind, a horn far off.
    fog(out) {
      const s = src(B.pink, 0.9);
      const f = filter("bandpass", 380, 1.6);
      const g = gain(0.2);
      s.connect(f).connect(g).connect(out);
      send(out, 0.5);
      const timer = live ? every(22, 34, () => horn(out), 3) : null;
      return { stop: () => (stopAll([s, mod(B.slow, 200, f.frequency, 1.4), mod(B.slow, 0.12, g.gain, 1.2)])(), timer?.()) };
    },
  };

  /** Run `fn` at random intervals between lo and hi seconds (first after `first`). */
  function every(lo: number, hi: number, fn: () => void, first?: number) {
    let id = 0;
    const next = (d?: number) => {
      id = window.setTimeout(() => {
        fn();
        next();
      }, (d ?? lo + Math.random() * (hi - lo)) * 1000);
    };
    next(first);
    return () => window.clearTimeout(id);
  }

  type Layer = { out: GainNode; built: Built; kill: number };
  const layers = new Map<SoundScene, Layer>();
  let current: SoundScene | null = null;

  const ramp = (p: AudioParam, to: number, dur: number) => {
    const t = c.currentTime;
    p.cancelScheduledValues(t);
    p.setValueAtTime(p.value, t);
    p.linearRampToValueAtTime(to, t + dur);
  };

  function scene(id: SoundScene) {
    if (id === current) return;
    current = id;
    for (const [k, l] of layers) {
      if (k === id) continue;
      ramp(l.out.gain, 0, FADE);
      if (live && !l.kill) {
        l.kill = window.setTimeout(() => {
          l.built.stop();
          l.out.disconnect();
          layers.delete(k);
        }, (FADE + 0.5) * 1000);
      }
    }
    let l = layers.get(id);
    if (!l) {
      const out = gain(0);
      out.connect(bus);
      l = { out, built: builders[id](out), kill: 0 };
      layers.set(id, l);
    }
    if (l.kill) {
      window.clearTimeout(l.kill);
      l.kill = 0;
    }
    ramp(l.out.gain, 1, FADE);
  }

  function set(layer: SoundScene, param: string, v: number, dur = 0.8) {
    const p = layers.get(layer)?.built.params?.[param];
    if (p) ramp(p, v, dur);
  }

  /* ---------- Cues ---------- */

  const env = (g: GainNode, at: number, peak: number, attack: number, decay: number) => {
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
  };
  const shot = (b: AudioBuffer, at: number, dur: number) => {
    const s = c.createBufferSource();
    s.buffer = b;
    s.start(at, Math.random() * (b.duration - dur - 0.1), dur);
    return s;
  };
  const tone = (type: OscillatorType, fr: number, at: number, dur: number) => {
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(fr, at);
    o.start(at);
    o.stop(at + dur + 0.05);
    return o;
  };
  const panned = (to: AudioNode, pan: number) => {
    const p = c.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    p.connect(to);
    return p;
  };

  function bubble(to: AudioNode) {
    const at = c.currentTime + 0.02;
    const fr = 280 + Math.random() * 500;
    const o = tone("sine", fr, at, 0.12);
    o.frequency.exponentialRampToValueAtTime(fr * 2.6, at + 0.06);
    const g = gain(0);
    env(g, at, 0.03 + Math.random() * 0.03, 0.005, 0.1);
    o.connect(g).connect(panned(to, Math.random() * 1.2 - 0.6));
    send(g, 0.6);
  }

  function drip(to: AudioNode) {
    const at = c.currentTime + 0.02;
    const fr = 900 + Math.random() * 700;
    const o = tone("sine", fr, at, 0.2);
    o.frequency.exponentialRampToValueAtTime(fr * 1.7, at + 0.03);
    const g = gain(0);
    env(g, at, 0.025, 0.003, 0.16);
    o.connect(g).connect(panned(to, Math.random() * 1.4 - 0.7));
    send(g, 0.9);
  }

  function horn(to: AudioNode) {
    const at = c.currentTime + 0.05;
    const f = filter("lowpass", 420, 0.8);
    const g = gain(0);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.09, at + 0.9);
    g.gain.setValueAtTime(0.09, at + 2.6);
    g.gain.linearRampToValueAtTime(0, at + 4.6);
    f.connect(g).connect(to);
    send(g, 1.2);
    for (const fr of [97.5, 98.3, 195.4]) {
      const o = tone("sawtooth", fr, at, 4.7);
      o.connect(f);
    }
  }

  function cue(name: Cue, o: { pan?: number; i?: number } = {}) {
    const at = c.currentTime + 0.01;
    const pan = o.pan ?? 0;
    switch (name) {
      case "drop": {
        // A stone touching black water: a rising plip and a soft splash.
        const out = panned(bus, pan);
        const fr = 360 + Math.random() * 120;
        const t = tone("sine", fr, at, 0.3);
        t.frequency.exponentialRampToValueAtTime(fr * 2.4, at + 0.07);
        const g = gain(0);
        env(g, at, 0.09, 0.004, 0.22);
        t.connect(g).connect(out);
        send(g, 0.8);
        const n = shot(B.pink, at, 0.6);
        const nf = filter("bandpass", 900, 0.8);
        const ng = gain(0);
        env(ng, at, 0.12, 0.01, 0.45);
        n.connect(nf).connect(ng).connect(out);
        send(ng, 0.6);
        break;
      }
      case "panes":
      case "settle": {
        // Glass: high partials, one after another, into the hall.
        const up = name === "panes";
        const base = up ? [1568, 1760, 2093, 2349, 2637, 3136] : [3136, 2637, 2349, 2093, 1760];
        base.forEach((fr, k) => {
          const when = at + k * (up ? 0.07 : 0.09) + Math.random() * 0.03;
          const t = tone("sine", fr * (1 + (Math.random() - 0.5) * 0.004), when, 2.2);
          const g = gain(0);
          env(g, when, 0.022, 0.006, 1.6 + Math.random());
          t.connect(g).connect(panned(bus, (Math.random() - 0.5) * 1.2));
          send(g, 1.4);
        });
        break;
      }
      case "wave": {
        // Water sweeping across the screen.
        const p = c.createStereoPanner();
        p.pan.setValueAtTime(-0.8 * (pan || 1), at);
        p.pan.linearRampToValueAtTime(0.8 * (pan || 1), at + 1.4);
        p.connect(bus);
        const n = shot(B.white, at, 1.9);
        const f = filter("bandpass", 300, 0.7);
        f.frequency.setValueAtTime(300, at);
        f.frequency.exponentialRampToValueAtTime(2200, at + 0.6);
        f.frequency.exponentialRampToValueAtTime(500, at + 1.7);
        const g = gain(0);
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(0.22, at + 0.5);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 1.8);
        n.connect(f).connect(g).connect(p);
        send(g, 0.5);
        break;
      }
      case "facet": {
        // A small glass bell, its pitch set by the facet.
        const f0 = [587.33, 659.25, 783.99][(o.i ?? 0) % 3];
        [
          [1, 0.045, 2.4],
          [2.76, 0.018, 1.4],
          [5.4, 0.008, 0.8],
        ].forEach(([k, v, d]) => {
          const t = tone("sine", f0 * k, at, d);
          const g = gain(0);
          env(g, at, v, 0.004, d);
          t.connect(g).connect(panned(bus, pan));
          send(g, 1.1);
        });
        break;
      }
      case "gate": {
        // A lock gate: a deep knock, a creak, then water rushing in.
        const k = tone("sine", 72, at, 1.4);
        k.frequency.exponentialRampToValueAtTime(44, at + 0.35);
        const kg = gain(0);
        env(kg, at, 0.32, 0.006, 1.1);
        k.connect(kg).connect(bus);
        const n = shot(B.brown, at, 0.6);
        const nf = filter("lowpass", 380, 0.7);
        const ng = gain(0);
        env(ng, at, 0.4, 0.004, 0.35);
        n.connect(nf).connect(ng).connect(bus);
        send(ng, 0.5);
        const cr = tone("sawtooth", 132, at + 0.12, 0.9);
        cr.frequency.setValueAtTime(132, at + 0.12);
        cr.frequency.linearRampToValueAtTime(118, at + 0.5);
        cr.frequency.linearRampToValueAtTime(141, at + 0.95);
        const cf = filter("bandpass", 950, 7);
        const cg = gain(0);
        env(cg, at + 0.12, 0.03, 0.12, 0.7);
        cr.connect(cf).connect(cg).connect(panned(bus, -0.3));
        send(cg, 0.8);
        const w = shot(B.white, at + 0.5, 2.6);
        const wf = filter("bandpass", 300, 0.6);
        wf.frequency.setValueAtTime(300, at + 0.5);
        wf.frequency.exponentialRampToValueAtTime(1300, at + 1.8);
        const wg = gain(0);
        wg.gain.setValueAtTime(0, at + 0.5);
        wg.gain.linearRampToValueAtTime(0.12, at + 1.3);
        wg.gain.exponentialRampToValueAtTime(0.0001, at + 3.1);
        w.connect(wf).connect(wg).connect(bus);
        send(wg, 0.5);
        break;
      }
      case "lever": {
        // Brass: two clicks of the detent and a low thunk.
        [0, 0.075].forEach((d, k) => {
          const when = at + d;
          const n = shot(B.white, when, 0.05);
          const nf = filter("bandpass", 3400 - k * 900, 2.5);
          const ng = gain(0);
          env(ng, when, k ? 0.32 : 0.55, 0.001, 0.035);
          n.connect(nf).connect(ng).connect(panned(bus, pan));
          const t = tone("sine", 1850 - k * 400, when, 0.12);
          const tg = gain(0);
          env(tg, when, 0.06, 0.001, 0.08);
          t.connect(tg).connect(bus);
          send(tg, 0.5);
        });
        const th = tone("sine", 125, at + 0.075, 0.2);
        th.frequency.exponentialRampToValueAtTime(80, at + 0.2);
        const thg = gain(0);
        env(thg, at + 0.075, 0.22, 0.003, 0.15);
        th.connect(thg).connect(bus);
        break;
      }
      case "foghorn":
        horn(bus);
        break;
    }
  }

  return {
    scene,
    set,
    cue,
    dispose() {
      stopAll(bedNodes)();
      for (const l of layers.values()) {
        window.clearTimeout(l.kill);
        l.built.stop();
      }
      layers.clear();
      bus.disconnect();
    },
  };
}
