// What the table remembers about you: how late you've won, which letters you've
// met, how you like the pace, and a match you walked out of.
const key = 'meridian';

export function openMemory() {
  let data = {};
  try {
    data = JSON.parse(localStorage.getItem(key)) || {};
  } catch {}
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {}
  };
  return {
    get: (name) => data[name],
    keep(name, value) {
      if (value == null) delete data[name];
      else data[name] = value;
      save();
    },
    letter(n) {
      const met = data.letters || [];
      if (met.includes(n)) return;
      data.letters = [...met, n];
      save();
    },
    get fast() {
      return !!data.fast;
    }
  };
}
