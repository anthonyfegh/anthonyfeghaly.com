// The computer's side of the table. It never looks at your hand: it deals itself
// a few matches that could be the real one, tries out its own turn in each, and
// plays whatever came out best on average. The better rivals also think about
// what you'd do next.
//
// What a card is worth comes from wits.js, which it learned by playing itself.
import { card, cast, deck as box, events, projects } from './cards.js';
import { EMPTY, PARADE, act, clone, imagine, legal, price, tossWorks, lastCards } from './rules.js';
import { wits } from './wits.js';

// --- What things are worth --------------------------------------------------

const castIds = Object.keys(cast),
  eventIds = Object.keys(events),
  projectIds = Object.keys(projects),
  cardIds = [...castIds, ...eventIds],
  cardAt = box.map((id) => cardIds.indexOf(id)),
  projectAt = Object.fromEntries(projectIds.map((id, i) => [id, i])),
  dear = cardIds.map((id) => card(id).cost),
  // Whoever could put a hole in a project next turn.
  armed = cardIds.map((id) =>
    (cast[id]?.does || []).some(({ go }) => go.some(([name, reach]) => name === 'damage' || reach === 'anyProject' || reach === 'damage'))
  ),
  loaded = Object.fromEntries(
    projectIds.map((id) => [id, projects[id].does.some(({ go }) => go.some(([name]) => name === 'damage'))])
  );

// One long list of numbers, and where each kind of thing starts in it.
const parts = [
  ['turn', 1],
  ['hits', 7],
  ['bare', 3],
  ['threat', 3],
  ['thin', 3],
  ['front', 3],
  ['prize', 1],
  ['rides', 3],
  ['out', 7],
  ['letter', 1],
  ['hurt', 1],
  ['lantern', 1],
  ['many', 1],
  ['eleven', 1],
  ['parade', 3],
  ['wait', 1],
  ['cast', castIds],
  ['hand', cardIds],
  ['coming', eventIds],
  ['project', projectIds]
];
const at = {};
export let size = 0;
for (const [name, n] of parts) {
  at[name] = size;
  size += Array.isArray(n) ? n.length : n;
}
export const flatten = (w) => {
  const list = new Float64Array(size);
  for (const [name, n] of parts)
    if (Array.isArray(n)) n.forEach((id, i) => (list[at[name] + i] = w[name]?.[id] || 0));
    else for (let i = 0; i < n; i++) list[at[name] + i] = (n === 1 ? w[name] : w[name]?.[i]) || 0;
  return list;
};
export const unflatten = (list, round = (x) => Math.round(x * 100) / 100) =>
  Object.fromEntries(
    parts.map(([name, n]) => [
      name,
      Array.isArray(n)
        ? Object.fromEntries(n.map((id, i) => [id, round(list[at[name] + i])]))
        : n === 1
          ? round(list[at[name]])
          : Array.from({ length: n }, (_, i) => round(list[at[name] + i]))
    ])
  );

// How many cards one side has that could put a hole in a project, from none (0) to
// four or more (1).
function guns(S, p) {
  let n = 0;
  for (const { hp, id, s } of S.side[p].lanes) {
    if (hp && loaded[id]) n++;
    for (const who of s) if (who && who.a < 0 && !who.hurt && armed[cardAt[who.u]]) n++;
  }
  return Math.min(n, 4) / 4;
}
// What whoever attacks next finds in one lane: a project with nobody in front of it, or
// with somebody who falls at the first hit, and who that would be.
function inLane(hp, rides, near, far, danger, add) {
  const front = rides === 2 ? null : far || (rides ? null : near);
  if (!front) {
    if (!hp) return;
    add(at.bare + hp, 1);
    add(at.threat + hp, danger);
    return;
  }
  const weak = front.a >= 0 || front.hurt;
  if (hp && weak && (rides || !near || !far)) add(at.thin + hp, 1);
  add(at.front + (front.a >= 0 ? 0 : front.hurt ? 1 : 2), 1);
  if (!weak) add(at.prize, dear[cardAt[front.u]]);
}

// Goes through everything one side has, telling `add` what it is and how much of it.
// Where its cards stand only matters while the other side has its turn: on your own
// you can put them wherever you like.
export function weigh(S, p, add) {
  const side = S.side[p],
    danger = S.now === p ? 0 : guns(S, 1 - p);
  let hits = 0,
    out = 0;
  for (let c = 0; c < 3; c++) {
    const lane = side.lanes[c];
    if (S.now !== p) inLane(lane.hp, lane.rides, lane.s[0], lane.s[1], danger, add);
    if (lane.hp) {
      hits += lane.hp;
      add(at.project + projectAt[lane.id], 1);
      if (lane.rides) add(at.rides + lane.rides, 1);
    }
    for (let i = 0; i < 2; i++) {
      const who = lane.s[i];
      if (!who) continue;
      out++;
      if (who.a >= 0) add(at.letter, 1);
      else {
        const n = cardAt[who.u];
        if (who.hurt) {
          add(at.hurt, 1);
          add(at.cast + n, 0.3);
        } else add(at.cast + n, 1);
      }
    }
  }
  add(at.hits + hits, 1);
  add(at.out + out, 1);
  const { hand, sky } = side;
  for (const u of hand) add(at.hand + cardAt[u], 1);
  if (hand.length > 6) add(at.many, hand.length - 6);
  if (side.lantern) add(at.lantern, 1);
  for (let i = 0; i < 3; i++) {
    const u = sky[i];
    if (u === EMPTY) continue;
    if (u === PARADE) add(at.parade + i, 1);
    else {
      add(at.coming + cardAt[u] - castIds.length, 1);
      if (i) add(at.wait, i);
    }
  }
  for (const lane of side.lanes)
    if (lane.id === 'wrapped' && lane.hp && !S.late) {
      const left = Math.max(0, 34 - (S.deck.length - lastCards)) / 34;
      add(at.eleven, left * left);
    }
}

let known = flatten(wits);
export const learn = (w) => (known = w instanceof Float64Array ? w : flatten(w));

let sum = 0;
const plus = (i, x) => {
    sum += known[i] * x;
  },
  minus = (i, x) => {
    sum -= known[i] * x;
  };
// How good this looks for p: 0 is even, 1 is about 73%, -1 about 27%.
function judge(S, p) {
  if (S.step === 'over') return S.win === 2 ? -0.4 : S.win === p ? 40 : -40;
  sum = S.now === p ? known[at.turn] : -known[at.turn];
  weigh(S, p, plus);
  weigh(S, 1 - p, minus);
  return sum;
}

// --- Where to stand ---------------------------------------------------------

// Where everybody on one side stands best while the other one has its turn, as six
// places with somebody or nobody in them. Null if it's fine the way it is. All lanes are
// alike, so the projects can stay where they are and only the characters move. `effort`
// is what it takes before anybody bothers to.
const effort = 0.03;
function bestStand(S, p) {
  const { lanes } = S.side[p],
    all = lanes.flatMap(({ s }) => s.filter(Boolean)),
    n = all.length;
  if (!n) return null;
  const danger = guns(S, 1 - p),
    worth = lanes.map(() => []),
    // What a lane is worth with these two in it. -1 is nobody.
    pair = (c, i, j) => {
      const key = (i + 1) * 7 + j + 1;
      if (worth[c][key] === undefined) {
        const { hp, rides, s } = lanes[c];
        sum = 0;
        inLane(hp, rides, all[i] || null, all[j] || null, danger, plus);
        if (i >= 0 && s[0] !== all[i]) sum -= effort;
        if (j >= 0 && s[1] !== all[j]) sum -= effort;
        worth[c][key] = sum;
      }
      return worth[c][key];
    },
    plan = [-1, -1, -1, -1, -1, -1];
  let top = lanes.reduce((v, { s }, c) => v + pair(c, all.indexOf(s[0]), all.indexOf(s[1])), effort),
    best = null;
  const fill = (c, left, v) => {
    if (c === 3) {
      if (v <= top) return;
      top = v;
      best = plan.map((i) => all[i] || null);
      return;
    }
    for (let i = -1; i < n; i++) {
      if (i >= 0 && !(left & (1 << i))) continue;
      const rest = i < 0 ? left : left & ~(1 << i);
      for (let j = -1; j < n; j++) {
        // Nobody stands in front of nothing.
        if (j >= 0 && (!(rest & (1 << j)) || (i < 0 && lanes[c].rides !== 1))) continue;
        const after = j < 0 ? rest : rest & ~(1 << j);
        if (bits(after) > (2 - c) * 2) continue;
        plan[c * 2] = i;
        plan[c * 2 + 1] = j;
        fill(c + 1, after, v + pair(c, i, j));
      }
    }
  };
  fill(0, (1 << n) - 1, 0);
  return best;
}
const bits = (x) => {
  let n = 0;
  for (; x; x &= x - 1) n++;
  return n;
};
function takePlaces(S, p) {
  const plan = bestStand(S, p);
  if (plan) S.side[p].lanes.forEach((lane, c) => (lane.s = [plan[c * 2], plan[c * 2 + 1]]));
}
// The same as a move: one card after the other goes where it belongs.
function tidy(S, p) {
  const plan = bestStand(S, p),
    now = S.side[p].lanes.flatMap(({ s }) => s),
    steps = [];
  if (!plan) return null;
  plan.forEach((who, at) => {
    if (!who || now[at] === who) return;
    [now[now.indexOf(who)], now[at]] = [now[at], who];
    steps.push({ k: who.k, at });
  });
  return { do: 'move', steps };
}
// Since moving is free, of all the places at the same price only the best one is worth
// trying. `who` is whoever is about to join.
function bestPlaces(S, p, who, list, cost) {
  const danger = guns(S, 1 - p),
    best = new Map();
  for (const at of list) {
    const { hp, rides, s } = S.side[p].lanes[at >> 1],
      there = s[at & 1];
    if (there && s[1 - (at & 1)]) return list;
    sum = 0;
    inLane(hp, rides, s[0], s[1], danger, minus);
    if (at & 1) inLane(hp, rides, s[0], who, danger, plus);
    else inLane(hp, rides, who, there || s[1], danger, plus);
    const n = cost(at),
      top = best.get(n);
    if (!top || sum > top.v + 1e-9) best.set(n, { at, v: sum });
  }
  return [...best.values()].map((x) => x.at);
}
const letter = { a: 0, hurt: 0 };

// --- Trying things out ------------------------------------------------------

// Everything worth trying. Throwing a card away for nothing isn't.
function options(S) {
  const list = legal(S),
    p = S.now;
  if (S.ask) {
    const { who, why, u, list: places } = S.ask;
    if (who !== p || (why !== 'anomaly' && why !== 'slot')) return list;
    const fine = why === 'slot' ? bestPlaces(S, p, { u, a: -1, hurt: 0 }, places, (at) => price(S, p, u, at >> 1)) : bestPlaces(S, p, letter, places, () => 0);
    return list.filter((m) => m.pick == null || fine.includes(m.pick));
  }
  const works = {},
    spots = new Map();
  for (const m of list) if (m.do === 'play') spots.set(m.u, [...(spots.get(m.u) || []), m.at]);
  for (const [u, places] of spots) spots.set(u, bestPlaces(S, p, { u, a: -1, hurt: 0 }, places, (at) => price(S, p, u, at >> 1)));
  return list.filter((m) => {
    if (m.do === 'play') return spots.get(m.u).includes(m.at);
    if (m.do !== 'toss' || m.u === 'lantern') return true;
    const { toss } = cast[box[m.u]] || events[box[m.u]];
    return (works[toss] ??= tossWorks(S, p, toss) ? 1 : 0) === 1;
  });
}

// Whoever is asked something takes the answer that looks best for them.
function answer(S, only) {
  for (let i = 0; i < 12 && S.ask && S.step !== 'over' && (only == null || S.ask.who === only); i++) {
    const { who } = S.ask;
    let best = null,
      most = -Infinity;
    for (const move of options(S)) {
      const T = clone(S);
      act(T, move);
      const v = judge(T, who);
      if (v > most) {
        most = v;
        best = move;
      }
    }
    act(S, best);
  }
  return S;
}

// Something still to spend, or somebody still to use, is worth a little while
// the turn is going on.
function promise(S, p) {
  const side = S.side[p];
  let n = judge(S, p) + Math.min(side.light, 6) * 0.22;
  for (const { hp, spent, s } of side.lanes) {
    if (hp && !spent) n += 0.05;
    for (const who of s) if (who && !who.hurt && !who.spent && who.a < 0) n += 0.08;
  }
  return n;
}

const deepest = 16;
// Plays out p's turn in one imagined match. Returns how well each first move did.
function* tryTurn(W, p, moves, { width, reply }, best) {
  let level = [];
  const ends = [],
    finish = (T, root) => {
      answer(T);
      const v = judge(T, p);
      if (v > best[root]) best[root] = v;
      if (reply && T.step !== 'over') ends.push({ T, root, v });
    },
    grow = (S, move, root, next) => {
      const T = clone(S);
      if (move.do === 'end') takePlaces(T, p);
      act(T, move);
      answer(T, 1 - p);
      if (T.step === 'over' || (T.now !== p && !(T.ask && T.ask.who === p && S.now === p && move.do !== 'end')))
        finish(T, root);
      else next.push({ S: T, root, v: promise(T, p) });
    };
  for (let i = 0; i < moves.length; i++) grow(W, moves[i], i, level);
  yield moves.length;
  for (let depth = 0; depth < deepest && level.length; depth++) {
    const next = [];
    let tried = 0;
    for (const node of level) {
      const list = options(node.S);
      for (const move of list) grow(node.S, move, node.root, next);
      tried += list.length;
      if (tried > 60) {
        yield tried;
        tried = 0;
      }
    }
    // Two ways to the same place look exactly alike, so keep one.
    next.sort((a, b) => b.v - a.v);
    level = [];
    for (let i = 0, last = null; i < next.length && level.length < width; i++) {
      if (last !== null && Math.abs(next[i].v - last) < 1e-9) continue;
      last = next[i].v;
      level.push(next[i]);
    }
    yield tried;
  }
  if (!reply) return;
  // Then the other side has a go at the best of them.
  ends.sort((a, b) => b.v - a.v);
  const looked = {},
    after = {};
  let last = null,
    n = 0;
  for (const { T, root, v } of ends) {
    if (n >= reply) break;
    if (last !== null && Math.abs(v - last) < 1e-9) continue;
    last = v;
    if ((looked[root] = (looked[root] || 0) + 1) > 2) continue;
    n++;
    const list = options(T),
      theirs = new Array(list.length).fill(-Infinity);
    yield* tryTurn(T, 1 - p, list, { width: 3, reply: 0 }, theirs);
    const score = 0.4 * v - 0.6 * Math.max(...theirs);
    after[root] = Math.max(after[root] ?? -Infinity, score);
  }
  // A move nobody looked further into can't beat one that somebody did.
  const floor = Math.min(...Object.values(after));
  for (let i = 0; i < best.length; i++) best[i] = after[i] ?? Math.min(best[i], floor) - 0.5;
}

// The rivals, from forgiving to not. `slip` is how wrong it can be about a move:
// Dusk loses about as often as it wins against somebody who has only just learnt
// the rules, and Night does against somebody who has the hang of them.
export const levels = [
  { worlds: 1, width: 2, reply: 0, slip: 2 },
  { worlds: 1, width: 4, reply: 0, slip: 0.6 },
  { worlds: 6, width: 18, reply: 9, slip: 0 }
];

const noise = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
// Decides on one move, handing back control every so often so that nothing on
// screen has to wait. for (…of think()) or decide().
export function* think(S, p, level = levels[1], salt = 0) {
  const moves = options(S),
    // The last thing to do in a turn is to see where everybody stands.
    last = (move) => (move.do === 'end' && tidy(S, p)) || move;
  if (moves.length < 2) return last(moves[0] || legal(S)[0]);
  const total = new Array(moves.length).fill(0),
    // The same guesses for the whole turn, unless a new card turns up, so that
    // it finishes the plan it started.
    seed = (S.turn * 7919 + S.deck.length * 104729 + salt * 31 + p) | 0;
  for (let w = 0; w < level.worlds; w++) {
    const best = new Array(moves.length).fill(-Infinity);
    yield* tryTurn(imagine(S, p, seed + w * 65537), p, moves, level, best);
    for (let i = 0; i < best.length; i++) total[i] += Math.max(best[i], -60) / level.worlds;
  }
  let pick = 0,
    most = -Infinity;
  for (let i = 0; i < moves.length; i++) {
    const v = total[i] + (level.slip ? (noise(seed + i * 17 + S.side[p].used * 5) - 0.5) * 2 * level.slip : 0);
    if (v > most) {
      most = v;
      pick = i;
    }
  }
  return last(moves[pick]);
}
export function decide(S, p, level, salt) {
  const thought = think(S, p, level, salt);
  let step = thought.next();
  while (!step.done) step = thought.next();
  return step.value;
}

// Three of the projects on offer: whichever do best, with a little chance in it.
export function pickThree(S, p, slip = 0.2, salt = 0) {
  const offer = S.offers[p];
  let best = null,
    most = -Infinity;
  for (let a = 0; a < offer.length - 2; a++)
    for (let b = a + 1; b < offer.length - 1; b++)
      for (let c = b + 1; c < offer.length; c++) {
        const list = [offer[a], offer[b], offer[c]],
          v =
            list.reduce((n, id) => n + (wits.taste[id] || 0), 0) +
            (noise(salt + a * 49 + b * 7 + c) - 0.5) * 2 * slip;
        if (v > most) {
          most = v;
          best = list;
        }
      }
  return best;
}
