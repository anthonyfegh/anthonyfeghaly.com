// The book, the table and the printable deck use this same catalogue.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cast, events, letters, projects } from '../assets/palace/meridian/cards.js';
import { colourways } from '../assets/palace/meridian/press/inks.js';
import { edition, index, serial } from '../assets/palace/meridian/press/plates.js';
import coast from '../assets/palace/meridian/press/coast.js';
import market from '../assets/palace/meridian/press/market.js';
import hill from '../assets/palace/meridian/press/hill.js';
import court from '../assets/palace/meridian/press/court.js';
import pilgrims from '../assets/palace/meridian/press/pilgrims.js';
import heavens from '../assets/palace/meridian/press/heavens.js';
import initials from '../assets/palace/meridian/press/letters.js';

test('One original plate and one pair of inks for every entry, in book order', () => {
  const projectsInPrint = [coast, market, hill].flatMap(Object.keys);
  const portraits = [court, pilgrims].flatMap(Object.keys);
  const names = Object.keys;
  const monograms = letters.map((_, i) => 'letter' + i);
  const sky = [...names(events), 'parade'];
  assert.deepEqual(projectsInPrint.sort(), names(projects).sort());
  assert.deepEqual(portraits.sort(), names(cast).sort());
  assert.deepEqual(names(heavens).sort(), sky.slice().sort());
  assert.deepEqual(names(initials).sort(), monograms.slice().sort());
  assert.deepEqual(index, [...names(projects), ...names(cast), ...sky, ...monograms]);
  assert.deepEqual(
    Object.values(colourways)
      .flatMap((ids) => ids.split(' '))
      .sort(),
    index.slice().sort()
  );
  assert.equal(new Set(index.map(serial)).size, index.length);
  assert.equal(serial(index[0]), '01');
  assert.equal(serial(index.at(-1)), String(index.length));
});

test('Every printed ability has its own performance, in both hours', () => {
  const pictures = new Set();
  for (const hour of [0, 1]) {
    const scenes = new Set();
    for (const id of index) {
      const print = edition(id, hour);
      const { illustration, src, palette, motion, alternate } = print;
      const desc = id + ' at ' + (hour ? 'night' : 'day');
      assert.equal(edition(id, hour), print, desc + ' was not cached');
      assert.equal(palette.night, Boolean(hour), desc);
      assert.equal(palette.name, edition(id, 0).palette.name, desc);
      assert.ok(!pictures.has(illustration), desc + ' repeats an illustration');
      pictures.add(illustration);
      assert.ok(src.startsWith('data:image/svg+xml;charset=utf-8,'), desc);
      assert.ok(decodeURIComponent(src.slice(src.indexOf(',') + 1)) === illustration, desc);
      assert.ok(!/NaN|Infinity|undefined|<script|<image|\shref=|url\(/.test(illustration), desc);
      const complete = new Set([...illustration.matchAll(/data-act="([^"]+)"/g)].map((m) => m[1]));
      const tracks = new Set();
      assert.equal(Boolean(alternate), (projects[id] || cast[id])?.does.length > 1, desc);
      const other = Object.values(print.cues);
      assert.equal(other.length, cast[id]?.traits?.length ?? 0, desc);
      assert.equal(print.readings.length, 1 + Number(Boolean(alternate)) + other.length, desc);
      for (const score of [motion, alternate, ...other.map((part) => part.motion)].filter(Boolean)) {
        const key = JSON.stringify(score);
        assert.ok(!scenes.has(key), desc + ' repeats an animation');
        scenes.add(key);
        assert.ok(Object.keys(score).length >= 3, desc);
        for (const [role, [x, y, ...frames]] of Object.entries(score)) {
          if (role === 'accent') {
            assert.match(other.find((part) => part.motion === score).accent, /data-act="accent"/);
          } else tracks.add(role);
          const label = desc + ', ' + role;
          assert.ok(Number.isFinite(x) && Number.isFinite(y), label);
          assert.ok(frames.length >= 2, label);
          let t = 0;
          for (const { offset, opacity, transform } of frames) {
            if (offset != null) {
              assert.ok(offset >= t && offset <= 1, label);
              t = offset;
            }
            if (opacity != null) assert.ok(opacity >= 0 && opacity <= 1, label);
            if (transform) assert.doesNotMatch(transform, /NaN|undefined|Infinity/, label);
          }
        }
      }
      assert.deepEqual(tracks, complete, desc + ' has a missing or unused motion group');
    }
  }
});
