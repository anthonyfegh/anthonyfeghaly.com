// What the skills ship. A skill that can't get any better is ready to ship a
// project of its own, and two skills that built something together can ship that
// one too. All 42 are pages on this site: the names and lines are the ones there
// (tools/dawn.test.mjs checks), and `does` is what they do to bugs.
import { skills, tools } from './rules.js';

// tools/entrance.py looks for `project: '…'` here to pack the posters offline.
export const ships = {
  /* ---------------- the tools ---------------- */
  python: {
    project: 'helpqueue',
    name: 'Help queue',
    does: 'Bugs put their hands up. Whoever is struggling most gets dealt with first, then the next.',
    line: 'Who gets help first? Whoever is struggling most.',
    stats: { damage: 70, every: 0.3, count: 8, reach: 6.5 }
  },
  typescript: {
    project: 'observatory',
    name: 'Blueprint Observatory',
    does: 'Unrolls a blueprint under a crowd and explains every bug on it. From then on, everything hurts them more.',
    line: 'I asked for every file to be explained.',
    stats: { damage: 62, every: 2.6, count: 1, reach: 2.9, life: 5 }
  },
  javascript: {
    project: 'founders',
    name: 'AI for Founders',
    does: 'Four workbooks grow legs, run after bugs and snap shut.',
    line: 'Four classes at IE, and a workbook for each one.',
    stats: { damage: 40, every: 0.62, count: 4, reach: 0.95, pace: 5.4 }
  },
  sql: {
    project: 'ecomute',
    name: 'EcoMute',
    does: 'E-bikes ride straight through the crowd. They tell you how long it will take before they leave.',
    line: 'How long will the ride take? It knows before you start pedalling.',
    stats: { damage: 52, every: 1.15, count: 2, reach: 7, pace: 11, pierce: 60, push: 4 }
  },
  c: {
    project: 'waveform',
    name: 'Waveform generator',
    does: 'Four shapes of sound. Sine is wide, triangle is hard, sawtooth cuts and square pushes back.',
    line: 'One keypad, one chip, four shapes of sound.',
    stats: { damage: 17, every: 0.16, count: 4, reach: 6.6, wide: 0.6, pace: 0.75 }
  },
  csharp: {
    project: 'joker',
    name: 'The Last Joker',
    does: 'Three selves at once. J glides around you, I jumps twice, L climbs walls.',
    line: 'One card, three selves. Each one can do something the others can’t.',
    stats: { damage: 34, every: 1.55, count: 1, reach: 4.6, life: 2.2, pace: 9 }
  },
  java: {
    project: 'blobs',
    name: 'Virtual World',
    does: 'Green blobs find the shortest way to the nearest bug. Well-fed blobs split in two.',
    line: 'Little people look for trees. Green blobs look for little people.',
    stats: { damage: 20, every: 0.34, count: 5, reach: 0.72, pace: 4.3 }
  },
  orchestration: {
    project: 'jammin',
    name: 'Jammin’',
    does: 'A conductor and seven specialists play on the beat. Every eighth beat, the drop.',
    line: 'Describe a song and it builds the tracks. Then you can pull it apart.',
    stats: { damage: 24, count: 7, reach: 1.15, ring: 2.5, burst: 78 }
  },
  mcp: {
    project: 'femme',
    name: 'FemmeDyptique',
    does: 'Two friends walk around you with a live cable between them.',
    line: 'Two friends, one song, and Claude at the controls of Ableton.',
    stats: { damage: 38, every: 0.24, count: 1, reach: 3.35, pace: 1.95, stun: 0.12 }
  },
  speech: {
    project: 'robot',
    name: 'The robot',
    does: 'It has nine emotions, and every one of them is loud.',
    line: 'A Raspberry Pi with one eye, nine emotions and a Southern accent.',
    stats: { damage: 60, every: 1.5, count: 1, reach: 4.4, push: 8 }
  },
  vision: {
    project: 'reachy',
    name: 'Reachy Mini',
    does: 'It remembers every kind of bug it has met. All your tools hit those harder.',
    line: 'It sees a face and remembers the name.',
    stats: { damage: 10, every: 0.2, count: 4, reach: 8.4, ramp: 2.4 }
  },
  dsp: {
    project: 'tones',
    name: 'Phone tones',
    does: 'Lays a phone keypad on the ground and dials. It hurts most where the row and the column cross.',
    line: 'Every key on a phone is two notes. This listens and tells you the number.',
    stats: { damage: 31, every: 0.34, reach: 2.6, life: 4 }
  },
  music: {
    project: 'harmonize',
    name: 'Harmonize',
    does: 'You play the melody and it sings the third above. Bugs caught in both shatter.',
    line: 'Drop in any song. It finds the melody, then teaches you the harmony.',
    stats: { damage: 14, count: 2, reach: 4.7 }
  },
  type: {
    project: 'wiggy',
    name: 'Wiggy',
    does: 'The letters hold hands. A whole word swings around you and hits everything it crosses.',
    line: 'Type in Latin letters, get Arabic, then bend it.',
    stats: { damage: 42, every: 0.2, count: 1, reach: 4.4, pace: 2.6, wide: 0.55 }
  },
  pixel: {
    project: 'office',
    name: 'Gym Command Center',
    does: 'Luna, Kai, Nova and Atlas clock in. One rings, one books, one throws stars, one builds charts.',
    line: 'Before Olivio was Olivio, it was four AI employees in a pixel office.',
    stats: { damage: 46, every: 1.15, count: 4, reach: 1.7 }
  },
  physics: {
    project: 'chess',
    name: 'Chess 2.0',
    does: 'A chessboard unfolds under you and explodes. 1.2 seconds later, everything flies home.',
    line: 'I made a chessboard. Then I made it explode.',
    stats: { damage: 90, every: 3.2, count: 1, reach: 3.4, push: 10 }
  },

  /* ---------------- the know-how ---------------- */
  swift: {
    project: 'bondie',
    name: 'BondIE',
    does: 'Bugs near each other grow a bond. At 0.85 it shows, and that’s the end of both of them.',
    line: 'Your circle, and the circles it touches.',
    stats: { damage: 64, every: 0.1, count: 6, reach: 5.5, hop: 2.1 }
  },
  toolcalling: {
    project: 'clawdio',
    name: 'Clawdio',
    does: 'A lobster that pinches. Every fourth pinch, he calls one of your tools again.',
    line: 'My first AI assistant, made out of text files.',
    stats: { damage: 66, every: 0.55, count: 1, reach: 0.85, pace: 4.8 }
  },
  memory: {
    project: 'brain',
    name: 'The Brain',
    does: 'It remembers where you walked. Then it dreams, and the dream walks there again.',
    line: 'One long conversation with an AI that never forgot, and dreamed at night.',
    stats: { damage: 98, every: 4, count: 1, reach: 1.05 }
  },
  runtimes: {
    project: 'odysseus',
    name: 'Odysseus',
    does: 'A ship sails around you. Its waves slow bugs down and wear them out.',
    line: 'A place to run AI agents on your own computer.',
    stats: { damage: 24, every: 0.42, count: 1, reach: 3, life: 2.2, wide: 0.8 }
  },
  multimodel: {
    project: 'council',
    name: 'LLM Council',
    does: 'Four characters argue about the toughest bug. They vote, and the hammer comes down.',
    line: 'You ask one question. Characters you invented argue about it, and then you get one answer.',
    stats: { damage: 265, every: 3.7, count: 1, reach: 1.9 }
  },
  local: {
    project: 'voice',
    name: 'Voice Cloning Wizard',
    does: 'Records three seconds of your night, then plays it all back as one shout.',
    line: 'Three seconds of your voice is enough.',
    stats: { damage: 50, every: 3, count: 1, reach: 3.7, share: 0.016 }
  },
  imagegen: {
    project: 'openclaw',
    name: 'OpenClaw Office',
    does: 'Draws an office around a crowd. Nobody leaves until the furniture has landed.',
    line: 'Give it a company’s website, and it draws that company’s office.',
    stats: { damage: 70, every: 5, count: 5, reach: 2.3, life: 2.3 }
  },
  simulation: {
    project: 'clones',
    name: 'The Clone Diaries',
    does: 'Three copies of you split off, live their own lives and go out with a bang.',
    line: 'Twins raised apart, except the twins are AI.',
    stats: { damage: 21, every: 0.38, count: 3, reach: 0.85, life: 6.5, pace: 4.4 }
  },
  rl: {
    project: 'balatro',
    name: 'Balatro AI',
    does: 'Deals poker hands. It learns, so the hands get better all night.',
    line: 'I taught a computer to play Balatro by letting it lose.',
    stats: { damage: 29, every: 1.2, count: 5, reach: 7.5, pace: 9.5, pierce: 4 }
  },
  clustering: {
    project: 'olivio',
    name: 'Olivio',
    does: 'Oli jumps from crowd to crowd. When he squashes enough of them, he brings you some light back.',
    line: 'Olivio notices who is slipping away, and writes the message that brings them back.',
    stats: { damage: 43, every: 0.9, reach: 2, count: 1 }
  },
  backend: {
    project: 'co',
    name: 'co',
    does: 'Turns strangers into friends. They walk with you and bump into everybody else.',
    line: 'We turn campus strangers into lifelong friends.',
    stats: { damage: 42, every: 2.2, count: 3, reach: 5, life: 6, pace: 3.8 }
  },
  realtime: {
    project: 'quiz',
    name: 'QuizMaster',
    does: 'Four answers light up around you, and the right one goes off. Three in a row count for more.',
    line: 'A quiz for one became a live show for thirty.',
    stats: { damage: 150, every: 3, count: 1, reach: 1.45 }
  },
  testing: {
    project: 'hedit',
    name: 'hedit',
    does: 'Selects three rows of bugs and deletes them. It also keeps a backup of your flame.',
    line: 'I needed to fix a slide, so I made the tool.',
    stats: { damage: 74, every: 2.7, count: 3, reach: 6.2, wide: 0.56 }
  },
  shipping: {
    project: 'forge',
    name: 'IE Forge',
    does: 'You carry the globe, made of 6,066 dots. It burns what it touches and sends sparks to four cities.',
    line: 'A home for IE’s entrepreneurs, one city at a time.',
    stats: { damage: 8, every: 0.25, reach: 2.15, count: 4, push: 1.1, burst: 22 }
  },
  privacy: {
    project: 'wrapped',
    name: 'A gym’s Wrapped',
    does: 'Every bug you squash fills the olive. When it’s full it goes off, one dot for every bug.',
    line: 'A year at the gym, told back to the person who did the work.',
    stats: { damage: 48, count: 26, reach: 0.17, pace: 9, pierce: 3 }
  },
  algorithms: {
    project: 'moodscape',
    name: 'Moodscape',
    does: 'The ground changes colour with your night. Five moods, and each one does something else.',
    line: 'A diary that changes colour with you.',
    stats: { damage: 21, every: 0.4, reach: 3.3 }
  },
  electronics: {
    project: 'smartpot',
    name: 'Smart Pot',
    does: 'Leaves pots behind that water every bug in reach. A well-used pot flowers.',
    line: 'A plant pot that waters itself.',
    stats: { damage: 12, every: 2.8, count: 3, reach: 4.4, life: 13, rate: 0.32, push: 0.8 }
  },
  robots: {
    project: 'buddy',
    name: 'Claude Buddy',
    does: 'Your robot turns out to be a pet. It still fetches, and now it pounces.',
    line: 'Type your name and meet your pet. It will always be the same one.',
    stats: { damage: 56, every: 1.3, count: 1, reach: 1.2 }
  },
  ui: {
    project: 'studio',
    name: 'The Studio',
    does: 'Takes a polaroid of a crowd. Whoever is in the picture stays in the picture.',
    line: 'Every piece I’ve been working on, pinned up, warts and all.',
    stats: { damage: 42, every: 3.2, count: 1, reach: 1.75, life: 2.1 }
  },
  brand: {
    project: 'site',
    name: 'oliviolabs.com',
    does: 'A field of thin lines turns with you. It keeps bugs away, and the tips are sharp.',
    line: 'Kate made these lines follow you, then tuned them until they were whisper-quiet.',
    stats: { damage: 25, every: 0.3, reach: 2.7, push: 2.2 }
  },
  motion: {
    project: 'olive',
    name: 'The olive',
    does: 'A giant olive rolls around you. Bugs stick to it until it shakes them off.',
    line: 'OpenClaw had a sleeping lobster. I wanted an olive.',
    stats: { damage: 29, every: 0.25, count: 1, reach: 0.95, life: 2.8, burst: 110 }
  },
  maps: {
    project: 'house',
    name: 'Dream Home',
    does: 'Two houses drop on the crowd. The one you like stays, and bugs keep walking into it.',
    line: 'House hunting for people who don’t know what they want.',
    stats: { damage: 82, every: 3.5, count: 2, reach: 1.75, life: 2.6 }
  },
  gamedesign: {
    project: 'santa',
    name: 'Lucky Santa',
    does: 'Presents for everybody, and they all go off. The Lucky One gets two.',
    line: 'Secret Santa, but one person is the Lucky One.',
    stats: { damage: 33, every: 2.8, count: 5, reach: 0.95 }
  },
  fiction: {
    project: 'astronaut',
    name: 'Last Astronaut',
    does: 'A giant frog turns up for ten seconds at a time. It’s hungry.',
    line: 'Marooned beyond the stars, with four test tubes and a Big Bad Red Button.',
    stats: { damage: 240, every: 0.55, count: 1, reach: 4.4, life: 10 }
  },
  teaching: {
    project: 'course',
    name: 'AI agents, from zero',
    does: 'Six students follow you and throw what they’ve learned. They get better after every class.',
    line: 'Would a smart intern succeed at this task, given only your written brief?',
    stats: { damage: 26, every: 1.5, count: 6, reach: 6.5, pace: 12, pierce: 1 }
  },
  company: {
    project: 'company',
    name: 'The Living Company',
    does: 'Your flame gets a heartbeat. Every beat hurts, and sick bugs pass it on.',
    line: 'A company is not a machine. It is a living system.',
    stats: { damage: 44, every: 1.05, reach: 2.9, life: 4 }
  }
};

export const projects = Object.entries(ships).map(([skill, ship]) => ({ skill, ...ship }));
export const projectOf = Object.fromEntries(projects.map((project) => [project.project, project]));

// Who else built what. Any two of a crew, both at their top level, ship the
// project together. The skill that ships it alone isn't on the list. Where each
// one comes from: the Skills page, or the project's own page and files.
export const crews = {
  olivio: ['sql', 'toolcalling', 'company'], // 103 migrations, 16 tools, two founders
  site: ['motion', 'company'], // the lines that follow you, and four headlines in one year
  forge: ['typescript', 'maps'], // 480 files and a globe
  bondie: ['algorithms', 'simulation'], // the hidden number, and 48 people who don't exist
  wrapped: ['realtime', 'motion', 'clustering'], // the live quiz, the film, the nicknames
  co: ['ui', 'motion'], // a landing page and its background
  ecomute: ['python', 'backend', 'testing'], // FastAPI, for a Python course, with 53 tests
  brain: ['runtimes', 'motion'], // it ran by itself every night and made films
  council: ['orchestration', 'fiction'], // characters, and a chairman
  voice: ['speech', 'ui'], // record, write, listen
  clones: ['multimodel', 'fiction'], // Opus, Sonnet and the tale of the Drowned Bell
  odysseus: ['teaching', 'shipping', 'testing'], // one file for a class, 436 addresses checked
  course: ['orchestration', 'runtimes'], // a crew of agents that wake up on their own
  founders: ['teaching', 'mcp', 'privacy', 'company'], // connectors, and nothing leaves your computer
  quiz: ['gamedesign', 'ui'], // streaks, and a leaderboard worth looking at
  helpqueue: ['teaching', 'algorithms'], // two lines decide the order
  hedit: ['javascript', 'python', 'ui'], // the overlay, the app and the editor
  jammin: ['testing', 'toolcalling', 'dsp', 'music'], // 220 tests, 38 tools, an equaliser
  femme: ['music', 'toolcalling'], // E minor Phrygian, 248 instruments
  harmonize: ['dsp', 'local', 'teaching'], // it finds the melody in your browser and teaches it
  waveform: ['electronics', 'dsp'], // a keypad and four waves
  smartpot: ['c', 'type'], // written in C, with a flower that was typed
  reachy: ['robots', 'memory'], // it remembers your name
  robot: ['robots', 'electronics', 'vision', 'pixel'], // one eye and 256 lights
  santa: ['algorithms', 'testing'], // the draw, tried 100,000 times
  openclaw: ['pixel', 'brand'], // an office in the company's own colours
  office: ['ui', 'company'], // before Olivio was Olivio
  buddy: ['python', 'algorithms'], // your name, hashed
  clawdio: ['memory', 'runtimes'], // a diary and a folder of text files
  joker: ['gamedesign', 'physics'], // half the gravity, two jumps
  chess: ['csharp', 'motion'] // everything flies home in 1.2 seconds
};

// The projects these skills could ship in pairs, one pair for each.
export function teamsOf(ids) {
  const list = [];
  for (const project in crews) {
    const team = crews[project].filter((id) => ids.includes(id));
    if (team.length > 1) list.push({ project, team: team.slice(0, 2) });
  }
  return list;
}
// Everybody a skill has built something with, and what it was.
export const partnersOf = (id) =>
  Object.entries(crews).flatMap(([project, crew]) =>
    crew.includes(id) ? crew.filter((skill) => skill !== id).map((skill) => ({ skill, project })) : []
  );
// Tools are stronger than know-how, and so is what they ship.
export const shipsHard = (project) => !!tools[projectOf[project].skill];
export const nameOf = (id) => skills[id].name;
