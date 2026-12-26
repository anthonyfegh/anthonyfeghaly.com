// The town still uses its painted panoramas. A card is now a two-hour
// print, with the same strokes for its still and animated states.
import { edition } from './press/plates.js';

export const times = ['day', 'night'];
export const file = (name) => `/assets/palace/meridian/art/${name}.webp`;
export const picture = (id, p) => edition(id, p).src;

const asked = [new Map(), new Map()];
export function fetchArt(id, p) {
  const cache = asked[p];
  if (!cache.has(id)) {
    const im = new Image();
    im.src = picture(id, p);
    cache.set(id, im.decode ? im.decode().catch(() => {}) : new Promise((done) => (im.onload = im.onerror = done)));
  }
  return cache.get(id);
}
