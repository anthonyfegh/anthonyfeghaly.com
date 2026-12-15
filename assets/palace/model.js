import * as T from './vendor/three.module.min.js';
import { solids, seeded } from './geometry.js';
import {
  attach,
  brass,
  bronze,
  cedar,
  groupAt,
  lantern,
  limestone,
  molding,
  paintSurface,
  pot,
  slab,
  tau
} from './village-kit.js';

const wash = '#fff1d2',
  stone = '#d9b395',
  green = '#147875',
  sea = '#319e91';
const tile = ['#be4836', '#da623c', '#ae3a39', '#e37443', '#a83c31', '#c95539'];

// A little four-sided roof, laid from the ridge outwards. The caps have a
// raised lip where one tile overlaps the next, including along the hips.
function roof(b, rand) {
  const edge = 3.54,
    run = 3.18,
    h = 1.83,
    ridge = 1.03,
    center = -0.22;
  const slope = h / run;
  const peak = edge + h;
  for (const sign of [-1, 1]) {
    const A = [-ridge, peak, center],
      B = [ridge, peak, center],
      C = [ridge + run, edge, center + sign * run],
      D = [-ridge - run, edge, center + sign * run];
    b.face([A, B, C, A, C, D], '#79342c');
    b.face(
      [
        [sign * ridge, peak, center],
        [sign * (run + ridge), edge, center + run],
        [sign * (run + ridge), edge, center - run]
      ],
      '#7c342d'
    );
    b.box(0, edge - 0.09, center + sign * run, 8.48, 0.19, 0.15, cedar);
    b.box(sign * 4.15, edge - 0.09, center, 0.15, 0.19, 6.32, cedar);
    for (let i = 0; i < 32; i++) {
      const along = (i - 15.5) * 0.258;
      b.rod(
        [along, edge - 0.21, center + sign * (run - 0.49)],
        [along, edge - 0.13, center + sign * (run + 0.01)],
        0.06,
        '#793e31',
        6
      );
    }
    for (const side of [false, true]) {
      const n = side ? 26 : 34,
        step = side ? (2 * run) / n : (2 * (run + ridge)) / n;
      for (let i = 0; i < n; i++) {
        const mid = (i + 0.5 - n / 2) * step;
        function top(u, v, bulge) {
          const y = peak - v * slope + bulge;
          return side ? [sign * (ridge + v), y, center + u] : [u, y, center + sign * v];
        }
        for (let j = 0; j < 10; j++) {
          const end = (run * (j + 1)) / 10 + 0.018;
          const start = Math.max((j * run) / 10, Math.abs(mid) - (side ? 0 : ridge) - 0.06);
          if (start > end - 0.001) continue;
          const tint = tile[Math.floor(rand() * tile.length)];
          const faces = [];
          for (let k = 0; k < 4; k++) {
            const l = mid + (k / 4 - 0.5) * step,
              r = l + step / 4;
            const y = 0.079 * Math.sin((k * Math.PI) / 4),
              z = 0.079 * Math.sin(((k + 1) * Math.PI) / 4);
            const a = top(l, start, y + 0.011),
              bb = top(r, start, z + 0.011);
            const c = top(r, end, z + 0.045),
              d = top(l, end, y + 0.045);
            faces.push(
              a,
              bb,
              c,
              a,
              c,
              d,
              c,
              d,
              top(l, end, y + 0.011),
              c,
              top(l, end, y + 0.011),
              top(r, end, z + 0.011)
            );
          }
          b.face(faces, tint);
        }
      }
    }
    for (const other of [-1, 1]) {
      const p = (t) => [other * (ridge + t * run), peak + 0.08 - h * t, center + t * run * sign];
      for (let i = 0; i < 11; i++) b.rod(p(i / 11), p((i + 1) / 11), 0.122, tile[i % 6], 9, 0.142);
    }
  }
  b.rod([-1.07, peak + 0.085, center], [1.07, peak + 0.085, center], 0.142, tile[1], 10);
  b.box(-2.56, 4.69, -0.39, 0.53, 1.34, 0.57, wash);
  for (const y of [5.18, 5.41]) b.box(-2.56, y, -0.39, 0.68, 0.13, 0.69, stone);
  for (const x of [-2.72, -2.4]) b.cylinder(x, 5.63, -0.39, 0.106, 0.145, 0.45, tile[1], 10);
}

function glassTexture() {
  return paintSurface(192, 256, (g, w, h) => {
    const glow = g.createRadialGradient(99, 123, 4, 91, 178, 180);
    glow.addColorStop(0, '#fff5b8');
    glow.addColorStop(0.63, '#ffc252');
    glow.addColorStop(1, '#e56a27');
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
    for (const side of [-1, 1]) {
      g.save();
      if (side < 0) {
        g.translate(w, 0);
        g.scale(-1, 1);
      }
      g.fillStyle = '#ff803c8a';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(72, 0);
      g.bezierCurveTo(58, 90, 30, 119, 21, 164);
      g.quadraticCurveTo(32, 197, 47, 256);
      g.lineTo(0, 256);
      g.fill();
      g.strokeStyle = '#ffdea76a';
      g.lineWidth = 5;
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.moveTo(18 * i, 0);
        g.lineTo(6 * i, 152);
        g.lineTo(12 * i, 256);
        g.stroke();
      }
      g.restore();
    }
    const rand = seeded(9128);
    for (let i = 0; i < 70; i++) {
      const x = rand() * w,
        y = h - rand() ** 2 * 46;
      g.fillStyle = '#7232474a';
      g.beginPath();
      g.ellipse(x, y, 3, 13, rand() * 3, 0, tau);
      g.fill();
    }
  });
}

function archedPane(parent, material, x, y, z, r, h) {
  const shape = new T.Shape();
  shape.moveTo(-r, 0);
  shape.lineTo(-r, h);
  shape.absarc(0, h, r, Math.PI, 0, true);
  shape.lineTo(r, 0);
  shape.closePath();
  const geo = new T.ShapeGeometry(shape, 20),
    uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + uv.getX(i) / (2 * r), uv.getY(i) / (h + r));
  const pane = new T.Mesh(geo, material);
  pane.position.set(x, y, z);
  parent.add(pane);
}

function windows(parent, kit, back = false) {
  const b = solids(),
    base = 1.06,
    head = 2.24,
    teal = '#137675',
    wood = '#804530',
    r = 0.574;
  const glass = new T.MeshBasicMaterial({ map: glassTexture() });
  const z = back ? 2.89 : 2.55;
  for (const x of [-2.23, 2.23]) {
    archedPane(parent, glass, x, base, z, r, head - base);
    molding(b, x, head, z + 0.09, r, 0.17, 0.23, limestone, 13);
    for (const side of [-1, 1]) {
      for (let k = 0; k < 4; k++)
        b.box(x + side * (r + 0.09), base + (k + 0.5) * 0.295, z, 0.18, 0.287, 0.166, limestone[(k + 2) % 5]);
      const cx = x + side * (r + 0.447);
      b.box(cx, head - 0.59, z - 0.012, 0.508, 1.35, 0.107, teal);
      for (const q of [-1, 1]) b.box(cx + q * 0.224, head - 0.59, z + 0.052, 0.055, 1.35, 0.048, sea);
      for (let j = 0; j < 12; j++)
        b.box(
          cx,
          base + 0.048 + j * 0.098,
          z + 0.055,
          0.407,
          0.071,
          0.061,
          j % 3 ? green : sea,
          [-0.34, 0, 0]
        );
      for (const yy of [base - 0.037, head + 0.031]) {
        b.box(cx, yy, z + 0.056, 0.506, 0.082, 0.062, sea);
        b.box(cx + side * 0.12, yy, z + 0.096, 0.217, 0.024, 0.016, bronze);
      }
    }
    for (const k of [-0.54, 0, 0.54]) b.box(x + k, 1.65, z + 0.035, 0.052, 1.21, 0.085, wood);
    for (const y of [1.08, 1.64, 2.23]) b.box(x, y, z + 0.035, 1.17, 0.064, 0.088, wood);
    for (let j = 1; j <= 5; j++) {
      const a = (j * Math.PI) / 6;
      b.rod([x, head, z + 0.044], [x + Math.cos(a) * r, head + Math.sin(a) * r, z + 0.044], 0.018, wood, 6);
    }
    molding(b, x, head, z + 0.072, 0.19, 0.04, 0.05, [wood], 9);
    slab(b, x, base - 0.077, z + 0.014, 1.68, 0.125, 0.51, 0.04, '#f1cb98');
    if (back) continue;
    b.box(x, 1.06, z + 0.265, 1.28, 0.222, 0.29, tile[1]);
    b.box(x, 1.18, z + 0.265, 1.36, 0.063, 0.355, '#ed8651');
    b.box(x, 1.086, z + 0.411, 1.32, 0.041, 0.045, '#813632');
    kit.flora.vine(x, 1.265, z + 0.314, 1.35, 0.32, 0.12);
    kit.glow(x, 1.99, z + 0.194, 3.98, '#ff9944', 0.51);
    kit.pool(x, 3.12, 2.6, 2.84, '#ff812e', 0.9);
  }
  attach(parent, b, kit.material);
}

// Both views use the same carved cedar leaves, with the pivot at each hinge.
export function cottageDoors(parent, material, z, offsetY = 0) {
  const door = groupAt(parent, 0, offsetY, z);
  const leaves = [];
  for (const d of [-1, 1]) {
    const hinge = groupAt(door, d * 0.68, 0, 0);
    const b = solids(),
      x = -d * 0.335,
      z = 0;
    b.box(x, 1.38, z + 0.01, 0.668, 2.018, 0.085, green);
    for (const dx of [-0.275, 0.275]) b.box(x + dx, 1.41, z + 0.067, 0.077, 1.97, 0.055, sea);
    for (const [y, h] of [
      [0.84, 0.49],
      [1.808, 0.79]
    ]) {
      b.box(x, y, z + 0.068, 0.48, h, 0.049, '#11565b');
      b.box(x, y, z + 0.102, 0.42, h - 0.071, 0.033, '#218b82');
      b.box(x, y, z + 0.123, 0.198, 0.198, 0.033, '#296760', [0, 0, Math.PI / 4]);
      b.box(x, y, z + 0.148, 0.118, 0.118, 0.019, '#209d8d', [0, 0, Math.PI / 4]);
    }
    for (const y of [0.49, 1.25, 2.3]) b.box(x, y, z + 0.085, 0.66, 0.082, 0.063, sea);
    b.box(x - d * 0.19, 1.41, z + 0.12, 0.081, 0.203, 0.033, brass);
    b.lump(x - d * 0.19, 1.43, z + 0.16, 0.047, 0.045, 0.049, brass, 0, 1);
    b.place(new T.TorusGeometry(0.056, 0.013, 6, 14), brass, x - d * 0.19, 1.38, z + 0.185);

    if (d < 0) b.box(0.672, 1.379, 0.071, 0.044, 2.014, 0.042, sea);
    attach(hinge, b, material);
    leaves.push(hinge);
  }
  door.swing = (openness) => {
    leaves[0].rotation.y = -openness * 1.55;
    leaves[1].rotation.y = openness * 1.55;
  };
  return door;
}

function doorway(parent, b, kit) {
  const z = 2.58,
    spring = 2.39;
  b.box(0, 1.38, z - 0.044, 1.47, 2.11, 0.113, '#0e4548');
  const light = new T.MeshBasicMaterial({ color: '#ffcd6b' });
  archedPane(parent, light, 0, spring - 0.08, z, 0.695, 0.08);
  molding(b, 0, spring, z + 0.135, 0.72, 0.19, 0.26, limestone, 15);
  for (let i = 1; i < 8; i++) {
    const a = (i * Math.PI) / 8;
    b.rod(
      [0, spring, z + 0.023],
      [0.718 * Math.cos(a), spring + 0.718 * Math.sin(a), z + 0.023],
      0.025,
      green,
      5
    );
  }
  for (const r of [0.22, 0.52, 0.672]) molding(b, 0, spring, z + 0.067, r, 0.034, 0.073, [green], 15);
  for (const d of [-1, 1]) {
    for (let i = 0; i < 7; i++)
      b.box(d * 0.815, 0.44 + (i + 0.5) * 0.28, z + 0.04, 0.195, 0.275, 0.205, limestone[(i + 3) % 5]);
  }
  const door = cottageDoors(parent, kit.material, z);
  b.box(0, spring - 0.012, z + 0.04, 1.44, 0.102, 0.136, green);
  for (let i = 0; i < 3; i++)
    slab(b, 0, 0.202 + i * 0.112, 3.22 - i * 0.23, 2.16 - i * 0.18, 0.13, 0.66, 0.07, limestone[i]);
  kit.glow(0, 2.68, z + 0.152, 1.78, '#ff973e', 0.33);
  for (const side of [-1, 1]) {
    const x = side * 1.115;
    b.rod([x, 2.63, z - 0.133], [x, 2.69, z + 0.267], 0.023, bronze);
    b.rod([x, 2.69, z + 0.267], [x, 2.545, z + 0.267], 0.013, bronze);
    lantern(b, kit.lamps, x, 2.32, z + 0.267, 1.06);
    kit.glow(x, 2.33, z + 0.267, 2.64, '#ff933a', 0.91);
  }
  return door;
}

function chimney(parent, elapsed) {
  const geometry = new T.BufferGeometry(),
    seeds = [];
  for (let i = 0; i < 19; i++) seeds.push(i / 19, Math.sin(i * 72), Math.cos(i * 31));
  geometry.setAttribute('position', new T.Float32BufferAttribute(seeds, 3));
  const mat = new T.ShaderMaterial({
    uniforms: { time: elapsed, scale: { value: 700 } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float time,scale; varying float opacity;
      void main(){
        float t=fract(position.x+time*.115);
        vec3 p=vec3(-2.56-.55*t-1.6*t*t+.1*position.y+.22*sin(t*9.-time*.7)*t,5.77+t*2.9,-.39+.34*t*position.z);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(scale*(.42+1.6*t)/max(.3,-mv.z),3.,164.);
        opacity=.214*smoothstep(.0,.12,t)*(1.-smoothstep(.15,.96,t));
      }`,
    fragmentShader: `
      varying float opacity;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(.71,.74,.92,opacity*(1.-smoothstep(.0,1.,r)));
      }`
  });
  const smoke = new T.Points(geometry, mat);
  const size = new T.Vector2();
  smoke.frustumCulled = false;
  smoke.onBeforeRender = (renderer) => {
    mat.uniforms.scale.value = renderer.getDrawingBufferSize(size).y;
  };
  parent.add(smoke);
}

export function makeHouse(parent, kit) {
  const b = solids(),
    rand = seeded(4628);
  b.box(0, 1.845, -0.19, 7.56, 3.4, 5.38, wash);
  b.box(0, 0.31, -0.17, 7.73, 0.54, 5.52, stone);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      for (const edge of [2.478, -2.842])
        b.box(side * 3.682, 0.34 + i * 0.29, edge, 0.24 + (i % 2 ? 0.13 : 0), 0.284, 0.21, limestone[i % 5]);
    }
    for (let i = 0; i < 4; i++) {
      const z = 2 - i * 1.36;
      b.box(side * 3.783, 1.76, z, 0.033, 1.15, 0.84, '#ae9278');
      b.box(side * 3.81, 1.76, z, 0.051, 1.04, 0.71, i === 0 ? '#abbe94' : green);
      for (let k = 0; k < 9; k++) b.box(side * 3.858, 1.31 + k * 0.11, z, 0.067, 0.067, 0.673, sea);
      b.box(side * 3.86, 1.157, z, 0.28, 0.1, 0.97, stone);
    }
    for (let i = 0; i < 20; i++)
      b.box(
        (i - 9.5) * 0.38,
        0.49,
        side > 0 ? 2.606 : -2.934,
        0.37,
        0.24 + rand() * 0.125,
        0.079,
        limestone[i % 5]
      );
    b.box(0, 3.303, side > 0 ? 2.55 : -2.91, 7.86, 0.11, 0.178, '#edd0ab');
    b.rod([side * 3.69, 0.2, 2.635], [side * 3.69, 3.52, 2.635], 0.041, '#927754', 9);
  }
  // Patch repairs and individual sandstone corners interrupt the limewash.
  for (let i = 0; i < 78; i++) {
    const x = (rand() - 0.5) * 7.46,
      y = 0.55 + rand() ** 2 * 2.7;
    const r = rand() * 0.13;
    b.face(
      [
        [x - r, y, 2.503],
        [x - 0.4 * r, y + 0.4 * r, 2.503],
        [x + 0.56 * r, y + 0.5 * r, 2.503],
        [x - r, y, 2.503],
        [x + 0.56 * r, y + 0.5 * r, 2.503],
        [x + r, y - 0.26 * r, 2.503]
      ],
      i % 2 ? '#e1c4a4' : '#f1d4ae'
    );
  }
  roof(b, rand);
  windows(parent, kit);
  windows(groupAt(parent, 0, 0, 0, Math.PI), kit, true);
  const door = doorway(parent, b, kit);
  for (const x of [-3.15, -1.23, 3.32, 1.12, -4.24, 4.29]) {
    const z = Math.abs(x) > 4 ? 3.72 : 3.08 + rand() * 0.24;
    const r = 0.155 + rand() * 0.205;
    const top = pot(b, x, 0.158, z, r, x > 0 ? tile[3] : tile[1]);
    kit.flora.spray(x, top + 0.11, z, r * 1.94);
    kit.flora.vine(x, top + 0.16, z, r * 1.73, 0.42, r * 0.7);
    kit.shade(x, z, r * 1.65, r * 1.62);
  }
  // Bougainvillea grows from the wall and hangs over the shutters.
  for (const s of [-1, 1]) {
    const x = 3.38 * s;
    b.rod([x, 0.11, 2.88], [x + s * 0.2, 1.65, 2.67], 0.071, '#624137', 7, 0.044);
    b.rod([x + s * 0.2, 1.65, 2.67], [x - 0.34 * s, 3.21, 2.72], 0.047, '#77503a', 7, 0.034);
    kit.flora.vine(x, 3.27, 2.945, s > 0 ? 2.1 : 1.55, 1.11, 0.45);
    kit.flora.vine(x, 2.52, 2.79, 0.65, 1.97, 0.42);
    kit.flora.vine(x - s * 1.03, 3.28, 2.95, 1.47, 0.56, 0.45);
  }
  for (const x of [-2.26, 2.26]) kit.glow(x, 1.85, -3.04, 3.14, '#ffc16a', 0.32);
  kit.shade(0, 2.68, 6.5, 1.63, 0.8);
  const plaque = paintSurface(384, 132, (g, w, h) => {
    g.fillStyle = '#14364b';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffdb94';
    g.lineWidth = 4;
    g.strokeRect(7, 7, w - 14, h - 14);
    g.fillStyle = '#fff0c8';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '64px Georgia, serif';
    g.fillText('أهلاً وسهلاً', w / 2, h / 2 + 3);
  });
  const sign = new T.Mesh(new T.PlaneGeometry(0.61, 0.21), new T.MeshBasicMaterial({ map: plaque }));
  sign.position.set(-1.164, 1.736, 2.69);
  parent.add(sign);
  attach(parent, b, kit.material);
  chimney(parent, kit.elapsed);
  return door;
}
