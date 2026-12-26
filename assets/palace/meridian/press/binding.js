// The common back: the village and its inverted reflection meet at the
// clock. No face number, player state or hidden card id enters the reverse.
import { path, line, ring, disc, rect, group, star, repeat } from './brush.js';

const surface = (body, box, ratio='none') =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" preserveAspectRatio="${ratio}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`)}")`;
const navy = '#10192f', gold = '#d6a55d', ivory = '#ffebbd', blue = '#416895', rust = '#c75832';
const turn = (art,deg,x=170,y=238) => group(art, `transform="rotate(${deg} ${x} ${y})"`);
const mirror = art => art + group(art,'transform="translate(340 0) scale(-1 1)"');

function terrace(day) {
  const c=day?rust:blue;
  const roof = path('M50 201L125 171L129 179L50 208Z',gold)+
    path('M52 203L125 176H151V238H52Z',navy)+
    path('M52 208L125 183V238H52Z',c)+
    repeat(4,i=>path(`M${60+16*i} 238v${-19-i*5}a5 5 0 0 1 10 0V238Z`,navy)+disc(65+16*i,214-5*i,2.3,ivory))+
    path('M27 238L36 154L42 176L47 238H54L60 157L66 193L67 238Z',navy)+
    path('M34 216L36 165L39 204M54 226L60 181L61 195Z',gold);
  return path('M26 238V136Q47 91 93 86Q99 58 170 22Q241 58 247 86Q293 91 314 136V238Z',c)+
    repeat(25,i=>turn(path('M168 238L163 29L172 27Z',navy,'opacity=".39"'),i*6-72))+
    path('M18 239V113L89 46L132 102L94 132L74 139L57 137L20 161V239Z M322 239V113L251 46L208 102L246 132L266 139L283 137L320 161V239Z',navy)+
    (day ? disc(170,130,37,ivory)+ring(170,130,44,ivory,2) :
      disc(170,130,45,navy)+path('M183 89A42 42 0 1 0 208 150A37 37 0 0 1 183 89Z',ivory)+star(182,124,17,gold,.25,8))+
    mirror(roof)+
    path('M108 238V171Q134 170 143 152H196Q206 170 232 171V238Z',navy)+
    line('M106 173Q138 167 144 152H196Q202 167 234 173',gold,3)+
    path('M130 238V187Q136 164 170 137Q204 164 210 187V238Z',navy)+
    line('M132 238V187Q138 164 170 139Q202 164 208 187V238',gold,2.5)+
    mirror(star(62,83,18,gold,.18)+star(87,49,7,ivory)+star(93,112,6,ivory)+
      line('M25 139L25 47H41L55 27H140L86 82Q74 107 77 125Q38 125 25 156V233',gold,2)+
      line('M37 108V59Q58 59 64 38H109',gold,1.4)+disc(39,36,6,gold)+disc(39,36,3,navy))+
    star(170,54,21,ivory,.24)+disc(170,54,4,navy)+
    line('M106 109Q126 61 170 30Q214 61 234 109',gold,2);
}
const clock = disc(170,238,62,navy)+ring(170,238,61,gold,3)+ring(170,238,51,gold,1.4)+
  repeat(32,i=>turn(line(i%4?'M170 178V183':'M170 176V188',i%4?gold:ivory,i%4?1.3:3),360*i/32))+
  star(170,238,50,gold,.46,8)+star(170,238,41,navy,.42,8)+
  star(170,238,36,ivory,.27)+disc(170,238,11,rust)+path('M170 227A11 11 0 0 1 170 249Z',blue)+star(170,238,9,ivory);
export const reverse = surface(
  rect(0,0,340,476,navy)+terrace(true)+turn(terrace(false),180)+
  line('M17 238H323',gold,2)+
  mirror(path('M21 238L47 234L54 226L62 235L91 238L62 241L54 250L47 242Z',gold)+disc(54,238,3,navy))+
  clock+rect(11,11,318,454,'none',`rx="12" stroke="${gold}" stroke-width="3"`)+
  rect(17,17,306,442,'none',`rx="9" stroke="${ivory}" stroke-width="1.4"`), '0 0 340 476');
export const seal = surface(clock, '105 173 130 130','xMidYMid meet');

// A repeating paper tooth, rasterised once as a CSS background. No filters on
// the cards themselves: letters, signs and live ink stay sharp at board scale.
export const tooth = surface(
  '<filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".78 .64" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="3" intercept="-1"/><feFuncG type="linear" slope="3" intercept="-1"/><feFuncB type="linear" slope="3" intercept="-1"/><feFuncA type="linear" slope="1.45"/></feComponentTransfer></filter><rect width="128" height="128" filter="url(#n)"/>',
  '0 0 128 128');

const dial = (night) => surface(
  disc(28,28,26,navy)+ring(28,28,25,gold,2.6)+
  (night ? path('M36 12A17 17 0 1 0 43 36A15 15 0 0 1 36 12Z',ivory)+ star(36,24,6,gold) :
    disc(28,28,8.6,ivory)+repeat(12,i=>turn(line(i%3?'M28 15V12':'M28 14V9',gold,2.6),i*30,28,28))), '0 0 56 56');
export const noon = dial(false), midnight = dial(true);
