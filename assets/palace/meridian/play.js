// A match, from the first turn to the last: whose decision it is, what pressing
// something means right now, and what the table says about it.
import { chit, icon, moveIt, whole } from './card.js';
import { card, cast, isEvent, tosses } from './cards.js';
import { NOW, PARADE, act, character, clone, isProject, kindOf, legal, mover, place, projectKey, whereTo } from './rules.js';
import { aloud, asked, asks, brief, coming, corners, facts, jot, low, nameOf, refusals, tell, waits } from './words.js';
import { cornersNow, fatal, goesOn, inTurns, inYourHand, onTheTable, pack, secret, when } from './desk.js';
import { levels, think } from './bot.js';
import { paradeOf } from './board.js';
import { fan, pointed, seat } from './table.js';
import { finger, h, keyed, pointing } from './ui.js';

const harm = new Set('damage theirPick back jab destroy spare lose fold parade thirdStop laneDamage laneDestroy'.split(' ')),
  mend = new Set(['heal', 'revive', 'rebuild']),
  // Questions about the cards you're holding.
  inHand = new Set(['shed', 'cycle', 'feed', 'keep', 'dropIn']),
  needsHand = new Set([...inHand, 'fold']),
  borrowed = new Set(['mimic', 'lastWords', 'atOnce']),
  sides = ['Day', 'Night'],
  // What stands on the way for want of light, wherever that happens.
  poor = 'Not enough {light}',
  doing = { shed: 'Discard it', cycle: 'Discard it', feed: 'Discard it', keep: 'Keep it', dropIn: 'Play it' },
  // There's no sign for these two.
  needsWord = { keep: 'Keep', dropIn: 'Play' };

export function createPlay({ root, box = root, board, place: scenery, reader, glance, acts, hud, sound, memory, front, over }) {
  let S = null,
    game = { mode: 'cpu', names: ['You', 'Night'] },
    live = 0,
    busy = true,
    // Whether it's the computer that's busy.
    theirs = false,
    // What you've picked up or pressed, since when, and what the mouse is over.
    sel = null,
    since = 0,
    peek = null,
    past = [],
    tale = [],
    // The card of yours that's about to stand somewhere else.
    moving = null,
    // The turn in which the computer has seen to where its cards stand.
    tidied = 0,
    thought = null,
    shut = false,
    carrying = null,
    tip = null,
    later = 0,
    soonest = 0,
    stats = {};
  // What pressing the table does right now, worked out in `refresh`.
  let mean = { does: new Map(), spots: [], lanes: [] };
  const lanes = h('div', { class: 'm-lanes' });
  board.layer.after(lanes);

  const two = () => game.mode === 'two',
    // Night is somebody on another phone: { duel, wire }, the match you share and the line
    // between you. On your own phone you're always Day.
    far = () => game.far || null,
    human = (p) => two() || p === 0,
    me = () => board.me,
    yours = () => !!S && S.step === 'play' && !busy && human(mover(S)),
    same = (a, b) => a && b && a.t === b.t && a.k === b.k,
    line = () => (game.script ? game.script.lines[game.at] : null),
    // The table as it looks, which is a little behind while things are happening.
    now = () => (busy && acts.seen ? acts.seen : S),
    pace = () => (memory.fast ? 1.7 : 1),
    hurry = () => (board.speed = Math.max(board.speed, 3.4)),
    whose = () => sides.map((name, p) => (p === me() ? 'your' : `${name}’s`)),
    // No card is open any more.
    close = () => (reader.hide(true), glance.hide(true), board.hide()),
    faces = () => ['End turn', two() && 'End turn'],
    // Whether there's anything to take back.
    back = () => !game.script && (far() ? far().duel.back : past.length) > 0;

  // --- Whose move it is --------------------------------------------------------------

  async function begin(next, about) {
    stop();
    const mine = live;
    S = next;
    game = { mode: 'cpu', names: ['You', 'Night'], salt: (Math.random() * 1e6) | 0, at: 0, r: 0, ...about };
    tale = about.tale || [];
    stats = { parades: 0, events: 0, letters: [], ...about.stats };
    // Whoever chose their projects last is still looking at the screen.
    shut = two() && about.holder !== S.first;
    board.sit(two() ? S.first : 0, shut);
    board.speed = pace();
    acts.names = faces();
    const log = S.log.splice(0);
    save();
    board.turn(S.now, faces());
    scenery.turn(S.now);
    if (about.laid || !log.length) acts.set(clone(S), { ms: about.laid ? 500 : 0 });
    if (log.length) await present(log);
    if (mine !== live) return;
    go();
  }
  // Whoever leaves the table finds it the way it was. Between two phones, the match itself is
  // kept with the room they're in.
  function save() {
    const told = { tale: tale.slice(-12), stats };
    if (far()) far().told(told);
    else if (!game.script) memory.keep('match', { S: pack(S), game: { mode: game.mode, level: game.level, names: game.names }, ...told });
  }
  function stop() {
    live++;
    clearTimeout(later);
    clearTimeout(soonest);
    thought = null;
    busy = true;
    theirs = false;
    hud.seek(false);
    sel = peek = moving = carrying = tip = null;
    tidied = 0;
    past = [];
    mean = { does: new Map(), spots: [], lanes: [] };
    lanes.replaceChildren();
    hud.answer([]);
    close();
    root.removeAttribute('data-carry');
    board.dial.removeAttribute('data-thinking');
  }
  async function go() {
    const mine = live;
    // Nobody touches the table while it changes hands.
    busy = true;
    if (S.step === 'over') {
      refresh();
      if (!far()) memory.keep('match', null);
      return over({ S, game, stats });
    }
    save();
    const p = mover(S);
    theirs = !human(p);
    if (theirs) return ponder(p);
    // You have to see the table to choose something on it.
    if (S.ask) sel = null;
    if (two()) {
      const hand = !S.ask || needsHand.has(S.ask.why);
      if (hand && (p !== me() || shut)) await sit(p, S.ask);
      else if (!hand && p !== me() && !shut) hide();
      if (mine !== live) return;
    }
    busy = false;
    board.speed = pace();
    refresh();
    speak();
  }

  // Two people, one screen: hands stay face down until the right one is looking.
  function hide() {
    shut = true;
    board.sit(me(), true);
    board.set(clone(S), { ms: 260 });
  }
  async function sit(p, asked) {
    const mine = live;
    if (!shut) hide();
    sel = null;
    refresh();
    await front.curtain(p, asked ? 'There’s something for you to decide.' : 'It’s your turn.');
    if (mine !== live) return;
    shut = false;
    board.sit(p);
    sound.play('card');
    board.set(clone(S), { ms: 520 });
    office();
    await board.wait(420);
  }
  async function present(log) {
    const mine = live;
    busy = true;
    refresh();
    if (two()) {
      const cut = log.findIndex((e) => e.t === 'turn' && (e.p !== me() || shut));
      if (cut >= 0) {
        await acts.play(log.slice(0, cut + 1));
        if (mine !== live) return;
        await sit(log[cut].p);
        if (mine !== live) return;
        return acts.play(log.slice(cut + 1));
      }
    }
    return acts.play(log);
  }

  // The computer thinks a little on every frame, so that nothing ever stutters. Somebody on
  // another phone takes as long as they like.
  function ponder(p) {
    refresh();
    board.dial.toggleAttribute('data-thinking', true);
    if (far()) {
      thought = { far: true, since: performance.now(), least: 120, mine: live };
      speak();
    } else if (game.script) thought = { move: game.script.rival[game.r++](S), done: true, since: performance.now(), least: 620, mine: live };
    // It moves its cards last, so there's nothing left to think about after that.
    else if (tidied === S.turn && !S.ask) thought = { move: { do: 'end' }, done: true, since: performance.now(), least: 260, mine: live };
    else thought = { gen: think(S, p, levels[game.level ?? 1], game.salt), since: performance.now(), least: memory.fast ? 160 : S.ask ? 420 : 340, mine: live };
  }
  function tick() {
    if (!thought) return;
    if (thought.far) return listen(thought);
    const t = thought,
      until = performance.now() + (t.hint ? 7 : 5);
    while (!t.done && performance.now() < until) {
      const step = t.gen.next();
      if (step.done) {
        t.done = true;
        t.move = step.value;
      }
    }
    if (!t.done || performance.now() - t.since < t.least / Math.max(1, board.speed)) return;
    thought = null;
    hud.seek(false);
    board.dial.removeAttribute('data-thinking');
    if (t.mine !== live) return;
    if (t.hint) return suggest(t.move);
    act(S, t.move);
    if (t.move.do === 'move') tidied = S.turn;
    past = [];
    present(S.log.splice(0)).then(() => t.mine === live && go());
  }

  // What the other one has done, one thing after the other. If you've been away, there may be
  // a lot of it, and then it goes faster.
  function listen(t) {
    const { duel } = far();
    if (performance.now() - t.since < t.least / Math.max(1, board.speed) || !duel.waiting) return;
    const did = duel.next();
    thought = null;
    board.dial.removeAttribute('data-thinking');
    if (duel.waiting > 2) board.speed = Math.max(board.speed, Math.min(3.4, 1 + duel.waiting / 4));
    if (did.back) {
      hud.say('Night takes it back');
      return relay(did.S);
    }
    if (!act(S, did.move)) return anew();
    present(S.log.splice(0)).then(() => t.mine === live && go());
  }
  // The table as it was, or as it has to be.
  function relay(next) {
    S = next;
    S.log = [];
    forget();
    close();
    sound.play('card');
    acts.set(clone(S), { ms: 340 });
    go();
  }
  // The match isn't where this table is. It's laid out again from the beginning.
  function anew() {
    if (far()) begin({ ...far().duel.table(), log: [] }, { ...game, tale, stats, laid: true });
  }

  // --- Making a move -------------------------------------------------------------------

  function no(face, sentence) {
    sound.play('no');
    hud.no(face, sentence);
  }
  function make(move, sure) {
    if (!yours()) return;
    const step = line();
    if (step && step.allow && !step.allow(S, move)) return no(step.say);
    if (step && !step.allow) return no();
    if (!sure && !game.script && fatal(S, move)) return warn(move);
    const before = clone(S),
      who = mover(S),
      mine = live;
    // The card goes on from wherever it is: in the air, or open for reading.
    const u = move.u !== undefined ? move.u : inHand.has(S.ask && S.ask.why) ? move.pick : null;
    if (typeof u === 'number') acts.leftAt(u, board.drop(u) || (sel && sel.k === u ? reader.rect : null));
    if (!act(S, move)) return no();
    if (far()) far().duel.say(move);
    const log = S.log.splice(0);
    if (secret(log, who)) past = [];
    else past.push({ S: before, at: game.at });
    if (step) game.at++;
    forget();
    // With the keyboard, you were on a place that's taken now.
    if (board.slots.includes(document.activeElement) || board.rings.includes(document.activeElement)) root.focus({ preventScroll: true });
    close();
    present(log).then(() => mine === live && go());
  }
  // Whatever was open, picked up or suggested doesn't matter any more.
  function forget() {
    sel = peek = moving = tip = null;
    if (thought && thought.hint) thought = null;
    hud.seek(false);
    clearTimeout(soonest);
  }
  // A card of yours goes to stand somewhere else. Nothing else comes of it, so nobody has
  // to wait. `from` is where you were holding it.
  function shift(k, at, from) {
    if (!yours()) return false;
    const step = line(),
      move = { do: 'move', steps: [{ k, at }] },
      before = clone(S);
    if (step && !(step.allow && step.allow(S, move))) return no(step.allow && step.say), false;
    if (!act(S, move)) return no(), false;
    if (far()) far().duel.say(move);
    const [e] = S.log.splice(0);
    past.push({ S: before, at: game.at });
    if (step) game.at++;
    forget();
    close();
    if (board.slots.includes(document.activeElement)) root.focus({ preventScroll: true });
    sound.play('card');
    acts.set(clone(S), { ms: from ? 260 : 340, from: from ? { [e.k]: from } : {}, lift: from ? {} : { [e.k]: 0.1 } });
    hear(e, before);
    go();
    return true;
  }
  // Where one of your cards could go, as far as the lesson lets it.
  function places(k) {
    if (!yours() || S.ask || Math.floor(place(S, k) / 9) !== S.now) return [];
    const step = line();
    return whereTo(S, k).filter((at) => !step || (step.allow && step.allow(S, { do: 'move', steps: [{ k, at }] })));
  }
  // Who's there already, if anybody is. A project only ever changes places with another.
  function standsAt(k, at) {
    if (isProject(k)) return projectKey(S.now, at);
    const who = S.side[S.now].lanes[at >> 1].s[at & 1];
    return who ? who.k : null;
  }
  function pickUp(k) {
    forget();
    moving = k;
    sound.play('pick');
    refresh();
    speak(true);
    const t = board.things.get(k);
    if (t) t.el.focus({ preventScroll: true });
  }
  function warn(move) {
    front.ask('Destroy your own last project?', 'You would lose the match.', 'Keep it', 'Destroy it', () => make(move, true));
  }
  function undo() {
    if (!yours() || !back()) return;
    const was = past.pop() || {};
    if (far()) {
      const { duel } = far();
      if (!duel.say({ do: 'undo' })) return;
      was.S = duel.table();
    }
    game.at = was.at ?? game.at;
    relay(was.S);
    speak(true);
  }
  function hint() {
    if (!yours() || thought || game.script || far()) return;
    hud.seek(true);
    thought = { gen: think(clone(S), mover(S), levels[2], 5), since: performance.now(), least: 0, mine: live, hint: true };
  }
  function suggest(move) {
    if (!yours()) return;
    const [first] = move.steps || [];
    tip = first ? { do: 'move', ...first, other: standsAt(first.k, first.at) } : move;
    peek = moving = null;
    const name = (k) => low(nameOf(S, k)),
      u = move.do === 'play' || move.do === 'event' || (move.do === 'toss' && move.u !== 'lantern') ? move.u : null;
    sel = move.do === 'use' || first ? { t: 'table', k: tip.k } : u != null ? { t: 'hand', k: u } : null;
    refresh();
    // What it's about lights up, so all that's left to say is what to do with it.
    const [face, sentence] = {
      play: () => [`Try ${name(move.u)}`, `Try playing ${name(move.u)} in front of ${name(projectKey(S.now, move.at >> 1))}.`],
      event: () => [`Try ${name(move.u)}`, `Try playing ${name(move.u)}.`],
      use: () => [`Try ${name(move.k)}`, `Try using ${name(move.k)}.`],
      toss: () => (move.u === 'lantern' ? ['Try the lantern', 'Try using the light in your lantern.'] : [`Try {discard} ${name(move.u)}`, `Try discarding ${name(move.u)} to ${tosses[card(kindOf(move.u)).toss]}.`]),
      draw: () => ['Try {draw}', 'Try drawing a card.'],
      lantern: () => ['Try the lantern', 'Try keeping 1 light in the lantern.'],
      move: () => [`Try {shift} ${name(tip.k)}`, tip.other == null ? `Try moving ${name(tip.k)} in front of ${name(projectKey(S.now, tip.at >> 1))}.` : `Try letting ${name(tip.k)} and ${name(tip.other)} change places.`],
      end: () => ['End your turn', 'You could end your turn here.'],
      choose: () => (move.pick == null ? ['Leave it', 'You could leave it.'] : ['Try this one', 'The one that’s lit looks like the best choice.'])
    }[move.do]();
    hud.say(face, { sentence });
  }

  // --- What there is to press -----------------------------------------------------------------

  function select(next) {
    if (same(sel, next)) next = null;
    forget();
    sel = next;
    since = performance.now();
    sound.play('pick');
    refresh();
    speak(true);
  }
  // Reading without pressing anything, at any time: rest on a card for a moment, or for a
  // little longer while you're choosing something. In your hand it opens at once.
  function glimpse(what) {
    if (carrying != null) return;
    clearTimeout(soonest);
    if (same(peek, what)) return;
    const open = () => {
      if (what.t === 'hand' && !same(peek, what)) sound.play('hover');
      peek = what;
      read();
    };
    if (what.t === 'hand') return open();
    soonest = setTimeout(open, peek ? 90 : yours() && (S.ask || sel || moving != null) ? 380 : 220);
  }
  function unglimpse() {
    clearTimeout(soonest);
    if (!peek) return;
    soonest = setTimeout(() => {
      peek = null;
      read();
    }, 70);
  }

  // What pressing things would do, card by card.
  function meanings() {
    const does = new Map(),
      spots = [],
      columns = [],
      say = (k, tone, press, label) => does.set(k, { tone, press, label });
    if (!yours()) return { does, spots, lanes: columns };
    const p = mover(S),
      q = S.ask;
    if (q) {
      const tone = harm.has(q.why) ? 'harm' : mend.has(q.why) ? 'mend' : 'pick',
        choose = (pick) => () => make({ do: 'choose', pick });
      if (q.why === 'laneDamage' || q.why === 'laneDestroy') for (const c of q.list) columns.push({ c, p: 1 - p, tone, press: choose(c) });
      else if (q.why === 'anomaly' || q.why === 'slot') {
        for (const at of q.list) {
          const who = S.side[p].lanes[at >> 1].s[at & 1];
          if (who) say(who.k, tone, choose(at), 'Put it here, and move the other one along');
          else spots.push({ at, tone, press: choose(at) });
        }
      } else if (q.why === 'advance')
        for (const n of q.list) {
          const side = Math.floor(n / 3),
            u = S.side[side].sky[n % 3];
          say(u === PARADE ? paradeOf(side) : u, tone, choose(n), 'Move it closer');
        }
      else if (borrowed.has(q.why)) for (const n of q.list) say(Math.floor(n / 10), tone, () => select({ t: 'table', k: Math.floor(n / 10) }), 'Choose');
      else if (inHand.has(q.why)) for (const u of q.list) say(u, tone, choose(u), doing[q.why]);
      else if (!['either', 'pushBack', 'lab'].includes(q.why)) for (const k of q.list) if (typeof k === 'number') say(k, tone, choose(k), 'Choose');
      return { does, spots, lanes: columns, asking: true };
    }
    if (moving != null) {
      for (const at of places(moving)) {
        const other = standsAt(moving, at),
          k = moving,
          press = (from) => shift(k, at, from);
        if (other == null) spots.push({ at, tone: 'pick', press });
        else say(other, 'swap', press, 'Change places');
      }
      return { does, spots, lanes: columns };
    }
    // The lesson shows where to before you've picked anybody up.
    if (!sel && line() && line().allow)
      for (const k of board.things.keys()) if (!isProject(k)) for (const at of places(k)) if (standsAt(k, at) == null) spots.push({ at, tone: 'pick', press: () => shift(k, at) });
    // With one of your cards open, the free places are one press away.
    if (sel && sel.t === 'table') for (const at of places(sel.k)) if (standsAt(sel.k, at) == null) spots.push({ at, tone: 'soft', press: () => shift(sel.k, at) });
    if (sel && sel.t === 'hand' && S.side[p].hand.includes(sel.k)) {
      const info = inYourHand(S, sel.k),
        u = sel.k;
      for (const at of info.spots) {
        const who = S.side[p].lanes[at >> 1].s[at & 1];
        if (who) say(who.k, info.full ? 'harm' : 'pick', () => make({ do: 'play', u, at }), info.full ? 'Destroy it and play here' : 'Play here, and move the other one along');
        else spots.push({ at, tone: 'pick', price: info.price(at) === info.cost ? null : info.price(at), press: () => make({ do: 'play', u, at }) });
      }
      if (info.event && !info.why) spots.push({ sky: info.slot, tone: 'pick', press: () => make({ do: 'event', u }) });
      spots.push({ bin: true, tone: 'soft', press: () => make({ do: 'toss', u }) });
    }
    return { does, spots, lanes: columns };
  }

  // --- Lighting the table --------------------------------------------------------------------------

  const flag = (el, name, v) => (v ? el.setAttribute(name, v === true ? '' : v) : el.removeAttribute(name));

  function refresh() {
    if (!S || S.step === 'draft') return;
    mean = meanings();
    const { does, spots, asking } = mean,
      can = yours(),
      p = S.step === 'play' ? mover(S) : 0,
      step = line(),
      wanted = can && step ? wants(step) : null,
      usable = new Set(),
      playable = new Set();
    if (can && !S.ask)
      for (const m of legal(S)) {
        if (m.do === 'use') usable.add(m.k).add(`${m.k} ${m.n}`);
        if (m.do === 'play' || m.do === 'event') playable.add(m.u);
      }
    board.light((k, n) => usable.has(`${k} ${n}`));

    for (const [k, t] of board.things) {
      if (!t.spec || t.spec.form === 'back') continue;
      const { el, spec } = t,
        m = does.get(k),
        held = spec.form === 'small',
        want = wanted && wanted.has(k),
        shownIt = step && !step.allow && can && step.at && step.at.includes(k),
        away = asking && !m && !mean.lanes.length && k !== S.ask.by && (!inHand.has(S.ask.why) || held);
      flag(el, 'data-lit', m && (!wanted || want) ? m.tone : want || shownIt ? 'pick' : '');
      flag(el, 'data-ready', can && !sel && moving == null && !asking && !wanted && usable.has(k));
      flag(el, 'data-dim', away);
      flag(el, 'data-chosen', (!!sel && sel.k === k) || moving === k);
      flag(el, 'data-tip', !!tip && (tip.k === k || tip.u === k || tip.other === k || tip.pick === k || (borrowed.has(S.ask && S.ask.why) && Math.floor(tip.pick / 10) === k)));
      // Whatever you can't play right now is paler. During their turn it's all yours to read.
      if (held) flag(el, 'data-off', can && !want && (S.ask ? !m : !playable.has(k)));
      el.setAttribute('aria-label', label(k, spec, m));
    }
    // Places to stand, and where an event would go.
    const lit = new Map();
    for (const spot of spots) {
      if (spot.bin || spot.sky != null) continue;
      const lane = S.side[p].lanes[spot.at >> 1];
      lit.set(p * 9 + (spot.at >> 1) * 3 + seat(lane.rides, spot.at & 1), { ...spot, name: `In front of ${low(nameOf(S, projectKey(p, spot.at >> 1)))}${spot.price == null ? '' : `, for ${spot.price} light`}` });
    }
    board.slots.forEach((el, i) => {
      const spot = lit.get(i),
        off = spot && wanted && !wanted.has('spot' + spot.at);
      flag(el, 'data-lit', spot ? (off ? 'soft' : spot.tone) : '');
      flag(el, 'data-tip', !!spot && !!tip && (tip.at === spot.at || tip.pick === spot.at));
      // Where it costs something else than what the card says.
      flag(el, 'data-price', spot && spot.price != null ? String(spot.price) : '');
      el.tabIndex = spot ? 0 : -1;
      flag(el, 'aria-hidden', spot ? '' : 'true');
      if (spot) el.setAttribute('aria-label', spot.name + '.');
    });
    const sky = spots.find((s) => s.sky != null);
    board.rings.forEach((el, i) => {
      const here = sky && sky.sky !== NOW && i === p * 3 + sky.sky;
      flag(el, 'data-lit', here ? 'pick' : '');
      el.tabIndex = here ? 0 : -1;
      el.setAttribute('aria-label', here ? `Play it. It happens ${when(sky.sky)}.` : `${i < 3 ? 'Day' : 'Night'}, ${['next turn', 'in 2 turns', 'in 3 turns'][i % 3]}. Empty.`);
    });
    flag(board.bin, 'data-lit', spots.some((s) => s.bin) && !wanted ? 'soft' : '');
    column();
    office();
    answers();
    read();
  }
  // Whole lanes, when it's a lane that has to be chosen.
  function column() {
    const { T } = board;
    lanes.replaceChildren(
      ...mean.lanes.map(({ c, p, tone, press }) => {
        const all = [0, 1, 2].map((s) => T.places[p * 9 + c * 3 + s]),
          x = Math.min(...all.map((r) => r.x)),
          y = Math.min(...all.map((r) => r.y)),
          el = h('button', {
            class: 'm-lane',
            type: 'button',
            'data-lit': tone,
            'aria-label': `The lane of ${low(nameOf(S, projectKey(p, c)))}.`,
            style: `left:${x - 3}px;top:${y - 3}px;width:${Math.max(...all.map((r) => r.x + r.w)) - x + 6}px;height:${Math.max(...all.map((r) => r.y + r.h)) - y + 6}px`,
            onclick: press
          });
        flag(el, 'data-tip', !!tip && tip.pick === c);
        return el;
      })
    );
  }
  function label(k, spec, m) {
    const T = now(),
      { form } = spec;
    let text;
    if (form === 'small') text = `${card(kindOf(k)).name}, in your hand. Costs ${card(kindOf(k)).cost} light.`;
    else if (form === 'orb') text = `${k >= 900 ? 'The Parade' : card(kindOf(k)).name}. ${(coming(T, k, whose()) || { text: '' }).text}`.trim();
    else text = `${nameOf(T, k)}. ${facts(T, k).join(' ')}`.trim();
    return m ? `${text} ${m.label}.` : text;
  }
  // What a step of the lesson is waiting for, as cards and places to light.
  function wants(step) {
    const set = new Set();
    if (!step.allow) return set;
    for (const m of legal(S)) {
      if (!step.allow(S, m)) continue;
      if (m.do === 'play') set.add(m.u).add('spot' + m.at);
      else if (m.do === 'choose') set.add(m.pick).add('spot' + m.pick);
      else if (m.do === 'end') set.add('end');
      else set.add(m.k ?? m.u);
    }
    for (const k of board.things.keys()) for (const at of places(k)) set.add(k).add('spot' + at).add(standsAt(k, at));
    return set;
  }

  // Your light, theirs, and what's left to do.
  function office() {
    if (!S || S.step === 'draft') return;
    const T = now(),
      p = me(),
      side = T.side[p],
      foe = T.side[1 - p],
      free = yours() && !S.ask,
      step = line(),
      left = free && legal(S).some((m) => !['toss', 'end', 'lantern'].includes(m.do) || m.u === 'lantern');
    hud.mine({ light: side.light, held: side.lantern, can: free && !step && !side.lantern && side.light >= 1, open: free && !step && side.lantern === 2 });
    hud.theirs({ name: two() ? sides[1 - p] : 'Night', light: foe.light, held: foe.lantern, cards: foe.hand.length, away: far() && far().wire.away });
    hud.tool('undo', yours() && back());
    hud.tool('hint', yours() && !game.script && !far());
    hud.tool('history', tale.length > 0);
    const { dial, deck } = board;
    dial.disabled = !free;
    flag(dial, 'data-off', yours() && !!S.ask);
    flag(dial, 'data-done', free && (step ? wants(step).has('end') : !left));
    dial.setAttribute('aria-label', free ? 'End your turn' : `${game.names[S.now] === 'You' ? 'Your' : `${game.names[S.now]}’s`} turn`);
    flag(deck, 'data-lit', free && !step && side.light >= 2 ? 'soft' : '');
    flag(deck, 'data-tip', !!tip && tip.do === 'draw');
    flag(dial, 'data-tip', !!tip && tip.do === 'end');
    flag(hud.lantern, 'data-tip', !!tip && (tip.do === 'lantern' || tip.u === 'lantern'));
    deck.setAttribute('aria-label', `Draw a card for 2 light. ${T.deck.length} ${T.deck.length === 1 ? 'card is' : 'cards are'} left in the deck.`);
    // While you're holding a card, the discards show what they'd give you for it.
    const inHands = carrying ?? (sel && sel.t === 'hand' ? sel.k : null);
    board.lure(spotBin() && inHands != null && side.hand.includes(inHands) ? card(kindOf(inHands)).toss : '');
    board.bin.setAttribute('aria-label', spotBin() ? 'Discard it here.' : `The discards. ${T.bin.length} ${T.bin.length === 1 ? 'card' : 'cards'}.`);
  }
  const spotBin = () => mean.spots.find((s) => s.bin);

  // --- Reading a card -------------------------------------------------------------------------------

  // The one thing to do with an open card that isn't in one of its corners.
  const button = (inside, name, go, tip) => h('button', { class: 'm-do', type: 'button', 'aria-label': name, title: name, 'data-tip': tip, onclick: go }, inside);
  // It can't be done, and the card says why, right there.
  function refuse(e) {
    const el = e.currentTarget;
    el.dataset.told = '';
    sound.play('no');
    hud.no('', el.querySelector('.m-why').textContent);
    if (el.animate) el.animate([0, -6, 5, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 260 });
    reader.refit();
  }
  // Everything there is to know about a card: what's on it, what's in its corners, and how
  // it's doing. With `pin`, there are buttons for what you can do with it.
  function view(what, pin) {
    const { t, k } = what,
      T = now();
    if (t === 'hand') {
      const p = me(),
        id = kindOf(k),
        c = card(id),
        event = isEvent(id),
        turn = yours() && mover(S) === p,
        spec = { what: { card: id }, p, side: p, notes: corners({ card: id }), cost: c.cost, corner: chit(c.toss), at: pin && !event && turn && !S.ask ? 'aside' : 'over' };
      if (turn && S.ask) {
        const why = pin && S.ask.list.includes(k) && inHand.has(S.ask.why) && S.ask.why;
        if (why) spec.foot = button(needsWord[why] || icon('discard'), doing[why], () => make({ do: 'choose', pick: k }));
      } else if (turn) {
        const info = inYourHand(S, k);
        spec.notes = cornersNow(S, k);
        spec.unpaid = info.poor;
        if (event) spec.left = inTurns(S, p, id);
        if (pin) spec.corner = chit(c.toss, { idle: info.idle, tip: hinted('toss', k), go: () => make({ do: 'toss', u: k }) });
        if (pin && event && !info.why) spec.foot = button('Play', `Play it. ${info.when}`, () => make({ do: 'event', u: k }), hinted('event', k));
      }
      return spec;
    }
    if (t === 'bin') {
      const id = kindOf(k),
        { cost, toss } = card(id);
      return { what: { card: id }, p: k % 2, notes: corners({ card: id }), cost, corner: chit(toss) };
    }
    if (t === 'sky') {
      const p = k >= 900 ? k - 900 : [0, 1].find((x) => T.side[x].sky.includes(k));
      if (p === undefined || (k >= 900 && !T.side[p].sky.includes(PARADE))) return null;
      const soon = coming(T, k, whose());
      return { what: k >= 900 ? { parade: true } : { card: kindOf(k) }, p, notes: [soon], left: soon.turns };
    }
    const at = place(T, k);
    if (at < 0) return null;
    const p = Math.floor(at / 9),
      lane = T.side[p].lanes[Math.floor((at % 9) / 3)],
      who = isProject(k) ? null : character(T, k),
      own = yours() && p === S.now && !S.ask && !(who && who.a >= 0 && !onTheTable(T, k).length),
      // Which of the abilities on the table you want to use.
      wanted = yours() && S.ask && borrowed.has(S.ask.why) ? S.ask.list.filter((n) => Math.floor(n / 10) === k) : [],
      gone = isProject(k) && !lane.hp,
      letter = who && who.a >= 0;
    let rows = gone ? [] : [
      ...onTheTable(T, k).map((a) => ({ cost: own ? a.fee : a.cost, face: a.face, per: a.per, text: a.text, why: own && a.why, told: !a.rests, go: own && pin && (() => make({ do: 'use', k, n: a.n })), no: own && pin && refuse, tip: hinted('use', k) && tip.n === a.n })),
      ...goesOn(T, k)
    ];
    if (wanted.length)
      rows = wanted.map((n) => {
        const { cost, face, per, text } = cast[kindOf(k)].does[n % 10];
        return { cost, face, per, text, go: pin && (() => make({ do: 'choose', pick: n })), tip: !!tip && tip.pick === n };
      });
    return {
      what: letter ? { letter: who.a } : who ? { card: kindOf(k) } : { project: lane.id },
      p,
      // What a letter is stands on every one of them.
      rows: letter && !rows.length ? null : rows,
      corner: pin && places(k).length ? moveIt({ tip: hinted('move', k), go: () => pickUp(k) }) : null,
      notes: [{ text: facts(T, k).join(' ') }],
      hurt: who ? who.hurt : lane.hp === 1,
      gone,
      at: 'beside'
    };
  }
  const hinted = (does, k) => !!tip && tip.do === does && (tip.u === k || tip.k === k);

  const keyOf = (what) => `${what.t}${what.k}`;
  // One card, in one of the two readers. Says whether there's anything to read.
  function lay(where, what, pin, more) {
    const spec = what && (what.t !== 'hand' || (!shut && now().side[me()].hand.includes(what.k))) ? view(what, pin) : null;
    if (!spec) return where.hide(), false;
    const { what: thing, p, at, side, ...rest } = spec,
      drawn = (el) => el && el.outerHTML;
    where.show({
      key: keyOf(what),
      sig: JSON.stringify([thing, p, { ...rest, corner: drawn(rest.corner), foot: drawn(rest.foot) }, pin, S.turn, !!tip]),
      make: () => whole(thing, p, { ...rest, full: true }),
      from: what.t === 'bin' ? board.T.bin : board.rect(what.k),
      at,
      side,
      pin,
      ...more
    });
    return true;
  }
  // The card you've pressed stays open, and the one you point at opens as well. A phone has
  // room for one of them, and there it's the one your finger stays on.
  function read() {
    if (!S || S.step === 'draft') return close();
    const { wide } = board.T,
      free = carrying == null,
      open = free && (!wide && peek && peek.hold ? peek : sel),
      point = free && wide && !same(peek, sel) && peek,
      // It goes on from where it was when you only pointed at it.
      over = open && glance.key === keyOf(open) && glance.rect;
    if (over) glance.hide(true);
    const list = [lay(reader, open, open === sel, { over }) && open];
    // Whatever you were reading isn't there any more.
    if (open && open === sel && !list[0]) sel = null;
    list.push(lay(glance, point, false, { taken: sel && reader.rect }) && point);
    board.hide(...list.filter((x) => x && x.t === 'hand' && wide).map((x) => x.k));
  }

  // --- Questions with answers that aren't on the table ------------------------------------------------

  function answers() {
    const list = [];
    if (yours() && S.ask) {
      const { why, list: options, may } = S.ask,
        choose = (pick) => () => make({ do: 'choose', pick });
      if (why === 'either') list.push({ face: '{light}', name: 'Gain 1 light', first: true, go: choose('light') }, { face: '{anomaly}', name: 'Gain an anomaly', first: true, go: choose('anomaly') });
      if (why === 'fold' && options.includes('cards')) list.push({ face: '{discard:×2}', name: 'Discard 2 cards instead', first: true, go: choose('cards') });
      if (why === 'pushBack') list.push({ face: '{event:+1}', name: 'Push them back', first: true, go: choose('yes') });
      // Two of them may well give the same.
      if (why === 'lab') for (const [toss, u] of new Map(options.map((u) => [card(kindOf(u)).toss, u]))) list.push({ face: `{${toss}}`, name: sentence(tosses[toss]), first: true, go: choose(u) });
      if (may) list.push({ face: 'Skip', name: `Skip. ${refusals[why] || ''}`.trim(), go: choose(null) });
    }
    hud.answer(list);
    board.lower(list.length > 0 && board.T.wide);
  }
  const sentence = (s) => s[0].toUpperCase() + s.slice(1);

  // --- What the table says -----------------------------------------------------------------------------

  // What to do now: a sign and a few words to look at, and a sentence to listen to.
  function prompt() {
    const step = line();
    if (step) return [step.say, aloud(step.say)];
    const p = mover(S),
      name = two() ? `${sides[p]}. ` : '',
      turn = two() ? `${sides[p]}’s turn` : 'Your turn';
    if (S.ask) return [asked(S.ask), name + asks(S.ask)];
    if (sel && sel.t === 'hand') {
      const { name: it } = card(kindOf(sel.k)),
        info = inYourHand(S, sel.k);
      if (info.why) return [info.poor ? poor : info.why.slice(0, -1), info.why];
      if (info.event) return [turn, `${it} would happen ${when(info.slot)}.`];
      return info.full ? ['{destroy} Choose who makes room', `Your side is full. Choose who makes room for ${low(it)}.`] : ['Choose a place', `Choose a place for ${low(it)}.`];
    }
    if (moving != null) return [isProject(moving) ? '{shift} Choose a lane' : '{shift} Choose a place', `Choose a place for ${low(nameOf(S, moving))}. If there’s a card already, the two change places.`];
    const n = S.side[p].light;
    if (!legal(S).some((m) => !['toss', 'end', 'lantern'].includes(m.do) || m.u === 'lantern')) return ['End your turn', `${name}${n ? 'Nothing left to do.' : 'You’re out of light.'} End your turn when you’re ready.`];
    return [turn, `${turn}. You have ${n || 'no'} light.`];
  }
  // While somebody else is thinking, on a phone that may have gone quiet. Yours may as well.
  function meanwhile() {
    const { wire } = far();
    if (wire.lost) return ['You’re offline', 'You’re offline. The match goes on as soon as you’re back.'];
    if (wire.away) return [wire.left ? 'Night has left' : 'Night is away', wire.left ? 'Night has left the table.' : 'Night isn’t here at the moment.'];
    return waits(S.ask, 'Night');
  }
  // Questions go up at once. Otherwise the last thing that happened stays up a while.
  function speak(quick) {
    clearTimeout(later);
    if (far() && theirs && S.step === 'play') {
      const mine = live,
        up = () => {
          if (mine !== live || !thought) return;
          const [face, sentence] = meanwhile();
          hud.say(face, { sentence });
        };
      if (quick) up();
      else later = setTimeout(up, S.ask ? 900 : 2200);
    }
    if (!yours()) return;
    const step = line(),
      up = () => {
        if (!yours()) return;
        const [face, sentence] = prompt();
        hud.say(face, { sentence, more: !!step && !step.allow });
      };
    if (quick || S.ask || step || sel || moving != null || !hud.said) up();
    else later = setTimeout(up, 1500);
  }
  function onward() {
    if (!yours() || !line() || line().allow) return;
    game.at++;
    sound.play('press');
    refresh();
    speak();
  }
  acts.onEntry(hear);
  function hear(e, before) {
    if (!S) return;
    clearTimeout(later);
    const readers = { who: two() ? sides : ['You', 'Night'], me: two() ? -1 : 0 },
      text = tell(e, before, readers),
      face = brief(e, before, readers);
    // A sign all by itself says nothing that you don't see happen.
    if (text && e.t !== 'over') hud.say(/^\{[^}]*\}$/.test(face) ? null : face, { sentence: text });
    if (face) {
      const of = typeof e.k === 'number' ? (isProject(e.k) ? Math.floor((e.k - 100) / 3) : Math.floor(Math.max(0, place(before || e.S, e.k)) / 9)) : 0,
        p = e.p ?? of;
      jot(tale, { t: e.t, p: e.t === 'hit' ? 1 - p : p }, text, readers, face);
    }
    if (e.t === 'parade' && human(e.p)) stats.parades++;
    if (e.t === 'event' && human(e.p)) stats.events++;
    if (e.t === 'join' && e.a >= 0 && human(e.p)) {
      if (!stats.letters.includes(e.a)) stats.letters.push(e.a);
      memory.letter(e.a);
    }
  }
  acts.onMoney(() => S && S.step !== 'draft' && (office(), peek && read()));

  // --- Fingers and mice ------------------------------------------------------------------------------------

  const whatIs = (k) => ({ t: board.things.get(k) && board.things.get(k).spec.form === 'orb' ? 'sky' : 'table', k }),
    thingAt = (e) => {
      const el = e.target.closest && e.target.closest('.m-thing');
      return el && board.things.has(+el.dataset.k) ? +el.dataset.k : null;
    };
  let quiet = 0;
  // While something is happening, a press only opens a card to read it. The computer waits
  // until you have, and a move of your own goes on.
  function look(what) {
    acts.read(false);
    if (!theirs) hurry();
    select(what);
  }
  // The first press on a card is there to read it, and so is the one that puts it away.
  // Two in a row do the obvious thing, and on a keyboard they can take their time.
  const twice = (keys) => keys || performance.now() - since < 450;
  function pressCard(k, keys) {
    const t = board.things.get(k);
    if (!t || !t.spec || t.spec.form === 'back') return outside();
    if (t.spec.form === 'small') return pressHand(k, keys);
    if (busy) return look(whatIs(k));
    const m = mean.does.get(k);
    if (m) return m.press();
    // The card you're moving stays where it is after all.
    if (moving === k) return outside();
    if (sel && sel.k === k && twice(keys) && again(k)) return;
    select(whatIs(k));
  }
  function again(k) {
    if (!yours() || S.ask || Math.floor(place(S, k) / 9) !== S.now) return false;
    const fine = onTheTable(S, k).filter((a) => a.free);
    if (fine.length !== 1) return false;
    make({ do: 'use', k, n: fine[0].n });
    return true;
  }
  function pressHand(u, keys) {
    if (busy) return look({ t: 'hand', k: u });
    const m = mean.does.get(u);
    if (sel && sel.k === u && yours()) {
      if (m) return m.press();
      if (!S.ask && twice(keys)) {
        const info = inYourHand(S, u);
        if (info.event && !info.why) return make({ do: 'event', u });
        if (!info.event && info.spots.length === 1) return make({ do: 'play', u, at: info.spots[0] });
      }
    }
    // A choice between your own cards needs one press with a mouse, and a look first with a finger.
    if (m && board.T.wide && matchMedia('(hover: hover)').matches) return m.press();
    select({ t: 'hand', k: u });
  }

  board.layer.addEventListener('click', (e) => {
    const k = thingAt(e);
    if (k == null) return;
    e.stopPropagation();
    if (performance.now() < quiet) return;
    pressCard(k, keyed(e));
  });
  // Rest the mouse on a card, and the whole one opens. It's the mouse that has to move: a
  // card that comes to lie under it doesn't open.
  let resting = null;
  function hover(e) {
    if (!pointing(e) || !S) return;
    // While you choose a lane, there's something to press on top of the cards.
    const el = e.target.closest('.m-thing') ? e.target : document.elementsFromPoint(e.clientX, e.clientY).find((x) => x.closest('.m-thing')),
      k = el ? +el.closest('.m-thing').dataset.k : null,
      t = board.things.get(k);
    if (k === resting || !t || !t.spec || t.spec.form === 'back' || t.spec.form === 'small') return;
    resting = k;
    glimpse(whatIs(k));
  }
  function unhover(e) {
    const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.m-thing');
    if (finger(e) || resting == null || (to && +to.dataset.k === resting)) return;
    resting = null;
    unglimpse();
  }
  for (const el of [board.layer, lanes]) {
    el.addEventListener('pointermove', hover);
    el.addEventListener('pointerout', unhover);
  }
  // The one on top of the discards, unless that's where a card is about to go.
  board.bin.addEventListener('pointermove', (e) => {
    const { bin } = S ? now() : { bin: [] };
    if (pointing(e) && bin.length && !spotBin() && resting !== 'bin') glimpse({ t: (resting = 'bin'), k: bin[bin.length - 1] });
  });
  board.bin.addEventListener('pointerout', unhover);
  // Hold a finger on a card to read it.
  board.layer.addEventListener('pointerdown', (e) => {
    const k = thingAt(e);
    if (e.pointerType === 'mouse' || k == null || !S) return;
    const { clientX: x, clientY: y } = e,
      timer = setTimeout(() => {
        quiet = performance.now() + 4000;
        peek = { ...whatIs(k), hold: true };
        read();
      }, 430);
    const end = () => {
      clearTimeout(timer);
      if (peek && peek.hold) {
        quiet = performance.now() + 350;
        peek = null;
        read();
      }
      for (const n of ['pointerup', 'pointercancel']) removeEventListener(n, end);
      removeEventListener('pointermove', moved);
    };
    const moved = (ev) => Math.hypot(ev.clientX - x, ev.clientY - y) > 12 && end();
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, end);
    addEventListener('pointermove', moved);
  });
  // Your own cards in play can be picked up and put down somewhere else.
  board.layer.addEventListener('pointerdown', (e) => {
    const k = thingAt(e);
    if (k == null || e.button > 0 || !e.isPrimary || carrying != null || !places(k).length) return;
    const base = box.getBoundingClientRect(),
      r = board.rect(k),
      point = (ev) => [ev.clientX - base.left, ev.clientY - base.top],
      [X0, Y0] = point(e),
      // It stays under your finger the way you got hold of it.
      middle = (ev) => [ev.clientX - base.left - X0 + r.x + r.w / 2, ev.clientY - base.top - Y0 + r.y + r.h / 2],
      over = (ev) => target(...middle(ev)) || target(...point(ev));
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      if (carrying == null) {
        const [X, Y] = point(ev);
        if (Math.hypot(X - X0, Y - Y0) < (e.pointerType === 'mouse' ? 7 : 12)) return;
        if (!places(k).length) return stop();
        forget();
        moving = carrying = k;
        root.toggleAttribute('data-carry', true);
        board.things.get(k).el.toggleAttribute('data-held', true);
        sound.play('card');
        refresh();
        speak(true);
      }
      board.carry(k, ...middle(ev), r.w * 1.07);
      aim(over(ev));
    };
    const stop = () => {
      removeEventListener('pointermove', move);
      for (const n of ['pointerup', 'pointercancel']) removeEventListener(n, end);
    };
    const end = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      stop();
      if (carrying !== k) return;
      // The click that follows isn't meant for anything.
      quiet = performance.now() + 350;
      const to = ev.type === 'pointerup' && over(ev),
        t = board.things.get(k),
        from = board.drop(k);
      aim(null);
      carrying = null;
      root.removeAttribute('data-carry');
      t.el.removeAttribute('data-held');
      if (to && to.press(from)) return;
      moving = null;
      if (from) board.move(t, t.r, { from, ms: 240 });
      refresh();
      speak(true);
    };
    addEventListener('pointermove', move);
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, end);
  });
  // With the keyboard, whatever has the focus is open for reading.
  board.layer.addEventListener('focusin', (e) => {
    const k = thingAt(e);
    if (k == null || !e.target.matches(':focus-visible') || !S) return;
    const t = board.things.get(k);
    if (t.spec) glimpse(t.spec.form === 'small' ? { t: 'hand', k } : whatIs(k));
  });
  board.layer.addEventListener('focusout', unglimpse);

  board.slots.forEach((el, i) =>
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const p = S.step === 'play' ? mover(S) : 0,
        spot = mean.spots.find((s) => s.at != null && p * 9 + (s.at >> 1) * 3 + seat(S.side[p].lanes[s.at >> 1].rides, s.at & 1) === i);
      if (spot) spot.press();
      else outside();
    })
  );
  board.rings.forEach((el) =>
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const spot = mean.spots.find((s) => s.sky != null);
      if (spot && el.dataset.lit) spot.press();
      else outside();
    })
  );
  board.deck.addEventListener('click', (e) => (e.stopPropagation(), busy ? outside() : calls.draw()));
  board.dial.addEventListener('click', (e) => (e.stopPropagation(), busy ? outside() : calls.end()));
  board.bin.addEventListener('click', (e) => {
    e.stopPropagation();
    const spot = spotBin(),
      { bin } = now();
    if (spot) return spot.press();
    if (bin.length) front.pile(bin);
  });

  // Your hand. The cards overlap, so what counts is where you point, and not which
  // of them is on top.
  const held = () => (S && !shut && board.S ? board.S.side[me()].hand : []);
  function under(e, loose) {
    const hand = held(),
      x = e.clientX - box.getBoundingClientRect().left,
      { hand: room } = board.T;
    if (!hand.length) return null;
    const cards = fan(room, hand.length);
    if (!loose && (x < cards[0].x - 4 || x > cards[hand.length - 1].x + room.card.w + 4)) return null;
    return hand[pointed(room, hand.length, x)];
  }
  const { grip } = board;
  // The hand answers when a finger lifts, and the click of that tap comes later. It
  // isn't meant for a card that has opened there in the meantime.
  let began = null;
  root.addEventListener(
    'pointerdown',
    (e) => {
      began = e.target;
      // The click to be ignored belongs to the drag before. This is a new press.
      if (e.isPrimary) quiet = 0;
    },
    true
  );
  root.addEventListener('click', (e) => !keyed(e) && began === grip && e.target !== grip && e.stopImmediatePropagation(), true);
  grip.addEventListener('pointermove', (e) => {
    if (!pointing(e)) return;
    const u = under(e);
    grip.style.cursor = u == null ? '' : 'pointer';
    if (u == null) unglimpse();
    else glimpse({ t: 'hand', k: u });
  });
  grip.addEventListener('pointerleave', (e) => finger(e) || unglimpse());
  grip.addEventListener('click', (e) => e.stopPropagation());
  grip.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    const first = under(e);
    if (first == null) return outside();
    e.preventDefault();
    const touch = e.pointerType !== 'mouse',
      base = box.getBoundingClientRect(),
      at = (ev) => [ev.clientX - base.left, ev.clientY - base.top],
      [X0, Y0] = at(e);
    let state = 'press',
      u = first;
    const raise = (k) => {
      for (const [x, t] of board.things) if (t.spec && t.spec.form === 'small') t.el.toggleAttribute('data-raised', x === k);
    };
    // Hold a finger still and the card opens, as it does on the table. From there you can
    // read your way through the others, or pull it up and play it.
    let timer = 0;
    const show = () => {
      state = 'read';
      peek = { t: 'hand', k: u, hold: true };
      read();
    };
    const soon = () => {
      clearTimeout(timer);
      if (touch) timer = setTimeout(show, 430);
    };
    if (touch) raise(u);
    soon();
    try {
      grip.setPointerCapture(e.pointerId);
    } catch {}
    const lift = () => {
      if (!yours() || S.ask || !S.side[S.now].hand.includes(u)) return false;
      clearTimeout(timer);
      state = 'carry';
      sel = { t: 'hand', k: u };
      peek = null;
      carrying = u;
      raise(null);
      root.toggleAttribute('data-carry', true);
      sound.play('card');
      refresh();
      speak(true);
      return true;
    };
    const move = (ev) => {
      const [X, Y] = at(ev);
      if (state === 'press') {
        if (Math.hypot(X - X0, Y - Y0) < 8) return;
        if (touch && Math.abs(X - X0) > Math.abs(Y - Y0)) state = 'leaf';
        else if (!lift()) state = 'leaf';
      }
      if (state === 'leaf' || state === 'read') {
        if (!touch) return;
        const next = under(ev, true);
        if (next !== u) {
          u = next;
          raise(u);
          sound.play('hover');
          if (state === 'read') show();
          else soon();
        }
        if (Y < board.T.hand.y - 12) lift();
        return;
      }
      if (state === 'carry') {
        const up = touch ? 0.62 * board.T.hand.card.h : 0;
        board.carry(u, X, Y - up, board.T.hand.card.w * (touch ? 1.12 : 1));
        aim(target(X, Y - up) || (touch && target(X, Y)));
      }
    };
    const end = (ev) => {
      grip.removeEventListener('pointermove', move);
      grip.removeEventListener('pointerup', end);
      grip.removeEventListener('pointercancel', end);
      clearTimeout(timer);
      raise(null);
      if (state !== 'carry') {
        if (state === 'read' || ev.type === 'pointerup') peek = null;
        if (state === 'read') return read();
        return ev.type === 'pointerup' && pressHand(u);
      }
      const [X, Y] = at(ev),
        to = ev.type === 'pointerup' && ((touch && target(X, Y - 0.62 * board.T.hand.card.h)) || target(X, Y));
      aim(null);
      carrying = null;
      root.removeAttribute('data-carry');
      if (to) to.press();
      // It wasn't dropped anywhere, or it couldn't go there.
      if (yours()) {
        const r = board.drop(u),
          t = board.things.get(u);
        sel = null;
        if (r && t) board.move(t, t.r, { from: r, ms: 260 });
        refresh();
        speak(true);
      }
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', end);
    grip.addEventListener('pointercancel', end);
  });
  // Whatever is under the card you're dragging.
  function target(X, Y) {
    const { T } = board,
      p = S.now;
    let best = null,
      near = 1;
    const reach = (r, el, press) => {
      const dx = Math.max(0, Math.abs(X - r.x - r.w / 2) - r.w / 2) / (r.w * 0.3),
        dy = Math.max(0, Math.abs(Y - r.y - r.h / 2) - r.h / 2) / (r.h * 0.3),
        d = Math.hypot(dx, dy) + 0.001 * Math.hypot(X - r.x - r.w / 2, Y - r.y - r.h / 2);
      if (d < near) {
        near = d;
        best = { el, press };
      }
    };
    for (const s of mean.spots) {
      if (s.bin) reach(T.bin, board.bin, s.press);
      else if (s.sky != null) {
        if (Y < T.hand.y - 20) best = { el: s.sky === NOW ? null : board.rings[p * 3 + s.sky], press: s.press };
      } else {
        const lane = S.side[p].lanes[s.at >> 1],
          i = (n) => p * 9 + (s.at >> 1) * 3 + seat(lane.rides, n);
        reach(T.places[i(s.at & 1)], board.slots[i(s.at & 1)], s.press);
        // In an empty lane, the place in front means the same.
        if (!lane.s[0] && !lane.s[1] && lane.rides !== 1) reach(T.places[i(1)], board.slots[i(0)], s.press);
      }
    }
    for (const [k, m] of mean.does) {
      const t = board.things.get(k);
      if (t && t.spec && t.spec.form === 'tile') reach(t.r, t.el, m.press);
    }
    return best;
  }
  function aim(to) {
    for (const el of root.querySelectorAll('[data-aim]')) el.removeAttribute('data-aim');
    if (to && to.el) to.el.setAttribute('data-aim', '');
  }

  // --- Keys, and a press on nothing ----------------------------------------------------------------------------

  // Anywhere that isn't a card.
  function outside() {
    if (acts.reading) return acts.read(false);
    if (busy && !sel) return hurry();
    if (moving != null) {
      moving = null;
      refresh();
      return speak(true);
    }
    if (sel) select(null);
  }
  function key(e) {
    if (!S || e.metaKey || e.ctrlKey || e.altKey) return false;
    const k = e.key.toLowerCase(),
      on = document.activeElement,
      button = on && root.contains(on) && on.tagName === 'BUTTON';
    if (k === 'escape') {
      if (acts.reading || sel || moving != null) return (outside(), true);
      if (S.ask && yours() && back()) return (undo(), true);
      return false;
    }
    if ((k === 'enter' || k === ' ') && !button) {
      if (busy) return (outside(), true);
      if (line() && !line().allow) return (onward(), true);
    }
    const does = { e: calls.end, d: calls.draw, l: calls.lantern, z: undo, h: hint }[k];
    if (does) return (does(), true);
    if (/^[1-9]$/.test(k)) {
      const u = held()[+k - 1];
      if (u !== undefined) return (pressHand(u, true), true);
    }
    return false;
  }
  const calls = {
    onward,
    end() {
      if (yours() && !S.ask) make({ do: 'end' });
    },
    draw() {
      if (!yours() || S.ask) return;
      const { light } = S.side[S.now];
      if (light < 2 && !game.script) return no(poor, `Drawing a card costs 2 light. You have ${light || 'none'}.`);
      make({ do: 'draw' });
    },
    lantern() {
      if (!yours() || S.ask) return;
      const { light, lantern } = S.side[S.now];
      if (lantern === 2) return make({ do: 'toss', u: 'lantern' });
      if (game.script) return no();
      if (lantern === 1) return no('The lantern waits for your next turn', 'The lantern is lit. You can use it next turn.');
      if (!light) return no(poor, 'You have no light to put in the lantern.');
      make({ do: 'lantern' });
    },
    undo,
    hint,
    history: () => S && front.tale(tale)
  };

  return {
    begin,
    anew,
    // Somebody has come or gone.
    news() {
      if (!S || S.step === 'draft' || !far()) return;
      office();
      if (theirs) speak(true);
    },
    stop,
    tick,
    key,
    calls,
    outside,
    refresh() {
      if (S && S.step !== 'draft') refresh();
    },
    resize() {
      close();
      if (S && S.step !== 'draft') refresh();
    },
    get on() {
      return !!S && S.step !== 'draft';
    },
    // Whether everything has to wait, because you're reading a card in the middle of it.
    get reads() {
      return acts.reading || (busy && theirs && !!sel);
    },
    get talks() {
      return !!game.script;
    },
    // Whether everything here has come to rest, and whether that's because the one on the
    // other phone has to do something.
    get still() {
      return this.waits || yours();
    },
    get waits() {
      return !!(thought && thought.far);
    },
    get tale() {
      return tale;
    },
    get game() {
      return game;
    },
    // For the checks: what could be pressed right now.
    get state() {
      return { S, sel, peek, moving, busy, game, past: past.length, thinking: !!thought, mean, stats };
    },
    make,
    unpin: () => sel && select(null),
    clear() {
      stop();
      S = null;
    }
  };
}
