// Oli faces +Z. All joint targets are in the actor's local space so the hand
// can stay on the lip while the torso turns towards a visitor or bends down.
import * as T from '../vendor/three.module.min.js';
import { seeded } from '../geometry.js';

function oliveSkin() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d'), img = ctx.createImageData(c.width, c.height), random = seeded(713);
  for (let j = 0; j < c.height; j++) {
    const theta = Math.PI * (j + .5) / c.height;
    const y = Math.cos(theta), radius = Math.sin(theta);
    for (let i = 0; i < c.width; i++) {
      const phi = 2 * Math.PI * (i + .5) / c.width;
      const x = -radius * Math.cos(phi), z = radius * Math.sin(phi);
      const cheek = Math.hypot((x - .035 - .12 * y) / .795, (y - .18) / .60);
      const mask = z > 0 ? 1 - T.MathUtils.smoothstep(cheek, .91, 1.06) : 0;
      const fleck = (random() - .5) * 7 - (random() > .98 ? 11 : 0);
      // Soft porch light across the peel, with a much cooler reflection on its rim.
      const key = Math.max(0, -.54 * x + .59 * y + .60 * z);
      const rim = Math.max(0, .83 * x + .41 * y - .38 * z) ** 3;
      const sheen = Math.max(0, -.37 * x + .62 * y + .69 * z) ** 18;
      const warmth = .61 + .39 * key + .15 * rim;
      const highlight = 34 * sheen * (1 - .6 * mask);
      const k = (j * c.width + i) * 4;
      for (const [channel, a, b] of [[0, 170, 255], [1, 183, 221], [2, 30, 165]]) {
        img.data[k + channel] = T.MathUtils.lerp(a, b, mask) * warmth + fleck + highlight;
      }
      img.data[k + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

export function makeOli() {
  const actor = new T.Group(), body = new T.Group();
  actor.name = 'Oli';
  actor.add(body);
  const skin = oliveSkin();
  function finish(color, roughness, glow = .20) {
    return new T.MeshStandardMaterial({ color, roughness, emissive: color, emissiveIntensity: glow });
  }
  const peel = new T.MeshStandardMaterial({ map: skin, emissiveMap: skin, emissive: 0xffffff,
    emissiveIntensity: .50, roughness: .48, bumpMap: skin, bumpScale: .0018 });
  const stem = finish('#654d39', .54, .38), sole = finish('#554332', .52, .31);
  const pit = finish('#a5a52c', .66), pimento = finish('#ff7a37', .47, .54);
  const eye = finish('#251d17', .18), glint = new T.MeshBasicMaterial({ color: '#fff5d8' });
  const sphere = new T.SphereGeometry(1, 24, 16);
  function oval(parent, mat, x, y, z, rx, ry, rz) {
    const mesh = new T.Mesh(sphere, mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(rx, ry, rz);
    parent.add(mesh);
    return mesh;
  }
  const egg = new T.SphereGeometry(1, 72, 48);
  const pos = egg.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), taper = 1 - .14 * y;
    pos.setXYZ(i, pos.getX(i) * .405 * taper, y * .53, pos.getZ(i) * .345 * taper);
  }
  egg.computeVertexNormals();
  const fruit = new T.Mesh(egg, peel);
  body.add(fruit);
  const crown = new T.Group();
  crown.position.set(.007, .502, .045);
  crown.rotation.x = .27;
  body.add(crown);
  oval(crown, pit, 0, 0, 0, .103, .023, .079);
  oval(crown, pimento, 0, .014, 0, .083, .024, .061);
  function faceZ(x, y) {
    const t = y / .53, taper = 1 - .14 * t;
    return .345 * taper * Math.sqrt(Math.max(0, 1 - (x / (.405 * taper)) ** 2 - t * t));
  }
  const eyes = [-1, 1].map(side => {
    const lid = new T.Group(), x = side * .134, y = .098 + side * .004;
    lid.position.set(x, y, faceZ(x, y) - .001);
    lid.rotation.y = side * .23;
    body.add(lid);
    oval(lid, eye, 0, 0, .003, .036, .047, .026);
    oval(lid, glint, -.009, .015, .023, .007, .009, .003);
    return lid;
  });
  const smilePoints = [-1, -.55, 0, .55, 1].map(t => {
    const x = .059 * t, y = .002 + .013 * t * t + .003 * t;
    return new T.Vector3(x, y, faceZ(x, y) + .002);
  });
  const smile = new T.TubeGeometry(new T.CatmullRomCurve3(smilePoints), 18, .006, 7, false);
  body.add(new T.Mesh(smile, stem));

  const bone = new T.CylinderGeometry(1, 1, 1, 12), up = new T.Vector3(0, 1, 0);
  const delta = new T.Vector3(), middle = new T.Vector3(), bend = new T.Vector3();
  function limb(parent, start, radius, length, arm, side) {
    const joints = Array.from({ length: 2 }, () => {
      const seg = new T.Mesh(bone, stem);
      parent.add(seg);
      return seg;
    });
    const elbow = oval(parent, stem, 0, 0, 0, radius, radius, radius);
    const tip = oval(parent, arm ? stem : sole, 0, 0, 0, arm ? .046 : .061, arm ? .056 : .046, arm ? .043 : .103);
    const pole = arm ? new T.Vector3(side * .75, -.25, -.65) : new T.Vector3(0, 0, 1);
    function segment(mesh, a, b) {
      delta.subVectors(b, a);
      mesh.position.copy(a).lerp(b, .5);
      mesh.scale.set(radius, delta.length(), radius);
      mesh.quaternion.setFromUnitVectors(up, delta.normalize());
    }
    return end => {
      delta.subVectors(end, start);
      const d = delta.length();
      delta.normalize();
      bend.copy(pole).addScaledVector(delta, -pole.dot(delta)).normalize();
      middle.copy(start).lerp(end, .5).addScaledVector(bend, Math.sqrt(Math.max(0, length * length - d * d * .25)));
      segment(joints[0], start, middle);
      segment(joints[1], middle, end);
      elbow.position.copy(middle);
      tip.position.copy(end);
      if (!arm) tip.position.z += .039;
    };
  }
  const legs = [], arms = [];
  for (const side of [-1, 1]) {
    legs.push(limb(actor, new T.Vector3(side * .132, .42, 0), .032, .197, false, side));
    arms.push(limb(body, new T.Vector3(side * .365, -.038, -.008), .031, .224, true, side));
  }
  const target = new T.Vector3(), contact = new T.Vector3(), inverse = new T.Matrix4();
  return {
    actor,
    pose({ stride, step, dip, tilt, glance, blink, grip, handle, tuck }) {
      body.position.y = .79 + .043 * Math.abs(Math.sin(step)) * stride - dip;
      body.rotation.set(tilt, 0, glance);
      body.updateMatrix();
      actor.updateMatrix();
      inverse.multiplyMatrices(actor.matrix, body.matrix).invert();
      contact.copy(handle).applyMatrix4(inverse);
      eyes.forEach(e => { e.scale.y = 1 - .91 * blink; });
      for (const [i, side] of [-1, 1].entries()) {
        const swing = side * Math.sin(step) * stride;
        target.set(side * .139, .051 + Math.max(0, side * Math.cos(step)) * .142 * stride + tuck * .17,
          swing * .215 + tuck * (side < 0 ? -.14 : .06));
        legs[i](target);
        target.set(side * (.403 + .046 * stride + tuck * .095), -.377 + .09 * Math.abs(swing) + .20 * tuck, .07 - .207 * swing);
        if (side > 0) target.lerp(contact, grip);
        arms[i](target);
      }
    },
    dispose() {
      skin.dispose();
      for (const mat of [peel, stem, sole, pit, pimento, eye, glint]) mat.dispose();
      for (const geom of [sphere, egg, smile, bone]) geom.dispose();
    }
  };
}
