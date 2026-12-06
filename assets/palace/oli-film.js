// The fallback is a recording of the same tracked shot, starting and ending
// at the walking gate. Keep the underlying walk visible until playback starts.
export function oliFilm(track, portrait) {
  const film = document.createElement('video');
  film.className = 'walk-film oli-film';
  film.muted = film.playsInline = true;
  film.hidden = true;
  film.setAttribute('aria-hidden', 'true');
  film.preload = 'auto';
  track.before(film);
  let onDone, stallTimer;
  function stop() {
    clearTimeout(stallTimer);
    const done = onDone;
    onDone = null;
    film.pause();
    film.hidden = true;
    done?.();
  }
  function watch() {
    clearTimeout(stallTimer);
    if (onDone) stallTimer = setTimeout(stop, 2500);
  }
  function source() {
    stop();
    film.src = portrait.matches ? '/assets/palace/oli-portrait.mp4' : '/assets/palace/oli.mp4';
  }
  film.onended = film.onerror = stop;
  film.onplaying = () => { if (onDone) { film.hidden = false; watch(); } };
  film.ontimeupdate = watch;
  portrait.addEventListener('change', source);
  source();
  return {
    play(done) {
      onDone = done;
      film.currentTime = 0;
      watch();
      film.play().catch(stop);
    },
    stop,
    remove() {
      stop();
      portrait.removeEventListener('change', source);
      film.removeAttribute('src'); film.load(); film.remove();
    }
  };
}
