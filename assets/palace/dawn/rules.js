// Ship by Dawn, the night shift in the Skills Garage. This file is the
// rulebook: what each skill does, which bugs come and when. What the skills
// ship, alone or two at a time, is in projects.js. Names and lines are the ones
// on the Skills page (tools/dawn.test.mjs checks).

export const HOUR = 50; // seconds of play for each hour of the night
export const HOURS = 9; // 9 PM to 6 AM
export const NIGHT = HOUR * HOURS;
export const BEAT = 60 / 116.79; // FemmeDyptique's tempo. The music and the rings share it.

export const toolSlots = 4;
export const knowSlots = 5;
export const toolTop = 5;
export const knowTop = 3;

// id, name, group, where I used it, and the line from the Skills page.
export const skills = Object.fromEntries(
  [
    ['python', 'Python', 'Languages', 'balatro', '5,170 lines: a game simulator, a training loop and a live viewer'],
    ['typescript', 'TypeScript', 'Languages', 'forge', 'The whole platform, about 480 files'],
    ['javascript', 'JavaScript', 'Languages', 'founders', 'Four workbooks in 5,150 lines, with no framework'],
    ['sql', 'SQL', 'Languages', 'olivio', '103 migrations on Postgres'],
    ['c', 'C', 'Languages', 'waveform', '616 lines, written straight to the chip’s registers'],
    ['csharp', 'C#', 'Languages', 'joker', 'A character controller that glides, double-jumps and climbs walls'],
    ['java', 'Java', 'Languages', 'blobs', 'A* pathfinding for blobs that hunt whoever is closest'],
    ['swift', 'Swift', 'Languages', 'bondie', 'The iPhone app, in SwiftUI'],
    ['toolcalling', 'Tool calling', 'AI', 'olivio', 'An agent with 16 tools that decides who gets a message'],
    ['orchestration', 'Multi-agent orchestration', 'AI', 'jammin', 'A planner hands each job to one of seven specialists'],
    ['mcp', 'MCP', 'AI', 'femme', 'Claude drives Ableton through an MCP server'],
    ['memory', 'Agent memory', 'AI', 'brain', 'Full-text search over every day it lived, and déjà vu when something echoes'],
    ['runtimes', 'Agent runtimes', 'AI', 'odysseus', 'Every agent runs on Claude Code, through a sidecar, on a subscription'],
    ['multimodel', 'Multi-model systems', 'AI', 'council', 'GPT, Gemini, Claude and Grok argue, and a chairman decides'],
    ['speech', 'Speech pipelines', 'AI', 'robot', 'Microphone, speech model, speaker: it talks back'],
    ['local', 'Running models locally', 'AI', 'voice', 'A voice-cloning model on the Mac’s own GPU'],
    ['imagegen', 'Image generation', 'AI', 'openclaw', 'Reads a company’s website, then a model draws its office'],
    ['simulation', 'Multi-agent simulation', 'AI', 'clones', 'Twelve simulated lives, run side by side'],
    ['vision', 'Computer vision', 'Machine learning', 'reachy', 'Face embeddings, matched by cosine similarity'],
    ['rl', 'Reinforcement learning', 'Machine learning', 'balatro', 'PPO, with illegal moves masked out'],
    ['clustering', 'Clustering', 'Machine learning', 'olivio', 'UMAP and HDBSCAN group members by how they behave'],
    ['backend', 'Backends and APIs', 'Software', 'ecomute', 'FastAPI with logins, roles and a model inside'],
    ['realtime', 'Real time', 'Software', 'quiz', 'Thirty phones in sync'],
    ['testing', 'Testing', 'Software', 'jammin', '220 tests for a three-day build'],
    ['shipping', 'Servers and shipping', 'Software', 'forge', 'Shipped as one Docker image'],
    ['privacy', 'Privacy', 'Software', 'wrapped', 'Nobody’s personal data ever reaches the page'],
    ['algorithms', 'Algorithms', 'Software', 'buddy', 'Your name, hashed, always gives you the same pet'],
    ['dsp', 'Signal processing', 'Sound', 'tones', 'Eight filters that hear which key you pressed'],
    ['music', 'Music theory', 'Sound', 'harmonize', 'Finds the key, then teaches you the third above'],
    ['electronics', 'Electronics', 'Hardware', 'smartpot', 'Two sensors and a pump, on a microcontroller'],
    ['robots', 'Robots', 'Hardware', 'robot', 'A Raspberry Pi with one eye and 256 lights'],
    ['ui', 'Interface design', 'Design', 'studio', 'Polaroids, tape and sticky notes'],
    ['brand', 'Brand identity', 'Design', 'site', 'The brand, made with Kate'],
    ['type', 'Typography', 'Design', 'wiggy', 'Arabic letters that join along a curve'],
    ['motion', 'Motion', 'Design', 'olive', 'Seven moods and a pimento that talks'],
    ['pixel', 'Pixel art', 'Design', 'office', 'A pixel office and its four staff'],
    ['maps', 'Maps and 3D', 'Design', 'forge', 'A globe of 6,066 dots, projected by hand'],
    ['gamedesign', 'Game design', 'Games and stories', 'joker', 'One card, three selves'],
    ['physics', 'Physics', 'Games and stories', 'chess', 'Blow the board up, then everything flies home'],
    ['fiction', 'Interactive fiction', 'Games and stories', 'astronaut', 'A game made only of words'],
    ['teaching', 'Teaching', 'People', 'course', 'Six people who had never built an agent'],
    ['company', 'Starting a company', 'People', 'olivio', 'Co-founded with Kate. I’m the CTO']
  ].map(([id, name, group, project, line]) => [id, { id, name, group, project, line }])
);

export const groupTint = {
  Languages: '#ffd051',
  AI: '#a58bff',
  'Machine learning': '#8bd450',
  Software: '#4fd6c4',
  Sound: '#ff8fb8',
  Hardware: '#ff9b45',
  Design: '#ff6f59',
  'Games and stories': '#6fb4ff',
  People: '#ffb27a'
};

// Tools fire by themselves. `steps` are levels two to five and add to `base`.
export const tools = {
  python: {
    does: 'A snake circles you and bites.',
    base: { damage: 10, every: 0.36, reach: 1.95, count: 1, length: 8, pace: 2.9 },
    steps: [
      ['A longer snake.', { length: 4, damage: 4 }],
      ['It moves faster.', { pace: 0.9, damage: 4, reach: 0.15 }],
      ['A second snake.', { count: 1 }],
      ['It bites twice as hard.', { damage: 18, reach: 0.3 }]
    ]
  },
  sql: {
    does: 'DROP TABLE. It lands on the biggest crowd.',
    base: { damage: 26, every: 2.5, reach: 1.15, count: 1 },
    steps: [
      ['Heavier tables.', { damage: 13 }],
      ['Two tables at a time.', { count: 1 }],
      ['Bigger tables.', { reach: 0.4, damage: 7 }],
      ['Three tables, more often.', { count: 1, every: -0.45 }]
    ]
  },
  typescript: {
    does: 'Angle brackets circle you. Wrong types bounce off.',
    base: { damage: 12, every: 0.45, reach: 1.6, count: 2, pace: 2.6, push: 3.2 },
    steps: [
      ['A third bracket.', { count: 1 }],
      ['Stricter types. They hit harder.', { damage: 8, push: 0.8 }],
      ['A fourth bracket.', { count: 1, damage: 2 }],
      ['Strict mode. Faster, and bugs are stunned.', { pace: 1, damage: 6, stun: 0.45 }]
    ]
  },
  javascript: {
    does: 'Throws a callback. It bounces from bug to bug.',
    base: { damage: 11, every: 1.45, count: 1, bounces: 4, pace: 8, reach: 5.2 },
    steps: [
      ['It bounces three more times.', { bounces: 3 }],
      ['Two callbacks.', { count: 1 }],
      ['Each one hits harder.', { damage: 7 }],
      ['Three callbacks, and nobody can stop them.', { count: 1, bounces: 4 }]
    ]
  },
  java: {
    does: 'Spills hot coffee. Bugs that wade through it burn.',
    base: { damage: 6, every: 2.3, reach: 1.2, count: 1, life: 3.1 },
    steps: [
      ['Bigger cups.', { reach: 0.3, damage: 1 }],
      ['Two cups.', { count: 1 }],
      ['It stays hot for longer.', { life: 1.5, damage: 2 }],
      ['Espresso.', { damage: 6, reach: 0.15 }]
    ]
  },
  c: {
    does: 'Fires pointers at the nearest bug. They go straight through.',
    base: { damage: 12, every: 0.95, count: 1, pierce: 2, pace: 15, reach: 8 },
    steps: [
      ['Two pointers.', { count: 1 }],
      ['They go through two more bugs.', { pierce: 2, damage: 3 }],
      ['Faster reads.', { every: -0.25 }],
      ['Three pointers, straight to the registers.', { count: 1, damage: 7 }]
    ]
  },
  csharp: {
    does: 'Throws a very sharp ♯. It keeps spinning where it lands.',
    base: { damage: 9, every: 1.5, count: 1, reach: 3.6, life: 0.8 },
    steps: [
      ['It spins for longer.', { life: 0.5, damage: 2 }],
      ['Two of them.', { count: 1 }],
      ['Sharper.', { damage: 8 }],
      ['Three of them, more often.', { count: 1, every: -0.3, damage: 2 }]
    ]
  },
  orchestration: {
    does: 'A helper follows you and takes its own shots.',
    base: { damage: 11, every: 0.76, count: 1, reach: 6.4, pace: 14 },
    steps: [
      ['A second helper.', { count: 1 }],
      ['They hit harder.', { damage: 9 }],
      ['A third helper.', { count: 1 }],
      ['A fourth, and all of them work faster.', { count: 1, every: -0.24, damage: 7 }]
    ]
  },
  mcp: {
    does: 'Plugs into one bug, and the current finds the others.',
    base: { damage: 14, every: 1.65, count: 1, chain: 3, reach: 6, hop: 2.7 },
    steps: [
      ['The current reaches two more.', { chain: 2 }],
      ['Higher voltage.', { damage: 11 }],
      ['It stuns whatever it touches.', { stun: 0.5, damage: 5 }],
      ['Two cables.', { count: 1, chain: 1 }]
    ]
  },
  vision: {
    does: 'Locks on to the toughest bug it can see, and stares.',
    base: { damage: 5, every: 0.2, count: 1, reach: 6.4, ramp: 1 },
    steps: [
      ['It sees further.', { reach: 1.6, damage: 1.5 }],
      ['The longer it stares, the more it hurts.', { ramp: 1.4 }],
      ['It can watch two bugs.', { count: 1 }],
      ['Three, and it never blinks.', { count: 1, damage: 3 }]
    ]
  },
  speech: {
    does: 'Shouts. Bugs fly backwards.',
    base: { damage: 20, every: 1.7, count: 1, reach: 3.5, wide: 0.8, push: 6.5 },
    steps: [
      ['Louder.', { reach: 0.6, damage: 8 }],
      ['It shouts twice.', { count: 1 }],
      ['A wider voice.', { wide: 0.45, damage: 5 }],
      ['Much louder.', { damage: 20, every: -0.3 }]
    ]
  },
  dsp: {
    does: 'Plays a sine wave through everything in front of you.',
    base: { damage: 7, every: 2.7, count: 1, reach: 5.4, life: 1.25, wide: 0.42 },
    steps: [
      ['A longer wave.', { reach: 1.4, damage: 1 }],
      ['More amplitude.', { wide: 0.26, damage: 2 }],
      ['A second wave, behind you.', { count: 1 }],
      ['It hardly ever stops.', { every: -0.8, life: 0.5, damage: 4 }]
    ]
  },
  music: {
    does: 'A ring of sound, every fourth beat.',
    base: { damage: 18, every: 4, count: 1, reach: 3.4 },
    steps: [
      ['The ring goes further.', { reach: 0.6, damage: 3 }],
      ['Louder.', { damage: 7 }],
      ['Every third beat.', { every: -1 }],
      ['Every second beat.', { every: -1, damage: 4 }]
    ]
  },
  type: {
    does: 'Letters that find their own way to a bug.',
    base: { damage: 8, every: 0.62, count: 1, pace: 7.5, reach: 7.5, pierce: 0 },
    steps: [
      ['Medium weight.', { damage: 4 }],
      ['Two letters.', { count: 1 }],
      ['Bold.', { damage: 6, pierce: 1 }],
      ['Three letters. Black.', { count: 1, damage: 3 }]
    ]
  },
  pixel: {
    does: 'Drops a pixel bomb. It goes off in a cross.',
    base: { damage: 25, every: 1.75, count: 1, reach: 1.9, wide: 0.42, fuse: 0.8 },
    steps: [
      ['A longer cross.', { reach: 0.6, damage: 4 }],
      ['Two bombs.', { count: 1 }],
      ['A wider cross.', { wide: 0.16, damage: 8 }],
      ['Three bombs, 64 colours.', { count: 1, damage: 6 }]
    ]
  },
  physics: {
    does: 'Throws everything near you into the air.',
    base: { damage: 22, every: 2.7, count: 1, reach: 2.7, push: 7.5 },
    steps: [
      ['A bigger bang.', { reach: 0.45, damage: 5 }],
      ['They land harder.', { damage: 16 }],
      ['More often.', { every: -0.65, damage: 4 }],
      ['A second bang, right after.', { count: 1, damage: 9 }]
    ]
  }
};

// Know-how. `does` has one line per level, and `gives` is what each level adds:
// the same every time, or a list of three.
export const knowhow = {
  swift: { does: ['You walk 9% faster.', 'You walk 18% faster.', 'You walk 27% faster.'], gives: { move: 0.09 } },
  toolcalling: {
    does: ['Every tool gets called 8% more often.', 'Every tool gets called 15% more often.', 'Every tool gets called 21% more often.'],
    gives: { haste: 0.09 }
  },
  memory: { does: ['Déjà vu. One attack in ten happens again.', 'Two attacks in ten happen again.', 'Three in ten.'], gives: { echo: 0.1 } },
  runtimes: { does: ['Whatever you start runs 22% longer.', 'It runs 44% longer.', 'It runs 66% longer.'], gives: { last: 0.22 } },
  multimodel: {
    does: ['Four opinions instead of three, every time you choose.', 'Three more rerolls.', 'For once they all agree. Everything hits 12% harder.'],
    gives: [{ options: 1 }, { rerolls: 3 }, { might: 0.12 }]
  },
  local: { does: ['Your own power. Everything hits 10% harder.', 'Everything hits 20% harder.', 'Everything hits 30% harder.'], gives: { might: 0.1 } },
  imagegen: {
    does: [
      'Every 13 seconds, paints a picture of you. Bugs fall for it.',
      'A new picture every 10 seconds.',
      'Every 8 seconds, and it bursts when it fades.'
    ],
    gives: { paint: 1 }
  },
  simulation: {
    does: ['If your flame goes out, run it again. Once.', 'You come back with a full flame.', 'One more life.'],
    gives: [{ lives: 1 }, { full: 1 }, { lives: 1 }]
  },
  rl: {
    does: [
      'It learns by losing. Every hit you take makes you 3% stronger, up to 30%.',
      'It learns more, up to 48%.',
      'It learns even more, up to 66%.'
    ],
    gives: { learn: 1 }
  },
  clustering: {
    does: ['Bugs that stand together share 13% of the pain.', 'They share 26% of it.', 'They share 39% of it.'],
    gives: { share: 0.13 }
  },
  backend: {
    does: ['Uptime. Your flame grows back slowly, all night.', 'It grows back twice as fast.', 'It grows back three times as fast.'],
    gives: { regen: 0.45 }
  },
  realtime: { does: ['Bugs near you lag. They move 11% slower.', 'They move 22% slower.', 'They move 33% slower.'], gives: { lag: 0.11 } },
  testing: {
    does: [
      'Catches one bite every 14 seconds, before it hurts.',
      'Catches one every 10 seconds.',
      'Catches one every 7 seconds.'
    ],
    gives: { net: 1 }
  },
  shipping: {
    does: ['Everything fits in one container. You can carry a fifth tool.', 'Every tool gets called 6% more often.', 'You can carry a sixth tool.'],
    gives: [{ slots: 1 }, { haste: 0.06 }, { slots: 1 }]
  },
  privacy: {
    does: ['After a bite, nobody can find you for a little longer.', 'They can’t find you for longer still.', 'You’re hardly there at all.'],
    gives: { hidden: 0.4 }
  },
  algorithms: {
    does: [
      'The shortest path. Whatever you throw flies faster and goes through one more bug.',
      'Faster again, and through two more.',
      'The fastest route there is, through three more.'
    ],
    gives: { pace: 0.14, pierce: 1 }
  },
  electronics: { does: ['Bugs that bite you get a shock.', 'A bigger shock.', 'A shock that jumps around.'], gives: { shock: 1 } },
  robots: { does: ['A small robot fetches sparks for you.', 'It gets faster.', 'It gets a friend.'], gives: { fetch: 1 } },
  ui: {
    does: ['Everything is a bit bigger and easier to hit with. +11% size.', '+22% size.', '+33% size.'],
    gives: { area: 0.11 }
  },
  brand: {
    does: ['Sparks come to you from 35% further away.', 'From 70% further away.', 'From twice as far away.'],
    gives: { pull: 0.35 }
  },
  motion: {
    does: ['You can dash 18% more often, and the dash hurts.', 'Even more often, and it hurts more.', 'You hardly touch the ground.'],
    gives: { dash: 1 }
  },
  maps: {
    does: ['You relight lamps 35% faster, and lit lamps burn bugs from further away.', '70% faster, and from further still.', 'Twice as fast. Nobody gets near a lamp.'],
    gives: { survey: 1 }
  },
  gamedesign: {
    does: ['Two more rerolls, and more cards for the skills you already have.', 'Two more rerolls, and better odds again.', 'Two more. The house always wins, and you’re the house.'],
    gives: { rerolls: 2, luck: 1 }
  },
  fiction: {
    does: ['A Big Bad Red Button turns up now and then. Press it.', 'It turns up more often.', 'It turns up all the time.'],
    gives: { button: 1 }
  },
  teaching: { does: ['You learn 10% more from every spark.', 'You learn 20% more.', 'You learn 30% more.'], gives: { wisdom: 0.1 } },
  company: {
    does: ['A co-founder. Every tool gets one more of whatever it does.', 'You raise a round. Everything hits 8% harder.', 'Your first hire. One more of everything again.'],
    gives: [{ extra: 1 }, { might: 0.08 }, { extra: 1 }]
  }
};

export const topOf = (id) => (tools[id] ? toolTop : knowTop);

// What a tool can do at a given level, before the know-how is added.
export function toolStats(id, level) {
  const stats = { ...tools[id].base };
  for (const [, gain] of tools[id].steps.slice(0, level - 1))
    for (const key in gain) stats[key] = (stats[key] || 0) + gain[key];
  return stats;
}

// What one level of know-how adds, and what all of them add up to.
export const step = (id, level) => (Array.isArray(knowhow[id].gives) ? knowhow[id].gives[level - 1] : knowhow[id].gives);
export function gains(id, level) {
  const sum = {};
  for (let i = 1; i <= level; i++) for (const [key, value] of Object.entries(step(id, i))) sum[key] = (sum[key] || 0) + value;
  return sum;
}

export function describe(id, level) {
  if (tools[id]) return level === 1 ? tools[id].does : tools[id].steps[level - 2][0];
  return knowhow[id].does[level - 1];
}

// `from` is the hour a bug first turns up on its own.
export const bugs = {
  offbyone: { name: 'Off-by-one', about: 'There is always one more than you counted.', hp: 9, speed: 1.42, r: 0.25, bite: 7, sparks: 1, from: 0 },
  typo: { name: 'Typo', about: 'Tiny. Everywhere.', hp: 4, speed: 2.25, r: 0.17, bite: 4, sparks: 1, from: 1 },
  nullmoth: { name: 'Null moth', about: 'It points at nothing and flies over walls.', hp: 13, speed: 1.75, r: 0.3, bite: 8, sparks: 1, from: 1, flies: true },
  merge: { name: 'Merge conflict', about: 'Squash it and you get both versions.', hp: 32, speed: 1.15, r: 0.42, bite: 11, sparks: 2, from: 2 },
  ours: { name: 'Ours', about: 'One half of a merge conflict.', hp: 11, speed: 1.75, r: 0.26, bite: 7, sparks: 1 },
  theirs: { name: 'Theirs', about: 'The other half.', hp: 11, speed: 1.75, r: 0.26, bite: 7, sparks: 1 },
  leak: { name: 'Memory leak', about: 'It grows for as long as you leave it.', hp: 24, speed: 0.85, r: 0.32, bite: 9, sparks: 3, from: 4 },
  heisen: { name: 'Heisenbug', about: 'Look at it and it’s somewhere else.', hp: 24, speed: 1.5, r: 0.32, bite: 10, sparks: 3, from: 4 },
  race: { name: 'Race condition', about: 'Two of them. Whoever gets there first wins.', hp: 24, speed: 1.6, r: 0.3, bite: 14, sparks: 3, from: 5 },
  stack: { name: 'Stack overflow', about: 'Take one off the top. Then the next one.', hp: 60, speed: 1.05, r: 0.38, bite: 10, sparks: 4, from: 5 },
  regress: { name: 'Regression', about: 'You already fixed this one.', hp: 34, speed: 1.35, r: 0.36, bite: 12, sparks: 3, from: 6 },
  deadlock: { name: 'Deadlock', about: 'Two of them, each waiting for the other. Neither lets go.', hp: 125, speed: 0.8, r: 0.6, bite: 18, sparks: 8, from: 7, heavy: true },
  loop: { name: 'Infinite loop', about: 'It goes round and round and round.', hp: 26, speed: 0, r: 0.32, bite: 9, sparks: 1 },
  legacy: { name: 'Legacy Code', about: 'Nobody remembers who wrote it.', hp: 1150, speed: 0.95, r: 1.2, bite: 22, sparks: 45, boss: true, heavy: true },
  scope: { name: 'Scope Creep', about: 'It was much smaller when we agreed to it.', hp: 5000, speed: 0.8, r: 1.0, bite: 22, sparks: 70, boss: true, heavy: true },
  deadline: { name: 'The Deadline', about: 'It moves. Always towards you.', hp: 32000, speed: 1.5, r: 1.35, bite: 26, sparks: 0, boss: true, heavy: true, flies: true }
};

// How much tougher every bug gets with each hour, and how that itself speeds up.
export const climb = { line: 0.33, curve: 0.155, ship: 0.07 };

// Sparks for the next level: some to begin with, some for every level you have,
// and more again the further you get. The first one is quick, the rest leave
// time to play with what you just got.
export const rungs = { start: 2, each: 5.2, more: 0.85, bend: 1.72 };

// Who comes at which hour, how many are out at once, and what the hour is called.
export const shifts = [
  { title: 'The lights are out', crowd: 16, rate: 1.7, mix: { offbyone: 1 } },
  { title: 'Null and void', crowd: 28, rate: 2.6, mix: { offbyone: 5, nullmoth: 3 }, swarm: 'typo' },
  { title: 'Merge conflicts', crowd: 38, rate: 3, mix: { offbyone: 5, nullmoth: 2, merge: 2 }, swarm: 'typo' },
  { title: 'Legacy Code', boss: 'legacy', crowd: 34, rate: 2.7, mix: { offbyone: 6, merge: 2 } },
  { title: 'It works on my machine', crowd: 58, rate: 4.2, mix: { offbyone: 4, nullmoth: 3, merge: 2, leak: 2, heisen: 2 }, swarm: 'typo', ring: true },
  { title: 'Race conditions', crowd: 72, rate: 5, mix: { offbyone: 4, race: 2, stack: 2, leak: 1, nullmoth: 3 }, swarm: 'nullmoth' },
  { title: 'Scope Creep', boss: 'scope', crowd: 58, rate: 4.4, mix: { offbyone: 5, heisen: 2, regress: 2, merge: 2 } },
  { title: 'You already fixed this', crowd: 98, rate: 7, mix: { regress: 4, offbyone: 4, stack: 2, race: 2, deadlock: 1, leak: 1 }, swarm: 'typo', ring: true },
  { title: 'The last hour', crowd: 125, rate: 9, mix: { offbyone: 5, nullmoth: 3, merge: 3, heisen: 2, race: 2, stack: 2, regress: 3, deadlock: 1, leak: 1 }, swarm: 'nullmoth', ring: true }
];

// Relighting a landmark helps you for the rest of the night.
export const landmarks = {
  skills: { name: 'The garage', gift: 'Home. The one light they missed.' },
  patio: { name: 'The house', gift: 'Somebody left the door open. A bigger flame, and all of it back.' },
  garden: { name: 'The garden', gift: 'The trees are back. Oranges fall now and then, and they’re good for you.' },
  library: { name: 'The library', gift: 'You read something. A free skill, and you learn faster.' },
  projects: { name: 'The cinema', gift: 'The spotlight finds you now and then. Everything hits harder in it.' },
  lookout: { name: 'The lookout', gift: 'The lighthouse is awake. Its beam sweeps the village.' }
};

export const clockAt = (seconds) => {
  const minutes = Math.min(NIGHT, Math.max(0, seconds)) * (60 / HOUR) + 21 * 60;
  const hour = Math.floor(minutes / 60) % 24,
    minute = Math.floor((minutes % 60) / 5) * 5;
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
};
