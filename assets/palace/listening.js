// No account data or client secret belongs in the site. Both the private
// desktop preview and the optional web relay speak this small public format.
export function readPlayback(value) {
  if (value?.playing === false) return { state: 'idle' };
  const valid = (s) => typeof s === 'string' && s.trim() && s.length <= 1000;
  if (
    value?.playing !== true ||
    typeof value.id !== 'string' ||
    !/^[a-zA-Z0-9]{22}$/.test(value.id) ||
    !valid(value.title) ||
    !valid(value.artist)
  )
    return { state: 'off' };
  return { state: 'playing', id: value.id, title: value.title.trim(), artist: value.artist.trim() };
}

export function listening(deck, redraw) {
  const endpoint = document.querySelector('meta[name=palace-now-playing]')?.content;
  let state = { state: endpoint ? 'checking' : 'off' },
    visible = false,
    interval,
    controller,
    onChange;
  function paint(value) {
    if (JSON.stringify(state) === JSON.stringify(value)) return;
    state = value;
    deck.playing(state.state === 'playing');
    onChange?.();
    redraw();
  }
  async function check() {
    const current = (controller = new AbortController());
    const timeout = setTimeout(() => current.abort(), 5300);
    try {
      const response = await fetch(endpoint, {
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: current.signal
      });
      const result = response.ok ? readPlayback(await response.json()) : { state: 'off' };
      if (current === controller) paint(result);
    } catch {
      if (current === controller) paint({ state: 'off' });
    } finally {
      clearTimeout(timeout);
      if (visible && current === controller) {
        const delay = state.state === 'off' ? 30000 : endpoint.startsWith('/preview-') ? 4000 : 15000;
        interval = setTimeout(check, delay);
      }
    }
  }
  function show(active) {
    if (visible === active || !endpoint) return;
    visible = active;
    if (active) {
      paint({ state: 'checking' });
      check();
    } else {
      clearTimeout(interval);
      const old = controller;
      controller = null;
      old?.abort();
      paint({ state: 'off' });
    }
  }
  deck.userData.itemMenu = {
    appearance: 'music',
    subscribe(contents, render) {
      const label = document.createElement('p');
      label.className = 'inspect-description';
      const link = document.createElement('a');
      link.className = 'playing-title';
      link.rel = 'noreferrer noopener';
      link.target = '_blank';
      const track = document.createElement('strong'),
        by = document.createElement('span');
      link.append(track, by);
      const credit = document.createElement('a');
      credit.className = 'spotify-credit';
      credit.setAttribute('aria-label', 'Open Spotify');
      credit.target = '_blank';
      credit.rel = 'noreferrer noopener';
      contents.append(label, link, credit);
      contents.setAttribute('aria-live', 'polite');
      function update() {
        const live = state.state === 'playing';
        label.textContent = {
          checking: 'Checking the turntable…',
          playing: 'Playing now',
          idle: 'The needle is up. Nothing playing.',
          off: 'Spotify isn’t connected.'
        }[state.state];
        track.textContent = live ? state.title : '';
        by.textContent = live ? state.artist : '';
        link.hidden = !live;
        if (live) link.href = 'https://open.spotify.com/track/' + state.id;
        else link.removeAttribute('href');
        credit.href = live ? link.href : 'https://open.spotify.com/';
        render();
      }
      onChange = update;
      update();
      return () => {
        onChange = null;
        contents.removeAttribute('aria-live');
      };
    }
  };
  return { show };
}
