// Two people, each on a phone of their own, and this is where they find each other. One of
// them opens a table and gets a code. The other one types it in, or points a camera at it.
//
// A code is four of the letters that turn up in the game, all different, so there are only
// ten to choose from. It lies on the side of the table where nobody is sitting yet.
import { back as turned, sign } from './card.js';
import { letters } from './cards.js';
import { qr } from './qr.js';
import { h, svg } from './ui.js';

const keys = [...'ANTHOYFEGL'],
  tile = (c, p) => sign(letters.indexOf(c), p, true),
  pause = (ms) => new Promise((done) => setTimeout(done, ms)),
  // What stands in the way, and whether it's worth asking again.
  why = {
    room: ['There’s no table with that code.'],
    seat: ['Somebody is already sitting there.'],
    old: ['One of you has an older version of the game. Reload the page on both phones.'],
    busy: ['Too many tries. Wait a minute.', true],
    line: ['No answer. Check your connection.', true]
  },
  reason = (no) => why[no] || why.line;

// From where it was to where it is now.
function glide(el, from, ms = 300) {
  const to = el.getBoundingClientRect();
  if (el.animate && to.width) el.animate([{ transform: `translate(${from.x - to.x}px,${from.y - to.y}px) scale(${from.width / to.width})` }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
const shake = (el) => el.animate && el.animate([0, -9, 8, -4, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 300 });
// A card is turned over, and there's something else on the other side.
async function flip(el, card, delay) {
  await pause(delay);
  if (el.animate) await el.animate([{ transform: 'none' }, { transform: 'scaleX(0)' }], { duration: 150, easing: 'ease-in' }).finished.catch(() => {});
  el.replaceChildren(card);
  if (el.animate) el.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 210, easing: 'ease-out' });
}

export function createMeet({ screen, pill, way, sound }) {
  // `line` is how much of a tall window belongs to the other side.
  function halves(state, line, back, far, near) {
    const el = h('div', { class: 'm-meet', 'data-state': state }, way(back), h('section', { class: 'm-yonder', 'data-time': 'night' }, far), h('section', { class: 'm-hither', 'data-time': 'day' }, near)),
      now = Object.assign(screen('meet', el), { line, back });
    return { el, now, is: (next) => (el.dataset.state = next) };
  }

  // --- You have a code ------------------------------------------------------------------

  function enter({ code = '', join, open, share, back }) {
    let typed = '',
      state = 'typing';
    const nooks = [0, 1, 2, 3].map((i) => h('button', { class: 'm-nook', type: 'button', onclick: () => cut(i) })),
      row = h('div', { class: 'm-code' }, nooks),
      pad = new Map(keys.map((c) => [c, h('button', { class: 'm-letter', type: 'button', 'aria-label': c, onclick: () => type(c) }, tile(c, 0))])),
      said = h('p', { class: 'm-said', role: 'status' }),
      { el, now, is } = halves(state, 0.43, back, [h('h2', {}, 'Enter a code'), row, said], [h('div', { class: 'm-pad' }, [...pad.values()]), h('div', { class: 'm-after' }, pill('Get a code', open, true), pill('On one screen', share))]);
    const set = (next) => is((state = next)),
      up = () => el.isConnected;
    function fill() {
      nooks.forEach((nook, i) => {
        const c = typed[i] || '';
        if (nook.dataset.c !== c) nook.replaceChildren(...(c ? [tile(c, 1)] : []));
        nook.dataset.c = c;
        nook.disabled = !c;
        nook.setAttribute('aria-label', c ? `${c}. Take it back.` : 'Empty');
      });
      // After a wrong one you begin again, with any of them.
      for (const [c, key] of pad) key.disabled = state !== 'wrong' && typed.includes(c);
    }
    function clear(left = '') {
      typed = left;
      said.replaceChildren();
      set('typing');
      fill();
    }
    function type(c) {
      if (state === 'asking') return;
      // The last one was wrong, so this is the first letter of another.
      if (state === 'wrong') clear();
      if (typed.length > 3 || typed.includes(c)) return void shake(pad.get(c));
      const from = pad.get(c).getBoundingClientRect();
      typed += c;
      fill();
      glide(nooks[typed.length - 1].firstChild, from);
      sound.play('letter', 1);
      if (typed.length === 4) go();
    }
    function cut(i) {
      if (state === 'asking' || i < 0) return;
      const gone = [...typed].slice(i).map((c, n) => [c, nooks[i + n].getBoundingClientRect()]);
      clear(typed.slice(0, i));
      for (const [c, from] of gone) glide(pad.get(c).firstChild, from);
      sound.play('card');
    }
    async function go() {
      set('asking');
      said.replaceChildren();
      try {
        await Promise.all([join(typed, up), pause(420)]);
      } catch (error) {
        if (!error.no) console.error(error);
        if (!up()) return;
        const [text, again] = reason(error.no);
        set('wrong');
        fill();
        said.replaceChildren(...[text, again && ' ', again && h('button', { type: 'button', onclick: go }, 'Try again')].filter(Boolean));
        shake(row);
        sound.play('no');
      }
    }
    now.key = (e) => {
      const c = e.key.toUpperCase();
      if (e.metaKey || e.ctrlKey || e.altKey) return false;
      if (c === 'BACKSPACE') cut(typed.length - 1);
      else if (keys.includes(c)) type(c);
      else return false;
      return true;
    };
    fill();
    // It may have come with the address.
    if (code.length === 4 && [...code].every((c, i) => keys.includes(c) && code.indexOf(c) === i)) {
      clear(code);
      go();
    }
  }

  // --- You open a table ---------------------------------------------------------------------

  function invite({ back, again }) {
    let shown = '',
      met = false;
    const nooks = [0, 1, 2, 3].map(() => h('span', { class: 'm-nook' }, turned())),
      row = h('div', { class: 'm-code', role: 'img', 'aria-label': 'The code is on its way.' }, nooks),
      where = h('p', { class: 'm-where' }),
      picture = h('div', { class: 'm-qr', 'aria-hidden': 'true' }),
      title = h('h2', { role: 'status' }, 'Setting the table'),
      after = h('div', { class: 'm-after' }),
      { el, is } = halves('opening', 0.62, back, [where, row, picture], [title, after]),
      name = (text) => title.textContent !== text && (title.textContent = text);
    // A phone can send it to somebody. On a computer it's copied, to be put anywhere.
    function sending(link) {
      const phone = navigator.share && matchMedia('(pointer: coarse)').matches,
        text = phone ? 'Send the link' : 'Copy the link';
      if (!phone && !navigator.clipboard) return [];
      const button = pill(
        text,
        async () => {
          if (phone) return navigator.share({ title: 'Meridian', text: 'Play Meridian with me.', url: link }).catch(() => {});
          await navigator.clipboard.writeText(link);
          button.textContent = 'Copied';
          await pause(1800);
          button.textContent = text;
        },
        true
      );
      return [button];
    }
    return {
      get up() {
        return el.isConnected;
      },
      // This is the code, and nobody has come in yet.
      ready({ code, link, lost }) {
        met = false;
        name(lost ? 'You’re offline' : 'Waiting for Night');
        is('waiting');
        if (shown === code) return;
        shown = code;
        const at = new URL(link),
          rows = qr(link),
          n = rows.length + 6,
          dots = rows.flatMap((line, y) => line.map((dark, x) => dark && `M${x} ${y}h1v1h-1z`)).filter(Boolean);
        where.textContent = at.host + at.pathname.replace(/\/$/, '');
        row.setAttribute('aria-label', `The code is ${[...code].join(', ')}.`);
        // Four cards from the deck, turned over one after the other.
        nooks.forEach((nook, i) => flip(nook, tile(code[i], 1), i * 110).then(() => el.isConnected && sound.play('flip')));
        picture.replaceChildren(svg(`<path d="${dots.join('')}"/>`, `-3 -3 ${n} ${n}`, 'm-dots'));
        after.replaceChildren(...sending(link));
      },
      // Somebody has sat down. Says whether that's news.
      here() {
        if (met) return false;
        met = true;
        name('Night is here');
        is('here');
        return true;
      },
      failed(no) {
        name(reason(no)[0]);
        is('failed');
        after.replaceChildren(pill('Try again', again, true));
      }
    };
  }

  return { enter, invite };
}
