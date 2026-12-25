// The lesson: the end of a match that has been going on for a while. In three
// turns you use every part of the game once, and destroy their last project.
//
// `lines` is what the table says, in order, with the signs the cards have. A line with
// `allow` waits for that move, and the others wait for you to read them. `at` is what
// they're about.
import { deck } from './cards.js';
import { EMPTY, newMatch } from './rules.js';

const you = ['forge', 'jammin', 'robot'],
  them = ['helpqueue', 'wiggy', 'tones'];

export function openLesson() {
  const S = newMatch({ seed: 11, offers: [you, them] }),
    free = deck.map((_, u) => u),
    take = (id) => free.splice(free.findIndex((u) => deck[u] === id), 1)[0],
    stand = (u) => ({ k: u, u, a: -1, hurt: 0, spent: 0 }),
    lane = (id, hp, near = null) => ({ id, hp, spent: 0, rides: 0, s: [near, null] });
  const [grandma, bert, lion, lobster, pirate, twin, dreamer] = ['grandma', 'bert', 'lion', 'lobster', 'pirate', 'twin', 'dreamer'].map(take);
  // The cards that turn up, top one first.
  const above = [dreamer, take('frog'), take('oli'), take('wish'), take('spark')];
  Object.assign(S, { step: 'play', picks: [you, them], now: 1, turn: 6, first: 0 });
  Object.assign(S.side[0], { hand: [grandma, bert, lion], sky: [EMPTY, EMPTY, EMPTY] });
  Object.assign(S.side[1], { hand: [twin, take('checker')], sky: [EMPTY, EMPTY, EMPTY] });
  S.side[0].lanes = [lane('forge', 2), lane('jammin', 1), lane('robot', 0)];
  S.side[1].lanes = [
    lane('helpqueue', 0, stand(pirate)),
    lane('wiggy', 2, stand(lobster)),
    lane('tones', 0)
  ];
  S.bin = [take('blob'), take('lightning'), take('creed')];
  S.deck = [...free, ...above.reverse()];
  S.log = [];

  const forge = 100,
    jammin = 101,
    wiggy = 104,
    // Whoever stands in front of Wiggy at the time.
    guard = (S) => (S.side[1].lanes[1].s[0] || {}).k,
    use = (k) => (S, move) => move.do === 'use' && move.k === k,
    pick = (what) => (S, move) => move.do === 'choose' && move.pick === (typeof what === 'function' ? what(S) : what),
    toss = (u) => (S, move) => move.do === 'toss' && move.u === u,
    shift = (k, at) => (S, move) => move.do === 'move' && move.steps.length === 1 && move.steps[0].k === k && move.steps[0].at === at,
    end = (S, move) => move.do === 'end';

  const lines = [
    { say: 'Each side has three projects. You’ve lost one, and Night has lost two.', at: [102, 103, 105] },
    { say: 'Destroy Wiggy and you win. But the lobster stands in the way.', at: [wiggy, lobster] },
    { say: 'Press any card to read what it does.', at: [wiggy, lobster] },
    { say: 'Grandma costs 1 {light}. Put that card in front of IE Forge.', allow: (S, m) => m.do === 'play' && m.u === grandma && m.at === 0 },
    { say: 'Characters rest for a turn when they arrive. Projects don’t. Use IE Forge.', allow: use(forge) },
    { say: '{damage} hits a front card. Hit the lobster.', allow: pick(lobster) },
    { say: 'One more hit destroys it. Discard Bert for the {jab} in the corner.', allow: toss(bert) },
    { say: '{jab} only hits characters. Hit the lobster again.', allow: pick(lobster) },
    { say: 'Jammin’ is in danger. Moving is free. Drag Grandma in front of it.', allow: shift(grandma, 2) },
    { say: 'Wiggy is in front now, but you’re out of {light}. End your turn.', allow: end },
    { say: 'IE Forge is damaged, but still works. Grandma is ready now. Use Grandma.', allow: use(grandma) },
    { say: 'The letter is an {anomaly}. One hit destroys it.', allow: pick(guard) },
    { say: 'The Lion is an {event}, and 1 means your next turn. Play it.', allow: (S, m) => m.do === 'event' && m.u === lion },
    { say: 'Use Jammin’ to {cheer}. That sends your Parade off.', allow: use(jammin) },
    { say: 'Discard the Dreamer for an {anomaly} of your own.', allow: toss(dreamer) },
    { say: 'All it does is stand in the way. Put it in front of IE Forge.', allow: pick(0) },
    { say: 'End your turn.', allow: end },
    { say: 'The Lion is here. Destroy the Twin.', allow: pick(twin) },
    { say: 'Now for Wiggy. Use IE Forge.', allow: use(forge) },
    { say: 'Hit Wiggy.', allow: pick(wiggy) },
    { say: 'Nobody can stop the Parade. Use Jammin’ to {cheer} once more.', allow: use(jammin) }
  ];
  const rival = [
    // Night is just finishing a turn, and the next one is yours.
    () => ({ do: 'end' }),
    () => ({ do: 'use', k: pirate, n: 0 }),
    () => ({ do: 'choose', pick: forge }),
    () => ({ do: 'use', k: wiggy, n: 0 }),
    () => ({ do: 'choose', pick: 2 }),
    () => ({ do: 'end' }),
    () => ({ do: 'play', u: twin, at: 2 }),
    () => ({ do: 'use', k: pirate, n: 0 }),
    (S) => ({ do: 'choose', pick: S.side[0].lanes[0].s[0].k }),
    () => ({ do: 'end' })
  ];
  return { S, lines, rival };
}
