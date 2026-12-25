import { cardTable as place, tableside } from './grounds-layout.js';

const patience = 12000;

// Between the stone table by the cinema and the game that's played on it. Meridian
// is a page of its own that lies over the village, so there isn't much to do here:
// fetch it when somebody comes near, and don't let it take the village down with it
// if it ever breaks.
export function cardGame({ host, calm, redraw, leave }) {
  let game,
    asked = false,
    broken = false,
    crashed = false,
    ready = false,
    on = false,
    since = 0;

  function ask() {
    if (ready || (asked && !broken)) return;
    asked = true;
    broken = false;
    import('./meridian/index.js')
      .then(async ({ createGame }) => {
        game ??= createGame({ root: host, calm, leave });
        await game.load();
        ready = true;
      })
      .catch((error) => {
        console.warn(tableside.title + ' didn’t load.', error);
        broken = true;
      })
      .finally(redraw);
  }
  function safely(run) {
    if (crashed) return;
    try {
      run();
    } catch (error) {
      console.error(tableside.title + ' stopped working.', error);
      crashed = broken = true;
      ready = false;
      if (on) leave();
    }
  }

  return {
    get ready() {
      return ready;
    },
    get lost() {
      return broken || performance.now() - since > patience;
    },
    get crashed() {
      return crashed;
    },
    // Somebody took a seat, so it had better hurry up.
    hurry() {
      since = performance.now();
      ask();
    },
    // Called while people walk around outside.
    tick({ x, z }) {
      if (!asked && !navigator.connection?.saveData && Math.hypot(x - place.x, z - place.z) < 11) ask();
      return false;
    },
    start(options) {
      on = true;
      safely(() => game.enter(options));
    },
    frame: (seconds) => safely(() => game.frame(seconds)),
    resize: () => on && safely(() => game.resize()),
    visible: (is) => on && safely(() => game.visible(is)),
    stop() {
      if (!on) return;
      on = false;
      try {
        game.close();
      } catch (error) {
        console.error(error);
      }
    }
  };
}
