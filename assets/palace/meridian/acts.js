// What it looks like when something happens. The rules write down what they did,
// one entry at a time, and every entry keeps the table as it stood right after it.
// Here each of them is played, and then the table is put the way it says.
import { back, chit, linesOf, stand, unfold, whole } from './card.js';
import { card, cast, events, parade as theParade } from './cards.js';
import { cut, impress } from './press/performance.js';
import { NOW, PARADE, isAnomaly, isProject, kindOf, place as placeOf, projectKey } from './rules.js';
import { paradeOf } from './board.js';
import { clamp, h, rest } from './ui.js';
import { corners } from './words.js';

const glide = 'cubic-bezier(.25,.75,.2,1)';

export function createActs({ root, board, place, beams, hud, sound, calm }) {
  let seen = null,
    run = 0,
    // The whole card in the middle, for long enough to see what it is, and whether
    // somebody wants to read all of it.
    shown = null,
    reading = false,
    // The event that's going on, which is where its beams come from, and whoever
    // is about to join.
    going = null,
    coming = null,
    names = ['Day', 'Night'];
  const heard = [],
    paid = [],
    flying = new Set(),
    known = new Map(),
    // Where your cards were when you played them, if they weren't in your hand.
    left = {},
    wait = (ms) => board.wait(ms),
    mine = (p) => p === board.me && !board.shut,
    sideOf = (S, k) => (isProject(k) ? Math.floor((k - 100) / 3) : Math.floor(placeOf(S, k) / 9)),
    nudge = (el, frames, ms, more) => el && el.animate && el.animate(frames, { duration: ms / board.speed, easing: 'ease-out', ...more });

  // A printed ability plays on its source, at the same pace as the table.
  // For passive abilities use the visible, live card in the lane. Never use
  // the concealed face of an anomaly or look behind a player's hand.
  function perform(face, cue, ms = 810, delay = 0, n = 0) {
    if (!calm.matches && face) impress(face, { cue, duration: ms / board.speed, delay: delay / board.speed, alternate: n === 1 });
  }
  const playOn = (k, ...args) => perform(board.things.get(k)?.inner, ...args);
  function trait(S, p, id, except) {
    for (const lane of S.side[p].lanes)
      for (const who of lane.s)
        if (who && who.k !== except && who.a < 0 && !who.hurt && kindOf(who.u) === id) {
          playOn(who.k, 'trait', 770);
          return;
        }
  }

  // --- Where things are ---------------------------------------------------------------

  // The clock tower, which is where whatever crosses the sky ends up.
  function tower(big = 1) {
    const { T } = board,
      d = T.stations[0].w * 1.3 * big;
    return { x: T.W / 2 - d / 2, y: T.wide ? Math.max(2, T.sky * 0.42 - d / 2) : T.line - d / 2, w: d, h: d };
  }
  const mid = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2, w: r.w, h: r.h });
  function source(by) {
    if (by === PARADE || (going != null && by === going)) return mid(tower());
    return board.middle(by) || mid(board.T.bin);
  }
  function boxOf(el) {
    const base = root.getBoundingClientRect(),
      r = el.getBoundingClientRect();
    return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2 };
  }
  // Your light is at the bottom and theirs is in the corner.
  const lamps = (p) => boxOf(p === board.me ? hud.lights : hud.foeLights),
    lantern = (p) => boxOf(p === board.me ? hud.lantern : hud.foeName);

  function show(S, how) {
    seen = S;
    board.set(S, how);
    money();
  }
  // Only the light has changed. The card it was for is still in somebody's fingers.
  function pay(S) {
    seen = S;
    money();
  }
  const money = () => paid.forEach((fn) => fn(seen));

  // --- The whole card, in the middle --------------------------------------------------

  function centre() {
    const { T } = board,
      em = Math.min(T.em, (T.W - 28) / 18.72, (T.H - 14) / 26.2),
      w = 18.72 * em,
      tall = 26.2 * em;
    return { x: (T.W - w) / 2, y: (T.H - tall) / 2, w, h: tall, em };
  }
  // Long enough to take it in. Less, once you've seen it before.
  function glance(id) {
    const n = known.get(id) || 0,
      signs = linesOf(id === PARADE ? theParade : card(id)).reduce((sum, { face }) => sum + face.length, 0);
    known.set(id, n + 1);
    return clamp(760 + signs * 9, 900, 1600) * (n ? (n > 2 ? 0.55 : 0.7) : 1);
  }
  // Half a turn. One face gives way to the other when both are seen from the side,
  // because not every browser hides the back of things.
  const turnOver = (el, from, leaving) =>
    nudge(
      el,
      [0, 90, 90, 180].map((d, i) => ({ transform: `perspective(1400px) rotateY(${from - d}deg)`, opacity: i < 2 === leaving ? 1 : 0, offset: d / 180 })),
      430,
      { easing: glide, fill: leaving ? 'forwards' : 'none' }
    );
  async function present(key, what, p, { from, hold = 900, facing, resolve, ...spec }) {
    dismiss();
    const r = centre(),
      front = whole(what, p, { notes: corners(what), ...spec }),
      other = facing === 'back' && root.animate && h('div', { class: 'm-other' }, back()),
      el = h('div', { class: 'm-show', style: `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;--em:${r.em}px` }, h('div', { class: 'm-flip' }, front, other));
    root.append(el);
    shown = { key, el, r, front };
    // Point at it or press it, and it explains itself. Nothing goes on until you're done.
    rest(el, (on) => shown && shown.el === el && !shown.kept && read(on));
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!shown || shown.el !== el) return;
      sound.play('pick');
      read(!shown.kept, true);
    });
    const begin = from ? `translate(${from.x + from.w / 2 - r.x - r.w / 2}px,${from.y + from.h / 2 - r.y - r.h / 2}px) scale(${from.w / r.w})` : 'scale(.86)';
    nudge(el, [{ transform: begin, opacity: from ? 1 : 0 }, { opacity: 1, offset: 0.4 }, { transform: 'none', opacity: 1 }], 430, { easing: glide });
    if (other) {
      turnOver(front, 180, false);
      turnOver(other, 0, true).finished.finally(() => other.remove());
    }
    // A scheduled event performs when it reaches the clock, not while
    // it is being announced. An immediate event keeps this same print.
    if (resolve || what.parade)
      perform(front, 'resolve', Math.min(1120, hold + 90), 285);
    if (spec.foot) tossMark(front, 305);
    await wait(430 + hold);
  }
  function read(on, kept = false) {
    if (!shown) return;
    shown.kept = on && kept;
    if (on === reading) return;
    reading = on;
    const { el, r, front } = shown;
    unfold(front, on, () => stand(el, { ...r }, r.em, board.T, { up: 0.5 }));
  }
  // Puts it away, and says where it was, for whoever takes over from there.
  function dismiss(to, ms = 300) {
    if (!shown) return null;
    const { el, r } = shown;
    shown = null;
    reading = false;
    if (!el.animate || !ms) el.remove();
    else {
      const go = to ? `translate(${to.x + to.w / 2 - r.x - r.w / 2}px,${to.y + to.h / 2 - r.y - r.h / 2}px) scale(${to.w / r.w})` : 'scale(.94)';
      nudge(el, [{ transform: 'none', opacity: 1 }, { opacity: to ? 1 : 0, offset: 0.7 }, { transform: go, opacity: 0 }], ms, { easing: glide, fill: 'forwards' }).finished.finally(() => el.remove());
    }
    return r;
  }

  // --- A beam, and what it does -----------------------------------------------------------

  function shake(k, much = 1) {
    const t = board.things.get(k);
    if (!t || calm.matches) return;
    const d = 5 * much * Math.max(0.7, board.T.u);
    nudge(t.inner, [0, -d, d * 0.8, -d * 0.5, d * 0.25, 0].map((x) => ({ transform: `translateX(${x}px)` })), 330);
  }
  function quake(much) {
    if (calm.matches) return;
    const d = much * Math.max(0.6, board.T.u);
    for (const el of [board.layer, board.ground, place.el])
      nudge(el, [[0, 0], [-d, d * 0.6], [d * 0.8, -d * 0.7], [-d * 0.5, -d * 0.3], [d * 0.3, d * 0.2], [0, 0]].map(([x, y]) => ({ transform: `translate(${x}px,${y}px)` })), 520);
  }
  function colorsOf(k) {
    const t = board.things.get(k),
      look = t && t.inner && getComputedStyle(t.inner);
    return look ? ['--s1', '--s2', '--s3'].map((n) => look.getPropertyValue(n).trim() || '#c98') : ['#c98'];
  }
  function land(e) {
    const { k, S, gone, by } = e,
      p = sideOf(seen, k),
      at = board.middle(k),
      project = isProject(k);
    flying.delete(k);
    // Nobody hears about it before it has happened.
    heard.forEach((fn) => fn(e, seen));
    if (at) {
      beams.hit(at, 1 - p);
      const r = board.rect(k),
        c = Math.min(r.w, r.h);
      // The first hit breaks off a corner, and the second does the rest.
      if (gone) beams.shatter(r, colorsOf(k));
      else beams.shatter({ x: r.x + r.w - c * 0.35, y: r.y, w: c * 0.35, h: c * 0.4 }, colorsOf(k), 3);
    }
    sound.play(gone ? (project ? 'fall' : 'shatter') : 'hit');
    if (!gone) sound.play('crack');
    if (gone && !project) board.vanish(k);
    if (gone && project) quake(9);
    show(S, { ms: 200 });
    if (!gone || project) shake(k, by === k ? 0.7 : 1.2);
  }

  // --- One for every kind of entry ----------------------------------------------------------

  const all = {
    async open({ S, p }) {
      const { T } = board,
        delay = {},
        from = {};
      for (let c = 0; c < 3; c++) {
        const k = 100 + p * 3 + c,
          r = T.places[p * 9 + c * 3];
        delay[k] = c * 130;
        from[k] = T.wide ? { ...r, x: r.x + (p ? 1 : -1) * r.w * 1.7 } : { ...r, y: r.y + (p ? -1 : 1) * r.h * 2.4 };
      }
      show(S, { ms: 720, from, delay });
      for (let c = 0; c < 3; c++) wait(420 + c * 130).then(() => sound.play('stand', p));
      await wait(p ? 900 : 340);
    },
    async turn({ S, p }) {
      board.turn(p, names);
      place.turn(p);
      sound.play('turn', p);
      show(S, { ms: 260 });
      await wait(560);
    },
    async supply({ S }) {
      sound.play('supply');
      show(S);
      await wait(240);
    },
    async draw({ S, p, u }, log, i) {
      const next = log[i + 1],
        more = next && next.t === 'draw';
      sound.play('card');
      show(S, { ms: 440, from: { [u]: board.T.deck }, lift: { [u]: 0.12 }, turned: mine(p) ? { [u]: true } : {} });
      await wait(more ? 130 : 330);
    },
    async drop(e) {
      await away(e, 0.6);
    },
    async toss(e) {
      if (e.lab) return void pay(e.S);
      await away(e, 0.85);
    },
    async pay({ S }) {
      pay(S);
    },
    async play({ S, p, u, cost }) {
      const r = board.rect(u);
      coming = u;
      if (mine(p)) board.limbo.add(u);
      pay(S);
      if (mine(p)) return;
      const id = kindOf(u);
      board.vanish(u);
      show(S, { ms: 260 });
      sound.play('flip');
      await present(u, { card: id }, p, { from: r, facing: 'back', cost, hold: glance(id) });
    },
    async join({ S, p, k, a }, log, i) {
      const from = {};
      coming = null;
      if (a >= 0) from[k] = board.T.deck;
      else if (shown && shown.key === k) from[k] = dismiss(null, 170);
      else if (left[k]) from[k] = left[k];
      delete left[k];
      sound.play('card');
      show(S, { ms: 420, from, turned: a >= 0 ? { [k]: true } : {}, lift: a >= 0 ? { [k]: 0.2 } : {} });
      const previous = log[i - 1];
      const freePort = a < 0 && kindOf(k) === 'pirate' && previous?.t === 'play' &&
        previous.u === k && S.side[p].lanes.some(l => !l.hp && l.s.some(w => w?.k === k));
      const cue = a >= 0 ? 'anomaly' : freePort || kindOf(k) === 'oli' ? 'trait' : 'arrive';
      playOn(k, cue, 730, 184);
      trait(S, p, 'oli', k);
      if (a < 0) {
        // Only a paid play can use the once-a-turn discount in this lane.
        if (previous?.t === 'play' && previous.u === k && previous.cost < card(kindOf(k)).cost) {
          const c = S.side[p].lanes.findIndex(l => l.id === 'course' && l.s.some(w => w?.k === k));
          if (c >= 0) playOn(projectKey(p, c), 'discount');
        }
      }
      await wait(330);
      sound.play(a >= 0 ? 'letter' : 'stand', p);
      const at = board.middle(k);
      if (a >= 0 && at) beams.ring(at, p, 0.7);
      await wait(150);
    },
    async slide({ S }, log, i) {
      show(S, { ms: 260 });
      const next = log[i + 1];
      await wait(next && next.t === 'hit' ? 60 : 200);
    },
    async leave({ S, k, u, to }) {
      const r = board.rect(k),
        t = board.things.get(k),
        lost = t && t.el.style.visibility === 'hidden';
      if (to === 'hand' && u !== k) return void (show(S, { ms: 420, from: { [u]: r } }), sound.play('card'), await wait(120));
      if (to === 'hand') sound.play('card');
      show(S, { ms: lost ? 160 : 400, to: { [k]: to === 'deck' ? board.T.deck : board.T.bin } });
      await wait(lost ? 40 : to === 'hand' ? 110 : 260);
    },
    async hit(e, log, i) {
      const { k, by } = e;
      let more = false;
      if (!flying.has(k)) {
        // Whatever the same card hits in one go is hit together.
        const volley = [];
        for (const x of log.slice(i)) {
          if (x.t === 'hit' && x.by === by && !volley.some((y) => y.k === x.k)) volley.push(x);
          else if (!['leave', 'slide'].includes(x.t)) break;
        }
        const p = 1 - sideOf(seen, k),
          // No beam from somebody who only takes their place.
          self = by === k || (by != null && by === coming);
        volley.forEach((x, n) => {
          flying.add(x.k);
          const to = board.middle(x.k);
          if (!self && to) wait(n * 70).then(() => beams.beam(source(by), to, by === PARADE || going === by ? p : sideOf(seen, by) === 1 ? 1 : sideOf(seen, by) === 0 ? 0 : p));
        });
        if (!self) {
          sound.play('beam', p);
          await wait(250);
        }
        more = volley.length > 1;
      }
      if (isAnomaly(k)) playOn(k, 'shield', 395);
      land(e);
      const next = log.slice(i + 1).find((x) => x.t === 'hit' || !['leave', 'slide'].includes(x.t));
      if (next && next.t === 'hit' && flying.has(next.k)) return wait(more ? 90 : 70);
      await wait(e.gone ? (isProject(k) ? 980 : 430) : 380);
    },
    async use({ S, p, k, n, encore }) {
      sound.play('use', p);
      show(S, { ms: 160 });
      if (encore) trait(S, p, 'atlas', k);
      if (!isProject(k) && n === (cast[board.things.get(k)?.spec.what.card]?.does.length ?? 0))
        trait(S, p, 'chairman', k);
      await speakUp(k, p, n);
    },
    async mimic({ S, k, p, of, n }) {
      show(S);
      sound.play('use', sideOf(S, k));
      playOn(of, 'copied', 610, 0, n);
      await speakUp(k, p);
    },
    async speak({ S, k, n }) {
      show(S);
      sound.play('use', sideOf(S, k));
      await speakUp(k, sideOf(S, k), n);
    },
    async heal({ S, k, by }, log, i) {
      const at = board.middle(k),
        next = log[i + 1];
      if (at) beams.mend(at);
      sound.play('heal');
      await wait(120);
      show(S, { ms: 300 });
      await wait(next && next.t === 'heal' && next.by === by ? 90 : 420);
    },
    async rebuild({ S, k }) {
      sound.play('rebuild');
      const at = board.middle(k);
      if (at) {
        beams.ring(at, sideOf(S, k), 1.6);
        beams.mend(at);
      }
      await wait(200);
      show(S, { ms: 460 });
      const t = board.things.get(k);
      playOn(k, 'rebuild', 760, 130);
      if (t && !calm.matches) nudge(t.inner, [{ transform: 'translateY(12%) scale(.94)' }, { transform: 'translateY(-3%) scale(1.02)', offset: 0.7 }, { transform: 'none' }], 520);
      await wait(620);
    },
    async reveal({ S, k, u }) {
      const r = board.rect(k);
      sound.play('flip');
      board.vanish(k);
      show(S, { ms: 460, from: { [u]: r }, lift: { [u]: 0.25 } });
      const t = board.things.get(u);
      playOn(u, 'reveal', 780, 200);
      if (t && !calm.matches) nudge(t.inner, [{ transform: 'rotateY(180deg)' }, { transform: 'none' }], 460);
      await wait(620);
    },
    async light({ S, p, n, by }) {
      await beams.motes(by === 'lantern' ? lantern(p) : source(by), lamps(p), n, p);
      sound.play('light');
      show(S);
      await wait(160);
    },
    async lantern({ S, p, held }) {
      sound.play('lantern');
      if (!held) return void pay(S);
      pay(S);
      await beams.motes(lamps(p), lantern(p), 1, p);
      show(S);
      await wait(200);
    },
    async cheer({ S, p, from, to }) {
      if (to < 0) return void (show(S), sound.play('no'), await wait(300));
      sound.play('cheer');
      const key = paradeOf(p),
        { T } = board,
        far = T.stations[p * 3 + 2];
      if (to === NOW) {
        if (from < 0) trait(S, p, 'dreamer');
        return void pay(S);
      }
      show(S, { ms: 460, from: from < 0 ? { [key]: { ...far, x: far.x + (T.wide ? (p ? 1 : -1) * far.w * 1.6 : -far.w * 0.4), y: far.y + (T.wide ? far.h * 0.5 : 0) } } : {}, lift: { [key]: 0.35 } });
      await wait(360);
      const at = board.middle(key);
      if (at) beams.ring(at, p, 0.6);
      await wait(260);
    },
    async move({ S, p, u, to }) {
      const key = u === PARADE ? paradeOf(p) : u;
      sound.play('move');
      show(S, { ms: 380, lift: { [key]: 0.2 } });
      await wait(320);
      if (!to) {
        const at = board.middle(key);
        if (at) beams.ring(at, p, 0.45);
      }
    },
    async book({ S, p, u, slot }) {
      const id = kindOf(u),
        hidden = !mine(p),
        r = left[u] || board.rect(u);
      delete left[u];
      if (slot === NOW && events[id].lead && S.side[p].sent === 1) trait(S, p, 'dreamer');
      if (hidden || slot === NOW) {
        board.limbo.delete(u);
        board.vanish(u);
        show(S, { ms: 260 });
        sound.play('flip');
        await present(u, { card: id }, p, { from: r, facing: hidden ? 'back' : null, cost: card(id).cost, left: slot === NOW ? 0 : slot + 1, hold: slot === NOW ? 240 : glance(id) });
        if (slot === NOW) return;
        const was = dismiss(null, 170);
        const t = board.things.get(u);
        if (t) t.el.style.visibility = '';
        show(S, { ms: 460, from: { [u]: was } });
      } else {
        board.limbo.delete(u);
        show(S, { ms: 480, from: { [u]: r } });
      }
      sound.play('card');
      await wait(400);
      const at = board.middle(u);
      if (at) beams.ring(at, p, 0.5);
      await wait(200);
    },
    async event({ S, p, u }) {
      const id = kindOf(u),
        from = board.rect(u),
        already = shown && shown.key === u;
      going = u;
      if (!already) {
        board.vanish(u);
        show(S, { ms: 200 });
        beams.ring(mid(tower()), p, 1.4);
        sound.play('flip');
        await present(u, { card: id }, p, { from: from || tower(), left: 0, resolve: true, hold: glance(id) * 0.9 });
      } else {
        show(S, { ms: 200 });
        const hold = glance(id) * 0.8;
        perform(shown.front, 'resolve', Math.min(hold + 100, 1050));
        await wait(hold);
      }
      dismiss(tower(0.6), 280);
      await wait(200);
      if (id !== 'lightning') {
        sound.play('sky', id);
        beams.sky(id, p);
        await wait(calm.matches ? 300 : 760);
      }
    },
    async parade({ S, p }) {
      const key = paradeOf(p),
        from = board.rect(key);
      going = null;
      sound.play('parade');
      show(S, { ms: 420, to: { [key]: tower() } });
      const { T } = board,
        at = mid(tower());
      beams.ring(at, p, 1.6);
      if (!calm.matches) beams.confetti(T.wide ? { x: T.W / 2, y: T.sky } : at, 70);
      await present(key, { parade: true }, p, { from: from || tower(), left: 0, hold: glance(PARADE) });
      dismiss(tower(0.6), 260);
      await wait(180);
    },
    async ride({ S, k, rides }) {
      sound.play('move');
      show(S, { ms: 560, lift: { [k]: 0.08 } });
      await wait(560);
      const at = board.middle(k);
      if (rides === 3 && at) beams.ring(at, sideOf(S, k), 1.5);
    },
    async lab({ S }) {
      sound.play('flip');
      throwAway(h('div', { class: 'm-loose' }, back()), board.T.deck, board.T.bin, 340);
      await wait(190);
      show(S);
      await wait(60);
    },
    async lane({ S, p, c, by }) {
      const { T } = board,
        spots = [0, 1, 2].map((s) => T.places[p * 9 + c * 3 + s]),
        x = Math.min(...spots.map((r) => r.x)),
        y = Math.min(...spots.map((r) => r.y)),
        el = h('i', { class: 'm-flash', style: `left:${x}px;top:${y}px;width:${Math.max(...spots.map((r) => r.x + r.w)) - x}px;height:${Math.max(...spots.map((r) => r.y + r.h)) - y}px` });
      show(S);
      root.append(el);
      const gone = nudge(el, [{ opacity: 0 }, { opacity: 0.9, offset: 0.25 }, { opacity: 0 }], 620);
      gone ? gone.finished.finally(() => el.remove()) : el.remove();
      if (typeof by === 'number' && by >= 0 && by < 66 && kindOf(by) === 'lightning') {
        const lane = S.side[p].lanes[c];
        sound.play('sky', 'lightning');
        beams.sky('lightning', 1 - p, lane.s.filter(Boolean).map((who) => board.middle(who.k)).filter(Boolean));
        // Lightning needs no beam of its own.
        lane.s.forEach((who) => who && flying.add(who.k));
        await wait(320);
      } else await wait(180);
    },
    async wipe({ S, by }) {
      show(S, { ms: 200 });
      const at = board.middle(by) || mid(tower());
      beams.ring(at, 0, 7);
      quake(6);
      await wait(260);
    },
    async bare({ S }) {
      show(S);
      await wait(240);
    },
    // Everybody at once, each to their new place.
    async arrange({ S }) {
      sound.play('move');
      show(S, { ms: 460 });
      await wait(520);
    },
    async shuffle({ S }) {
      sound.play('shuffle');
      for (let i = 0; i < 5; i++) wait(i * 70).then(() => throwAway(h('div', { class: 'm-loose' }, back()), board.T.bin, board.T.deck, 320));
      await wait(560);
      show(S);
      await wait(160);
    },
    async end({ S }) {
      pay(S);
    },
    async over({ S, why, win }) {
      show(S, { ms: 200 });
      if (why === 'eleven') {
        const c = S.side[win].lanes.findIndex(l => l.id === 'wrapped' && l.hp > 0);
        if (c >= 0) playOn(projectKey(win, c), 'eleven', 840);
      }
      await wait(420);
    }
  };

  // A card that leaves a hand for the discards. Theirs is turned over on the way, and in
  // its corner shines what they get for it.
  function tossMark(card, delay = 0) {
    if (calm.matches || !card) return;
    nudge(card.querySelector('.m-chit'), [
      { transform: 'none' }, { transform: 'rotate(-15deg) scale(1.25)', offset: .42 }, { transform: 'none' }
    ], delay ? 560 : 310, { delay: delay / board.speed });
  }
  async function away({ S, p, u, effect }, slow) {
    const id = kindOf(u),
      r = left[u] || board.rect(u);
    delete left[u];
    board.limbo.delete(u);
    if (mine(p)) {
      sound.play('card');
      const t = board.things.get(u);
      if (effect) tossMark(t?.inner);
      if (t && r) board.move(t, t.r, { from: r });
      show(S, { ms: 420, to: { [u]: board.T.bin } });
      return wait(330);
    }
    board.vanish(u);
    show(S, { ms: 260 });
    sound.play('flip');
    // What it could have done doesn't matter any more, only what it's thrown away for.
    await present(u, { card: id }, p, { from: r, facing: 'back', hold: glance(id) * slow, foot: chit(effect || 'discard') });
    sound.play('card');
    dismiss(board.T.bin, 300);
    await wait(200);
  }
  // Whoever is doing something steps forward for a moment.
  async function speakUp(k, p = sideOf(seen, k), n) {
    const t = board.things.get(k);
    if (t) {
      perform(t.inner, 'power', mine(p) ? 740 : 1000, 0, n);
      const line = t.inner.querySelector(`.m-line[data-of~="${n}"]`);
      nudge(t.inner, [{ transform: 'none' }, { transform: 'translateY(-4%) scale(1.035)', offset: 0.3 }, { transform: 'translateY(-4%) scale(1.035)', offset: 0.75 }, { transform: 'none' }], mine(p) ? 420 : 1000);
      if (line) nudge(line, [{ transform: 'none' }, { transform: 'translateY(-18%) scale(1.3)', offset: 0.3 }, { transform: 'translateY(-18%) scale(1.3)', offset: 0.75 }, { transform: 'none' }], mine(p) ? 420 : 1000);
    }
    await wait(mine(p) ? 150 : 720);
  }
  function throwAway(el, a, b, ms) {
    root.append(el);
    el.style.cssText = `left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px`;
    const go = nudge(el, [{ transform: 'none' }, { transform: `translate(${b.x + b.w / 2 - a.x - a.w / 2}px,${b.y + b.h / 2 - a.y - a.h / 2}px) scale(${b.w / a.w})` }], ms, { easing: glide, fill: 'forwards' });
    go ? go.finished.finally(() => el.remove()) : el.remove();
  }

  return {
    get seen() {
      return seen;
    },
    set names(list) {
      names = list;
    },
    // Whether you're reading the card in the middle, and a way to put an end to that.
    get reading() {
      return reading;
    },
    read,
    // Where a card was when you let go of it.
    leftAt(k, r) {
      if (r) left[k] = r;
    },
    onEntry: (fn) => heard.push(fn),
    onMoney: (fn) => paid.push(fn),
    set(S, how) {
      show(S, how);
    },
    async play(log) {
      const now = ++run;
      for (let i = 0; i < log.length; i++) {
        const e = log[i];
        if (going != null && ['turn', 'end', 'play', 'book', 'use'].includes(e.t) && e.u !== going) going = null;
        if (e.t !== 'hit') heard.forEach((fn) => fn(e, seen));
        try {
          await all[e.t](e, log, i);
        } catch (error) {
          // The match goes on, whatever happens to its pictures.
          console.error('Meridian couldn’t show', e.t, error);
        }
        if (now !== run) return;
      }
      if (!log.length) return;
      dismiss(null, 160);
      flying.clear();
      board.limbo.clear();
      show(log[log.length - 1].S, { ms: 240 });
    },
    forget() {
      run++;
      cut(root);
      going = coming = null;
      seen = null;
      flying.clear();
      known.clear();
      for (const k of Object.keys(left)) delete left[k];
      if (shown) shown.el.remove();
      shown = null;
      reading = false;
      for (const el of root.querySelectorAll('.m-loose,.m-flash,.m-show')) el.remove();
    }
  };
}
