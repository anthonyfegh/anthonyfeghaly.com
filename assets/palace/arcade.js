import * as T from './vendor/three.module.min.js';
import { solids } from './geometry.js';
import { panel } from './room-surfaces.js';
import { bind } from './venue.js';
import { groupAt, paintSurface, attach, decoration, brass, ink, bronze, tau } from './village-kit.js';

const walnut = '#8c4731',
  red = '#b62e37',
  shell = '#195251',
  peach = '#ffc676';
const { smoothstep, lerp } = T.MathUtils;

function enamel(text, paper, color, script = false) {
  return paintSurface(512, 144, (g, w, h) => {
    g.fillStyle = paper;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = color;
    g.lineWidth = 3.5;
    g.strokeRect(7, 7, w - 14, h - 14);
    g.fillStyle = color;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = script ? 'bold 123px Caveat,cursive' : '650 69px Inter,sans-serif';
    g.fillText(text, w / 2, h * 0.519, w - 44);
  });
}

// The sequencer and its two loudspeakers share a cabinet. The clock comes
// from Web Audio, so a change in frame rate doesn't change the beat.
function jukebox(parent, kit, material, wake) {
  const root = groupAt(parent, 12.1, 0.089, 12.98, -Math.PI / 2);
  root.userData.stop = 'jammin';
  const wood = solids(),
    neon = solids();
  wood.box(0, 0.851, -0.04, 1.995, 1.69, 0.404, red);
  wood.box(0, 0.899, 0.15, 1.798, 1.497, 0.062, ink);
  for (const s of [-1, 1]) {
    wood.box(s * 0.948, 0.876, 0, 0.115, 1.58, 0.463, '#165352');
    neon.box(s * 0.948, 0.895, 0.241, 0.043, 1.5, 0.018, '#ffb04a');
    wood.rod([0.482 * s, 0.412, 0.12], [0.482 * s, 0.412, 0.211], 0.294, bronze, 32);
    wood.rod([0.482 * s, 0.412, 0.21], [0.482 * s, 0.412, 0.237], 0.251, ink, 32);
    wood.place(new T.TorusGeometry(0.24, 0.016, 8, 36), brass, s * 0.482, 0.412, 0.251);
    wood.place(new T.TorusGeometry(0.135, 0.021, 8, 36), walnut, s * 0.482, 0.412, 0.242);
    for (let i = -5; i <= 5; i++) {
      const extent = Math.sqrt(0.243 ** 2 - (i * 0.042) ** 2);
      wood.box(s * 0.482, 0.412 + i * 0.042, 0.27, 2 * extent, 0.012, 0.021, brass);
    }
    for (const z of [-0.141, 0.135]) wood.cylinder(s * 0.827, 0.07, z, 0.087, 0.094, 0.13, bronze);
    kit.glow(11.822, 0.984, 12.98 + s * 0.943, 0.914, '#f38442', 0.37);
  }
  for (const y of [0.123, 0.71, 1.643]) {
    wood.box(0, y, 0.211, 2.047, 0.062, 0.105, brass);
    neon.box(0, y, 0.268, 1.994, 0.016, 0.024, '#ffb15c');
  }
  // Bakelite arched crown, double neon trim and an animated level meter.
  wood.place(
    new T.CylinderGeometry(0.931, 0.931, 0.332, 40),
    shell,
    0,
    1.632,
    -0.015,
    [Math.PI / 2, 0, 0],
    [1, 1, 0.367]
  );
  for (const [r, h, c] of [
    [0.928, 0.34, '#f1676a'],
    [0.866, 0.271, '#ffbe68']
  ]) {
    const points = [];
    for (let i = 0; i < 32; i++)
      points.push(
        new T.Vector3(r * Math.cos((i * Math.PI) / 31), 1.643 + h * Math.sin((i * Math.PI) / 31), 0.167)
      );
    neon.place(new T.TubeGeometry(new T.CatmullRomCurve3(points), 32, 0.015, 5), c, 0, 0, 0);
  }
  const vu = new T.InstancedMesh(new T.BoxGeometry(0.046, 1, 0.032), new T.MeshBasicMaterial(), 17);
  const meter = new T.Object3D();
  for (let i = 0; i < vu.count; i++) vu.setColorAt(i, new T.Color(i % 3 === 0 ? '#ffba55' : '#5fdbda'));
  root.add(decoration(vu));
  kit.pool(12.1, 12.98, 2.45, 2.65, '#fe9755', 0.89);
  kit.shade(12.1, 12.98, 0.73, 1.585);
  const keys = [],
    sounds = ['Kick', 'Rim', 'Hat'],
    colours = ['#ffa345', '#fb5389', '#45dec8'];
  let ac,
    playing = false,
    beat = 0,
    next = 0,
    lastBeat = 0;
  function sound(row, when) {
    if (!ac || ac.state !== 'running') return;
    const osc = ac.createOscillator(),
      gain = ac.createGain(),
      len = [0.19, 0.075, 0.038][row];
    osc.type = ['sine', 'triangle', 'square'][row];
    osc.frequency.setValueAtTime([145, 615, 3890][row], when);
    osc.frequency.exponentialRampToValueAtTime([48, 330, 2570][row], when + len);
    gain.gain.setValueAtTime([0.16, 0.065, 0.014][row], when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + len);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(when);
    osc.stop(when + len + 0.01);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }
  const cap = new T.BoxGeometry(0.13, 0.116, 0.066);
  for (let row = 0; row < 3; row++) {
    const y = 1.285 - row * 0.182;
    panel(root, enamel(sounds[row], '#162337', colours[row]), -0.697, y, 0.2, 0.294, 0.105, 0, false);
    for (let i = 0; i < 8; i++) {
      const mat = new T.MeshStandardMaterial({
        color: '#394257',
        roughness: 0.36,
        emissive: colours[row],
        emissiveIntensity: 0
      });
      const key = new T.Mesh(cap, mat),
        x = -0.419 + i * 0.172;
      wood.box(x, y, 0.191, 0.15, 0.142, 0.03, bronze);
      key.position.set(x, y, 0.238);
      root.add(key);
      const note = { key, on: row === 0 ? i % 4 === 0 : row === 1 ? i === 4 : i % 2 === 0, row, step: i };
      keys.push(note);
      bind(key, 'jammin-' + row + '-' + i, () => {
        note.on = !note.on;
        if (!playing && note.on) sound(row, ac?.currentTime || 0);
        wake();
      });
      key.userData.control = true;
      key.highlight = (on) => {
        key.material.color.set(on ? '#939aae' : '#394257');
      };
    }
  }
  panel(root, enamel('Jammin’', '#3f2338', '#ffc085', true), -0.379, 1.492, 0.193, 0.851, 0.21, 0, false);
  const off = enamel('Play loop', '#145346', '#acffd4'),
    on = enamel('Stop loop', '#832637', '#ffe3aa');
  const play = panel(root, off, 0.47, 1.492, 0.204, 0.637, 0.202, 0, false);
  function stop() {
    playing = false;
    play.material.map = off;
    beat = 0;
  }
  bind(play, 'jammin-transport', () => {
    if (playing) stop();
    else {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (Audio) {
        ac ??= new Audio();
        ac.resume().catch(() => {});
      }
      beat = 0;
      next = 0;
      playing = true;
      play.material.map = on;
    }
    wake();
  });
  play.userData.control = true;
  attach(root, wood, material);
  attach(root, neon, new T.MeshBasicMaterial({ vertexColors: true }), false);
  return {
    stop,
    tick(time, eye) {
      if (playing && Math.hypot(eye.x - root.position.x, eye.z - root.position.z) > 4.4) stop();
      const t = ac?.state === 'running' ? ac.currentTime : time / 1000;
      if (playing && (t + 0.03 >= next || next - t > 1)) {
        if (!next || Math.abs(t - next) > 0.15) next = t + 0.015;
        for (const note of keys) if (note.on && note.step === beat) sound(note.row, Math.max(next, t));
        beat = (beat + 1) % 8;
        lastBeat = next;
        next += 0.155;
      }
      const pulse = playing ? Math.exp(-Math.max(0, t - lastBeat) * 17) : 0;
      for (const { key, on, step } of keys) {
        const live = playing && step === (beat + 7) % 8;
        key.material.emissiveIntensity = on ? (live ? 1.08 + pulse : 0.73) : live ? 0.18 : 0.016;
        key.position.z = on ? 0.23 - 0.017 * (live ? pulse : 0) : 0.254;
      }
      for (let i = 0; i < vu.count; i++) {
        const amp = playing
          ? 0.45 + 0.48 * Math.sin(beat * 7.4 + i * 0.99) * pulse
          : 0.29 + 0.18 * Math.cos(i * 0.932);
        const h = 0.025 + amp * (1 - Math.abs(i - 8) / 11) * 0.16;
        meter.position.set((i - 8) * 0.068, 1.669 + h / 2, 0.186);
        meter.scale.y = h;
        meter.updateMatrix();
        vu.setMatrixAt(i, meter.matrix);
      }
      vu.instanceMatrix.needsUpdate = true;
      return playing;
    }
  };
}

function table(parent, kit, material, z, title, instruction, tint) {
  const model = groupAt(parent, 12.62, 0.088, z, -Math.PI / 2);
  const b = solids(),
    lit = solids();
  for (const s of [-1, 1])
    for (const d of [-1, 1]) {
      b.cylinder(s * 0.59, 0.434, d * 0.59, 0.079, 0.049, 0.845, walnut, 8);
      b.cylinder(s * 0.59, 0.155, d * 0.59, 0.072, 0.089, 0.129, brass, 8);
      b.cylinder(s * 0.59, 0.7, d * 0.59, 0.105, 0.093, 0.119, brass, 8);
    }
  b.box(0, 0.684, 0, 1.313, 0.423, 1.338, tint);
  b.box(0, 0.91, 0, 1.542, 0.137, 1.542, walnut);
  for (const y of [0.487, 0.913]) b.box(0, y, 0, 1.568, 0.033, 1.566, brass);
  for (const s of [-1, 1]) {
    lit.box(s * 0.688, 0.992, 0, 0.012, 0.022, 1.384, '#fcaf51');
    lit.box(0, 0.992, s * 0.688, 1.39, 0.022, 0.012, '#fcaf51');
    b.box(s * 0.613, 0.679, 0.675, 0.049, 0.36, 0.027, brass);
  }
  const label = paintSurface(864, 253, (g, w, h) => {
    g.fillStyle = tint;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffde9e';
    g.font = '600 124px Caveat,cursive';
    g.textAlign = 'center';
    g.fillText(title, w / 2, 123, w - 38);
    g.font = '580 43px Inter, sans-serif';
    g.fillStyle = '#ffedcd';
    g.fillText(instruction, w / 2, 213, w - 46);
  });
  panel(model, label, 0, 0.672, 0.677, 1.162, 0.333, 0, false);
  attach(model, b, material);
  attach(model, lit, new T.MeshBasicMaterial({ vertexColors: true }), false);
  kit.shade(12.62, z, 1.571, 1.429);
  kit.pool(12.253, z, 2.74, 2.914, '#ffb762', 0.774);
  return model;
}

function chessMan(type, tint, trim) {
  const b = solids();
  const h = { pawn: 0.145, rook: 0.181, bishop: 0.232, queen: 0.271, king: 0.298, knight: 0.218 }[type];
  b.cylinder(0, 0.012, 0, 0.062, 0.07, 0.024, tint, 12);
  b.cylinder(0, 0.029, 0, 0.052, 0.064, 0.012, trim, 12);
  b.cylinder(0, 0.046, 0, 0.034, 0.057, 0.024, tint, 12);
  b.cylinder(0, h * 0.447, 0, 0.022, 0.038, h * 0.424, tint, 12);
  const top = h * 0.65;
  b.cylinder(0, top, 0, 0.049, 0.038, 0.018, trim, 12);
  if (type === 'rook') {
    b.cylinder(0, 0.106, 0, 0.048, 0.042, 0.082, tint, 10);
    b.cylinder(0, 0.151, 0, 0.058, 0.054, 0.03, tint, 10);
    for (let i = 0; i < 5; i++)
      b.cylinder(
        Math.sin((i * tau) / 5) * 0.043,
        0.171,
        Math.cos((i * tau) / 5) * 0.043,
        0.016,
        0.016,
        0.019,
        tint,
        5
      );
  } else if (type === 'knight') {
    b.lump(0, 0.141, -0.009, 0.041, 0.078, 0.048, tint, 0, 1);
    b.box(0, 0.185, 0.021, 0.062, 0.048, 0.103, tint, [0.278, 0, 0]);
    b.box(0, 0.142, -0.047, 0.033, 0.115, 0.024, trim, [0.15, 0, 0]);
    for (const s of [-1, 1]) {
      b.cylinder(0.019 * s, 0.21, -0.019, 0.001, 0.012, 0.041, tint, 5);
      b.lump(s * 0.033, 0.196, 0.016, 0.006, 0.007, 0.006, trim);
    }
  } else if (type === 'bishop') {
    b.lump(0, 0.181, 0, 0.039, 0.057, 0.039, tint, 0, 1);
    b.lump(0, 0.233, 0, 0.013, 0.013, 0.013, trim);
  } else if (type === 'queen' || type === 'king') {
    b.cylinder(0, top + 0.033, 0, 0.055, 0.029, 0.064, tint, 12);
    if (type === 'king') {
      b.box(0, 0.283, 0, 0.016, 0.065, 0.018, trim);
      b.box(0, 0.291, 0, 0.048, 0.012, 0.018, trim);
    } else {
      for (let i = 0; i < 7; i++)
        b.cylinder(
          Math.sin((i * tau) / 7) * 0.043,
          top + 0.067,
          Math.cos((i * tau) / 7) * 0.043,
          0.004,
          0.014,
          0.026,
          trim,
          4
        );
      b.lump(0, top + 0.081, 0, 0.023, 0.023, 0.023, tint, 0, 1);
    }
  } else b.lump(0, h * 0.797, 0, 0.041, 0.042, 0.041, tint, 0, 1);
  return b;
}

function chessboard(parent, kit, material, wake) {
  const root = table(parent, kit, material, 10.3, 'Chess 2.0', 'Scatter  /  Rebuild', '#152f49');
  root.userData.focusY = 1.50;
  const squares = solids(),
    pieces = [],
    models = {};
  const rank = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const x = (c - 3.5) * 0.159,
        z = (r - 3.5) * 0.159;
      squares.box(x, 0.995, z, 0.159, 0.036, 0.159, (c + r) % 2 ? '#305051' : '#f6c885');
      if (r > 1 && r < 6) continue;
      const type = r === 0 || r === 7 ? rank[c] : 'pawn',
        dark = r < 2;
      const key = type + dark;
      let piece;
      if (models[key]) {
        piece = models[key].clone();
        root.add(piece);
      } else {
        const shape = chessMan(type, dark ? '#242045' : '#ffeed5', dark ? '#ffcd79' : '#ba622f');
        piece = attach(root, shape, material, false);
        models[key] = piece;
      }
      const i = pieces.length;
      piece.position.set(x, 1.012, z);
      pieces.push({
        piece,
        x,
        z,
        yaw: dark ? 0 : Math.PI,
        index: i,
        lag: 0.19 * Math.abs(x) + 0.26 * Math.abs(z) - 0.04
      });
    }
  attach(root, squares, material);
  let progress = 0,
    target = 0;
  bind(root, 'toy-chess', () => {
    target = 1 - target;
    wake();
  });
  return (time, dt, calm) => {
    const step = calm ? 1 : dt / 965;
    progress = target ? Math.min(1, progress + step) : Math.max(0, progress - step * 1.1);
    for (const { piece, x, z, yaw, index: i, lag } of pieces) {
      const amount = smoothstep(progress, lag, 0.81 + lag);
      const angle = amount * (1.145 + 0.176 * z),
        radius = 1 + amount * 0.75;
      const bob = calm ? 0 : 0.052 * Math.sin(time * 0.00197 + i * 12.1);
      const h = amount * (0.39 + (0.636 * (i % 4)) / 3 + bob) + Math.sin(amount * Math.PI) * 0.364;
      piece.position.set(
        (x * Math.cos(angle) - z * Math.sin(angle)) * radius,
        1.014 + h,
        (z * Math.cos(angle) + x * Math.sin(angle)) * radius
      );
      piece.rotation.set(0.61 * amount * z, yaw + amount * 3.7, amount * x * (1.416 + bob * 8));
    }
    return progress !== target;
  };
}

function smartPot(parent, kit, material, wake) {
  const root = table(parent, kit, material, 21.5, 'Smart Pot', 'Water the plant', '#144943');
  root.userData.focusY = 1.36;
  const b = solids();
  b.cylinder(0, 1.18, 0, 0.313, 0.217, 0.382, '#cb6139', 18);
  for (const [y, r, h, c] of [
    [1.049, 0.239, 0.032, brass],
    [1.257, 0.31, 0.033, shell],
    [1.294, 0.317, 0.018, peach],
    [1.349, 0.337, 0.092, '#a34129'],
    [1.406, 0.339, 0.02, peach],
    [1.415, 0.307, 0.017, '#513130']
  ])
    b.cylinder(0, y, 0, r, r, h, c, 18);
  // A tank, a pressure pipe, and a brass rose suspended over the pot.
  b.cylinder(0.469, 1.165, -0.236, 0.127, 0.123, 0.36, '#68bdc8', 12);
  for (const y of [1.035, 1.34]) b.cylinder(0.469, y, -0.236, 0.143, 0.143, 0.051, shell, 12);
  b.rod([0.467, 1.332, -0.236], [0.467, 1.882, -0.236], 0.031, brass);
  const pipe = new T.CatmullRomCurve3([
    new T.Vector3(0.467, 1.882, -0.236),
    new T.Vector3(0.466, 1.98, -0.206),
    new T.Vector3(0.4, 2.035, -0.146),
    new T.Vector3(0.325, 2, 0.014),
    new T.Vector3(0.306, 1.94, 0.054)
  ]);
  b.place(new T.TubeGeometry(pipe, 16, 0.031, 7), brass, 0, 0, 0);
  b.cylinder(0.302, 1.932, 0.057, 0.032, 0.097, 0.088, brass, 10);
  b.cylinder(0.302, 1.881, 0.057, 0.106, 0.106, 0.023, shell, 10);
  b.box(0.061, 1.146, 0.316, 0.514, 0.175, 0.064, bronze);
  const dry = enamel('Dry', '#492634', '#ffb074'),
    wet = enamel('Watered', '#144942', '#a2ffb3');
  const meter = panel(root, dry, 0.061, 1.146, 0.352, 0.456, 0.143, 0, false);
  attach(root, b, material);
  const plant = groupAt(root, 0, 1.425, 0),
    stalk = solids();
  stalk.rod([0, 0, 0], [0, 0.57, 0], 0.024, '#78aa4c');
  for (let i = 0; i < 8; i++) {
    const a = 2.438 * i,
      r = 0.145 * (1 - i * 0.045);
    const mid = [Math.cos(a) * r, 0.101 + i * 0.05, Math.sin(a) * r];
    stalk.place(
      new T.IcosahedronGeometry(1, 1),
      ['#77b848', '#bbdc48', '#359160'][i % 3],
      ...mid,
      [0, -a, 0.477, 'YXZ'],
      [r * 1.23, 0.024, 0.077]
    );
  }
  attach(plant, stalk, material, false);
  const flower = groupAt(plant, 0, 0.587, 0),
    head = solids();
  for (let i = 0; i < 14; i++) {
    const a = (tau * i) / 14;
    head.place(
      new T.IcosahedronGeometry(1, 1),
      i % 2 ? '#ffb420' : '#ffdc2f',
      0.119 * Math.cos(a),
      0.119 * Math.sin(a),
      0.007,
      [0, 0, a],
      [0.108, 0.048, 0.036]
    );
  }
  head.lump(0, 0, 0.031, 0.102, 0.102, 0.039, '#963e23', 0, 2);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.399,
      r = Math.sqrt(i) * 0.016;
    head.lump(r * Math.cos(a), r * Math.sin(a), 0.068, 0.011, 0.011, 0.009, '#582d21', 0, 0);
  }
  attach(flower, head, material, false);
  const drops = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshBasicMaterial({ color: '#78f5ff' }),
    16
  );
  drops.frustumCulled = false;
  root.add(decoration(drops));
  const drop = new T.Object3D();
  let wateredAt = -Infinity,
    dryTimer;
  bind(root, 'toy-smartpot', () => {
    wateredAt = performance.now();
    clearTimeout(dryTimer);
    dryTimer = setTimeout(wake, 9510);
    wake();
  });
  return (time, dt, calm) => {
    const age = time - wateredAt;
    const active = age < 9500;
    const bloom = calm ? Number(active) : smoothstep(age, 285, 1560) * (1 - smoothstep(age, 8090, 9490));
    const stretch = calm ? bloom : bloom + 0.116 * Math.sin(bloom * Math.PI * 2.678);
    meter.material.map = active ? wet : dry;
    plant.scale.set(1 + 0.12 * stretch, 0.596 + 0.526 * stretch, 1 + 0.12 * stretch);
    plant.rotation.z = 0.51 * (1 - bloom) + (calm ? 0 : 0.033 * Math.sin(time * 0.0036));
    flower.rotation.set(0.47 * (1 - bloom) - 0.19, 0.13 * bloom, -0.514 + stretch * 0.92);
    flower.scale.setScalar(0.41 + 0.69 * stretch);
    drops.visible = age < 1550 && !calm;
    if (drops.visible) {
      for (let i = 0; i < drops.count; i++) {
        const t = Math.max(0, (age - i * 21) / 425) % 1;
        drop.position.set(
          0.298 - (0.101 + Math.sin(i) * 0.062) * t,
          1.867 - 0.451 * t * t,
          0.06 + (0.095 * Math.cos(i * 13) + 0.074) * t
        );
        const size = 0.017 * smoothstep(age - i * 21, 0, 63) * (1 - smoothstep(age - i * 19, 966, 1222));
        drop.scale.set(size, size * 1.6, size);
        drop.updateMatrix();
        drops.setMatrixAt(i, drop.matrix);
      }
      drops.instanceMatrix.needsUpdate = true;
    }
    return active && !calm && (age < 1660 || age > 8040);
  };
}

// A small warm key on the counters without adding more real-time lights
// to the whole village.
export function counterLight() {
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 n=normalize(inverseTransformDirection(normal,viewMatrix));
      float key=.158+.653*max(0.,dot(n,normalize(vec3(-.72,.84,.48))));
      outgoingLight+=key*diffuseColor.rgb*vec3(1.,.844,.666);
      #include <opaque_fragment>
    `
    );
  };
  return material;
}

export function arcade(parent, kit, redraw) {
  const material = counterLight();
  const drums = jukebox(parent, kit, material, redraw);
  const chess = chessboard(parent, kit, material, redraw);
  const pot = smartPot(parent, kit, material, redraw);
  return {
    stop: drums.stop,
    tick(time, dt, calm, eye) {
      const playing = drums.tick(time, eye);
      const scatter = chess(time, dt, calm);
      const bloom = pot(time, dt, calm);
      return playing || scatter || bloom;
    }
  };
}
