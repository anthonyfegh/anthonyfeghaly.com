// A second reading of the same drawing, for effects that happen without
// spending an action. The existing figures move on their original pivots.
// Small pieces of hot foil appear only for this cue, never on the print.
import { disc, group, line, path, rect, ring, star } from './brush.js';

const travel = (x, y, hidden, steps) => {
  const edge = hidden ? { transform: 'none', opacity: 0 } : { transform: 'none' };
  return [x, y, edge, ...steps.map(([offset, transform, opacity = 1]) =>
    ({ offset, transform, opacity, easing: 'cubic-bezier(.29,.05,.25,1)' })), edge];
};
const arc = (x, y, r, p) =>
  ring(x,y,r,p.ink,9) + ring(x,y,r,p.gold,4) + star(x+r,y,13,p.paper,.26);

// The sealed letter is a token. It never contains the hidden draw.
const slip = (p, anomaly) => group(
  rect(-34,-46,68,92,anomaly ? p.ink : p.paper,'rx="7" stroke="'+p.gold+'" stroke-width="5"') +
  rect(-26,-37,52,74,'none','rx="4" stroke="'+(anomaly ? p.paper : p.ink)+'" stroke-width="2"') +
  (anomaly ? path('M-21 21L-6-23H6L21 21H8L5 11H-7L-10 21ZM-4 2H3L0-10Z',p.paper,'fill-rule="evenodd"')
    : star(0,0,24,p.red,.44,8) + disc(0,0,8,p.ink))
);

const variants = {
  // The clock alone runs backwards, without the pincer strike.
  lobster: { arrive: (p, pose, foil) => {
    pose('hours',[.18,'rotate(18deg)'],[.67,'rotate(-362deg)'],[1,'rotate(-360deg)']);
    pose('dream',[.4,'translateY(-17px) rotate(-12deg)'],[.7,'translateY(8px)']);
    pose('tide',[.28,'translateX(25px)'],[.62,'translate(-20px,-23px)']);
    foil(200,101,arc(0,0,86,p),[.12,'scale(.72) rotate(0deg)',0],[.38,'scale(1) rotate(-90deg)'],[.75,'scale(1.25) rotate(-274deg)',0]);
  }},
  // Draw from the left sleeve. The star takes the recoil.
  rowdy: { arrive: (p, pose, foil) => {
    foil(119,309,slip(p,false),[.05,'translate(-180px,55px) rotate(-80deg)',0],[.36,'translate(-24px,-52px) rotate(-12deg)'],[.66,'translate(9px,28px) scale(.45)',0]);
    pose('badge',[.36,'rotate(-16deg)'],[.59,'rotate(22deg) scale(1.26)'],[.8,'translateY(11px) rotate(-6deg)']);
    pose('jaw',[.44,'rotate(-3deg)'],[.56,'translate(14px,-26px) rotate(13deg)'],[.7,'translateY(6px)']);
    pose('punch',[.41,'translate(12px,22px)'],[.62,'translate(26px,-31px) rotate(-12deg)']);
  }},
  // Oli posts a loop of daylight to the newcomer.
  oli: { trait: (p, pose, foil) => {
    pose('sprig',[.18,'rotate(-17deg)'],[.55,'rotate(15deg) scale(1.15)'],[.78,'rotate(-7deg)']);
    pose('post',[.18,'translateY(8px)'],[.49,'translate(-8px,-40px) rotate(-16deg)'],[.76,'translateY(5px)']);
    pose('ribbon',[.46,'translateY(-14px) skewY(9deg)']);
    const loop = line('M29 -16A34 34 0 1 1 4 -34',p.gold,9)+path('M10-49L28-28 -1-18Z',p.paper);
    foil(270,255,loop,[.09,'scale(.1)',0],[.39,'translateY(-48px) rotate(130deg)'],[.68,'translate(36px,-83px) rotate(344deg)'],[.9,'translate(172px,-101px) scale(.4)',0]);
  }},
  // An empty harbour. The captain rises with the wave, hook still at rest.
  pirate: { trait: (p, pose, foil) => {
    pose('curl',[.16,'translate(-15px,20px)'],[.5,'translate(33px,-46px) rotate(8deg)'],[.73,'translateX(16px)']);
    pose('captain',[.13,'translateY(29px) rotate(-5deg)'],[.52,'translateY(-24px) rotate(7deg)']);
    pose('tails',[.25,'skewX(10deg)'],[.67,'translateX(16px) rotate(20deg)']);
    foil(98,278,path('M-84 22Q-25 -28 23-8L-1 6 73 3 -13 24Z',p.paper)+star(20,-21,12,p.gold),
      [.16,'translate(-109px,64px)',0],[.45,'rotate(-15deg)'],[.74,'translate(110px,-34px)',0]);
  }},
  chairman: {
    arrive: (p, pose, foil) => {
      pose('gavel',[.23,'rotate(-22deg)'],[.44,'rotate(13deg)'],[.62,'rotate(-5deg)']);
      pose('chain',[.5,'translateY(-9px)'],[.7,'rotate(-4deg)']);
      foil(324,326,slip(p,true),[.38,'scale(.08) rotate(23deg)',0],[.64,'translate(-5px,-103px) rotate(-9deg) scale(1.2)'],[.92,'translate(-40px,-253px) rotate(-31deg) scale(.6)',0]);
    },
    // A second, quieter rap lets someone else speak.
    trait: (p, pose, foil) => {
      pose('gavel',[.15,'rotate(-12deg)'],[.31,'rotate(8deg)'],[.43,'rotate(-8deg)'],[.56,'rotate(7deg)']);
      pose('chain',[.33,'translateY(-7px)'],[.58,'translateY(-7px)']);
      foil(319,323,arc(0,0,38,p)+ring(0,0,23,p.paper,4),
        [.23,'scale(.16)',0],[.52,'scale(1.2) rotate(32deg)'],[.85,'scale(2.7) rotate(72deg)',0]);
    }
  },
  guide: { arrive: (p, pose, foil) => {
    for (const k of ['lantern','halo']) pose(k,[.32,'translate(6px,-27px) rotate(9deg)'],[.72,'translateY(4px) rotate(-5deg)']);
    foil(111,165,slip(p,true),[.19,'translateY(-25px) scale(.05)',0],[.48,'translate(-15px,29px) rotate(-10deg)'],[.72,'translate(-33px,55px) rotate(11deg)'],[.94,'translate(-73px,121px) scale(.57)',0]);
  }},
  atlas: { trait: (p, pose, foil) => {
    pose('bearer',[.22,'translateY(15px) rotate(-4deg)'],[.49,'translateY(-16px) rotate(4deg)']);
    pose('lift',[.22,'translateY(12px)'],[.51,'translateY(-26px) rotate(4deg)']);
    pose('sky',[.22,'translateY(15px)'],[.51,'translateY(-40px) rotate(17deg)'],[.78,'rotate(-3deg)']);
    foil(133,107,arc(0,0,87,p)+star(-87,0,12,p.paper),[.09,'scale(.72)',0],[.4,'rotate(80deg)'],[.87,'scale(1.55) rotate(220deg)',0]);
  }},
  bert: { arrive: (p, pose, foil) => {
    pose('sail',[.22,'translate(-26px,13px) rotate(-11deg)'],[.58,'translate(11px,-20px) rotate(4deg)']);
    pose('silk',[.22,'translate(-19px,27px)'],[.6,'rotate(10deg) skewX(8deg)']);
    pose('catch',[.45,'translateY(-27px) rotate(-6deg)']);
    foil(85,268,path('M-91 12L100-18 57-3ZM-44 32L52 17 36 25Z',p.paper),
      [.1,'translateX(64px)',0],[.5,'translateY(-15px)'],[.87,'translateX(-182px)',0]);
  }},
  dreamer: { trait: (p, pose, foil) => {
    pose('cradle',[.38,'rotate(10deg)'],[.68,'rotate(-7deg)']);
    pose('sleep',[.38,'translate(-9px,9px) rotate(4deg)'],[.72,'translateY(-9px)']);
    pose('flight',[.39,'translateX(19px) rotate(-8deg)'],[.68,'rotate(21deg)']);
    foil(241,143,path('M-141 71L-4 -10 0 10ZM-86 10L-10-4 1 4Z',p.gold)+star(0,0,44,p.paper,.21)+star(-70,26,12,p.paper),
      [.11,'translate(-199px,130px) scale(.16)',0],[.42,'rotate(-18deg)'],[.75,'translate(203px,-118px) rotate(12deg)',0]);
  }},
  steff: { arrive: (p, pose, foil) => {
    pose('gear',[.17,'rotate(-12deg)'],[.61,'rotate(75deg)'],[.81,'rotate(-6deg)']);
    pose('turn',[.17,'rotate(-12deg)'],[.61,'rotate(39deg)'],[.81,'rotate(-6deg)']);
    pose('solder',[.4,'scale(.12)',0],[.62,'scale(1.3)'],[.78,'scale(.64)',0]);
    const plus = path('M-10-31H10V-10H31V10H10V31H-10V10H-31V-10H-10Z',p.paper,'stroke="'+p.ink+'" stroke-width="5"');
    foil(86,153,plus,[.38,'scale(.2)',0],[.65,'translateY(-29px) scale(1.12)'],[.91,'translateY(-126px) scale(.71)',0]);
  }}
};

export function cues(id, palette, primary) {
  const result = {};
  for (const [cue, design] of Object.entries(variants[id] || {})) {
    const motion = {};
    let accent = '';
    function pose(k, ...steps) {
      const [x,y,begin] = primary[k];
      motion[k] = travel(x,y,begin.opacity === 0,steps);
    }
    function foil(x, y, body, ...steps) {
      motion.accent = travel(x,y,true,steps);
      accent = group(group(body, 'transform="translate('+x+' '+y+')"'), 'data-act="accent" opacity="0"');
    }
    design(palette, pose, foil);
    result[cue] = { motion, accent };
  }
  return result;
}
