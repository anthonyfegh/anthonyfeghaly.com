import * as T from './vendor/three.module.min.js';
import { clippedAt } from './geometry.js';
import { floorHeight, onFloor } from './walk-floor.js';
import { sites, visitPose } from './grounds-layout.js';
import { stopPose } from './postage.js';
import { modelInReach } from './item-reach.js';

const stamps = {
  mailbox: 'socials',
  olivio: 'olivio',
  'toy-chess': 'chess',
  'toy-smartpot': 'smartpot',
  forge: 'forge',
  sketchbook: 'sketchbook',
  fountain: 'fountain'
};

// A distant click is only an approach. Never run an item's action, queue
// a click for later or bypass a wall. Use the same positions as the map.
function destination(hit, eye) {
  for (let n = hit.object; n; n = n.parent) {
    const { palaceItem: id, walkTo, stop, place } = n.userData;
    if (id && modelInReach(eye, n)) return { near: true };
    if (walkTo) return { visit: walkTo };
    if (stop || stamps[id]) return { visit: stopPose(stop || stamps[id]) };
    if (id === 'cat') return { visit: { x: -1.78, z: 4.92, yaw: -0.239, pitch: -0.48, title: 'The cat' } };
    if (!place) continue;
    if (place === 'patio') {
      if (eye.z < 10.35 && Math.abs(eye.x) < 5) return;
      return { visit: { x: 0, z: 8.6, yaw: 0, pitch: 0.055, title: sites.patio.name } };
    }
    if (!id && hit.distance < 5) return;
    return { visit: { ...visitPose(place), title: sites[place].name } };
  }
}

export function walkPicker(camera, canvas, scene, room) {
  const ray = new T.Raycaster(),
    cursor = new T.Vector2(),
    normalMatrix = new T.Matrix3();
  const solid = [],
    hits = [];
  return function pick(clientX, clientY, eye) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    cursor.set((2 * (clientX - rect.left)) / rect.width - 1, 1 - (2 * (clientY - rect.top)) / rect.height);
    ray.layers.mask = camera.layers.mask;
    ray.setFromCamera(cursor, camera);
    ray.far = 60;
    solid.length = hits.length = 0;
    scene().traverseVisible((n) => {
      if (n.isMesh && camera.layers.test(n.layers)) solid.push(n);
    });
    ray.intersectObjects(solid, false, hits);
    const hit = hits.find((h) => {
      const m = Array.isArray(h.object.material)
        ? h.object.material[h.face.materialIndex]
        : h.object.material;
      return (
        m.visible &&
        (m.depthWrite || !m.colorWrite) &&
        (!m.transparent || m.opacity > 0.15) &&
        !clippedAt(m, h.point)
      );
    });
    if (!hit) return;
    const { x, y, z } = hit.point;
    // The rug is both an object and a floor. A reachable object always
    // keeps its real click, even when its visible surface lies flat.
    for (let n = hit.object; n; n = n.parent) {
      if (n.userData.palaceItem) return destination(hit, eye);
    }
    const floor = floorHeight(room(), x, z);
    if (Math.abs(y - floor) <= 0.23 && onFloor(room(), x, z)) {
      const normal = hit.face.normal
        .clone()
        .applyNormalMatrix(normalMatrix.getNormalMatrix(hit.object.matrixWorld));
      if (normal.y < 0) normal.negate();
      if (normal.y >= 0.65) return { point: hit.point, normal };
      // A low riser between two pavers still belongs to the path. Don't
      // reject the tap or paint the arrow vertically on the stone's edge.
      if (Math.abs(y - floor) < 0.095) {
        hit.point.y = Math.max(y + 0.025, floor + 0.057);
        return { point: hit.point, normal: normal.set(0, 1, 0) };
      }
    }
    if (z > 34.16 && Math.abs(x) < 4 && eye.z < 31)
      return { visit: { ...visitPose('lookout'), title: sites.lookout.name } };
    return destination(hit, eye);
  };
}
