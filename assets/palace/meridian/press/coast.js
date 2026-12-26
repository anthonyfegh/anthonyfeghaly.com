// Between the headlands. All coordinates, including the pivots for the moving
// parts, are on the same 400-unit plate.
import { actor, disc, group, line, oval, path, rect, repeat, ring, star } from './brush.js';

const turn = (angle, x, y) => `transform="rotate(${angle} ${x} ${y})"`;
const at = (x, y, s, body) => group(body, `transform="translate(${x} ${y}) scale(${s})"`);
const mirror = (body) => group(body, 'transform="translate(400 0) scale(-1 1)"');
const pair = (body) => body + mirror(body);
const cuts = (n, fill, fn) => path(repeat(n, fn), fill);
const lights = (colour, points) => points.map(([x, y, r]) =>
  r > 3 ? star(x, y, r, colour, .23) : disc(x, y, r, colour)).join('');
const hatch = (x, y, dx, dy, n, w, h, colour) =>
  cuts(n, colour, i => `M${x + i * dx} ${y + i * dy}l${w} ${h}l${-w + 2} ${-h}Z`);

// Keep the unlit plate and both endpoints identical, even when interrupted.
const hidden = (key, body) => group(body, `data-act="${key}" opacity="0"`);
const move = (x, y, ...beats) => [x, y, { transform: 'none' }, ...beats, { transform: 'none' }];
const flash = (x, y, ...beats) => [x, y, { opacity: 0, transform: 'none' }, ...beats, { opacity: 0, transform: 'none' }];
const pose = (offset, transform, opacity = 1) => ({ offset, transform, opacity });

function cypress(x, y, h, colour, cut) {
  return at(x, y, h / 100,
    path('M-2 0L-3-13Q-10-18-8-32L-10-29Q-10-53-6-59L-7-63Q-2-81-1-100Q5-90 6-65L8-68L7-53Q16-18 3-14L2 0Z', colour) +
    path('M-1-88L-2-60L-7-43L-4-64ZM-6-32L1-59L-4-28L-3-18Z', cut));
}

function pilgrim(x, y, s, robe, veil) {
  return at(x, y, s,
    path('M-6 0L-4-10Q-4-17 0-17Q5-17 5-8L7 0Z', robe) +
    disc(0, -19, 3.6, robe) + path('M-4-3L-2-15L1-16ZM-3-20Q0-24 3-20L-1-21L-3-17Z', veil));
}

// On the breakwater, one eye made from the lights that still answer.
function robot(p) {
  const { ink, mid, paper, red, sky, night } = p;
  const sun = night ? p.gold : paper;
  const lightsOn = [
    '00000011000000', '00001111110000', '00111100111100', '01110022001110',
    '11000222200011', '01110022001110', '00111100111100', '00001111110000', '00000011000000'
  ];
  const panel = group(
    path('M0 0H181L188 7V129L181 136H0Z', paper) +
    path('M9 10H175L179 14V122L175 126H9Z', ink) +
    cuts(126, mid, i => `M${16 + i % 14 * 11} ${19 + Math.floor(i / 14) * 11}h7v7h-7Z`) +
    [sun, red].map((colour, index) => path(lightsOn.map((row, y) =>
      [...row].map((v, x) => +v === index + 1 ? `M${15 + x * 11} ${18 + y * 11}h9v9h-9Z` : '').join('')).join(''), colour)).join('') +
    path('M2 1H183L180 4H2ZM3 132H182L177 135H3Z', mid),
    'transform="translate(127 99) skewY(8)"');
  const head =
    path('M112 116L103 60L108 59L120 118M242 129L258 44H263L250 131', ink) +
    disc(105, 60, 8, ink) + disc(105, 60, 3.5, mid) +
    disc(261, 44, 10, ink) + disc(261, 44, 6, red) + disc(259, 42, 2, paper) +
    path('M103 77L112 75L115 90L106 91M250 76L259 77L255 92L247 90', red) +
    oval(313, 196, 16, 34, ink) +
    path('M53 133L119 94L129 94L311 119L320 128V256L311 267L126 264L53 235Z', ink) +
    path('M60 137L123 102V247L60 232Z', mid) +
    path('M58 133L122 98L122 106L58 141ZM117 112L122 112V238L117 233Z', paper) +
    hatch(62, 226, 5, 1.2, 10, 11, -34, ink) +
    oval(76, 183, 29, 37, ink) + oval(70, 184, 24, 32, red) +
    oval(66, 184, 19, 31, ink) + oval(65, 184, 14, 25, mid) +
    path('M61 204Q49 175 66 161Q54 178 61 204Z', paper) +
    panel;
  const art =
    path('M-5 48L197 0H269L-4 59ZM134 86L409 54V75ZM0 236L400 157V205Z', night ? mid : paper) +
    (night ? lights(paper, [[44, 96, 4], [157, 54, 9], [170, 39, 2], [342, 127, 6], [281, 98, 2]]) :
      path('M166 52Q180 47 185 52Q188 43 204 39Q188 47 187 59Q178 52 166 52ZM205 58Q216 55 218 60L232 51L218 64Z', ink)) +
    line('M-12 70Q56 273 114 194M-8 104Q55 290 139 194M261 211Q378 299 421 65M275 221Q390 319 417 99', ink, 2) +
    path('M355 217Q341 218 337 208L330 209L336 205Q340 201 344 208L356 209L346 212Z', ink) +
    path('M0 262L33 269L42 278L88 279L97 287L161 299H400V400H0Z', mid) +
    path('M0 294H400V305L281 309L356 312L313 320H0Z', night ? mid : sky) +
    path('M0 301H84L24 306ZM0 313H123L85 317H0ZM324 301H410V305Z', sun) +
    path('M89 267L164 236L202 247L285 269L308 400H56Z', ink) +
    path('M175 270L285 269L304 386H180Z', mid) +
    path('M118 215L260 228V275H118Z', ink) +
    path('M147 226L250 243V268L147 260Z', red) +
    hatch(172, 265, 10, .3, 9, 1, -21, ink) +
    path('M86 267L149 245L292 266V279L170 282L88 275Z', ink) +
    path('M91 271L170 273L272 271L170 278Z', paper) +
    path('M177 282L281 279L185 289L177 323ZM252 288L259 310L265 286L268 310L275 285Z', ink) +
    hatch(183, 337, 4, .7, 5, 1, -33, ink) +
    path('M110 289L124 286L119 308L104 312ZM137 285L151 283L149 305L134 309Z', sun) +
    path('M203 351V311A22 22 0 0 1 247 311L250 351Z', ink) +
    path('M217 345V310Q217 289 231 294Q243 296 243 311V341Z', sun) +
    pilgrim(228, 341, 1.38, ink, red) +
    path('M0 298L30 327L57 328L75 313L128 335L154 331L199 348L257 339L290 317L328 312L339 292L365 291L400 268V400H0Z', ink) +
    path('M20 327L79 342L131 374L71 349L92 366ZM306 335L351 303L339 322L382 291L352 326Z', mid) +
    hatch(13, 341, 8, 3, 7, 52, 35, mid) + hatch(283, 357, 6, 1, 9, 56, -33, mid) +
    path('M38 330L76 320L109 339L72 328ZM316 321L339 299L337 307Z', paper) +
    path('M220 340L245 339L297 414H114Z', red) +
    cuts(8, ink, i => `M${215 - i * (7 + i)} ${342 + i * (4 + i * .55)}h${33 + i * (9 + i * 1.7)}l6 ${1 + i * .45}Z`) +
    actor('turret', head) +
    hidden('fault', path('M71 100L116 157L100 151L142 204L122 199L182 292L146 268L151 290L83 188L105 196L80 143L92 147Z', red) +
      path('M90 133L124 188L112 179L164 269L96 165L108 171Z', paper)) +
    hidden('signal', path('M197 178L420 71V205L201 207L167 222L177 189L152 162Z', red) +
      path('M182 188L415 110L409 174L210 199L227 216Z', paper) + star(206, 190, 69, paper, .22, 7));
  return { art, motion: {
    turret: move(195, 254, pose(.21, 'translate(6px, 8px) rotate(5deg)'), pose(.43, 'translate(-23px, -10px) rotate(-9deg)'), pose(.72, 'translate(5px, 3px) rotate(3deg)')),
    fault: flash(119, 178, pose(.1, 'scale(.2)', 0), pose(.25, 'scale(1)'), pose(.52, 'scale(1.15)'), pose(.66, 'scale(1.2)', 0)),
    signal: flash(195, 190, pose(.22, 'scale(.06)', 0), pose(.38, 'scale(1.15)'), pose(.48, 'scale(1.1, .88)'), pose(.64, 'translateX(172px) scaleY(.1)', 0))
  } };
}

// A sleeping garden seen from above. Its walls part along the dreamer's path.
// Each hemisphere has one way in, with the last turn on opposite sides.
function brain(p) {
  const { ink, mid, paper, gold, light, night } = p;
  const dawn = night ? gold : paper;
  const maze = (west) => {
    const wall = 'M185 128V101C185 76 163 70 143 80Q120 79 112 103' +
      'M126 99C101 93 71 110 71 141Q38 156 50 190Q27 222 58 249Q67 282 101 277Q115 305 145 294Q185 311 185 270V244' +
      'M166 97Q136 95 133 119C109 110 84 129 91 159Q65 159 72 187' +
      'M66 211Q60 240 89 241Q86 259 112 257L124 272Q134 282 149 272' +
      'M185 151Q159 151 152 172Q128 178 133 204Q136 225 155 226Q174 224 185 244' +
      'M113 198Q110 166 132 156Q138 131 165 129V116' +
      (west ?
        'M124 254Q158 263 165 277V248Q114 245 113 215M97 155Q85 181 93 193Q75 207 93 220' :
        'M112 198Q110 231 145 242Q174 248 165 273M131 138Q105 131 109 154Q81 164 96 192M68 190Q87 179 93 202V219L112 217');
    return path('M193 128V220Q193 276 183 302L134 342L83 317L43 276L28 216Q27 160 54 135L126 89Q175 61 193 87Z', ink) +
      path('M35 233L55 271L73 291L72 312ZM90 288L118 310L120 326L107 314L108 328L92 312ZM151 292L183 278L174 307L145 327Z', mid) +
      hatch(126, 304, 4, -1, 5, -2, 22, mid) +
      line(wall, mid, 15, 'transform="translate(0 11)"') + line(wall, ink, 19) +
      line(wall, light, 13) + line(wall, west ? paper : gold, 2.6, 'transform="translate(0 -4)"') +
      path('M45 178L48 165L54 158L50 166ZM82 130L87 118L103 108L93 117ZM124 289L141 289L132 292Z', paper);
  };
  const art =
    disc(200, 181, 154, night ? mid : gold) +
    ring(200, 181, 166, dawn, 1.5) +
    repeat(19, i => group(path('M198 24L200 55L202 24Z', dawn), turn(i * 8 - 72, 200, 181))) +
    path('M0 101L109 121L0 118ZM0 151L174 149L0 173ZM400 87L260 105L400 100ZM400 170L234 158H400Z', dawn) +
    path('M0 180L93 234H324L400 145V400H0Z', mid) +
    path('M0 228L113 295H290L400 214V400H0Z', ink) +
    pair(hatch(0, 245, 1, 10, 8, 119, 80, mid) +
      path('M-2 309L97 371L40 347L68 371L-2 335ZM0 254L26 273L34 304L47 291L60 327L43 309L45 323Z', mid)) +
    path('M197 18H203L231 232H169Z', dawn) +
    actor('west', maze(true)) + actor('east', mirror(maze(false))) +
    hidden('dream', path('M199 226L130 21L184 95L201-35L220 99L274 19L208 232Z', paper) +
      pair(path('M181 186L31 106L100 161L33 174ZM192 238L63 308L151 240L22 224Z', gold))) +
    path('M128 400L174 277L178 224H222L226 277L272 400Z', ink) +
    path('M148 400L183 274L183 223H217V274L252 400Z', light) +
    cuts(12, ink, i => `M${181 - i * i * .29} ${273 + i * (4 + i * .62)}h${38 + i * i * .6}v${2 + i * .32}Z`) +
    oval(200, 229, 48, 16, ink) + oval(200, 223, 43, 13, gold) +
    oval(200, 219, 39, 11, ink) +
    path('M173 221V187H227V221Q200 231 173 221Z', dawn) +
    path('M166 216V180H234V216H226V187H220V222H211V189H189V222H180V187H174V216Z', ink) +
    path('M161 185Q161 160 184 152L200 142L217 152Q239 160 239 185Z', ink) +
    path('M166 178Q169 161 196 151Q181 160 179 178ZM186 178Q188 160 199 152L195 178Z', light) +
    path('M154 181H246L234 186H164Z', paper) +
    path('M197 150L200 99L203 150Z', ink) + disc(200, 128, 5.5, ink) +
    star(200, 108, 14, ink, .35) + star(200, 108, 8, dawn) +
    pair(path('M172 301L152 401H136ZM187 245L172 320L181 269Z', paper)) +
    pilgrim(200, 222, .85, ink, gold) +
    hidden('benediction', pair(lights(paper, [[162, 86, 21], [110, 129, 10], [103, 224, 25], [160, 274, 10], [53, 179, 10]])) +
      lights(gold, [[200, 62, 24], [143, 151, 10], [258, 180, 13], [200, 299, 15]]));
  return { art, motion: {
    west: move(185, 254, pose(.16, 'translateX(5px)'), pose(.44, 'translateX(-38px) rotate(-13deg)'), pose(.68, 'translateX(-24px) rotate(-8deg)')),
    east: move(215, 254, pose(.16, 'translateX(-5px)'), pose(.44, 'translateX(38px) rotate(13deg)'), pose(.68, 'translateX(24px) rotate(8deg)')),
    dream: flash(200, 207, pose(.14, 'scale(.04)', 0), pose(.43, 'scale(1)'), pose(.85, 'scale(1.4, 1.1)', 0)),
    benediction: flash(200, 205, pose(.23, 'scale(.2)', 0), pose(.5, 'scale(1.02)'), pose(.96, 'translateY(-69px) scale(1.68)', 0))
  } };
}

// Four keepers, four signal roofs. They can only take aim together.
function office(p) {
  const { ink, mid, sky, gold, red, paper, night } = p;
  const beacons = [[67, 146, .89, mid], [140, 61, 1.06, gold], [243, 119, .96, red], [321, 164, .86, paper]];
  const tower = ([x, y, s, roof], i) => at(x, y, s,
    path('M-30 222L-29 78H28L34 222Z', ink) +
    path('M-29 84L-3 91L-11 107L-13 214H-29Z', paper) +
    path('M-11 89L16 88L6 109V211H-14V108Z', mid) +
    path('M-38 79Q0 73 38 79L32 94H-32Z', ink) +
    path('M-44 85Q-23 61 0 5Q13 50 44 85Z', ink, `stroke="${ink}" stroke-width="4"`) +
    path('M-44 85Q-23 61 0 5Q0 45 16 85Z', roof) +
    path('M-37 82L-8 32L-25 82Z', i === 3 ? mid : paper) +
    path('M-42 83L43 83L0 87Z', gold) +
    path('M-2 21L-1-6H1L3 21Z', ink) +
    disc(0, -4, 5.6, ink) + disc(-1, -5, 2.7, gold) +
    hatch(10, 81, 4, 0, 6, -20, -39, roof) +
    path('M-10 141V119L0 107L10 119V141Z', ink) +
    path('M-5 136V120L0 114L4 120V136Z', gold) +
    path('M-27 92L-11 98L-13 110ZM7 97L29 95L16 102ZM-21 113L-17 111V135L-21 141Z', ink) +
    path('M-26 99L-12 106L-20 108ZM11 104L27 98L30 108Z', mid) +
    path('M-30 148L30 144V148L-30 151ZM18 104L21 101L22 129L18 132Z', paper));
  const art =
    path('M0 75L119 49L75 62L176 51L0 89ZM400 105L345 116L351 110L256 111L400 96Z', night ? mid : paper) +
    path('M0 194L26 188L55 203L113 200L190 241L333 191L370 194L400 170V400H0Z', mid) +
    path('M0 208L42 209L155 241L289 227L401 185L335 228L83 285Z', night ? ink : sky) +
    line('M-8 141Q82 42 203 105T436 131M42 218Q102 176 203 105T411 48', night ? mid : gold, 1.8) +
    lights(night ? paper : ink, [[106, 66, 4], [193, 47, 2], [351, 119, 3], [271, 59, 8], [297, 35, 2]]) +
    actor('target', ring(203, 105, 26, ink, 1.5) + disc(203, 105, 16, red) + star(203, 105, 33, paper, .24)) +
    beacons.map(tower).join('') +
    path('M185 250V147H189V250Z', ink) +
    actor('colours', path('M188 151Q200 138 224 149Q205 148 211 166L188 172Z', red) +
      path('M190 153Q202 143 216 149L190 157Z', paper)) +
    disc(187, 146, 4, gold) +
    path('M0 331L28 317L36 272L96 240L106 250L131 244L132 213L149 210V222L164 220V207L189 201V215L205 211V195L224 191L226 205L243 201V189L259 185L267 207L279 276L355 256L390 304L400 306V400H0Z', ink) +
    path('M101 262L228 226L228 294L213 295V257L203 244L193 264V300L170 309V270L160 258L150 277V313L129 320V281L121 270L114 287V326L103 328Z', paper) +
    path('M107 263L228 228V235ZM91 252L224 216L235 217Z', red) +
    path('M115 267L150 258L141 266L143 278L131 268ZM156 257L192 248L184 269L176 254L170 254L166 261ZM201 244L223 238L218 252L217 242Z', mid) +
    path('M118 309V291L123 282V307ZM155 292V276L162 266V292ZM201 277V261L207 252V277Z', gold) +
    hatch(171, 291, 4, -1, 5, 7, -19, ink) +
    path('M229 226L269 210L275 297L231 306Z', mid) +
    path('M244 273V238L252 229L257 234V267Z', ink) +
    path('M140 324L333 253L339 263L160 337Z', gold) +
    path('M84 331L306 262L296 299L125 371ZM0 341L79 307L58 335L0 364Z', mid) +
    path('M0 390L311 252L390 280L254 296L45 400H0Z', ink) +
    cuts(9, paper, i => `M${83 + i * 25} ${362 - i * 11}v-15l6 -10l6 5v15Z`) +
    path('M0 398L316 257L301 271L28 400Z', red) +
    cypress(55, 374, 104, ink, mid) + cypress(29, 393, 139, ink, mid) +
    cypress(346, 325, 98, ink, mid) + cypress(370, 320, 132, ink, mid) +
    path('M142 394Q197 353 316 301Q290 320 283 354L276 361L280 335L235 349L239 371L225 376L224 354L190 373L185 383ZM301 310L351 286L335 304L311 309Z', mid) +
    path('M201 366L269 334L240 356ZM164 379L291 318L193 360Z', ink) +
    hatch(251, 401, 9, 0, 16, 62, -68, mid) +
    hidden('assembly', beacons.map(([x, y]) => path(`M${x} ${y}L203 94L203 116Z`, gold) +
      line(`M${x} ${y}L203 105`, paper, 4) + star(x, y, 23, paper)).join('')) +
    hidden('salvo', star(203, 105, 99, paper, .23, 8) +
      path('M184 104L429-21L239 116L264 118L207 128Z', red) + star(203, 105, 44, gold, .3, 6));
  return { art, motion: {
    colours: move(188, 161, pose(.22, 'skewY(21deg) scaleX(.7)'), pose(.47, 'skewY(-31deg) scaleX(1.37)'), pose(.71, 'skewY(12deg)')),
    target: move(203, 105, pose(.27, 'scale(1.33) rotate(35deg)'), pose(.46, 'scale(.2) rotate(60deg)'), pose(.73, 'scale(1.17) rotate(10deg)')),
    assembly: flash(203, 105, pose(.06, 'scale(1)', 0), pose(.29, 'scale(1)'), pose(.49, 'scale(1)'), pose(.62, 'scale(.1)', 0)),
    salvo: flash(203, 105, pose(.27, 'scale(.1)', 0), pose(.46, 'scale(.94)'), pose(.73, 'translate(186px,-88px) scale(.6)', 0))
  } };
}

// The city of doors goes to sea. The oars hinge inside the ship's motion
// so their rowlocks follow the pitch of the hull.
function odysseus(p) {
  const { ink, paper, mid, light, red, night } = p;
  const sea = night ? light : mid;
  const sail =
    path('M181 269L147 44L153 41L195 270Z', ink) +
    path('M149 42Q124 19 77 48Q97 49 109 61Q124 50 151 58Z', red) +
    path('M101 48L148 41L146 46Z', paper) +
    line('M53 226L148 54L310 213M98 94L151 59L223 67M64 234L115 230M298 236L294 182', ink, 1.8) +
    path('M69 93L239 54L243 60L70 100Z', ink) +
    path('M78 102L227 66C276 99 294 149 279 201Q178 199 111 240Q132 173 78 102Z', ink) +
    path('M77 96L224 63Q301 121 276 196Q177 194 107 234Q127 158 77 96Z', paper) +
    path('M123 86L174 74Q246 134 228 199Q201 201 175 208Q185 151 123 86Z', red) +
    path('M77 96Q122 173 107 234Q121 215 158 188L127 202Q138 171 103 122L113 146ZM218 65Q274 122 264 177Q241 181 231 191L276 189Q293 106 218 65Z', light) +
    cuts(6, ink, i => `M${243 + i * 6} 188q${17 - i * 2} -18 ${14 - i * 2} ${-29 - i * 7}q${7 + i} ${10 + i * 5} ${-11 + i * 2} ${29 + i * 7}Z`) +
    cuts(5, mid, i => `M${110 + 5 * i} ${224 - 4 * i}q${11 + i} -31 -7 -69q${22 + i} 42 7 69Z`) +
    path('M91 99L122 95L133 119L118 99ZM182 78L217 69L235 98L213 75Z', light) +
    path('M158 94Q211 131 211 177Q199 132 158 94ZM131 112Q150 135 158 169L149 154Z', paper);
  const hull =
    path('M95 181C42 149 19 218 76 248C166 288 290 253 307 187Q314 160 354 151L342 178L362 183L336 190Q331 243 361 240L384 235L330 277C255 346 106 359 62 260Q15 164 95 181Z', ink) +
    path('M54 203Q63 224 88 231Q211 266 310 199Q266 258 163 260Q62 251 54 203Z', red) +
    path('M74 245Q196 291 304 224L315 228Q201 293 85 251Z', paper) +
    path('M98 260Q195 292 280 250L269 288Q169 333 108 295Z', mid) +
    cuts(7, ink, i => `M${111 + i * 23} ${302 - (i - 2) * (i - 2) * 1.2}v-14a8 10 0 0 1 16 0v14Z`) +
    path('M302 221Q325 195 348 208Q326 230 302 221Z', paper) +
    disc(327, 214, 7, red) + disc(328, 214, 3.8, ink) +
    path('M316 201Q325 188 348 186L329 192ZM307 252L359 242L313 263L332 250ZM57 194Q73 164 93 185Q74 178 57 194Z', red) +
    path('M92 188Q65 166 50 194Q60 162 96 177Z', ink) +
    path('M52 184Q72 154 94 177Q68 166 52 184ZM324 229L342 242L328 238ZM301 203L323 174L307 202Z', light) +
    disc(352, 153, 7, red) + disc(352, 153, 3, paper);
  const oars = repeat(7, i => {
    const x = 118 + 23 * i, y = 291 - (i - 2) ** 2;
    return path(`M${x} ${y}l-32 38-19 12-8 18 20-10 10-16 32-40Z`, paper, `stroke="${ink}" stroke-width="1.8"`);
  });
  const art =
    disc(309, 129, 69, night ? paper : red) +
    path('M0 96L192 44L94 81L139 73L0 119ZM400 68L321 115L400 90ZM300 147L400 116V134Z', night ? mid : paper) +
    path('M0 132L46 146L70 202L111 218L0 254ZM400 173L353 209L336 244H400Z', mid) +
    path('M0 153L38 164L58 191L36 174L47 185L29 171Z', light) +
    (night ? lights(paper, [[88, 52, 4], [36, 102, 3], [261, 50, 8], [303, 24, 2]]) : '') +
    path('M0 172L52 226L143 271L302 266L400 215V400H0Z', ink) +
    path('M0 209Q108 326 244 283Q340 255 400 241V400H0Z', sea) +
    path('M-5 271Q51 290 123 379L0 402ZM211 325Q340 226 400 272V394Z', ink) +
    actor('voyage', sail + hull + actor('sweep', oars)) +
    actor('foam', path('M209 355C301 330 313 254 418 266Q363 272 376 300Q402 291 426 305V445H-29V237Q46 257 77 302C135 393 178 373 209 355Z', ink) +
      path('M210 349Q258 347 302 303Q363 244 416 271Q379 266 374 287Q358 279 353 304Q334 294 328 317Q289 317 282 330L310 322Q264 364 174 365Z', paper) +
      path('M241 355Q303 339 333 306Q318 334 292 343L360 320Q323 349 241 355ZM0 248Q50 285 73 325L29 291L43 314L0 289Z', light) +
      path('M0 259L78 328L36 307L64 344L0 283ZM261 380Q336 360 411 309Q372 352 328 361L360 357Z', paper) +
      path('M0 358Q85 315 222 396Q109 345 0 389ZM98 395Q154 367 216 374L156 378Z', mid) +
      cuts(4, mid, i => `M${281 + i * 18} 395q42 -19 83 -48q-33 30 -83 48Z`) +
      path('M4 371Q61 343 130 371Q76 355 4 371ZM346 286Q326 267 309 295Q321 270 346 286Z', paper) +
      lights(paper, [[38, 251, 3], [53, 275, 2], [97, 324, 3], [340, 267, 3], [355, 255, 2], [367, 300, 3]])) +
    hidden('ram', path('M235 352Q314 302 335 229L340 281L409 187L370 277L411 258L378 312Z', paper) +
      lights(paper, [[304, 253, 8], [360, 227, 14], [376, 194, 6], [331, 286, 9]]));
  return { art, motion: {
    voyage: move(198, 275, pose(.19, 'translate(-17px, 10px) rotate(5deg)'), pose(.46, 'translate(34px, -22px) rotate(-10deg)'), pose(.69, 'translate(24px, 8px) rotate(3deg)')),
    sweep: move(191, 286, pose(.17, 'skewX(36deg)'), pose(.46, 'skewX(-19deg)'), pose(.76, 'skewX(12deg)')),
    foam: move(204, 349, pose(.23, 'translate(9px, 9px)'), pose(.5, 'translate(-12px, -20px) scale(1.12)'), pose(.79, 'scale(1.1)')),
    ram: flash(307, 325, pose(.3, 'scale(.02)', 0), pose(.49, 'scale(1.2)'), pose(.81, 'translate(35px, -72px) scale(1.3)', 0))
  } };
}

// Five breaths of smoke. The houses below the sleeping face are still lit.
function moodscape(p) {
  const { ink, paper, mid, red, gold, night } = p;
  const snow = paper;
  const house = (x, y, s) => at(x, y, s,
    path('M0 0V-34L22-48L54-39V3Z', ink) +
    path('M1-2V-33L19-40V-9Z', snow) +
    path('M-6-31L14-52L44-49L60-34L21-38L14-47Z', red) +
    path('M5-17V-28H11V-19Z', ink) +
    path('M23-17V-30H29V-19ZM35-20V-30H41V-22Z', gold));
  const mountain =
    path('M-10 327L47 290L93 224L98 201L126 170L146 114Q182 103 233 112L260 150L269 185L267 205L302 236L294 245L282 247L287 259L279 266L287 270L284 278L296 291Q301 304 328 308L405 336V406H-8Z', ink) +
    path('M146 116L122 184L156 149L146 183L188 143L178 160L212 142L197 163L238 151L260 164L233 118Z', snow) +
    path('M231 117L260 150L269 185L267 205L302 236L294 245L269 243L284 237L250 211L226 225L190 232L212 199L203 183L247 156Z', mid) +
    path('M228 118L258 148L267 178L259 169L219 170L246 158L222 152L205 158Z', snow) +
    path('M253 172L265 181L265 204L279 227L248 205ZM266 212L298 235L275 238L286 235Z', snow) +
    path('M201 184Q232 192 252 178L246 192L218 195L193 205L209 194L181 191Z', ink) +
    path('M204 201Q233 222 259 193Q239 230 204 201Z', ink) +
    path('M215 202Q235 208 251 195Q236 213 215 202Z', snow) +
    path('M264 244L282 247L287 259L264 263L246 259L273 256Z', mid) +
    path('M257 266L287 270L281 277ZM275 281L290 290L281 291L268 295L249 285L261 291Z', red) +
    path('M209 208L198 213L217 209L211 216L224 211L219 219L231 214L235 220L236 211Z', ink) +
    path('M35 307L88 250L59 296L129 189L112 237L155 181L130 239L207 163L184 208L198 200L151 269L162 232L95 296L118 257L72 310Z', mid) +
    path('M74 280L108 210L105 224L143 176L92 255L100 232ZM126 273L157 227L194 192L158 235ZM164 306L214 227L180 298Z', red) +
    cuts(8, mid, i => `M${153 + i * 9} ${323 - i * 2}l${65 - i * 5} -88l${-57 + i * 5} 83Z`) +
    oval(190, 116, 45, 9, ink) + oval(191, 118, 36, 4, red) + oval(192, 119, 26, 2, gold);
  const art =
    disc(228, 183, 108, night ? gold : red) +
    path('M0 116L123 96L68 116L107 115L0 129ZM400 169L217 183L400 153ZM400 193L266 204L400 200Z', night ? mid : paper) +
    lights(night ? paper : ink, [[101, 73, 7], [116, 47, 2], [313, 79, 6], [341, 121, 3], [63, 165, 2]]) +
    path('M0 214L49 231L60 249L127 256L152 309H294L345 244L355 249L405 222V400H0Z', mid) +
    path('M400 234L352 273L368 253L333 268L346 250L358 258ZM0 224L17 235L34 232L68 270L34 244L26 246Z', ink) +
    actor('breath', path('M185 115Q164 98 182 89C197 80 168 72 143 75C91 82 156 12 272-5L301-4C159 39 139 57 182 56C252 54 235 84 201 92Q179 98 185 115Z', paper) +
      path('M195 110Q194 101 222 93C271 78 252 43 203 46Q270 28 408 39V54Q318 39 262 53C315 83 202 98 195 110ZM142 40Q167 18 206 6L174 26Z', night ? mid : snow)) +
    actor('tremor', mountain) +
    hidden('caldera',
      path('M63 122L83 98L112 110ZM311 119L317 90L344 84ZM76 19L66 34L39 20ZM288 12L314 1L298 40ZM113 172L129 148L139 163Z', ink) +
      path('M52 72L100 93L76 73ZM313 63L361 22L346 47ZM320 118L362 91L355 100ZM114 43L94 2L114 14ZM67 149L90 124L94 138Z', gold) +
      path('M142 118L58 36L123 74L90-24L175 54L194-52L223 57L302-26L270 63L345 26L240 123L264 161L210 148L198 192L181 154L129 183Z', red) +
      path('M158 122L95 57L155 87L137 11L183 82L202-8L216 75L271 32L239 83L301 64L221 123L201 141Z', gold) +
      path('M169 119L140 72L183 97L197 39L207 95L251 72L219 120L177 141Z', paper)) +
    hidden('fissures',
      path('M151 118L91 229L116 216L55 306L136 225L128 248L179 132L182 176L154 262L173 252L151 344L200 269L186 306L201 220L228 121L209 103Z', red) +
      path('M147 117L96 222L124 202L87 263L145 190L121 205L165 117ZM192 117L167 252L186 226L169 303L208 200L181 226L212 116Z', gold)) +
    cypress(33, 341, 123, ink, red) + cypress(59, 327, 81, ink, mid) +
    cypress(334, 341, 96, ink, mid) + cypress(363, 327, 64, ink, red) +
    house(83, 340, .75) + house(122, 333, 1.05) + house(206, 337, .72) + house(253, 349, .92) +
    path('M0 308L67 335L114 316L188 328L208 320L270 335L314 319L340 328L400 304V400H0Z', ink) +
    path('M20 340Q177 293 368 386Q180 315 20 340ZM113 400Q200 349 323 399Q212 364 178 400Z', mid) +
    cuts(5, mid, i => `M0 ${354 + i * 8}Q62 ${331 + i * 4} 144 ${349 + 4 * i}Q93 ${336 + 4 * i} 0 ${357 + 8 * i}Z`) +
    path('M183 342L219 350L232 347L276 365L228 354Z', red) +
    hidden('ash', path('M-10 281L107 308L156 281L225 297L288 275L411 324V415H-10Z', ink) +
      path('M-10 281Q123 339 201 287L252 299L286 271L399 303L285 289L233 321L184 309L126 330Z', red));
  return { art, motion: {
    breath: move(188, 112, pose(.2, 'scale(.64)'), pose(.43, 'translateY(-137px) scale(1.8)', 0), pose(.73, 'translateY(-58px)', 0)),
    tremor: move(190, 300, pose(.16, 'translate(-7px, 5px)'), pose(.23, 'translateX(8px)'), pose(.42, 'scale(1.1, 1.04)'), pose(.58, 'translateX(-7px)'), pose(.68, 'translateX(5px)')),
    caldera: flash(191, 118, pose(.12, 'scale(.05)', 0), pose(.39, 'scale(1.11)'), pose(.53, 'scale(1.28, 1.09)'), pose(.82, 'translateY(-141px) scale(1.4)', 0)),
    fissures: flash(190, 115, pose(.22, 'scaleY(.04)', 0), pose(.45, 'scaleY(1)'), pose(.72, 'scale(1.1, 1.4)'), pose(.88, 'translateY(124px)', 0)),
    ash: flash(186, 302, pose(.37, 'translateY(-10px) scale(.08)', 0), pose(.56, 'scale(1.15)'), pose(.83, 'translateY(130px) scale(1.3)', 0))
  } };
}

// The great station. Nine lamps on its rim, three long stops on the way home.
function ecomute(p) {
  const { ink, mid, gold, red, paper, night } = p;
  const wheel =
    ring(202, 176, 121, ink, 21) + ring(202, 176, 124, red, 9) +
    ring(202, 176, 104, ink, 2.4) +
    repeat(18, i => group(
      path('M192 170L200 63H204L204 174Z', ink) +
      path('M202 182L173 73L174 73L205 172Z', mid), turn(i * 20 - 8, 202, 176))) +
    repeat(9, i => group(
      disc(202, 56, 12, ink) + disc(202, 56, 6, gold) +
      (i % 3 === 0 ? path('M202 24L224 57L202 86L180 57Z', ink) +
        disc(202, 56, 14, paper) + star(202, 56, 12, red, .48, 6) : ''), turn(40 * i - 8, 202, 176))) +
    disc(202, 176, 32, ink) + ring(202, 176, 25, gold, 3) +
    repeat(6, i => group(path('M197 145Q201 125 225 114L205 147Z', ink), turn(i * 60, 202, 176)));
  const rider =
    ring(119, 306, 19, ink, 5) + ring(170, 296, 19, ink, 5) +
    line('M116 307L135 281L160 276L145 302L116 307M170 297L154 265L161 264M144 302L130 276', ink, 3.6) +
    path('M126 282L111 279L135 273L136 279Z', ink) +
    path('M135 252Q99 234 76 260L20 264L52 271L33 282L91 271Q105 247 130 261Z', red) +
    path('M99 284L124 251Q142 242 147 256L153 264L164 262L162 267L145 271L138 264L134 274L151 281L139 305L134 304L140 285L126 284L115 289L118 281Z', ink) +
    disc(142, 241, 12, paper) + disc(142, 241, 9, ink) + path('M129 241Q132 225 149 232L150 237Z', red) +
    path('M142 250L129 255L124 264ZM134 272L136 263L141 270ZM105 268L119 259L105 279Z', paper);
  const art =
    path('M-10 172L402 26V62L291 94L372 85L-10 217Z', night ? mid : paper) +
    path('M0 98L126 45L72 77L164 53L0 119ZM400 120L280 164L400 134Z', night ? red : mid) +
    path('M0 232L54 192L103 211L180 271L308 221L334 190L400 153V400H0Z', mid) +
    path('M0 257L95 227L173 244L304 245L400 202V400H0Z', ink) +
    group(disc(202, 176, 118, night ? gold : paper) +
    path('M83 296L191 172H214L324 292Z', mid) +
    actor('flywheel', group(wheel, turn(6, 202, 176))) +
    path('M182 176L94 308L128 300L199 192L251 286L288 277L220 169Z', ink) +
    path('M190 183L112 300H118L195 195ZM216 180L256 263L267 259Z', paper) +
    disc(202, 176, 20, ink) + disc(202, 176, 14, red) + disc(202, 176, 6, paper) +
    hidden('transfer', ring(202, 176, 80, paper, 10) + ring(202, 176, 101, gold, 2) +
      repeat(3, i => group(star(202, 56, 43, paper, .28, 6), turn(120 * i - 2, 202, 176)))),
      'transform="translate(202 160) scale(.92) translate(-202 -176)"') +
    path('M0 296L400 207V255L0 355Z', night ? gold : paper) +
    path('M0 308L400 217V235L0 335Z', night ? paper : gold) +
    path('M0 304L400 204V207L0 308Z', mid) +
    group(
      rect(-10, 0, 430, 170, ink) + rect(-10, 8, 430, 5, red) +
      cuts(6, paper, i => `M${i * 75 - 15} 160V50a26 26 0 0 1 52 0V160Z`) +
      cuts(6, mid, i => `M${i * 75 - 15} 160V50q0-31 36-25q-21 12-21 31v104Z`) +
      hatch(6, 20, 7, 0, 55, 7, -6, mid),
      'transform="translate(0 355) skewY(-14)"') +
    path('M0 349L400 249V253L0 353Z', red) +
    actor('commute', group(rider, 'transform="translate(39 -10)"')) +
    hidden('trail', path('M-10 335L280 265L51 313L141 276L-9 310ZM-10 268L213 238L106 265L133 260L-10 285Z', red) +
      path('M0 275L171 251L20 280ZM59 317L260 264L143 301Z', paper));
  return { art, motion: {
    // A whole revolution ends on the same drawing. Reset without rewinding.
    flywheel: move(202, 176, pose(.1, 'rotate(-10deg)'), pose(.45, 'rotate(120deg)'), pose(.73, 'rotate(327deg)'), pose(.94, 'rotate(360deg)'), pose(.94, 'none')),
    commute: move(180, 291, pose(.1, 'translate(-24px, 6px)'), pose(.46, 'translate(123px,-31px)'), pose(.68, 'translate(355px,-89px)'), pose(.69, 'translate(355px,-89px)', 0), pose(.7, 'translate(-238px,60px)', 0), pose(.79, 'translate(-152px,38px)')),
    transfer: flash(202, 176, pose(.24, 'scale(.08)', 0), pose(.43, 'scale(1.03)'), pose(.74, 'scale(1.75)', 0)),
    trail: flash(0, 331, pose(.15, 'scale(.1)', 0), pose(.45, 'scale(1)'), pose(.65, 'translate(154px, -39px)', 0))
  } };
}

// The two doors of the music house share a sounding board and a single hammer.
function femme(p) {
  const { ink, mid, red, paper, gold, night } = p;
  const wing = (left) => {
    const tint = left ? red : mid;
    return path('M15 331V156C15 48 148 22 191 133V303Z', ink) +
      path('M28 327V146C35 40 163 50 186 142V300Z', tint) +
      path('M46 314V155C46 76 151 66 175 145V300Z', ink) +
      path('M33 226L33 151C33 74 115 44 167 112C116 55 40 87 40 151Z', paper) +
      path('M44 278Q82 251 86 202Q78 183 81 162Q95 108 146 124Q164 134 164 162L172 181L168 193L186 214L173 219L175 226L170 230L175 234L172 240Q175 252 162 253L139 249L142 277L185 298L54 318Z', paper) +
      path('M132 243Q147 253 170 249Q169 260 145 255L158 280L180 295L135 280L112 299Z', tint) +
      path('M53 308Q84 266 91 208L78 199Q61 157 95 132L126 115L165 139L125 149L156 156Q118 162 114 187L103 184L116 206Q116 231 104 245L124 236Q108 272 73 306Z', ink) +
      path(left ?
        'M55 170Q65 121 99 113L130 110L99 129L138 125L88 147L115 146L73 175Z' :
        'M54 169Q87 83 145 119Q110 111 83 151L115 131L93 161L68 177Z', tint) +
      path('M128 182Q144 164 163 180L152 178ZM135 190L165 187Q159 200 148 196L126 186ZM158 216L171 214L164 218Z', ink) +
      path('M170 226L176 226L171 230L176 233L158 232L154 227L165 229Z', red) +
      path('M138 193Q147 202 160 200L151 203ZM107 177Q94 171 97 194Q102 200 104 193L101 188Z', tint) +
      path('M136 203L145 206L129 211ZM131 201L124 210L127 201ZM124 195L117 205L121 195ZM124 243L132 237L108 282L108 271Z', tint) +
      disc(100, 207, 9, gold) + disc(100, 207, 4.5, ink) +
      path('M100 214L106 231L100 242L94 231Z', gold) +
      star(71, 167, 8, gold, .34) +
      path('M34 241L38 271L42 227L44 290L30 288Z', ink) +
      hatch(121, 279, 4, -1, 5, 2, -23, ink) +
      cuts(6, tint, i => `M${60 + i * 6} ${189 + i * 7}q4 48 -13 74q13 -35 13 -74Z`) +
      (left ? path('M112 112A14 14 0 1 1 124 92A11 11 0 1 0 112 112Z', gold) : star(111, 97, 15, gold, .41, 8)) +
      path('M29 290L170 305L32 324Z', ink) +
      path('M39 307L152 299L46 315Z', tint);
  };
  const art =
    path('M0 12L200 135L400 12V0H0Z', night ? mid : gold) +
    path('M0 257L123 202L200 283L245 252L400 242V400H0Z', ink) +
    pair(line('M200 62Q84 9-15 130M201 50Q92 12-23 84', night ? gold : ink, 1.2)) +
    lights(night ? paper : ink, [[139, 52, 3], [267, 50, 3], [173, 71, 4], [228, 73, 4]]) +
    actor('alto', wing(true)) + actor('tenor', mirror(wing(false))) +
    actor('hammer',
      path('M195 305L198 75H202L206 305Z', ink) +
      path('M199 305V81L202 302Z', gold) +
      disc(200, 86, 14, ink) + disc(200, 86, 9, gold) +
      path('M200 49L207 85L200 110L193 85Z', paper) +
      path('M200 242L222 271L200 267L178 271Z', ink)) +
    path('M0 320L185 294H215L400 320V400H0Z', ink) +
    path('M0 324L183 300H217L400 324L224 314H179Z', gold) +
    cuts(14, paper, i => `M${138 + i * 9} 317h7L${54 + i * 24} 383h-20Z`) +
    cuts(14, mid, i => `M${34 + i * 24} 386h20v16h-20Z`) +
    [1, 2, 4, 5, 6, 8, 9, 11, 12, 13].map(i =>
      path(`M${134 + i * 9} 315h8L${81 + i * 18} 354h-14Z`, ink)).join('') +
    hidden('fracture',
      path('M143 105L178 124L151 77ZM255 100L264 128L298 94ZM118 178L68 156L105 192ZM301 172L349 126L336 173ZM117 241L158 227L111 278ZM101 208L80 219L63 204ZM256 228L294 257L309 243Z', gold) +
      path('M189-9L209 111L190 153L237 186L198 226L226 256L143 368L190 259L163 223L195 192L173 152L198 114Z', ink) +
      path('M207 10L198 119L185 147L252 117L211 164L293 191L209 203L224 250L183 312L196 243L140 263L175 206L105 174L179 177L150 129L178 142Z', gold) +
      path('M194 99L211 167L246 149L218 180L261 188L205 195L217 260L160 332L201 252L184 197L141 181L190 178L169 141L194 164Z', paper));
  return { art, motion: {
    alto: move(184, 301, pose(.21, 'translateX(-24px) rotate(-7deg)'), pose(.43, 'translateX(19px) rotate(3deg)'), pose(.68, 'translateX(-22px) rotate(-4deg)')),
    tenor: move(216, 301, pose(.21, 'translateX(24px) rotate(7deg)'), pose(.43, 'translateX(-19px) rotate(-3deg)'), pose(.68, 'translateX(22px) rotate(4deg)')),
    hammer: move(200, 301, pose(.19, 'rotate(-27deg)'), pose(.4, 'rotate(7deg)'), pose(.56, 'rotate(24deg)'), pose(.78, 'rotate(-10deg)')),
    fracture: flash(200, 188, pose(.32, 'scale(.05)', 0), pose(.45, 'scale(1.05)'), pose(.72, 'scale(1.7, 1.5)', 0))
  } };
}

// The visitor on the path is seen, then remembered on a little slip of paper.
function reachy(p) {
  const { ink, mid, red, gold, paper, night } = p;
  const shine = night ? gold : paper;
  const lens = (x, y, s) => at(x, y, s,
    oval(4, 4, 45, 50, ink) + oval(-3, 0, 43, 49, mid) +
    oval(-4, -1, 38, 43, ink) + oval(-8, 3, 32, 35, gold) +
    oval(-11, 6, 28, 32, ink) +
    path('M-25 30Q10 29 14-10Q26 22-9 37Z', mid) +
    star(-18, 11, 14, paper, .32) + disc(-3, -8, 4, paper));
  const face = group(
    path('M176 109L154 51L135 35L140 32L162 48L186 106ZM246 92L250 57L283 41L286 45L259 62L257 86Z', ink) +
    path('M159 57L165 54L175 78L166 85ZM250 55L260 53L259 71L247 72Z', gold) +
    disc(136, 34, 10, ink) + disc(136, 34, 6, red) +
    disc(284, 43, 11, ink) + disc(284, 43, 7, red) + disc(283, 41, 3, paper) +
    path('M103 143Q89 216 192 250L237 247L182 181Z', ink) +
    path('M103 145C113 62 239 31 303 93C362 149 338 238 255 252Q134 260 103 145Z', ink) +
    path('M109 145C118 55 258 46 307 107Q349 172 288 221L250 240Q110 240 109 145Z', mid) +
    path('M108 156C95 92 214 31 292 94C257 83 221 92 204 111Q163 148 171 206Q115 203 108 156Z', paper) +
    path('M243 84Q294 89 306 138Q286 116 261 117Q295 149 285 192L268 181L260 213L145 200Q153 93 243 84Z', paper) +
    path('M286 92Q342 143 297 194Q323 146 286 92ZM254 78Q179 49 124 118Q161 52 254 78Z', ink) +
    hatch(272, 213, 4, -4, 10, 8, -34, ink) +
    path('M114 161Q124 213 207 231Q130 243 114 161Z', gold) +
    path('M137 221L173 231L194 242L159 232ZM124 137L153 113L180 109L147 123ZM272 104Q287 110 293 121L266 110Z', mid) +
    lens(130, 160, .82) + lens(226, 168, 1.12) +
    path('M166 155L176 149L184 166L176 179L168 171Z', ink) +
    disc(176, 162, 3.5, red), turn(-12, 209, 164));
  const art =
    path('M0 150Q92 44 258 63L312 104L242 282L0 301Z', night ? mid : gold) +
    path('M-1 181L129 142L0 196ZM0 220L111 179L0 236ZM400 67L225 116L400 104Z', night ? gold : paper) +
    line('M-27 250Q62-58 395 16', night ? gold : mid, 1.4) +
    lights(night ? paper : ink, [[84, 95, 6], [43, 119, 2], [350, 180, 7], [312, 51, 2], [383, 135, 3]]) +
    path('M0 257L125 255L148 265L400 219V400H0Z', mid) +
    path('M0 267L200 261L0 276ZM6 280L155 276L59 283ZM87 289L265 282L112 295Z', shine) +
    path('M22 262L75 255L56 265L33 265ZM48 252L49 220L73 252L48 254ZM44 253L29 255L45 231Z', ink) +
    path('M52 249L51 227L64 248ZM36 271L62 268L55 271Z', paper) +
    path('M166 320L180 238L272 212L328 321L255 354Z', ink) +
    path('M173 317L184 250L237 237L270 335Z', paper) +
    path('M199 315V287Q203 268 214 270Q227 270 229 311Z', ink) +
    path('M208 310Q205 276 213 276Q223 274 223 310Z', gold) +
    path('M264 295L256 261L265 259L276 292ZM288 288L277 254L285 253L297 281Z', gold) +
    path('M174 243L274 214L286 226L276 236L178 261Z', ink) +
    path('M174 245L281 218L284 225L176 254Z', red) +
    path('M-5 400V340L82 319L125 323L207 298L246 304L317 281L355 250L400 252V400Z', ink) +
    cypress(351, 303, 89, ink, mid) + cypress(374, 286, 69, ink, mid) +
    path('M188 313L241 296L205 334L178 330L95 405H40L150 338L123 334Z', paper) +
    path('M188 313L227 301L201 322L175 321L71 413H26L137 340L128 332Z', mid) +
    path('M116 363L156 355L142 362L161 357L118 401H98L126 378ZM244 319L309 296L284 315L361 289L272 351L290 330L188 398Z', mid) +
    path('M232 343L314 311L277 334L291 318ZM35 332L88 326L48 336Z', ink) +
    hatch(192, 401, 9, 0, 16, 92, -78, mid) +
    actor('guest', pilgrim(135, 333, 1.72, red, paper) + path('M130 303Q89 298 72 319L92 317L84 326L132 311Z', red)) +
    actor('watch', face) +
    hidden('sight', path('M130 188L189 182L119 347L63 316Z', gold) +
      path('M134 204L167 195L94 336Z', paper)) +
    hidden('memory', group(rect(72, 214, 64, 90, ink) + rect(76, 218, 56, 82, paper) +
      path('M104 226L126 259L104 293L82 259Z', red) + star(104, 259, 14, paper), turn(-17, 104, 259)));
  return { art, motion: {
    watch: move(219, 230, pose(.18, 'rotate(6deg)'), pose(.42, 'translate(-10px, 4px) rotate(-15deg)'), pose(.7, 'translate(4px, -6px) rotate(5deg)')),
    sight: flash(137, 191, pose(.18, 'scaleY(.1)', 0), pose(.39, 'scaleY(1)', .88), pose(.58, 'scaleX(.1)', 0)),
    guest: move(135, 332, pose(.17, 'none'), pose(.39, 'translate(-19px, -30px) scale(.08)', 0), pose(.75, 'scale(.1)', 0)),
    memory: flash(103, 299, pose(.28, 'translateY(40px) scale(.08)', 0), pose(.45, 'translate(-7px, 2px) scale(1.08)'), pose(.73, 'translate(-48px,-89px) rotate(-20deg)'), pose(.9, 'translate(-109px,-155px) rotate(-45deg)', 0))
  } };
}

// A pump-house in terracotta. The last drop feeds a flower full of daylight.
function smartpot(p) {
  const { ink, red, gold, mid, paper, night } = p;
  const daisy = repeat(9, i => group(
    path('M165 107Q145 91 143 66Q140 45 160 17Q190 31 193 63Q198 83 183 107Z', ink) +
    path('M166 104Q133 63 161 24Q206 53 181 104Z', paper) +
    path('M166 103L153 57L168 89L165 38L175 73L180 64L174 105Z', night ? gold : red) +
    path('M180 99L187 64L180 81L176 99Z', ink), turn(40 * i - 12, 174, 125))) +
    disc(174, 125, 48, ink) + disc(174, 125, 39, gold) +
    ring(174, 125, 30, ink, 1.9) +
    repeat(18, i => disc(174, 90, 1.8, ink, turn(20 * i, 174, 125))) +
    star(174, 125, 28, paper, .48, 9) + disc(174, 125, 16, ink) + star(174, 125, 13, gold, .38);
  const plant =
    path('M210 243Q229 187 167 127L179 124Q249 190 228 243Z', ink) +
    path('M216 242Q221 206 206 178Q229 200 221 238Z', mid) +
    path('M222 229Q244 139 349 132C337 156 346 172 314 190L325 191Q302 210 266 204Q241 205 222 229Z', ink) +
    path('M230 211Q261 158 340 138L273 177L293 177L255 189L264 170Z', mid) +
    path('M223 222Q254 178 322 153L266 184L301 185L259 189Z', paper) +
    hatch(262, 200, 6, -1, 7, 11, -10, mid) +
    path('M219 248Q200 197 134 192Q89 197 63 182Q77 213 107 218L88 220Q112 245 169 235Q197 230 219 248Z', ink) +
    path('M203 236L159 210L121 217L146 206L81 194L159 202Z', mid) +
    path('M186 229L147 222L137 226L168 228ZM117 228L101 219L157 231Z', night ? gold : mid) +
    path('M227 227Q257 212 296 218L324 207Q306 242 262 233L269 240Z', ink) +
    path('M240 229L304 220L277 227Z', night ? gold : mid);
  const art =
    path('M0 0H400V43L0 153Z', night ? ink : mid) +
    (night ? path('M0 178L104 187L87 201L0 204ZM400 119L271 144L247 209L400 175Z', mid) : '') +
    path('M400 62L310 89L400 82ZM0 142L163 137L0 165Z', paper) +
    lights(night ? gold : paper, [[300, 53, 12], [326, 31, 2], [270, 65, 3], [62, 47, 3], [39, 95, 7]]) +
    path('M0 208L39 227L99 239L132 281L300 247L400 174V400H0Z', mid) +
    path('M0 240L86 280L268 284L336 246L400 221V400H0Z', ink) +
    path('M111 252H312L279 374H138Z', red) +
    path('M110 259L186 272L147 283L163 354L173 288L192 277L247 284L235 357L252 351L277 272L298 265L280 379H237L136 372Z', ink) +
    path('M94 242L313 239L325 258Q228 302 99 265Z', ink) +
    path('M93 237Q203 204 325 236L323 260Q209 285 97 258Z', red) +
    oval(209, 238, 116, 15, ink) +
    path('M106 239Q135 247 189 247Q133 249 106 239ZM244 247L309 240L286 246Z', mid) +
    path('M93 237Q135 217 220 223Q134 226 93 241ZM99 242Q146 260 259 252L159 262L102 255Z', paper) +
    hatch(269, 262, 4, -.6, 11, 5, -11, ink) +
    path('M113 266L270 271L241 284L151 277Z', ink) +
    path('M172 352L169 314Q170 282 198 283Q229 284 229 315L227 359Z', ink) +
    path('M187 352V310Q189 288 204 292Q223 298 218 352Z', gold) +
    path('M149 325L145 300L157 303L160 327ZM245 322L247 299L258 295L254 319Z', paper) +
    hatch(258, 333, 4, -1, 4, 13, -53, red) +
    path('M0 282H76Q109 282 109 318V343H131V368H79V316Q79 309 71 309H0Z', mid) +
    path('M0 286H78Q104 286 104 309Q98 292 78 292H0ZM83 311L88 314V358L84 355Z', paper) +
    path('M400 312H363V246Q363 218 390 218H400V238H389Q383 238 383 246V288H400Z', mid) +
    path('M368 286V240L375 228L373 281Z', gold) +
    path('M46 277H57V315H46ZM359 262H388V271H359Z', red) +
    path('M24 260H78V265H54V277H48V265H24ZM317 320V302H382V320Z', mid) +
    path('M22 259H76L28 263ZM318 302H361L318 307Z', paper) +
    actor('stem', plant + actor('corolla', group(daisy, 'transform="translate(174 125) scale(.92) translate(-174 -125)"'))) +
    path('M0 346Q104 371 180 347L226 341Q349 351 400 326V400H0Z', ink) +
    path('M32 400Q87 345 219 341Q113 355 108 400ZM278 363L400 340L366 356Z', red) +
    path('M96 382L143 354L127 367L144 364ZM6 386L116 360L62 381L76 370Z', mid) +
    hatch(272, 392, 10, -1, 10, 57, -28, mid) +
    actor('keeper', pilgrim(201, 347, 1.65, ink, red)) +
    hidden('sap', path('M195 337Q206 298 213 258Q224 207 189 165L211 179Q230 219 224 269Q221 324 195 337Z', gold) +
      star(217, 238, 22, paper) + star(201, 306, 14, paper)) +
    hidden('daylight', star(174, 125, 87, gold, .34, 9) + star(174, 125, 56, paper, .62, 9) +
      lights(paper, [[48, 145, 15], [319, 78, 19], [274, 199, 12], [130, 54, 11], [101, 205, 8]]));
  return { art, motion: {
    keeper: move(201, 334, pose(.21, 'translate(7px, -22px) scale(.1)', 0), pose(.77, 'scale(.1)', 0)),
    sap: flash(201, 332, pose(.08, 'scaleY(.02)', 0), pose(.31, 'scaleY(1)'), pose(.55, 'translateY(-69px)', 0)),
    stem: move(213, 242, pose(.17, 'scaleY(.85)'), pose(.48, 'scaleY(1.04) rotate(10deg)'), pose(.77, 'rotate(-5deg)')),
    corolla: move(174, 125, pose(.22, 'scale(.65) rotate(-12deg)'), pose(.45, 'scale(1.14) rotate(33deg)'), pose(.79, 'scale(.96) rotate(-5deg)')),
    daylight: flash(174, 125, pose(.29, 'scale(.08)', 0), pose(.47, 'translate(21px, -16px) scale(1.15)'), pose(.7, 'translate(40px,-54px) scale(1.48)'), pose(.92, 'translate(47px, -162px) scale(.76)', 0))
  } };
}

// A cedar's roots are the circulation of four hanging gardens. Water follows
// the curve of each parapet before falling to the next one.
function company(p) {
  const { ink, mid, paper, red, gold, night } = p;
  const leaf = night ? paper : gold;
  const crown =
    path('M123 163Q176 150 179 129L138 123L116 109L149 120L181 119L182 113L166 92L126 83L168 86L183 98L187 71L196 53L191 87L216 83L233 67L222 87L193 94L194 119Q252 116 270 89L258 106L231 121L197 129Q199 150 236 161L184 153Z', ink) +
    path('M184 80L179 66L153 66L158 62L117 60L147 53L139 50L171 43L188 33L213 36L228 44L260 48L247 53L273 57L236 61L232 66L194 66Z', ink) +
    path('M173 92L121 92L123 97L61 99L72 94L37 96L62 86L82 83L77 80L103 70L128 73L126 76L168 80Z', ink) +
    path('M206 94L224 80L244 79L238 76L275 68L287 72L302 72L312 80L345 87L331 89L373 93L339 99L319 97L321 102L279 96L293 102L243 98Z', ink) +
    path('M164 106L137 99L110 102L102 109L66 114L76 116L33 122L67 126L56 132L90 128L110 132L117 123L158 128Z', ink) +
    path('M207 126L240 116L247 107L278 108L289 115L315 117L311 122L335 128L288 127L302 132L262 130L270 135L213 133Z', ink) +
    path('M145 56L181 44L202 41L186 46L233 49L183 51L188 54ZM59 91L116 77L141 78L108 82L115 85ZM226 86L267 74L295 78L270 81L312 88L248 82ZM73 117L131 105L122 112L144 115ZM239 124L261 112L291 120L267 118Z', mid) +
    path('M160 154L184 139L186 100L192 142L211 154L188 145Z', leaf) +
    path('M90 96L121 89L153 91L119 92ZM247 90L275 84L342 94L285 89ZM164 58L201 50L223 54L196 54Z', mid) +
    path('M111 127L135 111L141 113L123 119ZM228 85L258 79L268 79L246 83Z', leaf);
  const terrace = (x, y, width, count) => {
    const step = width / count;
    return group(
      path(`M0 0Q${width / 2} 21 ${width} 0L${width} 54H0Z`, ink) +
      path(`M${width * .55} 14L${width - 3} 7L${width - 3} 43L${width * .61} 48Z`, mid) +
      path(`M0 4Q${width * .21} 13 ${width * .63} 12L${width * .64} 48L0 46Z`, paper) +
      cuts(count, ink, i => `M${Math.round(step * i + 7)} 48v-17a9 12 0 0 1 18 0v17Z`) +
      cuts(Math.floor(count / 3), leaf, i => `M${Math.floor(width - i * step - 13)} 39v-10l-5 4v9Z`) +
      path(`M-7 -2Q${width / 2} 19 ${width + 7} -2V6Q${width / 2} 30 -7 5Z`, ink) +
      path(`M-7 0Q${width / 2} 22 ${width + 7} 0L${width} 5Q${width / 2} 24 -7 3Z`, leaf) +
      repeat(count, i => {
        const bx = Math.round(step * (i + .45)), by = Math.round(8 * Math.sin(i * Math.PI / count));
        return at(bx, by, i % 2 ? .87 : 1,
          path('M-25 1L-17-5L-19-9L-6-9L-4-17L6-14L9-9L18-11L24 1Z', ink) +
          path('M-23 1L-4-10L-7-4L6-5L2-1Z', mid));
      }), `transform="translate(${x} ${y})"`);
  };
  const falls = 'M179 166Q203 155 211 172C221 181 204 192 217 202L222 209L222 237L236 253L233 286L248 301L246 329L261 342L207 348L213 302L203 290L206 255L195 238L197 209L187 203Z';
  const art =
    (night ? path('M0 60L400 73V150L0 130Z', mid) : '') +
    disc(213, 135, 110, night ? gold : red) +
    path('M0 69L170 34L0 56ZM400 43L304 46L263 55L400 52ZM400 144L227 138L400 154ZM0 147L154 133L0 160Z', night ? mid : paper) +
    (night ? lights(paper, [[105, 41, 4], [239, 16, 2], [308, 37, 6], [340, 45, 2], [61, 25, 2]]) : '') +
    path('M0 167L38 164L87 196L170 214L258 198L284 217L348 182L371 186L400 165V400H0Z', mid) +
    path('M0 231L138 270L314 234L343 215L360 220L400 193V400H0Z', ink) +
    terrace(136, 151, 104, 3) + terrace(104, 195, 170, 5) +
    terrace(75, 238, 232, 7) + terrace(35, 282, 308, 9) +
    actor('cedar', crown) +
    path('M0 302L170 334L269 333L400 306V400H0Z', ink) +
    path('M0 365Q231 318 392 351L245 356L363 364L168 371L278 380L0 400L132 369Z', mid) +
    path('M53 357L144 355L104 362ZM245 380L357 366L298 379L322 379L196 401Z', mid) +
    path('M111 363Q93 357 156 351Q111 357 119 363ZM112 381L210 367L186 373L267 373L174 377ZM267 354L363 350L298 354Z', leaf) +
    path(falls, mid) +
    path('M180 166Q205 159 205 185L202 197L213 205V238L227 253L223 286L237 302L233 330L251 337L206 344L215 302L206 288L210 253L200 238L202 211L190 199Z', paper) +
    path('M197 201L217 212L193 206ZM198 239L221 246L202 245ZM206 286L239 297L208 292ZM140 351L234 335L296 342L231 345L297 349L118 356L193 349Z', leaf) +
    path('M215 293L219 278L218 294L224 301L218 300ZM214 199L216 226L219 238L216 212ZM221 309L217 338L223 328L222 346L227 330Z', mid) +
    hidden('spring', path(falls, paper) +
      path('M155 331L210 340L193 290L226 326L260 296L253 334L323 319L259 351L144 361L205 344Z', paper) +
      path('M189 164L215 206L204 197L211 243L200 226L202 204ZM227 242L223 287L238 302L231 318V305L214 290Z', gold)) +
    actor('heart', path('M174 142Q164 126 180 119Q187 118 191 125Q201 115 208 126Q215 136 190 155Z', red, `stroke="${ink}" stroke-width="4"`) +
      path('M181 141Q173 129 184 125Q179 131 181 141ZM202 128Q210 135 195 146L202 138Z', paper)) +
    hidden('life', lights(gold, [[284, 133, 21], [107, 167, 18], [138, 292, 26], [298, 261, 20], [260, 71, 14]]) +
      lights(paper, [[75, 227, 14], [194, 195, 21], [228, 278, 18], [190, 132, 22]]));
  return { art, motion: {
    cedar: move(191, 157, pose(.17, 'scale(.94, .87)'), pose(.49, 'scale(1.12,1.16)'), pose(.73, 'scale(.99, .95)')),
    heart: move(190, 139, pose(.2, 'scale(1.65)'), pose(.43, 'translate(17px, 82px) scale(.78)'), pose(.67, 'translate(36px, 203px) scale(.2)', 0), pose(.72, 'scale(.1)', 0)),
    spring: flash(196, 162, pose(.19, 'scale(.6,.04)', 0), pose(.46, 'scale(1.55,1.02)'), pose(.86, 'translateY(50px) scale(1.9,1.12)', 0)),
    life: flash(215, 286, pose(.22, 'scale(.05)', 0), pose(.47, 'scale(1)'), pose(.92, 'translateY(-68px) scale(1.37)', 0))
  } };
}

// In the rotunda every seat is equally far from the lamp. The two dissenters
// leave through the same opening in the dome.
function council(p) {
  const { ink, mid, paper, red, gold, sky, night } = p;
  const glow = night ? gold : paper;
  const portico =
    path('M-5 249L41 220L71 215L107 226L165 206L205 219V390H-5Z', mid) +
    path('M0 279L204 254L204 336H0Z', ink) +
    path('M0 69Q71 150 201 144V182Q65 190 0 125Z', ink) +
    path('M0 99Q86 167 201 149V165Q83 173 0 110Z', mid) +
    path('M-2 103L47 142L45 163L36 166L29 298H-2Z', ink) +
    path('M20 155L35 162L29 258L16 273ZM0 120L36 151L0 131Z', paper) +
    path('M68 166L117 176L111 190L105 190L109 267L69 291L77 184Z', ink) +
    path('M74 181L111 188L105 191ZM92 190L103 191L105 272L89 274Z', paper) +
    path('M134 179H169L165 192L162 196L167 273L134 268L142 194Z', ink) +
    path('M151 188L160 194L162 258L153 257ZM140 184L168 186L155 188Z', paper) +
    path('M0 55Q65 128 178 141Q58 138 0 82ZM154 93Q143 108 145 142L133 140Q138 112 154 93ZM114 71Q68 76 43 103L32 96Q65 72 114 71Z', mid) +
    path('M69 112Q120 142 200 145Q96 148 69 112ZM31 79L72 57L98 57L61 66Z', gold) +
    path('M0 47Q58 33 127 49Q43 40 0 63ZM91 126L114 86L106 114L113 109L105 130Z', mid) +
    hatch(4, 151, 3, 1.5, 5, -5, 74, mid) +
    hatch(82, 195, 3, 1, 3, -4, 28, mid) +
    cuts(8, ink, i => `M${49 + i * 9} ${136 + i * 3}l6 1l-4 8Z`) +
    path('M63 154L72 170L111 179L122 172L119 182L69 176ZM135 186L169 192L161 197L139 190Z', mid);
  const councillor = (x, y, s, cloth, facing) => at(x, y, s,
    path('M-42 0L-31-47Q-29-58-18-62L-14-90Q-4-115 15-97L27-72L23-51L38-39L42 0Z', ink) +
    path('M-37-4Q-23-36-27-47L-9-60L-8-84Q3-101 14-89L22-75L6-79L9-62L19-55L35-16L11-38L17-9Z', cloth) +
    path('M-9-5L-4-50L-24-32L-7-56L2-55L6-38ZM-4-77Q9-81 24-65L19-54L12-49L4-60Z', ink) +
    path('M4-74L19-67L10-68ZM-18-21L-7-47L-11-24ZM6-46L16-39L20-25ZM-5-81Q1-101 10-90L1-89Z', facing) +
    path('M-3-52L12-49L9-41ZM-12-74L-5-91L-6-76Z', gold));
  const art =
    path('M0 0H400V90Q359 163 200 153Q28 139 0 90Z', ink) +
    path('M0 0H400V27Q330 7 200 20Q82 7 0 40Z', mid) +
    pair(portico) +
    pair(cuts(8, mid, i => `M${20 + i * 19} 0L${132 + i * 9} 58L${33 + i * 19} 0Z`) +
      lights(gold, [[65, 67, 5], [111, 106, 2], [88, 94, 3], [47, 50, 2]])) +
    oval(200, 73, 112, 43, ink) + oval(200, 73, 101, 35, gold) +
    oval(200, 68, 97, 34, ink) + oval(200, 75, 87, 27, sky) +
    (night ?
      path('M206 51A23 23 0 1 0 222 79A19 19 0 0 1 206 51Z', paper) +
      lights(paper, [[147, 72, 5], [249, 77, 3], [237, 67, 2]]) :
      disc(200, 74, 23, red) + star(200, 74, 22, gold, .32, 8)) +
    path('M182 107L166 262H234L218 107Z', glow) +
    path('M164 107L162 232L180 106ZM222 106L252 258L242 164Z', gold) +
    lights(night ? paper : gold, [[190, 136, 4], [209, 146, 3], [183, 167, 2], [201, 182, 9], [219, 196, 3]]) +
    councillor(137, 281, .65, red, paper) + mirror(councillor(137, 281, .65, mid, paper)) +
    actor('claim', councillor(74, 306, 1.12, red, paper)) +
    actor('challenge', mirror(councillor(74, 306, 1.12, mid, gold))) +
    path('M-4 309Q199 219 405 309V400H0Z', ink) +
    oval(200, 313, 172, 59, red) + oval(200, 297, 176, 53, ink) +
    oval(200, 294, 167, 46, gold) + oval(200, 296, 163, 43, red) +
    oval(200, 293, 137, 33, ink) + oval(200, 292, 127, 29, mid) +
    pair(path('M82 301L66 307L81 309L91 308ZM118 319L104 326L128 330L141 324Z', paper) +
      cuts(8, ink, i => `M${101 + i * 9} ${339 + i * 1.8}l-4 8l9 3Z`)) +
    path('M166 279L84 287L161 292L128 306L188 298L200 321L215 297L271 307L241 292L310 287L225 279Z', gold) +
    oval(200, 282, 43, 12, ink) +
    path('M178 254L197 248L220 252L206 268L219 281H182L193 268Z', ink) +
    path('M187 269H211L201 274L221 283H181L198 274Z', red) +
    actor('verdict', disc(200, 239, 26, ink) + disc(200, 239, 21, gold) +
      path('M204 257Q179 249 191 227L196 236Q201 229 201 219Q221 247 204 257Z', paper)) +
    pair(councillor(35, 404, 1.18, mid, gold) +
      path('M38 402L55 356L66 346L73 320L82 317L87 339L117 365L122 403Z', ink) +
      path('M55 371L79 339L106 369L79 352L71 384L71 358Z', red) +
      path('M64 349L71 339L75 318L78 337L89 350L76 343Z', paper) +
      hatch(85, 385, 5, 2, 5, -8, -22, mid)) +
    hidden('exchange',
      pair(path('M42 221L120 222L162 207L200 236L130 229L97 244Z', red) +
        path('M50 219L102 228L129 216L193 235L144 228L104 237Z', paper)) +
      star(200, 234, 85, gold, .26, 8) + star(200, 234, 56, paper)) +
    hidden('ruling', path('M167 91L229 91L210 231L191 231Z', gold) + star(200, 98, 66, paper, .3, 7));
  return { art, motion: {
    claim: move(74, 252, pose(.14, 'translate(12px,-5px)'), pose(.36, 'translate(113px,-14px) scale(.09)', 0), pose(.76, 'translateY(48px) scale(.3)', 0)),
    challenge: move(326, 252, pose(.25, 'translate(-14px,-6px)'), pose(.49, 'translate(-114px,-14px) scale(.09)', 0), pose(.78, 'translateY(48px) scale(.3)', 0)),
    verdict: move(200, 240, pose(.3, 'scale(.7)'), pose(.46, 'scale(1.77)'), pose(.72, 'translateY(-163px) scale(.32)', 0), pose(.77, 'scale(.1)', 0)),
    exchange: flash(200, 231, pose(.18, 'scaleX(1.3)', 0), pose(.43, 'scale(1.03)'), pose(.59, 'scale(.23)', 0)),
    ruling: flash(200, 222, pose(.4, 'scaleY(.1)', 0), pose(.61, 'scaleY(1)'), pose(.9, 'translateY(-150px) scale(.24)', 0))
  } };
}

export default { robot, brain, office, odysseus, moodscape, ecomute, femme, reachy, smartpot, company, council };
