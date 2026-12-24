import * as T from './vendor/three.module.min.js';
import { memory } from './dawn/save.js';
import { oil } from './grounds-layout.js';
import { below } from './oil-portal.js';

const patience = 12000;

// Between the oil in the garage and the game underneath it. The game is only
// fetched for people who walk over to the puddle. While it runs it has the
// whole village to itself, and afterwards everything is back where it was.
export function nightShift({ host, portal, redraw, view }) {
  const { root, renderer, software } = view;
  let game,
    asked = false,
    broken = false,
    crashed = false,
    ready = false,
    on = false,
    since = 0,
    picture,
    eye;
  const shipped = () => Object.keys(memory().data.shipped).length;
  portal.count(shipped(), true);

  function ask() {
    if (game || (asked && !broken)) return;
    asked = true;
    broken = false;
    import('./dawn/index.js')
      .then(({ createGame }) => {
        game = createGame(view);
      })
      .catch((error) => {
        console.warn('Ship by Dawn didn’t load.', error);
        broken = true;
      })
      .finally(redraw);
  }
  // What you see in the oil is where you end up, photographed from the sky.
  function photograph() {
    if (!picture) {
      const hdr = renderer.extensions.has('EXT_color_buffer_float'),
        size = software ? 512 : matchMedia('(pointer:coarse)').matches ? 1024 : 1536;
      picture = new T.WebGLRenderTarget(size, size, {
        type: hdr ? T.HalfFloatType : T.UnsignedByteType,
        colorSpace: hdr ? T.LinearSRGBColorSpace : T.SRGBColorSpace,
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter,
        samples: software ? 0 : 4
      });
      eye = new T.PerspectiveCamera((Math.atan(below.span / 2 / below.high) * 360) / Math.PI, 1, 1, 220);
      eye.up.set(0, 0, -1);
      eye.position.set(below.x, below.high, below.z);
      eye.lookAt(below.x, 0, below.z);
      eye.updateMatrixWorld();
    }
    // The puddle can't be in a picture that is in the puddle.
    portal.item.visible = false;
    try {
      portal.look(picture.texture, game.glimpse(eye, picture));
    } finally {
      portal.item.visible = true;
    }
  }
  // If the game ever breaks, the village doesn't go down with it.
  function safely(run) {
    if (crashed) return;
    try {
      return run();
    } catch (error) {
      console.error('Ship by Dawn stopped working.', error);
      crashed = broken = true;
      ready = false;
      if (on) view.leave();
    }
  }
  // The night ends in the dark, so the garage comes out of it.
  function clear() {
    const dark = document.createElement('div');
    dark.className = 'oil-dark';
    root.append(dark);
    const fade = dark.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 620, easing: 'ease-in-out' });
    fade.onfinish = fade.oncancel = () => dark.remove();
  }
  return {
    get on() {
      return on;
    },
    get ready() {
      return ready;
    },
    get lost() {
      return broken || performance.now() - since > patience;
    },
    get crashed() {
      return crashed;
    },
    // Somebody wants to play, so it had better hurry up.
    hurry() {
      since = performance.now();
      ask();
    },
    // Called while people walk around outside. True when there is more to do.
    tick({ x, z }) {
      if (!asked && !navigator.connection?.saveData && Math.hypot(x - oil.x, z - oil.z) < 11) ask();
      if (!game || ready || crashed) return false;
      safely(() => {
        if (!game.prepare(4)) return;
        photograph();
        ready = true;
      });
      return true;
    },
    start(options) {
      on = true;
      portal.aside(true);
      safely(() => {
        game.resize(host.clientWidth, host.clientHeight);
        game.enter(options);
      });
    },
    frame: (seconds) => safely(() => game.frame(seconds)),
    resize: (w, h) => safely(() => game?.resize(w, h)),
    visible(is) {
      if (on) safely(() => game.visible(is));
    },
    stop() {
      if (!on) return;
      on = false;
      try {
        game.close();
      } catch (error) {
        console.error(error);
      }
      portal.aside(false);
      portal.count(shipped());
      safely(photograph);
      clear();
    }
  };
}
