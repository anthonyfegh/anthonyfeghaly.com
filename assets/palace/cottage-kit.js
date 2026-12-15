import * as T from './vendor/three.module.min.js';
import { solids, seeded } from './geometry.js';
import { attach, villageLights, paintSurface, decoration, tau } from './village-kit.js';

export const timber = '#773d29',
  dark = '#39202b',
  cherry = '#ae5831',
  pine = '#196565',
  buff = '#efd09e',
  honey = '#ebac51',
  clay = '#c45535',
  leaf = '#599851';
export function oval(b, x, y, z, w, h, d, c, rot = [0, 0, 0]) {
  b.place(new T.SphereGeometry(1, 16, 10), c, x, y, z, rot, [w, h, d]);
}
export function line(b, points, r, color, closed = false) {
  const curve = new T.CatmullRomCurve3(
    points.map((p) => new T.Vector3(...p)),
    closed
  );
  b.place(new T.TubeGeometry(curve, Math.max(14, points.length * 4), r, 6, closed), color, 0, 0, 0);
}
export function lathe(b, x, y, z, profile, color, n = 24, rotation) {
  b.place(
    new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      n
    ),
    color,
    x,
    y,
    z,
    rotation
  );
}
export function vase(b, x, y, z, r, h, col, band = honey) {
  const coords = [
    [0, 0],
    [0.58, 0],
    [0.6, 0.08],
    [0.9, 0.2],
    [1, 0.47],
    [0.89, 0.7],
    [0.49, 0.86],
    [0.48, 0.95],
    [0.61, 0.98],
    [0.61, 1],
    [0.38, 1],
    [0.37, 0.82]
  ];
  lathe(
    b,
    x,
    y,
    z,
    coords.map(([w, v]) => [w * r, v * h]),
    col,
    15
  );
  for (const [w, v] of [
    [0.61, 0.065],
    [1, 0.45],
    [0.615, 0.995]
  ])
    b.cylinder(x, y + h * v, z, w * r + 0.002, w * r + 0.002, h * 0.023, band, 15);
}
export function flowers(b, x, y, z, size, seed = 5) {
  const rand = seeded(seed);
  const petals = ['#ff7064', '#bd2951', '#ffb538', '#fa5268', '#ffa197'];
  for (let i = 0; i < 18; i++) {
    const angle = tau * rand(),
      spread = rand() * 0.83;
    const px = x + Math.sin(angle) * spread * size,
      pz = z + Math.cos(angle) * spread * size,
      py = y + size * (0.6 + rand() * 0.63 - spread * 0.48);
    b.rod([x, y - size * 0.25, z], [px, py, pz], size * 0.013, leaf, 4);
    if (i % 3) {
      const col = petals[i % 5];
      for (let j = 0; j < 5; j++) {
        const a = (tau * j) / 5;
        b.lump(
          px + Math.cos(a) * size * 0.087,
          py + Math.sin(a) * size * 0.069,
          pz + Math.sin(a) * size * 0.06,
          size * 0.084,
          size * 0.079,
          size * 0.089,
          col,
          a
        );
      }
      b.lump(px, py + size * 0.035, pz + size * 0.041, size * 0.064, size * 0.055, size * 0.06, honey);
    }
    b.lump(
      (x + px) * 0.5,
      (y + py) * 0.5,
      (z + pz) * 0.5,
      size * 0.225,
      size * 0.067,
      size * 0.098,
      i % 3 ? '#3d7771' : '#7da155',
      angle
    );
  }
}
export function spillPlant(b, x, y, z, r, seed = 1) {
  const rand = seeded(seed);
  for (let i = 0; i < 11; i++) {
    const a = rand() * tau,
      d = 0.43 + rand() * 0.95,
      h = 0.55 + rand() * 0.59,
      dx = Math.sin(a) * r * d,
      dz = Math.cos(a) * r * d;
    const edge = [x + dx, y + h * r * 0.66, z + dz];
    b.rod([x, y - 0.08 * r, z], edge, 0.011, '#305934', 5);
    for (let j = 0; j < 5; j++) {
      const side = j % 2 ? 1 : -1;
      const xx = x + dx * (0.8 + j * 0.08) + side * 0.135 * r * Math.cos(a),
        yy = y + r * (0.79 * h - j ** 1.4 * 0.19),
        zz = z + dz * (0.8 + j * 0.08) + side * 0.13 * r * Math.sin(a);
      if (j) b.rod(edge, [xx, yy, zz], 0.005, '#28514a', 4);
      b.lump(
        xx,
        yy,
        zz,
        r * 0.225,
        r * 0.16,
        r * 0.177,
        ['#38836c', '#679850', '#275649', '#8db95b'][(i + j) % 4],
        a
      );
    }
  }
}

function woodAndPlaster() {
  const random = seeded(9128);
  const map = paintSurface(384, 384, (g, n) => {
    const data = g.createImageData(n, n);
    for (let i = 0; i < n * n; i++) {
      const x = i % n,
        y = i / n;
      const grain = Math.sin(x * 0.024 + Math.sin(y * 0.32 + x * 0.019) * 0.21 + y * 2.7);
      const value = 220 + random() * 32 + grain * 8;
      data.data.set([value, value, value, 255], i * 4);
    }
    g.putImageData(data, 0, 0);
    for (let i = 0; i < 1200; i++) {
      g.fillStyle = random() > 0.36 ? '#31160a0d' : '#fff8e83e';
      g.fillRect(random() * n, random() * n, 2 + random() ** 3 * 95, random() * 1.5 + 0.45);
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.surface = { value: map };
    shader.vertexShader =
      'varying vec3 localSite;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlocalSite=position;');
    shader.fragmentShader =
      'varying vec3 localSite; uniform sampler2D surface;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec2 grainSite=vec2(localSite.x*.71+localSite.z*.43,localSite.y+.41*localSite.z);
      float grain=texture2D(surface,grainSite).r;
      diffuseColor.rgb*=.37+.74*grain;`
      );
  };
  return mat;
}
export function cottageKit(root) {
  const material = woodAndPlaster();
  const lights = villageLights(root);
  const canvas = paintSurface(128, 128, (g, n) => {
    const shade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    shade.addColorStop(0, '#1c0c13');
    shade.addColorStop(0.52, '#1c0c1380');
    shade.addColorStop(1, '#1c0c1300');
    g.fillStyle = shade;
    g.fillRect(0, 0, n, n);
  });
  function shadow(x, y, z, w, d, opacity = 0.56, group = root) {
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({ map: canvas, transparent: true, opacity, depthWrite: false })
    );
    mesh.position.set(x, y + 0.002, z);
    mesh.rotation.x = -Math.PI * 0.5;
    mesh.renderOrder = 1;
    group.add(decoration(mesh));
  }
  function bulb(x, y, z, color, intensity, reach) {
    const l = new T.PointLight(color, intensity, reach, 2);
    l.position.set(x, y, z);
    root.add(l);
    return l;
  }
  const b = solids(),
    metal = solids();
  const bronze = new T.MeshStandardMaterial({
    roughness: 0.36,
    metalness: 0.39,
    vertexColors: true,
    side: T.DoubleSide
  });
  return {
    root,
    material,
    b,
    metal,
    bronze,
    shadow,
    bulb,
    glow: lights.glow,
    lit: lights.lamps,
    finish() {
      attach(root, b, material);
      if (metal.surfaces.length) attach(root, metal, bronze);
      lights.finish();
    }
  };
}
