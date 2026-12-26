// The hill above the meridian. All cuts are in the 400-unit picture space.
import { actor, disc, group, line, oval, path, rect, repeat, ring, star } from './brush.js';

const place = (transform, body) => group(body, `transform="${transform}"`);
const at = (x, y, body) => place(`translate(${x} ${y})`, body);
const mirror = body => place('translate(400 0) scale(-1 1)', body);
const flash = (key, body) => group(body, `data-act="${key}" opacity="0"`);
const pose = (offset, transform, opacity) =>
  opacity === undefined ? { offset, transform } : { offset, transform, opacity };
const move = (x, y, ...poses) => [x, y, pose(0, 'none'), ...poses, pose(1, 'none')];
const flare = (x, y, ...poses) => [x, y, pose(0, 'none', 0), ...poses, pose(1, 'none', 0)];
const lozenge = (x, y, r, colour) => path(`M${x-r} ${y}l${r} -${r} ${r} ${r} -${r} ${r}Z`, colour);
const arch = (x, y, w, h, colour) =>
  path(`M${x-w} ${y}v${w-h}a${w} ${w} 0 0 1 ${2*w} 0V${y}Z`, colour);

// Short tapered cuts, spaced along a plane rather than over the whole print.
const hatch = (x, y, angle, lengths, colour, pitch = 5) =>
  place(`translate(${x} ${y}) rotate(${angle})`,
    path(lengths.map((length,i) => `M${i*pitch} 0l2 -1 -5 ${length}Z`).join(''),colour));

// Spindle-shaped cypresses and the sliver left by the gouge on their lit edge.
function cypress(x, y, height, colour, edge) {
  return place(`translate(${x} ${y}) scale(${height/100})`,
    path('M-2 0L-2 -8Q-12 -11 -10 -35L-8 -32Q-10 -58 -4 -77L-4 -71L1 -100Q9 -71 8 -53L10 -57Q15 -14 2 -9L2 0Z', colour) +
    path('M0 -88L-4 -53L-2 -57L-7 -32L-5 -38L-6 -20Q-11 -36 0 -88', edge));
}

// A few tiny lights for scale.
function town(p, blocks, colour) {
  return blocks.map(([x, y, w, h, roof]) =>
    rect(x,y,w,h,colour) + (roof ? path(`M${x-2} ${y}l${w/2+2} -${roof} ${w/2+2} ${roof}Z`,colour) : '') +
    repeat(Math.floor(w/10), i => rect(x+4+i*10,y+5,3,5,(x+i)%3 ? p.gold : p.sky))
  ).join('');
}

// Follow both edges of the bend. On each course the cut crosses the lit
// face, turns the corner and dies in the shadow.
function bentStone({ ink, paper, mid }) {
  const levels = [
    [114,224,45,-.24], [134,215,46,-.81], [145,203,48,-1.36],
    [163,172,50,-1.59], [174,157,52,-.86], [193,153,54,.35],
    [204,161,55,.94], [224,192,58,1.8], [235,211,60,1.45],
    [255,232,63,.61], [267,236,66,.05], [289,228,69,-.69],
    [303,214,73,-.98], [328,188,79,-1.08]
  ];
  const edge = (a, b, side) => {
    const [y,x,w,s] = a, [v,u,r,t] = b, d = (v-y)/3;
    return `C${Math.round(x+w*side+s*d)} ${Math.round(y+d)} ${Math.round(u+r*side-t*d)} ${Math.round(v-d)} ${Math.round(u+r*side)} ${v}`;
  };
  const strip = (start, end, l, r) => {
    const [y,x,w] = levels[start], [v,u,h] = levels[end];
    return `M${Math.round(x+w*l)} ${y}` +
      repeat(end-start, i => edge(levels[start+i],levels[start+i+1],l)) +
      `L${Math.round(u+r*h)} ${v}` + repeat(end-start, i => edge(levels[end-i],levels[end-i-1],r)) + 'Z';
  };
  return path(strip(0,13,-1,1),ink) +
    repeat(6,i => {
      const j = i*2+2;
      return path(strip(j,j+1,-.95,.21),paper) + path(strip(j,j+1,.21,.72),mid) +
        path(strip(j,j+1,.83,.86),mid) +
        repeat(4,k => {
          const [y,x,w,s] = levels[j];
          return path(`M${x+9*k-34} ${y}l2 0 ${Math.round(s*(7-k))} ${8-k}Z`,ink);
        });
    });
}

export default {
  // The Studio. Under three north lights two proofs come off the wall.
  studio(p) {
    const { ink, mid, red, paper, gold, night } = p;
    const light = night ? gold : paper;
    const roof = (x,y,w,h) => at(x,y,
      path(`M0 0L${w} -${h}l72 32v${h}L0 6Z`,ink) +
      path(`M0 0L${w} -${h}v${h-w*.2}Z`,red) +
      path(`M0 0L${w} -${h}v11Z`,light) +
      repeat(7,i=>path(`M${w-5-i*6} ${-h+23+i*7}l-6 19 3 -3Z`,ink)));
    const yard =
      path('M0 0H227L0 123ZM400 0H313L400 62Z',mid) +
      path('M0 0H117L0 104ZM175 0L51 67L166 0Z',ink) +
      path('M0 141L258 0H274ZM0 168L328 0L290 29ZM400 86L301 24L400 73Z',light) +
      star(109,66,14,night ? paper : ink,.22) + disc(192,34,6,red) +
      path('M400 134L303 212L400 182ZM0 234L400 166V370H0Z',mid) +
      path('M0 262L400 215V400H0Z',ink) +
      path('M0 315L400 269V400H0Z',night ? mid : red) +
      path('M400 279L97 346L0 343V328ZM400 301L108 400H27ZM399 340L285 400H174Z',ink);
    const mill =
      path('M0 198L266 137L368 191V266L267 281L0 335Z',ink) +
      path('M0 199L264 137L264 270L0 322Z',paper) +
      roof(-10,202,89,91) + roof(79,184,89,104) + roof(168,166,98,120) +
      path('M266 46L373 92V195L266 145Z',ink) +
      repeat(5,i=>path(`M${272+i*19} ${60+8*i}l15 6v81l-15 -7Z`,light)) +
      path('M266 99L371 134V144L266 106ZM264 146L0 207V222Z',ink) +
      path('M274 137L330 86L307 143L357 106L331 165Z',mid) +
      path('M0 225L208 174L187 190L24 233ZM0 306L64 285L41 302L0 313Z',mid) +
      arch(86,309,28,90,ink) + arch(81,304,17,73,mid) +
      path('M64 304V252L93 235V297Z',ink) + disc(85,273,3,gold) +
      repeat(3,i=>at(139+i*24,265-i*5,arch(0,0,9,53,ink)+path('M-4 -11V-43L3 -46Z',red))) +
      hatch(24,230,-14,[18,14,11,9,5,3],ink,4) +
      path('M120 266L213 246L211 253L124 271Z',ink) +
      path('M0 328L292 262L395 266L225 281L131 309Z',gold);
    const stand =
      path('M233 291L185 370H201L255 294ZM279 299L313 361L329 360L300 290ZM294 290L360 335L367 330L326 275Z',ink) +
      path('M182 316L346 292L356 300L192 327Z',ink) +
      path('M178 186L303 143L337 292L207 318Z',ink) +
      path('M185 190L297 153L327 285L213 308Z',gold) +
      path('M193 196L293 162L315 281L219 299Z',paper) +
      path('M193 196L293 162L294 171L201 200L219 299Z',mid) +
      hatch(198,204,-16,[13,11,10,6,4],mid,4) +
      path('M231 290L267 278L254 286L306 267L311 277Z',gold) +
      path('M244 161L239 144L259 139L264 155Z',ink) +
      path('M186 316L344 287L350 293L187 321Z',gold);
    const paint = path('M4 369L138 333L176 347L33 386Z',ink) +
      path('M24 366L135 338L148 344L62 367Z',paper) +
      path('M53 359L47 328H79L76 354Z',ink) + oval(63,329,16,5,red) +
      path('M60 333L31 253L65 324L69 286L66 333Z',ink) +
      disc(104,342,12,ink) + oval(103,336,9,5,gold) + oval(130,345,10,5,red);
    const sunrise = path('M202 200L294 171L315 281L219 299Z',mid) +
      disc(258,229,29,gold) + path('M212 251L307 231L315 281L219 299Z',ink) +
      path('M215 268L310 245L259 266L308 261L221 286Z',paper);
    const spare = path('M205 202L293 174L312 279L219 296Z',ink) +
      path('M211 205L289 181L304 273L224 288Z',paper) +
      path('M211 205L289 181L224 288Z',red) + disc(254,230,23,ink);
    return {
      art: yard + mill + flash('north',path('M66 125L228 0H264L82 178ZM167 89L298 0H327L165 158ZM276 72L361 0H400L272 124Z',paper)) +
        actor('easel',stand) + paint + flash('first',sunrise) + flash('second',spare),
      motion: {
        north: flare(260,0,pose(.18,'skewX(-18deg)',.9),pose(.48,'skewX(23deg)',.8),pose(.8,'skewX(44deg)',0)),
        easel: move(255,323,pose(.15,'rotate(5deg)'),pose(.36,'rotate(-5deg)'),pose(.56,'rotate(2deg)')),
        first: flare(255,246,pose(.1,'scale(.5)',0),pose(.41,'translate(14px,-55px) rotate(14deg)',1),pose(.65,'none',1),pose(.83,'none',1)),
        second: flare(251,245,pose(.11,'scale(.6)',0),pose(.4,'translate(-102px,-79px) rotate(-13deg)',1),pose(.57,'translate(-126px,-80px) rotate(-32deg)',1),pose(.85,'translate(-198px,176px) rotate(-73deg)',0))
      }
    };
  },

  // Wiggy bends a whole street into a stroke. Even its dot can break free.
  wiggy(p) {
    const { ink, mid, paper, gold, red, night, sky } = p;
    const air = disc(126,164,96,night ? gold : red) +
      line('M26 202A107 107 0 0 1 181 72M22 128A110 110 0 0 1 81 64',night ? gold : ink,1.8) +
      path('M0 0H181C104 15 50 54 0 116ZM400 0H270C355 28 353 105 282 161C334 143 375 103 400 72Z',mid) +
      path('M0 70Q41 23 126 0H0ZM400 0H304Q381 30 351 87Q379 50 363 28Q385 56 345 106Q377 84 400 46Z',ink) +
      path('M0 133Q47 107 129 119L52 128L106 133Q36 134 0 155ZM400 94Q358 156 201 193C295 181 331 172 360 154Q343 170 302 184Q363 173 400 150Z',paper) +
      path('M0 193Q24 174 94 168L36 181L64 181L0 201ZM307 140Q359 100 368 78Q361 108 307 140',ink) +
      hatch(50,105,-18,[7,10,12,12,9,6],night ? ink : paper,4) +
      star(106,61,9,night ? paper : ink) + star(298,104,15,night ? gold : red,.21) +
      star(313,58,5,paper) + disc(282,130,2.5,mid) + disc(137,43,3,night ? gold : ink) +
      path('M0 206Q112 186 158 254L243 244L345 209L368 214L400 183V400H0Z',mid) +
      path('M0 230L54 219L91 222L36 231L59 229L0 258ZM297 241L351 215L332 232L400 202V291Z',night ? sky : paper);
    const window = (x,y,slant) => place(`translate(${x} ${y}) skewX(${slant})`,
      path('M-13 4V-15Q-12 -25 0 -31Q12 -25 13 -15V4Z',ink) +
      path('M-7 0V-14Q-7 -20 0 -24Q7 -20 7 -14V0Z',gold) +
      path('M-1 0L0 -23L2 0ZM-7 -12L7 -10V-8L-7 -9Z',ink) +
      path('M-15 0H16L12 5H-12Z',red));
    const crown =
      path('M154 113L174 109C137 66 212 63 205 31C216 50 276 53 271 88Q270 99 258 109L289 111L275 129L171 128Z',ink) +
      path('M175 108C140 71 212 68 205 31C221 55 279 61 268 99Q278 68 208 41C205 69 146 70 175 108Z',night ? mid : ink) +
      path('M184 108C146 77 211 64 208 43C223 64 262 71 249 98L238 109Z',mid) +
      path('M184 107Q156 87 207 53Q181 81 195 107ZM200 108Q189 83 209 61Q201 79 215 108Z',paper) +
      path('M211 55C231 71 239 91 220 108Q229 91 211 55ZM234 65Q262 78 245 99Q251 82 234 65Z',ink) +
      path('M264 98Q272 78 244 61Q267 72 267 90ZM187 71Q163 88 174 103Q155 91 187 71Z',mid) +
      path('M163 113H282L276 118L169 119Z',red) +
      path('M167 113H241L232 117H171Z',gold) +
      path('M199 21L207 50L209 45L204 19Z',ink) + disc(201,26,7,night ? gold : ink) + disc(199,24,3,night ? ink : gold);
    const tower = bentStone(p) + window(191,165,-48) + window(147,207,19) + window(205,252,45) +
      path('M145 329L159 302Q172 283 194 280Q208 295 204 310L196 329Z',ink) +
      path('M155 326L169 303Q177 291 192 286Q198 301 193 310L184 326Z',gold) +
      path('M169 326Q178 299 192 286Q181 289 172 300L154 326Z',red) +
      actor('cupola',crown);
    const hillside =
      town(p,[[0,264,34,50],[30,246,25,59,9],[55,257,42,58],[90,278,35,41,10],[120,293,23,28],[290,283,29,50],[360,259,37,64,12],[385,244,28,80]],ink) +
      cypress(79,265,67,ink,mid) + cypress(341,298,130,ink,mid) + cypress(315,306,85,ink,mid) +
      path('M0 281L62 290L117 314L168 320L250 312L292 296L400 276V400H0Z',ink) +
      path('M155 319L189 319C164 339 311 330 321 368Q332 386 292 400H101Q326 354 174 340Q114 336 155 319Z',paper) +
      path('M143 325L187 323L188 325ZM139 330L212 328L220 330ZM160 336L242 331L249 333ZM217 345L273 339L279 341ZM245 355L302 349L308 352ZM245 367L321 365L323 371ZM206 381L312 387L304 392Z',mid) +
      hatch(247,385,5,[9,11,12,11,9,7,5],mid,5) +
      hatch(45,291,13,[18,15,10,8,6],mid) +
      path('M62 337L105 346L69 342ZM31 355L151 373L93 367ZM0 366L82 384L0 372ZM11 302Q70 297 109 324L56 310L81 321ZM400 299L283 323L336 306ZM400 315L349 316L400 305ZM400 329L351 323L400 319Z',mid);
    const accent = (x,y,r) => lozenge(x,y,r,ink) + lozenge(x-2,y-2,r*.57,paper);
    return {
      art: air + actor('bend',tower) +
        actor('dot',accent(86,161,13) + accent(62,149,8)) +
        flash('echo',lozenge(112,194,24,ink) + star(112,194,17,night ? red : gold,.47) + lozenge(93,165,7,paper)) + hillside,
      motion: {
        bend: move(190,321,pose(.16,'skewX(5deg) scaleY(.94)'),pose(.43,'skewX(-15deg) scaleY(.99)'),pose(.72,'skewX(6deg)')),
        cupola: move(220,116,pose(.25,'rotate(-12deg)'),pose(.47,'rotate(20deg)'),pose(.75,'rotate(-8deg)')),
        dot: move(76,155,pose(.21,'translate(18px,-4px)'),pose(.45,'translate(-4px,-68px) rotate(-50deg)'),pose(.74,'translate(-24px,14px)')),
        echo: flare(112,194,pose(.21,'scale(.2)',0),pose(.45,'translate(10px,-28px) scale(1.5)',1),pose(.85,'translate(-20px,-120px) scale(.6)',0))
      }
    };
  },

  // The olive. A pin presses the fruit and the pimento opens onto the sea.
  olive(p) {
    const { ink, mid, paper, gold, red, night } = p;
    const coast = path('M0 0H107L0 65ZM400 27L302 127L400 55ZM400 110L301 153L400 136ZM0 193L134 101L0 167Z',night ? mid : paper) +
      path('M0 99L168 18L35 94L89 76L0 130ZM400 142L307 184L400 161Z',night ? paper : mid) +
      star(116,66,14,night ? gold : red,.19) + star(152,35,6,night ? paper : ink) +
      path('M0 187L29 181L61 196L90 189L217 220L352 201L400 175V400H0Z',mid) +
      path('M0 209L79 221L139 242H0ZM400 202Q371 204 348 227L400 215Z',ink) +
      rect(0,239,400,161,night ? ink : paper) +
      path('M0 243L127 249L0 253ZM400 246L318 250L400 252ZM0 272L400 254V265L277 273L399 271L295 285L400 280V400H0Z',mid) +
      path('M400 292L266 305L365 302L321 311L400 303ZM400 333L273 342L361 341L296 350L400 349ZM0 264L139 251L0 260Z',night ? gold : paper) +
      path('M355 251L369 229L366 250ZM351 253H381L376 258H354Z',night ? paper : ink);
    const pin = path('M4 336L293 42L303 52L31 316Z',ink) +
      path('M4 336L293 42L297 45L31 312Z',gold) +
      disc(295,49,18,ink) + disc(292,47,14,red) + disc(287,42,4,paper);
    const fruit =
      path('M101 277C53 207 110 92 208 73C279 59 346 105 327 192C306 289 161 355 101 277Z',ink) +
      path('M104 260C54 174 175 39 281 90Q315 108 319 146Q286 107 269 137Q251 160 286 171C241 163 235 102 175 145Q124 177 104 260Z',mid) +
      path('M98 213Q97 138 188 91Q132 124 107 194L133 160Q108 202 98 213ZM138 153Q174 95 230 103Q177 111 138 153Z',paper) +
      path('M246 90Q273 90 293 111L274 102L294 120Q270 100 246 102ZM115 274Q181 336 280 248Q232 306 164 304Z',mid) +
      hatch(170,125,-20,[12,14,16,14,12,9],ink,4) +
      repeat(8,i=>path(`M${296-i*4} ${186+i*9}q-6 18 -32 31l18 -14Z`,mid)) +
      oval(268,122,14,8,ink,'transform="rotate(-28 268 122)"') +
      oval(270,122,9,4,gold,'transform="rotate(-28 270 122)"') +
      disc(149,195,11,ink) + disc(148,194,6,gold) +
      path('M139 195L158 190L157 193L139 198Z',ink) +
      oval(199,222,72,77,ink,'transform="rotate(34 199 222)"') +
      oval(200,218,63,70,red,'transform="rotate(34 200 218)"') +
      path('M141 231Q153 157 223 158Q169 162 150 218L164 199Z',gold) +
      path('M226 177Q262 209 225 255Q252 239 254 206L249 213Q250 194 226 177Z',ink) +
      arch(195,270,34,80,ink) + arch(197,268,24,67,gold);
    const cliff =
      path('M0 350L69 304L103 303L141 273L162 263H224L232 281L298 280L283 311L261 316L241 379L276 378L322 391L400 394V400H0Z',ink) +
      path('M135 285L164 262H220L225 270L161 276ZM0 349L56 312L83 308L60 322L104 315L56 334L83 333L0 365ZM223 290L292 281L250 294L225 346L237 302L210 317Z',mid) +
      path('M168 260H217L185 274H199L160 293H176L116 324H142L53 379L85 376L49 400H0V359L76 322H55L120 294H105L152 274H141Z',paper) +
      path('M153 268H200L193 271ZM125 282H185L176 286ZM93 306H153L142 312ZM33 334H129L114 344ZM0 372L68 369L51 381H0Z',mid) +
      hatch(182,307,20,[13,19,23,30,33,38],mid,6) +
      path('M255 372L311 363L340 380L376 377L400 386L329 385L285 373Z',ink);
    return {
      art: coast + actor('press',pin) + fruit +
        actor('shutter',path('M173 263V222L203 210V263Z',ink) + disc(194,236,2.5,gold)) +
        flash('pour',arch(196,263,28,64,paper) + path('M179 207H211L193 265L162 262Z',gold)) + cliff +
        flash('choice',star(196,206,42,paper,.37,8) + star(196,206,29,gold,.23) + lozenge(243,182,21,ink) + lozenge(243,182,13,paper)),
      motion: {
        press: move(207,148,pose(.12,'translate(12px,-11px)'),pose(.39,'translate(-54px,55px)'),pose(.55,'translate(-45px,46px)')),
        shutter: move(176,234,pose(.23,'scaleX(1)'),pose(.44,'scaleX(.04)'),pose(.69,'scaleX(.04)')),
        pour: flare(194,265,pose(.2,'scaleY(.2)',0),pose(.44,'none',1),pose(.7,'scaleY(.9)',1)),
        choice: flare(196,206,pose(.24,'translateY(36px) scale(.15)',0),pose(.46,'translate(-17px,-27px) scale(1.3)',1),pose(.84,'translate(9px,-132px) scale(.5)',0))
      }
    };
  },

  // Olivio. A bird goes out with a message and returns with somebody.
  olivio(p) {
    const { ink, mid, paper, red, gold, sky, night } = p;
    const light = night ? gold : paper;
    const dawn =
      path('M0 0H400V400H0Z',ink) +
      path('M0 0H327C256 20 243 77 211 127Q148 250 0 248Z',sky) +
      disc(108,128,101,night ? paper : gold) +
      path('M0 123L83 96L0 135ZM0 147L58 128L21 147L86 136L0 170ZM111 0L85 76L98 10Z',night ? sky : paper) +
      path('M0 192Q45 159 103 176L105 306H0ZM400 117Q366 210 297 217L302 249Q374 240 400 192ZM223 55Q239 20 287 0H263Z',mid) +
      line('M0 94A113 113 0 0 1 219 105M20 45A121 121 0 0 1 91 8',night ? gold : ink,1.5) +
      star(247,75,14,gold,.22) + star(300,34,6,paper) + star(211,139,6,paper) + disc(306,63,2,gold) +
      path('M26 73Q37 73 43 78Q49 64 61 64Q51 68 44 86Q40 79 26 73ZM63 54L76 58Q80 49 88 48L76 63Z',ink) +
      path('M0 225L33 209L80 215L60 253L0 273Z',ink) + town(p,[[0,254,22,83],[17,240,30,90,11],[39,260,26,66]],night ? mid : red);
    const loft =
      path('M67 136L49 333H212L189 136Z',ink) +
      path('M70 143L53 319Q107 335 188 306L165 148Z',paper) +
      path('M134 157Q185 193 140 321L206 313L189 138Z',mid) +
      path('M65 147Q125 159 188 140L190 160Q135 182 64 159ZM174 156L195 309L214 326L191 142Z',ink) +
      repeat(3,r => repeat(5,i => {
        const x=77+i*24+(r%2 ? 8 : 0)-r*2, y=190+r*29-[3,0,0,2,6][i];
        return arch(x,y,7,18,ink) + path(`M${x-9} ${y}h21l-6 4h-15Z`,ink) +
          rect(x-9,y-2,18,2,i>2 ? gold : mid) + (i+r===2 ? disc(x,y-10,3,gold) : '');
      })) +
      path('M58 254Q100 266 171 255Q119 274 57 258ZM121 253L143 244L145 248L139 252Z',mid) +
      path('M46 131Q121 104 121 72L137 72Q154 110 210 131Q117 165 46 131Z',ink) +
      path('M48 129Q103 102 119 78H133L171 137Q114 148 48 129Z',red) +
      path('M113 91L71 128L89 119L84 127L102 112L92 129L119 90L116 108L123 91L126 82Z',gold) +
      path('M130 87L140 134L149 137ZM136 92L165 134L161 135ZM113 103L104 132L100 136Z',ink) +
      path('M45 130Q110 149 207 130L203 137Q135 162 52 140Z',ink) +
      path('M54 133Q103 146 161 139Q109 152 57 138Z',paper) +
      path('M147 132L157 128Q162 117 174 123Q176 114 181 119L186 120L181 122Q181 136 162 132Z',ink) +
      path('M151 131Q162 121 174 125Q175 116 180 119Q181 132 166 131Z',paper) +
      path('M174 123L165 129L161 127Z',mid) +
      path('M113 86V66L105 65L126 39L148 65L140 67V87Z',ink) +
      path('M106 63L126 40L126 64Z',red) + arch(123,81,5,14,paper) +
      disc(126,38,4,ink) + line('M126 40V25',ink,2) +
      arch(103,327,22,57,ink) + arch(99,326,15,51,gold) +
      path('M84 327V291L97 281V327Z',red) +
      repeat(6,i=>path(`M${61+i*5} 261l3 1 -5 ${29-i*3}Z`,mid));
    const farWing =
      path('M211 218Q203 191 213 166L232 133L228 145Q245 111 262 104L256 124L275 108Q265 167 233 225Z',mid) +
      path('M216 209Q207 185 235 149L218 185Q234 154 248 146L224 190L253 157L222 213Z',paper);
    // Keep the primaries as a continuous cut so the wing reads at table size.
    const wing =
      path('M216 226C235 187 223 169 274 142Q314 123 351 71Q350 107 299 146Q342 121 372 88Q372 128 305 166Q343 154 368 128Q361 162 304 184L357 161Q349 187 300 200L338 188Q326 212 294 214L316 210Q311 228 264 238Z',paper) +
      path('M226 217Q249 175 274 167L245 195Q273 174 300 174L269 193L304 184L281 199L305 196L282 209L298 209L278 219Q266 223 255 217Z',mid) +
      path('M276 151Q303 129 325 109Q309 131 276 151ZM310 155L354 122L337 138ZM308 177L346 152L331 164ZM313 191L342 176L330 185Z',mid) +
      path('M250 183L282 152Q272 154 250 183ZM263 177L302 151Q291 153 263 177ZM253 211L278 207L266 214L281 214L266 219Z',ink) +
      path('M239 210Q257 192 280 187L266 198L285 195Q266 209 239 210Z',paper);
    const bird =
      path('M174 195L192 186L187 201Z',gold) +
      path('M187 194Q189 174 207 179C219 182 216 197 237 197Q265 197 281 232L333 243L308 249L359 268L333 271L353 286L327 281L342 302L311 292L318 307L273 266C238 266 204 261 193 224Q191 205 183 199Z',ink) +
      path('M183 198Q187 175 204 181C215 184 215 199 233 201C260 201 274 222 284 237L342 255L314 254L352 275L317 267L341 291L309 278L321 297L289 278L302 293L265 257C226 260 204 249 194 219Q193 206 183 198Z',paper) +
      path('M203 222Q231 252 269 246L306 276L285 265L290 272L263 253Q220 258 203 222ZM279 243L313 260L296 256Z',mid) +
      hatch(205,220,-24,[10,14,14,11,7],mid,3.7) +
      path('M212 236L237 244L229 238Q245 243 262 237Q253 250 237 249Z',ink) +
      disc(198,192,4.8,ink) + disc(197,191,1.5,paper) +
      path('M180 192L185 196L178 200L163 193Z',gold) +
      path('M171 194Q162 241 198 281Q167 229 174 194ZM171 224Q152 216 149 199Q166 206 171 224ZM172 239Q171 215 183 209Q184 229 172 239ZM179 254Q171 250 149 229Q166 230 179 254ZM185 260Q191 239 202 237Q197 255 185 260ZM196 277Q177 273 163 258Q181 259 196 277Z',gold) +
      oval(187,258,7,10,red,'transform="rotate(32 187 258)"') +
      actor('wing',wing);
    const ground =
      path('M0 299Q68 324 130 316L196 298L270 311Q348 314 400 267V400H0Z',ink) +
      path('M84 318H114Q112 331 159 336C212 343 205 370 291 388L257 389L306 400H110C81 369 18 371 22 347Q25 333 84 318Z',light) +
      path('M49 334L122 327L90 334ZM23 348L155 338L70 353L118 352L75 363L135 367L118 361L203 353L158 364L242 373L148 378L123 394L217 400H111L102 386L5 365ZM0 375L82 400L0 391Z',mid) +
      path('M228 400Q257 340 326 326Q366 318 400 280L367 322L400 313L400 326Q279 327 253 400ZM273 367Q265 328 229 305Q269 316 282 359ZM300 344Q282 303 268 291Q308 297 300 344ZM298 347Q308 379 285 397Q285 369 298 347ZM321 344Q355 343 387 370Q347 369 321 344ZM335 323Q376 262 400 257Q383 302 335 323Z',mid) +
      path('M245 400Q266 347 352 330Q284 347 259 400ZM277 352L242 313L262 328ZM299 337L280 302L293 320ZM340 322L392 271L370 299ZM327 345L379 365L350 351Z',paper) +
      path('M315 362L322 335L325 335Z',mid) + oval(314,369,11,17,mid,'transform="rotate(23 314 369)"') + oval(318,363,3,8,gold,'transform="rotate(23 318 363)"');
    const returning =
      path('M72 325L101 273L132 325Z',paper) +
      star(103,268,24,gold,.28) + star(140,285,12,gold) + star(74,257,8,paper) +
      path('M98 292L108 291L117 319L89 319Z',ink) + disc(103,284,7,ink) +
      path('M102 294L110 291L128 278L119 295L107 298L100 317L91 316Z',red);
    return {
      art: dawn + loft + flash('welcome',returning) +
        actor('courier',place('translate(51 18) scale(.85 .93)',actor('far',farWing) + bird)) + ground +
        flash('flock',path('M151 180Q123 174 114 155Q143 162 150 169Q165 144 191 143Q168 157 151 180ZM114 150L85 138L112 141L132 123ZM192 140L169 132L190 133L201 118Z',ink)),
      motion: {
        courier: move(243,226,pose(.14,'translate(11px,14px) rotate(-7deg)'),pose(.45,'translate(-42px,-49px) rotate(6deg)'),pose(.73,'translate(-15px,-10px) rotate(-11deg)')),
        wing: move(240,216,pose(.16,'rotate(-10deg)'),pose(.41,'rotate(50deg) scaleY(.64)'),pose(.62,'rotate(-12deg)'),pose(.79,'rotate(25deg)')),
        far: move(226,212,pose(.18,'rotate(18deg)'),pose(.43,'rotate(-36deg)'),pose(.74,'rotate(13deg)')),
        welcome: flare(103,321,pose(.17,'scale(.2)',0),pose(.46,'scale(1.4)',1),pose(.68,'scale(1)',1)),
        flock: flare(147,177,pose(.25,'translate(-20px,24px) scale(.2)',0),pose(.47,'translate(-39px,-47px)',1),pose(.8,'translate(-116px,-125px) scale(1.6)',0))
      }
    };
  },

  // Harmonize. Two voices, two strings apart, on a bridge over the falls.
  harmonize(p) {
    const { ink, mid, paper, gold, red, sky, night } = p;
    const gorge =
      path('M0 190L74 137L130 199L201 244L259 205L338 149L400 124V400H0Z',mid) +
      path('M0 203L76 156L35 197L56 190L0 241ZM400 134L323 180L371 151L355 181L400 155Z',paper) +
      path('M0 223L70 181L163 236L218 254L310 227L400 145V400H0Z',ink) +
      path('M141 252L242 249L264 400H127Z',mid) +
      path('M170 277L172 370L184 348L183 400H214L214 364L222 385L213 276ZM232 276L241 386L240 302ZM148 291L136 376L151 343Z',night ? gold : paper) +
      path('M0 78Q45 56 109 72Q177 91 236 13Q192 99 109 83Q67 65 0 113ZM400 3Q307 19 245 62Q315 4 358 0H400ZM205 99Q309 15 400 41V58Q317 29 205 99Z',night ? mid : paper) +
      path('M0 38L90 21L41 40L61 42L0 63ZM380 74L307 84L400 64V102L358 104Z',mid) +
      star(247,48,12,night ? gold : ink,.21) + star(209,34,6,mid) + disc(267,41,2,ink) +
      disc(192,169,63,night ? paper : gold) +
      path('M125 177Q165 163 189 163Q214 165 255 149L255 158Q210 177 125 177Z',sky);
    const bridge =
      path('M0 275L100 245H306L400 262V400H286L266 341L244 332Q238 292 199 286Q155 292 149 335L133 350L103 400H0Z',ink) +
      path('M42 288L54 247H341L362 289H271Q211 248 127 288Z',mid) +
      path('M49 286H151Q197 252 249 286H355L348 292H251L265 329Q249 287 199 281Q149 288 132 329L144 292H51Z',paper) +
      path('M29 251L61 233L342 233L369 252L343 258H52Z',ink) +
      path('M39 244H358L365 250H33Z',gold) +
      repeat(5,i=>arch(69+25*i,286,8,23,ink) + arch(331-25*i,286,8,23,ink)) +
      hatch(164,333,-6,[16,23,34,21,12],mid,4) +
      hatch(342,295,0,[28,21,14,10,6],mid,5) +
      path('M0 298L70 314L104 342L127 334L91 383L99 354L55 333L83 361L0 320ZM400 282L371 300L353 334L301 370L336 362L306 400H277L314 345L340 328L357 296Z',mid);
    const string = (x,y,c,w) => line(`M${x} ${y}V237`,c,w) + disc(x,y,4,ink) + disc(x,233,4,gold);
    const strings = [76,81,92,103,115,126,131,134,127].map((y,i) => {
      const x = 118+19*i;
      if (i !== 3 && i !== 5) return string(x,y,night ? gold : ink,3);
      // Two half-strings bend at the pluck. The tuning pins stay put.
      const key = i === 3 ? 'call' : 'answer', halfway = (y+234)/2;
      return actor(key,line(`M${x} ${y}V${halfway}`,red,6)) +
        actor(key+'Foot',line(`M${x} 234V${halfway}`,red,6));
    }).join('');
    const harp =
      path('M62 234L75 206L69 91L50 86L63 67L75 73L91 43L102 77L87 92L103 207L120 234Z',ink) +
      path('M75 94L82 92L88 195L96 216L81 219L83 209ZM67 230L77 222L105 221L114 232Z',gold) +
      path('M234 232C284 186 276 157 296 115L337 80C324 143 318 194 279 234Z',ink) +
      path('M249 229Q295 179 296 135L325 110Q304 201 268 231Z',mid) +
      path('M281 218Q307 165 316 131Q313 170 281 218ZM284 184L299 140L301 151Z',paper) +
      path('M59 89C109 -15 202 126 259 114C299 107 302 47 364 89L334 95Q305 157 238 144C182 138 140 51 82 93Z',ink) +
      path('M70 79C123 2 204 142 270 118Q294 111 316 87Q279 148 228 127C172 106 130 30 70 79Z',gold) +
      path('M202 114Q271 162 311 106Q279 165 202 114ZM95 69Q108 51 141 69Z',paper) +
      path('M331 89L337 81L360 89Z',red) + disc(324,86,6,paper) + disc(325,85,3,ink) +
      disc(81,79,15,ink) + disc(81,79,11,gold) + star(81,79,10,ink);
    const singers = (x,y,colour) => at(x,y,disc(0,-24,6,ink) +
      path('M-4 -19L4 -19L10 0H-10Z',colour) + path('M-4 -20L-11 -29L-4 -16L8 -13L12 -30L5 -19Z',ink));
    const pluck = (x,y,side,beats) => move(x,y,...beats.map(([offset,lean])=>pose(offset,`skewX(${side*lean}deg)`)));
    const call = [[.14,-13],[.28,16],[.42,-11],[.55,8],[.75,-4]];
    const answer = [[.15,0],[.29,-17],[.42,17],[.57,-9],[.69,5]];
    const resonance = repeat(3,i=>line(`M35 ${189+i*11}Q110 ${114+i*11} 196 ${177+i*11}T366 ${163+i*11}`,paper,4-i));
    return {
      art: gorge + strings + harp + bridge + cypress(30,283,155,ink,mid) + cypress(368,273,131,ink,mid) +
        singers(149,235,red) + singers(248,235,red) +
        flash('resonance',resonance + star(194,171,43,red,.36,8) + star(194,171,35,paper,.4) + disc(194,171,8,gold)),
      motion: {
        call: pluck(175,103,1,call),
        callFoot: pluck(175,234,-1,call),
        answer: pluck(213,126,1,answer),
        answerFoot: pluck(213,234,-1,answer),
        resonance: flare(194,173,pose(.22,'scale(.1)',0),pose(.45,'scale(1.06)',1),pose(.83,'translateY(-32px) scale(1.4)',0))
      }
    };
  },

  // hedit. The pieces remember their places. The fault survives the repair.
  hedit(p) {
    const { ink, mid, paper, red, gold, night } = p;
    const canyon = path('M0 0H92L46 93L52 61L22 139L72 89L58 171L83 156L112 271L266 314L346 144L363 144L400 47V400H0Z',mid) +
      path('M0 0H63L31 53L45 18L0 114ZM0 116L42 102L25 184L53 141L59 227L79 218L96 274L144 338L290 335L332 228L342 263L375 142L380 151L400 80V400H0Z',ink) +
      path('M0 195L26 161L7 217L21 209L0 259ZM400 210L372 252L364 329L347 346L390 311L382 260Z',mid) +
      path('M105 282L143 13L146 198L225 0L229 161L318 10L271 291Z',night ? mid : paper) +
      path('M78 187L117 41L99 139ZM277 233L350 0H375ZM313 232L350 123L340 172Z',night ? paper : gold) +
      star(132,60,10,night ? gold : ink) + star(287,81,7,night ? paper : red) +
      star(91,144,5,red) + disc(302,48,3,mid);
    const base =
      path('M112 246L91 355L306 366L285 246Z',ink) +
      path('M119 247L108 333L136 319L165 335L205 330L220 267Z',paper) +
      path('M114 252Q187 273 285 249L286 266Q217 285 111 260ZM211 269L258 259L249 343L199 329Z',mid) +
      oval(199,248,87,15,ink) + oval(198,246,79,9,red) +
      path('M190 266L167 282L179 288L151 318L164 292L154 283L176 263ZM167 283L131 279L143 276Z',ink) +
      arch(202,350,25,63,ink) + arch(198,345,14,47,gold) +
      path('M185 347V310L198 299V347Z',red) + arch(130,308,7,18,ink) + arch(263,309,7,20,gold) +
      repeat(5,i=>path(`M${222+i*6} 276l3 -1 -6 ${15+i*6}Z`,ink));
    const drum = (x,y,w,h,face) => at(x,y,
      path(`M-${w} 0H${w}V${h}Q0 ${h+34} -${w} ${h}Z`,ink) +
      oval(0,h,w,14,ink) + oval(0,h,w-10,8,gold) +
      path(`M-${w-4} 0H44L28 ${h+11}Q-21 ${h+18} -${w-4} ${h-1}Z`,face) +
      path(`M23 2H${w-22}L${w-27} ${h+5}L13 ${h+13}Z`,mid) +
      oval(0,0,w,12,ink) + oval(-3,-2,w-11,7,mid) +
      path(`M-${w-4} 1Q-10 17 ${w-5} 2Q23 25 -${w-4} 6Z`,face));
    const gallery = drum(180,139,82,43,paper) +
      repeat(7,i=>arch(113+22*i,191-(i-3)**2,7,29,ink)) +
      path('M121 146L140 159L136 170L168 199L135 183L128 168L131 159Z',ink) +
      path('M156 188H170L175 191H157ZM175 190H190L192 193H173Z',gold);
    const roof =
      path('M128 100Q187 69 215 19L300 100Q229 130 128 100Z',ink) +
      path('M136 99Q197 63 215 19L190 104Z',mid) +
      path('M152 95L211 33L183 89L189 71ZM204 100L216 50L210 97ZM220 44L260 97L253 95Z',paper) +
      path('M222 54L274 96L261 78Z',mid) +
      disc(215,22,7,red) + hatch(243,79,-25,[15,11,9,7,4],mid,4) +
      path('M135 98Q220 113 297 97L297 104Q192 123 135 98Z',gold) +
      path('M240 85L234 92L240 91L233 104L230 107L235 95L228 98Z',red);
    const block = (x,y,w,r) => place(`translate(${x} ${y}) rotate(${r}) scale(${w/20})`,
      path('M-13 -9L3 -13L14 -7L12 7L-5 14L-14 8Z',ink) +
      path('M-13 -9L-4 -4L-5 14L-14 8Z',mid) + path('M-13 -9L3 -13L14 -7L-4 -3Z',paper) +
      path('M-2 -1L13 -6L4 0Z',gold));
    const rubble =
      path('M0 307L28 308L62 291L97 325L138 309L166 341L216 332L259 343L296 292L329 315L400 277V400H0Z',ink) +
      path('M38 353L61 308L84 327L55 332ZM111 316L137 310L162 339L128 322L109 327L102 343L80 377ZM237 363L290 317L304 333L281 326ZM309 375L347 331L368 328L400 302L364 350L357 345Z',mid) +
      path('M180 332L213 332L176 359L208 355L150 400H103L169 363L134 367Z',paper);
    return {
      art: canyon + actor('rubble',block(62,202,25,21) + block(291,156,17,-18) + block(320,196,28,22) + block(97,100,18,-16) + block(83,259,14,-22)) + base + flash('seam',path('M94 241L293 224L225 248L316 251L98 258Z',gold) + star(166,259,37,paper)) +
        actor('course',place('translate(0 -7) rotate(4 213 217)',drum(213,213,88,10,red))) +
        actor('gallery',place('translate(0 21) scale(1 .83) rotate(-5 180 161)',gallery)) +
        actor('spire',place('translate(0 18) scale(1 .77) rotate(7 215 83)',roof + drum(215,102,89,10,red))) +
        rubble + block(258,356,35,-18) + block(83,379,21,17),
      motion: {
        course: move(213,210,pose(.13,'translateY(-12px) rotate(12deg)'),pose(.33,'translate(-14px,24px) rotate(-4deg)'),pose(.65,'translate(-14px,24px) rotate(-4deg)')),
        gallery: move(180,155,pose(.12,'translateY(-19px) rotate(-3deg)'),pose(.4,'translate(19px,46px) rotate(4deg)'),pose(.64,'translate(19px,46px) rotate(4deg)')),
        spire: move(215,82,pose(.18,'translate(15px,-15px)'),pose(.46,'translate(-16px,78px) rotate(-5.4deg)'),pose(.62,'translate(-16px,78px) rotate(-5.4deg)')),
        rubble: move(200,200,pose(.15,'scale(1.08) rotate(-8deg)'),pose(.44,'scale(.34) rotate(62deg)'),pose(.63,'scale(.32) rotate(65deg)')),
        seam: flare(200,244,pose(.28,'scaleX(.2)',0),pose(.45,'scaleX(1.33)',1),pose(.71,'none',0))
      }
    };
  },

  // Blueprint Observatory. The slit in the dome tracks a closed eye.
  observatory(p) {
    const { ink, mid, red, gold, sky, paper, night } = p;
    const chart = path('M0 0H400V182L337 168C249 91 93 298 0 206Z',night ? ink : sky) +
      path('M0 224Q91 211 162 102Q240 5 314 0H400V35Q266 16 192 94Q131 202 0 233Z',mid) +
      path('M0 239Q77 233 140 155L90 203Q81 221 0 253ZM226 41Q320 -26 400 18V0H318Z',paper) +
      line('M32 0A100 100 0 0 0 184 131M5 145A125 125 0 0 0 213 12M16 203A162 162 0 0 0 254 0M166 0L0 184M0 54L269 101',mid,1.5) +
      line('M182 37L236 62L247 92L307 76L321 111L373 80',night ? gold : ink,1.2) +
      [ [182,37,6],[236,62,12],[247,92,5],[307,76,8],[321,111,4],[373,80,6],[55,106,8],[61,180,6],[122,28,4] ]
        .map(([x,y,r])=>star(x,y,r,night ? paper : ink,.23)).join('') +
      path('M0 307L22 264L59 268L150 192L256 337L400 229V400H0Z',mid) +
      path('M0 316L87 245L60 298L155 221L400 362V400H0Z',ink);
    const orbit = disc(110,78,47,ink) + ring(110,78,47,gold,1.5) + repeat(16,i=>
      place(`rotate(${i*22.5} 110 78)`,path(`M108 28L110 ${i%4 ? 21 : 7}L112 28Z`,i%4 ? mid : gold)));
    const lid = path('M69 70Q115 106 151 69Q116 128 69 70Z',gold) +
      path('M83 84L79 102L89 90L95 93L94 111L103 96L112 96L116 114L119 95L130 91L141 104L136 87Z',paper);
    const reveal = path('M57 78Q110 20 163 78Q110 137 57 78Z',paper) + disc(110,78,28,red) +
      disc(110,78,18,ink) + star(110,78,16,gold,.33,6) + disc(110,78,4,paper);
    const drum =
      path('M100 270L386 245L429 400H76Z',ink) +
      path('M115 237L363 252L400 348L135 370Z',mid) +
      path('M114 249L221 260L242 363L144 378Z',paper) +
      repeat(8,i=>place(`translate(${141+i*33} ${359-i*i}) rotate(-13)`,
        arch(0,0,11,70,ink) + path('M-6 -3V-49L-2 -57V-6Z',i<3 ? red : gold))) +
      path('M98 265Q261 285 400 193L400 235Q276 315 107 279Z',ink) +
      path('M102 263Q258 290 400 208L400 221Q257 296 103 274Z',gold);
    const dome =
      path('M91 263C37 69 332 27 385 207Q267 293 91 263Z',ink) +
      path('M95 252C85 94 291 76 368 207Q293 266 95 252Z',red) +
      path('M197 123Q337 114 373 208Q312 255 207 259Q285 142 197 123Z',ink) +
      path('M243 122Q293 129 326 160Q306 142 295 141Q345 186 343 221L309 233Q302 150 243 122ZM246 134Q297 157 292 240L263 249Q279 166 246 134Z',red) +
      hatch(260,236,-116,[7,13,18,21,18,11],ink,4) +
      hatch(320,222,-108,[10,12,12,8],ink,4) +
      path('M276 150L293 201L282 166ZM310 158L330 205L323 184ZM347 176L361 211L358 197Z',gold) +
      path('M204 125Q131 140 122 240L137 244Q150 153 204 125ZM197 132Q146 168 154 251L167 256Q159 173 197 132Z',ink) +
      path('M189 131Q135 138 105 226Q114 167 157 139L133 150Z',paper) +
      path('M192 116Q236 154 166 249L220 251Q289 164 209 114Z',ink);
    const telescope = place('translate(231 235) rotate(28)',
      path('M11 -14L-160 -32L-183 -25V28L-160 35L12 14Z',ink) +
      path('M-11 -11L-152 -26V25L-16 11Z',gold) +
      path('M-16 0L-154 10V25L-16 11Z',red) +
      hatch(-140,3,0,[7,8,10,12,14,12,10],ink,4) +
      path('M-30 -7L-146 -22V-13ZM-85 6L-132 5L-102 8Z',paper) +
      rect(-103,-25,14,50,ink) + rect(-98,-23,3,44,paper) + rect(-51,-18,10,37,ink) +
      oval(-156,0,15,36,ink) + oval(-162,0,13,33,red) + oval(-167,0,11,32,gold) +
      oval(-170,0,8,27,ink) + path('M-171 -22Q-179 0 -170 19L-174 0Z',paper));
    const terrace = path('M0 357L59 333L159 371L186 348L290 335L331 307L380 321L400 288V400H0Z',ink) +
      path('M152 380L260 351L203 373L238 372L134 400H37ZM288 366L352 330L333 354L374 351L244 400Z',mid) +
      cypress(62,368,128,ink,mid) + cypress(40,366,78,ink,mid);
    return {
      art: chart + at(14,4,actor('atlas',orbit) + actor('lid',lid) + flash('sight',reveal)) +
        drum + dome + actor('tube',telescope) + disc(224,230,21,ink) + disc(224,230,14,gold) +
        star(224,230,13,ink,.3,6) + terrace,
      motion: {
        tube: move(231,235,pose(.12,'rotate(-6deg)'),pose(.4,'rotate(27deg) scale(.86)'),pose(.6,'rotate(27deg) scale(.86)')),
        atlas: move(110,78,pose(.46,'rotate(-100deg)'),pose(.69,'rotate(-120deg)')),
        lid: move(110,78,pose(.27,'none'),pose(.43,'translateY(-6px) scaleY(-1.4)'),pose(.68,'scaleY(-1)')),
        sight: flare(110,78,pose(.29,'scaleY(.06)',0),pose(.44,'scale(1.18)',1),pose(.67,'none',1),pose(.91,'scaleY(.05)',0))
      }
    };
  },

  // Clawdio steals an hour. The claws pass the sun down to the escapement.
  clawdio(p) {
    const { ink, paper, gold, red, mid, night } = p;
    const skyLine =
      path('M0 0H112L200 85L165 0H239L200 85L315 0H400V40L200 85L400 94V177L200 85L0 172V96L200 85L0 47Z',night ? mid : paper) +
      ring(200,85,64,ink,2) + ring(200,85,58,night ? gold : red) +
      path('M0 184L32 169L66 174L137 206L343 166L400 131V400H0Z',mid) +
      path('M0 201L55 192L89 216L13 205L60 222L0 230ZM400 154L373 185L400 172Z',paper) +
      town(p,[[0,253,39,117,15],[28,281,52,111],[65,219,40,135,27],[332,250,52,106,24],[363,228,22,122,30],[382,253,23,93]],ink) +
      path('M0 307L67 279L87 305L359 297L400 279V400H0Z',ink);
    const claw =
      path('M178 177Q143 167 136 137Q167 91 141 62Q143 91 113 87Q94 79 107 64L144 34C84 29 22 86 80 139L101 148L111 143L103 155L138 183Z',ink) +
      path('M140 35Q57 53 89 125L104 143L87 137Q52 111 64 79Q74 47 140 35Z',mid) +
      path('M99 135C31 82 100 33 136 37L104 55L111 58L97 65L101 72Q100 94 122 94Q141 94 144 73Q153 108 129 133Z',red) +
      path('M79 99Q62 67 111 48Q83 66 79 99ZM88 114Q102 121 114 120L88 107L108 112L93 100Q114 113 134 102Q115 127 88 114Z',ink) +
      path('M74 97Q63 75 92 57L82 69L89 65L78 81L83 78Z',gold) +
      path('M111 149L128 140L165 176H143Z',red) +
      path('M116 154L133 144L137 148L121 159Z',gold) +
      disc(118,132,14,ink) + disc(118,132,9,gold) + disc(117,130,5,mid);
    const sun =
      star(200,85,48,ink,.64,12) + disc(200,85,34,gold) + disc(200,85,24,night ? paper : red) +
      path('M193 63L211 64L201 83L213 81L189 108L197 87L186 88Z',night ? ink : paper);
    const tower =
      path('M62 166L277 146L351 187L330 211L365 400H35L94 195Z',ink) +
      path('M94 185L267 171L287 400H60Z',paper) +
      path('M270 168L323 195L343 376L302 345Z',mid) +
      path('M62 166L274 144L348 185L342 196L274 163L69 179Z',red) +
      path('M68 179L273 157L344 189L342 195L271 166L73 186Z',gold) +
      path('M82 187L270 168L333 197L337 219L282 198L271 223L258 190L87 211Z',ink) +
      hatch(306,215,21,[36,28,23,17,13,8],ink,4) +
      hatch(83,312,-58,[13,13,11,9,6,4],ink,4) +
      path('M315 224L335 324L325 310ZM307 306L341 334L341 347L307 323ZM290 209L297 293L304 265Z',gold) +
      path('M70 287L100 325L174 344L278 304L291 324L176 363L81 343L46 400H29Z',mid) +
      path('M28 400L84 337L133 347L150 400ZM233 400L248 339L291 327L360 400Z',ink) +
      arch(190,405,35,60,ink) + arch(190,405,23,47,gold) + path('M181 400L196 357L203 400Z',red);
    const dial = disc(179,248,86,ink) + disc(179,248,77,gold) + ring(179,248,71,ink,3) +
      disc(179,248,65,paper) + repeat(12,i=>place(`rotate(${i*30} 179 248)`,
        path('M175 185H183L179 203Z',ink) + disc(193,189,2,mid))) +
      star(179,248,44,gold,.3,8) +
      actor('hand',path('M173 270L176 215L179 189L184 218L185 270Z',ink)) +
      path('M171 246L213 218L223 221L217 232L174 256Z',red) +
      disc(179,248,12,ink) + disc(179,248,6,gold);
    return {
      art: skyLine + actor('left',claw) + actor('right',mirror(claw)) + tower + dial +
        actor('hour',sun) +
        flash('strike',star(190,171,77,paper,.26,10) + star(190,171,52,gold,.27,8) + disc(190,171,20,paper)),
      motion: {
        left: move(154,171,pose(.17,'rotate(-12deg)'),pose(.39,'rotate(21deg)'),pose(.63,'rotate(-9deg)')),
        right: move(246,171,pose(.17,'rotate(12deg)'),pose(.39,'rotate(-21deg)'),pose(.63,'rotate(9deg)')),
        hour: move(200,85,pose(.2,'translateY(-20px) scale(1.1)'),pose(.46,'translate(-10px,86px) scale(.53)'),pose(.66,'translate(-21px,163px) scale(.25)')),
        hand: move(179,248,pose(.22,'rotate(-15deg)'),pose(.48,'rotate(216deg)'),pose(.76,'rotate(379deg)'),pose(.86,'rotate(356deg)'),{ ...pose(.95,'rotate(360deg)'), easing: 'step-end' }),
        strike: flare(190,171,pose(.34,'scale(.15)',0),pose(.47,'scale(1.2)',1),pose(.71,'scale(.6)',0))
      }
    };
  },

  // BondIE. The villages only meet when both bridges strike the same hour.
  bondie(p) {
    const { ink, mid, paper, red, gold, sky, night } = p;
    const sea = path('M0 0H400V53Q245 32 211 100L0 178Z',night ? mid : paper) +
      path('M0 0H207L71 31L85 18L0 50ZM400 54L204 90L300 49L239 61L400 5Z',night ? ink : sky) +
      path('M0 172L79 138L154 195L192 183L238 201L331 155L400 130V400H0Z',mid) +
      path('M0 188L45 170L75 174L148 204L32 201ZM214 212L400 157V219Z',ink) +
      town(p,[[16,154,31,51,9],[81,161,29,41],[104,173,20,32,9],[282,157,30,53],[343,143,22,40,12],[364,122,40,58]],ink) +
      rect(0,213,400,187,night ? ink : paper) +
      path('M0 222L173 230L134 235L400 221V400H0Z',mid) +
      path('M0 257L107 250L50 256L186 255L86 265ZM400 245L259 259L362 256L292 263L400 258ZM0 313L100 302L68 314L143 316L0 328Z',night ? gold : paper) +
      star(217,48,13,night ? paper : ink,.23) + star(260,20,6,red) +
      path('M0 279L31 260L102 248L133 250L184 285L229 310L309 286L375 294L400 266V400H0Z',ink) +
      path('M0 287L99 267L39 284L62 286L0 296ZM400 285L278 323L346 315L299 332L400 300Z',red) +
      path('M0 363L144 316L174 319L118 354L152 347L122 400H0ZM400 337L240 368L331 365L194 400H400Z',mid) +
      path('M40 369L99 352L67 368L96 364L0 400H-4ZM254 394L337 375L306 389Z',night ? gold : paper);
    const lodge = (x,y,wall) => at(x,y,
      path('M-25 7V-19L-33 -19L-9 -39L16 -33L32 -17H26V11Z',ink) +
      path('M-20 -17H9V6H-20Z',paper) + path('M-29 -20L-9 -38L10 -20Z',wall) +
      arch(-5,5,7,18,ink) + rect(14,-13,6,11,gold));
    // The two overpasses trade foreground at the lower crossing.
    const bridge = (x,y,d,colour,cuts,detail) => at(x,y,
      group(line(d,ink,56) + line(d,colour,40) +
        (colour === gold ? line(d,ink,22) + line(d,gold,14) : line(d,ink,4)), 'stroke-linecap="butt"') +
      detail + cuts.map(a=>place(`rotate(${a})`,
        path('M-6 -115L7 -115L4 -73H-4Z',ink) + lozenge(0,-94,5,paper))).join(''));
    const quay =
      path('M47 288L85 268H175L222 292L181 296H102L85 306L199 307L269 287L329 294L365 322L266 347H142L214 333H62L32 345L13 338L59 310H23Z',ink) +
      path('M54 286L87 274L178 277L217 291L139 281L94 284ZM39 312L80 296L160 300L82 302L68 311L141 316ZM210 325L264 315L337 308L354 319L266 330L294 323Z',mid) +
      path('M79 291L169 289L126 295ZM78 323L190 320L123 327ZM149 345L292 335L201 346Z',night ? gold : paper) +
      hatch(221,341,-2,[13,17,22,17,12],ink,5);
    const west =
      bridge(146,158,'M0 -94A94 94 0 1 0 94 0',red,[-45,-90,-135,-180,-225],
        path('M-111 -12Q-104 -88 -31 -108Q-96 -78 -111 -12ZM-82 79Q-29 117 26 109Q-37 120 -82 79Z',paper)) +
      lodge(119,48,red);
    const east =
      bridge(253,207,'M94 0A94 94 0 1 1 -94 0A94 94 0 1 1 94 0',gold,[0,36,72,108,144,180,216,252,288,324],
        path('M106 33Q81 106 -2 111Q64 99 106 33ZM-68 -53Q-88 -9 -72 27Q-95 -12 -68 -53Z',paper)) +
      lodge(290,98,red);
    const link = bridge(146,158,'M-1 -94A94 94 0 0 1 94 1',red,[0,45,90],
      path('M18 -110Q91 -94 111 -20Q86 -86 18 -110Z',paper));
    const collision = move(146,254,pose(.19,'translate(-22px,-7px) rotate(-13deg)'),pose(.4,'translate(18px,10px) rotate(9deg)'),pose(.57,'translate(-5px,-9px) rotate(-6deg)'));
    return {
      art: sea + actor('west',at(0,22,west)) + actor('east',at(0,6,east)) + actor('crossing',at(0,22,link)) + quay +
        flash('impact',star(213,161,82,ink,.23,9) + star(213,161,67,paper,.18,9) + star(213,161,35,gold,.52)) +
        flash('bolt',path('M204 163L159 224L190 213L131 308L237 190L210 192L238 144Z',paper)),
      motion: {
        west: collision,
        crossing: collision,
        east: move(253,301,pose(.19,'translate(18px,10px) rotate(15deg)'),pose(.4,'translate(-24px,-10px) rotate(-8deg)'),pose(.57,'translate(5px,4px) rotate(6deg)')),
        impact: flare(213,161,pose(.31,'scale(.2)',0),pose(.43,'scale(1.2)',1),pose(.75,'scale(1.6)',0)),
        bolt: flare(207,163,pose(.35,'scaleY(.1)',0),pose(.48,'scaleY(1.3)',1),pose(.71,'translateY(52px)',0))
      }
    };
  },

  // AI agents, from zero. The first step comes to meet the first student.
  course(p) {
    const { ink, mid, paper, gold, red, night } = p;
    const beyond = night ? paper : ink;
    const opposite = night ? ink : paper;
    const garden =
      path('M0 7L135 80L98 13L178 89L153 0H174L200 68L230 0H325L271 76L400 8V86L301 124L400 127V303H0V101L102 121L0 69Z',night ? mid : paper) +
      path('M0 149L83 110L160 124L332 96L400 150V400H0Z',mid) +
      cypress(120,236,164,ink,mid) + cypress(296,208,152,ink,mid);
    const gate = disc(203,182,151,ink) + disc(203,185,139,mid) +
      path('M66 189A136 136 0 0 1 276 67Q177 28 113 116Q86 157 88 236Z',paper) +
      path('M107 99Q157 36 245 58Q182 53 134 91L147 79ZM88 133L100 108L103 115L87 155Z',ink) +
      path('M97 166Q118 90 182 82Q304 61 332 180L329 267L123 320L106 256Z',ink) +
      hatch(281,85,33,[16,20,23,19,14,8],ink,4) +
      disc(204,176,101,night ? gold : paper) + disc(204,176,94,beyond) +
      path('M114 152A94 94 0 0 1 267 107Q216 86 170 122Q130 158 151 230Q100 206 114 152Z',mid) +
      path('M119 153Q151 77 227 87Q165 91 138 154Q131 172 137 197Z',ink) +
      path('M124 171L129 139L133 134L130 156ZM141 122L165 101L151 108Z',gold) +
      disc(231,149,36,night ? red : gold) +
      path('M194 145Q228 160 280 127L271 135L285 131Q236 165 193 151Z',beyond) +
      star(170,151,10,opposite,.18) + star(190,118,6,opposite) + star(271,179,6,opposite) +
      disc(165,191,2,opposite) + disc(195,164,2,opposite) +
      path('M145 238L165 218H186V209H203V201H216V194H229V187H239V195H232V202H244V209H226V218H236V228H215V246Z',opposite) +
      path('M197 218H226L197 223ZM211 206H231L213 209ZM222 200H236L223 201Z',mid);
    const hill =
      path('M0 189L53 215L122 224L182 246L263 239L400 185V400H0Z',ink) +
      cypress(51,313,289,ink,mid) + cypress(97,289,155,ink,mid) +
      cypress(347,271,186,ink,mid) + cypress(392,247,242,ink,mid) + cypress(302,263,114,ink,mid) +
      hatch(27,229,9,[27,22,18,13,7],mid,6) +
      hatch(332,252,-20,[12,13,17,22,27,31],mid,6) +
      path('M0 241L124 272L107 263L158 295L61 274L91 276ZM400 226L308 257L339 251L273 286L400 266L327 269ZM0 318L87 337L59 348L21 344L0 359ZM400 319L351 323L333 315L400 296Z',mid);
    const stair = (x,y,w,h) =>
      path(`M${x-w} ${y}H${x+w}l${h} ${h}H${x-w-h}Z`,paper) +
      path(`M${x-w-h} ${y+h}h${2*(w+h)}v${h}Z`,mid);
    const stairs = stair(201,237,38,6) + stair(201,248,48,7) + stair(201,262,61,9) +
      stair(201,280,77,11) + stair(201,302,94,14) + stair(201,330,117,18) + stair(201,366,144,22);
    const traveller =
      path('M184 257L176 301L190 309L196 292L201 312L210 311L205 259Z',ink) +
      path('M178 250L185 243H202L210 253L205 292L172 298L156 293Q174 277 178 250Z',red) +
      path('M201 246L207 253L202 282L187 290Z',ink) +
      path('M178 251Q157 251 143 243L121 240L142 236L132 231Q159 231 178 251Z',red) +
      disc(193,239,11,ink) + path('M183 237Q187 223 202 233L189 231L191 234Z',gold);
    return {
      art: garden + gate + hill + actor('stairs',stairs) + actor('student',traveller) +
        flash('pass',path('M177 237L155 285L87 388L177 370L248 245Z',gold)) +
        flash('fare',star(191,189,23,opposite,.38,8) + disc(191,189,9,gold)),
      motion: {
        stairs: move(201,236,pose(.18,'scaleY(1.23)'),pose(.43,'scaleY(.68)'),pose(.77,'scaleY(1.06)')),
        student: move(192,311,pose(.13,'translateY(5px)'),pose(.46,'translate(20px,-82px) scale(.68)'),pose(.66,'translate(27px,-88px) scale(.66)')),
        pass: flare(200,241,pose(.13,'scaleY(.2)',0),pose(.33,'scaleY(1.1)',.75),pose(.55,'scaleY(.06)',0)),
        fare: flare(191,189,pose(.16,'translateY(56px) scale(.3)',0),pose(.44,'translate(7px,-26px) scale(1.3)',1),pose(.78,'translate(53px,-72px) scale(.2)',0))
      }
    };
  },

  // A gym's Wrapped. Eleven screens, eleven lamps. A year under one roof.
  wrapped(p) {
    const { ink, mid, paper, gold, red, night, sky } = p;
    const wind =
      path('M0 0H400V54Q327 4 211 51Q78 117 0 103Z',night ? mid : paper) +
      path('M0 69Q109 72 200 38L111 60L159 42L0 54ZM400 80Q301 26 223 85Q288 57 400 104Z',night ? ink : sky) +
      path('M0 135C82 148 103 113 190 124L0 202ZM400 120L332 141L367 140L293 171L400 161Z',night ? paper : gold) +
      path('M0 200L76 169L189 239L341 186L400 152V400H0Z',mid) +
      path('M0 217L32 206L38 181L59 204L162 245L366 216L374 198L400 190V400H0Z',ink) +
      path('M0 254L58 226L86 240L42 259L64 240ZM400 211L331 274L400 244Z',night ? mid : gold);
    const lamps = (lit) => repeat(11,i=>{
      const left=i<6, j=left ? i : i-6;
      const x=left ? 72+22*j : 228+23*j;
      const y=left ? 239-5*j : 213+8*j;
      return at(x,y,arch(0,0,7,27,lit ? gold : ink) +
        (lit ? star(0,-14,15,paper,.24) : rect(-4,-20,3,15,left ? gold : red)));
    });
    const palace =
      path('M46 187L205 145L356 188L365 333L206 371L44 323Z',ink) +
      path('M49 195L203 154V335L54 314Z',mid) +
      path('M214 166L343 202L351 303L220 338Z',ink) +
      path('M50 190L207 156L348 201V221L209 182L52 215Z',ink) +
      path('M210 177L348 214L350 268L210 222Z',mid) +
      path('M55 251L207 218L349 258L351 267L208 237L55 260Z',paper) +
      path('M51 264L203 235L206 332L56 317Z',ink) +
      repeat(5,i=>repeat(4,j=>lozenge(72+i*24,274-i*4+j*13,3.7,paper))) +
      repeat(5,i=>repeat(3,j=>lozenge(231+i*26,251+i*6+j*15,3.5,gold))) +
      path('M88 176L132 167L145 337L103 320ZM264 173L304 181L299 320L264 332Z',red) +
      path('M99 191L106 190L115 334L108 320ZM272 208L275 211L292 322L283 323Z',gold) +
      lamps(false) + arch(187,343,21,79,paper) + arch(188,344,16,73,ink) +
      path('M175 341V285L194 277V341Z',gold) +
      path('M0 356L48 307L204 331L354 302L400 343V400H0Z',ink) +
      hatch(320,323,21,[28,23,19,14,11,8,5],mid,4) +
      path('M0 358L51 317L151 333L56 329L101 339L41 341L71 343ZM400 341L351 312L236 336L350 323L304 342L375 328Z',mid) +
      path('M175 331L194 331L223 345L198 344L262 364L195 355L323 400H211L142 370L173 372L113 350Z',paper);
    const bow =
      path('M205 126Q171 52 108 56Q66 60 85 101Q110 151 205 126ZM125 85Q146 77 182 116Q145 109 125 85Z',ink,'fill-rule="evenodd"') +
      path('M193 120Q142 66 102 79Q90 94 162 119Q88 109 80 84C67 48 147 23 193 120Z',red) +
      path('M84 77Q113 46 152 74Q110 54 84 77ZM114 95Q134 107 173 111L182 118Q132 113 114 95Z',gold) +
      path('M199 122C228 27 313 33 310 79Q310 126 199 132ZM223 111Q257 79 278 85Q267 104 223 111Z',ink,'fill-rule="evenodd"') +
      path('M208 120C259 13 328 46 303 93Q301 51 245 86L218 115ZM230 119Q278 100 281 78L308 83Q296 120 230 119Z',red) +
      path('M233 82Q285 25 306 68Q282 41 233 82ZM300 90L289 111L275 115Z',gold) +
      path('M187 107L219 101L231 122L217 139L181 133Z',ink) +
      path('M193 111L213 107L221 121L190 128Z',red);
    const lid =
      path('M32 169L206 110L367 165L365 205L206 160L34 207Z',ink) +
      path('M32 164L206 111L369 162L205 137Z',paper) +
      path('M39 171L202 139V155L39 194Z',gold) +
      path('M212 140L362 166L361 189L212 154Z',mid) +
      path('M87 194V157L180 117L208 120L132 160L133 182ZM264 180L262 147L206 122L232 119L303 152L305 189Z',red) +
      path('M205 123C121 176 81 88 0 172L50 161L26 188Q79 158 123 170Q180 177 205 123ZM215 124C285 98 310 145 400 95L362 140L393 139Q344 178 291 145Q256 117 215 124Z',red) +
      path('M124 165Q163 172 184 144Q155 162 124 165ZM285 128L330 151L302 143Z',ink) + bow;
    const prize = path('M63 175L166 128L115 74L193 104L207 56L230 106L292 68L263 132L347 173L211 152Z',gold) +
      star(208,118,57,paper,.47,11) + disc(208,118,24,red) + star(208,118,21,gold,.45);
    return {
      art: wind + palace + actor('lid',lid) + flash('year',prize) + flash('lamps',lamps(true)),
      motion: {
        lid: move(202,133,pose(.16,'translateY(12px) scaleY(.88)'),pose(.43,'translateY(-81px) rotate(-11deg) scale(.94)'),pose(.64,'translateY(-69px) rotate(8deg)'),pose(.84,'translateY(6px) scaleY(.94)')),
        year: flare(208,172,pose(.19,'scale(.1)',0),pose(.45,'scale(1.16)',1),pose(.63,'scale(1)',1),pose(.88,'scale(.06)',0)),
        lamps: flare(205,208,pose(.16,'scaleX(.3)',0),pose(.4,'none',1),pose(.67,'none',1),pose(.87,'none',0))
      }
    };
  },

  // OpenClaw Office. A cut through the night shift, with a fast way in.
  openclaw(p) {
    const { ink, paper, gold, mid, red, night, sky } = p;
    const roofs =
      path('M0 0H400V86L249 47L0 165Z',night ? ink : mid) +
      disc(193,138,122,night ? gold : paper) +
      path('M0 102L127 47L44 95L92 82L0 124ZM400 76L276 41L400 61Z',sky) +
      path('M0 184L61 151L129 196L285 153L400 105V400H0Z',mid) +
      path('M0 243V204L54 181L97 227L400 132V400H0Z',ink) +
      town(p,[[0,252,55,69,21],[332,204,48,90,14],[370,177,30,156,25]],mid) +
      star(123,32,8,night ? paper : ink) + star(293,47,8,paper) + star(346,69,5,gold);
    const shell =
      path('M42 98L200 49L348 95V313L197 354L43 313Z',ink) +
      path('M39 99L187 37L126 91L35 111ZM222 37L362 100L351 111L261 89Z',red) +
      hatch(96,79,-30,[16,18,19,21,18,14],ink) +
      hatch(265,74,12,[13,16,15,11,8],ink) +
      path('M37 102L129 79L165 57L149 82L39 115ZM259 72L345 94L365 109L266 90Z',ink) +
      path('M48 115L162 82V315L51 286ZM241 82L341 114V291L241 315Z',mid) +
      path('M51 214L154 207L159 228L43 229ZM247 212L347 215L349 229L244 226Z',gold) +
      path('M26 197L175 204V224L28 214ZM231 203L363 195V215L232 225Z',ink) +
      path('M32 202L156 209L140 213L32 208ZM248 212L356 200V207L247 217Z',paper) +
      path('M40 120L46 121V194L37 197ZM342 120L348 119L354 193L341 194ZM152 82L168 72L172 203L154 199ZM233 76L246 88L242 202L229 203Z',ink) +
      path('M144 90L154 86V193L147 175ZM240 93L248 104L240 186Z',gold);
    const desk = (x,y,reverse,lit) => place(`translate(${x} ${y}) scale(${reverse ? -1 : 1} 1)`,
      path('M-43 0V-45Q-43 -75 0 -90Q43 -75 43 -45V0Z',ink) +
      path('M-38 -3V-43Q-37 -70 0 -81Q37 -70 38 -43V-3Z',lit ? gold : night ? mid : sky) +
      path('M-34 -59L-3 -80V-48H-38ZM2 -78L6 -50L37 -43L28 -62Z',lit ? paper : night ? sky : mid) +
      path('M-35 -45H38L28 -42H-35ZM-2 -80H2L1 -12H-3Z',ink) +
      path('M-24 -77L-23 -61L-34 -49H-12L-21 -61L-20 -77Z',ink) +
      path('M-39 -26L-31 -36L-22 -38L-12 -30L0 -27L-7 -17L-17 -21L-14 2H-40Z',ink) +
      disc(-23,-42,10,ink) + path('M-18 -45L-8 -39L-16 -38Z',ink) +
      path('M-10 -4V-26H5L0 -46H26L22 -25H42V0Z',ink) +
      path('M3 -42H22L19 -29H7Z',lit ? paper : red) +
      path('M-7 -21H41V-18ZM9 -14H37L28 -12H9Z',mid));
    const shaft =
      path('M162 63L201 30L242 62L242 301H162Z',ink) +
      path('M165 89L201 52L236 86L232 300H168Z',mid) +
      path('M178 87L201 63L224 88L223 295H179Z',ink) +
      line('M173 87V283M230 89V287',gold,2) +
      repeat(7,i=>path(`M164 ${108+24*i}h11l-11 5ZM238 ${108+24*i}h-11l11 5Z`,ink)) +
      path('M182 60L201 35L218 60Z',ink);
    const winch = disc(201,59,21,ink) + disc(201,59,13,red) + star(201,59,11,ink,.44,6);
    // The cables stretch between the fixed winch and the swinging hook.
    const cables = line('M192 59V101M210 59V101',ink,6) + line('M193 59V101M209 59V101',gold,2);
    const drop = [[.12,-25],[.4,114],[.49,99],[.63,114,6],[.79,67,-6]];
    const lift =
      path('M201 89C150 113 150 158 186 162L174 138L189 143L181 126L202 111L222 126L214 143L229 136L219 162C250 146 246 113 201 89Z',red) +
      path('M173 129Q174 110 197 102L184 114L190 112ZM211 103Q241 121 230 144Q230 119 211 103Z',gold) +
      disc(201,101,12,ink) + disc(201,101,6,paper) +
      path('M180 187L187 152L201 141L214 152L222 187Z',gold) +
      disc(201,139,12,paper) + path('M185 185L201 148L196 175L212 185Z',red) +
      path('M166 182H234L227 194L175 194Z',paper) +
      path('M175 194H226L216 201H187Z',red);
    const street =
      path('M0 291L39 268L44 298L167 304L225 304L349 291L400 266V400H0Z',ink) +
      path('M31 295L165 313H231L355 284L373 295L246 339H152L31 306Z',mid) +
      path('M29 295L174 308L44 302ZM248 310L355 285L362 290Z',paper) +
      path('M165 306H234L215 320H238L197 341H232L158 377L224 373L188 400H0L70 368H40L136 332H106L170 314H143Z',gold) +
      path('M149 316H232L229 319ZM114 330H222L212 335ZM76 351H211L193 358ZM40 381L188 378L147 390Z',ink) +
      path('M237 355L400 312V325L355 340L373 327ZM241 387L400 356L400 391L339 396L367 383Z',mid);
    const overload = path('M139 189L189 220L202 200L219 225L272 192L237 244L275 279L214 259L199 298L174 255L129 269L171 236Z',red) +
      path('M189 204L222 221L195 244L223 251L178 291L199 257L176 248L205 225Z',ink);
    return {
      art: roofs + shell + desk(100,198,false,true) + desk(296,198,true,false) +
        desk(99,301,false,false) + desk(296,300,true,true) + shaft + actor('cables',cables) + winch + actor('lift',lift) + street +
        flash('work',star(197,231,63,paper,.21,12) + star(197,231,35,gold)) +
        flash('overload',overload),
      motion: {
        cables: move(201,59,...drop.map(([t,h]) => pose(t,`scaleY(${1+h/42})`))),
        lift: move(201,101,...drop.map(([t,h,r=0]) => pose(t,`translateY(${h}px) rotate(${r}deg)`))),
        work: flare(197,231,pose(.3,'scale(.14)',0),pose(.43,'scale(1.3)',1),pose(.58,'scale(.6)',0)),
        overload: flare(201,230,pose(.44,'scale(.1)',0),pose(.58,'scale(1.12)',1),pose(.76,'translateY(18px) scale(.8)',0))
      }
    };
  }
};
