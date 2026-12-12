import * as T from './vendor/three.module.min.js';
import { solids } from './geometry.js';
import { groupAt, brass, bronze, paintSurface, attach, tau, ink } from './village-kit.js';
import { panel } from './room-surfaces.js';
import { bind } from './venue.js';

const speeds = [110, 165, 220, 330, 440],
  shapes = ['SINE', 'TRI', 'SAW', 'SQUARE'];
const legends = [
  'slow',
  '165',
  '220',
  '330',
  'fast',
  'sine',
  'triangle',
  'saw',
  'square',
  'narrow',
  'play',
  'wide'
];
const face = '#dcc49a',
  enamel = '#147272',
  lacquer = '#1d3e48',
  graphite = '#1f2233';

function bench(root, kit) {
  const b = solids();
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) {
      const x = s * 0.86,
        z = k * 0.313;
      b.box(x, 0.45, z, 0.093, 0.88, 0.097, lacquer);
      b.box(x, 0.071, z, 0.121, 0.121, 0.118, graphite);
      b.cylinder(0.73 * s, 0.987, 0.234 * k, 0.068, 0.071, 0.129, graphite);
      b.rod([0.786 * s, 1.489 + 0.416 * k, 0.344], [0.786 * s, 1.489 + 0.416 * k, 0.361], 0.022, bronze, 10);
    }
    b.box(0.838 * s, 0.456, 0, 0.137, 0.36, 0.755, enamel);
    b.box(0, 0.61, 0.397 * s, 1.73, 0.456, 0.018, lacquer);
    for (let i = 0; i < 8; i++) b.box(0.9 * s, 1.48 - i * 0.053, -0.073, 0.022, 0.028, 0.341, graphite);
    b.box(0.586 * s, 2.073, -0.03, 0.083, 0.176, 0.092, brass);
  }
  b.box(0, 0.864, 0, 2.07, 0.131, 0.929, '#b3622d');
  b.box(0, 0.872, 0.47, 1.998, 0.036, 0.012, '#eca648');
  b.box(0, 1.49, -0.016, 1.79, 1.017, 0.652, enamel);
  b.box(0, 1.485, 0.312, 1.704, 0.94, 0.06, face);
  b.box(0, 2.161, -0.03, 1.238, 0.087, 0.102, graphite);
  b.box(-0.357, 1.526, 0.36, 0.967, 0.768, 0.102, graphite);
  b.box(-0.357, 1.526, 0.415, 0.922, 0.727, 0.018, enamel);
  b.box(0.475, 1.49, 0.355, 0.711, 0.919, 0.046, lacquer);
  // Coiled test lead running between two brass sockets.
  const path = new T.CatmullRomCurve3(
    [
      [-0.573, 1.053, 0.397],
      [-0.586, 0.951, 0.481],
      [-0.787, 0.958, 0.542],
      [-0.889, 1.008, 0.521],
      [-0.755, 1.023, 0.493],
      [-0.479, 0.965, 0.52],
      [-0.405, 1.046, 0.381]
    ].map((p) => new T.Vector3(...p))
  );
  b.place(new T.TubeGeometry(path, 27, 0.013, 6, false), '#dd4824', 0, 0, 0);
  for (const x of [-0.573, -0.405]) {
    b.rod([x, 1.064, 0.322], [x, 1.064, 0.39], 0.057, bronze, 16);
    b.rod([x, 1.064, 0.372], [x, 1.064, 0.409], 0.03, brass, 12);
  }
  attach(root, b, kit.material);
  kit.shade(root.position.x, root.position.z, 1.6, 0.89);
  kit.pool(root.position.x, root.position.z + 0.43, 2.42, 2.05, '#55f9de', 0.65);
}

function display() {
  const tex = paintSurface(624, 480, () => {}),
    ctx = tex.image.getContext('2d');
  tex.generateMipmaps = false;
  tex.minFilter = T.LinearFilter;
  tex.anisotropy = 1;
  const wash = ctx.createRadialGradient(296, 166, 10, 296, 216, 364);
  wash.addColorStop(0, '#1a534c');
  wash.addColorStop(0.63, '#153536');
  wash.addColorStop(1, '#081622');
  ctx.lineJoin = 'round';
  return {
    tex,
    write(samples, frequency, shape, t) {
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, 624, 480);
      ctx.strokeStyle = '#55b79565';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = -5; i <= 5; i++) {
        ctx.moveTo(312 + i * 56, 48);
        ctx.lineTo(312 + i * 56, 433);
      }
      for (let i = -3; i <= 3; i++) {
        ctx.moveTo(32, 240 + i * 56);
        ctx.lineTo(592, 240 + i * 56);
      }
      ctx.stroke();
      ctx.strokeStyle = '#78d9b8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(32, 240);
      ctx.lineTo(592, 240);
      for (let i = 0; i <= 100; i++) {
        ctx.moveTo(32 + i * 5.6, 236);
        ctx.lineTo(32 + i * 5.6, 244);
      }
      ctx.moveTo(312, 52);
      ctx.lineTo(312, 429);
      ctx.stroke();
      ctx.fillStyle = '#bafee7';
      ctx.font = 'bold 34px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(shapes[shape], 36, 51);
      ctx.textAlign = 'right';
      ctx.fillText(frequency + ' Hz', 589, 51);
      ctx.fillStyle = '#47d5ad';
      ctx.textAlign = 'left';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('1,500 SAMPLES', 36, 456);
      const sweep = (t * 0.51) % 1;
      ctx.beginPath();
      for (let i = 0; i <= 560; i++) {
        const index = Math.floor(((((i / 560) * frequency) / 110 + t * 0.19) % 1) * samples.length);
        ctx.lineTo(32 + i, 240 - 132 * samples[index]);
      }
      const ramp = ctx.createLinearGradient(32, 0, 592, 0);
      ramp.addColorStop(0, '#40eaaa');
      ramp.addColorStop(Math.max(0, sweep - 0.24), '#56edb8');
      ramp.addColorStop(sweep, '#deffbc');
      ramp.addColorStop(Math.min(1, sweep + 0.02), '#60d4ae');
      ctx.strokeStyle = ramp;
      ctx.lineWidth = 6;
      ctx.shadowColor = '#08ff80';
      ctx.shadowBlur = 15;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#001d2329';
      for (let i = 0; i < 480; i += 5) ctx.fillRect(0, i, 624, 2);
      tex.needsUpdate = true;
    }
  };
}

function keyFace(symbol, word, playing = false) {
  const base =
    symbol === '0'
      ? playing
        ? '#e95440'
        : '#fff3b1'
      : symbol === '*' || symbol === '#'
        ? '#ffb457'
        : '#14444a';
  return paintSurface(192, 148, (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    g.textAlign = 'center';
    g.fillStyle = base === '#14444a' || playing ? '#f7f3df' : '#062328';
    g.font = 'bold 84px monospace';
    g.fillText(symbol, w / 2, 80);
    g.font = '600 35px Inter,sans-serif';
    g.fillText(word, w / 2, 126, 177);
  });
}

// The same C project as the catalog toy. One table of 1,500 values drives
// the moving phosphor trace and the looping audio buffer at the chosen rate.
export function oscilloscope(parent, kit, open, wake) {
  const root = groupAt(parent, -13.351, 0.088, 15.596, 0.49);
  root.userData.stop = 'waveform';
  bench(root, kit);
  const scope = display();
  panel(root, scope.tex, -0.357, 1.526, 0.427, 0.88, 0.681, 0, false);
  const title = paintSurface(1048, 203, (g, w, h) => {
    g.fillStyle = lacquer;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f8b969';
    g.lineWidth = 6;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#ffe2a2';
    g.font = '600 90px Inter,sans-serif';
    g.textAlign = 'center';
    g.fillText('Waveform generator  ↗', w / 2, 133, 984);
  });
  const sign = panel(root, title, 0, 0.636, 0.412, 1.545, 0.31, 0, false);
  bind(sign, 'scope-project', () => open('/play/waveform/'));
  const keys = [],
    samples = new Float32Array(1500);
  const Audio = window.AudioContext || window.webkitAudioContext;
  let context,
    source,
    speaker,
    shape = 0,
    rate = 2,
    width = 0.5,
    stamp = -Infinity,
    playing = false,
    lastAction = 0;
  function setTable() {
    for (let i = 0; i < samples.length; i++) {
      const t = i / samples.length;
      samples[i] =
        shape === 0
          ? Math.sin(tau * t)
          : shape === 1
            ? 1 - 4 * Math.abs(((t + 0.25) % 1) - 0.5)
            : shape === 2
              ? 2 * t - 1
              : t < width
                ? 1
                : -1;
    }
  }
  setTable();
  function fadeOut() {
    if (!source) return;
    const now = context.currentTime;
    speaker.gain.cancelScheduledValues(now);
    speaker.gain.setTargetAtTime(0, now, 0.006);
    source.stop(now + 0.04);
    source = speaker = null;
  }
  function stop() {
    fadeOut();
    playing = false;
    const play = keys[10];
    play.cap.material.map = play.front;
    wake();
  }
  function sound() {
    if (!Audio) return;
    context ??= new Audio();
    context.resume().catch(() => stop());
    fadeOut();
    const data = context.createBuffer(1, samples.length, context.sampleRate);
    data.copyToChannel(samples, 0);
    const oscillator = context.createBufferSource(),
      amp = context.createGain();
    oscillator.buffer = data;
    oscillator.loop = true;
    oscillator.playbackRate.value = (speeds[rate] * samples.length) / context.sampleRate;
    amp.gain.value = 0;
    amp.gain.setTargetAtTime(shape < 2 ? 0.084 : 0.052, context.currentTime, 0.009);
    oscillator.connect(amp);
    amp.connect(context.destination);
    oscillator.onended = () => {
      oscillator.disconnect();
      amp.disconnect();
    };
    oscillator.start();
    source = oscillator;
    speaker = amp;
  }
  const pause = keyFace('0', 'stop', true);
  const light = panel(
    root,
    paintSurface(64, 64, (g) => {
      g.fillStyle = '#42ffc1';
      g.fillRect(0, 0, 64, 64);
    }),
    -0.774,
    1.06,
    0.351,
    0.059,
    0.053,
    0,
    false
  );
  const geo = new T.BoxGeometry(0.196, 0.171, 0.098);
  for (const [i, symbol] of [...'123456789*0#'].entries()) {
    const x = 0.474 + ((i % 3) - 1) * 0.222,
      y = 1.807 - Math.floor(i / 3) * 0.214;
    const key = groupAt(root, x, y, 0.412);
    const plastic = new T.Mesh(geo, new T.MeshLambertMaterial({ color: graphite }));
    key.add(plastic);
    const front = keyFace(symbol, legends[i]),
      cap = panel(key, front, 0, 0, 0.051, 0.183, 0.157, 0, false);
    const entry = { key, cap, plastic, front, held: 0 };
    keys.push(entry);
    bind(key, 'scope-' + i, () => {
      lastAction = performance.now();
      if (i < 5) rate = i;
      else if (i < 9) shape = i - 5;
      else if (i !== 10) {
        shape = 3;
        width = T.MathUtils.clamp(width + (i === 9 ? -0.1 : 0.1), 0.1, 0.9);
      } else if (playing) stop();
      else if (Audio) {
        playing = true;
        cap.material.map = pause;
      }
      setTable();
      if (playing) sound();
      entry.held = lastAction + 145;
      stamp = -Infinity;
      wake();
    });
    key.userData.control = true;
    key.highlight = (on) => {
      cap.material.color.setScalar(on ? 1.54 : 1);
    };
  }
  return {
    stop,
    tick(time, eye, calm) {
      const distance = Math.hypot(eye.x - root.position.x, eye.z - root.position.z);
      if (playing && (time - lastAction > 12500 || distance > 4.4)) stop();
      let animating = false;
      for (const [i, { key, held, plastic }] of keys.entries()) {
        const on = i === rate || i === shape + 5 || (i === 10 && playing);
        const active = !calm && time < held;
        key.position.z = active ? 0.388 : on ? 0.418 : 0.436;
        plastic.material.color.set(on ? '#76ffc7' : ink);
        animating ||= active;
      }
      light.material.color.setScalar(playing ? 1.7 : 0.17);
      if (!Number.isFinite(stamp) || (!calm && distance < 11 && time - stamp >= 1000 / 24)) {
        scope.write(samples, speeds[rate], shape, calm ? 0 : time / 1000);
        stamp = time;
      }
      return animating || playing;
    }
  };
}
