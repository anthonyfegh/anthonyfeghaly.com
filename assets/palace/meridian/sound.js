// The sound of the place: plucked strings, small bells, wood on stone, and the
// weather. All of it is made here, when it's needed. Day plays a little higher
// than Night, so you can hear whose turn it is without looking.
const A = 220,
  // One scale for everything, so that whatever sounds together fits together.
  scale = [0, 2, 4, 7, 9],
  note = (n) => A * 2 ** ((scale[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12),
  volume = 1.25;

export function createSound() {
  let ctx,
    out,
    hall,
    noise,
    sea,
    on = false,
    here = false;
  const last = {};

  function open() {
    if (ctx) return ctx.state === 'suspended' ? void ctx.resume() : undefined;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio();
    const press = ctx.createDynamicsCompressor();
    press.threshold.value = -18;
    press.ratio.value = 4;
    out = ctx.createGain();
    out.gain.value = on ? volume : 0;
    out.connect(press).connect(ctx.destination);
    // A courtyard by the water: noise that dies away.
    const n = Math.floor(ctx.sampleRate * 2.2),
      room = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = room.getChannelData(ch);
      let low = 0;
      for (let i = 0; i < n; i++) d[i] = low += ((Math.random() * 2 - 1) * (1 - i / n) ** 3.6 - low) * 0.55;
    }
    hall = ctx.createConvolver();
    hall.buffer = room;
    const wet = ctx.createGain();
    wet.gain.value = 0.3;
    hall.connect(wet).connect(out);
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    waves();
  }
  // The sea, very quietly, in two slow swells that never quite meet.
  function waves() {
    sea = ctx.createGain();
    sea.gain.value = here ? 1 : 0;
    sea.connect(out);
    for (const [cut, slow, gain] of [[420, 0.09, 0.011], [900, 0.061, 0.006]]) {
      const s = ctx.createBufferSource(),
        l = ctx.createBiquadFilter(),
        g = ctx.createGain(),
        o = ctx.createOscillator(),
        q = ctx.createGain();
      s.buffer = noise;
      s.loop = true;
      l.type = 'lowpass';
      l.frequency.value = cut;
      g.gain.value = gain;
      o.frequency.value = slow;
      q.gain.value = gain * 0.8;
      o.connect(q).connect(g.gain);
      s.connect(l).connect(g).connect(sea);
      s.start();
      o.start();
    }
  }

  function envelope(at, attack, length, gain, wet) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain, at + attack);
    g.gain.exponentialRampToValueAtTime(gain * 0.01, at + length);
    g.gain.linearRampToValueAtTime(0, at + length + 0.03);
    g.connect(out);
    if (wet) {
      const w = ctx.createGain();
      w.gain.value = wet;
      g.connect(w).connect(hall);
    }
    return g;
  }
  function tone(f, { to = f, at = 0, length = 0.3, gain = 0.1, type = 'sine', attack = 0.004, wet = 1, cut } = {}) {
    const t = ctx.currentTime + at,
      o = ctx.createOscillator(),
      g = envelope(t, attack, length, gain, wet);
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + length);
    if (cut) {
      const l = ctx.createBiquadFilter();
      l.type = 'lowpass';
      l.frequency.setValueAtTime(cut, t);
      l.frequency.exponentialRampToValueAtTime(Math.max(120, cut * 0.22), t + length);
      o.connect(l).connect(g);
    } else o.connect(g);
    o.start(t);
    o.stop(t + length + 0.05);
  }
  function air(f, { to = f, at = 0, length = 0.12, gain = 0.1, q = 1, type = 'bandpass', attack = 0.004, wet = 0.4 } = {}) {
    const t = ctx.currentTime + at,
      s = ctx.createBufferSource(),
      l = ctx.createBiquadFilter();
    s.buffer = noise;
    s.loop = true;
    l.type = type;
    l.Q.value = q;
    l.frequency.setValueAtTime(f, t);
    if (to !== f) l.frequency.exponentialRampToValueAtTime(to, t + length);
    s.connect(l).connect(envelope(t, attack, length, gain, wet));
    s.start(t, Math.random() * 2);
    s.stop(t + length + 0.05);
  }
  // A string, a bell, a block of wood on stone, and a drum.
  const pluck = (n, { at = 0, gain = 0.11, length = 0.9 } = {}) => {
      tone(note(n), { at, gain, length, type: 'triangle', cut: 3200 });
      tone(note(n) * 2, { at, gain: gain * 0.22, length: length * 0.4 });
    },
    bell = (n, { at = 0, gain = 0.06, length = 1.8 } = {}) => {
      for (const [k, g, l] of [[1, 1, 1], [2.756, 0.4, 0.55], [5.404, 0.16, 0.3]]) tone(note(n) * k, { at, gain: gain * g, length: length * l, wet: 1.4 });
    },
    tock = (f = 520, { at = 0, gain = 0.2 } = {}) => {
      tone(f, { at, to: f * 0.82, length: 0.07, gain, type: 'triangle', wet: 0.5 });
      air(1800, { at, length: 0.022, gain: gain * 0.7, q: 1.4 });
    },
    drum = (f = 92, { at = 0, gain = 0.3, length = 0.28 } = {}) => {
      tone(f * 1.7, { at, to: f, length, gain, wet: 0.7 });
      air(300, { at, length: 0.05, gain: gain * 0.4, type: 'lowpass' });
    },
    run = (list, step, play, more = {}) => list.forEach((n, i) => n != null && play(n, { ...more, at: (more.at || 0) + i * step }));

  const skies = {
    eclipse: () => (tone(55, { length: 1.8, gain: 0.16, attack: 0.5, type: 'sawtooth', cut: 420 }), run([14, 12, 9], 0.24, bell, { gain: 0.03 })),
    noon: () => run([10, 12, 14, 15, 17], 0.07, bell, { gain: 0.04 }),
    meteors() {
      for (let i = 0; i < 7; i++) {
        const at = 0.1 + i * 0.15 + Math.random() * 0.05;
        air(2600, { at, to: 320, length: 0.34, gain: 0.1, q: 1.6, attack: 0.05 });
        drum(60 + Math.random() * 30, { at: at + 0.3, gain: 0.2 });
      }
    },
    lightning() {
      air(5200, { at: 0.12, to: 900, length: 0.16, gain: 0.34, type: 'highpass' });
      air(700, { at: 0.16, to: 70, length: 1.5, gain: 0.4, type: 'lowpass', attack: 0.02, wet: 1 });
    },
    lion: () => (tone(98, { to: 66, length: 1.1, gain: 0.2, type: 'sawtooth', cut: 620, attack: 0.16 }), run([0, 2, 4, 7, 9, 12], 0.09, pluck, { gain: 0.05, at: 0.2 })),
    hail() {
      for (let i = 0; i < 46; i++) tone(1500 + Math.random() * 2600, { at: Math.random() * 1.1, length: 0.05, gain: 0.018 + Math.random() * 0.02, type: 'triangle' });
    },
    dusk: () => run([12, 10, 9, 7, 5, 2], 0.16, pluck, { gain: 0.08, length: 1.3 }),
    storm() {
      air(500, { to: 1300, length: 1.4, gain: 0.26, attack: 0.5, q: 0.6 });
      air(4200, { length: 1.4, gain: 0.05, attack: 0.3, type: 'highpass' });
      drum(48, { at: 0.55, gain: 0.34, length: 0.9 });
    },
    aurora: () => [0, 2, 4, 7, 10].forEach((n, i) => tone(note(n + 5), { at: i * 0.12, length: 1.7, gain: 0.032, attack: 0.5, wet: 1.6 })),
    wish: () => run([22, 21, 20, 19, 17, 16, 15, 14, 12, 11, 10], 0.055, bell, { gain: 0.022, length: 1 })
  };
  const sounds = {
    hover: () => air(3800, { length: 0.02, gain: 0.05, q: 3, wet: 0 }),
    pick: () => pluck(10, { gain: 0.06, length: 0.35 }),
    press: () => pluck(8, { gain: 0.07, length: 0.4 }),
    no: () => (tone(note(2), { length: 0.12, gain: 0.07, type: 'triangle' }), tone(note(1), { at: 0.1, length: 0.2, gain: 0.07, type: 'triangle' })),
    card: () => air(1500, { to: 3600, length: 0.15, gain: 0.13, q: 0.7, attack: 0.04 }),
    flip: () => (air(2900, { length: 0.05, gain: 0.16, q: 1.6 }), air(2000, { at: 0.06, length: 0.06, gain: 0.11, q: 1.6 })),
    stand: (p) => (tock(p ? 330 : 440), pluck(p ? 3 : 5, { gain: 0.05 })),
    letter: (p) => (tock(p ? 620 : 760, { gain: 0.12 }), bell(p ? 10 : 12, { gain: 0.03, length: 0.8 })),
    use: (p) => run(p ? [2, 5] : [5, 8], 0.06, pluck, { gain: 0.08 }),
    beam: (p) => tone(p ? 660 : 880, { to: p ? 1500 : 2000, length: 0.2, gain: 0.05, type: 'triangle' }),
    hit: () => (drum(96, { gain: 0.36, length: 0.2 }), air(2400, { to: 700, length: 0.12, gain: 0.22 })),
    crack() {
      for (let i = 0; i < 6; i++) air(1700 + Math.random() * 2600, { at: 0.02 + Math.random() * 0.13, length: 0.02, gain: 0.13, q: 2.4 });
    },
    shatter() {
      drum(80, { gain: 0.36, length: 0.26 });
      for (let i = 0; i < 15; i++) tone(1200 + Math.random() * 2600, { at: 0.03 + Math.random() * 0.3, length: 0.09, gain: 0.03, type: 'triangle' });
      air(3200, { to: 1100, length: 0.4, gain: 0.16 });
    },
    fall() {
      drum(46, { gain: 0.6, length: 1.1 });
      air(420, { to: 90, length: 1.3, gain: 0.44, type: 'lowpass', wet: 1 });
      for (let i = 0; i < 12; i++) tock(170 + Math.random() * 240, { at: 0.12 + i * 0.06 + Math.random() * 0.04, gain: 0.13 - i * 0.008 });
      run([4, 2, 0], 0.26, bell, { at: 0.3, gain: 0.05, length: 2.4 });
    },
    heal: () => run([10, 12, 14], 0.08, bell, { gain: 0.036, length: 1.1 }),
    rebuild: () => run([0, 2, 5, 7, 10], 0.09, pluck, { gain: 0.09 }),
    light: () => bell(17, { gain: 0.036, length: 0.9 }),
    supply: () => run([12, 14, 15], 0.09, bell, { gain: 0.026, length: 0.7 }),
    lantern: () => (air(1100, { to: 2600, length: 0.18, gain: 0.08, attack: 0.05 }), bell(9, { at: 0.08, gain: 0.04 })),
    // The clock on the tower.
    turn: (p) => run(p ? [5, 2] : [2, 5], 0.2, bell, { gain: 0.075, length: 2 }),
    cheer: () => run([1, null, 1, 1, null, 1], 0.075, (_, m) => drum(150, { ...m, gain: 0.17, length: 0.1 })),
    parade() {
      for (let i = 0; i < 8; i++) drum(i % 4 ? 170 : 110, { at: i * 0.11, gain: i % 4 ? 0.14 : 0.27, length: 0.12 });
      run([5, 7, 9, 10], 0.22, (n, m) => tone(note(n), { ...m, length: 0.4, gain: 0.055, type: 'sawtooth', cut: 2100 }));
    },
    move: () => run([9, 10], 0.08, pluck, { gain: 0.05 }),
    shuffle() {
      for (let i = 0; i < 18; i++) air(2100 + Math.random() * 1200, { at: i * 0.028, length: 0.022, gain: 0.08, q: 1.6 });
    },
    sky: (id) => skies[id] && skies[id](),
    open: () => run([0, 5, 7, 9, 12], 0.12, pluck, { gain: 0.07, length: 1.5 }),
    win: () => (run([5, 7, 9, 10, 12, 14, 15], 0.13, pluck, { gain: 0.11, length: 1.4 }), run([0, null, null, 5, null, null, 10], 0.13, bell, { gain: 0.07 })),
    lose: () => run([7, 5, 4, 2, 0], 0.3, pluck, { gain: 0.09, length: 1.6 })
  };

  function play(name, more) {
    if (!on || !ctx || ctx.state !== 'running' || !sounds[name]) return;
    // Two of the same at the same moment only sound like one that's too loud.
    if (ctx.currentTime - (last[name] ?? -1) < 0.05) return;
    last[name] = ctx.currentTime;
    sounds[name](more);
  }
  return {
    play,
    get on() {
      return on;
    },
    set(want) {
      on = want;
      if (on) open();
      if (out) out.gain.setTargetAtTime(on ? volume : 0, ctx.currentTime, 0.03);
    },
    // The water can only be heard while you're there.
    arrive(is) {
      here = is;
      if (sea) sea.gain.setTargetAtTime(is ? 1 : 0, ctx.currentTime, 0.6);
    },
    wake: () => on && open(),
    hush: () => ctx && ctx.state === 'running' && ctx.suspend()
  };
}
