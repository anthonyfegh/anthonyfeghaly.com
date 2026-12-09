import { porchBulb, pathPoints, pathStart, vergeSlope, vergeZ } from './garden-path.js';
import { buildPatio, court } from './patio.js';
import * as T from './vendor/three.module.min.js';
import { solids, seeded, staticMesh } from './geometry.js';
import { nightSky, windThroughTrees } from './night.js';
import { windows } from './model.js';

const smooth = T.MathUtils.smoothstep;
const tau = Math.PI * 2;
const rock = ['#aba38d', '#c9bea4', '#baaf95', '#a79e84', '#d2c7af'];
const crowns = ['#849374', '#99a384', '#647a61', '#a5ab8e', '#778868', '#a9ae8e'];

// The hamlet sits on a level patch. The land rises in irregular folds behind it.
export function elevation(x, z) {
  const fold = smooth(-z, 8, 42);
  return (
    0.025 +
    fold * (2.15 + 1.6 * Math.sin(x * 0.139 + z * 0.074) + 1.2 * Math.cos(x * 0.092 - z * 0.19)) +
    smooth(Math.abs(x), 21, 49) * (0.8 + 0.65 * Math.sin(z * 0.25 + x * 0.103))
  );
}

function surface(positions, colors, indices, uv) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  if (colors) geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  if (uv) geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function meadow(random, mat) {
  const p = [],
    c = [],
    idx = [],
    color = new T.Color(),
    light = new T.Color('#bcab79'),
    dark = new T.Color('#89906b');
  const nx = 92,
    nz = 115;
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = (i - nx / 2) * 1.45,
        z = 88 - j * 1.35;
      p.push(x, elevation(x, z), z);
      const streak =
        0.5 +
        0.24 * Math.sin(0.63 * x + 0.26 * z + 0.9 * Math.sin(z * 0.37)) +
        0.18 * Math.cos(0.14 * x - z * 0.45) +
        (random() - 0.5) * 0.11;
      color.copy(dark).lerp(light, streak);
      c.push(color.r, color.g, color.b);
      if (i < nx && j < nz) {
        const k = j * (nx + 1) + i;
        idx.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1);
      }
    }
  const mesh = new T.Mesh(surface(p, c, idx), mat);
  mesh.receiveShadow = true;
  return mesh;
}

// Each band has a different skyline and folded faces descending into the valley.
function mountains(group, random) {
  const material = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  for (const [z, y, depth, base, hue, phase] of [
    [-112, 20, 23, '#9b93a5', '#c1acb1', 1.8],
    [-82, 12.6, 17, '#858697', '#aa9a9f', 4.2],
    [-58, 7.3, 12, '#7f8a7b', '#9c9b82', 0.6]
  ]) {
    const p = [],
      c = [],
      idx = [],
      strips = 6,
      count = 127;
    const a = new T.Color(base),
      b = new T.Color(hue),
      color = new T.Color();
    for (let row = 0; row < strips; row++)
      for (let i = 0; i < count; i++) {
        const x = (i - count / 2) * 2.7;
        const arc =
          3.0 * Math.sin(x * 0.053 + phase) +
          1.6 * Math.cos(x * 0.121 - phase) +
          0.75 * Math.sin(x * 0.26 + phase);
        const rib = Math.sin(x * 0.161 + phase);
        const f = row / (strips - 1);
        const relief = (1 - f) * (y + arc + 0.27 * Math.sin(x * 1.05)) + f * -1;
        p.push(x + f * 1.8 * Math.sin(x * 0.121 + phase), relief, z + depth * f + 1.9 * rib);
        color.copy(a).lerp(b, 0.41 + 0.32 * rib + 0.14 * (1 - f) + random() * 0.1);
        c.push(color.r, color.g, color.b);
        if (i < count - 1 && row < strips - 1) {
          const k = row * count + i;
          idx.push(k, k + count, k + 1, k + 1, k + count, k + count + 1);
        }
      }
    group.add(new T.Mesh(surface(p, c, idx), material));
  }
  // Two closed ridgelines hide the edge of the meadow from any bearing.
  for (const [radius,base,hue] of [[121,12,'#9393a1'],[86,6,'#76847f']]) {
    const positions=[],colors=[],indices=[], tint=new T.Color(hue);
    for(let i=0;i<=180;i++){
      const a=i/180*tau, r=radius+4*Math.sin(a*7);
      const h=base+2.7*Math.sin(a*4+.4)+1.4*Math.cos(a*11)+.53*Math.sin(a*29);
      for(const [d,y,shade] of [[r,h,1],[r-4,h*.58,.82],[r-10,-2,.72]]){
        positions.push(Math.sin(a)*d,y,14+Math.cos(a)*d);colors.push(tint.r*shade,tint.g*shade,tint.b*shade);
      }
      if(i)for(let j=0;j<2;j++){const k=(i-1)*3+j;indices.push(k,k+1,k+3,k+1,k+4,k+3);}
    }
    group.add(new T.Mesh(surface(positions,colors,indices),material));
  }
  return material;
}

function gravel(random) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 192;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#eee8db';
  ctx.fillRect(0, 0, 192, 192);
  for (let i = 0; i < 5600; i++) {
    const pale = random() > 0.55;
    ctx.fillStyle = pale ? 'rgba(255,253,235,.40)' : 'rgba(95,79,56,.20)';
    ctx.fillRect(random() * 192, random() * 192, 0.45 + random() * 1.5, 0.4 + random());
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  return map;
}
function makeRoad(group, points, width, random, material, kind) {
  const footpath = kind === 'footpath';
  const curve = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z)));
  const count = Math.ceil(curve.getLength() * 3),
    p = [],
    c = [],
    uv = [],
    idx = [],
    point = new T.Vector3(),
    dir = new T.Vector3();
  const colors = (
    footpath
      ? ['#a79c77', '#bfb18d', '#cfc0a1', '#c5b495', '#cfc0a1', '#bfb18d', '#a79c77']
      : ['#998d6f', '#b4a58c', '#ccbda6', '#b9ac95', '#cfc1aa', '#b4a58c', '#998d6f']
  ).map((v) => new T.Color(v));
  const cross = [-1, -0.89, -0.59, 0, 0.59, 0.89, 1],
    color = new T.Color();
  for (let i = 0; i <= count; i++) {
    curve.getPointAt(i / count, point);
    curve.getTangentAt(i / count, dir);
    const w = width * (1 + 0.045 * Math.sin(i * 0.22) + 0.024 * Math.sin(i * 0.61));
    for (let k = 0; k < cross.length; k++) {
      const lateral = w * cross[k];
      const x = point.x + lateral * dir.z;
      let z = point.z - lateral * dir.x;
      if (footpath) {
        // Cut the first cross-section on the same diagonal as the lane.
        z = T.MathUtils.lerp(point.z + vergeSlope * (x - point.x), z, smooth(pathStart.z - point.z, 0, 1));
      }
      let y = elevation(x, z) + (footpath ? .061 : .038) + .009 * (1 - Math.abs(cross[k]));
      p.push(x, y, z);
      color.copy(colors[k]).multiplyScalar(0.98 + random() * 0.045);
      c.push(color.r, color.g, color.b);
      uv.push(lateral / 1.2, i * 0.27);
      if (i < count && k < 6) {
        const n = i * 7 + k;
        idx.push(n, n + 7, n + 1, n + 1, n + 7, n + 8);
      }
    }
  }
  const mesh = new T.Mesh(surface(p, c, idx, uv), material);
  mesh.receiveShadow = true;
  group.add(mesh);
  return curve.getSpacedPoints(Math.ceil(curve.getLength() * 2));
}

export function countryside() {
  const group = new T.Group(),
    terrainRandom = seeded(70821),
    // Keep the existing orchards and masonry stable when a road changes length.
    random = seeded(3487761727),
    pick = (a) => a[Math.floor(random() * a.length)];
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  const palette = solids(),
    trees = solids(),
    brush = solids();
  const sky = nightSky();
  group.add(sky.mesh, meadow(terrainRandom, mat));
  const ridgeMaterial = mountains(group, terrainRandom);
  const roadMat = new T.MeshLambertMaterial({ vertexColors: true, map: gravel(terrainRandom), side: T.DoubleSide });
  const road = makeRoad(
    group,
    [
      [37, 48], [16, 43], [2, 41], [-16, 38], [-24, 28],
      [-25, 16], [-23, 6],
      [-17, 0],
      [-9, -10],
      [-14, -18],
      [-13, -30],
      [-24, -42]
    ],
    1.86,
    terrainRandom,
    roadMat,
    'lane'
  );
  const path = makeRoad(
    group,
    pathPoints,
    .95,
    terrainRandom,
    roadMat,
    'footpath'
  );
  // Worn, irregular steps mark the walking trail between patches of gravel.
  const trailRandom = seeded(913);
  for (let i = 3; i < path.length - 1; i += 2) {
    const point = path[i], tangent = path[i+1].clone().sub(path[i-1]).normalize();
    const stagger = .23 * Math.sin(i * 1.8);
    const x = point.x + tangent.z * stagger, z = point.z - tangent.x * stagger;
    const step = new T.CylinderGeometry(1,1,1,6 + Math.floor(trailRandom()*3));
    palette.place(step, rock[i % rock.length], x, elevation(x,z)+.071, z,
      [0, Math.atan2(tangent.x,tangent.z) + .4*(trailRandom()-.5), 0],
      [.35+.17*trailRandom(), .022, .25+.08*trailRandom()]);
  }
  makeRoad(
    group,
    [
      [-13, -30],
      [-7, -31],
      [2, -29],
      [12, -34],
      [24, -38]
    ],
    0.86,
    random,
    roadMat
  );
  const nearRoad = (x, z) =>
    road.some((p) => Math.abs(p.z - z) < 2.1 && (p.x - x) ** 2 + (p.z - z) ** 2 < 4.4) ||
    path.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 1.12);

  function stoneWall(ax, az, bx, bz, rows) {
    const len = Math.hypot(bx - ax, bz - az),
      rot = Math.atan2(-(bz - az), bx - ax);
    for (let row = 0; row < rows; row++) {
      let at = 0;
      while (at < len) {
        const width = Math.min(len - at, 0.38 + random() * 0.52);
        const t = (at + width / 2) / len,
          x = ax + t * (bx - ax),
          z = az + t * (bz - az),
          y = elevation(x, z);
        const shape = new T.CylinderGeometry(1, 1, 1, 7, 1);
        shape.rotateY(random() * 0.4);
        shape.scale(width * 0.55, 0.21 + random() * 0.04, 0.24 + random() * 0.04);
        palette.place(shape, pick(rock), x, y + 0.1 + row * 0.184 + random() * 0.022, z, [
          0,
          rot,
          (random() - 0.5) * 0.06
        ]);
        at += width;
      }
    }
  }
  for (const side of [court.left, court.right]) {
    stoneWall(side, court.front, Math.sign(side) * court.gateHalfWidth, court.front, 2);
    stoneWall(side, court.front, side, 9.24, 2);
    stoneWall(side, 6.72, side, court.back, 2);
  }
  stoneWall(-13, -6, -6.8, -11, 3);
  stoneWall(-3.2, -11, 13, -13.7, 3);
  stoneWall(12, -18.3, 23, -23, 4);

  function olive(x, z, s) {
    const y = elevation(x, z),
      bark = '#695d47',
      lean = (random() - 0.5) * 0.58;
    const pos = (dx, dy, dz) => [x + dx * s, y + dy * s, z + dz * s];
    const fork = pos(lean, 0.98, 0.14);
    trees.rod(pos(0, 0, 0), fork, 0.2 * s, bark, 7, 0.14 * s);
    const spin = random() * tau;
    for (let k = 0; k < 5; k++) {
      const a = spin + k * 1.255,
        dx = Math.cos(a),
        dz = Math.sin(a),
        high = 1.65 + random() * 0.64;
      const bend = pos(lean + dx * 0.53, high - 0.48, dz * 0.46),
        tip = pos(lean + dx * 0.92, high, dz * 0.86);
      trees.rod(fork, bend, s * 0.095, bark, 6, s * 0.063);
      trees.rod(bend, tip, s * 0.064, bark, 6, s * 0.024);
      for (let j = 0; j < 12; j++) {
        const spread = random() * 0.83,
          leafA = random() * tau;
        const lx = tip[0] + s * spread * Math.cos(leafA),
          lz = tip[2] + s * spread * Math.sin(leafA);
        trees.lump(
          lx,
          tip[1] + (random() - 0.2) * s * 0.48,
          lz,
          (0.18 + random() * 0.31) * s,
          (0.12 + random() * 0.16) * s,
          (0.22 + random() * 0.28) * s,
          pick(crowns),
          random() * tau
        );
      }
    }
  }
  function cypress(x, z, h) {
    const y = elevation(x, z),
      r = h * (0.076 + random() * 0.018);
    trees.rod([x, y, z], [x, y + h * 0.7, z], r * 0.3, '#675d4a', 6, r * 0.11);
    for (let j = 0; j < 4; j++)
      trees.lump(
        x + r * 0.16 * Math.sin(j),
        y + h * (0.37 + j * 0.14),
        z,
        r * (1 - j * 0.15),
        h * (0.27 - j * 0.026),
        r * (1 - j * 0.15),
        ['#495c49', '#455c4b', '#4e6651', '#576e54'][j],
        random() * 6,
        1
      );
  }
  [
    [-8.75, 0.53, 1.15],
    [9, 0.3, 1.08],
    [20, 7, 1.34],
    [-21.4, 9.9, 1.62],
    [-15, 0, 1.65],
    [-16, -12, 1.24],
    [9, -8, 1.21],
    [1, -10, 1.13],
    [-4, -13, 1.08],
    [16, -6, 1.25],
    [-22, 8, 1.48]
  ].forEach((args) => olive(...args));
  for (let i = 0; i < 56; i++) {
    const x = -43 + random() * 83,
      z = -37 + random() * 22;
    if (!nearRoad(x, z)) olive(x, z, 0.67 + random() * 0.5);
  }
  [
    [7.2, -4.9, 5.8],
    [8.3, -5.5, 4.9],
    [-7.25, -4.6, 4.8],
    [-12.6, -7.2, 5.6],
    [-15, -10, 4.8],
    [15, -14, 5.1],
    [-28, -19, 5.7],
    [12, -25, 4.3]
  ].forEach((args) => cypress(...args));
  // The orchard continues around the reading terrace and the old country lane.
  const outskirts = seeded(4239);
  for (let i=0;i<64;i++) {
    const angle=(i+outskirts()*.66)*tau/64, radius=30+outskirts()*22;
    const x=Math.cos(angle)*radius,z=16+Math.sin(angle)*radius;
    if (z < -3 || nearRoad(x,z)) continue;
    if (i%4===0) cypress(x,z,3.8+outskirts()*2.4);
    else olive(x,z,.85+outskirts()*.6);
  }
  const valleyWindows = [];
  // Tiny neighboring homes establish the scale of the valley.
  for (const [x, z, s] of [
    [-19, -19, 0.72],
    [-22, -20.4, 0.55],
    [11, -24, 0.66],
    [18, -24, 0.57],
    [-30, -33, 0.51], [-40,24,.92],[-43,28,.74],[41,19,.83],[32,52,.96],[-4,53,.81],[-9,55,.69]
  ]) {
    const y = elevation(x, z);
    palette.box(x, y + s, z, 3.7 * s, 2 * s, 2.4 * s, '#d7c6ac');
    for (const sign of [-1, 1])
      palette.box(x, y + 2.18 * s, z + sign * 0.66 * s, 3.98 * s, 0.13 * s, 1.55 * s, '#a4755c', [
        sign * 0.3,
        0,
        0
      ]);
    for (const dx of [-0.97, 0.9])
      palette.box(x + dx * s, y + 1.07 * s, z + 1.21 * s, 0.46 * s, 0.71 * s, 0.04, '#787d6c');
    const pane = new T.Mesh(new T.PlaneGeometry(.42*s,.67*s),
      new T.MeshBasicMaterial({ color: '#ffc286', transparent: true, depthWrite: false }));
    pane.position.set(x + .9*s, y + 1.07*s, z + 1.21*s + .021);
    group.add(pane);
    valleyWindows.push(pane);
    for(const dx of [-.89,.83]){
      palette.box(x+dx*s,y+1.02*s,z-1.22*s,.49*s,.78*s,.035,'#5e716b');
      const reverse=pane.clone();reverse.rotation.y=Math.PI;
      reverse.position.set(x+dx*s,y+1.02*s,z-1.25*s);group.add(reverse);
    }
  }
  // The wheel-worn lane breaks up into loose limestone at the edge.
  for (let i = 0; i < 1760; i++) {
    const sample = Math.floor(random() * (road.length - 1)),
      p = road[sample],
      q = road[sample + 1];
    if (p.z < -16 || p.z > 28) continue;
    const dx = q.x - p.x,
      dz = q.z - p.z,
      len = Math.hypot(dx, dz),
      offset = (random() < 0.5 ? -1 : 1) * (0.35 + 1.79 * Math.sqrt(random()));
    const x = p.x + (q.x - p.x) * random() + (offset * dz) / len,
      z = p.z + (q.z - p.z) * random() - (offset * dx) / len;
    const r = 0.013 + random() * 0.041,
      y = elevation(x, z) + 0.054;
    brush.face(
      [
        [x - r, y, z],
        [x + 0.25 * r, y + r * 0.24, z + r * 0.61],
        [x + r, y, z - 0.22 * r]
      ],
      pick(['#b3a68e', '#cbbe9f', '#c4b799', '#deceb2'])
    );
  }
  // Bank grasses are in clumps, with irregular gaps and the occasional poppy.
  for (let i = 0; i < 2650; i++) {
    const x = -19 + random() * 40,
      z = -12 + random() * 38;
    const inCourt =
      x > court.left - 0.08 && x < court.right + 0.08 && z > court.back - 0.08 && z < court.front + 0.08;
    const beforeGarden = z >= vergeZ(x) && x > -10 && x < 14;
    const built = (x > 10 && x < 18.1 && z > 5.7 && z < 25.2) ||
      (x > -19.3 && x < -11 && z > 5.1 && z < 19.3) ||
      (Math.abs(x)<17 && Math.abs(z-19.5)<1.65) || (Math.abs(x-.8)<1.65 && z>19.4) ||
      (Math.abs(Math.abs(x)-5.15)<1.07 && z>-7 && z<4) || (Math.abs(z+6.14)<1.1 && Math.abs(x)<6) ||
      (Math.abs(z-8)<1.22 && Math.abs(x)<13) || (z>23 && x>-16 && x<15) || (z>20 && (Math.abs(x+10)<1.6 || Math.abs(x-10.5)<1.6));
    if (built || beforeGarden || nearRoad(x, z) || inCourt || (Math.abs(x) < 4.4 && z > -3 && z < court.back)) continue;
    const y = elevation(x, z),
      h = 0.08 + random() * 0.24;
    for (let j = 0; j < 4; j++) {
      const dx = x + (random() - 0.5) * 0.16,
        dz = z + (random() - 0.5) * 0.14;
      brush.face(
        [
          [dx - 0.022, y, dz],
          [dx + 0.022, y, dz + 0.015],
          [dx + 0.035 + random() * 0.06, y + h * (0.55 + random() * 0.8), dz + 0.025]
        ],
        pick(['#939557', '#a9a368', '#a59358', '#8b8e57', '#b7ab70'])
      );
    }
    if (i % 16 === 0)
      brush.lump(x + 0.036, y + h, z, 0.039, 0.02, 0.033, pick(['#b65e44', '#c57c5c', '#d5ca96']));
  }
  for (const [x, z] of [
    [-21.2, 21.8],
    [-14.5, 1],
    [-20, -12],
    [-24, -24]
  ]) {
    const y = elevation(x, z);
    palette.rod([x, y, z], [x - 0.12, y + 5.3, z], 0.085, '#7d705c', 8, 0.061);
    palette.box(x - 0.12, y + 5.04, z, 1.26, 0.092, 0.1, '#7a6a55');
  }
  const poles = [
    [-21.2, 21.8],
    [-14.5, 1],
    [-20, -12],
    [-24, -24]
  ];
  for (let i = 1; i < poles.length; i++)
    for (const offset of [-0.44, 0.44]) {
      const [ax, az] = poles[i - 1],
        [bx, bz] = poles[i];
      let last;
      for (let k = 0; k <= 12; k++) {
        const f = k / 12,
          x = ax + (bx - ax) * f,
          z = az + (bz - az) * f;
        const next = [
          x + offset - 0.12,
          5.13 + T.MathUtils.lerp(elevation(ax, az), elevation(bx, bz), f) - 0.48 * Math.sin(Math.PI * f),
          z
        ];
        if (last) palette.rod(last, next, 0.013, '#686352', 4);
        last = next;
      }
    }
  for (const batch of [palette, trees, brush]) {
    const mesh = staticMesh(batch, mat);
    if (batch === trees) windThroughTrees(mesh, elevation, sky.uniforms.elapsed);
    mesh.castShadow = batch !== brush;
    group.add(mesh);
  }
  const glow = new T.MeshBasicMaterial({
    color: '#ffbc6e',
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const lamps = new T.Group();
  for (const { x, y, w, h } of windows) {
    const pane = new T.Mesh(new T.PlaneGeometry(w - 0.04, h - 0.04), glow);
    pane.position.set(x, y, 2.495);
    lamps.add(pane);
  }
  const bulb = new T.Mesh(new T.SphereGeometry(0.089, 10, 8), glow);
  bulb.position.set(...porchBulb);
  lamps.add(bulb);
  group.add(lamps);
  const porchLight = new T.PointLight('#ffbb78', 7.8, 8, 2);
  porchLight.position.set(-.88, 2.30, 2.96);
  group.add(porchLight);
  // A pair of pale moths circle the light in uneven, crossing orbits.
  const moths = new T.Group();
  const wings = new T.MeshBasicMaterial({ color: '#f0d7a2' });
  for (let i = 0; i < 2; i++) {
    moths.add(new T.Mesh(new T.OctahedronGeometry(.021), wings));
  }
  moths.position.copy(porchLight.position);
  lamps.add(moths);
  const patio = buildPatio(group, mat);
  return { group, sky, lamps, glow, ridgeMaterial, moths, porchLight, valleyWindows, ...patio };
}

const moonColor = new T.Color('#b6c9eb'), nightAir = new T.Color('#a1b4d7'),
  groundNight = new T.Color('#796d70'), hazeNight = new T.Color('#323748'),
  ridgeDark = new T.Color('#535773');

export function lightCountry(setting, scene, hemi, key, fill, seconds) {
  const clear = setting.sky.advance(seconds);
  scene.fog.color.copy(hazeNight);
  setting.ridgeMaterial.color.copy(ridgeDark);
  hemi.color.copy(nightAir);
  hemi.groundColor.copy(groundNight);
  hemi.intensity = .45 + .08 * clear;
  key.color.copy(moonColor);
  key.intensity = .44 + .48 * clear;
  key.position.copy(setting.sky.uniforms.moon.value).multiplyScalar(23);
  fill.color.copy(nightAir);
  fill.position.set(-5, 7, 11);
  fill.intensity = .19 + .08 * clear;
  setting.glow.opacity = .77;
  setting.valleyWindows.forEach((pane, i) => {
    const phase = (seconds + i * 19) % (67 + i * 11);
    pane.material.opacity = .83 * smooth(phase, 0, 1.4) * (1 - smooth(phase, 32, 34));
  });
  setting.moths.children.forEach((moth, i) => {
    const t = seconds * (1.13 + i * .17) + i * 3;
    moth.position.set(.32 * Math.sin(t) + .09 * Math.cos(2.4*t),
      .04 + .14 * Math.sin(1.7*t), .11 + .16 * Math.cos(.87*t));
    moth.scale.set(.55 + .3*Math.sin(t*9), .45, 1);
    moth.rotation.y = -t;
  });
}
