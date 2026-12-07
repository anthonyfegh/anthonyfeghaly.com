import * as T from '../assets/palace/vendor/three.module.min.js';
import { items, buildItem } from '../assets/palace/items/index.js';
import { oliCameraLock, oliCameraTake } from '../assets/palace/oli-camera.js';
import { doors } from './doors.js';
import { itemInteraction } from '../assets/palace/item-interaction.js';
import { itemInspection } from '../assets/palace/item-inspect.js';
import { turnToItem } from '../assets/palace/item-focus.js';

const $ = selector => document.querySelector(selector);
const stage = $('.stage'), picker = $('#item-picker'), turn = $('.turn');
const still = $('.static-frame'), help = $('#gesture-help');
const doorPlay = $('.door-play'), doorPosition = $('#door-position');
const collection = [...items, ...doors];
const standardViews = [
  { label: '¾ view', yaw: 0.52, pitch: 0.16 },
  { label: 'Front', yaw: 0, pitch: 0 },
  { label: 'Side', yaw: Math.PI / 2, pitch: 0 },
  { label: 'Back', yaw: Math.PI, pitch: 0 }
];
const scene = new T.Scene(), camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 30);
const subject = new T.Group();
const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
const sky = new T.HemisphereLight('#fff8e6', '#b7c2b5', 1.65);
scene.add(subject, sky);
const key = new T.DirectionalLight('#fff3da', 2.15);
key.position.set(-2.8, 5, 3.9);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.1, far: 14 });
key.shadow.normalBias = 0.007;
scene.add(key);
const fill = new T.DirectionalLight('#d4e4ee', 0.65);
fill.position.set(3, 2, -2);
scene.add(fill);

const floor = new T.Group();
const shadow = new T.Mesh(new T.PlaneGeometry(20, 20), new T.ShadowMaterial({ color: '#59634f', opacity: 0.23 }));
shadow.rotation.x = -Math.PI / 2;
shadow.receiveShadow = true;
floor.add(shadow);
const grid = new T.GridHelper(12, 48, '#7b8c75', '#8e9b88');
grid.material.transparent = true;
grid.material.opacity = 0.15;
grid.material.depthWrite = false;
grid.position.y = -0.003;
floor.add(grid);
scene.add(floor);

const canvas = document.createElement('canvas');
canvas.setAttribute('aria-hidden', 'true');
let renderer, interactive = false;
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  stage.append(canvas);
  interactive = true;
} catch {
  // The saved camera views also work on machines without a WebGL context.
}

let views = standardViews, framing = standardViews[0], maxZoom = 2.8;
let item, model, targetY = 1, yaw, pitch, zoom = 1, view = 0;
let spinning = false, previousTime = null, frame = 0;
let opening = 0, travel = null;
let thumbnails = [], oliTake = null;
const oliLock = oliCameraLock(document.body);
function stopOli() {
  if (!oliTake) return;
  oliTake = null;
  model.resetEntrance();
  oliLock.close();
}
const calm = matchMedia('(prefers-reduced-motion: reduce)');
calm.addEventListener('change', schedule);
const inspection = renderer && itemInspection(canvas, camera, schedule);
const orbitCenter = new T.Vector3(), viewer = new T.Vector3();
let focusTurn = null;
const focusEye = new T.Vector3();
const interaction = renderer && itemInteraction({
  surface: stage, renderer, scene, camera, redraw: schedule,
  // In an orthographic review the frustum zoom represents walking closer.
  itemRoot: () => subject,
  viewpoint: () => viewer.copy(camera.position).sub(orbitCenter).multiplyScalar(.72 / zoom).add(orbitCenter),
  focus(point, start) {
    const previous = { yaw, pitch, framing, view, spinning };
    focusEye.copy(camera.position);
    focusTurn = turnToItem(point, -yaw, -pitch, calm.matches, start);
    framing = { ...framing };
    spinning = false;
    view = null;
    sync();
    schedule();
    return () => {
      focusTurn = null;
      ({ yaw, pitch, framing, view, spinning } = previous);
      previousTime = null;
      sync();
      schedule();
    };
  },
  activate(object, trigger) {
    focusTurn = null;
    if (model.setOpening) toggleDoor();
    else inspection.open(object, trigger);
  },
  enabled: () => interactive && !inspection.active && !oliTake
});
const clamp = T.MathUtils.clamp;
const buttons = views.map(({ label }, i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'angle';
  const thumb = document.createElement('span');
  thumb.className = 'thumb';
  thumb.setAttribute('aria-hidden', 'true');
  button.append(thumb, label);
  button.onclick = () => setView(i);
  $('.contact-sheet').append(button);
  return button;
});

function aim(angle, elevation, aspect, scale, preset = framing) {
  const x = preset.focusX ?? 0, z = preset.focusZ ?? 0;
  const fit = preset.fitWidth ? preset.zoom : 0;
  // The normalized model fits inside a unit sphere. Leave room for its
  // silhouette on a square contact sheet while allowing manual zoom beyond it.
  const half = Math.max(1.13 / Math.min(1, aspect), 1.06 * fit / aspect) / scale;
  Object.assign(camera, { left: -half * aspect, right: half * aspect, top: half, bottom: -half });
  camera.updateProjectionMatrix();
  const reach = 5 * Math.cos(elevation);
  const y = preset.focusY ?? targetY;
  camera.position.set(x + reach * Math.sin(angle), y + 5 * Math.sin(elevation), z + reach * Math.cos(angle));
  camera.lookAt(orbitCenter.set(x, y, z));
  floor.visible = camera.position.y > 0.05;
}

function schedule() {
  if (interactive && !frame && !document.hidden) frame = requestAnimationFrame(draw);
}
function draw(time) {
  frame = 0;
  if (!interactive || document.hidden) return;
  if (spinning && previousTime !== null) yaw += Math.min(80, time - previousTime) * 0.00042;
  previousTime = spinning ? time : null;
  if (travel) {
    const fraction = calm.matches ? 1 : Math.min(1, (time - travel.start) / travel.duration);
    setOpening(T.MathUtils.lerp(travel.from, travel.to, fraction));
    if (fraction === 1) travel = null;
    doorLabel();
  }
  if (focusTurn) {
    const next = focusTurn(focusEye, time);
    yaw = -next.yaw;
    pitch = -next.pitch;
    // Keep the eye still as the orbit's pivot moves onto the new line of sight.
    const reach = 5 * Math.cos(pitch);
    framing.focusX = focusEye.x - reach * Math.sin(yaw);
    framing.focusY = focusEye.y - 5 * Math.sin(pitch);
    framing.focusZ = focusEye.z - reach * Math.cos(yaw);
    if (next.done) focusTurn = null;
  }
  aim(yaw, pitch, stage.clientWidth / stage.clientHeight, zoom);
  camera.updateMatrixWorld();
  if (oliTake && !oliTake(camera, time)) stopOli();
  const animating = model.advance?.(time, !calm.matches, camera.position);
  renderer.render(scene, inspection.frame(time));
  interaction.draw(time);
  if (focusTurn || oliTake || spinning || animating || inspection.moving || travel) schedule();
}
function setOpening(value) {
  opening = value;
  model.setOpening(value);
  renderer.shadowMap.needsUpdate = true;
  const percent = Math.round(value * 100);
  doorPosition.value = String(percent);
  doorPosition.setAttribute('aria-valuetext', percent + '% open');
}
function doorLabel() {
  const closingNext = travel ? travel.to === 1 : opening >= .995;
  doorPlay.textContent = closingNext ? 'Close door' : 'Open door';
}
function toggleDoor() {
  if (!interactive || !model.setOpening) return;
  const to = travel ? 1 - travel.to : opening >= .995 ? 0 : 1;
  travel = { from: opening, to, start: performance.now(), duration: Math.max(1, item.duration * Math.abs(to - opening)) };
  view = null;
  doorLabel();
  sync();
  schedule();
}
doorPlay.onclick = toggleDoor;
$('.oli-play').onclick = () => {
  inspection.reset();
  setView(0);
  pitch = .29;
  zoom = 2.45;
  view = null;
  interaction.reset();
  oliTake = oliCameraTake(model);
  oliLock.showModal();
  sync();
  schedule();
};
doorPosition.oninput = () => {
  travel = null;
  view = null;
  setOpening(Number(doorPosition.value) / 100);
  doorLabel();
  sync();
  schedule();
};
function resize() {
  if (!interactive || !stage.clientHeight || !stage.clientWidth) return;
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  schedule();
}

function previewViews() {
  // All thumbnails come from this same model, lighting setup and camera.
  renderer.setPixelRatio(1);
  renderer.setSize(256, 256, false);
  thumbnails = views.map(v => {
    if (model.setOpening) {
      model.setOpening(v.opening);
      renderer.shadowMap.needsUpdate = true;
    }
    aim(v.yaw, v.pitch, 1, v.zoom ?? 1, v);
    renderer.render(scene, camera);
    return canvas.toDataURL('image/webp');
  });
  if (model.setOpening) setOpening(opening);
  resize();
}

function picture(el, i) {
  if (thumbnails[i]) {
    el.style.backgroundImage = 'url("' + thumbnails[i] + '")';
    el.style.backgroundSize = 'contain';
    el.style.backgroundPosition = 'center';
  } else if (item.sheet) {
    el.style.backgroundImage = 'url("' + item.sheet + '")';
    el.style.backgroundSize = '400% 100%';
    el.style.backgroundPosition = (i * 100 / 3) + '% center';
  } else {
    el.style.removeProperty('background-image');
  }
  el.style.backgroundRepeat = 'no-repeat';
}
function sync() {
  turn.setAttribute('aria-pressed', String(spinning));
  $('.scale').textContent = Math.round(100 * zoom) + '%';
  $('.less').disabled = !interactive || zoom <= 0.65;
  $('.more').disabled = !interactive || zoom >= maxZoom;
  turn.disabled = !interactive;
  for (const [i, button] of buttons.entries()) {
    button.setAttribute('aria-pressed', String(view === i));
    button.disabled = !interactive && !thumbnails[i] && !item.sheet;
  }
  if (!interactive) picture(still, view ?? 0);
}
function setView(i) {
  focusTurn = null;
  travel = null;
  view = i;
  yaw = views[i].yaw;
  pitch = views[i].pitch;
  framing = views[i];
  if (model.setOpening && interactive) {
    setOpening(framing.opening);
    doorLabel();
  }
  if (views[i].zoom) zoom = views[i].zoom;
  spinning = false;
  previousTime = null;
  sync();
  schedule();
}
function setZoom(value) {
  focusTurn = null;
  zoom = clamp(value, 0.65, maxZoom);
  sync();
  schedule();
}
function orbit(dx, dy) {
  focusTurn = null;
  view = null;
  spinning = false;
  previousTime = null;
  yaw -= dx;
  pitch = clamp(pitch + dy, -1.48, 1.48);
  sync();
  schedule();
}

function selectItem(next) {
  if (item === next) return;
  stopOli();
  const compare = model?.setOpening && doors.includes(next)
    ? { opening, view, yaw, pitch, zoom, framing } : null;
  inspection?.reset();
  interaction?.reset();
  if (model) {
    subject.remove(model);
    model.dispose?.();
    model.traverse(node => { if (node.isMesh) node.geometry.dispose(); });
  }
  item = next;
  travel = null;
  opening = compare?.opening ?? 0;
  const doorStudy = doors.includes(next);
  document.body.classList.toggle('door-study', doorStudy);
  sky.color.set(doorStudy ? '#b9c9e6' : '#fff8e6');
  sky.intensity = doorStudy ? .90 : 1.65;
  key.color.set(doorStudy ? '#ffe0b1' : '#fff3da');
  key.intensity = doorStudy ? 1.92 : 2.15;
  fill.color.set(doorStudy ? '#b2c7ee' : '#d4e4ee');
  views = item.views ?? standardViews;
  maxZoom = Math.max(2.8, ...views.map(v => v.zoom ?? 1));
  for (const [i, button] of buttons.entries()) button.lastChild.textContent = views[i].label;
  picker.value = item.id;
  document.title = item.name + ' · Item showroom';
  $('#item-name').textContent = item.name;
  $('.room').textContent = item.room;
  $('.description').textContent = item.description || '';
  $('.palette').hidden = !item.palette?.length;
  const list = $('.palette ul');
  list.replaceChildren();
  for (const [name, color] of item.palette || []) {
    const row = document.createElement('li'), swatch = document.createElement('span');
    swatch.className = 'swatch';
    swatch.style.backgroundColor = color;
    row.title = color;
    row.append(swatch, name);
    list.append(row);
  }
  model = buildItem(item, material);
  // Frame the cloth itself even when Oli is running in from offstage.
  const bounds = new T.Box3().setFromObject(model.getObjectByName('Woven runner') || model);
  const center = bounds.getCenter(new T.Vector3()), size = bounds.getSize(new T.Vector3());
  const scale = 2 / (size.length() || 1);
  model.position.sub(new T.Vector3(center.x, bounds.min.y, center.z));
  subject.scale.setScalar(scale);
  subject.add(model);
  targetY = size.y * scale * 0.47;
  thumbnails = [];
  if (interactive) {
    renderer.shadowMap.needsUpdate = true;
    previewViews();
  }
  for (const [i, button] of buttons.entries()) picture(button.firstElementChild, i);
  zoom = 1;
  setView(0);
  if (interactive && compare) {
    ({ view, yaw, pitch, zoom, framing } = compare);
    setOpening(compare.opening);
    doorLabel();
  }
  displayMode();
}

function displayMode() {
  canvas.hidden = !interactive;
  still.hidden = interactive;
  stage.classList.toggle('static', !interactive);
  stage.tabIndex = interactive ? 0 : -1;
  stage.setAttribute('aria-label', interactive ? 'Rotate ' + item.name : item.name + ' camera views');
  stage.setAttribute('aria-describedby', interactive ? 'gesture-help keyboard-help' : 'gesture-help');
  help.textContent = interactive ? 'Drag to rotate. Scroll or pinch to zoom.'
    : item.sheet || thumbnails.length ? 'Choose a saved camera view.' : 'Enable WebGL to inspect this model.';
  if (interactive && matchMedia('(any-hover:hover) and (any-pointer:fine)').matches)
    help.textContent = model.spinBy ? 'Drag the globe to spin. Drag the background to orbit. Zoom within reach to inspect.'
      : 'Scroll closer until the outline appears. Hover to focus. Click to inspect.';
  $('.zoom').hidden = !interactive;
  turn.hidden = !interactive;
  $('.reset').hidden = !interactive;
  $('.tools').hidden = !interactive;
  $('.oli-play').hidden = !interactive || !model.poseEntrance;
  $('.door-motion').hidden = !interactive || !model.setOpening;
  if (interactive && model.setOpening) help.textContent = 'Open the door or scrub its opening. Drag to rotate.';
  sync();
}
canvas.addEventListener('webglcontextlost', e => {
  e.preventDefault();
  interactive = false;
  stopOli();
  inspection?.reset();
  interaction?.reset();
  spinning = false;
  setView(view ?? 0);
  displayMode();
});
canvas.addEventListener('webglcontextrestored', () => {
  interactive = true;
  renderer.shadowMap.needsUpdate = true;
  previewViews();
  for (const [i, button] of buttons.entries()) picture(button.firstElementChild, i);
  displayMode();
});
turn.onclick = () => {
  focusTurn = null;
  spinning = !spinning;
  if (spinning) view = null;
  previousTime = null;
  sync();
  schedule();
};
$('.less').onclick = () => setZoom(zoom / 1.2);
$('.more').onclick = () => setZoom(zoom * 1.2);
$('.reset').onclick = () => { zoom = 1; setView(0); };

const pointers = new Map();
function separation() {
  const [a, b] = pointers.values();
  return Math.hypot(a.x - b.x, a.y - b.y);
}
stage.addEventListener('pointerdown', e => {
  focusTurn = null;
  if (!interactive || e.button !== 0 || pointers.size >= 2 || interaction.ownsDrag(e.pointerId)) return;
  stage.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  spinning = false;
  sync();
});
stage.addEventListener('pointermove', e => {
  const last = pointers.get(e.pointerId);
  if (!last || !interactive) return;
  if (e.pointerType === 'mouse' && !last.dragging && Math.hypot(e.clientX - last.x, e.clientY - last.y) <= 5) return;
  const before = pointers.size === 2 ? separation() : 0;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, dragging: true });
  if (pointers.size === 2) {
    if (before > 0) setZoom(zoom * separation() / before);
  } else {
    orbit((e.clientX - last.x) * 0.009, (e.clientY - last.y) * 0.009);
  }
});
stage.addEventListener('lostpointercapture', e => pointers.delete(e.pointerId));
stage.addEventListener('wheel', e => {
  if (!interactive) return;
  e.preventDefault();
  const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? stage.clientHeight : 1;
  setZoom(zoom * Math.exp(-e.deltaY * unit * 0.0015));
}, { passive: false });
stage.addEventListener('keydown', e => {
  if (!interactive) return;
  switch (e.key) {
    case 'Enter':
      if (e.repeat || !interaction.inReach(model)) return;
      focusTurn = null;
      if (model.setOpening) { toggleDoor(); break; }
      spinning = false;
      sync();
      interaction.reset();
      inspection.open(model, stage);
      break;
    case 'ArrowLeft': orbit(0.13, 0); break;
    case 'ArrowRight': orbit(-0.13, 0); break;
    case 'ArrowUp': orbit(0, 0.11); break;
    case 'ArrowDown': orbit(0, -0.11); break;
    case '+': case '=': setZoom(zoom * 1.2); break;
    case '-': setZoom(zoom / 1.2); break;
    case 'Home': zoom = 1; setView(0); break;
    default: return;
  }
  e.preventDefault();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stopOli(); previousTime = null; schedule(); });
new ResizeObserver(resize).observe(stage);
for (const [label, entries] of [['Items', items], ['Door studies', doors]]) {
  const group = document.createElement('optgroup');
  group.label = label;
  for (const entry of entries) group.append(new Option(entry.name, entry.id));
  picker.append(group);
}
function fromHash() {
  selectItem(collection.find(entry => entry.id === (location.hash.slice(1) || document.body.dataset.startItem)) || items[0]);
}
picker.onchange = () => { location.hash = picker.value; };
window.addEventListener('hashchange', fromHash);
fromHash();
