// The whole card, next to the small one it belongs to, with everything there is to know
// about it. Point at a card and it's there. Press the card and it stays, and whatever you
// can do with it right now is a button on it. Another press, or one next to it, puts it
// away. There are two of these: one for the card you've pressed, and one for whatever you
// point at in the meantime.
import { stand } from './card.js';
import { open } from './table.js';
import { clamp, h } from './ui.js';

const ease = 'cubic-bezier(.2,.8,.2,1)';

export function createReader({ root, board, onshut }) {
  const el = h('div', { class: 'm-reader', hidden: true });
  root.append(el);
  // On a phone, pull it down to put it away. If there's more of it than fits, push it up
  // to read the rest.
  el.addEventListener('pointerdown', (e) => {
    const card = el.firstChild;
    if (e.pointerType === 'mouse' || !el.hasAttribute('data-sheet') || !card) return;
    const y = e.clientY + card.scrollTop,
      move = (ev) => {
        const d = Math.max(0, ev.clientY - y);
        card.scrollTop = y - ev.clientY;
        el.style.translate = `0 ${d}px`;
        if (d < 70) return;
        end();
        onshut();
      },
      end = () => {
        el.style.translate = '';
        for (const n of ['pointerup', 'pointercancel']) removeEventListener(n, end);
        removeEventListener('pointermove', move);
      };
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, end);
    addEventListener('pointermove', move);
  });
  let now = null,
    since = 0,
    leaving = null;
  // Over your hand, it lies on top of the card you pressed. A press on it is one on that
  // card, so it puts it away again.
  el.addEventListener('click', (e) => {
    if (now && now.pin && now.r && now.at === 'over' && !e.target.closest('button') && performance.now() - since > 450) onshut();
  });
  // On a phone it comes up from below. While you choose where a character goes, it leaves
  // both rows of them free, and otherwise one. If there's more to say than there's room
  // for, it says it a little smaller. Then it moves closer together, or covers more of the
  // table where nothing has to stay free.
  function rise(card, { W, H, hand, places }) {
    const free = now.at === 'aside' ? places[0].y : Math.max(places[1].y, places[2].y),
      large = clamp(W / 38, 14.5, 20),
      cut = () => card.scrollHeight > card.clientHeight + 1;
    el.style.cssText = `--least:${H - hand.y - 4}px;--most:${H - free}px`;
    el.removeAttribute('data-tight');
    for (let size = large, more = false; ; size -= 0.5) {
      if (!more && size < large - 1.5) {
        more = true;
        size = large - 0.5;
        if (now.at === 'aside') el.setAttribute('data-tight', '');
        else el.style.setProperty('--most', `${H - 10}px`);
      }
      el.style.setProperty('--size', `${size}px`);
      if (!cut() || size <= 12) break;
    }
    // Whether there's more of it further down.
    card.onscroll = () => card.toggleAttribute('data-more', card.scrollHeight - card.clientHeight - card.scrollTop > 4);
    card.onscroll();
  }

  function settle() {
    const { T } = board,
      r = (now.r = open(T, now.at, now.from, now.side, now.taken));
    el.toggleAttribute('data-sheet', !r);
    root.toggleAttribute('data-covered', !r);
    if (!r) return rise(el.firstChild, T);
    el.style.cssText = '';
    // Away from the card it's about, or from your side of the table.
    stand(el, r, T.em, T, { dir: now.at === 'over' ? 0 : now.at === 'aside' ? (now.side ? -1 : 1) : r.x > now.from.x ? 1 : -1 });
    return r;
  }

  const reader = {
    el,
    get key() {
      return now && now.key;
    },
    get pinned() {
      return !!(now && now.pin);
    },
    // Where the card is, so that it can go on from there.
    get rect() {
      return now && now.r;
    },
    // `make` draws the card. It isn't drawn again as long as `sig` stays the same. `taken`
    // is where another one is open, and `over` where this one was open until now.
    show(spec) {
      const { key, sig, make, from, at = 'beside', pin = false, side = 0, taken, over } = spec,
        same = now && now.key === key;
      if (same && now.sig === sig && now.pin === pin && now.at === at) return;
      const was = same && now.r && !el.hidden ? { x: now.r.x, y: now.r.y } : over;
      if (leaving) leaving.cancel();
      leaving = null;
      if (!same || now.sig !== sig) {
        el.replaceChildren(make());
        if (pin) el.append(h('i', { class: 'm-grab' }), h('button', { class: 'm-close m-hidden', type: 'button', onclick: onshut }, 'Close'));
      }
      if (!same || !now.pin) since = performance.now();
      now = { key, sig, pin, at, from, side, taken };
      el.hidden = false;
      el.toggleAttribute('data-pinned', pin);
      const r = settle();
      if (!el.animate) return;
      for (const run of el.getAnimations()) run.cancel();
      if (was) el.animate([{ transform: `translate(${was.x - r.x}px,${was.y - r.y}px)` }, { transform: 'none' }], { duration: 260, easing: ease });
      else if (!same && !r) el.animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: ease });
      else if (!same && at === 'over') el.animate([{ transform: `translateY(${(r.h - from.h) / 2}px) scale(${from.w / r.w})`, opacity: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 170, easing: ease });
      else if (!same) el.animate([{ transform: `translateX(${from ? (r.x > from.x ? -14 : 14) : 0}px) scale(.97)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 170, easing: ease });
    },
    hide(quick) {
      if (!now) return;
      now = null;
      root.removeAttribute('data-covered');
      const gone = () => {
        el.hidden = true;
        el.replaceChildren();
        leaving = null;
      };
      if (quick || !el.animate) return gone();
      const run = (leaving = el.animate([{ opacity: 1 }, { opacity: 0, transform: el.hasAttribute('data-sheet') ? 'translateY(30%)' : 'scale(.98)' }], { duration: 130, fill: 'forwards' }));
      run.onfinish = () => {
        if (leaving !== run) return;
        gone();
        run.cancel();
      };
    },
    // There's more to read on it now, or less.
    refit() {
      if (now) settle();
    }
  };
  return reader;
}
