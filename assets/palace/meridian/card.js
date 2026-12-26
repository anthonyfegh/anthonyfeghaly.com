// What a card looks like: whole, to read it; small, in your hand; as a tile, when
// it lies on the table; and as a disc, when it's an event crossing the sky.
//
// A card is its picture. Under it are its name and what it does, in signs, with hardly
// a word. The corners are the same everywhere: what it costs is at the top left, and
// what you get for discarding it at the top right. Once somebody points at it or presses
// it, it says all of that in whole sentences, and to whoever has it read out it always does.
import { card, cast, events, isEvent, letters, parade, projects, tosses } from './cards.js';
import { picture, times } from './art.js';
import { edition, serial } from './press/plates.js';
import { readFace, signs, spell } from './signs.js';
import { roomier } from './table.js';
import { h, softly, svg } from './ui.js';

// A number in a ring, drawn like a sign. Plain text is moved to whole pixels, and in a
// ring this small that puts it off the middle.
export const disc = (n, props) => h('span', { class: 'm-disc', role: 'img', 'aria-label': String(n), ...props }, svg(`<text x="50" y="50" dy=".36em">${n}</text>`, '0 0 100 100', 'm-number'));
export function icon(id) {
  const { art, core } = signs[id],
    el = svg(`<path d="${art}"/>${core ? `<path class="m-core" d="${core}"/>` : ''}`, '0 0 24 24', 'm-sign');
  el.dataset.sign = id;
  return el;
}
// How many turns an event takes, or still has to go.
export const clock = (n) => h('span', { class: 'm-clock' }, icon('event'), h('b', {}, String(n)));
// How many cards a project puts in your hand to begin with.
export const stock = (n, tip = `You start with ${n || 'no'} ${n === 1 ? 'card' : 'cards'} for it`) => h('span', { class: 'm-clock m-stock', role: 'img', 'aria-label': tip, title: tip }, icon('draw'), h('b', {}, String(n)));
// A small card thrown away, with the sign of what you get for it. On an open card it's
// the button that does it.
export function chit(toss, { go, tip, idle } = {}) {
  const name = `Discard it to ${tosses[toss]}.${idle ? ` ${idle}` : ''}`;
  return go
    ? h('button', { class: 'm-chit', type: 'button', 'aria-label': name, title: name, 'data-tip': tip, 'data-idle': !!idle, onclick: go }, icon(toss))
    : h('span', { class: 'm-chit' }, icon(toss));
}
// In the same corner of your own cards in play, because they go wherever you want them.
export const moveIt = ({ go, tip } = {}) => h('button', { class: 'm-moves', type: 'button', 'aria-label': 'Move it', title: 'Move it', 'data-tip': tip, onclick: go }, icon('shift'));

// A sentence with the signs for what it says, for the rules.
export const say = (text) => spell(tied(text)).map((x) => (x.sign ? h('b', { class: 'm-key' }, icon(x.sign), x.word) : x));

// A face, in bits: a sign never loses the words that belong to it at the end of a line,
// and whatever comes next takes its arrow along. `how` is what happens to the words.
export function face(text, how = (x) => x) {
  const bits = [[]],
    ends = (x) => (typeof x === 'string' ? x : x.tail || '').endsWith(':');
  for (const x of readFace(text)) {
    const bit = bits[bits.length - 1];
    if (bit.length && (x.then || x.or || ends(bit[bit.length - 1]) || (x.sign && bit.some((y) => y.sign)))) bits.push([x]);
    else bit.push(x);
  }
  const draw = (x) => {
    if (typeof x === 'string') return h('span', { class: 'm-few' }, how(x));
    if (x.then) return svg('<path d="m9 4.5 7.5 7.5L9 19.5"/>', '0 0 24 24', 'm-then');
    if (x.or) return svg('<path d="M15.5 3.5 8.5 20.5"/>', '0 0 24 24', 'm-then');
    const sign = x.not ? h('span', { class: 'm-not' }, icon(x.sign)) : icon(x.sign);
    return x.tail ? h('span', { class: 'm-with' }, sign, /^[.,:!?]$/.test(x.tail) ? h('span', { class: 'm-few' }, x.tail) : h('b', {}, x.tail)) : sign;
  };
  // The spaces are for faces in the middle of a sentence. Everywhere else there's a gap.
  const spaced = (list) => list.flatMap((x, i) => [i > 0 && ' ', x]),
    put = (bit) =>
      h(
        'span',
        { class: 'm-bit', 'data-if': ends(bit[bit.length - 1]), 'data-plain': !bit.some((x) => x.sign) },
        bit.flatMap((x, n) => [n > 0 && !/^[.,!?]/.test(x) && ' ', draw(x)])
      ),
    // What comes after an arrow stays together, if it has to go on a second line.
    parts = [];
  for (const bit of bits) bit[0].then || !parts.length ? parts.push([bit]) : parts[parts.length - 1].push(bit);
  return spaced(parts.map((part) => h('span', { class: 'm-part' }, spaced(part.map(put)))));
}
export const shows = (text) => h('span', { class: 'm-shows', 'aria-hidden': 'true' }, face(text));

// A letter's print is square, and its card isn't. The styles draw the rim of the print on
// from there to the edges, and for that they need it as well.
const pic = (id, p) => {
  const src = picture(id, p);
  return h('span', { class: 'm-pic', 'aria-hidden': 'true', style: id.startsWith('letter') && `--print:url("${src}")` }, softly(h('img', { src, alt: '', draggable: 'false', decoding: 'async' })));
};
const looks = (id, p) => {
  const { palette } = edition(id, p);
  return { 'data-time': times[p], 'data-plate': id, 'data-pigment': palette.name };
};
// The last word of a sentence never ends up on a line of its own if it's a short one,
// and FemmeDyptique may only be cut where its second word begins.
const tied = (s) => s.replace(/ (\S{1,4})$/, '\u00a0$1'),
  cut = (s) => s.replace(/([a-z])([A-Z])/g, '$1\u200b$2');
// How wide a name is in its typeface, in hundredths of its size. With that, --n makes it
// as large as fits on one line.
const widths = [' ’17', ',.il23', 'IJt26', 'frs32', 'cez36', 'agvyoFLS41', 'bkupqE45', 'ABCPTVYdhn48', 'DGHNOQR54', 'wWM67', 'm70'].map((x) => [x.slice(0, -2), +x.slice(-2)]),
  span = (s) => [...s].reduce((n, x) => n + (widths.find(([set]) => set.includes(x)) || [, 50])[1], 0) / 100;
const named = (tag, name) =>
  h(
    tag,
    {
      class: 'm-name',
      style: `--n:${span(name).toFixed(2)}`,
      // On a phone it stands next to the picture, on more than one line. Some have a word
      // that's too long for that, and some have three, of which two can't share a line.
      'data-long': /[^\s\u200b]{11}/.test(cut(name)),
      'data-three': /^\S+ \S+ \S+$/.test(name) && name.lastIndexOf(' ') > 8
    },
    cut(name)
  );

// Whatever has been hit once has a corner broken off, and it's the same corner on every
// card there is. The cut itself is in the styles. This is its edge, and the cracks.
const bite = () =>
  svg(
    '<path class="m-rim" d="M100 40 93.5 35 91 26.5 84 25.5 78 33.5 69 47 74 31 80 21.5 79 15 72.5 12 70.5 5.5 65 0"/><path d="M69 47 62 59 64.500 70M62 59 50 64M72.500 12 61 15 53 24M91 26.500 88 43 91.500 56"/>',
    '0 0 100 100',
    'm-bite'
  );

// --- What a card can do ---------------------------------------------------------

// Its abilities, and then whatever goes on by itself. Once a card lies on the table,
// what happened as it arrived is over.
export const linesOf = (c, { played } = {}) => [
  ...(c.does || []).map((a) => ({ cost: a.cost, text: a.text, face: a.face, per: a.per })),
  ...(c.lead != null || c === parade ? [{ text: c.text, face: c.face }] : []),
  ...(c.traits || []).filter((t) => !played || (t.when === 'always' && !t.early)).map(({ when, text, face: f }) => ({ when, text, face: f }))
];
const mark = ({ cost, when }) => (when ? h('span', { class: 'm-when' }, icon(when)) : cost != null && disc(cost));

// One of them, on the whole card. It's a button when you can do it right now. When you
// can't, it says why, unless the rest of the card does. Then it does once you press it.
export function row({ cost, when, face: f, per, text, why, told, go, no, tip, off = !!why }) {
  const inside = [mark({ cost, when }), h('span', { class: 'm-shows', 'aria-hidden': 'true' }, face(f), per && h('span', { class: 'm-per' }, face(per))), h('span', { class: 'm-full' }, text), why && h('span', { class: 'm-why' }, why)];
  if (go && !off) return h('button', { class: 'm-row', type: 'button', 'data-go': true, 'data-tip': tip, onclick: go }, inside);
  return no ? h('button', { class: 'm-row', type: 'button', 'data-off': true, 'data-told': !!told, 'aria-disabled': 'true', onclick: no }, inside) : h('div', { class: 'm-row', 'data-off': off, 'data-told': !!told }, inside);
}

// A line about one of its corners, or about how it's doing.
const note = ({ cost, turns, toss, stock: n, sign: id, text, no }) => {
  const of = cost != null ? disc(cost) : turns != null ? clock(turns) : n != null ? stock(n) : toss ? chit(toss) : id && icon(id);
  return h('li', { 'data-no': no }, of && h('i', { 'aria-hidden': 'true' }, of), h('span', {}, text));
};

// The whole card. `rows` replaces what it can do with what it can do right now, `left`
// how long it takes with how long it still takes, and `corner` goes in the top right one.
// With `full`, there's a sentence for everything on it, and `notes` are the last of them.
export function whole(what, p, { rows, corner, foot, cost, left, hurt, gone, unpaid, full, notes = [] } = {}) {
  const { card: id, project, letter } = what,
    kind = project ? 'project' : letter != null ? 'letter' : what.parade || isEvent(id) ? 'event' : 'character',
    c = printed(what),
    art = project || id || (what.parade ? 'parade' : `letter${letter}`),
    turns = kind === 'event' ? (left ?? c.lead) : null;
  return h(
    'div',
    { class: 'm-card m-whole', 'data-kind': kind, 'data-hurt': !!hurt, 'data-gone': !!gone, 'data-full': !!full, ...looks(art, p) },
    pic(art, p),
    h('span', { class: 'm-stamp', 'aria-hidden': 'true' }),
    h('span', { class: 'm-serial', 'aria-hidden': 'true' }, serial(art)),
    bite(),
    (cost != null || turns != null) && h('span', { class: 'm-edge' }, cost != null && disc(cost, { 'data-short': unpaid }), turns != null && clock(turns)),
    corner,
    h('div', { class: 'm-words' }, named('h3', c.name), h('div', { class: 'm-rows' }, (rows || c.rows || linesOf(c)).map(row)), notes.length > 0 && h('ul', { class: 'm-notes' }, notes.map(note)), foot)
  );
}
// Puts one where it's going to be read. If the words leave too little of its picture, it
// gets taller, and wider as well in a window that's too low for that.
export function stand(el, r, em, { W, H }, how) {
  const short = () => Math.max(0, 7.6 * em - el.querySelector('.m-pic').offsetHeight),
    put = (next) => {
      Object.assign(r, next);
      for (const [name, v] of [['left', r.x], ['top', r.y], ['width', r.w], ['height', r.h]]) el.style[name] = `${v}px`;
    };
  put(r);
  if (short()) put(roomier(r, { tall: short() }, W, H, how));
  for (let n = 0; n < 6 && short() > 1; n++) put(roomier(r, { wide: 1.5 * em }, W, H, how));
  // The cracks in a damaged one end above its name.
  const hurt = el.querySelector('.m-whole[data-hurt]'),
    pic = el.querySelector('.m-pic');
  if (hurt) hurt.style.setProperty('--c', `${Math.min(18.72 * em, (pic.offsetTop + pic.offsetHeight) / 0.7)}px`);
}
// It says more, or goes back to its signs. The picture makes room for the words, and `fit`
// can make some more.
const still = globalThis.matchMedia && matchMedia('(prefers-reduced-motion:reduce)');
export function unfold(el, on, fit) {
  if (el.hasAttribute('data-full') === on) return;
  const [pic, words] = ['.m-pic', '.m-words'].map((x) => el.querySelector(x)),
    [tall, top] = [pic.offsetHeight, words.offsetTop],
    how = { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' };
  el.toggleAttribute('data-full', on);
  if (fit) fit();
  if (!tall || !el.animate || still.matches) return;
  pic.animate([{ transform: `scale(${tall / pic.offsetHeight})` }, { transform: 'none' }], how);
  words.animate([{ transform: `translateY(${top - words.offsetTop}px)` }, { transform: 'none' }], how);
}
const unknown = { rows: [{ face: '1 hit: {destroy}', text: 'A card from the deck, face down. It can’t do anything, but it stands in the way. One hit destroys it.' }] };
const printed = ({ card: id, project, letter, parade: march }) => (project ? projects[project] : id ? card(id) : march ? parade : { name: `The letter ${letters[letter]}`, ...unknown });
// Its name and what it does, for whoever has a small one read out.
export const inWords = (what) => {
  const c = printed(what);
  return [`${c.name}.`, ...(c.rows || linesOf(c)).map((l) => l.text)].join(' ');
};

// On the table and in your hand, there's a line for everything a card can do. Two that
// look the same are one line. Where there's no room for the words, `data-bare` leaves
// only the signs.
function lines(list) {
  const seen = [];
  list.forEach((l, n) => {
    const same = seen.find((x) => x.face === l.face && x.cost === l.cost && !!x.lit === !!l.lit);
    if (same) same.of.push(n);
    else seen.push({ ...l, of: [n] });
  });
  return h(
    'span',
    { class: 'm-lines' },
    seen.map((l) => h('span', { class: 'm-line', 'data-lit': l.lit, 'data-of': l.of.join(' ') }, mark(l), h('span', { class: 'm-shows' }, face(l.face))))
  );
}

// Signs always stay on a card. When they'd need more room than there is, everything gets a
// little smaller, for as long as the words can still be read. Then the words go. On a tile
// there's room for one line, and on a card in your hand for two. In a phone's hand there
// never is any for words, and a long name goes on two lines there. On a phone's table the
// signs go on more than one line before anybody has to guess at them.
export function fit(el) {
  const hand = el.classList.contains('m-small') && el.classList.contains('m-card');
  if (hand) el.removeAttribute('data-compact');
  fitSigns(el);
  if (!hand || !el.offsetWidth) return;
  // A long name plus two signs on a short phone can steal most of the image.
  // Tighten the leading before touching the size of any sign.
  const photo = el.querySelector('.m-pic');
  if (photo.offsetHeight < .47 * el.offsetHeight) {
    el.dataset.compact = '';
    if (photo.offsetHeight < .46 * el.offsetHeight) el.dataset.compact = 'narrow';
  }
}

function fitSigns(el) {
  const list = el.querySelector('.m-lines'),
    name = el.querySelector('.m-name');
  if (!el.offsetWidth) return;
  if (name && el.classList.contains('m-small')) {
    el.removeAttribute('data-two');
    el.toggleAttribute('data-two', name.offsetWidth > name.parentNode.clientWidth - 5);
  }
  if (!list || !list.childElementCount) return;
  for (const x of ['data-bare', 'data-rows']) el.removeAttribute(x);
  el.style.removeProperty('--strip');
  list.style.removeProperty('--fit');
  const first = list.firstElementChild,
    last = list.lastElementChild,
    line = el.classList.contains('m-tile'),
    aside = getComputedStyle(list).position === 'absolute',
    // On a small screen there are only ever signs, so that one card doesn't read differently.
    tight = aside || el.offsetWidth < 108,
    px = parseFloat(getComputedStyle(list.querySelector('.m-few') || list).fontSize),
    room = line ? (aside ? list.parentNode.offsetWidth - 10 : el.offsetWidth - (tight ? 6 : 10)) : (tight ? 1.1 : 2.2) * 1.9 * parseFloat(getComputedStyle(list).fontSize),
    free = list.parentNode.clientWidth - 1.2 * parseFloat(getComputedStyle(el).fontSize) + 1,
    wide = () => (line ? 0 : Math.max(...[...list.children].map((x) => x.offsetWidth)) / free),
    long = () => (line ? last.offsetLeft + last.offsetWidth - first.offsetLeft : last.offsetTop + last.offsetHeight - first.offsetTop) / room;
  // One ability on two lines is harder to follow than on one.
  for (const wrap of tight ? [] : line ? [false] : [false, true]) {
    el.toggleAttribute('data-wrap', wrap);
    for (let n = 1; n === 1 || n * px >= 10.5; n -= 0.04) {
      list.style.setProperty('--fit', n.toFixed(2));
      if (long() <= 1 && wide() <= 1) return;
    }
  }
  list.style.removeProperty('--fit');
  el.removeAttribute('data-wrap');
  el.setAttribute('data-bare', '');
  let n = 1;
  const size = () => parseFloat(getComputedStyle(list).fontSize);
  while (n > 0.5 && (long() > 1 || wide() > 1)) list.style.setProperty('--fit', (n -= 0.03).toFixed(2));
  if (!aside || size() > 7.4) return;
  el.setAttribute('data-rows', '');
  for (const [most, least] of [[2, 7], [9, 0]])
    for (let m = 0.9; m > n; m -= 0.03) {
      list.style.setProperty('--fit', m.toFixed(2));
      if (size() < least) break;
      el.style.setProperty('--strip', `${list.offsetHeight}px`);
      if (list.scrollWidth <= list.clientWidth && name.offsetTop > 2 && list.offsetHeight < (most + 0.5) * 1.95 * size()) return;
    }
  el.removeAttribute('data-rows');
  el.style.removeProperty('--strip');
  list.style.setProperty('--fit', n.toFixed(2));
}

// In your hand. `left` is how many turns an event would take right now.
export const small = (id, p, left) => {
  const c = card(id);
  return h(
    'span',
    { class: 'm-card m-small', 'data-kind': isEvent(id) ? 'event' : 'character', ...looks(id, p) },
    pic(id, p),
    h('span', { class: 'm-words' }, named('b', c.name), lines(linesOf(c))),
    h('span', { class: 'm-edge' }, disc(c.cost), isEvent(id) && clock(left ?? events[id].lead)),
    chit(c.toss)
  );
};

// One of the letters an anomaly can turn out to be.
export const sign = (i, p, met) =>
  h('span', { class: 'm-card m-small', 'data-kind': 'letter', 'data-unmet': !met, ...looks(`letter${i}`, p) }, pic(`letter${i}`, p), h('span', { class: 'm-hidden' }, letters[i]));

// On the table. `list` is what it can do: { cost, face, lit } or { when, face }.
export function tile(what, p, { list = [] } = {}) {
  const { card: id, project, letter } = what,
    kind = project ? 'project' : letter != null ? 'letter' : 'character',
    art = project || id || `letter${letter}`;
  return h(
    'span',
    { class: 'm-card m-tile', 'data-kind': kind, ...looks(art, p) },
    pic(art, p),
    bite(),
    // A letter is a letter. Everybody knows its name.
    kind !== 'letter' && h('span', { class: 'm-words' }, named('b', project ? projects[project].name : cast[id].name), lines(list))
  );
}

// In the sky, with the turns it still has to go.
export const orb = (what, p, left) => {
  const art = what.parade ? 'parade' : what.card;
  return h('span', { class: 'm-card m-orb', 'data-kind': 'event', ...looks(art, p) }, pic(art, p), left != null && clock(left));
};
export const back = () => h('span', { class: 'm-card m-back' });
