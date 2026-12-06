import * as T from '../vendor/three.module.min.js';
import { seeded } from '../geometry.js';
import logo from './olivio-logo.json' with { type: 'json' };

export const rugSize = { width: 3.04, depth: 1.8, fringe: 0.16 };
export const dyes = {
  pine: '#263e39',
  moss: '#71805b',
  olive: '#a6b940',
  ivory: '#eee1bb',
  flax: '#c4aa79',
  madder: '#b04e35',
  ember: '#ed6940',
  ink: '#223632'
};
const cols = 304,
  rows = 180,
  tau = Math.PI * 2;

function loomChart() {
  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const pen = canvas.getContext('2d');
  const route = document.createElement('canvas');
  route.width = cols;
  route.height = rows;
  const mask = route.getContext('2d');
  function block(x, y, w, h, color) {
    pen.fillStyle = color;
    pen.fillRect(x, y, w, h);
  }
  function polygon(points, color) {
    pen.fillStyle = color;
    pen.beginPath();
    for (const [x, y] of points) pen.lineTo(x, y);
    pen.closePath();
    pen.fill();
  }
  function diamond(x, y, w, h, color) {
    polygon(
      [
        [x - w, y],
        [x, y - h],
        [x + w, y],
        [x, y + h]
      ],
      color
    );
  }
  function frame(inset, color) {
    block(inset, inset, cols - 2 * inset, rows - 2 * inset, color);
  }
  frame(0, dyes.ink);
  frame(2, dyes.flax);
  frame(4, dyes.madder);
  frame(6, dyes.ivory);
  frame(8, dyes.pine);
  // A double guard stripe with small, alternating lozenges between the stripes.
  for (let x = 10; x < cols - 8; x += 12) {
    for (const y of [12, rows - 12]) {
      diamond(x, y, 5, 4, dyes.flax);
      diamond(x, y, 2, 2, x % 24 === 10 ? dyes.madder : dyes.olive);
    }
  }
  for (let y = 24; y < rows - 17; y += 12) {
    for (const x of [12, cols - 12]) diamond(x, y, 4, 5, dyes.flax);
  }
  frame(17, dyes.flax);
  frame(18, dyes.madder);
  frame(21, dyes.ivory);
  frame(22, dyes.pine);
  const cx = cols / 2,
    cy = rows / 2;
  for (let x = 34; x < cols - 26; x += 16) {
    for (const y of [31, rows - 31]) {
      diamond(x, y, 3, 2, dyes.moss);
      block(x - 1, y - 1, 2, 2, dyes.flax);
    }
  }
  // The paths are woven into the field. The second chart identifies the dyed
  // stitches that can change colour as an outreach message travels along them.
  function path(points) {
    for (const ctx of [pen, mask]) {
      ctx.strokeStyle = ctx === mask ? '#fff' : dyes.moss;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'bevel';
      ctx.beginPath();
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.stroke();
    }
  }
  for (const sign of [-1, 1]) {
    const sx = (distance) => cx + sign * distance;
    path([
      [sx(34), cy],
      [sx(50), cy],
      [sx(62), cy - 12],
      [sx(75), cy - 12],
      [sx(87), cy],
      [sx(105), cy]
    ]);
    for (const side of [-1, 1]) {
      const y = cy + side * 35;
      polygon(
        [
          [sx(50), y],
          [sx(58), y - side * 6],
          [sx(71), y - side * 6],
          [sx(76), y - side * 11],
          [sx(73), y - side * 11],
          [sx(67), y - side * 8],
          [sx(56), y - side * 8]
        ],
        dyes.moss
      );
      diamond(sx(83), y - side * 10, 3, 3, dyes.madder);
    }
    const x = sx(103);
    diamond(x, cy, 20, 24, dyes.flax);
    diamond(x, cy, 17, 21, dyes.madder);
    diamond(x, cy, 12, 15, dyes.ink);
    diamond(x, cy, 7, 9, dyes.ivory);
    diamond(x, cy, 3, 4, dyes.olive);
    mask.fillStyle = '#fff';
    mask.fillRect(x - 2, cy - 2, 4, 4);
  }
  // The stepped shoulders and serrated corners are on the loom's stitch grid.
  function medallion(scale, color) {
    const outline = [
      [0, -54],
      [8, -46],
      [16, -46],
      [16, -42],
      [24, -42],
      [24, -37],
      [31, -37],
      [31, -30],
      [38, -30],
      [38, -18],
      [45, -11],
      [45, -6],
      [51, 0]
    ];
    const quarter = outline.map(([x, y]) => [Math.round(x * scale), Math.round(y * scale)]);
    const right = quarter.concat(
      quarter
        .slice(0, -1)
        .reverse()
        .map(([x, y]) => [x, -y])
    );
    const all = right.concat(
      right
        .slice(1, -1)
        .reverse()
        .map(([x, y]) => [-x, y])
    );
    polygon(
      all.map(([x, y]) => [cx + x, cy + y]),
      color
    );
  }
  medallion(1.09, dyes.flax);
  medallion(1.02, dyes.madder);
  medallion(0.91, dyes.ivory);
  medallion(0.85, dyes.pine);
  medallion(0.78, dyes.moss);
  medallion(0.7, dyes.ink);
  // The paths trace Anthony's supplied artwork. The loom runs crosswise to
  // the patio, so turn the chart to read upright when approaching the door.
  pen.save();
  pen.translate(cx, cy);
  pen.rotate(Math.PI / 2);
  const stitchScale = 50 / logo.width;
  pen.scale(stitchScale, stitchScale);
  pen.translate(-logo.width / 2, -logo.height / 2);
  for (const layer of logo.layers) {
    pen.fillStyle = layer.fill;
    pen.fill(new Path2D(layer.path));
  }
  pen.restore();
  // Abrash: slight changes in dye strength follow whole passes of the weft.
  const img = pen.getImageData(0, 0, cols, rows),
    random = seeded(9017);
  let lot = 0;
  for (let y = 0; y < rows; y++) {
    if (y % 6 === 0) lot = (random() - 0.5) * 0.064;
    const pass = 1 + lot + (random() - 0.5) * 0.055;
    for (let x = 0; x < cols; x++) {
      const k = (y * cols + x) * 4,
        strength = pass + (random() - 0.5) * 0.09;
      for (let c = 0; c < 3; c++) img.data[k + c] *= strength;
    }
  }
  pen.putImageData(img, 0, 0);
  const chart = new T.CanvasTexture(canvas),
    pathMap = new T.CanvasTexture(route);
  chart.colorSpace = T.SRGBColorSpace;
  for (const map of [chart, pathMap]) {
    map.magFilter = T.NearestFilter;
    map.anisotropy = 8;
  }
  return { chart, pathMap, pixels: img.data };
}

// A seamless height field models the alternating strand that passes over at
// each crossing. Fine diagonal ridges twist along the top of each wool yarn.
function yarnRelief() {
  const size = 192,
    data = new Uint8Array(size * size * 4),
    random = seeded(83);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = ((x + 0.5) * 8) / size,
        v = ((y + 0.5) * 8) / size;
      const U = u + 0.048 * Math.sin((v * tau) / 4),
        V = v + 0.038 * Math.cos((u * tau) / 2);
      const a = U - Math.floor(U) - 0.5,
        b = V - Math.floor(V) - 0.5;
      const warp = Math.sqrt(Math.max(0, 1 - (a / 0.47) ** 2));
      const weft = Math.sqrt(Math.max(0, 1 - (b / 0.49) ** 2));
      // Two picks over, two under. The crossover advances one warp per row.
      const liftX = Math.cos(((U - 0.5 - Math.floor(V)) * Math.PI) / 2 - Math.PI / 4);
      const liftY = -Math.cos(((Math.floor(U) + 0.5 - V) * Math.PI) / 2 - Math.PI / 4);
      const horizontal = weft * (0.61 + 0.28 * liftX);
      const vertical = warp * (0.57 + 0.26 * liftY);
      const grain = horizontal > vertical ? U * 5 + b * 1.7 : V * 5 + a * 1.7;
      const relief =
        0.08 +
        Math.max(horizontal, vertical) * (0.91 + 0.075 * Math.cos(tau * grain)) +
        (random() - 0.5) * 0.055;
      const i = 4 * (y * size + x);
      data[i] = data[i + 1] = data[i + 2] = Math.min(255, 255 * relief);
      data[i + 3] = 255;
    }
  const map = new T.DataTexture(data, size, size);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(cols / 8, rows / 8);
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.anisotropy = 8;
  map.needsUpdate = true;
  return map;
}

const { width, depth } = rugSize;
function surface(u, v) {
  const curl = 0.09 * Math.exp(-((1 - u) * 17 + (1 - v) * 10));
  const hem = Math.exp(-Math.min(v, 1 - v) * 40);
  return new T.Vector3(
    (u - 0.5) * width + 0.003 * Math.sin(v * 59 + u),
    0.022 + curl + 0.005 * hem * (1 + Math.sin(u * 39)) + 0.003 * Math.sin(u * 19 + v * 9),
    (0.5 - v) * depth + 0.004 * Math.sin(u * 49 + 2 * v)
  );
}

// Short bundles of warp emerge through the binding, knot, then fan apart.
// Both the loose yarn and the wrapped long edges have solid cross sections.
function bindings(shared) {
  const vertices = [],
    colors = [],
    indices = [],
    random = seeded(412);
  function strand(points, radius, color, taper = 1) {
    const start = vertices.length / 3,
      sides = 5,
      dye = new T.Color(color);
    for (let i = 0; i < points.length; i++) {
      const tangent = points[Math.min(i + 1, points.length - 1)]
        .clone()
        .sub(points[Math.max(0, i - 1)])
        .normalize();
      const across = new T.Vector3(tangent.z, 0, -tangent.x).normalize();
      const up = new T.Vector3().crossVectors(tangent, across);
      const r = radius * (1 - ((1 - taper) * i) / (points.length - 1));
      for (let j = 0; j < sides; j++) {
        const theta = (tau * j) / sides;
        const p = points[i]
          .clone()
          .addScaledVector(across, r * Math.cos(theta))
          .addScaledVector(up, r * Math.sin(theta));
        vertices.push(p.x, p.y, p.z);
        colors.push(dye.r, dye.g, dye.b);
        if (i) {
          const a = start + (i - 1) * sides + j,
            b = start + (i - 1) * sides + ((j + 1) % sides);
          indices.push(a, b, a + sides, b, b + sides, a + sides);
        }
      }
    }
  }
  for (const u of [0, 1]) {
    const sign = u ? 1 : -1;
    for (let i = 0; i < 58; i++) {
      const v = (i + 0.5) / 58,
        join = surface(u, v);
      const length = rugSize.fringe * (0.7 + random() * 0.3),
        drift = (random() - 0.5) * 0.031;
      function knot(t, spread, lift) {
        return new T.Vector3(
          join.x + sign * length * t,
          join.y * (1 - t) + 0.007 * t + lift,
          join.z + drift * t + spread
        );
      }
      for (const side of [-1, 1]) {
        const yarn = i % 7 === 0 ? dyes.flax : side > 0 ? '#d8c49b' : '#e7d8b8';
        strand(
          [
            knot(0, side * 0.009, 0),
            knot(0.22, side * 0.003, 0.004),
            knot(0.33, -side * 0.003, 0.002),
            knot(0.43, side * 0.0025, 0.001),
            knot(0.66, side * 0.006, 0),
            knot(0.87, side * 0.009, 0),
            knot(0.95 + random() * 0.05, side * 0.013, 0)
          ],
          0.0046,
          yarn,
          0.3
        );
      }
    }
  }
  for (const v of [0, 1]) {
    for (const phase of [0, Math.PI]) {
      const points = Array.from({ length: 1001 }, (_, i) => {
        const u = i / 1000,
          p = surface(u, v),
          a = u * tau * 125 + phase;
        p.y -= 0.004;
        p.y += 0.003 * Math.cos(a);
        p.z += 0.003 * Math.sin(a);
        return p;
      });
      strand(points, 0.0045, phase ? dyes.flax : dyes.madder);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const mesh = new T.Mesh(g, shared);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

// A few loose fibres arch above the dense weave. Sample their dye at the root
// so a stray fibre can cross a colour boundary as it would on the actual rug.
function looseWool(shared, pixels) {
  const pos = [],
    colors = [],
    indices = [],
    random = seeded(1914),
    tint = new T.Color();
  for (let i = 0; i < 6400; i++) {
    const u = random(),
      v = random(),
      p = surface(u, v);
    const k = 4 * (Math.floor((1 - v) * rows) * cols + Math.floor(u * cols));
    tint.setRGB(pixels[k] / 255, pixels[k + 1] / 255, pixels[k + 2] / 255, T.SRGBColorSpace);
    tint.multiplyScalar(0.78 + random() * 0.62);
    const angle = (random() - 0.5) * 1.24 + (random() < 0.24 ? Math.PI / 2 : 0),
      c = Math.cos(angle),
      s = Math.sin(angle);
    const len = 0.007 + 0.017 * random(),
      radius = 0.0005 + 0.00065 * random(),
      bow = 0.003 * random();
    const start = pos.length / 3;
    for (let j = 0; j < 4; j++) {
      const t = j / 3,
        h = Math.sin(Math.PI * t),
        r = radius * (1 - 0.82 * t);
      const x = p.x + c * len * t - s * bow * h,
        z = p.z + s * len * t + c * bow * h,
        y = p.y + 0.0009 + h * 0.0025;
      for (const side of [-1, 1]) {
        pos.push(x - side * s * r, y, z + side * c * r);
        colors.push(tint.r, tint.g, tint.b);
      }
      if (j) {
        const a = start + 2 * j;
        indices.push(a - 2, a - 1, a, a, a - 1, a + 1);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const fibres = new T.Mesh(geo, shared);
  // Interaction uses the continuous cloth immediately beneath the nap.
  fibres.raycast = () => {};
  return fibres;
}

// Curl every layer around the same diagonal fold, including the yarn at
// the edge. A relative morph keeps the resting weave and its hit area exact.
function curlEdge(mesh) {
  const geometry = mesh.geometry;
  const { position, normal } = geometry.attributes;
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  const curl = new Float32Array(position.count * 3);
  const normals = new Float32Array(normal.count * 3);
  for (let i = 0; i < position.count; i++) {
    const length = Math.max(0, position.getX(i) + .16 - .17 * position.getZ(i));
    const angle = 1.2 * length;
    const sin = Math.sin(angle), cos = Math.cos(angle);
    curl[i * 3] = sin / 1.2 - length;
    curl[i * 3 + 1] = (1 - cos) / 1.2;
    const nx = normal.getX(i), ny = normal.getY(i);
    normals[i * 3] = (cos - 1) * nx - sin * ny;
    normals[i * 3 + 1] = sin * nx + (cos - 1) * ny;
  }
  geometry.morphTargetsRelative = true;
  geometry.morphAttributes.position = [new T.BufferAttribute(curl, 3)];
  geometry.morphAttributes.normal = [new T.BufferAttribute(normals, 3)];
  mesh.updateMorphTargets();
}

export function makeOlivioRug(shared) {
  const root = new T.Group(),
    { chart, pathMap, pixels } = loomChart(),
    relief = yarnRelief();
  const phase = { value: 0.17 };
  const wool = new T.MeshStandardMaterial({
    map: chart,
    bumpMap: relief,
    bumpScale: 0.0032,
    roughness: 0.99,
    metalness: 0
  });
  wool.onBeforeCompile = (shader) => {
    shader.uniforms.rugPhase = phase;
    shader.uniforms.rugPath = { value: pathMap };
    shader.fragmentShader =
      'uniform sampler2D rugPath;\nuniform float rugPhase;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
      float reach = clamp((abs(vMapUv.x-.5)*304.0-38.0)/65.0,0.,1.);
      float trip = fract(rugPhase);
      float outbound = step(trip,.5);
      float distanceAlong = 1.0-abs(2.0*trip-1.0);
      float end = sin(3.141593*trip);
      float pulse = (1.-smoothstep(.045,.31,abs(reach-distanceAlong)))*smoothstep(0.,.18,end);
      float activeRoute = 1.-abs(step(1.,rugPhase)-step(.5,vMapUv.x));
      float mask = texture2D(rugPath,vMapUv).a;
      vec3 dye = mix(vec3(.47,.59,.085),vec3(.87,.21,.062),outbound);
      diffuseColor.rgb = mix(diffuseColor.rgb,dye,mask*pulse*activeRoute*.96);
      float nap = texture2D(bumpMap,vBumpMapUv).r;
      diffuseColor.rgb *= .29 + 1.15*nap;`
      );
  };
  const top = new T.PlaneGeometry(1, 1, 80, 48),
    pos = top.attributes.position,
    uv = top.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const p = surface(uv.getX(i), uv.getY(i));
    pos.setXYZ(i, p.x, p.y, p.z);
  }
  top.computeVertexNormals();
  const cloth = new T.Mesh(top, wool);
  cloth.castShadow = cloth.receiveShadow = true;
  const backing = new T.MeshLambertMaterial({ color: '#443e30', side: T.DoubleSide });
  const under = top.clone(),
    lower = under.attributes.position,
    perimeter = [];
  for (let i = 0; i < lower.count; i++) lower.setY(i, lower.getY(i) - 0.012);
  for (let i = 0; i < 80; i++) perimeter.push(i);
  for (let i = 0; i < 48; i++) perimeter.push(i * 81 + 80);
  for (let i = 80; i > 0; i--) perimeter.push(48 * 81 + i);
  for (let i = 48; i > 0; i--) perimeter.push(i * 81);
  const hem = [];
  perimeter.forEach((a, i) => {
    const b = perimeter[(i + 1) % perimeter.length];
    for (const [p, j] of [
      [pos, a],
      [lower, a],
      [pos, b],
      [pos, b],
      [lower, a],
      [lower, b]
    ])
      hem.push(p.getX(j), p.getY(j), p.getZ(j));
  });
  const seam = new T.BufferGeometry();
  seam.setAttribute('position', new T.Float32BufferAttribute(hem, 3));
  seam.computeVertexNormals();
  // Place the warp along the gate-to-door axis. The item root keeps the
  // patio heading used by the shared overhead inspection camera.
  const runner = new T.Group();
  runner.rotation.y = Math.PI / 2;
  runner.add(
    cloth,
    new T.Mesh(under, backing),
    new T.Mesh(seam, backing),
    bindings(shared),
    looseWool(shared, pixels)
  );
  root.add(runner);
  root.setPassageBend = amount => {
    for (const mesh of runner.children) {
      if (!mesh.morphTargetInfluences) curlEdge(mesh);
      mesh.morphTargetInfluences[0] = amount;
    }
  };
  let elapsed = 1.5,
    last;
  root.advance = (time, animate) => {
    if (animate && last !== undefined) elapsed += Math.min(0.1, Math.max(0, time - last) / 1000);
    last = time;
    phase.value = animate ? (elapsed % 16) / 8 : 0.26;
    return animate;
  };
  root.dispose = () => {
    chart.dispose();
    pathMap.dispose();
    relief.dispose();
    wool.dispose();
    backing.dispose();
  };
  return root;
}
