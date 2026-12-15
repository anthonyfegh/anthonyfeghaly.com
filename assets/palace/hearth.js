import * as T from './vendor/three.module.min.js';
import { seeded } from './geometry.js';
import { brass, bronze, decoration, limestone, molding, slab, tau } from './village-kit.js';
import { dark, timber, cherry, spillPlant, vase } from './cottage-kit.js';

// A fan of staggered flames around the logs. The broad bases stay on the
// embers while the pointed tips lean and curl at different speeds.
function fire({ root, lit, b, glow, bulb }, x, z) {
  const rand = seeded(717);
  const position = [],
    attrs = [],
    hues = [],
    indices = [];
  for (let i = 0; i < 37; i++) {
    const u = rand() * 2 - 1;
    const px = x + 0.439 * u,
      pz = z + rand() * 0.28 - 0.13;
    const h = (0.27 + rand() * 0.38) * (1 - 0.59 * u * u),
      r = rand() * 0.06 + 0.037;
    const start = position.length / 3,
      a = rand() * tau;
    for (let j = 0; j <= 9; j++) {
      const y = j / 9;
      for (let k = 0; k < 8; k++) {
        const angle = (tau * k) / 8;
        position.push(px, 0.228, pz);
        attrs.push(Math.cos(angle) * r, y, Math.sin(angle) * r, a);
        hues.push(2.15 - y * y, 0.12 + (1 - y) ** 3 * 1.52, 0.012 + 0.14 * (1 - y) ** 6, h);
        if (j > 0) {
          const p = start + 8 * j + k,
            q = start + 8 * j + ((k + 1) % 8);
          indices.push(p - 8, p, q, q, q - 8, p - 8);
        }
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(position, 3));
  geo.setAttribute('flame', new T.Float32BufferAttribute(attrs, 4));
  geo.setAttribute('ember', new T.Float32BufferAttribute(hues, 4));
  geo.setIndex(indices);
  const clock = { value: 0 };
  const tongues = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: { time: clock },
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      attribute vec4 flame, ember;
      varying vec4 light;
      uniform float time;
      void main(){
        float a=flame.w, v=flame.y;
        float flicker=sin(time*6.8+3.*a)*.108+sin(time*9.1+a)*.154;
        vec3 p=position;
        p.y+=v*ember.w*(.82+flicker);
        p.xz+=flame.xz*pow(max(0.,1.-v),.79);
        p.x+=v*(.053*sin(5.*v+time*4.3+a)+.051*cos(time*2.7+.3*a));
        p.z+=v*v*.05*sin(a+time*6.3);
        light=vec4(ember.rgb,.81*pow(1.-v,.56));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
      fragmentShader: `
      varying vec4 light;
      void main(){gl_FragColor=light; #include <colorspace_fragment>
      }`.replace('; #include', ';\n#include')
    })
  );
  tongues.frustumCulled = false;
  root.add(decoration(tongues));
  const lamp = bulb(x, 0.602, z + 0.36, '#ff8534', 4.4, 4.7);
  for (let i = 0; i < 68; i++) {
    const dx = (rand() - 0.5) * 0.98;
    lit.lump(
      x + dx,
      0.18 + rand() * 0.073,
      z - 0.063 + rand() * 0.34,
      0.02 + rand() * 0.056,
      0.03,
      0.046,
      ['#f56020', '#ffb331', '#9f271c', '#481623'][i % 4]
    );
  }
  for (const s of [-1, 1]) {
    b.rod([x - 0.497, 0.229, z + s * 0.147], [x + 0.442, 0.244, z + s * 0.042], 0.056, '#472029', 9);
    b.rod([x - 0.34, 0.251, z + s * 0.17], [x + 0.393, 0.328, z - s * 0.081], 0.038, '#6e201e', 8);
  }
  glow(x, 0.41, z + 0.2, 2.4, '#ff6119', 1.18);
  glow(x, 0.27, z + 0.2, 1.3, '#ffb92c', 0.68);
  return (t) => {
    clock.value = t;
    lamp.intensity = 4.18 + 0.28 * Math.sin(6.7 * t) + 0.18 * Math.cos(13.71 * t) + 0.37 * Math.cos(4.4 * t);
  };
}
export function hearth(kit) {
  const { b, metal, shadow, lit, glow } = kit;
  const x = 2.48,
    z = -2.32,
    rand = seeded(99);
  const stone = ['#dcb596', '#b89078', '#e6c6a9', '#d39e77', '#b18575', '#edc799'];
  // The battered hearth, with its voussoirs and an old red brick lining.
  b.box(x, 1.18, z - 0.534, 1.675, 2.36, 0.135, dark);
  b.box(x, 2.355, z - 0.405, 1.39, 2.28, 0.562, '#ad795e');
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 5; i++) {
      b.box(
        x + (i - 2) * 0.307 + (j % 2 ? 0.089 : 0),
        j * 0.115 + 0.22,
        z - 0.444,
        0.286,
        0.1,
        0.047,
        i % 2 ? '#63312e' : '#542832'
      );
    }
  for (let i = -1; i <= 1; i++)
    slab(b, x + i * 0.695, 0.078, z - 0.04, 0.687, 0.157, 1.025, 0.057, limestone[i + 2]);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++)
      b.box(x + s * 0.747, 0.253 + i * 0.197, z - 0.23, 0.326, 0.187, 0.624 + rand() * 0.029, stone[i]);
    b.box(x + s * 0.75, 0.25, z - 0.183, 0.398, 0.18, 0.72, limestone[1]);
    b.box(x + s * 0.75, 0.735, z - 0.19, 0.419, 0.072, 0.69, '#bb876e');
    for (let i = 0; i < 6; i++) {
      const row = 0.77 + i * 0.079;
      const r = Math.sqrt(Math.max(0.01, 0.58 ** 2 - (row - 0.72) ** 2));
      if (r < 0.71) {
        const w = 0.76 - r;
        b.box(x + s * (r + w * 0.5), row, z - 0.284, w, 0.084, 0.576, stone[i]);
      }
    }
  }
  molding(b, x, 0.686, z + 0.111, 0.58, 0.194, 0.533, stone, 13);
  b.box(x, 1.365, z - 0.207, 1.87, 0.259, 0.6, '#a87153');
  b.box(x, 1.448, z - 0.214, 1.991, 0.088, 0.724, timber);
  b.box(x, 1.496, z - 0.222, 2.046, 0.072, 0.774, cherry);
  b.box(x, 1.545, z - 0.212, 2.116, 0.06, 0.794, timber);
  // Vary the width of the corner stones to alternate the joints.
  for (let row = 0; row < 10; row++) {
    const widths = row % 2 ? [0.239, 0.45, 0.474, 0.237] : [0.45, 0.482, 0.468];
    let edge = x - 0.7;
    for (const width of widths) {
      b.box(
        edge + width * 0.5,
        1.667 + row * 0.192,
        z - 0.158,
        width - 0.007,
        0.185,
        0.126,
        stone[Math.floor(rand() * stone.length)]
      );
      edge += width;
    }
  }
  kit.bulb(x - 0.28, 2.425, z + 0.382, '#ffb765', 0.894, 1.843);
  // Fire screen, andirons, bundle of wood.
  b.rod([x - 0.579, 0.312, z + 0.153], [x + 0.579, 0.312, z + 0.153], 0.02, bronze);
  for (let j = -4; j <= 4; j++) {
    const px = x + j * 0.124;
    metal.rod([px, 0.17, z + 0.144], [px, 0.326, z + 0.144], 0.012, bronze, 6);
    metal.lump(px, 0.34, z + 0.144, 0.025, 0.025, 0.025, brass);
  }
  for (let i = 0; i < 6; i++) {
    const px = 1.27 + 0.124 * (i % 3),
      py = 0.089 + Math.floor(i / 3) * 0.131;
    b.rod([px, py, -2.61], [px, py, -2.016], 0.073, timber, 9);
    b.rod([px, py, -2.025], [px, py, -2.012], 0.061, '#d58a48', 9);
  }
  for (let j = 0; j < 3; j++) {
    const px = x - 0.65 + j * 0.123,
      py = 1.575,
      h = [0.307, 0.188, 0.243][j];
    b.cylinder(px, py + h * 0.5, z - 0.054, 0.044, 0.045, h, '#f8eabf', 16);
    lit.lump(px, py + h + 0.035, z - 0.054, 0.019, 0.049, 0.019, '#fff6bb');
    glow(px, py + h + 0.033, z - 0.047, 0.53, '#ff9b40', 0.79);
  }
  vase(b, x + 0.696, 1.576, z - 0.13, 0.128, 0.203, pineBlue);
  spillPlant(b, x + 0.696, 1.793, z - 0.128, 0.249, 783);
  shadow(2.46, 0.019, -2.23, 3.8, 1.64, 0.53);
  return fire(kit, x, z - 0.148);
}
const pineBlue = '#2a7f7d';
