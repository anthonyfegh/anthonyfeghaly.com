// Everybody who's walking through the village on the site at the same time. Each of them
// says where they are, and hears where the others are. That's all that is known about them,
// and it's forgotten as soon as they leave: there are no names, and nothing is written down.
//
// It's a line that stays open, at /village. The first thing somebody says is
//   {look, key, at}    what they wear, a word only this window knows, and where they are
// and after that it's either of these:
//   [t, room, x, z, yaw, pitch, how]    where they are now. t is their own clock in
//                      milliseconds, room 0 is the sitting room and 1 everything outside,
//                      x and z are centimetres and the angles hundredths. how is 0 for
//                      walking around, 1 when they look at another window, and 2 at the
//                      card table.
//   "hello"            they hold up their lantern
// What they hear is always a list of news:
//   ['you', id, look]  who they are here
//   ['in', id, look, ...at], ['at', id, ...at], ['hello', id], ['out', id]
import { randomInt } from 'node:crypto';
import { accept, refuse } from './socket.mjs';

// As many as there are in assets/palace/company/looks.js. A look counts through the
// colours first, and then through the hats.
export const colours = 12,
  hats = 7;
const looks = colours * hats,
  far = [Number.MAX_SAFE_INTEGER, 1, 6000, 6000, 315, 160, 2],
  signed = [false, false, true, true, true, true, false];
const place = (at) => Array.isArray(at) && at.length === far.length && at.every((n, i) => Number.isInteger(n) && n <= far[i] && n >= (signed[i] ? -far[i] : 0));

export function createVillage({
  // How many see each other. Whoever comes after that starts another village.
  crowded = 40,
  // How long somebody whose line broke is still there, and how often to ask the others.
  patience = 6e3,
  pulse = 2e4,
  // News is collected for a moment, so that many of them travel together.
  moment = 45,
  // What one of them may say in a second, and how much more all at once.
  words = 25,
  breath = 60,
  polite = 700,
  // How many may come from one address. A whole class can sit behind one.
  household = 40,
  most = 400
} = {}) {
  const villages = [],
    homes = new Map();
  // This doesn't start at 1. After a new start of the server, nobody should get the number
  // of somebody who is still walking around on the others' screens.
  let ids = randomInt(2 ** 40),
    lines = 0;

  function flush(village) {
    village.timer = null;
    const news = village.news.map(([what, id, ...more]) => ({ what, id, text: JSON.stringify([what, id, ...more]) }));
    village.news = [];
    for (const p of village.people) {
      const mine = news.filter(({ id }) => id !== p.id);
      if (mine.length) p.line?.say(`[${mine.map(({ text }) => text).join()}]`);
    }
  }
  function tell(village, ...news) {
    village.news.push(news);
    village.timer ??= setTimeout(flush, moment, village).unref();
  }

  // Somebody in the same colour is hard to tell apart from far away, so whoever comes later
  // gets the next one that's free, and keeps the hat.
  function dress({ people }, wish) {
    const worn = new Set([...people].map(({ look }) => look)),
      lit = new Set([...worn].map((look) => look % colours)),
      hat = Math.floor(wish / colours);
    for (let i = 0; i < colours; i++) if (!lit.has((wish + i) % colours)) return hat * colours + ((wish + i) % colours);
    for (let i = 0; i < looks; i++) if (!worn.has((wish + i) % looks)) return (wish + i) % looks;
    return wish;
  }

  function leave(p) {
    clearTimeout(p.gone);
    const { village } = p;
    if (!village.people.delete(p)) return;
    if (village.people.size) return tell(village, 'out', p.id);
    clearTimeout(village.timer);
    villages.splice(villages.indexOf(village), 1);
  }
  function enter({ look, key, at }, line) {
    let p = villages.flatMap(({ people }) => [...people]).find((x) => x.key === key);
    if (p) {
      // The same window again, on a new line.
      clearTimeout(p.gone);
      const old = p.line;
      p.line = line;
      old?.close(1000);
      if (at[0] >= p.at[0]) move(p, at);
    } else {
      let village = villages.find(({ people }) => people.size < crowded);
      if (!village) villages.push((village = { people: new Set(), news: [], timer: null }));
      p = { id: ++ids, look: dress(village, look), key, at, line, village, gone: null, greeted: 0 };
      village.people.add(p);
      tell(village, 'in', p.id, p.look, ...at);
    }
    // Whatever is on its way to the others is in here already.
    line.say(JSON.stringify([['you', p.id, p.look], ...[...p.village.people].flatMap((x) => (x === p ? [] : [['in', x.id, x.look, ...x.at]]))]));
    return p;
  }
  function move(p, at) {
    p.at = at;
    tell(p.village, 'at', p.id, ...at);
  }

  function meet(req, socket, head) {
    const home = req.headers['x-real-ip'] || req.socket.remoteAddress,
      there = homes.get(home) || 0;
    if (lines >= most) return refuse(socket, 503, 'Service Unavailable');
    if (there >= household) return refuse(socket, 429, 'Too Many Requests');
    let p = null,
      left = breath,
      last = Date.now();
    const line = accept(req, socket, head, {
      pulse,
      heard(text) {
        const now = Date.now();
        left = Math.min(breath, left + ((now - last) * words) / 1000) - 1;
        last = now;
        let said;
        try {
          said = JSON.parse(text);
        } catch {}
        if (left < 0) return line.close(1008);
        if (p) {
          if (p.line !== line) return;
          if (place(said)) return said[0] < p.at[0] ? undefined : move(p, said);
          if (said !== 'hello') return line.close(1008);
          if (now - p.greeted < polite) return;
          p.greeted = now;
          return tell(p.village, 'hello', p.id);
        }
        const { look, key, at } = said || {};
        if (!Number.isInteger(look) || look < 0 || look >= looks || typeof key !== 'string' || !/^[\w-]{8,40}$/.test(key) || !place(at)) return line.close(1008);
        p = enter({ look, key, at }, line);
      },
      closed(said) {
        lines--;
        const rest = homes.get(home) - 1;
        if (rest) homes.set(home, rest);
        else homes.delete(home);
        clearTimeout(shy);
        if (!p || p.line !== line) return;
        p.line = null;
        // They said goodbye, or were sent away. Otherwise they may be back in a moment.
        if (said) leave(p);
        else p.gone = setTimeout(leave, patience, p).unref();
      }
    });
    // Whoever opens a line and then says nothing doesn't need one.
    const shy = setTimeout(() => p || line?.close(1008), 1e4).unref();
    if (!line) return clearTimeout(shy);
    lines++;
    homes.set(home, there + 1);
  }

  return {
    meet,
    get count() {
      return villages.reduce((n, { people }) => n + people.size, 0);
    },
    close() {
      for (const { people } of [...villages]) for (const p of [...people]) (p.line ? p.line.close(1012) : leave(p));
    }
  };
}
