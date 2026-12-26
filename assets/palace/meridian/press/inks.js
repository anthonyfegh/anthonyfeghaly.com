// A card keeps the same colour family across the meridian. The key plate
// stays dark, even at night. The change of hour separates sky from limestone.
const swatches = {
  sea:    ['0c2130 164358 28798a 86bfbb fff0cc f1ac42 d64e37 f4c175',
           '060f20 122940 205b74 69bfca fff3cf f5c979 f77154 102c4a'],
  cedar:  ['102928 265044 4e8061 a9bb81 fff1cf e9a932 cf4b30 f4cd89',
           '061922 103934 276151 77c2a5 fff7d4 f6ce78 fc7454 122a39'],
  garnet: ['21172b 55223b a54746 ec8560 fff1cc f6b646 dc422c f7c486',
           '0f1026 301c40 753251 d07989 fff0d4 ffd280 ff6449 221939'],
  lapis:  ['111936 293967 4b6baa 98bed3 fff2d8 f8b442 dd5536 f6d495',
           '070f24 192551 3654a6 8ebaea fff2d3 ffc45c ff7257 132148'],
  iris:   ['211a38 4a3664 886595 c99eac fff3d3 f1b63a d04b3c f8c190',
           '0f0f2c 2d2251 694e9b b2a4ea fff4dc f6d477 ff785e 221948'],
  copper: ['201924 583234 a9543a e39962 fff2d2 f5ae2e dc402c 9dc9c4',
           '0a1223 342234 7e3d43 d78162 fff3db eec66f ff6745 102d3f'],
  ice:    ['102336 26445a 49839a 9fc6cc fff6df f8b23e e15136 bcdad4',
           '07122c 172c56 395f9b 85d2dd fff8e0 f7ca6b ff7457 122445'],
  ember:  ['21172b 552534 9a4140 f0865e fff1d4 ffba3c d63628 fa9e5c',
           '0e1226 352034 89344a ea8562 fff4db ffcd67 ff5d3b 25192d']
};
export const colourways = {
  sea:    'robot odysseus co studio voice openclaw frog guide creed optimist storm parade letter1 letter10',
  cedar:  'smartpot company buddy olive olivio course lucky oli blob flower aurora letter4',
  garnet: 'brain joker tones clones bondie lobster queen devil lemar dusk letter0 letter13',
  lapis:  'office reachy balatro observatory intern nova atlas steff eclipse letter5 letter7',
  iris:   'femme wiggy grandma twin dreamer meteors letter3',
  copper: 'helpqueue founders clawdio wrapped rowdy pirate chairman realist bert lion letter8',
  ice:    'council harmonize hedit checker hail lightning wish letter2 letter12',
  ember:  'moodscape ecomute forge jammin spark noon letter6 letter9 letter11'
};
const family = new Map(Object.entries(colourways).flatMap(([k,ids])=>ids.split(' ').map(id=>[id,k])));
const inkNames = ['ink','shade','mid','light','paper','gold','red','sky'];
export function inks(id, p) {
  return pigments(family.get(id) || 'sea', p);
}
export function pigments(name, p) {
  const colours = swatches[name][+!!p].split(' ');
  return { night: !!p, name, ...Object.fromEntries(inkNames.map((k,i)=>[k,'#'+colours[i]])) };
}
