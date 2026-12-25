// Every card in Meridian, and nothing else. The rules live in rules.js.
//
// The numbers are Radlands' numbers: 34 camps, 46 people of 26 kinds, 20 events
// of 10 kinds, the same costs, and the same effects when a card is discarded.
//
// `does` is a list of abilities. `face` is what the card shows, in signs (see
// signs.js), and `per` next to it is what makes it cheaper. `text` says the same in a
// whole sentence, for whoever asks. `go` spells it out in steps that rules.js knows,
// `if` is a condition, and `arrive` is what happens when a character joins.
//
// `traits` go on by themselves: `when` is "arrive" or "always", and with `early` it only
// matters while the card is still in your hand. `draw` is how many cards a project puts
// in your opening hand.

// What you get for discarding a card, in the words of "Discard it to …".
export const tosses = {
  jab: 'damage one of their front characters',
  heal: 'heal one of your cards',
  draw: 'draw a card',
  cheer: 'cheer',
  anomaly: 'gain an anomaly',
  light: 'gain 1 light'
};
const front = { text: 'Damage one of their front cards.', face: '{damage}', go: [['damage']] },
  cheer = { text: 'Cheer. The Parade sets off, or moves a step closer.', face: '{cheer}', go: [['cheer']] };

export const projects = {
  robot: {
    name: 'The robot',
    draw: 2,
    does: [
      {
        cost: 2,
        text: 'Damage this project, then damage one of their front cards.',
        face: '{damage} itself {>} {damage}',
        go: [['self'], ['damage']]
      }
    ]
  },
  brain: {
    name: 'The Brain',
    draw: 1,
    does: [
      {
        cost: 0,
        text: 'Damage this project, then heal all your other cards.',
        face: '{damage} itself {>} {heal} all',
        go: [['self'], ['healAll']]
      }
    ],
    traits: [{ when: 'always', text: 'It can’t be healed.', face: '{!heal}' }]
  },
  office: {
    name: 'Gym Command Center',
    draw: 1,
    does: [
      {
        cost: 2,
        text: 'If you have 4 or more characters, damage any one of their projects.',
        face: '4+ characters: {damage} any project',
        if: 'four',
        go: [['damage', 'anyProject']]
      }
    ]
  },
  odysseus: {
    name: 'Odysseus',
    draw: 1,
    does: [
      {
        ...front,
        cost: 3,
        less: 'lost',
        per: '{light:−1} per lost project',
        text: 'Damage one of their front cards. Costs 1 less for each project you have lost.'
      }
    ]
  },
  moodscape: {
    name: 'Moodscape',
    draw: 1,
    does: [
      {
        cost: 2,
        text: 'Destroy this project and every character in play, yours too.',
        face: '{destroy} itself and everyone',
        go: [['selfDestroy'], ['wipe']]
      }
    ]
  },
  ecomute: {
    name: 'EcoMute',
    draw: 1,
    does: [
      {
        cost: 1,
        text: 'Move this project one place forward in its lane. The third time, it goes home and they must destroy one of their projects.',
        face: '{move} 3rd time: {destroy} project',
        go: [['ride']]
      }
    ]
  },
  femme: {
    name: 'FemmeDyptique',
    draw: 1,
    does: [
      {
        cost: 3,
        text: 'Destroy any one of their damaged projects.',
        face: '{destroy} any damaged project',
        go: [['destroy', 'hurtProject']]
      }
    ]
  },

  reachy: {
    name: 'Reachy Mini',
    draw: 1,
    does: [
      {
        cost: 0,
        text: 'Destroy one of your characters, then draw a card.',
        face: '{destroy} yours {>} {draw}',
        go: [['spare'], ['draw', 1]]
      }
    ]
  },
  smartpot: {
    name: 'Smart Pot',
    draw: 2,
    does: [
      {
        cost: 0,
        text: 'Destroy one of your characters, then gain 1 light.',
        face: '{destroy} yours {>} {light}',
        go: [['spare'], ['light', 1]]
      }
    ]
  },
  company: {
    name: 'The Living Company',
    draw: 1,
    does: [
      {
        cost: 0,
        text: 'Destroy one of your characters, then heal one of your cards.',
        face: '{destroy} yours {>} {heal}',
        go: [['spare'], ['heal']]
      }
    ]
  },
  council: {
    name: 'LLM Council',
    draw: 1,
    does: [
      {
        cost: 1,
        text: 'Destroy one of your characters. Then they must destroy one of theirs.',
        face: '{destroy} yours {>} {destroy} theirs',
        go: [['spare'], ['theyLose']]
      }
    ]
  },
  joker: {
    name: 'The Last Joker',
    draw: 1,
    does: [
      {
        cost: 2,
        text: 'Damage any one of their cards, then destroy one of your characters.',
        face: '{damage} any card {>} {destroy} yours',
        go: [['damage', 'any'], ['spare']]
      }
    ]
  },
  voice: {
    name: 'Voice Cloning Wizard',
    draw: 1,
    does: [
      {
        cost: 0,
        text: 'Choose one of your damaged characters. Use its ability at the usual cost, then destroy it.',
        face: '{use} damaged {>} {destroy} it',
        go: [['lastWords']]
      }
    ]
  },

  forge: {
    name: 'IE Forge',
    draw: 1,
    does: [{ ...front, cost: 2 }]
  },
  tones: {
    name: 'Phone tones',
    draw: 0,
    does: [
      {
        cost: 1,
        text: 'Damage one of their front cards. This has to be your only ability this turn.',
        face: 'only ability: {damage}',
        if: 'solo',
        go: [['damage']]
      }
    ]
  },
  helpqueue: {
    name: 'Help queue',
    draw: 0,
    does: [
      {
        cost: 1,
        text: 'They choose one of their own cards. Damage it.',
        face: '{damage} their choice',
        go: [['damage', 'theirPick']]
      }
    ]
  },
  balatro: {
    name: 'Balatro AI',
    draw: 1,
    does: [
      {
        cost: 2,
        text: 'They choose: destroy one of their characters, or discard 2 cards.',
        face: 'their choice: {destroy} character {/} {discard:×2}',
        go: [['fold']]
      }
    ]
  },
  founders: {
    name: 'AI for Founders',
    draw: 1,
    does: [
      {
        cost: 3,
        text: 'Destroy one of their front characters.',
        face: '{destroy} character',
        go: [['destroy', 'front']]
      }
    ]
  },

  jammin: {
    name: 'Jammin’',
    draw: 1,
    does: [{ ...cheer, cost: 1 }]
  },
  buddy: {
    name: 'Claude Buddy',
    draw: 1,
    does: [
      { ...cheer, cost: 2 },
      { cost: 2, text: 'Heal one of your cards.', face: '{heal}', go: [['heal']] }
    ]
  },
  co: {
    name: 'co',
    draw: 1,
    does: [
      {
        cost: 2,
        text: 'Cheer, so that the Parade moves a step closer. Then gain an anomaly.',
        face: '{cheer} {>} {anomaly}',
        go: [['cheer'], ['anomaly', 1]]
      }
    ]
  },
  clones: {
    name: 'The Clone Diaries',
    draw: 1,
    does: [
      {
        ...front,
        cost: 3,
        less: 'anomalies',
        per: '{light:−1} per {anomaly}',
        text: 'Damage one of their front cards. Costs 1 less for each of your anomalies.'
      }
    ]
  },
  studio: {
    name: 'The Studio',
    draw: 2,
    does: [
      {
        cost: 2,
        text: 'Draw 2 cards, then discard one of them.',
        face: '{draw:×2} {>} {discard}',
        go: [['sift', 2, 1]]
      }
    ]
  },
  wiggy: {
    name: 'Wiggy',
    draw: 1,
    does: [
      {
        cost: 1,
        text: 'If you have no more than one character, gain an anomaly.',
        face: 'max 1 character: {anomaly}',
        if: 'few',
        go: [['anomaly', 1]]
      }
    ]
  },
  olive: {
    name: 'The olive',
    draw: 2,
    does: [
      {
        cost: 0,
        text: 'Discard a card, then gain either 1 light or an anomaly.',
        face: '{discard} {>} {light} {/} {anomaly}',
        go: [['feed'], ['either', 'light', 'anomaly']]
      }
    ]
  },
  olivio: {
    name: 'Olivio',
    draw: 1,
    does: [
      {
        cost: 2,
        text: 'Heal one of your characters. It can act again this turn.',
        face: '{heal} character {>} {ready}',
        go: [['revive']]
      }
    ]
  },
  harmonize: {
    name: 'Harmonize',
    draw: 2,
    does: [
      {
        cost: 1,
        text: 'If 2 or more characters joined you this turn, heal one of your cards.',
        face: '2+ new characters: {heal}',
        if: 'duet',
        go: [['heal']]
      }
    ]
  },
  hedit: {
    name: 'hedit',
    draw: 1,
    does: [
      {
        cost: 2,
        text: 'Rebuild one of your destroyed projects. It comes back damaged.',
        face: '{rebuild}',
        go: [['rebuild']]
      }
    ]
  },
  observatory: {
    name: 'Blueprint Observatory',
    draw: 1,
    does: [
      {
        cost: 1,
        text: 'Turn over one of your anomalies. A character takes its place, an event goes to your hand.',
        face: '{reveal} {anomaly}',
        go: [['reveal']]
      }
    ]
  },

  clawdio: {
    name: 'Clawdio',
    draw: 1,
    does: [
      {
        cost: 1,
        text: 'Move any event one step closer, yours or theirs.',
        face: 'any {event:−1}',
        go: [['advance']]
      }
    ]
  },
  bondie: {
    name: 'BondIE',
    draw: 1,
    does: [
      {
        cost: 1,
        text: 'If an event happened this turn, damage one of their front cards.',
        face: 'after an {event}: {damage}',
        if: 'happened',
        go: [['damage']]
      }
    ]
  },

  course: {
    name: 'AI agents, from zero',
    draw: 1,
    does: [],
    traits: [
      {
        when: 'always',
        text: 'Once a turn, a character you play in this lane costs 1 less if nobody is in it yet.',
        face: 'first one here {light:−1}'
      }
    ]
  },
  wrapped: {
    name: 'A gym’s Wrapped',
    draw: 1,
    does: [],
    traits: [
      {
        when: 'always',
        text: 'You win the first time the deck is down to 11 cards.',
        face: '11 cards left: {win}'
      }
    ]
  },
  openclaw: {
    name: 'OpenClaw Office',
    draw: 2,
    does: [
      {
        cost: 0,
        text: 'Play a character and use its ability at once, paying for both. Then damage it.',
        face: '{arrive} {>} {use} {>} {damage} it',
        go: [['dropIn']]
      }
    ]
  }
};

export const cast = {
  lucky: {
    name: 'The Lucky One',
    copies: 2,
    cost: 1,
    toss: 'light',
    does: [
      {
        ...front,
        cost: 2,
        text: 'Damage one of their front cards. If it’s a project, draw a card.',
        face: '{damage} {>} project: {draw}',
        go: [['damage', 'front', 'draw']]
      }
    ]
  },
  nova: {
    name: 'Nova',
    copies: 2,
    cost: 1,
    toss: 'heal',
    does: [{ cost: 2, text: 'Damage any one of their cards.', face: '{damage} any card', go: [['damage', 'any']] }]
  },
  lobster: {
    name: 'The Dreaming Lobster',
    copies: 2,
    cost: 1,
    toss: 'draw',
    does: [
      {
        cost: 1,
        text: 'If they have an event coming, damage one of their front cards.',
        face: 'their {event}: {damage}',
        if: 'coming',
        go: [['damage']]
      }
    ],
    traits: [
      {
        when: 'arrive',
        text: 'When it arrives, you may push all their events back a step.',
        face: 'all their {event:+1}'
      }
    ],
    arrive: [['pushBack']]
  },
  spark: {
    name: 'Spark',
    copies: 2,
    cost: 1,
    toss: 'jab',
    does: [
      {
        cost: 1,
        text: 'Damage a project of theirs that has nobody in front of it.',
        face: '{damage} project',
        go: [['damage', 'project']]
      }
    ]
  },
  rowdy: {
    name: 'The Rowdy Robot',
    copies: 2,
    cost: 1,
    toss: 'jab',
    does: [{ ...front, cost: 1 }],
    traits: [
      {
        when: 'arrive',
        text: 'When it arrives, draw a card, then damage this character.',
        face: '{draw} {>} {damage} itself'
      }
    ],
    arrive: [['draw', 1], ['self']]
  },
  frog: {
    name: 'The Giant Frog',
    copies: 2,
    cost: 1,
    toss: 'jab',
    does: [
      {
        cost: 0,
        text: 'Damage one of their front cards, heal one of your cards, or do both. Then damage this character.',
        face: '{damage} and/or {heal} {>} {damage} itself',
        go: [['damage', 'front', null, 'may'], ['heal', 'may'], ['self']]
      }
    ]
  },
  oli: {
    name: 'Oli',
    star: true,
    copies: 1,
    cost: 3,
    toss: 'anomaly',
    does: [{ ...front, cost: 1 }],
    traits: [
      {
        when: 'always',
        text: 'All your characters can act on the turn they arrive, Oli too.',
        face: 'yours arrive {ready}'
      }
    ]
  },
  queen: {
    name: 'The Queen',
    star: true,
    copies: 1,
    cost: 3,
    toss: 'anomaly',
    does: [
      {
        cost: 2,
        text: 'Damage every card in one of their lanes.',
        face: '{damage} a whole lane',
        go: [['lane', 'damage']]
      }
    ]
  },
  pirate: {
    name: 'The Pirate',
    copies: 2,
    cost: 2,
    toss: 'cheer',
    does: [{ ...front, cost: 1 }],
    traits: [
      {
        when: 'always',
        early: true,
        text: 'Costs nothing to play in a lane where you have lost the project.',
        face: 'lost project: {light:0}'
      }
    ]
  },
  chairman: {
    name: 'The Chairman',
    star: true,
    copies: 1,
    cost: 3,
    toss: 'anomaly',
    does: [{ ...front, cost: 1 }],
    traits: [
      { when: 'always', text: 'All your characters can do this too.', face: 'all yours: {damage}' },
      { when: 'arrive', text: 'When the Chairman arrives, gain an anomaly.', face: '{anomaly}' }
    ],
    arrive: [['anomaly', 1]]
  },
  intern: {
    name: 'The Smart Intern',
    copies: 2,
    cost: 1,
    toss: 'cheer',
    does: [
      { cost: 1, text: 'Gain an anomaly.', face: '{anomaly}', go: [['anomaly', 1]] },
      {
        cost: 1,
        text: 'If you have an anomaly, damage one of their front cards.',
        face: 'with {anomaly}: {damage}',
        if: 'anomaly',
        go: [['damage']]
      }
    ]
  },
  blob: {
    name: 'The Green Blob',
    copies: 2,
    cost: 1,
    toss: 'draw',
    does: [
      {
        cost: 0,
        text: 'Destroy one of your characters, then damage one of their front cards.',
        face: '{destroy} yours {>} {damage}',
        go: [['spare'], ['damage']]
      }
    ]
  },
  guide: {
    name: 'The Guide',
    copies: 2,
    cost: 1,
    toss: 'cheer',
    does: [
      {
        cost: 1,
        text: 'Damage one of their front cards. Then they damage one of yours.',
        face: '{damage} {>} {damage} yours',
        go: [['damage'], ['back']]
      }
    ],
    traits: [{ when: 'arrive', text: 'When the Guide arrives, gain an anomaly.', face: '{anomaly}' }],
    arrive: [['anomaly', 1]]
  },
  lemar: {
    name: 'Lemar',
    star: true,
    copies: 1,
    cost: 4,
    toss: 'anomaly',
    does: [
      { cost: 1, text: 'Destroy any one of their projects.', face: '{destroy} any project', go: [['destroy', 'anyProject']] }
    ]
  },
  devil: {
    name: 'The Devil’s Advocate',
    copies: 2,
    cost: 1,
    toss: 'cheer',
    does: [
      {
        cost: 2,
        text: 'Destroy one of their front characters.',
        face: '{destroy} character',
        go: [['destroy', 'front']]
      }
    ]
  },
  checker: {
    name: 'The Risk Checker',
    copies: 2,
    cost: 1,
    toss: 'draw',
    does: [
      {
        cost: 1,
        text: 'Destroy all their damaged characters.',
        face: '{destroy} damaged characters',
        go: [['sweep', 'hurt']]
      }
    ]
  },
  grandma: {
    name: 'Grandma',
    copies: 2,
    cost: 1,
    toss: 'cheer',
    does: [
      { cost: 1, text: 'Damage one of their front characters.', face: '{jab}', go: [['jab']] }
    ]
  },
  atlas: {
    name: 'Atlas',
    star: true,
    copies: 1,
    cost: 3,
    toss: 'anomaly',
    does: [
      { cost: 1, text: 'Damage one of their front characters.', face: '{jab}', go: [['jab']] }
    ],
    traits: [
      {
        when: 'always',
        text: 'Each turn, the first card whose ability you use stays ready.',
        face: 'first {use} stays {ready}'
      }
    ]
  },
  realist: {
    name: 'The Realist',
    copies: 2,
    cost: 1,
    toss: 'heal',
    does: [
      {
        cost: 2,
        text: 'Damage all their front characters.',
        face: '{jab} all',
        go: [['sweep', 'jab']]
      }
    ]
  },
  creed: {
    name: 'Creed',
    copies: 2,
    cost: 1,
    toss: 'cheer',
    does: [
      {
        cost: 1,
        text: 'Discard the top 3 cards of the deck. You may use what one of them gives when discarded.',
        face: 'deck: {discard:×3} {>} {use} one',
        go: [['lab']]
      }
    ]
  },
  bert: {
    name: 'Bert',
    copies: 2,
    cost: 1,
    toss: 'jab',
    does: [
      {
        cost: 0,
        text: 'Take one of your characters back into your hand.',
        face: '{back} yours',
        go: [['recall']]
      }
    ],
    traits: [
      {
        when: 'arrive',
        text: 'Bert can act on the turn you play the card.',
        face: '{ready}'
      }
    ],
    ready: true
  },
  twin: {
    name: 'The Twin',
    copies: 2,
    cost: 1,
    toss: 'jab',
    does: [
      {
        cost: '?',
        text: 'Use an ability of one of your ready characters, or of any undamaged character of theirs. It costs the same.',
        face: '{use} anyone’s',
        go: [['mimic']]
      }
    ]
  },
  flower: {
    name: 'The Flower',
    copies: 2,
    cost: 1,
    toss: 'jab',
    does: [{ cost: 0, text: 'Gain 1 light.', face: '{light}', go: [['light', 1]] }]
  },
  dreamer: {
    name: 'The Dreamer',
    star: true,
    copies: 1,
    cost: 3,
    toss: 'anomaly',
    does: [{ cost: 1, text: 'Draw 3 cards, then discard 3 cards.', face: '{draw:×3} {>} {discard:×3}', go: [['cycle', 3]] }],
    traits: [
      {
        when: 'always',
        text: 'Each turn, the first event you play happens at once.',
        face: 'first {event} at once'
      }
    ]
  },
  optimist: {
    name: 'The Optimist',
    copies: 2,
    cost: 1,
    toss: 'light',
    does: [{ ...cheer, cost: 1 }]
  },
  steff: {
    name: 'Steff',
    copies: 2,
    cost: 1,
    toss: 'jab',
    does: [{ cost: 2, text: 'Heal one of your cards.', face: '{heal}', go: [['heal']] }],
    traits: [{ when: 'arrive', text: 'When Steff arrives, heal one of your cards.', face: '{heal}' }],
    arrive: [['heal']]
  }
};

// `lead` is how many of your turns it takes to arrive.
export const events = {
  eclipse: {
    name: 'Eclipse',
    copies: 2,
    cost: 2,
    toss: 'jab',
    lead: 0,
    text: 'Every character in play goes back to its owner’s hand.',
    face: '{back} every character',
    go: [['eclipse']]
  },
  noon: {
    name: 'High Noon',
    copies: 2,
    cost: 0,
    toss: 'light',
    lead: 1,
    text: 'For the rest of the turn, all their cards count as front cards.',
    face: '{open} all their cards',
    go: [['bare']]
  },
  meteors: {
    name: 'Meteor Shower',
    copies: 2,
    cost: 4,
    toss: 'heal',
    lead: 3,
    text: 'Damage all their projects, then draw a card for each project they have lost.',
    face: '{damage} all projects {>} {draw} per loss',
    go: [['meteors']]
  },
  lightning: {
    name: 'Lightning',
    copies: 2,
    cost: 2,
    toss: 'heal',
    lead: 1,
    text: 'Destroy all their characters in one lane.',
    face: '{destroy} characters in a lane',
    go: [['lane', 'destroy']]
  },
  lion: {
    name: 'The Lion',
    copies: 2,
    cost: 1,
    toss: 'cheer',
    lead: 1,
    text: 'Destroy any one of their characters.',
    face: '{destroy} any character',
    go: [['destroy', 'any']]
  },
  hail: {
    name: 'Hailstorm',
    copies: 2,
    cost: 2,
    toss: 'draw',
    lead: 0,
    text: 'Damage all their front characters.',
    face: '{jab} all',
    go: [['sweep', 'jab']]
  },
  dusk: {
    name: 'Last Light',
    copies: 2,
    cost: 1,
    toss: 'jab',
    lead: 1,
    text: 'Each side keeps one character, and you choose first. Destroy all the others.',
    face: '{destroy} everyone but 1 each',
    go: [['dusk']]
  },
  storm: {
    name: 'Storm',
    copies: 2,
    cost: 2,
    toss: 'cheer',
    lead: 1,
    text: 'Damage every character in play, yours too.',
    face: '{damage} every character',
    go: [['storm']]
  },
  aurora: {
    name: 'Northern Lights',
    copies: 2,
    cost: 1,
    toss: 'jab',
    lead: 2,
    text: 'Gain 3 anomalies.',
    face: '{anomaly:×3}',
    go: [['anomaly', 3]]
  },
  wish: {
    name: 'Shooting Star',
    copies: 2,
    cost: 1,
    toss: 'light',
    lead: 0,
    text: 'Draw 4 cards. Keep one and discard the rest.',
    face: '{draw:×4} {>} {discard:×3}',
    go: [['sift', 4, 3]]
  }
};

// The event nobody has to play. It sets off when you cheer.
export const parade = {
  name: 'The Parade',
  text: 'They choose one of their projects. Damage it, whoever stands in front.',
  face: '{damage} any project, their choice'
};

// An anomaly is one letter of the name on the front page of this site. Each one
// is a card from the deck, face down.
export const letters = ['A', 'N', 'T', 'H', 'O', 'N', 'Y', 'F', 'E', 'G', 'H', 'A', 'L', 'Y'];

// The 66 cards of the shared deck, by number.
export const deck = [cast, events].flatMap((set) =>
  Object.keys(set).flatMap((id) => Array(set[id].copies).fill(id))
);
export const card = (id) => cast[id] || events[id];
export const isEvent = (id) => id in events;
export const programme = Object.keys(projects);
