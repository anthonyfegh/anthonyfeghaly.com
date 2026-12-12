import * as T from '../vendor/three.module.min.js';
import logo from './olivio-logo.json' with { type: 'json' };
import { makeOli } from './oli.js';
import { oliBeat, oliScale, lidWidth } from './oli-motion.js';

const depth = (lidWidth * logo.height) / logo.width;
const ease = T.MathUtils.smootherstep,
  mix = T.MathUtils.lerp;
const pulse = (t, a, b, c) => ease(t, a, b) * (1 - ease(t, b, c));

function hatch() {
  const shape = new T.Shape();
  const vertices = logo.layers[0].path.match(/[-\d.]+,[-\d.]+/g);
  vertices.forEach((point, i) => {
    const [x, y] = point.split(',').map(Number);
    shape[i ? 'lineTo' : 'moveTo']((x / logo.width - 0.5) * lidWidth, (0.5 - y / logo.height) * depth);
  });
  shape.closePath();
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 456;
  const ctx = c.getContext('2d');
  ctx.scale(c.width / logo.width, c.height / logo.height);
  for (const layer of logo.layers) {
    ctx.fillStyle = layer.fill;
    ctx.fill(new Path2D(layer.path));
  }
  // Alternate warp and weft crossovers in the same dye as the stitched mark.
  ctx.globalCompositeOperation = 'source-atop';
  for (let y = 0; y < logo.height; y += 6) {
    ctx.fillStyle = 'rgba(55,47,24,.13)';
    ctx.fillRect(0, y, logo.width, 1.4);
    for (let x = (y % 12) * 0.75; x < logo.width; x += 12) {
      ctx.fillStyle = 'rgba(255,244,206,.21)';
      ctx.fillRect(x, y + 1.6, 6, 1.7);
    }
  }
  const thread = new T.CanvasTexture(c);
  thread.colorSpace = T.SRGBColorSpace;
  thread.anisotropy = 8;
  const green = new T.MeshStandardMaterial({
    map: thread,
    emissiveMap: thread,
    emissive: 0xffffff,
    emissiveIntensity: 0.33,
    roughness: 0.94
  });
  const iron = new T.MeshStandardMaterial({
    color: '#746c55',
    emissive: '#473b2c',
    emissiveIntensity: 0.48,
    roughness: 0.65,
    side: T.DoubleSide
  });
  const brass = new T.MeshStandardMaterial({
    color: '#ab9666',
    emissive: '#574224',
    emissiveIntensity: 0.22,
    roughness: 0.55
  });
  const group = new T.Group(),
    hinge = new T.Group();
  hinge.name = 'Olivio hatch hinge';
  hinge.position.set(0, 0.051, -depth / 2);
  group.add(hinge);
  const plate = new T.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: false });
  plate.translate(0, 0, -0.025);
  const faceGeo = new T.ShapeGeometry(shape);
  const p = faceGeo.attributes.position,
    uv = faceGeo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / lidWidth, 0.5 + p.getY(i) / depth);
  const lid = new T.Mesh(plate, iron);
  lid.rotation.x = -Math.PI / 2;
  lid.position.z = depth / 2;
  const cover = new T.Mesh(faceGeo, green);
  cover.position.z = 0.001;
  lid.add(cover);
  // Under the woven cover, a brass compass is set into hexagonal green enamel.
  // The cut-out follows the same outline as the embroidered Olivio mark.
  const enamel = new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: { power: { value: 0 } },
    vertexShader: `
      varying vec2 mark;
      void main(){
        mark = uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float power;
      varying vec2 mark;
      float line(float d,float w){
        float dw=max(.002,fwidth(d)*.7);
        return 1.-smoothstep(w-dw,w+dw,abs(d));
      }
      void main(){
        vec2 p=mark*vec2(1.13,1.);
        float edge=max(abs(p.y),dot(abs(p),vec2(.866,.5)));
        float r=length(p),a=atan(p.y,p.x);
        float rays=abs(cos(a*4.));
        float star=.19+.42*pow(rays,5.);
        float filigree=line(edge-.79,.017)+line(edge-.89,.038)+line(r-.51,.019);
        filigree+=line(r-.67,.025)*smoothstep(.06,.68,cos(16.*a));
        float needle=1.-smoothstep(star-.015,star+.015,r);
        float metal=clamp(needle+filigree,0.,1.);
        float gleam=.23+.56*power+.09*cos(a*8.)+.19*p.y;
        vec3 base=vec3(.006,.045,.039)+vec3(.017,.086,.049)*max(0.,1.-r);
        vec3 color=mix(base,vec3(1.,.616,.164)*gleam,metal);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  });
  const backing = new T.Mesh(faceGeo, enamel);
  backing.position.z = -0.026;
  lid.add(backing);
  hinge.add(lid);
  const rib = new T.Mesh(new T.BoxGeometry(0.83, 0.067, 0.026), brass);
  rib.position.set(0, 0, -0.028);
  lid.add(rib);
  const rivet = new T.SphereGeometry(0.024, 10, 7);
  for (const x of [-0.36, 0.36]) {
    const bolt = new T.Mesh(rivet, iron);
    bolt.position.set(x, 0, -0.046);
    lid.add(bolt);
  }

  const throat = new T.MeshBasicMaterial({ color: '#100e0b' });
  const ring = new T.Mesh(faceGeo, brass);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  ring.scale.setScalar(1.035);
  const opening = new T.Mesh(faceGeo, throat);
  opening.name = 'Pipe opening';
  opening.rotation.x = ring.rotation.x;
  opening.position.set(0, 0.032, 0);
  group.add(ring, opening);
  const lining = new T.MeshBasicMaterial({ color: '#27291e' });
  const greenLight = new T.Color('#e6ec86');
  const inner = new T.Mesh(faceGeo, lining);
  inner.rotation.x = ring.rotation.x;
  inner.position.set(0, 0.034, -0.019);
  inner.scale.set(0.93, 0.89, 1);
  // The pipe in the rug drops away into a second night. The lamps on its
  // inside wall get closer together around a vanishing point behind the rim.
  const inside = new T.ShaderMaterial({
    uniforms: { amount: { value: 0 }, time: { value: 0 } },
    vertexShader: `
      varying vec2 mark;
      void main(){
        mark = uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float amount,time;
      varying vec2 mark;
      void main(){
        vec2 p=mark-vec2(0.,-.23);
        float rho=max(abs(p.y),dot(abs(p),vec2(.866,.5)));
        float depth=-log(max(.002,rho));
        float row=fract(depth*2.7+time*.64);
        float lamp=pow(max(0.,1.-abs(row-.51)*2.),6.)*smoothstep(.0,.42,rho);
        vec3 glow=vec3(.11,.33,.13)*rho+vec3(.58,.93,.35)*lamp;
        gl_FragColor=vec4(vec3(.006,.011,.029)+amount*glow,1.);
        #include <colorspace_fragment>
      }`
  });
  const deep = new T.Mesh(faceGeo, inside);
  deep.rotation.x = ring.rotation.x;
  deep.position.set(0, 0.035, -0.035);
  deep.scale.set(0.88, 0.8, 1);
  group.add(inner, deep);

  // Specks rise from below the cover, catch the light, then settle as the
  // last hand pulls it closed. They follow the same clock as the hinge.
  const dust = new T.BufferGeometry();
  const seeds = Float32Array.from({ length: 28 * 3 }, (_, i) => Math.sin(i * 941.61) * 0.5 + 0.5);
  dust.setAttribute('position', new T.BufferAttribute(seeds, 3));
  const flare = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms: { ...inside.uniforms, screen: { value: 1 } },
    vertexShader: `
      uniform float amount,time,screen;
      varying float glint;
      void main(){
        float life=fract(time*(.74+.44*position.z)+position.x);
        float a=position.y*32.+life*1.25;
        float r=.19+.26*position.z+.31*life*life;
        vec3 p=vec3(r*cos(a),.038+life*(.48+.65*position.y),r*sin(a));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        float size=clamp(screen*.046/max(.3,-mv.z),3.,22.);
        gl_PointSize=size;
        glint=amount*sin(life*3.14159);
      }`,
    fragmentShader: `
      varying float glint;
      void main(){
        vec2 d=gl_PointCoord*2.-1.;
        float glow=1.-smoothstep(.0,1.,length(d));
        gl_FragColor=vec4(1.,.945,.29,glint*(glow*.52+glow*glow*1.19));
        #include <colorspace_fragment>
      }`
  });
  const pollen = new T.Points(dust, flare);
  pollen.frustumCulled = false;
  pollen.onBeforeRender = (renderer) => {
    flare.uniforms.screen.value = renderer.domElement.height;
  };
  group.add(pollen);

  const knuckle = new T.CylinderGeometry(0.019, 0.019, 0.15, 14);
  for (const x of [-0.19, 0.19]) {
    const pin = new T.Mesh(knuckle, brass);
    pin.rotation.z = Math.PI / 2;
    pin.position.set(x, 0.054, -depth / 2);
    group.add(pin);
  }
  // A small pull at the visitor's left edge gives the mitten a point of contact.
  const lug = new T.Mesh(new T.TorusGeometry(0.045, 0.011, 8, 24), brass);
  lug.scale.y = 0.55;
  lug.rotation.y = Math.PI / 2;
  lug.position.set(-0.42, 0.025, depth / 2 - 0.23);
  hinge.add(lug);
  const handle = new T.Vector3();
  return {
    group,
    handle,
    open(amount, time = 0) {
      inside.uniforms.amount.value = amount;
      inside.uniforms.time.value = time;
      enamel.uniforms.power.value = amount;
      backing.visible = amount > 0.001;
      pollen.visible = deep.visible = amount > 0.001;
      lining.color.set('#27291e').lerp(greenLight, amount);
      iron.emissiveIntensity = 0.48 + amount * 0.78;
      hinge.rotation.x = -1.68 * amount;
      hinge.updateMatrix();
      handle.copy(lug.position).applyMatrix4(hinge.matrix);
    },
    dispose() {
      dust.dispose();
      flare.dispose();
      inside.dispose();
      enamel.dispose();
      for (const res of [
        thread,
        green,
        iron,
        brass,
        plate,
        faceGeo,
        throat,
        lining,
        knuckle,
        lug.geometry,
        rib.geometry,
        rivet
      ])
        res.dispose();
    }
  };
}

export function makeOliEntrance() {
  const group = new T.Group(),
    portal = hatch(),
    oli = makeOli();
  const actor = oli.actor;
  actor.scale.setScalar(oliScale);
  const shade = document.createElement('canvas');
  shade.width = shade.height = 64;
  const ctx = shade.getContext('2d'),
    grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  grad.addColorStop(0, 'rgba(32,23,11,.59)');
  grad.addColorStop(0.55, 'rgba(32,23,11,.3)');
  grad.addColorStop(1, 'rgba(32,23,11,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const shadeMap = new T.CanvasTexture(shade);
  const shadowMat = new T.MeshBasicMaterial({ map: shadeMap, transparent: true, depthWrite: false });
  const shadow = new T.Mesh(new T.PlaneGeometry(1.18, 0.66), shadowMat);
  shadow.scale.setScalar(oliScale);
  shadow.rotation.x = -Math.PI / 2;
  // After his head disappears, the last thing visible is a mitten drawing the lid shut.
  const handMat = new T.MeshStandardMaterial({
    color: '#4a392c',
    emissive: '#4a392c',
    emissiveIntensity: 0.28
  });
  const mitten = new T.Mesh(new T.SphereGeometry(1, 18, 12), handMat);
  mitten.scale.set(0.054, 0.05, 0.048).multiplyScalar(oliScale);
  const sleeve = new T.Mesh(new T.CylinderGeometry(0.031 * oliScale, 0.039 * oliScale, 1, 12), handMat);
  const innerElbow = new T.Vector3(),
    armAxis = new T.Vector3(),
    up = new T.Vector3(0, 1, 0);
  group.add(portal.group, shadow, actor, mitten, sleeve);
  group.traverse((o) => {
    if (o.isMesh) {
      o.userData.inspectionDecoration = true;
      o.raycast = () => {};
    }
  });
  const eye = new T.Vector3();
  function reset() {
    portal.open(0);
    actor.visible = shadow.visible = mitten.visible = sleeve.visible = false;
  }
  reset();
  function stage(t, viewer, entryX) {
    const { stride, look, pull, hop, opening, reach, x, y, z } = oliBeat(t, entryX);
    const step = t * 20;
    portal.open(opening, t);
    actor.position.set(x, y, z);
    if (viewer) {
      eye.copy(viewer);
      group.worldToLocal(eye);
    } else eye.set(0, 1.8, 5);
    const heading = Math.atan2(eye.x - actor.position.x, eye.z - actor.position.z);
    const pitch = Math.atan2(
      eye.y - (actor.position.y + 0.87 * oliScale),
      Math.max(0.4, Math.hypot(eye.x - actor.position.x, eye.z - actor.position.z))
    );
    actor.rotation.y = mix(1.71 - 0.93 * ease(t, 1.29, 1.56) - 0.32 * ease(t, 2.05, 2.37), heading, look);
    oli.pose({
      stride,
      step,
      dip:
        0.12 * pulse(t, 0.91, 1.06, 1.16) +
        0.22 * pulse(t, 1.39, 1.56, 1.96) +
        0.16 * pulse(t, 1.98, 2.08, 2.24),
      tilt: 0.15 * stride - pitch * look + 0.51 * pulse(t, 1.37, 1.56, 1.98) + 0.2 * hop,
      glance: -0.12 * look + 0.058 * Math.sin(step) * stride,
      blink: pulse(t, 1.21, 1.25, 1.3),
      grip: ease(t, 1.37, 1.55) * (1 - ease(t, 1.99, 2.1)),
      handle: portal.handle,
      tuck: pulse(t, 2.08, 2.32, 2.65)
    });
    actor.visible = t < 2.72;
    shadow.visible = t < 2.6;
    shadow.position.set(actor.position.x, 0.038, actor.position.z);
    shadowMat.opacity = 1 - 0.82 * pulse(t, 2.08, 2.35, 2.6);
    mitten.visible = sleeve.visible = reach > 0.012;
    innerElbow.set(-0.35, 0.033, -0.39);
    mitten.position.copy(innerElbow).lerp(portal.handle, reach);
    armAxis.subVectors(mitten.position, innerElbow);
    sleeve.position.copy(innerElbow).lerp(mitten.position, 0.5);
    sleeve.scale.y = Math.max(0.001, armAxis.length());
    sleeve.quaternion.setFromUnitVectors(up, armAxis.normalize());
  }
  return {
    group,
    reset,
    stage,
    dispose() {
      portal.dispose();
      oli.dispose();
      for (const res of [shadeMap, shadowMat, shadow.geometry, handMat, mitten.geometry, sleeve.geometry])
        res.dispose();
    }
  };
}
