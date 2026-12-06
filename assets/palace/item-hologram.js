import { Matrix4, Vector3, MathUtils } from './vendor/three.module.min.js';

const clamp = MathUtils.clamp;
const gap = 16, margin = 8;

// Project each visible mesh separately so a hidden part or an empty group
// cannot push the label away from the object.
function screenBounds(item, camera, width, height) {
  const corner = new Vector3(), transform = new Matrix4();
  const view = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  item.traverseVisible(mesh => {
    if (!mesh.isMesh || mesh.userData.inspectionDecoration || !camera.layers.test(mesh.layers)) return;
    const shape = mesh.isInstancedMesh || mesh.isSkinnedMesh ? mesh : mesh.geometry;
    if (!shape.boundingBox) shape.computeBoundingBox();
    const box = shape.boundingBox;
    if (box.isEmpty()) return;
    transform.multiplyMatrices(view, mesh.matrixWorld);
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
      corner.applyMatrix4(transform);
      if (corner.z < -1 || corner.z > 1) continue;
      const x = (1 + corner.x) * width / 2, y = (1 - corner.y) * height / 2;
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
  });
  return { left, right, top, bottom };
}

export function itemHologram(surface, canvas) {
  const label = document.createElement('div'), caption = document.createElement('span');
  label.className = 'item-hologram';
  label.setAttribute('aria-hidden', 'true');
  label.hidden = true;
  label.append(caption);
  surface.append(label);

  function hide() { label.hidden = true; }
  function show(item, camera, pointer) {
    const rect = canvas.getBoundingClientRect();
    const x0 = Math.max(0, -rect.left) + margin, x1 = Math.min(rect.width, innerWidth - rect.left) - margin;
    const y0 = Math.max(0, -rect.top) + margin, y1 = Math.min(rect.height, innerHeight - rect.top) - margin;
    const b = screenBounds(item, camera, rect.width, rect.height);
    if (x1 <= x0 || y1 <= y0 || b.left > x1 || b.right < x0 || b.top > y1 || b.bottom < y0) return hide();

    const text = item.userData.hoverLabel;
    if (caption.textContent !== text) caption.textContent = text;
    label.style.maxWidth = Math.min(220, x1 - x0) + 'px';
    label.hidden = false;
    const w = label.offsetWidth, h = label.offsetHeight;
    const middle = (b.left + b.right) / 2;
    let x = middle - w / 2, y = b.top - gap - h, side = 'above';
    if (y < y0) {
      const roomRight = x1 - b.right, roomLeft = b.left - x0;
      if (Math.max(roomLeft, roomRight) >= w + gap) {
        side = roomRight >= roomLeft ? 'right' : 'left';
        x = side === 'right' ? b.right + gap : b.left - gap - w;
        y = b.top + (b.bottom - b.top) * 0.32 - h / 2;
      } else if (b.bottom + gap + h <= y1) {
        side = 'below';
        y = b.bottom + gap;
      } else {
        // At extreme zoom the item can fill the canvas. Keep the text in the
        // visible corner farthest across from the pointer.
        side = 'corner';
        x = pointer.x - rect.left < (x0 + x1) / 2 ? x1 - w : x0;
        y = pointer.y - rect.top < (y0 + y1) / 2 ? y1 - h : y0;
      }
    }
    const host = surface.getBoundingClientRect();
    label.dataset.side = side;
    label.style.left = Math.round(rect.left - host.left - surface.clientLeft + clamp(x, x0, x1 - w)) + 'px';
    label.style.top = Math.round(rect.top - host.top - surface.clientTop + clamp(y, y0, Math.max(y0, y1 - h))) + 'px';
  }
  return { show, hide };
}
