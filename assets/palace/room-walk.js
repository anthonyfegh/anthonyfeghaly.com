import { isHouseRoom } from './house-rooms.js';
import { oliCameraLock } from './oli-camera.js';
import { greetingGate, patioArrival, patioWalkLastFrame, patioDissolveProgress } from './garden-path.js';
import { walkIndex, selectorStop, roomRevealStart, roomRevealEnd, roomWalkLength, porchScreens } from './walk-index.js';
import { oliFilm } from './oli-film.js';

const clamp = t => Math.max(0, Math.min(1, t));
const ease = t => t * t * (3 - 2 * t);
export function entryPosition(room, saved) {
  const start = room === 'patio' ? patioArrival : 0;
  return Number.isFinite(saved) ? Math.min(1, Math.max(start, saved)) : start;
}
export function positionAtScroll(room, track, top = track.scrollTop) {
  const start = entryPosition(room), garden = track.querySelector('.walk-length').offsetHeight;
  if (isHouseRoom(room)) {
    const entrance = garden + (porchScreens + roomRevealEnd - 1) * track.clientHeight;
    return clamp((top - entrance) / roomWalkLength);
  }
  return start + clamp(top / Math.max(1, garden)) * (1 - start);
}

const movies = {
  patio: ['/assets/palace/footpath.mp4', '/assets/palace/footpath-portrait.mp4'],
  bedroom: ['/assets/palace/walk.mp4', '/assets/palace/walk-portrait.mp4'],
  skills: ['/assets/palace/skills.mp4', '/assets/palace/skills-portrait.mp4'],
  projects: ['/assets/palace/projects.mp4', '/assets/palace/projects-portrait.mp4']
};

export function roomWalk(root, { move, showFrame, playLive, stopLive, changeScene, changed, save, settled: onStop, movePorch }) {
  const track = document.createElement('div'), hint = document.createElement('p');
  track.className = 'walk-track';
  track.tabIndex = 0;
  track.setAttribute('role', 'region');
  const overlay = document.createElement('div'), spacer = document.createElement('div');
  const approach = document.createElement('div'), tail = document.createElement('div');
  overlay.className = 'walk-overlay';
  const marks = root.querySelector('.room-marks');
  overlay.append(marks);
  spacer.className = 'walk-length';
  approach.className = 'porch-approach';
  tail.style.height = 'calc(' + roomRevealEnd * 100 + 'cqh + ' + roomWalkLength + 'px)';
  track.append(overlay, spacer, approach, tail);
  hint.className = 'walk-hint';
  hint.textContent = 'Scroll down';
  track.hidden = hint.hidden = true;
  root.append(track, hint);
  const index = walkIndex(overlay, () => {
    paint(paintedTop, true);
    save();
  });
  const guard = oliCameraLock(root);
  const motion = matchMedia('(prefers-reduced-motion: reduce)'), portrait = matchMedia('(max-aspect-ratio: 6/5)');
  let room, position = 0, offset = 0, porch = 0, stage = '', still = false, film, greeting;
  let paintedTop = 0, raf = 0, lastTime = 0, size = 0, placedTop = null;
  let seenOnPage = false, saveOnStop = false, filmedPorch = null;
  function hasSeenOli() {
    try { return seenOnPage || sessionStorage.getItem('palace.oliEntrance.seen') === '1'; }
    catch { return seenOnPage; }
  }
  function markOliSeen() {
    seenOnPage = true;
    try { sessionStorage.setItem('palace.oliEntrance.seen', '1'); } catch { /* Per-page fallback. */ }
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

  // Keep the porch and selected interior decoded across a reversal. Each
  // orientation has its own source; all blob URLs are released on leaving the walk.
  const films = new Map();
  function clearFilms() {
    for (const { video, request, blob } of films.values()) {
      request.abort();
      video.onloadeddata = video.onseeked = video.onloadedmetadata = null;
      video.removeAttribute('src');
      video.load();
      video.remove();
      if (blob) URL.revokeObjectURL(blob);
    }
    films.clear();
    film = null;
  }
  function useFilm(key) {
    if (!still) return;
    film?.remove();
    let record = films.get(key);
    if (!record) {
      const video = document.createElement('video'), request = new AbortController();
      record = { video, request };
      films.set(key, record);
      video.className = 'walk-film';
      video.setAttribute('aria-hidden', 'true');
      video.playsInline = video.muted = true;
      video.preload = 'auto';
      video.onloadedmetadata = () => { if (video === film) seek(); };
      video.onloadeddata = video.onseeked = () => {
        if (video !== film || video.seeking || track.hidden) return;
        if (key === 'patio') {
          const last = Math.round(video.duration * 30) - 1;
          const frame = Math.min(last, Math.floor(video.currentTime * 30));
          filmedPorch = clamp((frame - patioWalkLastFrame) / Math.max(1, last - patioWalkLastFrame));
          update();
        }
        seek();
      };
      const url = movies[key][portrait.matches ? 1 : 0];
      if (url.startsWith('data:')) video.src = url;
      else fetch(url, { signal: request.signal }).then(response => {
        if (!response.ok) throw Error('Walk film unavailable');
        return response.blob();
      }).then(bytes => {
        if (!request.signal.aborted) video.src = record.blob = URL.createObjectURL(bytes);
      }).catch(() => { if (!request.signal.aborted) video.src = url; });
    }
    film = record.video;
    film.hidden = true;
    filmedPorch = null;
    root.insertBefore(film, root.querySelector('.oli-film') || track);
    showFrame(position, key);
    seek();
  }
  function seek() {
    if (!film || film.seeking || !Number.isFinite(film.duration)) return;
    const last = Math.max(1, Math.round(film.duration * 30) - 1);
    const end = room === 'patio' ? Math.min(last, patioWalkLastFrame) : last;
    const target = Math.round(position * end + porch * (last - end));
    const actual = Math.min(last, Math.floor(film.currentTime * 30));
    if (actual !== target) film.currentTime = (target + .5) / 30;
    else if (film.readyState >= 2) {
      film.hidden = false;
      if (room !== 'bedroom') showFrame(Math.min(1, actual / end), room);
    }
  }
  portrait.addEventListener('change', () => {
    clearFilms();
    if (still && !track.hidden) useFilm(room);
  });
  const gardenLength = () => spacer.offsetHeight;
  const porchLength = () => track.clientHeight + approach.offsetHeight;
  function topAtOffset(value) {
    return gardenLength() + Math.min(1, value) * porchLength() + Math.max(0, value - 1) * track.clientHeight;
  }
  function topForRoom(key, value) {
    if (isHouseRoom(key)) return topAtOffset(roomRevealEnd) + value * roomWalkLength;
    const start = entryPosition(key);
    return (value - start) / (1 - start) * gardenLength();
  }
  function place(top) {
    track.scrollTo({ top, behavior: 'instant' });
    paintedTop = placedTop = track.scrollTop;
  }
  function paint(top, restoring = false) {
    const height = track.clientHeight;
    if (!height || track.hidden) return;
    const hall = room === 'bedroom';
    const distance = Math.max(0, top - gardenLength());
    offset = hall ? 0 : Math.min(1, distance / porchLength()) + Math.max(0, distance - porchLength()) / height;
    const inner = offset > roomRevealStart;
    // Change and warm the underlying scene while the paper is fully opaque.
    const key = hall ? 'bedroom' : offset >= selectorStop - .08 ? index.selected : 'patio';
    const next = positionAtScroll(key, track, top);
    const nextPorch = key === 'patio' ? ease(clamp(distance / porchLength())) : 0;

    const settled = !hall && distance >= porchLength() - 0.5 && offset <= roomRevealStart;

    const switching = room !== key;
    if (switching) {
      room = key;
      position = next;
      porch = nextPorch;
      changeScene(key, next);
      useFilm(key);
    } else if (position !== next) {
      position = next;
      move(next);
    }
    if (!hall && key === 'patio') movePorch(nextPorch);
    porch = nextPorch;
    seek();
    const shownPorch = still && !motion.matches && !film?.error ? filmedPorch ?? nextPorch : nextPorch;
    const coverage = inner ? 1 - ease(clamp((offset - roomRevealStart) / (roomRevealEnd - roomRevealStart))) :
      offset >= 1 ? 1 : patioDissolveProgress(shownPorch);
    const nextStage = settled ? 'index' : inner && coverage > 0 ? 'entering' : key;
    const transition = coverage > 0;
    marks.inert = transition;
    root.toggleAttribute('data-index-reveal', transition);
    if (!settled && index.atIndex && overlay.contains(document.activeElement)) track.focus({preventScroll:true});
    index.paint(coverage, settled, track.clientWidth, height, motion.matches);
    const end = top >= track.scrollHeight - height - 1;
    hint.textContent = end ? 'Scroll up' : 'Scroll down';
    hint.classList.toggle('up', end);
    if (nextStage !== stage || switching || restoring) {
      stage = nextStage;
      track.setAttribute('aria-label', settled ? 'Choose a room, then scroll down to enter or up to return outside.' :
        'Walk ' + (key === 'patio' ? 'along the garden path' : 'through the ' + key + ' room') + '. Scroll down to move forward or up to retrace your steps.');
      changed(stage, restoring);
    }
  }
  function frame(time) {
    raf = 0;
    if (track.hidden || guard.open) return;
    const target = track.scrollTop, dt = lastTime ? time - lastTime : 16;
    lastTime = time;
    const nearDoor = Math.max(target, paintedTop) >= gardenLength() && room !== 'bedroom';
    paintedTop = nearDoor && !motion.matches ? target + (paintedTop - target) * Math.exp(-dt / 48) : target;
    if (Math.abs(target - paintedTop) < .6) paintedTop = target;
    paint(paintedTop);
    if (paintedTop !== target) raf = requestAnimationFrame(frame);
    else {
      lastTime = 0;
      if (saveOnStop) { saveOnStop = false; onStop(); }
    }
  }
  function update() { if (!raf) raf = requestAnimationFrame(frame); }
  track.addEventListener('scroll', () => {
    if (track.hidden || track.scrollTop === placedTop) return;
    placedTop = null;
    if (guard.open) { place(topForRoom('patio', greetingGate)); return; }
    if (room === 'patio' && position < greetingGate && positionAtScroll(room, track) >= greetingGate &&
        !hasSeenOli() && !motion.matches && !document.hidden && !document.querySelector('dialog[open], .mode-curtain')) {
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
  }, { passive: true });
  track.addEventListener('scrollend', () => {
    if (!track.hidden) { if (raf) saveOnStop = true; else onStop(); }
  });
  track.addEventListener('keydown', event => {
    if (!motion.matches || event.target !== track || !['Home','End'].includes(event.key)) return;
    event.preventDefault();
    track.scrollTo({top: event.key === 'Home' ? 0 : track.scrollHeight, behavior:'instant'});
  });
  motion.addEventListener('change', () => { if (motion.matches) cancelGreeting(); if (!track.hidden) update(); });
  new ResizeObserver(() => {
    if (track.hidden || !track.clientHeight) return;
    if (size && size !== track.clientHeight) {
      const top = offset > 0 && offset < roomRevealEnd ? topAtOffset(offset) : topForRoom(room, position);
      place(top);
    }
    size = track.clientHeight;
    paint(paintedTop, true);
  }).observe(track);
  return {
    index, get offset() { return offset; }, get position() { return position; },
    get active() { return !track.hidden; }, get film() { return film; },
    focus() { track.focus({preventScroll:true}); },
    restore(state) {
      if (state.selectedRoom) index.select(state.selectedRoom);
      track.focus({preventScroll:true});
      const key = state.palaceRoom || 'patio';
      const target = state.patioScroll > 0 && state.patioScroll < roomRevealEnd ? topAtOffset(state.patioScroll) :
        topForRoom(key, entryPosition(key, state.palaceWalk));
      track.scrollTo({top: target, behavior: 'instant'});
      placedTop = track.scrollTop;
      saveOnStop = true;
      update();
    },
    toOffset(value) {
      track.focus({preventScroll:true});
      track.scrollTo({ top: topAtOffset(value), behavior: motion.matches ? 'instant' : 'smooth' });
    },
    hide() {
      cancelGreeting();
      cancelAnimationFrame(raf);
      raf = lastTime = 0;
      saveOnStop = false;
      track.hidden = hint.hidden = true;
      index.paint(0, false, 1, 1, true);
      marks.inert = false;
      root.removeAttribute('data-index-reveal');
      clearFilms();
      greeting?.remove();
      greeting = null;
      stage = '';
    },
    show(value, useStill, key, savedOffset = 0, selected) {
      still = useStill;
      room = key;
      index.select(isHouseRoom(key) ? key : selected || index.selected);
      position = entryPosition(key, value);
      porch = 0;
      track.style.setProperty('--walk-span', 1 - entryPosition(key === 'bedroom' ? key : 'patio'));
      approach.hidden = tail.hidden = key === 'bedroom';
      track.hidden = hint.hidden = false;
      size = track.clientHeight;
      place(savedOffset > 0 && savedOffset < roomRevealEnd ? topAtOffset(savedOffset) : topForRoom(key, position));
      if (still) {
        useFilm(key);
        if (!greeting && !hasSeenOli()) greeting = oliFilm(track, portrait);
      }
      paint(paintedTop, true);
      if (document.activeElement === root || document.activeElement === document.body) track.focus({preventScroll:true});
    }
  };
}
