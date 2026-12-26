// The table: every card on it, in the sky or in a hand, and how each of them gets
// from one place to another. It's told what the match looks like (`set`) and
// works out who has moved. What it all means is play.js's business.
import { carry } from './press/performance.js';
import { back, chit, disc, fit, icon, orb, small, tile } from './card.js';
import { EMPTY, PARADE, character, kindOf, projectKey } from './rules.js';
import { arrange, fan, seat } from './table.js';
import { goesOn, inTurns, onTheTable } from './desk.js';
import { isEvent } from './cards.js';
import { glyphs, h, svg } from './ui.js';

export const paradeOf = (p) => 900 + p;
const glide = 'cubic-bezier(.25,.75,.2,1)';

// `box` is where things lie, and `root` is what the styles look at.
export function createBoard({ root, box = root }) {
  const things = new Map(),
    slots = Array.from({ length: 18 }, (_, i) => h('button', { class: 'm-slot', type: 'button', tabindex: '-1', 'data-time': i < 9 ? 'day' : 'night', 'data-project': i % 3 === 0 })),
    rings = Array.from({ length: 6 }, (_, i) => h('button', { class: 'm-ring', type: 'button', tabindex: '-1', 'data-time': i < 3 ? 'day' : 'night' }, h('span', {}, String((i % 3) + 1)))),
    left = h('span', { class: 'm-left' }),
    deck = h('button', { class: 'm-deck', type: 'button' }, back(), h('span', { class: 'm-draw' }, disc(2), icon('draw')), left),
    thrown = h('span', { class: 'm-top' }),
    count = h('span', { class: 'm-left' }),
    lure = h('span', { class: 'm-lure' }),
    bin = h('button', { class: 'm-bin', type: 'button' }, thrown, count, lure),
    faces = ['day', 'night'].map((time) => h('span', { class: 'm-face', 'data-time': time }, h('b', {}))),
    dial = h('button', { class: 'm-dial', type: 'button' }, h('span', { class: 'm-coin' }, faces)),
    arc = svg('', '0 0 10 10', 'm-arc'),
    ground = h('div', { class: 'm-ground' }, slots, arc, rings, bin, deck, dial),
    layer = h('div', { class: 'm-things' }),
    grip = h('div', { class: 'm-grip' });
  box.append(ground, layer, grip);

  let T = arrange(1440, 900),
    S = null,
    me = 0,
    shut = false,
    lit = () => false,
    low = false,
    speed = 1,
    clock = 0;
  const waits = new Set(),
    // Cards on their way from one place to another. The match has let go of them
    // already, and nobody has caught them yet.
    limbo = new Set();

  const at = (el, r) => {
    el.style.transform = `translate(${r.x}px,${r.y}px)`;
    el.style.width = r.w + 'px';
    el.style.height = r.h + 'px';
  };

  // --- What should be where ---------------------------------------------------------

  // The other side's hand, as a small fan of backs in the corner.
  function theirs(n) {
    const { rival } = T,
      tall = Math.min(T.wide ? 62 * T.u : rival.h - 6, rival.h * (T.wide ? 0.62 : 1)),
      w = tall * 0.73,
      room = T.wide ? rival.w - 8 : Math.min(rival.w * 0.4, 150 * T.u),
      step = n > 1 ? Math.min(w * 0.62, (room - w) / (n - 1)) : 0,
      x = T.wide ? rival.x + rival.w - w - 2 : rival.x + room - w;
    return Array.from({ length: n }, (_, i) => ({ x: x - (n - 1 - i) * step, y: rival.y + (T.wide ? 0 : (rival.h - tall) / 2), w, h: tall, tilt: 0 }));
  }
  function wanted() {
    const list = new Map(),
      add = (k, spec) => list.set(k, spec);
    for (const p of [0, 1]) {
      const side = S.side[p];
      side.lanes.forEach((lane, c) => {
        const spot = (i) => T.places[p * 9 + c * 3 + seat(lane.rides, i)],
          k = projectKey(p, c);
        add(k, { form: 'tile', p, r: spot(2), z: 1, what: { project: lane.id }, hurt: lane.hp === 1, gone: !lane.hp, rest: !!lane.spent && p === S.now && lane.hp > 0 });
        lane.s.forEach((who, i) => {
          if (who) add(who.k, { form: 'tile', p, r: spot(i), z: 2, what: who.a >= 0 ? { letter: who.a } : { card: kindOf(who.k) }, hurt: !!who.hurt, rest: !!who.spent && !who.hurt && p === S.now && (who.a < 0 || onTheTable(S, who.k).length > 0) });
        });
      });
      side.sky.forEach((u, i) => {
        if (u !== EMPTY) add(u === PARADE ? paradeOf(p) : u, { form: 'orb', p, r: T.stations[p * 3 + i], z: 3, what: u === PARADE ? { parade: true } : { card: kindOf(u) }, soon: i });
      });
      const open = p === me && !shut,
        spots = p === me ? fan(low ? { ...T.hand, y: T.hand.y + T.hand.h * 0.64 } : T.hand, side.hand.length) : theirs(side.hand.length),
        // How much of a card is under the next one.
        over = p === me && spots.length > 1 ? Math.max(0, spots[0].x + spots[0].w - spots[1].x) : 0;
      side.hand.forEach((u, i) => add(u, { form: open ? 'small' : 'back', p, r: spots[i], z: (p === me ? 20 : 4) + i, what: { card: kindOf(u) }, over: i < spots.length - 1 ? over : 0 }));
    }
    return list;
  }

  // What a card says while it lies there. It's only drawn again when that changes.
  function dress(k, spec) {
    const { what, p, form } = spec;
    if (form === 'back') return ['back', back];
    if (form === 'small') {
      const left = isEvent(what.card) ? inTurns(S, p, what.card) : null;
      return [`small ${what.card} ${p} ${left}`, () => small(what.card, p, left)];
    }
    if (form === 'orb') return [`orb ${what.card} ${p} ${spec.soon}`, () => orb(what, p, spec.soon + 1)];
    const list = spec.gone ? [] : [...onTheTable(S, k).map(({ n, face, fee, cost }) => ({ cost: p === S.now ? fee : cost, face, lit: lit(k, n) })), ...goesOn(S, k).map(({ when, face }) => ({ when, face }))];
    return [`tile ${JSON.stringify([what, p, list])}`, () => tile(what, p, { list })];
  }

  // --- Moving things ------------------------------------------------------------------

  // Where something is this very moment, even halfway through a move.
  function whereIs(t) {
    if (!t.run || t.run.playState === 'finished') return { ...t.r };
    const m = new DOMMatrix(getComputedStyle(t.el).transform),
      w = t.r.w * m.a,
      tall = t.r.h * m.d;
    return { x: m.e + (t.r.w - w) / 2, y: m.f + (t.r.h - tall) / 2, w, h: tall };
  }
  const pose = (r, to) => {
    const s = r.w / to.w;
    return `translate(${r.x + r.w / 2 - to.w / 2}px,${r.y + r.h / 2 - to.h / 2}px) scale(${s})`;
  };
  function move(t, r, { ms = 0, delay = 0, from = null, lift = 0, easing = glide } = {}) {
    const start = from || whereIs(t),
      still = !ms || (Math.abs(start.x - r.x) < 0.5 && Math.abs(start.y - r.y) < 0.5 && Math.abs(start.w - r.w) < 0.5);
    if (t.run) t.run.cancel();
    t.run = null;
    t.r = r;
    at(t.el, r);
    if (still || !t.el.animate) return;
    const frames = [{ transform: pose(start, r) }, { transform: `translate(${r.x}px,${r.y}px) scale(1)` }];
    if (lift) {
      const mid = { w: (start.w + r.w) / 2 + r.w * lift, x: 0, y: 0 };
      mid.h = (mid.w / r.w) * r.h;
      mid.x = (start.x + start.w / 2 + r.x + r.w / 2) / 2 - mid.w / 2;
      mid.y = (start.y + start.h / 2 + r.y + r.h / 2) / 2 - mid.h / 2;
      frames.splice(1, 0, { transform: pose(mid, r) });
    }
    t.el.style.zIndex = 60 + (t.spec ? t.spec.z : 0);
    play(t, frames, { duration: ms / speed, delay: delay / speed, easing });
  }
  // Whoever picks a card up while it's still moving stops it, so nothing may move without this.
  function play(t, frames, how) {
    const run = (t.run = t.el.animate(frames, { ...how, fill: 'backwards' }));
    run.finished.then(
      () => t.run === run && ((t.run = null), t.spec && (t.el.style.zIndex = t.spec.z)),
      () => {}
    );
  }
  // One face gives way to another, wherever the card happens to be.
  function turnInto(t, sig, make, ms) {
    const old = t.inner;
    t.sig = sig;
    t.fits = '';
    t.inner = make();
    t.el.append(t.inner);
    if (!old) return;
    carry(old, t.inner);
    if (!ms || !t.inner.animate) return old.remove();
    const { offsetWidth: w0, offsetHeight: h0 } = old;
    old.style.cssText = `position:absolute;left:50%;top:50%;width:${w0}px;height:${h0}px;margin:${-h0 / 2}px 0 0 ${-w0 / 2}px`;
    const fit = t.r.w / (w0 || 1);
    old.animate([{ opacity: 1, transform: `scale(${fit})` }, { opacity: 0, transform: `scale(${fit})` }], { duration: (ms * 0.7) / speed, easing: 'ease-in', fill: 'forwards' }).finished.then(
      () => old.remove(),
      () => old.remove()
    );
    t.inner.animate([{ opacity: 0 }, { opacity: 1 }], { duration: (ms * 0.6) / speed, easing: 'ease-out' });
  }
  function create(k, spec) {
    const el = h(spec.form === 'back' ? 'span' : 'button', { class: 'm-thing', type: spec.form === 'back' ? null : 'button', 'data-k': String(k) }),
      t = { k, el, spec, r: spec.r, run: null, sig: '', inner: null };
    layer.append(el);
    things.set(k, t);
    return t;
  }
  // Backs can't be pressed and cards can, so turning one over means a new element.
  function swap(t) {
    const el = h(t.spec.form === 'back' ? 'span' : 'button', { class: 'm-thing', type: t.spec.form === 'back' ? null : 'button', 'data-k': String(t.k) });
    el.append(...t.el.childNodes);
    el.style.cssText = t.el.style.cssText;
    if (t.run) t.run.cancel();
    t.run = null;
    t.el.replaceWith(el);
    t.el = el;
  }

  // Puts everything where the match says it is. `from` says where newcomers come
  // from, and `to` where leavers go. Without them, they just fade. Whoever is in
  // `turned` shows its back first.
  function set(next, { ms = 0, from = {}, to = {}, delay = {}, lift = {}, turned = {} } = {}) {
    if (S) follow(S, next);
    S = next;
    const list = wanted();
    for (const [k, spec] of list) {
      let t = things.get(k);
      const fresh = !t,
        was = t && t.spec;
      if (fresh) t = create(k, spec);
      const start = fresh ? null : whereIs(t);
      t.spec = spec;
      if (!fresh && (was.form === 'back') !== (spec.form === 'back')) swap(t);
      t.el.toggleAttribute('data-hurt', !!spec.hurt);
      t.el.toggleAttribute('data-gone', !!spec.gone);
      t.el.toggleAttribute('data-rest', !!spec.rest);
      t.el.setAttribute('data-form', spec.form);
      t.el.setAttribute('data-time', spec.p ? 'night' : 'day');
      t.el.style.zIndex = spec.z;
      // How much of it the next card in your hand covers, and what that leaves in sight.
      if (spec.form === 'small') {
        t.el.style.setProperty('--over', `${Math.ceil(spec.over || 0)}px`);
        t.el.style.setProperty('--wide', `${Math.floor(Math.max(spec.r.w * 0.54, spec.r.w - (spec.over || 0)))}px`);
      }
      limbo.delete(k);
      const [sig, make] = dress(k, spec);
      if (turned[k]) turnInto(t, 'back', back, 0);
      if (sig !== t.sig) turnInto(t, sig, make, turned[k] ? ms : fresh ? 0 : was.form === spec.form ? Math.min(ms, 260) : ms);
      const begin = from[k] || start;
      if (fresh && !begin) {
        move(t, spec.r);
        if (ms && t.el.animate) play(t, [{ opacity: 0, transform: `translate(${spec.r.x}px,${spec.r.y}px) scale(.86)` }, { opacity: 1, transform: `translate(${spec.r.x}px,${spec.r.y}px)` }], { duration: ms / speed, delay: (delay[k] || 0) / speed, easing: glide });
      } else move(t, spec.r, { ms, from: begin, delay: delay[k] || 0, lift: lift[k] || 0 });
    }
    for (const [k, t] of [...things])
      if (!list.has(k) && !limbo.has(k)) {
        things.delete(k);
        depart(t, to[k], ms);
      }
    squeeze();
    piles();
    return list;
  }
  // Whatever has been drawn again, or has another size than before, has to fit again.
  function squeeze() {
    for (const t of things.values()) {
      if (!t.spec || !['tile', 'small'].includes(t.spec.form)) continue;
      const size = `${t.r.w} ${t.r.h} ${t.spec.over} ${t.sig}`;
      if (t.fits === size) continue;
      t.fits = size;
      fit(t.inner);
    }
  }
  // A project's number says which lane it's in. When projects change places, the numbers
  // stay where they are and the cards go, so each card gets the number of its new lane.
  function follow(old, next) {
    for (const p of [0, 1]) {
      const was = old.side[p].lanes.map((lane) => lane.id),
        is = next.side[p].lanes.map((lane) => lane.id);
      if (was.length !== is.length || is.join() === was.join() || !is.every((id) => was.includes(id))) continue;
      const cards = is.map((id) => things.get(projectKey(p, was.indexOf(id))));
      cards.forEach((t, c) => {
        if (!t) return;
        t.k = projectKey(p, c);
        t.el.dataset.k = String(t.k);
        things.set(t.k, t);
      });
    }
  }
  function depart(t, r, ms) {
    t.spec = null;
    t.el.style.pointerEvents = 'none';
    if (!ms || !t.el.animate) return t.el.remove();
    if (!r) {
      const { x, y } = t.r;
      t.el.animate([{ opacity: 1, transform: `translate(${x}px,${y}px)` }, { opacity: 0, transform: `translate(${x}px,${y}px) scale(.9)` }], { duration: (ms * 0.8) / speed, fill: 'forwards' }).finished.finally(() => t.el.remove());
      return;
    }
    const start = whereIs(t),
      s = Math.min(r.w / t.r.w, r.h / t.r.h);
    if (t.run) t.run.cancel();
    t.el.style.zIndex = 70;
    t.el
      .animate(
        [
          { transform: pose(start, t.r), opacity: 1 },
          { opacity: 1, offset: 0.75 },
          { transform: `translate(${r.x + r.w / 2 - t.r.w / 2}px,${r.y + r.h / 2 - t.r.h / 2}px) scale(${s})`, opacity: 0 }
        ],
        { duration: ms / speed, easing: glide, fill: 'forwards' }
      )
      .finished.finally(() => t.el.remove());
  }
  // The deck, the discards, and the dial.
  let topmost = null;
  function piles() {
    left.textContent = String(S.deck.length);
    deck.style.setProperty('--deep', Math.min(6, Math.ceil(S.deck.length / 9)));
    deck.toggleAttribute('data-empty', !S.deck.length);
    const u = S.bin.length ? S.bin[S.bin.length - 1] : null;
    bin.toggleAttribute('data-empty', !S.bin.length);
    count.replaceChildren(S.bin.length ? String(S.bin.length) : icon('discard'));
    if (u === topmost) return;
    topmost = u;
    thrown.replaceChildren(...(u == null ? [] : [small(kindOf(u), u % 2)]));
  }

  // --- For everybody else ----------------------------------------------------------------

  const board = {
    things,
    slots,
    rings,
    deck,
    bin,
    dial,
    faces,
    grip,
    layer,
    ground,
    limbo,
    set,
    get T() {
      return T;
    },
    get S() {
      return S;
    },
    get me() {
      return me;
    },
    get shut() {
      return shut;
    },
    get speed() {
      return speed;
    },
    set speed(x) {
      if (x === speed) return;
      speed = x;
    },
    // Who's sitting at the near side, and whether their cards are face down for now.
    sit(p, closed = false) {
      me = p;
      shut = closed;
    },
    // Which abilities can be used this moment: that's what lights their cost.
    light(fn) {
      lit = fn || (() => false);
      if (!S) return;
      for (const [k, t] of things) {
        if (!t.spec || t.spec.form !== 'tile') continue;
        const [sig, make] = dress(k, t.spec);
        if (sig !== t.sig) turnInto(t, sig, make, 0);
      }
      squeeze();
    },
    resize(W, H, extra) {
      T = arrange(W, H, extra);
      const px = (name, v) => root.style.setProperty(name, v);
      px('--u', T.u.toFixed(4));
      px('--t', T.tile.em.toFixed(2) + 'px');
      px('--h', T.places[0].h + 'px');
      px('--em', T.em.toFixed(2) + 'px');
      px('--card', (T.hand.card.w / 9.86).toFixed(2) + 'px');
      root.toggleAttribute('data-wide', T.wide);
      root.toggleAttribute('data-small', T.small);
      root.setAttribute('data-tile', T.tile.side ? 'side' : 'tall');
      root.toggleAttribute('data-lines', T.tile.lines);
      root.toggleAttribute('data-tiny', T.wide && T.places[0].w < 111);
      root.toggleAttribute('data-short', !T.wide && T.places[0].h < 73);
      root.toggleAttribute('data-narrow', W < 350);
      px('--w', T.places[0].w + 'px');
      root.toggleAttribute('data-brief', T.hand.card.w >= 108);
      root.toggleAttribute('data-flat', T.hand.card.h < 74);
      slots.forEach((el, i) => at(el, T.places[i]));
      rings.forEach((el, i) => at(el, T.stations[i]));
      at(deck, T.deck);
      at(bin, T.bin);
      at(dial, T.dial);
      at(grip, T.hand);
      // The path events take across the sky.
      arc.setAttribute('viewBox', `0 0 ${W} ${Math.max(1, T.sky)}`);
      arc.style.cssText = `width:${W}px;height:${T.sky}px;display:${T.wide ? 'block' : 'none'}`;
      const [a, b, c, d, e, f] = [2, 1, 0, 3, 4, 5].map((i) => [T.stations[i].x + T.stations[i].w / 2, T.stations[i].y + T.stations[i].h / 2]),
        out = (p, q) => [p[0] - (q[0] - p[0]) * 0.9, p[1] + (p[1] - q[1]) * 1.3],
        line = (list) => list.map((p, i) => (i ? 'L' : 'M') + p.map((n) => n.toFixed(1)).join(' ')).join('');
      arc.innerHTML = `<path stroke="#5b1f36" d="${line([out(a, b), a, b, c, [W / 2, c[1] - 6 * T.u]])}"/><path stroke="#dfe0ff" d="${line([[W / 2, d[1] - 6 * T.u], d, e, f, out(f, e)])}"/>`;
      if (S) set(S);
      return T;
    },
    // The middle of something, for a beam to start from or end at.
    middle(k) {
      const t = things.get(k),
        r = t ? whereIs(t) : null;
      return r && { x: r.x + r.w / 2, y: r.y + r.h / 2, w: r.w, h: r.h };
    },
    rect: (k) => (things.has(k) ? whereIs(things.get(k)) : null),
    spot: (p, c, i) => T.places[p * 9 + c * 3 + seat(S ? (S.side[p].lanes[c] || { rides: 0 }).rides : 0, i)],
    who: (k) => (S ? character(S, k) : null),
    isEvent: (u) => isEvent(kindOf(u)),
    move,
    // The hand sinks out of the way while a question is asked where it was.
    lower(want) {
      if (low === want) return;
      low = want;
      root.toggleAttribute('data-low', low);
      if (S) set(S, { ms: 260 });
    },
    // A card in somebody's fingers.
    carry(k, x, y, w) {
      const t = things.get(k);
      if (!t) return;
      if (t.run) t.run.cancel();
      t.run = null;
      const s = w / t.r.w;
      t.el.style.zIndex = 90;
      t.held = { x: x - w / 2, y: y - (t.r.h * s) / 2, w, h: t.r.h * s };
      t.el.style.transform = `translate(${x - t.r.w / 2}px,${y - t.r.h / 2}px) scale(${s})`;
    },
    drop(k) {
      const t = things.get(k);
      if (!t || !t.held) return null;
      const r = t.held;
      t.held = null;
      return r;
    },
    // In pieces, or gone already, whatever the match says for another moment.
    vanish(k) {
      const t = things.get(k);
      if (t) t.el.style.visibility = 'hidden';
    },
    // While their whole cards are being read, the small ones step aside.
    hide(...list) {
      for (const [k, t] of things) t.el.toggleAttribute('data-away', list.includes(k));
    },
    // The sun has something to press, and the moon hasn't: it's the computer's turn.
    turn(p, words) {
      dial.toggleAttribute('data-night', p === 1);
      faces.forEach((f, i) => f.firstChild.replaceChildren(words[i] || svg(glyphs.moon)));
    },
    // What a card gives when it's thrown away, shown on the discards while you're holding it.
    lure(toss = '') {
      if (lure.dataset.toss === toss) return;
      lure.dataset.toss = toss;
      lure.replaceChildren(...(toss ? [chit(toss)] : []));
    },
    // Time that runs faster when somebody is in a hurry, and stops with the game.
    wait: (ms) => new Promise((done) => waits.add({ until: clock + ms, done })),
    frame(dt) {
      clock += dt * 1000 * speed;
      for (const w of waits)
        if (clock >= w.until) {
          waits.delete(w);
          w.done();
        }
    },
    clear() {
      for (const t of things.values()) t.el.remove();
      things.clear();
      for (const w of waits) w.done();
      waits.clear();
      limbo.clear();
      low = false;
      root.removeAttribute('data-low');
      S = null;
      topmost = null;
      thrown.replaceChildren();
      board.lure();
    }
  };
  return board;
}
