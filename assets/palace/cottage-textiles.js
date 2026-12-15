import * as T from './vendor/three.module.min.js';
import { seeded } from './geometry.js';
import { paintSurface, tau } from './village-kit.js';

const red = '#a13629',
  cream = '#ffdfaa',
  ochre = '#d49049',
  ink = '#1d3943',
  blush = '#e47459',
  blue = '#337a78';
function polygon(c, x, y, points, r, second, color) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (i * Math.PI) / points,
      size = i % 2 ? r : second;
    c.lineTo(x + Math.cos(a) * size, y + Math.sin(a) * size);
  }
  c.closePath();
  c.fill();
}
function soften(c, w, h, loom) {
  const rand = seeded(1914);
  const surface = c.getImageData(0, 0, w, h),
    rgba = surface.data;
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i += 4) {
      const n =
        (rand() - 0.5) * (loom ? 40 : 19) + (loom ? (y % 3 === 0 ? -14 : 4) + (x % 4 === 0 ? -9 : 3) : 0);
      for (let k = 0; k < 3; k++) rgba[i + k] += n;
    }
  c.putImageData(surface, 0, 0);
}
// A pressed cement tile. The quarters at the corners join into a second,
// darker star at every grout crossing.
export function tileMap() {
  const map = paintSurface(384, 384, (g, n) => {
    g.fillStyle = '#755646';
    g.fillRect(0, 0, n, n);
    g.fillStyle = '#dbb583';
    g.fillRect(4, 4, n - 8, n - 8);
    g.strokeStyle = '#7a5a46';
    g.lineWidth = 6;
    g.strokeRect(16, 16, n - 32, n - 32);
    g.translate(192, 192);
    for (let i = 0; i < 4; i++) {
      polygon(g, -192, -192, 8, 66, 100, '#523c3e');
      polygon(g, -192, -192, 8, 55, 80, '#68817b');
      polygon(g, -192, -192, 4, 36, 51, '#f2c884');
      polygon(g, -192, -192, 8, 16, 34, '#964536');
      for (let j = 0; j < 2; j++) {
        g.fillStyle = j ? '#bf674c' : '#85604d';
        const d = j ? 14 : 0;
        g.beginPath();
        g.moveTo(-143 + d, -17 + d * 0.5);
        g.lineTo(-178 + d, 0);
        g.lineTo(-143 + d, 17 - d * 0.5);
        g.lineTo(-113 + d, 0);
        g.fill();
      }
      g.rotate(Math.PI / 2);
    }
    for (const [radius, mid, col] of [
      [85, 129, '#543e35'],
      [76, 112, '#527679'],
      [54, 89, '#efca96'],
      [37, 66, '#b75d3d'],
      [19, 31, '#633a37']
    ])
      polygon(g, 0, 0, 8, radius, mid, col);
    soften(g, n, n, false);
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(16, 12);
  return map;
}
function diamond(g, x, y, w, color) {
  // A stepped edge, like a change of thread on a hand loom.
  g.fillStyle = color;
  for (let i = -6; i <= 6; i++) {
    const row = ((6.5 - Math.abs(i)) * w) / 13;
    g.fillRect(x - row, y + ((i - 0.5) * w) / 13, row * 2, w / 13 + 0.75);
  }
}
function lozenge(g, x, y, r, reverse) {
  for (const [size, col] of [
    [1, cream],
    [0.94, reverse ? ink : blue],
    [0.77, reverse ? ochre : ink],
    [0.65, cream],
    [0.56, red],
    [0.39, ink],
    [0.28, ochre],
    [0.2, cream]
  ])
    diamond(g, x, y, r * size, col);
  for (let k = 0; k < 4; k++) {
    const u = x + Math.sin((k * Math.PI) / 2) * r * 0.221,
      v = y + Math.cos((k * Math.PI) / 2) * r * 0.221;
    diamond(g, u, v, r * 0.073, ochre);
    diamond(g, u, v, r * 0.04, ink);
  }
}
export function kilim() {
  return paintSurface(1536, 1024, (g, w, h) => {
    const rand = seeded(220);
    g.fillStyle = red;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1460; i++) {
      g.fillStyle = rand() > 0.44 ? '#3c091719' : '#f3bf580f';
      g.fillRect(rand() * w, rand() * h, rand() * w * 0.54, rand() * 8);
    }
    const border = (d, line, col) => {
      g.lineWidth = line;
      g.strokeStyle = col;
      g.strokeRect(d, d, w - d * 2, h - d * 2);
    };
    for (const [d, b, c] of [
      [8, 18, ink],
      [15, 5, ochre],
      [28, 14, blush],
      [43, 8, cream],
      [87, 78, ink],
      [130, 9, ochre],
      [146, 18, blue],
      [159, 6, cream]
    ])
      border(d, b, c);
    function edge(len) {
      for (let i = 0; i < len - 156; i += 64) {
        diamond(g, 96 + i, 86, 59, i % 128 ? cream : ochre);
        diamond(g, 96 + i, 86, 39, red);
        diamond(g, 96 + i, 86, 19, ink);
        diamond(g, 128 + i, 85, 18, blue);
        diamond(g, 110 + i, 145, 22, cream);
      }
    }
    for (let i = 0; i < 4; i++) {
      const len = i % 2 ? h : w;
      edge(len);
      g.translate(len, 0);
      g.rotate(Math.PI / 2);
    }
    for (let i = 0; i < 3; i++) {
      const x = 374 + i * 394;
      lozenge(g, x, 512, 416, i === 1);
      for (const y of [232, 792]) polygon(g, x, y, 8, 22, 48, cream);
      for (const dx of [-125, 125])
        for (const dy of [-250, 250, -159, 159]) {
          diamond(g, x + dx, 512 + dy, 64, ink);
          diamond(g, x + dx, 512 + dy, 40, blue);
          diamond(g, x + dx, 512 + dy, 20, cream);
        }
    }
    for (let i = 0; i < 2; i++) for (const y of [346, 678]) lozenge(g, 571 + i * 394, y, 141, true);
    soften(g, w, h, true);
  });
}
export function embroidery(bg, accent, pattern) {
  return paintSurface(384, 384, (g, w, h) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    if (pattern === 0) {
      for (let i = 0; i < 12; i++) {
        g.fillStyle = i % 2 === 0 ? accent : '#23162450';
        g.fillRect(i * 32, 0, 16, h);
        g.fillStyle = cream;
        g.fillRect(i * 32 + 2, 0, 3, h);
      }
    } else {
      for (const d of [22, 30]) {
        g.lineWidth = 5;
        g.strokeStyle = accent;
        g.strokeRect(d, d, w - d * 2, h - d * 2);
      }
      for (const i of [63, 321]) for (const j of [63, 321]) polygon(g, i, j, 8, 11, 26, cream);
      if (pattern === 1) lozenge(g, 192, 192, 312, false);
      else {
        for (let i = 0; i < 8; i++) {
          g.translate(192, 192);
          g.rotate(tau / 8);
          g.translate(-192, -192);
          diamond(g, 192, 105, 73, accent);
          diamond(g, 192, 105, 44, cream);
        }
        polygon(g, 192, 192, 8, 46, 74, cream);
        polygon(g, 192, 192, 8, 24, 49, red);
      }
    }
    soften(g, w, h, true);
  });
}

// Sewn edges are thinner than the middle. Pinch the four corners, add
// a piped seam and use the same local surface for the embroidered front.
export function pillow(parent, map, x, y, z, w, h, roll, lean = -0.18) {
  const pad = new T.Group();
  pad.position.set(x, y, z);
  pad.rotation.set(lean, roll * 0.25, roll, 'YXZ');
  parent.add(pad);
  const seam = [];
  const point = (u, v, s) => {
    const fill = Math.max(0.0, (1 - u * u) * (1 - v * v));
    const tuck = 0.018 * Math.sin((u + v) * 18) * Math.pow(1 - fill, 9);
    return new T.Vector3(
      w * 0.5 * u * (0.96 + 0.04 * v * v),
      h * 0.5 * v * (0.95 + 0.05 * u * u),
      s * 0.21 * w * Math.pow(fill, 0.42) + tuck
    );
  };
  for (const sign of [1, -1]) {
    const geo = new T.PlaneGeometry(w, h, 28, 28),
      a = geo.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const p = point((2 * a.getX(i)) / w, (2 * a.getY(i)) / h, sign);
      a.setXYZ(i, p.x, p.y, p.z);
    }
    geo.computeVertexNormals();
    const m = new T.Mesh(
      geo,
      new T.MeshLambertMaterial({ map, side: sign === 1 ? T.FrontSide : T.BackSide })
    );
    m.castShadow = true;
    m.receiveShadow = true;
    pad.add(m);
  }
  for (const side of [0, 1, 2, 3])
    for (let i = 0; i < 16; i++) {
      const d = i / 8 - 1;
      seam.push(
        point(
          ...[
            [-1, d],
            [d, 1],
            [1, -d],
            [-d, -1]
          ][side],
          1
        )
      );
    }
  const trim = new T.TubeGeometry(new T.CatmullRomCurve3(seam, true), 92, 0.006, 5, true);
  pad.add(new T.Mesh(trim, new T.MeshLambertMaterial({ color: '#e4ae6e' })));
}
