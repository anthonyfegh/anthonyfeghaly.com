// The market climbs from the harbour to the high steps.
import { path, line, rect, disc, oval, ring, group, actor, star, repeat } from './brush.js';

const place = (x, y, body, scale = 1) => group(body, `transform="translate(${x} ${y}) scale(${scale})"`);
const turn = (a, x, y, body) => group(body, `transform="rotate(${a} ${x} ${y})"`);
const flash = (key, body) => group(body, `data-act="${key}" opacity="0"`);
const still = { transform: 'none' };
const dark = { transform: 'none', opacity: 0 };
const pose = (offset, transform, opacity) => opacity == null ? { offset, transform } : { offset, transform, opacity };

// A few narrow knife cuts grouped into a single ink pass.
const cuts = (n, fill, d) => path(repeat(n, d), fill);
const diamond = (x, y, w, h, fill) => path(`M${x} ${y-h}l${w} ${h} -${w} ${h} -${w} -${h}Z`, fill);
const arch = (x, y, w, h, fill) => path(`M${x-w} ${y}v-${h-w}a${w} ${w} 0 0 1 ${w*2} 0V${y}Z`, fill);
const swift = (x, y, s, fill) => place(x, y, path('M-16 -5Q-6 -6 0 -1Q5 -9 18 -10Q6 -5 1 4Q-4 -1 -16 -5', fill), s);
const cypress = (x, y, s, fill, glint) => place(x, y,
  path('M-2 3L-3 -14Q-15 -19 -9 -54L-7 -50Q-6 -78 1 -102Q0 -89 6 -70L7 -76Q12 -48 9 -41L12 -45Q14 -23 3 -13L2 3Z', fill) +
  path('M-1 -85Q-9 -57 -5 -37ZM-7 -43L-5 -22L-3 -30Z', glint), s);

export default {
  // The globe goes on the anvil. A city starts as a point of light.
  forge(p) {
    const { ink, shade, sky, paper, red, gold, night } = p;
    const fire = path('M113 326V251C139 226 109 210 159 169Q147 194 166 205C157 173 205 163 195 118C231 156 222 201 255 200Q269 190 258 167C319 214 273 235 304 251V326Z', gold) +
      path('M119 311Q150 280 140 232L159 251C174 223 151 223 185 191Q178 214 194 220C210 215 215 182 208 168C257 210 222 209 260 239L268 222Q287 244 280 279L308 311Z', paper);
    const art =
      rect(0, 0, 400, 400, sky) +
      // Wind over the chimney, still hot on the underside.
      path('M-1 185L60 176L67 144L80 150L92 126L148 158L272 152L329 106L344 112L400 69V400H0Z', night ? red : shade) +
      path('M0 91Q23 104 69 84C20 80 28 55 0 61V0H212Q189 19 125 12C190 38 180 48 127 57Q99 59 95 76L78 100Z', ink) +
      path('M0 28C51 8 79 45 141 34Q108 47 68 41C45 35 27 30 0 40ZM28 65Q53 78 84 65Q78 88 74 102Q66 78 28 65', red) +
      path('M0 15Q45 4 92 27Q38 14 0 23M89 86Q95 46 145 48Q100 54 89 86', gold) +
      cuts(5,red,i=>`M${38+i*14} ${50+i*2}q34 10 ${56-i*3} -4q-19 6 -${56-i*3} 1Z`) +
      diamond(159,43,4,7,gold) + diamond(137,59,2,4,paper) +
      star(124, 77, 9, paper, .23) + diamond(110, 56, 3, 6, gold) + star(282, 48, 10, night ? gold : paper, .17) +
      path('M46 231L53 102L42 99V80L100 86L114 95L110 111L103 113L112 222Z', ink) +
      path('M53 103L83 107L80 206L50 210ZM42 80L89 86V100L42 94', red) +
      path('M83 108L103 111L91 117V160L81 172M50 114L83 118V122ZM49 136L84 139V143ZM48 156L84 158V163ZM66 120L69 120V138H66M57 140H61V156H57', shade) +
      path('M43 80L84 74L115 87L89 88ZM55 107L54 157L51 143Z', gold) +
      // The wide, stepped reveals of the furnace.
      path('M0 216L75 171L194 68L231 70L360 176L400 174V400H0Z', ink) +
      path('M0 235L86 198L198 93L84 238L53 348L0 353ZM271 135L357 202L400 203V231L362 220Z', shade) +
      path('M3 205L74 177L192 68L231 70L198 78L80 183ZM119 164L203 88L229 102L204 95Z', gold) +
      cuts(8,shade,i=>`M${242+i*9} ${82+i*7}l6 4 8 17Z`) +
      cuts(10, red, i => `M${8+i*7} ${256-i*3}l5 -2 -8 55Z`) +
      path('M76 326V243C76 177 129 122 204 114C258 114 332 164 332 238V326Z', shade) +
      path('M87 320V240A119 119 0 0 1 325 240V320Z', red) +
      cuts(13, ink, i => {
        const a = (i-6)*.224, x = Math.sin(a), y = -Math.cos(a);
        return `M${Math.round(206+104*x)} ${Math.round(240+104*y)}l${Math.round(x*27+3*y)} ${Math.round(y*27-3*x)}l${Math.round(-7*y)} ${Math.round(7*x)}Z`;
      }) +
      path('M94 321V245A112 112 0 0 1 318 245V321Z', ink) +
      path('M108 320V245A98 98 0 0 1 304 245V320Z', red) +
      path('M331 306V246L338 255L340 294ZM345 307L352 259L354 305ZM363 309L369 232L381 233L372 312Z',shade) +
      path('M360 273L364 242L365 269ZM385 254L399 248L391 279Z',red) +
      actor('draught', fire +
        path('M140 182L156 143L150 170ZM166 160Q161 138 178 141Q182 153 166 160ZM149 229L157 207L161 220Z',gold) +
        diamond(191,168,4,11,paper) + diamond(126,226,4,13,paper)) +
      path('M0 335L102 307L314 299L400 322V400H0Z', ink) +
      path('M22 359L174 312L286 306L390 347L300 331L324 344L253 330L285 364L209 341L96 370L144 341Z', red) +
      path('M27 373L122 350L109 357ZM306 351L398 382L369 378ZM103 331L165 314L156 320Z', gold) +
      // Iron, seen against the white throat.
      path('M111 266Q136 299 181 296Q199 307 171 315L159 317L156 337L274 337L270 317Q240 314 243 293L280 287V262H165V269Z', ink) +
      path('M166 262H281L272 268L168 269ZM121 271L166 276L169 283ZM251 296Q249 312 266 314L259 307ZM170 321L236 319L215 324L169 327Z', red) +
      cuts(6,shade,i=>`M${197+i*7} 274l4 -1 -${2+i} ${16-i}Z`) +
      disc(216, 244, 21, ink) + disc(216, 244, 18, red) +
      turn(-25, 216, 244, oval(216, 244, 8, 18, 'none', `stroke="${gold}" stroke-width="2"`) +
        line('M199 244H233', gold, 2)) + star(209, 238, 7, paper, .24) +
      // The pivot at the right is fixed to the cheek of the kiln.
      actor('hammer', turn(29, 339, 218,
        path('M219 205H353L361 222L348 234L219 227Z', ink) +
        path('M248 205L330 205L287 211L249 213Z', gold) +
        path('M249 223L308 224L315 228L251 229Z', red) +
        path('M195 174L213 168H252V194L246 201V225L252 230V250H195V232L201 224V200L195 193Z', ink) +
        path('M196 175L211 170V193L217 200V223L212 231V246H197V233L203 225V198L196 193Z', red) +
        path('M196 245H251V250H196ZM212 167H252L223 175H201ZM196 175L202 196L196 192Z', gold) +
        path('M214 169H251V191L244 198V225L250 231V243L237 227V187L215 179Z', shade) +
        star(227, 210, 12, gold, .29) + disc(227, 210, 3, paper))) +
      disc(339, 218, 22, ink) + ring(339, 218, 15, red, 3) + disc(339, 218, 6, gold) +
      flash('sparks',
        path('M213 236L39 181L185 218L75 114L201 211L166 83L221 202L253 106L243 207L365 128L265 223L382 218L252 240L351 309L224 255L126 340L175 265L36 284L191 242L90 232Z', gold) +
        star(218, 233, 94, paper, .23, 9) + star(105, 177, 17, paper) + star(304, 258, 13, paper) +
        diamond(63, 242, 5, 15, gold) + diamond(312, 104, 6, 13, gold));
    return { art, motion: {
      hammer: [339,218, still, pose(.19,'rotate(22deg)'), pose(.41,'rotate(-17deg)'), pose(.51,'rotate(-17deg)'), pose(.68,'rotate(-7deg)'), still],
      draught: [207,320, still, pose(.3,'scale(.92, .74)'), pose(.47,'scale(1.22, 1.54)'), pose(.72,'scale(.94, 1.19)'), still],
      sparks: [218,233, dark, pose(.39,'scale(.05)',0), pose(.46,'scale(1)',1), pose(.6,'scale(1.26)',.72), pose(.82,'scale(1.6)',0), dark]
    }};
  },

  // One row and one column sing at the same time. Only one window answers.
  tones(p) {
    const { ink, shade, sky, red, gold, paper, night } = p;
    const bell = path('M114 117C118 71 151 68 187 47L193 23L200 47C223 64 268 71 274 118Z', ink) +
      path('M119 114Q123 77 191 50Q221 78 218 114Z', red) +
      path('M124 112Q127 82 185 56Q155 73 148 111ZM151 106Q156 77 188 55Q162 79 156 106Z', gold) +
      path('M191 54Q227 76 230 111L242 112Q233 78 191 54M201 56Q248 75 258 114L263 114Q258 80 201 56', shade) +
      cuts(5,ink,i=>`M${185+i*7} 102Q${183+i*6} 68 192 56Q${186+i*6} 72 ${189+i*7} 102Z`) +
      disc(193, 43, 9, ink) + star(193, 43, 8, gold) +
      path('M103 111L226 101L288 120V132L232 121L103 128Z', ink) +
      path('M103 111L226 101V109L103 117Z', paper);
    const art = rect(0,0,400,400,sky) +
      // Resonant air and the overhead wires in the old quarter.
      path('M0 208L83 260L165 225L292 248L350 210L400 228V400H0Z', night ? shade : gold) +
      line('M95 72Q46 120 87 180M76 57Q13 117 64 191M300 72Q351 122 309 181M321 58Q381 127 332 194', night ? gold : paper, 5) +
      line('M57 43Q-15 117 44 205M343 47Q411 125 350 206', night ? gold : paper, 1.5) +
      path('M0 109Q108 232 202 143Q295 230 400 110V116Q299 233 202 149Q97 236 0 116Z', night ? shade : ink) +
      line('M0 145Q109 254 180 177Q262 253 400 166M0 202Q55 246 169 192M246 216Q347 241 400 153', night ? gold : ink, night ? 1.5 : 2.3) +
      path('M54 191L52 177L46 172L51 172Q56 162 62 173L77 200L64 191L64 198H61L60 190Z', night ? gold : ink) +
      swift(284, 53, .67, night ? paper : shade) + swift(262, 36, .42, night ? paper : shade) +
      path('M111 359L114 115L228 108L278 119L294 352Z', ink) +
      path('M101 356L113 119L228 110L239 370Z', red) +
      path('M105 340L115 126L119 131L114 322M223 131L226 193L224 167Z', gold) +
      path('M240 138L268 144L275 305L247 299Z', shade) +
      cuts(4, ink, i => `M${243+i*2} ${149+i*38}l23 6 1 26 -23 -3Z`) +
      cuts(4, gold, i => `M${246+i*2} ${152+i*38}l3 1 1 21 -3 -1Z`) +
      path('M241 133L274 138L241 137M243 309L279 316L244 316Z', red) +
      actor('belfry', bell) +
      path('M121 139L219 132L227 288H114Z', shade) +
      repeat(12, i => {
        const row = Math.floor(i/3), col = i%3-1, x = 170+col*(31+row), y = 157+36*row-col*(3-row);
        return disc(x,y,14,ink) + disc(x,y-2,i === 4 ? 15 : 13,i === 4 ? gold : paper) +
          disc(x,y,i === 4 ? 12 : 9,i === 4 ? red : ink) +
          (i === 4 ? star(x,y,12,paper) : path(`M${x-6} ${y+2}q0 -8 9 -9q-6 2 -9 9`, red));
      }) +
      path('M98 302L235 296L290 306V316L232 306L97 313Z', ink) +
      path('M98 300L235 295V299L98 305Z', paper) +
      arch(170,371,24,56,ink) + arch(169,370,15,47,gold) +
      path('M0 228L30 247V236L66 258V284L115 311V342H135V362L191 355L233 323L262 330L300 296V272L321 265V240L340 235V259L400 214V400H0Z', ink) +
      path('M0 231L56 265L23 250V310L0 296M59 289L101 311V339L59 320ZM305 300L400 241V262L306 308Z', shade) +
      cuts(5, gold, i => `M${63+i*7} ${300+i*4}l3 2v12l-3 -2ZM${324+i*15} ${307-i*9}l6 -3v24l-6 3Z`) +
      cuts(7,shade,i=>`M${122+i*6} 314l4 -1 -9 20Z M${203+i*6} 311l3 1 -4 25Z`) +
      path('M96 400L155 356L184 355L263 400ZM0 314L104 354L63 346ZM295 357L400 313L330 350Z', red) +
      cuts(5, ink, i => `M${145-i*13} ${361+i*8}h${54+i*27}l-34 4Z`) +
      flash('ringing', repeat(3,i => ring(170,193,67+i*26,night ? gold : paper,7-i*2))) +
      flash('column', path('M170 -6L181 132L186 196L166 380L156 160Z',gold) +
        path('M170 2L174 152L169 336L166 200Z',paper)) +
      flash('row', path('M-4 183L166 177L405 180L266 198L156 211Z',gold) +
        path('M0 190L171 182L400 186L173 199Z',paper) + star(170,193,74,paper,.32,8) +
        disc(170,193,24,red) + star(170,193,20,paper));
    return { art, motion: {
      belfry: [193,119, still, pose(.21,'translateY(-13px) rotate(-8deg)'), pose(.4,'translateY(-28px) rotate(7deg)'), pose(.58,'rotate(-5deg)'), pose(.72,'rotate(3deg)'), still],
      column: [170,193,dark,pose(.14,'scaleY(.06)',0),pose(.34,'scaleY(1)',1),pose(.5,'scaleX(1.8)',1),pose(.71,'scaleX(.2)',0),dark],
      row: [170,193,dark,pose(.22,'scaleX(.05)',0),pose(.43,'scaleX(1)',1),pose(.54,'scale(1.22)',1),pose(.72,'scaleY(.05)',0),dark],
      ringing: [170,193,dark,pose(.29,'scale(.32)',0),pose(.46,'scale(1.1)',1),pose(.75,'scale(1.82)',.6),pose(.96,'scale(2.35)',0),dark]
    }};
  },

  // Each flight runs into a different light. One visitor is called in.
  helpqueue(p) {
    const { ink, shade, sky, paper, gold, red, night } = p;
    const house = path('M21 146L53 121L77 124V92L132 80L178 100V151L214 172L180 295L36 325Z', ink) +
      path('M106 104L178 99V150H106Z', paper) +
      path('M79 96H106V147L76 142ZM178 100L129 118H106V102Z', shade) +
      path('M64 105Q104 82 122 37Q141 75 191 101L102 110Z', ink) +
      path('M99 106L122 40Q137 77 188 100Z', red) +
      path('M76 99Q107 80 120 48L95 102ZM125 56L131 98L138 100Z', gold) +
      line('M122 41V14', ink, 2) + disc(122,34,5,gold) +
      path('M122 15Q139 8 147 16T177 15Q163 30 151 24T122 28Z',red) +
      arch(146,151,14,35,ink) + arch(144,151,9,29,red) + arch(114,140,4,14,ink);
    // The hems and scarves trail back into the valley.
    const waiting = (x,y,s,robe,trim,detail = '') => group(
      path('M-11 -11L-8 -4L-12 -1H-3L0 -9L4 -1H12L8 -4L5 -16Z', robe) +
      path('M-4 -43Q-12 -39 -13 -24L-23 -9L-11 -13L-16 -7L7 -11L4 -28L10 -32L5 -42Z', robe) +
      path('M-4 -41L-14 -34L-33 -34L-19 -30L-14 -31L-23 -26L-7 -29L3 -39Z', trim) +
      path('M-8 -43Q-10 -54 -3 -56Q6 -58 7 -50L9 -47L6 -47L5 -42L0 -42L-3 -36Z',robe) +
      path('M-3 -53L6 -53L6 -49L2 -46L-2 -48M-4 -32L-4 -20L-12 -12Z', trim) + detail,
      `transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})"`);
    const upper = 'M64 150H180' + repeat(7, () => 'v14h22') + 'v10H400V400H0Z';
    const lower = 'M-26 401' + repeat(13, () => 'h27v-11') + 'H400V400H-26Z';
    const art = rect(0,0,400,400,sky) +
      disc(210,170,132,night ? gold : paper) + ring(210,170,146,night ? gold : paper,1.5) +
      path('M0 106L24 126L58 107L128 179L266 218L326 162L363 143L400 89V400H0Z', night ? shade : gold) +
      path('M316 170L361 141L400 89V112L379 121L366 152L355 148Z',paper) +
      cuts(6,night ? gold : paper,i=>`M${333+i*8} ${146-i*7}l11 -${19+i*3} -5 15Z`) +
      swift(251,64,.85,ink) + swift(276,79,.5,ink) + swift(285,34,.68,night ? gold : ink) +
      cypress(39,175,.87,ink,gold) + cypress(59,179,1.2,ink,red) +
      cypress(375,284,1.26,ink,red) + cypress(351,264,.7,ink,gold) +
      house +
      path('M0 157L61 137L113 150H180L356 258H400V400H0Z',ink) +
      path(upper,ink) +
      path('M0 185L66 155L181 170L326 270L146 237L0 318Z', shade) +
      arch(30,362,32,146,ink) + arch(117,349,39,149,ink) + arch(204,322,27,89,ink) +
      path('M0 237Q6 209 31 211L24 217Q8 220 0 237M71 328V245Q73 196 118 194L125 198Q75 205 76 251ZM170 288V255Q183 220 207 228Q175 234 174 263Z', red) +
      cuts(7,ink,i =>`M${102+i*10} ${167+i*2}l6 1 -8 20Z`) +
      cuts(7,shade,i =>`M${80+i*11} ${237+Math.abs(i-3)*5}l16 -25 -8 20Z`) +
      line('M66 151H180'+repeat(7,()=>'v14h22')+'v10H402', paper,5) +
      cuts(7, gold, i => `M${180+22*i} ${155+14*i}l25 12 -25 -4Z`) +
      actor('called',waiting(190,164,-.76,red,ink)) +
      actor('climb',waiting(234,192,-.86,ink,red) + waiting(278,220,-.97,ink,red) + waiting(322,248,-1.07,ink,paper)) +
      flash('choice',path('M132 152V128Q142 106 160 125L277 204L248 222Z',gold) +
        path('M137 152V129Q146 113 154 127L243 192Z',paper) + star(174,143,48,paper,.23)) +
      path(lower,paper) +
      path('M0 410L358 276L400 274V402Z',ink) +
      cuts(13, red, i => `M${i*27+2} ${392-i*11}l24 1 -24 5Z`) +
      cuts(10, shade, i => `M${101+i*31} ${378-i*11}l18 -7 -13 101Z`) +
      actor('queue',
        waiting(13,390,1.83,paper,red) + waiting(94,357,1.61,red,ink,
          path('M-10 -49Q-20 -60 -6 -62L6 -60L9 -52Z',red) + path('M-18 -49L-5 -55L9 -53L4 -50Z',gold) +
          path('M6 -34L12 -26L18 -31L16 -24L9 -20Z',red) + line('M17 -38L12 -2',gold,2.5)) +
        waiting(176,324,1.38,paper,red, path('M-4 -55Q-9 -52 -12 -42L-21 -41L-18 -45L-28 -43Q-18 -51 -15 -48L-8 -56Z',paper)) +
        waiting(256,291,1.16,gold,ink,path('M-16 -50L1 -59L14 -52L-3 -50Z',red))) +
      path('M210 400L355 328L400 319V400Z',shade) + cypress(394,371,1.5,ink,red);
    return { art, motion: {
      called: [190,164, { ...still, opacity:1 }, pose(.24,'translate(-12px, -14px)',1), pose(.45,'translate(-43px, -19px) scale(.45)',.4),pose(.58,'translate(-44px, -14px) scale(.2)',0),pose(.61,'translate(22px, 14px)',0),{ ...still, opacity:1 }],
      climb: [234,192,still,pose(.3,'translate(-9px, -17px)'),pose(.47,'translate(-22px, -14px)'),pose(.68,'translate(-22px, -14px)'),still],
      queue: [176,324,still,pose(.24,'translate(10px, -20px)'),pose(.42,'translate(27px, -11px)'),pose(.68,'translate(27px, -11px)'),still],
      choice: [144,139,dark,pose(.2,'scale(.15)',0),pose(.4,'scale(1.16)',1),pose(.52,'scale(1)',1),pose(.69,'scale(.15)',0),dark]
    }};
  },

  // Nine pipes crown the bandstand. The keyboard leads the parade out.
  jammin(p) {
    const { ink, shade, sky, red, paper, gold, night } = p;
    const pipe = i => {
      const h = [190,165,135,110,81][Math.abs(i)], y = 248-h;
      return turn(i*5.5,200+27*i,248, place(200+27*i,y,
        path(`M-23 0Q-14 9 -14 43L-13 ${h+36}H14L15 38Q15 10 23 0Z`,ink) +
        path(`M-19 1Q-10 18 -11 47L-9 ${h+31}H4L7 37Q8 14 17 2Z`,gold) +
        path(`M-15 3Q-6 16 -7 41L-6 ${h-19}L-3 39Q-4 16 -9 2Z`,paper) +
        path(`M14 6Q6 20 5 48L3 ${h+31}H8L9 43Q10 22 18 3Z`,red) +
        oval(0,0,24,10,ink) + oval(0,1,21,7,gold) + oval(1,0,18,5,ink) +
        path('M-13 3Q-4 -3 16 1Q-4 1 -13 3',red) +
        path(`M-12 ${h-7}l1 -22 7 -10 6 9v21Z`,ink) +
        path(`M-11 ${h-26}l6 -9 4 8Z`,red) +
        path('M-13 24L13 23V26L-12 28Z',ink)));
    };
    const keyboard = repeat(11,i => {
      const a = 145+10*i, b = 16+36*i;
      return path(`M${a} 290C${a-4} 320 ${b-55} 356 ${b} 404H${b+33}C${b-23} 356 ${a+4} 320 ${a+9} 290Z`,paper);
    }) + [1,2,4,5,6,8,9].map(i => {
      const x = 145+i*10, b = 16+36*i;
      // Split the two sides of each key at the same depth on the bend.
      const key = (a,b) => [a,(a-2.4),(a*.64+b*.36-21.72), (a*.352+b*.648-24.912)].map(Math.round);
      const [l,u,v,w] = key(x-3,b-10), [r,q,t,z] = key(x+3,b+10);
      return path(`M${l} 290C${u} 308 ${v} 328 ${w} 352H${z}C${t} 328 ${q} 308 ${r} 290Z`,ink);
    }).join('');
    const art = rect(0,0,400,400,sky) +
      path('M0 276Q106 168 128 0H0ZM400 0H284Q277 126 400 216Z',night ? shade : red) +
      path('M0 232Q107 109 83 0H26Q62 100 0 232M400 153Q330 70 346 0H362Q352 58 400 153',ink) +
      path('M0 191Q75 155 125 72Q87 156 0 204ZM400 78Q320 103 277 153Q297 116 400 61Z',paper) +
      cuts(6, night ? red : gold, i=>`M${99+i*5} 0q-8 ${44+i*3} -44 ${91+i*4}q31 -48 41 -${91+i*4}ZM${299+i*4} 0q10 66 46 ${78-i*2}q-32 -26 -43 -${78-i*2}Z`) +
      star(130,48,12,night ? gold : paper,.19) + star(268,39,7,paper) +
      path('M0 135Q36 94 92 130T194 139Q276 157 318 109T400 106V142Q365 102 325 132T190 185Q147 176 88 149T0 168Z', red) +
      path('M0 133Q33 96 88 127Q34 108 0 148M400 110Q363 67 312 118Q364 78 400 125Z', gold) +
      path('M0 262L83 216L133 227L232 197L371 221L400 185V400H0Z', shade) +
      actor('treble',pipe(-4)+pipe(-1)+pipe(2)) +
      actor('third',pipe(-2)+pipe(1)+pipe(4)) +
      actor('bass',pipe(-3)+pipe(3)+pipe(0)) +
      flash('brass',cuts(9,paper,i=>`M${80+i*30} 202l${(i-4)*18} -205 17 14Z`) +
        star(200,53,42,gold,.29,8) + star(118,96,21,paper) + star(288,79,29,paper)) +
      path('M0 267L57 229Q198 271 344 229L402 272V408H-1Z',ink) +
      path('M30 249Q191 295 369 248L346 229Q207 264 55 228ZM35 263Q210 307 372 261Q212 317 35 263Z',red) +
      path('M43 237L54 227Q193 258 344 226L359 239Q198 272 43 237Z',gold) +
      cuts(6, shade, i => `M${12+i*22} ${278+i*4}l12 2 -7 ${97-i*15}ZM${388-i*22} ${278+i*4}l-12 2 7 ${97-i*15}Z`) +
      arch(200,298,49,93,ink) + arch(200,296,42,82,red) + arch(200,296,36,76,gold) +
      arch(200,296,32,67,paper) + keyboard +
      actor('baton',
        path('M176 302L189 283L180 285L192 263L188 257L166 244L165 233L170 239L171 235L174 244L197 249L195 244Q188 240 193 232Q200 224 206 233L206 241L202 244L206 249L224 239L233 224L236 235L228 246L209 259L217 287L210 286L217 301L206 301L198 278L185 301Z',ink) +
        path('M195 248L203 248L201 262Z',red) + line('M232 232L254 196',paper,4) + star(254,196,9,paper)) +
      path('M0 299Q72 377 126 314Q88 361 31 343L50 361L0 352ZM400 288Q367 349 286 343Q347 359 400 326L377 353L400 346Z',red) +
      path('M0 312L43 402H0ZM400 358L318 400H400Z',shade);
    const beat = (a,b,c) => [200,256,still,pose(.19,`translateY(${a}px)`),pose(.44,`translateY(${b}px)`),pose(.63,`translateY(${c}px)`),pose(.82,`translateY(${b*.4}px)`),still];
    return { art, motion: {
      bass: beat(18,-33,9), treble: beat(-25,20,-33), third: beat(12,-44,16),
      baton: [199,301,still,pose(.22,'rotate(-13deg)'),pose(.46,'translateY(-23px) rotate(12deg)'),pose(.63,'rotate(-3deg)'),still],
      brass: [200,200,dark,pose(.24,'scaleY(.25)',0),pose(.44,'scaleY(1)',1),pose(.7,'translateY(-151px)',.3),pose(.76,'translateY(-185px)',0),dark]
    }};
  },

  // One roof for three selves. At the toll one bell goes missing.
  joker(p) {
    const { ink, shade, paper, gold, red, sky, night } = p;
    const bell = (x,y,s) => place(x,y,
      disc(0,0,19,ink) + disc(0,0,16,gold) + path('M-14 2Q-14 -13 1 -14Q-8 -11 -9 1ZM-9 7L-4 11L-9 10Z',paper) +
      path('M2 -5Q6 6 14 5Q11 14 4 15L4 7Q-1 9 -4 5L-3 2Q4 1 2 -5',ink) +
      path('M-14 6Q-4 9 12 2L9 5Q-3 11 -13 8Z',red),s);
    const art = rect(0,0,400,400,sky) +
      path('M0 0H400L400 191Q341 142 285 158L160 96Q55 96 0 177Z', night ? shade : red) +
      path('M0 157Q44 52 215 76Q352 76 400 158V172Q333 88 183 84Q54 79 0 175Z',night ? red : paper) +
      line('M-7 124Q45 56 156 62M282 72Q360 80 403 134', gold, 2) +
      star(120,39,15,gold,.19) + star(310,92,9,paper,.24) +
      path('M0 255L69 197L147 239L275 235L346 209L400 246V400H0Z',night ? shade : gold) +
      path('M0 162L53 228L45 227L62 260V279L128 309L288 271L368 226L400 136V400H0Z',ink) +
      path('M0 191L40 236L45 315L29 301L34 298L27 254L0 226ZM365 270L391 214V289L356 320Z',shade) +
      cuts(4, gold, i=>`M${9+i*8} ${243+i*9}l3 2 1 12 -3 -4ZM${366+i*8} ${276-i*11}l3 -4v16l-3 3Z`) +
      // Drum with a sloping lozenge pattern, compressed at the edges.
      path('M91 192H305L298 324Q199 363 97 324Z',shade) +
      path('M91 192H271L263 334Q175 357 97 324Z',paper) +
      repeat(3,i => {
        const widths=[11,16,20,22,21,16], xs=[105,132,168,210,253,290];
        return xs.map((x,j)=>{
          const y=223+i*42-Math.round((x-200)**2*.0019);
          return diamond(x,y,widths[j],21,j===5 ? shade : (j+i)%2 ? red : ink);
        }).join('');
      }) +
      path('M94 293L97 326Q201 368 299 324L302 292Q199 333 94 293Z',ink) +
      path('M96 316Q194 359 299 317L299 328Q190 368 96 323Z',gold) +
      path('M145 344L145 287Q144 255 194 236Q249 258 247 295V346Z',ink) +
      path('M157 344V288Q161 264 194 248Q234 271 235 289V343Z',red) +
      path('M166 342V292Q166 276 194 259Q224 279 224 294V342Z',ink) +
      actor('guest',path('M172 337L187 321L189 306L183 299Q181 286 193 284Q205 284 204 298L200 304L205 312L202 312L217 337L197 331L195 337Z',paper) +
        path('M171 306L206 293L197 301L216 309L199 306L191 302Z',gold)) +
      path('M166 339H224L329 400H36Z',red) +
      cuts(6,ink,i=>`M${157-17*i} ${344+i*10}h${73+35*i}l11 7 -${90+39*i} -2Z`) +
      // Two flung-back points and a long one falling forward.
      path('M91 188Q122 150 156 141Q238 108 302 193L304 209Q215 243 92 202Z',ink) +
      actor('glide',
        path('M92 188C106 133 103 114 60 147C65 89 96 72 124 80Q159 87 178 141L217 203L122 205Z',ink) +
        path('M70 130Q84 65 132 93C169 114 152 148 192 176L141 207L99 191C120 142 113 98 70 130',red) +
        path('M81 114Q100 79 124 94C161 114 127 132 156 180Q124 158 130 126Q123 87 81 114',gold) +
        cuts(4,ink,i=>`M${104+i*4} 186q13 -38 5 -59q10 22 0 60Z`) +
        bell(62,148,1.05)) +
      actor('leap',
        path('M178 141C154 76 191 16 254 45Q214 59 234 120L263 195L178 193Z',ink) +
        path('M204 178Q120 43 238 43C188 72 224 121 237 137L263 195Z',shade) +
        path('M192 137Q140 48 235 42Q168 65 192 137Z',paper) +
        path('M196 148L188 109L199 118L214 170Z',red) + bell(249,52,.88)) +
      path('M206 155C299 77 342 109 340 158Q301 120 302 193L230 207Z',ink) +
      path('M297 195C290 131 320 121 334 144Q311 81 241 123L209 180Z',red) +
      path('M199 211Q229 104 299 112Q246 121 257 205Z',gold) +
      cuts(6,ink,i=>`M${259+i*5} 201q-9 -45 ${11+i*3} -67q-${16+i*3} 26 -6 63Z`) +
      path('M78 180Q191 219 318 178L316 208Q191 245 80 207Z',ink) +
      path('M84 188Q208 224 312 186L312 194Q209 232 84 195Z',gold) +
      cuts(8,red,i=>`M${99+i*27} ${207-Math.round((i-3.5)**2*1.13)}l6 7 -6 8 -6 -8Z`) +
      actor('fall',bell(341,159,1.15)) +
      flash('toll',path('M339 161L271 41L359 126L395 84L373 156L415 200L359 190L339 289L317 188L251 196Z',red) + star(340,161,69,paper,.3,7));
    return { art, motion: {
      glide:[139,188,still,pose(.24,'rotate(-10deg)'),pose(.47,'rotate(22deg)'),pose(.69,'rotate(-8deg)'),still],
      leap:[198,187,still,pose(.2,'scaleY(.78)'),pose(.32,'scaleY(1.09)'),pose(.46,'rotate(14deg) scaleY(1.14)'),pose(.66,'scaleY(.86)'),still],
      fall:[341,159,{ ...still, opacity:1 },pose(.22,'translateY(-19px)',1),pose(.4,'translateY(3px) scale(1.35)',1),pose(.64,'translateY(118px) scale(.34)',0),pose(.75,'translateY(-15px)',0),{...still,opacity:1}],
      guest:[194,337,still,pose(.37,'none'),pose(.58,'scaleY(.02)'),pose(.76,'scaleY(.02)'),still],
      toll:[340,161,dark,pose(.24,'scale(.05)',0),pose(.409,'scale(1.08)',1),pose(.61,'scale(1.52)',0),dark]
    }};
  },

  // The last voice in the horn. It leaves as a single breath.
  voice(p) {
    const { ink, sky, mid, paper, gold, red, night } = p;
    const profile = (skin,hair) => path('M130 129C108 134 101 148 106 163L103 173L89 184L102 187L100 194L91 199L104 200L99 207L105 213Q103 229 124 223Q139 231 138 256L152 247L150 259L173 239L187 242Q171 227 162 195L180 159Z',skin) +
      path('M108 172L118 156L143 153L123 161ZM107 174Q117 181 137 162Q126 180 107 174M100 198Q110 194 122 199L113 202L120 204Q109 206 104 202ZM124 222L159 205L133 232Z',ink) +
      path('M117 153Q144 90 180 151L185 217Q158 193 160 164L144 184L154 152Z',hair) +
      path('M121 145Q149 103 175 146Q151 126 121 145ZM161 152L171 158L176 191Z',ink);
    const horn = path('M260 222Q207 209 156 104L36 147L137 294Q173 244 273 243L282 225Z',ink) +
      path('M258 227Q203 206 168 133L151 267Q182 243 258 238Z',gold) +
      path('M175 149Q200 213 246 224L199 220L180 208L209 231L168 241Z',red) +
      path('M268 216L278 218L272 250L259 249ZM247 218L255 219L251 246L242 247Z',gold) +
      turn(-23,119,190,
        oval(119,190,80,120,ink) + oval(116,188,77,115,gold) +
        oval(118,188,69,107,red) + oval(117,188,63,101,ink) +
        path('M54 204Q48 107 116 87Q80 116 75 158L84 144L64 225Z',mid) +
        path('M45 161Q49 110 86 88Q68 105 61 129ZM65 266Q88 300 124 298Q84 290 65 266Z',paper) +
        cuts(7,gold,i=>`M${84+i*5} ${257+i*3}l${8+i} -28 -${5+i} 31Z`)) +
      profile(paper,mid) + path('M155 105Q218 157 190 245L179 259Q209 175 155 105', gold);
    const art = rect(0,0,400,400,sky) +
      path('M0 17Q87 91 242 50Q315 24 400 38V0H0ZM0 43Q69 80 141 72Q83 82 0 54Z',mid) +
      path('M0 0Q90 63 229 43Q149 64 66 42ZM400 12Q340 9 249 43L400 26Z',ink) +
      star(171,58,15,paper,.16) + star(78,29,8,gold) + star(362,81,10,night ? gold : paper,.17) +
      path('M0 195L146 258L218 200L292 237L400 125V400H0Z',night ? mid : paper) +
      path('M0 264L76 252L204 285L270 269L400 191V400H0Z',mid) +
      path('M0 282L73 263L197 293L310 277L419 213L344 273L208 322L0 341Z',night ? ink : gold) +
      cypress(359,337,1.37,ink,gold) + cypress(379,345,.99,ink,gold) + cypress(336,320,.71,ink,mid) +
      path('M0 400V358L97 335L139 308L332 296L400 342V400Z',ink) +
      path('M18 389L101 355L126 356L164 323L260 327L181 341L190 346L111 371ZM289 329L340 314L362 359L329 333Z',mid) +
      // A conical listening room with an eccentric roof.
      path('M214 144L305 121L310 194L303 196Q312 271 352 315L276 345L196 317L233 193L221 195Z',ink) +
      path('M217 149L274 149L300 332L208 317L235 192L224 193Z',paper) +
      path('M220 153L273 135L281 171L234 190ZM277 188Q296 277 321 326L276 337L264 196Z',mid) +
      path('M210 191L318 169L317 183L215 201Z',ink) + line('M214 193L285 180',gold,3) +
      arch(249,181,6,20,ink) + arch(272,175,5,17,ink) + arch(295,170,5,19,gold) +
      arch(270,331,15,61,ink) + arch(267,327,8,48,red) +
      path('M311 288L298 247L308 259ZM292 214L299 212L303 234L296 232Z',gold) +
      actor('cap',
        path('M164 157Q236 128 230 95Q238 45 326 49L303 57Q274 68 288 92Q303 120 346 120Q271 171 164 157Z',ink) +
        path('M196 148Q234 131 236 97Q238 60 305 53Q249 71 260 102L290 131Z',mid) +
        path('M218 128L237 98L255 73L241 110ZM217 136Q275 135 307 112L319 117Q286 141 217 143Z',gold) +
        star(270,106,12,paper,.27,5) + star(324,49,16,gold,.31,6) + disc(324,49,4,paper)) +
      actor('listen',horn) +
      path('M0 165Q41 204 91 198Q46 216 0 178ZM0 211Q29 224 67 209Q23 232 0 224Z',night ? paper : red) +
      flash('echo',profile(gold,ink)) +
      flash('breath', path('M93 197L-12 154L37 191L-9 182V240L29 212L3 247Z',gold) +
        path('M92 198L-14 177L35 204L-20 224Z',paper) + star(53,201,24,paper));
    return { art, motion: {
      listen:[264,233,still,pose(.21,'rotate(7deg) scale(.81)'),pose(.43,'rotate(-3deg) scale(.93)'),pose(.6,'scale(.97)'),still],
      cap:[249,137,still,pose(.2,'rotate(-8deg)'),pose(.44,'translate(10px, -19px) rotate(14deg)'),pose(.73,'rotate(-4deg)'),still],
      echo:[110,199,dark,pose(.24,'translateX(15px)',0),pose(.46,'translate(-76px, -22px) scale(1.15)',1),pose(.75,'translateX(-178px) scale(1.62)',0),dark],
      breath:[93,198,dark,pose(.19,'scaleX(.14)',0),pose(.38,'translateX(-39px) scale(1,2)',1),pose(.66,'translateX(-118px) scale(1.2)',0),dark]
    }};
  },

  // A pair makes the roof. The tide comes in underneath.
  balatro(p) {
    const { ink, sky, mid, red, paper, gold, night } = p;
    const left = path('M-52 81L-2 -3L42 -18L-8 67Z',ink) +
      path('M-47 81L-1 4L4 7L-37 76Z',paper) +
      path('M-29 70L1 21L4 30L-15 65Z',mid) +
      path('M-1 43L-3 56L-11 57Z',gold) +
      path('M-1 2L40 -14L35 -5L7 6L-7 21Z',night ? gold : red);
    const right = (suit,face) =>
      path('M-4 -3L40 -17L94 67L47 84Z',ink) +
      path('M1 0L39 -13L88 66L50 79Z',face) +
      path('M41 3L76 62L54 71L66 62Z',suit) +
      group(diamond(0,0,11,21,suit) + diamond(0,0,4,8,face) +
        diamond(-11,-27,3,6,suit) + diamond(11,27,3,6,suit),
        'transform="matrix(1 -.32 .59 .93 44 33)"');
    const vault = (x,y,suit,face) => place(x,y,left + right(suit,face));
    const shelf = (x,y,w) => place(x,y,
      path(`M-6 0L35 -15H${w+38}L${w} 2V7H-6Z`,ink) +
      path(`M-5 -2H${w}L${w+38} -15H${w+43}L${w} 1H-5Z`,gold));
    const art = rect(0,0,400,400,sky) +
      disc(112,147,73,night ? paper : red) +
      path('M0 139L105 138L0 148M0 152L150 149L0 156M0 166L145 161L0 178M0 180L169 174L0 201M0 203L160 187L183 240L0 243',sky) +
      line('M11 180Q55 29 205 55T388 196',night ? gold : ink,1.5) +
      star(258,71,12,night ? paper : ink,.28) + star(316,44,7,night ? red : paper) +
      swift(296,116,.85,night ? paper : ink) + swift(324,100,.55,night ? gold : ink) +
      path('M0 213L104 250L164 226L243 237L327 193L400 173V318H0Z',mid) +
      path('M0 231L55 251H125L95 255L0 248M400 204L309 232L370 226L295 251L400 232Z',ink) +
      rect(0,263,400,137,ink) +
      path('M0 263H400V270H0ZM0 283L147 275L44 287L88 295L0 290M400 281L316 299L400 292Z',night ? gold : paper) +
      path('M0 328L67 299L222 293L368 301L400 317V400H0Z',ink) +
      vault(278,240,red,paper) + vault(180,240,ink,gold) + vault(82,240,red,paper) +
      shelf(72,235,215) + vault(229,156,ink,paper) + vault(131,156,red,paper) +
      shelf(120,151,119) +
      actor('west',place(180,72,left)) + actor('east',place(180,72,right(red,paper))) +
      flash('fold',star(199,122,75,gold,.47,8) + diamond(199,119,32,58,red) +
        diamond(199,119,15,38,ink) + star(199,118,20,paper)) +
      path('M0 342L57 321H339L400 327L328 338L292 378L238 399H95L80 356Z',ink) +
      path('M0 319L45 313L32 323H345L303 330L375 338L264 332L206 354L214 344L76 334L167 332L22 327Z',mid) +
      // The tiny open doors underneath give the cards the scale of a harbour.
      arch(89,320,8,23,gold) + arch(186,320,9,27,paper) + arch(282,320,8,23,gold) +
      path('M0 359Q26 331 60 347L83 363Q48 347 27 371L52 366L94 390L27 381L0 400ZM400 329L330 362L359 337L238 381L310 364L284 390L400 370Z',mid) +
      path('M0 353Q35 323 65 348Q28 335 0 368ZM400 333L312 363L400 323ZM371 360L311 382L345 367Z',paper) +
      cuts(7,mid,i=>`M${98+13*i} 347l7 3 -3 ${30+i*3}Z`) +
      path('M0 382Q33 345 66 372Q47 357 32 372Q12 381 9 393M229 370Q306 331 340 336Q319 330 289 338Z',paper) +
      cuts(4,paper,i=>`M${19+i*9} ${332-i*5}q-3 -5 ${2+i} -7l3 6Z`);
    return { art, motion: {
      west:[131,151,still,pose(.19,'rotate(5deg)'),pose(.45,'translate(-10px,-4px) rotate(-65deg)'),pose(.67,'translate(-41px,7px) rotate(-82deg)'),still],
      east:[229,151,still,pose(.19,'rotate(-5deg)'),pose(.45,'translate(26px,-23px) rotate(53deg)'),pose(.67,'translate(38px,-13px) rotate(70deg)'),still],
      fold:[199,119,dark,pose(.18,'scale(.1)',0),pose(.43,'scale(1)',1),pose(.62,'scale(.93)',1),pose(.8,'scale(.03)',0),dark]
    }};
  },

  // The crane is setting the fourth course. Each stone is a workbook.
  founders(p) {
    const { ink, mid, red, sky, gold, paper, night } = p;
    const book = (x,y,w,cover) => place(x,y,
      path(`M0 0L18 -8H${w+16}V6L${w} 15H0Q-9 6 0 0`,ink) +
      path(`M0 1H${w}V13H0Q-6 6 0 1`,cover) +
      path(`M${w+1} 3l13 -7v8l-13 7ZM6 2H9V12H6Z`,paper) +
      path(`M14 5H${w-9}L16 7Z`,ink));
    const load = line('M131 151L172 106L216 153', ink, 4) +
      disc(172,106,9,ink) + disc(172,106,4,gold) +
      book(125,164,78,red) + book(132,150,68,paper) + book(125,136,76,mid) + book(137,122,60,red) +
      path('M145 119L149 113V179H144ZM188 122L197 114V179H190Z',ink) +
      path('M111 177H232L218 185H121Z',ink);
    const floor = path('M16 247H260L339 225H118Z',night ? paper : gold) +
      path('M30 245L86 231L205 226L154 237L222 242L124 244L145 236L86 235Z',mid) +
      path('M16 247H259L343 224L344 239L259 263H16Z',ink) +
      path('M30 264H56V330H30ZM99 264H122V330H99ZM167 264H187V330H167ZM228 264H250V330H228ZM277 256L300 249V315L276 321ZM315 246L331 241V300L315 308Z',ink) +
      cuts(4, night ? gold : paper, i=>`M${[31,100,168,229][i]} 264h11l-3 52 -7 8Z`) +
      path('M25 255H230L26 260ZM281 267L293 261V304L280 311Z',red) +
      path('M0 323H255L400 279V400H0Z',ink) +
      path('M0 328H245L230 335H0ZM260 333L400 291V315L265 361Z',red) +
      repeat(5,i=>arch(26+i*47,397,12,50,i===3 ? gold : mid)) +
      cuts(5,ink,i=>`M${20+i*47} 398v-38q0 -15 14 -14v53Z`);
    const art = rect(0,0,400,400,sky) +
      disc(171,194,112,night ? gold : paper) + ring(171,194,119,night ? gold : paper,1.6) +
      path('M0 199L100 190L71 194L126 197L0 212M0 216L136 213L0 226M400 206L195 203L386 190Z',sky) +
      path('M0 173L77 215L113 229L202 249L400 135V400H0Z',mid) +
      path('M0 209L91 242L111 262L400 162V400H0Z',night ? mid : gold) +
      path('M0 158L18 179V220H53V258L78 274V322L0 335ZM341 232V215H363V188L400 174V332H329Z',ink) +
      path('M23 282L78 266L114 294L256 260L334 224L366 239L374 260L328 293L272 314L136 321L68 312Z',night ? red : mid) +
      path('M49 274L64 272L123 292L237 269L160 300L93 303ZM247 293L309 260L313 274L278 285Z',night ? gold : red) +
      cuts(6,ink,i=>`M${60+i*31} 324l-10 -${39-i*2} 14 12 7 21 11 -17 5 -7 -7 33Z`) +
      star(124,58,9,night ? gold : paper,.17) + swift(87,145,.77,night ? paper : ink) + swift(111,131,.49,ink) +
      // Open truss. The cross-braces get heavier as they come towards us.
      path('M269 267L279 61L304 51L326 266L311 270L298 70L287 72L282 266Z',ink) +
      path('M296 242L295 63L300 59L317 266Z',red) +
      cuts(8, ink, i=>`M${285-i} ${73+i*22}l${19+i} 19v6l-${19+i} -15v-7l${18+i} -10v4l-${13+i} 10Z`) +
      line('M24 100L289 18L374 44M122 84L289 18V60M252 66L289 18L330 49',night ? gold : ink,2.6) +
      path('M280 63L289 12L299 55Z',night ? red : ink) +
      path('M14 96L379 36L381 63L19 116Z',ink) +
      path('M17 97L377 38L378 43L25 100ZM22 109L370 54L372 59L24 113Z',red) +
      cuts(14,gold,i=>`M${24+i*25} ${101-i*4}l11 7 9 -10 -9 6Z`) +
      path('M253 80L305 73L316 109L292 116L256 112ZM334 67L376 60L381 98L338 105Z',ink) +
      path('M259 84L281 81V102L263 104ZM340 70L345 69L350 100L344 99Z',gold) +
      path('M260 87L272 83L263 102ZM349 68L373 65L375 87L356 74Z',paper) +
      actor('steel',line('M168 89V109M176 85V109',ink,3)) +
      actor('stone',load) +
      // Uprights waiting for their capitals.
      path('M51 244L46 166L63 169L70 243ZM73 237L70 212L85 217V237ZM240 240V195H252V238Z',ink) +
      line('M48 181V145M56 181V151M242 205V176M248 201V185',ink,2) +
      actor('deck',floor +
        path('M76 240L87 221L84 211L81 207L81 202L85 196L93 199L94 205L91 209L101 214L109 206L110 214L103 221L94 218L101 240H94L90 228L82 240Z',ink) +
        path('M79 205L83 196L92 195L97 202ZM86 211L91 210L79 224L67 226Z',red)) +
      flash('dust',path('M123 251L36 214L107 226L69 159L137 220L188 210L274 156L225 226L320 204L239 258L270 295L158 256L83 287Z',gold) +
        path('M148 242L56 195L149 221L180 201L202 225L300 210L217 243L184 272Z',paper) +
        diamond(112,188,9,16,ink) + diamond(261,180,5,9,red) + star(82,230,18,paper)) +
      path('M0 314L84 353L143 363L271 400H0ZM400 330L291 380L256 400H400Z',mid) +
      path('M0 339L75 367L63 355L181 397H0ZM400 349L285 395L349 384L327 400H400Z',ink);
    return { art, motion: {
      steel:[172,88,still,pose(.18,'scaleY(.62)'),pose(.42,'scaleY(4.2)'),pose(.52,'scaleY(4.2)'),pose(.82,'scaleY(.88)'),still],
      stone:[172,106,still,pose(.18,'translateY(-7px)'),pose(.42,'translateY(60px)'),pose(.52,'translateY(60px)'),pose(.82,'translateY(-3px)'),still],
      deck:[161,326,still,pose(.38,'none'),pose(.46,'scaleY(.87) skewX(-5deg)'),pose(.55,'scaleY(1.05)'),still],
      dust:[171,239,dark,pose(.39,'scale(.08)',0),pose(.46,'scale(1)',1),pose(.7,'translateY(-30px) scale(1.5)',.4),pose(.84,'translateY(-58px) scale(1.7)',0),dark]
    }};
  },

  // A hearth behind the eyes, a garden at the door.
  buddy(p) {
    const { ink, mid, sky, paper, red, gold, night } = p;
    const pupil = path('M-36 -12Q-5 -22 25 7L35 12Q-22 34 -36 -12Z',gold) +
      path('M-27 -10Q-4 -12 16 5L-8 1Z',paper) +
      path('M-3 -13Q8 1 0 17Q-12 4 -3 -13',ink) + disc(2,-5,2,paper);
    const eyes = group(pupil,'transform="translate(131 188)"') +
      group(pupil,'transform="translate(238 188) scale(-1 1)"');
    const standard = path('M1 -128V0H-4L-3 -128Z',ink) +
      path('M-2 -128V-2L1 -3V-128Z',gold) +
      path('M-1 -119Q-21 -141 -52 -129T-109 -153L-87 -97L-107 -89Q-85 -58 -51 -69T0 -57Z',ink) +
      path('M-2 -114Q-23 -135 -57 -124Q-76 -117 -102 -141L-79 -96L-99 -87Q-76 -65 -54 -73Q-17 -85 -2 -63Z',red) +
      path('M-5 -101Q-25 -117 -49 -112Q-76 -107 -94 -126Q-78 -102 -51 -105Q-25 -111 -5 -99ZM-5 -70Q-26 -90 -55 -80Q-79 -76 -94 -86Q-79 -69 -53 -75Q-26 -85 -5 -70Z',gold) +
      star(-37,-98,18,paper,.36,6) + diamond(0,-131,8,17,gold) + diamond(0,-133,4,11,paper);
    const laurel = path('M0 0Q-73 -9 -88 -110Q-60 -26 0 0ZM-82 -61Q-121 -69 -122 -106Q-87 -92 -82 -61ZM-67 -41Q-82 -95 -52 -118Q-45 -77 -67 -41ZM-57 -28Q-96 -18 -113 -62Q-70 -58 -57 -28ZM-33 -15Q-58 -53 -32 -85Q-13 -55 -33 -15ZM-15 -7Q-42 14 -76 -10Q-54 -27 -15 -7Z', gold) +
      path('M-116 -99L-89 -69L-104 -80ZM-57 -103L-66 -56L-68 -81ZM-43 -11L-23 -8L-62 -8ZM-35 -71L-30 -39L-36 -29Z',paper);
    const art = rect(0,0,400,400,sky) +
      path('M0 212L92 147L240 226L312 178L400 122V400H0Z',mid) +
      path('M300 199L334 165L358 157L400 115L400 132L370 146L354 162L343 159Z',paper) +
      // Smoke leans towards the copper star above the house.
      path('M154 119L148 68H143V54H174V68H170L179 122Z',ink) +
      path('M147 56H173V60H147ZM151 69H157L159 92Z',red) +
      path('M156 53C152 28 232 49 179 0H223C254 49 183 25 165 53C175 26 211 39 200 14Q199 29 177 32Q151 36 156 53',night ? paper : mid) +
      star(218,67,16,night ? gold : paper,.23,6) + star(250,37,6,paper) +
      cypress(30,302,1.76,ink,mid) + cypress(53,321,1.3,ink,gold) +
      actor('tail',path('M227 311C416 360 306 172 365 144C327 145 317 176 320 222C324 278 293 285 258 266Z',ink) +
        path('M333 218Q301 123 375 123Q333 155 344 193Z',paper) +
        path('M326 183Q322 153 351 140Q333 152 326 183M264 298Q344 312 337 227Q353 320 264 298Z',mid)) +
      // The ears are the two outer gables.
      path('M74 180L69 45Q122 65 148 100Q182 91 219 99Q248 67 309 46L293 174Q321 227 296 299Q191 340 78 299Q47 234 74 180',ink) +
      path('M75 54L132 103L86 152ZM240 105Q263 78 303 53L279 151Z',red) +
      path('M86 76L127 113L101 133ZM251 110L293 69L277 135Z',ink) +
      cuts(5,gold,i=>`M${82+5*i} ${77+5*i}l${5+i} 54 -4 -10ZM${294-6*i} ${83+4*i}l-9 48 -2 -10Z`) +
      path('M64 256C41 154 91 106 151 96C226 73 313 112 305 229Q291 150 214 147L183 210Q148 138 100 160Q66 178 64 256Z',mid) +
      path('M68 200Q68 102 184 95Q108 107 88 169L151 123Q120 156 98 164Q75 175 68 200ZM186 183L170 130L181 137L188 102L200 145Z',gold) +
      path('M190 165L217 112L215 131L263 124Q240 121 226 99Q288 118 304 170Q247 126 190 165Z',ink) +
      cuts(7,ink,i=>`M${99+i*9} ${160-i*3}l${13-i} -18 -${8-i} 18Z`) +
      path('M85 168Q148 147 178 209Q99 229 85 168M283 168Q222 149 194 209Q270 233 283 168',ink) +
      actor('eyes',eyes) +
      path('M87 204Q119 229 158 213Q128 231 87 204ZM270 205Q249 227 211 215Q242 232 270 205ZM154 226L126 244L43 254ZM218 226L259 244L327 247Z',mid) +
      path('M79 298Q115 230 184 226Q247 225 293 304Z',mid) +
      path('M110 300L157 254L133 291ZM228 255L272 296L252 294Z',gold) +
      arch(184,319,40,79,ink) + arch(184,316,28,70,red) + arch(184,313,21,60,paper) +
      diamond(184,226,25,15,ink) + star(184,223,13,gold) +
      path('M0 294L75 283L153 305H218L362 281L400 312V400H0Z',ink) +
      path('M152 303L216 303L305 401H6L102 352L86 350Z',paper) +
      cuts(7,ink,i=>`M${147-i*16} ${311+i*13}h${80+i*29}l7 7 -${100+i*30} -2Z`) +
      path('M0 400V304L71 325L49 334L97 350ZM400 316L360 327L375 341L248 372L338 366L299 400H400Z',mid) +
      flash('salute',path('M184 288L64 260L144 266L87 223L167 264L138 211L181 256L217 203L198 263L272 211L227 265L322 248L209 292Z',gold) +
        star(184,266,53,paper,.33,8) + star(184,266,27,red,.49,8)) +
      flash('leftFlag',place(119,360,standard,.91)) +
      flash('rightFlag',group(standard,'transform="translate(252 360) scale(-.91 .91)"')) +
      flash('warm',star(184,277,109,paper,.22,7) + star(184,277,53,gold,.45,6)) +
      flash('garden',place(180,320,laurel,1.29) + group(laurel,'transform="translate(188 320) scale(-1.29 1.29)"'));
    // The parade unfurls from the sill. Healing grows from the roots instead.
    const hoist = (x,side,delay) => [x,360,dark,
      pose(.11+delay,`translateY(48px) rotate(${side*26}deg) scale(.25)`,0),
      pose(.34+delay,`translateY(-12px) rotate(${-side*6}deg) scale(1.04)`,1),
      pose(.48+delay,`rotate(${side*8}deg)`,1),
      pose(.66+delay,`translateY(-15px) rotate(${-side*4}deg)`,1),
      pose(.92+delay,`translateY(43px) rotate(${side*16}deg) scale(.4)`,0),dark];
    const motion = {
      eyes:[184,190,still,pose(.16,'scaleY(.44)'),pose(.35,'scale(1.16,1.53)'),pose(.54,'scaleY(.07)'),pose(.67,'scaleY(1.3)'),still],
      tail:[274,291,still,pose(.16,'rotate(-12deg)'),pose(.37,'rotate(8deg) scaleY(1.26)'),pose(.51,'rotate(-16deg)'),pose(.72,'rotate(8deg)'),still],
      salute:[184,283,dark,pose(.25,'scale(.15)',0),pose(.45,'scale(1.17)',1),pose(.63,'scale(.79)',.81),pose(.81,'translateY(-48px) scale(1.2)',0),dark],
      leftFlag:hoist(119,1,0),rightFlag:hoist(252,-1,.055)
    };
    const alternate = {
      eyes:[184,190,still,pose(.18,'scaleY(.06)'),pose(.42,'scale(1.12,1.62)'),pose(.7,'scaleY(.84)'),still],
      tail:[274,291,still,pose(.22,'rotate(10deg)'),pose(.47,'rotate(-17deg) scaleY(1.14)'),pose(.72,'rotate(5deg)'),still],
      warm:[184,277,dark,pose(.22,'scale(.2)',0),pose(.46,'scale(.94)',1),pose(.74,'translateY(-47px) scale(.47)',.5),dark],
      garden:[184,320,dark,pose(.1,'scale(.12)',0),pose(.46,'scale(1.08)',1),pose(.69,'scale(.94)',1),pose(.92,'translateY(-22px) scale(1.03)',0),dark]
    };
    return { art, motion, alternate };
  },

  // Two strangers meet over the water. Three shadows come away.
  co(p) {
    const { ink, sky, mid, gold, paper, red, night } = p;
    const person = (coat,trim) => path('M-18 -7L-7 -30L-4 -35L-9 -41L-7 -49Q3 -56 7 -44L10 -40L6 -39L5 -34L10 -20L18 -24L19 -19L7 -12L2 -18L8 -7L6 -4L10 1L2 2L-2 -6L-9 2L-14 2L-11 -6Z',coat) +
      path('M-6 -33Q-14 -34 -27 -22L-42 -21Q-28 -14 -16 -24L-3 -29L6 -32L-2 -35Z',trim);
    const art = rect(0,0,400,400,sky) +
      path('M198 0H400V215H202L207 169Z',night ? mid : paper) +
      disc(202,115,67,night ? paper : gold) +
      path('M203 48V182A67 67 0 0 0 203 48Z',night ? gold : red) +
      path('M203 48V182C233 140 228 89 203 48Z',night ? paper : gold) +
      ring(202,115,78,night ? gold : ink,2.2,'stroke-dasharray="1 7"') +
      path('M0 149L84 126L201 229L348 124L400 162V400H0Z',night ? paper : sky) +
      path('M0 196L84 168L153 211L201 232L325 173L400 163V400H0Z',night ? gold : mid) +
      path('M138 165L174 185L200 173L245 184L260 160V220H138Z',night ? paper : gold) +
      rect(0,231,400,169,mid) +
      path('M152 234L267 233L236 243L278 246L212 256L254 262L179 265L222 273L162 279L149 267L177 253L138 252Z',night ? gold : paper) +
      // The conical roof above the west bank.
      path('M46 316L54 139L37 131L94 43L155 132L139 142V297Z',ink) +
      path('M43 125L94 47L115 126ZM55 146L96 144L108 294L39 315Z',red) +
      path('M45 127L96 53L74 126ZM53 141L89 142L75 282L54 274ZM106 142L126 142L107 152Z',paper) +
      path('M41 132Q98 123 152 133L146 140Q104 132 45 139Z',gold) +
      path('M94 48V30L146 42L116 42L127 50Z',red) + disc(95,49,6,ink) +
      arch(81,217,10,53,ink) + arch(114,203,6,39,gold) + arch(79,292,15,50,ink) +
      cuts(5, gold, i=>`M${112+i*6} 123l-${11+i*4} -${53-i*6} ${14+i*4} ${53-i*6}Z`) +
      // A domed roof on the east bank catches the sea light.
      path('M261 312L260 163H246C248 126 277 121 304 91C324 121 360 118 361 164H347L361 323Z',ink) +
      path('M266 165H338L347 315L284 309L287 194L265 172ZM251 155Q252 133 305 99Q332 129 327 156Z',mid) +
      path('M271 158Q276 129 304 104Q291 124 287 157ZM287 174H319L310 290L286 299Z',paper) +
      cuts(5, mid, i=>`M${328+i*5} 155q-8 -${38-i*4} -${17+i*4} -${43-i*3}q${14+i*4} 11 ${20+i*4} ${43-i*3}Z`) +
      path('M253 158H357V165H253ZM298 108V68L304 60L308 72L305 103Z',gold) +
      path('M302 69L254 71L273 78L259 83L302 81Z',ink) + disc(303,97,7,red) +
      arch(301,219,8,34,ink) + arch(329,216,6,31,ink) + arch(305,282,12,45,ink) +
      path('M0 193L80 229L85 306L161 319L171 400H0ZM400 197L337 269L270 305L229 400H400Z',ink) +
      cypress(42,279,1.25,ink,mid) + cypress(378,289,1.44,ink,mid) +
      // Single span with its reflection fractured into sweeping bands.
      path('M0 297Q202 128 400 294L375 326L286 312Q280 243 200 241Q123 243 111 315L0 338Z',ink) +
      path('M22 279Q200 139 380 279L377 286Q203 157 17 293Z',paper) +
      path('M54 273Q206 180 360 282Q211 191 54 281ZM119 304Q128 235 202 236Q274 234 280 299Q242 206 134 282Z',red) +
      path('M0 336L92 316L117 323L220 323L116 332L125 338L211 340L150 349L168 355L29 361L109 366L0 382ZM400 356L253 354L278 343L223 340L280 333L269 323L400 310Z',mid) +
      path('M137 377L255 363L231 373L322 376L166 392L209 382M159 295L231 290L208 298L248 301L138 307L186 300Z',gold) +
      cuts(6,ink,i=>`M${86+i*8} ${321+i*7}l${-61-i*5} ${13-i} 47 -4ZM${320-i*7} ${320+i*8}l${83+i*6} -14 -47 14Z`) +
      path('M155 340L183 336L174 315L226 308L200 317L220 326L191 332L216 338L177 355L196 341Z',night ? paper : gold) +
      star(195,314,10,paper,.18) +
      actor('here',place(165,215,person(ink,red),1.32)) +
      actor('there',group(person(ink,paper),'transform="translate(235 215) scale(-1.32 1.32)"')) +
      star(200,185,13,red,.24) + star(200,185,6,paper) +
      flash('other',star(200,113,42,night ? gold : paper,.28,6) + place(201,209,person(red,ink),1.34)) +
      flash('circle',ring(201,147,73,gold,8,'stroke-dasharray="1 13"') + ring(201,147,82,paper,2) +
        star(120,155,18,paper) + star(272,118,22,paper));
    return { art, motion: {
      here:[165,215,still,pose(.28,'translate(14px, -3px)'),pose(.49,'translate(22px, -4px)'),pose(.71,'translate(10px, -2px)'),still],
      there:[235,215,still,pose(.28,'translate(-14px, -3px)'),pose(.49,'translate(-22px, -4px)'),pose(.71,'translate(-10px, -2px)'),still],
      other:[201,211,dark,pose(.23,'scaleY(.04)',0),pose(.45,'scale(1.13)',1),pose(.69,'translateY(-36px) scale(1.22)',1),pose(.91,'translateY(-106px)',0),dark],
      circle:[201,147,dark,pose(.25,'scale(.12) rotate(-90deg)',0),pose(.46,'scale(1) rotate(0deg)',1),pose(.79,'scale(1.74) rotate(76deg)',0),dark]
    }};
  },

  // Four lives in Vantage. Under the road is the bell two of them dreamt up.
  clones(p) {
    const { ink, mid, sky, red, paper, gold, night } = p;
    const houses = [[65,172,.61],[128,201,.77],[207,241,.95],[307,290,1.16]];
    const lights = [
      arch(-21,-63,6,27,ink) + arch(-1,-63,6,27,ink),
      disc(-10,-76,14,ink) + star(-10,-76,10,gold,.42,6),
      arch(-10,-62,16,32,ink) + path('M-13 -93H-10V-60H-13ZM-27 -77H6V-73H-27Z',red),
      arch(-21,-65,6,26,ink) + arch(-2,-65,6,26,ink) + disc(-12,-116,7,paper) + disc(-12,-116,4,ink)
    ];
    const house = (x,y,k,i) => place(x,y,
      path('M-43 0V-107L-12 -148L22 -151L47 -118V-5L27 3Z',ink) +
      path('M-40 0V-106L-12 -139L20 -101V0Z',i===2 ? gold : paper) +
      path('M-39 -102L-11 -135L20 -98V-86L-10 -119ZM-39 -53H20L-39 -46Z',mid) +
      path('M-51 -99L-13 -154L23 -158L55 -114L22 -100L-13 -143L-44 -98Z',ink) +
      path('M-12 -152L22 -155L53 -116L23 -109Z',red) +
      cuts(4, ink, n=>`M${n*7-7} -151l33 37 -7 -4Z`) +
      path('M25 -131V-159L38 -161V-118Z',ink) + path('M25 -157L32 -158V-123L25 -132Z',i===2 ? red : paper) +
      arch(-19,1,10,37,ink) + arch(5,-17,5,19,ink) + lights[i] +
      path('M26 -88L34 -92V-69L26 -66ZM38 -94L43 -96V-74L38 -72Z',gold) +
      path('M24 -48L45 -58L24 -53ZM24 -43L41 -51L24 -46Z',mid) +
      (i===0 ? line('M-11 -151V-211',ink,4) + path('M-12 -211Q14 -199 57 -211L35 -193L55 -185Q11 -174 -12 -187Z',night ? red : ink) : ''),k);
    const art = rect(0,0,400,400,sky) +
      path('M0 0H400V105Q286 45 132 53Q46 57 0 113Z',mid) +
      path('M0 0H400V54Q289 6 111 41Q203 10 299 22Q181 1 0 42Z',ink) +
      line('M0 102Q142 -12 421 107',night ? gold : paper,1.7) +
      repeat(4,i => {
        const x = 129+i*59,y = [49,47,52,63][i];
        return disc(x,y,14,gold) + (i ? disc(x+14-i*4,y-2,7+i*2,ink) : star(x,y,8,paper));
      }) +
      swift(361,105,.72,night ? paper : ink) + swift(380,91,.42,night ? paper : ink) +
      path('M0 139L112 155L179 111L281 171L400 126V400H0Z',night ? mid : red) +
      path('M0 146L52 127L178 182L335 213L400 166V400H0Z',ink) +
      path('M0 218L74 200L213 243L333 256L400 221V400H0Z',mid) +
      path('M0 158H39V172H97V201H170V241H261V290H378V318L400 330V400H0Z',ink) +
      path('M0 168H95V197H168V237H259V286H375L393 317H283L219 273L137 240L71 211L0 188Z',mid) +
      path('M0 169H93V179H0ZM96 200H165V211H96ZM168 239H259V249H168ZM261 287H368L376 302H261Z',gold) +
      actor('twins',house(...houses[0],0) + house(...houses[1],1)) +
      actor('third',house(...houses[2],2)) + actor('fourth',house(...houses[3],3)) +
      path('M0 187H89V213H151V252H234V301H340L400 351V400H0Z',ink) +
      path('M0 197H79L58 205H0ZM76 216H149L121 226H96ZM139 255H231L205 265H179ZM229 303H341L324 312H278Z',red) +
      cuts(7,mid,i=>`M${81+i*8} ${229+i*2}l-24 ${22+i*3} 8 -2Z M${178+i*9} 272l-11 ${10+i*2} 5 -2Z`) +
      // The flooded rock below the last step.
      path('M0 245L71 270L25 267L151 295L93 299L157 323L96 321L166 338L35 355L189 375L320 337L400 342V400H0Z',mid) +
      path('M0 266L100 286L34 282ZM0 292L115 314L0 299ZM0 332L78 338L0 341M400 372L204 393L316 372L225 377L400 357Z',ink) +
      path('M0 312L58 318L0 316ZM0 349L121 358L98 361ZM182 371L324 338L267 358L400 350L221 375Z',paper) +
      actor('bell',turn(14,175,329,
        ring(175,301,8,gold,4) + disc(175,350,9,gold) +
        path('M135 345C156 334 142 306 175 306C204 306 192 332 218 345Q176 352 135 345Z',gold) +
        path('M175 308Q166 316 162 337L147 341Q155 334 156 320Z',paper) +
        path('M176 341L195 336L181 314L184 335Z',red) +
        oval(176,346,39,4,ink))) +
      path('M32 354L182 348L151 355L211 359L86 364ZM168 370L268 347L217 367Z',ink) +
      flash('chime',oval(175,344,128,27,'none',`stroke="${gold}" stroke-width="6"`) +
        path('M174 325L58 155L183 288L133 171L196 275L216 182L210 291L303 243L218 324L340 330L179 349L64 318Z',gold) +
        star(176,313,75,paper,.31,8));
    const lift = ([x,y],i) => [x,y,still, pose(.1+i*.062,'translateY(4px)'), pose(.36+i*.05,`translateY(-${21+i*10}px)`), pose(.5+i*.05,'translateY(3px)'), still];
    return { art, motion: {
      twins:lift(houses[1],1), third:lift(houses[2],2), fourth:lift(houses[3],3),
      bell:[175,300,still,pose(.25,'rotate(28deg)'),pose(.47,'translateY(-31px) rotate(-58deg)'),pose(.76,'rotate(22deg)'),still],
      chime:[175,330,dark,pose(.34,'scale(.1)',0),pose(.46,'scale(1)',1),pose(.65,'scale(1.3)',.72),pose(.84,'scale(1.62)',0),dark]
    }};
  }
};
