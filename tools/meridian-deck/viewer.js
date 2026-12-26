// Local press copy. The scene, type, rules, and illustrations all come from
// the working game. This lets the entire edition be inspected before a deal.
import { createGame } from '../../assets/palace/meridian/index.js';
import { bookCard } from '../../assets/palace/meridian/front.js';
import { projects, cast, events, parade, letters } from '../../assets/palace/meridian/cards.js';
import { back } from '../../assets/palace/meridian/card.js';
import { h, svg } from '../../assets/palace/meridian/ui.js';
import { style } from '../../assets/palace/meridian/style.js';
import { index, edition, serial } from '../../assets/palace/meridian/press/plates.js';
import { impress, cut } from '../../assets/palace/meridian/press/performance.js';
import { tooth } from '../../assets/palace/meridian/press/binding.js';
import { line, ring, star, repeat } from '../../assets/palace/meridian/press/brush.js';

const $ = (id) => document.getElementById(id);
const cabinet = $('cabinet'),
  hand = $('hand'),
  shelf = $('index'),
  guide = $('guide');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const ink = (id, p, options) => bookCard(prints[id].what, p, options);
const deck = ['All', 'Projects', 'Characters', 'Events', 'Anomalies'];
const prints = Object.fromEntries(
  index.map((id) => {
    const letter = id.startsWith('letter') ? Number(id.slice(6)) : null;
    const kind = projects[id] ? 1 : cast[id] ? 2 : letter === null ? 3 : 4;
    const what = [{}, { project: id }, { card: id }, id === 'parade' ? { parade: true } : { card: id }, { letter }][kind];
    const name =
      (projects[id] || cast[id] || events[id] || (what.parade && parade))?.name || 'The letter ' + letters[letter];
    return [id, { name, what, kind }];
  })
);
let pos = index.indexOf('olivio'),
  hour = 0,
  flipped = false,
  family = 0,
  isPlaying = false;
let flipToken = 0,
  turn = 0,
  lastPress = -Infinity,
  sequence = null;
const pieces = new Map();
const idAt = (offset = 0) => index[(pos + offset + index.length) % index.length];
const primary = () => pieces.get(idAt());
const face = () => primary().querySelector('.m-card');
const printName = (id) => prints[id].name + ', ' + (hour ? 'Night' : 'Day') + ', card ' + serial(id);
const motion = (el, frames, time, options) =>
  reduce.matches ? null : el.animate(frames, { duration: time, easing: 'cubic-bezier(.22,.72,.25,1)', ...options });

document.head.append(h('style', {}, style));
cabinet.style.setProperty('--cloth', tooth);
document.querySelectorAll('.total').forEach((el) => (el.textContent = index.length));
function engrave() {
  const spoke = (n, x) => `transform="rotate(${n} 600 350)" opacity="${x}"`;
  const ink = 'currentColor';
  const engraving =
    ring(600, 350, 300, ink, 1, 'opacity=".42"') +
    ring(600, 350, 317, ink, 0.75, 'opacity=".36"') +
    ring(600, 350, 333, ink, 0.6, 'opacity=".19"') +
    repeat(144, (i) => line(`M600 34V${i % 6 ? 40 : 49}`, ink, i % 6 ? 0.85 : 1.7, spoke(i * 2.5, i % 6 ? 0.45 : 0.74))) +
    repeat(12, (i) => star(600, 34, i % 3 ? 6 : 11, ink, 0.19, 4).replace('path ', `path ${spoke(i * 30, 0.98)} `)) +
    repeat(64, (i) => {
      const a = (6.283 * i) / 64,
        r = 356 + ((i * 127) % 193);
      const x = 600 + r * Math.sin(a),
        y = 350 + r * Math.cos(a) * 0.77;
      if (y < 44 || y > 623) return '';
      return star(x, y, i % 5 ? 1.5 : 6, ink, 0.2);
    }) +
    line('M15 350H1185M140 345L98 350L140 355M1060 345L1102 350L1060 355', ink, 0.9, 'opacity=".33"');
  const dial = svg(engraving, '0 0 1200 700', 'rose');
  dial.setAttribute('fill', 'none');
  $('dial').append(dial);
}

function update() {
  const id = idAt(),
    both = edition(id, hour).alternate;
  $('count').textContent = serial(id);
  $('flip').setAttribute('aria-pressed', String(flipped));
  $('announce').textContent = flipped ? 'Card back' : printName(id);
  $('power').querySelector('span').textContent = both ? (id === 'buddy' ? 'Cheer' : 'Anomaly') : 'Replay';
  $('second').hidden = !both;
  $('second').querySelector('span').textContent = id === 'buddy' ? 'Heal' : 'Damage';
  $('hours')
    .querySelectorAll('button')
    .forEach((b, i) => b.setAttribute('aria-pressed', String(i === hour)));
  cabinet.dataset.hour = hour ? 'night' : 'day';
}

function replay(alternate = false, delay = 0, requested = false) {
  if (flipped) return rotate(() => replay(alternate, 0, requested));
  if (!face()?.dataset.plate) return;
  impress(face(), { duration: 1250, delay, alternate, requested, cue: 'edition' });
}
function rotate(after) {
  const token = ++flipToken,
    node = primary().querySelector('.leaf');
  const end = () => {
    if (token !== flipToken) return;
    flipped = !flipped;
    cut(node);
    node.replaceChildren(flipped ? back() : ink(idAt(), hour));
    primary().setAttribute('aria-label', flipped ? 'Turn face up' : printName(idAt()));
    update();
    const open = motion(
      node,
      [{ transform: 'perspective(1200px) rotateY(-89deg) scale(1.065)' }, { transform: 'none' }],
      270
    );
    if (after && open)
      open.finished.then(
        () => {
          if (token === flipToken) after();
        },
        () => {}
      );
    else if (after) after();
  };
  const shut = motion(node, [{ transform: 'none' }, { transform: 'perspective(1200px) rotateY(89deg) scale(1.065)' }], 205, {
    easing: 'ease-in'
  });
  if (shut) shut.finished.then(end, () => {});
  else end();
}
function center(i, side, opening = false) {
  const last = pos;
  pos = (i + index.length) % index.length;
  const token = ++turn;
  flipToken++;
  flipped = false;
  for (const [id, el] of pieces) {
    if ([-2, -1, 0, 1, 2].some((off) => idAt(off) === id)) continue;
    pieces.delete(id);
    el.dataset.spare = '';
    el.tabIndex = -1;
    el.inert = true;
    const remove = () => el.remove();
    const fade = motion(el, [{ opacity: 1 }, { opacity: 0 }], 200);
    if (fade) fade.finished.then(remove, remove);
    else remove();
  }
  for (let slot = -2; slot <= 2; slot++) {
    const id = idAt(slot);
    let node = pieces.get(id);
    if (!node) {
      const leaf = h('span', { class: 'leaf' }, ink(id, hour));
      node = h('button', { type: 'button', class: 'ticket', 'data-slot': String(slot), 'aria-label': printName(id) }, leaf);
      node.addEventListener('click', (e) => {
        if (e.detail && performance.now() - lastPress < 360) return;
        const offset = Number(node.dataset.slot);
        if (offset) center(pos + offset, Math.sign(offset));
        else if (flipped) rotate();
        else read();
      });
      pieces.set(id, node);
      hand.append(node);
      const a = opening ? slot * 3 + 2 : side * 8;
      motion(
        leaf,
        [
          {
            opacity: 0,
            transform: `translate(${opening ? -slot * 65 : side * 18}%,${opening ? 50 : 6}%) rotate(${a}deg) scale(.75)`
          },
          { opacity: 1, transform: 'none' }
        ],
        opening ? 700 : 430,
        { delay: opening ? (2 - Math.abs(slot)) * 75 : 0, fill: 'backwards' }
      );
    } else {
      if (node.querySelector('.m-back')) node.firstChild.replaceChildren(ink(id, hour));
      if (last !== pos || !slot) cut(node);
      node.setAttribute('aria-label', printName(id));
      clearTilt(node);
      node.dataset.slot = slot;
    }
    node.tabIndex = slot ? -1 : 0;
    node.setAttribute('aria-current', String(!slot));
  }
  update();
  if (hand.contains(document.activeElement)) primary().focus({ preventScroll: true });
  if (!reduce.matches)
    requestAnimationFrame(() => {
      if (token === turn && !sequence && !flipped && !isPlaying && !shelf.open && !guide.open)
        replay(false, opening ? 770 : 385);
    });
}
function changeHour(next) {
  if (next === hour) return;
  hour = next;
  ++turn;
  ++flipToken;
  flipped = false;
  for (const [id, ticket] of pieces) {
    const stock = ticket.firstChild;
    cut(stock);
    const before = stock.firstChild;
    const next = ink(id, hour);
    stock.replaceChildren(next);
    ticket.setAttribute('aria-label', printName(id));
    if (!reduce.matches) {
      before.style.cssText += ';position:absolute;inset:0;z-index:3';
      before.setAttribute('aria-hidden', 'true');
      stock.append(before);
      const delay = 38 * (2 + Number(ticket.dataset.slot));
      const pass = motion(
        before,
        [{ clipPath: 'inset(0% 0% 0% -5%)' }, { clipPath: hour ? 'inset(0% -5% 0% 101%)' : 'inset(0% 101% 0% -5%)' }],
        590,
        { delay, fill: 'both' }
      );
      pass.finished.then(
        () => before.remove(),
        () => before.remove()
      );
    }
  }
  update();
}
function clearTilt(ticket) {
  for (const k of ['--rx', '--ry', '--shine', '--lit']) ticket.style.removeProperty(k);
}
hand.addEventListener('pointermove', (e) => {
  if (reduce.matches || e.pointerType === 'touch') return;
  const front = primary(),
    target = e.target.closest('.ticket');
  if (front !== target) return clearTilt(front);
  const b = front.getBoundingClientRect();
  const x = (e.clientX - b.left) / b.width - 0.5,
    y = (e.clientY - b.top) / b.height - 0.5;
  front.style.setProperty('--rx', (-y * 9).toFixed(1) + 'deg');
  front.style.setProperty('--ry', (x * 11).toFixed(1) + 'deg');
  front.style.setProperty('--lit', '.74');
  front.style.setProperty('--shine', (50 - x * 86).toFixed(1) + '%');
});
hand.addEventListener('pointerleave', () => clearTilt(primary()));
let drag;
hand.addEventListener('pointerdown', (e) => {
  if (e.isPrimary) drag = { x: e.clientX, y: e.clientY };
});
hand.addEventListener('pointercancel', () => (drag = null));
window.addEventListener('pointerup', (e) => {
  if (!drag || !e.isPrimary) return;
  const dx = drag.x - e.clientX,
    dy = drag.y - e.clientY;
  drag = null;
  if (Math.abs(dx) < 42 || Math.abs(dx) < 1.45 * Math.abs(dy)) return;
  lastPress = performance.now();
  center(pos + Math.sign(dx), Math.sign(dx));
});

// Fit the longer captions without shrinking below readable type. A short
// landscape screen has its own side-by-side cut in the stylesheet.
function fitGuide() {
  if (!guide.open) return;
  const card = $('details').firstElementChild;
  card.style.removeProperty('--em');
  if (guide.scrollHeight <= guide.clientHeight + 1) return;
  const size = parseFloat(getComputedStyle(card).fontSize);
  const available = card.offsetHeight - (guide.scrollHeight - guide.clientHeight) - 5;
  const fit = Math.max(14, Math.floor((10 * size * available) / card.offsetHeight) / 10);
  if (fit < size) card.style.setProperty('--em', fit + 'px');
}
window.addEventListener('resize', fitGuide);

function read() {
  const card = ink(idAt(), hour, { full: true });
  // An action and an arrival are different moments. Let the reader play
  // each printed line independently, including the Chairman's third line.
  const { readings } = edition(idAt(), hour);
  card.querySelectorAll('.m-row').forEach((row, i) => {
    const reading = readings[i];
    if (!reading) return;
    const label = 'Replay · ' + row.querySelector('.m-full').textContent;
    row.append(
      h(
        'button',
        {
          type: 'button',
          class: 'line-replay',
          'aria-label': label,
          'data-cue': reading.cue,
          onclick: () => impress(card, { ...reading, duration: 1350, requested: true })
        },
        svg('<use href="#replay"/>', '0 0 24 24', 'repeat-mark')
      )
    );
  });
  $('details').replaceChildren(card);
  guide.showModal();
  fitGuide();
  guide.scrollTop = 0;
  card.querySelector('.m-pic').onclick = () => impress(card, { requested: true });
  impress(card, { delay: 100, cue: 'read' });
}

const search = shelf.querySelector('input'),
  library = $('library');
const clean = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^\p{L}\p{N}]/gu, '');
let selection = index;
function populate() {
  const query = clean(search.value);
  selection = index.filter(
    (id) =>
      (family === 0 || prints[id].kind === family) &&
      (!query || clean(prints[id].name).includes(query) || serial(id) === query)
  );
  const grid = selection.map((id) => {
    const card = ink(id, hour);
    card.querySelector('img').loading = 'lazy';
    return h(
      'button',
      {
        class: 'mini',
        type: 'button',
        'data-id': id,
        'aria-label': printName(id),
        'aria-current': String(id === idAt()),
        onclick: () => {
          shelf.close();
          const to = index.indexOf(id);
          center(to, Math.sign(to - pos));
          primary().focus({ preventScroll: true });
        }
      },
      card
    );
  });
  library.replaceChildren(...grid);
  $('empty').hidden = !!selection.length;
  $('print').disabled = !selection.length;
  for (const [i, b] of [...$('families').children].entries()) b.setAttribute('aria-pressed', String(i === family));
  library.parentNode.scrollTop = 0;
}
function browse() {
  populate();
  shelf.showModal();
  shelf.querySelector('.close').focus({ preventScroll: true });
  const selected = library.querySelector('[aria-current=true]');
  if (selected) library.parentNode.scrollTop = selected.offsetTop;
}
for (const [i, label] of deck.entries()) {
  const count = index.filter((id) => i === 0 || prints[id].kind === i).length;
  $('families').append(
    h(
      'button',
      {
        type: 'button',
        onclick: () => {
          family = i;
          populate();
        }
      },
      label,
      h('small', {}, String(count))
    )
  );
}
search.addEventListener('input', populate);
for (const dialog of [shelf, guide]) {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if (
        dialog === guide ||
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      )
        dialog.close();
    }
  });
  dialog.addEventListener('close', () => cut(dialog));
}

// A4 proofs: nine faces, then nine matching backs. Mirror columns so a
// partial last sheet matches when printed on both sides along the long edge.
function paginate() {
  const ids = shelf.open ? selection : index;
  const pages = [];
  for (let i = 0; i < ids.length; i += 9) {
    const nine = ids.slice(i, i + 9);
    pages.push(
      h(
        'section',
        {},
        nine.map((id) => ink(id, hour))
      )
    );
    pages.push(
      h(
        'section',
        {},
        Array.from({ length: 9 }, (_, cell) => {
          const mirror = 3 * Math.floor(cell / 3) + 2 - (cell % 3);
          return mirror < nine.length ? back() : h('span');
        })
      )
    );
  }
  $('sheets').replaceChildren(...pages);
}
window.addEventListener('beforeprint', () => {
  if (!$('sheets').childElementCount) paginate();
});
window.addEventListener('afterprint', () => $('sheets').replaceChildren());
$('print').onclick = async () => {
  paginate();
  await Promise.all([...$('sheets').querySelectorAll('img')].map((im) => im.decode().catch(() => {})));
  window.print();
};

// One lap, starting at the card in front. This clock is independent of
// the game. Returning to another tab or taking the cards by hand ends it.
const player = $('sequence');
function indicate(running) {
  player.setAttribute('aria-pressed', String(running));
  player.title = running ? 'Stop playback' : 'Play through all powers';
  player.setAttribute('aria-label', player.title);
}
function stopSequence() {
  if (!sequence) return;
  clearTimeout(sequence.timer);
  sequence.dial?.cancel();
  sequence = null;
  indicate(false);
}
function playSequence() {
  if (sequence) return stopSequence();
  const show = (sequence = { left: index.length });
  indicate(true);
  function perform(i) {
    if (show !== sequence) return;
    if (flipped) return rotate(() => perform(i));
    const list = edition(idAt(), hour).readings;
    const last = i === list.length - 1,
      wait = last ? 1880 : 1560;
    impress(face(), { ...list[i], duration: 1300, requested: true });
    show.dial = motion(player.querySelector('.progress'), [{ strokeDashoffset: '100' }, { strokeDashoffset: '0' }], wait, {
      easing: 'linear'
    });
    show.timer = setTimeout(() => {
      if (!last) return perform(i + 1);
      if (!--show.left) return stopSequence();
      center(pos + 1, 1);
      show.timer = setTimeout(() => perform(0), reduce.matches ? 0 : 480);
    }, wait);
  }
  perform(0);
}
player.onclick = playSequence;
for (const event of ['pointerdown', 'click'])
  cabinet.addEventListener(
    event,
    (e) => {
      if (!player.contains(e.target)) stopSequence();
    },
    true
  );
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopSequence();
});

$('browse').onclick = browse;
$('explain').onclick = read;
$('power').onclick = () => replay(false, 0, true);
$('second').onclick = () => replay(true, 0, true);
$('flip').onclick = () => rotate();
$('next').onclick = () => center(pos + 1, 1);
$('prev').onclick = () => center(pos - 1, -1);
for (const b of $('hours').children) b.onclick = () => changeHour(Number(b.dataset.p));

// The actual single-player, shared-screen and tutorial modes. No alternate
// rules, storage format or game loop in the deck viewer.
const host = $('match');
let frame,
  time = 0;
const game = createGame({
  root: host,
  exit: 'Back to the deck',
  leave: () => {
    if (!isPlaying) return;
    isPlaying = false;
    game.close();
    host.hidden = true;
    cancelAnimationFrame(frame);
    cabinet.hidden = false;
    $('play').focus({ preventScroll: true });
  }
});
function step(t) {
  game.frame(Math.min(0.08, (t - time) / 1000));
  time = t;
  if (isPlaying) frame = requestAnimationFrame(step);
}
$('play').onclick = async () => {
  if (isPlaying) return;
  $('play').disabled = true;
  try {
    await game.load();
    cut(hand);
    isPlaying = true;
    cabinet.hidden = true;
    host.hidden = false;
    game.enter();
    time = performance.now();
    frame = requestAnimationFrame(step);
  } finally {
    $('play').disabled = false;
  }
};
window.addEventListener('resize', () => game.resize());
document.addEventListener('visibilitychange', () => {
  if (isPlaying) game.visible(!document.hidden);
});
window.addEventListener('keydown', (e) => {
  if (isPlaying || guide.open || shelf.open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'Escape') return stopSequence();
  const doIt = {
    ArrowLeft: $('prev').onclick,
    ArrowRight: $('next').onclick,
    f: $('flip').onclick,
    r: read,
    p: $('power').onclick,
    d: () => changeHour(0),
    n: () => changeHour(1),
    a: browse,
    '/': () => {
      browse();
      search.focus();
    }
  };
  if (doIt[e.key]) {
    stopSequence();
    e.preventDefault();
    doIt[e.key]();
  }
});
engrave();
center(pos, 0, true);
