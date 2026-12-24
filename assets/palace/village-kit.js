import * as T from './vendor/three.module.min.js';
import { seeded, solids, staticMesh } from './geometry.js';

export const tau = Math.PI * 2;
export const brass = '#da9c54',
  bronze = '#503738',
  ink = '#182837',
  cedar = '#975034';
export const limestone = ['#dcb698', '#ffddb1', '#f1c69c', '#e3bc9c', '#ffdfb6'];

export function groupAt(parent, x, y, z, yaw = 0) {
  const part = new T.Group();
  part.position.set(x, y, z);
  part.rotation.y = yaw;
  parent.add(part);
  return part;
}

export function paintSurface(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function attach(root, batch, material, shadow = true) {
  const mesh = staticMesh(batch, material);
  mesh.castShadow = shadow;
  root.add(mesh);
  return mesh;
}

export function decoration(mesh) {
  mesh.userData.inspectionDecoration = true;
  mesh.raycast = () => {};
  return mesh;
}

// Draw the faces of a chamfered, irregular slab. Reuse this for the stone
// courses, paving and end-grain of wood rather than building bevelled boxes.
export function slab(b, x, y, z, w, h, d, edge, color, angle = 0) {
  const u = w / 2,
    v = d / 2,
    r = Math.min(edge, u * 0.8, v * 0.8),
    c = Math.cos(angle),
    s = Math.sin(angle);
  const corners = [
    [-u + r, -v],
    [-u, v * -1 + r],
    [-u, v - r],
    [-u + r, v],
    [u - r, v],
    [u, v - r],
    [u, -v + r],
    [u - r, -v]
  ];
  const top = [],
    sides = [];
  const point = ([a, b], offset) => [x + a * c + b * s, y + offset, z + b * c - a * s];
  const rim = corners.map((p) => point(p, h / 2)),
    base = corners.map((p) => point(p, -h / 2));
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    if (i > 0 && i < 7) top.push(rim[0], rim[i], rim[j]);
    sides.push(rim[i], base[i], base[j], rim[i], base[j], rim[j]);
  }
  b.face(top, color);
  b.face(sides, new T.Color(color).multiplyScalar(0.69));
}

export function molding(b, cx, spring, z, r, width, depth, tones = limestone, count = 17) {
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI) / count + 0.002,
      end = ((i + 1) * Math.PI) / count - 0.002;
    const point = (angle, radius, offset) => [
      cx + Math.cos(angle) * radius,
      spring + Math.sin(angle) * radius,
      z - offset
    ];
    const outside = r + width * (i === (count - 1) / 2 ? 1.24 : 1);
    const A = point(a, r, 0),
      B = point(a, outside, 0),
      C = point(end, outside, 0),
      D = point(end, r, 0);
    const a2 = point(a, r, depth),
      b2 = point(a, outside, depth),
      c2 = point(end, outside, depth),
      d2 = point(end, r, depth);
    b.face(
      [
        A,
        B,
        C,
        A,
        C,
        D,
        a2,
        c2,
        b2,
        a2,
        d2,
        c2,
        A,
        D,
        d2,
        A,
        d2,
        a2,
        B,
        b2,
        c2,
        B,
        c2,
        C,
        A,
        a2,
        b2,
        A,
        b2,
        B,
        D,
        C,
        c2,
        D,
        c2,
        d2
      ],
      tones[(i * 3) % tones.length]
    );
  }
}

// The night shift in the garage can put these lamps out, strip the leaves and
// look through a roof. At rest the two uniforms leave every pixel as it was.
// The map covers the same ground as the lamp pools: red is power, green is leaf.
export function villageMood() {
  const steady = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  steady.needsUpdate = true;
  return { lampPower: { value: steady }, roofOpening: { value: new T.Vector4() } };
}
export const moodPars = `
  uniform sampler2D lampPower; uniform vec4 roofOpening;
  vec4 villagePower(vec2 p){return texture2D(lampPower,vec2(.5,.75)+p*vec2(1.,-1.)/56.);}
  void openRoof(float height){
    if(roofOpening.z<=0.||height<1.15||gl_FragCoord.z>roofOpening.w)return;
    float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    if(distance(gl_FragCoord.xy,roofOpening.xy)<roofOpening.z*(.7+.3*grain))discard;
  }
`;

// A striped ring of cast brass, glass and a stepped metal cap.
export function lantern(b, lit, x, y, z, scale = 1, color = '#ffeca3') {
  const ring = (height, top, base, h, tint) =>
    b.cylinder(x, y + height * scale, z, top * scale, base * scale, h * scale, tint, 8);
  ring(-0.214, 0.065, 0.016, 0.095, brass);
  ring(-0.165, 0.125, 0.083, 0.05, bronze);
  ring(-0.134, 0.124, 0.13, 0.02, brass);
  ring(0.145, 0.162, 0.148, 0.037, bronze);
  ring(0.198, 0.045, 0.17, 0.078, brass);
  ring(0.24, 0.041, 0.046, 0.048, bronze);
  for (let i = 0; i < 4; i++) {
    const a = (tau * (i + 0.5)) / 4,
      dx = scale * Math.cos(a),
      dz = scale * Math.sin(a);
    b.rod(
      [x + dx * 0.101, y - 0.136 * scale, z + dz * 0.101],
      [x + dx * 0.147, y + 0.15 * scale, z + dz * 0.147],
      0.011 * scale,
      bronze,
      5
    );
  }
  lit.cylinder(x, y, z, 0.139 * scale, 0.097 * scale, 0.285 * scale, color, 8);
}

export function garland(b, lit, glow, a, end, sag, bulbs, size = 0.052) {
  const point = (t) => [
    T.MathUtils.lerp(a[0], end[0], t),
    T.MathUtils.lerp(a[1], end[1], t) - 4 * sag * t * (1 - t),
    T.MathUtils.lerp(a[2], end[2], t)
  ];
  let last = a;
  for (let i = 1; i <= bulbs + 1; i++) {
    const p = point(i / (bulbs + 1));
    b.rod(last, p, 0.011, ink, 4);
    last = p;
    if (i > bulbs) break;
    const [x, y, z] = p;
    const drop = size * (1.55 + 0.6 * Math.sin(i * 37));
    b.cylinder(x, y - drop / 2, z, size * 0.5, size * 0.55, drop, ink, 6);
    lit.lump(x, y - drop - size * 0.65, z, size, size * 1.35, size, '#ffe7a2', 0, 1);
    glow(x, y - drop - size * 0.65, z, size * 15, '#ff9941', 0.58);
  }
}

export function pot(b, x, y, z, r, color = '#b66345') {
  b.cylinder(x, y + r * 0.69, z, r * 0.95, r * 0.6, r * 1.38, color, 14);
  b.cylinder(x, y + r * 1.3, z, r * 1.06, r * 1.03, r * 0.28, color, 14);
  b.cylinder(x, y + r * 1.16, z, r * 0.98, r * 0.98, r * 0.055, '#713c37', 14);
  b.cylinder(x, y + r * 0.11, z, r * 0.7, r * 0.73, r * 0.15, '#843e33', 14);
  b.cylinder(x, y + r * 1.42, z, r * 0.88, r * 0.88, r * 0.06, '#3e2a35', 14);
  return y + r * 1.44;
}

// Glass and points of light are drawn separately from the rough mineral
// surfaces. A single batch of camera-facing haloes serves the entire valley.
export function villageLights(parent, mood = villageMood()) {
  const lampMaterial = new T.MeshBasicMaterial({ vertexColors: true });
  lampMaterial.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, mood);
    shader.vertexShader =
      'varying vec3 lampSite;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n lampSite=(modelMatrix*vec4(position,1.)).xyz;'
      );
    shader.fragmentShader =
      'varying vec3 lampSite;\n' +
      moodPars +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
        openRoof(lampSite.y);
        #include <color_fragment>
        diffuseColor.rgb*=mix(.055,1.,villagePower(lampSite.xz).r);
      `
      );
  };
  const lamps = solids(),
    pos = [],
    radiance = [],
    diameters = [],
    indices = [];
  const color = new T.Color();
  function glow(x, y, z, size, tint = '#ff943a', alpha = 0.46) {
    const i = pos.length / 3;
    color.set(tint);
    for (let k = 0; k < 4; k++) {
      pos.push(x, y, z);
      radiance.push(color.r, color.g, color.b, alpha);
      diameters.push(((k % 2) - 0.5) * size, (Math.floor(k / 2) - 0.5) * size);
    }
    indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
  }
  function finish() {
    attach(parent, lamps, lampMaterial, false);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('radiance', new T.Float32BufferAttribute(radiance, 4));
    geo.setAttribute('offset', new T.Float32BufferAttribute(diameters, 2));
    geo.setIndex(indices);
    const mesh = new T.Mesh(
      geo,
      new T.ShaderMaterial({
        uniforms: mood,
        vertexShader: `
      uniform sampler2D lampPower;
      attribute vec4 radiance;
      attribute vec2 offset;
      varying vec4 hue; varying vec2 uvLight;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        float d=length(offset)*1.414214;
        uvLight=offset*2./d;
        mv.xy+=offset;
        mv.z+=min(.23,d*.14);
        hue=vec4(radiance.rgb,radiance.w*smoothstep(.15,.83,-mv.z));
        hue.w*=texture2D(lampPower,vec2(.5,.75)+position.xz*vec2(1.,-1.)/56.).r;
        gl_Position=projectionMatrix*mv;
      }`,
        fragmentShader: `
      varying vec4 hue; varying vec2 uvLight;
      void main(){
        float r=length(uvLight);
        float falloff=pow(max(0.,1.-r),3.)*.52 + .7*exp(-r*13.);
        gl_FragColor=vec4(hue.rgb,hue.w*falloff);
        #include <colorspace_fragment>
      }`,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false
      })
    );
    mesh.renderOrder = 3;
    parent.add(decoration(mesh));
  }
  return { lamps, glow, finish, lampMaterial };
}

// Software rasterizers spend most of a frame evaluating every light at
// every fragment of the stonework. Interpolate the same lights from the
// corners and retain the hand-placed pools of light and contact shadows.
function vertexStone(atlas, shadeMap, mood) {
  atlas.anisotropy = shadeMap.anisotropy = 1;
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    lights: true,
    fog: true,
    uniforms: {
      ...T.UniformsUtils.merge([T.UniformsLib.lights, T.UniformsLib.fog]),
      groundGlow: { value: atlas },
      underFoot: { value: shadeMap },
      ...mood
    },
    vertexShader: `
      #include <common>
      #include <lights_pars_begin>
      #include <fog_pars_vertex>
      varying vec3 front, back, site, albedo;
      void main(){
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mvPosition;
        site=(modelMatrix*vec4(position,1.)).xyz;
        albedo=color;
        vec3 n=normalize(normalMatrix*normal);
        front=getHemisphereLightIrradiance(hemisphereLights[0],n);
        back=getHemisphereLightIrradiance(hemisphereLights[0],-n);
        for(int i=0;i<NUM_DIR_LIGHTS;i++){
          float facing=dot(n,directionalLights[i].direction);
          front+=directionalLights[i].color*max(facing,0.);
          back+=directionalLights[i].color*max(-facing,0.);
        }
        for(int i=0;i<NUM_POINT_LIGHTS;i++){
          vec3 d=pointLights[i].position-mvPosition.xyz;
          float r2=max(.05,dot(d,d));
          float cutoff=r2/pow2(pointLights[i].distance);
          float power=pow2(max(0.,1.-cutoff*cutoff))/r2;
          float facing=power*dot(n,d)*inversesqrt(r2);
          front+=pointLights[i].color*max(0.,facing);
          back+=pointLights[i].color*max(0.,-facing);
        }
        front*=color*RECIPROCAL_PI;
        back*=color*RECIPROCAL_PI;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      #include <fog_pars_fragment>
      ${moodPars}
      uniform sampler2D groundGlow,underFoot;
      varying vec3 front,back,site,albedo;
      void main(){
        openRoof(site.y);
        vec2 uv=vec2(.5,.75)+site.xz*vec2(1.,-1.)/56.;
        float low=1.-smoothstep(.21,1.48,site.y);
        vec4 spill=texture2D(groundGlow,uv);
        spill.a*=villagePower(site.xz).r;
        float contact=texture2D(underFoot,uv).r;
        vec3 light=gl_FrontFacing?front:back;
        light+=albedo*spill.rgb*spill.a*(.13+.92*low);
        gl_FragColor=vec4(light*mix(1.,contact,low),1.);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
}

// Bake the lamp pools and contact shadows onto separate maps viewed from above.
export function stoneFinish(economy = false, mood = villageMood()) {
  const atlas = paintSurface(1024, 1024, () => {});
  atlas.colorSpace = T.NoColorSpace;
  const ctx = atlas.image.getContext('2d');
  ctx.translate(512, 512);
  ctx.scale(1024 / 56, 1024 / 56);
  ctx.translate(0, -14);
  function pool(x, z, r, d, tint, amount = 0.65) {
    ctx.save();
    ctx.translate(x, z);
    ctx.scale(r, d);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = amount;
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, tint);
    grad.addColorStop(0.4, tint + '70');
    grad.addColorStop(1, tint + '00');
    ctx.fillStyle = grad;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    atlas.needsUpdate = true;
  }
  const shadeMap = paintSurface(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, w, h);
  });
  shadeMap.colorSpace = T.NoColorSpace;
  const shadow = shadeMap.image.getContext('2d');
  shadow.translate(512, 512);
  shadow.scale(1024 / 56, 1024 / 56);
  shadow.translate(0, -14);
  function shade(x, z, r, d, alpha = 0.72) {
    shadow.save();
    shadow.translate(x, z);
    shadow.scale(r, d);
    shadow.globalAlpha = alpha;
    const grad = shadow.createRadialGradient(0, 0, 0.18, 0, 0, 1);
    grad.addColorStop(0, '#000');
    grad.addColorStop(1, '#0000');
    shadow.fillStyle = grad;
    shadow.fillRect(-1, -1, 2, 2);
    shadow.restore();
    shadeMap.needsUpdate = true;
  }
  if (economy) return { material: vertexStone(atlas, shadeMap, mood), pool, shade, atlas };
  const random = seeded(9128);
  const paper = paintSurface(512, 512, (g, w, h) => {
    const im = g.createImageData(w, h);
    for (let i = 0; i < im.data.length; i += 4) {
      const grit = 220 + random() * 35 - (random() < 0.024 ? random() * 105 : 0);
      im.data.set([grit, grit, grit, 255], i);
    }
    g.putImageData(im, 0, 0);
    for (let i = 0; i < 2700; i++) {
      const x = random() * 512,
        y = random() * 512;
      g.fillStyle = i % 3 ? '#615a4f0e' : '#ffecd655';
      g.beginPath();
      g.ellipse(x, y, random() ** 3 * 16 + 1, random() ** 3 * 6 + 0.45, Math.sin(y * 0.05) * 0.45, 0, tau);
      g.fill();
    }
  });
  paper.wrapS = paper.wrapT = T.RepeatWrapping;
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.mineral = { value: paper };
    shader.uniforms.groundGlow = { value: atlas };
    shader.uniforms.underFoot = { value: shadeMap };
    Object.assign(shader.uniforms, mood);
    shader.vertexShader =
      'varying vec3 sitePoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n sitePoint=(modelMatrix*vec4(position,1.)).xyz;'
      );
    shader.fragmentShader =
      'varying vec3 sitePoint; uniform sampler2D mineral, groundGlow, underFoot;\n' +
      moodPars +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
        openRoof(sitePoint.y);
        #include <color_fragment>
        vec2 st=sitePoint.xz+sitePoint.y*vec2(.73,.61);
        float fleck=texture2D(mineral,st*.44).r;
        float pigment=texture2D(mineral,st*.122+vec2(.42,.27)).r;
        diffuseColor.rgb*=.57+.47*fleck+.18*pigment;
      `
        )
        .replace(
          '#include <opaque_fragment>',
          `
        vec2 uvFloor=vec2(.5,.75)+sitePoint.xz*vec2(1.,-1.)/56.;
        vec4 spill=texture2D(groundGlow,uvFloor);
        spill.a*=villagePower(sitePoint.xz).r;
        float contact=texture2D(underFoot,uvFloor).r;
        float nearFloor=1.-smoothstep(.21,1.48,sitePoint.y);
        outgoingLight+=diffuseColor.rgb*spill.rgb*spill.a*(.13+.92*nearFloor);
        outgoingLight*=mix(1.,contact,nearFloor);
        #include <opaque_fragment>
      `
        );
  };
  return { material, pool, shade, atlas };
}
