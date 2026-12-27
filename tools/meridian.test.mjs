// Meridian, checked against its own cards. Each test sets a table by hand,
// makes the move a player would make, and looks at what's left.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { card, cast, deck, events, isEvent, letters, parade, programme, projects, tosses } from '../assets/palace/meridian/cards.js';
import {
  EMPTY,
  PARADE,
  abilities,
  act,
  cannot,
  character,
  clone,
  inFront,
  imagine,
  legal,
  mover,
  newMatch,
  place,
  price,
  tossWorks,
  view,
  projectKey,
  whereTo,
  kindOf
} from '../assets/palace/meridian/rules.js';
import { aloud, asked, asks, brief, coming, corners, excuse, facts, jot, questions, spoken, standing, tell } from '../assets/palace/meridian/words.js';
import { decide, levels, pickThree } from '../assets/palace/meridian/bot.js';
import { openMemory } from '../assets/palace/meridian/memory.js';
import { cornersNow, fatal, goesOn, inTurns, inYourHand, onTheTable, pack, secret, unpack, upcoming } from '../assets/palace/meridian/desk.js';
import { openLesson } from '../assets/palace/meridian/lesson.js';
import { arrange, fan, lift, offer, open, pointed, roomier, seat, sign } from '../assets/palace/meridian/table.js';
import { readFace, signs, signsIn, spell } from '../assets/palace/meridian/signs.js';
import { wits } from '../assets/palace/meridian/wits.js';
import { follow, keyed } from '../assets/palace/meridian/ui.js';

// --- Setting a table --------------------------------------------------------

// A lane is written 'project: near far'. After a name, ! means damaged, - means
// destroyed and ~ means not ready. * is an anomaly. `next` is the top of the deck.
function lay({
  me = ['forge', 'studio', 'co'],
  them = ['femme', 'clones', 'wiggy'],
  hand = [],
  theirs = [],
  light = 3,
  soon = [],
  coming = [],
  next = [],
  bin = [],
  ...more
} = {}) {
  const S = newMatch({ seed: 7, offers: [[], []] }),
    free = deck.map((_, u) => u),
    take = (id) => {
      const i = free.findIndex((u) => deck[u] === id);
      assert.ok(i >= 0, 'no ' + id + ' left in the box');
      return free.splice(i, 1)[0];
    },
    spare = () => free.splice(free.findIndex((u) => !hand.includes(deck[u]) && !next.includes(deck[u])), 1)[0],
    sky = (list) => [0, 1, 2].map((i) => (!list[i] ? EMPTY : list[i] === 'parade' ? PARADE : take(list[i]))),
    person = (word) => {
      if (!word) return null;
      const spent = word.endsWith('~') ? 1 : 0,
        hurt = word.endsWith('!') ? 1 : 0,
        id = word.replace(/[~!]/, '');
      if (id === '*') return { k: S.loose++, u: spare(), a: S.loose % 14, hurt: 0, spent };
      const u = take(id);
      return { k: u, u, a: -1, hurt, spent };
    },
    lane = (line) => {
      const [name, people = ''] = line.split(': '),
        [near, far] = people.split(' ');
      return {
        id: name.replace(/[-!~]/, ''),
        hp: name.endsWith('-') ? 0 : name.endsWith('!') ? 1 : 2,
        spent: name.endsWith('~') ? 1 : 0,
        rides: 0,
        s: [person(near), person(far)]
      };
    };
  S.step = 'play';
  S.turn = 5;
  S.side[0].hand = hand.map(take);
  S.side[1].hand = theirs.map(take);
  S.side[0].sky = sky(soon);
  S.side[1].sky = sky(coming);
  const above = next.map(take);
  S.bin = bin.map(take);
  S.side[0].lanes = me.map(lane);
  S.side[1].lanes = them.map(lane);
  S.side[0].light = light;
  S.deck = [...free, ...above.reverse()];
  Object.assign(S.side[0], more);
  return S;
}

const nameOf = (S, k) => {
  if (k >= 200) return '*';
  if (k >= 100) return S.side[k < 103 ? 0 : 1].lanes[(k - 100) % 3].id;
  return deck[k];
};
// The number of a card on the table, by name. Yours first.
function on(S, name) {
  for (let p = 0; p < 2; p++)
    for (let c = 0; c < 3; c++) {
      const lane = S.side[p].lanes[c];
      if (lane.id === name) return 100 + p * 3 + c;
      for (const who of lane.s) if (who && nameOf(S, who.k) === name) return who.k;
    }
  return null;
}
const inHand = (S, id, p = 0) => S.side[p].hand.find((u) => deck[u] === id);
const spot = (c, slot = 0) => c * 2 + slot;

function choose(S, ...picks) {
  for (const pick of picks) {
    assert.ok(S.ask, 'nobody was asked for ' + pick);
    const list = S.ask.list,
      it = typeof pick === 'string' ? (list.find((k) => k === pick) ?? list.find((k) => nameOf(S, k) === pick)) : pick;
    assert.ok(it !== undefined, pick + ' was not on offer: ' + list.map((k) => nameOf(S, k)));
    assert.ok(act(S, { do: 'choose', pick: it }), 'could not choose ' + pick);
  }
  return S;
}
function use(S, name, ...picks) {
  const [id, n = 0] = name.split('/'),
    k = on(S, id);
  assert.equal(cannot(S, k, +n), '', name + ' should be usable');
  assert.ok(act(S, { do: 'use', k, n: +n }));
  return choose(S, ...picks);
}
function play(S, id, at = 0, ...picks) {
  assert.ok(act(S, { do: 'play', u: inHand(S, id), at }), id + ' should be playable');
  return choose(S, ...picks);
}
function book(S, id, ...picks) {
  assert.ok(act(S, { do: 'event', u: inHand(S, id) }), id + ' should be playable');
  return choose(S, ...picks);
}
function toss(S, id, ...picks) {
  assert.ok(act(S, { do: 'toss', u: id === 'lantern' ? id : inHand(S, id) }));
  return choose(S, ...picks);
}
const end = (S) => (assert.ok(act(S, { do: 'end' }), 'the turn should end'), S);
const why = (S, name) => {
  const [id, n = 0] = name.split('/');
  return cannot(S, on(S, id), +n);
};
// A table read back in the same words it was set in.
const read = (S, p = 0) =>
  S.side[p].lanes.map(({ id, hp, s }) => {
    const people = s.map((who) => (who ? nameOf(S, who.k) + (who.hurt ? '!' : '') : '')).filter(Boolean);
    return id + ['-', '!', ''][hp] + (people.length ? ': ' + people.join(' ') : '');
  });
const cards = (S, p = 0) => S.side[p].hand.map((u) => deck[u]).sort();
const people = (S, p = 0) =>
  S.side[p].lanes.flatMap((lane) => lane.s.filter(Boolean).map((who) => nameOf(S, who.k))).sort();
const offered = (S) => S.ask.list.map((k) => nameOf(S, k)).sort();

// --- The box ----------------------------------------------------------------

test('the box holds the same numbers as the game it learned from', () => {
  const tally = (set, f) =>
    Object.values(set).reduce((all, x) => ({ ...all, [f(x)]: (all[f(x)] || 0) + (x.copies || 1) }), {});
  assert.equal(programme.length, 34);
  assert.deepEqual(tally(projects, (x) => x.draw), { 0: 2, 1: 26, 2: 6 });
  assert.equal(Object.keys(cast).length, 26);
  assert.equal(Object.keys(events).length, 10);
  assert.equal(deck.length, 66);
  assert.deepEqual(tally(cast, (x) => x.toss), { light: 4, heal: 4, draw: 6, jab: 14, anomaly: 6, cheer: 12 });
  assert.deepEqual(tally(events, (x) => x.toss), { jab: 6, light: 4, heal: 4, cheer: 4, draw: 2 });
  assert.equal(Object.values(cast).filter((x) => x.star).length, 6);
});

test('the projects are the ones on this site, by the names they have there', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8'),
    names = new Map([...page.matchAll(/<article\b[^>]*\bid="([^"]+)" data-name="([^"]+)"/g)].map(([, id, name]) => [id, name.replace("'", '’')]));
  for (const id of programme) assert.equal(projects[id].name, names.get(id), id);
  assert.equal(letters.join(''), 'ANTHONYFEGHALY');
});

// Everything there is to a card. What it shows are its faces: signs, and hardly a word.
// The whole sentences are for whoever asks for them, or has them read out.
const allCards = [...Object.values(projects), ...Object.values(cast), ...Object.values(events), parade],
  sentences = (x) => [x.text, ...(x.traits || []).map((t) => t.text), ...(x.does || []).map((a) => a.text)].filter(Boolean),
  facesOf = (x) => [x.face, ...(x.traits || []).map((t) => t.face), ...(x.does || []).flatMap((a) => [a.face, a.per])].filter((s) => s != null),
  wordsIn = (face) => readFace(face).filter((y) => typeof y === 'string').join(' ').match(/[a-z’/]+/gi) || [],
  signsOf = (face) => [...new Set(readFace(face).filter((y) => y.sign).map((y) => y.sign))];

test('a face is signs and words, in the order they were written', () => {
  assert.deepEqual(readFace('{damage} any card'), [{ sign: 'damage' }, 'any card']);
  assert.deepEqual(readFace('{destroy} yours {>} {draw}'), [{ sign: 'destroy' }, 'yours', { then: true }, { sign: 'draw' }]);
  assert.deepEqual(readFace('4+ characters: {damage}'), ['4+ characters:', { sign: 'damage' }]);
  assert.deepEqual(readFace('{anomaly:×3}'), [{ sign: 'anomaly', tail: '×3' }]);
  assert.deepEqual(readFace('all their {event:+1}'), ['all their', { sign: 'event', tail: '+1' }]);
  assert.deepEqual(readFace('after an {event}: {damage}'), ['after an', { sign: 'event', tail: ':' }, { sign: 'damage' }]);
  assert.deepEqual(readFace('Get an {anomaly}. Then {damage}, twice.'), ['Get an', { sign: 'anomaly', tail: '.' }, 'Then', { sign: 'damage', tail: ',' }, 'twice.'], 'a full stop never starts a line');
  assert.deepEqual(readFace('{!heal}'), [{ sign: 'heal', not: true }]);
  assert.deepEqual(readFace('{light} {/} {anomaly}'), [{ sign: 'light' }, { or: true }, { sign: 'anomaly' }]);
  assert.deepEqual(readFace('Your turn'), ['Your turn']);
  assert.throws(() => readFace('{dance}'), /dance/);
});

test('a card shows signs, and hardly a word', () => {
  for (const x of allCards) {
    assert.ok(x.name, 'a name');
    assert.ok(facesOf(x).length && (x.does || []).every((a) => a.face), x.name + ' shows something');
    for (const face of facesOf(x)) {
      const words = wordsIn(face);
      assert.ok(readFace(face).some((y) => y.sign), `${x.name} shows no sign: ${face}`);
      // On a phone the words go. What’s left still has to begin with something.
      const arrow = readFace(face).findIndex((y) => y.then || y.or);
      assert.ok(arrow < 0 || readFace(face).slice(0, arrow).some((y) => y.sign), `${x.name} starts with an arrow on a phone: ${face}`);
      assert.ok(words.length <= 4 && words.join('').length <= 22, `${x.name} takes ${words.length} words: ${face}`);
      // The sign says it already, so its name isn’t written next to it.
      for (const word of words) assert.doesNotMatch(word, /^(damag(e|es|ing)$|destroy(s|ing)?$|heal|draw|discard|gain|cheer|light|anomal|events?$|rebuild|take|use$|win)/i, `${x.name}: ${face}`);
      // And whatever is in front is what gets hit. That’s a rule, and no card has to repeat it.
      assert.doesNotMatch(face, /front|one of|turn over|their cards?$(?<!all their cards)/i, `${x.name}: ${face}`);
      assert.doesNotMatch(face, /[A-Z.'"—·→]|\s\s|^\s|\s$/, `${x.name}: ${face}`);
    }
  }
  // The plain ones are nothing but their sign.
  const plain = allCards.flatMap((x) => (x.does || []).filter((a) => a.go.length === 1 && a.go[0].length === 1 && !a.if)).map((a) => a.face);
  assert.ok(plain.filter((face) => /^\{\w+\}$/.test(face)).length >= 14, plain.join('  '));
});

test('a choice between two signs has a slash between them, which stays when the words go', () => {
  for (const x of allCards) for (const face of facesOf(x)) assert.doesNotMatch(face, /\} or \{| or \{/, `${x.name}: ${face}`);
  assert.deepEqual(allCards.filter((x) => facesOf(x).some((face) => face.includes('{/}'))).map((x) => x.name).sort(), ['Balatro AI', 'The olive']);
});

test('a card says who else it can hit than the front cards', () => {
  const says = (x) => x.does[0].face;
  assert.equal(says(projects.forge), '{damage}');
  assert.equal(says(cast.nova), '{damage} any card');
  assert.equal(says(cast.spark), '{damage} project');
  assert.equal(says(projects.office), '4+ characters: {damage} any project');
  assert.equal(says(cast.devil), '{destroy} character');
  assert.equal(events.lion.face, '{destroy} any character');
  // Whatever reaches past the front says so.
  for (const x of allCards)
    for (const { go, face } of [...(x.does || []), ...(x.go ? [x] : [])])
      for (const [step, who] of go)
        if (['damage', 'destroy'].includes(step) && /^any/.test(who || '')) assert.match(face, /\bany\b/, `${x.name}: ${face}`);
});

test('whatever goes on by itself says when: as the card arrives, or always', () => {
  for (const x of allCards) {
    assert.ok(!('trait' in x) && !('note' in x) && !('short' in x), x.name);
    for (const t of x.traits || []) {
      assert.ok(['arrive', 'always'].includes(t.when), `${x.name}: ${t.when}`);
      assert.ok(signs[t.when], 'and that has a sign too');
    }
    if (x.arrive) assert.equal((x.traits || []).filter((t) => t.when === 'arrive').length, 1, x.name);
  }
});

test('a card can still be read: there’s a whole sentence for everything on it', () => {
  for (const x of allCards) {
    assert.ok(sentences(x).length, x.name + ' says something');
    for (const s of sentences(x)) {
      assert.match(s, /^[A-Z].*\.$/, `${x.name}: ${s}`);
      assert.ok(s.length <= 122, `${x.name} takes ${s.length} letters: ${s}`);
      assert.doesNotMatch(s, /['"—·→{}]|\+\d/, s);
    }
  }
});

test('a card says everything it does', () => {
  const means = {
    self: /damage/i, selfDestroy: /destroy/i, damage: /damage/i, jab: /damage/i, storm: /damage/i, meteors: /damage/i, back: /damage/i,
    destroy: /destroy/i, spare: /destroy/i, theyLose: /destroy/i, wipe: /destroy/i, dusk: /destroy/i, fold: /destroy.*discard/i,
    heal: /heal/i, healAll: /heal/i, revive: /heal/i, draw: /draw/i, sift: /draw.*discard/i, cycle: /draw.*discard/i,
    feed: /discard/i, light: /light/i, anomaly: /anomal/i, cheer: /cheer/i, advance: /closer/i, pushBack: /push/i, rebuild: /rebuild/i,
    reveal: /turn over/i, recall: /take .* back/i, eclipse: /goes back/i, lab: /discard.*use/i
  };
  let checked = 0;
  const says = (name, steps, text) => {
    for (const [step] of steps)
      if (means[step]) {
        checked++;
        assert.match(text, means[step], `${name} does “${step}”: ${text}`);
      }
  };
  for (const x of allCards) {
    for (const a of x.does || []) says(x.name, a.go, a.text);
    if (x.go) says(x.name, x.go, x.text);
    if (x.arrive) says(x.name, x.arrive, x.traits.find((t) => t.when === 'arrive').text);
  }
  assert.ok(checked > 60, `only checked ${checked}`);
  // The same words for the same thing, wherever it's written.
  for (const x of allCards)
    for (const a of x.does || [])
      if (a.go.length === 1 && a.go[0][0] === 'damage' && !a.go[0][1] && !a.if && !a.less) assert.equal(a.text, 'Damage one of their front cards.', x.name);
});

// --- The signs --------------------------------------------------------------

test('a word that says what a card does brings its sign along, and the sentence stays what it was', () => {
  const said = (text) => spell(text).map((x) => (typeof x === 'string' ? x : `[${x.sign}:${x.word}]`)).join('');
  assert.equal(said('Damage one of their front cards. If it’s a project, draw a card.'), '[damage:Damage] one of their front cards. If it’s a project, [draw:draw] a card.');
  assert.equal(said('Destroy one of your characters, then gain 1 light.'), '[destroy:Destroy] one of your characters, then gain [light:1 light].');
  assert.equal(said('Cheer, then gain an anomaly'), '[cheer:Cheer], then gain an [anomaly:anomaly]');
  for (const x of allCards)
    for (const text of sentences(x)) assert.equal(spell(text).map((y) => (typeof y === 'string' ? y : y.word)).join(''), text);
});

test('hurting characters only has a sign of its own', () => {
  assert.deepEqual(signsIn('Damage one of their front characters.'), ['jab']);
  assert.deepEqual(signsIn('Damage all their front characters'), ['jab']);
  assert.deepEqual(signsIn('Damage one of their front cards. Destroy one of their front characters.'), ['damage', 'destroy']);
  assert.deepEqual(signsIn('Damage every character in play, yours too.'), ['damage']);
});

test('a sign is for something that happens, not for what has happened already', () => {
  for (const text of ['It’s damaged', 'One of your destroyed projects', 'It can’t be healed.', 'Given when discarded', 'The Parade moves a step closer']) assert.deepEqual(signsIn(text), [], text);
});

test('the signs on a card say everything it does, and nothing else', () => {
  const means = {
      self: 'damage', selfDestroy: 'destroy', damage: 'damage', jab: 'jab', storm: 'damage', meteors: 'damage draw', back: 'damage', destroy: 'destroy', spare: 'destroy',
      theyLose: 'destroy', wipe: 'destroy', dusk: 'destroy', fold: 'destroy discard', heal: 'heal', healAll: 'heal', revive: 'heal ready', draw: 'draw', sift: 'draw discard',
      cycle: 'draw discard', feed: 'discard', light: 'light', anomaly: 'anomaly', cheer: 'cheer', advance: 'event', pushBack: 'event', rebuild: 'rebuild',
      reveal: 'reveal anomaly', recall: 'back', eclipse: 'back', lab: 'discard use', ride: 'move destroy', lastWords: 'use destroy', mimic: 'use', dropIn: 'arrive use damage', bare: 'open'
    },
    // Where a sign belongs to the condition.
    also = { coming: 'event', happened: 'event', anomaly: 'anomaly' },
    wants = ({ go, if: when }) => {
      const list = go.flatMap(([step, ...how]) => {
        if (step === 'either') return how;
        if (step === 'lane') return [how[0] === 'destroy' ? 'destroy' : 'damage'];
        if (step === 'sweep') return [how[0] === 'hurt' ? 'destroy' : 'jab'];
        assert.ok(means[step], 'no sign for ' + step);
        return [...means[step].split(' '), ...(step === 'damage' ? how.filter((x) => means[x]) : [])];
      });
      return [...new Set([...list, ...(also[when] ? [also[when]] : [])])].sort();
    };
  for (const x of allCards) {
    for (const a of [...(x.does || []), ...(x.go ? [x] : [])]) {
      assert.deepEqual(signsOf(a.face).sort(), wants(a), `${x.name}: ${a.face}`);
      // What makes it cheaper is next to it.
      assert.deepEqual(a.per ? signsOf(a.per).sort() : null, a.less ? (a.less === 'anomalies' ? ['anomaly', 'light'] : ['light']) : null, x.name);
    }
    const now = (x.traits || []).find((t) => t.when === 'arrive');
    if (x.arrive) assert.deepEqual(signsOf(now.face).sort(), wants({ go: x.arrive }), `${x.name}: ${now.face}`);
  }
});

test('discarding a card has the sign of what you get for it', () => {
  for (const [id, text] of Object.entries(tosses)) assert.deepEqual(signsIn(text), [id], text);
});

test('every sign is drawn, has a name and a sentence about it, and is on some card', () => {
  const seen = new Set(allCards.flatMap((x) => [...facesOf(x).flatMap(signsOf), ...(x.traits || []).map((t) => t.when)])),
    // How many numbers each stroke takes. With one too few, the rest isn't drawn.
    takes = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
  for (const [id, { name, about, art }] of Object.entries(signs)) {
    // Any card of yours can be moved, so that isn’t something a card has to say.
    assert.ok(seen.has(id) || id === 'shift', id + ' is on no card');
    assert.match(name, /^[A-Z]/, id);
    assert.match(about, /^[A-Z].*\.$/, id);
    assert.ok(about.length <= 92, `${id} takes ${about.length} letters`);
    for (const path of [art, signs[id].core].filter(Boolean)) {
      assert.match(path, /^M[\d.\sA-Za-z-]+z$/, id);
      for (const [stroke, letter, rest] of path.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
        const n = (rest.match(/-?(?:\d*\.\d+|\d+)/g) || []).length,
          each = takes[letter.toLowerCase()];
        assert.ok(each ? n && n % each === 0 : n === 0, `${id} has a broken stroke: ${stroke}`);
      }
    }
  }
  assert.equal(new Set(Object.values(signs).map((x) => x.art)).size, Object.keys(signs).length);
});

test('in the rules, a word that never breaks from the next one still has its sign', () => {
  assert.deepEqual(signsIn('Open it and choose “Move it”.'), ['shift']);
  assert.deepEqual(signsIn('Move your events back.'), ['move', 'event']);
  // The last words of a sentence are kept together with a space that never breaks.
  for (const text of ['Open it and choose “Move it”.', 'With 11 cards left, you win.', 'It can act again.', 'Turn over 3 cards.'])
    assert.deepEqual(signsIn(text.replaceAll(' ', '\u00a0')), signsIn(text), text);
});

test('nothing on a card is about the site, only about the game', () => {
  for (const x of allCards) for (const key of ['fact', 'from', 'link', 'url', 'kind']) assert.ok(!(key in x), `${x.name} has a ${key}`);
  assert.deepEqual(Object.keys(tosses).sort(), [...new Set([...Object.values(cast), ...Object.values(events)].map((x) => x.toss))].sort());
});

// --- Setting up -------------------------------------------------------------

test('each side picks three projects out of seven', () => {
  const S = newMatch({ seed: 3 });
  assert.deepEqual(S.offers.map((list) => list.length), [7, 7]);
  assert.equal(new Set(S.offers.flat()).size, 14);
  assert.equal(act(S, { do: 'pick', p: 0, list: S.offers[0].slice(0, 2) }), false);
  assert.equal(act(S, { do: 'pick', p: 0, list: [S.offers[0][0], S.offers[0][0], S.offers[0][1]] }), false);
  assert.equal(act(S, { do: 'pick', p: 0, list: S.offers[1].slice(0, 3) }), false);
  assert.ok(act(S, { do: 'pick', p: 0, list: S.offers[0].slice(0, 3) }));
  assert.equal(S.step, 'draft');
  assert.equal(act(S, { do: 'pick', p: 0, list: S.offers[0].slice(3) }), false);
  assert.ok(act(S, { do: 'pick', p: 1, list: S.offers[1].slice(1, 4) }));
  assert.equal(S.step, 'play');
});

test('projects say how many cards you start with, and going first costs two light', () => {
  const offers = [
      ['robot', 'studio', 'co', 'forge', 'office', 'reachy'],
      ['tones', 'founders', 'helpqueue', 'femme', 'clones', 'wiggy']
    ],
    S = newMatch({ seed: 3, first: 1, offers }),
    hand = (p) => offers[p].slice(0, 3).reduce((n, id) => n + projects[id].draw, 0);
  act(S, { do: 'pick', p: 0, list: offers[0].slice(0, 3) });
  act(S, { do: 'pick', p: 1, list: offers[1].slice(0, 3) });
  assert.equal(S.now, 1);
  assert.equal(S.side[0].hand.length, hand(0));
  assert.equal(S.side[1].hand.length, hand(1) + 1);
  assert.equal(S.side[1].light, 1);
  end(S);
  assert.equal(S.side[0].hand.length, hand(0) + 1);
  assert.equal(S.side[0].light, 3);
});

// --- A turn -----------------------------------------------------------------

test('a turn starts with whatever has arrived, then the sky moves, then one card and three light', () => {
  const S = lay({ coming: ['aurora', 'lion', 'parade'], light: 2, next: ['nova'] });
  end(S);
  assert.equal(S.now, 1);
  assert.equal(S.ask.why, 'anomaly');
  assert.equal(S.side[1].light, 0);
  assert.deepEqual(S.side[1].sky.map((u) => (u < 0 ? u : deck[u])), [EMPTY, 'lion', PARADE]);
  choose(S, spot(0), spot(1), spot(2));
  assert.deepEqual(S.side[1].sky.map((u) => (u < 0 ? u : deck[u])), ['lion', PARADE, EMPTY]);
  assert.equal(S.side[1].light, 3);
  assert.equal(S.side[1].hand.length, 1);
  assert.equal(S.side[0].light, 0);
});

test('two light buy a card, and one fills the lantern for later', () => {
  const S = lay({ next: ['nova', 'hail'] });
  assert.ok(act(S, { do: 'draw' }));
  assert.deepEqual(cards(S), ['nova']);
  assert.equal(act(S, { do: 'draw' }), false);
  assert.ok(act(S, { do: 'lantern' }));
  assert.equal(S.side[0].light, 0);
  assert.equal(act(S, { do: 'toss', u: 'lantern' }), false, 'the lantern is for another day');
  assert.ok(!legal(S).some((m) => m.u === 'lantern'));
  end(end(S));
  assert.equal(S.now, 0);
  assert.equal(act(S, { do: 'lantern' }), false);
  toss(S, 'lantern');
  assert.equal(S.side[0].light, 4);
  assert.ok(act(S, { do: 'lantern' }));
  assert.equal(S.side[0].light, 3);
});

test('any card can be discarded for a small effect, for nothing', () => {
  const S = lay({ hand: ['lucky', 'lobster', 'grandma'], light: 0, next: ['nova'] });
  toss(toss(S, 'lucky'), 'lobster');
  assert.equal(S.side[0].light, 1);
  toss(S, 'grandma');
  assert.deepEqual(cards(S), ['nova']);
  assert.equal(S.side[0].sky[1], PARADE);
  assert.deepEqual(S.bin.map((u) => deck[u]), ['lucky', 'lobster', 'grandma']);
});

// --- Characters -------------------------------------------------------------

test('a new character has to wait a turn before working', () => {
  const S = lay({ hand: ['rowdy', 'grandma'] });
  play(S, 'grandma', spot(1));
  assert.equal(S.side[0].light, 2);
  assert.equal(why(S, 'grandma'), 'spent');
  end(end(S));
  assert.equal(why(S, 'grandma'), 'jab');
});

test('characters stand in front of each other or behind, and move up when somebody goes', () => {
  const S = lay({ hand: ['nova', 'spark', 'grandma', 'pirate'], light: 9 });
  play(S, 'nova', spot(0));
  play(S, 'spark', spot(0));
  assert.deepEqual(read(S), ['forge: spark nova', 'studio', 'co']);
  assert.equal(act(S, { do: 'play', u: inHand(S, 'grandma'), at: spot(0, 1) }), false);
  play(S, 'grandma', spot(2));
  play(S, 'pirate', spot(2, 1));
  assert.deepEqual(read(S), ['forge: spark nova', 'studio', 'co: grandma pirate']);
  assert.ok(inFront(S, on(S, 'nova')) && !inFront(S, on(S, 'spark')) && !inFront(S, on(S, 'forge')));

  const T = lay({ me: ['forge: spark nova', 'studio', 'co: bert'] });
  use(T, 'bert', 'spark');
  assert.deepEqual(read(T), ['forge: nova', 'studio', 'co: bert']);
  assert.equal(place(T, on(T, 'nova')), 0);
});

test('with six on the table, somebody has to go to make room', () => {
  const S = lay({ me: ['forge: spark nova', 'studio: steff bert', 'co: * devil'], hand: ['grandma', 'pirate'] });
  play(S, 'grandma', spot(1));
  assert.deepEqual(read(S), ['forge: spark nova', 'studio: grandma bert', 'co: * devil']);
  play(S, 'pirate', spot(2, 1));
  assert.deepEqual(read(S), ['forge: spark nova', 'studio: grandma bert', 'co: * pirate']);
  assert.deepEqual(S.bin.map((u) => deck[u]), ['steff', 'devil']);
});

test('characters can still stand in front of a project that has been destroyed', () => {
  const S = lay({ me: ['forge-', 'studio', 'co'], hand: ['nova'] });
  play(S, 'nova', spot(0));
  assert.deepEqual(read(S), ['forge-: nova', 'studio', 'co']);
});

// --- Harm -------------------------------------------------------------------

test('damage only reaches what nothing stands in front of', () => {
  const S = lay({ them: ['femme: nova spark', 'clones: *', 'wiggy'] });
  assert.ok(act(S, { do: 'use', k: on(S, 'forge'), n: 0 }));
  assert.deepEqual(offered(S), ['*', 'spark', 'wiggy']);
});

test('one hit wounds and the next one kills, but a letter falls at once', () => {
  const S = lay({ me: ['forge', 'tones: spark nova', 'co: grandma'], them: ['femme: bert', 'clones: *', 'wiggy'] });
  use(S, 'grandma', 'bert');
  assert.deepEqual(read(S, 1), ['femme: bert!', 'clones: *', 'wiggy']);
  use(S, 'forge', '*');
  assert.deepEqual(read(S, 1), ['femme: bert!', 'clones', 'wiggy']);

  const T = lay({ me: ['forge', 'tones', 'co'], them: ['femme: bert!', 'clones', 'wiggy!'], light: 9 });
  use(T, 'forge', 'bert');
  assert.deepEqual(read(T, 1), ['femme', 'clones', 'wiggy!']);
  assert.equal(deck[T.bin.at(-1)], 'bert');
});

test('a letter goes back on top of the deck, still face down', () => {
  const S = lay({ them: ['femme: *', 'clones', 'wiggy'] }),
    hidden = character(S, on(S, '*')).u;
  S.log = [];
  use(S, 'forge', '*');
  assert.equal(S.deck.at(-1), hidden);
  assert.ok(!S.log.some((entry) => entry.u === hidden));
});

test('a damaged character stops working, and a damaged project carries on until it’s destroyed', () => {
  const S = lay({ me: ['forge!', 'studio-', 'co: nova!'], light: 9 });
  assert.equal(why(S, 'nova'), 'hurt');
  assert.equal(why(S, 'forge'), '');
  assert.equal(abilities(S, on(S, 'studio')).length, 0);
});

test('closing the third project wins on the spot', () => {
  const S = lay({ me: ['forge', 'studio', 'co'], them: ['femme-', 'clones-', 'wiggy!'] });
  use(S, 'forge', 'wiggy');
  assert.deepEqual([S.step, S.win, S.why], ['over', 0, 'lost']);
  assert.equal(act(S, { do: 'end' }), false);
  assert.deepEqual(legal(S), []);
});

test('a project that hurts itself first can lose you the match', () => {
  const S = lay({ me: ['robot!', 'studio-', 'co-'], them: ['femme-', 'clones-', 'wiggy!'] });
  use(S, 'robot');
  assert.deepEqual([S.win, S.why], [1, 'lost']);
});

// --- Healing ----------------------------------------------------------------

test('a healed character needs the rest of the turn, a healed project does not', () => {
  const S = lay({ me: ['forge!', 'company', 'co: nova! steff'], light: 9 });
  use(S, 'steff', 'forge');
  assert.equal(why(S, 'forge'), '');
  use(S, 'company', 'steff', 'nova');
  assert.deepEqual(read(S), ['forge', 'company', 'co: nova']);
  assert.equal(why(S, 'nova'), 'spent');
});

test('nobody heals themselves, and The Brain is past healing', () => {
  const S = lay({ me: ['buddy!', 'studio', 'brain!'] });
  assert.equal(why(S, 'buddy/1'), 'heal');
});

// --- Cheering ---------------------------------------------------------------

test('cheering brings the parade in, and every cheer after that one step closer', () => {
  const S = lay({ me: ['jammin', 'buddy', 'co'], hand: ['grandma'], light: 9 });
  use(S, 'jammin');
  assert.deepEqual(S.side[0].sky, [EMPTY, PARADE, EMPTY]);
  use(S, 'buddy');
  assert.deepEqual(S.side[0].sky, [PARADE, EMPTY, EMPTY]);
  toss(S, 'grandma');
  assert.deepEqual(S.side[0].sky, [EMPTY, EMPTY, EMPTY]);
  assert.equal(S.ask.who, 1);
  assert.deepEqual(offered(S), ['clones', 'femme', 'wiggy']);
  choose(S, 'clones');
  assert.deepEqual(read(S, 1), ['femme', 'clones!', 'wiggy']);
  assert.equal(S.now, 0);
});

test('left alone, a parade still arrives, and they choose any open project to lose from', () => {
  const S = lay({ soon: ['parade'], me: ['forge', 'studio', 'co'], them: ['femme: nova spark', 'clones-', 'wiggy'] });
  end(end(S));
  assert.equal(mover(S), 1);
  assert.deepEqual(offered(S), ['femme', 'wiggy']);
  choose(S, 'femme');
  assert.deepEqual(read(S, 1), ['femme!: nova spark', 'clones-', 'wiggy']);
  assert.equal(S.side[0].light, 3);
});

test('a parade waits behind another event, and does nothing when the sky is full', () => {
  const S = lay({ me: ['jammin', 'studio', 'co'], soon: [null, 'lion'] });
  use(S, 'jammin');
  assert.equal(S.side[0].sky[2], PARADE);
  const T = lay({ me: ['jammin', 'studio', 'co'], soon: ['lion', 'lightning', 'meteors'] });
  assert.equal(why(T, 'jammin'), 'cheer');
  const U = lay({ me: ['jammin', 'studio', 'co'], soon: ['lion', 'parade'] });
  assert.equal(why(U, 'jammin'), 'cheer');
});

// --- Events -----------------------------------------------------------------

test('an event takes the place its countdown says, or the first free one behind', () => {
  const S = lay({ hand: ['lightning', 'lion', 'dusk', 'aurora'], light: 9 });
  book(S, 'lightning');
  book(S, 'lion');
  book(S, 'dusk');
  assert.deepEqual(S.side[0].sky.map((u) => deck[u]), ['lightning', 'lion', 'dusk']);
  assert.equal(act(S, { do: 'event', u: inHand(S, 'aurora') }), false);
  assert.ok(!legal(S).some((m) => m.do === 'event'));
});

test('a countdown of two plays at the start of the second turn', () => {
  const S = lay({ hand: ['aurora'] });
  book(S, 'aurora');
  end(end(S));
  assert.equal(people(S).length, 0);
  end(end(S));
  assert.equal(S.ask.why, 'anomaly');
  choose(S, spot(0), spot(0), spot(1));
  assert.deepEqual(people(S), ['*', '*', '*']);
});

// --- The deck ---------------------------------------------------------------

test('the discard pile goes back in once, and the second time nobody wins', () => {
  const S = lay({ next: ['nova'], light: 9 });
  S.bin.push(...S.deck.splice(0, S.deck.length - 1));
  act(S, { do: 'draw' });
  assert.equal(S.deck.length, 0);
  act(S, { do: 'draw' });
  assert.equal(S.shuffles, 1);
  assert.equal(S.side[0].hand.length, 2);
  S.bin.push(...S.deck.splice(0, S.deck.length));
  act(S, { do: 'draw' });
  assert.deepEqual([S.step, S.win, S.why], ['over', 2, 'deck']);
});

// --- The thirty-four projects -----------------------------------------------

test('The robot damages itself, then damages', () => {
  const S = lay({ me: ['robot', 'studio', 'co'] });
  use(S, 'robot', 'femme');
  assert.deepEqual([read(S)[0], read(S, 1)[0], S.side[0].light], ['robot!', 'femme!', 1]);
});

test('The Brain damages itself and heals everything else you have', () => {
  const S = lay({ me: ['brain', 'studio!: nova! steff', 'co!: grandma!'], light: 0 });
  use(S, 'brain');
  assert.deepEqual(read(S), ['brain!', 'studio: nova steff', 'co: grandma']);
  assert.equal(why(S, 'nova'), 'spent');
  assert.equal(why(lay({ me: ['brain', 'studio', 'co'] }), 'brain'), 'healAll');
});

test('Gym Command Center needs a team of four, and then reaches any project', () => {
  const S = lay({ me: ['office: nova spark', 'studio: *', 'co'], them: ['femme: bert', 'clones', 'wiggy'] });
  assert.equal(why(S, 'office'), 'four');
  const T = lay({ me: ['office: nova spark', 'studio: *', 'co: bert!'], them: ['femme: bert', 'clones', 'wiggy'] });
  use(T, 'office', 'femme');
  assert.equal(read(T, 1)[0], 'femme!: bert');
});

test('Odysseus gets cheaper with every project you lose', () => {
  for (const [me, left] of [
    [['odysseus', 'studio', 'co'], 0],
    [['odysseus', 'studio-', 'co'], 1],
    [['odysseus', 'studio-', 'co-'], 2]
  ])
    assert.equal(use(lay({ me }), 'odysseus', 'femme').side[0].light, left);
});

test('Moodscape goes, and takes everybody with it', () => {
  const S = lay({ me: ['moodscape: nova', 'studio: *', 'co'], them: ['femme: bert spark', 'clones', 'wiggy'] });
  use(S, 'moodscape');
  assert.deepEqual(read(S), ['moodscape-', 'studio', 'co']);
  assert.deepEqual(read(S, 1), ['femme', 'clones', 'wiggy']);
});

test('EcoMute moves forward past its own characters, and the third move destroys a project', () => {
  const S = lay({ me: ['ecomute: nova spark', 'studio', 'co'], light: 9 }),
    bike = on(S, 'ecomute'),
    open = () => ['nova', 'spark'].filter((id) => inFront(S, on(S, id))).concat(inFront(S, bike) ? 'ecomute' : []);
  assert.deepEqual(open(), ['spark']);
  use(S, 'ecomute');
  assert.deepEqual(open(), ['spark']);
  end(end(S));
  use(S, 'ecomute');
  assert.deepEqual(open(), ['ecomute']);
  end(end(S));
  use(S, 'ecomute');
  assert.equal(S.ask.who, 1);
  choose(S, 'clones');
  assert.deepEqual(read(S, 1), ['femme', 'clones-', 'wiggy']);
  assert.deepEqual(open(), ['spark']);
});

test('halfway along its ride, EcoMute protects whoever is behind it', () => {
  const S = lay({ me: ['ecomute: nova', 'studio', 'co'], hand: ['spark', 'grandma'], light: 9 });
  use(S, 'ecomute');
  assert.ok(inFront(S, on(S, 'ecomute')) && !inFront(S, on(S, 'nova')));
  play(S, 'spark', spot(0, 1));
  assert.ok(!inFront(S, on(S, 'ecomute')) && inFront(S, on(S, 'spark')));
  assert.deepEqual(read(S)[0], 'ecomute: nova spark');
  const T = lay({ me: ['ecomute', 'studio', 'co'], hand: ['spark'], light: 9 });
  use(T, 'ecomute');
  play(T, 'spark', spot(0, 1));
  assert.equal(place(T, on(T, 'spark')), 1);
  assert.ok(inFront(T, on(T, 'spark')));
});

test('a card says what it is safe behind, or that nothing is in front of it', () => {
  const S = lay({ me: ['forge: nova spark', 'studio: bert', 'co'] }),
    said = (id) => standing(S, on(S, id));
  assert.equal(said('spark'), 'In front, so it can be hit');
  assert.equal(said('nova'), 'Safe behind Spark');
  assert.equal(said('forge'), 'Safe behind Spark');
  assert.equal(said('studio'), 'Safe behind Bert');
  assert.equal(said('co'), 'In front, so it can be hit');
});

test('at High Noon, a card behind another one says why it can be hit all the same', () => {
  const S = lay({ them: ['femme: bert spark', 'clones', 'wiggy'] }),
    said = (id) => standing(S, on(S, id));
  assert.equal(said('femme'), 'Safe behind Spark');
  S.side[1].bare = true;
  assert.equal(said('femme'), 'It’s High Noon, so it can be hit');
  assert.equal(said('bert'), 'It’s High Noon, so it can be hit');
  assert.equal(said('spark'), 'In front, so it can be hit');
  assert.equal(said('wiggy'), 'In front, so it can be hit');
});

test('characters EcoMute has ridden past say they are safe behind it', () => {
  const S = lay({ me: ['ecomute: nova', 'studio', 'co'], light: 9 }),
    T = lay({ me: ['ecomute: nova spark', 'studio', 'co'], light: 9 }),
    said = (S, ...ids) => ids.map((id) => standing(S, on(S, id)));
  use(S, 'ecomute');
  assert.deepEqual(said(S, 'nova', 'ecomute'), ['Safe behind EcoMute', 'In front, so it can be hit']);
  use(T, 'ecomute');
  assert.deepEqual(said(T, 'nova', 'ecomute', 'spark'), ['Safe behind Spark', 'Safe behind Spark', 'In front, so it can be hit']);
  end(end(T));
  use(T, 'ecomute');
  assert.deepEqual(said(T, 'nova', 'spark', 'ecomute'), ['Safe behind EcoMute', 'Safe behind EcoMute', 'In front, so it can be hit']);
});

test('in whole matches, what a card is safe behind is always the front card of its own lane', () => {
  let safe = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const S = newMatch({ seed: seed * 101, first: seed & 1 });
    for (const p of [0, 1]) act(S, { do: 'pick', p, list: S.offers[p].slice(0, 3) });
    for (let n = 0; S.step !== 'over' && n < 400; n++) {
      S.side.forEach((side, p) =>
        side.lanes.forEach((lane, c) => {
          const all = [...lane.s.filter(Boolean).map((who) => who.k), ...(lane.hp ? [100 + p * 3 + c] : [])],
            front = all.filter((k) => standing(S, k) === 'In front, so it can be hit');
          if (all.length) assert.equal(front.length, 1);
          for (const k of all.filter((k) => !front.includes(k))) {
            const said = standing(S, k);
            assert.equal(/^Safe behind /.test(said), !inFront(S, k), said);
            if (inFront(S, k)) assert.ok(side.bare);
            safe++;
          }
        })
      );
      act(S, decide(S, S.ask ? S.ask.who : S.now, levels[0], seed));
    }
  }
  assert.ok(safe > 500, 'only ' + safe);
});

test('FemmeDyptique finishes off a damaged project, wherever it stands', () => {
  assert.equal(why(lay({ me: ['femme', 'studio', 'co'], them: ['forge', 'clones', 'wiggy'] }), 'femme'), 'destroy');
  const S = lay({ me: ['femme', 'studio', 'co'], them: ['forge!: nova', 'clones', 'wiggy!'] });
  use(S, 'femme', 'forge');
  assert.deepEqual(read(S, 1), ['forge-: nova', 'clones', 'wiggy!']);
});

test('Reachy Mini, Smart Pot, The Living Company and LLM Council each cost a character', () => {
  for (const id of ['reachy', 'smartpot', 'council']) assert.equal(why(lay({ me: [id, 'studio', 'co'] }), id), 'spare');
  const S = lay({ me: ['reachy', 'smartpot: nova spark', 'co: *'], next: ['hail'], light: 0 });
  use(S, 'reachy', 'nova');
  assert.deepEqual([cards(S), read(S)[1]], [['hail'], 'smartpot: spark']);
  use(S, 'smartpot', '*');
  assert.deepEqual([S.side[0].light, read(S)[2]], [1, 'co']);

  const T = lay({ me: ['company', 'council: nova spark', 'co!'], them: ['femme: bert', 'clones: *', 'wiggy'] });
  use(T, 'company', 'nova', 'co');
  assert.equal(read(T)[2], 'co');
  use(T, 'council', 'spark');
  assert.equal(T.ask.who, 1);
  choose(T, 'bert');
  assert.deepEqual(read(T, 1), ['femme', 'clones: *', 'wiggy']);
});

test('The Last Joker hits any card, and then you lose somebody', () => {
  const S = lay({ me: ['joker', 'studio: nova', 'co'], them: ['femme: bert spark', 'clones', 'wiggy'] });
  use(S, 'joker', 'femme', 'nova');
  assert.deepEqual([read(S)[1], read(S, 1)[0]], ['studio', 'femme!: bert spark']);
  assert.equal(why(lay({ me: ['joker', 'studio', 'co'] }), 'joker'), 'spare');
});

test('Voice Cloning Wizard gives a damaged character one last word, at full price', () => {
  assert.equal(why(lay({ me: ['voice', 'studio: nova', 'co'] }), 'voice'), 'lastWords');
  const S = lay({ me: ['voice', 'studio: nova!', 'co'], them: ['femme: bert', 'clones', 'wiggy'] });
  use(S, 'voice', on(S, 'nova') * 10, 'femme');
  assert.deepEqual([read(S)[1], read(S, 1)[0], S.side[0].light], ['studio', 'femme!: bert', 1]);
  assert.equal(why(lay({ me: ['voice', 'studio: nova!', 'co'], light: 1 }), 'voice'), 'lastWords');
});

test('IE Forge damages', () => {
  const S = use(lay(), 'forge', 'wiggy');
  assert.deepEqual([read(S, 1)[2], S.side[0].light], ['wiggy!', 1]);
});

test('Phone tones has to be the only ability of the turn', () => {
  const S = lay({ me: ['forge', 'tones', 'co: nova'], light: 9 });
  use(S, 'tones', 'femme');
  assert.equal(S.side[0].light, 8);
  assert.deepEqual([why(S, 'forge'), why(S, 'nova')], ['solo', 'solo']);
  const T = lay({ me: ['forge', 'tones', 'co'], light: 9 });
  use(T, 'forge', 'femme');
  assert.equal(why(T, 'tones'), 'solo');
});

test('Help queue lets them choose, among everything they have', () => {
  const S = lay({ me: ['helpqueue', 'studio', 'co'], them: ['femme: bert spark', 'clones', 'wiggy-'] });
  use(S, 'helpqueue');
  assert.equal(S.ask.who, 1);
  assert.deepEqual(offered(S), ['bert', 'clones', 'femme', 'spark']);
  choose(S, 'bert');
  assert.equal(read(S, 1)[0], 'femme: bert! spark');
});

test('Balatro AI makes them fold a character or two cards', () => {
  const table = { me: ['balatro', 'studio', 'co'], them: ['femme: bert', 'clones', 'wiggy'] },
    S = lay({ ...table, theirs: ['hail', 'lion', 'nova'] });
  use(S, 'balatro', 'cards', 'hail', 'nova');
  assert.deepEqual([cards(S, 1), read(S, 1)[0]], [['lion'], 'femme: bert']);
  const T = lay({ ...table, theirs: ['hail'] });
  use(T, 'balatro');
  assert.deepEqual([T.ask, read(T, 1)[0], cards(T, 1)], [null, 'femme', ['hail']]);
  assert.equal(why(lay({ me: ['balatro', 'studio', 'co'], theirs: ['hail'] }), 'balatro'), 'fold');
});

test('AI for Founders destroys an inFront character', () => {
  const S = lay({ me: ['founders', 'studio', 'co'], them: ['femme: bert spark', 'clones', 'wiggy'] });
  act(S, { do: 'use', k: on(S, 'founders'), n: 0 });
  assert.deepEqual(offered(S), ['spark']);
  choose(S, 'spark');
  assert.equal(read(S, 1)[0], 'femme: bert');
});

test('Jammin’ cheers, and Claude Buddy cheers or heals', () => {
  assert.equal(use(lay({ me: ['jammin', 'studio', 'co'] }), 'jammin').side[0].light, 2);
  const S = use(lay({ me: ['buddy', 'studio', 'co!'] }), 'buddy/1', 'co');
  assert.deepEqual([read(S)[2], why(S, 'buddy')], ['co', 'spent']);
});

test('co cheers and brings a stranger', () => {
  const S = use(lay(), 'co', spot(1));
  assert.deepEqual([S.side[0].sky[1], read(S)[1], S.side[0].light], [PARADE, 'studio: *', 1]);
  assert.equal(why(S, '*'), 'none');
});

test('The Clone Diaries gets cheaper with every anomaly', () => {
  const S = use(lay({ me: ['clones: *', 'studio: * nova', 'co'], them: ['femme', 'forge', 'wiggy'] }), 'clones', 'femme');
  assert.equal(S.side[0].light, 2);
});

test('The Studio draws two and keeps one', () => {
  const S = use(lay({ next: ['hail', 'nova'] }), 'studio', 'nova');
  assert.deepEqual([cards(S), S.bin.map((u) => deck[u])], [['nova'], ['hail']]);
});

test('Wiggy only bends letters when hardly anybody is about', () => {
  const S = lay({ me: ['wiggy: nova', 'studio', 'co'], them: ['femme', 'forge', 'clones'], light: 9 });
  use(S, 'wiggy', spot(1));
  assert.deepEqual(read(S), ['wiggy: nova', 'studio: *', 'co']);
  end(end(S));
  assert.equal(why(S, 'wiggy'), 'few');
});

test('The olive eats a card and gives 1 light or an anomaly', () => {
  const S = lay({ me: ['olive', 'studio', 'co'], hand: ['hail', 'nova'], light: 0 });
  use(S, 'olive', 'hail', 'light');
  assert.deepEqual([S.side[0].light, cards(S)], [1, ['nova']]);
  const T = use(lay({ me: ['olive', 'studio', 'co'], hand: ['hail'] }), 'olive', 'hail', 'anomaly', spot(2));
  assert.equal(read(T)[2], 'co: *');
  assert.equal(why(lay({ me: ['olive', 'studio', 'co'], lantern: 2 }), 'olive'), 'feed');
});

test('Olivio brings somebody back, ready', () => {
  const S = lay({ me: ['olivio', 'studio: nova!', 'co!'], light: 9 });
  use(S, 'olivio', 'nova');
  assert.equal(why(S, 'nova'), '');
});

test('Harmonize needs two voices to join in the same turn', () => {
  const S = lay({ me: ['harmonize!', 'forge!', 'co'], hand: ['nova', 'spark'], light: 9 });
  play(S, 'nova', spot(0));
  assert.equal(why(S, 'harmonize'), 'duet');
  play(S, 'spark', spot(1));
  use(S, 'harmonize', 'forge');
  assert.equal(read(S)[1], 'forge: spark');
});

test('hedit rebuilds a project, damaged but ready', () => {
  const S = lay({ me: ['hedit', 'forge-: nova', 'co'], light: 9 });
  use(S, 'hedit', 'forge');
  assert.deepEqual([read(S)[1], why(S, 'forge')], ['forge!: nova', '']);
  assert.equal(why(lay({ me: ['hedit', 'forge', 'co'] }), 'hedit'), 'rebuild');
});

test('Blueprint Observatory explains a letter: a character stays, an event goes to your hand', () => {
  const S = lay({ me: ['observatory: *', 'studio: nova', 'co!'], light: 9 }),
    steff = S.deck.find((u) => deck[u] === 'steff');
  character(S, on(S, '*')).u = steff;
  use(S, 'observatory', '*', 'co');
  assert.deepEqual(read(S), ['observatory: steff', 'studio: nova', 'co']);
  assert.equal(why(S, 'steff'), 'spent');
  const T = lay({ me: ['observatory: * nova', 'studio', 'co'] });
  character(T, on(T, '*')).u = T.deck.find((u) => deck[u] === 'hail');
  T.log = [];
  use(T, 'observatory', '*');
  assert.deepEqual([read(T)[0], cards(T)], ['observatory: nova', ['hail']]);
  assert.deepEqual(T.log.map((e) => e.t).slice(-2), ['reveal', 'slide'], 'turned over and picked up in one go');
});

test('Clawdio moves any event a step, whoever it belongs to', () => {
  const S = lay({ me: ['clawdio', 'studio: nova', 'co'], soon: ['lightning', 'lion'], coming: [null, null, 'meteors'] });
  act(S, { do: 'use', k: on(S, 'clawdio'), n: 0 });
  assert.deepEqual(S.ask.list, [0, 5]);
  choose(S, 5);
  assert.equal(deck[S.side[1].sky[1]], 'meteors');
  const T = lay({ me: ['clawdio', 'studio', 'co'], soon: ['aurora'] });
  use(T, 'clawdio', 0, spot(0), spot(0), spot(1));
  assert.equal(people(T).length, 3);
  assert.equal(why(lay({ me: ['clawdio', 'studio', 'co'] }), 'clawdio'), 'advance');
});

test('BondIE damages once something has happened', () => {
  const S = lay({ me: ['bondie', 'studio', 'co'], hand: ['hail'], them: ['femme: nova', 'clones', 'wiggy'] });
  assert.equal(why(S, 'bondie'), 'happened');
  book(S, 'hail');
  use(S, 'bondie', 'clones');
  assert.deepEqual(read(S, 1), ['femme: nova!', 'clones!', 'wiggy']);
});

test('AI agents, from zero makes it 1 light cheaper for whoever comes to stand there alone, once a turn', () => {
  const S = lay({ me: ['course', 'studio', 'co'], hand: ['nova', 'spark', 'bert'] });
  assert.equal(price(S, 0, inHand(S, 'nova'), 1), 1);
  play(S, 'bert', spot(0));
  assert.equal(S.side[0].light, 3);
  use(S, 'bert', 'bert');
  play(S, 'nova', spot(0));
  assert.equal(S.side[0].light, 2);
  end(end(S));
  assert.equal(price(S, 0, inHand(S, 'spark'), 0), 1);
  use(S, 'nova', 'femme');
  assert.equal(price(lay({ me: ['course-', 'studio', 'co'], hand: ['nova'] }), 0, 0, 0), card(deck[0]).cost);
});

test('A gym’s Wrapped wins the first time the deck is down to eleven', () => {
  const S = lay({ me: ['wrapped!', 'studio', 'co'], light: 9 });
  S.bin.push(...S.deck.splice(0, S.deck.length - 13));
  act(S, { do: 'draw' });
  assert.equal(S.step, 'play');
  act(S, { do: 'draw' });
  assert.deepEqual([S.win, S.why], [0, 'eleven']);

  const T = lay({ me: ['wrapped-', 'hedit', 'co'], light: 99 });
  T.bin.push(...T.deck.splice(0, T.deck.length - 12));
  act(T, { do: 'draw' });
  use(T, 'hedit', 'wrapped');
  act(T, { do: 'draw' });
  T.deck.push(...T.bin.splice(0, 2));
  act(T, { do: 'draw' });
  assert.equal(T.step, 'play', 'it only counts the first time');
});

test('OpenClaw Office plays somebody and puts them straight to work', () => {
  const S = lay({ me: ['openclaw', 'studio', 'co'], hand: ['nova', 'lemar'], them: ['femme: bert', 'clones', 'wiggy'] });
  use(S, 'openclaw', 'nova', spot(1), null);
  assert.equal(read(S)[1], 'studio: nova!');
  const T = lay({ me: ['openclaw', 'studio', 'co'], hand: ['nova'], them: ['femme: bert', 'clones', 'wiggy'] }),
    nova = inHand(T, 'nova');
  use(T, 'openclaw', 'nova', spot(1), nova * 10, 'femme');
  assert.deepEqual([read(T)[1], read(T, 1)[0], T.side[0].light], ['studio: nova!', 'femme!: bert', 0]);
  assert.equal(why(lay({ me: ['openclaw', 'studio', 'co'], hand: ['hail'] }), 'openclaw'), 'dropIn');
});

// --- The twenty-six characters ----------------------------------------------

test('The Lucky One draws when it hits a project', () => {
  const table = { me: ['forge: lucky', 'studio', 'co'], them: ['femme: bert', 'clones', 'wiggy'], next: ['hail'] };
  assert.deepEqual(cards(use(lay(table), 'lucky', 'bert')), []);
  assert.deepEqual(cards(use(lay(table), 'lucky', 'clones')), ['hail']);
});

test('Nova hits any card at all', () => {
  const S = lay({ me: ['forge: nova', 'studio', 'co'], them: ['femme: bert spark', 'clones-', 'wiggy'] });
  act(S, { do: 'use', k: on(S, 'nova'), n: 0 });
  assert.deepEqual(offered(S), ['bert', 'femme', 'spark', 'wiggy']);
});

test('The Dreaming Lobster pushes their events back, and bites while one is coming', () => {
  const S = lay({ hand: ['lobster'], coming: ['lion', 'lightning'] });
  play(S, 'lobster', spot(0), 'yes');
  assert.deepEqual(S.side[1].sky.map((u) => (u < 0 ? u : deck[u])), [EMPTY, 'lion', 'lightning']);
  end(end(S));
  use(S, 'lobster', 'femme');
  const T = lay({ hand: ['lobster'], coming: ['lion'] });
  play(T, 'lobster', spot(0), null);
  assert.equal(deck[T.side[1].sky[0]], 'lion');
  const U = lay({ me: ['forge: lobster', 'studio', 'co'], hand: ['lobster'], coming: [null, null, 'lion'] });
  play(U, 'lobster', spot(1));
  assert.equal(U.ask, null);
  assert.equal(why(lay({ me: ['forge: lobster', 'studio', 'co'] }), 'lobster'), 'coming');
});

test('Spark only burns projects nobody is standing in front of', () => {
  const S = lay({ me: ['forge: spark', 'studio', 'co'], them: ['femme: bert', 'clones', 'wiggy'] });
  act(S, { do: 'use', k: on(S, 'spark'), n: 0 });
  assert.deepEqual(offered(S), ['clones', 'wiggy']);
  const T = lay({ me: ['forge: spark', 'studio', 'co'], them: ['femme: bert', 'clones: *', 'wiggy-'] });
  assert.equal(why(T, 'spark'), 'damage');
});

test('The Rowdy Robot arrives with a card, and a dent', () => {
  const S = lay({ hand: ['rowdy'], next: ['hail'] });
  play(S, 'rowdy', spot(0));
  assert.deepEqual([cards(S), read(S)[0]], [['hail'], 'forge: rowdy!']);
});

test('The Giant Frog damages, heals, or does both, and pays for it', () => {
  const table = { me: ['forge!: frog', 'studio', 'co'], light: 0 };
  let S = use(lay(table), 'frog', 'femme', 'forge');
  assert.deepEqual([read(S)[0], read(S, 1)[0]], ['forge: frog!', 'femme!']);
  S = use(lay(table), 'frog', null, null);
  assert.deepEqual([read(S)[0], read(S, 1)[0]], ['forge!: frog!', 'femme']);
});

test('Oli has everybody ready the moment they arrive', () => {
  const S = lay({ hand: ['oli', 'nova'], light: 9 });
  play(S, 'oli', spot(0));
  assert.equal(why(S, 'oli'), '');
  play(S, 'nova', spot(1));
  assert.equal(why(S, 'nova'), '');
  const T = lay({ me: ['forge: oli!', 'studio', 'co'], hand: ['nova'] });
  play(T, 'nova', spot(1));
  assert.equal(why(T, 'nova'), 'spent');
});

test('The Queen damages a whole lane', () => {
  const S = lay({ me: ['forge: queen', 'studio', 'co'], them: ['femme: bert *', 'clones', 'wiggy'] });
  use(S, 'queen', 0);
  assert.equal(read(S, 1)[0], 'femme!: bert!');
});

test('the Pirate names the price of a place that is left, not of one that is taken', () => {
  const S = lay({ me: ['forge-: nova spark', 'studio', 'co'], hand: ['pirate'], light: 1 }),
    info = inYourHand(S, inHand(S, 'pirate'));
  assert.deepEqual(info.spots, []);
  assert.equal(info.why, 'It costs 2 light. You have 1.');
});

test('in whole matches, a card you cannot afford always costs more than you have', () => {
  let dear = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const S = newMatch({ seed: seed * 17 + 3, first: seed & 1 });
    for (const p of [0, 1]) act(S, { do: 'pick', p, list: S.offers[p].slice(0, 3) });
    for (let n = 0; S.step !== 'over' && n < 400; n++) {
      if (!S.ask)
        for (const u of S.side[S.now].hand) {
          const { why } = inYourHand(S, u),
            [, cost] = /^It costs (\d+) light/.exec(why) || [];
          if (cost === undefined) continue;
          assert.ok(+cost > S.side[S.now].light, card(kindOf(u)).name + ': ' + why);
          dear++;
        }
      act(S, decide(S, S.ask ? S.ask.who : S.now, levels[0], seed));
    }
  }
  assert.ok(dear > 500, 'only ' + dear);
});

test('The Pirate boards a lost project for nothing', () => {
  const S = lay({ me: ['forge-', 'studio', 'co'], hand: ['pirate', 'pirate'], light: 2 });
  play(S, 'pirate', spot(0));
  assert.equal(S.side[0].light, 2);
  play(S, 'pirate', spot(1));
  assert.equal(S.side[0].light, 0);
});

test('The Chairman brings an anomaly and lends everybody a voice', () => {
  const S = lay({ me: ['forge', 'studio: grandma', 'co: *'], hand: ['chairman'], light: 9 });
  play(S, 'chairman', spot(0), spot(0));
  assert.equal(read(S)[0], 'forge: * chairman');
  assert.equal(abilities(S, on(S, 'grandma')).length, 2);
  assert.equal(abilities(S, on(S, 'chairman')).length, 1);
  use(S, 'grandma/1', 'femme');
  assert.equal(act(S, { do: 'use', k: S.side[0].lanes[2].s[0].k, n: 0 }), true);
  choose(S, 'femme');
  assert.equal(read(S, 1)[0], 'femme-');
});

test('The Smart Intern finds an anomaly, or uses one', () => {
  const S = lay({ me: ['forge: intern', 'studio', 'co'] });
  assert.equal(why(S, 'intern/1'), 'anomaly');
  use(S, 'intern/0', spot(1));
  assert.equal(read(S)[1], 'studio: *');
  use(lay({ me: ['forge: intern', 'studio: *', 'co'] }), 'intern/1', 'femme');
});

test('The Green Blob eats one of yours, itself if it has to, then damages', () => {
  const S = use(lay({ me: ['forge: blob', 'studio', 'co'], light: 0 }), 'blob', 'blob', 'femme');
  assert.deepEqual([read(S)[0], read(S, 1)[0]], ['forge', 'femme!']);
});

test('The Guide brings an anomaly, and lets them hit you back', () => {
  const S = lay({ hand: ['guide'], light: 9 });
  play(S, 'guide', spot(0), spot(1));
  assert.equal(read(S)[1], 'studio: *');
  const T = lay({ me: ['forge: guide', 'studio: nova spark', 'co'] });
  use(T, 'guide', 'femme');
  assert.equal(T.ask.who, 1);
  assert.deepEqual(offered(T), ['co', 'guide', 'spark']);
  choose(T, 'co');
  assert.equal(read(T)[2], 'co!');
  const U = lay({ me: ['forge: guide', 'studio', 'co!'], them: ['femme-', 'clones-', 'wiggy!'] });
  use(U, 'guide', 'wiggy');
  assert.equal(U.win, 0, 'you win before they can hit back');
});

test('Lemar takes any project, in one go', () => {
  const S = lay({ me: ['forge: lemar', 'studio', 'co'], them: ['femme: bert spark', 'clones', 'wiggy'] });
  use(S, 'lemar', 'femme');
  assert.equal(read(S, 1)[0], 'femme-: bert spark');
});

test('The Devil’s Advocate and The Risk Checker destroy', () => {
  const S = lay({ me: ['forge: devil', 'studio: checker', 'co'], them: ['femme: bert! spark', 'clones: nova!', 'wiggy: *'] });
  use(S, 'devil', '*');
  use(S, 'checker');
  assert.deepEqual(read(S, 1), ['femme: spark', 'clones', 'wiggy']);
});

test('Grandma damages one, The Realist damages all, and neither can touch a project', () => {
  const S = lay({ me: ['forge: grandma', 'studio: realist', 'co'], them: ['femme: bert spark', 'clones: nova', 'wiggy'] });
  use(S, 'grandma', 'spark');
  use(S, 'realist');
  assert.deepEqual(read(S, 1), ['femme: bert', 'clones: nova!', 'wiggy']);
});

test('Atlas keeps the first card you use ready', () => {
  const S = lay({ me: ['forge: atlas', 'studio', 'co'], light: 9 });
  use(S, 'forge', 'femme');
  assert.equal(why(S, 'forge'), '');
  use(S, 'forge', 'femme');
  assert.equal(why(S, 'forge'), 'spent');
  assert.equal(read(S, 1)[0], 'femme-');
});

test('Creed throws three away and may use one', () => {
  const table = { me: ['forge: creed', 'studio', 'co'], next: ['lucky', 'grandma', 'hail'] },
    S = use(lay(table), 'creed', 'grandma');
  assert.equal(S.side[0].sky[1], PARADE);
  assert.deepEqual(S.bin.map((u) => deck[u]), ['lucky', 'grandma', 'hail']);
  assert.equal(use(lay(table), 'creed', 'lucky').side[0].light, 3);
  assert.equal(use(lay(table), 'creed', null).side[0].light, 2);
});

test('Bert arrives ready and fetches somebody back, himself included', () => {
  const S = lay({ hand: ['bert'], light: 9 });
  play(S, 'bert', spot(0));
  use(S, 'bert', 'bert');
  assert.deepEqual([cards(S), read(S)[0]], [['bert'], 'forge']);
});

test('The Twin does what somebody else does, at their price', () => {
  const S = lay({ me: ['forge: twin nova~', 'studio: spark', 'co: steff!'], them: ['femme: devil!', 'clones: grandma', 'wiggy'] });
  act(S, { do: 'use', k: on(S, 'twin'), n: 0 });
  assert.deepEqual(S.ask.list.map((x) => deck[Math.floor(x / 10)]).sort(), ['grandma', 'spark']);
  choose(S, on(S, 'grandma') * 10, 'grandma');
  assert.deepEqual([read(S, 1)[1], S.side[0].light], ['clones: grandma!', 2]);
  assert.equal(why(S, 'twin'), 'spent');
  assert.equal(why(lay({ me: ['forge: twin', 'studio: twin', 'co'] }), 'twin'), 'mimic');
});

test('a Twin that copies the frog pays with its own skin', () => {
  const S = lay({ me: ['forge: twin', 'studio: frog', 'co'], light: 0 });
  use(S, 'twin', on(S, 'frog') * 10, 'femme');
  assert.deepEqual(read(S), ['forge: twin!', 'studio: frog', 'co']);
});

test('The Flower gives 1 light and Steff heals, once on arrival', () => {
  assert.equal(use(lay({ me: ['forge: flower', 'studio', 'co'], light: 0 }), 'flower').side[0].light, 1);
  const S = lay({ me: ['forge!', 'studio!', 'co'], hand: ['steff'] });
  play(S, 'steff', spot(0), 'forge');
  assert.deepEqual(read(S), ['forge: steff', 'studio!', 'co']);
});

test('The Dreamer turns three cards over, and makes the first event of the turn happen now', () => {
  const S = lay({ me: ['forge: dreamer', 'studio', 'co'], hand: ['nova'], next: ['hail', 'bert', 'spark'] });
  use(S, 'dreamer', 'nova', 'hail', 'spark');
  assert.deepEqual(cards(S), ['bert']);
  const T = lay({ me: ['forge: dreamer', 'studio', 'co'], hand: ['aurora', 'lightning'], light: 9 });
  book(T, 'aurora', spot(1), spot(1), spot(2));
  assert.equal(people(T).length, 4);
  book(T, 'lightning');
  assert.equal(deck[T.side[0].sky[0]], 'lightning');
  const U = lay({ me: ['jammin: dreamer', 'studio', 'co'] });
  use(U, 'jammin');
  assert.equal(U.ask.who, 1, 'the first parade lands at once');
});

test('The Optimist cheers', () => {
  assert.equal(use(lay({ me: ['forge: optimist', 'studio', 'co'] }), 'optimist').side[0].sky[1], PARADE);
});

// --- The ten events ---------------------------------------------------------

test('Eclipse sends everybody back to their hands, letters too', () => {
  const S = lay({ me: ['forge: nova! *', 'studio', 'co'], them: ['femme: bert', 'clones: *', 'wiggy'], hand: ['eclipse'] });
  book(S, 'eclipse');
  assert.deepEqual([people(S), people(S, 1)], [[], []]);
  assert.deepEqual([S.side[0].hand.length, S.side[1].hand.length], [2, 2]);
});

test('High Noon puts all their cards in front for the rest of the turn', () => {
  const S = lay({ me: ['forge: nova', 'studio', 'co'], them: ['femme: bert steff', 'clones', 'wiggy'], soon: ['noon'] });
  end(end(S));
  assert.equal(S.ask, null, 'and there’s nothing to decide');
  act(S, { do: 'use', k: on(S, 'forge'), n: 0 });
  assert.deepEqual(offered(S), ['bert', 'clones', 'femme', 'steff', 'wiggy']);
  choose(S, 'femme');
  end(end(S));
  assert.ok(!inFront(S, on(S, 'femme')));
});

test('Meteor Shower damages every project, then draws for each one lost', () => {
  const S = lay({ them: ['femme-', 'clones!: nova', 'wiggy'], soon: ['meteors'] });
  end(end(S));
  assert.deepEqual(read(S, 1), ['femme-', 'clones-: nova', 'wiggy!']);
  assert.equal(S.side[0].hand.length, 2 + 1);
});

test('Lightning clears a lane of characters', () => {
  const S = lay({ them: ['femme: bert steff', 'clones', 'wiggy: *'], soon: ['lightning'] });
  end(end(S));
  assert.deepEqual(S.ask.list, [0, 2]);
  choose(S, 0);
  assert.deepEqual(read(S, 1), ['femme', 'clones', 'wiggy: *']);
});

test('The Lion takes any one of theirs', () => {
  const S = lay({ them: ['femme: bert steff', 'clones', 'wiggy'], soon: ['lion'] });
  end(end(S));
  choose(S, 'bert');
  assert.equal(read(S, 1)[0], 'femme: steff');
});

test('Hailstorm damages whoever is in front, straight away', () => {
  const S = lay({ hand: ['hail'], them: ['femme: bert steff!', 'clones: nova', 'wiggy'] });
  book(S, 'hail');
  assert.deepEqual(read(S, 1), ['femme: bert', 'clones: nova!', 'wiggy']);
});

test('Last Light leaves one on each side', () => {
  const S = lay({
    me: ['forge: nova spark', 'studio: *', 'co'],
    them: ['femme: bert steff', 'clones', 'wiggy'],
    soon: ['dusk']
  });
  end(end(S));
  assert.equal(S.ask.who, 0);
  choose(S, 'nova');
  assert.equal(S.ask.who, 1);
  choose(S, 'bert');
  assert.deepEqual([people(S), people(S, 1)], [['nova'], ['bert']]);
});

test('Storm hurts every character, yours too', () => {
  const S = lay({ me: ['forge: nova spark!', 'studio: *', 'co'], them: ['femme: bert steff', 'clones', 'wiggy'], soon: ['storm'] });
  end(end(S));
  assert.deepEqual([read(S), read(S, 1)], [['forge: nova!', 'studio', 'co'], ['femme: bert! steff!', 'clones', 'wiggy']]);
});

test('Shooting Star draws four and leaves one', () => {
  const S = lay({ hand: ['wish', 'nova'], next: ['bert', 'spark', 'hail', 'oli'] });
  book(S, 'wish', 'oli');
  assert.deepEqual(cards(S), ['nova', 'oli']);
  assert.equal(S.bin.length, 4);
});

// --- What isn't allowed -----------------------------------------------------

test('a move that isn’t allowed is refused, and changes nothing', () => {
  const S = lay({
      me: ['forge: nova~', 'studio', 'co'],
      them: ['femme: bert', 'clones', 'wiggy'],
      hand: ['lightning', 'lemar', 'hail'],
      theirs: ['lion'],
      light: 1
    }),
    before = JSON.stringify({ ...S, log: 0 }),
    refuse = (move) => {
      assert.equal(act(S, move), false, JSON.stringify(move));
      assert.equal(JSON.stringify({ ...S, log: 0 }), before);
    };
  refuse({ do: 'event', u: inHand(S, 'lightning') });
  refuse({ do: 'event', u: inHand(S, 'lemar') });
  refuse({ do: 'event', u: inHand(S, 'lion', 1) });
  refuse({ do: 'play', u: inHand(S, 'lemar'), at: spot(1) });
  refuse({ do: 'play', u: inHand(S, 'hail'), at: spot(1) });
  refuse({ do: 'toss', u: inHand(S, 'lion', 1) });
  refuse({ do: 'toss', u: 'lantern' });
  refuse({ do: 'use', k: on(S, 'femme'), n: 0 });
  refuse({ do: 'use', k: on(S, 'bert'), n: 0 });
  refuse({ do: 'use', k: on(S, 'nova'), n: 0 });
  refuse({ do: 'use', k: 65, n: 0 });
  refuse({ do: 'use', k: on(S, 'co'), n: 0 });
  refuse({ do: 'draw' });
  refuse({ do: 'choose', pick: null });
  refuse({ do: 'pick', p: 0, list: ['forge', 'studio', 'co'] });
});

test('a question has to be answered with something on offer, before anything else', () => {
  const S = lay({ them: ['femme: bert', 'clones', 'wiggy'], hand: ['hail'], light: 9 });
  act(S, { do: 'use', k: on(S, 'forge'), n: 0 });
  for (const move of [
    { do: 'end' },
    { do: 'draw' },
    { do: 'toss', u: inHand(S, 'hail') },
    { do: 'choose', pick: on(S, 'femme') },
    { do: 'choose', pick: null }
  ])
    assert.equal(act(S, move), false, JSON.stringify(move));
  assert.equal(S.ask.why, 'damage');
  choose(S, 'bert');
  assert.equal(S.ask, null);
});

test('an ability with nothing to do can’t be used, and says why', () => {
  const alone = (id, more) => why(lay({ me: [id, 'studio', 'tones'], ...more }), id);
  assert.equal(alone('observatory'), 'reveal');
  assert.equal(alone('olivio'), 'revive');
  assert.equal(alone('founders'), 'destroy');
  assert.equal(alone('harmonize'), 'duet');
  assert.equal(alone('robot', { light: 1 }), 'light');
  assert.equal(alone('balatro', { hand: ['lion', 'nova'], them: ['femme', 'clones', 'wiggy'] }), 'fold');
  assert.equal(alone('founders', { them: ['femme: bert spark', 'clones', 'wiggy'] }), '');
  const crowd = { me: ['wiggy', 'studio: nova', 'co'], them: ['femme', 'forge', 'clones'] };
  assert.equal(why(lay(crowd), 'wiggy'), '');
  assert.equal(why(lay({ me: ['forge: lucky devil', 'studio: twin', 'co'] }), 'devil'), 'destroy');
});

test('every letter is a letter, the first one included', () => {
  const S = lay({ me: ['clones: *', 'studio', 'co'], them: ['femme: *', 'forge', 'wiggy'] });
  for (const side of S.side) side.lanes[0].s[0].a = 0;
  const hidden = S.side[1].lanes[0].s[0].u;
  assert.equal(price(S, 0, S.deck.find((u) => deck[u] === 'nova'), 1), 1);
  act(S, { do: 'use', k: on(S, 'clones'), n: 0 });
  assert.equal(S.side[0].light, 1, 'an A makes The Clone Diaries cheaper too');
  choose(S, S.side[1].lanes[0].s[0].k);
  assert.equal(S.deck.at(-1), hidden);
});

test('a parade counts as an event, but only on the turn it arrives', () => {
  const S = lay({ me: ['bondie', 'studio', 'co'], soon: ['parade'], light: 9 });
  end(end(S));
  choose(S, 'femme');
  assert.equal(why(S, 'bondie'), '');
  end(end(S));
  assert.equal(why(S, 'bondie'), 'happened');
});

test('nobody is asked when there is only one answer', () => {
  const S = lay({ me: ['jammin', 'studio', 'co'], them: ['femme-', 'clones', 'wiggy-'], soon: ['parade'] });
  use(S, 'jammin');
  assert.deepEqual([S.ask, read(S, 1)[1]], [null, 'clones!']);
  const T = lay({ me: ['forge: nova spark', 'studio: steff bert', 'co: devil'], light: 9 });
  use(T, 'co');
  assert.deepEqual([T.ask === null, people(T).length], [false, 5]);
  choose(T, spot(2, 1));
  assert.equal(read(T)[2], 'co: devil *');
});

test('Olivio reaches people standing behind somebody', () => {
  const S = use(lay({ me: ['olivio', 'studio: nova! spark', 'co'] }), 'olivio', 'nova');
  assert.equal(read(S)[1], 'studio: nova spark');
});

test('two light are enough to draw, and the last one is enough for the lantern', () => {
  const can = (light) =>
    legal(lay({ me: ['wrapped', 'course', 'tones~'], light }))
      .map((m) => m.do)
      .sort();
  assert.deepEqual(can(2), ['draw', 'end', 'lantern']);
  assert.deepEqual(can(1), ['end', 'lantern']);
  assert.deepEqual(can(0), ['end']);
});

test('while you pick, you see your own seven and not theirs', () => {
  const S = newMatch({ seed: 4 }),
    mine = S.offers[0].slice(0, 3);
  assert.deepEqual(view(S, 0).offers, [S.offers[0], null]);
  act(S, { do: 'pick', p: 0, list: mine });
  assert.deepEqual(view(S, 0).picks, [mine, null]);
  assert.deepEqual(view(S, 1).picks, [[], null]);
  act(S, { do: 'pick', p: 1, list: S.offers[1].slice(0, 3) });
  assert.deepEqual(view(S, 1).offers, S.offers);
  assert.deepEqual(view(S, 1).picks[0], mine);
});

test('EcoMute starts again from home when it has been lost on the way', () => {
  const S = lay({ me: ['ecomute!: nova', 'hedit', 'co'], light: 9 });
  use(S, 'ecomute');
  S.side[0].lanes[0].hp = 1;
  S.now = 1;
  S.side[1].light = 9;
  S.side[1].lanes[1] = { id: 'forge', hp: 2, spent: 0, rides: 0, s: [null, null] };
  use(S, 'forge', 'ecomute');
  assert.equal(read(S)[0], 'ecomute-: nova');
  end(S);
  use(S, 'hedit', 'ecomute');
  assert.ok(inFront(S, on(S, 'nova')) && !inFront(S, on(S, 'ecomute')));
});

test('there has to be somebody to sweep', () => {
  const table = { me: ['forge: checker', 'studio: realist', 'co'] };
  assert.equal(why(lay({ ...table, them: ['femme: bert', 'clones', 'wiggy'] }), 'checker'), 'sweep');
  assert.equal(why(lay({ ...table, them: ['femme: bert!', 'clones', 'wiggy'] }), 'checker'), '');
  assert.equal(why(lay({ ...table, them: ['femme: bert', 'clones', 'wiggy'] }), 'realist'), '');
  assert.equal(why(lay({ ...table, them: ['femme', 'clones', 'wiggy'] }), 'realist'), 'sweep');
});

test('a card says whether throwing it away would do anything', () => {
  const S = lay({ soon: ['lion', 'lightning', 'meteors'] });
  assert.deepEqual(['jab', 'heal', 'cheer', 'draw', 'light', 'anomaly'].filter((x) => tossWorks(S, 0, x)), [
    'draw',
    'light',
    'anomaly'
  ]);
  const T = lay({ me: ['forge!', 'studio', 'co'], them: ['femme: nova', 'clones', 'wiggy'] });
  assert.ok(['jab', 'heal', 'cheer'].every((x) => tossWorks(T, 0, x)));
});

test('an event with a place to go is on offer', () => {
  const S = lay({ hand: ['lightning', 'hail'] });
  assert.equal(legal(S).filter((m) => m.do === 'event').length, 2);
});

// --- Moving -----------------------------------------------------------------

const shift = (S, ...steps) => act(S, { do: 'move', steps: steps.map(([who, at]) => ({ k: on(S, who), at })) });

test('your cards stand wherever you like: moving one is free, as often as you want to', () => {
  const S = lay({ me: ['forge: nova', 'studio', 'co'], light: 2 });
  assert.ok(shift(S, ['nova', spot(2)]));
  assert.deepEqual(read(S), ['forge', 'studio', 'co: nova']);
  for (let i = 0; i < 20; i++) assert.ok(shift(S, ['nova', spot(i % 2 ? 2 : 1)]));
  assert.deepEqual(read(S), ['forge', 'studio', 'co: nova']);
  assert.deepEqual([S.side[0].light, S.now, S.turn, S.side[0].used], [2, 0, 5, 0]);
});

test('moving changes nothing else: whoever was damaged or tired still is', () => {
  const S = lay({ me: ['forge: nova! bert~', 'studio', 'co'] }),
    state = (id) => [character(S, on(S, id)).hurt, character(S, on(S, id)).spent];
  assert.ok(shift(S, ['nova', spot(1)]) && shift(S, ['bert', spot(2)]));
  assert.deepEqual([state('nova'), state('bert')], [[1, 0], [0, 1]]);
});

test('whoever stands there already changes places with the card you move', () => {
  const S = lay({ me: ['forge: nova spark', 'studio: bert', 'co'] });
  assert.ok(shift(S, ['spark', spot(1)]));
  assert.deepEqual(read(S), ['forge: nova bert', 'studio: spark', 'co']);
  assert.ok(shift(S, ['nova', spot(0, 1)]), 'the one behind and the one in front can swap');
  assert.deepEqual(read(S), ['forge: bert nova', 'studio: spark', 'co']);
});

test('whoever is left alone in a lane stands next to its project', () => {
  const S = lay({ me: ['forge: nova spark', 'studio', 'co'] });
  assert.ok(shift(S, ['nova', spot(1, 1)]));
  assert.deepEqual([place(S, on(S, 'spark')), place(S, on(S, 'nova'))], [0, 3]);
});

test('projects change places as well. They stay as they are, and so do the characters in both lanes', () => {
  const S = lay({ me: ['forge!: nova', 'studio: bert spark', 'co'] });
  S.side[0].lanes[0].spent = 1;
  assert.ok(shift(S, ['forge', 1]));
  assert.deepEqual(read(S), ['studio: nova', 'forge!: bert spark', 'co']);
  assert.equal(why(S, 'forge'), 'spent');
  assert.notEqual(why(S, 'studio'), 'spent');
});

test('EcoMute stays as far forward as it was when it goes to another lane', () => {
  const S = lay({ me: ['ecomute: nova spark', 'studio: bert', 'co'], light: 9 });
  use(S, 'ecomute');
  assert.ok(shift(S, ['ecomute', 1]));
  assert.deepEqual(read(S), ['studio: nova spark', 'ecomute: bert', 'co']);
  assert.ok(inFront(S, on(S, 'ecomute')) && !inFront(S, on(S, 'bert')), 'Bert stands behind it now');
  assert.ok(!inFront(S, on(S, 'studio')) && inFront(S, on(S, 'spark')));
});

test('a destroyed project can’t be moved, but another one can take its place', () => {
  const S = lay({ me: ['forge-: nova', 'studio', 'co'] });
  assert.equal(shift(S, ['forge', 1]), false);
  assert.ok(shift(S, ['studio', 0]));
  assert.deepEqual(read(S), ['studio: nova', 'forge-', 'co']);
});

test('you move your own cards, on your own turn, and not while there’s something to decide', () => {
  const S = lay({ me: ['forge: nova', 'studio', 'co'], them: ['femme: bert', 'clones', 'wiggy'] });
  assert.equal(shift(S, ['bert', spot(1)]), false);
  assert.equal(shift(S, ['femme', 1]), false);
  use(S, 'forge');
  assert.ok(S.ask);
  assert.equal(shift(S, ['nova', spot(1)]), false);
  choose(S, 'bert');
  assert.ok(shift(S, ['nova', spot(1)]));
  end(S);
  assert.equal(shift(S, ['nova', spot(0)]), false);
});

test('a move that leads nowhere is refused, and changes nothing', () => {
  const S = lay({ me: ['forge: nova', 'studio', 'co'] }),
    before = JSON.stringify(S);
  for (const [who, at] of [['nova', 0], ['nova', 1], ['nova', 6], ['nova', -1], ['nova', 2.5], ['nova', undefined], ['forge', 0], ['forge', 3], ['forge', -1], ['forge', null]])
    assert.equal(shift(S, [who, at]), false, `${who} to ${at}`);
  assert.equal(act(S, { do: 'move', steps: [] }), false);
  assert.equal(act(S, { do: 'move' }), false);
  assert.equal(act(S, { do: 'move', steps: [{ k: inHand(S, 'nova'), at: 2 }] }), false);
  assert.equal(shift(S, ['nova', spot(1)], ['nova', spot(0)]), false, 'there and back again');
  assert.equal(shift(S, ['nova', spot(1)], ['nova', 9]), false, 'the first step alone doesn’t count');
  assert.equal(JSON.stringify(S), before);
});

test('several cards can move at once, and that is one thing that happened', () => {
  const S = lay({ me: ['forge: nova spark', 'studio', 'co'] });
  S.log = [];
  assert.ok(shift(S, ['nova', spot(1)], ['spark', spot(2)]));
  assert.deepEqual(read(S), ['forge', 'studio: nova', 'co: spark']);
  assert.deepEqual(S.log.map((e) => e.t), ['arrange']);
});

test('a card knows every place it can move to, once', () => {
  const S = lay({ me: ['forge: nova', 'studio: spark', 'co-'], light: 0 }),
    to = (id) => whereTo(S, on(S, id));
  // Alone in a lane, the place in front is no different from the one next to the project.
  assert.deepEqual(to('nova'), [spot(1), spot(1, 1), spot(2)]);
  assert.deepEqual(to('spark'), [spot(0), spot(0, 1), spot(2)]);
  assert.deepEqual([to('forge'), to('studio'), to('co')], [[1, 2], [0, 2], []]);
  assert.deepEqual(to('femme'), [], 'not theirs');
  const seen = new Set();
  for (const id of ['nova', 'forge'])
    for (const at of to(id)) {
      const U = clone(S);
      assert.ok(shift(U, [id, at]));
      seen.add(read(U).join());
    }
  assert.equal(seen.size, 5);
});

test('with EcoMute in between, the places in front of it and behind it are two different ones', () => {
  const S = lay({ me: ['ecomute: nova', 'studio', 'co'], light: 9 });
  use(S, 'ecomute');
  assert.deepEqual(whereTo(S, on(S, 'nova')), [spot(0, 1), spot(1), spot(2)]);
});

test('that a card could still move doesn’t mean there’s anything left to do', () => {
  const S = lay({ me: ['forge: nova~', 'studio', 'co'], light: 0 });
  assert.ok(whereTo(S, on(S, 'nova')).length);
  assert.ok(legal(S).every((m) => m.do !== 'move'));
});

test('a move can be told, whether it’s one card or all of them', () => {
  const S = lay({ me: ['forge: nova spark', 'studio', 'co'] }),
    said = (p, ...steps) => {
      S.log = [];
      S.now = p;
      assert.ok(shift(S, ...steps));
      return [0, -1].map((me) => tell(S.log[0], null, { who: me ? ['Day', 'Night'] : ['You', 'Night'], me }));
    };
  assert.deepEqual(said(0, ['nova', spot(1)]), ['You move Nova.', 'Day moves Nova.']);
  assert.deepEqual(said(0, ['forge', 2]), ['You move IE Forge.', 'Day moves IE Forge.']);
  assert.deepEqual(said(0, ['nova', spot(0)], ['spark', spot(1)]), ['You move your cards.', 'Day moves some cards.']);
  assert.deepEqual(said(1, ['femme', 1]), ['Night moves FemmeDyptique.', 'Night moves FemmeDyptique.']);
});

test('moving again and again is one line in the history', () => {
  const readers = { who: ['You', 'Night'], me: 0 },
    tale = [];
  for (const [p, text] of [[0, 'You move Nova.'], [0, 'You move Spark.'], [0, 'You move Nova.'], [1, 'Night moves Bert.']]) jot(tale, { t: 'arrange', p }, text, readers);
  jot(tale, { t: 'turn', p: 0 }, 'Your turn.', readers);
  jot(tale, { t: 'arrange', p: 0 }, 'You move Nova.', readers);
  assert.deepEqual(tale.map((x) => x.text), ['You move your cards.', 'Night moves Bert.', 'Your turn.', 'You move Nova.']);
});

// --- Whole matches ----------------------------------------------------------

// A small generator, so that a match that goes wrong can be played again.
const dice = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
function draft(S, chance) {
  for (const p of [0, 1]) {
    const pool = S.offers[p].slice().sort(() => chance() - 0.5);
    act(S, { do: 'pick', p, list: pool.slice(0, 3) });
  }
}
const everything = (S) => [
  ...S.deck,
  ...S.bin,
  ...S.side.flatMap((side) => [
    ...side.hand,
    ...side.sky.filter((u) => u >= 0),
    ...side.lanes.flatMap((lane) => lane.s.filter(Boolean).map((who) => who.u))
  ])
];

test('nothing is ever lost, doubled or overspent in a thousand matches played at random', () => {
  const seen = new Set(),
    ends = { lost: 0, eleven: 0, deck: 0 };
  for (let seed = 1; seed <= 1000; seed++) {
    const chance = dice(seed),
      S = newMatch({ seed, first: seed % 2, log: false });
    draft(S, chance);
    let turns = 0;
    for (; S.step !== 'over' && turns < 4000; turns++) {
      const list = legal(S);
      assert.ok(list.length, 'stuck, seed ' + seed);
      const only = list.length > 1 && !S.ask ? list.filter((m) => m.do !== 'end' || chance() < 0.4) : list,
        move = only[Math.floor(chance() * only.length)];
      if (move.do === 'use') seen.add(nameOf(S, move.k) + move.n);
      if (move.do === 'event') seen.add(deck[move.u]);
      assert.ok(act(S, move), 'refused ' + JSON.stringify(move) + ', seed ' + seed);
      const all = everything(S);
      assert.equal(all.length, 66, 'cards went missing, seed ' + seed);
      assert.equal(new Set(all).size, 66, 'a card is in two places, seed ' + seed);
      for (const side of S.side) {
        assert.ok(side.light >= 0, 'overspent, seed ' + seed);
        assert.ok(side.sky.filter((u) => u === PARADE).length <= 1);
        for (const { rides, s } of side.lanes) assert.ok(rides === 1 || s[0] || !s[1], 'a gap, seed ' + seed);
      }
    }
    assert.equal(S.step, 'over', 'never ended, seed ' + seed);
    ends[S.why]++;
  }
  assert.ok(ends.lost > ends.eleven && ends.eleven > 0, JSON.stringify(ends));
  for (const id of programme) projects[id].does.forEach((_, n) => assert.ok(seen.has(id + n), id + ' was never used'));
  for (const id in cast) cast[id].does.forEach((_, n) => assert.ok(seen.has(id + n), id + ' was never used'));
  for (const id in events) assert.ok(seen.has(id), id + ' was never played');
});

test('the same seed and the same moves make the same match', () => {
  const run = () => {
    const chance = dice(11),
      S = newMatch({ seed: 11 });
    draft(S, chance);
    while (S.step !== 'over') {
      const list = legal(S);
      act(S, list[Math.floor(chance() * list.length)]);
    }
    return JSON.stringify(S);
  };
  assert.equal(run(), run());
});

test('a copy is a copy: playing on one leaves the other alone', () => {
  const chance = dice(5),
    S = newMatch({ seed: 5 });
  draft(S, chance);
  for (let i = 0; i < 300 && S.step !== 'over'; i++) {
    const before = JSON.stringify({ ...S, log: 0 }),
      T = clone(S),
      list = legal(S);
    act(T, list[Math.floor(chance() * list.length)]);
    for (let j = 0; j < 6 && T.step !== 'over'; j++) act(T, legal(T)[0]);
    assert.equal(JSON.stringify({ ...S, log: 0 }), before);
    act(S, list[Math.floor(chance() * list.length)]);
  }
});

test('nobody is shown a card they could not see, and the computer has to guess like anybody else', () => {
  const chance = dice(8),
    S = newMatch({ seed: 8 });
  draft(S, chance);
  for (let i = 0; i < 400 && S.step !== 'over'; i++) {
    for (const p of [0, 1]) {
      const V = view(S, p),
        foe = V.side[1 - p];
      assert.ok(V.deck.every((u) => u === -1) && foe.hand.every((u) => u === -1));
      assert.equal(foe.hand.length, S.side[1 - p].hand.length);
      assert.deepEqual(V.side[p].hand, S.side[p].hand);
      for (const side of V.side)
        for (const { s } of side.lanes) for (const who of s) if (who && who.a >= 0) assert.equal(who.u, -1);
      if (S.ask && S.ask.who !== p) assert.deepEqual(V.ask.list, []);
      const W = imagine(S, p, i);
      assert.equal(new Set(everything(W)).size, 66);
      assert.deepEqual(W.side[p].hand, S.side[p].hand);
    }
    const list = legal(S);
    act(S, list[Math.floor(chance() * list.length)]);
  }
});

test('the log explains everything you can see, one change at a time', () => {
  const seen = (S) =>
    JSON.stringify([
      S.step === 'over' ? 0 : [S.now, S.turn],
      S.deck.length,
      S.bin,
      S.side.map(({ hand, light, lantern, sky, lanes, bare }) => [hand, light, lantern, sky, lanes, bare])
    ]);
  for (let seed = 1; seed <= 40; seed++) {
    const chance = dice(seed),
      S = newMatch({ seed });
    draft(S, chance);
    while (S.step !== 'over') {
      S.log = [];
      const before = seen(S),
        list = legal(S);
      act(S, list[Math.floor(chance() * list.length)]);
      assert.equal(S.log.length ? seen(S.log.at(-1).S) : before, seen(S), 'seed ' + seed);
    }
    assert.equal(S.log.at(-1).t, 'over');
  }
});
test('the table never has to show an event standing among the characters', () => {
  let shown = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const chance = dice(seed),
      S = newMatch({ seed });
    S.offers = [['observatory', 'office', 'co'], ['company', 'clones', 'observatory']];
    for (const p of [0, 1]) act(S, { do: 'pick', p, list: S.offers[p] });
    while (S.step !== 'over') {
      S.log = [];
      const list = legal(S),
        turns = list.filter((m) => m.do === 'use' || m.do === 'choose');
      act(S, turns.length ? turns[Math.floor(chance() * turns.length)] : list[Math.floor(chance() * list.length)]);
      for (const e of S.log) {
        if (e.t === 'reveal') shown++;
        for (const side of e.S.side) for (const lane of side.lanes) for (const who of lane.s) assert.ok(!who || who.a >= 0 || cast[deck[who.u]], 'after ' + e.t);
      }
    }
  }
  assert.ok(shown > 50, 'and it was looked at often enough: ' + shown);
});

// --- What it says -------------------------------------------------------------

test('there is something to say for every question, and for every reason an ability can refuse', () => {
  const asked = new Set(),
    refused = new Set();
  for (let seed = 1; seed <= 700; seed++) {
    const S = newMatch({ seed, log: false }),
      r = dice(seed);
    act(S, { do: 'pick', p: 0, list: S.offers[0].slice(0, 3) });
    act(S, { do: 'pick', p: 1, list: S.offers[1].slice(3, 6) });
    for (let i = 0; i < 200 && S.step === 'play'; i++) {
      if (S.ask) asked.add(S.ask.why);
      else
        for (let c = 0; c < 3; c++)
          for (const k of [100 + S.now * 3 + c, ...S.side[S.now].lanes[c].s.filter(Boolean).map((who) => who.k)])
            abilities(S, k).forEach((_, n) => {
              const why = cannot(S, k, n);
              if (!why) return assert.equal(excuse(S, k, n), '');
              refused.add(why);
              assert.match(excuse(S, k, n) || '', /^[A-Z][^{}]*\.$/, why);
            });
      const all = legal(S);
      act(S, all[Math.floor(r() * all.length)]);
    }
  }
  assert.ok(asked.size >= 29, `only came across ${asked.size}: ${[...asked]}`);
  assert.ok(refused.size >= 24, `only came across ${refused.size}: ${[...refused]}`);
  for (const why of asked) {
    assert.match(questions[why]?.[1] || '', /^[A-Z].*[.?]$/, why);
    assert.match(questions[why]?.[2] || '', /^\{who\} .*\.$/, why);
  }
});
test('a question is a sign and a few words', () => {
  for (const why of Object.keys(questions)) {
    const shown = asked({ why, list: ['cards'] }),
      words = readFace(shown).filter((x) => typeof x === 'string').join(' ');
    assert.ok(words.split(' ').length <= 6, `${why}: ${shown}`);
    assert.doesNotMatch(words, /damag(e|es|ing)$|destroy|heal|discard|draw|[.!]$/i, `${why}: ${shown}`);
  }
  assert.equal(asked({ why: 'damage', list: [3] }), '{damage} Choose a card');
  assert.equal(asked({ why: 'fold', list: [3, 'cards'] }), '{destroy} one of yours, or {discard:×2}');
  assert.equal(asked({ why: 'fold', list: [3, 8] }), '{destroy} Choose one of yours');
});

test('nobody is offered to discard two cards they don’t have', () => {
  assert.equal(asks({ why: 'fold', list: [3, 'cards'] }), 'Destroy one of your characters, or discard 2 cards.');
  assert.equal(asks({ why: 'fold', list: [3, 8] }), 'You have to destroy one of your characters. Choose which.');
  for (const why of Object.keys(questions)) assert.ok(asks({ why, list: ['cards'] }).length > 8, why);
});

test('every entry of a match can be told, from both chairs', () => {
  const seen = new Set(),
    shorts = new Set(),
    names = [...Object.values(projects), ...Object.values(cast), ...Object.values(events)].map((x) => x.name).sort((a, b) => b.length - a.length);
  for (let seed = 1; seed <= 60; seed++) {
    const S = newMatch({ seed }),
      r = dice(seed);
    act(S, { do: 'pick', p: 0, list: S.offers[0].slice(0, 3) });
    act(S, { do: 'pick', p: 1, list: S.offers[1].slice(3, 6) });
    for (let i = 0; i < 260 && S.step === 'play'; i++) {
      const all = legal(S);
      act(S, all[Math.floor(r() * all.length)]);
    }
    let before = null;
    for (const entry of S.log) {
      seen.add(entry.t);
      for (const who of [['You', 'Night'], ['Day', 'Night']]) {
        const line = tell(entry, before, { who, me: who[0] === 'You' ? 0 : -1 });
        if (line == null) continue;
        assert.equal(typeof line, 'string');
        assert.doesNotMatch(line, /undefined|null|NaN|\[object|  | \.|^\s|\s$/, `${entry.t}: ${line}`);
        assert.match(line, /^[A-Z“0-9+]|^co\b|^hedit\b/, `${entry.t}: ${line}`);
        // The one in the first chair must never read what the other is holding.
        if (who[0] === 'You' && entry.p === 1 && (entry.t === 'draw')) assert.ok(!line.includes(card(kindOf(entry.u)).name), line);
      }
      // And it can be shown, in signs and hardly a word besides the names.
      for (const me of [0, -1]) {
        const shown = brief(entry, before, { who: me ? ['Day', 'Night'] : ['You', 'Night'], me });
        if (shown == null) continue;
        shorts.add(entry.t);
        const words = readFace(shown).filter((x) => typeof x === 'string').join(' ');
        assert.doesNotMatch(shown, /undefined|null|NaN|\[object|\s\s|^\s|\s$/, `${entry.t}: ${shown}`);
        assert.doesNotMatch(shown, /\.$/, `${entry.t}: ${shown}`);
        assert.ok(names.reduce((s, n) => s.replace(n, ''), words).split(/\s+/).filter(Boolean).length <= 3, `${entry.t}: ${shown}`);
        if (entry.t === 'draw' && (me || entry.p === 1)) assert.equal(shown, '{draw}');
      }
      before = entry.S;
    }
  }
  for (const t of ['draw', 'play', 'use', 'hit', 'heal', 'cheer', 'parade', 'event', 'book', 'toss', 'reveal', 'leave', 'turn', 'over', 'rebuild', 'ride', 'lantern', 'shuffle']) {
    assert.ok(seen.has(t), `never saw ${t}`);
    assert.ok(shorts.has(t), `nothing to show for ${t}`);
  }
});
test('what happens is shown with the signs the cards have', () => {
  const S = lay({ me: ['forge: nova', 'studio', 'co'], hand: ['bert', 'lion'], light: 9 }),
    shows = (move) => {
      S.log = [];
      const was = clone(S);
      assert.ok(act(S, move));
      return S.log.map((e) => brief(e, was, { who: ['You', 'Night'], me: 0 })).filter(Boolean);
    };
  assert.deepEqual(shows({ do: 'use', k: on(S, 'nova'), n: 0 }), ['Nova {damage}']);
  assert.deepEqual(shows({ do: 'choose', pick: on(S, 'clones') }), ['{damage} The Clone Diaries']);
  assert.deepEqual(shows({ do: 'event', u: inHand(S, 'lion') }), ['The Lion {event:1}']);
  assert.deepEqual(shows({ do: 'use', k: on(S, 'co'), n: 0 }).slice(0, 2), ['co {cheer} {>} {anomaly}', '{cheer}']);
});

// --- The person at the table --------------------------------------------------

// Everything you could do right now, and that includes moving one of your cards.
const anything = (S) => [
  ...legal(S),
  ...[...S.side[S.now].lanes.keys()].flatMap((c) => [projectKey(S.now, c), ...S.side[S.now].lanes[c].s.filter(Boolean).map((who) => who.k)]).flatMap((k) => whereTo(S, k).map((at) => ({ do: 'move', steps: [{ k, at }] })))
];
test('the lesson can be played to the end, one allowed move at a time, and you win it', () => {
  const { S, lines, rival } = openLesson(),
    acted = lines.filter((line) => line.allow);
  let i = 0,
    r = 0;
  while (S.step === 'play') {
    if (mover(S) === 0) {
      const line = acted[i++];
      assert.ok(line, 'the lesson ran out of lines while you still had to choose');
      const fine = anything(S).filter((move) => line.allow(S, move));
      assert.ok(fine.length, `nothing to do for “${line.say}”`);
      assert.ok(act(S, fine[fine.length - 1]));
    } else {
      const move = rival[r++](S);
      assert.ok(act(S, move), `the rival can’t do number ${r}: ${JSON.stringify(move)}`);
    }
  }
  assert.equal(S.win, 0);
  assert.equal(i, acted.length, 'every line is used');
  assert.equal(r, rival.length, 'the rival gets to do everything');
});
test('the lesson shows every kind of move there is to learn', () => {
  const { S, lines, rival } = openLesson(),
    seen = new Set();
  let i = 0,
    r = 0;
  const acted = lines.filter((line) => line.allow);
  while (S.step === 'play') {
    const move = mover(S) === 0 ? anything(S).filter((m) => acted[i].allow(S, m))[0] : rival[r++](S);
    if (mover(S) === 0) i++;
    act(S, move);
    seen.add(move.do);
  }
  for (const e of S.log) seen.add(e.t);
  for (const what of ['play', 'use', 'toss', 'event', 'end', 'hit', 'cheer', 'parade', 'join', 'book']) assert.ok(seen.has(what), what);
});
test('in the lesson, moving somebody saves a project', () => {
  const { S, lines, rival } = openLesson(),
    acted = lines.filter((line) => line.allow),
    // Damaged projects with nobody in front of them, which the next hit would destroy.
    lost = () => S.side[0].lanes.filter(({ hp, s }) => hp === 1 && !s.some(Boolean)).length;
  let r = 0,
    saved = 0;
  for (let i = 0; S.step === 'play'; ) {
    if (mover(S) !== 0) {
      act(S, rival[r++](S));
      continue;
    }
    const move = anything(S).find((m) => acted[i].allow(S, m)),
      before = lost();
    act(S, move);
    if (move.do === 'move') {
      saved++;
      assert.equal(before, 1);
      assert.equal(lost(), 0);
      assert.match(acted[i].say, /free/);
    }
    i++;
  }
  assert.equal(saved, 1);
});
test('the lesson writes a card’s name the way the table does', () => {
  for (const { say } of openLesson().lines) assert.doesNotMatch(say, /[a-z,] The [A-Z]/);
});
test('a 1 and an 11 are written out in large letters, where they would look like an l and ll', () => {
  assert.equal(spoken('Your turn. You have 1 light.'), 'Your turn. You have one light.');
  assert.equal(spoken('Grandma costs 1. Play that card.'), 'Grandma costs one. Play that card.');
  assert.equal(spoken('1 card. 1 light.'), 'One card. One light.');
  assert.equal(spoken('You win with 11 cards left, after 21 turns.'), 'You win with eleven cards left, after 21 turns.');
  assert.equal(spoken('11 cards, then 110. 11 more.'), 'Eleven cards, then 110. Eleven more.');
});

test('what the lesson says fits on two lines, and has the signs the cards have', () => {
  const lines = openLesson().lines.map((line) => line.say),
    signs = new Set(lines.flatMap((say) => readFace(say).filter((x) => x.sign).map((x) => x.sign)));
  for (const say of lines) assert.ok(say.length <= 80, `${say.length}: ${say}`);
  for (const sign of ['light', 'damage', 'jab', 'anomaly', 'event', 'cheer']) assert.ok(signs.has(sign), sign);
});
test('a line with signs in it can be read out', () => {
  assert.equal(aloud('Grandma costs 1 {light}. Put that card here.'), 'Grandma costs 1 light. Put that card here.');
  assert.equal(aloud('{destroy} yours {>} {draw:×2}'), 'destroy yours then draw times 2');
  assert.equal(aloud('after an {event}: {damage}'), 'after an event: damage');
  assert.equal(aloud('{light} {/} {anomaly}'), 'light or anomaly');
  for (const { say } of openLesson().lines) assert.doesNotMatch(aloud(say), /[{}]| [.,:]|\s\s/, say);
});

test('a move can be taken back until it shows you something', () => {
  const after = (S, move) => {
    S.log = [];
    assert.ok(act(S, move));
    return secret(S.log, 0);
  };
  let S = lay({ hand: ['nova', 'bert'] });
  assert.equal(after(S, { do: 'play', u: inHand(S, 'nova'), at: 0 }), false, 'playing somebody');
  assert.equal(after(S, { do: 'lantern' }), false, 'a lantern check');
  S = lay();
  assert.equal(after(S, { do: 'draw' }), true, 'drawing a card');
  assert.equal(after(S, { do: 'end' }), true, 'ending the turn');
  S = lay({ me: ['forge: creed', 'studio', 'co'] });
  assert.equal(after(S, { do: 'use', k: on(S, 'creed'), n: 0 }), true, 'turning cards over');
  S = lay({ hand: ['oli'] });
  assert.equal(after(S, { do: 'toss', u: inHand(S, 'oli') }), false, 'an anomaly is still face down');
});
test('a move that would lose you the match is spotted before you make it', () => {
  let S = lay({ me: ['robot!', 'studio-', 'co-'] });
  assert.equal(fatal(S, { do: 'use', k: on(S, 'robot'), n: 0 }), true);
  S = lay({ me: ['robot', 'studio-', 'co-'] });
  assert.equal(fatal(S, { do: 'use', k: on(S, 'robot'), n: 0 }), false);
  S = lay({ me: ['forge', 'studio-', 'co-'], them: ['femme-', 'clones-', 'wiggy!'] });
  assert.equal(fatal(S, { do: 'use', k: on(S, 'forge'), n: 0 }), false, 'winning is allowed');
  const before = JSON.stringify(S);
  fatal(S, { do: 'end' });
  assert.equal(JSON.stringify(S), before, 'looking changes nothing');
});
test('nobody is asked twice about a loss when there’s nothing else to choose', () => {
  // Night has you choose which of your cards it damages.
  const asked = (me) => {
    const S = lay({ me, them: ['helpqueue', 'clones', 'wiggy'] });
    S.now = 1;
    S.side[1].light = 1;
    assert.ok(act(S, { do: 'use', k: on(S, 'helpqueue'), n: 0 }));
    assert.equal(S.ask.why, 'theirPick');
    return [S, { do: 'choose', pick: on(S, 'robot') }];
  };
  const [alone, only] = asked(['robot!', 'studio-', 'co-']);
  assert.equal(alone.ask.list.length, 1);
  assert.equal(fatal(alone, only), false);
  const [two, one] = asked(['robot!', 'studio-: *', 'co-']);
  assert.equal(two.ask.list.length, 2);
  assert.equal(fatal(two, one), true, 'the anomaly could take it');
});
test('an event says when it would happen, and why that isn’t what’s on the card', () => {
  const says = (id, table) => {
    const S = lay({ hand: [id], ...table });
    return inYourHand(S, inHand(S, id)).when;
  };
  assert.equal(says('lion'), 'It happens next turn.');
  assert.equal(says('aurora'), 'It happens in 2 turns.');
  assert.equal(says('lion', { soon: ['parade', null, null] }), 'Its place in the sky is taken, so it happens in 2 turns.');
  assert.equal(says('aurora', { soon: [null, 'parade', null] }), 'Its place in the sky is taken, so it happens in 3 turns.');
  assert.equal(says('lion', { me: ['forge: dreamer', 'studio', 'co'] }), 'It happens at once, thanks to the Dreamer.');
  assert.equal(says('lion', { light: 0 }), undefined, 'it can’t be played at all');
});
test('when nothing can be healed although something is damaged, a card says why', () => {
  const says = (me, id, n = 0) => {
    const S = lay({ me, hand: ['realist'], light: 9 });
    return id ? excuse(S, on(S, id), n) : inYourHand(S, inHand(S, 'realist')).idle;
  };
  assert.equal(says(['forge: steff', 'studio', 'co'], 'steff'), 'You have nothing to heal.');
  assert.equal(says(['forge: steff', 'brain!', 'co'], 'steff'), 'The Brain can’t be healed.');
  assert.equal(says(['forge', 'brain!', 'co']), 'The Brain can’t be healed, so that would do nothing.');
  assert.equal(says(['forge', 'buddy', 'co'], 'buddy', 1), 'You have nothing to heal.');
  assert.equal(says(['forge', 'buddy!', 'co'], 'buddy', 1), 'It can’t heal itself.');
  assert.equal(says(['forge', 'buddy!', 'co']), '', 'somebody else could heal it');
  assert.equal(says(['forge', 'brain', 'co'], 'brain'), 'None of your other cards are damaged.');
});
test('when the Parade can’t move, a card says what is in the way', () => {
  const says = (soon) => {
    const S = lay({ me: ['jammin', 'studio', 'co'], hand: ['pirate'], soon, light: 9 }),
      way = excuse(S, on(S, 'jammin'), 0);
    assert.equal(inYourHand(S, inHand(S, 'pirate')).idle, way && way.slice(0, -1) + ', so that would do nothing.');
    return way;
  };
  assert.equal(says([null, null, null]), '');
  assert.equal(says(['lion', null, 'parade']), '');
  assert.equal(says(['lion', 'parade', null]), 'An event is in the Parade’s way.');
  assert.equal(says([null, 'lion', 'parade']), 'An event is in the Parade’s way.');
  assert.equal(says([null, 'lion', 'storm']), 'There’s no room for the Parade.');
  assert.equal(says(['lightning', 'lion', 'storm']), 'Your sky is full.');
});
test('an event that finds its place taken doesn’t call the sky full', () => {
  const says = (id, soon) => {
    const S = lay({ hand: [id], soon, light: 9 });
    return inYourHand(S, inHand(S, id)).why;
  };
  assert.equal(says('meteors', [null, null, null]), '');
  assert.equal(says('meteors', [null, null, 'storm']), 'Its place in the sky is taken.');
  assert.equal(says('aurora', [null, 'lion', 'storm']), 'Its place in the sky is taken, and so is the next one.');
  assert.equal(says('aurora', ['parade', 'lion', 'storm']), 'Your sky is full.');
});
test('a card on the table shows what it can do, and whatever still goes on by itself', () => {
  const S = lay({ me: ['clones: oli pirate', 'brain: * chairman', 'course: atlas! rowdy'], light: 9 }),
    does = (id) => onTheTable(S, on(S, id)).map(({ face, fee }) => [face, fee]),
    goes = (id) => goesOn(S, on(S, id)).map(({ when, face }) => [when, face]);
  assert.deepEqual(does('clones'), [['{damage}', projects.clones.does[0].cost - 1]], 'it costs what it costs today');
  assert.deepEqual(does('oli'), [['{damage}', cast.oli.does[0].cost], ['{damage}', 1]], 'the Chairman lends everybody something');
  assert.deepEqual(goes('oli'), [['always', 'yours arrive {ready}']]);
  assert.deepEqual(goes('brain'), [['always', '{!heal}']]);
  assert.deepEqual(goes('rowdy'), [], 'what happened as it arrived is over');
  assert.deepEqual(goes('pirate'), [], 'and so is what made it cheaper');
  assert.deepEqual(goes('atlas'), [], 'a damaged character has no traits');
  assert.deepEqual(goesOn(S, 200 + 0), [], 'and neither has a letter');
  S.side[0].lanes[1].hp = 0;
  assert.deepEqual(goes('brain'), [], 'nor a project that’s gone');
});
test('what a card in your hand could do, and why not', () => {
  let S = lay({ hand: ['nova', 'lion', 'lemar', 'realist'], soon: [null, null, null] });
  assert.deepEqual(inYourHand(S, inHand(S, 'nova')).spots, [0, 2, 4]);
  assert.equal(inYourHand(S, inHand(S, 'nova')).why, '');
  assert.equal(inYourHand(S, inHand(S, 'lemar')).why, 'It costs 4 light. You have 3.');
  assert.equal(inYourHand(S, inHand(S, 'lemar')).poor, true, 'its cost turns red');
  assert.equal(inYourHand(S, inHand(S, 'nova')).poor, false);
  assert.deepEqual(inYourHand(S, inHand(S, 'lemar')).spots, []);
  assert.equal(inYourHand(S, inHand(S, 'lion')).slot, 0);
  assert.equal(inYourHand(S, inHand(S, 'realist')).idle, 'You have nothing to heal, so that would do nothing.');
  S = lay({ hand: ['lion'], soon: ['lightning', 'parade', 'storm'] });
  assert.equal(inYourHand(S, inHand(S, 'lion')).why, 'Your sky is full.');
  assert.equal(inYourHand(S, inHand(S, 'lion')).poor, false, 'and that has nothing to do with its cost');
  S = lay({ hand: ['lion'], light: 0 });
  assert.equal(inYourHand(S, inHand(S, 'lion')).poor, true);
  S = lay({ hand: ['nova'], light: 0 });
  assert.equal(inYourHand(S, inHand(S, 'nova')).why, 'It costs 1 light. You have none.');
  S = lay({ hand: ['nova'], me: ['forge: oli queen', 'studio: spark rowdy', 'co: blob twin'] });
  assert.equal(inYourHand(S, inHand(S, 'nova')).full, true, 'somebody would have to go');
  assert.equal(inYourHand(S, inHand(S, 'nova')).spots.length, 6);
});
test('a match can be put away at any moment and picked up again', () => {
  let questions = 0;
  for (let seed = 1; seed <= 12; seed++) {
    let S = newMatch({ seed }),
      n = seed;
    const rng = (m) => (n = (n * 1103515245 + 12345) & 0x7fffffff) % m;
    for (const p of [0, 1]) act(S, { do: 'pick', p, list: S.offers[p].slice(0, 3) });
    // Put away and taken out again after every move, next to one that never was.
    const never = clone(S);
    for (let i = 0; i < 150 && S.step === 'play'; i++) {
      if (S.ask) questions++;
      S = unpack(pack(S));
      const move = legal(never)[rng(legal(never).length)];
      assert.ok(act(never, move) && act(S, move));
      assert.deepEqual({ ...S, log: null }, { ...never, log: null });
    }
  }
  assert.ok(questions > 40, 'also in the middle of a question, not ' + questions);
  assert.equal(unpack('{"half":'), null, 'nonsense is ignored');
  assert.equal(unpack('{"v":0}'), null, 'and so is a match from an older version');
  const S = lay();
  assert.ok(unpack(pack(S)));
  S.ask = { who: 0, why: 'arrange', list: [], then: ['arranged', { p: 0, k: 1 }], may: true, by: 1 };
  assert.equal(unpack(pack(S)), null, 'or one that waits for the answer to a question nobody asks any more');
});

// --- The history, and what the browser remembers ------------------------------------------

test('drawing again and again is one line in the history', () => {
  const who = { who: ['You', 'Night'], me: 0 },
    tale = [];
  jot(tale, { t: 'draw', p: 1 }, 'Night draws a card.', who);
  jot(tale, { t: 'draw', p: 1 }, 'Night draws a card.', who);
  jot(tale, { t: 'draw', p: 0 }, 'You draw Bert.', who);
  assert.deepEqual(tale.map((e) => e.text), ['Night draws 2 cards.', 'You draw Bert.']);
  jot(tale, { t: 'draw', p: 0 }, 'You draw Nova.', who);
  jot(tale, { t: 'turn', p: 0 }, 'Your turn.', who);
  jot(tale, { t: 'draw', p: 0 }, 'You draw Oli.', who);
  assert.deepEqual(tale.map((e) => e.text), ['Night draws 2 cards.', 'You draw 2 cards.', 'Your turn.', 'You draw Oli.']);
});
test('the history has signs as well, and lines that belong together stay one', () => {
  const who = { who: ['You', 'Night'], me: 0 },
    tale = [];
  jot(tale, { t: 'draw', p: 0 }, 'You draw Bert.', who, '{draw} Bert');
  jot(tale, { t: 'draw', p: 0 }, 'You draw Nova.', who, '{draw} Nova');
  jot(tale, { t: 'arrange', p: 0 }, 'You move Nova.', who, '{shift} Nova');
  jot(tale, { t: 'arrange', p: 0 }, 'You move Bert.', who, '{shift} Bert');
  jot(tale, { t: 'use', p: 0 }, 'Nova. Damage any card.', who, 'Nova: {damage} any card');
  assert.deepEqual(tale.map((e) => e.face), ['{draw:×2}', '{shift}', 'Nova: {damage} any card']);
});

test('what a card has announced isn’t written down a second time when it happens', () => {
  const who = { who: ['You', 'Night'], me: 0 },
    tale = [],
    add = (t, p, face) => jot(tale, { t, p }, face, who, face);
  add('use', 1, 'The Flower {light}');
  add('light', 1, '{light:+1}');
  add('toss', 1, '{discard} Spark {>} {draw}');
  add('draw', 1, '{draw}');
  // Night paid for these two.
  add('draw', 1, '{draw}');
  add('draw', 1, '{draw}');
  add('use', 1, 'The Studio {draw:×2} {>} {discard}');
  add('draw', 1, '{draw}');
  add('draw', 1, '{draw}');
  add('drop', 1, '{discard} Oli');
  // With a choice of two, it says which.
  add('use', 1, 'The olive {discard} {>} {light} {/} {anomaly}');
  add('light', 1, '{light:+1}');
  // And your light has nothing to do with it.
  add('use', 1, 'The Flower {light}');
  add('light', 0, '{light:+1}');
  assert.deepEqual(tale.map((e) => e.face), [
    'The Flower {light}',
    '{discard} Spark {>} {draw}',
    '{draw:×2}',
    'The Studio {draw:×2} {>} {discard}',
    '{discard} Oli',
    'The olive {discard} {>} {light} {/} {anomaly}',
    '{light:+1}',
    'The Flower {light}',
    '{light:+1}'
  ]);
});

test('the history forgets what is long gone', () => {
  const tale = [];
  for (let i = 0; i < 80; i++) jot(tale, { t: 'turn', p: i % 2 }, `Turn ${i}`, { who: ['A', 'B'], me: -1 });
  assert.equal(tale.length, 60);
  assert.equal(tale[59].text, 'Turn 79');
});

const drawer = (start = {}) => {
  const kept = new Map(Object.entries(start));
  return { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), kept };
};
function withStore(store, run) {
  const had = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { value: store, configurable: true, writable: true });
  try {
    return run();
  } finally {
    if (had) Object.defineProperty(globalThis, 'localStorage', had);
    else delete globalThis.localStorage;
  }
}

test('letters, wins and an unfinished match are there the next time', () =>
  withStore(drawer(), () => {
    const first = openMemory();
    first.letter(3);
    first.letter(3);
    first.letter(11);
    first.keep('won', { olive: 2 });
    first.keep('match', { S: 'x' });
    const next = openMemory();
    assert.deepEqual(next.get('letters'), [3, 11]);
    assert.deepEqual(next.get('won'), { olive: 2 });
    next.keep('match', null);
    assert.equal(openMemory().get('match'), undefined);
    assert.equal(openMemory().fast, false);
  }));

test('a browser that keeps nothing still plays', () => {
  const shut = {
    getItem() {
      throw new Error('no');
    },
    setItem() {
      throw new Error('no');
    }
  };
  withStore(shut, () => {
    const m = openMemory();
    m.keep('fast', true);
    m.letter(1);
    assert.equal(m.fast, true);
    assert.deepEqual(m.get('letters'), [1]);
  });
  withStore(drawer({ meridian: 'not json' }), () => assert.equal(openMemory().get('won'), undefined));
  withStore(drawer({ meridian: 'null' }), () => assert.equal(openMemory().get('won'), undefined));
});


// --- Where everything lies ----------------------------------------------------

// From a small phone, with the browser's own bars in the way, to a big screen.
const windows = [
  [320, 454], [360, 560], [375, 553], [390, 664], [390, 844], [430, 932], [540, 720], [600, 900], [720, 900], [768, 1024], [820, 1180], [1024, 1366],
  [568, 320], [640, 480], [667, 375], [844, 390], [932, 430], [900, 560], [960, 800], [1024, 768], [1180, 820], [1280, 640], [1280, 800], [1440, 700], [1440, 900], [1920, 1080], [2560, 1080], [2560, 1440]
];
const meets = (a, b) => a.x + a.w > b.x + 0.5 && b.x + b.w > a.x + 0.5 && a.y + a.h > b.y + 0.5 && b.y + b.h > a.y + 0.5;
const within = (r, w, h) => r.x >= -0.5 && r.y >= -0.5 && r.x + r.w <= w + 0.5 && r.y + r.h <= h + 0.5;

for (const talk of [false, true]) test(`in every window, everything on the table has a place of its own${talk ? ', in the lesson too' : ''}`, () => {
  for (const [w, h] of windows) {
    const T = arrange(w, h, talk),
      all = [
        ...T.places.map((r, i) => ['place ' + i, r]),
        ...T.stations.map((r, i) => ['station ' + i, r]),
        ['deck', T.deck], ['dial', T.dial], ['bin', T.bin], ['voice', T.voice], ['purse', T.purse], ['hand', T.hand], ['corner', T.corner], ['rival', T.rival]
      ];
    assert.equal(T.places.length, 18);
    assert.equal(T.stations.length, 6);
    for (const [name, r] of all) assert.ok(within(r, w, h), `${w} by ${h}: ${name} is cut off, ${JSON.stringify(r)}`);
    for (let i = 0; i < all.length; i++)
      for (let j = 0; j < i; j++) assert.ok(!meets(all[i][1], all[j][1]), `${w} by ${h}: ${all[i][0]} is on top of ${all[j][0]}`);
  }
});

test('the lesson has room for everything it says, next to a button to go on', () => {
  const longest = Math.max(...openLesson().lines.map((l) => l.say.length));
  for (const [w, h] of windows) {
    const { voice, wide, small } = arrange(w, h, true),
      size = h < 340 || (h < 560 && !wide) ? 12.5 : 14.5,
      // Instrument Serif is narrow. The button stands under the words, or beside them on a phone.
      under = wide && !small,
      lines = Math.ceil((longest * size * 0.41) / (voice.w - (under ? 18 : 78))),
      tall = lines * size * 1.14 + (under ? 34 : 0);
    assert.ok(tall <= voice.h, `${w} by ${h}: ${lines} lines need ${tall.toFixed()} and there are ${voice.h}`);
  }
});

test('a tile is never too small to press, or to read a name on', () => {
  for (const [w, h, talk] of windows.flatMap(([w, h]) => [[w, h, false], [w, h, true]])) {
    const { places, dial, deck } = arrange(w, h, talk),
      { w: tw, h: th } = places[0];
    assert.ok(tw >= 80 && th >= 36, `${w} by ${h}: ${tw} by ${th}`);
    assert.ok(dial.w >= 44 && dial.h >= 40 && deck.w >= 30, `${w} by ${h}: the dial or the deck`);
    for (const r of places) assert.deepEqual([r.w, r.h], [tw, th], 'all the same size, since EcoMute moves');
  }
});

test('day is on the left and night on the right, or below and above, and every lane runs to the line', () => {
  for (const [w, h] of windows) {
    const { places, line, wide } = arrange(w, h),
      mid = (r) => (wide ? r.x + r.w / 2 : r.y + r.h / 2),
      across = (r) => (wide ? r.y : r.x);
    assert.equal(wide, w / h > 1.1, `${w} by ${h}`);
    for (let c = 0; c < 3; c++)
      for (const p of [0, 1]) {
        const away = [0, 1, 2].map((s) => (mid(places[p * 9 + c * 3 + s]) - line) * ((p === 0) === wide ? -1 : 1));
        assert.ok(away[0] > away[1] && away[1] > away[2] && away[2] > 0, `${w} by ${h}, side ${p}: ${away}`);
        assert.equal(across(places[p * 9 + c * 3]), across(places[c * 3]), 'both halves of a lane face each other');
      }
  }
});

test('events come closer to the line at every station', () => {
  for (const [w, h] of windows) {
    const { stations, wide } = arrange(w, h);
    for (const p of [0, 1]) {
      const x = [0, 1, 2].map((i) => Math.abs(stations[p * 3 + i].x + stations[p * 3 + i].w / 2 - w / 2));
      if (wide) assert.ok(x[0] < x[1] && x[1] < x[2], `${w} by ${h}: ${x}`);
      else assert.equal(new Set([0, 1, 2].map((i) => stations[p * 3 + i].y)).size, 1, 'in a row on a phone');
    }
  }
});

test('however many cards you hold, all of them are in the window, and each can be pointed at', () => {
  for (const [w, h] of windows)
    for (const n of [1, 2, 3, 5, 8, 12]) {
      const { hand } = arrange(w, h),
        cards = fan(hand, n);
      assert.equal(cards.length, n);
      for (const [i, r] of cards.entries()) {
        assert.ok(r.x >= hand.x - 0.5 && r.x + r.w <= hand.x + hand.w + 0.5, `${w} by ${h}: card ${i + 1} of ${n}`);
        if (i) assert.ok(r.x - cards[i - 1].x >= 14, `${w} by ${h}: ${n} cards leave ${r.x - cards[i - 1].x} for each`);
        assert.equal(pointed(hand, n, r.x + 3), i);
      }
      assert.equal(pointed(hand, n, hand.x - 40), 0);
      assert.equal(pointed(hand, n, w), n - 1);
    }
});

test('a card on the table only has its words on the right when it’s wider than it’s tall', () => {
  for (const [w, h] of windows) {
    const { places, tile } = arrange(w, h);
    if (places[0].w < places[0].h) assert.ok(!tile.side, `${w} by ${h}: ${places[0].w} by ${places[0].h}`);
  }
});

test('what you read stays in the window, and next to what it’s about', () => {
  for (const [w, h] of windows) {
    const T = arrange(w, h);
    if (!T.wide) continue;
    for (const r of T.places) {
      const at = open(T, 'beside', r);
      assert.ok(within(at, w, h), `${w} by ${h}: ${JSON.stringify(at)}`);
      assert.ok(!meets(at, r), `${w} by ${h}: it covers the card it’s about`);
    }
    const { hand } = T,
      last = { x: hand.x + hand.w - 90, y: hand.y, w: 90, h: hand.h };
    assert.ok(within(open(T, 'over', last), w, h), `${w} by ${h}: the last card in your hand`);
  }
});

test('the card you point at opens on the side where no other one is open already', () => {
  let moved = 0;
  for (const [w, h] of windows) {
    const T = arrange(w, h);
    if (!T.wide) continue;
    for (const taken of [0, 1].map((p) => open(T, 'aside', null, p)))
      for (const r of T.places) {
        const at = open(T, 'beside', r, 0, taken),
          where = `${w} by ${h}: ${JSON.stringify(at)}`;
        assert.ok(within(at, w, h) && !meets(at, r), where);
        if (at.x !== open(T, 'beside', r).x) moved++;
        if (!meets(at, taken)) continue;
        // It's only on top of the other one where that's the same on both sides.
        for (const x of [r.x + r.w + 12, r.x - 12 - at.w]) assert.ok(!within({ ...at, x }, w - 6, h) || meets({ ...at, x }, taken), `${where} is on top of the open card, and ${x} would be free`);
      }
  }
  assert.ok(moved > 20, `${moved} cards opened on their other side`);
});

test('an open card with more to say takes more room, but never more than there is', () => {
  const near = (a, b) => Math.abs(a - b) < 0.01;
  for (const [w, h] of windows) {
    const T = arrange(w, h);
    if (!T.wide) continue;
    for (const r of T.places)
      for (const tall of [0, 60, 2000])
        for (const wide of [0, 40, 2000]) {
          const at = open(T, 'beside', r),
            dir = at.x > r.x ? 1 : -1,
            big = roomier(at, { tall, wide }, w, h, { dir }),
            where = `${w} by ${h}, ${tall} taller and ${wide} wider: ${JSON.stringify(big)}`;
          assert.ok(within(big, w, h), where);
          assert.ok(near(big.h, Math.min(at.h + tall, h - 8)), `${where} isn’t as tall as it could be`);
          // Upwards first, and downwards only once it has reached the top.
          assert.ok(near(big.y, 4) || near(big.y + big.h, at.y + at.h), `${where} moves its lower edge too soon`);
          assert.ok(big.w >= at.w && !meets(big, r), `${where} covers the card it’s about`);
        }
    // In the middle it grows on all sides.
    const at = open(T, 'middle'),
      big = roomier(at, { tall: 20, wide: 30 }, w, h, { up: 0.5 });
    assert.ok(near(big.x + big.w / 2, at.x + at.w / 2) && (near(big.y + big.h / 2, at.y + at.h / 2) || big.h > h - 9), `${w} by ${h}: ${JSON.stringify(big)}`);
  }
});

test('a small card on a page opens next to itself, large enough to read, and always in the window', () => {
  for (const [w, h] of windows)
    for (const [fx, fy] of [[0, 0], [0.3, 0.5], [0.5, 0.2], [0.7, 0.9], [1, 1]]) {
      const r = { x: fx * (w - 128), y: fy * (h - 166), w: 128, h: 166 },
        at = lift(w, h, r),
        where = `${w} by ${h}, from ${Math.round(r.x)},${Math.round(r.y)}: ${JSON.stringify(at)}`;
      assert.ok(within(at, w, h), where);
      assert.ok(at.em >= 11.5 && Math.abs(at.w - 18.72 * at.em) < 0.01, where);
      if (Math.max(r.x, w - r.x - r.w) >= at.w + 20) assert.ok(!meets(at, r), `${where} hides the card it belongs to`);
      // With no room on either side, as on a phone, it opens in the middle.
      else assert.ok(Math.abs(at.x + at.w / 2 - w / 2) < 0.01, `${where} isn’t in the middle`);
    }
});

test('an open card spells out what stands in its corners', () => {
  const said = (what) => corners(what).map((x) => x.text);
  assert.deepEqual(said({ card: 'pirate' }), ['It costs 2 light.', 'Discard it to cheer.']);
  assert.deepEqual(said({ card: 'aurora' }), ['It costs 1 light.', 'It happens in 2 turns.', 'Discard it to damage one of their front characters.']);
  assert.equal(said({ card: 'wish' })[1], 'It happens at once.');
  assert.equal(said({ card: 'lion' })[1], 'It happens next turn.');
  assert.equal(said({ card: 'noon' })[0], 'It costs nothing.');
  assert.deepEqual(['tones', 'forge', 'olive'].map((project) => said({ project })), [['You start with no cards for it.'], ['You start with 1 card for it.'], ['You start with 2 cards for it.']]);
  assert.deepEqual(said({ parade: true }), ['Cheer, and it sets off or moves a step closer.']);
  assert.deepEqual(said({ letter: 3 }), [], 'there’s nothing in the corners of a letter');
  // Each of them comes with the number or the sign it's about.
  for (const id of new Set(deck)) {
    const { cost, lead, toss } = card(id);
    assert.deepEqual(corners({ card: id }).map(({ text, ...sign }) => sign), [{ cost }, ...(isEvent(id) ? [{ turns: lead }] : []), { toss }], id);
  }
  for (const project of programme) assert.deepEqual(corners({ project }).map(({ text, ...sign }) => sign), [{ stock: projects[project].draw }], project);
});

test('on a card you’re holding, the corners say what they mean right now', () => {
  const now = (table, id) => {
    const S = lay({ hand: ['pirate', 'lion', 'realist'], ...table });
    return cornersNow(S, inHand(S, id));
  };
  assert.deepEqual(now({}, 'pirate'), corners({ card: 'pirate' }), 'nothing special, so it’s what’s printed on it');
  assert.deepEqual(now({ light: 1 }, 'pirate')[0], { cost: 2, text: 'It costs 2 light. You have 1.', no: true });
  assert.deepEqual(now({ light: 0 }, 'lion').map((x) => [x.text, !!x.no]).slice(0, 2), [['It costs 1 light. You have none.', true], ['It happens next turn.', false]]);
  assert.deepEqual(now({ soon: ['storm'] }, 'lion')[1], { turns: 2, text: 'Its place in the sky is taken, so it happens in 2 turns.' });
  assert.deepEqual(now({ soon: ['storm', 'meteors', 'lightning'] }, 'lion')[1], { turns: 1, text: 'Your sky is full.', no: true });
  assert.deepEqual(now({}, 'realist')[1], { toss: 'heal', text: 'Discard it to heal one of your cards. You have nothing to heal, so that would do nothing.' });
});

test('an open card says how it’s doing on the table', () => {
  const S = lay({ me: ['forge!: grandma! bert', 'studio: oli~', 'co-: *'], them: ['femme: twin~', 'clones', 'wiggy'] }),
    [forge, studio, co] = [0, 1, 2].map((c) => projectKey(0, c));
  S.side[0].lanes[1].spent = 1;
  assert.deepEqual(facts(S, on(S, 'grandma')), ['Damaged. It can’t act until it’s healed, and the next hit destroys it.', 'Safe behind Bert.']);
  assert.deepEqual(facts(S, on(S, 'oli')), ['Ready next turn.', 'In front, so it can be hit.']);
  assert.deepEqual(facts(S, on(S, 'bert')), ['In front, so it can be hit.']);
  assert.deepEqual(facts(S, forge), ['Damaged. The next hit destroys it.', 'Safe behind Bert.'], 'a damaged project still works, and it’s the front card that protects it');
  assert.deepEqual(facts(S, studio), ['Ready again next turn.', 'Safe behind Oli.']);
  assert.deepEqual(facts(S, co), ['Destroyed.']);
  assert.deepEqual(facts(S, S.side[0].lanes[2].s[0].k), ['In front, so it can be hit.'], 'a letter has nothing else to say');
  assert.deepEqual(facts(S, on(S, 'twin')), ['In front, so it can be hit.'], 'on your turn, all of theirs have rested');
});

test('an event on its way says when it happens, and on whose turn', () => {
  const S = lay({ soon: ['lion'], coming: ['', 'storm'] }),
    whose = ['your', 'Night’s'],
    lion = S.side[0].sky[0],
    storm = S.side[1].sky[1];
  S.side[0].sky[2] = PARADE;
  assert.deepEqual(coming(S, lion, whose), { turns: 1, text: 'It happens on your next turn.' });
  assert.deepEqual(coming(S, storm, whose), { turns: 2, text: 'It happens in 2 of Night’s turns.' });
  assert.deepEqual(coming(S, 900, whose), { turns: 3, text: 'It arrives in 3 of your turns.' }, 'the Parade');
  assert.equal(coming(S, 901, whose), null, 'Night has none');
});

test('the lesson says that every card explains itself when you press it', () => {
  assert.ok(openLesson().lines.slice(0, 4).some(({ say, allow }) => !allow && /^Press (a|any) card/.test(say)));
});

test('while you choose a place for a card, it hides none of the places it could go', () => {
  for (const [w, h] of windows) {
    const T = arrange(w, h);
    if (!T.wide) {
      assert.equal(open(T, 'aside', null, 0), null, 'on a phone it comes up from below instead');
      continue;
    }
    for (const p of [0, 1]) {
      const at = open(T, 'aside', null, p),
        free = [...T.places.slice(p * 9, p * 9 + 9), ...T.stations.slice(p * 3, p * 3 + 3), T.dial, T.bin];
      assert.ok(within(at, w, h), `${w} by ${h}, side ${p}: ${JSON.stringify(at)}`);
      for (const r of free) assert.ok(!meets(at, r), `${w} by ${h}, side ${p}: ${JSON.stringify(at)} is on top of ${JSON.stringify(r)}`);
    }
  }
});

// The tower in the two pictures of the town, measured: how far it reaches to each side, in the picture's own pixels.
const tower = { wide: { w: 2400, h: 1500, lift: 0.34, parts: [[0.18, 0.215, 7], [0.215, 1, 58]] }, tall: { w: 1080, h: 1920, lift: 0.6, parts: [[0.175, 0.215, 3], [0.215, 1, 68]] } };

test('the title says where the tower stands and how large the town is, for the model on the village’s table', () => {
  // In the pictures themselves, measured on the tower's cornice and worked out from there.
  const wide = sign(2400, 1500).town,
    tall = sign(1080, 1920).town;
  assert.deepEqual([wide.step, Math.round(wide.foot)], [100, 1155]);
  assert.deepEqual([Math.round(tall.step * 10) / 10, Math.round(tall.foot)], [117.4, 1409]);
  // And in windows that cut something off, above and below or left and right.
  assert.deepEqual([sign(1440, 900).town.step, Math.round(sign(1440, 900).town.foot)], [60, 693]);
  assert.deepEqual([sign(1440, 700).town.step, Math.round(sign(1440, 700).town.foot)], [60, 625]);
  assert.deepEqual([sign(1200, 900).town.step, Math.round(sign(1200, 900).town.foot)], [60, 693]);
});
test('on the title, the name runs into neither the clock tower nor the sun nor the edge', () => {
  for (const [w, h] of [...windows, [500, 500], [640, 480], [960, 1024], [3440, 1440], [3840, 2160]]) {
    const { tall, at, gap, orb } = sign(w, h),
      where = `${w} by ${h}`,
      pic = w / h > 0.95 ? tower.wide : tower.tall,
      scale = Math.max(w / pic.w, h / pic.h),
      top = (pic.h * scale - h) * pic.lift;
    assert.ok(tall >= 26, `${where}: letters of ${tall.toFixed()} are hard to read`);
    assert.ok(w / 2 - gap - 3.01 * tall >= 10, `${where}: the name touches the edge`);
    assert.ok(at >= 8, `${where}: the name is cut off`);
    for (const [from, to, wide] of pic.parts)
      if (at < to * pic.h * scale - top && at + tall > from * pic.h * scale - top) assert.ok(gap >= wide * scale + 3, `${where}: ${gap.toFixed()} is not enough next to a tower of ${(wide * scale).toFixed()}`);
    const name = { x: w / 2 - gap - 2.91 * tall, y: at, w: 2.91 * tall, h: tall },
      sun = { x: orb.x, y: orb.y, w: orb.w, h: orb.w },
      leave = { x: 8, y: 8, w: 50, h: 50 };
    assert.ok(orb.w >= 34 && within(sun, w / 2, h), `${where}: ${JSON.stringify(orb)}`);
    assert.ok(!meets(sun, name), `${where}: the sun is behind the name`);
    assert.ok(!meets(sun, leave), `${where}: the sun is behind the button that takes you back`);
  }
});

test('the seven you choose from can always be read, and lie on their side where they’d be too small', () => {
  for (const [w, h] of windows) {
    // What's left of the window between the heading and the button.
    const W = w - 2 * Math.min(40, Math.max(12, w * 0.026)),
      H = h - (h < 500 ? 125 : w < 560 ? 230 : 190),
      { list, cols, em } = offer(W, H, 7),
      rows = Math.ceil(7 / cols),
      where = `${w} by ${h}`;
    if (list) {
      assert.ok(em >= 11.5 && (W - (cols - 1) * 10) / cols >= Math.min(250, W), `${where}: ${cols} columns at ${em}`);
      continue;
    }
    assert.ok(em >= 10.4, `${where}: ${em.toFixed(1)} is too small to read`);
    assert.ok(cols * 18.72 * em + (cols - 1) * 16 <= W + 0.5 && rows * 24 * em + (rows - 1) * 16 + 12 <= H + 0.5, `${where}: they don’t fit, with a ring around the ones you’ve chosen`);
  }
  assert.equal(offer(1366, 700, 7).cols, 4, 'four and three in a wide window');
  assert.equal(offer(800, 255, 7).cols, 3, 'three columns on a phone lying on its side');
  assert.equal(offer(366, 560, 7).cols, 1, 'one on a phone held upright');
});

test('the number on an event in your hand is how many turns it would take right now', () => {
  assert.equal(inTurns(lay({ hand: ['lion'] }), 0, 'lion'), 1, 'what’s printed on it');
  assert.equal(inTurns(lay({ hand: ['lion'], soon: ['storm'] }), 0, 'lion'), 2, 'its place in the sky is taken');
  assert.equal(inTurns(lay({ hand: ['lion'], soon: ['storm', 'meteors', 'lightning'] }), 0, 'lion'), 1, 'there’s no place at all, so it’s what’s printed on it');
  assert.equal(inTurns(lay({ me: ['forge: dreamer', 'studio', 'co'], hand: ['lion'] }), 0, 'lion'), 0, 'the Dreamer is in a hurry');
  assert.equal(inTurns(lay({ hand: ['eclipse'] }), 0, 'eclipse'), 0);
});

test('the rules explain every sign in one short line, because it’s right next to the sign', () => {
  for (const [id, { about }] of Object.entries(signs)) assert.ok(about.length <= 41 && /[.]$/.test(about), `${id}: ${about.length} letters`);
});

test('where the list of seven has room to spare, what’s written on it grows', () => {
  const upright = offer(728, 790, 7);
  assert.ok(upright.list && upright.cols === 2, 'a tablet held upright has two columns');
  assert.ok(upright.em >= 14 && upright.em <= 15, `${upright.em} on a tablet`);
  assert.equal(offer(800, 255, 7).em, 12, 'no room to grow on a phone lying on its side');
  assert.equal(offer(540, 1200, 7).em, 12, 'nor where the columns are narrow');
});

test('on a big screen, what’s written on the table is bigger too', () => {
  for (const [w, h, least] of [[1440, 900, 12], [1920, 900, 14], [1920, 1080, 14.5], [2560, 1080, 16], [2560, 1440, 18]]) assert.ok(arrange(w, h).tile.em >= least, `${w} by ${h}: ${arrange(w, h).tile.em}`);
});

test('a project that walks changes seats with whoever was in front of it', () => {
  const seats = (rides) => [2, 0, 1].map((spot) => seat(rides, spot));
  assert.deepEqual(seats(0), [0, 1, 2], 'the project, then whoever is next to it, then whoever is in front');
  assert.deepEqual(seats(1), [1, 0, 2]);
  assert.deepEqual(seats(2), [2, 0, 1]);
});

// --- The rivals ----------------------------------------------------------------

// Nothing left to pay with and nobody left to use, so all it can do is move and end the turn.
const idle = (table) => {
  const S = lay({ light: 0, ...table });
  for (const lane of S.side[0].lanes) {
    lane.spent = 1;
    for (const who of lane.s) if (who) who.spent = 1;
  }
  return S;
};
test('before the computer ends its turn, it puts its characters where they’re needed', () => {
  for (const level of levels) {
    // Nova stands guard over a ruin, next to a damaged project with nobody in front of it.
    const S = idle({ me: ['forge-: nova', 'studio!', 'co-'] });
    assert.ok(act(S, decide(S, 0, level)));
    assert.deepEqual(read(S), ['forge-', 'studio!: nova', 'co-']);
    assert.equal(decide(S, 0, level).do, 'end', 'and once is enough');
    // A letter falls to one hit whoever it is, so it goes in front.
    const U = idle({ me: ['forge!: * lemar', 'studio-', 'co-'] });
    assert.ok(act(U, decide(U, 0, level)));
    assert.deepEqual(read(U)[0], 'forge!: lemar *');
    assert.equal(decide(U, 0, level).do, 'end');
    // There’s nothing to improve here.
    assert.equal(decide(idle({ me: ['forge!: nova', 'studio-', 'co-'] }), 0, level).do, 'end');
  }
});
test('the computer moves its cards when it’s done, and never back and forth', () => {
  let moves = 0,
    turns = 0;
  for (let seed = 1; seed <= 24; seed++) {
    const S = newMatch({ seed, first: seed & 1, log: false });
    for (const p of [0, 1]) act(S, { do: 'pick', p, list: pickThree(S, p, 9, seed + p) });
    for (let turn = 0, mine = 0; S.step !== 'over'; ) {
      if (S.turn !== turn) {
        turn = S.turn;
        mine = 0;
        turns++;
      }
      const move = decide(S, mover(S), levels[seed % 2], seed);
      if (move.do === 'move') {
        moves++;
        assert.ok(++mine <= 2, `moves ${mine} times in turn ${turn}, seed ${seed}`);
      }
      assert.ok(act(S, move), `refused ${JSON.stringify(move)}, seed ${seed}`);
    }
  }
  assert.ok(moves > turns * 0.1, `only ${moves} times in ${turns} turns`);
});

test('the computer looks at every project it’s offered', () => {
  const S = newMatch({ seed: 9 }),
    ranked = programme.slice().sort((a, b) => (wits.taste[b] || 0) - (wits.taste[a] || 0)),
    [first, second, third] = ranked,
    rest = ranked.slice(-4);
  for (const list of [[first, ...rest, second, third], [...rest, third, second, first], [second, rest[0], rest[1], first, rest[2], rest[3], third]]) {
    S.offers[1] = list;
    assert.deepEqual(pickThree(S, 1, 0).sort(), [first, second, third].sort());
  }
});

// How many of `n` matches the first of two players wins, each taking each side and
// each going first equally often.
function wins(a, b, n) {
  let won = 0;
  for (let seed = 0; seed < n; seed++) {
    const me = seed & 1,
      S = newMatch({ seed: seed * 17 + 5, first: (seed >> 1) & 1, log: false }),
      who = (p) => (p === me ? a : b);
    for (const p of [0, 1]) act(S, { do: 'pick', p, list: pickThree(S, p, who(p).slip, seed * 7 + p) });
    for (let i = 0; S.step !== 'over' && i < 3000; i++) {
      const p = mover(S);
      act(S, decide(S, p, who(p), seed));
    }
    if (S.win === me) won++;
  }
  return won / n;
}
const [dusk, night] = levels,
  // Somebody who has read the cards, and somebody a few matches later.
  fresh = { worlds: 1, width: 2, reply: 0, slip: 2.5 },
  settled = { ...fresh, slip: 0.9 };

test('pictures are fetched in the order in which the cards turn up', () => {
  const S = lay({ hand: ['nova'], theirs: ['storm'], next: ['bert', 'spark'], bin: ['steff'] }),
    order = upcoming(S);
  assert.deepEqual(order.slice(0, 2), ['nova', 'storm'], 'what somebody holds comes first');
  for (const i of [2, 3]) {
    S.side[0].light = 2;
    act(S, { do: 'draw' });
    assert.equal(order[i], deck[S.side[0].hand.at(-1)], 'and then whatever is drawn next');
  }
  assert.equal(new Set(order).size, order.length, 'each of them once');
  assert.deepEqual([...order].sort(), [...new Set(deck)].sort(), 'and none is forgotten');
});

test('Dusk is a fair match for somebody new', () => {
  const won = wins(fresh, dusk, 120);
  assert.ok(won > 0.3 && won < 0.6, `they win ${Math.round(won * 100)}%`);
});

test('Night is a fair match for somebody who has the hang of it', () => {
  const won = wins(settled, night, 120);
  assert.ok(won > 0.2 && won < 0.6, `they win ${Math.round(won * 100)}%`);
  assert.ok(wins(settled, dusk, 60) > 0.65, 'and Dusk has become easy');
  assert.ok(wins(fresh, night, 60) < 0.25, 'and nobody starts there by mistake');
});

test('only something that moves is pointing at a card, and never a finger', () => {
  const { see, pointing } = follow(),
    at = (pointerType, clientX, clientY, buttons = 0) => {
      const e = { pointerType, clientX, clientY, buttons };
      see(e);
      return pointing(e);
    };
  assert.equal(at('mouse', 200, 300), true, 'a mouse that comes by');
  assert.equal(at('mouse', 200, 300), false, 'a card that comes to lie under it');
  assert.equal(at('mouse', 201, 300), false, 'a hand that trembles');
  assert.equal(at('mouse', 203, 300), true, 'a slow one gets there too');
  assert.equal(at('mouse', 260, 300, 1), false, 'one that is carrying something');
  // After a tap, Safari puts a mouse where the finger was.
  assert.equal(at('touch', 80, 500), false, 'a finger');
  assert.equal(at('mouse', 80, 500), false, 'what a browser makes of a finger');
  assert.equal(at('pen', 90, 500), true, 'a pen above the screen');
  assert.equal(at('', 120, 500), true, 'something a browser has no name for');
});

test('a tap is never taken for a key, not even one that counts no presses', () => {
  // Chrome's click after a finger on the hand, Safari's, an older browser's, and those of
  // Enter and of a screen reader.
  const clicks = [{ detail: 0, pointerType: 'touch' }, { detail: 1, pointerType: 'mouse' }, { detail: 1 }, { detail: 0, pointerType: '' }, { detail: 0 }];
  assert.deepEqual(clicks.map(keyed), [false, false, false, true, true]);
});
