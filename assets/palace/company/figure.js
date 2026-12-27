import * as T from '../vendor/three.module.min.js';
import { solids } from '../geometry.js';
import { brass, bronze, lantern } from '../village-kit.js';
import { hats } from './looks.js';

// Somebody out for a walk at night, in a long coat with a short cape and with a lantern
// of their own. The face is in the shadow, and only the eyes show where they're looking.
//
// They face north (-Z) and are cut into pieces that each hang on one joint. gait.js puts the
// joints where they belong. All sizes are for somebody small, and `tall` makes them grow
// until their eyes are as high as the visitor's.
export const joints = ['body', 'head', 'eyes', 'armR', 'handR', 'armL', 'handL', 'legR', 'footR', 'legL', 'footL', 'lamp'];
export const size = {
  tall: 1.12,
  hip: 0.8,
  thigh: 0.4,
  shin: 0.4,
  stance: 0.082,
  shoulder: [0.136, 0.355],
  arm: 0.25,
  hand: 0.245,
  neck: 0.52,
  eyes: 0.108,
  // Where the light is, below the hand that carries it.
  light: 0.19
};

// Cloth and light take their colour from the look. Everything else is painted.
const dyed = (dye) => (shade = 1) => ({ dye, shade }),
  coat = dyed(1),
  scarf = dyed(2),
  light = dyed(3)(),
  eye = dyed(4)(),
  shadow = '#251a38',
  leather = '#5d3327',
  sole = '#2b1a24',
  glove = '#3a2740';

// Rings of a cone, a skirt or a sleeve: how high, how wide and how deep each of them is,
// and how far back it sits. `paint` gets the ring and the side.
function rings(b, list, sides, paint, from = 0, to = sides) {
  const at = ([y, rx, rz = rx, back = 0], i) => {
    const a = (i / sides) * Math.PI * 2;
    return [Math.sin(a) * rx, y, -Math.cos(a) * rz + back];
  };
  for (let r = 0; r < list.length - 1; r++)
    for (let i = from; i < to; i++) {
      const [a, z] = [i - 0.5, i + 0.5].map((k) => at(list[r], k)),
        [c, d] = [i - 0.5, i + 0.5].map((k) => at(list[r + 1], k));
      b.face([a, z, d, a, d, c], typeof paint === 'function' ? paint(r, i) : paint);
    }
}
function strip(b, loops, paint) {
  for (let r = 0; r < loops.length - 1; r++)
    for (let i = 0; i < loops[r].length - 1; i++) {
      const [a, z, c, d] = [loops[r][i], loops[r][i + 1], loops[r + 1][i], loops[r + 1][i + 1]];
      b.face([a, z, d, a, d, c], paint(r, i));
    }
}
// Round a path that bends: x, y, z and how thick it is there.
function tube(b, path, sides, paint) {
  const points = path.map(([x, y, z]) => new T.Vector3(x, y, z)),
    turn = new T.Quaternion(),
    way = new T.Vector3();
  strip(
    b,
    path.map(([, , , r], k) => {
      way.subVectors(points[Math.min(k + 1, path.length - 1)], points[Math.max(k - 1, 0)]).normalize();
      turn.setFromUnitVectors(new T.Vector3(0, 1, 0), way);
      return Array.from({ length: sides + 1 }, (_, i) => {
        const a = (i / sides) * Math.PI * 2;
        return new T.Vector3(Math.sin(a) * r, 0, -Math.cos(a) * r).applyQuaternion(turn).add(points[k]).toArray();
      });
    }),
    paint
  );
}
const ball = (b, x, y, z, w, h, d, paint, around = 10, up = 7) => b.place(new T.SphereGeometry(1, around, up), paint, x, y, z, [0, 0, 0], [w, h, d]);

// The cape hides where the arms begin, and the scarf lies on it.
export const cape = [[0.185, 0.262, 0.208], [0.212, 0.259, 0.205], [0.3, 0.239, 0.182], [0.415, 0.172, 0.13], [0.5, 0.078, 0.078]];
const skirt = [[-0.45, 0.292, 0.25], [-0.395, 0.284, 0.243], [-0.38, 0.281, 0.241], [-0.19, 0.236, 0.2], [0.03, 0.176, 0.142], [0.2, 0.19, 0.15], [0.38, 0.165, 0.13], [0.49, 0.08, 0.08]];
function body(b) {
  rings(b, skirt, 14, (r, i) => (r === 0 ? scarf(0.86) : r === 1 ? brass : coat(i % 2 ? 0.88 : 1)));
  // A seam down the front, with a button on every hand's breadth.
  const front = (y) => {
    const i = skirt.findIndex(([top]) => top >= y),
      [[low, , a], [high, , z]] = [skirt[i - 1], skirt[i]];
    return -Math.cos(Math.PI / 14) * (a + ((z - a) * (y - low)) / (high - low)) - 0.003;
  };
  const seam = [0.2, 0.03, -0.19, -0.376];
  strip(b, seam.map((y) => [0.026, 0.034].map((x) => [x, y, front(y)])), () => coat(0.5));
  for (const y of [0.135, 0.04, -0.055, -0.15]) ball(b, 0, y, front(y), 0.0135, 0.0135, 0.008, brass, 7, 5);
  rings(b, cape, 14, (r, i) => (r === 0 ? brass : coat(i % 2 ? 0.96 : 1.1)));
  // A scarf, pulled up over the chin.
  b.place(new T.TorusGeometry(0.083, 0.043, 7, 13).rotateX(Math.PI / 2), scarf(), 0, 0.525, -0.004, [0.06, 0, 0], [1.03, 1, 0.98]);
  b.place(new T.TorusGeometry(0.084, 0.031, 6, 13).rotateX(Math.PI / 2), scarf(0.84), 0, 0.565, -0.006, [-0.07, 0.3, 0.03]);
}
// The end of the scarf lies flat here, from the neck to the fringe. The picture bends it.
function tail(b) {
  const n = 9,
    w = 0.05,
    t = 0.008;
  for (let i = 0; i < n; i++) {
    const [y, z] = [i / n, (i + 1) / n],
      wide = [w * (0.72 + 0.28 * Math.min(1, y * 3)), w * (0.72 + 0.28 * Math.min(1, z * 3))],
      paint = i === n - 1 ? brass : scarf(i === n - 2 ? 0.78 : i % 2 ? 0.92 : 1);
    for (const s of [-1, 1])
      b.face([[-wide[0], y, s * t], [wide[0], y, s * t], [wide[1], z, s * t], [-wide[0], y, s * t], [wide[1], z, s * t], [-wide[1], z, s * t]], paint);
  }
}
function head(b, eyes) {
  ball(b, 0, 0.1, 0, 0.116, 0.128, 0.114, shadow, 12, 9);
  for (const s of [-1, 1]) ball(eyes, s * 0.043, 0, -0.106, 0.0165, 0.0275, 0.012, eye, 10, 8);
}

const worn = {
  brim(b) {
    rings(b, [[0.142, 0.262], [0.15, 0.268], [0.163, 0.13]], 18, scarf(0.92));
    rings(b, [[0.142, 0.262], [0.146, 0.09]], 18, scarf(0.6));
    rings(b, [[0.155, 0.124], [0.187, 0.122]], 14, () => coat(0.92));
    rings(b, [[0.187, 0.121], [0.262, 0.104, 0.112], [0.284, 0.075, 0.085], [0.27, 0.001, 0.05]], 14, (r, i) => scarf(i % 2 ? 0.95 : 1));
  },
  hood(b) {
    // An arch around the face, drawn out to a point at the back.
    const arch = ([z, y, rx, ry]) =>
        Array.from({ length: 11 }, (_, i) => {
          const a = -0.92 + (i / 10) * (Math.PI + 1.84);
          return [-Math.cos(a) * rx, y + Math.sin(a) * ry, z];
        }),
      arches = [[-0.1, 0.1, 0.112, 0.122], [-0.052, 0.104, 0.139, 0.146], [0.03, 0.11, 0.146, 0.156], [0.096, 0.122, 0.119, 0.146], [0.142, 0.158, 0.071, 0.106], [0.196, 0.214, 0.004, 0.012]].map(arch);
    strip(b, arches, (r, i) => coat(r === 0 ? 0.8 : i % 2 ? 0.94 : 1.07));
    for (let i = 0; i < 10; i++) b.rod(arches[0][i], arches[0][i + 1], 0.0095, brass, 5);
  },
  cap(b) {
    b.place(new T.SphereGeometry(1, 14, 7), scarf(), 0, 0.182, 0.018, [0.14, 0, 0], [0.153, 0.056, 0.156]);
    b.place(new T.CylinderGeometry(0.12, 0.121, 0.044, 14), scarf(0.72), 0, 0.15, 0.002);
    // The peak keeps the light off the eyes.
    const edge = (r, y) => Array.from({ length: 8 }, (_, i) => {
      const a = (i / 7 - 0.5) * 2.5;
      return [Math.sin(a) * r * 0.98, y - (1 - Math.cos(a)) * 0.012, -Math.cos(a) * r - (r > 0.13 ? 0.018 : 0)];
    });
    strip(b, [edge(0.118, 0.158), edge(0.176, 0.139), edge(0.174, 0.13), edge(0.118, 0.146)], (r) => scarf(r === 0 ? 0.62 : 0.42));
    ball(b, 0, 0.237, 0.022, 0.014, 0.009, 0.014, brass, 7, 5);
  },
  bobble(b) {
    rings(b, [[0.118, 0.128], [0.178, 0.131]], 16, (r, i) => scarf(i % 2 ? 0.76 : 1));
    rings(b, [[0.178, 0.126], [0.222, 0.115], [0.26, 0.083], [0.284, 0.028]], 16, (r, i) => coat(i % 2 ? 0.98 : 1.12));
    b.lump(0, 0.31, 0, 0.046, 0.044, 0.046, scarf(), 0.4, 1);
  },
  bowler(b) {
    rings(b, [[0.172, 0.176, 0.19], [0.158, 0.168, 0.182], [0.15, 0.118, 0.12]], 16, scarf(0.94));
    rings(b, [[0.152, 0.121, 0.125], [0.182, 0.12, 0.124]], 16, () => coat(0.92));
    rings(b, [[0.182, 0.119, 0.123], [0.225, 0.112, 0.116], [0.262, 0.081, 0.084], [0.278, 0.028, 0.03]], 16, (r, i) => scarf(i % 2 ? 0.95 : 1));
  },
  nightcap(b) {
    rings(b, [[0.118, 0.13], [0.168, 0.132]], 14, scarf());
    // It leans over to one side, with a ball at the end.
    const path = [[0, 0.15, 0, 0.129], [0, 0.172, 0, 0.129], [0.008, 0.212, 0.006, 0.117], [0.022, 0.252, 0.016, 0.097], [0.058, 0.29, 0.032, 0.072], [0.108, 0.298, 0.052, 0.049], [0.148, 0.268, 0.068, 0.032], [0.166, 0.222, 0.078, 0.017]];
    tube(b, path, 12, (r) => (r % 2 ? scarf(0.95) : coat(1.04)));
    ball(b, 0.17, 0.198, 0.081, 0.032, 0.032, 0.032, scarf(), 9, 7);
  },
  beret(b) {
    b.place(new T.CylinderGeometry(0.119, 0.121, 0.034, 14), scarf(0.7), 0, 0.146, 0);
    b.place(new T.SphereGeometry(1, 16, 7), scarf(), 0.026, 0.186, 0.014, [0.05, 0, -0.17], [0.176, 0.046, 0.172]);
    b.rod([0.034, 0.224, 0.013], [0.043, 0.256, 0.01], 0.007, scarf(0.7), 5);
  }
};

function arm(b) {
  ball(b, 0, 0, 0, 0.055, 0.055, 0.055, coat(0.9), 9, 6);
  b.rod([0, 0, 0], [0, -size.arm, 0], 0.055, coat(0.9), 9, 0.049);
  ball(b, 0, -size.arm, 0, 0.05, 0.05, 0.05, coat(0.9), 9, 6);
}
function hand(b) {
  b.rod([0, 0, 0], [0, -size.hand + 0.055, 0], 0.049, coat(0.97), 9, 0.053);
  b.cylinder(0, -size.hand + 0.052, 0, 0.0575, 0.0575, 0.03, scarf(0.9), 9);
  ball(b, 0, -size.hand, 0, 0.037, 0.048, 0.041, glove, 8, 6);
}
function leg(b) {
  b.rod([0, 0.02, 0], [0, -size.thigh, 0], 0.07, shadow, 8, 0.054);
}
function foot(b) {
  b.rod([0, 0.02, 0], [0, -0.16, 0], 0.053, shadow, 8, 0.045);
  rings(b, [[-0.31, 0.05, 0.056], [-0.17, 0.06, 0.063], [-0.15, 0.063, 0.066]], 9, (r) => (r ? '#8a5133' : leather));
  ball(b, 0, -0.335, -0.032, 0.054, 0.05, 0.108, leather, 9, 6);
  b.box(0, -size.shin + 0.013, -0.03, 0.098, 0.026, 0.214, sole);
}
function lamp(b) {
  // The kit's own lantern, on a ring that fits a hand.
  lantern(b, b, 0, -size.light, 0, 0.6, light);
  b.place(new T.TorusGeometry(0.034, 0.0065, 6, 14), bronze, 0, -0.022, 0);
  for (const s of [-1, 1]) b.rod([s * 0.09, -size.light + 0.1, 0], [s * 0.026, -0.044, 0], 0.005, bronze, 4);
}

// Everything in one shape: which joint it hangs on, where its colour comes from, the hat
// it belongs to, and how much it moves like cloth.
export function figure() {
  const position = [],
    color = [],
    rig = [],
    cloth = [],
    tint = new T.Color();
  function add(joint, draw, { hat = 0, hang } = {}) {
    const b = solids();
    draw(b);
    for (const { geometry, color: paint } of b.surfaces) {
      const p = geometry.attributes.position,
        { index } = geometry,
        dye = paint.dye || 0;
      if (dye) tint.setScalar(paint.shade);
      else tint.set(paint);
      for (let i = 0, n = index ? index.count : p.count; i < n; i++) {
        const j = index ? index.getX(i) : i,
          at = [p.getX(j), p.getY(j), p.getZ(j)];
        position.push(...at);
        color.push(tint.r, tint.g, tint.b);
        rig.push(joints.indexOf(joint), dye, hat);
        cloth.push(...(hang ? hang(at) : [0, 0]));
      }
      geometry.dispose();
    }
  }
  const eyes = solids();
  add('body', body, { hang: ([, y]) => [Math.min(1, Math.max(0, (0.03 - y) / 0.48)), 0] });
  add('body', tail, { hang: ([, y]) => [y, 1] });
  add('head', (b) => head(b, eyes));
  add('eyes', (b) => b.surfaces.push(...eyes.surfaces));
  hats.forEach((name, i) => add('head', worn[name], { hat: i + 1 }));
  for (const s of 'RL') {
    add('arm' + s, arm);
    add('hand' + s, hand);
    add('leg' + s, leg);
    add('foot' + s, foot);
  }
  add('lamp', lamp);
  const geometry = new T.BufferGeometry();
  for (const [name, list, n] of [['position', position, 3], ['color', color, 3], ['rig', rig, 3], ['cloth', cloth, 2]])
    geometry.setAttribute(name, new T.Float32BufferAttribute(list, n));
  geometry.computeVertexNormals();
  return geometry;
}
