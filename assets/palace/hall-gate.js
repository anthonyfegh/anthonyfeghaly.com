import * as T from './vendor/three.module.min.js';
import { solids, staticMesh } from './geometry.js';
import { nameplate, panel } from './room-surfaces.js';
import { tabletFace } from './interior.js';
import { gateFace, stavePhase, turnDuration } from './gate-turn.js';

// Timber and aged brass stay in the limestone arch for every destination.
// The two leaves withdraw into the wall pockets as the visitor approaches.
export function hallGate() {
  const root = new T.Group(),
    casing = solids(),
    brass = '#b59258',
    oak = '#715138',
    face = tabletFace;
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });
  const { x: cx, z, base, width: span, height } = gateFace;
  casing.box(cx, base + height + 0.3, z, 2.48, 0.65, 0.14, '#5b614f');
  for (let i = 0; i < 11; i++) {
    const u = (i - 5) * 0.198,
      y = base + height + 0.62;
    casing.rod([cx + u, y - 0.27, z + 0.084], [cx + u * 0.48, y + 0.19, z + 0.084], 0.017, brass);
  }
  casing.box(cx, 3.56, z - 0.035, 2.5, 0.51, 0.095, oak);
  for (const side of [-1, 1]) {
    casing.box(cx + side * 1.17, base + height / 2, z + 0.065, 0.11, height, 0.14, oak);
    casing.box(cx + side * 1.17, base + height / 2, z + 0.15, 0.032, height, 0.018, brass);
  }
  casing.box(cx, base + 0.022, z, 2.35, 0.04, 0.32, brass);
  // The ceramic surround, float mount and thin graphite bezel catch the sconce light.
  const tabletParts = solids();
  tabletParts.box(face.x, face.y, face.z - 0.105, 0.74, 0.94, 0.13, '#986d49');
  tabletParts.box(face.x, face.y, face.z - 0.048, 0.69, 0.89, 0.078, '#252c2a');
  tabletParts.box(face.x, face.y, face.z - 0.007, face.width, face.height, 0.008, '#c7c7ba');
  const tablet = staticMesh(tabletParts, material);
  // The idle screen belongs to the model. The real Index takes over the glass
  // when the visitor stops walking and focuses it.
  const print = new T.TextureLoader().load('/assets/palace/tablet-index.webp');
  print.colorSpace = T.SRGBColorSpace;
  const glass = new T.Mesh(
    new T.PlaneGeometry(face.width, face.height),
    new T.MeshBasicMaterial({ map: print, toneMapped: false })
  );
  glass.position.set(face.x, face.y, face.z);
  tablet.add(glass);
  tablet.userData.palaceItem = 'tablet';
  tablet.userData.reachMark = face;
  tablet.userData.itemLabel = 'Room index';
  root.add(tablet);
  const slat = solids();
  slat.box(0, 0, 0, 0.131, height - 0.1, 0.036, '#506657');
  for (const sign of [-1, 1]) slat.box(-0.056, 0, sign * 0.019, 0.009, height - 0.11, 0.004, '#86917a');
  const slatGeometry = staticMesh(slat, material).geometry;
  const pivot = new T.Object3D();
  const leaves = [-1, 1].map((side) => {
    const s = solids(),
      g = new T.Group();
    s.box(0, height / 2, -0.049, span / 2 - 0.012, height, 0.096, '#394739');
    const staves = new T.InstancedMesh(slatGeometry, material, 8);
    staves.frustumCulled = false;
    g.add(staves);
    for (const y of [0.24, 1.08, 2.02]) s.box(0, y, 0.115, 1.05, 0.043, 0.027, brass);
    const variants = {};
    for (const key of ['projects', 'skills']) {
      const art = solids();
      if (key === 'projects') {
        for (let i = 0; i < 5; i++) {
          const x = (i - 2) * 0.19;
          art.rod([x - 0.12, 1.25, 0.093], [x + 0.12, 1.8, 0.093], 0.016, '#e1ba7d');
        }
      } else {
        for (let i = 0; i < 6; i++) art.box(0, 1.25 + i * 0.112, 0.087, 0.9, 0.041, 0.045, '#9bada3');
      }
      variants[key] = staticMesh(art, material);
      variants[key].geometry.translate(0, -1.53, 0);
      variants[key].position.y = 1.53;
      g.add(variants[key]);
      variants[key].visible = false;
    }
    g.add(staticMesh(s, material));
    root.add(g);
    g.position.set(cx + (side * span) / 4, base, z);
    return { g, side, variants, staves };
  });
  const signs = {};
  for (const [key, text] of [
    ['projects', 'Projects'],
    ['skills', 'Skills']
  ]) {
    signs[key] = panel(root, nameplate(text, '#344b40', '#ffe7b0'), cx, 3.22, z + 0.13, 1.28, 0.27, 0, false);
    signs[key].visible = false;
  }
  root.add(staticMesh(casing, material));
  let turn;
  return {
    root,
    change(from, to) {
      turn = from !== to && to ? { from, to, start: performance.now() } : null;
    },
    get moving() {
      return Boolean(turn);
    },
    update(t, key, time = performance.now()) {
      // Fold the old relief into the wood before the new metalwork unfolds.
      // The nameplate flips on the same beat, like a mechanical destination board.
      const progress = turn ? T.MathUtils.clamp((time - turn.start) / turnDuration, 0, 1) : 1;
      if (turn && (turn.to !== key || progress === 1)) turn = null;
      function faceAt(phase) {
        const p = T.MathUtils.smootherstep(progress, phase, 1);
        const angle = p < 0.5 ? p * Math.PI : (p - 1) * Math.PI;
        return { id: turn && p < 0.5 ? turn.from : key, angle };
      }
      const open = key ? T.MathUtils.smootherstep(t, 0.7, 0.9) : 0;
      for (const { g, side, variants, staves } of leaves) {
        g.position.x = cx + side * (span / 4 + open * 1.26);
        for (let i = 0; i < 8; i++) {
          pivot.position.set((i - 3.5) * 0.136, height / 2, 0.029);
          const phase = stavePhase(progress, i + (side > 0 ? 8 : 0));
          // Return the painted front to rest after one half-turn.
          pivot.rotation.y = Math.PI * (phase < 0.5 ? phase : phase - 1);
          pivot.updateMatrix();
          staves.setMatrixAt(i, pivot.matrix);
        }
        staves.instanceMatrix.needsUpdate = true;
        const relief = faceAt(side < 0 ? 0 : 0.1);
        for (const [id, mesh] of Object.entries(variants)) {
          mesh.visible = id === relief.id;
          mesh.rotation.x = relief.angle;
          mesh.position.z = 0.12 * Math.sin(Math.abs(relief.angle));
        }
      }
      const plate = faceAt(0.18);
      for (const [id, sign] of Object.entries(signs)) {
        sign.visible = id === plate.id;
        sign.rotation.x = plate.angle;
      }
    }
  };
}
