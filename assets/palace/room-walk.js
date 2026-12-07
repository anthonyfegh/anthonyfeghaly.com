import { isHouseRoom } from './house-rooms.js';
import { oliCameraLock } from './oli-camera.js';
import { greetingGate, patioArrival, patioWalkLastFrame } from './garden-path.js';
import { withinReach } from './item-reach.js';
import { tabletFace, tabletStop, walkPose } from './interior.js';
import { wallTablet } from './wall-tablet.js';
import { oliFilm } from './oli-film.js';
import { filmedGateTurn } from './gate-turn.js';

const clamp = (t) => Math.max(0, Math.min(1, t));
const ease = (t) => t * t * (3 - 2 * t);
const hallLength = 3400,
  roomWalkLength = 4800;
export function entryPosition(room, saved) {
  const start = room === 'patio' ? patioArrival : 0;
  return Number.isFinite(saved) ? Math.min(1, Math.max(start, saved)) : start;
}
export function positionAtScroll(room, track, top = track.scrollTop) {
  const start = entryPosition(room),
    garden = track.querySelector('.walk-length').offsetHeight;
  const entrance = garden + track.clientHeight + track.querySelector('.porch-approach').offsetHeight;
  if (room === 'bedroom') return clamp((top - entrance) / hallLength);
  if (isHouseRoom(room)) return clamp((top - entrance - hallLength) / roomWalkLength);
  return start + clamp(top / Math.max(1, garden)) * (1 - start);
}

const movies = {
  patio: ['/assets/palace/footpath.mp4', '/assets/palace/footpath-portrait.mp4'],
  'hall-neutral': ['/assets/palace/hall-neutral.mp4', '/assets/palace/hall-neutral-portrait.mp4'],
  'hall-projects': ['/assets/palace/hall-projects.mp4', '/assets/palace/hall-projects-portrait.mp4'],
  'hall-skills': ['/assets/palace/hall-skills.mp4', '/assets/palace/hall-skills-portrait.mp4'],
  skills: ['/assets/palace/skills.mp4', '/assets/palace/skills-portrait.mp4'],
  projects: ['/assets/palace/projects.mp4', '/assets/palace/projects-portrait.mp4']
};

export function roomWalk(
  root,
  {
    move,
    showFrame,
    playLive,
    stopLive,
    changeScene,
    changed,
    save,
    settled: onStop,
    movePorch,
    destination,
    lens,
    navigate
  }
) {
  const track = document.createElement('div');
  track.className = 'walk-track';
  track.tabIndex = 0;
  track.setAttribute('role', 'region');
  const overlay = document.createElement('div'),
    spacer = document.createElement('div');
  const approach = document.createElement('div'),
    tail = document.createElement('div');
  tail.className = 'walk-tail';
  overlay.className = 'walk-overlay';
  const marks = root.querySelector('.room-marks');
  const free = () => root.hasAttribute('data-free-walk') && !still;
  const hint = document.createElement('span');
  hint.className = 'walk-hint';
  hint.textContent = 'Drag to look around · Click the ground to walk';
  overlay.append(hint);
  overlay.append(marks);
  spacer.className = 'walk-length';
  approach.className = 'porch-approach';

  track.append(overlay, spacer, approach, tail);
  track.hidden = true;
  root.append(track);
  let selected = null;
  function limitWalk() {
    // The overlay contributes one screen before the spacer. A selected door
    // releases the rest of the walk only after the tablet has zoomed out.
    tail.style.height = 'calc(100cqh + ' + (selected ? hallLength + roomWalkLength : hallLength * tabletStop) + 'px)';
  }
  function select(key, animate = false) {
    selected = isHouseRoom(key) ? key : null;
    destination(selected, animate);
    limitWalk();
  }
  const tablet = wallTablet(root, overlay, {
    choose(key) {
      select(key, true);
      useFilm('bedroom', true);
      if (!free()) paint(paintedTop, true);
      save();
    },
    navigate,
    pauseWalk() {
      stopDoorTurn?.();
      // A click can interrupt a smooth walk or a browser Back restoration.
      // Anchor both the native scroll surface and its history at the visible pose.
      cancelAnimationFrame(raf);
      raf = lastTime = 0;
      place(paintedTop);
      saveOnStop = false;
      onStop();
    },
    lens(scale, x, y) {
      if (film) film.style.transform = scale === 1 ? '' : 'matrix(' + [scale, 0, 0, scale, x, y] + ')';
      lens(scale, x, y);
    },
    focusWalk() {
      track.focus({ preventScroll: true });
      update();
    }
  });
  const guard = oliCameraLock(root);
  const motion = matchMedia('(prefers-reduced-motion: reduce)'),
    portrait = matchMedia('(max-aspect-ratio: 6/5)');
  let room,
    position = 0,
    offset = 0,
    porch = 0,
    stage = '',
    still = false,
    film,
    coverFilm,
    greeting;
  let paintedTop = 0,
    raf = 0,
    lastTime = 0,
    size = 0,
    placedTop = null;
  let seenOnPage = false,
    saveOnStop = false;
  let restoreTablet = false;
  function hasSeenOli() {
    try {
      return seenOnPage || sessionStorage.getItem('palace.oliEntrance.seen') === '1';
    } catch {
      return seenOnPage;
    }
  }
  function markOliSeen() {
    seenOnPage = true;
    try {
      sessionStorage.setItem('palace.oliEntrance.seen', '1');
    } catch {
      /* Per-page fallback. */
    }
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
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelGreeting();
  });

  // Keep the porch and selected interior decoded across a reversal. Each
  // orientation has its own source; all blob URLs are released on leaving the walk.
  const films = new Map();
  let stopDoorTurn;
  function clearFilms() {
    stopDoorTurn?.();
    stopDoorTurn = null;
    for (const { video, request, blob } of films.values()) {
      request.abort();
      video.onloadeddata = video.onseeked = video.onloadedmetadata = null;
      video.removeAttribute('src');
      video.load();
      video.remove();
      if (blob) URL.revokeObjectURL(blob);
    }
    films.clear();
    film = coverFilm = null;
  }
  function useFilm(key, animate = false) {
    if (!still) return;
    stopDoorTurn?.();
    const filmKey = key === 'bedroom' ? 'hall-' + (selected || 'neutral') : key;
    let record = films.get(filmKey);
    if (!record) {
      const video = document.createElement('video'),
        request = new AbortController();
      record = { video, request };
      films.set(filmKey, record);
      video.className = 'walk-film';
      video.setAttribute('aria-hidden', 'true');
      video.playsInline = video.muted = true;
      video.preload = 'auto';
      video.onloadedmetadata = () => {
        if (video === film) seek();
      };
      video.onloadeddata = video.onseeked = () => {
        if (video !== film || video.seeking || track.hidden) return;
        seek();
      };
      const url = movies[filmKey][portrait.matches ? 1 : 0];
      if (url.startsWith('data:')) video.src = url;
      else
        fetch(url, { signal: request.signal })
          .then((response) => {
            if (!response.ok) throw Error('Walk film unavailable');
            return response.blob();
          })
          .then((bytes) => {
            if (!request.signal.aborted) video.src = record.blob = URL.createObjectURL(bytes);
          })
          .catch(() => {
            if (!request.signal.aborted) video.src = url;
          });
    }
    if (film === record.video && film.isConnected) {
      seek();
      return;
    }
    // Keep the last decoded frame until the replacement reaches the same spot.
    // This matters when the door changes on a slow connection.
    if (film && !film.hidden) {
      if (coverFilm && coverFilm !== film) coverFilm.remove();
      coverFilm = film;
    } else film?.remove();
    film = record.video;
    film.toggleAttribute('data-turn', animate && !motion.matches);
    if (film === coverFilm) coverFilm = null;
    film.dataset.destination = selected || 'neutral';
    film.dataset.scene = key;
    film.hidden = !film.isConnected;

    root.insertBefore(film, root.querySelector('.oli-film') || track);
    showFrame(null, key);
    seek();
  }
  function seek() {
    if (!film || film.seeking || !Number.isFinite(film.duration)) return;
    const last = Math.max(1, Math.round(film.duration * 30) - 1);
    const end = room === 'patio' ? Math.min(last, patioWalkLastFrame) : last;
    const range = room === 'bedroom' && !selected ? tabletStop : 1;
    const target = Math.min(last, Math.round((position / range) * end + porch * (last - end)));
    const actual = Math.min(last, Math.floor(film.currentTime * 30));
    if (actual !== target) film.currentTime = (target + 0.5) / 30;
    else if (film.readyState >= 2) {
      film.hidden = false;
      if (coverFilm?.dataset.scene === 'bedroom' && coverFilm.readyState >= 2 && film.hasAttribute('data-turn')) {
        stopDoorTurn = filmedGateTurn(root, coverFilm, film, position);
      }
      film.removeAttribute('data-turn');
      coverFilm?.remove();
      coverFilm = null;
      const approach = actual > end ? (actual - end) / (last - end) : 0;
      showFrame(Math.min(1, actual / end) * range, room, approach);
      if (room === 'bedroom') {
        tablet.place((actual / end) * range, film, true);
        if (restoreTablet && tablet.openSelected()) restoreTablet = false;
      }
    }
  }
  portrait.addEventListener('change', () => {
    clearFilms();
    if (still && !track.hidden) useFilm(room);
  });
  // History may contain a tablet viewpoint from another screen size.
  function tabletPosition(saved) {
    if (!Number.isFinite(saved) || saved < 0 || saved > tabletStop) return tabletStop;
    const aspect = still ? (portrait.matches ? 420 / 880 : 1.6) : root.clientWidth / root.clientHeight;
    return withinReach(walkPose(saved, aspect).eye, tabletFace) ? saved : tabletStop;
  }
  const gardenLength = () => spacer.offsetHeight;
  const porchLength = () => track.clientHeight + approach.offsetHeight;
  function hallStart() {
    return gardenLength() + porchLength();
  }
  function topForRoom(key, value) {
    if (isHouseRoom(key)) return hallStart() + hallLength + value * roomWalkLength;
    if (key === 'bedroom') return hallStart() + value * hallLength;
    const start = entryPosition(key);
    return ((value - start) / (1 - start)) * gardenLength();
  }
  function savedTop(key, value, porchProgress) {
    return key === 'patio' && porchProgress > 0
      ? gardenLength() + Math.min(1, porchProgress) * porchLength()
      : topForRoom(key, entryPosition(key, value));
  }
  function place(top) {
    track.scrollTo({ top, behavior: 'instant' });
    paintedTop = placedTop = track.scrollTop;
  }
  function paint(top, restoring = false) {
    const height = track.clientHeight;
    if (!height || track.hidden) return;
    const distance = top - gardenLength(),
      hallDistance = top - hallStart();
    const key = hallDistance < 0 ? 'patio' : selected && hallDistance >= hallLength ? selected : 'bedroom';
    offset = key === 'patio' ? clamp(distance / porchLength()) : 0;
    const next = positionAtScroll(key, track, top),
      nextPorch = key === 'patio' ? ease(offset) : 0;
    const switching = room !== key;
    if (switching) {
      room = key;
      position = next;
      porch = nextPorch;
      changeScene(key, next);
      useFilm(key);
    } else if (position !== next) {
      stopDoorTurn?.();
      position = next;
      move(next);
    }
    if (key === 'patio') movePorch(nextPorch);
    porch = nextPorch;
    if (key !== 'bedroom') tablet.place(null);
    else if (!still) tablet.place(next, null, false);
    seek();
    marks.inert = key === 'bedroom';
    if (key !== stage || switching || restoring) {
      stage = key;
      track.setAttribute(
        'aria-label',
        key === 'bedroom'
          ? 'Entrance hall. Use the wall tablet to choose a room.'
          : 'Walk ' +
              (key === 'patio' ? 'along the garden path' : 'through the ' + key + ' room') +
              '. Scroll up to retrace your steps.'
      );
      changed(stage, restoring);
    }
    if (!still && restoreTablet && key === 'bedroom' && Math.abs(top - track.scrollTop) < 1 && tablet.openSelected()) {
      restoreTablet = false;
    }
  }
  function enterFree(key, value, preserve = false, saved) {
    tablet.reset();
    room = stage = key;
    position = entryPosition(key, value);
    offset = porch = 0;
    marks.inert = key === 'bedroom';
    changeScene(key, position, preserve, saved);
    track.setAttribute('aria-label', 'Explore the ' + key + '. Drag to look around. Click the ground to walk.');
    changed(key, false);
  }
  function greetHere() {
    if (!free() || guard.open || hasSeenOli() || motion.matches || document.hidden) return;
    if (playLive(unlock, markOliSeen)) {
      root.dataset.followingOli = '';
      guard.showModal();
    }
  }
  function frame(time) {
    raf = 0;
    if (free() || track.hidden || guard.open || tablet.busy) return;
    const target = track.scrollTop,
      dt = lastTime ? time - lastTime : 16;
    lastTime = time;
    const nearDoor = Math.max(target, paintedTop) >= gardenLength();
    paintedTop = nearDoor && !motion.matches ? target + (paintedTop - target) * Math.exp(-dt / 48) : target;
    if (Math.abs(target - paintedTop) < 0.6) paintedTop = target;
    paint(paintedTop);
    if (paintedTop !== target) raf = requestAnimationFrame(frame);
    else {
      lastTime = 0;
      if (saveOnStop) {
        saveOnStop = false;
        onStop();
      }
    }
  }
  function update() {
    if (!raf) raf = requestAnimationFrame(frame);
  }
  track.addEventListener(
    'scroll',
    () => {
      if (free() || track.hidden || track.scrollTop === placedTop) return;
      placedTop = null;
      if (tablet.busy) {
        place(paintedTop);
        return;
      }
      if (guard.open) {
        place(topForRoom('patio', greetingGate));
        return;
      }
      if (
        room === 'patio' &&
        position < greetingGate &&
        positionAtScroll(room, track) >= greetingGate &&
        !hasSeenOli() &&
        !motion.matches &&
        !document.hidden &&
        !document.querySelector('dialog[open], .mode-curtain')
      ) {
        place(topForRoom('patio', greetingGate));
        paint(paintedTop);
        move(greetingGate);
        root.dataset.followingOli = '';
        guard.showModal();
        if (greeting) greeting.play(unlock, markOliSeen);
        else if (!playLive(unlock, markOliSeen)) unlock();
        return;
      }
      update();
    },
    { passive: true }
  );
  track.addEventListener('scrollend', () => {
    if (!free() && !track.hidden) {
      if (raf) saveOnStop = true;
      else onStop();
    }
  });
  track.addEventListener('keydown', (event) => {
    if (free() || !motion.matches || event.target !== track || !['Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    track.scrollTo({ top: event.key === 'Home' ? 0 : track.scrollHeight, behavior: 'instant' });
  });
  motion.addEventListener('change', () => {
    if (motion.matches) {
      cancelGreeting();
      stopDoorTurn?.();
    }
    if (!track.hidden) update();
  });
  new ResizeObserver(() => {
    if (free() || track.hidden || !track.clientHeight) return;
    if (size && size !== track.clientHeight) {
      const top = savedTop(room, position, offset);
      place(top);
    }
    size = track.clientHeight;
    paint(paintedTop, true);
  }).observe(track);
  return {
    tablet, enterFree, greetHere,
    placeGlass(camera, faceTablet) {
      tablet.placeCamera(camera);
      if (restoreTablet) {
        if (tablet.openSelected()) restoreTablet = false;
        else faceTablet();
      }
    },
    get selected() {
      return selected;
    },
    get atHall() {
      return this.active && room === 'bedroom';
    },
    get offset() {
      return offset;
    },
    get position() {
      return position;
    },
    get active() {
      return !track.hidden;
    },
    get film() {
      return film;
    },
    focus() {
      track.focus({ preventScroll: true });
    },
    restore(state) {
      tablet.reset();
      restoreTablet = Boolean(state.tabletFocus);
      const key = state.walkIndex ? 'bedroom' : state.palaceRoom || 'patio';
      const lastSelection = selected;
      select(isHouseRoom(key) ? key : state.selectedRoom);
      if (free()) {
        enterFree(key, restoreTablet ? tabletStop : state.palaceWalk, false, state.freePose);
        onStop();
        return;
      }
      if (room === 'bedroom' && selected !== lastSelection) useFilm(room);
      track.focus({ preventScroll: true });
      const target = savedTop(
        key,
        restoreTablet ? tabletPosition(state.palaceWalk) : state.walkIndex && state.palaceRoom !== 'bedroom' ? tabletStop : state.palaceWalk,
        state.patioScroll
      );
      track.scrollTo({ top: target, behavior: 'instant' });
      placedTop = track.scrollTop;
      saveOnStop = true;
      update();
    },
    goTo(key, value) {
      if (free()) return enterFree(key, value);
      tablet.reset();
      track.focus({ preventScroll: true });
      track.scrollTo({ top: topForRoom(key, value), behavior: motion.matches ? 'instant' : 'smooth' });
    },
    hide() {
      cancelGreeting();
      cancelAnimationFrame(raf);
      raf = lastTime = 0;
      saveOnStop = false;
      track.hidden = true;
      tablet.reset();
      marks.inert = false;

      clearFilms();
      greeting?.remove();
      greeting = null;
      stage = '';
      restoreTablet = false;
    },
    show(value, useStill, key, savedOffset = 0, savedSelection, focused = false) {
      still = useStill;
      room = key;
      restoreTablet = key === 'bedroom' && focused;
      select(isHouseRoom(key) ? key : savedSelection);
      position = restoreTablet ? tabletPosition(value) : entryPosition(key, value);
      porch = 0;
      track.style.setProperty('--walk-span', 1 - entryPosition('patio'));

      track.hidden = false;
      size = track.clientHeight;
      place(savedTop(key, position, savedOffset));
      if (still) {
        useFilm(key);
        if (!greeting && !hasSeenOli()) greeting = oliFilm(track, portrait);
      }
      if (free()) {
        stage = key;
        marks.inert = key === 'bedroom';
        track.setAttribute('aria-label', 'Drag to look around. Click the ground to walk.');
        changed(key, true);
      } else paint(paintedTop, true);
      if (document.activeElement === root || document.activeElement === document.body)
        track.focus({ preventScroll: true });
    }
  };
}
