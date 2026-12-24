import * as T from './vendor/three.module.min.js';
import { seeded, solids } from './geometry.js';
import { oil, oilside } from './grounds-layout.js';
import { bind } from './venue.js';
import { attach, brass, bronze, decoration, groupAt, ink, lantern, paintSurface, tau } from './village-kit.js';

const { clamp, smoothstep, smootherstep } = T.MathUtils;
const level = 0.1,
  hook = 1.9,
  yellow = '#ffc147',
  red = '#d4402e';

// Somebody spilled oil in the garage, and there's a village at the bottom of it.
// These are the numbers of that view: the spot it's centred on, how far down it
// is and how much of it the picture covers, in metres.
export const below = { x: 0, z: 13, high: 80, span: 170 };

const film = `
  uniform float time, stir, open, seen, gleam, pests;
  uniform sampler2D vista;
  uniform vec3 core, haze, lamps[4], tints[4], spark;
  uniform vec4 drops[6];
  varying vec3 site;
  float grain(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float soft(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(grain(i),grain(i+vec2(1.,0.)),f.x),mix(grain(i+vec2(0.,1.)),grain(i+vec2(1.,1.)),f.x),f.y);
  }
  float folds(vec2 p){
    float sum=0.,part=.5;
    for(int i=0;i<4;i++){sum+=soft(p)*part;p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;part*=.5;}
    return sum/.94;
  }
  void main(){
    vec2 p=site.xz-core.xz;
    float r=length(p),turn=atan(p.y,p.x);
    float rim=1.12+.055*sin(turn*3.+.6)+.042*sin(turn*5.-1.2)+.018*sin(turn*8.+2.);
    float edge=r/rim,cut=max(fwidth(edge),.004);
    float body=1.-smoothstep(1.-cut*1.5,1.,edge);
    if(body<.01)discard;

    // Rings from whatever fell in, and the slow skin of the oil itself.
    vec2 slope=vec2(0.);
    for(int i=0;i<6;i++){
      vec2 d=p-drops[i].xy;
      float l=length(d)+.0001,t=time-drops[i].z,front=l-t*.66;
      if(t<0.||t>5.)continue;
      slope+=d/l*sin(front*32.)*exp(-front*front*34.)*exp(-t*1.15)*drops[i].w;
    }
    vec2 skin=vec2(folds(p*1.6+time*.05),folds(p*1.6+vec2(5.2-time*.04,1.3)))-.5;
    slope+=skin*(.13+.1*stir);
    float lip=smoothstep(.85,1.,edge);
    slope+=p/max(r,.001)*lip*lip*.95;
    vec3 up=normalize(vec3(-slope.x,1.,-slope.y)),see=normalize(cameraPosition-site);

    // Down there. From the side the whole village is squeezed into the puddle.
    // Falling in, the squeeze lets go until it is really that far away.
    vec3 ray=-see;
    ray.xz-=slope*.2;
    vec2 small=p*23.+clamp(ray.xz/max(.14,-ray.y),-2.4,2.4)*5.5;
    vec2 real=cameraPosition.xz-core.xz+(site.xz-cameraPosition.xz)*(1.+${below.high.toFixed(1)}/max(.02,cameraPosition.y-core.y))-slope*6.;
    vec2 far=mix(small,real,open);
    vec3 deep=texture2D(vista,.5+far*vec2(1.,-1.)/${below.span.toFixed(1)}).rgb*mix(1.5,1.,open);
    vec3 dark=vec3(.012,.013,.036)+smoothstep(.985,1.,grain(floor(p*46.)))*.5;
    deep=mix(dark,deep,seen);
    deep=mix(deep,haze,smoothstep(66.,84.,max(abs(far.x),abs(far.y)))*seen);
    // Hundreds of them are crawling around down there already.
    vec2 cell=floor(far/3.4),spot=fract(far/3.4)-.5;
    float who=grain(cell);
    spot-=.3*vec2(sin(time*(.5+who)+who*40.),cos(time*(.7-.4*who)+who*70.));
    deep+=vec3(2.4,.2,.07)*step(.72,who)*smoothstep(.13,.02,length(spot))*seen*pests*(1.-open)*(1.-smoothstep(20.,29.,length(far)));
    deep+=vec3(3.2,1.7,.55)*spark.z*exp(-dot(far-spark.xy,far-spark.xy)/(2.+spark.z*26.));

    // Thin film: the colours depend on how thick it is and where you stand.
    // It gathers in long swirls and leaves the middle clear enough to see through.
    float facing=max(0.,dot(up,see));
    vec2 swirl=p*.8+skin*1.5+vec2(time*.02,-time*.016);
    float thick=folds(swirl+1.7*vec2(folds(swirl*1.3),folds(swirl*1.3+4.1)));
    vec3 bands=.5+.5*cos(6.28318*(thick*4.2+edge*.9+(1.-facing)*.8+vec3(0.,.31,.62)));
    vec3 sheen=mix(vec3(.16,.1,.36),bands*vec3(1.15,.95,1.3),.75);
    float glance=pow(1.-facing,3.);
    float veil=smoothstep(.5,.72,thick)*(.25+.75*smoothstep(.35,1.,edge));
    float film=(.03+.3*glance+.17*veil+.05*stir)*(1.-open);
    vec3 color=deep*(1.-film*.9)+sheen*film;

    // The garage lamps and the little lantern, upside down.
    vec3 bounce=reflect(-see,up);
    for(int i=0;i<4;i++){
      float near=dot(bounce,normalize(lamps[i]-site));
      float power=i==0?gleam*(smoothstep(.972,.996,near)+.2*smoothstep(.9,1.,near)):smoothstep(.988,.9992,near);
      color+=tints[i]*power*(1.-open);
    }
    color*=1.-.5*lip*(1.-open);
    color+=vec3(.55,.62,.95)*smoothstep(.93,.965,edge)*(1.-smoothstep(.965,.995,edge))*(.18+.25*stir)*(1.-open);
    gl_FragColor=vec4(color,body);
    #include <colorspace_fragment>
  }`;

function puddle(root) {
  const uniforms = {
    time: { value: 20 },
    stir: { value: 0 },
    open: { value: 0 },
    seen: { value: 0 },
    gleam: { value: 1 },
    pests: { value: 1 },
    vista: { value: null },
    core: { value: new T.Vector3(oil.x, level, oil.z) },
    haze: { value: new T.Color('#1b2140') },
    lamps: {
      value: [
        [oil.x, hook - 0.3, oil.z],
        [-13.4, 3.02, 9.69],
        [-13.4, 3.02, 7.4],
        [oil.x, 2.3, oil.z]
      ].map((p) => new T.Vector3(...p))
    },
    tints: { value: [new T.Color(2, 1.12, 0.42), new T.Color(0.62, 0.45, 0.3), new T.Color(0.62, 0.45, 0.3), new T.Color(0.7, 0.27, 0.16)] },
    spark: { value: new T.Vector3() },
    drops: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, -99, 0)) }
  };
  const mesh = new T.Mesh(
    new T.CircleGeometry(1.3, 56).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      vertexShader: `
        varying vec3 site;
        void main(){
          vec4 at=modelMatrix*vec4(position,1.);
          site=at.xyz;
          gl_Position=projectionMatrix*viewMatrix*at;
        }`,
      fragmentShader: film
    })
  );
  mesh.position.y = level;
  root.add(mesh);
  let next = 0;
  return {
    mesh,
    uniforms,
    drop(x, z, strength) {
      uniforms.drops.value[next++ % 6].set(x, z, uniforms.time.value, strength);
    }
  };
}

// Instructions, painted on the concrete the way garages do it.
function stencil(root) {
  const words = paintSurface(2048, 112, (g, w, h) => {
    g.fillStyle = yellow;
    g.fillRect(0, 0, w, 7);
    g.fillRect(0, h - 7, w, 7);
    g.font = '800 74px Bricolage, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('Step into the oil to play', w * 0.33, h * 0.52);
    const from = w * 0.33 + g.measureText('Step into the oil to play').width / 2 + 60;
    for (let x = from; x < w - 40; x += 74) {
      g.beginPath();
      g.moveTo(x, 24);
      g.lineTo(x + 34, 24);
      g.lineTo(x + 12, h - 24);
      g.lineTo(x - 22, h - 24);
      g.fill();
    }
    // Thirty years of tyres went over it. Well, one.
    const rand = seeded(311);
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 520; i++) {
      g.globalAlpha = 0.25 + rand() * 0.6;
      g.fillRect(rand() * w, rand() * h, 2 + rand() ** 3 * 26, 1 + rand() * 2.4);
    }
  });
  words.wrapS = T.RepeatWrapping;
  words.repeat.x = 2;
  const inner = 1.33,
    outer = 1.57,
    n = 96,
    pos = [],
    uv = [],
    index = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * tau;
    for (const [r, v] of [[inner, 1], [outer, 0]]) {
      pos.push(Math.sin(a) * r, 0, Math.cos(a) * r);
      // The words start where you walk up to it.
      uv.push(i / n + 0.165, v);
    }
    if (i < n) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const flat = new T.BufferGeometry();
  flat.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  flat.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  flat.setIndex(index);
  flat.computeVertexNormals();
  const paint = decoration(new T.Mesh(flat, new T.MeshLambertMaterial({ map: words, transparent: true, depthWrite: false })));
  paint.position.y = 0.094;
  paint.receiveShadow = true;
  root.add(paint);
}

// The night, painted on a lampshade that turns: stars at the top, morning at the
// bottom, and bugs walking home along the hills.
function lampshade() {
  return paintSurface(2048, 340, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    for (const [at, tint] of [[0, '#171043'], [0.4, '#40205f'], [0.66, '#a83657'], [0.84, '#ff6a3a'], [1, '#ffc75e']]) sky.addColorStop(at, tint);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    const rand = seeded(8);
    g.fillStyle = '#fff3d3';
    for (let i = 0; i < 130; i++) {
      g.globalAlpha = 0.3 + rand() * 0.7;
      g.beginPath();
      g.arc(rand() * w, rand() * h * 0.5, 1 + rand() * 2.2, 0, tau);
      g.fill();
    }
    g.globalAlpha = 1;
    const hill = (x) => h - 38 - 12 * Math.sin((x / w) * tau * 6 + 1) - 7 * Math.sin((x / w) * tau * 13);
    g.fillStyle = '#1c0f33';
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) g.lineTo(x, hill(x));
    g.lineTo(w, h);
    g.fill();
    for (let i = 0; i < 21; i++) {
      const x = ((i + 0.5 + (rand() - 0.5) * 0.5) * w) / 21,
        s = 0.8 + rand() * 0.45;
      g.save();
      g.translate(x, hill(x) + 2);
      g.scale(s, s);
      g.beginPath();
      g.arc(0, -4, 13, Math.PI, 0);
      g.arc(13, -7, 6, 0, tau);
      g.fill();
      g.lineWidth = 2.6;
      g.strokeStyle = '#1c0f33';
      g.beginPath();
      for (const k of [-8, 0, 8]) {
        g.moveTo(k, -6);
        g.lineTo(k - 5, 6);
      }
      g.moveTo(15, -11);
      g.quadraticCurveTo(17, -20, 24, -20);
      g.stroke();
      g.restore();
    }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '800 136px Bricolage, sans-serif';
    g.fillStyle = '#fff6dc';
    g.shadowColor = '#ffb84a';
    for (let i = 0; i < 3; i++) {
      const x = ((i + 0.5) * w) / 3;
      for (const blur of [26, 8]) {
        g.shadowBlur = blur;
        g.fillText('Ship by', x, 78);
        g.fillText('Dawn', x, 190);
      }
    }
  });
}

// `hear` gets the name of a sound whenever something drops into the oil.
export function oilPortal(parent, kit, hear) {
  const root = groupAt(parent, oil.x, 0, oil.z),
    item = groupAt(root, 0, 0, 0),
    rig = groupAt(root, 0, 0, 0),
    b = solids(),
    lit = solids();
  const pool = puddle(item),
    { uniforms, drop } = pool;
  stencil(root);

  // A rail between two roof beams, and the hoist that runs along it.
  b.box(-0.49, 3.215, 0, 2.86, 0.04, 0.15, bronze);
  b.box(-0.49, 3.14, 0, 2.86, 0.12, 0.034, red);
  b.box(-0.49, 3.065, 0, 2.86, 0.034, 0.15, red);
  for (const s of [-1, 1]) for (const k of [-1, 1]) b.rod([s * 0.1, 3.11, k * 0.03], [s * 0.1, 3.11, k * 0.075], 0.038, ink, 10);
  b.box(0, 3.03, 0, 0.3, 0.05, 0.2, ink);
  b.rod([-0.2, 2.94, 0], [0.2, 2.94, 0], 0.095, yellow, 14);
  for (const s of [-1, 1]) b.rod([s * 0.15, 2.94, 0], [s * 0.235, 2.94, 0], 0.103, ink, 14);
  const top = 2.78,
    bottom = 2.2;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * tau + 0.4;
    b.rod([0, 2.86, 0], [Math.sin(a) * 0.59, top, Math.cos(a) * 0.59], 0.012, brass, 5);
  }
  b.place(new T.TorusGeometry(0.595, 0.021, 6, 40), brass, 0, top, 0, [Math.PI / 2, 0, 0]);
  b.place(new T.TorusGeometry(0.65, 0.026, 6, 40), brass, 0, bottom, 0, [Math.PI / 2, 0, 0]);
  lit.cylinder(0, 2.72, 0, 0.13, 0.13, 0.03, '#ffe3a4', 16);
  attach(rig, b, kit.material);
  attach(rig, lit, kit.lampMaterial, false);
  kit.glow(oil.x, 2.46, oil.z, 2.7, '#ff8a4a', 0.4);
  kit.pool(oil.x, oil.z, 3.4, 3.4, '#a765ff', 0.62);
  kit.pool(oil.x, oil.z, 2.3, 2.3, '#ffab52', 0.7);

  const shade = groupAt(item, 0, (top + bottom) / 2, 0),
    skin = new T.CylinderGeometry(0.594, 0.648, top - bottom - 0.02, 48, 1, true);
  shade.add(
    new T.Mesh(skin, new T.MeshBasicMaterial({ map: lampshade(), color: new T.Color(1.15, 1.15, 1.15) })),
    decoration(new T.Mesh(skin, new T.MeshBasicMaterial({ color: '#b5602f', side: T.BackSide })))
  );
  shade.rotation.y = -0.55;

  // One bulb for every project in the game. They light up for good once somebody
  // has shipped it.
  const bulbs = decoration(new T.InstancedMesh(new T.SphereGeometry(0.034, 10, 7), new T.MeshBasicMaterial(), 16)),
    seat = new T.Matrix4(),
    on = new T.Color(2.6, 1.7, 0.75),
    off = new T.Color('#5a3a35');
  let made = 0,
    lamps = 0,
    wait = 0;
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * tau;
    bulbs.setMatrixAt(i, seat.makeTranslation(Math.sin(a) * 0.652, bottom - 0.036, Math.cos(a) * 0.652));
    bulbs.setColorAt(i, off);
  }
  rig.add(bulbs);
  // At once when the garage opens, one by one when somebody comes back up.
  function count(total, now) {
    made = Math.min(16, total);
    if (now) burn(made);
    else wait = 1.5;
  }
  function burn(n) {
    lamps = n;
    for (let i = 0; i < 16; i++) bulbs.setColorAt(i, i < n ? on : off);
    bulbs.instanceColor.needsUpdate = true;
  }

  /* ---------------- the lantern, who has a face ---------------- */
  const hang = groupAt(item, 0, 2.74, 0),
    links = solids();
  for (let i = 0; i < 15; i++)
    links.place(new T.TorusGeometry(0.03, 0.0095, 5, 9), i % 2 ? '#8f8c93' : '#b9b4ae', 0, -0.02 - i * 0.049, 0, [0, i % 2 ? Math.PI / 2 : 0, 0], [0.72, 1.12, 1]);
  links.place(new T.TorusGeometry(0.052, 0.017, 6, 14, Math.PI * 1.45), red, 0, hook - 2.74 + 0.04, 0, [0, 0, Math.PI * 0.92]);
  links.cylinder(0, hook - 2.74 + 0.103, 0, 0.026, 0.02, 0.05, red, 8);
  attach(hang, links, kit.material);
  const him = groupAt(hang, 0, hook - 2.74, 0),
    metal = solids(),
    glass = solids();
  lantern(metal, glass, 0, -0.31, 0, 1.12, '#ffb44e');
  metal.place(new T.TorusGeometry(0.045, 0.011, 5, 14), brass, 0, -0.005, 0);
  attach(him, metal, kit.material);
  attach(him, glass, kit.lampMaterial, false);
  const lid = new T.MeshBasicMaterial({ color: '#43190d' }),
    eyes = [-1, 1].map((s) => {
      const eye = new T.Mesh(new T.BoxGeometry(0.03, 0.078, 0.02), lid);
      eye.position.set(s * 0.049, -0.292, 0.118);
      eye.rotation.y = s * 0.39;
      him.add(eye);
      return eye;
    });
  const halo = decoration(
    new T.Sprite(
      new T.SpriteMaterial({
        map: paintSurface(64, 64, (g) => {
          const soft = g.createRadialGradient(32, 32, 0, 32, 32, 32);
          soft.addColorStop(0, '#ffffff');
          soft.addColorStop(0.24, '#ffffff70');
          soft.addColorStop(1, '#ffffff00');
          g.fillStyle = soft;
          g.fillRect(0, 0, 64, 64);
        }),
        color: '#ff9b3d',
        blending: T.AdditiveBlending,
        depthWrite: false,
        transparent: true
      })
    )
  );
  halo.position.y = -0.31;
  him.add(halo);
  const drip = decoration(new T.Mesh(new T.SphereGeometry(0.014, 8, 6), new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.3, 0.45) })));
  drip.visible = false;
  root.add(drip);
  const spray = decoration(new T.InstancedMesh(new T.SphereGeometry(0.02, 6, 5), new T.MeshBasicMaterial({ color: '#4a2d86' }), 22)),
    flecks = [];
  spray.visible = spray.frustumCulled = false;
  root.add(spray);

  bind(item, 'dawn', () => {});
  item.userData.itemLabel = 'Ship by Dawn';
  item.userData.walkTo = oilside;
  item.highlight = (is) => (keen = is);
  let keen = false,
    last,
    awake = 0,
    sway = 0.02,
    turn = 0.4,
    blink = 2,
    due = 1.5,
    falling = 0, // the drip
    gone = 0, // seconds since he let go, or 0 while he hangs there
    ready = false,
    pressing = 0;

  function splash() {
    hear('splash');
    drop(0, 0, 1.5);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * tau + Math.random() * 0.3,
        out = 0.4 + Math.random() * 0.9;
      flecks[i] = { x: Math.sin(a) * 0.12, y: level, z: Math.cos(a) * 0.12, vx: Math.sin(a) * out, vy: 1.5 + Math.random() * 1.7, vz: Math.cos(a) * out, size: 0.5 + Math.random() };
    }
    spray.visible = true;
  }
  function tick(time, eye, calm) {
    const dt = last === undefined ? 0 : clamp((time - last) / 1000, 0, 0.1);
    last = time;
    const dx = eye.x - oil.x,
      dz = eye.z - oil.z,
      far = Math.hypot(dx, dz);
    if (far > 30 && !gone) return;
    // He hears you coming, opens his eyes and has a look.
    const near = far < 5.4;
    if (near && awake < 0.05) sway = Math.max(sway, 0.13);
    const grip = calm ? 1 : 1 - Math.exp(-dt * 5);
    awake += (Number(near) - awake) * grip;
    uniforms.stir.value += ((keen ? 1 : near ? 0.35 : 0) - uniforms.stir.value) * grip;
    if (ready) uniforms.seen.value = Math.min(1, uniforms.seen.value + (calm ? 1 : dt * 1.4));
    if (near) turn += Math.atan2(Math.sin(Math.atan2(dx, dz) - turn), Math.cos(Math.atan2(dx, dz) - turn)) * grip * 0.6;
    him.rotation.y = turn;
    if (lamps !== made && (wait -= dt) <= 0) {
      wait = 0.24;
      burn(calm ? made : lamps + Math.sign(made - lamps));
    }
    const glow = 0.62 + 0.38 * awake + 0.2 * uniforms.stir.value;
    halo.scale.setScalar((1.15 + 0.25 * awake) * (gone ? 0.8 : 1));
    halo.material.opacity = 0.62 * glow * (calm ? 1 : 1 + 0.05 * Math.sin(time * 0.013) + 0.04 * Math.sin(time * 0.031));
    uniforms.gleam.value = gone ? 0 : glow;
    if (calm) {
      for (const eye of eyes) eye.scale.y = 0.16 + 0.84 * Math.round(awake);
      return;
    }
    uniforms.time.value += dt;
    shade.rotation.y += dt * 0.17;
    const now = uniforms.time.value;
    sway += (0.022 - sway) * (1 - Math.exp(-dt * 0.55));
    hang.rotation.set(sway * Math.sin(now * 2.1), 0, sway * 0.7 * Math.sin(now * 1.83 + 1));
    if ((blink -= dt) < -0.11) blink = 1.4 + Math.random() * 3.4;
    const wide = gone ? 1.35 : blink < 0 ? 0.12 : 0.14 + 0.86 * awake;
    for (const eye of eyes) eye.scale.y += (wide - eye.scale.y) * (1 - Math.exp(-dt * 26));
    if (gone) {
      gone += dt;
      const y = Math.min(hook - 0.45, 4.9 * gone * gone);
      him.position.y = hook - 2.74 - y;
      him.rotation.x = gone * 0.9;
      if (him.visible && hook - 0.42 - y <= level) {
        him.visible = false;
        splash();
        uniforms.spark.value.set(0, 0, 1);
      }
      // Down there he is a light that gets smaller and smaller.
      const { value: spark } = uniforms.spark;
      if (spark.z > 0) {
        const t = clamp((gone - 0.55) / 1.5, 0, 1);
        spark.set((oil.x - below.x) * t, (oil.z - below.z) * t, Math.max(0.04, 1 - t));
      }
    } else if (falling) {
      falling += dt;
      drip.position.y = 1.27 - 4.9 * falling * falling;
      if (drip.position.y < level) {
        drip.visible = false;
        falling = 0;
        drop(drip.position.x, drip.position.z, 0.34);
        if (far < 7) hear('drip');
      }
    } else if ((due -= dt) < 0) {
      due = 2.6 + Math.random() * 1.6;
      falling = 0.001;
      drip.position.set(Math.sin(hang.rotation.z) * 1.4, 1.27, -Math.sin(hang.rotation.x) * 1.4);
      drip.visible = true;
    }
    if (spray.visible) {
      let alive = false;
      flecks.forEach((fleck, i) => {
        fleck.vy -= 9.8 * dt;
        fleck.x += fleck.vx * dt;
        fleck.y += fleck.vy * dt;
        fleck.z += fleck.vz * dt;
        const size = fleck.y > level ? fleck.size : 0;
        alive ||= size > 0;
        spray.setMatrixAt(i, seat.makeScale(size, size, size).setPosition(fleck.x, fleck.y, fleck.z));
      });
      spray.instanceMatrix.needsUpdate = true;
      spray.visible = alive;
    }
  }

  /* ---------------- in and out ---------------- */
  const core = new T.Vector3(oil.x, level, oil.z),
    deep = new T.Vector3(oil.x, level + 0.06, oil.z),
    down = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)),
    way = new T.Object3D(),
    curve = new T.QuadraticBezierCurve3(new T.Vector3(), new T.Vector3(), deep);
  // A camera looks along its back, so the object that lends it a direction
  // stands at the far end and faces it.
  function towards(from, to) {
    way.position.copy(to);
    way.lookAt(from);
    return way.quaternion.clone();
  }
  function letGo() {
    gone = 0.001;
    drip.visible = false;
    falling = 0;
  }
  function hangUp() {
    gone = 0;
    him.visible = true;
    him.position.y = hook - 2.74;
    him.rotation.x = 0;
    uniforms.spark.value.setScalar(0);
    uniforms.open.value = 0;
  }
  return {
    item,
    tick,
    count,
    // The picture at the bottom of the puddle, and whether anything crawls there.
    look(texture, pests) {
      uniforms.vista.value = texture;
      uniforms.pests.value = pests;
      ready = true;
    },
    // Walking into it on purpose, rather than along the edge of it.
    press(eye, dx, dz, dt) {
      const l = Math.hypot(dx, dz) || 1,
        tx = oil.x - eye.x,
        tz = oil.z - eye.z,
        far = Math.hypot(tx, tz);
      const into = far < 1.4 && (dx * tx + dz * tz) / (l * (far || 1)) > 0.72;
      pressing = into ? pressing + dt : 0;
      return pressing > 0.2;
    },
    // The visitor leans over, he lets go, and then the visitor goes too. It
    // waits at the edge until the night is ready, or until nobody expects it.
    fall(camera, { ready, lost }) {
      const from = camera.position.clone(),
        look = camera.quaternion.clone(),
        away = new T.Vector3(from.x - oil.x, 0, from.z - oil.z),
        far = away.length();
      if (far < 0.01) away.set(0, 0, 1);
      away.normalize();
      const rim = core.clone().addScaledVector(away, clamp(far, 0.9, 1.45)).setY(from.y - 0.07);
      const aimed = towards(rim, core.clone().addScaledVector(away, 0.16)),
        walk = 0.42 + Math.min(0.75, Math.abs(far - 1.45) * 0.2);
      curve.v0.copy(rim);
      curve.v1.copy(core).addScaledVector(away, 0.36).setY(from.y + 0.2);
      let age = 0,
        tip = -1;
      pressing = 0;
      return {
        step(ms) {
          const dt = Math.min(0.065, ms / 1000);
          age += dt;
          const a = smootherstep(age, 0, walk);
          if (!gone && age > walk * 0.72) letGo();
          if (tip >= 0) tip += dt;
          else if (age > walk + 0.3) {
            if (ready()) {
              tip = 0;
              hear('fall');
            } else if (lost()) return true;
          }
          const t = clamp(tip / 1.05, 0, 1),
            k = t ** 2.3;
          if (t) curve.getPoint(k, camera.position);
          else camera.position.lerpVectors(from, rim, a);
          camera.quaternion.copy(look).slerp(aimed, a);
          if (t) camera.quaternion.slerp(down, smoothstep(t, 0, 0.84));
          camera.updateMatrixWorld();
          uniforms.open.value = smoothstep(t, 0.55, 0.93);
          return t === 1;
        },
        dispose: hangUp
      };
    },
    // Back up through the surface to wherever the visitor was standing.
    rise(camera) {
      const to = new T.Vector3(),
        look = new T.Quaternion();
      let age = 0;
      hangUp();
      sway = 0.24;
      drop(0, 0, 1.2);
      due = 1.6;
      return {
        step(ms) {
          age += Math.min(0.065, ms / 1000);
          const t = clamp(age / 1.15, 0, 1),
            k = 1 - (1 - t) ** 3;
          to.copy(camera.position);
          look.copy(camera.quaternion);
          curve.v0.copy(to);
          curve.v1.copy(core).setY(to.y + 0.3);
          curve.getPoint(1 - k, camera.position);
          camera.quaternion.copy(down).slerp(look, smootherstep(t, 0.05, 1));
          camera.updateMatrixWorld();
          uniforms.open.value = 1 - smoothstep(t, 0, 0.3);
          return t === 1;
        },
        dispose() {
          uniforms.open.value = 0;
        }
      };
    },
    // Where the first picture of the night has to be taken from.
    get landing() {
      return [below.x, below.high + 0.06, below.z, below.x, 0, below.z];
    },
    // From above, during the night, only the puddle and the paint are left.
    aside(is) {
      rig.visible = shade.visible = hang.visible = !is;
      if (is) hangUp();
    }
  };
}
