// One sign for everything a card can do. A card shows its signs and hardly a word:
// `readFace` takes such a face to pieces. In the rules, which are written in whole
// sentences, `spell` finds the words that have a sign.
//
// `art` is a shape in a box of 24 by 24, and `core` a second one that shines.
export const signs = {
  damage: {
    name: 'Damage',
    about: 'Two hits destroy a card.',
    art: 'M13.7 0.1L15 6.9L19.7 6.2L17.9 10.5L23.3 13.6L17 14.9L17.5 19.4L13.6 18L10.3 23.9L9 17.1L4.2 17.9L6.1 13.5L0.5 10.4L7 9.1L6.3 4.5L10.5 6z'
  },
  jab: {
    name: 'Damage a character',
    about: 'It can’t reach projects.',
    art: 'M12 0L14.5 4.4L18.5 3.1L18.5 7.3L23.4 8.3L20 12L22.5 15.4L18.5 16.7L19.1 21.7L14.5 19.6L12 23L9.5 19.6L5 21.7L5.5 16.7L1.5 15.4L4 12L0.6 8.3L5.5 7.3L5.5 3.1L9.5 4.4zM12 5.7a2.4 2.4 0 0 1 1.5 4.2c1.90.9 2.8 3 3 6.4H7.6c0.2-3.4 1.1-5.5 3-6.4A2.4 2.4 0 0 1 12 5.7z'
  },
  destroy: {
    name: 'Destroy',
    about: 'Gone at once, damaged or not.',
    art: 'M1.8 4L10.6 2.8L8.2 8.8L12.2 11.8L8.8 16.8L12 21.6L4.5 22.6zM16.4 2.2L22.4 3L19.8 21.6L12.6 20.6L10.9 15.1L15.5 11.3L12.5 7.3z'
  },
  heal: {
    name: 'Heal',
    about: 'A damaged card is whole again.',
    art: 'M12 21.3C5.7 17 2.2 13.4 2.2 9.1 2.2 5.9 4.6 3.5 7.5 3.5c1.9 0 3.5 1 4.5 2.6 1-1.6 2.6-2.6 4.5-2.6 2.9 0 5.3 2.4 5.3 5.6 0 4.3-3.5 7.9-9.8 12.2zM10.7 8.2v2.6H8.1v2.6h2.6V16h2.6v-2.6h2.6v-2.6h-2.6V8.2z'
  },
  draw: {
    name: 'Draw',
    about: 'A card from the deck.',
    art: 'M8 2L16 2Q18.4 2 18.4 4.4L18.4 19.6Q18.4 22 16 22L8 22Q5.6 22 5.6 19.6L5.6 4.4Q5.6 2 8 2zM12 6.4L16.1 11L13.5 11L13.5 17.4L10.6 17.4L10.6 11L7.9 11z'
  },
  discard: {
    name: 'Discard',
    about: 'A card from your hand is thrown away.',
    art: 'M10.5 1.3L18.3 3.3Q20.6 3.9 20.1 6.2L16.4 20.9Q15.8 23.3 13.5 22.7L5.7 20.7Q3.4 20.2 4 17.8L7.6 3.1Q8.2 0.8 10.5 1.3zM10.7 17.4L15.7 14L13.2 13.3L14.7 7.1L11.9 6.4L10.4 12.6L7.8 12z'
  },
  light: {
    name: 'Light',
    about: 'Pays for everything. You get 3 a turn.',
    art: 'M6.6 12a5.4 5.4 0 1 0 10.8 0a5.4 5.4 0 1 0 -10.8 0zM8.7 12a3.3 3.3 0 1 0 6.6 0a3.3 3.3 0 1 0 -6.6 0zM12 0.7L12 0.7Q13.2 0.7 13.2 1.9L13.2 4Q13.2 5.2 12 5.2L12 5.2Q10.8 5.2 10.8 4L10.8 1.9Q10.8 0.7 12 0.7zM20 4L20 4Q20.8 4.9 20 5.7L18.5 7.2Q17.7 8 16.8 7.2L16.8 7.2Q16 6.3 16.8 5.5L18.3 4Q19.1 3.2 20 4zM23.3 12L23.3 12Q23.3 13.2 22.1 13.2L20 13.2Q18.8 13.2 18.8 12L18.8 12Q18.8 10.8 20 10.8L22.1 10.8Q23.3 10.8 23.3 12zM20 20L20 20Q19.1 20.8 18.3 20L16.8 18.5Q16 17.7 16.8 16.8L16.8 16.8Q17.7 16 18.5 16.8L20 18.3Q20.8 19.1 20 20zM12 23.3L12 23.3Q10.8 23.3 10.8 22.1L10.8 20Q10.8 18.8 12 18.8L12 18.8Q13.2 18.8 13.2 20L13.2 22.1Q13.2 23.3 12 23.3zM4 20L4 20Q3.2 19.1 4 18.3L5.5 16.8Q6.3 16 7.2 16.8L7.2 16.8Q8 17.7 7.2 18.5L5.7 20Q4.9 20.8 4 20zM0.7 12L0.7 12Q0.7 10.8 1.9 10.8L4 10.8Q5.2 10.8 5.2 12L5.2 12Q5.2 13.2 4 13.2L1.9 13.2Q0.7 13.2 0.7 12zM4 4L4 4Q4.9 3.2 5.7 4L7.2 5.5Q8 6.3 7.2 7.2L7.2 7.2Q6.3 8 5.5 7.2L4 5.7Q3.2 4.9 4 4z',
    core: 'M8.3 12a3.7 3.7 0 1 0 7.4 0a3.7 3.7 0 1 0 -7.4 0z'
  },
  anomaly: {
    name: 'Anomaly',
    about: 'A card from the deck, face down.',
    art: 'M5.2 4.2L15.7 2.3Q19.2 1.7 19.8 5.2L21.7 15.7Q22.3 19.2 18.8 19.8L8.3 21.7Q4.8 22.3 4.2 18.8L2.3 8.3Q1.7 4.8 5.2 4.2zM9.7 6.7L12.4 6.2L18.3 16.6L15.4 17.1L14.3 15L10.9 15.6L10.5 18L7.7 18.5zM11.6 9.5L13.1 12.7L11.2 13.1z'
  },
  cheer: {
    name: 'Cheer',
    about: 'The Parade sets off, or takes a step.',
    art: 'M12 0.6a1.7 1.7 0 0 1 1.5 2.5H20.6V5.4H19V18.4L13.4 14.6V23.4H10.6V14.6L5 18.4V5.4H3.4V3.1H10.5A1.7 1.7 0 0 1 12 0.6zM9.9 9.3a2.2 2.2 0 1 0 4.3 0a2.2 2.2 0 1 0 -4.3 0z'
  },
  event: {
    name: 'Event',
    about: 'The number is how many turns it takes.',
    art: 'M5.3 1.7h13.4a1.5 1.5 0 0 1 0 2.9H5.3a1.5 1.5 0 0 1 0-2.9zM5.3 19.4h13.4a1.5 1.5 0 0 1 0 2.9H5.3a1.5 1.5 0 0 1 0-2.9zM6.5 5.8h11c0 3.3-2 4.9-3.9 6.2 1.9 1.3 3.9 2.9 3.9 6.2h-11c0-3.3 2-4.9 3.9-6.2-1.9-1.3-3.9-2.9-3.9-6.2z'
  },
  move: {
    name: 'Move',
    about: 'A step closer to the line, or back.',
    art: 'M1.5 12 7.8 5.6v4.3h8.4V5.6L22.5 12l-6.3 6.4v-4.3H7.8v4.3z'
  },
  shift: {
    name: 'Move a card',
    about: 'Anywhere on your side, for free.',
    art: 'M12 0.8L16.4 5.6L13.5 5.6L13.5 10.6L18.4 10.6L18.4 7.6L23.2 12L18.4 16.4L18.4 13.5L13.5 13.5L13.5 18.4L16.4 18.4L12 23.2L7.6 18.4L10.6 18.4L10.6 13.5L5.6 13.5L5.6 16.4L0.8 12L5.6 7.6L5.6 10.6L10.6 10.6L10.6 5.6L7.6 5.6z'
  },
  back: {
    name: 'Take back',
    about: 'Back into its owner’s hand.',
    art: 'M2 9.3 9.4 2.5v4.3h4.5a7.2 7.2 0 0 1 0 14.4H7.3v-4.1h6.5a3.1 3.1 0 0 0 0-6.2H9.4v4.3z'
  },
  ready: {
    name: 'Ready',
    about: 'It can act right away.',
    art: 'M12 2.2c3.3 0 6.2 1.6 8 4.1V2.6h2.6v8.6h-8.6V8.6h3.8A6.7 6.7 0 1 0 18.3 14.4h3.3A9.8 9.8 0 1 1 12 2.2z'
  },
  rebuild: {
    name: 'Rebuild',
    about: 'A destroyed project returns, damaged.',
    art: 'M10.4 12.5L12.5 10.4L22.1 19.4L19.4 22.1zM0.3 10.4L8.5 2.2Q11.4 0.4 16.2 3.2L12.7 5.4L13.4 7.2L5.2 15.4z'
  },
  reveal: {
    name: 'Turn over',
    about: 'You see which card it really is.',
    art: 'M12 4.7c4.9 0 8.7 3 11 7.3-2.3 4.3-6.1 7.3-11 7.3S3.3 16.3 1 12c2.3-4.3 6.1-7.3 11-7.3zM12 7.6a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8zM12 9.9a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2z'
  },
  use: {
    name: 'Use',
    about: 'You do what another card can do.',
    art: 'M1.4 12a10.6 10.6 0 1 0 21.2 0a10.6 10.6 0 1 0 -21.2 0zM9.2 7.1v9.8l8-4.9z'
  },
  open: {
    name: 'In front',
    about: 'It can be hit, wherever it stands.',
    art: 'M2.4 12a9.6 9.6 0 1 0 19.2 0a9.6 9.6 0 1 0 -19.2 0zM5.3 12a6.7 6.7 0 1 0 13.4 0a6.7 6.7 0 1 0 -13.4 0zM9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0zM11.5 0.4L12.5 0.4Q13.3 0.4 13.3 1.2L13.3 4Q13.3 4.8 12.5 4.8L11.5 4.8Q10.7 4.8 10.7 4L10.7 1.2Q10.7 0.4 11.5 0.4zM11.5 19.2L12.5 19.2Q13.3 19.2 13.3 20L13.3 22.8Q13.3 23.6 12.5 23.6L11.5 23.6Q10.7 23.6 10.7 22.8L10.7 20Q10.7 19.2 11.5 19.2zM1.2 10.7L4 10.7Q4.8 10.7 4.8 11.5L4.8 12.5Q4.8 13.3 4 13.3L1.2 13.3Q0.4 13.3 0.4 12.5L0.4 11.5Q0.4 10.7 1.2 10.7zM20 10.7L22.8 10.7Q23.6 10.7 23.6 11.5L23.6 12.5Q23.6 13.3 22.8 13.3L20 13.3Q19.2 13.3 19.2 12.5L19.2 11.5Q19.2 10.7 20 10.7z'
  },
  win: {
    name: 'Win',
    about: 'The match is yours.',
    art: 'M2.3 6.8l5 4.3L12 3.2l4.7 7.9 5-4.3-1.7 10.3H4zM4.2 18.6h15.6v2.7H4.2z'
  },
  // These two stand where the cost of an ability would be.
  arrive: {
    name: 'On arrival',
    about: 'Once, when the character arrives.',
    art: 'M9.8 1.2L14.2 1.2L14.2 8.8L19.2 8.8L12 16.8L4.8 8.8L9.8 8.8zM4.9 19L19.1 19Q20.6 19 20.6 20.5L20.6 21.1Q20.6 22.6 19.1 22.6L4.9 22.6Q3.4 22.6 3.4 21.1L3.4 20.5Q3.4 19 4.9 19z'
  },
  always: {
    name: 'Always',
    about: 'All the time, and for free.',
    art: 'M12 9.63L10.89 8.34A5.6 5.6 0 1 0 10.89 15.66L12 14.37L13.11 15.66A5.6 5.6 0 1 0 13.11 8.34zM9.95 12L8.54 10.37A2.5 2.5 0 1 0 8.54 13.63zM14.05 12L15.46 13.63A2.5 2.5 0 1 0 15.46 10.37z'
  }
};

// What a card shows is written as a face: its signs in curly brackets, and the few
// words that say what a sign can't.
//
//   {damage} any card               a sign, and what's special about it
//   {anomaly:×3}  any {event:−1}    how many, or by how much
//   {destroy} yours {>} {draw}      one thing, and then another
//   after an {event}: {damage}      a condition, up to the colon
//   {!heal}                         it can't be done
//
// Whatever is in front is what gets hit. That's a rule, so no face says it.
export function readFace(face) {
  const list = [];
  for (const [, inside, words] of face.matchAll(/\{([^}]*)\}|([^{]+)/g)) {
    if (inside === '>') list.push({ then: true });
    else if (inside === '/') list.push({ or: true });
    else if (inside != null) {
      const [, not, sign, tail] = inside.match(/^(!?)(\w+):?(.*)$/) || [];
      if (!signs[sign]) throw new Error(`There’s no sign called ${inside}`);
      list.push({ sign, ...(not && { not: true }), ...(tail && { tail }) });
    } else {
      // A colon or a full stop right after a sign belongs to that sign.
      const last = list[list.length - 1],
        dot = last && last.sign && !last.tail && /^[.,:!?]/.test(words),
        text = (dot ? words.slice(1) : words).trim();
      if (dot) last.tail = words[0];
      if (text) list.push(text);
    }
  }
  return list;
}

// Which words belong to which sign. The first one that fits counts. "Damaged" and
// "destroyed" aren't among them: those say how a card is, and not what happens.
const calls = {
  jab: 'damage(?=[^.,]* front characters?\\b)',
  damage: 'damage',
  destroy: 'destroy',
  heal: 'heal',
  draw: 'draw',
  discard: 'discard',
  light: '(?:\\d+ )?light|\\d+ less',
  anomaly: 'anomaly|anomalies',
  cheer: 'cheer',
  event: 'events?',
  shift: 'move it',
  move: 'move|push',
  back: 'take(?=[^.]* back\\b)|goe?s? back',
  ready: 'act again|act (?:on )?the turn|stays ready|ready it',
  rebuild: 'rebuild',
  reveal: 'turn over',
  use: 'use(?=[^.,]* (?:ability|once)\\b)',
  open: 'count as front cards',
  win: 'you win'
};
const ids = Object.keys(calls),
  words = new RegExp(`\\b(?:${ids.map((id) => `(${calls[id].replaceAll(' ', '\\s')})`).join('|')})\\b`, 'gi');

// A text in pieces: plain strings, and { sign, word } wherever there's a sign for it.
export function spell(text) {
  const list = [];
  let at = 0;
  for (const m of text.matchAll(words)) {
    if (m.index > at) list.push(text.slice(at, m.index));
    list.push({ sign: ids[m.slice(1).findIndex((x) => x !== undefined)], word: m[0] });
    at = m.index + m[0].length;
  }
  if (at < text.length) list.push(text.slice(at));
  return list;
}
// The signs of a text in the order they come in, each of them once.
export const signsIn = (text) => [...new Set(spell(text).filter((x) => x.sign).map((x) => x.sign))];
