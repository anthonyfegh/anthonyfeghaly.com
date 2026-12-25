// The pictures. Every card has two, by day and by night, painted by the scenes
// in tools/meridian-art. The sky isn't in them, so each card has one of its own:
// whichever of four the piece on it stands out against.
const skies = Object.fromEntries(
  (
    'storm:cb brain:cb dusk:bb openclaw:cd clawdio:cd noon:ba grandma:cb smartpot:cd balatro:cc meteors:bd aurora:da optimist:bd ' +
    'tones:cd bondie:cd observatory:cd oli:dd moodscape:cb femme:cc studio:cd founders:cd odysseus:cc realist:cc bert:cd lion:bd ' +
    'office:cd wish:bd twin:cb atlas:cc joker:cd olive:dc parade:cd co:cc flower:bc clones:db creed:dc course:dc intern:db dreamer:db ' +
    'robot:dc council:db forge:db hail:dd reachy:db wrapped:ac harmonize:dc devil:bb ecomute:dc lightning:db olivio:dc pirate:bb ' +
    'spark:bb voice:db chairman:ab checker:bc hedit:dd helpqueue:dd buddy:bd queen:dd wiggy:dc lucky:ac company:dc jammin:bb rowdy:ac ' +
    'steff:bb eclipse:bb frog:bc guide:ac lemar:bb lobster:ba nova:ab blob:ac'
  )
    .split(' ')
    .map((x) => x.split(':'))
);
export const times = ['day', 'night'];
export const skyOf = (id, p) => (skies[id] || 'aa')[p];

// Pieces with wings or other wide ideas, which need more air next to words.
export const broad = new Set(['bert', 'blob', 'dreamer']);

export const file = (name) => `/assets/palace/meridian/art/${name}.webp`;
export const picture = (id, p) => file(`${id}-${times[p]}`);

// Fetched a little before they're needed, and never twice.
const asked = new Map();
export function fetchArt(id, p) {
  const src = picture(id, p);
  if (!asked.has(src)) {
    const im = new Image();
    im.src = src;
    asked.set(src, im.decode ? im.decode().catch(() => {}) : new Promise((done) => (im.onload = im.onerror = done)));
  }
  return asked.get(src);
}
