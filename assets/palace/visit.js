const choiceKey = 'palace.opening.choice';
const reloadKey = 'palace.opening.forceReload';
const workerPath = '/palace-visit-worker.js';

export function savedChoice() {
  let mode;
  try { mode = localStorage.getItem(choiceKey); } catch { /* Storage can be disabled. */ }
  return ['immersive', 'catalog'].includes(mode) ? mode : null;
}

export function saveChoice(mode) {
  try { localStorage.setItem(choiceKey, mode); } catch { /* History still covers refresh. */ }
  history.replaceState({ ...history.state, pillChoice: mode }, '');
}

export function listenForHardRefresh(view = window) {
  view.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    if (!((key === 'r' && (event.ctrlKey || event.metaKey) && (event.shiftKey || event.altKey)) ||
        (key === 'f5' && (event.ctrlKey || event.shiftKey)))) return;
    try { sessionStorage.setItem(reloadKey, String(Date.now())); } catch { /* Native reload still works. */ }
  }, true);
}

function workers() {
  // The self-contained HTML can also run on the private Spotify launcher.
  return /^https?:$/.test(location.protocol) && !document.getElementById('offline-patio') && navigator.serviceWorker;
}

export async function replayRequested() {
  if (location.hash === '#replay-intro') return true;
  if (performance.getEntriesByType('navigation')[0]?.type !== 'reload') return false;
  try {
    const time = Number(sessionStorage.getItem(reloadKey));
    sessionStorage.removeItem(reloadKey);
    if (Date.now() - time < 8000) return true;
  } catch { /* Check the navigation itself. */ }
  const sw = workers();
  if (!sw || sw.controller) return false;
  try {
    const registration = await sw.getRegistration();
    return registration?.active?.scriptURL === new URL(workerPath, location.origin).href;
  } catch { return false; }
}

export function enableReloadDetection() {
  const sw = workers();
  if (sw) sw.register(workerPath).catch(() => {});
  listenForHardRefresh();
}
