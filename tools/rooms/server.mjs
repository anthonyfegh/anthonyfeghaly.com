// Rooms for two people who each play on a phone of their own. One of them opens a room and
// gets a code of four letters, and the other one types it in. From then on the room passes
// on whatever each of them does, in one order that's the same for both.
//
// It knows nothing about the game, and keeps everything in memory only. That's enough,
// because both of them remember all of it as well. When this has been started again, or a
// room has been empty for too long, whoever comes back first opens it again as it was.
//
// Everything is a POST with JSON sent as plain text, which any page may do without asking
// first, and an answer that isn't what somebody hoped for says why in `no`:
//   /open   {about}                            a new room. You're in seat 0.
//           {code, key, seed, about, list}     one that this has forgotten
//   /join   {code, ticket}                     seat 1. Asked twice with one ticket, it's one guest.
//   /add    {code, key, seat, at, m}           puts m in the list, as number `at`
//   /hear   {code, key, seat, from, v, tab}    the list from there on, and who's there. It
//                                              waits for as long as that's still `v`.
//   /leave  {code, key, seat}
//
// The same server also knows who's out in the village. That's in village.mjs, at /village.
//
// node tools/rooms/server.mjs, with Node 20 or newer and nothing else.
import { randomBytes, randomInt } from 'node:crypto';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { refuse } from './socket.mjs';
import { createVillage } from './village.mjs';

// Every letter of the name on the site, once. A code is four of them, all different.
export const letters = 'ANTHOYFEGL';
const rude = /FAG|FGT|FAT|GAY|GHEY|GOY|HAG|HANG|HATE|HOE|HOLE/,
  spell = (word) => (word.length < 4 ? [...letters].flatMap((x) => (word.includes(x) ? [] : spell(word + x))) : rude.test(word) ? [] : [word]),
  codes = spell('');

const plain = (x) => !!x && typeof x === 'object' && !Array.isArray(x),
  short = (m, most = 2000) => plain(m) && JSON.stringify(m).length <= most,
  // How large a room may get. A long match is about a tenth of that.
  roomy = 250e3,
  what = [400, { no: 'what' }];

export function createRooms({
  // How long somebody waits for news, and how long after that they still count as there.
  hold = 2e4,
  grace = 7e3,
  // How long the guest's seat is kept once they've gone quiet: before they've done anything,
  // which is about as long as it takes to open the link in another browser, and after that.
  free = 8e3,
  keep = 12e4,
  stale = 36e5,
  // What one address may do in a minute, so that nobody goes through all the codes.
  minute = 6e4,
  opens = 20,
  misses = 20,
  most = 500
} = {}) {
  const rooms = new Map();
  let tries = new Map();
  const often = (kind, who, limit) => {
    const id = kind + who,
      n = (tries.get(id) || 0) + 1;
    tries.set(id, n);
    return n > limit;
  };

  const busy = (room) => room.seats.some((s) => s.answer);
  function drop(room) {
    for (const s of room.seats) clearTimeout(s.quiet);
    rooms.delete(room.code);
  }
  const sweep = setInterval(() => {
    tries = new Map();
    for (const room of rooms.values()) if (!busy(room) && Date.now() - room.touched > stale) drop(room);
  }, minute);
  sweep.unref();

  function make({ code, key, seed, about = {}, list = [] }) {
    if (rooms.size >= most) {
      const [oldest] = [...rooms.values()].filter((r) => !busy(r)).sort((a, b) => a.touched - b.touched);
      if (!oldest) return null;
      drop(oldest);
    }
    const seat = () => ({ tab: null, ticket: null, here: false, left: false, taken: false, said: false, seen: 0, answer: null, quiet: null }),
      // It doesn't begin at 1, or somebody who knew it before this was started again could
      // be told to wait for something that has already happened.
      room = { code, key, seed, about, list: [], size: 0, v: randomInt(1, 1e9), seats: [seat(), seat()], touched: Date.now() };
    // Whoever opened it has a seat before they've sat down.
    room.seats[0].taken = true;
    grow(room, list);
    rooms.set(code, room);
    return room;
  }
  function grow(room, more) {
    for (const [seat, m] of more) {
      room.list.push([seat, m]);
      room.size += JSON.stringify(m).length;
      Object.assign(room.seats[seat], { said: true, taken: true, seen: Date.now() });
    }
  }
  function find({ code, key, seat }) {
    if (seat !== 0 && seat !== 1) return null;
    const room = rooms.get(code);
    if (!room || room.key !== key) return undefined;
    room.touched = Date.now();
    return room;
  }
  const lost = (room) => (room === null ? what : [404, { no: 'room' }]);

  // Something has changed, and whoever is waiting for that is told.
  function change(room) {
    room.v++;
    for (const s of room.seats) s.answer?.();
  }
  function appear(room, s) {
    clearTimeout(s.quiet);
    if (s.here) return;
    Object.assign(s, { here: true, left: false, taken: true });
    change(room);
  }
  function fade(room, s) {
    s.seen = Date.now();
    clearTimeout(s.quiet);
    s.quiet = setTimeout(() => {
      s.here = false;
      change(room);
    }, grace);
    s.quiet.unref();
  }

  const does = {
    __proto__: null,
    open(ask, { who } = {}) {
      if (often('open', who, opens)) return [429, { no: 'busy' }];
      const { about = {} } = ask;
      if (!short(about, 300)) return what;
      if (ask.code === undefined) {
        const left = codes.filter((x) => !rooms.has(x)),
          room = make({ code: left[randomInt(left.length)], key: randomBytes(16).toString('base64url'), seed: randomInt(1, 2 ** 31), about });
        return room ? [200, { code: room.code, key: room.key, seat: 0, seed: room.seed }] : [503, { no: 'busy' }];
      }
      const { code, key, seed, list } = ask;
      if (!codes.includes(code) || typeof key !== 'string' || !/^[\w-]{22}$/.test(key) || !Number.isInteger(seed) || !Array.isArray(list)) return what;
      if (!list.every((x) => Array.isArray(x) && x.length === 2 && (x[0] === 0 || x[0] === 1) && short(x[1]))) return what;
      let room = rooms.get(code);
      if (!room) return (room = make({ code, key, seed, about, list })) ? [200, { size: room.list.length }] : [503, { no: 'busy' }];
      if (room.key !== key) return [409, { no: 'taken' }];
      // Both of them were there before, and one may remember a little more than the other.
      const same = room.list.slice(0, list.length).every((x, i) => JSON.stringify(x) === JSON.stringify(list[i]));
      if (!same) return [409, { no: 'apart', size: room.list.length }];
      if (list.length > room.list.length) {
        grow(room, list.slice(room.list.length));
        change(room);
      }
      return [200, { size: room.list.length }];
    },

    join({ code, ticket = null }, { who } = {}) {
      if ((tries.get('miss' + who) || 0) >= misses) return [429, { no: 'busy' }];
      const room = rooms.get(String(code).trim().toUpperCase());
      if (!room) {
        often('miss', who, misses);
        return [404, { no: 'room' }];
      }
      const s = room.seats[1],
        same = typeof ticket === 'string' && ticket === s.ticket;
      if (s.taken && !s.left && !same && (s.here || Date.now() - s.seen < (s.said ? keep : free))) return [409, { no: 'seat' }];
      room.touched = Date.now();
      if (!same) {
        s.answer?.([409, { no: 'elsewhere' }]);
        Object.assign(s, { taken: true, left: false, tab: null, ticket, seen: Date.now() });
      }
      return [200, { code: room.code, key: room.key, seat: 1, seed: room.seed, about: room.about }];
    },

    add(ask) {
      const room = find(ask),
        { seat, at, m } = ask;
      if (!room) return lost(room);
      if (!Number.isInteger(at) || !short(m)) return what;
      const there = room.list[at];
      // It arrived the first time, and only the answer got lost.
      if (there && there[0] === seat && JSON.stringify(there[1]) === JSON.stringify(m)) return [200, { size: room.list.length }];
      if (at !== room.list.length) return [409, { no: 'late', size: room.list.length }];
      if (room.size > roomy) return [413, { no: 'full' }];
      grow(room, [[seat, m]]);
      change(room);
      return [200, { size: room.list.length }];
    },

    hear(ask, { gone } = {}) {
      const room = find(ask),
        { seat, from, v, tab, take } = ask;
      if (!room) return lost(room);
      if (!Number.isInteger(from) || from < 0 || typeof tab !== 'string' || !tab || tab.length > 40) return what;
      const s = room.seats[seat];
      // Whoever sat down last has the seat, and any other window is told.
      if (s.tab && s.tab !== tab && !take) return [409, { no: 'elsewhere' }];
      if (from > room.list.length) return [409, { no: 'short', size: room.list.length }];
      s.answer?.(s.tab !== tab && [409, { no: 'elsewhere' }]);
      s.tab = tab;
      appear(room, s);
      const news = () => [200, { list: room.list.slice(from), v: room.v, here: room.seats.map((x) => x.here), left: room.seats.map((x) => x.left) }];
      if (v !== room.v || room.list.length > from) {
        fade(room, s);
        return news();
      }
      return new Promise((done) => {
        const over = (said) => {
            if (s.answer !== answer) return;
            clearTimeout(enough);
            s.answer = null;
            room.touched = Date.now();
            if (s.here) fade(room, s);
            done(said || news());
          },
          answer = (said) => over(said),
          enough = setTimeout(over, hold);
        s.answer = answer;
        gone?.(() => over());
      });
    },

    leave(ask) {
      const room = find(ask);
      if (!room) return lost(room);
      const s = room.seats[ask.seat];
      clearTimeout(s.quiet);
      Object.assign(s, { here: false, left: true, tab: null });
      // Nobody else ever came, or they've left as well.
      if (room.seats.every((x) => x.left || !x.taken)) drop(room);
      change(room);
      return [200, {}];
    }
  };

  return {
    does,
    get count() {
      return rooms.size;
    },
    close() {
      clearInterval(sweep);
      for (const room of rooms.values()) drop(room);
    }
  };
}

// Reads what somebody sends, as long as it isn't more than they could need.
function read(req, limit) {
  return new Promise((done, fail) => {
    const bits = [];
    let size = 0;
    req.on('data', (bit) => {
      size += bit.length;
      if (size <= limit) bits.push(bit);
      else if (size > 2e6) req.destroy();
    });
    req.on('end', () => done(size > limit ? null : Buffer.concat(bits).toString()));
    req.on('error', fail);
    req.on('close', () => fail(new Error('gone')));
  });
}

export async function serve({ port = 0, host = '127.0.0.1', ...options } = {}) {
  const rooms = createRooms(options),
    village = createVillage(options),
    head = { 'content-type': 'application/json', 'cache-control': 'no-store', 'access-control-allow-origin': '*' };
  const server = createServer(async (req, res) => {
    const say = ([status, body]) => {
      if (!res.destroyed) res.writeHead(status, head).end(JSON.stringify(body));
    };
    try {
      const [path] = req.url.split('?');
      if (req.method === 'GET' && path === '/') return say([200, { rooms: rooms.count, people: village.count }]);
      // Only a line that stays open leads there.
      if (path === '/village') return say([426, { no: 'line' }]);
      const act = req.method === 'POST' && rooms.does[path.slice(1)];
      if (!act) return say([404, { no: 'page' }]);
      const text = await read(req, path === '/open' ? 3e5 : 4e3);
      if (text === null) return say([413, { no: 'what' }]);
      let ask;
      try {
        ask = JSON.parse(text);
      } catch {}
      if (!plain(ask)) return say(what);
      say(
        await act(ask, {
          // Whoever is in front of this one says who's asking. It's forgotten a minute later.
          who: req.headers['x-real-ip'] || req.socket.remoteAddress,
          gone: (then) => res.once('close', then)
        })
      );
    } catch (error) {
      if (error.message !== 'gone') console.error(error);
      say([500, { no: 'oops' }]);
    }
  });
  server.on('upgrade', (req, socket, first) => {
    if (req.url.split('?')[0] === '/village') village.meet(req, socket, first);
    else refuse(socket, 404, 'Not Found');
  });
  // Longer than whatever stands in front of it keeps a line open, so that it's never this
  // end that hangs up in the middle of a question.
  server.keepAliveTimeout = 9e4;
  server.headersTimeout = 95e3;
  await new Promise((done, fail) => server.once('error', fail).listen(port, host, done));
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    rooms,
    close: () =>
      new Promise((done) => {
        rooms.close();
        village.close();
        server.close(done);
        server.closeAllConnections();
      })
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // Out there it's told which port to use. Here only this computer can reach it.
  const { PORT } = process.env,
    { url, close } = await serve({ port: +PORT || 8790, host: PORT ? '::' : '127.0.0.1' });
  console.log(`The rooms are open at ${url}`);
  for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, close);
}
