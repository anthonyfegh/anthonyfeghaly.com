import * as T from './vendor/three.module.min.js';
import { seeded } from './geometry.js';

const tau = Math.PI * 2;
const wrap = (x) => x - Math.floor(x);

// Keep the same night when native links reload the shell in this tab.
export function nightClock() {
  let start = performance.timeOrigin;
  try {
    const saved = Number(sessionStorage.getItem('palace-night-start'));
    if (saved > 0 && saved <= start) start = saved;
    else sessionStorage.setItem('palace-night-start', String(start));
  } catch {
    /* The offline preview also runs with storage disabled. */
  }
  const offset = (performance.timeOrigin - start) / 1000;
  return (time) => offset + time / 1000;
}

// A seamless density field. The moon samples the same texels as the sky so
// the silver light on stone falls away when a bank crosses the lunar disc.
function cloudField() {
  const size = 128,
    bytes = new Uint8Array(size * size);
  const random = seeded(17033);
  for (const [tiles, weight] of [
    [4, 0.52],
    [8, 0.26],
    [16, 0.14],
    [32, 0.08]
  ]) {
    const grid = Float32Array.from({ length: tiles * tiles }, random);
    const at = (x, y) => grid[(y % tiles) * tiles + (x % tiles)];
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const px = (x * tiles) / size,
          py = (y * tiles) / size;
        const ix = Math.floor(px),
          iy = Math.floor(py);
        const fx = T.MathUtils.smoothstep(px - ix, 0, 1),
          fy = T.MathUtils.smoothstep(py - iy, 0, 1);
        const n = T.MathUtils.lerp(
          T.MathUtils.lerp(at(ix, iy), at(ix + 1, iy), fx),
          T.MathUtils.lerp(at(ix, iy + 1), at(ix + 1, iy + 1), fx),
          fy
        );
        bytes[y * size + x] += Math.round(n * weight * 253);
      }
  }
  const map = new T.DataTexture(bytes, size, size, T.RedFormat);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  function sample(u, v) {
    const x = wrap(u) * size - 0.5,
      y = wrap(v) * size - 0.5;
    const i = Math.floor(x),
      j = Math.floor(y);
    const at = (a, b) => bytes[((b + size) % size) * size + ((a + size) % size)] / 255;
    return T.MathUtils.lerp(
      T.MathUtils.lerp(at(i, j), at(i + 1, j), x - i),
      T.MathUtils.lerp(at(i, j + 1), at(i + 1, j + 1), x - i),
      y - j
    );
  }
  return { map, sample };
}

export function nightSky() {
  const field = cloudField();
  const uniforms = {
    density: { value: field.map },
    moon: { value: new T.Vector3() },
    elapsed: { value: 0 }
  };
  const mesh = new T.Mesh(
    new T.SphereGeometry(195, 40, 20),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 ray;
      void main(){ vec4 world=modelMatrix*vec4(position,1.); ray=world.xyz-cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*world; }`,
      fragmentShader: `varying vec3 ray; uniform vec3 moon; uniform float elapsed; uniform sampler2D density;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){
        vec3 d=normalize(ray); float h=max(0.,d.y);
        float az=atan(d.x,-d.z)/6.2831853;
        vec3 col=mix(vec3(.207,.210,.275),vec3(.032,.050,.103),smoothstep(-.05,.64,h));
        vec2 sky=vec2(az*6.2831853,asin(d.y))*155.;
        vec2 cell=floor(sky); float seed=hash(cell);
        float point=1.-smoothstep(.06,.24,length(fract(sky)-vec2(.3+.4*seed,.48)));
        col+=vec3(.66,.72,.83)*step(.983,seed)*point*smoothstep(.04,.25,h)*(.83+.17*sin(elapsed*.67+seed*283.));
        float r=length(d-moon), radius=.018;
        col+=vec3(.23,.26,.30)*exp(-r*22.) + vec3(.13,.14,.12)*exp(-r*76.);
        float relief=texture2D(density,vec2(d.x,d.y)*12.).r;
        vec3 lunar=mix(vec3(.72,.79,.84),vec3(1.,.98,.86),smoothstep(.30,.65,relief));
        col=mix(col,lunar,1.-smoothstep(radius-.0008,radius+.0008,r));
        vec2 uv=vec2(az*2.+elapsed*.0019,h*.82+.13+elapsed*.00024);
        float bank=smoothstep(.35,.68,texture2D(density,uv).r);
        float wisp=smoothstep(.42,.67,texture2D(density,vec2(az*3.-elapsed*.0011,h*2.8+.74)).r);
        float clouds=(bank+(1.-bank)*wisp*.52)*smoothstep(.0,.09,h);
        vec3 mist=mix(vec3(.16,.178,.239),vec3(.42,.44,.49),exp(-r*9.));
        col=mix(col,mist,clouds*.82);
        gl_FragColor=vec4(col,1.);
      }`
    })
  );
  mesh.renderOrder = -10;
  function advance(t) {
    const az = 0.23 + 0.2 * Math.sin(t / 154),
      alt = 0.252 + 0.056 * Math.sin(t / 127);
    const moon = uniforms.moon.value.set(
      Math.sin(az) * Math.cos(alt),
      Math.sin(alt),
      -Math.cos(az) * Math.cos(alt)
    );
    uniforms.elapsed.value = t;
    const density = field.sample((az / tau) * 2 + t * 0.0019, moon.y * 0.82 + 0.13 + t * 0.00024);
    const wisp = field.sample((az / tau) * 3 - t * 0.0011, moon.y * 2.8 + 0.74);
    return (
      (1 - T.MathUtils.smoothstep(density, 0.35, 0.68)) *
      (1 - 0.52 * T.MathUtils.smoothstep(wisp, 0.42, 0.67))
    );
  }
  return { mesh, uniforms, advance };
}

// One travelling gust reaches nearby trees at different times. Both the
// visible mesh and its shadow bend from the rooted trunk towards the crown.
export function windThroughTrees(mesh, elevation, elapsed) {
  const pos = mesh.geometry.attributes.position;
  const flex = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const above = Math.max(0, pos.getY(i) - elevation(pos.getX(i), pos.getZ(i)) - 0.3);
    flex[i] = Math.min(1.6, above * above * 0.095);
  }
  mesh.geometry.setAttribute('branchFlex', new T.BufferAttribute(flex, 1));
  mesh.material = mesh.material.clone();
  mesh.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  for (const mat of [mesh.material, mesh.customDepthMaterial]) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.windTime = elapsed;
      shader.vertexShader =
        'uniform float windTime; attribute float branchFlex;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float t=windTime-position.x*.17-position.z*.11;
          float gust=mod(t+4.+2.8*sin(t*.071),24.);
          float push=smoothstep(0.,2.8,gust)*(1.-smoothstep(3.2,8.5,gust));
          float flutter=.65+.22*sin(t*3.1+position.y*1.6)+.13*sin(t*5.2+position.z);
          transformed.xz+=vec2(.23,.075)*branchFlex*push*flutter;`
        );
    };
  }
}
