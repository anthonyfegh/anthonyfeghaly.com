import * as T from '../vendor/three.module.min.js';
import logo from './olivio-logo.json' with { type: 'json' };
import { makeOli } from './oli.js';
import { oliBeat, oliDuration, lidWidth } from './oli-motion.js';

const depth = lidWidth * logo.height / logo.width;
const ease = T.MathUtils.smootherstep, mix = T.MathUtils.lerp;
const pulse = (t, a, b, c) => ease(t, a, b) * (1 - ease(t, b, c));

function hatch() {
  const shape = new T.Shape();
  const vertices = logo.layers[0].path.match(/[-\d.]+,[-\d.]+/g);
  vertices.forEach((point, i) => {
    const [x, y] = point.split(',').map(Number);
    shape[i ? 'lineTo' : 'moveTo']((x / logo.width - .5) * lidWidth, (.5 - y / logo.height) * depth);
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
    for (let x = (y % 12) * .75; x < logo.width; x += 12) {
      ctx.fillStyle = 'rgba(255,244,206,.21)';
      ctx.fillRect(x, y + 1.6, 6, 1.7);
    }
  }
  const thread = new T.CanvasTexture(c);
  thread.colorSpace = T.SRGBColorSpace;
  thread.anisotropy = 8;
  const green = new T.MeshStandardMaterial({ map: thread, emissiveMap: thread, emissive: 0xffffff,
    emissiveIntensity: .33, roughness: .94 });
  const iron = new T.MeshStandardMaterial({ color: '#746c55', emissive: '#473b2c', emissiveIntensity: .48, roughness: .65, side: T.DoubleSide });
  const brass = new T.MeshStandardMaterial({ color: '#ab9666', emissive: '#574224', emissiveIntensity: .22, roughness: .55 });
  const group = new T.Group(), hinge = new T.Group();
  hinge.name = 'Olivio hatch hinge';
  hinge.position.set(0, .051, -depth / 2);
  group.add(hinge);
  const plate = new T.ExtrudeGeometry(shape, { depth: .025, bevelEnabled: false });
  plate.translate(0, 0, -.025);
  const faceGeo = new T.ShapeGeometry(shape);
  const p = faceGeo.attributes.position, uv = faceGeo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / lidWidth, .5 + p.getY(i) / depth);
  const lid = new T.Mesh(plate, iron);
  lid.rotation.x = -Math.PI / 2;
  lid.position.z = depth / 2;
  const cover = new T.Mesh(faceGeo, green);
  cover.position.z = .001;
  lid.add(cover);
  hinge.add(lid);
  const rib = new T.Mesh(new T.BoxGeometry(.83, .067, .026), brass);
  rib.position.set(0, 0, -.028);
  lid.add(rib);
  const rivet = new T.SphereGeometry(.024, 10, 7);
  for (const x of [-.36, .36]) {
    const bolt = new T.Mesh(rivet, iron);
    bolt.position.set(x, 0, -.046);
    lid.add(bolt);
  }

  const throat = new T.MeshBasicMaterial({ color: '#100e0b' });
  const ring = new T.Mesh(faceGeo, brass);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = .030;
  ring.scale.setScalar(1.035);
  const opening = new T.Mesh(faceGeo, throat);
  opening.name = 'Pipe opening';
  opening.rotation.x = ring.rotation.x;
  opening.position.set(0, .032, 0);
  group.add(ring, opening);
  const lining = new T.MeshBasicMaterial({ color: '#27291e' });
  const inner = new T.Mesh(faceGeo, lining);
  inner.rotation.x = ring.rotation.x;
  inner.position.set(0, .034, -.019);
  inner.scale.set(.93, .89, 1);
  const deep = new T.Mesh(faceGeo, throat);
  deep.rotation.x = ring.rotation.x;
  deep.position.set(0, .035, -.035);
  deep.scale.set(.88, .80, 1);
  group.add(inner, deep);

  const knuckle = new T.CylinderGeometry(.019, .019, .15, 14);
  for (const x of [-.19, .19]) {
    const pin = new T.Mesh(knuckle, brass);
    pin.rotation.z = Math.PI / 2;
    pin.position.set(x, .054, -depth / 2);
    group.add(pin);
  }
  // A small pull at the visitor's left edge gives the mitten a point of contact.
  const lug = new T.Mesh(new T.TorusGeometry(.045, .011, 8, 24), brass);
  lug.scale.y = .55;
  lug.rotation.y = Math.PI / 2;
  lug.position.set(-.51, .025, depth / 2 - .075);
  hinge.add(lug);
  const handle = new T.Vector3();
  return { group, handle,
    open(amount) {
      hinge.rotation.x = -1.68 * amount;
      hinge.updateMatrix();
      handle.copy(lug.position).applyMatrix4(hinge.matrix);
    },
    dispose() {
      for (const res of [thread, green, iron, brass, plate, faceGeo, throat, lining, knuckle, lug.geometry, rib.geometry, rivet]) res.dispose();
    }
  };
}

export function makeOliEntrance() {
  const group = new T.Group(), portal = hatch(), oli = makeOli();
  const actor = oli.actor;
  const shade = document.createElement('canvas');
  shade.width = shade.height = 64;
  const ctx = shade.getContext('2d'), grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  grad.addColorStop(0, 'rgba(32,23,11,.59)');
  grad.addColorStop(.55, 'rgba(32,23,11,.3)');
  grad.addColorStop(1, 'rgba(32,23,11,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const shadeMap = new T.CanvasTexture(shade);
  const shadowMat = new T.MeshBasicMaterial({ map: shadeMap, transparent: true, depthWrite: false });
  const shadow = new T.Mesh(new T.PlaneGeometry(1.18, .66), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  // After his head disappears, the last thing visible is a mitten drawing the lid shut.
  const handMat = new T.MeshStandardMaterial({ color: '#4a392c', emissive: '#4a392c', emissiveIntensity: .28 });
  const mitten = new T.Mesh(new T.SphereGeometry(1, 18, 12), handMat);
  mitten.scale.set(.054, .05, .048);
  const sleeve = new T.Mesh(new T.CylinderGeometry(.031, .039, 1, 12), handMat);
  const innerElbow = new T.Vector3(), armAxis = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  group.add(portal.group, shadow, actor, mitten, sleeve);
  group.traverse(o => {
    if (o.isMesh) { o.userData.inspectionDecoration = true; o.raycast = () => {}; }
  });
  const eye = new T.Vector3();
  let elapsed = null, last = null;
  function reset() {
    elapsed = last = null;
    portal.open(0);
    actor.visible = shadow.visible = mitten.visible = sleeve.visible = false;
  }
  reset();
  function stage(t, viewer) {
    // All beats follow one clock. Changing walking speed only changes the point of view.
    const { stride, look, pull, hop, opening, reach, x, y, z } = oliBeat(t);
    const step = t * 10.1;
    portal.open(opening);
    actor.position.set(x, y, z);
    if (viewer) { eye.copy(viewer); group.worldToLocal(eye); }
    else eye.set(0, 1.8, 5);
    const heading = Math.atan2(eye.x - actor.position.x, eye.z - actor.position.z);
    const pitch = Math.atan2(eye.y - (actor.position.y + .87), Math.max(.4, Math.hypot(eye.x - actor.position.x, eye.z - actor.position.z)));
    actor.rotation.y = mix(1.71 - .93 * ease(t, 2.92, 3.59) - .32 * ease(t, 4.63, 5.06), heading, look);
    oli.pose({
      stride, step, dip: .12 * pulse(t, 1.78, 1.98, 2.25) + .22 * pulse(t, 3.28, 3.59, 4.22) + .16 * pulse(t, 4.39, 4.66, 4.88),
      tilt: .15 * stride - pitch * look + .51 * pulse(t, 3.12, 3.60, 4.35) + .20 * hop,
      glance: -.12 * look + .058 * Math.sin(step) * stride,
      blink: pulse(t, 2.69, 2.77, 2.86), grip: ease(t, 3.21, 3.56) * (1 - ease(t, 4.46, 4.72)),
      handle: portal.handle, tuck: pulse(t, 4.69, 5.04, 5.51)
    });
    actor.visible = t < 5.67;
    shadow.visible = t < 5.43;
    shadow.position.set(actor.position.x, .038, actor.position.z);
    shadowMat.opacity = 1 - .82 * pulse(t, 4.68, 5.10, 5.45);
    mitten.visible = sleeve.visible = reach > .012;
    innerElbow.set(-.34, .033, -.27);
    mitten.position.copy(innerElbow).lerp(portal.handle, reach);
    armAxis.subVectors(mitten.position, innerElbow);
    sleeve.position.copy(innerElbow).lerp(mitten.position, .5);
    sleeve.scale.y = Math.max(.001, armAxis.length());
    sleeve.quaternion.setFromUnitVectors(up, armAxis.normalize());
  }
  return {
    group, reset,
    play() { elapsed = 0; last = null; },
    advance(time, animate, viewer) {
      if (!animate) { reset(); return false; }
      if (elapsed === null) return false;
      if (last !== null) elapsed += Math.min(.12, Math.max(0, time - last) / 1000);
      last = time;
      if (elapsed >= oliDuration) { reset(); return false; }
      stage(elapsed, viewer);
      return true;
    },
    dispose() {
      portal.dispose(); oli.dispose();
      for (const res of [shadeMap, shadowMat, shadow.geometry, handMat, mitten.geometry, sleeve.geometry]) res.dispose();
    }
  };
}
