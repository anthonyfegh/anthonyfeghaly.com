// Eleven omens over the town. All the printing plates, including the moving
// ones, share the card's coordinates. Only the little cuts inside them turn.
import { actor, disc, group, line, oval, path, rect, repeat, ring, star } from './brush.js';

const at = (transform, body) => group(body, `transform="${transform}"`);
const place = (x, y, body, size = 1) => at(`translate(${x} ${y}) scale(${size})`, body);
const mirror = body => body + at('translate(400 0) scale(-1 1)', body);
const turn = (x, y, a, body) => at(`rotate(${a} ${x} ${y})`, body);
const flecks = (colour, points) => points.map(([x, y, r = 1.6]) => disc(x, y, r, colour)).join('');
const sparks = (colour, points) => points.map(([x, y, r]) => star(x, y, r, colour, .23)).join('');
const flash = (key, body) => group(body, `data-act="${key}" opacity="0"`);
const frame = (offset, transform, opacity = 1) => ({ offset, transform, opacity });
const move = (x, y, ...frames) => [x, y, frame(0, 'none'), ...frames, frame(1, 'none')];
const reveal = (x, y, ...frames) => [x, y, frame(0, 'none', 0), ...frames, frame(1, 'none', 0)];

// Narrow incisions in a plane, each one running out to a point.
const cuts = (colour, n, x, y, dx, dy, vx, vy, w = 2) => path(repeat(n, i => {
  const f = 1 - i * .58 / n;
  const digits = values => values.map(v => +v.toFixed(1)).join(' ');
  return `M${digits([x + i * dx,y + i * dy])}l${digits([vx * f,vy * f,w - vx * f,-vy * f])}Z`;
}), colour);

const cypress = (x, y, h, colour) => place(x, y,
  path('M-1 0L-2-17C-13-21-7-45-8-49L-6-47Q-7-70 0-100Q6-80 6-58L8-63C7-36 14-26 2-17L2 0Z', colour), h / 100);

const swift = (x, y, size, angle, colour) => place(x, y, turn(0, 0, angle,
  path('M-28-9Q-10-10-1-1Q11-12 28-11Q7-5 2 4L5 10L0 7L-5 10L-3 4Q-12-5-28-9Z', colour)), size);

export default {
  eclipse(p) {
    const { ink, mid, paper, red, gold, night } = p;
    const sky = night ? p.light : mid;
    const horizon = path('M0 244L19 229L37 241L51 234L93 255L137 283L182 300H222L293 266L365 223L400 210V400H0Z',sky) +
      path('M0 219L125 279L69 265L25 256L0 269M288 273L320 251L400 217L347 256Z',ink);
    const rays = repeat(48,i => turn(200,157,7.5*i,
      path(`M190 78L${i%3 ? 198 : 188} ${[-54,11,23,-18,18,1][i%6]}L206 78Z`, i%3 ? gold : red)));
    const moon =
      disc(208,150,108,ink) +
      path('M130 83C176 34 260 45 295 111C260 52 192 45 130 83M285 219Q299 200 304 170Q305 196 285 219',mid) +
      path('M114 176Q121 211 158 235Q123 220 114 176',mid) +
      repeat(9,i => turn(208,150,5.8*i,path('M121 101Q115 114 113 124L114 111Z',mid)));
    const flame =
      star(121,240,47,paper,.18,4) + star(121,240,28,paper,.28,8) + disc(121,240,10,paper);
    const wing = night ? paper : ink;
    const flock = swift(65,208,.94,26,wing) + swift(37,159,.5,20,wing) +
      swift(301,260,1.06,-22,wing) + swift(328,236,.58,-43,wing) + swift(347,216,.4,-10,wing) +
      swift(90,252,.58,20,wing);
    const harbour =
      rect(0,298,400,102,ink) +
      path('M74 298H339L280 306L323 310L225 319L252 322L205 328L248 332L191 341L158 330L105 323L133 316L97 311L165 306Z',sky) +
      path('M89 298H305L213 302L199 304L170 303L94 304Z M123 311L171 310L186 312L145 314Z M230 314L286 310L251 314Z',paper);
    const tide = path('M166 301L231 299L217 304L235 306L197 307L170 306Z M183 310L221 309L202 312L227 314L185 315L150 313Z M185 318L232 318L202 321L213 322L176 321Z M213 325L244 329L206 328L188 332L164 330Z M149 343L177 340L216 341L248 338L231 344L198 345L193 348Z M154 356L219 353L239 357L195 360Z M174 371L227 368L247 371L214 372L203 377Z M138 388L172 385L192 391L160 390Z',gold) +
      path('M185 302L234 302L190 304M192 320L217 318L200 321M180 340L216 338L194 344M172 354L206 353L184 357M207 367L236 366L216 371',paper);
    const shore =
      path('M0 239L39 247L73 278L99 278L111 288L142 289L165 306L79 306L103 322L127 328L121 338L174 353L0 369Z M400 222L362 252L335 268L326 280L282 287L247 299L278 302L263 308L315 311L297 331L240 339L286 362L301 400H400Z',ink) +
      path('M0 282L84 300L107 313L70 307L86 317L0 300Z M400 261L363 294L313 306L345 309L315 320L388 300Z M0 332L139 358L70 354L110 377L38 356Z M400 339L290 365L339 363L292 392Z',mid) +
      path('M28 287V245L42 235L62 243V282H78V262L95 251L111 260V297M281 300V269H310V259L329 251L347 257V292Z',ink) +
      path('M42 242L59 249V264L42 259Z M94 259L108 263V278L94 274Z M284 271L304 271V286L284 289Z M311 263L328 255V269L311 276Z',gold) +
      path('M48 262V251H53V264M99 275V264L104 266V277M290 288V276H295V287M314 277V266L320 263V275',ink) +
      cypress(23,262,72,ink) + cypress(64,278,47,ink) + cypress(365,265,96,ink) + cypress(350,269,63,ink);
    return {
      art: sparks(night ? paper : ink,[[32,105,8],[365,149,13],[113,44,5],[324,66,7],[75,15,4]]) +
        flecks(night ? gold : ink,[[21,129],[331,49],[296,32],[345,198],[52,86],[65,103],[37,44],[136,13]]) +
        ring(200,157,135,night ? mid : red,1.2) +
        actor('corona',rays) + disc(200,157,122,gold) + disc(200,157,115,paper) +
        actor('shadow',moon) + actor('bead',flame) + horizon + harbour + actor('tide',tide) + shore +
        actor('flock',flock),
      motion: {
        corona: move(200,157,frame(.2,'scale(.86) rotate(-6deg)'),frame(.46,'scale(1.46) rotate(12deg)'),frame(.73,'scale(1.12) rotate(20deg)')),
        shadow: move(200,157,frame(.22,'translate(33px,-17px) scale(.94)'),frame(.46,'translate(-9px,7px) scale(1.12)'),frame(.68,'translate(-17px,13px) scale(1.04)')),
        bead: move(121,240,frame(.21,'scale(1.6)'),frame(.44,'scale(.01)',0),frame(.74,'scale(.01)',0)),
        flock: move(200,157,frame(.18,'translateY(-9px)'),frame(.51,'scale(.44) translateY(-23px)'),frame(.64,'scale(.12)',0),frame(.77,'translateY(25px)',0)),
        tide: move(200,299,frame(.22,'scale(1.18)'),frame(.48,'scale(.25,.1)',.3),frame(.78,'scale(.9,1.14)'))
      }
    };
  },

  noon(p) {
    const { ink, red, paper, gold, night } = p;
    const shadow = night ? p.shade : p.mid;
    const sun = repeat(12, i => turn(202,104,30*i,
      path('M198 62L155-318L271-318L206 62Z',i%2 ? gold : red) +
      path('M213 55L292-269L222 57Z',paper) +
      path('M209 59L236-186L212 61Z',gold))) +
      star(202,104,111,gold,.63,12) + disc(202,104,73,red) +
      ring(202,104,66,gold,6) + disc(202,104,59,paper);
    const roof =
      path('M130 195L134 163L149 157L152 141L180 129L185 112L196 108L202 76L209 107L219 112L226 127L254 135L261 151L275 156L280 185L233 169L130 192Z',ink) +
      path('M147 161L202 112L218 126L228 141L158 165Z M163 144L183 136L158 155Z',red) +
      path('M186 126L188 115L202 110L211 114L203 114L202 119L188 124Z M160 147L198 126L188 137Z M211 119L222 127L246 136L228 137Z',gold) +
      path('M130 166L230 141L277 160L281 171L232 158L128 180Z',ink) +
      path('M134 167L229 145L229 157L133 175Z M232 145L273 160L234 154Z M144 183L219 167L211 172L137 187Z',paper) +
      cuts(ink,9,141,174,9,-1.8,-1,-8,3) + disc(202,85,5,ink) + disc(201,83,2,gold);
    const portico =
      path('M137 174L230 157L275 169L303 400H80Z',ink) +
      path('M138 179L229 163L238 313L108 314Z',gold) +
      path('M145 186L223 174L224 289L123 292Z',paper) +
      path('M238 171L272 180L284 289L245 290Z',red) +
      path('M246 179L270 185L280 289H274L262 199L248 193L253 290H249Z',shadow) +
      path('M127 290L232 284L230 289L130 298Z M165 330Q195 328 197 400L187 400Q190 342 165 330Z M214 188L221 184L223 271L220 253Z',red) +
      path('M101 293L237 284L297 293L299 312L94 318Z',ink) +
      path('M102 297L237 289L237 299L100 308Z M243 290L291 296V300L242 294Z',paper) +
      path('M108 321L122 320L109 400H89Z M215 313L238 311L243 400H219Z M139 400Q138 331 168 327Q200 319 202 400H191Q196 334 169 335Q149 337 146 400Z',gold) +
      path('M126 320L136 318L126 385L119 400H116Z M214 319L219 400H213Z M254 325L272 329L281 396L267 371L265 346L256 341Z M282 313L292 315L301 400H293Z',red) +
      cuts(gold,9,129,317,9,-.6,-3,17,3);
    const dial = disc(177,234,47,ink) + disc(177,234,41,gold) + disc(177,234,36,paper) +
      repeat(12,i => turn(177,234,i*30,path(i%3 ? 'M175 201H179L177 208Z' : 'M174 199H180L179 210H175Z',ink))) +
      path('M171 233L177 214L184 233L178 238Z',ink) +
      actor('minute',path('M174 236L177 196L181 236L178 247Z',red) + disc(177,234,5,ink) + disc(177,234,2,paper)) +
      at('translate(261 233) skewY(7) skewX(5) scale(.32 1)',
        disc(0,0,44,ink) + disc(0,0,34,gold) + path('M-6 3L0-34L7 4L0 10Z',ink));
    const street =
      path('M0 167L71 240L67 253L59 247L65 284L117 315L102 400H0Z M400 156L340 230L342 242L355 233L350 272L285 309L299 400H400Z',ink) +
      path('M0 171L67 240L0 197M0 230L48 258L47 271L0 253Z M67 296L112 317L109 331L56 306Z M400 174L343 232L349 232L400 199Z M400 255L358 279L368 286L400 277Z M293 311L352 281L319 306L295 321Z',red) +
      path('M0 204L61 244L14 221L0 218Z M0 288L64 316L33 309L0 298Z M308 327L367 299L313 333Z M400 213L366 231L361 240L400 224Z',gold) +
      path('M0 343L83 358L36 358L0 355Z M312 369L400 337V355Z',paper) +
      cuts(red,7,8,218,6,3,2,18,2) + cuts(gold,6,362,256,6,-3,-1,16,2);
    const noon = path('M191 108L0 353V400H86L202 122L331 400H400V292L213 108Z',gold) +
      path('M197 114L99 400H165L202 102L230 400H280L208 114Z',paper);
    return {
      art: actor('rays',sun) +
        swift(87,191,.82,24,ink) + swift(67,157,.48,10,ink) + swift(322,137,.63,-32,ink) +
        flash('expose',noon) + portico + roof + dial + street +
        flash('chime', mirror(path('M136 226L27 218L112 236L66 252L133 245Z M119 260L74 294L134 267Z',paper)) +
          star(177,233,65,paper,.19,8) + star(177,233,43,gold,.27)),
      motion: {
        // The second frame at the chime unwraps the full revolution without rewinding.
        minute: move(177,234,frame(.09,'rotate(-18deg)'),frame(.43,'rotate(360deg)'),frame(.43,'none')),
        rays: move(202,104,frame(.14,'scale(.87)'),frame(.45,'scale(1.48) rotate(15deg)'),frame(.71,'scale(1.16) rotate(19deg)')),
        expose: reveal(202,104,frame(.17,'scaleX(.01)',0),frame(.46,'scaleX(1.45)'),frame(.7,'scaleX(2)',.65)),
        chime: reveal(177,233,frame(.36,'scale(.01)',0),frame(.47,'scale(1)'),frame(.74,'scale(1.8)',0))
      }
    };
  },

  meteors(p) {
    const { ink, paper, red, gold, shade, night } = p;
    const cloud = night ? p.mid : shade;
    // Local negative Y is the meteor's wake. The three main stones have
    // different speeds and finish their journeys at three different roofs.
    const fire = (x,y,k,angle) => place(x,y,turn(0,0,angle,
      path('M-49 0L-29-318L-24-258L-2-603L29-153L39-226L48-39L55-82L46 14L23 40L-18 41L-46 15Z',red) +
      path('M-45 1L-38-127L-32-87L-12-343L-5-115L5-179L16-80L26-127L39-27L40 14L15 37L-26 33Z',gold) +
      path('M-39-3L-18-183L-18-62L-8-97L-1-234L6-92L22-46L25-73L38-15L35 13L14 34L-19 35Z',paper) +
      path('M-38-5L-24-34L3-40L31-25L40-1L30 25L9 39L-22 33L-40 14Z',ink) +
      path('M-34-8L-20-29L1-35L25-22L5-25L-6-12L-25-5L-33 12Z M-24 3L3-9L18-17L27-10L12-9L-10 10L-27 17Z M6 10L24-2L27 7L19 19L-1 25L15 15Z',red) +
      path('M-32-10L-17-30L2-32L-13-24L-18-14Z M-22 3L4-9L-10 0Z M19-9L25-10L21-7Z',gold) +
      path('M-48-36L-47-138L-44-91Z M-27-177L-23-248L-24-149Z M60-134L51-292L64-141L57-66Z',paper) +
      flecks(gold,[[-51,-29,4],[48,-108,3],[-39,-177,3],[61,-42,2.7],[-65,-109,3]]) +
      path('M-59-116L-62-152L-55-126Z M50-25L54-47L58-18Z M-41-158L-39-181L-36-159Z',ink)),k);
    const far =
      (night ? '' : path('M0 0H400V76L354 29L400 122V181L320 89L363 169L218 40L251 111L128 36L133 63L0 25Z',ink)) +
      path('M0 108L175 249L0 124M87 0L275 220L98 0M247 0L399 228V201L259 0M0 211L99 282L0 225Z',cloud) +
      path('M0 133L126 221L40 158M106 0L260 164L138 21M270 0L387 163L303 39Z',gold) +
      sparks(night ? paper : ink,[[262,63,10],[333,182,6],[198,16,6],[366,91,13],[24,209,8],[239,255,6]]);
    const range =
      path('M0 219L35 244L75 253L125 243L198 270L262 236L273 240L331 207L347 210L400 175V400H0Z',cloud) +
      path('M0 228L29 249L13 242L76 271L0 253M84 265L126 247L170 266L125 258L100 274M287 248L335 214L313 238L357 215L345 237L394 197L400 220L343 256Z',ink);
    const town =
      path('M0 252L23 266V292L57 299V268L94 257L128 275V312L146 300L159 305V286H182V272H206Q204 243 235 235L240 207L246 235Q273 242 274 272H284V296L308 282V266L321 260V234L338 224L362 227V265L400 235V400H0Z',ink) +
      path('M96 264L123 278V308L96 303Z M188 274H275L261 284H214Z M209 270Q211 244 237 239Q224 246 225 270Z M327 236L338 230V260L327 264Z M345 233L357 235V254L345 250Z',gold) +
      path('M53 269L93 250L132 272L93 260Z M145 304L205 289L272 294L232 295L196 297Z M311 267L340 252L369 259L338 259Z M238 237Q256 241 267 268L256 265Z M0 313L70 325L92 322L130 339L82 334L0 320Z M400 275L287 320L324 302L350 291Z',red) +
      path('M62 281L89 271V306L62 310Z M135 314L181 303V327L139 331Z M243 300L263 297V319L245 323Z M301 299L334 281V300L301 316Z',cloud) +
      path('M0 378L121 362L73 354L176 351L219 337L222 348L400 306V360L286 383L299 400H229L339 346L202 369L141 376L175 366Z',cloud) +
      cuts(ink,7,106,379,8,-1,26,-18,3) + cuts(ink,4,66,315,6,-1,0,-30,4) + cuts(ink,5,302,321,6,-3,0,-26,4) +
      path('M106 307V286Q111 275 116 287V311M149 329V316Q153 307 157 315V329M166 329V312Q171 303 175 312V329Z',ink) +
      path('M7 299L31 303L36 307L8 304Z M124 336L172 330L146 336Z M270 331L325 310L316 317Z M361 300L400 280V284Z M211 304H225V315H211Z',paper);
    const blast = (x,y,k) => place(x,y,
      star(0,0,82,gold,.27,12) + star(0,0,54,paper,.42,8) +
      path('M3 6L17 31L8 43L27 76L2 45L7 34Z M-47-39L-61-45L-76-71Z M23-42L54-91L43-62Z',red) +
      flecks(paper,[[47,-48,6],[-49,-72,4],[37,-77,3],[-52,-29,5]]),k);
    const fall = (x,y,delay,shift) => move(x,y,
      frame(.12+delay,'translate(-15px,-20px)'),
      frame(.4+delay,shift),frame(.5+delay,shift,0),
      frame(.58+delay,'translate(-64px,-83px)',0));
    return {
      art: far + range +
        fire(198,63,.23,-38) + fire(374,116,.24,-32) +
        actor('west',fire(52,200,.54,-34)) +
        actor('east',fire(299,147,.72,-28)) +
        actor('heart',fire(180,170,1.14,-36)) + town +
        flash('impact',blast(94,257,.88)+blast(339,226,.94)+blast(240,231,1.25)),
      motion: {
        west: fall(52,200,0,'translate(41px,57px)'),
        east: fall(299,147,.08,'translate(40px,79px)'),
        heart: fall(180,170,.04,'translate(57px,70px)'),
        impact: reveal(216,240,frame(.3,'scaleY(.04)',0),frame(.46,'scaleY(1.2)'),frame(.74,'translateY(-35px) scale(1.2)',0))
      }
    };
  },

  lightning(p) {
    const { ink, mid, paper, gold, night } = p;
    const air = night ? p.light : p.sky;
    // The cloud breaks in two over one street. There is a single cut of
    // pavement from the foot of the bolt all the way to the viewer.
    const gale =
      path('M-70-60H471V145Q422 120 367 162Q323 183 280 155Q322 164 327 140Q302 159 256 132Q242 123 208 130C183 151 121 156 91 139Q99 164 139 166Q84 179 48 148Q10 117-70 171Z',ink) +
      path('M-33 54Q46 22 109 85Q43 48-12 82Q51 62 81 85Q112 112 141 92Q129 77 111 72C188 86 165 128 103 116Q62 100 52 93L77 119Q30 91-33 113Z M251 98C300 88 291 42 362 60Q320 60 314 90Q372 57 435 94Q378 80 346 112Q363 109 397 119Q350 119 324 136Q352 91 272 120L251 117Z',mid) +
      path('M13 137C75 122 65 150 104 162Q79 158 62 149L72 159Q48 136 13 137M133 137Q156 141 184 115Q177 137 133 137M316 165Q360 160 367 132Q360 168 316 165M165 70Q195 64 191 41Q201 62 165 70',air) +
      path('M20 44Q100 28 122 69Q95 41 20 44M295 49Q363 8 426 38Q377 19 295 49M111 119Q144 128 155 113Q146 132 111 119',mid);
    const bolt =
      path('M230 56L112 219L198 199L167 250L191 246L168 330L302 156L269 161L291 131L210 160L284 56L254 75L263 50Z',ink) +
      path('M237 59L126 211L213 191L179 244L200 238L175 319L288 165L254 174L282 139L195 172L271 64L247 83L258 54Z',gold) +
      path('M255 54L142 203L226 184L190 237L212 231L178 314L278 171L245 180L268 149L180 182Z',paper) +
      path('M219 110L204 101L203 82L178 70L155 25L182 66L208 79L210 98L229 105Z M235 221L284 207L320 171L287 212L263 218L274 229L282 263L269 232L257 219Z',paper);
    const street =
      path('M0 136L47 181L46 194L99 219L100 242L140 258L149 293L175 306H207L226 275L263 264V229L317 204L319 184L400 120V400H0Z',ink) +
      path('M0 152L43 187L42 197L0 173Z M47 202L94 223L75 221L42 209Z M91 245L135 264L117 264L99 258L80 257Z M0 250L78 274L81 283L0 272Z M323 189L400 137V159L336 187Z M265 234L334 199L348 200L295 222L278 244L262 249Z M237 280L278 261L265 278L240 285Z',mid) +
      path('M0 215Q22 203 26 227V251L8 245L12 222Z M55 265V235Q66 224 72 250V272Z M100 291V271Q108 264 111 280V298Z M285 272V245Q301 221 302 238V265Z M338 240Q345 209 361 208L362 242L338 250Z M376 216Q381 185 392 188V230L375 236Z',gold) +
      path('M56 267V244L65 241V268M100 297V276L105 276V300M294 269V241L301 238V266M343 253V226L355 220L354 249M382 240V210L391 198V233Z',ink) +
      path('M0 283L79 294L129 309L85 302L66 308L19 293Z M0 377L160 331L107 339L105 333L0 352Z M400 282L281 307L302 296L400 263Z M400 375L235 333L374 353Z M170 310L188 307L223 317L194 317L258 334L193 326L334 400H89L156 351L36 385L164 331L143 331L177 318L137 324Z',mid) +
      path('M70 400L169 348L122 361L178 325L167 319L180 315L195 329L172 350L196 349L143 400Z M192 361L237 372L204 379L266 399H306Z',air) +
      path('M112 400L170 359L156 359L186 333L174 348L201 345Z M171 310L184 305L207 316L180 315Z',paper) +
      cuts(ink,8,322,287,8,-2,-3,22,4) + cuts(mid,6,19,327,9,-1,1,-29,3);
    const branches =
      path('M159 182L83 163L89 134L61 121L40 53L70 115L104 131L90 155L179 167Z M82 159L33 184L7 182L32 179L74 152Z M252 110L290 106L313 74L339 76L377 36L345 86L319 82L302 121L232 137Z M280 117L339 156L403 140L341 166L275 135Z',paper) +
      path('M184 311L70 271L110 310L32 324L147 328L100 376L177 342L208 386L213 333L309 356L255 309L331 258Z',gold) +
      star(181,315,100,paper,.23,10);
    return {
      art: path('M0 44H400V187L368 195L383 154L281 235L307 183L218 289L186 313L105 238L15 174L28 163L0 167Z',mid) +
        path('M80 172L143 193L123 229L172 213L162 259L186 256L173 311L153 276L148 239Z M320 195L292 236L313 221L251 265L216 297Z',air) +
        cuts(ink,7,56,167,6,2,-13,43,2) + cuts(ink,5,310,162,7,2,-14,34,2) +
        flash('daybreak',rect(0,0,400,400,paper)) + actor('cloud',gale) +
        street + actor('bolt',bolt) + flash('forks',branches),
      motion: {
        cloud: move(200,0,frame(.18,'scaleY(1.28)'),frame(.42,'translateX(-18px) scaleY(.67)'),frame(.7,'translateX(14px) scaleY(1.04)')),
        bolt: move(240,55,frame(.15,'scaleY(.14)',.38),frame(.29,'scaleY(1.04)'),frame(.33,'scaleY(.66)',.3),frame(.44,'scale(1.33,1.13)'),frame(.56,'scaleY(.83)',.36),frame(.62,'scale(1.03)')),
        daybreak: reveal(200,200,frame(.23,'none',0),frame(.28,'none',.52),frame(.33,'none',0),frame(.41,'none',.76),frame(.52,'none',.2),frame(.67,'none',0)),
        forks: reveal(195,235,frame(.32,'scaleX(.2)',0),frame(.45,'none'),frame(.58,'scaleX(1.2)',.15),frame(.64,'scaleX(1.1)',.82),frame(.75,'scaleX(1.19)',0))
      }
    };
  },

  lion(p) {
    const { ink, paper, red, gold, night } = p;
    const bronze = p.mid;

    // The mane is also the solar corona. Each tongue is split by a hooked gouge.
    const mane = repeat(18, i => {
      const tall = i % 3 === 0;
      return turn(200, 185, 20 * i,
        path(tall
          ? 'M166 80Q161 54 184 37Q179 45 184 51Q206 30 190-14Q233 20 220 58L235 38Q227 73 204 91Z'
          : 'M165 82Q167 47 193 30L190 46Q215 26 210 4Q235 40 211 68L224 63L209 94Z', ink) +
        path(tall
          ? 'M174 72Q180 57 198 43Q207 35 201 9Q225 46 193 64L204 62L190 81Z'
          : 'M174 77Q179 61 199 48Q213 40 217 24Q219 53 197 63L210 61L191 80Z', i % 2 ? bronze : red) +
        path('M172 86Q178 70 201 63Q183 74 182 85Z M204 68Q222 58 225 45Q225 58 204 68Z M189 56L199 47L177 70Z', gold));
    });
    const locks = mirror(
      path('M132 112Q92 120 67 187L85 178Q53 220 55 241Q70 220 93 217Q59 256 70 288L95 266Q90 304 133 332L126 305Q149 333 186 348L202 308L193 208Z', ink) +
      path('M114 143Q72 185 78 198Q89 179 114 171Q89 200 84 222Q107 195 126 196L142 175Z', bronze) +
      path('M124 196Q83 232 81 263Q101 235 125 235L104 249Q121 248 132 238L152 209Z', red) +
      path('M109 258Q150 242 151 210Q136 271 118 268L127 286Q112 276 109 258M132 278Q150 306 178 309L168 297L197 309L189 333Q139 314 132 278', bronze) +
      path('M101 278Q100 301 122 317L111 300L114 300Z M83 245Q94 220 120 209Q99 213 83 245M66 211Q77 180 101 163Q76 176 66 211M120 287Q133 309 156 317L136 304Z M157 317L181 331L166 328Z M89 192L112 165L106 177Z', gold) +
      cuts(ink, 5, 105, 237, 3, 0, 13, -16, 1.5));
    const ear = mirror(
      path('M131 150C92 146 78 97 103 85Q122 74 153 109Z', ink) +
      path('M127 139C102 132 90 97 111 92Q122 88 145 111Z', gold) +
      path('M125 132Q99 107 111 100Q123 95 138 117Z', ink) +
      path('M123 125L112 108L125 115L123 108L135 120Z', red));

    // The sun and the shadow share a nose. Closed eyes are part of the key
    // plate, so that the expression survives even on a very small token.
    const face = 'M200 82Q150 80 124 116L104 148L117 144L106 183L119 178L119 207L143 231L149 257L172 272L200 277';
    const mask =
      mirror(path(face + 'Z', ink, `stroke="${ink}" stroke-width="9"`)) +
      path(face + 'Z', gold) + at('translate(400 0) scale(-1 1)', path(face + 'Z', red)) +
      path('M200 82Q245 79 273 115L282 130L252 115L263 132L229 121L200 144Z', gold) +
      path('M200 145L220 165L210 174L227 219L200 222Z', bronze) +
      path('M200 145L182 170L192 175L179 220L200 222Z', paper) +
      mirror(
        path('M120 148Q131 124 147 120L142 128L151 125L150 130Q172 132 189 161L165 149Q145 140 120 148M119 178L128 166Q135 191 159 186L148 196L166 191L152 211L133 203L137 199L123 193Z', ink) +
        path('M124 147L146 139L177 154L163 143L144 136Z', bronze) +
        path('M129 154Q153 169 181 161Q154 185 129 154M166 173L180 168Q170 193 158 195Q168 181 166 173', ink) +
        path('M127 150Q143 157 170 156Q151 150 127 150', paper) +
        cuts(ink, 5, 156, 126, 4, 2, -7, -18, 1.3) +
        path('M171 101L185 110L190 133Z M137 182L145 183L154 178Z', bronze)) +
      star(200, 110, 25, ink, .33) + star(200, 110, 14, paper, .32) + disc(200, 110, 3, red);
    const gaze = mirror(
      path('M122 151Q143 139 183 162Q151 196 122 151Z', ink) +
      path('M134 153Q154 145 176 162Q153 176 134 153Z', gold) +
      star(155, 159, 20, paper, .32) + oval(155, 159, 3, 10, ink));
    const jaw =
      path('M156 233Q155 279 176 288L169 275L189 290L200 301L217 284L223 288L245 256L244 231Z', ink) +
      path('M165 244Q168 276 200 281Q231 275 235 244Z', gold) +
      path('M176 251L181 269L200 275L217 269L226 249Z', paper) +
      path('M174 243Q186 266 200 262Q214 266 226 243L214 238L184 239Z', ink);
    const muzzle = mirror(
      path('M200 219L180 204L158 211L143 229L146 238L142 245Q156 263 177 260L200 245Z', ink) +
      path('M200 224L180 211Q146 211 149 240Q155 257 179 253L198 243Z', paper) +
      path('M149 233L166 217L180 211L161 208Z', gold) +
      flecks(ink, [[165,229,2.4],[178,230,1.9],[171,237],[182,241],[159,239]]) +
      path('M165 232Q125 223 87 237Q125 227 165 235M168 239Q106 236 82 269Q117 240 168 242M168 245Q132 253 117 284Q140 255 168 247', paper)) +
      path('M169 210L184 205L200 209L217 205L231 210L216 226L204 232L202 244L198 244L196 232L181 225Z', ink) +
      path('M178 211L186 210L201 214L220 210L206 218L193 218Z', bronze);
    const hills =
      path('M0 246L18 258L73 316L93 324L153 367L189 371L242 363L278 341L333 318L400 257V400H0Z', bronze) +
      path('M0 272L76 327L112 335L146 363L200 382L254 361L292 338L323 334L400 288V400H0Z', ink) +
      mirror(path('M0 284L89 331L101 330L84 326L123 341L162 370L114 345L92 346Z', gold) +
        cypress(47, 336, 89, ink) + cypress(61, 341, 59, ink) + cypress(111, 364, 31, ink) +
        path('M64 351V320L78 311L99 319V354M121 373V349L133 343L145 350V374Z', ink) +
        path('M67 322L77 317V330L67 326M126 352L132 349V356L126 354', red));

    return {
      art: sparks(night ? paper : ink, [[39,98,12],[343,85,6],[368,212,8],[83,43,5],[26,232,6]]) +
        ring(200,185,177, night ? gold : ink, 1.5) +
        actor('mane', disc(200,185,139,ink) + mane + locks) +
        hills +
        actor('lion', ear + mask + flash('gaze', gaze) +
          actor('jaw', jaw) +
          flash('roar', path('M156 228Q166 306 200 308Q234 306 244 228Z',ink) +
            path('M178 288Q185 277 198 282L200 294L203 282Q215 277 222 288Q200 318 178 288Z',red) +
            mirror(path('M157 241Q158 276 174 289L181 242Z M183 250L187 261L193 253Z',paper) +
              path('M160 249L172 281L168 254Z',gold))) + muzzle),
      motion: {
        mane: move(200,185, frame(.18,'scale(.92)'), frame(.45,'scale(1.24) rotate(-10deg)'), frame(.76,'scale(1.06) rotate(4deg)')),
        lion: move(200,193, frame(.18,'translateY(-7px) scale(.95)'), frame(.45,'translateY(-7px) scale(1.15)'), frame(.7,'scale(1.09)')),
        gaze: reveal(200,159, frame(.16,'scaleY(.03)',0), frame(.29,'scaleY(1.2)'), frame(.62,'none'), frame(.79,'scaleY(.04)',0)),
        roar: reveal(200,235, frame(.22,'scaleY(.1)',0), frame(.45,'none'), frame(.61,'scaleY(.83)'), frame(.8,'scaleY(.1)',0)),
        jaw: move(200,242, frame(.2,'none'), frame(.45,'translateY(44px)'), frame(.61,'translateY(31px)'), frame(.8,'none'))
      }
    };
  },

  hail(p) {
    const { ink, mid, paper, red, night } = p;
    const ice = night ? p.light : p.sky;
    const anvils =
      path('M0 0H400V83L384 70Q381 98 346 92Q325 140 277 122L288 115Q252 117 237 93Q201 109 171 82Q130 139 79 102Q29 126 0 102Z',ink) +
      path('M0 52Q26 71 46 57Q47 33 68 23Q44 64 98 79Q62 76 56 66Q26 91 0 72Z M86 29Q104 60 143 47Q119 70 96 55Z M192 7Q178 70 242 65Q275 91 309 64Q296 91 262 88L277 98Q248 97 234 79Q170 89 192 7Z M316 31Q352 64 400 37V55Q349 69 316 31',mid) +
      path('M73 90Q127 111 165 74Q133 119 73 90M274 111Q312 114 340 82Q322 125 274 111M116 34Q146 42 161 6Q154 46 116 34',ice);
    // A hailstone gets a pale table, six blunt facets and a spear of light.
    const stone = (x,y,k) => place(x,y,turn(0,0,15,
      path('M-21-7L-18-68L-11-16L-7-45L-2-64L9-19L15-46L19-2Z',ice) +
      path('M-17-37L-13-51L-11-37Z M-1-32L4-84L5-30Z M11-39L13-62L15-36Z',paper) +
      path('M-32-1Q-30-29-2-32Q26-34 32-6Q35 22 11 30Q-1 35-16 28Q-34 17-32-1Z',ink) +
      path('M-28 2Q-28-23-6-27L8-27Q31-21 27 6Q24 24 9 27L-12 24Q-26 17-28 2Z',ice) +
      path('M-28 1Q-25-22-3-27L7-27L2-14L-12-9L-17 9L-13 22Q-28 14-28 1Z M-11-8L3-13L14-1L7 12L-9 8Z M22 10Q26 20 8 25L13 19Z',paper) +
      path('M8-25L26-10L14-1L3-13Z M-13 22L-9 10L6 14L24 8L10 24Z M-18-6L-9-16L-15-2Z',mid) +
      star(-18,-12,19,paper,.24)), k);
    const rain = path(repeat(24,i => {
      const x = i*21-40, y = 91+(i*67)%135;
      return `M${x} ${y}l${-18-i%3*5} ${72+i%3*20}l${23+i%3*5} ${-82-i%3*20}Z`;
    }),night ? mid : ice) +
      flecks(paper,[[20,177,4],[75,209,7],[111,175,2.8],[264,159,4],[230,243,6],[325,145,4],[341,211,2],[133,253,3],[81,154,2],[51,112,3]]);
    const pavement =
      path('M0 190L73 220V247L105 249L122 274H163V290H218V257L285 242L326 204L376 183V152H400V400H0Z',ink) +
      path('M0 206L61 230V239L0 213Z M303 246L380 207L400 209V222Z M18 265L78 271V279L19 273Z M0 354L247 372L400 331V400H0Z',mid) +
      path('M14 225L28 231V252L14 247Z M34 233L45 238V259L34 255Z M365 214L375 209V231L365 235M385 204L396 199V222L385 227Z',ice);
    const umbrella = (cloth,rib) =>
      path('M-3-85H4L8 49H-4Z',ink) +
      path('M-110 17Q-94-55 0-72Q84-68 112 13Q82-4 57 26Q28 2 4 27Q-28 5-52 23Q-73-2-110 17Z',ink) +
      path('M-104 8Q-85-53 0-67Q80-60 106 6Q80-9 56 17Q33-3 2 18Q-23-1-50 15Q-68-6-104 8Z',cloth) +
      path('M-98 2Q-78-44-14-61Q-59-39-77 0Z M-50 14Q-49-30-3-66Q-17-33 1 17Q-24-1-50 14Z M7-66Q54-45 57 16Q76-4 101 4Q75-48 7-66Z',rib) +
      path('M-49 10Q-46-39-2-64Q-40-37-49 10M-96 0Q-70-49-22-54L-49-42Q-73-31-96 0M-6-50L-2-61L0-50L-1-24Z',paper) +
      path('M0-67Q46-44 57 13Q57-46 0-67M-78 0Q-67-34-12-61Q-66-39-78 0',ink) +
      cuts(ink,6,69,0,4,-1,-13,-23,1.7);
    const cover = place(183,320,turn(0,0,12,umbrella(red,ink)),1.16);
    const shoulders =
      path('M157 309L222 307L215 340L201 348L240 366L259 400H100L120 368L155 346Z',ink) +
      path('M125 400L133 370L163 351L142 368L152 369L137 385L182 375L139 400Z M202 349L236 368L243 385L228 372Z',red) +
      path('M210 320L207 346L184 347L202 340Z',ice);
    const scatter = (x,y,k) => place(x,y,
      path('M0 27L-61-18L-29-21L-51-56L-10-20L5-86L16-17L57-51L33-13L63-5Z',paper) +
      flecks(ice,[[-44,-49,5],[31,-46,7],[-19,-66,4],[72,-14,6]]),k);
    return {
      art: (night ? '' : rect(0,0,400,400,mid)) + rain + anvils + pavement +
        actor('back',stone(32,158,.58) + stone(118,119,.48) + stone(248,131,.4) + stone(330,172,.71) + stone(244,198,.4)) +
        place(30,320,turn(0,0,-19,umbrella(mid,ice)),.72) +
        place(359,295,turn(0,0,18,umbrella(mid,ice)),.78) +
        path('M0 400V325L43 317L51 346L75 355L85 400Z M303 400L316 343L348 328L354 301H381V336L400 342V400Z',ink) +
        path('M10 352L41 339L22 356L32 363L0 382Z M318 367L333 342L344 339L339 350L353 346Z',mid) +
        shoulders + actor('cover',cover) +
        actor('ice',stone(90,198,.82) + stone(185,150,1.24) + stone(289,223,.9) + stone(387,115,.5)) +
        flash('shatter',scatter(72,280,.73)+scatter(171,246,1.25)+scatter(266,273,.81)),
      motion: {
        back: move(200,166,frame(.35,'translate(-30px,115px)'),frame(.52,'translate(-58px,205px)',0),frame(.58,'translate(28px,-106px)',0)),
        ice: move(191,155,frame(.14,'translate(8px,-30px)'),frame(.4,'translate(-21px,79px)'),frame(.52,'translate(-29px,96px) scale(.93)',0),frame(.59,'translate(30px,-122px)',0)),
        cover: move(180,340,frame(.3,'rotate(-6deg)'),frame(.45,'translateY(11px) scale(1.09,.62) rotate(6deg)'),frame(.62,'scale(.96,1.17) rotate(-7deg)'),frame(.8,'rotate(6deg)')),
        shatter: reveal(174,269,frame(.35,'scaleY(.03)',0),frame(.46,'scaleY(1.12)'),frame(.71,'translateY(-60px) scaleX(1.21)',0))
      }
    };
  },

  dusk(p) {
    const { ink, mid, red, gold, sky, night } = p;
    const glint = night ? p.paper : gold;
    // The twin sea stacks at Raouché. Sunlight gets through one of them.
    const rock =
      path('M0 238L30 200L42 169L55 160L61 135L79 132L91 139L110 137L124 156L136 161L143 185L152 194L160 245L120 246L115 226Q109 197 93 195Q74 195 66 222L59 244H0Z',ink) +
      path('M0 216L23 198L42 168L54 162L60 136L80 134L97 143L75 141L64 159L51 170L40 202L20 231L35 227L26 243H0Z M111 140L124 160L135 166L138 180L128 172L129 193L117 166L121 182L107 157L113 183L100 154Z M131 190L142 196L151 231L141 221Z M67 197L86 184L102 190L92 188L80 193L60 216Z',mid) +
      path('M79 131L91 137L111 135L124 155L114 149L107 142L102 148L96 141L77 139Z M138 170L150 190L154 218L144 194Z M87 196Q112 185 121 226L111 207L115 230Q108 204 87 196Z',red) +
      cuts(mid,6,33,232,4,-6,20,-58,2) +
      path('M292 244L299 220L311 211L314 190L321 185L328 151L344 149L347 161L362 166L368 189L377 194L382 225L400 213V251Z',ink) +
      path('M310 226L318 193L327 183L335 154L335 180L343 172L329 212L321 229L325 199Z M352 195L341 236L347 223L346 240H329Z M376 207L385 241L368 237Z',mid) +
      path('M327 148L344 147L352 166L343 156L335 154L322 184Z M318 192L306 221L298 222L310 207Z',red) +
      cuts(mid,5,357,187,3,7,4,37,2);
    const sun =
      disc(213,236,141,red) +
      path('M73.6 215A141 141 0 0 1 352.4 215Z',gold) +
      (night ? '' : path('M88.5 170A141 141 0 0 1 337.5 170L233 173L116 171Z M113 176L312 175L253 179Z M128 188L273 187L195 190Z',p.paper)) +
      path('M74 201L194 200L113 196L314 193L352 202L211 205L291 209L151 210L95 207Z M82 181L183 179L270 184L105 185Z M210 220L355 216V224Z',red);
    const water = rect(0,239,400,161,ink) +
      path('M0 246H400V252L303 254L369 262L235 260L182 263L102 255L0 257Z M0 267L115 263L68 271L96 273L0 290Z M400 263L283 270L361 276L303 293L400 289Z M0 308L117 288L85 301L153 294L81 322L0 319Z M400 313L346 310L368 303L288 315L366 324L280 346L400 328Z M0 357L122 339L72 353L126 355L0 373Z M400 373L256 394L400 396Z',mid);
    const mirrorSun = path('M63 246L334 245L276 250L98 251Z M82 256L346 254L324 259L142 261Z M109 268L238 264L312 267L264 273L143 273Z M85 277L333 275L301 281L163 286L124 282Z M117 293L309 288L267 297L301 298L201 302Z M105 309L247 307L305 312L180 318Z M145 330L297 324L259 331L288 334L181 337Z M148 349L266 347L231 357L165 355Z M179 370L213 366L248 374L214 377Z',red) +
      path('M59 239H369L300 244L97 243Z M68 249L233 247L149 252Z M106 257L332 254L251 260Z M163 267L234 265L314 268L232 271Z M134 280L264 276L208 283Z M199 293L272 290L218 298Z M153 310L237 307L223 314Z M194 333L259 328L241 334Z M192 350L224 350L206 355Z',glint);
    const ledges =
      path('M0 248L118 246L57 254L115 261L33 258L44 267L0 275Z M374 244L400 245V282L355 272L380 266L322 261L344 253L283 248Z M0 335L116 322L65 332L122 335L0 345Z M276 347L400 334V337Z',ink) +
      path('M18 242L120 241L148 243L56 245Z M264 241L364 240L338 243Z M38 266L114 265L94 268Z M302 286L400 278V281Z M78 315L133 313L104 317Z',red);
    const feathers = night ? p.paper : ink;
    return {
      art: sparks(night ? gold : red,[[260,60,6],[306,22,4],[58,76,5]]) +
        path('M0 43L177 78L83 69L102 75L0 63Z M400 65L280 85L361 78L325 87L400 80Z M0 103L128 120L18 114Z',night ? mid : red) +
        actor('setting',sun) +
        path('M0 126L184 146L77 141Z M400 115L225 137L294 133L261 142L400 126Z M400 157L276 163L333 168L255 172L400 174Z',sky) +
        water + actor('glitter',mirrorSun) + rock + ledges +
        actor('west', swift(145,101,1.32,15,feathers)) + actor('east',(night ? swift(243,154,.88,-21,gold) : '') + swift(242,151,.87,-21,ink)) +
        flash('horizon',path('M6 241L179 235L205 222L224 235L399 240L242 246L190 246Z',p.paper) + star(208,238,35,p.paper,.16)),
      motion: {
        setting: move(213,239,frame(.13,'translateY(-7px)'),frame(.52,'translateY(131px)'),frame(.68,'translateY(128px)')),
        glitter: move(213,239,frame(.15,'scaleY(1.05)'),frame(.54,'scaleY(.065)'),frame(.68,'scaleY(.12)')),
        west: move(145,101,frame(.24,'translate(-25px,-20px) rotate(16deg)'),frame(.54,'translate(-61px,-5px) rotate(-27deg)'),frame(.74,'translate(-15px,9px) rotate(-8deg)')),
        east: move(242,151,frame(.24,'translate(27px,4px) rotate(-9deg)'),frame(.54,'translate(62px,1px) rotate(25deg)'),frame(.79,'translate(27px,-5px) rotate(-8deg)')),
        horizon: reveal(208,238,frame(.31,'scaleX(.04)',0),frame(.5,'none'),frame(.75,'scale(1.3,.2)',0))
      }
    };
  },

  storm(p) {
    const { ink, mid, paper, red, night } = p;
    const foam = night ? p.light : paper;
    const sky = night ? p.light : p.sky;
    // A waterspout. Long alternating scoops round the back of the funnel,
    // short sharp ones on the face. The two banks break towards each other.
    const funnel =
      path('M-92-57H493V24C383 4 337 29 311 72L382 45Q382 79 274 105L304 106Q280 137 223 151Q222 167 253 176L241 183Q269 178 287 140C285 177 264 186 245 198Q208 214 211 242L227 224Q194 271 205 295L188 316Q140 289 166 243L138 266Q132 231 155 203Q127 199 114 153L101 161L107 132Q42 153 15 122L87 116Q32 110-26 77L-69 84Z',ink) +
      path('M-31-1Q86 61 283 28Q188 60 74 42L124 59Q48 58-31 22Z M155 78Q280 65 341 20Q302 58 247 72Q297 65 329 50C299 86 177 109 101 83L191 83Z M60 125Q160 121 221 110Q178 134 60 125M126 145Q202 139 287 96Q262 130 173 153L199 154Q154 172 126 145M145 175Q202 169 221 158Q199 182 145 175M158 196Q232 206 276 163Q250 207 158 216L180 209Z M155 238L220 206L191 236L196 229Q177 245 167 273Q164 258 177 239Z M179 276Q185 257 199 249Q180 277 190 301Z',mid) +
      path('M3 57Q40 77 114 77Q45 89 3 57M152 61Q246 46 291 29Q251 55 152 61M234 100Q324 80 365 53Q347 84 234 100M121 135Q209 126 245 110Q203 134 121 135M174 162Q223 149 253 131Q231 154 174 162M160 183Q204 189 245 176Q214 197 160 183M178 218L225 199L192 218Z M162 252Q207 228 221 212Q208 235 162 252M175 275L201 255L181 276Z',foam);
    const spirals =
      path('M19 92C59 114 167 111 309 86C143 136 39 118 19 92M60 164Q126 172 264 129Q137 184 60 164M121 220Q168 224 245 194Q197 230 121 220M138 277Q195 256 226 227Q209 259 138 277',paper) +
      path('M2 130Q97 160 180 135Q60 170 2 130M46 187Q82 199 128 190Q81 208 46 187M233 224Q283 200 306 170Q301 202 233 224M190 267Q242 243 249 222Q240 257 190 267',ink);
    const house = turn(87,196,-32,
      path('M57 189L81 156L129 158L144 187L137 190V224L101 231L58 218Z',ink) +
      path('M62 190L81 167L101 190V224L62 215Z',paper) +
      path('M47 191L78 152L128 153L147 187L101 189L80 164L58 193Z',red) +
      path('M98 160L122 160L137 180L109 179Z M112 197H126V213H112Z',mid) +
      path('M78 220V197Q84 186 91 197V224Z M67 190H74V203H67Z',ink) +
      path('M56 225L67 227L50 232Z M73 233L99 239L78 241Z M119 225L138 219L144 222L115 234Z',ink));
    const tree = turn(314,218,63,
      cypress(314,274,114,ink) +
      path('M309 220L320 184L315 222L321 209L316 247L311 251L314 225Z',mid) +
      path('M310 246L312 227L313 249L313 270Z',paper) +
      path('M313 260L336 280L321 274L321 286L314 277L311 291L306 275L289 281L303 268Z',ink));
    const sea =
      path('M0 249L45 270L79 268L156 302L216 297L263 276L283 281L400 241V400H0Z',mid) +
      path('M0 287C40 264 119 300 115 329Q108 309 83 315Q157 348 239 309Q286 275 338 298Q312 278 275 293Q343 228 400 269V400H0Z',ink) +
      path('M0 271Q46 251 95 293Q118 313 131 308L127 313Q161 332 194 323Q147 348 96 311Q47 281 0 308L41 284Z M400 264Q360 240 323 265L338 263Q282 279 255 313Q308 287 344 301Q330 285 311 285Q366 270 400 302Z M90 347Q184 393 283 315L259 342Q310 315 338 323Q282 328 242 362L264 357Q185 395 90 347',foam) +
      path('M0 335Q72 293 128 350L92 338L143 377L72 351L102 374L0 357Z M400 318Q350 293 315 314L360 310Q272 343 260 381L301 356L290 372Q369 315 400 345Z M6 398L95 380L61 397L169 386L159 400Z M322 400Q348 362 400 360V370L373 376L394 376L360 400Z',mid) +
      flecks(paper,[[20,260,4],[96,282,6],[110,292],[132,297,4],[259,292,5],[307,266,4],[345,234,6],[366,240,2.5]]);
    return {
      art: path('M0 35L121 68L312 37L400 105V139L370 174L396 173L336 204L279 245L348 221L271 275L164 305L0 208Z',sky) +
        path('M0 84L134 146L0 109Z M400 102L276 193L400 126Z M0 245L127 283L0 262Z',mid) +
        actor('funnel',funnel + cuts(mid,7,147,174,1.9,4,-19,-29,1.6) + cuts(mid,6,127,79,6,-.4,-25,-17,3)) + actor('wind',spirals) +
        actor('house',house) + actor('tree',tree) + actor('waves',sea),
      motion: {
        funnel: move(190,295,frame(.17,'skewX(-8deg)'),frame(.44,'skewX(12deg) scale(1.2,1.05)'),frame(.72,'skewX(-9deg) scale(.92,1)')),
        wind: move(198,176,frame(.16,'translateX(28px) rotate(9deg)'),frame(.48,'translate(-27px,19px) scale(1.25,.86) rotate(-16deg)'),frame(.72,'translateY(-14px) rotate(8deg)')),
        house: move(91,193,frame(.16,'translate(-12px,19px) rotate(-19deg)'),frame(.47,'translate(75px,-90px) rotate(153deg) scale(.8)'),frame(.69,'translate(174px,-144px) rotate(248deg) scale(.51)',0),frame(.76,'translate(-27px,39px) rotate(-44deg)',0)),
        tree: move(314,220,frame(.18,'translate(-10px,-20px) rotate(35deg)'),frame(.48,'translate(-91px,-55px) rotate(184deg)'),frame(.7,'translate(-195px,-120px) rotate(256deg) scale(.56)',0),frame(.8,'translate(38px,24px)',0)),
        waves: move(197,382,frame(.18,'scaleY(.87)'),frame(.51,'scaleY(1.45)'),frame(.8,'scaleY(.95)'))
      }
    };
  },

  aurora(p) {
    const { ink, mid, paper, gold, night } = p;
    const jade = night ? p.light : '#80d9b5';
    // The three coordinates in a knot give the lower edge of the curtain
    // and the length of its hanging fibres. Draw the return fold backwards.
    const curtain = (knots, n, hue, fringe, lean) => {
      const edge = t => knots[0].map((_,j) => {
        const [a,b,c,d] = knots.map(pt => pt[j]), u = 1-t;
        return Math.round(u*u*u*a + 3*u*u*t*b + 3*u*t*t*c + t*t*t*d);
      });
      const top = (t,f) => {
        const [x,y,h] = edge(t);
        return [x + Math.round(h*lean*f), y-Math.round(h*f)];
      };
      const ribbon = (topFraction, bottomFraction, colour) => path(
        'M'+repeat(n+1,i => top(i/n,topFraction).join(' ')+' ') +
        'L'+repeat(n+1,i => top(1-i/n,bottomFraction).join(' ')+' ')+'Z',colour);
      const striae = (y0,y1,colour) => path(repeat(n,i => {
        const x = i/n, length = y1 * (.72 + (i*11%7)*.08);
        return `M${top(x,y0)}L${top((i+.61)/n,length)}L${top((i+.85)/n,y0)}Z`;
      }),colour);
      return ribbon(.58,0,hue) + striae(.44,1.04,hue) +
        ribbon(.28,0,fringe) + striae(.1,.72,fringe) +
        ribbon(.045,0,paper) + striae(.015,.18,paper);
    };
    const veil =
      curtain([[454,173,108],[386,195,166],[296,4,66],[218,96,104]],49,mid,jade,-.12) +
      curtain([[218,96,104],[168,161,84],[274,76,90],[273,122,114]],23,ink,mid,-.14);
    const train = curtain([[-53,67,98],[69,316,224],[270,174,171],[273,122,114]],67,mid,jade,-.14);
    const peaks =
      path('M0 242L50 202L104 245L139 224L176 245L221 221L267 237L330 174L346 193L358 187L400 224V400H0Z',mid) +
      path('M0 257L49 205L111 256L137 227L180 252L222 224L267 239L330 174L346 193L358 187L400 224L365 213L352 225L354 207L329 233L336 209L313 224L324 193L272 254L238 242L251 257L219 240L197 265L202 248L169 271L139 242L146 257L129 246L114 268L69 236L52 253Z',paper) +
      path('M400 224L359 205L343 225L361 215L378 240L354 232L304 265L322 241L277 264L307 217L227 281L211 267L205 277L158 247L142 274L85 249L0 289V400H400Z',ink) +
      path('M0 286L131 252L232 301L278 255L270 268L340 238L400 271V400H0Z',jade) +
      path('M135 269L212 297L234 296L266 280L314 265L287 282L378 251L400 277L224 317L250 334L133 378L179 342L209 324L100 298Z',paper) +
      path('M0 278L107 278L202 316L160 322L229 334L198 348L287 329L263 321L341 284L400 267V400H0Z',mid) +
      path('M0 290L174 319L104 325L214 341L181 353L92 372L170 361L103 388L269 360L242 351L400 307V400H0Z',ink) +
      path('M116 398L202 365L184 362L236 342L210 329L299 298L229 329L262 343L207 361L225 364L164 400Z',paper);
    const cedar =
      path('M61 332L74 301L76 263L56 259L16 254L12 249L0 251L0 227L24 225L20 221L60 216L66 209L30 212L38 202L33 199L62 194L74 189L82 178L93 177L89 181L113 181L117 187L140 192L133 196L100 196L90 205L145 205L154 211L168 212L162 217L182 219L179 225L132 230L97 223L89 238L133 235L146 230L180 233L192 241L183 244L201 247L197 252L169 257L127 257L103 264L88 268L93 310L118 336L97 335L82 318L79 332Z',ink) +
      path('M11 241L65 237L77 226L73 241L45 249L19 247L62 245Z M44 205L84 192L78 205L62 207L69 200Z M88 241L108 244L139 240L118 249L90 257Z M87 219L130 216L97 221L88 228Z',jade) +
      path('M80 249L81 277L78 290L75 313L81 306L84 287L83 256Z M115 208L144 208L161 216L142 213Z M121 253L174 237L187 241L170 242Z M65 185L89 175L110 181L89 179Z',mid);
    const grove = cypress(315,329,64,ink) + cypress(332,321,101,ink) + cypress(353,318,80,ink) +
      cypress(380,329,85,ink) + cypress(280,319,33,ink) +
      path('M315 301L342 288L371 286L400 269V369L284 329Z',ink) +
      path('M365 314L400 294L383 311L395 309L334 331Z',jade);
    const anomaly = (x,y,k) => place(x,y,
      star(0,0,48,ink,.3,4) + star(0,0,40,gold,.3,4) + star(0,0,25,paper,.39,4) +
      path('M0-11L7 0L0 12L-7 0Z',ink),k);
    const rise = (x,y,dx,offset) => reveal(x,y,
      frame(offset,`translate(${dx}px,108px) scale(.07)`,0),frame(.46,'scale(1.06)'),frame(.65,'translateY(-20px) scale(.86)'),frame(.88,'translateY(-57px) scale(.04)',0));
    return {
      art: (night ? path('M0 140L198 243L0 273Z',mid) : path('M0 0H400V136Q300 100 246 137Q141 187 0 123Z',ink)) +
        actor('veil',veil) + actor('train',train) +
        sparks(night ? paper : gold,[[69,51,7],[126,84,10],[225,206,8],[286,173,7],[172,125,5],[356,55,4],[310,25,8]]) +
        flecks(paper,[[167,29],[143,47],[105,27],[202,71,2.4],[348,89],[307,186],[262,201],[89,85],[52,127],[286,90],[289,114],[391,96]]) +
        flash('first',anomaly(117,136,.85)) + flash('second',anomaly(202,91,1.17)) + flash('third',anomaly(288,150,.86)) +
        peaks + grove + cedar,
      motion: {
        veil: move(220,96,frame(.25,'translate(-21px,20px) skewX(11deg)'),frame(.46,'translate(-12px,-28px) scaleY(1.29)'),frame(.68,'translate(17px,-6px)')),
        train: move(273,122,frame(.15,'translateY(17px) scale(1.13)'),frame(.45,'translate(-12px,-19px) scale(1.08,.5) skewX(-21deg)'),frame(.76,'translate(10px,5px) scaleY(1.15) skewX(11deg)')),
        first: rise(117,136,37,.06),
        second: rise(202,91,0,.13),
        third: rise(288,150,-37,.2)
      }
    };
  },

  wish(p) {
    const { ink, paper, red, gold, mid, night } = p;
    const dusk = night ? p.light : mid;
    const sky = night ? p.sky : p.mid;
    // Four lights to choose from, one to keep. The late three ribbons from
    // the old shooting star now run all the way back across the bay.
    const ribbon =
      path('M145 159Q225-41 519-34C349-2 223 65 193 158Z',ink) +
      path('M147 160Q216-27 497-42Q276-6 170 153Z',red) +
      path('M157 167Q236 7 465-31Q280 7 177 172Z',gold) +
      path('M171 171Q224 41 454-15C317 23 213 101 198 173Z',paper) +
      path('M211 118Q283 10 461 7Q294 26 211 146Z M241 127Q309 51 425 50Q290 77 241 127Z',red) +
      path('M203 157Q267 39 417 23Q290 50 210 171Z',gold) +
      path('M101 120Q142 30 267-19Q163 30 101 120M135 95Q180 36 231 22Q191 40 135 95',paper);
    const jewel = place(162,159,turn(0,0,-13,
      star(0,0,92,ink,.46,5) + star(0,0,83,gold,.45,5) +
      repeat(5,i => turn(0,0,i*72,
        path('M0 0V-83L22-30Z',paper) +
        path('M0 0L-22-30L-56-27Z',red))) +
      star(0,0,31,ink,.33) + star(0,0,21,paper,.26) + disc(0,0,4,gold)));
    const lesser = (x,y,r) => star(x,y,r,ink,.42,4) + star(x,y,r*.86,paper,.32) + star(x,y,r*.58,gold,.32);
    const others = lesser(61,121,27) + lesser(130,56,22) + lesser(302,142,24);
    const bay =
      path('M0 192L38 210L76 217L193 299L400 255V400H0Z',dusk) +
      path('M0 234L40 249L62 248L119 277L143 306L98 303L0 288Z M400 235L312 260L265 288L400 278Z',ink) +
      rect(0,292,400,108,ink) +
      path('M0 296L180 290L305 295L73 304L164 310L0 313Z M0 325L116 321L65 328L170 339L0 334Z M77 358L214 349L155 366L208 379L73 376L173 372Z',mid) +
      path('M63 301L117 301L95 304Z M102 316L183 312L158 317Z M87 323L186 330L103 328Z M142 351L206 346L188 351Z',gold) +
      path('M0 269L25 265L49 272V286L72 284V307L0 298Z M0 400V319L32 312L60 328L65 345H106V360H129V400Z',ink) +
      path('M0 270L24 259L53 273L21 268Z M0 318L38 307L69 330L38 321Z M77 344L91 333L110 345Z',red) +
      cypress(26,277,69,ink) + cypress(55,294,47,ink) + cypress(77,359,64,ink) +
      path('M9 288V275H14V288Z M31 288V278H39V288Z M33 353V335Q38 327 43 335V353Z M47 353V335Q52 327 57 335V353Z M86 368V353H94V368Z',paper);
    const hand =
      path('M288 431L257 365Q243 335 192 324L150 307L97 273L64 239Q60 227 72 228Q61 212 77 214L92 220Q88 203 100 206L122 220L154 240L182 241Q184 229 199 229L239 234Q262 229 273 212L265 194Q257 177 274 171Q286 192 309 203L327 224L341 273Q346 295 367 308L439 348V434Z',ink) +
      path('M274 178Q281 191 304 206L320 226L331 266L319 247L310 235L305 216L300 220L300 236L295 207L280 196Z M273 220Q260 236 241 241L195 235Q185 238 193 245L240 254L260 254L282 236Z',paper) +
      path('M72 221L100 232L142 269L189 283L147 278L101 248Z M99 212L119 225L120 233L149 252L179 252L200 258L180 264L150 260Z M69 234L89 248L104 265L149 292L132 289L98 267Z',paper) +
      path('M116 234L91 223L101 233L122 241L151 261L139 249Z M141 296L166 300L193 312L235 317L265 343L222 323L194 319Z M193 259L232 265L261 259L239 271L218 273L189 268L209 269Z M258 277Q286 262 300 246Q291 265 271 274L257 290L273 289L255 301L230 295Z M307 257L319 268L325 291L340 307L321 297Z',gold) +
      path('M197 276L217 283L231 278L222 284L248 278L222 291Z M278 226L285 210L282 201Z M203 238L200 243L212 243L217 240Z',ink) +
      cuts(gold,7,172,308,6,2,18,-9,1.8) +
      cuts(paper,7,311,289,3,4,-20,14,1.5) +
      path('M231 333L347 281L359 295L384 307L399 347L394 400H274Z',ink) +
      path('M242 342L350 287L359 299L258 363Z M267 379L360 307L373 312L282 395Z',red) +
      path('M254 346L346 299L357 305L269 365Z M276 377L341 330L313 359L373 315L377 320L281 386Z',gold) +
      path('M303 399L372 338L352 370L400 339V369L367 400Z',mid) +
      star(304,338,32,ink,.6,8) + disc(304,338,18,gold) + star(304,338,16,ink,.39) + disc(304,338,5,paper);
    return {
      art: (night ? '' : path('M0 0H400V114Q195 43 0 186Z',sky)) +
        sparks(night ? paper : ink,[[332,187,6],[44,46,7],[203,51,5],[247,169,7],[66,178,5],[353,109,5],[378,202,4]]) +
        flecks(paper,[[17,88],[57,76],[78,51],[141,29],[287,129],[326,159],[365,142],[337,74],[232,120],[88,166],[241,184]]) +
        bay + actor('stream',ribbon) + actor('three',others) +
        flash('light',star(196,207,176,gold,.17,12) + star(196,207,131,paper,.25,8)) +
        actor('chosen',jewel) + actor('palm',hand),
      motion: {
        stream: move(162,159,frame(.17,'translate(52px,-28px) rotate(-5deg)'),frame(.48,'translate(30px,51px) rotate(-9deg) scale(1.25,.9)'),frame(.67,'translate(8px,20px)',0),frame(.77,'translate(48px,-25px)',0)),
        three: move(178,162,frame(.2,'scale(.76)'),frame(.47,'translateY(-41px) scale(1.65)',0),frame(.72,'translateY(-17px) scale(.91)',0)),
        chosen: move(162,159,frame(.15,'translate(47px,-34px) scale(.7) rotate(-30deg)'),frame(.43,'translate(41px,37px) scale(.93) rotate(58deg)'),frame(.6,'translate(21px,18px) scale(1.14) rotate(85deg)'),frame(.8,'translateY(-14px) rotate(28deg)')),
        palm: move(364,371,frame(.15,'rotate(-5deg)'),frame(.43,'translate(-4px,-9px) rotate(7deg)'),frame(.57,'rotate(-4deg)'),frame(.76,'rotate(3deg)')),
        light: reveal(196,207,frame(.29,'scale(.1)',0),frame(.48,'scale(1)'),frame(.74,'scale(1.28)',0))
      }
    };
  },

  parade(p) {
    const { ink, gold, red, mid, paper, night } = p;
    const sun = star(197,111,46,gold,.65,12) + disc(197,111,24,ink) +
      disc(197,111,20,paper) + path('M197 91A20 20 0 0 1 197 131Z', ink) + star(201,111,13,gold,.27);
    const moon = disc(0,36,19,paper) + disc(7,30,16,mid) + star(10,28,8,gold);
    const morning = star(0,37,29,paper,.4,8) + star(0,37,19,gold,.28) + disc(0,37,5,ink);
    const banner = symbol =>
      path('M-37 0H38C48 36 18 74 44 125L1 100L-29 135C-54 89-24 43-37 0',ink) +
      path('M-33 3H35C43 37 14 74 38 118L1 94L-27 126C-49 82-21 43-33 3',mid) +
      path('M-28 12Q-17 36-34 79L-29 44Z M35 12Q34 35 21 60L18 77L20 51Z',ink) +
      path('M-30 90L-2 76L24 86L-3 80Z M-30 96L-3 85L22 90L-3 88Z', gold) + symbol;
    const rod = (x, y, w, h) => place(x, y,
      rect(-4,-19,8,h,ink) + rect(-1,-15,2,h-9,gold) +
      path('M0-34L-7-21L0-12L7-21Z',ink) + path('M0-31L-4-21L0-17Z',gold) +
      line(`M-${w} 0H${w}`,ink,8) + line(`M-${w} -1H${w}`,gold,3) +
      disc(-w,0,5,ink) + disc(w,0,5,ink));
    const poles = rod(197,51,73,240) + turn(90,244,-14,rod(90,105,46,190)) + turn(312,248,14,rod(312,105,46,185));
    const silk = turn(90,244,-14,place(90,105,banner(morning))) +
      turn(312,248,14,place(312,105,banner(moon)));
    const standard =
      path('M136 51H257C275 104 222 151 268 222L197 179L151 224C110 159 160 119 136 51Z',ink) +
      path('M141 54H254C268 105 216 151 259 213L197 172L151 216C119 162 164 117 141 54Z',red) +
      path('M244 57Q247 83 234 106L245 99Q256 76 251 57M146 57Q157 92 142 144Q154 130 158 99L157 108Q160 76 154 57',ink) +
      path('M145 170Q188 148 234 169L194 162L147 177Z M141 57H253L227 63L147 61Z M149 192L177 173L151 202Z',gold) +
      cuts(ink,6,152,160,3,-1,4,-30,1.4) + cuts(ink,4,211,168,4,1,9,-21,1.6) + sun;
    const waves = mirror(
      path('M0 129L21 121V146L42 152V185L67 179L73 214L95 224V308H0Z',mid) +
      path('M0 176L40 188V217L58 221V263H99V400H0Z',ink) +
      path('M6 204Q11 188 18 207V222H6M23 209Q31 195 35 211V226L23 223Z M51 245V228L44 226V242Z',gold) +
      path('M0 233L89 258L100 289H0Z',red));
    // Capes, fezzes, standards and upturned heads in the lane behind the drum.
    const marchers = mirror(
      path('M0 255L23 263L43 250L59 260L73 246L89 262L111 235L130 255L169 210L201 227V400H0Z',ink) +
      repeat(4, i => place(18+i*40,[268,255,264,240][i],
        path('M-26 40L-19 9L-9 2L-13-15L-11-29L8-30L13-14L17-6L13-5L11 1L5 2L6 8L19 15L25 40Z',ink) +
        path('M-11-18L-9-27L7-28L10-19L-8-21L-3-20Z M-16 9L1 13L10 23Z', red) +
        path('M10-15L16-7L11-7L7-1L11-4L8 1L1 1L6-8Z',gold),[1.35,1,.85,.9][i])) +
      path('M0 309L58 329L24 306L67 323L30 296L110 340L193 384L0 344Z',mid) +
      cuts(mid,8,6,325,8,4,33,11,4));
    const drum = turn(201,305,-9,
      path('M91 264H311L302 350C284 394 114 393 100 350Z',ink) +
      path('M97 273H304L298 346C277 385 116 376 105 347Z',gold) +
      path('M101 279Q190 315 302 280L298 339C268 374 130 372 105 341Z',red) +
      path('M102 294L124 348L134 301L163 360L181 309L207 364L231 309L250 360L273 304L282 351L301 287L279 321L272 300L251 334L230 303L207 341L183 302L161 337L132 292L121 324Z',ink) +
      line('M101 290L122 348L133 303L161 359L181 308L207 362L230 308L250 359L272 302L282 349L302 287',paper,4) +
      path('M112 347Q200 380 295 345Q214 389 112 347',ink) +
      oval(201,271,111,39,ink) + oval(201,266,111,37,gold) + oval(201,263,106,32,ink) +
      oval(201,264,100,28,paper) + path('M109 263C133 233 254 235 290 257C242 242 153 246 109 263',gold) +
      flecks(ink,[[106,287,4],[133,299,4],[181,305,4],[230,305,4],[272,298,4],[298,286,4]]) +
      path('M120 266Q165 267 209 274L200 277L225 284L218 285Z M274 260L174 282L188 276Z', gold));
    const baton = path('M116 275L125 281L251 205L245 198Z',ink) + path('M124 274L243 203L138 270Z',paper) +
      disc(249,200,14,ink) + disc(249,200,10,gold) + disc(246,196,4,paper);
    const burst = (x, y, size) => place(x,y,repeat(17,i => turn(0,0,360*i/17,
      path(`M-2 -12L-4 -${i%2 ? 55 : 39}L1 -19Z`, i%3 ? paper : red) +
      disc(-4, -(i%2 ? 61 : 46), 2.3, gold))),size);
    const skyfire = burst(101,71,1.13) + burst(295,76,.86) +
      mirror(path('M174 284L40 251L110 255L39 183L136 252L112 182Z M58 304L12 312L27 301Z',gold) +
        path('M130 272L36 267L94 263L73 241Z M121 247L90 190L139 236Z M125 204L95 166L106 168Z',paper) +
        sparks(paper,[[35,219,13],[142,215,17],[47,299,10]]));
    return {
      art: mirror(path('M0 54L123 193L0 95M0 15L114 127L33 0Z', night ? mid : gold)) +
        sparks(night ? paper : ink,[[91,64,8],[18,88,4],[316,82,7],[371,98,12],[283,147,6],[129,178,8]]) +
        waves +
        mirror(path('M75 61L74 44L80 49L79 63Z M119 117L126 110L130 113L118 122Z M87 213L81 221L83 225L91 219Z',red) +
          path('M111 80L103 77L102 69L106 74Z M59 29L48 31L45 34L53 34Z M125 196L129 186L125 187L121 191Z',paper)) +
        poles + silk + actor('banners',standard) + marchers +
        flash('fireworks',skyfire) + actor('drum',drum) +
        actor('left', baton) + actor('right', at('translate(400 0) scale(-1 1)', baton)),
      motion: {
        fireworks: reveal(195,150, frame(.12,'translateY(56px) scale(.4)',0), frame(.45,'scale(1)'), frame(.75,'translateY(14px) scale(1.2)',.45)),
        banners: move(197,56, frame(.16,'skewX(6deg)'), frame(.44,'skewX(-14deg) scaleY(.86)'), frame(.72,'skewX(9deg) scaleY(.93)')),
        drum: move(200,356, frame(.18,'translateY(-8px)'), frame(.4,'scale(1.1,.79)'), frame(.56,'scale(.96,1.07)'), frame(.72,'scale(1.06,.88)')),
        left: move(120,278, frame(.18,'rotate(-20deg)'), frame(.4,'translate(-35px,-9px) rotate(30deg)'), frame(.58,'rotate(-13deg)'), frame(.72,'translate(-29px,-13px) rotate(28deg)')),
        right: move(280,278, frame(.09,'rotate(13deg)'), frame(.23,'translate(29px,-7px) rotate(-25deg)'), frame(.41,'rotate(22deg)'), frame(.55,'translate(32px,-8px) rotate(-27deg)'), frame(.76,'rotate(12deg)'))
      }
    };
  },
};
