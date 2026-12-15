import { clippedAt } from '../assets/palace/geometry.js';
// Injected by tools/entrance.py into the standalone HTML only.
import { Raycaster, Vector2 } from '../assets/palace/vendor/three.module.min.js';
import styles from './preview-location.css';

let readLiveView;
function registerView(read) { readLiveView = read; }
export { registerView as 'import.meta.palaceReview' };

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
    if (clippedAt(mat, hit.point)) continue;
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
root.addEventListener('contextmenu', event => {
  const track = root.querySelector('.walk-track:not([hidden])');
  if (!track || document.documentElement.dataset.experience !== 'palace' || root.dataset.phase !== 'ready' || event.target.closest('.grounds-map') ||
      document.querySelector('dialog[open], .mode-curtain')) return;
  const bounds = root.querySelector('.palace-stage').getBoundingClientRect();
  const live = !root.classList.contains('still');
  const view = live ? readLiveView?.() : null;
  if (live && !view) return;
  const x = (event.clientX - bounds.left) / bounds.width, y = (event.clientY - bounds.top) / bounds.height;
  if (x < 0 || y < 0 || x > 1 || y > 1) return;
  event.preventDefault();
  ++sequence; const room = root.dataset.view;
  const uv = new Vector2(2 * x - 1, 1 - 2 * y);
  const hit = view && surfaceAt(view, uv);

  const screen = number(x * 100, 2) + '%, ' + number(y * 100, 2) + '%';
  const xyz = hit?.point.toArray().map(value => number(value));
  const fields = ['Palace pin', 'room=' + room];
  if (xyz) fields.push('xyz=(' + xyz.join(', ') + ')');
  if (hit?.item) fields.push('item=' + hit.item);
  fields.push('screen=(' + screen + ')', 'viewport=' + Math.round(bounds.width) + 'x' + Math.round(bounds.height));
  if (!live) fields.push('view=still');
  field.value = fields.join(' | ');
  field.hidden = true;
  status.textContent = hit ? 'World coordinates' : 'Screen reference';
  title.textContent = root.getAttribute('aria-label') || room;
  values.textContent = xyz ? ['X', 'Y', 'Z'].map((axis, i) => axis + ' ' + xyz[i]).join('   ') : screen;
  if (panel.hidden) returnFocus = document.activeElement;
  anchorX = event.clientX; anchorY = event.clientY;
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

// Shift+I auditions either pill again in the exported preview only. Apply
// the shortcut to the same-origin catalog sheet when it has keyboard focus.
function replayOpening(event) {
  if (!event.shiftKey || event.metaKey || event.altKey || event.ctrlKey ||
      event.key.toLowerCase() !== 'i' || event.repeat ||
      event.target?.closest?.('textarea,input,select,[contenteditable=true]')) return;
  event.preventDefault();
  event.stopPropagation();
  location.hash = 'replay-intro';
}
window.addEventListener('keydown', replayOpening, true);
document.getElementById('catalog-reader')?.addEventListener('load', event => {
  if (event.target.tagName === 'IFRAME') {
    event.target.contentWindow.addEventListener('keydown', replayOpening, true);
  }
}, true);
