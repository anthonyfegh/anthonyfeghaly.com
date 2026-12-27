// What the person at the table can do right now, worked out from the rules.
// Nothing on screen here either.
import { card, deck, events, isEvent, projects } from './cards.js';
import {
  EMPTY,
  NOW,
  abilities,
  act,
  cannot,
  character,
  cheapest,
  clone,
  eventSlot,
  fee,
  isProject,
  kindOf,
  legal,
  place,
  price,
  slotsFor,
  tossWorks
} from './rules.js';
import { corners, excuse, nothing, soon } from './words.js';

const costs = (n, have) => `It costs ${n} light. You have ${have || 'none'}.`;

// Once you've seen something you couldn't have known, there's no going back.
const telling = new Set(['draw', 'shuffle', 'lab', 'reveal', 'end', 'turn', 'over']);
export const secret = (log, me) => log.some((e) => telling.has(e.t) || (e.p !== undefined && e.p !== me && e.t === 'drop'));

// Whether a move would destroy your own last project there and then, when you could also do
// something else.
export function fatal(S, move) {
  if (S.ask && legal(S).length < 2) return false;
  const T = clone(S),
    me = T.ask ? T.ask.who : T.now;
  T.log = null;
  return act(T, move) && T.step === 'over' && T.win === 1 - me;
}

// When an event would happen, which isn't always what its card says.
function moment(slot, lead) {
  if (slot === NOW) return lead ? 'It happens at once, thanks to the Dreamer.' : 'It happens at once.';
  return slot < lead ? `It happens ${soon[slot]}.` : `Its place in the sky is taken, so it happens ${soon[slot]}.`;
}

function taken(sky, lead) {
  if (!sky.includes(EMPTY)) return 'Your sky is full.';
  return `Its place in the sky is taken${lead === 2 ? ', and so is the next one' : ''}.`;
}

// A card you're holding: where it could go, or why it can't.
export function inYourHand(S, u) {
  const p = S.now,
    side = S.side[p],
    id = kindOf(u),
    { cost, toss, lead } = card(id),
    idle = tossWorks(S, p, toss)
      ? ''
      : `${nothing(S, p, toss)}, so that would do nothing.`;
  if (isEvent(id)) {
    const slot = eventSlot(S, p, id),
      poor = cost > side.light,
      why = poor ? costs(cost, side.light) : slot < 0 ? taken(side.sky, lead) : '';
    return { event: true, cost, toss, idle, why, poor, when: why ? undefined : moment(slot, lead), slot, spots: [] };
  }
  const spots = slotsFor(S, p, u),
    full = side.lanes.every((lane) => lane.s[0] && lane.s[1]);
  return {
    cost,
    toss,
    idle,
    spots,
    full,
    poor: !spots.length,
    why: spots.length ? '' : costs(cheapest(S, p, u), side.light),
    price: (at) => price(S, p, u, at >> 1)
  };
}

// How many turns an event in your hand would take right now. Its place in the sky may be
// taken, or the Dreamer is in a hurry.
export function inTurns(S, p, id) {
  const slot = eventSlot(S, p, id);
  return slot === NOW ? 0 : slot < 0 ? events[id].lead : slot + 1;
}

// The corners of a card you're holding, with what they mean at the moment.
export function cornersNow(S, u) {
  const { why, poor, when, idle } = inYourHand(S, u),
    what = { card: kindOf(u) };
  return corners(what).map((x) => {
    if (x.toss) return idle ? { ...x, text: `${x.text} ${idle}` } : x;
    if (why && poor === (x.cost != null)) return { ...x, text: why, no: true };
    return x.cost != null || poor ? x : { turns: inTurns(S, S.now, what.card), text: when };
  });
}

// The abilities of a card on the table, with what they cost today.
export function onTheTable(S, k) {
  const at = place(S, k),
    p = Math.floor(at / 9);
  if (at < 0) return [];
  return abilities(S, k).map((ability, n) => {
    const no = cannot(S, k, n);
    return {
      n,
      text: ability.text,
      face: ability.face,
      per: ability.per,
      cost: ability.cost,
      fee: fee(S, p, ability),
      why: excuse(S, k, n),
      free: !no,
      // It's the card that can't do anything, whatever the ability is.
      rests: no === 'spent' || no === 'hurt'
    };
  });
}
// Whatever a card on the table does by itself. A damaged character has forgotten it, and
// what happened as it arrived is over.
export function goesOn(S, k) {
  const lane = isProject(k) && S.side[Math.floor((k - 100) / 3)].lanes[(k - 100) % 3],
    who = lane ? null : character(S, k),
    works = lane ? lane.hp > 0 : who && who.a < 0 && !who.hurt,
    { traits = [] } = works ? (lane ? projects[lane.id] : card(kindOf(k))) : {};
  return traits.filter((t) => t.when === 'always' && !t.early);
}
export const when = (slot) => (slot === NOW ? 'at once' : soon[slot]);

// Every card of the match once, in the order in which it can turn up: whatever
// somebody is holding, then the deck from the top, then what has been discarded.
export const upcoming = (S) => [...new Set([...S.side[0].hand, ...S.side[1].hand, ...S.deck.slice().reverse(), ...S.bin].map((u) => deck[u]))];

// A match, small enough to keep in the browser for another day.
const version = 1;
export const pack = (S) => JSON.stringify({ v: version, S: { ...S, log: null } });
export function unpack(text) {
  try {
    const { v, S } = JSON.parse(text);
    // High Noon used to ask how your characters should stand. Nobody can answer that now.
    return v === version && S && S.side.length === 2 && !(S.ask && S.ask.why === 'arrange') ? { ...S, log: [] } : null;
  } catch {
    return null;
  }
}
