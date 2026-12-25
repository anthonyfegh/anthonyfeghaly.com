// Lets the computer play Meridian against itself, to learn and to check the cards.
//
//   node tools/meridian-bot.mjs learn 3000     play, then write what it learned to wits.js
//   node tools/meridian-bot.mjs balance 3000   how often each project and card is on the winning side
//   node tools/meridian-bot.mjs rivals 300     each rival against the next
import { availableParallelism } from 'node:os';
import { readFileSync, writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { card, cast, deck, events, projects } from '../assets/palace/meridian/cards.js';
import { act, legal, newMatch } from '../assets/palace/meridian/rules.js';
import { decide, flatten, learn, levels, pickThree, size, unflatten, weigh } from '../assets/palace/meridian/bot.js';
import { wits } from '../assets/palace/meridian/wits.js';

const quick = { worlds: 1, width: 4, reply: 0, slip: 0.12 };
// What it costs to stand badly can't be learned from who won, because whoever is losing
// stands badly anyway. These numbers won a tournament instead, and learning leaves them be.
const settled = flatten({ bare: [1, 1, 1], threat: [1, 1, 1], thin: [1, 1, 1], front: [1, 1, 1], prize: 1 });

// One match. `sides` says who sits where, `random` how often a move is a whim.
// `curious` is how often it plays an event just to find out what happens, and `scatter`
// how often everybody stands just anywhere at the end of a turn, to learn what that costs.
function match(seed, { sides = [quick, quick], random = 0, curious = 0, scatter = 0, slip = 9, notes = null } = {}) {
  let r = seed * 977 + 13;
  const chance = () => (r = (r * 1664525 + 1013904223) >>> 0) / 4294967296,
    S = newMatch({ seed, first: seed & 1, log: false });
  for (const p of [0, 1]) act(S, { do: 'pick', p, list: pickThree(S, p, slip, seed * 7 + p) });
  let turn = 0,
    moves = 0,
    moved = 0;
  const used = {};
  while (S.step !== 'over' && moves++ < 3000) {
    if (notes && S.turn !== turn && !S.ask) {
      turn = S.turn;
      notes(S);
    }
    const p = S.ask ? S.ask.who : S.now,
      any = (list) => list[Math.floor(chance() * list.length)],
      move =
        (chance() < random && any(legal(S))) ||
        (chance() < curious && any(legal(S).filter((m) => m.do === 'event' || (m.do === 'play' && cast[deck[m.u]].star)))) ||
        decide(S, p, sides[p], seed);
    if (move.do === 'move' || move.do === 'end') {
      // Moving is the last thing anybody does in a turn.
      const all = S.side[p].lanes.flatMap((lane) => lane.s.filter(Boolean));
      if (chance() < scatter) act(S, { do: 'move', steps: all.map(({ k }) => ({ k, at: Math.floor(chance() * 6) })) });
      else if (move.do === 'move') act(S, move);
      moved += move.do === 'move' ? 1 : 0;
      act(S, { do: 'end' });
      continue;
    }
    if (move.do === 'use' && move.k >= 100 && move.k < 200) {
      const { id } = S.side[p].lanes[(move.k - 100) % 3];
      used[id] = (used[id] || 0) + 1;
    }
    if (move.do === 'play' || move.do === 'event') used[deck[move.u] + p] = (used[deck[move.u] + p] || 0) + 1;
    act(S, move);
  }
  return { S, used, turns: S.turn, moves, moved };
}

const jobs = {
  // Every turn of every match, as the list of what both sides had, and who won.
  learn({ from, to, known }) {
    learn(Float64Array.from(known));
    const rows = [],
      drafts = [];
    for (let seed = from; seed < to; seed++) {
      const mine = [],
        { S } = match(seed, {
          random: 0.03,
          curious: 0.12,
          scatter: 0.4,
          notes(S) {
            const row = [S.now];
            weigh(S, S.now, (i, x) => row.push(i, x));
            weigh(S, 1 - S.now, (i, x) => row.push(i, -x));
            mine.push(row);
          }
        });
      if (S.win > 1) continue;
      for (const row of mine) {
        row[0] = row[0] === S.win ? 1 : 0;
        rows.push(row);
      }
      drafts.push([S.win === S.first ? 1 : 0, ...S.picks[S.first], ...S.picks[1 - S.first]]);
    }
    return { rows, drafts };
  },
  balance({ from, to, level }) {
    return Array.from({ length: to - from }, (_, i) => {
      const { S, used, turns, moves, moved } = match(from + i, { sides: level ? [level, level] : undefined });
      return { win: S.win, why: S.why, first: S.first, picks: S.picks, used, turns, moves, moved };
    });
  },
  rivals({ from, to, sides, known }) {
    let won = 0,
      played = 0,
      drawn = 0;
    const each = known?.map((w) => Float64Array.from(w));
    for (let seed = from; seed < to; seed++) {
      const swap = (seed >> 1) & 1,
        S = each ? duel(seed, sides, each, swap) : match(seed, { sides: swap ? [sides[1], sides[0]] : sides }).S;
      if (S.win > 1) drawn++;
      else won += S.win === swap ? 1 : 0;
      played++;
    }
    return { won, played, drawn };
  }
};
// Two different sets of opinions at the same table.
function duel(seed, sides, each, swap) {
  const S = newMatch({ seed, first: seed & 1, log: false });
  for (const p of [0, 1]) act(S, { do: 'pick', p, list: pickThree(S, p, 9, seed * 7 + p) });
  for (let i = 0; S.step !== 'over' && i < 3000; i++) {
    const p = S.ask ? S.ask.who : S.now;
    learn(each[p ^ swap]);
    act(S, decide(S, p, sides[p ^ swap], seed));
  }
  return S;
}

if (!isMainThread) parentPort.on('message', ({ id, name, args }) => parentPort.postMessage({ id, out: jobs[name](args) }));
else {
  const [, , mode = 'balance', count = '1000', ...rest] = process.argv,
    n = +count,
    hands = Math.max(1, Math.min(6, availableParallelism() - 3)),
    crew = Array.from({ length: hands }, () => new Worker(new URL(import.meta.url)));
  // Shares out matches from..from+n in small lots, so nobody waits for the slowest.
  const share = (name, n, args, from = 1) =>
    new Promise((done) => {
      const lot = Math.max(1, Math.ceil(n / hands / 6)),
        out = [];
      let next = from,
        busy = 0;
      const give = (worker) => {
        if (next >= from + n) return --busy || done(out);
        const to = Math.min(from + n, next + lot);
        worker.postMessage({ name, args: { ...args, from: next, to } });
        next = to;
      };
      for (const worker of crew) {
        worker.removeAllListeners('message');
        worker.on('message', ({ out: part }) => {
          out.push(part);
          give(worker);
        });
        busy++;
        give(worker);
      }
    });
  await { learn: study, balance, rivals }[mode]();
  for (const worker of crew) worker.terminate();

  // Weighs every feature by how much it goes with winning (logistic regression, a little shrinkage).
  function fit(rows, start, shrink = 0.0004, rounds = 14) {
    const w = Float64Array.from(start),
      g2 = new Float64Array(w.length).fill(1e-6);
    let r = 5;
    for (let round = 0; round < rounds; round++) {
      let loss = 0;
      for (let n = 0; n < rows.length; n++) {
        r = (r * 1664525 + 1013904223) >>> 0;
        const row = rows[r % rows.length];
        let v = w[0];
        for (let i = 1; i < row.length; i += 2) v += w[row[i]] * row[i + 1];
        const p = 1 / (1 + Math.exp(-v)),
          d = p - row[0];
        loss -= Math.log(Math.max(1e-9, row[0] ? p : 1 - p));
        const rate = 0.05 / (1 + round * 0.6);
        g2[0] += d * d;
        w[0] -= (rate * d) / Math.sqrt(g2[0]);
        for (let i = 1; i < row.length; i += 2) {
          const k = row[i];
          if (settled[k]) continue;
          const g = d * row[i + 1] + shrink * w[k];
          g2[k] += g * g;
          w[k] -= (rate * 6 * g) / Math.sqrt(g2[k]);
        }
      }
      if (round === rounds - 1) console.log('  loss ' + (loss / rows.length).toFixed(4) + ' over ' + rows.length + ' turns');
    }
    return w;
  }

  async function study() {
    let known = flatten(wits),
      drafts = [];
    const rounds = +(rest[0] || 3),
      born = known;
    for (let round = 1; round <= rounds; round++) {
      const t = Date.now(),
        parts = await share('learn', n, { known: Array.from(known) }, 1 + round * 100000),
        rows = parts.flatMap((x) => x.rows);
      drafts.push(...parts.flatMap((x) => x.drafts));
      const next = fit(rows, known),
        test = await share('rivals', 360, { sides: [quick, quick], known: [Array.from(next), Array.from(known)] }, 5000),
        won = test.reduce((a, x) => a + x.won, 0),
        played = test.reduce((a, x) => a + x.played - x.drawn, 0);
      console.log(
        'round ' + round + ': beats the round before ' + Math.round((100 * won) / played) + '% of the time, ' + Math.round((Date.now() - t) / 1000) + ' s'
      );
      if (won / played > 0.47) known = next;
    }
    const test = await share('rivals', 360, { sides: [quick, quick], known: [Array.from(known), Array.from(born)] }, 9000);
    console.log('against what it knew before: ' + Math.round((100 * test.reduce((a, x) => a + x.won, 0)) / test.reduce((a, x) => a + x.played - x.drawn, 0)) + '%');
    const all = { ...unflatten(known), taste: tastes(drafts) },
      line = (x) =>
        typeof x === 'number'
          ? String(x)
          : Array.isArray(x)
            ? '[' + x.join(', ') + ']'
            : '{\n    ' + Object.entries(x).map(([k, v]) => k + ':' + v).join(', ').replace(/(.{1,96})(?: |$)/g, '$1\n    ').replaceAll(':', ': ').trimEnd() + '\n  }',
      file = new URL('../assets/palace/meridian/wits.js', import.meta.url),
      head = readFileSync(file, 'utf8').split('export const')[0];
    writeFileSync(file, head + 'export const wits = {\n' + Object.entries(all).map(([k, v]) => '  ' + k + ': ' + line(v)).join(',\n') + '\n};\n');
  }

  // How much having each project from the start changes who wins.
  function tastes(drafts) {
    const w = Object.fromEntries(Object.keys(projects).map((id) => [id, 0]));
    let first = 0;
    for (let round = 0; round < 60; round++) {
      const g = Object.fromEntries(Object.keys(w).map((id) => [id, -0.5 * w[id]]));
      let g0 = 0;
      for (const [won, ...ids] of drafts) {
        const v = first + ids.reduce((a, id, i) => a + (i < 3 ? w[id] : -w[id]), 0),
          d = won - 1 / (1 + Math.exp(-v));
        g0 += d;
        ids.forEach((id, i) => (g[id] += i < 3 ? d : -d));
      }
      const step = 4 / drafts.length;
      first += step * g0;
      for (const id in w) w[id] += step * 6 * g[id];
    }
    return Object.fromEntries(Object.entries(w).map(([id, x]) => [id, Math.round(x * 100) / 100]));
  }

  async function balance() {
    const t = Date.now(),
      all = (await share('balance', n, { level: rest[0] ? levels[+rest[0]] : null })).flat(),
      done = all.filter((m) => m.win < 2),
      pct = (a, b) => (b ? Math.round((100 * a) / b) + '%' : '-'),
      mean = (f) => (all.reduce((a, m) => a + f(m), 0) / all.length).toFixed(1),
      ends = {};
    for (const m of all) ends[m.why] = (ends[m.why] || 0) + 1;
    console.log(all.length + ' matches in ' + Math.round((Date.now() - t) / 1000) + ' s, ' + mean((m) => m.turns) + ' turns, ' + mean((m) => m.moves) + ' moves, cards moved at the end of ' + mean((m) => (100 * m.moved) / m.turns) + '% of turns', ends);
    console.log('whoever goes first wins ' + pct(done.filter((m) => m.win === m.first).length, done.length));
    const rows = Object.keys(projects).map((id) => {
      const had = done.filter((m) => m.picks.some((x) => x.includes(id))),
        won = had.filter((m) => m.picks[m.win].includes(id)).length;
      return [won / had.length, id, had.length, had.reduce((a, m) => a + (m.used[id] || 0), 0) / had.length];
    });
    for (const [rate, id, had, uses] of rows.sort((a, b) => b[0] - a[0]))
      console.log(pct(rate, 1).padStart(4), id.padEnd(12), 'draws ' + projects[id].draw, 'used ' + uses.toFixed(1), 'of ' + had);
    const cards = [...Object.keys(cast), ...Object.keys(events)].map((id) => {
      let played = 0,
        won = 0;
      for (const m of done)
        for (const p of [0, 1]) {
          played += m.used[id + p] || 0;
          if (p === m.win) won += m.used[id + p] || 0;
        }
      return [won / played, id, played / all.length / card(id).copies];
    });
    console.log(cards.sort((a, b) => b[0] - a[0]).map(([rate, id, times]) => id + ' ' + pct(rate, 1) + ' ×' + times.toFixed(2)).join('  '));
  }

  async function rivals() {
    for (const [a, b] of [[1, 0], [2, 1], [2, 0]]) {
      const t = Date.now(),
        test = await share('rivals', n, { sides: [levels[a], levels[b]] }),
        won = test.reduce((s, x) => s + x.won, 0),
        played = test.reduce((s, x) => s + x.played - x.drawn, 0);
      console.log('rival ' + (a + 1) + ' beats rival ' + (b + 1) + ' ' + Math.round((100 * won) / played) + '% of ' + played + ', ' + Math.round((Date.now() - t) / 1000) + ' s');
    }
  }
}
