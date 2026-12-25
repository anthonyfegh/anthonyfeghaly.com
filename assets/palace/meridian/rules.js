// The rules of Meridian, with nothing on screen and nothing random that
// doesn't come from the seed. The match is one plain object, `S`. legal(S) lists
// what can be done, act(S, move) does it, and S.log says what happened so that
// the table can show it. The same moves could come from a person, from the
// computer, or one day from somebody on another phone.
//
// Who is who, by number:
//   0 to 65      a card from the shared deck (see `deck` in cards.js)
//   100 to 105   a project: 100 + side * 3 + lane
//   200 and up   an anomaly. Nobody may know which card it was, so it gets a
//                number of its own when it appears.
import { card, cast, deck as box, events, isEvent, letters, programme, projects } from './cards.js';

export const EMPTY = -1,
  PARADE = -2,
  NOW = 9,
  lastCards = 11;

export const kindOf = (u) => box[u];
export const isProject = (k) => k >= 100 && k < 200;
export const isAnomaly = (k) => k >= 200;
export const projectKey = (p, c) => 100 + p * 3 + c;

// --- Chance -----------------------------------------------------------------

function roll(S) {
  let t = (S.r = (S.r + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function shuffle(S, list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(roll(S) * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// --- Setting up -------------------------------------------------------------

const newSide = () => ({
  hand: [],
  light: 0,
  lantern: 0, // 0 is empty, 1 was filled this turn, 2 can be used
  sky: [EMPTY, EMPTY, EMPTY], // what's coming: next turn, in two, in three
  lanes: [],
  used: 0, // abilities used this turn
  played: 0, // characters who joined this turn
  sent: 0, // events played this turn
  solo: false, // Phone tones was used, so nothing else can be
  deal: false, // somebody has already come cheaper
  bare: false // High Noon: every card on this side counts as a front card this turn
});

export function newMatch({ seed = 1, first = 0, offers, log = true } = {}) {
  const S = {
    r: seed | 0,
    step: 'draft',
    first,
    now: first,
    turn: 0,
    win: null,
    why: null,
    deck: [],
    bin: [],
    shuffles: 0,
    late: false, // the deck has been down to its last eleven
    happened: false, // an event happened this turn
    loose: 200,
    bag: [],
    side: [newSide(), newSide()],
    offers: null,
    picks: [null, null],
    todo: [],
    ask: null,
    log: log ? [] : null
  };
  const pool = shuffle(S, programme.slice());
  S.offers = offers || [pool.slice(0, 7), pool.slice(7, 14)];
  S.deck = shuffle(
    S,
    box.map((_, u) => u)
  );
  return S;
}

export function clone(S) {
  const side = [null, null];
  for (let p = 0; p < 2; p++) {
    const a = S.side[p],
      lanes = [];
    for (const b of a.lanes) {
      const [x, y] = b.s;
      lanes.push({
        id: b.id,
        hp: b.hp,
        spent: b.spent,
        rides: b.rides,
        s: [
          x && { k: x.k, u: x.u, a: x.a, hurt: x.hurt, spent: x.spent },
          y && { k: y.k, u: y.u, a: y.a, hurt: y.hurt, spent: y.spent }
        ]
      });
    }
    side[p] = {
      hand: a.hand.slice(),
      light: a.light,
      lantern: a.lantern,
      sky: a.sky.slice(),
      lanes,
      used: a.used,
      played: a.played,
      sent: a.sent,
      solo: a.solo,
      deal: a.deal,
      bare: a.bare
    };
  }
  return {
    r: S.r,
    step: S.step,
    first: S.first,
    now: S.now,
    turn: S.turn,
    win: S.win,
    why: S.why,
    deck: S.deck.slice(),
    bin: S.bin.slice(),
    shuffles: S.shuffles,
    late: S.late,
    happened: S.happened,
    loose: S.loose,
    bag: S.bag.slice(),
    side,
    offers: S.offers,
    picks: S.picks.slice(),
    todo: S.todo.slice(),
    ask: S.ask,
    log: S.log ? [] : null
  };
}

// --- Looking around ---------------------------------------------------------

// Every entry keeps the table as it stood right after it, so whoever shows the
// match only ever has to move from one entry to the next.
const note = (S, entry) => {
  if (S.log) S.log.push({ ...entry, S: clone(S) });
};

// Where a card stands, as side * 9 + lane * 3 + slot. Slot 0 is next to the
// project, slot 1 is in front of that, and 2 is the project itself.
export function place(S, k) {
  if (isProject(k)) {
    const n = k - 100;
    return Math.floor(n / 3) * 9 + (n % 3) * 3 + 2;
  }
  for (let p = 0; p < 2; p++) {
    const { lanes } = S.side[p];
    for (let c = 0; c < lanes.length; c++) {
      const { s } = lanes[c];
      if (s[0] && s[0].k === k) return p * 9 + c * 3;
      if (s[1] && s[1].k === k) return p * 9 + c * 3 + 1;
    }
  }
  return -1;
}
export function character(S, k) {
  const at = isProject(k) ? -1 : place(S, k);
  return at < 0 ? null : S.side[Math.floor(at / 9)].lanes[Math.floor((at % 9) / 3)].s[at % 3];
}

// EcoMute can ride past its own characters, so what is in front depends on how
// many stops it has gone.
function covered(lane, slot) {
  const [near, far] = lane.s;
  if (slot === 2) return lane.rides === 0 ? !!(near || far) : lane.rides === 1 && !!far;
  if (lane.rides === 0) return slot === 0 && !!far;
  return lane.rides === 2 || slot === 0;
}
export function inFront(S, k) {
  const at = place(S, k);
  if (at < 0) return false;
  const side = S.side[Math.floor(at / 9)];
  return side.bare || !covered(side.lanes[Math.floor((at % 9) / 3)], at % 3);
}
// The front card of the lane a card stands in, or null if it's the front card itself.
// High Noon makes no difference here: it doesn't move anybody.
export function behind(S, k) {
  const at = place(S, k);
  if (at < 0) return null;
  const p = Math.floor(at / 9),
    c = Math.floor((at % 9) / 3),
    lane = S.side[p].lanes[c],
    [near, far] = lane.s;
  if (!covered(lane, at % 3)) return null;
  const front = lane.rides === 2 ? null : far || (lane.rides ? null : near);
  return front ? front.k : projectKey(p, c);
}

const CARDS = 0,
  CHARACTERS = 1,
  PROJECTS = 2;
// The cards on one side that something could happen to.
function aims(S, p, what, open, hurt) {
  const list = [],
    side = S.side[p];
  for (let c = 0; c < side.lanes.length; c++) {
    const lane = side.lanes[c];
    if (what !== PROJECTS)
      for (let i = 1; i >= 0; i--) {
        const who = lane.s[i];
        if (who && (!open || side.bare || !covered(lane, i)) && (!hurt || who.hurt)) list.push(who.k);
      }
    if (what !== CHARACTERS && lane.hp && (!open || side.bare || !covered(lane, 2)) && (!hurt || lane.hp === 1))
      list.push(projectKey(p, c));
  }
  return list;
}
const characters = (S, p) => aims(S, p, CHARACTERS, false, false);
const count = (S, p) => {
  let n = 0;
  for (const lane of S.side[p].lanes) n += (lane.s[0] ? 1 : 0) + (lane.s[1] ? 1 : 0);
  return n;
};
const lost = (S, p) => {
  let n = 0;
  for (const lane of S.side[p].lanes) if (!lane.hp) n++;
  return n;
};
const anomalies = (S, p) => {
  let n = 0;
  for (const { s } of S.side[p].lanes) n += (s[0] && s[0].a >= 0 ? 1 : 0) + (s[1] && s[1].a >= 0 ? 1 : 0);
  return n;
};
// A character's trait works while it isn't damaged. A project's works until it closes.
function has(S, p, id) {
  for (const { s } of S.side[p].lanes)
    for (const who of s) if (who && who.a < 0 && !who.hurt && box[who.u] === id) return true;
  return false;
}
function holds(S, p, id) {
  for (const lane of S.side[p].lanes) if (lane.id === id) return lane.hp > 0;
  return false;
}
function mendable(S, p, not) {
  return aims(S, p, CARDS, false, true).filter(
    (k) => k !== not && !(isProject(k) && S.side[p].lanes[(k - 100) % 3].id === 'brain')
  );
}

// --- Things that happen -----------------------------------------------------

function finish(S, win, why) {
  if (S.step === 'over') return;
  S.step = 'over';
  S.win = win;
  S.why = why;
  S.todo = [];
  S.ask = null;
  note(S, { t: 'over', win, why });
}

// The top card of the deck. The discard pile is shuffled back in once. The
// second time there is nothing left, nobody wins.
function top(S) {
  if (!S.deck.length) {
    if (S.shuffles) return (finish(S, 2, 'deck'), -1);
    if (!S.bin.length) return -1;
    S.shuffles = 1;
    S.deck = shuffle(S, S.bin);
    S.bin = [];
    note(S, { t: 'shuffle' });
  }
  return S.deck.pop();
}
// Looked at after every card that leaves the deck, once it has landed.
function countDown(S) {
  if (S.late || S.shuffles || S.deck.length > lastCards) return;
  S.late = true;
  for (const p of [S.now, 1 - S.now]) if (holds(S, p, 'wrapped')) finish(S, p, 'eleven');
}
function drawOne(S, p) {
  const u = top(S);
  if (u < 0) return u;
  S.side[p].hand.push(u);
  note(S, { t: 'draw', p, u });
  countDown(S);
  return u;
}
function dropCard(S, p, u) {
  const { hand } = S.side[p],
    i = hand.indexOf(u);
  if (i < 0) return;
  hand.splice(i, 1);
  S.bin.push(u);
  note(S, { t: 'drop', p, u });
}

// With nobody else in the lane, a character stands right by the project.
function close(lane) {
  if (lane.rides === 1 || lane.s[0] || !lane.s[1]) return false;
  lane.s.reverse();
  return true;
}
function settle(S, p, c) {
  const lane = S.side[p].lanes[c];
  if (close(lane)) note(S, { t: 'slide', k: lane.s[0].k });
}
function leave(S, p, c, slot, to) {
  const lane = S.side[p].lanes[c],
    who = lane.s[slot];
  lane.s[slot] = null;
  (to === 'hand' ? S.side[p].hand : to === 'deck' ? S.deck : S.bin).push(who.u);
  note(S, { t: 'leave', p, k: who.k, u: to === 'deck' ? -1 : who.u, to });
  settle(S, p, c);
}
// how 1 damages, how 2 destroys.
function strike(S, k, how, by) {
  const at = place(S, k);
  if (at < 0 || S.step === 'over') return;
  const p = Math.floor(at / 9),
    c = Math.floor((at % 9) / 3),
    slot = at % 3,
    side = S.side[p],
    lane = side.lanes[c];
  if (slot === 2) {
    if (!lane.hp) return;
    lane.hp = how === 2 ? 0 : lane.hp - 1;
    if (!lane.hp) lane.rides = 0;
    note(S, { t: 'hit', k, how, by, gone: !lane.hp });
    if (lane.hp) return;
    settle(S, p, c);
    if (side.lanes.every((x) => !x.hp)) finish(S, 1 - p, 'lost');
    return;
  }
  const who = lane.s[slot],
    gone = how === 2 || !!who.hurt || who.a >= 0;
  if (!gone) who.hurt = 1;
  note(S, { t: 'hit', k, how, by, gone });
  if (gone) leave(S, p, c, slot, who.a >= 0 ? 'deck' : 'bin');
}

const eager = (S, p, who) => has(S, p, 'oli') || (who.a < 0 && cast[box[who.u]].ready);
function join(S, p, who, at) {
  const c = at >> 1,
    slot = at & 1,
    lane = S.side[p].lanes[c];
  if (lane.s[slot]) lane.s[1 - slot] = lane.s[slot];
  lane.s[slot] = who;
  S.side[p].played++;
  who.spent = eager(S, p, who) ? 0 : 1;
  note(S, { t: 'join', p, k: who.k, u: who.a < 0 ? who.u : -1, a: who.a });
  settle(S, p, c);
}
// Slots where somebody could stand. Joining an occupied slot moves whoever is
// there along, as long as there is room.
function openSlots(S, p) {
  const list = [];
  S.side[p].lanes.forEach((lane, c) => {
    const n = (lane.s[0] ? 1 : 0) + (lane.s[1] ? 1 : 0);
    if (n === 2) return;
    list.push(c * 2);
    if (n || lane.rides === 1) list.push(c * 2 + 1);
  });
  return list;
}

function arrives(S, p) {
  S.happened = true;
  note(S, { t: 'parade', p });
  ask(S, 1 - p, 'parade', aims(S, 1 - p, PROJECTS, false, false), ['hit', { p, k: PARADE }, 1, null], {
    auto: true
  });
}
const cheerSlot = (S, p) => {
  const { sky, sent } = S.side[p],
    i = sky.indexOf(PARADE);
  if (i === 0) return NOW;
  if (i > 0) return sky[i - 1] === EMPTY ? i - 1 : -1;
  if (!sent && has(S, p, 'dreamer')) return NOW;
  return sky[1] === EMPTY ? 1 : sky[2] === EMPTY ? 2 : -1;
};
function cheerOn(S, p) {
  const { sky } = S.side[p],
    from = sky.indexOf(PARADE),
    to = cheerSlot(S, p);
  if (to >= 0) {
    if (from >= 0) sky[from] = EMPTY;
    else S.side[p].sent++;
    if (to !== NOW) sky[to] = PARADE;
  }
  note(S, { t: 'cheer', p, from, to });
  if (to === NOW) arrives(S, p);
}

export function eventSlot(S, p, id) {
  const { sky, sent } = S.side[p],
    { lead } = events[id];
  if (!lead || (!sent && has(S, p, 'dreamer'))) return NOW;
  for (let i = lead - 1; i < 3; i++) if (sky[i] === EMPTY) return i;
  return -1;
}
function happen(S, p, u) {
  S.happened = true;
  S.bin.push(u);
  note(S, { t: 'event', p, u });
  push(S, events[box[u]].go, { p, k: u });
}

// --- Steps and choices ------------------------------------------------------

// Steps wait on S.todo with the next one last. When one needs somebody to
// choose, it leaves a question in S.ask and everything stops until it's answered.
function push(S, go, c) {
  for (let i = go.length - 1; i >= 0; i--) S.todo.push([go[i][0], c, ...go[i].slice(1)]);
}
function ask(S, who, why, list, then, more) {
  if (!list.length) return;
  if (more && more.auto && list.length === 1) S.todo.push([...then, list[0]]);
  else S.ask = { who, why, list, then, may: false, by: then[1] && then[1].k, ...more };
}
function run(S) {
  while (S.todo.length && !S.ask && S.step !== 'over') {
    const [name, c, ...args] = S.todo.pop();
    steps[name](S, c, ...args);
  }
}

const steps = {
  self: (S, c) => strike(S, c.k, 1, c.k),
  selfDestroy: (S, c) => strike(S, c.k, 2, c.k),
  hit(S, c, how, prize, k) {
    if (k == null) return;
    strike(S, k, how, c.k);
    if (prize === 'draw' && isProject(k) && S.step !== 'over') drawOne(S, c.p);
  },
  damage(S, c, reach = 'front', prize = null, may) {
    const foe = 1 - c.p,
      theirs = reach === 'theirPick',
      what = reach === 'project' || reach === 'anyProject' ? PROJECTS : CARDS,
      open = reach === 'front' || reach === 'project';
    ask(S, theirs ? foe : c.p, theirs ? 'theirPick' : 'damage', aims(S, foe, what, open, false), ['hit', c, 1, prize], {
      may: !!may
    });
  },
  back: (S, c) => ask(S, 1 - c.p, 'back', aims(S, c.p, CARDS, true, false), ['hit', c, 1, null]),
  jab: (S, c) => ask(S, c.p, 'jab', aims(S, 1 - c.p, CHARACTERS, true, false), ['hit', c, 1, null]),
  destroy(S, c, reach) {
    const what = reach === 'anyProject' || reach === 'hurtProject' ? PROJECTS : CHARACTERS,
      list = aims(S, 1 - c.p, what, reach === 'front', reach === 'hurtProject');
    ask(S, c.p, 'destroy', list, ['hit', c, 2, null]);
  },
  spare: (S, c) => ask(S, c.p, 'spare', characters(S, c.p), ['hit', c, 2, null]),
  theyLose: (S, c) => ask(S, 1 - c.p, 'lose', characters(S, 1 - c.p), ['hit', c, 2, null], { auto: true }),
  fold(S, c) {
    const foe = 1 - c.p,
      list = characters(S, foe);
    if (S.side[foe].hand.length > 1) list.push('cards');
    ask(S, foe, 'fold', list, ['folded', c], { auto: true });
  },
  folded(S, c, k) {
    if (k === 'cards') push(S, [['shed', 1 - c.p, 'shed'], ['shed', 1 - c.p, 'shed']], c);
    else strike(S, k, 2, c.k);
  },
  shed: (S, c, p, why) => ask(S, p, why, S.side[p].hand.slice(), ['shedOne', c, p]),
  shedOne: (S, c, p, u) => dropCard(S, p, u),
  sweep(S, c, what) {
    const hurt = what === 'hurt';
    for (const k of aims(S, 1 - c.p, CHARACTERS, !hurt, hurt)) strike(S, k, hurt ? 2 : 1, c.k);
  },
  lane(S, c, what) {
    const list = [];
    S.side[1 - c.p].lanes.forEach((lane, i) => {
      if (lane.s[0] || lane.s[1] || (what === 'damage' && lane.hp)) list.push(i);
    });
    ask(S, c.p, what === 'damage' ? 'laneDamage' : 'laneDestroy', list, ['laneHit', c, what]);
  },
  laneHit(S, c, what, i) {
    const lane = S.side[1 - c.p].lanes[i],
      all = [lane.s[1], lane.s[0]].filter(Boolean).map((who) => who.k);
    if (what === 'damage' && lane.hp) all.push(projectKey(1 - c.p, i));
    note(S, { t: 'lane', p: 1 - c.p, c: i, by: c.k });
    for (const k of all) strike(S, k, what === 'damage' ? 1 : 2, c.k);
  },
  heal: (S, c, may) => ask(S, c.p, 'heal', mendable(S, c.p, c.k), ['mend', c, false], { may: !!may }),
  healAll(S, c) {
    for (const k of mendable(S, c.p, c.k)) steps.mend(S, c, false, k);
  },
  revive(S, c) {
    ask(S, c.p, 'revive', aims(S, c.p, CHARACTERS, false, true), ['mend', c, true]);
  },
  mend(S, c, fresh, k) {
    if (k == null) return;
    if (isProject(k)) S.side[c.p].lanes[(k - 100) % 3].hp = 2;
    else {
      const who = character(S, k);
      if (!who) return;
      who.hurt = 0;
      who.spent = fresh ? 0 : 1;
    }
    note(S, { t: 'heal', k, by: c.k, fresh });
  },
  rebuild(S, c) {
    const list = [];
    S.side[c.p].lanes.forEach((lane, i) => lane.hp || list.push(projectKey(c.p, i)));
    ask(S, c.p, 'rebuild', list, ['rebuilt', c]);
  },
  rebuilt(S, c, k) {
    const lane = S.side[c.p].lanes[(k - 100) % 3];
    lane.hp = 1;
    lane.spent = 0;
    note(S, { t: 'rebuild', k, by: c.k });
  },
  draw(S, c, n) {
    for (let i = 0; i < n && S.step !== 'over'; i++) drawOne(S, c.p);
  },
  light(S, c, n) {
    S.side[c.p].light += n;
    note(S, { t: 'light', p: c.p, n, by: c.k });
  },
  cheer: (S, c) => cheerOn(S, c.p),
  // Letters turn up one at a time, and you say where each of them stands.
  anomaly: (S, c, n) => ask(S, c.p, 'anomaly', openSlots(S, c.p), ['letter', c, n], { auto: true }),
  letter(S, c, n, at) {
    const u = top(S);
    if (u < 0) return;
    if (!S.bag.length)
      S.bag = shuffle(
        S,
        letters.map((_, i) => i)
      );
    join(S, c.p, { k: S.loose++, u, a: S.bag.pop(), hurt: 0, spent: 1 }, at);
    countDown(S);
    if (n > 1) S.todo.push(['anomaly', c, n - 1]);
  },
  // Draw some, keep one of them.
  sift(S, c, n) {
    const drawn = [];
    for (let i = 0; i < n && S.step !== 'over'; i++) {
      const u = drawOne(S, c.p);
      if (u >= 0) drawn.push(u);
    }
    if (S.step !== 'over') ask(S, c.p, 'keep', drawn, ['kept', c, drawn]);
  },
  kept(S, c, drawn, u) {
    for (const x of drawn) if (x !== u) dropCard(S, c.p, x);
  },
  cycle(S, c, n) {
    steps.draw(S, c, n);
    if (S.step !== 'over') push(S, Array(n).fill(['shed', c.p, 'cycle']), c);
  },
  feed: (S, c) => ask(S, c.p, 'feed', S.side[c.p].hand.slice(), ['shedOne', c, c.p]),
  either(S, c, a, b) {
    const list = [a, b].filter((x) => x !== 'anomaly' || openSlots(S, c.p).length);
    ask(S, c.p, 'either', list, ['gain', c]);
  },
  gain: (S, c, what) => S.todo.push([what, c, 1]),
  reveal(S, c) {
    ask(S, c.p, 'reveal', characters(S, c.p).filter(isAnomaly), ['revealed', c]);
  },
  revealed(S, c, k) {
    const at = place(S, k),
      i = Math.floor((at % 9) / 3),
      { s } = S.side[c.p].lanes[i],
      who = s[at % 3];
    if (isEvent(box[who.u])) {
      s[at % 3] = null;
      S.side[c.p].hand.push(who.u);
      note(S, { t: 'reveal', p: c.p, k, u: who.u });
      return settle(S, c.p, i);
    }
    who.a = -1;
    who.k = who.u;
    S.side[c.p].played++;
    who.spent = eager(S, c.p, who) ? 0 : 1;
    note(S, { t: 'reveal', p: c.p, k, u: who.u });
    push(S, cast[box[who.u]].arrive || [], { p: c.p, k: who.k });
  },
  advance: (S, c) => ask(S, c.p, 'advance', movable(S), ['advanced', c]),
  advanced(S, c, q) {
    const p = Math.floor(q / 3),
      i = q % 3,
      { sky } = S.side[p],
      u = sky[i];
    sky[i] = EMPTY;
    if (i) {
      sky[i - 1] = u;
      note(S, { t: 'move', p, u, from: i, to: i - 1 });
    } else if (u === PARADE) arrives(S, p);
    else happen(S, p, u);
  },
  pushBack(S, c) {
    const { sky } = S.side[1 - c.p],
      room = [0, 1].some((i) => sky[i] !== EMPTY && sky.indexOf(EMPTY, i) > 0);
    if (room) ask(S, c.p, 'pushBack', ['yes'], ['pushedBack', c], { may: true });
  },
  pushedBack(S, c, yes) {
    if (!yes) return;
    const p = 1 - c.p,
      { sky } = S.side[p];
    for (let i = 1; i >= 0; i--)
      if (sky[i] !== EMPTY && sky[i + 1] === EMPTY) {
        sky[i + 1] = sky[i];
        sky[i] = EMPTY;
        note(S, { t: 'move', p, u: sky[i + 1], from: i, to: i + 1 });
      }
  },
  ride(S, c) {
    const n = (c.k - 100) % 3,
      lane = S.side[c.p].lanes[n];
    if (lane.rides < 2) {
      lane.rides++;
      note(S, { t: 'ride', k: c.k, rides: lane.rides });
      settle(S, c.p, n);
      return;
    }
    lane.rides = 0;
    note(S, { t: 'ride', k: c.k, rides: 3 });
    settle(S, c.p, n);
    ask(S, 1 - c.p, 'thirdStop', aims(S, 1 - c.p, PROJECTS, false, false), ['hit', c, 2, null], { auto: true });
  },
  lab(S, c) {
    const found = [];
    for (let i = 0; i < 3 && S.step !== 'over'; i++) {
      const u = top(S);
      if (u < 0) break;
      S.bin.push(u);
      found.push(u);
      note(S, { t: 'lab', p: c.p, u });
      countDown(S);
    }
    if (S.step !== 'over') ask(S, c.p, 'lab', found, ['labUse', c], { may: true });
  },
  labUse(S, c, u) {
    if (u == null) return;
    note(S, { t: 'toss', p: c.p, u, effect: card(box[u]).toss, lab: true });
    effect(S, c.p, card(box[u]).toss, u);
  },
  recall: (S, c) => ask(S, c.p, 'recall', characters(S, c.p), ['recalled', c]),
  recalled(S, c, k) {
    const at = place(S, k);
    leave(S, c.p, Math.floor((at % 9) / 3), at % 3, 'hand');
  },
  // An ability of somebody else is written as their number times ten, plus which one.
  mimic: (S, c) => ask(S, c.p, 'mimic', copies(S, c.p, c.k), ['mimicked', c]),
  mimicked(S, c, code) {
    const k = Math.floor(code / 10),
      ability = cast[box[k]].does[code % 10];
    pay(S, c.p, fee(S, c.p, ability));
    note(S, { t: 'mimic', k: c.k, of: k, n: code % 10 });
    push(S, ability.go, c);
  },
  lastWords: (S, c) => ask(S, c.p, 'lastWords', dying(S, c.p), ['spoken', c]),
  spoken(S, c, code) {
    const k = Math.floor(code / 10),
      ability = cast[box[k]].does[code % 10];
    if (ability.cost !== '?') pay(S, c.p, fee(S, c.p, ability));
    note(S, { t: 'speak', k, n: code % 10, by: c.k });
    S.todo.push(['hit', c, 2, null, k]);
    push(S, ability.go, { p: c.p, k });
  },
  dropIn: (S, c) => ask(S, c.p, 'dropIn', hireable(S, c.p), ['dropWho', c]),
  dropWho: (S, c, u) => ask(S, c.p, 'slot', slotsFor(S, c.p, u), ['dropWhere', c, u], { u }),
  dropWhere(S, c, u, at) {
    S.todo.push(['hit', c, 1, null, u], ['atOnce', c, u]);
    enlist(S, c.p, u, at);
  },
  // Straight to work: whichever of its abilities can be paid for.
  atOnce(S, c, u) {
    if (!character(S, u)) return;
    const list = [];
    cast[box[u]].does.forEach((ability, n) => {
      if (!blocked(S, { p: c.p, k: u }, ability)) list.push(u * 10 + n);
    });
    ask(S, c.p, 'atOnce', list, ['begun', c], { may: true });
  },
  begun(S, c, code) {
    if (code == null) return;
    const u = Math.floor(code / 10),
      ability = cast[box[u]].does[code % 10];
    if (ability.cost !== '?') pay(S, c.p, fee(S, c.p, ability));
    note(S, { t: 'use', p: c.p, k: u, n: code % 10 });
    push(S, ability.go, { p: c.p, k: u });
  },
  wipe(S, c) {
    note(S, { t: 'wipe', by: c.k });
    for (const p of [1 - c.p, c.p]) for (const k of characters(S, p)) strike(S, k, 2, c.k);
  },
  eclipse(S) {
    for (const p of [S.now, 1 - S.now])
      S.side[p].lanes.forEach((lane, c) => {
        for (const slot of [1, 0]) if (lane.s[slot]) leave(S, p, c, slot, 'hand');
      });
  },
  bare(S, c) {
    S.side[1 - c.p].bare = true;
    note(S, { t: 'bare', p: 1 - c.p });
  },
  dusk: (S, c) => push(S, [['keepOne', c.p], ['keepOne', 1 - c.p]], c),
  keepOne(S, c, p) {
    const all = characters(S, p);
    if (all.length > 1) ask(S, p, 'keepOne', all, ['keptOne', c, p]);
  },
  keptOne(S, c, p, k) {
    for (const x of characters(S, p)) if (x !== k) strike(S, x, 2, c.k);
  },
  storm(S, c) {
    for (const k of [...characters(S, 1 - c.p), ...characters(S, c.p)]) strike(S, k, 1, c.k);
  },
  meteors(S, c) {
    const foe = 1 - c.p;
    for (const k of aims(S, foe, PROJECTS, false, false)) strike(S, k, 1, c.k);
    if (S.step !== 'over') steps.draw(S, c, lost(S, foe));
  },

  // The start of a turn, in order: whatever has arrived, then the rest of the sky, then supplies.
  opening(S, { p }) {
    const { sky } = S.side[p],
      u = sky[0];
    if (u === EMPTY) return;
    sky[0] = EMPTY;
    if (u === PARADE) arrives(S, p);
    else happen(S, p, u);
  },
  shift(S, { p }) {
    const { sky } = S.side[p];
    for (let i = 1; i < 3; i++)
      if (sky[i] !== EMPTY && sky[i - 1] === EMPTY) {
        sky[i - 1] = sky[i];
        sky[i] = EMPTY;
        note(S, { t: 'move', p, u: sky[i - 1], from: i, to: i - 1 });
      }
  },
  supply(S, { p }) {
    drawOne(S, p);
    if (S.step === 'over') return;
    S.side[p].light = S.turn === 1 ? 1 : 3;
    note(S, { t: 'supply', p, n: S.side[p].light });
  }
};

function movable(S) {
  const list = [];
  for (let p = 0; p < 2; p++)
    S.side[p].sky.forEach((u, i) => {
      if (u !== EMPTY && (!i || S.side[p].sky[i - 1] === EMPTY)) list.push(p * 3 + i);
    });
  return list;
}

// What a card does when it's discarded from a hand.
function effect(S, p, what, k) {
  if (what === 'light' || what === 'draw' || what === 'anomaly') S.todo.push([what, { p, k }, 1]);
  else S.todo.push([what, { p, k }]);
}

// --- Paying, and whether you can --------------------------------------------

const pay = (S, p, n) => {
  S.side[p].light -= n;
  if (n) note(S, { t: 'pay', p, n });
};
export function fee(S, p, ability) {
  if (ability.cost === '?') return 0;
  const less =
    ability.less === 'lost' ? lost(S, p) : ability.less === 'anomalies' ? anomalies(S, p) : 0;
  return Math.max(0, ability.cost - less);
}
// AI agents, from zero makes somebody who comes to stand there alone 1 light cheaper.
const cheaper = (S, p, { id, hp, s }) => id === 'course' && hp > 0 && !s[0] && !s[1] && !S.side[p].deal;
export function price(S, p, u, c) {
  const id = box[u],
    lane = S.side[p].lanes[c];
  if (id === 'pirate' && !lane.hp) return 0;
  return card(id).cost - (cheaper(S, p, lane) ? 1 : 0);
}
// With all six places taken you may still play somebody, over one of your own.
function room(S, p) {
  const open = openSlots(S, p);
  return open.length ? open : [0, 1, 2, 3, 4, 5];
}
export const slotsFor = (S, p, u) => room(S, p).filter((at) => price(S, p, u, at >> 1) <= S.side[p].light);
export const cheapest = (S, p, u) => Math.min(...room(S, p).map((at) => price(S, p, u, at >> 1)));
const hireable = (S, p) => S.side[p].hand.filter((u) => !isEvent(box[u]) && slotsFor(S, p, u).length);

const conditions = {
  four: (S, p) => count(S, p) >= 4,
  few: (S, p) => count(S, p) <= 1,
  duet: (S, p) => S.side[p].played >= 2,
  happened: (S) => S.happened,
  coming: (S, p) => S.side[1 - p].sky.some((u) => u !== EMPTY),
  anomaly: (S, p) => anomalies(S, p) > 0,
  solo: (S, p) => S.side[p].used === 0
};
// Some steps are the price of what follows, or the whole point. Without them
// the ability can't be used. The others only have to manage one thing between them.
const needs = {
  spare: (S, p) => count(S, p) > 0,
  feed: (S, p) => S.side[p].hand.length > 0,
  recall: (S, p) => count(S, p) > 0,
  reveal: (S, p) => anomalies(S, p) > 0,
  advance: (S) => movable(S).length > 0,
  rebuild: (S, p) => lost(S, p) > 0,
  revive: (S, p) => aims(S, p, CHARACTERS, false, true).length > 0,
  dropIn: (S, p) => hireable(S, p).length > 0,
  lastWords: (S, p) => dying(S, p).length > 0,
  mimic: (S, p, k) => copies(S, p, k).length > 0
};
const useful = {
  damage: (S, p, k, reach) => reach !== 'project' || aims(S, 1 - p, PROJECTS, true, false).length > 0,
  heal: (S, p, k) => mendable(S, p, k).length > 0,
  healAll: (S, p, k) => mendable(S, p, k).length > 0,
  jab: (S, p) => aims(S, 1 - p, CHARACTERS, true, false).length > 0,
  destroy: (S, p, k, reach) =>
    reach === 'hurtProject'
      ? aims(S, 1 - p, PROJECTS, false, true).length > 0
      : reach === 'anyProject' || aims(S, 1 - p, CHARACTERS, reach === 'front', false).length > 0,
  sweep: (S, p, k, what) => aims(S, 1 - p, CHARACTERS, what !== 'hurt', what === 'hurt').length > 0,
  fold: (S, p) => count(S, 1 - p) > 0 || S.side[1 - p].hand.length > 1,
  cheer: (S, p) => cheerSlot(S, p) >= 0,
  anomaly: (S, p) => openSlots(S, p).length > 0
};
// Why an ability can't be used, or '' if it can. Being ready is checked elsewhere.
function blocked(S, { p, k }, ability) {
  if (S.side[p].solo) return 'solo';
  if (fee(S, p, ability) > S.side[p].light) return 'light';
  if (ability.if && !conditions[ability.if](S, p)) return ability.if;
  let good = 0,
    asked = 0;
  for (const [name, reach] of ability.go) {
    if (needs[name] && !needs[name](S, p, k)) return name;
    if (name === 'self' || name === 'selfDestroy' || name === 'spare' || name === 'back') continue;
    asked++;
    if (!useful[name] || useful[name](S, p, k, reach)) good++;
  }
  return asked && !good ? ability.go.find(([name]) => useful[name])[0] : '';
}
function copies(S, p, self) {
  const list = [];
  for (let q = 0; q < 2; q++)
    for (const { s } of S.side[q].lanes)
      for (const who of s) {
        if (!who || who.a >= 0 || who.hurt || who.k === self || (q === p && who.spent)) continue;
        const id = box[who.u];
        if (id === 'twin') continue;
        cast[id].does.forEach((ability, n) => {
          if (!blocked(S, { p, k: self }, ability)) list.push(who.k * 10 + n);
        });
      }
  return list;
}
function dying(S, p) {
  const list = [];
  for (const { s } of S.side[p].lanes)
    for (const who of s)
      if (who && who.a < 0 && who.hurt)
        cast[box[who.u]].does.forEach((ability, n) => {
          if (!blocked(S, { p, k: who.k }, ability)) list.push(who.k * 10 + n);
        });
  return list;
}

const shared = cast.chairman.does[0];
// The abilities a card has right now, the Chairman's included.
export function abilities(S, k) {
  const at = place(S, k);
  if (at < 0) return [];
  const p = Math.floor(at / 9),
    lane = S.side[p].lanes[Math.floor((at % 9) / 3)];
  if (isProject(k)) return lane.hp ? projects[lane.id].does : [];
  const who = lane.s[at % 3],
    own = who.a < 0 ? cast[box[who.u]].does : [];
  return (who.a >= 0 || box[who.u] !== 'chairman') && has(S, p, 'chairman') ? [...own, shared] : own;
}
function ready(S, k) {
  const at = place(S, k);
  if (at < 0) return false;
  const lane = S.side[Math.floor(at / 9)].lanes[Math.floor((at % 9) / 3)];
  if (isProject(k)) return lane.hp > 0 && !lane.spent;
  const who = lane.s[at % 3];
  return !who.hurt && !who.spent;
}
// '' when this card could use this ability now, or the reason it can't.
export function cannot(S, k, n) {
  const p = Math.floor(place(S, k) / 9),
    ability = abilities(S, k)[n];
  if (!ability) return 'none';
  if (!ready(S, k)) return isProject(k) || !character(S, k).hurt ? 'spent' : 'hurt';
  return blocked(S, { p, k }, ability);
}

// --- Where your cards stand -------------------------------------------------

const looks = (lanes) => JSON.stringify(lanes.map(({ id, s }) => [id, s[0] && s[0].k, s[1] && s[1].k]));
// One side after a few of its cards have moved, one step after the other. Whatever
// was in the way goes where the card came from: a project changes places with another
// project, and a character with a character. It's null if a step isn't possible, or if
// everybody ends up where they were.
function moved(S, p, steps) {
  const lanes = S.side[p].lanes.map((lane) => ({ ...lane, s: lane.s.slice() }));
  for (const { k, at } of steps) {
    if (!Number.isInteger(at)) return null;
    if (isProject(k)) {
      const here = lanes[k - projectKey(p, 0)],
        there = lanes[at];
      if (!here || !here.hp || !there) return null;
      for (const x of ['id', 'hp', 'spent', 'rides']) [here[x], there[x]] = [there[x], here[x]];
    } else {
      const here = lanes.find(({ s }) => s.some((who) => who && who.k === k)),
        there = lanes[at >> 1];
      if (!here || !there) return null;
      const i = here.s[0] && here.s[0].k === k ? 0 : 1;
      [here.s[i], there.s[at & 1]] = [there.s[at & 1], here.s[i]];
    }
  }
  lanes.forEach(close);
  return looks(lanes) === looks(S.side[p].lanes) ? null : lanes;
}
// Where a card could go right now: 0 to 2 for a project, which is its lane, and 0 to 5
// for a character. Of two places that come to the same thing you get the first.
export function whereTo(S, k) {
  const list = [],
    seen = new Set();
  if (S.step !== 'play' || S.ask) return list;
  for (let at = 0; at < (isProject(k) ? 3 : 6); at++) {
    const lanes = moved(S, S.now, [{ k, at }]),
      look = lanes && looks(lanes);
    if (!lanes || seen.has(look)) continue;
    seen.add(look);
    list.push(at);
  }
  return list;
}

// --- Moves ------------------------------------------------------------------

function enlist(S, p, u, at) {
  const side = S.side[p],
    lane = side.lanes[at >> 1],
    cost = price(S, p, u, at >> 1);
  if (cheaper(S, p, lane)) side.deal = true;
  side.hand.splice(side.hand.indexOf(u), 1);
  pay(S, p, cost);
  note(S, { t: 'play', p, u, cost });
  if (count(S, p) === 6) strike(S, lane.s[at & 1].k, 2, u);
  join(S, p, { k: u, u, a: -1, hurt: 0, spent: 1 }, at);
  push(S, cast[box[u]].arrive || [], { p, k: u });
}

function begin(S) {
  S.step = 'play';
  for (let p = 0; p < 2; p++) {
    S.side[p].lanes = S.picks[p].map((id) => ({ id, hp: 2, spent: 0, rides: 0, s: [null, null] }));
    note(S, { t: 'open', p, picks: S.picks[p] });
  }
  for (const p of [S.first, 1 - S.first])
    for (const id of S.picks[p]) for (let i = 0; i < projects[id].draw; i++) drawOne(S, p);
  turn(S, S.first);
}
function turn(S, p) {
  S.now = p;
  S.turn++;
  S.happened = false;
  note(S, { t: 'turn', p, n: S.turn });
  push(S, [['opening'], ['shift'], ['supply']], { p });
}
function rest(S, p) {
  const side = S.side[p];
  side.light = side.used = side.played = side.sent = 0;
  side.solo = side.deal = false;
  if (side.lantern) side.lantern = 2;
  S.side[0].bare = S.side[1].bare = false;
  for (const lane of side.lanes) {
    lane.spent = 0;
    for (const who of lane.s) if (who) who.spent = 0;
  }
}

const moves = {
  pick(S, { p, list }) {
    if (S.picks[p] || list.length !== 3 || new Set(list).size !== 3) return false;
    if (!list.every((id) => S.offers[p].includes(id))) return false;
    S.picks[p] = list.slice();
    if (S.picks[1 - p]) begin(S);
  },
  play(S, { u, at }) {
    const p = S.now;
    if (!S.side[p].hand.includes(u) || isEvent(box[u]) || !slotsFor(S, p, u).includes(at)) return false;
    enlist(S, p, u, at);
  },
  event(S, { u }) {
    const p = S.now,
      side = S.side[p],
      id = box[u];
    if (!side.hand.includes(u) || !isEvent(id) || events[id].cost > side.light) return false;
    const slot = eventSlot(S, p, id);
    if (slot < 0) return false;
    side.hand.splice(side.hand.indexOf(u), 1);
    pay(S, p, events[id].cost);
    side.sent++;
    if (slot !== NOW) side.sky[slot] = u;
    note(S, { t: 'book', p, u, slot });
    if (slot === NOW) happen(S, p, u);
  },
  toss(S, { u }) {
    const p = S.now,
      side = S.side[p];
    if (u === 'lantern') {
      if (side.lantern !== 2) return false;
      side.lantern = 0;
      note(S, { t: 'lantern', p, held: false });
      return effect(S, p, 'light', 'lantern');
    }
    if (!side.hand.includes(u)) return false;
    side.hand.splice(side.hand.indexOf(u), 1);
    S.bin.push(u);
    const { toss } = card(box[u]);
    note(S, { t: 'toss', p, u, effect: toss });
    effect(S, p, toss, u);
  },
  draw(S) {
    if (S.side[S.now].light < 2) return false;
    pay(S, S.now, 2);
    drawOne(S, S.now);
  },
  lantern(S) {
    const side = S.side[S.now];
    if (side.lantern || side.light < 1) return false;
    pay(S, S.now, 1);
    side.lantern = 1;
    note(S, { t: 'lantern', p: S.now, held: true });
  },
  use(S, { k, n }) {
    const p = S.now,
      at = place(S, k);
    if (at < 0 || Math.floor(at / 9) !== p || cannot(S, k, n)) return false;
    const side = S.side[p],
      ability = abilities(S, k)[n],
      encore = !side.used && has(S, p, 'atlas');
    pay(S, p, fee(S, p, ability));
    side.used++;
    if (ability.if === 'solo') side.solo = true;
    if (!encore) (isProject(k) ? side.lanes[(k - 100) % 3] : character(S, k)).spent = 1;
    note(S, { t: 'use', p, k, n, encore });
    push(S, ability.go, { p, k });
  },
  end(S) {
    const p = S.now;
    rest(S, p);
    note(S, { t: 'end', p });
    turn(S, 1 - p);
  },
  // Your cards in play stand where you like. Moving them costs nothing, and it isn't
  // in `legal`, because it's never something that's left to do.
  move(S, { steps = [] }) {
    const p = S.now,
      lanes = moved(S, p, steps);
    if (!lanes) return false;
    S.side[p].lanes = lanes;
    const [{ k, at }] = steps;
    note(S, { t: 'arrange', p, k: steps.length > 1 ? null : isProject(k) ? projectKey(p, at) : k });
  },
  choose(S, { pick }) {
    const { ask: q } = S;
    if (!q) return false;
    if (pick == null) {
      if (!q.may) return false;
      pick = null;
    } else if (!q.list.includes(pick)) return false;
    S.ask = null;
    S.todo.push([...q.then, pick]);
  }
};

// Does a move. Returns false, and changes nothing, if the move isn't allowed.
export function act(S, move) {
  if (S.step === 'over') return false;
  if (move.do === 'pick' ? S.step !== 'draft' : S.step !== 'play') return false;
  if (S.ask ? move.do !== 'choose' : move.do === 'choose') return false;
  if (moves[move.do](S, move) === false) return false;
  run(S);
  return true;
}

// Whose decision it is.
export const mover = (S) => (S.ask ? S.ask.who : S.now);

export function legal(S) {
  if (S.step !== 'play') return [];
  if (S.ask) {
    const { ask: q } = S,
      out = q.list.map((pick) => ({ do: 'choose', pick }));
    if (q.may) out.push({ do: 'choose', pick: null });
    return out;
  }
  const p = S.now,
    side = S.side[p],
    out = [];
  for (const u of side.hand) {
    const id = box[u];
    if (isEvent(id)) {
      if (events[id].cost <= side.light && eventSlot(S, p, id) >= 0) out.push({ do: 'event', u });
    } else for (const at of slotsFor(S, p, u)) out.push({ do: 'play', u, at });
    out.push({ do: 'toss', u });
  }
  side.lanes.forEach((lane, c) => {
    for (const k of [lane.hp ? projectKey(p, c) : null, lane.s[0] && lane.s[0].k, lane.s[1] && lane.s[1].k]) {
      if (k == null || !ready(S, k)) continue;
      const list = abilities(S, k);
      for (let n = 0; n < list.length; n++) if (!blocked(S, { p, k }, list[n])) out.push({ do: 'use', k, n });
    }
  });
  if (side.light >= 2) out.push({ do: 'draw' });
  if (!side.lantern && side.light >= 1) out.push({ do: 'lantern' });
  if (side.lantern === 2) out.push({ do: 'toss', u: 'lantern' });
  out.push({ do: 'end' });
  return out;
}

// Whether discarding this card would do anything at all.
export function tossWorks(S, p, what) {
  return !useful[what] || useful[what](S, p, null);
}

// The match as one side is allowed to see it. Hidden cards become -1.
export function view(S, p) {
  const V = clone(S),
    foe = 1 - p,
    blank = (list) => list.map(() => -1);
  V.r = 0;
  V.deck = blank(V.deck);
  V.bag = blank(V.bag);
  V.side[foe].hand = blank(V.side[foe].hand);
  for (const side of V.side)
    for (const { s } of side.lanes) for (const who of s) if (who && who.a >= 0) who.u = -1;
  V.offers = S.offers.map((list, q) => (q === p || S.step !== 'draft' ? list : null));
  if (S.step === 'draft') V.picks = S.picks.map((list, q) => (q === p ? list : list && []));
  V.todo = [];
  if (S.ask && S.ask.who !== p) V.ask = { who: S.ask.who, why: S.ask.why, by: S.ask.by, list: [], may: false };
  else if (S.ask) V.ask = { ...S.ask, then: null };
  return V;
}

// A match that could be the real one, as far as this side can tell: everything
// they can't see is dealt again at random. The computer thinks about these.
export function imagine(S, p, seed) {
  const W = clone(S),
    foe = W.side[1 - p],
    loose = [];
  W.log = null;
  W.r = seed | 0;
  for (const side of W.side)
    for (const { s } of side.lanes) for (const who of s) if (who && who.a >= 0) loose.push(who);
  const pool = shuffle(W, [...W.deck, ...foe.hand, ...loose.map((who) => who.u)]);
  for (const who of loose) who.u = pool.pop();
  foe.hand = foe.hand.map(() => pool.pop());
  W.deck = pool;
  return W;
}
