// The name of the game, spelled out on the courtyard by off-by-ones. They keep
// away from the lantern, and there is always one more than the letters need.
import { bounds } from './arena.js';

const letters = {
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['111', '010', '010', '010', '010', '010', '111'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  W: ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
  N: ['10001', '11001', '10101', '10101', '10101', '10011', '10001'],
  ' ': ['0', '0', '0', '0', '0', '0', '0']
};
// Letters stand further apart than the bugs inside them, or an A and a W run
// into each other.
const between = 1.7;
const columns = (line) => [...line].reduce((sum, char) => sum + letters[char][0].length + between, -between);

// Wide screens get two lines and phones get three.
export function lettering(tall) {
  const lines = tall ? [['SHIP', 0.32], ['BY', 0.32], ['DAWN', 0.32]] : [['SHIP BY', 0.36], ['DAWN', 0.46]];
  const gap = tall ? 0.62 : 0.85,
    dots = [],
    lanes = []; // the empty rows between the lines
  let z = tall ? 3.95 : 4.35,
    widest = 0;
  const top = z;
  for (const [line, space] of lines) {
    const wide = (columns(line) - 1) * space;
    widest = Math.max(widest, wide);
    let x = -wide / 2;
    for (const char of line) {
      const rows = letters[char];
      rows.forEach((row, j) => [...row].forEach((dot, i) => dot === '1' && dots.push({ x: x + i * space, z: z + j * space, size: space / 0.385 })));
      x += (rows[0].length + between) * space;
    }
    z += 6 * space;
    lanes.push(z + (gap + space) / 2);
    z += gap + space;
  }
  lanes.pop();
  return { dots, lanes, wide: widest, top, bottom: z - gap - lines.at(-1)[1] };
}

export function titleBugs(game, calm) {
  const { hero, random, bugs } = game;
  let cast = [],
    going = false,
    wave = 0,
    room = 0.85; // how far they stay away from the light
  // Everybody finds their dot. `far` sends them in from out of sight.
  function gather(tall, far) {
    const plan = lettering(tall);
    going = false;
    bugs.length = 0;
    cast = [];
    const all = [...plan.dots, { x: plan.wide / 2 + 0.7, z: plan.bottom - 0.6, size: 1, spare: true }];
    for (const dot of all) {
      const a = Math.atan2(dot.x, dot.z - 8) + (random() - 0.5) * 0.9,
        d = 11 + random() * 9;
      const bug = game.release('offbyone', far ? { x: Math.sin(a) * d, z: 8 + Math.cos(a) * d } : dot);
      if (!bug) break;
      Object.assign(bug, { r: 0.205 * dot.size, rise: 0, yaw: Math.PI, home: dot, pace: 4.6 + random() * 3.4, lean: (random() - 0.5) * 0.5, wait: far ? random() * 0.7 : 0, spare: dot.spare });
      cast.push(bug);
    }
    return plan;
  }
  // Somebody who is only reading along gets less of a fright than somebody
  // who is running through.
  function step(dt, reading) {
    wave += dt;
    room += ((reading ? 0.85 : 1.45) - room) * Math.min(1, dt * 4);
    for (let i = cast.length - 1; i >= 0; i--) {
      const bug = cast[i],
        { home } = bug;
      bug.px = undefined;
      if ((bug.wait -= dt) > 0) continue;
      let tx = home.x,
        tz = home.z,
        pace = bug.pace;
      if (bug.spare && !going) {
        // The one that wasn't counted walks up and down, looking for its place.
        const t = wave * 0.5,
          s = Math.sin(t);
        tx = home.x - 1.2 + 1.2 * Math.sin(t * 2.3);
        tz = home.z - 2.6 + 2.6 * s;
        pace = 2.2;
      }
      let dx = tx - bug.x,
        dz = tz - bug.z,
        d = Math.hypot(dx, dz);
      const hx = bug.x - hero.x,
        hz = bug.z - hero.z,
        near = Math.hypot(hx, hz) || 1;
      const shy = going ? 0 : Math.max(0, 1 - near / room);
      if (shy > 0) {
        // Out of the light, and never through the hero.
        dx = hx / near;
        dz = hz / near;
        d = 1;
        pace = 2 + shy * 7;
      }
      const go = Math.min(d, pace * dt * (d < 0.5 && !shy ? 0.35 + d : 1));
      if (d > 0.012) {
        bug.x += (dx / d) * go;
        bug.z += (dz / d) * go;
        bug.gait += go;
        const turn = Math.atan2(dx, dz) - bug.yaw;
        if (go > 0.004) bug.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 14);
      } else {
        const turn = Math.PI + bug.lean + 0.1 * Math.sin(wave * 2 + bug.seed * 40) - bug.yaw;
        bug.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 5);
      }
      // Every few seconds a hop runs through the letters.
      const at = (wave % 6) * 9 - 12 - bug.x - bug.z * 0.3;
      bug.y = !calm.matches && !shy && !going && at > 0 && at < 1.6 ? Math.sin((at / 1.6) * Math.PI) * 0.34 : 0;
      if (going && (bug.x < bounds.x0 - 4 || bug.x > bounds.x1 + 4 || bug.z < -12 || bug.z > 31)) {
        bugs.splice(bugs.indexOf(bug), 1);
        cast.splice(i, 1);
      }
    }
  }
  function scatter() {
    going = true;
    for (const bug of cast) {
      const a = Math.atan2(bug.x - hero.x, bug.z - hero.z) + (random() - 0.5) * 0.7;
      bug.home = { x: bug.x + Math.sin(a) * 40, z: bug.z + Math.cos(a) * 40 };
      bug.pace = 7 + random() * 5;
      bug.wait = random() * 0.12;
    }
  }
  return { gather, scatter, step };
}
