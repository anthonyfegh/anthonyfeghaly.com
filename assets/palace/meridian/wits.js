// What the computer thinks everything is worth. One point is roughly the
// difference between an even match and winning three in four. Nobody typed these
// in: it played itself thousands of times and kept what went with winning. Where to
// stand, from `bare` to `prize`, was settled by a tournament between a few opinions.
// To have it learn again: node tools/meridian-bot.mjs learn 3000
export const wits = {
  turn: -0.05,
  hits: [0, -2.18, -1.25, -0.5, 0.13, 0.37, 0.82],
  bare: [0, -0.5, -0.2],
  threat: [0, -0.8, -0.1],
  thin: [0, -0.25, -0.1],
  front: [0, 0, 0],
  prize: -0.09,
  rides: [0, 0.18, 0.48],
  out: [-0.56, -0.27, 0.03, 0.3, 0.48, 0.53, 0.45],
  letter: 0.05,
  hurt: -0.08,
  lantern: 0.22,
  many: -0.3,
  eleven: 3.14,
  parade: [0.52, 0.41, 0.52],
  wait: -0.1,
  cast: {
    lucky: 0.38, nova: 0.55, lobster: 0.31, spark: 0.42, rowdy: 0.63, frog: 0.95, oli: 0.74, queen: 1.51,
    pirate: 0.75, chairman: 0.86, intern: 0.45, blob: 0.59, guide: 0.31, lemar: 1.5, devil: 0.39,
    checker: 0.07, grandma: 0.34, atlas: 0.5, realist: 0.58, creed: 0.28, bert: 0.33, twin: 0.58,
    flower: 0.52, dreamer: 0.63, optimist: 0.39, steff: 0.41
  },
  hand: {
    lucky: 0.39, nova: 0.53, lobster: 0.29, spark: 0.42, rowdy: 0.47, frog: 0.67, oli: 0.28, queen: 0.52,
    pirate: 0.66, chairman: 0.35, intern: 0.33, blob: 0.35, guide: 0.52, lemar: 0.14, devil: 0.38,
    checker: 0.41, grandma: 0.42, atlas: 0.24, realist: 0.48, creed: 0.37, bert: 0.49, twin: 0.4,
    flower: 0.44, dreamer: 0.19, optimist: 0.24, steff: 0.76, eclipse: 0.32, noon: 0.13, meteors: 0.43,
    lightning: 0.4, lion: 0.31, hail: 0.42, dusk: 0.25, storm: 0.24, aurora: 0.46, wish: 0.22
  },
  coming: {
    eclipse: 0, noon: 0.19, meteors: 1.81, lightning: 0.68, lion: 0.56, hail: 0, dusk: 0.2, storm: -0.02,
    aurora: 0.72, wish: 0
  },
  project: {
    robot: 0.14, brain: 0.58, office: 0.63, odysseus: 0.37, moodscape: 0.06, ecomute: 0.36, femme: 0.55,
    reachy: 0.49, smartpot: 0.04, company: 0.25, council: 0.28, joker: 0.6, voice: 0.3, forge: 0.27,
    tones: 0.52, helpqueue: 0.78, balatro: 0.48, founders: 0.23, jammin: 0.61, buddy: 0.13, co: 0.63,
    clones: 0.38, studio: -0.1, wiggy: 0.29, olive: 0.02, olivio: 0.01, harmonize: 0.05, hedit: 0.32,
    observatory: 0.05, clawdio: -0.06, bondie: 0.58, course: 0.4, wrapped: 0.75, openclaw: 0.05
  },
  taste: {
    robot: 0.05, brain: 0.22, office: 0.2, odysseus: -0.17, moodscape: -0.05, ecomute: -0.33, femme: 0.07,
    reachy: 0.1, smartpot: 0.05, company: -0.03, council: -0.03, joker: 0.13, voice: -0.11, forge: -0.07,
    tones: -0.08, helpqueue: 0.13, balatro: 0.06, founders: -0.18, jammin: 0.23, buddy: -0.3, co: 0.21,
    clones: -0.07, studio: -0.01, wiggy: -0.15, olive: -0.06, olivio: -0.18, harmonize: 0.12, hedit: -0.02,
    observatory: -0.28, clawdio: -0.36, bondie: 0.26, course: 0.29, wrapped: 0.26, openclaw: 0.1
  }
};
