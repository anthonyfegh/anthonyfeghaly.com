// Plate numbers follow the order in the card book, including the Parade and
// the fourteen letter pieces. Nothing here knows which cards are in a hand.
import { projects, cast, events, letters } from '../cards.js';
import { inks } from './inks.js';
import { cues } from './traits.js';
import coast from './coast.js';
import market from './market.js';
import hill from './hill.js';
import court from './court.js';
import pilgrims from './pilgrims.js';
import heavens from './heavens.js';
import initials from './letters.js';

export const index = [...Object.keys(projects), ...Object.keys(cast), ...Object.keys(events), 'parade', ...letters.map((_, i) => 'letter' + i)];
export const serial = (id) => String(index.indexOf(id) + 1).padStart(2, '0');
const plates = { ...coast, ...market, ...hill, ...court, ...pilgrims, ...heavens, ...initials };
const editions = [new Map(), new Map()];

// The table deals a single cached image per face. Only the plate being
// performed needs its live paths. It uses the very same drawing as the print.
export function edition(id, p) {
  const cache = editions[p];
  if (!cache.has(id)) {
    const palette = inks(id, p);
    const { art, motion, alternate } = plates[id](palette);
    const illustration = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="400" height="400" fill="${palette.sky}"/>${art}</svg>`;
    const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(illustration);
    // The reader can replay a specific line, in the same order as linesOf().
    // A passive project has one ongoing rule and no activated ability.
    const gestures = cues(id, palette, motion);
    const readings = [{ cue: 'power' }];
    if (alternate) readings.push({ cue: 'power', alternate: true });
    for (const t of cast[id]?.traits || []) {
      const cue = t.when === 'arrive' ? 'arrive' : 'trait';
      if (gestures[cue]) readings.push({ cue });
    }
    cache.set(id, { illustration, motion, alternate, cues: gestures, readings, src, palette });
  }
  return cache.get(id);
}
