// A slow request must never strand a visitor behind a black curtain.
// The initial cover is in the HTML so it also works if a module cannot load.
let revision = 0;

export function present(destination) {
  const page = document.documentElement;
  const turn = ++revision;
  if (!destination) {
    delete page.dataset.launch;
    return;
  }
  // An animated switch already covers the new page. Without a curtain
  // (notably reduced motion) an iframe starts white, even on a fast visit.
  function cover() {
    if (turn === revision && !page.dataset.launch) page.dataset.launch = 'wait';
  }
  const timer = document.querySelector('.mode-curtain') ? setTimeout(cover, 360) : cover();
  function finish(ok) {
    clearTimeout(timer);
    if (turn !== revision) return;
    if (ok === false) page.dataset.launch = 'error';
    else delete page.dataset.launch;
  }
  return destination.then(finish, () => finish(false));
}

export function bounded(job, ms, fallback) {
  let timer;
  const limit = new Promise((resolve) => {
    timer = setTimeout(resolve, ms, fallback);
  });
  return Promise.race([job, limit]).finally(() => clearTimeout(timer));
}

let type;
export function lettering() {
  if (!document.fonts) return;
  const faces = [
    '48px ISerif',
    'italic 48px ISerif',
    '700 48px Caveat',
    '580 48px Inter',
    '800 48px Bricolage',
    '800 48px Manrope'
  ];
  return (type ??= bounded(Promise.allSettled(faces.map((face) => document.fonts.load(face))), 2300));
}
