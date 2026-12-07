import { buildHouseRoom, houseRoomPose, isHouseRoom } from '../assets/palace/house-rooms.js';
// Injected by tools/entrance.py into the standalone HTML only.
import { Group, PerspectiveCamera, Raycaster, Vector2 } from '../assets/palace/vendor/three.module.min.js';
import { aimGardenCamera, gardenPose, patioWalkLastFrame } from '../assets/palace/garden-path.js';
import { walkPose, tabletStop } from '../assets/palace/interior.js';
import { positionAtScroll } from '../assets/palace/room-walk.js';
import styles from './preview-location.css';

let readLiveView;
function registerView(read) { readLiveView = read; }
export { registerView as 'import.meta.palaceReview' };

const filmGeometry = {};
async function filmedView(room, film, uv, bounds) {
  if (!film || film.hidden || film.seeking || film.readyState < 2 || !Number.isFinite(film.duration)) return null;
  const width = film.videoWidth, height = film.videoHeight;
  // The patio film has an additional camera move after the last reviewable pin.
  const last = Math.round(film.duration * 30) - 1;
  if (!width || !height || last < 1) return null;
  // The walker seeks to frame centers. Once seeking ends this also works in a
  // paused WebKit video whose frame callback still describes the previous seek.
  const frame = Math.min(last, Math.floor(film.currentTime * 30));
  const filmSpan=room==='bedroom' && film.dataset.destination==='neutral'?tabletStop:1;
  const walk = room === 'patio' ? Math.min(1, frame / patioWalkLastFrame) : frame / last * filmSpan;
  const camera = new PerspectiveCamera(36, width / height, .045, 260);
  const porch = Math.max(0, frame - patioWalkLastFrame) / Math.max(1, last - patioWalkLastFrame);
  const pose = isHouseRoom(room) ? houseRoomPose(room, walk, width / height) : room === 'patio' ? gardenPose(walk, width / height, porch) : walkPose(walk, width / height);
  aimGardenCamera(camera, pose, width, height);
  // Undo the centered object-fit: cover crop before casting through the recorded frame.
  const scale = Math.max(bounds.width / width, bounds.height / height);
  uv.x *= bounds.width / (scale * width);
  uv.y *= bounds.height / (scale * height);
  if (isHouseRoom(room)) filmGeometry[room] ??= buildHouseRoom(room);
  else if (!filmGeometry.patio) {
    const { buildPalaceGeometry } = await import('../assets/palace/world.js');
    const { exterior, interior, setting, gate } = buildPalaceGeometry();
    Object.assign(filmGeometry, { patio: new Group().add(exterior, setting.group), bedroom: interior, gate });
  }
  if (room === 'bedroom') filmGeometry.gate.update(walk, film.dataset.destination);
  return { scene: filmGeometry[room], camera, walk, frame };
}

function surfaceAt({ scene, camera }, uv) {
  const ray = new Raycaster();
  ray.setFromCamera(uv, camera);
  ray.near = camera.near;
  ray.far = camera.far;
  const solids = [];
  scene.updateMatrixWorld(true);
  scene.traverseVisible(node => {
    if (node.isMesh && camera.layers.test(node.layers)) solids.push(node);
  });
  // Sky, glow cones and transparent shadows have no solid surface to place an item on.
  for (const hit of ray.intersectObjects(solids, false)) {
    const mat = Array.isArray(hit.object.material) ? hit.object.material[hit.face.materialIndex] : hit.object.material;
    if (!mat.visible || !mat.depthWrite || (mat.transparent && mat.opacity === 0)) continue;
    if (mat.clippingPlanes?.some(plane => plane.distanceToPoint(hit.point) < 0)) continue;
    let item;
    for (let node = hit.object; node; node = node.parent) {
      if (node.userData.palaceItem) { item = node.userData.palaceItem; break; }
    }
    return { point: hit.point, item };
  }
  return null;
}

const root = document.getElementById('palace');
const style = document.createElement('style');
style.textContent = styles;
document.head.append(style);
const panel = document.createElement('section');
panel.className = 'review-location';
panel.setAttribute('aria-label', 'Location pin');
panel.innerHTML = `<header><strong></strong><button type="button" class="pin-close" aria-label="Close location pin">×</button></header>
  <div class="pin-values"></div><footer><span role="status"></span><button type="button" class="pin-copy">Copy location</button></footer>
  <textarea aria-label="Location to copy" rows="3" readonly hidden></textarea>`;
const dot = document.createElement('i');
dot.className = 'review-pin-dot';
dot.setAttribute('aria-hidden', 'true');
panel.hidden = dot.hidden = true;
document.body.append(dot, panel);
const title = panel.querySelector('strong'), values = panel.querySelector('.pin-values');
const status = panel.querySelector('[role=status]'), copy = panel.querySelector('.pin-copy');
const field = panel.querySelector('textarea');
let sequence = 0, returnFocus;
function dismiss(restore = false) {
  sequence++;
  const wasOpen = !panel.hidden;
  panel.hidden = dot.hidden = true;
  if (restore && wasOpen && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
}
panel.querySelector('.pin-close').onclick = () => dismiss(true);
copy.onclick = async () => {
  const current = sequence;
  try {
    await navigator.clipboard.writeText(field.value);
    if (current === sequence) status.textContent = 'Copied';
    return;
  } catch { /* Local file previews can deny clipboard access. */ }
  if (current !== sequence) return;
  field.hidden = false;
  field.focus();
  field.select();
  let copied = false;
  try { copied = document.execCommand('copy'); } catch { /* Leave the text selected. */ }
  if (copied) {
    field.hidden = true;
    copy.focus();
    status.textContent = 'Copied';
  } else {
    status.textContent = 'Copy the selected text';
  }
  positionPanel();
};

let anchorX, anchorY;
function positionPanel() {
  const pad = 10, gap = 14;
  const { width, height } = panel.getBoundingClientRect();
  const x = anchorX + gap + width <= innerWidth ? anchorX + gap : anchorX - gap - width;
  const y = anchorY + gap + height <= innerHeight ? anchorY + gap : anchorY - gap - height;
  panel.style.left = Math.max(pad, Math.min(x, innerWidth - width - pad)) + 'px';
  panel.style.top = Math.max(pad, Math.min(y, innerHeight - height - pad)) + 'px';
}
function number(value, digits = 3) { return String(Number(value.toFixed(digits))); }
root.addEventListener('contextmenu', async event => {
  const track = root.querySelector('.walk-track:not([hidden])');
  if (!track || document.documentElement.dataset.experience !== 'palace' || root.dataset.phase !== 'ready' || root.hasAttribute('data-tablet-focus') ||
      document.querySelector('dialog[open], .mode-curtain')) return;
  const bounds = root.querySelector('.palace-stage').getBoundingClientRect();
  const live = !root.classList.contains('still');
  let view = live ? readLiveView?.() : null;
  if (live && !view) return;
  const spot = view?.pointerAt?.(event) ?? { x:event.clientX, y:event.clientY };
  const x = (spot.x - bounds.left) / bounds.width, y = (spot.y - bounds.top) / bounds.height;
  if (x < 0 || y < 0 || x > 1 || y > 1) return;
  event.preventDefault();
  const token = ++sequence, room = root.dataset.view;
  const uv = new Vector2(2 * x - 1, 1 - 2 * y);
  if (!live) view = await filmedView(room, root.querySelector('.walk-film'), uv, bounds);
  if (token !== sequence) return;
  const hit = view && surfaceAt(view, uv);
  const walk = view?.walk ?? positionAtScroll(room, track);
  const screen = number(x * 100, 2) + '%, ' + number(y * 100, 2) + '%';
  const xyz = hit?.point.toArray().map(value => number(value));
  const fields = ['Palace pin', 'room=' + room];
  if (xyz) fields.push('xyz=(' + xyz.join(', ') + ')');
  if (hit?.item) fields.push('item=' + hit.item);
  fields.push('walk=' + number(walk, 5), 'screen=(' + screen + ')', 'viewport=' + Math.round(bounds.width) + 'x' + Math.round(bounds.height));
  if (!live) fields.push(view ? 'filmFrame=' + view.frame : 'view=still');
  field.value = fields.join(' | ');
  field.hidden = true;
  status.textContent = hit ? 'World coordinates' : 'Screen reference';
  title.textContent = root.getAttribute('aria-label') || room;
  values.textContent = xyz ? ['X', 'Y', 'Z'].map((axis, i) => axis + ' ' + xyz[i]).join('   ') : screen;
  if (panel.hidden) returnFocus = document.activeElement;
  anchorX = spot.x; anchorY = spot.y;
  dot.style.left = anchorX + 'px'; dot.style.top = anchorY + 'px';
  panel.hidden = dot.hidden = false;
  positionPanel();
  copy.focus({ preventScroll: true });
});
window.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || panel.hidden) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  dismiss(true);
}, true);
document.addEventListener('pointerdown', event => {
  if (!panel.hidden && !panel.contains(event.target) && event.button !== 2) dismiss();
}, true);
document.addEventListener('scroll', event => { if (event.target.matches?.('.walk-track')) dismiss(); }, true);
window.addEventListener('resize', () => dismiss());
window.addEventListener('popstate', () => dismiss());
new MutationObserver(() => dismiss()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-experience'] });
