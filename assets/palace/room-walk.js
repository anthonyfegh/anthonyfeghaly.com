import { oliFilm } from './oli-film.js';

// A native scroll surface gives the walk the same wheel, keyboard and touch
// behaviour as a page. Its normalized offset is also the still-mode film time.
export function roomWalk(root, move, showFrame) {
  const track = document.createElement('div'),
    hint = document.createElement('p');
  track.className = 'walk-track';
  track.tabIndex = 0;
  track.setAttribute('role', 'region');
  const overlay = document.createElement('div'), spacer = document.createElement('div');
  overlay.className = 'walk-overlay';
  overlay.append(root.querySelector('.room-marks'));
  spacer.className = 'walk-length';
  track.append(overlay, spacer);
  hint.className = 'walk-hint';
  hint.setAttribute('aria-hidden', 'true');
  for (const text of ['Scroll to walk', 'Swipe to walk']) {
    const label = document.createElement('span');
    label.textContent = text;
    hint.append(label);
  }
  track.hidden = hint.hidden = true;
  root.append(track, hint);
  const portrait = matchMedia('(max-aspect-ratio: 6/5)');
  let room, position = 0,
    film = null, greeting = null,
    load = null,
    localFilm = null;
  const range = () => track.scrollHeight - track.clientHeight;
  function seek() {
    if (!film || !Number.isFinite(film.duration) || film.seeking) return;
    const time = position * Math.max(0, film.duration - 1 / 30);
    if (Math.abs(film.currentTime - time) > 0.005) film.currentTime = time;
  }
  function releaseSource() {
    load?.abort();
    load = null;
    if (localFilm) URL.revokeObjectURL(localFilm);
    localFilm = null;
  }
  async function source() {
    if (!film) return;
    releaseSource();
    film.hidden = true;
    const url = room === 'patio'
      ? (portrait.matches ? '/assets/palace/footpath-portrait.mp4' : '/assets/palace/footpath.mp4')
      : (portrait.matches ? '/assets/palace/walk-portrait.mp4' : '/assets/palace/walk.mp4');
    if (url.startsWith('data:')) {
      film.src = url;
      return;
    }
    // A fully loaded HTTP movie can still have a zero seekable range on a
    // static server without byte-range support. A local blob is seekable.
    const request = new AbortController();
    load = request;
    try {
      const response = await fetch(url, { signal: request.signal });
      if (!response.ok) throw new Error('Walk film unavailable');
      const bytes = await response.blob();
      if (request.signal.aborted) return;
      localFilm = URL.createObjectURL(bytes);
      film.src = localFilm;
    } catch {
      if (!request.signal.aborted) film.src = url;
    }
  }
  portrait.addEventListener('change', source);
  track.addEventListener(
    'scroll',
    () => {
      if (track.hidden || !range()) return;
      position = Math.min(1, Math.max(0, track.scrollTop / range()));
      if (position > 0.008) hint.hidden = true;
      move(position);
      seek();
    },
    { passive: true }
  );
  function hide() {
    track.hidden = hint.hidden = true;
    greeting?.remove();
    greeting = null;
    if (film) {
      releaseSource();
      film.onloadeddata = film.onseeked = film.onloadedmetadata = null;
      film.removeAttribute('src');
      film.load();
      film.remove();
      film = null;
    }
  }
  return {
    focus() { track.focus({preventScroll:true}); },
    get active() {
      return !track.hidden;
    },
    get position() {
      return position;
    },
    get film() {
      return film;
    },
    overlay(ctx, x, y, w, h) { greeting?.capture(ctx, x, y, w, h); },
    hide,
    show(value, still, key) {
      room = key;
      const place = key === 'patio' ? 'along the garden path' : 'through the entrance hall';
      track.setAttribute('aria-label', 'Walk ' + place + '. Scroll down to move forward or up to retrace your steps.');
      position = Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
      track.hidden = false;
      track.scrollTop = position * range();
      hint.hidden = position > 0.008;
      if (still && !film) {
        film = document.createElement('video');
        film.className = 'walk-film';
        film.setAttribute('aria-hidden', 'true');
        film.playsInline = film.muted = true;
        film.preload = 'auto';
        film.onloadedmetadata = seek;
        // A restored seek can complete before loadeddata. Both events must
        // position the buttons for the frame that is actually on screen.
        film.onloadeddata = film.onseeked = () => {
          if (!film) return;
          film.hidden = false;
          if (room === 'patio') {
            const progress = film.currentTime / Math.max(.001, film.duration - 1 / 30);
            showFrame(progress);
            greeting?.frame(progress, film.videoWidth, film.videoHeight);
          }
          seek();
        };
        film.hidden = true;
        track.before(film);
        if (room === 'patio') { greeting = oliFilm(track); showFrame(0); }
        source();
      }
      seek();
      if (document.activeElement === root || document.activeElement === document.body) {
        track.focus({ preventScroll: true });
      }
    }
  };
}
