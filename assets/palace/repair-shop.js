import * as T from './vendor/three.module.min.js';
import { solids } from './geometry.js';
import { displayPose, displaySlot } from './grounds-layout.js';
import { panel } from './room-surfaces.js';
import { attach, brass, bronze, groupAt, ink, paintSurface, tau } from './village-kit.js';
import { bind, labels } from './venue.js';

const enamel = '#108d85',
  deep = '#114452',
  red = '#d4402e',
  yellow = '#ffc147',
  steel = '#c8e6e1',
  rubber = '#171c2b';

// Twelve physical silhouettes. The little fasteners and contrasting handle
// cuffs stay readable even from the far side of the workshop.
function instrument(b, kind, tint) {
  const grip = (y = -0.12, h = 0.205) => {
    b.cylinder(0, y, 0, 0.042, 0.047, h, tint, 10);
    for (const s of [-1, 1]) b.cylinder(0, y + s * h * 0.416, 0, 0.047, 0.047, 0.012, rubber, 10);
  };
  const disc = (x, y, z, r, c) => b.rod([x, y, z - 0.027], [x, y, z + 0.027], r, c, 16);
  switch (kind) {
    case 'brush':
      grip(-0.139, 0.166);
      b.box(0, -0.02, 0, 0.192, 0.09, 0.078, '#ba7442');
      b.box(0, 0.044, 0, 0.222, 0.085, 0.084, steel);
      b.box(0, 0.146, 0, 0.222, 0.122, 0.075, '#e1ba7a');
      for (let i = 0; i < 8; i++)
        b.box((i - 3.5) * 0.0278, 0.195, 0, 0.026, 0.067 + Math.cos(i * 2) * 0.025, 0.082, tint);
      for (const s of [-1, 1]) disc(s * 0.072, 0.049, 0.024, 0.011, bronze);
      break;
    case 'mallet':
      b.cylinder(0, -0.014, 0, 0.034, 0.029, 0.394, '#d28449');
      grip(-0.137, 0.175);
      b.rod([-0.16, 0.141, 0], [0.16, 0.141, 0], 0.073, steel, 8);
      for (const s of [-1, 1]) b.rod([s * 0.143, 0.141, 0], [s * 0.18, 0.141, 0], 0.081, tint, 8);
      break;
    case 'spanner':
      b.box(0, -0.019, 0, 0.065, 0.331, 0.059, steel);
      b.box(0, -0.03, 0.026, 0.046, 0.174, 0.017, tint);
      b.place(new T.TorusGeometry(0.049, 0.02, 6, 12), steel, 0, -0.166, 0);
      disc(0, 0.104, 0, 0.074, steel);
      for (const s of [-1, 1]) b.box(0.067 * s, 0.171, 0, 0.052, 0.125, 0.061, steel, [0, 0, -0.185 * s]);
      break;
    case 'meter':
      b.box(0, 0.034, 0, 0.276, 0.332, 0.093, tint);
      b.box(0, 0.031, 0.047, 0.235, 0.292, 0.024, rubber);
      b.box(0, 0.114, 0.061, 0.2, 0.08, 0.019, '#b1ce91');
      disc(0, -0.029, 0.073, 0.072, steel);
      b.box(0, -0.029, 0.106, 0.022, 0.111, 0.032, deep, [0, 0, -0.7]);
      for (const s of [-1, 1]) {
        const wire = new T.CatmullRomCurve3([
          new T.Vector3(s * 0.088, -0.109, 0.064),
          new T.Vector3(s * 0.13, -0.229, 0.09),
          new T.Vector3(s * 0.233, -0.118, 0.046),
          new T.Vector3(s * 0.226, 0.058, 0)
        ]);
        b.place(new T.TubeGeometry(wire, 12, 0.011, 5), s < 0 ? red : rubber, 0, 0, 0);
        b.cylinder(0.222 * s, 0.05, 0, 0.022, 0.022, 0.21, s < 0 ? red : rubber);
        b.cylinder(0.222 * s, 0.186, 0, 0.004, 0.012, 0.069, steel);
      }
      break;
    case 'pliers':
      for (const s of [-1, 1]) {
        b.rod([s * 0.11, -0.197, 0], [s * 0.046, -0.036, 0], 0.034, tint);
        b.rod([s * 0.045, -0.045, 0], [-s * 0.053, 0.105, 0], 0.027, steel);
        b.rod([s * 0.052, 0.097, 0], [s * 0.019, 0.203, 0], 0.032, steel, 6, 0.014);
      }
      disc(0, 0.043, 0, 0.057, steel);
      disc(0, 0.043, 0.01, 0.024, bronze);
      break;
    case 'lens':
      grip(-0.12, 0.178);
      b.cylinder(0, -0.033, 0, 0.025, 0.025, 0.104, steel);
      b.place(new T.TorusGeometry(0.128, 0.025, 8, 24), brass, 0, 0.099, 0);
      disc(0, 0.099, -0.005, 0.111, '#54abcd');
      b.box(-0.034, 0.128, 0.021, 0.146, 0.018, 0.012, '#cfffff', [0, 0, 0.823]);
      break;
    case 'driver':
      for (const s of [-1, 1]) {
        b.cylinder(s * 0.071, 0, 0, 0.014, 0.014, 0.4, steel);
        b.cylinder(s * 0.071, 0.108 * s, 0, 0.047, 0.044, 0.216, s < 0 ? tint : yellow, 10);
        b.cylinder(s * 0.071, 0.034 * s, 0, 0.049, 0.049, 0.042, rubber, 10);
        b.box(s * 0.071, -s * 0.2, 0, 0.042, 0.042, 0.021, steel);
      }
      break;
    case 'square':
      b.box(0, -0.145, 0, 0.41, 0.094, 0.049, tint);
      b.box(-0.139, 0, 0, 0.078, 0.407, 0.056, steel);
      for (let j = 0; j < 14; j++)
        b.box(-0.11, -0.14 + 0.025 * j, 0.032, j % 5 === 0 ? 0.054 : 0.029, 0.006, 0.008, ink);
      b.rod([-0.14, 0.13, 0.025], [0.133, -0.142, 0.025], 0.013, brass);
      break;
    case 'tape':
      b.box(-0.046, 0.029, 0, 0.245, 0.193, 0.112, tint);
      disc(-0.046, 0.034, 0.043, 0.128, rubber);
      disc(-0.046, 0.034, 0.062, 0.1, tint);
      disc(-0.046, 0.034, 0.069, 0.061, steel);
      b.box(0.099, -0.047, 0.015, 0.284, 0.054, 0.072, yellow);
      for (let j = 0; j < 10; j++) b.box(0.094 + j * 0.015, -0.029, 0.056, 0.005, 0.024, 0.009, ink);
      b.box(0.23, -0.063, 0.016, 0.028, 0.123, 0.078, steel);
      break;
    case 'level':
      b.box(0, 0, 0, 0.514, 0.137, 0.064, tint);
      for (const x of [-0.245, 0.245]) b.box(x, 0, 0, 0.052, 0.147, 0.072, rubber);
      for (const x of [-0.135, 0, 0.135]) {
        disc(x, 0, 0.021, 0.051, rubber);
        disc(x, 0, 0.024, 0.038, '#bafa7b');
        b.box(x, 0, 0.051, 0.056, 0.01, 0.01, deep, [0, 0, x * 6]);
      }
      break;
    case 'rule':
      for (const s of [-1, 1]) {
        b.rod([0, 0.12, 0], [0.122 * s, -0.133, 0], 0.021, steel);
        b.rod([0.118 * s, -0.122, 0], [0.141 * s, -0.201, 0], 0.021, steel, 6, 0.002);
        b.rod([0, 0.12, 0], [0.063 * s, -0.015, 0], 0.032, tint);
      }
      b.cylinder(0, 0.177, 0, 0.022, 0.023, 0.109, steel);
      disc(0, 0.121, 0.015, 0.057, rubber);
      disc(0, 0.12, 0.021, 0.031, brass);
      b.box(0, -0.056, 0, 0.205, 0.018, 0.026, brass);
      break;
    default:
      b.cylinder(0, -0.004, 0, 0.032, 0.03, 0.398, '#d88544');
      grip(-0.143, 0.151);
      b.box(0, 0.136, 0, 0.233, 0.084, 0.093, steel);
      b.rod([-0.097, 0.134, 0], [-0.146, 0.134, 0], 0.051, steel, 10);
      b.box(0.11, 0.11, 0, 0.091, 0.053, 0.085, steel, [0, 0, -0.713]);
  }
}
async function loadSkills(v, redraw, open) {
  const { root, kit } = v;
  const source = document.getElementById('offline-skills');
  const html = source
    ? source.content.textContent
    : await fetch('/catalog/skills/').then((res) => {
        if (!res.ok) throw Error(res.status);
        return res.text();
      });
  const skills = [...new DOMParser().parseFromString(html, 'text/html').querySelectorAll('.grp .list a[id]')];
  if (!skills.length) return;
  const pitch = 12.1 / Math.ceil(skills.length / 3);
  const plate = labels(skills.length, 456, 86, (g, w, h, i) => {
    g.fillStyle = '#ffedc3';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#b8935a';
    g.lineWidth = 4;
    g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#152a30';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '680 46px Inter, sans-serif';
    g.fillText(skills[i].textContent.trim(), w / 2, h * 0.536, w - 58);
    for (const x of [18, w - 18]) {
      g.beginPath();
      g.arc(x, h / 2, 6, 0, tau);
      g.fill();
    }
  });
  const kinds = [
    'pliers',
    'spanner',
    'mallet',
    'driver',
    'meter',
    'square',
    'hammer',
    'level',
    'rule',
    'lens',
    'tape',
    'brush'
  ];
  const specific = {
    ui: 'brush',
    brand: 'square',
    type: 'rule',
    music: 'meter',
    memory: 'tape',
    vision: 'lens',
    testing: 'level',
    electronics: 'meter',
    motion: 'tape',
    algorithms: 'rule',
    maps: 'lens',
    company: 'spanner'
  };
  const handle = ['#ffd051', '#ff5e39', '#51dccb', '#70b8ff', '#ff9538', '#e33e46', '#c3d666'];
  const hit = new T.PlaneGeometry(pitch - 0.032, 0.685);
  const invisible = new T.MeshBasicMaterial({ depthWrite: false, colorWrite: false });
  skills.forEach((el, i) => {
    const { x, y } = displaySlot('skills', i, skills.length);
    const tool = groupAt(root, x, y, 0.197);
    const shape = solids(),
      kind = specific[el.id] || kinds[i % kinds.length];
    instrument(shape, kind, handle[i % handle.length]);
    const object = attach(tool, shape, kit.material, false);
    object.position.set(0, 0.062, 0.116);
    object.rotation.z = ['square', 'level', 'meter'].includes(kind) ? 0 : 0.28 * Math.sin(i * 17 + 0.84);
    plate(tool, i, 0, -0.232, 0.057, pitch - 0.086, 0.15);
    // Air between the jaws and the plate belongs to this peg as well.
    const space = new T.Mesh(hit, invisible);
    space.userData.inspectionDecoration = true;
    tool.add(space);
    bind(tool, 'skill-' + el.id, () => open('/catalog/skills/#' + el.id));
    tool.userData.walkTo = { ...displayPose('skills', i, skills.length), title: el.textContent.trim() };
    tool.highlight = (on) => {
      object.position.z = on ? 0.184 : 0.116;
    };
  });
  redraw();
}

function shopSign(root) {
  const name = paintSurface(1536, 310, (g, w, h) => {
    g.fillStyle = '#063036';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffae52';
    g.lineWidth = 7;
    g.strokeRect(9, 9, w - 18, h - 18);
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.save();
    g.transform(1, 0, -0.14, 1, 18, 0);
    g.shadowColor = '#69d9ce';
    g.shadowBlur = 14;
    g.font = '800 150px Bricolage, sans-serif';
    g.fillStyle = '#d2fff3';
    g.fillText('SKILLS GARAGE', w / 2, 156, 1112);
    g.restore();
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const length = 109 - i * 22;
        g.fillStyle = '#ff9462';
        g.fillRect(w / 2 + s * 638 - length / 2, 99 + i * 41, length, 19);
      }
  });
  return panel(root, name, 0, 3.985, 5.51, 5.22, 1.052, 0, false);
}

function shell(v) {
  const { root, b, lit, glow, pool, shade } = v;
  v.floor(13.71, 7.36, 2.947, ['#767f89', '#858a8d', '#959697', '#838994'], 1.32);
  b.box(0, 2.127, -0.149, 13.16, 4.32, 0.361, deep);
  for (let i = 0; i <= 62; i++) b.box((i - 31) * 0.21, 2.125, 0.071, 0.036, 4.22, 0.082, enamel);
  b.box(0, 1.745, 0.106, 12.531, 2.361, 0.07, '#b76737');
  const peg = paintSurface(48, 48, (g, s) => {
    g.fillStyle = '#255258';
    g.fillRect(0, 0, s, s);
    for (const [color, y] of [
      ['#598484', 25],
      ['#092735', 23]
    ]) {
      g.fillStyle = color;
      g.beginPath();
      g.arc(24, y, 7, 0, tau);
      g.fill();
    }
  });
  peg.wrapS = peg.wrapT = T.RepeatWrapping;
  peg.repeat.set(143, 26);
  panel(root, peg, 0, 1.807, 0.147, 12.31, 2.206, 0, false);
  for (let i = 0; i <= 7; i++) {
    const x = ((i - 3.5) * 12.1) / 7;
    b.box(x, 1.765, 0.16, 0.031, 2.38, 0.043, brass);
    for (const y of [0.8, 2.801]) b.rod([x, y, 0.161], [x, y, 0.204], 0.026, steel, 8);
  }
  for (const s of [-1, 1]) {
    for (const z of [-0.03, 5.164]) {
      const x = s * 6.445;
      b.box(x, 1.712, z, 0.221, 3.458, 0.236, enamel);
      b.box(x, 0.57, z, 0.353, 1.144, 0.37, deep);
      for (let j = 0; j < 4; j++) b.box(x, 0.71 + 0.103 * j, z, 0.37, 0.075, 0.38, j % 2 ? ink : yellow);
      b.box(x, 0.14, z, 0.443, 0.277, 0.45, '#a29481');
      shade(x, z, 0.87, 0.91);
    }
    const x = s * 6.4;
    for (const y of [2.91, 3.574]) b.box(x, y, 2.591, 0.168, 0.126, 5.16, deep);
    for (let i = 0; i < 8; i++) {
      b.rod(
        [x, 3.53 - (i % 2) * 0.6, 0.026 + i * 0.641],
        [x, 2.93 + (i % 2) * 0.6, 0.666 + i * 0.641],
        0.045,
        brass,
        5
      );
    }
    b.box(s * 5.984, 0.038, 3.652, 0.093, 0.017, 4.738, yellow);
    for (let i = 0; i < 11; i++)
      b.box(s * (0.55 + i * 0.499), 0.037, 6, 0.28, 0.018, 0.381, i % 2 ? yellow : '#fff8ca', [
        0,
        -s * 0.44,
        0
      ]);
    const tx = s * 5.973;
    for (let i = 0; i < 3; i++) {
      const y = 0.134 + i * 0.224;
      b.place(new T.TorusGeometry(0.23, 0.105, 8, 24), rubber, tx, y, 4.738, [Math.PI / 2, 0, 0]);
      b.cylinder(tx, y, 4.738, 0.31, 0.31, 0.172, rubber, 24);
      b.cylinder(tx, y + 0.091, 4.738, 0.167, 0.167, 0.026, i < 2 ? ink : steel, 16);
      if (i === 2) b.cylinder(tx, y + 0.114, 4.738, 0.094, 0.094, 0.03, ink, 12);
    }
    shade(tx, 4.74, 0.61, 0.644);
  }
  // Slim pitched ribs and open sides keep both crossing paths unobstructed.
  for (const s of [-1, 1]) {
    b.box(s * 3.418, 4.158, 2.3, 7, 0.13, 6.196, deep, [0, 0, -s * 0.17]);
    for (let i = 0; i <= 26; i++)
      b.box(s * 3.418, 4.24, -0.804 + i * 0.237, 7.024, 0.071, 0.056, enamel, [0, 0, -s * 0.17]);
  }
  for (const z of [-0.47, 2.539, 5.28]) {
    b.box(0, 3.359, z, 13.754, 0.209, 0.154, deep);
    b.box(0, 3.256, z, 13.753, 0.042, 0.168, brass);
    for (const s of [-1, 1]) {
      b.box(s * 3.425, 4.087, z, 7.035, 0.152, 0.175, enamel, [0, 0, -s * 0.17]);
      for (let i = 0; i < 9; i++) {
        const x = i * 0.721 * s,
          h = 4.64 - i * 0.123;
        b.rod([x, h, z], [x, 3.41, z], 0.043, enamel, 6);
        b.rod([x, h, z], [x + 0.721 * s, 3.41, z], 0.037, brass, 6);
      }
    }
  }
  for (const x of [-4.6, -2.31, 0, 2.31, 4.6]) {
    for (const s of [-1, 1]) b.cylinder(x + s * 0.801, 3.637, 1.199, 0.013, 0.013, 1.164, rubber, 5);
    b.box(x, 3.145, 1.199, 2.085, 0.102, 0.244, deep);
    for (const z of [1.143, 1.24]) {
      lit.rod([x - 0.992, 3.062, z], [x + 0.992, 3.062, z], 0.033, '#c7ffff', 8);
    }
    glow(x, 3.061, 1.2, 1.445, '#74f7ff', 0.318);
    pool(x, 1.9, 2.97, 5, '#8beefe', 0.89);
    b.cylinder(x, 3.84, 5.002, 0.015, 0.015, 1.279, bronze);
    b.cylinder(x, 3.112, 5.002, 0.077, 0.313, 0.163, red, 16);
    lit.cylinder(x, 3.022, 5, 0.284, 0.278, 0.032, '#ffe8b7', 16);
    glow(x, 3.015, 5, 1.627, '#ffb866', 0.675);
    pool(x, 5, 2.69, 3.79, '#ffb066', 0.74);
  }
  b.box(0, 3.98, 5.375, 5.29, 1.126, 0.223, red);
  shopSign(root);
  for (const s of [-1, 1]) {
    b.box(s * 4.706, 3.493, 5.386, 4.126, 0.442, 0.17, enamel);
    for (const y of [3.331, 3.637]) lit.box(s * 4.712, y, 5.479, 4.118, 0.024, 0.024, '#89f7ef');
    b.box(s * 6.44, 2.549, 5.2, 0.338, 0.587, 0.29, bronze);
    lit.box(s * 6.44, 2.549, 5.36, 0.214, 0.47, 0.073, '#ffd891');
    glow(s * 6.44, 2.549, 5.441, 1.37, '#ffac54', 0.55);
  }
  for (let i = -4; i <= 4; i++) {
    const x = i * 1.398;
    b.box(x, 0.32, 0.383, 1.384, 0.638, 0.702, deep);
    for (let j = 0; j < 3; j++) {
      const y = 0.14 + 0.174 * j;
      b.box(x, y, 0.76, 1.311, 0.16, 0.068, Math.abs(i) % 3 === 1 ? enamel : red);
      b.box(x, y + 0.026, 0.817, 0.721, 0.039, 0.037, steel);
      b.box(x + 0.528, y, 0.798, 0.113, 0.048, 0.024, '#fff1c1');
    }
    b.box(x, 0.616, 0.444, 1.401, 0.092, 0.895, '#ba8347');
    b.box(x, 0.572, 0.884, 1.398, 0.024, 0.032, brass);
    shade(x, 0.62, 1.169, 0.651);
  }
}
function ventilator(v) {
  const { b, root, kit } = v;
  const blades = [];
  for (const s of [-1, 1]) {
    const x = s * 4.263,
      y = 3.588;
    b.rod([x, y, 0.066], [x, y, 0.122], 0.459, ink, 30);
    b.place(new T.TorusGeometry(0.438, 0.039, 6, 30), brass, x, y, 0.164);
    const rotor = solids();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * tau;
      rotor.box(0.241 * Math.cos(a), 0.241 * Math.sin(a), 0, 0.317, 0.123, 0.052, steel, [0, 0, a - 0.29]);
    }
    const fan = attach(root, rotor, kit.material, false);
    fan.position.set(x, y, 0.175);
    blades.push(fan);
    for (let j = 0; j < 6; j++) {
      const a = (j * tau) / 6;
      b.rod([x, y, 0.248], [x + 0.441 * Math.cos(a), y + 0.441 * Math.sin(a), 0.217], 0.013, deep, 5);
    }
    b.rod([x, y, 0.174], [x, y, 0.263], 0.089, red, 16);
  }
  return (time) => blades.forEach((f, i) => (f.rotation.z = time * (i ? 0.0014 : 0.0018)));
}
export function repairShop(venue, open, redraw) {
  const { root } = venue;
  shell(venue);
  const rotate = ventilator(venue);
  const board = paintSurface(1024, 141, (g, w, h) => {
    g.fillStyle = '#16313e';
    g.fillRect(0, 0, w, h);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffdc99';
    g.font = '600 74px Inter, sans-serif';
    g.fillText('All skills   ↗', w / 2, h * 0.54);
  });
  bind(panel(root, board, 0, 3.114, 0.207, 2.146, 0.296, 0, false), 'skills-inventory', () =>
    open('/catalog/skills/')
  );
  venue.finish();
  // Keep the link to the complete inventory available even if the labels are offline.
  loadSkills(venue, redraw, open).catch((error) => console.warn('Skill labels unavailable', error));
  return rotate;
}
