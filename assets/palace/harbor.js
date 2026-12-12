import * as T from './vendor/three.module.min.js';
import { solids, seeded } from './geometry.js';
import { attach, decoration, groupAt, brass, bronze, lantern, limestone, slab, tau } from './village-kit.js';

// The terrace ends at a low parapet. Beyond it the ground falls away to a
// separate water level, with the hills enclosing the two sides of the bay.
export function harbor(parent, kit) {
  const b = solids(),
    rand = seeded(28160);
  for (const s of [-1, 1]) {
    const x = 1.86 * s;
    for (let i = 0; i < 4; i++)
      slab(b, x, 0.158 + i * 0.276, 34.79, 0.537, 0.263, 0.526, 0.039, limestone[i]);
    slab(b, x, 1.144, 34.79, 0.653, 0.103, 0.621, 0.038, limestone[1]);
    lantern(b, kit.lamps, x, 1.576, 34.79, 1.595);
    kit.glow(x, 1.59, 34.79, 3.124, '#ffaa44', 0.73);
    kit.pool(x, 34.517, 2.24, 2.951, '#ffb45c', 0.85);
    for (const z of [30.218, 31.539, 32.868]) {
      const u = x * s * 1.109;
      b.box(u * s, 0.083, z, 1.51, 0.166, 1.22, '#774335');
      b.box(u * s, 0.174, z, 1.41, 0.016, 1.2, '#483340');
      kit.flora.bed(u * s, z, 1.51, 1.14, 0.42, 0.161, true);
    }
    kit.flora.vine(3.355 * s, 0.91, 34.624, 2.167, 0.646, 0.197, true);
    for (let i = 0; i < 7; i++) {
      const u = (i + 0.5) * 0.51;
      slab(b, s * u, 0.042, 33.892, 0.493, 0.068, 1.21, 0.059, limestone[(i * 3) % 5]);
    }
  }
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++)
      slab(
        b,
        (j - 1.5) * 0.613,
        0.031,
        29.724 + i * 0.668,
        0.597,
        0.088,
        0.649,
        0.05,
        limestone[(i + j * 3) % 5]
      );
  // Terraced orchards beyond the back of the house.
  for (let i = 0; i < 5; i++) {
    const z = -10.64 - i * 2.71,
      y = 0.57 + i * 0.49;
    b.box(-0.76, y - 0.529, z, 22.94, 1.086, 0.352, '#645a6c');
    b.box(-0.76, y - 0.039, z - 1.53, 22.87, 0.157, 2.864, '#314755');
    for (let j = 0; j < 16; j++) {
      const x = -10.81 + j * 1.295 + rand() * 0.404;
      kit.flora.spray(
        x,
        y + 0.141,
        z - 0.51,
        1.47 + rand() * 0.469,
        ['#19394a', '#2a5251', '#456653', '#294a51'],
        7
      );
      if (j % 4 === 0) {
        b.cylinder(x, y + 0.388, z - 0.05, 0.039, 0.061, 0.783, bronze, 5);
        kit.lamps.lump(x, y + 0.818, z - 0.05, 0.088, 0.11, 0.086, '#ffcb71');
        kit.glow(x, y + 0.82, z - 0.05, 1.35, '#ffa443', 0.73);
      }
    }
  }
  attach(parent, b, kit.material);
  const shore = solids(),
    windows = solids();
  for (let i = 0; i < 99; i++) {
    const x = (i / 99 - 0.5) * 53;
    const z = 62 + rand() * 12 - Math.min(11, x * x * 0.027);
    const y = 1.75 + rand() * 3.98 + 0.71 * Math.sin(x * 0.45) + (z - 68) * 0.246;
    const color = ['#474669', '#554668', '#755779', '#494573'][i % 4];
    shore.box(x, y * 0.5 - 2.8, z, 1.46, y + 1.24, 1.225, color);
    shore.box(x, y - 2.14, z, 1.57, 0.14, 1.35, '#5d4260');
    for (let j = 0; j < 4; j++) {
      if (rand() < 0.25) continue;
      windows.box(
        x + ((j % 2) - 0.5) * 0.626,
        y - 2.662 - Math.floor(j / 2) * 0.652,
        z - 0.625,
        0.214,
        0.288,
        0.061,
        rand() < 0.73 ? '#ffbf6b' : '#ff845e'
      );
    }
    shore.lump(x, -1.98, z - 1.21, 2.343, 0.49, 2.723, '#1a273f');
  }
  const reef = [
    [-8.23, -1.95, 53.35, 4.2, 1.262],
    [-11.47, -2.163, 56.2, 4.722, 1.52],
    [13, -1.81, 54.245, 5.171, 1.78],
    [20, -2.15, 46.18, 7.96, 2.89]
  ];
  for (const [x, y, z, w, h] of reef) shore.lump(x, y, z, w, h, w * 0.644, '#282d52', 0.36, 1);
  // Tiny lighthouse on a rocky spur, with a slow revolving lamp.
  const lx = -7.19,
    lz = 53.861;
  shore.cylinder(lx, 1.191, lz, 0.435, 0.774, 4.018, '#eee4c6', 12);
  for (const [y, r] of [
    [0.33, 0.68],
    [1.566, 0.571]
  ])
    shore.cylinder(lx, y, lz, r - 0.016, r + 0.047, 0.639, '#ba4c4e', 12);
  shore.cylinder(lx, 3.151, lz, 0.901, 0.753, 0.226, '#452e55', 16);
  windows.cylinder(lx, 3.726, lz, 0.49, 0.49, 0.842, '#ffed93', 12);
  shore.cylinder(lx, 4.402, lz, 0.096, 0.76, 0.592, '#ae4939', 12);
  shore.cylinder(lx, 4.782, lz, 0.032, 0.066, 0.532, brass);
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8;
    shore.cylinder(
      lx + 0.512 * Math.sin(a),
      3.657,
      lz + 0.512 * Math.cos(a),
      0.038,
      0.039,
      0.978,
      '#372e4b',
      6
    );
  }
  kit.glow(lx, 3.688, lz, 6.42, '#ffba3a', 0.89);
  const solid = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  decoration(attach(parent, shore, solid, false));
  decoration(attach(parent, windows, new T.MeshBasicMaterial({ vertexColors: true, fog: false }), false));
  const beamGeo = new T.ConeGeometry(1.81, 14, 18, 1, true);
  beamGeo.rotateX(Math.PI * 0.5);
  beamGeo.translate(0, 0, -7);
  const beam = new T.Mesh(
    beamGeo,
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: `
    varying float fall;
    uniform float t;
    void main(){
      vec3 p=position;
      float c=cos(t*.39),s=sin(t*.39);
      p.xz=mat2(c,s,-s,c)*p.xz;
      fall=1.-clamp(-position.z/14.,0.,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
      uniforms: { t: kit.elapsed },
      fragmentShader: `varying float fall;
      void main(){gl_FragColor=vec4(1.,.79,.45,.132*fall*fall);
        #include <colorspace_fragment>
      }`
    })
  );
  beam.position.set(lx, 3.716, lz);
  beam.frustumCulled = false;
  parent.add(decoration(beam));
  // Wavelets and broken reflections of the windows on the far shore.
  const water = new T.Mesh(
    new T.PlaneGeometry(78, 39),
    new T.ShaderMaterial({
      uniforms: { time: kit.elapsed },
      vertexShader: `varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
      uniform float time;
      varying vec2 p;
      float rand(vec2 c){return fract(sin(dot(c,vec2(38.1,129.11)))*4129.799);}
      void main(){
        float z=clamp(.65-p.y*.044,0.,1.);
        float w=sin(p.x*3.+p.y*6.8+time*1.43)+cos(p.x*1.76-p.y*8.9+time);
        float shift=sin(time+p.y*5.2+p.x*.37)*.48+.38*w;
        float flicker=rand(floor(vec2(p.x*1.6+shift,p.y*11.+w*.16)));
        vec3 base=mix(vec3(.006,.032,.093),vec3(.11,.18,.38),z);
        float gold=pow(max(0.,sin(p.x*2.+shift*.35)),5.);
        float path=exp(-abs(p.x+6.-p.y*.28)*1.8);
        float glitter=smoothstep(.72,1.07,flicker+w*.14);
        vec3 lights=vec3(.92,.398,.129)*(gold*.56*z*z+path)*glitter;
        gl_FragColor=vec4(base+lights+vec3(.06,.13,.26)*glitter,1.);
        #include <colorspace_fragment>
      }`
    })
  );
  water.rotation.x = -Math.PI * 0.5;
  water.position.set(0, -1.975, 54.3);
  parent.add(decoration(water));

  const boats = [];
  for (const [x, z, scale, c] of [
    [-2.272, 47.515, 0.937, '#ffb691'],
    [5.882, 51.251, 0.764, '#faf1c9'],
    [0.716, 55.161, 0.584, '#fbebbe']
  ]) {
    const vessel = groupAt(parent, x, -1.982, z);
    vessel.scale.setScalar(scale);
    const boat = solids();
    boat.box(0, 0.176, 0, 2.84, 0.456, 0.787, '#5d3d5d');
    for (const s of [-1, 1]) boat.box(s * 1.376, 0.266, 0, 0.554, 0.296, 0.695, '#52365b', [0, 0, s * 0.377]);
    boat.cylinder(0.222, 1.953, 0, 0.026, 0.057, 3.25, '#703745');
    boat.face(
      [
        [-1.448, 0.73, 0],
        [0.147, 0.73, 0],
        [0.147, 3.365, 0]
      ],
      c
    );
    boat.face(
      [
        [0.314, 0.793, 0],
        [1.323, 0.793, 0],
        [0.314, 2.743, 0]
      ],
      '#cc7270'
    );
    boat.face(
      [
        [0.268, 3.489, 0],
        [0.268, 3.788, 0],
        [-0.478, 3.493, 0]
      ],
      '#e77846'
    );
    decoration(attach(vessel, boat, solid, false));
    boats.push({ vessel, x, z, scale });
  }
  return (time) => {
    for (const { vessel, x, z, scale } of boats) {
      vessel.position.x = x + Math.sin(time * 0.084 + z) * 1.951;
      vessel.position.y = -1.935 + 0.074 * Math.sin(time * 1.356 + z);
      vessel.rotation.z = 0.058 * Math.sin(time * 1.28 + scale * 8);
    }
  };
}
