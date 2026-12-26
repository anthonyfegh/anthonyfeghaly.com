// The seat you have at a table with somebody on another phone. It stays yours for an hour,
// whatever happens to the page: closed, started again, or put away while you send somebody
// the code.
//
// Every window remembers its own seat, and the browser remembers the last one, for a window
// that's opened later. So two windows of one browser can sit across from each other, which
// is how you'd try this out by yourself.
const key = 'meridian-seat',
  hour = 36e5,
  safely = (does) => {
    try {
      return does();
    } catch {
      return null;
    }
  };

export function openSeat({
  own = safely(() => sessionStorage),
  all = safely(() => localStorage),
  Channel = globalThis.BroadcastChannel,
  time = Date.now,
  // How long another window has to say that it's sitting there. A phone that has put one to
  // sleep doesn't say anything, and then the seat is yours.
  patience = 250
} = {}) {
  let mine = null,
    line = null;
  const asked = new Set(),
    read = (store) => safely(() => JSON.parse(store.getItem(key))),
    write = (store, room) => safely(() => (room ? store.setItem(key, JSON.stringify(room)) : store.removeItem(key))),
    still = (room) => (room && time() - room.when < (room.over ? hour / 12 : hour) ? room : null),
    same = (a, b) => !!a && !!b && a.code === b.code && a.seat === b.seat,
    here = () => still(read(own)) || still(mine);

  // The windows of one browser can hear each other.
  function open() {
    if (line || !Channel) return line;
    line = new Channel(key);
    line.onmessage = ({ data: { who, yes } }) => {
      if (who && same(mine, who)) line.postMessage({ yes: who });
      for (const one of asked) if (yes && same(one.room, yes)) one.done(true);
    };
    return line;
  }
  function close() {
    if (line) line.close();
    line = null;
    // Nobody waits for the answer any more.
    for (const one of asked) clearTimeout(one.timer);
    asked.clear();
  }

  return {
    // { code, key, seat, list … }, or nothing. `own` is whether this very window had it.
    get: () => here() || still(read(all)),
    get own() {
      return !!here();
    },
    // Called with every move. Without a room, you've got up.
    keep(room) {
      if (room) {
        mine = { ...room, when: time() };
        write(own, mine);
        write(all, mine);
        return void open();
      }
      const last = read(all);
      if (!last || same(last, mine || read(own) || last)) write(all, null);
      this.drop();
    },
    // Another window goes on with it, and this one doesn't.
    drop() {
      write(own, null);
      mine = null;
    },
    // Whether another window of this browser is sitting there right now.
    taken(room) {
      if (!open()) return Promise.resolve(false);
      return new Promise((then) => {
        const one = {
          room,
          done(yes) {
            clearTimeout(one.timer);
            asked.delete(one);
            then(yes);
          }
        };
        one.timer = setTimeout(one.done, patience, false);
        asked.add(one);
        line.postMessage({ who: { code: room.code, seat: room.seat } });
      });
    },
    close
  };
}
