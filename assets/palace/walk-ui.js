// The same small instruments sit over the view in the hosted and file builds.
export function walkUI(root) {
  const track = root.querySelector('.walk-track');
  const hint = track.querySelector('.walk-hint');
  const tools = document.createElement('div');
  tools.className = 'walk-tools world-control';
  tools.innerHTML = `
    <div class="thumb-stick" aria-hidden="true">
      <svg viewBox="0 0 116 116" fill="none">
        <circle cx="58" cy="58" r="52" stroke="#fdd898" stroke-width="1.5" fill="#0c202a" fill-opacity=".54"/>
        <circle cx="58" cy="58" r="48" stroke="#ffdda0" stroke-dasharray="1 5.2832" stroke-width="3"/>
        <circle cx="58" cy="58" r="32" stroke="#fdd898" stroke-opacity=".38"/>
        <path fill="#ffe1a0" d="M58 10 64 23 58 20 52 23ZM58 106 64 93 58 96 52 93ZM10 58 23 64 20 58 23 52ZM106 58 93 64 96 58 93 52Z"/>
        <path class="stick-arm" d="M58 7 68 27 58 22 48 27Z" fill="#ffb05c"/>
      </svg>
      <span class="stick-cap"><svg viewBox="0 0 40 40"><path fill="#96512a" d="M20 5Q21 19 35 20Q21 21 20 35Q19 21 5 20Q19 19 20 5"/></svg></span>
    </div>
    <button class="walk-reverse" aria-label="Turn around" aria-keyshortcuts="R" title="Turn around (R)" type="button">
      <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
        <path d="M7 21v-6a9 9 0 0 1 18 0v9m-6-6 6 6 5-6"/>
        <path d="M7 17q0 7 6 7-6 0-6 6 0-6-6-6 6 0 6-7" fill="#ffce80" stroke="none"/>
      </svg>
    </button>
    <button class="phone-look" aria-label="Look by turning your phone" title="Look by turning your phone" type="button" aria-pressed="false" hidden>
      <svg viewBox="0 0 28 28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
        <rect x="8.5" y="3" width="11" height="22" rx="2.3"/>
        <path d="M12.5 21.7h3M5 10c-4 1.4-5.8 5-1 7M3.3 14.3 5.6 17 2 18.4M23 18c4-1.4 5.8-5 1-7m.7 2.7L22.4 11 26 9.6"/>
      </svg>
    </button>
    <button class="walk-stop" type="button" hidden>
      <svg viewBox="0 0 32 32" width="31" height="31" aria-hidden="true">
        <circle cx="16" cy="16" r="13" fill="#142d34" stroke="#9e8a64" stroke-width="1.3"/>
        <circle class="walk-progress" cx="16" cy="16" r="13" fill="none" stroke="#ffcc72" stroke-width="2.25" stroke-linecap="round" pathLength="100" stroke-dasharray="100" transform="rotate(-90 16 16)"/>
        <path d="M12 12 20 20M12 20 20 12" stroke="#ffe3ab" stroke-width="1.9" stroke-linecap="round"/>
      </svg>
      <span></span>
    </button>
    <div class="walk-notice" role="status"></div>`;
  track.after(tools);
  const el = (selector) => tools.querySelector(selector);
  const stop = el('.walk-stop'),
    progress = el('.walk-progress'),
    notice = el('.walk-notice');
  function touchMode(on) {
    if (root.hasAttribute('data-touch-walk') === on && hint.childElementCount) return;
    root.toggleAttribute('data-touch-walk', on);
    hint.innerHTML = on
      ? 'Swipe to look <i></i> Tap to walk'
      : 'Drag to look <i></i> <span class="walk-keys"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span> or click to walk';
    track.setAttribute(
      'aria-description',
      on
        ? 'Swipe to look around. Walk with the thumbstick or tap where you want to go. Open Map for places and controls.'
        : 'Drag to look. Click to walk or use WASD. Arrow keys move and turn. R turns around. Space levels the view. M opens the map. Question mark opens the guide.'
    );
  }
  let length = 0,
    shown = -1,
    noticeTimer;
  return {
    touchMode,
    stick: el('.thumb-stick'),
    reverse: el('.walk-reverse'),
    gyro: el('.phone-look'),
    stop,
    notice(message) {
      clearTimeout(noticeTimer);
      notice.textContent = message;
      // Long enough to read the long ones.
      if (message)
        noticeTimer = setTimeout(() => {
          notice.textContent = '';
        }, Math.max(2300, message.length * 75));
    },
    journey(meters = 0, title) {
      length = meters;
      shown = -1;
      stop.hidden = !title && meters < 2;
      if (stop.hidden) return;
      stop.querySelector('span').textContent = title || 'Walking';
      stop.setAttribute('aria-label', title ? 'Stop walking to ' + title : 'Stop walking');
      stop.title = 'Stop walking';
      progress.style.strokeDashoffset = '100';
    },
    progress(remaining) {
      if (stop.hidden || !length) return;
      const amount = Math.max(0, Math.min(100, Math.round((100 * remaining) / length)));
      if (amount === shown) return;
      shown = amount;
      progress.style.strokeDashoffset = String(amount);
    }
  };
}
