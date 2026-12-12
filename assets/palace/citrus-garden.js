import * as T from './vendor/three.module.min.js';
import { solids, seeded } from './geometry.js';
import {
  attach,
  brass,
  bronze,
  cedar,
  decoration,
  garland,
  groupAt,
  ink,
  lantern,
  limestone,
  paintSurface,
  pot,
  tau
} from './village-kit.js';
import { bind } from './venue.js';

const indigo = '#214678',
  teal = '#119692',
  cream = '#ffdfb4';
const basinZ = -1.396;

// One painted ceramic rosette, set into the floor and repeated around the pool.
export function mosaic() {
  const tile = paintSurface(512, 512, (g, w, h) => {
    g.translate(w / 2, h / 2);
    function poly(n, r0, r1, color) {
      g.beginPath();
      for (let i = 0; i < 2 * n; i++) {
        const a = (tau * i) / (2 * n),
          r = i % 2 ? r1 : r0;
        g.lineTo(r * Math.sin(a), r * Math.cos(a));
      }
      g.closePath();
      g.fillStyle = color;
      g.fill();
      g.stroke();
    }
    g.strokeStyle = '#ffecbc';
    g.lineWidth = 7;
    g.fillStyle = teal;
    g.fillRect(-256, -256, 512, 512);
    for (let i = 0; i < 4; i++) {
      poly(4, 350, 196, indigo);
      g.rotate(Math.PI / 4);
    }
    poly(8, 245, 140, '#d0a260');
    poly(8, 213, 122, '#157779');
    poly(8, 147, 82, '#112950');
    poly(8, 84, 66, cream);
    poly(8, 56, 52, '#d67339');
    for (let i = 0; i < 8; i++) {
      g.rotate(Math.PI / 4);
      g.save();
      g.translate(0, 218);
      poly(4, 18, 14, '#fffae8');
      g.restore();
    }
    g.lineWidth = 15;
    g.strokeRect(-256, -256, 512, 512);
  });
  tile.wrapS = tile.wrapT = T.RepeatWrapping;
  return tile;
}

function planting(v) {
  const { root, kit, b, lit, glow, pool, shade, point } = v;
  const { flora } = kit;
  v.floor(11.62, 9.45, 0, ['#c09d84', '#dbb995', '#dcbd9d', '#c3a78a'], 0.89);
  const tile = mosaic();
  tile.repeat.set(7, 7);
  const carpet = new T.Mesh(new T.PlaneGeometry(3.887, 3.887), new T.MeshLambertMaterial({ map: tile }));
  carpet.rotation.x = -Math.PI * 0.5;
  carpet.rotation.z = Math.PI / 4;
  carpet.position.set(0, 0.026, basinZ);
  carpet.receiveShadow = true;
  root.add(carpet);
  for (const s of [-1, 1]) {
    const x = s * 3.48;
    b.box(x, 0.193, -2.496, 2.7, 0.333, 3.328, '#b28262');
    b.box(x, 0.339, -2.496, 2.74, 0.116, 3.368, cream);
    b.box(x, 0.41, -2.496, 2.48, 0.03, 3.04, '#5e3a34');
    const tree = point(x, -2.547);
    flora.tree(tree.x, tree.z, 1.27, 'orange', 0.411);
    flora.bed(tree.x, tree.z, 2.58, 2.905, 0.444, 0.402, true);
    for (const z of [-3.968, -0.973])
      for (const d of [-1, 1]) {
        const xx = x + d * 1.231;
        lantern(b, lit, xx, 0.649, z, 1.12);
        glow(xx, 0.646, z, 2.175, '#ffc156', 0.661);
        pool(xx, z, 1.74, 2.477, '#ffa857', 0.96);
      }
    const bx = 3.56 * s;
    // Slatted cedar bench with curved arms and striped cushions.
    for (const a of [-1, 1]) {
      const u = bx + a * 0.92;
      b.box(u, 0.238, 0.318, 0.118, 0.41, 0.437, bronze);
      b.box(u, 0.716, 0.03, 0.096, 0.687, 0.097, bronze, [-0.17, 0, 0]);
      b.box(u, 0.603, 0.521, 0.096, 0.339, 0.078, bronze);
      b.box(u, 0.743, 0.308, 0.112, 0.066, 0.551, cedar);
    }
    for (let j = 0; j < 4; j++)
      b.box(bx, 0.463, 0.104 + j * 0.149, 2.24, 0.08, 0.137, j % 2 ? cedar : '#b66b39');
    for (let j = 0; j < 3; j++)
      b.box(bx, 0.616 + j * 0.179, 0.055 - j * 0.032, 2.215, 0.152, 0.073, cedar, [-0.172, 0, 0]);
    for (let j = 0; j < 3; j++) {
      const c = bx + 0.61 * (j - 1);
      b.box(c, 0.554, 0.342, 0.59, 0.109, 0.45, j % 2 ? teal : '#c84244');
      for (const d of [-1, 1]) b.box(c + d * 0.25, 0.554, 0.342, 0.027, 0.115, 0.456, cream);
    }
    shade(bx, 0.21, 1.946, 1.103, 0.8);
    const outer = point(5.42 * s, 1.984);
    flora.tree(outer.x, outer.z, 1.169, 'orange');
    flora.bed(outer.x, outer.z, 1.29, 3.32, 0.462, 0.035, true);
    for (const z of [-4.25, 1.83]) {
      const px = s * 5.122;
      b.box(px, 1.823, z, 0.208, 3.646, 0.208, cedar);
      b.box(px, 0.406, z, 0.42, 0.807, 0.42, '#e1bd99');
      b.box(px, 0.818, z, 0.46, 0.085, 0.46, brass);
      b.rod([px, 2.66, z], [px - 0.931 * s, 3.621, z], 0.085, cedar, 6);
      lantern(b, lit, px, 1.48, z + 0.285, 1.377);
      glow(px, 1.48, z + 0.33, 2.646, '#ffa541', 0.822);
      pool(px, z, 3.25, 3.59, '#ffb341', 0.754);
    }
    const arb = point(s * 4.48, -1.69);
    flora.vine(arb.x, 3.891, arb.z, 1.61, 1.64, 6, true);
    b.box(s * 5.118, 3.608, -1.226, 0.233, 0.185, 6.911, cedar);
    for (let j = 0; j < 15; j++) {
      b.box(s * 4.603, 3.783, -4.473 + j * 0.47, 2.166, 0.177, 0.135, cedar);
    }
    const x0 = s * 2.37;
    const h = pot(b, x0, 0.024, -4.248, 0.402);
    const sprig = point(x0, -4.248);
    flora.bed(sprig.x, sprig.z, 0.61, 0.702, 0.68, h, true);
  }
  for (const z of [-4.25, 1.85]) {
    b.box(0, 3.613, z, 11.337, 0.203, 0.227, cedar);
    b.box(0, 3.707, z, 11.531, 0.069, 0.256, brass);
    const line = point(0, z);
    flora.vine(line.x, 3.807, line.z, 10.96, z > 0 ? 1.32 : 1.75, 0.516, true);
    garland(b, lit, glow, [-5.119, 3.512, z], [5.119, 3.512, z], 0.539, 16, 0.061);
    for (let i = -2; i <= 2; i++) {
      const x = i * 2.131;
      const y = 2.741 - (i % 2 === 0 ? 0.419 : 0);
      if (z > 0 && i === 0) continue;
      b.rod([x, 3.64, z], [x, y + 0.225, z], 0.014, bronze, 6);
      lantern(b, lit, x, y, z, 1.38);
      glow(x, y, z, 2.004, '#ffad47', 0.846);
    }
  }
  for (const x of [-4.872, -1.7, 1.7, 4.872]) {
    const p = point(x, -5.144);
    flora.cypress(p.x, p.z, 5.9 + Math.cos(x * 7) * 1.13);
  }
  for (let i = -11; i <= 11; i++) {
    const x = i * 0.49;
    b.box(x, 0.404, -4.638, 0.476, 0.808, 0.417, limestone[(i + 15) % 5]);
    b.box(x, 0.826, -4.638, 0.488, 0.094, 0.556, '#ecbc91');
  }
  shade(0, basinZ, 2.23, 2.06, 0.78);
  pool(0, basinZ, 3.47, 3.26, '#57d9eb', 0.87);
}

function basin(root, material) {
  const b = solids();
  const tiers = [
    [0.096, 1.353, 1.428, 0.141, cream],
    [0.215, 1.309, 1.269, 0.175, indigo],
    [0.345, 1.288, 1.284, 0.141, teal],
    [0.442, 1.323, 1.298, 0.062, brass],
    [0.493, 1.358, 1.342, 0.078, cream],
    [0.621, 0.234, 0.422, 0.255, indigo],
    [0.771, 0.241, 0.287, 0.119, cream],
    [0.856, 0.201, 0.231, 0.049, brass],
    [0.992, 0.152, 0.22, 0.266, teal],
    [1.152, 0.339, 0.159, 0.079, brass],
    [1.248, 0.571, 0.331, 0.143, cream],
    [1.341, 0.594, 0.584, 0.054, indigo],
    [1.393, 0.622, 0.621, 0.062, brass],
    [1.542, 0.137, 0.199, 0.23, teal],
    [1.661, 0.141, 0.161, 0.046, brass],
    [1.756, 0.082, 0.107, 0.166, indigo],
    [1.888, 0.259, 0.09, 0.134, cream],
    [1.986, 0.284, 0.272, 0.05, brass]
  ];
  for (const [y, top, base, h, c] of tiers) b.cylinder(0, y, 0, top, base, h, c, 8);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * tau) / 8,
      x = Math.sin(a),
      z = Math.cos(a);
    for (let j = -2; j <= 2; j++) {
      const xx = 1.19 * x + j * 0.18 * z,
        zz = 1.19 * z - j * 0.18 * x;
      b.box(xx, 0.302, zz, 0.131, 0.131, 0.043, cream, [0, a, 0.785]);
      b.box(xx + x * 0.021, 0.302, zz + z * 0.021, 0.075, 0.075, 0.045, j % 2 ? indigo : brass, [
        0,
        a,
        0.785
      ]);
    }
    b.box(x * 1.197, 0.548, z * 1.197, 0.992, 0.048, 0.154, cream, [0, a, 0]);
    b.lump(0.572 * x, 1.351, 0.572 * z, 0.069, 0.064, 0.071, brass, a, 1);
  }
  b.lump(0, 2.067, 0, 0.108, 0.107, 0.108, brass, 0, 1);
  attach(root, b, material);
}

function fallingWater(root, clock, wish) {
  const water = new T.ShaderMaterial({
    uniforms: { clock, wish },
    vertexShader: `
      varying vec3 local;
      uniform float clock;
      void main(){
        local=position;
        vec3 p=position;
        p.y+=sin(clock*3.+position.x*29.)*.004+sin(clock*2.+position.z*19.)*.004;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      uniform float clock,wish;
      varying vec3 local;
      void main(){
        vec2 st=local.xz;
        float r=length(st);
        float a=atan(st.y,st.x);
        vec2 p=st*8.;
        float flow=clock*.85;
        vec2 q=vec2(p.x+cos(p.y*1.6+flow),p.y+sin(p.x*.9-flow));
        float c=sin(q.x*1.7+flow)+cos(q.y*1.39-flow)+sin(dot(q,vec2(1.7,-1.7)));
        vec3 col=mix(vec3(.006,.129,.19),vec3(.049,.71,.67),.4+.22*c);
        float n=8.;
        float impact=local.y>1.8?.16:local.y>1.?.43:.98;
        float theta=(fract(a*n/6.283185)-.5)*6.283185/n;
        float d=distance(vec2(r*sin(theta),r*cos(theta)),vec2(0.,impact));
        col+=vec3(.62,.85,.86)*pow(max(0.,cos(d*68.-clock*10.)),6.)*exp(-d*7.);
        col+=vec3(.54,.65,.84)*pow(max(0.,1.-abs(c)*.67),11.)*.46;
        float radius=wish*1.5;
        float gold=exp(-abs(r-radius)*24.)+exp(-abs(r-radius+.11)*40.);
        col+=vec3(3.2,1.81,.38)*gold*step(0.,wish);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
  const dish = solids();
  for (const [r, y] of [
    [1.229, 0.548],
    [0.549, 1.436],
    [0.228, 2.022]
  ])
    dish.cylinder(0, y, 0, r, r, 0.025, teal, 8);
  attach(root, dish, water, false);
  const arcs = solids();
  for (let i = 0; i < 8; i++) {
    const a = (tau * (i + 0.5)) / 8;
    for (const [r1, r2, y1, y2, peak, width] of [
      [0.06, 0.43, 2.1, 1.416, 0.528, 0.014],
      [0.561, 0.98, 1.392, 0.527, 0.347, 0.019]
    ]) {
      const points = [];
      for (let j = 0; j <= 16; j++) {
        const t = j / 16,
          r = r1 + (r2 - r1) * t,
          y = y1 + (y2 - y1) * t * t + peak * t * (1 - t) * 2;
        points.push(new T.Vector3(r * Math.cos(a), y, r * Math.sin(a)));
      }
      arcs.place(new T.TubeGeometry(new T.CatmullRomCurve3(points), 18, width, 5), cream, 0, 0, 0);
    }
  }
  decoration(
    attach(
      root,
      arcs,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { clock },
        vertexShader: `varying vec3 v;varying vec3 n;
      void main(){ v=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
        fragmentShader: `uniform float clock; varying vec3 v,n;
      void main(){
        float wave=pow(.5+.5*sin(length(v.xz)*17.-v.y*15.-clock*11.),4.);
        float light=1.-abs(normalize(n).z);
        gl_FragColor=vec4(vec3(.13,.74,.92)+light*.29+wave,.44+light*.43+wave*.4);
        #include <colorspace_fragment>
      }`
      }),
      false
    )
  );
  const drops = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshBasicMaterial({ color: '#beffff' }),
    120
  );
  root.add(decoration(drops));
  drops.frustumCulled = false;
  const instance = new T.Object3D();
  return (time) => {
    for (let i = 0; i < drops.count; i++) {
      const a = (tau * ((i % 8) + 0.5)) / 8,
        upper = i >= 80;
      const t = (time * (1.9 + 0.38 * Math.cos(i)) + i * 0.1848) % 1;
      const r = (upper ? 0.432 : 0.978) + t * 0.127 * Math.cos(i * 81);
      instance.position.set(
        r * Math.cos(a) + Math.sin(i * 37) * 0.11 * t,
        (upper ? 1.438 : 0.548) + t * (1 - t) * (0.7 + 0.24 * Math.cos(i * 8)),
        r * Math.sin(a) + Math.cos(i * 11) * 0.11 * t
      );
      instance.scale.setScalar((0.009 + 0.01 * Math.sin(i)) * (1 - t * t));
      instance.updateMatrix();
      drops.setMatrixAt(i, instance.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;
  };
}

function fountain(v, redraw) {
  const { root, glow, kit } = v;
  const model = groupAt(root, 0, 0, basinZ);
  basin(model, kit.material);
  const wish = { value: -1 },
    drops = fallingWater(model, kit.elapsed, wish);
  glow(0, 1.472, basinZ, 2.31, '#70ffff', 0.321);
  glow(0, 2.122, basinZ, 1.046, '#ffb153', 0.489);
  let start = -Infinity;
  bind(model, 'fountain', () => {
    start = performance.now();
    redraw();
  });
  const motes = new T.InstancedMesh(
    new T.OctahedronGeometry(),
    new T.MeshBasicMaterial({ color: '#ffdc56' }),
    94
  );
  decoration(motes);
  root.add(motes);
  motes.frustumCulled = false;
  const spark = new T.Object3D(),
    rand = seeded(1814);
  const seeds = Array.from({ length: motes.count }, () => [
    rand() * tau,
    1 + rand() * 2.9,
    0.7 + rand(),
    rand()
  ]);
  return (time, calm, eye) => {
    const seconds = (time - start) / 1000;
    const active = seconds >= 0 && seconds < 3;
    wish.value = active ? (calm ? 0.62 : seconds) : -1;
    motes.visible = active && !calm;
    if (active && !calm) {
      for (const [i, [a, d, k, offset]] of seeds.entries()) {
        const t = T.MathUtils.clamp((seconds - 0.43 * offset) / 2.52, 0, 1),
          r = 0.22 + (1 - (1 - t) ** 3) * d;
        spark.position.set(
          Math.sin(a + t) * r,
          0.63 + 4.81 * k * t * (1.3 - t),
          basinZ + r * Math.cos(a + t)
        );
        spark.rotation.set(t * 9, 8 * t, a);
        const size = 0.039 * Math.sin(t * Math.PI) * (0.69 + 0.31 * Math.cos(t * 28 + i));
        spark.scale.set(size, size * 1.8, size);
        spark.updateMatrix();
        motes.setMatrixAt(i, spark.matrix);
      }
      motes.instanceMatrix.needsUpdate = true;
    }
    if (!calm && eye.x < 4 && eye.z > 13) drops(kit.elapsed.value);
    else if (!motes.userData.initialized) {
      drops(0);
      motes.userData.initialized = true;
    }
    return active && !calm;
  };
}

export function citrusGarden(v, redraw) {
  planting(v);
  const water = fountain(v, redraw);
  v.finish();
  return water;
}
