import * as T from './vendor/three.module.min.js';
import { seeded, solids } from './geometry.js';
import { attach, decoration, paintSurface, tau, molding, limestone } from './village-kit.js';
import { pine, honey, dark, buff, clay, timber, spillPlant, vase } from './cottage-kit.js';

// An actual opening to a miniature second hillside. A 360° painted horizon
// stays distant as the nearer cypresses slide past the stone mullions.
function valley({ root, glow }) {
  const rand = seeded(71735);
  const texture = paintSurface(4096, 1024, (g, w, h) => {
    const gradient = g.createLinearGradient(0, 384, 0, 556);
    ['#0c153e', '#173977', '#3862a8', '#d88891', '#ffbd82'].forEach((c, i) =>
      gradient.addColorStop(i / 4, c)
    );
    g.fillStyle = gradient;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6200; i++) {
      const x = rand() * w,
        y = rand() * 530;
      g.globalAlpha = rand() ** 2 * 0.79;
      g.fillStyle = '#fffcde';
      g.fillRect(x, y, rand() * 2 + 0.46, rand() * 2 + 0.4);
    }
    g.globalAlpha = 1;
    const x = w * 0.518,
      y = 443;
    const moon = g.createRadialGradient(x, y, 12, x, y, 52);
    moon.addColorStop(0, '#ffffcb');
    moon.addColorStop(0.24, '#b9cffda1');
    moon.addColorStop(0.42, '#9ccfff54');
    moon.addColorStop(1, '#6994ff00');
    g.fillStyle = moon;
    g.fillRect(x - 104, y - 104, 208, 208);
    g.fillStyle = '#fffbd9';
    g.beginPath();
    g.arc(x, y, 13.7, 0, tau);
    g.fill();
    for (let i = 0; i < 60; i++) {
      const p = rand() * w,
        q = 440 + rand() * 53;
      g.fillStyle = '#ffe0e114';
      g.beginPath();
      g.ellipse(p, q, rand() * 130 + 52, rand() * 4 + 1, 0, 0, tau);
      g.fill();
    }
    for (const [k, c] of ['#58639a', '#374676', '#222e58', '#192642', '#10263b'].entries()) {
      g.beginPath();
      g.moveTo(0, h);
      g.fillStyle = c;
      for (let d = 0; d <= w + 14; d += 14) {
        const r = 483 + k * 22 + Math.sin(d * 0.015 + k * 3) * 13 + Math.sin(d * 0.036 - k) * 10 + rand() * 6;
        g.lineTo(d, r);
        if (k > 0)
          for (let v = 0; v < 8; v++) {
            g.fillStyle = rand() < 0.22 ? '#ffe89a' : '#ef9e5e';
            g.fillRect(d + rand() * 16, r + rand() * 41 + 7, rand() * 3, rand() * 3);
          }
      }
      g.lineTo(w, h);
      g.closePath();
      g.fillStyle = c;
      g.fill();
      if (k === 0) continue;
      for (let d = 0; d < w; d += 5 + rand() * 68) {
        const r =
          483 + k * 22 + Math.sin(d * 0.015 + k * 3) * 13 + Math.sin(d * 0.036 - k) * 10 + rand() * 15;
        const roof = r - 5 - rand() * 8,
          width = 8 + rand() * 17;
        g.fillStyle = c;
        g.fillRect(d, roof, width, r + 8 - roof);
        for (let l = 0; l < width - 4; l += 5) {
          g.fillStyle = rand() > 0.37 ? '#ffc872' : '#bf7154';
          if (rand() > 0.26) g.fillRect(d + 2 + l, roof + 2, 1.8, 2.4);
        }
      }
    }
  });
  const sky = new T.Mesh(
    new T.CylinderGeometry(21, 21, 32, 144, 1, true),
    new T.MeshBasicMaterial({ map: texture, side: T.BackSide })
  );
  sky.position.y = 1.6;
  root.add(decoration(sky));
  const b = solids();
  for (let i = 0; i < 28; i++) {
    const x = rand() * 25 - 12,
      z = -6 - rand() * 6;
    if (Math.abs(x) < 1.9) continue;
    const y = rand() * 1.8;
    b.rod([x, -1.7, z], [x, y, z], 0.081, '#141636');
    b.lump(x, y, z, 0.22 + rand() * 0.41, 0.97 + rand(), 0.43, '#103447', 0, 1);
  }
  for (let i = 0; i < 22; i++) {
    const x = -9 + rand() * 18,
      z = -6 - rand() * 5,
      y = 0.7 + rand() * 0.4;
    b.box(x, y - 0.8, z, 1.58, 1.18, 0.92, '#373555');
    b.place(new T.ConeGeometry(1.2, 0.46, 4), '#592f48', x, y - 0.01, z, [0, 0.78, 0], [1, 0.93, 0.64]);
    for (let j = 0; j < 3; j++) {
      const u = x - 0.52 + 0.5 * j;
      b.box(u, y - 0.52, z + 0.47, 0.17, 0.24, 0.05, rand() > 0.33 ? '#ffae63' : '#ffdd9b');
      glow(u, y - 0.51, z + 0.52, 0.93, '#ffb96a', 0.67);
    }
  }
  attach(root, b, new T.MeshBasicMaterial({ vertexColors: true }), false);
}

function curtain(root, x, d) {
  const geo = new T.PlaneGeometry(1, 1, 38, 34),
    pos = geo.attributes.position;
  const color = [];
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5,
      v = 0.5 - pos.getY(i);
    const tie = Math.exp(-((v - 0.674) ** 2) * 21);
    const fold = Math.cos(u * tau * 4.5 + v * 0.49);
    const sweep = 0.53 - 0.38 * tie + 0.25 * (1 - v);
    const hem = Math.sin(6.7 * u + v) * 0.019;
    pos.setXYZ(
      i,
      x + d * (0.18 * tie + 0.15 * v + (u - 0.5) * sweep),
      3.12 - v * 2.99 + hem,
      -2.62 + fold * 0.054 + Math.sin(v * 5.4) * 0.06
    );
    const trim = (v > 0.9 && v < 0.934) || u < 0.071 || u > 0.94;
    color.push(...new T.Color(trim ? '#e1ac58' : '#a83931').multiplyScalar(0.8 + fold * 0.27).toArray());
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geo.computeVertexNormals();
  const cloth = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
  root.add(cloth);
  cloth.receiveShadow = true;
}
export function moonWindow(kit) {
  const { root, b, metal, bulb, glow, lit } = kit;
  valley(kit);
  const center = -0.29,
    wall = -2.995;
  const back = (l, r, low, top) =>
    b.box((l + r) / 2, (low + top) / 2, wall - 0.055, r - l, top - low, 0.11, '#eac397');
  const bays = [
    [center - 1.11, 0.428, 2.095],
    [center, 0.525, 2.33],
    [center + 1.11, 0.428, 2.095]
  ];
  back(-3.801, 3.8, 0, 1.021);
  let edge = -3.801;
  const glass = ['#3aa8ab', '#d88143', '#9a425f', '#34638f', '#ffd071'];
  for (const [index, [cx, r, spring]] of bays.entries()) {
    back(edge, cx - r, 1.021, 3.49);
    edge = cx + r;
    const panes = 18;
    for (let i = 0; i < panes; i++) {
      const a = (i * Math.PI) / panes,
        t = ((i + 1) * Math.PI) / panes;
      const A = [cx + r * Math.cos(a), spring + r * Math.sin(a), wall],
        B = [cx + r * Math.cos(t), spring + r * Math.sin(t), wall],
        C = [A[0], 3.49, wall],
        D = [B[0], 3.49, wall];
      b.face([A, C, D, A, D, B], '#eac397');
      const p = (angle, rad) => [cx + rad * Math.cos(angle), spring + rad * Math.sin(angle), wall + 0.015];
      lit.face(
        [p(a, r * 0.97), p(t, r * 0.97), p(t, r * 0.59), p(a, r * 0.97), p(t, r * 0.59), p(a, r * 0.59)],
        glass[(index + i) % 5]
      );
      if (i % 2 === 0) b.rod(p(a, r * 0.11), p(a, r), 0.018, dark, 6);
    }
    molding(b, cx, spring, wall + 0.11, r, 0.106, 0.24, limestone, 17);
    for (const rad of [r * 0.17, r * 0.55, r * 0.94])
      molding(b, cx, spring, wall + 0.048, rad, 0.03, 0.067, [pine], 17);
    b.box(cx, spring, wall + 0.02, r * 2, 0.065, 0.09, pine);
    b.box(cx, (spring + 1.02) / 2, wall + 0.02, 0.034, spring - 1.02, 0.067, pine);
    b.box(cx, 1.53, wall + 0.021, r * 2, 0.038, 0.06, pine);
    for (const s of [-1, 1]) {
      const x = cx + s * r;
      b.box(x, (spring + 1.02) * 0.5, wall + 0.036, 0.076, spring - 1.02, 0.094, pine);
      b.box(x + s * 0.074, (spring + 1.02) * 0.5, wall + 0.016, 0.13, spring - 1.02, 0.195, '#f8cea4');
      for (const y of [spring - 0.056, 1.1])
        b.box(x + s * 0.065, y, wall + 0.059, 0.19, 0.075, 0.22, '#bb835a');
    }
    glow(cx, spring + 0.02, wall + 0.11, 1.1, '#6dadff', 0.29);
  }
  back(edge, 3.8, 1.021, 3.49);
  b.box(center, 1.013, wall + 0.031, 3.67, 0.11, 0.364, buff);
  b.rod([center - 2.125, 3.11, -2.62], [center + 2.125, 3.11, -2.62], 0.031, timber, 10);
  for (const d of [-1, 1]) {
    const x = center + 1.71 * d;
    curtain(root, x, d);
    for (let i = -3; i <= 3; i++)
      metal.place(
        new T.TorusGeometry(0.049, 0.011, 5, 12),
        honey,
        x + i * 0.107,
        3.106,
        -2.617,
        [0, 1.571, 0]
      );
    metal.lump(center + 2.124 * d, 3.11, -2.62, 0.077, 0.064, 0.068, honey, 0, 1);
    metal.cylinder(x + d * 0.275, 1.1, -2.62, 0.154, 0.147, 0.079, honey, 16);
    metal.rod([x + d * 0.275, 1.11, -2.49], [x + d * 0.28, 0.83, -2.468], 0.01, honey);
    metal.cylinder(x + d * 0.28, 0.805, -2.47, 0.026, 0.057, 0.118, honey, 8);
  }
  for (const [i, x] of [-1.52, 0.766, 1.04].entries()) {
    const s = i === 2 ? 0.069 : 0.113;
    vase(b, x, 1.07, -2.82, s, s * 1.6, i === 1 ? pine : clay);
    spillPlant(b, x, 1.07 + s * 1.6, -2.806, s * 1.35, 223 + i);
  }
  bulb(-0.45, 2.11, -3.39, '#75aeff', 3.24, 5.75);
}
