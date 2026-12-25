// What stands where, and how it's lit. Every picture in Meridian is one of these
// scenes, seen twice: once by day and once by night.
//
// Inks, by number, mean the same thing everywhere:
//  0 none  1 wall  2 wall, lighter  3 main colour  4 second colour  5 gold
//  6 window  7 dark opening  8 leaves  9 wood  10 water  11 white  12 black
//  13 skin  14 extra  15 extra, often a light  16 the ground

export const base = ['#000000', '#efd5bf', '#f7e8d9', '#d9694a', '#8c3b4a', '#d9a03f', '#33405c', '#3a2433', '#5f8a5a', '#8a5a3c', '#3f8f9c', '#fbf4ea', '#241a26', '#d99a72', '#4b6ea8', '#f0b9a0', '#f2b394'];

export const light = {
  day: {
    sunTint: [4.3, 3.15, 2.1],
    sunSize: 0.045,
    zenith: [0.5, 0.62, 0.98],
    horizon: [0.95, 0.72, 0.7],
    under: [0.95, 0.6, 0.5],
    exposure: 0.56,
    punch: 1.14,
    soft: 0.5,
    shade: 0.62,
    shadeTint: [0.17, 0.02, 0.06],
    night: 0
  },
  night: {
    sunTint: [0.85, 1.12, 1.9],
    sunSize: 0.045,
    zenith: [0.1, 0.14, 0.4],
    horizon: [0.2, 0.2, 0.56],
    under: [0.12, 0.09, 0.3],
    exposure: 0.95,
    punch: 1.1,
    soft: 0.5,
    cast: [0.9, 0.95, 1.14],
    shade: 0.8,
    shadeTint: [0.004, 0.004, 0.03],
    night: 1
  }
};
// Windows and lamps burn at night. Metal is metal, and water shines.
export const finish = `
  if(m==6){s.color=mix(s.color,vec3(.9,.5,.2),night*.6);s.light=night*vec3(2.6,1.3,.4)*1.5;s.rough=.15;s.coat=1.;}
  if(m==5){s.metal=1.;s.rough=.3;}
  if(m==10){s.rough=.05;s.coat=1.;}
`;

// Buildings are seen the way an architect draws them, from one corner. The sun
// is always over your left shoulder, the moon over your right.
const building = {
  eye: [10, 8.2, 10],
  look: [0, 0.72, 0],
  span: [1.72, 1.72],
  sun: { day: [-0.5, 0.78, 0.92], night: [0.92, 0.78, -0.5] },
  reach: 3.1
};
// Characters stand in front of you, like pieces on a table.
const figure = {
  eye: [0, 3.3, 10],
  look: [0, 0.98, 0],
  span: [1.3, 1.3],
  sun: { day: [-1, 0.86, 0.62], night: [1, 0.86, 0.62] },
  reach: 2.6
};
// Events hang in the air, so there is nothing for them to cast a shadow on.
const heavens = {
  eye: [0, 1.5, 10],
  look: [0, 1, 0],
  span: [1.2, 1.2],
  sun: { day: [-1, 0.86, 0.9], night: [1, 0.86, 0.9] },
  globals: 'float foot,crown,tail;'
};

const each = (set, change) => Object.fromEntries(Object.entries(set).map(([id, s]) => [id, change(s)]));
const stage = (set, view) => each(set, (s) => ({ ...view, ...s, scene: 'U(p.y,16);' + s.scene }));
// Up there, gold is a colour. There's nothing for it to reflect.
const hang = (set) => each(set, (s) => ({ ...heavens, ...s, ink: { 5: '#e6ab3f', ...s.ink }, finish: 'if(m==5){s.metal=0.;s.rough=1.;}' + (s.finish || '') }));
const all = async (...names) => Object.assign({}, ...(await Promise.all(names.map((name) => import(name)))).map((m) => m.default));

export const projects = stage(await all('./buildings-1.js', './buildings-2.js', './buildings-3.js'), building);
export const cast = stage(await all('./figures-1.js', './figures-2.js', './figures-3.js'), figure);
const sky = await import('./sky.js');
export const events = { ...hang(sky.default), ...stage(sky.parade, figure) };

// An anomaly: one letter, in a block that brought its own light.
export const letters = stage(
  Object.fromEntries(
    Array.from({ length: 14 }, (_, n) => [
      'letter' + n,
      {
        letter: n,
        globals: 'vec3 place(vec3 p){p-=vec3(0.,1.14,0.);p.xy*=rot(-.05);p.xz*=rot(.4);p.yz*=rot(.04);return p;}',
        finish:
          'if(m==14){vec3 q=place(p);vec3 t=pow(texture(glyph,clamp(q.xy/1.32+.5,.012,.988)).rgb,vec3(2.2));bool face=q.z>.158;s.color=t*(face?.7:.8);s.light=t*(night>.5?(face?.8:.3):(face?.95:.1));}',
        scene: 'U(box(place(p),vec3(.64,.64,.17),.018),14);'
      }
    ])
  ),
  figure
);
export const scenes = { ...projects, ...cast, ...events, ...letters };
