// Perform the scene right inside the actual print. Only a moving card pays
// for a live SVG. At rest the board, hand and book share the cached image.
import { edition } from './plates.js';

const active = new WeakMap();
const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const clean = (pic) => active.get(pic)?.stop();

export function impress(card, { duration = 1040, delay = 0, alternate = false, cue = 'power', requested = false } = {}) {
  if (!card?.dataset.plate || !card.animate || (!requested && reduced?.matches) || duration <= 0) return;
  const pic = card.querySelector('.m-pic');
  if (!pic) return;
  clean(pic);
  const { illustration, motion, alternate: second, cues } = edition(card.dataset.plate, Number(card.dataset.time === 'night'));
  const variant = cues[cue];
  const score = variant?.motion || (alternate && second ? second : motion);
  const template = document.createElement('template');
  template.innerHTML = variant ? illustration.replace('</svg>', variant.accent + '</svg>') : illustration;
  const live = template.content.firstElementChild;
  live.classList.add('m-live');
  live.dataset.cue = cue;
  live.setAttribute('preserveAspectRatio', card.dataset.kind === 'letter' && !card.classList.contains('m-whole') ? 'xMidYMid meet' : 'xMidYMid slice');
  const leaf = document.createElement('span');
  leaf.className = 'm-gleam';
  pic.append(live, leaf);
  const tracks = [];
  function stop() {
    for (const a of tracks) a.cancel();
    live.remove();
    leaf.remove();
    if (active.get(pic)?.stop === stop) active.delete(pic);
  }
  active.set(pic, { stop });
  const timing = { duration, delay, fill: 'both' };
  for (const node of live.querySelectorAll('[data-act]')) {
    const part = score[node.dataset.act];
    if (!part) continue;
    const [x, y, ...frames] = part;
    node.style.transformBox = 'view-box';
    node.style.transformOrigin = `${x}px ${y}px`;
    tracks.push(node.animate(frames, timing));
  }
  const sweep = leaf.animate([
    { transform: 'translateX(-84%)', opacity: 0 },
    { transform: 'translateX(-44%)', opacity: .28, offset: .26 },
    { transform: 'translateX(32%)', opacity: .45, offset: .55 },
    { transform: 'translateX(95%)', opacity: 0, offset: .82 },
    { transform: 'translateX(95%)', opacity: 0 }
  ], timing);
  tracks.push(sweep);
  // The pictures never gate a move, even after a fast-forward or dismissal.
  sweep.finished.then(stop, stop);
  return stop;
}

// The price/availability of an action can change partway through a beat.
// Carry the live ink across a reprint of the *same* face only. The outer
// card still handles its own movement, wounds and turn-over.
export function carry(old, next) {
  if (!old?.dataset.plate || old.dataset.plate !== next.dataset.plate || old.dataset.time !== next.dataset.time) return;
  const pic = old.querySelector('.m-pic');
  if (!active.has(pic)) return;
  const replacement = next.querySelector('.m-pic');
  pic.replaceWith(replacement);
  next.prepend(pic);
}

export function cut(root) {
  for (const node of root.querySelectorAll('.m-live')) clean(node.parentElement);
}
