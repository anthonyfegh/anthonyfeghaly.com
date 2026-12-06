// From the console on the locally served site:
// const blob = await (await import('/tools/oli-atlas.js')).bakeOliPoses();
// Save the resulting WebP to assets/palace/oli-stride.webp.
import * as T from '../assets/palace/vendor/three.module.min.js';
import { makeOliEntrance } from '../assets/palace/items/oli-entrance.js';
import { oliAtlas } from '../assets/palace/items/oli-motion.js';

export async function bakeOliPoses() {
  const { columns, cell, frames, fps, halfSpan, centerY } = oliAtlas;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  const sequence = makeOliEntrance();
  try {
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-halfSpan, halfSpan, halfSpan, -halfSpan, .01, 30);
    const actor = sequence.group.getObjectByName('Oli');
    scene.add(sequence.group);
    for (const child of sequence.group.children) {
      if (child !== actor) child.traverse(mesh => mesh.layers.set(1));
    }
    const key = new T.DirectionalLight('#f0d7b4', .53);
    key.position.set(-5, 5, 4);
    scene.add(key, new T.HemisphereLight('#b7c8e8', '#886e53', .49));
    renderer.setSize(cell, cell);
    renderer.setClearColor(0, 0);
    renderer.clippingPlanes = [new T.Plane(new T.Vector3(0, 1, 0), -.034)];
    const sheet = document.createElement('canvas');
    sheet.width = columns * cell;
    sheet.height = Math.ceil(frames / columns) * cell;
    const ctx = sheet.getContext('2d'), viewer = new T.Vector3(0, 1.58, 5.5);
    sequence.play();
    for (let i = 0; i < frames; i++) {
      sequence.advance(i * 1000 / fps, true, viewer);
      const { x, y, z } = actor.position;
      camera.position.set(x + .1, y + centerY + 1.35, z + 6);
      camera.lookAt(x, y + centerY, z);
      renderer.render(scene, camera);
      ctx.drawImage(renderer.domElement, i % columns * cell, Math.floor(i / columns) * cell);
    }
    return await new Promise(resolve => sheet.toBlob(resolve, 'image/webp', .92));
  } finally {
    renderer.dispose();
    sequence.dispose();
  }
}
