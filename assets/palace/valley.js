import * as T from './vendor/three.module.min.js';
import { seeded, solids } from './geometry.js';
import { attach, decoration, tau } from './village-kit.js';

// Nested, continuous ridges. Lights follow their contour instead of sitting
// on a flat skyline. The closest houses have real walls, gables and roofs.
export function valley(parent, kit) {
  const rand = seeded(114017);
  const positions = [],
    colors = [],
    indices = [];
  const panes = [],
    luminous = [],
    phases = [];
  const site = [0, 13];
  const folds = (a) =>
    0.48 * Math.sin(a * 4 + 1.36) +
    0.27 * Math.cos(9 * a + 0.61) +
    0.14 * Math.sin(16 * a) +
    0.11 * Math.sin(23 * a + 1);
  function height(a, k) {
    const high = 1 - 0.78 * Math.max(0, Math.cos(a + 0.58)) ** 4;
    return (
      (3.4 + high * (22 - k * 5.45)) * (1 + 0.34 * folds(a + k * 0.38)) +
      1.3 * Math.sin(a * 6 + k * 2) +
      0.85 * Math.sin(a * 19 - k * 3.1) +
      0.46 * Math.cos(a * 35 + k) +
      0.26 * Math.sin(a * 79 + 1.9 * k)
    );
  }
  function pos(a, r, y) {
    return [site[0] + Math.sin(a) * r, y, site[1] + Math.cos(a) * r];
  }
  function dot(p, tint, size) {
    const color = new T.Color(tint);
    panes.push(...p);
    luminous.push(color.r, color.g, color.b);
    phases.push(rand() * tau, size);
  }
  const strata = [
    [135, '#56528c', '#b487a0'],
    [106, '#3b487e', '#796eac'],
    [83, '#2c406a', '#60639a'],
    [61, '#172c54', '#374a76']
  ];
  for (const [k, [radius, shadow, pale]] of strata.entries()) {
    const low = new T.Color(shadow),
      high = new T.Color(pale);
    const n = 384,
      rows = 6;
    for (let i = 0; i <= n; i++) {
      const a = (i * tau) / n,
        h = height(a, k),
        r = radius + 3.1 * Math.sin(a * 5 + k);
      for (let j = 0; j <= rows; j++) {
        const f = j / rows;
        const y = T.MathUtils.lerp(h, -2, f);
        const offset = f * 7 * Math.sin(a * 12 + k);
        const t = pos(a, r + offset - 12 * f, y);
        const tinge = low
          .clone()
          .lerp(high, Math.min(1, 0.17 + 0.18 * Math.sin(a * 21 + k) + 0.32 * (1 - f) + rand() * 0.082));
        positions.push(...t);
        colors.push(tinge.r, tinge.g, tinge.b);
        if (i > 0 && j > 0) {
          const u = positions.length / 3 - 1;
          indices.push(u - rows - 2, u - rows - 1, u, u, u - 1, u - rows - 2);
        }
      }
    }
    if (k === 0) continue;
    for (let cluster = 0; cluster < 54; cluster++) {
      const center = rand() * tau,
        band = 0.12 + rand() * 0.53;
      for (let i = 0; i < 22; i++) {
        const a = center + (rand() - 0.5) * 0.24;
        const f = band + 0.028 * Math.sin(a * 64) + Math.round(rand() * 3) * 0.035 + rand() * 0.03;
        const y = height(a, k) * (1 - f);
        if (y < 0.3 || i % 3 === 0) continue;
        const r = radius + 3.1 * Math.sin(a * 5 + k) + f * 7 * Math.sin(a * 12 + k) - 12 * f - 2.6;
        dot(pos(a, r, y), rand() < 0.8 ? '#ffbf6f' : '#ffecd3', 0.085 + rand() * 0.16);
      }
    }
  }
  const ridges = new T.BufferGeometry();
  ridges.setIndex(indices);
  ridges.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  ridges.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const horizon = new T.Mesh(
    ridges,
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false })
  );
  horizon.name = 'ridges';
  parent.add(decoration(horizon));
  const far = solids(),
    windows = solids();
  for (let i = 0; i < 152; i++) {
    const a = (tau * (i + rand())) / 152;
    const r = 37 + rand() * 15;
    const [x, , z] = pos(a, r, 0);
    if (z > 34 && Math.abs(x) < 20) continue;
    const y = 0.16 + Math.pow(rand(), 2) * 3.95 + 1.3 * folds(a);
    const h = 1.6 + rand() * 1.04,
      w = 1.74 + rand() * 1.81;
    const tile = rand() > 0.42 ? '#684565' : '#563d5a';
    far.box(x, (y + h) / 2 - 0.2, z, w, y + h + 0.6, 2.1, rand() < 0.6 ? '#38416a' : '#30395d', [0, a, 0]);
    for (const sign of [-1, 1]) {
      const along = sign * 0.59;
      far.box(x + along * Math.sin(a), y + h + 0.19, z + along * Math.cos(a), w + 0.18, 0.135, 1.3, tile, [
        sign * 0.38,
        a,
        0,
        'YXZ'
      ]);
    }
    for (let j = -1; j <= 1; j++) {
      if (rand() < 0.21) continue;
      const dx = x - Math.sin(a) * 1.063 + j * w * 0.29 * Math.cos(a),
        dz = z - Math.cos(a) * 1.063 - j * w * 0.29 * Math.sin(a);
      windows.box(dx, y + h - 0.83, dz, 0.26, 0.35, 0.04, rand() < 0.5 ? '#ffbb70' : '#f18a5a', [0, a, 0]);
      dot([dx - 0.08 * Math.sin(a), y + h - 0.82, dz - 0.08 * Math.cos(a)], '#ffb260', 0.372);
    }
    // Long shadows at the bases suggest the next terraces below the hamlet.
    far.lump(x, y - 0.8, z, w * 1.72, 1.63, w * 1.8, '#202e53', a);
  }
  for (const batch of [far, windows]) {
    const mesh = attach(
      parent,
      batch,
      new T.MeshBasicMaterial({ vertexColors: true, fog: batch === far }),
      false
    );
    decoration(mesh);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(panes, 3));
  geo.setAttribute('tint', new T.Float32BufferAttribute(luminous, 3));
  geo.setAttribute('flicker', new T.Float32BufferAttribute(phases, 2));
  const mat = new T.ShaderMaterial({
    uniforms: { night: kit.elapsed, scale: { value: 1 } },
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      attribute vec3 tint; attribute vec2 flicker; varying vec3 hue;
      uniform float night,scale;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(scale*flicker.y/max(1.,-mv.z),2.,24.);
        float dark=1.-smoothstep(.85,1.,sin(flicker.x*4.+night*.032));
        hue=tint*dark*(.69+.22*sin(flicker.x+night*.54));
      }`,
    fragmentShader: `
      varying vec3 hue;
      void main(){
        float d=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(hue,1.-smoothstep(.025,.96,d));
        #include <colorspace_fragment>
      }`
  });
  const lights = new T.Points(geo, mat);
  const size = new T.Vector2();
  lights.onBeforeRender = (renderer) => {
    mat.uniforms.scale.value = renderer.getDrawingBufferSize(size).y * 1.7;
  };
  parent.add(lights);
}

// Warm near-field motes rise in little groups, then fade. The shader also
// softens particles at arm's length so they never fill the visitor's view.
export function fireflies(parent, kit) {
  const rand = seeded(2049),
    pos = [],
    moves = [];
  const drifts = [
    [-4, 15, 3],
    [4, 14, 2],
    [-9, 30, 4],
    [12, 27, 3],
    [2, 21, 3],
    [0, -6, 6],
    [-8, 4, 3],
    [10, 8, 2],
    [-7, 21, 3]
  ];
  for (const [x, z, r] of drifts)
    for (let i = 0; i < 24; i++) {
      pos.push(x + (rand() - 0.5) * 2 * r, 0.15 + rand() ** 1.6 * 2.35, z + (rand() - 0.5) * r * 1.8);
      moves.push(rand() * tau, 0.46 + rand() * 0.64, rand());
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('cycle', new T.Float32BufferAttribute(moves, 3));
  const mat = new T.ShaderMaterial({
    uniforms: { time: kit.elapsed, scale: { value: 800 } },
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      attribute vec3 cycle; uniform float time, scale;
      varying float glint;
      void main(){
        float t=time*cycle.y+cycle.x*39.;
        vec3 p=position+vec3(.48*sin(t*.71)+.11*cos(t*2.3),.12*sin(t*1.43)+.19,.25*cos(t));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        float d=-mv.z;
        glint=smoothstep(.22,.96,sin(t*1.47+cycle.z))*smoothstep(.3,1.45,d)*(1.-smoothstep(8.,23.,d));
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((.059+.062*cycle.z)*scale/max(1.,d),3.,39.);
      }`,
    fragmentShader: `
      varying float glint;
      void main(){
        float r=2.*length(gl_PointCoord-.5);
        float k=exp(-r*4.4);
        vec3 color=mix(vec3(1.,.51,.052),vec3(1.,.97,.64),smoothstep(.59,.85,k));
        gl_FragColor=vec4(color,glint*(k*.62+1.-smoothstep(.07,.22,r)));
        #include <colorspace_fragment>
      }`
  });
  const swarm = new T.Points(g, mat),
    size = new T.Vector2();
  swarm.onBeforeRender = (renderer) => {
    mat.uniforms.scale.value = renderer.getDrawingBufferSize(size).y;
  };
  parent.add(swarm);
}
