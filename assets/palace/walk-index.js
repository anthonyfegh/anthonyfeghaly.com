import { houseRooms, isHouseRoom } from './house-rooms.js';
import { dissolvePattern } from './mode-transition.js';

// Distances past the porch are measured in viewport heights. The middle of
// the fully printed page is a comfortable place to stop or return to.
export const selectorStop = 1.28;
export const roomRevealStart = 1.56;
export const roomRevealEnd = 2.32;
export const roomWalkLength = 4800;
export const porchScreens = 1.75;

// A small atlas lets the compositor mask the live page without copying a
// video frame or re-running a filter on every scroll. Both directions sample
// the same 121 ink levels, including in file previews on WebKit.
function inkMask(sheet) {
  const side = 11, last = side * side - 1;
  let size, atlas, generation = 0, masked = false, crossing = false, frame = -1;
  function prepare(width, height) {
    const token = ++generation;
    const scale = Math.min(1, 600 / Math.max(width, height));
    const { starts, columns, rows, firstChange, lastChange } = dissolvePattern(width * scale, height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = columns * side;
    canvas.height = rows * side;
    const ctx = canvas.getContext('2d'), tile = ctx.createImageData(columns, rows);
    tile.data.fill(255);
    for (let k = 0; k <= last; k++) {
      const t = firstChange + k / last * (lastChange - firstChange);
      for (let i = 0; i < starts.length; i++) tile.data[i * 4 + 3] = 255 * (t - starts[i]) / .075;
      ctx.putImageData(tile, (k % side) * columns, Math.floor(k / side) * rows);
    }
    canvas.toBlob(async blob => {
      if (!blob || token !== generation) return;
      const url = URL.createObjectURL(blob), image = new Image();
      image.src = url;
      try { await image.decode(); } catch { URL.revokeObjectURL(url); return; }
      if (token !== generation) { URL.revokeObjectURL(url); return; }
      if (atlas) URL.revokeObjectURL(atlas);
      atlas = url;
      if (masked) sheet.style.maskImage = 'url("' + atlas + '")';
    });
  }
  sheet.style.maskSize = side * 100 + '% ' + side * 100 + '%';
  return (progress, width, height, calm) => {
    if (!calm && width > 1 && height > 1 && size !== width + ':' + height) {
      size = width + ':' + height;
      prepare(width, height);
    }
    const partial = progress > 0 && progress < 1;
    if (!partial || !crossing || calm) {
      masked = partial && !!atlas && !calm;
      sheet.style.maskImage = masked ? 'url("' + atlas + '")' : '';
      frame = -1;
    }
    crossing = partial;
    sheet.style.opacity = partial && !masked ? progress : '';
    if (masked) {
      const k = Math.round(progress * last);
      if (frame !== k) {
        frame = k;
        sheet.style.maskPosition = (k % side) * 100 / (side - 1) + '% ' +
          Math.floor(k / side) * 100 / (side - 1) + '%';
      }
    }
  };
}

export function walkIndex(overlay, onPick) {
  const sheet = document.createElement('section');
  sheet.className = 'walk-index';
  sheet.hidden = sheet.inert = true;
  sheet.innerHTML = '<div class="room-directory"><h2>Index</h2><fieldset><legend class="palace-sr">Choose a room</legend></fieldset></div>';
  const list = sheet.querySelector('fieldset');
  const hint = document.createElement('p');
  hint.className = 'walk-hint';
  hint.textContent = 'Scroll down';
  sheet.append(hint);
  for (const [id, room] of Object.entries(houseRooms)) {
    const row = document.createElement('label');
    row.className = 'room-choice';
    row.dataset.room = id;
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'immersive-room';
    radio.value = id;
    const print = document.createElement('span'), name = document.createElement('span');
    print.className = 'room-print';
    print.setAttribute('aria-hidden', 'true');
    name.textContent = room.title;
    row.append(radio, print, name);
    list.append(row);
  }
  overlay.append(sheet);
  const ink = inkMask(sheet);
  let selected, atIndex = false;
  function select(id) {
    selected = isHouseRoom(id) ? id : 'projects';
    for (const input of list.elements) input.checked = input.value === selected;
  }
  select('projects');
  list.addEventListener('change', event => { select(event.target.value); onPick(); });
  return {
    select, get selected() { return selected; }, get atIndex() { return atIndex; },
    paint(coverage, settled, width, height, calm) {
      atIndex = settled;
      sheet.hidden = coverage <= 0;
      sheet.inert = !settled;
      ink(coverage, width, height, calm);
    }
  };
}
