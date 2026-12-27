// No samples, permissions or autoplay. Night air, water and a few small
// foreground sounds are synthesized only after the sound button is pressed.
export function soundscape(root, redraw) {
  const button = root.querySelector('.sound-switch');
  const Audio = window.AudioContext || window.webkitAudioContext;
  let ctx,
    bus,
    buffer,
    air,
    waves,
    water,
    pan,
    enabled = false,
    visible = false,
    suspend;
  let nextChirp = 0,
    nextStep = 0,
    nextMix = -Infinity,
    foot = 1,
    nextPurr = 0,
    nextEmber = 0;
  function channel(hz, q = 1) {
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    src.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = q;
    gain.gain.value = 0;
    src.connect(filter);
    filter.connect(gain);
    return { src, gain };
  }
  function tone(at, hz, end, vol, duration, side = 0) {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      p = ctx.createStereoPanner();
    p.pan.value = side;
    osc.frequency.setValueAtTime(hz, at);
    osc.frequency.exponentialRampToValueAtTime(end, at + duration);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(vol, at + 0.013);
    gain.gain.exponentialRampToValueAtTime(0.00001, at + duration);
    osc.connect(gain);
    gain.connect(p);
    p.connect(bus);
    osc.start(at);
    osc.stop(at + duration + 0.01);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
      p.disconnect();
    };
  }
  function init() {
    ctx = new Audio();
    bus = ctx.createGain();
    bus.gain.value = 0;
    bus.connect(ctx.destination);
    buffer = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    pan = ctx.createStereoPanner();
    pan.connect(bus);
    const loop = (hz, q, out) => {
      const { src, gain } = channel(hz, q);
      src.loop = true;
      gain.connect(out);
      src.start(0, Math.random() * 3);
      return gain.gain;
    };
    air = loop(308, 0.68, bus);
    waves = loop(615, 0.53, bus);
    water = loop(2290, 0.8, pan);
  }
  function step(now, grass) {
    foot = -foot;
    const { src, gain } = channel((grass ? 910 : 496) + Math.random() * 210, 0.61);
    const p = ctx.createStereoPanner();
    p.pan.value = foot * 0.17;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(grass ? 0.136 : 0.19, now + 0.017);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.186);
    gain.connect(p);
    p.connect(bus);
    src.start(now, Math.random() * 4, 0.21);
    src.onended = () => {
      gain.disconnect();
      src.disconnect();
      p.disconnect();
    };
    tone(now, 143, 81, 0.034, 0.14, foot * 0.15);
  }
  // A soft pop followed by shorter, brighter ticks. There are no recorded
  // samples and it only runs while the visitor has switched sound on.
  function ember(at, volume, side) {
    const { src, gain } = channel(660 + Math.random() * 1900, 1.08);
    const stereo = ctx.createStereoPanner();
    stereo.pan.value = side;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.00001, at + 0.058);
    gain.connect(stereo);
    stereo.connect(bus);
    src.start(at, Math.random() * 4, 0.065);
    src.onended = () => {
      src.disconnect();
      gain.disconnect();
      stereo.disconnect();
    };
  }
  function purr(now) {
    if (now < nextPurr) return;
    nextPurr = now + 1.85;
    // Two breaths of low, pulsing air, with a tiny chirrup on the intake.
    const { src, gain } = channel(151, 1.08);
    const voice = ctx.createOscillator(),
      warm = ctx.createGain();
    warm.gain.value = 0.112;
    voice.frequency.setValueAtTime(116, now);
    voice.frequency.linearRampToValueAtTime(98, now + 0.92);
    voice.frequency.linearRampToValueAtTime(107, now + 1.98);
    voice.connect(warm);
    warm.connect(gain);
    gain.connect(bus);
    const level = new Float32Array(512);
    for (let i = 0; i < level.length; i++) {
      const a = i / 511;
      const breath = Math.sin(a * 2 * Math.PI);
      level[i] =
        (0.21 + 0.129 * Math.cos((a * 51 + breath * 0.36) * Math.PI * 2)) *
        (0.14 + 0.86 * Math.abs(breath)) *
        Math.min(1, 11 * a, 11 * (1 - a));
    }
    gain.gain.setValueCurveAtTime(level, now, 2.1);
    tone(now, 445, 643, 0.012, 0.22);
    src.start(now, 0, 2.1);
    voice.start(now);
    voice.stop(now + 2.1);
    voice.onended = () => {
      voice.disconnect();
      warm.disconnect();
      src.disconnect();
      gain.disconnect();
    };
  }
  function sync() {
    if (!ctx) return;
    const on = visible && enabled;
    clearTimeout(suspend);
    if (on) ctx.resume().catch(() => {});
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setTargetAtTime(on ? 0.64 : 0, ctx.currentTime, on ? 0.32 : 0.038);
    if (!on) suspend = setTimeout(() => ctx.suspend().catch(() => {}), 210);
    button.setAttribute('aria-pressed', String(enabled));
    button.title = enabled ? 'Mute village sounds' : 'Listen to the village';
  }
  button.hidden = !Audio;
  button.addEventListener('click', () => {
    try {
      if (!ctx) init();
      enabled = !enabled;
      sync();
      redraw();
      if (enabled) tone(ctx.currentTime + 0.155, 880, 875, 0.024, 0.72);
    } catch {
      button.hidden = true;
    }
  });
  return {
    get playing() {
      return enabled && visible;
    },
    show(on) {
      visible = on;
      sync();
    },
    cue(id, side = 0) {
      if (!enabled || !visible) return;
      const now = ctx.currentTime;
      if (id === 'oli-entrance') {
        for (let i = 0; i < 7; i++)
          tone(now + 0.127 * i, 249 + i * 14, 139, 0.025, 0.102, i % 2 ? -0.21 : 0.13);
        tone(now + 1.543, 324, 586, 0.015, 0.42);
        tone(now + 2.123, 604, 977, 0.023, 0.228);
        tone(now + 2.416, 866, 185, 0.023, 0.361);
        tone(now + 3.103, 219, 65, 0.038, 0.182);
      } else if (id === 'telephone') {
        for (const offset of [0, 0.148]) {
          tone(now + offset, 517, 515, 0.018, 0.108);
          tone(now + offset, 791, 789, 0.008, 0.163);
        }
      } else if (id === 'outside' || id === 'inside') {
        tone(now, 164, 92, 0.044, 0.162);
        tone(now + 0.069, 337, 205, 0.011, 0.201);
      } else if (id === 'cat') purr(now);
      else if (id === 'fountain') {
        for (const [i, hz] of [587.33, 739.99, 880, 1174.66, 1479.98].entries())
          tone(now + i * 0.12, hz, hz * 0.995, 0.041 - i * 0.005, 1.35, Math.sin(i) * 0.45);
      } else if (id === 'sketchbook' || id === 'mailbox') {
        const { src, gain } = channel(1730, 0.57);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.093, now + 0.129);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.395);
        gain.connect(bus);
        src.start(now, 0, 0.4);
        src.onended = () => {
          gain.disconnect();
          src.disconnect();
        };
      } else if (id === 'dawn') {
        // A hook that lets go, and what comes after it.
        tone(now, 1870, 1310, 0.026, 0.07);
      } else if (id === 'hello' || id === 'greet') {
        // A small glass bell, from where they are. My own is quieter.
        const loud = id === 'hello' ? 0.03 : 0.013;
        for (const [i, hz] of [783.99, 1174.66, 1567.98].entries()) tone(now + i * 0.105, hz, hz * 0.998, loud * (1 - i * 0.22), 1.15, side * 0.75);
      } else if (id === 'drip') tone(now, 760, 1650, 0.012, 0.055);
      else if (id === 'splash') {
        tone(now, 196, 62, 0.13, 0.31);
        for (let i = 0; i < 4; i++)
          tone(now + 0.03 + i * 0.047, 610 + i * 170, 1420 + i * 260, 0.03 - i * 0.005, 0.085, i % 2 ? 0.2 : -0.2);
      } else if (id === 'fall') {
        tone(now, 466, 49, 0.075, 1.15);
        tone(now + 0.06, 698, 82, 0.024, 1.02, 0.2);
      } else if (!id.startsWith('jammin-')) tone(now, 587, 584, 0.03, 0.324);
    },
    mix(eye, heading, moving, pace = 3.65, indoors = false) {
      if (!enabled || !visible) return;
      const t = ctx.currentTime;
      if (moving && pace > 0.18 && t > nextStep) {
        step(t, eye.z > 13 && eye.z < 18);
        nextStep = t + 0.66 - 0.066 * Math.min(6, pace);
      }
      if (t < nextMix) return;
      nextMix = t + 0.09;
      if (indoors) {
        const dx = 2.48 - eye.x,
          dz = -2.46 - eye.z,
          d = Math.max(0.65, Math.hypot(dx, dz));
        const warmth = 1 / (1 + 0.38 * d);
        air.setTargetAtTime(0.014 + warmth * (0.099 + 0.018 * Math.sin(2.27 * t)), t, 0.15);
        water.setTargetAtTime(0, t, 0.11);
        waves.setTargetAtTime(0.029 * warmth, t, 0.2);
        if (t >= nextEmber) {
          const side = (0.73 * (dx * Math.cos(heading) + dz * Math.sin(heading))) / d;
          const volume = (0.056 + 0.079 * Math.random()) * warmth;
          ember(t, volume, side);
          if (Math.random() < 0.54) ember(t + 0.024 + Math.random() * 0.107, volume * 0.56, side);
          nextEmber = t + 0.105 + Math.random() ** 2 * 0.74;
        }
        return;
      }
      const dx = -10 - eye.x,
        dz = 29.896 - eye.z;
      const spring = Math.max(0, 1 - Math.hypot(dx, dz) / 12);
      const sea = Math.max(0, 1 - Math.hypot(eye.x, 38 - eye.z) / 16);
      air.setTargetAtTime(0.067 + 0.019 * Math.cos(0.42 * t) + 0.014 * Math.sin(t * 0.695), t, 0.3);
      water.setTargetAtTime(spring * spring * (0.23 + 0.035 * Math.sin(t * 2.9)), t, 0.15);
      waves.setTargetAtTime(sea * (0.097 + 0.049 * Math.sin(t * 1.23)), t, 0.21);
      pan.pan.setTargetAtTime(
        (dx * Math.cos(heading) + dz * Math.sin(heading)) / Math.max(1, Math.hypot(dx, dz)),
        t,
        0.11
      );
      if (t > nextChirp) {
        const hz = 2980 + Math.random() * 850,
          side = Math.random() * 1.7 - 0.85;
        for (let i = 0; i < 4; i++) tone(t + 0.048 * i, hz, hz * 1.086, 0.0083, 0.041, side);
        nextChirp = t + 0.71 + Math.random() * 3.17;
      }
    }
  };
}
