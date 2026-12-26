// Meridian on a page of its own, at /meridian/. Whoever is invited to a table lands here,
// because somebody is waiting for them. They may never have been in the village, so the way
// out of here simply says where it leads.
import { createGame } from './index.js';

const root = document.getElementById('meridian'),
  // The address can bring a code along: /meridian/?GATE
  code = (location.search.match(/^\?([a-z]{4})\b/i) || [])[1],
  game = createGame({ root, exit: 'Go to anthonyfeghaly.com', leave: () => location.assign('/') });

// For the checks.
root.game = game;

let last = 0;
function frame(time) {
  const dt = Math.min(100, time - last);
  last = time;
  game.frame(dt / 1000);
  requestAnimationFrame(frame);
}
game.load().then(() => {
  game.enter({ code, meet: true });
  root.removeAttribute('data-waiting');
  requestAnimationFrame((time) => frame((last = time)));
});
addEventListener('resize', () => game.resize());
document.addEventListener('visibilitychange', () => game.visible(!document.hidden));
