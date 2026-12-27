// What the people in the village wear. A look is one number, which stands for a set of
// colours and a hat, so that's all anybody has to be told about somebody else.
//
// The coat, the scarf with the hat, and the light in the lantern.
export const colours = [
  ['#c2412f', '#ffe3b0', '#ffae57'],
  ['#1f8583', '#ffb340', '#7df3d2'],
  ['#4253b8', '#ff8a9b', '#8db6ff'],
  ['#e39a2b', '#743461', '#ffd75f'],
  ['#7c4290', '#a9e3c2', '#cb9dff'],
  ['#7b8f3f', '#ff8a63', '#d3f27c'],
  ['#d44f76', '#2f3c78', '#ff9ec0'],
  ['#ecdcb4', '#c93b36', '#fff0c2'],
  ['#246a92', '#ffd668', '#7edcff'],
  ['#e0703a', '#1c6f70', '#ff9552'],
  ['#2f6d4c', '#ffc2b0', '#8ff79c'],
  ['#454062', '#c0aaf5', '#ddd2ff']
];
export const hats = ['brim', 'hood', 'cap', 'bobble', 'bowler', 'nightcap', 'beret'];
export const looks = colours.length * hats.length;

export function lookOf(number) {
  const n = ((Math.trunc(number) % looks) + looks) % looks,
    [coat, scarf, light] = colours[n % colours.length];
  return { coat, scarf, light, hat: Math.floor(n / colours.length) };
}
