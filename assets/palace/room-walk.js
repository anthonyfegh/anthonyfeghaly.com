import { houseRooms, isHouseRoom } from './house-rooms.js';
import { oliCameraLock } from './oli-camera.js';
import { greetingGate, patioArrival, patioWalkLastFrame } from './garden-path.js';
import { walkIndex } from './walk-index.js';
import { oliFilm } from './oli-film.js';

// Saved views, review pins and film frames use positions on the original camera path.
export function entryPosition(room, saved) {
  const start = room === 'patio' ? patioArrival : 0;
  return Number.isFinite(saved) ? Math.min(1, Math.max(start, saved)) : start;
}

// Inside, leave a little native scroll travel behind the entry point. Backing
// across it works with the same wheel, keyboard and touch gestures as walking.
const roomSill = 64;
export function positionAtScroll(room, track) {
  const start = entryPosition(room);
  const distance = track.scrollTop - (isHouseRoom(room) ? roomSill : 0);
  const fraction = Math.min(1, Math.max(0, distance / Math.max(1, track.querySelector('.walk-length').offsetHeight)));
  return start + fraction * (1 - start);
}

// Native scroll zero always corresponds to the first reachable camera position.
export function roomWalk(root, move, showFrame, playLive, stopLive, navigate, reached, movePorch, snapshot, stepOutside) {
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
  let porch = 0, decodedApproach = null;
  const index = walkIndex(track, spacer, navigate, reached, value => {
    porch = value;
    movePorch(value);
    seek();
  }, (ctx, w, h) => {
    // On a restored walk or a fast swipe, wait for an actual patio frame.
    if (root.classList.contains('still') && !film?.error &&
        (!film || film.hidden || film.seeking || film.readyState < 2 || filmFrame() < patioWalkLastFrame)) return false;
    return snapshot(ctx, w, h);
  }, () => film?.error ? null : decodedApproach);
  const portrait = matchMedia('(max-aspect-ratio: 6/5)');
  let room, position = 0,
    film = null, greeting = null,
    load = null,
    localFilm = null;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const guard = oliCameraLock(root);
  track.addEventListener('keydown', event => {
    if (!motion.matches || event.target !== track || (event.key !== 'Home' && event.key !== 'End')) return;
    // Some browsers animate these jumps even with reduced motion, and keep
    // seeking the old end if the viewport rotates during the jump.
    event.preventDefault();
    track.scrollTo({ top: event.key === 'Home' ? 0 : track.scrollHeight, behavior: 'instant' });
  });
  const seenKey = 'palace.oliEntrance.seen';
  let seenOnPage = false, placedTop = null;
  function hasSeenOli() {
    if (seenOnPage) return true;
    try { return sessionStorage.getItem(seenKey) === '1'; }
    catch { return false; }
  }
  function markOliSeen() {
    seenOnPage = true;
    try { sessionStorage.setItem(seenKey, '1'); }
    catch { /* The in-memory flag covers this page when storage is disabled. */ }
  }
  function placeTrack(offset = 0) {
    const start = entryPosition(room);
    if (offset > 0) index.scrollToOffset(offset);
    else track.scrollTop = (isHouseRoom(room) ? roomSill : 0) + Math.round((position - start) / (1 - start) * range());
    placedTop = track.scrollTop;
  }
  function unlock() {
    if (guard.open) guard.close();
    delete root.dataset.followingOli;
  }
  function cancelGreeting() {
    if (!guard.open) return;
    if (greeting) greeting.stop();
    else stopLive();
    unlock();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelGreeting(); });
  motion.addEventListener('change', () => { if (motion.matches) cancelGreeting(); });
  const range = () => spacer.offsetHeight;
  // Both walk films run at 30 fps. Seek inside the intended frame so browser
  // timestamp rounding can't land one frame behind the opening poster.
  const fps = 30;
  const lastFrame = () => Math.max(1, Math.round(film.duration * fps) - 1);
  const filmFrame = () => Math.min(lastFrame(), Math.floor(film.currentTime * fps));
  function seek() {
    if (!film || !Number.isFinite(film.duration) || film.seeking) return;
    const last = lastFrame();
    const endOfWalk = room === 'patio' ? Math.min(last, patioWalkLastFrame) : last;
    const target = Math.round(position * endOfWalk + porch * (last - endOfWalk));
    if (filmFrame() !== target) film.currentTime = (target + .5) / fps;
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
    decodedApproach = null;
    film.hidden = true;
    const films = {
      patio: ['/assets/palace/footpath.mp4', '/assets/palace/footpath-portrait.mp4'],
      bedroom: ['/assets/palace/walk.mp4', '/assets/palace/walk-portrait.mp4'],
      skills: ['/assets/palace/skills.mp4', '/assets/palace/skills-portrait.mp4'],
      projects: ['/assets/palace/projects.mp4', '/assets/palace/projects-portrait.mp4']
    };
    const url = films[room][portrait.matches ? 1 : 0];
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
      // Restoring history and pinning the take move the native scroll surface
      // too. Neither counts as a visitor crossing the gate.
      if (track.scrollTop === placedTop) return;
      placedTop = null;
      if (guard.open) {
        placeTrack();
        return;
      }
      if (isHouseRoom(room)) {
        const backingOut = Math.max(0, 1 - track.scrollTop / roomSill);
        root.style.setProperty('--sill-crossing', backingOut);
        if (backingOut >= 1) {
          stepOutside();
          return;
        }
      }
      const next = positionAtScroll(room, track);
      const crossing = room === 'patio' && position < greetingGate && next >= greetingGate;
      const play = crossing && !hasSeenOli() && !motion.matches && !document.hidden &&
        !document.querySelector('dialog[open], .mode-curtain');
      const previous = position;
      position = play ? greetingGate : next;
      if (Math.abs(position - entryPosition(room)) > .008) hint.hidden = true;
      if (position !== previous) { move(position); seek(); }
      if (play) {
        root.dataset.followingOli = '';
        placeTrack();
        guard.showModal();
        if (greeting) greeting.play(unlock, markOliSeen);
        else if (!playLive(unlock, markOliSeen)) unlock();
      }
      index.update();
    },
    { passive: true }
  );
  function hide() {
    cancelGreeting();
    index.hide();
    root.style.removeProperty('--sill-crossing');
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
    decodedApproach = null;
  }
  return {
    index,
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
    hide,
    show(value, still, key, offset = 0) {
      if (guard.open) return;
      room = key;
      const place = isHouseRoom(key) ? 'into ' + houseRooms[key].title : key === 'patio' ? 'along the garden path' : 'through the entrance hall';
      track.setAttribute('aria-label', 'Walk ' + place + '. Scroll down to move forward or up to retrace your steps.');
      position = entryPosition(room, value);
      track.style.setProperty('--walk-span', isHouseRoom(key) ? .36 : 1 - entryPosition(room));
      spacer.style.marginTop = isHouseRoom(key) ? roomSill + 'px' : '';
      track.hidden = false;
      if (key === 'patio') index.show(offset);
      else index.hide();
      placeTrack(key === 'patio' ? offset : 0);
      index.update();
      hint.hidden = Math.abs(position - entryPosition(room)) > .008;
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
          if (!film || film.seeking) return;
          if (room === 'patio') {
            // Present this frame before issuing another seek. A continuous
            // swipe can otherwise keep the dissolve waiting for the decoder.
            const walked = filmFrame() - patioWalkLastFrame;
            decodedApproach = Math.max(0, walked) / Math.max(1, lastFrame() - patioWalkLastFrame);
            if (walked >= 0) film.hidden = false;
            index.update(true);
          }
          seek();
          if (film.seeking) return;
          film.hidden = false;
          if (room === 'patio') {
            showFrame(Math.min(1, filmFrame() / patioWalkLastFrame));
          } else if (isHouseRoom(room)) showFrame(filmFrame() / lastFrame());
        };
        film.hidden = true;
        track.before(film);
        if (room === 'patio' && !hasSeenOli()) greeting = oliFilm(track, portrait);
        if (room !== 'bedroom') showFrame(entryPosition(room));
        source();
      }
      seek();
      if (document.activeElement === root || document.activeElement === document.body) {
        track.focus({ preventScroll: true });
      }
    }
  };
}
