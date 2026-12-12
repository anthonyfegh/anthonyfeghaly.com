// Distance from the visitor's eye to the nearest point of the item's volume.
// Long objects such as the patio runner can be reached from either end.
import { Box3, Vector3 } from './vendor/three.module.min.js';

export const reachDistance = 3.55;
export function withinReach(eye, mark) {
  const x = eye.x - mark.x,
    z = eye.z - mark.z;
  const cos = Math.cos(mark.yaw || 0),
    sin = Math.sin(mark.yaw || 0);
  const dx = Math.max(0, Math.abs(x * cos - z * sin) - mark.width / 2);
  const dy = Math.max(0, Math.abs(eye.y - mark.y) - mark.height / 2);
  const dz = Math.max(0, Math.abs(x * sin + z * cos) - (mark.depth || 0) / 2);
  return dx * dx + dy * dy + dz * dz <= reachDistance * reachDistance;
}

const bounds = new Box3(),
  part = new Box3(),
  nearest = new Vector3();
function visibleBounds(item) {
  bounds.makeEmpty();
  (item.reachGeometry || item).traverseVisible((mesh) => {
    if (!mesh.isMesh || mesh.userData.inspectionDecoration) return;
    const shape = mesh.isInstancedMesh || mesh.isSkinnedMesh ? mesh : mesh.geometry;
    if (!shape.boundingBox) shape.computeBoundingBox();
    bounds.union(part.copy(shape.boundingBox).applyMatrix4(mesh.matrixWorld));
  });
  return bounds;
}

export function itemCenter(item, result) {
  const mark = item.userData.reachMark;
  // Moving exhibits need headroom for the full range of their motion, even
  // before they are triggered. Their physical reach stays at the base.
  return mark
    ? result.set(mark.x, item.userData.focusY ?? mark.y, mark.z)
    : visibleBounds(item).getCenter(result);
}

export function modelInReach(eye, item) {
  // An attached control can be operated from the same spot as its parent
  // (e.g. either reel selector while standing in front of the screen).
  const shared = item.reachGeometry?.userData.reachMark;
  if (shared && withinReach(eye, shared)) return true;
  if (item.userData.reachMark) return withinReach(eye, item.userData.reachMark);
  const box = visibleBounds(item);
  return (
    !box.isEmpty() && box.clampPoint(eye, nearest).distanceToSquared(eye) <= reachDistance * reachDistance
  );
}
