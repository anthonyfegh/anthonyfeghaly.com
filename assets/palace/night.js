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

// The cloud banks, stars and moon are sampled by direction so there is no seam
// on a full turn. All colours in this sky shader are authored in display space.
export function nightSky() {
  const field = cloudField();
  const uniforms = {
    density: { value: field.map },
    moon: { value: new T.Vector3() },
    elapsed: { value: 0 },
    dawn: { value: 0 } // always 0 in the village; the night shift ends with a sunrise
  };
  const mesh = new T.Mesh(
    new T.SphereGeometry(195, 48, 25),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `
      varying vec3 ray;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        ray=world.xyz-cameraPosition;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
      fragmentShader: `
      varying vec3 ray;
      uniform vec3 moon;
      uniform float elapsed;
      uniform float dawn;
      uniform sampler2D density;
      float hash(vec2 p){
        vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
      float noise(vec2 p){return texture2D(density,p).r;}
      float stars(vec2 p,float cut,float width){
        vec2 cell=floor(p);
        float seed=hash(cell);
        vec2 local=fract(p)-.18-.64*vec2(hash(cell+8.),hash(cell-2.));
        float r=length(local);
        float size=width*(.72+.45*hash(cell+7.));
        float aa=clamp(length(fwidth(p))*.38,.01,.32);
        float star=1.-smoothstep(max(0.,size-aa),size+aa,r);
        float ray=step(.994,seed)*.72*exp(-abs(local.x*local.y)*340.-r*8.);
        return step(cut,seed)*(ray+star)*(.63+.25*sin(elapsed*(.6+seed)+941.*seed)+.12*sin(459.*seed));
      }
      // A streak travels along a short great-circle arc every now and then.
      float meteor(vec3 d){
        float age=mod(elapsed+17.,22.);
        float launch=floor((elapsed+17.)/22.);
        float az=launch*1.83-2.11;
        vec2 drift=vec2(dot(d.xz,vec2(cos(az),sin(az))),d.y-.37);
        drift=mat2(.93,.367,-.367,.93)*drift;
        float len=age*.57-.34-drift.x;
        return step(0.,dot(d.xz,vec2(sin(az),-cos(az))))*smoothstep(.0,.13,age)*(1.-smoothstep(.68,1.05,age))
          *exp(-abs(drift.y)*830.)*smoothstep(-.003,0.,len)*exp(-max(0.,len)*22.);
      }
      void main(){
        vec3 d=normalize(ray);
        float h=clamp(d.y,0.,1.);
        float az=atan(d.x,-d.z)/6.283185307;
        float r=length(d-moon);
        float east=pow(max(0.,dot(d.xz,vec2(.71,-.70))),4.);
        vec3 horizon=mix(vec3(.475,.389,.626),vec3(.842,.509,.576),east);
        vec3 col=mix(horizon,vec3(.134,.254,.489),smoothstep(.0,.285,h));
        col=mix(col,vec3(.025,.053,.18),smoothstep(.21,.76,h));
        vec2 polar=d.xz/(1.+h);
        float band=exp(-pow(abs(dot(d,normalize(vec3(.33,.51,.89))))*4.,2.));
        float dust=noise(polar*1.81)*noise(polar*3.48);
        col+=vec3(.147,.134,.275)*band*dust;
        float sparks=stars(polar*123.,.932,.066)+.58*stars(polar*224.,.927,.078);
        col+=vec3(.76,.88,1.)*sparks*smoothstep(.04,.31,h);
        col+=vec3(.8,.95,1.)*meteor(d);
        float radius=.052;
        col+=vec3(.21,.34,.47)*exp(-r*6.8)+vec3(.53,.43,.22)*exp(-abs(r-radius)*37.);
        vec2 m=vec2(dot(d-moon,normalize(vec3(-moon.z,0.,moon.x))),d.y-moon.y)/radius;
        float seas=noise(m*.44)*.59+noise(m*.9)*.26+noise(m*.125)*.15;
        vec3 lunar=mix(vec3(.87,.86,.75),vec3(1.,.992,.86),smoothstep(.28,.61,seas));
        lunar+=.04*vec3(1.,1.,.9)*m.y;
        col=mix(col,lunar,1.-smoothstep(radius-.00085,radius+.00085,r));
        vec2 uv=vec2(az*3.+elapsed*.0014,h*2.9+.43+elapsed*.00021);
        float layer=noise(uv)*.59+noise(uv*2.+vec2(0.,.1))*.30+noise(uv*4.+vec2(.2,0.))*.11;
        float shadow=noise(uv+vec2(.002,-.038))*.83+noise(uv*2.-vec2(0.,.062))*.17;
        float cloud=smoothstep(.49,.6,layer)*smoothstep(.0,.14,h)*(1.-smoothstep(.36,.64,h));
        vec3 tint=mix(vec3(.148,.168,.34),vec3(.47,.52,.76),smoothstep(.0,.16,layer-shadow));
        tint+=mix(vec3(.36,.21,.23),vec3(.25,.36,.4),h)*exp(-r*8.);
        tint+=vec3(.44,.185,.16)*(1.-smoothstep(.0,.27,h));
        col=mix(col,tint,cloud*(.7-.58*exp(-r*8.)));
        if(dawn>0.){
          float side=.5+.5*dot(normalize(d.xz+1e-4),vec2(.71,-.70));
          vec3 day=mix(mix(vec3(.93,.60,.62),vec3(1.,.77,.42),side*side),mix(vec3(.55,.52,.77),vec3(.98,.60,.55),pow(side,3.)),smoothstep(.0,.2,h));
          day=mix(day,vec3(.33,.44,.74),smoothstep(.15,.72,h));
          day=mix(day,mix(vec3(.93,.62,.70),vec3(1.,.84,.62),side),cloud*.62);
          float s=max(0.,dot(d,normalize(vec3(.71,mix(-.09,.125,dawn),-.70))));
          day+=vec3(1.,.52,.2)*pow(s,14.)*.34+vec3(1.,.78,.45)*pow(s,190.)*.55;
          day=mix(day,vec3(2.6,2.3,1.7),smoothstep(.99905,.9994,s));
          col=mix(col,day,dawn);
        }
        col+=.012*(hash(gl_FragCoord.xy)-.5);
        gl_FragColor=sRGBTransferEOTF(vec4(col,1.));
      }`
    })
  );
  // Run the sky after opaque scenery so obscured stars/clouds skip shading.
  mesh.renderOrder = 900;
  mesh.raycast = () => {};
  function advance(t) {
    const az = 0.165 + 0.122 * Math.sin(t / 240),
      alt = 0.315 + 0.045 * Math.sin(t / 187);
    const moon = uniforms.moon.value.set(
      Math.sin(az) * Math.cos(alt),
      Math.sin(alt),
      -Math.cos(az) * Math.cos(alt)
    );
    uniforms.elapsed.value = t;
    const density = field.sample((az / tau) * 3 + t * 0.0014, moon.y * 2.9 + 0.43 + t * 0.00021);
    return 1 - 0.32 * T.MathUtils.smoothstep(density, 0.46, 0.69);
  }
  return { mesh, uniforms, advance };
}
