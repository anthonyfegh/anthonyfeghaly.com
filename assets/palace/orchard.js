import * as T from './vendor/three.module.min.js';
import { seeded, solids } from './geometry.js';
import { attach, decoration, moodPars, paintSurface, tau } from './village-kit.js';

// A fan of olive leaves on every spray. The twigs below these fans really
// branch out in space, so the crown opens up as you walk underneath.
function leafBrush() {
  const rand = seeded(407);
  return paintSurface(192, 192, (g) => {
    for (let i = 0; i < 164; i++) {
      const a = rand() * tau,
        r = Math.sqrt(rand()) * 73;
      const x = 96 + Math.cos(a) * r,
        y = 94 + Math.sin(a) * r;
      const lit = Math.floor(218 - y * 0.34 + rand() * 36);
      g.fillStyle = 'rgb(' + lit + ',' + (lit + 3) + ',' + lit + ')';
      g.beginPath();
      g.ellipse(x, y, 7 + rand() * 15, 3 + rand() * 6, a + (rand() - 0.5) * 1.74, 0, tau);
      g.fill();
    }
  });
}

function windMaterial(elapsed, brush, mood) {
  const mat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  if (brush) {
    mat.map = brush;
    mat.alphaTest = 0.43;
    mat.alphaToCoverage = true;
  }
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.leafTime = elapsed;
    shader.vertexShader =
      'uniform float leafTime; attribute float sway;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        float t=leafTime-(position.x*.29+position.z*.24);
        float gust=mod(t+7.+1.9*sin(.21*t),16.);
        float push=smoothstep(.0,2.4,gust)*(1.-smoothstep(2.4,6.6,gust));
        float bend=.14*sin(1.7*t)+push*(.76+.15*sin(t*4.3+position.y*1.6)+.09*sin(t*6.2));
        transformed.xz+=sway*vec2(bend,bend*.47);
        ${brush ? 'leafSite=position;' : ''}
      `
      );
    if (!brush) return;
    // Bugs eat the crowns first. Low shrubs and flowers stay in the ground.
    Object.assign(shader.uniforms, mood);
    shader.vertexShader = 'varying vec3 leafSite;\n' + shader.vertexShader;
    shader.fragmentShader =
      'varying vec3 leafSite;\n' +
      moodPars +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
        openRoof(leafSite.y);
        float held=villagePower(leafSite.xz).g+1.-smoothstep(.7,1.25,leafSite.y);
        if(held<1.){
          vec3 bite=floor(leafSite*4.6);
          if(fract(sin(dot(bite,vec3(12.98,78.23,37.72)))*43758.55)>held)discard;
        }
        #include <color_fragment>
      `
      );
  };
  return mat;
}

// Keep wind-blown blades and leaf clusters out of the solid walking surface.
// The cover is split into plots for frustum culling on the far side of the site.
function foliage(parent, elapsed, brush, mood) {
  const plots = new Map(),
    tint = new T.Color(),
    mat = windMaterial(elapsed, brush, mood);
  function plot(x, z) {
    const key = Math.floor(x / 16) + ':' + Math.floor(z / 16);
    if (!plots.has(key)) plots.set(key, { positions: [], colors: [], sway: [], uv: [], index: [] });
    return plots.get(key);
  }
  function leaf(x, y, z, w, h, angle, tilt, shade, flex = 0.085) {
    const plotData = plot(x, z),
      { positions, colors, sway, uv, index } = plotData;
    const start = positions.length / 3,
      dx = Math.cos(angle),
      dz = Math.sin(angle);
    const vertical = Math.cos(tilt),
      side = Math.sin(tilt);
    tint.set(shade);
    for (let v = 0; v <= 1; v++)
      for (let u = 0; u <= 1; u++) {
        const a = (u - 0.5) * w,
          b = (v - 0.5) * h;
        const shade = 0.52 + v * 0.47;
        positions.push(x + a * dx - b * dz * side, y + b * vertical, z + a * dz + b * dx * side);
        colors.push(tint.r * shade, tint.g * shade, tint.b * shade);
        sway.push(flex * (0.47 + 0.53 * v));
        uv.push(u, v);
      }
    index.push(start, start + 1, start + 2, start + 2, start + 1, start + 3);
  }
  function blade(x, y, z, w, h, angle, lean, color, swayScale) {
    const { positions, colors, sway, index } = plot(x, z);
    const dx = Math.cos(angle) * w,
      dz = Math.sin(angle) * w,
      start = positions.length / 3;
    positions.push(x - dx, y, z - dz, x + dx, y, z + dz, x + lean, y + h, z + dz);
    tint.set(color);
    const { r, g, b } = tint;
    colors.push(r * 0.21, g * 0.27, b * 0.37, r * 0.22, g * 0.28, b * 0.4, r * 0.73, g * 0.75, b * 0.9);
    sway.push(0, 0, swayScale);
    index.push(start, start + 1, start + 2);
  }
  function finish() {
    for (const { positions, colors, sway, uv, index } of plots.values()) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
      geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      geo.setAttribute('sway', new T.Float32BufferAttribute(sway, 1));
      if (brush) geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      geo.setIndex(index);
      parent.add(decoration(new T.Mesh(geo, mat)));
    }
    plots.clear();
  }
  return { leaf, blade, finish };
}

export function orchard(parent, kit) {
  const rand = seeded(19093),
    pick = (values) => values[Math.floor(rand() * values.length)];
  const bark = solids(),
    flowers = solids();
  const tips = foliage(parent, kit.elapsed, leafBrush(), kit.mood),
    grass = foliage(parent, kit.elapsed);
  const olive = ['#267672', '#3e8b81', '#368378', '#539488', '#265c63', '#266467'];
  const shaded = ['#122e3c', '#17394a', '#113446', '#214255', '#193b47'];
  const petals = ['#ff5991', '#cc245f', '#983059', '#fb678a', '#d9376d', '#fc7a97'];
  const wood = ['#854e43', '#795143', '#603e3d', '#885743'];
  const blossomColors = ['#ed759e', '#e56fa9', '#eeaf86', '#ffd78c', '#fff0d9'];
  const tint = new T.Color();
  // Used for window boxes, trailing vines, the arbor and the citrus grove.
  function spray(x, y, z, size, palette = olive, amount = 7) {
    for (let j = 0; j < amount; j++) {
      const a = j * 2.39 + rand() * 0.32,
        r = size * rand() * 0.34;
      const h = size * (0.66 + 0.48 * rand()),
        w = size * (0.67 + 0.55 * rand());
      tips.leaf(
        x + r * Math.sin(a),
        y + size * (rand() - 0.5) * 0.51,
        z + r * Math.cos(a),
        w,
        h,
        a + 0.74,
        rand() * 1.8 - 0.9,
        pick(palette),
        Math.min(size * 0.12, 0.13)
      );
    }
  }
  function vine(x, y, z, w, h, depth = 0, rose = true) {
    const n = Math.max(2, Math.round((w + depth) * 3.1));
    for (let i = 0; i < n; i++) {
      const t = (i + rand()) / n;
      const ax = x + (t - 0.5) * w,
        az = z + (rand() - 0.5) * depth;
      const drop = rand() ** 1.5 * h;
      spray(ax, y + 0.12 * (rand() - 0.5), az, 0.48 + rand() * 0.19, olive, 5);
      if (rose && rand() > 0.2) spray(ax + 0.03, y + 0.045, az + 0.105, 0.32 + rand() * 0.17, petals, 5);
      for (let j = 0.1; j < drop; j += 0.123) {
        const k = 1 - j / drop,
          px = ax + 0.055 * Math.sin(j * 9 + i);
        const size = 0.12 + 0.21 * k;
        spray(px, y - j, az + 0.09, size, olive, 3);
        if (rose && rand() > 0.35) spray(px + 0.038, y - j - 0.03, az + 0.165, 0.09 + 0.16 * k, petals, 3);
      }
    }
  }
  function trunk(a, b, c, r) {
    bark.rod(a, b, r, pick(wood), 8, r * 0.8);
    bark.rod(b, c, r * 0.82, pick(wood), 7, r * 0.43);
  }
  function tree(x, z, s, kind = 'olive', ground = 0.025) {
    const orange = kind === 'orange',
      cedar = kind === 'pine';
    const point = (dx, dy, dz) => [x + dx * s, ground + s * dy, z + dz * s];
    const lean = (rand() - 0.5) * 0.48;
    const base = point(0, -0.045, 0),
      shoulder = point(lean, 0.62, -0.04),
      fork = point(lean * 0.53, 1.21, 0.06);
    const radius = orange ? 0.126 : 0.229;
    trunk(base, shoulder, fork, s * radius);
    for (let i = 0; i < 6; i++) {
      const angle = (tau * i) / 6;
      const dx = Math.cos(angle) * radius,
        dz = Math.sin(angle) * radius;
      trunk(
        point(dx * 2.7, 0.0, dz * 2.7),
        point(dx + 0.03, 0.27, dz),
        point(lean + dx * 0.84, 0.65, dz * 0.6),
        0.065 * s
      );
    }
    const spin = rand() * tau;
    const levels = cedar ? 4 : 1;
    for (let lv = 0; lv < levels; lv++) {
      const high = cedar ? 1.82 + lv * 0.72 : 1.75;
      const reach = orange ? 0.82 : cedar ? 1.72 - lv * 0.34 : 1.39;
      const origin = cedar ? point(lean, high - 0.6, 0) : fork;
      if (cedar)
        bark.rod(
          origin,
          point(lean, high + 0.21, 0),
          s * (0.12 - 0.022 * lv),
          '#64413d',
          8,
          s * (0.1 - 0.022 * lv)
        );
      const count = cedar ? 6 : 8;
      for (let i = 0; i < count; i++) {
        const a = spin + 2.39 * i + 0.5 * lv;
        const r = reach * (0.52 + 0.48 * rand()) * Math.sqrt((count - i) / count);
        const u = Math.cos(a),
          v = Math.sin(a);
        const top = high + rand() * 0.4 + (cedar ? 0 : 0.7 * (1 - r / reach));
        const bend = point(u * r * 0.57 + lean, high - 0.39 + rand() * 0.19, v * r * 0.57);
        const tip = point(u * r, top, v * r);
        trunk(i % 3 === 0 && !cedar ? shoulder : origin, bend, tip, (cedar ? 0.057 : 0.085) * s);
        const width = cedar ? 0.74 - lv * 0.074 : orange ? 0.53 : 0.79;
        for (let j = 0; j < 2; j++) {
          const ax = tip[0] + s * (rand() - 0.5) * 0.5,
            az = tip[2] + s * (rand() - 0.5) * 0.45;
          const yy = tip[1] + (rand() - 0.5) * 0.22 * s;
          const scale = width * s * (0.9 + 0.3 * rand());
          const palette = cedar ? shaded : olive;
          tips.leaf(
            ax,
            yy - 0.12 * s,
            az,
            scale * 2.3,
            scale * 1.28,
            a + j * 1.73,
            0.18,
            pick(shaded),
            0.068 * s
          );
          for (let k = 0; k < 8; k++) {
            const b = k * 2.39 + rand() * 0.75,
              d = rand() * 0.67;
            const tx = ax + Math.sin(b) * scale * d,
              tz = az + Math.cos(b) * scale * d;
            const ty = yy + scale * (rand() * 0.49 - d * 0.43);
            const shade = tint.set(pick(palette)).multiplyScalar((0.54 + rand() * 0.42) * (1.08 - d * 0.47));
            if (orange) shade.lerp(new T.Color('#819a4b'), rand() * 0.58);
            tips.leaf(
              tx,
              ty,
              tz,
              1.35 * scale,
              scale * (cedar ? 0.59 : 1.04),
              b + 0.2,
              rand() * 1.86 - 0.75,
              shade,
              0.053 * s
            );
          }
          if (orange && j === 0)
            for (let k = 0; k < 3; k++) {
              const angle = a + 0.25 * rand(),
                x0 = ax + Math.cos(angle) * 0.33,
                z0 = az + Math.sin(angle) * 0.33;
              flowers.lump(
                x0,
                yy - 0.19 - rand() * 0.33,
                z0,
                0.092,
                0.096,
                0.092,
                pick(['#ff8b38', '#ffc54f', '#ff9e2f']),
                0,
                1
              );
            }
        }
      }
    }
    kit.shade(x, z, 1.9 * s, 1.44 * s, 0.82);
  }
  function cypress(x, z, h, y = 0.02) {
    const r = h * (0.057 + rand() * 0.026);
    bark.rod([x, y, z], [x, y + h * 0.68, z], r * 0.27, '#563e38', 7, r * 0.1);
    for (let j = 0; j < 23; j++) {
      const t = j / 23,
        u = j * 2.39,
        s = r * (1 - 0.82 * t * t);
      const cx = x + 0.2 * s * Math.sin(u) + 0.14 * r * Math.sin(t * 7),
        cz = z + 0.22 * s * Math.cos(u);
      const shade = tint.set(pick(shaded)).multiplyScalar(0.53 + rand() * 0.45 + t * 0.26);
      tips.leaf(cx, y + h * (0.2 + 0.76 * t), cz, s * 2.25, h * (0.42 - 0.27 * t), u, 0.22, shade, 0.06 * t);
      if (j % 2 === 0)
        tips.leaf(
          cx,
          y + h * (0.2 + 0.76 * t),
          cz,
          s * 1.95,
          h * 0.26,
          u + 1.46,
          -0.1,
          pick(shaded),
          0.09 * t
        );
    }
    kit.shade(x, z, r * 3.1, r * 2.52);
  }
  function tuft(x, y, z, size, flower = false, warm = false) {
    for (let i = 0; i < 5; i++) {
      const a = tau * rand(),
        dx = Math.sin(a) * size,
        dz = Math.cos(a) * size;
      const shade = warm
        ? pick(['#7c873c', '#adda51', '#5c8c42', '#9f984e'])
        : pick(['#3a8b73', '#37a887', '#6da274', '#266d67', '#286155']);
      grass.blade(
        x + 0.34 * dx,
        y,
        z + 0.34 * dz,
        size * (0.045 + 0.085 * rand()),
        size * (0.32 + 0.89 * rand()),
        a,
        dx * 0.46,
        shade,
        0.32 * size
      );
    }
    if (flower) {
      const h = size * (1 + 0.47 * rand());
      grass.blade(x, y, z, 0.008, h, 0.5, 0.035, '#639754', 0.07);
      tips.leaf(
        x + 0.035,
        y + h,
        z,
        size * 0.38,
        size * 0.42,
        rand() * 0.82 - 0.41,
        rand() * 0.75,
        pick(blossomColors),
        0.08
      );
    }
  }
  function bed(x, z, width, depth, size, ground = 0.027, rose = false) {
    const n = Math.ceil(width * depth * 16);
    for (let i = 0; i < n; i++) {
      const ax = x + (rand() - 0.5) * width,
        az = z + (rand() - 0.5) * depth;
      tuft(ax, ground, az, size * (0.56 + 0.86 * rand()), rand() < 0.21, rand() > 0.64);
      if (rand() < 0.09)
        spray(ax, ground + size * 0.7, az, size * 1.76, rose && rand() < 0.5 ? petals : olive, 5);
    }
  }
  function finish() {
    attachment(bark, kit.material);
    attachment(flowers, new T.MeshLambertMaterial({ vertexColors: true, emissive: '#5e240c' }));
    tips.finish();
    grass.finish();
  }
  function attachment(batch, mat) {
    const mesh = attach(parent, batch, mat);
    mesh.geometry.computeBoundingSphere();
  }
  return { tree, cypress, spray, tuft, bed, vine, finish };
}
