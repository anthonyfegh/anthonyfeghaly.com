// Everything the table says while you play: what it asks, why it says no, and
// what just happened. It says it twice: in signs and a few words, to be seen, and in a
// whole sentence, to be heard. No drawing here, so that every line can be tested.
import { card, cast, isEvent, letters, parade, projects, tosses } from './cards.js';
import { EMPTY, NOW, PARADE, abilities, behind, cannot, character, inFront, isAnomaly, isProject, kindOf, place } from './rules.js';
import { readFace, signs } from './signs.js';

// What to ask whoever has to choose: as it's shown, and as it's said. Then what to tell
// the other one meanwhile.
export const questions = {
  damage: ['{damage} Choose a card', 'Choose a card to damage.', '{who} is choosing what to damage.'],
  theirPick: ['{damage} Choose one of yours', 'One of your cards is damaged. Choose which.', '{who} is choosing which card is damaged.'],
  back: ['{damage} Choose one of theirs', 'Damage one of theirs in return.', '{who} is damaging one of yours in return.'],
  jab: ['{jab} Choose a character', 'Choose a character to damage.', '{who} is choosing a character to damage.'],
  destroy: ['{destroy} Choose one', 'Choose what to destroy.', '{who} is choosing what to destroy.'],
  spare: ['{destroy} Choose one of yours', 'Choose one of your characters to destroy.', '{who} is giving up a character.'],
  lose: ['{destroy} Choose one of yours', 'You have to destroy one of your characters. Choose which.', '{who} is choosing which character to lose.'],
  fold: ['{destroy} one of yours, or {discard:×2}', 'Destroy one of your characters, or discard 2 cards.', '{who} has to give something up.'],
  shed: ['{discard} Choose a card', 'Choose a card to discard.', '{who} is choosing a card to discard.'],
  cycle: ['{discard} Choose a card', 'Choose a card to discard.', '{who} is choosing a card to discard.'],
  feed: ['{discard} Choose a card', 'Choose a card to discard.', '{who} is choosing a card to discard.'],
  keep: ['Keep one', 'Keep one of these. The others are discarded.', '{who} is choosing a card to keep.'],
  laneDamage: ['{damage} Choose a lane', 'Choose a lane. Every card in it is damaged.', '{who} is choosing a lane.'],
  laneDestroy: ['{destroy} Choose a lane', 'Choose a lane. Every character in it is destroyed.', '{who} is choosing a lane.'],
  heal: ['{heal} Choose a card', 'Choose a card to heal.', '{who} is choosing what to heal.'],
  revive: ['{heal} Choose a character', 'Choose a character to heal.', '{who} is choosing a character to heal.'],
  rebuild: ['{rebuild} Choose a project', 'Choose a project to rebuild.', '{who} is choosing a project to rebuild.'],
  parade: ['{damage} Choose one of yours', 'Their Parade is here. Choose which of your projects it damages.', '{who} is choosing which project the Parade damages.'],
  thirdStop: ['{destroy} Choose one of yours', 'EcoMute is home. Choose which of your projects is destroyed.', '{who} is choosing which project to lose.'],
  anomaly: ['{anomaly} Choose a place', 'Choose a place for your anomaly.', '{who} is placing an anomaly.'],
  either: ['Choose one', 'Choose one.', '{who} is choosing.'],
  reveal: ['{reveal} Choose an {anomaly}', 'Choose an anomaly to turn over.', '{who} is choosing an anomaly to turn over.'],
  advance: ['Choose an {event:−1}', 'Choose an event to move closer.', '{who} is moving an event closer.'],
  pushBack: ['all their {event:+1}', 'Push all their events back a step?', '{who} is looking up at the sky.'],
  lab: ['{use} Choose one', 'You may use what one of these gives when discarded.', '{who} is looking through the discards.'],
  recall: ['{back} Choose a character', 'Choose a character to take back into your hand.', '{who} is taking a character back.'],
  mimic: ['{use} Choose an ability', 'Choose an ability to use.', '{who} is choosing an ability to use.'],
  lastWords: ['{use} Choose a damaged one', 'Choose a damaged character to use once more.', '{who} is choosing a damaged character.'],
  atOnce: ['{use} at once', 'Use its ability now?', '{who} is deciding what to use first.'],
  dropIn: ['Choose a character to play', 'Choose a character to play.', '{who} is choosing a character to play.'],
  slot: ['Choose a place', 'Choose a place for it.', '{who} is choosing a place.'],
  keepOne: ['Keep one', 'Keep one of your characters. The others are destroyed.', '{who} is choosing which character stays.']
};

// How a sentence is written in the large typeface, whose 1 looks like an l.
export const spoken = (text) =>
  text.replace(/(^|\. |\D)(11?)(?!\d)/g, (_, before, n) => {
    const word = n === '1' ? 'one' : 'eleven';
    return before + (!before || before === '. ' ? word[0].toUpperCase() + word.slice(1) : word);
  });

// With fewer than two cards in your hand, there's nothing to offer instead.
const question = ({ why, list }) => questions[why === 'fold' && !list.includes('cards') ? 'lose' : why];
export const asked = (q) => question(q)[0];
export const asks = (q) => question(q)[1];
// The same question, for whoever is waiting for the answer. Without one it's simply their turn.
export function waits(q, who) {
  if (!q) return [`${who}’s turn`, `${who}’s turn.`];
  const [face, , sentence] = question(q),
    [sign] = face.match(/\{[^}]*\}/) || [];
  return [`${sign ? `${sign} ` : ''}${who} is choosing`, sentence.replace('{who}', who)];
}
// A line of signs, read out.
export const aloud = (face) =>
  readFace(face)
    .map((x) => (typeof x === 'string' ? x : x.then ? 'then' : x.or ? 'or' : `${x.not ? 'don’t ' : ''}${signs[x.sign].name.toLowerCase()}${x.tail ? x.tail.replace('×', ' times ').replace('−', ' minus ').replace('+', ' plus ') : ''}`))
    .join(' ')
    .replace(/ (?=[.,:!?])/g, '');

// The way out of a choice that isn't compulsory.
export const refusals = {
  pushBack: 'Leave them',
  lab: 'None of these',
  atOnce: 'Not now',
  heal: 'Heal nothing',
  damage: 'Damage nothing'
};

const excuses = {
  none: 'It has no ability to use.',
  spent: 'It can’t act until your next turn.',
  hurt: 'Damaged characters can’t use their abilities.',
  solo: 'Phone tones has to be your only ability this turn.',
  light: 'You don’t have enough light.',
  four: 'You need 4 characters for this.',
  few: 'This only works with 0 or 1 characters.',
  duet: 'This needs 2 characters to have joined you this turn.',
  happened: 'No event has happened this turn.',
  coming: 'They have no event coming.',
  spare: 'You have no character to destroy.',
  feed: 'You have no card to discard.',
  recall: 'You have no character to take back.',
  reveal: 'You have no anomalies.',
  advance: 'No event can move.',
  rebuild: 'None of your projects have been destroyed.',
  revive: 'None of your characters are damaged.',
  dropIn: 'You have no character you can afford.',
  lastWords: 'You have no damaged character that could do something.',
  mimic: 'There’s no ability it could use.',
  damage: 'All their projects have somebody in front.',
  healAll: 'None of your other cards are damaged.',
  destroy: 'There’s nothing it could destroy.',
  sweep: 'There’s nobody it would reach.',
  fold: 'They have nothing to lose.'
};
// Why healing, cheering and the like would do nothing at the moment. `k` is the
// card that would do it, if it's one on the table.
export function nothing(S, p, what, k) {
  const { lanes, sky } = S.side[p];
  if (what === 'heal') {
    if (isProject(k) && lanes[(k - 100) % 3].hp === 1) return 'It can’t heal itself';
    return lanes.some((lane) => lane.id === 'brain' && lane.hp === 1) ? 'The Brain can’t be healed' : 'You have nothing to heal';
  }
  if (what === 'cheer') {
    if (sky.includes(PARADE)) return 'An event is in the Parade’s way';
    return sky.includes(EMPTY) ? 'There’s no room for the Parade' : 'Your sky is full';
  }
  return { jab: 'They have no character in front', anomaly: 'There’s no room for an anomaly' }[what];
}
export function excuse(S, k, n) {
  const why = cannot(S, k, n);
  if (why === 'anomaly' && abilities(S, k)[n].if === 'anomaly') return 'You have no anomalies.';
  return why && (excuses[why] || nothing(S, Math.floor(place(S, k) / 9), why, k) + '.');
}

export function nameOf(S, k) {
  if (k === PARADE) return 'The Parade';
  if (isProject(k)) return projects[S.side[Math.floor((k - 100) / 3)].lanes[(k - 100) % 3].id].name;
  if (!isAnomaly(k)) return card(kindOf(k)).name;
  const who = character(S, k);
  return who && who.a >= 0 ? `The letter ${letters[who.a]}` : 'The anomaly';
}
export const low = (name) => name.replace(/^The /, 'the ');

// Whether a card can be hit is what matters most about where it stands.
export function standing(S, k) {
  const front = behind(S, k);
  if (front == null) return 'In front, so it can be hit';
  return inFront(S, k) ? 'It’s High Noon, so it can be hit' : `Safe behind ${low(nameOf(S, front))}`;
}
const list = (names) => names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
export const soon = ['next turn', 'in 2 turns', 'in 3 turns'];

// What an open card says about itself, apart from what it can do. First what stands in
// its corners, each with the number or the sign that it's about.
export function corners({ card: id, project, parade: march }) {
  if (march) return [{ sign: 'cheer', text: 'Cheer, and it sets off or moves a step closer.' }];
  if (project) {
    const { draw } = projects[project];
    return [{ stock: draw, text: `You start with ${draw || 'no'} ${draw === 1 ? 'card' : 'cards'} for it.` }];
  }
  if (!id) return [];
  const { cost, toss, lead } = card(id);
  return [
    { cost, text: `It costs ${cost ? `${cost} light` : 'nothing'}.` },
    ...(isEvent(id) ? [{ turns: lead, text: `It happens ${lead ? soon[lead - 1] : 'at once'}.` }] : []),
    { toss, text: `Discard it to ${tosses[toss]}.` }
  ];
}
// Then how it's doing on the table,
export function facts(S, k) {
  const p = Math.floor((isProject(k) ? (k - 100) * 3 : place(S, k)) / 9),
    said = [];
  if (isProject(k)) {
    const lane = S.side[p].lanes[(k - 100) % 3];
    if (!lane.hp) return ['Destroyed.'];
    if (lane.hp === 1) said.push('Damaged. The next hit destroys it.');
    if (p === S.now && lane.spent) said.push('Ready again next turn.');
  } else {
    const who = character(S, k);
    if (!who) return [];
    if (who.hurt) said.push('Damaged. It can’t act until it’s healed, and the next hit destroys it.');
    else if (p === S.now && who.spent && who.a < 0) said.push('Ready next turn.');
  }
  return [...said, `${standing(S, k)}.`];
}
// or when it happens, for one that's on its way. `whose` is what the two sides are called.
// The two Parades go by 900 and 901 on the table.
export function coming(S, k, whose) {
  for (const p of [0, 1]) {
    const i = S.side[p].sky.indexOf(k < 900 ? k : k - 900 === p ? PARADE : NaN),
      does = k < 900 ? 'happens' : 'arrives';
    if (i >= 0) return { turns: i + 1, text: `It ${does} ${i ? `in ${i + 1} of ${whose[p]} turns` : `on ${whose[p]} next turn`}.` };
  }
  return null;
}

// One line for one entry of S.log, or null when it needs no telling. `who` is
// what the two sides are called, and `me` is the side being spoken to (-1 when
// both are reading).
export function tell(entry, before, { who, me }) {
  const { S, p, u, k } = entry,
    you = p === me,
    does = (mine, theirs) => (you ? `You ${mine}` : `${who[p]} ${theirs}`),
    whose = you ? 'your' : `${who[p]}’s`,
    name = (x) => low(card(kindOf(x)).name),
    seen = (x) => {
      const found = nameOf(S, x);
      return found === 'The anomaly' && before ? nameOf(before, x) : found;
    };
  switch (entry.t) {
    case 'open':
      return `${does('bring', 'brings')} ${list(entry.picks.map((id) => low(projects[id].name)))}.`;
    case 'turn':
      return you ? 'Your turn.' : `${who[p]}’s turn.`;
    case 'draw':
      return you ? `You draw ${name(u)}.` : `${who[p]} draws a card.`;
    case 'drop':
      return `${does('discard', 'discards')} ${name(u)}.`;
    case 'play':
      return `${does('play', 'plays')} ${name(u)}.`;
    case 'join':
      return entry.a < 0 ? null : `${does('gain', 'gains')} an anomaly, the letter ${letters[entry.a]}.`;
    case 'book':
      return `${does('play', 'plays')} ${name(u)}.${entry.slot === NOW ? '' : ` It happens ${soon[entry.slot]}.`}`;
    case 'event':
      return `${card(kindOf(u)).name}. ${card(kindOf(u)).text}`;
    case 'use': {
      const ability = abilities(S, k)[entry.n] || cast[kindOf(k)].does[entry.n];
      return `${nameOf(S, k)}. ${ability.text}`;
    }
    case 'mimic':
      return `${nameOf(S, k)} does what ${low(nameOf(S, entry.of))} can do. ${cast[kindOf(entry.of)].does[entry.n].text}`;
    case 'speak':
      return `${nameOf(S, k)}, one last time. ${cast[kindOf(k)].does[entry.n].text}`;
    case 'hit':
      return `${seen(k)} is ${entry.gone ? 'destroyed' : 'damaged'}.`;
    case 'leave':
      return entry.to === 'hand' ? `${card(kindOf(u)).name} goes back to ${whose} hand.` : null;
    case 'heal':
      return `${seen(k)} is healed${entry.fresh ? ' and ready again' : ''}.`;
    case 'rebuild':
      return `${seen(k)} is rebuilt, damaged.`;
    case 'reveal':
      return `Under the letter is ${name(u)}.${isEvent(kindOf(u)) ? ` It goes to ${whose} hand.` : ''}`;
    case 'light':
      return `${does('gain', 'gains')} ${entry.n} light.`;
    case 'cheer':
      return `${does('cheer', 'cheers')}.${entry.to < 0 || entry.to === NOW ? '' : entry.from < 0 ? ' The Parade sets off.' : ' The Parade moves a step closer.'}`;
    case 'parade':
      return `${you ? 'Your' : `${who[p]}’s`} Parade crosses the line.`;
    case 'move':
      return `${u === PARADE ? 'The Parade' : card(kindOf(u)).name} ${entry.to < entry.from ? 'moves a step closer' : 'is pushed back a step'}.`;
    case 'ride':
      return `EcoMute moves ${['', 'one place forward', 'to the front of its lane', 'home'][entry.rides]}.`;
    case 'lab':
      return `From the top of the deck: ${name(u)}.`;
    case 'toss':
      return entry.lab ? `${does('use', 'uses')} ${name(u)} to ${toDo(entry.effect, you)}.` : `${does('discard', 'discards')} ${name(u)} to ${toDo(entry.effect, you)}.`;
    case 'lantern':
      return entry.held ? `${does('keep', 'keeps')} 1 light in the lantern.` : `${does('open', 'opens')} the lantern.`;
    case 'wipe':
      return 'Every character is destroyed.';
    case 'bare':
      return `All ${whose} cards count as front cards this turn.`;
    case 'arrange':
      return k == null ? `${does('move your', 'moves some')} cards.` : `${does('move', 'moves')} ${low(nameOf(S, k))}.`;
    case 'shuffle':
      return 'The deck is empty. The discards are shuffled back in.';
    case 'over':
      if (entry.win === 2) return 'The deck is empty again. Nobody wins.';
      return `${
        entry.why === 'eleven'
          ? 'The deck is down to 11 cards.'
          : `All three of ${entry.win === me ? 'their' : me === 1 - entry.win ? 'your' : `${who[1 - entry.win]}’s`} projects are gone.`
      } ${entry.win === me ? 'You win.' : `${who[entry.win]} wins.`}`;
    default:
      return null;
  }
}
// The same entry, to be seen: whose name it's about, and the signs for what happened.
// You can see where it happened, so it doesn't say who did it, or to whom.
export function brief(entry, before, { who, me }) {
  const { S, p, u, k, t, to } = entry,
    name = (x) => card(kindOf(x)).name,
    seen = (x) => {
      const found = nameOf(S, x);
      return found === 'The anomaly' && before ? nameOf(before, x) : found;
    },
    did = (who, face) => [who, ...face.match(/\{[^}]*\}/g)].join(' ').replace(`${who} {>}`, who);
  switch (t) {
    case 'turn':
      return p === me ? 'Your turn' : `${who[p]}’s turn`;
    case 'draw':
      return p === me ? `{draw} ${name(u)}` : '{draw}';
    case 'drop':
    case 'lab':
      return `{discard} ${name(u)}`;
    case 'play':
      return name(u);
    case 'join':
      return entry.a < 0 ? null : `{anomaly} ${letters[entry.a]}`;
    case 'book':
      return entry.slot === NOW ? name(u) : `${name(u)} {event:${entry.slot + 1}}`;
    case 'event':
      return did(name(u), card(kindOf(u)).face);
    case 'use':
      return did(nameOf(S, k), (abilities(S, k)[entry.n] || cast[kindOf(k)].does[entry.n]).face);
    case 'mimic':
      return did(nameOf(S, k), cast[kindOf(entry.of)].does[entry.n].face);
    case 'speak':
      return did(nameOf(S, k), cast[kindOf(k)].does[entry.n].face);
    case 'hit':
      return `{${entry.gone ? 'destroy' : 'damage'}} ${seen(k)}`;
    case 'leave':
      return to === 'hand' ? `{back} ${name(u)}` : null;
    case 'heal':
      return `{heal} ${seen(k)}`;
    case 'rebuild':
      return `{rebuild} ${seen(k)}`;
    case 'reveal':
      return `{reveal} ${name(u)}`;
    case 'light':
      return `{light:+${entry.n}}`;
    case 'cheer':
      return '{cheer}';
    case 'parade':
      return did(parade.name, parade.face);
    case 'move':
      return `${u === PARADE ? parade.name : name(u)} {event:${to < entry.from ? '−' : '+'}1}`;
    case 'ride':
      return '{move} EcoMute';
    case 'toss':
      return `{discard} ${name(u)} {>} {${entry.effect}}`;
    case 'lantern':
      return `The lantern {light:${entry.held ? '−' : '+'}1}`;
    case 'wipe':
      return '{destroy} every character';
    case 'bare':
      return '{open} all their cards';
    case 'arrange':
      return k == null ? '{shift}' : `{shift} ${nameOf(S, k)}`;
    case 'shuffle':
      return '{discard} {>} a new deck';
    case 'over':
      return entry.win === 2 ? 'Nobody wins' : entry.win === me ? 'You win' : `${who[entry.win]} wins`;
    default:
      return null;
  }
}
// The cards talk to whoever holds them, so from the other side "theirs" is wrong.
const toDo = (what, you) => (you ? tosses[what] : { ...tosses, jab: 'damage a front character', heal: 'heal a card' }[what]);

// A card with the draw sign was used, and a card is drawn. That's been said already, as
// often as the sign was there.
const alone = /^\{(\w+)[^}]*\}$/;
function announced(line, face) {
  const [, sign] = (face || '').match(alone) || [];
  if (!sign || !line.face || line.face.includes('{/}') || alone.test(line.face)) return false;
  const times = [...line.face.matchAll(/\{(\w+)(?::×(\d))?/g)].reduce((n, [, s, x]) => n + (s === sign ? Number(x || 1) : 0), 0),
    told = line.told || (line.told = {});
  if ((told[sign] || 0) >= times) return false;
  told[sign] = (told[sign] || 0) + 1;
  return true;
}
// Adds a line to the history. Somebody drawing card after card is still one line, and
// so is somebody moving them around.
export function jot(tale, { t, p }, text, { who, me }, face) {
  const last = tale[tale.length - 1] || {},
    again = last.p === p;
  if (again && announced(last, face)) return;
  if (t === 'draw' && again && last.drawn) {
    last.drawn++;
    Object.assign(last, { text: `${p === me ? 'You draw' : `${who[p]} draws`} ${last.drawn} cards.`, face: `{draw:×${last.drawn}}` });
  } else if (t === 'arrange' && again && last.moved) Object.assign(last, { text: `${p === me ? 'You move your' : `${who[p]} moves some`} cards.`, face: '{shift}' });
  else tale.push({ p, text, face, ...(t === 'draw' && { drawn: 1 }), ...(t === 'arrange' && { moved: true }) });
  if (tale.length > 60) tale.shift();
}
