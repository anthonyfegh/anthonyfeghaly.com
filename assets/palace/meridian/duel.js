// A match between two phones. Each of them works the whole match out by itself, from the two
// things they have in common: the number their room was given, and the list of what the two of
// them have said in it. So all that has to go from one to the other is what somebody does, and
// a phone that was asleep, or has been started again, only has to read the list.
//
// On your own phone you're always Day, and the other one is Night. What they do arrives the
// way they see it, so it's turned around first.
import { cast, events, parade, programme, projects } from './cards.js';
import { secret } from './desk.js';
import { act, clone, mover, newMatch } from './rules.js';

const short = (x) => {
  let n = 2166136261;
  for (const c of JSON.stringify(x, (key, v) => (['name', 'text', 'face', 'per'].includes(key) ? undefined : v))) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return (n >>> 0).toString(36);
};
// Which cards this phone knows. Right after they've changed, somebody can still have the old ones.
export const edition = short([cast, events, parade, programme, projects]);

// --- The other side of the table --------------------------------------------------------

const across = (k) => (k >= 100 && k < 106 ? (k < 103 ? k + 3 : k - 3) : k),
  // Here a number stands for an ability, and not for a card.
  abilities = new Set(['mimic', 'lastWords', 'atOnce']);
// The same move, as the other one sees it. `ask` is the question it answers, if it does.
export function mirror(move, ask) {
  if (move.do === 'pick') return { ...move, p: 1 - move.p };
  if (move.do === 'use') return { ...move, k: across(move.k) };
  if (move.do === 'move') return { ...move, steps: move.steps.map(({ k, at }) => ({ k: across(k), at })) };
  if (move.do !== 'choose' || typeof move.pick !== 'number' || !ask || abilities.has(ask.why)) return move;
  return { ...move, pick: ask.why === 'advance' ? (move.pick + 3) % 6 : across(move.pick) };
}

// What somebody can say, and nothing else gets any further.
const n = Number.isInteger,
  shapes = {
    pick: ({ list }) => Array.isArray(list) && list.length === 3 && list.every((id) => typeof id === 'string') && { list },
    play: ({ u, at }) => n(u) && n(at) && { u, at },
    event: ({ u }) => n(u) && { u },
    toss: ({ u }) => (n(u) || u === 'lantern') && { u },
    draw: () => ({}),
    lantern: () => ({}),
    use: ({ k, n: which }) => n(k) && n(which) && { k, n: which },
    end: () => ({}),
    move: ({ steps }) => Array.isArray(steps) && steps.length > 0 && steps.length <= 24 && steps.every((s) => s && n(s.k) && n(s.at)) && { steps: steps.map(({ k, at }) => ({ k, at })) },
    choose: ({ pick }) => (pick === null || n(pick) || typeof pick === 'string') && { pick },
    undo: () => ({}),
    again: () => ({})
  };
export function tidy(m) {
  if (!m || typeof m !== 'object' || !Object.hasOwn(shapes, m.do)) return null;
  const rest = shapes[m.do](m);
  return rest ? { do: m.do, ...rest } : null;
}

// --- The match ---------------------------------------------------------------------------

// The match with that number in this room. Whoever didn't begin the last one begins this one.
function deal({ seat, seed }, number) {
  const own = (seed + Math.imul(number, 0x9e3779b1)) | 0,
    first = (seed + number) & 1,
    S = newMatch({ seed: own, first });
  return seat ? newMatch({ seed: own, first: 1 - first, offers: [S.offers[1], S.offers[0]] }) : S;
}

// `room` is { seat, seed, list, wait }: which of the two you are, the number, what both have
// said as [seat, what], and whatever of yours is still on its way there.
export function createDuel({ room }) {
  let D,
    // What the other one did, until the table here has shown it.
    queue = [];
  const fresh = (number) => ({ n: number, S: deal(room, number), again: [false, false], past: [], of: null });

  // What one of them says. It either counts for both, or for neither.
  function step(p, said) {
    const m = tidy(said),
      { S } = D;
    if (!m) return null;
    if (m.do === 'again') {
      if (S.step !== 'over' || D.again[p]) return null;
      D.again[p] = true;
      if (D.again[1 - p]) D = fresh(D.n + 1);
      return {};
    }
    if (m.do === 'pick' ? S.step !== 'draft' : S.step !== 'play' || mover(S) !== p) return null;
    if (m.do === 'undo') {
      if (D.of !== p || !D.past.length) return null;
      D.S = D.past.pop();
      return { back: true };
    }
    const before = clone(S),
      { log } = S,
      move = m.do === 'pick' ? { ...m, p } : p ? mirror(m, S.ask) : m;
    S.log = [];
    try {
      if (!act(S, move)) return (S.log = log), null;
    } catch {
      return (D.S = { ...before, log }), null;
    }
    if (m.do === 'pick') return {};
    // The same as at any table: you can go back to where you last found something out.
    if (D.of !== p || secret(S.log, p)) D.past = [];
    if (!secret(S.log, p)) D.past.push(before);
    D.of = p;
    return { move };
  }
  function read() {
    D = fresh(0);
    for (const [seat, m] of [...room.list, ...room.wait.map((x) => [room.seat, x])]) step(seat === room.seat ? 0 : 1, m);
  }
  // Where the match stands, in a few letters. It's the same on both phones, or something is wrong.
  function sum() {
    const { S } = D,
      order = room.seat ? [1, 0] : [0, 1],
      side = ({ hand, light, lantern, sky, lanes }) => [hand, light, lantern, sky, lanes.map(({ id, hp, spent, rides, s }) => [id, hp, spent, rides, s.map((who) => who && [who.u, who.a, who.hurt, who.spent])])];
    return short([S.r, S.step, S.turn, order.indexOf(S.now), S.deck.length, S.bin, S.loose, S.ask && S.ask.why, order.map((p) => side(S.side[p]))]);
  }
  read();

  const duel = {
    // Somebody may want to know that you've said something, that there's news, that the match
    // isn't where it was a moment ago, or that the two phones don't agree.
    onsay: null,
    onnews: null,
    onjump: null,
    onapart: null,
    get S() {
      return D.S;
    },
    // Which match in this room it is, and who wants another one: you, and they.
    get n() {
      return D.n;
    },
    get again() {
      return D.again;
    },
    get back() {
      return D.of === 0 ? D.past.length : 0;
    },
    // The match as it stands, for a table to play with. Whatever was still waiting to be
    // shown has already happened there, so there's nothing left of it to look at.
    table() {
      const late = queue.length > 0;
      queue = [];
      return { ...clone(D.S), log: late ? [] : D.S.log.slice() };
    },
    // You do something. If it's possible, you get it back the way it has to be sent.
    say(m) {
      const did = step(0, m);
      if (!did) return null;
      const said = { ...tidy(m), ...((did.move || did.back) && { sum: sum() }) };
      duel.onsay?.(said);
      return said;
    },
    // They did something, or you did it in another window.
    hear(list, all) {
      let jump = !!all || list.some(([seat]) => seat === room.seat);
      if (!jump)
        for (const [, m] of list) {
          const did = step(1, m);
          if (!did) continue;
          if (did.move) queue.push(did);
          if (did.back) queue.push({ back: true, S: clone(D.S) });
          if (typeof m.sum === 'string' && m.sum !== sum()) duel.onapart?.();
        }
      // Something of yours hasn't arrived yet, so theirs came first. That's how it counts.
      if (jump || room.wait.length) {
        const was = JSON.stringify([D.n, D.again, D.S]);
        read();
        jump ||= was !== JSON.stringify([D.n, D.again, D.S]);
      }
      if (jump) {
        queue = [];
        duel.onjump?.();
      }
      duel.onnews?.();
    },
    // The next thing they did: { move }, or { back, S } when they took one back. And how much
    // of that there still is.
    next: () => queue.shift() || null,
    get waiting() {
      return queue.length;
    }
  };
  return duel;
}
