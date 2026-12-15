import * as T from './vendor/three.module.min.js';
import { seeded, solids } from './geometry.js';
import {
  groupAt,
  attach,
  decoration,
  lantern,
  brass,
  bronze,
  limestone,
  molding,
  slab,
  tau
} from './village-kit.js';
import {
  pine,
  cherry,
  timber,
  honey,
  buff,
  clay,
  oval,
  line,
  lathe,
  vase,
  flowers,
  cottageKit
} from './cottage-kit.js';
import { kilim, tileMap, pillow, embroidery } from './cottage-textiles.js';
import { panel } from './room-surfaces.js';
import { cottageDoors } from './model.js';
import { moonWindow } from './cottage-window.js';
import { hearth } from './hearth.js';
import { roomObjects } from './cottage-items.js';

const half = 3.76,
  top = 3.48,
  front = 2.69;
function shell(kit) {
  const { root, b, metal, material, lit, glow, bulb, shadow } = kit;
  const rand = seeded(610);
  const floor = panel(root, tileMap(), 0, -0.005, -0.14, 7.56, 5.75);
  floor.rotation.x = -Math.PI * 0.5;
  floor.receiveShadow = true;
  const rug = panel(root, kilim(), -0.22, 0.005, -0.46, 4.92, 3.28);
  rug.rotation.set(-Math.PI / 2, 0, 0.019);
  rug.material.roughness = 1;
  rug.receiveShadow = true;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 137; i++) {
      const z = -2.093 + 0.024 * i;
      b.rod(
        [-0.22 + 2.448 * s - 0.019 * (z + 0.46), 0.006, z],
        [-0.22 + s * (2.5 + 0.05 * rand()) - 0.019 * (z + 0.46), 0.008, z + (rand() - 0.5) * 0.021],
        0.0066,
        i % 5 ? buff : clay,
        4
      );
    }
    const x = s * half;
    b.box(x + s * 0.045, top * 0.5, -0.153, 0.11, top, 5.77, '#f1ccac');
    b.box(x, 0.446, -0.15, 0.079, 0.796, 5.7, '#3f7770');
    for (let i = 0; i < 19; i++) b.box(x - s * 0.052, 0.412, -2.84 + i * 0.303, 0.083, 0.774, 0.025, pine);
    b.box(x - s * 0.048, 0.854, -0.15, 0.108, 0.073, 5.73, timber);
    b.box(x - s * 0.041, 0.091, -0.15, 0.135, 0.158, 5.73, timber);
    for (let j = 0; j < 20; j++) {
      const y = rand() * 2.2 + 0.91,
        z = rand() * 5.4 - 2.85;
      b.box(
        x - s * 0.013,
        y,
        z,
        0.009,
        rand() * 0.074 + 0.015,
        rand() * 0.236 + 0.068,
        j % 2 ? '#e4b898' : '#f8d7ad'
      );
    }
    b.box(s * 2.235, 0.458, front - 0.04, 2.994, 0.82, 0.133, '#598677');
    b.box(s * 2.235, 0.861, front - 0.054, 2.994, 0.063, 0.17, timber);
    b.box(s * 2.235, 0.074, front - 0.05, 2.994, 0.124, 0.15, timber);
    b.box(s * 3.636, 1.691, front - 0.142, 0.19, 3.382, 0.194, timber);
  }
  b.box(0, top * 0.5, front + 0.075, 7.56, top, 0.157, '#f3d09e');
  // Pegged rafters, with shallow boards between each beam.
  for (let i = 0; i < 28; i++) {
    b.box(
      -3.78 + 0.27 * (i + 0.5),
      top,
      -0.14,
      0.267,
      0.094,
      5.76,
      ['#9a5837', '#784432', '#905131', '#9c613e'][i % 4]
    );
  }
  for (let i = 0; i < 6; i++) {
    const z = -2.854 + i * 1.082;
    b.box(0, 3.301, z, 7.523, 0.269, 0.18, '#62352a');
    b.box(0, 3.178, z, 7.53, 0.031, 0.192, timber);
    for (const s of [-1, 1]) {
      b.rod([s * 3.737, 2.619, z], [s * 3.137, 3.244, z], 0.081, timber, 5);
      b.box(s * 3.512, 3.087, z, 0.51, 0.17, 0.247, cherry);
      b.cylinder(s * 3.33, 2.985, z, 0.084, 0.032, 0.123, honey);
    }
  }
  for (const x of [-3.6, -1.931, 1.481, 3.6]) b.box(x, 3.112, -0.187, 0.093, 0.083, 5.646, timber);
  // A cut brass lamp hangs low enough to catch the highlights in the glass.
  for (const [x, z, height, scale] of [
    [-0.25, -1.03, 2.632, 1.19],
    [2.43, 0.95, 2.662, 0.91],
    [-2.694, 0.906, 2.613, 0.87]
  ]) {
    const len = 3.2 - height;
    b.rod([x, 3.23, z], [x, height + 0.21, z], 0.01, bronze);
    for (let j = 0; j < (0.7 * len) / 0.051; j++)
      metal.place(new T.TorusGeometry(0.025, 0.006, 5, 8), brass, x, 3.19 - j * 0.046, z, [
        0,
        (j % 2) * 1.57,
        0
      ]);
    lantern(metal, lit, x, height, z, scale, '#ffe09a');
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8;
      metal.rod(
        [x + Math.cos(a) * scale * 0.115, height - 0.165 * scale, z + Math.sin(a) * scale * 0.115],
        [
          x + Math.cos(a + 0.764) * scale * 0.111,
          height + 0.13 * scale,
          z + Math.sin(a + 0.764) * scale * 0.111
        ],
        0.007,
        timber,
        5
      );
    }
    glow(x, height, z, 2 * scale, '#ffc450', 0.48);
  }
  const lamp = bulb(-0.227, 2.421, -0.936, '#ffc282', 4.66, 6.2);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(512, 512);
  lamp.shadow.normalBias = 0.018;
  lamp.shadow.bias = -0.00045;
  lamp.shadow.camera.near = 0.04;
  bulb(-2.87, 2.393, 1.15, '#ffb160', 4.8, 5.81);
  bulb(2.42, 2.483, 0.94, '#ffb169', 5.38, 6.003);
  const sky = new T.HemisphereLight('#fff1dd', '#d28a98', 0.578);
  root.add(sky);
  const doorGroup = groupAt(root, 0, 0, front - 0.136, Math.PI);
  const door = cottageDoors(doorGroup, material, 0, -0.355);
  const frame = solids(),
    pane = solids();
  for (const s of [-1, 1]) {
    for (let j = 0; j < 8; j++)
      frame.box(0.806 * s, 0.127 + j * 0.253, 0.031, 0.191, 0.245, 0.224, limestone[(j + 1) % 5]);
    for (const y of [0.107, 1.95]) frame.box(0.798 * s, y, 0.064, 0.235, 0.102, 0.253, buff);
  }
  molding(frame, 0, 2.02, 0.105, 0.718, 0.173, 0.172, limestone, 15);
  for (let j = 0; j < 16; j++) {
    const pt = (a, r) => [r * Math.cos(a), 2.02 + r * Math.sin(a), 0.011];
    const a = (j * Math.PI) / 16,
      end = a + Math.PI / 16;
    pane.face(
      [[0, 2.02, 0], pt(a, 0.73), pt(end, 0.73)],
      ['#49759f', '#255b67', '#81708e', '#19787c'][j % 4]
    );
    if (j % 2 === 0) frame.rod(pt(a, 0), pt(a, 0.716), 0.022, pine, 6);
  }
  for (const r of [0.22, 0.48, 0.682]) molding(frame, 0, 2.02, 0.038, r, 0.038, 0.06, [pine], 15);
  frame.box(0, 2.028, 0.051, 1.451, 0.099, 0.149, pine);
  attach(doorGroup, frame, material);
  attach(doorGroup, pane, new T.MeshBasicMaterial({ vertexColors: true }), false);
  for (const x of [-1.122, 1.122]) {
    lantern(metal, lit, x, 1.95, 2.408, 0.898);
    b.rod([x, 2.09, 2.63], [x, 2.21, 2.41], 0.023, bronze);
    glow(x, 1.936, 2.389, 1.73, '#ffd250', 0.54);
  }
  bulb(0.067, 2.05, 1.993, '#ffba6f', 2.45, 3.78);
  shadow(0, 0, 2.47, 2, 0.61);
  return door;
}

function divan(kit) {
  const { root, b, metal, lit, glow, shadow, bulb } = kit;
  const x = -0.245,
    z = -2.451;
  shadow(x, 0.008, z + 0.095, 4.29, 1.75, 0.91);
  slab(b, x, 0.216, z, 2.879, 0.219, 0.973, 0.079, '#693329');
  for (const s of [-1, 1])
    for (const ds of [-1, 1]) {
      const px = x + s * 1.31,
        pz = z + ds * 0.396;
      b.cylinder(px, 0.101, pz, 0.071, 0.047, 0.194, timber, 7);
      b.cylinder(px, 0.046, pz, 0.066, 0.059, 0.046, brass);
    }
  // Large rounded bolsters and individual seat cushions under a low window.
  for (const s of [-1, 1]) {
    slab(b, x + s * 1.35, 0.517, z, 0.175, 0.44, 0.953, 0.051, timber);
    oval(b, x + s * 1.35, 0.755, z, 0.123, 0.132, 0.518, '#247976');
    for (const ds of [-1, 1])
      b.rod([x + s * 1.35, 0.751, z + ds * 0.492], [x + s * 1.35, 0.751, z + ds * 0.522], 0.064, honey, 14);
  }
  for (let i = -1; i <= 1; i++) {
    const px = x + 0.84 * i;
    slab(b, px, 0.454, z, 0.837, 0.23, 0.884, 0.1, i % 2 ? '#1f7771' : '#297a78');
    for (const h of [0.366, 0.534]) slab(b, px, h, z, 0.843, 0.012, 0.892, 0.088, '#ebac69');
    b.box(px, 0.776, z - 0.295, 0.833, 0.577, 0.22, pine, [-0.12, 0, 0]);
  }
  for (let j = -13; j <= 13; j++)
    b.box(x + j * 0.097, 0.236, z + 0.494, 0.049, 0.049, 0.012, j % 2 ? honey : clay, [0, 0, 0.785]);
  const pads = [
    embroidery('#c64e31', honey, 1),
    embroidery('#285151', '#e26b38', 2),
    embroidery('#b76832', '#763029', 0)
  ];
  for (const [dx, y, d, size, angle, i] of [
    [-1.024, 0.82, 0.064, 0.543, 0.26, 0],
    [-0.612, 0.738, 0.178, 0.492, -0.12, 2],
    [0.217, 0.759, 0.078, 0.561, -0.04, 1],
    [0.906, 0.838, 0.099, 0.607, -0.31, 0],
    [0.64, 0.718, 0.257, 0.388, 0.19, 2]
  ]) {
    pillow(root, pads[i], x + dx, y, z + d, size, size * 0.89, angle, -0.18);
  }
  // A side table and a pleated reading light.
  const table = -1.988;
  slab(b, table, 0.709, -2.29, 0.717, 0.065, 0.654, 0.07, cherry);
  for (const d of [-1, 1])
    for (const f of [-1, 1])
      b.cylinder(table + 0.276 * d, 0.345, -2.286 + f * 0.245, 0.035, 0.021, 0.679, timber);
  b.box(table, 0.591, -2.29, 0.619, 0.197, 0.543, timber);
  b.box(table, 0.596, -2.017, 0.544, 0.141, 0.032, cherry);
  metal.lump(table, 0.597, -1.984, 0.029, 0.029, 0.043, honey, 0, 1);
  shadow(table, 0.009, -2.198, 1.14, 1.129, 0.65);
  const px = -1.91,
    pz = -2.601;
  metal.cylinder(px, 1.225, pz, 0.018, 0.02, 1.024, honey, 12);
  metal.cylinder(px, 0.795, pz, 0.098, 0.112, 0.098, bronze, 16);
  for (let i = 0; i < 40; i++) {
    const a = (i * tau) / 40,
      t = ((i + 1) * tau) / 40;
    const pos = (theta, h, r) => [px + Math.cos(theta) * r, h, pz + Math.sin(theta) * r];
    const A = pos(a, 1.493, 0.281),
      B = pos(t, 1.493, 0.281),
      C = pos(t, 1.836, 0.158),
      D = pos(a, 1.836, 0.158);
    lit.face([B, A, C, C, A, D], i % 2 ? '#ffe89a' : '#ffc065');
    for (const [v, u] of [
      [A, B],
      [C, D]
    ])
      metal.rod(v, u, 0.011, brass, 5);
  }
  glow(px, 1.633, pz + 0.118, 2.27, '#ffa33d', 0.79);
  bulb(px, 1.447, pz + 0.164, '#ffac53', 3.76, 3.13);
}
function coffee(kit) {
  const { root, b, metal, shadow } = kit;
  const x = -0.239,
    z = -0.782;
  shadow(x, 0.008, z, 2.14, 1.39, 0.86);
  slab(b, x, 0.407, z, 1.414, 0.092, 0.749, 0.126, timber);
  slab(b, x, 0.463, z, 1.435, 0.04, 0.762, 0.126, cherry);
  slab(b, x, 0.49, z, 1.314, 0.018, 0.632, 0.087, '#573341');
  for (const s of [-1, 1]) {
    for (const d of [-1, 1]) {
      const px = x + d * 0.567,
        pz = z + s * 0.249;
      lathe(
        b,
        px,
        0,
        pz,
        [
          [0.048, 0.001],
          [0.062, 0.019],
          [0.037, 0.063],
          [0.04, 0.218],
          [0.065, 0.271],
          [0.036, 0.327],
          [0.057, 0.392]
        ],
        timber,
        10
      );
      metal.cylinder(px, 0.3, pz, 0.064, 0.067, 0.028, honey);
      metal.box(px, 0.492, pz, 0.054, 0.054, 0.016, honey, [-1.571, 0.785, 0]);
    }
    for (let i = 0; i < 24; i++)
      b.box(
        x - 0.513 + i * 0.044,
        0.501,
        z + 0.275 * s,
        0.022,
        0.005,
        0.022,
        i % 2 ? buff : clay,
        [0, 0.785, 0]
      );
  }
  metal.cylinder(x - 0.142, 0.51, z, 0.263, 0.236, 0.02, honey, 36);
  metal.cylinder(x - 0.142, 0.525, z, 0.242, 0.247, 0.026, '#ba6e31', 36);
  for (const j of [0, 1]) {
    const px = x - 0.316 + 0.298 * j,
      pz = z + 0.039 + 0.066 * j;
    b.cylinder(px, 0.544, pz, 0.082, 0.062, 0.015, buff, 24);
    b.cylinder(px, 0.595, pz, 0.046, 0.032, 0.091, '#fff2d6', 20);
    b.cylinder(px, 0.631, pz, 0.046, 0.045, 0.009, clay, 20);
    b.cylinder(px, 0.643, pz, 0.042, 0.042, 0.003, '#381824', 20);
    b.place(new T.TorusGeometry(0.026, 0.006, 6, 12), buff, px + 0.044, 0.598, pz);
  }
  const px = x - 0.154,
    pz = z - 0.085;
  lathe(
    metal,
    px,
    0.54,
    pz,
    [
      [0.075, 0],
      [0.083, 0.022],
      [0.084, 0.109],
      [0.054, 0.182],
      [0.059, 0.192],
      [0.081, 0.206],
      [0.059, 0.231],
      [0.022, 0.259],
      [0, 0.26]
    ],
    '#fbc35b',
    19
  );
  for (const h of [0.554, 0.631, 0.752]) metal.cylinder(px, h, pz, 0.086, 0.086, 0.012, bronze, 21);
  line(
    metal,
    [
      [px + 0.069, 0.595, pz],
      [px + 0.119, 0.671, pz],
      [px + 0.184, 0.718, pz],
      [px + 0.205, 0.773, pz]
    ],
    0.019,
    brass
  );
  line(
    metal,
    [
      [px - 0.051, 0.725, pz],
      [px - 0.146, 0.735, pz],
      [px - 0.139, 0.679, pz],
      [px - 0.071, 0.62, pz]
    ],
    0.014,
    bronze
  );
  metal.lump(px, 0.818, pz, 0.02, 0.026, 0.02, bronze, 0, 1);
  vase(b, x + 0.396, 0.497, z - 0.103, 0.079, 0.186, pine);
  flowers(b, x + 0.396, 0.672, z - 0.103, 0.202);
  for (let i = 0; i < 2; i++) {
    const u = x + 0.331 + 0.022 * i,
      y = 0.502 + i * 0.036;
    b.box(u, y + 0.016, z + 0.139, 0.257, 0.03, 0.175, i ? clay : '#43736e', [0, 0.213 * i, 0]);
    b.box(u - 0.004, y + 0.016, z + 0.144, 0.245, 0.019, 0.17, buff, [0, 0.213 * i, 0]);
  }
  const haze = new T.Mesh(
    new T.PlaneGeometry(0.56, 0.33),
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 } },
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
    varying vec2 v;uniform float time;
    void main(){
      float u=v.x-.04*v.y*sin(7.*v.y-1.6*time)-.031*sin(v.y*14.-time*2.7)*v.y;
      float d=min(abs(u-.24),abs(u-.76));
      float a=exp(-d*d/(.00029+.002*v.y))*(1.-v.y)*(.24+.08*sin(time*2.3-v.y*8.));
      gl_FragColor=vec4(1.,.839,.704,a);
    }`
    })
  );
  haze.position.set(x - 0.166, 0.808, z + 0.083);
  root.add(decoration(haze));
  return (t) => {
    haze.material.uniforms.time.value = t;
  };
}
function air(root) {
  const rand = seeded(885),
    geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(Float32Array.from({ length: 3 * 360 }, rand), 3));
  const dust = new T.Points(
    geo,
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      uniforms: { time: { value: 0 } },
      vertexShader: `
      uniform float time;
      varying float flash;
      void main(){
        float phase=position.x*93.+position.z*19.;
        vec3 p=vec3(position.x*6.9-3.45, fract(position.y+.016*time)*3.1,position.z*4.86-2.65);
        p.x+=.12*cos(.57*time+phase);
        p.z+=.11*sin(.41*time+phase);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        flash=pow(.5+.5*cos(.94*time+phase),4.)*.52*smoothstep(.57,2.,-mv.z);
        gl_PointSize=clamp(7./max(.2,-mv.z),1.,4.);
      }`,
      fragmentShader: `varying float flash;void main(){gl_FragColor=vec4(1.,.69,.32,flash*(1.-smoothstep(.0,.5,length(gl_PointCoord-.5))));}`
    })
  );
  dust.frustumCulled = false;
  root.add(dust);
  return (t) => {
    dust.material.uniforms.time.value = t;
  };
}
export function buildCottage(redraw, catalog) {
  const group = new T.Group();
  const kit = cottageKit(group);
  const door = shell(kit);
  moonWindow(kit);
  divan(kit);
  const fire = hearth(kit),
    coffeeTime = coffee(kit),
    dust = air(group);
  const objects = roomObjects(kit, redraw, catalog);
  kit.finish();
  return {
    group,
    door,
    items: objects.items,
    visible: objects.visible,
    advance(time, calm) {
      const t = calm ? 2 : time * 0.001;
      fire(t);
      coffeeTime(t);
      dust(t);
      objects.animate(t, !calm);
    }
  };
}
