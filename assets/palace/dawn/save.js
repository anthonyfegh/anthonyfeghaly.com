// What the game remembers between nights. It never leaves this browser.
const key = 'shipByDawn';
const fresh = () => ({
  nights: 0, // how many were started
  won: 0,
  crunched: 0, // won on the hard setting
  best: 0, // the longest night, in seconds
  squashed: 0,
  shipped: {}, // project: how many times
  start: 'python',
  hard: false,
  sound: null,
  taught: {} // hints that have done their job
});

export function memory() {
  let data = fresh();
  try {
    const kept = JSON.parse(localStorage.getItem(key));
    // Only what still makes sense, in case the save is older than the game.
    for (const name in data) {
      const value = kept?.[name];
      if (name === 'sound' ? typeof value === 'boolean' : value != null && typeof value === typeof data[name]) data[name] = value;
    }
  } catch {}
  const keep = () => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {}
  };
  return {
    data,
    keep,
    teach(name) {
      if (data.taught[name]) return;
      data.taught[name] = 1;
      keep();
    },
    ship(project) {
      const first = !data.shipped[project];
      data.shipped[project] = (data.shipped[project] || 0) + 1;
      keep();
      return first;
    },
    // Called once when a night is over. Says what was a first.
    record({ won, time, squashed }, crunch) {
      const news = { best: time > data.best, firstWin: won && !data.won };
      data.best = Math.max(data.best, time);
      data.squashed += squashed;
      if (won) data.won++;
      if (won && crunch) data.crunched++;
      keep();
      return news;
    }
  };
}
