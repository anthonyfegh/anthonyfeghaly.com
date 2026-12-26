// The people on the two sides of the clock.
import { path, line, disc, oval, ring, group, actor, star, repeat } from './brush.js';

const turn = (x, y, angle, body) => group(body, `transform="rotate(${angle} ${x} ${y})"`);
const pair = (body) => body + group(body, 'transform="translate(400 0) scale(-1 1)"');
const skyMarks = (colour, marks) => marks.map(([x, y, r]) =>
  r > 3 ? star(x, y, r, colour, .21) : disc(x, y, r, colour)).join('');

// Parallel knife strokes, tapering to a point.
function cuts(colour, n, x, y, dx, dy, u, v, width = 2) {
  const a = Math.abs(v) > Math.abs(u) ? width : 0;
  return path(repeat(n, i => `M${x + i*dx} ${y + i*dy}l${a} ${width-a} ${u-a} ${v-width+a}Z`), colour);
}

const move = (x, y, ...steps) => [x, y, { transform: 'none' },
  ...steps.map(([offset, transform, easing = 'ease-in-out']) => ({ offset, transform, easing })), { transform: 'none' }];
const hidden = (name, body) => group(body, `data-act="${name}" opacity="0"`);
const flare = (x, y, ...steps) => [x, y, { transform: 'none', opacity: 0 },
  ...steps.map(([offset, transform, opacity = 1]) => ({ offset, transform, opacity })),
  { transform: 'none', opacity: 0 }];

export default {
  // A little mischief above the rims. The walking stick is for emphasis.
  grandma(p) {
    const { ink, mid, light, paper, gold, red, night } = p;
    const roofs = path('M0 203L34 186 52 195V170L80 158V202L127 180 186 230 278 219 309 193V176L335 155 362 176V205L400 191V400H0Z', night ? mid : light)
      + path('M0 231L47 205V251L80 236V218L113 200 249 265 333 220V231L382 207V247L400 240V400H0Z', ink)
      + path('M15 237v14h6v-17M29 232v13h6v-16M374 240v19h-9v-15M391 235v13h6v-16', gold);
    const silver = disc(105, 82, 52, ink) + disc(110, 78, 46, paper)
      + path('M65 76Q68 34 119 31Q79 41 65 76M75 81Q88 37 136 42Q98 48 75 81M85 82Q107 49 143 54Q110 59 85 82M93 100Q46 101 55 69Q39 116 94 121Z', mid)
      + path('M96 243C101 180 53 145 91 92C131 34 229 44 256 94Q265 109 260 130L140 207 117 250Z', ink)
      + path('M99 196C46 108 129 35 216 70Q245 79 252 108Q225 99 193 107Q162 116 145 159Q128 149 111 170Z', paper)
      + path('M86 154C73 114 112 62 185 67C134 72 88 104 86 154M91 166Q102 93 203 76Q134 96 91 166M99 160Q135 99 211 86Q149 102 115 164M131 158Q149 113 190 105Q155 122 140 164M99 174Q88 193 112 223L111 184Z', mid)
      + path('M39 61L176 98 39 69Z', ink) + disc(47, 66, 10, gold) + disc(47, 66, 4, red)
      + line('M53 67L146 92', gold, 3);
    const face = oval(263, 171, 14, 21, ink) + oval(263, 171, 11, 18, gold)
      + path('M111 250L123 199Q99 192 106 164Q112 148 136 157L149 164Q157 125 194 106Q210 101 236 90L257 110L265 143L257 155Q267 171 277 179Q282 187 261 191L266 201L260 206L264 213L258 218Q263 243 246 249L205 246L203 279Z', ink)
      + path('M137 204L163 180L155 160Q164 129 199 110L234 98Q251 106 258 140L250 156L272 181L253 189L258 200L245 204L258 211L250 218Q257 240 241 242L194 232L176 259L129 237Z', light)
      + path('M157 156Q175 117 205 111L234 98Q249 110 256 135L233 132L217 136L240 136L251 145L243 158L269 181L250 183L243 175L236 190L249 200L232 201L213 192L191 198L161 178Z', paper)
      + path('M186 143Q217 118 245 142Q216 137 186 150M212 124L243 118L228 124M176 152L211 155L197 159L178 156M194 161Q215 145 239 155Q228 173 209 163L188 167L202 161Z', ink)
      + path('M204 158Q219 151 234 156Q223 163 204 158', paper) + disc(223, 157, 5, ink) + disc(225, 155, 1.8, paper)
      + path('M196 174Q218 168 235 168Q216 177 196 174M239 181L248 188L241 192M216 190Q231 195 237 224L229 206M215 201Q235 209 258 198L250 206L258 210Q231 213 215 201M234 219L247 217L240 222M248 172L258 186L247 181M198 203Q212 218 224 222L210 212M237 229L246 226L240 230M195 134L204 128L219 127M176 167L194 162L186 167M159 198Q170 227 209 234L178 231L163 248L122 225L133 195Z', ink)
      + path('M237 208L257 205L254 212Q247 216 237 208', red)
      + path('M140 180Q120 151 114 168Q109 186 132 196L146 188L126 182Q119 170 127 171Z', paper)
      + cuts(ink, 6, 159, 186, 4, 2, 14, 23, 1.4)
      + disc(129, 195, 6, gold) + path('M129 200L119 221 129 233 139 220Z', gold) + disc(129, 220, 4, red);
    const spectacles = line('M128 157L193 185M242 178Q249 168 262 174', ink, 6)
      + line('M126 156L193 184M242 178Q249 168 262 174', gold, 3)
      + ring(218, 187, 25, ink, 6) + ring(218, 187, 25, gold, 3)
      + path('M198 187Q197 204 216 207Q202 203 198 187', paper);
    const fringe = [[35,380,-35],[56,366,-33],[78,352,-28],[101,340,-25],[125,329,-22],[149,319,-21],[174,311,-17],[198,304,-15]]
      .map(([x,y,a]) => turn(x, y, a, path(`M${x} ${y-11}l9 11 -9 11 -9 -11Z`, light) + disc(x,y,3,ink))).join('');
    const shawl = path('M-9 406Q-1 298 55 264L92 211Q112 205 159 245L220 264L242 296L274 328L363 347L405 408Z', ink)
      + path('M0 384Q6 287 65 266L95 219Q118 221 153 251L214 271L251 323Q143 362 70 400H26L94 344Z', mid)
      + path('M10 329L64 272L96 229L120 241L75 304L161 259L197 274Q72 307 10 377L60 310Z', light)
      + path('M0 372Q75 301 212 277L224 291Q100 313 0 394M38 400Q141 340 249 325L252 334Q172 344 78 400', ink)
      + line('M9 375Q89 309 212 283M32 405Q132 338 247 322', gold, 2.5)
      + fringe
      + disc(219, 289, 25, ink) + ring(219, 289, 21, gold, 2.5)
      + star(219, 289, 18, gold, .55, 8) + disc(219, 289, 7, red);
    const walkingStick = line('M302 310L330 237C342 202 285 189 281 222', ink, 23)
      + line('M302 301L328 235C338 203 287 195 281 222', gold, 9)
      + line('M296 206Q322 197 332 222', paper, 3)
      + disc(281, 223, 9, gold) + disc(281, 223, 4, red)
      + path('M246 328L269 268L281 248L293 240L308 242L338 251L344 261L343 272L335 279L333 289L325 297L315 299L298 317L300 346Z', ink)
      + path('M263 314Q272 284 283 256L296 246L336 256L338 265L304 257L289 263L303 262L335 271L331 279L301 271L292 276L302 276L328 285L323 292L300 285L316 296L296 306L284 329Z', light)
      + path('M269 300L283 255L296 246L336 256L338 265L304 257L289 263L303 262L335 271L331 278L301 270L288 275L301 276L323 284L313 287L291 283Z', paper)
      + path('M213 480L229 303L259 284L312 320L326 490Z', ink)
      + path('M234 353L237 307L258 294L301 322L300 341L250 317Z', mid)
      + line('M237 312L256 301L301 329', gold, 3) + disc(257, 312, 4, gold)
      + cuts(mid, 7, 242, 335, 7, 5, 11, 47, 2.5)
      + path('M336 248L346 260L338 285L339 265Z', light)
      + path('M306 307L324 298L298 485L272 484Z', ink)
      + path('M309 307L318 304L289 481L280 481Z', gold)
      + path('M309 322L312 307L313 325L303 375Z', paper)
      + line('M305 333L318 335M304 339L317 341',mid,3);
    return {
      art: disc(205, 163, 156, night ? light : gold) + ring(205, 163, 165, night ? gold : mid, 1.5)
        + skyMarks(night ? paper : ink, [[31,137,9],[350,94,11],[379,115,2],[309,46,3],[176,29,5]])
        + roofs + silver + face + spectacles + shawl
        + actor('cane', walkingStick)
        + hidden('snap', path('M328 160L303 94 341 145 360 81 355 151 397 131 366 169 396 186 354 186 328 211 334 179 281 163Z', red) + star(347,165,35,paper,.24,5))
        + hidden('glint', star(234, 168, 36, paper, .18)),
      motion: {
        cane: move(259, 385, [.22,'rotate(-9deg)','ease-in'], [.45,'translate(-8px,-42px) rotate(10deg)','ease-out'], [.65,'rotate(-4deg)']),
        snap: flare(347, 165, [.32,'scale(.1)',0], [.45,'scale(1.1)'], [.69,'scale(1.3)',0]),
        glint: flare(234, 168, [.23,'scale(1.25)'], [.44,'rotate(35deg) scale(.6)'], [.64,'scale(.1)',0])
      }
    };
  },

  // Bert banks to collect a straggler. The horizon is upside down in the glass.
  bert(p) {
    const { ink, mid, light, paper, gold, red, night } = p;
    const spar = path('M-55 -43L83 -37Q134 35 155 124L187 306L116 326Q88 278 18 297Q27 244 -40 236Z', ink)
      + path('M-44 -33L78 -31Q134 69 141 132L174 302L126 313Q94 268 31 284Q34 234 -32 222Z', paper)
      + path('M-20 0L55 53L107 41L126 98L67 78L-22 88M-18 148L95 114L118 162L3 216L63 172L112 174L122 223L35 277L41 250L-15 224Z', night ? light : gold)
      + path('M65 -38L85 -34Q140 49 165 204L188 297L163 298L118 73Z', mid)
      + path('M114 26L-41 125L-42 116L108 19ZM145 121L-19 229L-17 216L136 115ZM162 203L25 288L33 273L157 195Z', ink)
      + line('M70 -32L35 278M110 23L14 212M116 54L73 272M136 125L33 279', ink, 2)
      + line('M75 -30Q130 71 150 185', gold, 3)
      + disc(112, 24, 5, gold) + disc(142, 120, 5, gold);
    const scarf = path('M195 276C114 245 81 207 21 222L-30 241L-8 263L-39 297Q35 239 93 268L161 300Z', ink)
      + path('M167 265C108 254 67 196 -26 244L-3 251L-14 269Q36 229 120 270L26 259L-22 310Q67 272 177 298Z', paper)
      + path('M14 262Q60 234 147 280L118 263Q58 220 14 262M-14 306Q57 249 131 281Q65 265 -14 306', red);
    const coat = path('M-40 421Q40 339 121 301L150 254L236 236L281 299L325 421Z', ink)
      + path('M-4 423Q50 347 129 316L137 301L174 324L93 336L57 371L176 330L102 399L168 368L124 420Z', mid)
      + path('M100 353Q205 278 239 418L156 419L198 396Q219 315 100 353M204 305L245 350L244 316L270 329L248 292Z', mid)
      + path('M79 411Q135 349 185 341L207 358Q148 368 116 409Z', gold)
      + path('M90 409Q144 354 187 347L197 354Q147 362 106 409Z', ink)
      + line('M173 334L179 376L211 367L201 327Z', ink, 6)
      + line('M173 334L179 376L211 367L201 327Z', gold, 2.5)
      + cuts(ink, 6, 59, 383, 6, -3, 24, -25);
    const cap = path('M156 249Q119 196 134 134C151 58 232 45 278 93L298 143L279 235L252 264L207 287Z', ink)
      + path('M141 160Q127 91 198 75Q238 61 275 101L230 112L199 130L163 160Z', mid)
      + path('M148 137Q151 91 203 77L229 75Q185 85 148 137M175 126Q187 91 230 82Q244 81 262 95Q224 76 175 126', light)
      + path('M166 151Q181 95 221 73L236 74Q187 104 177 145M252 82Q212 96 206 132L200 132Q205 97 252 82', ink)
      + path('M135 154L225 121L225 155L131 185Z', ink)
      + line('M136 161L229 128M138 177L222 148', light, 2)
      + path('M147 182Q173 144 204 165L224 248L177 267L159 232Z', mid)
      + oval(181, 203, 25, 31, ink) + oval(181, 203, 17, 24, ink) + ring(179,201,16,light,1.6) + disc(179, 201, 7, gold)
      + line('M154 184Q185 140 207 180L215 236', gold, 1.6);
    const face = path('M215 160L216 117L277 106L294 154L319 184Q321 192 301 197L303 208L297 212L302 218L296 223L298 236L286 250L228 244L205 203Z', ink)
      + path('M220 168L282 133L287 160L313 185L292 192L298 203L278 210L296 216L289 221L290 234L281 243L238 234L218 211Z', light)
      + path('M229 182L282 154L283 173L310 186L287 186L274 180L250 203L228 198M280 221L288 220L288 235L279 239L268 230Z', paper)
      + path('M269 176L283 183L278 190L291 193L288 198L275 195L262 202L264 192M260 199Q276 208 297 202L281 211L270 209M272 216L294 214L283 220M221 176L227 219L268 242L222 227Z', ink)
      + cuts(ink, 7, 231, 209, 5, 3, 6, 13, 1.7);
    const goggles = oval(295, 140, 22, 32, ink) + oval(296, 139, 17, 26, gold)
      + oval(296, 140, 12, 22, ink) + path('M293 157Q278 137 300 119Q284 140 293 157', paper)
      + path('M198 151L206 118L252 105L282 128L305 130L303 141L271 150L259 175L217 179Z', ink)
      + disc(241, 144, 40, ink) + disc(241, 144, 34, gold) + disc(241, 144, 28, ink)
      + path('M214 143A27 27 0 0 1 265 132L246 139L239 133L237 143L224 144L221 140Z', paper)
      + path('M219 157L263 139L242 151L257 148L239 161L241 155L228 165Z', light)
      + line('M210 143A31 31 0 0 1 243 113M268 162L277 148', paper, 2.5)
      + disc(201, 143, 6, gold) + disc(276, 137, 4, gold);
    const glove = path('M220 460L296 327L288 283Q295 269 305 284L315 309L333 295L345 263Q351 252 358 265L356 282L370 266Q383 265 378 282L387 278L390 296L396 298L394 310L357 343L340 349L335 460Z', ink)
      + path('M293 322L288 283Q295 269 305 284L314 302L296 282ZM331 295L345 263Q351 252 358 265L351 263L347 273ZM360 280L370 266Q384 263 378 282L373 269ZM381 282L388 276L393 305Z',night ? light : ink)
      + path('M299 323L297 287L310 313L326 319L310 318L333 337L355 322L340 340L320 347Z', mid)
      + path('M337 303L352 268L352 290L343 308M347 310L373 276L365 300L354 315M359 321L383 285L379 302ZM370 320L390 302L386 311Z', light)
      + path('M196 440L279 330L338 372L334 440Z', mid)
      + path('M267 355L278 339L330 375L324 384Z', gold) + disc(286, 357, 5, ink);
    const glider = path('M293 254L377 191L364 234L340 261L330 241Z', ink)
      + path('M305 248L370 199L361 229L335 232L356 212L327 237Z', paper)
      + path('M335 238L358 234L342 254Z', red);
    return {
      art: disc(255, 123, 105, night ? gold : paper)
        + path('M0 350L400 113L212 236L400 157L318 204L400 183L400 191L0 402Z', night ? mid : gold)
        + skyMarks(night ? paper : ink, [[181,36,7],[167,24,2],[381,114,5],[118,60,3],[369,66,2]])
        + actor('sail', spar) + coat + actor('silk', scarf)
        + turn(221, 181, -18, cap + face + goggles)
        + path('M126 262Q178 253 204 238L249 234L269 262L259 295Q202 330 136 291Z', ink)
        + path('M134 267L200 253L245 239L264 264Q222 295 167 286L226 296L256 279L252 291Q196 320 144 286Z', paper)
        + path('M152 281L223 271L254 252Q239 280 152 281', light)
        + actor('catch', glove) + actor('return', glider)
        + hidden('sun', star(246, 115, 41, paper, .19)),
      motion: {
        sail: move(148, 286, [.24, 'rotate(7deg)'], [.48, 'rotate(-15deg)'], [.78, 'rotate(3deg)']),
        silk: move(157, 280, [.18, 'rotate(-9deg)'], [.55, 'rotate(21deg)'], [.83, 'rotate(-5deg)']),
        catch: move(285, 390, [.29,'translateY(7px) rotate(7deg)'], [.52,'translateY(-12px) rotate(-10deg)']),
        return: move(334, 221, [.16,'translate(23px,-58px) rotate(30deg) scale(.83)','ease-in'], [.35,'translate(-4px,-4px) rotate(-8deg) scale(1.15)','ease-out'], [.5,'translate(-30px,47px) rotate(-18deg) scale(.85)'], [.68,'translate(-28px,52px) scale(.62)']),
        sun: flare(246, 115, [.28,'scale(.1)',0], [.5,'rotate(20deg) scale(1)'], [.67,'scale(.1)',0])
      }
    };
  },

  // Three swifts returning to the same patch of sky.
  dreamer(p) {
    const { ink, shade, mid, light, paper, gold, night } = p;
    const moon = path('M177 22C-38 40 -62 339 143 384C257 410 369 338 390 192C293 372 16 236 177 22Z', ink)
      + path('M159 30C-32 63 -43 338 148 377C254 398 350 333 382 218C284 378 29 232 159 30Z', night ? gold : paper)
      + path('M161 34C43 132 92 315 262 315Q340 299 373 237Q261 385 118 286Q8 177 161 34', night ? paper : gold)
      + path('M31 231Q1 102 134 41Q-23 105 47 280L61 311L40 239M54 277Q87 337 160 354Q85 322 54 277M30 129Q44 85 99 60Q54 93 30 129', ink)
      + path('M50 223C39 172 60 110 118 69Q64 142 64 188L81 205L63 205L70 237Z', gold)
      + star(60, 186, 23, shade, .28, 6) + disc(60, 186, 6, paper)
      + skyMarks(shade, [[42,149,2],[67,130,7],[86,267,10],[73,250,2],[105,283,3],[116,300,6]]);
    const robe = path('M42 419Q58 339 134 312L140 279L162 247L177 193L280 144Q269 210 330 263L404 314V421Z', ink)
      + path('M57 408Q106 309 199 308L256 273L291 244Q310 280 399 322L408 410Z', shade)
      + path('M68 400Q134 318 251 314Q311 313 279 257Q363 290 403 332L404 362Q327 297 302 302L343 354Q265 296 133 398L257 338Q145 367 111 413Z', mid)
      + path('M209 405Q305 341 344 353L277 364L325 366L253 400Z', ink)
      + skyMarks(gold, [[319,324,8],[333,330,2],[358,349,12],[262,375,6],[289,374,2],[161,384,4],[372,376,2]]);
    const face = path('M233 244C210 239 196 266 178 274L154 257L155 237Q126 239 119 227L120 211L112 206L113 198L109 192L114 182L97 176L121 150Q115 127 157 101Q218 70 256 140L264 223Z', ink)
      + path('M225 223L179 268L162 251L169 225L135 231L124 226L125 212L119 204L126 200L115 193L121 180L105 173L129 151Q126 127 160 108L214 120L229 168L207 190Z', light)
      + path('M108 173L130 151Q118 130 163 109L196 125L202 165L188 194L143 224L128 221L128 214L140 205L116 193L121 180L137 171Z', paper)
      + path('M121 156L132 137Q149 125 174 138L148 136L137 142M125 157Q148 175 169 149L164 160L173 159L162 165L169 167L152 169Q133 170 125 157M119 181L133 173L141 177L134 177L127 182M117 202L143 198L136 205L126 207M133 213L144 209L141 214M163 227L190 211L165 246Z', ink)
      + path('M114 196L126 193L144 200L116 201L128 202L138 201L123 207L117 205Z', mid)
      + cuts(mid, 5, 161, 178, 4, -2, -5, 12, 1.4)
      + path('M178 120Q201 133 185 167Q203 157 200 144Q209 184 192 205L207 190C185 207 222 233 184 249Q244 247 251 204L271 249Q304 212 265 155L220 120Z', ink)
      + path('M216 174Q207 149 223 156Q240 161 215 191L229 177L224 164Z', light)
      + path('M237 177Q246 200 211 236Q259 213 237 177M248 165Q282 216 231 256Q293 230 248 165M260 181Q277 193 279 219Q293 193 260 181', mid);
    const cap = path('M144 112Q176 36 275 82Q353 111 342 222L321 177Q286 117 247 158L234 175L193 142Z', ink)
      + path('M152 113Q188 44 274 88Q334 113 339 202Q300 105 246 150Z', shade)
      + path('M160 106Q211 50 288 100Q217 68 180 115L208 104L196 135Z', mid)
      + path('M211 142Q252 96 291 114L270 116L301 134Q254 123 247 153Z', mid)
      + path('M136 112L151 91Q207 84 253 156L240 180Q203 124 136 112Z', ink)
      + path('M147 108L155 97Q211 97 247 158L241 170Q213 124 147 108Z', paper)
      + cuts(light, 5, 203, 116, 5, 4, -6, 10)
      + star(233, 95, 12, gold, .27, 6) + disc(253, 99, 2, paper) + star(309, 130, 5, gold)
      + line('M337 198L339 223', ink, 4) + disc(339, 226, 14, ink) + disc(339, 226, 10, gold)
      + star(339, 226, 8, paper);
    const hands = path('M191 252L239 219L285 258L245 299L173 317L137 302L126 273Z', ink)
      + path('M144 277Q217 264 240 228L280 258L236 290L193 298Z', paper)
      + path('M213 269L230 245L226 281L249 243L244 274L271 256L246 285L202 290Z', light)
      + path('M51 420L87 329L126 312L168 310L213 276L248 273L261 278L245 284L282 286L303 295Q314 304 297 306L303 313L296 320L275 322L267 333L248 328L207 339L183 358L140 421Z', ink)
      + path('M158 321L213 283L247 278L224 288L280 291L301 301L273 297L231 298L275 303L294 313L274 313L228 308L267 316L265 324L236 320L201 328L176 351Z', light)
      + path('M177 314L211 286L244 279L223 289L278 292L297 300L266 296L212 300L269 303L292 312L247 307L218 307L254 318L207 314L183 327Z', paper)
      + path('M29 416Q65 326 150 298L193 359L149 410Z', ink)
      + path('M43 411Q74 338 141 313L169 357L118 410L146 358Z', mid)
      + line('M134 319L165 363M123 328L152 368', gold, 3)
      + star(113, 358, 17, paper, .23, 6);
    const swift = path('M-28 -9Q-8 -8 2 2Q3 -11 27 -18Q9 -4 8 5L16 7L4 9L-13 19L-6 8L-19 9L-5 4Z', night ? paper : ink);
    return {
      art: path('M0 0H400V94Q341 31 280 49T125 79L0 157Z', night ? shade : light)
        + skyMarks(night ? paper : shade, [[40,55,9],[66,39,2],[114,28,3],[383,177,7],[372,181,2],[305,68,2],[351,114,3]])
        + actor('cradle', moon) + robe
        + actor('sleep', group(path('M135 132L151 99L178 122L153 131Z', ink) + turn(193, 171, 20, face) + star(216, 190, 7, gold) + cap, 'transform="translate(9 1)"'))
        + hands
        + actor('flight', group(swift, 'transform="translate(174 54) scale(.6)"')
          + group(swift, 'transform="translate(223 41) rotate(14)"')
          + group(swift, 'transform="translate(280 53) rotate(36) scale(.7)"'))
        + hidden('omens', skyMarks(gold, [[138,81,27],[218,49,34],[294,77,26]])),
      motion: {
        cradle: move(207,203,[.22,'rotate(-4deg)'],[.52,'rotate(12deg)'],[.8,'rotate(-3deg)']),
        sleep: move(185,242,[.42,'translate(5px,-11px) rotate(6deg)'],[.8,'translateY(3px)']),
        flight: move(227,180,[.17,'rotate(-7deg)'],[.48,'rotate(57deg) scale(1.1)'],[.76,'rotate(18deg)']),
        omens: flare(218,160,[.22,'rotate(-14deg) scale(.7)',0],[.45,'rotate(-9deg) scale(1.05)'],[.7,'scale(1.35)',0])
      }
    };
  },

  // The visitor brought a very small model of the town.
  lemar(p) {
    const { ink, mid, paper, gold, red, night } = p;
    const jade = night ? '#89dcb6' : '#76bb99';
    const orbit = oval(180, 317, 236, 51, ink)
      + oval(180, 314, 229, 35, mid) + oval(173, 310, 209, 25, ink)
      + path('M-27 313Q177 380 429 298Q349 388 99 417L-37 407Z', ink)
      + path('M0 340Q200 394 400 329L349 370L222 401L74 403L0 371Z', mid)
      + repeat(11, i => {
        const x = -18 + 44*i, y = 381 - (x-180)**2/1150;
        return oval(x,y,14,7,gold) + oval(x-2,y-2,8,4,paper);
      })
      + path('M3 322Q48 284 93 266L129 194L200 193L200 271L276 328Q128 352 3 322Z', ink)
      + path('M24 317L89 274L142 308L131 288L201 317L245 311L258 325L153 334Z', mid)
      + path('M109 260Q147 303 213 265L219 279Q164 318 103 275Z', gold)
      + path('M114 265Q156 304 213 271L217 279Q162 315 110 275Z', ink);
    const head = path('M137 101Q115 46 176 39Q123 60 152 98Z', ink)
      + disc(173, 40, 16, ink) + disc(173, 40, 11, gold) + disc(170, 37, 5, paper)
      + path('M63 176C43 113 86 60 163 66C247 66 272 130 230 197L194 245Q179 261 160 250Q85 220 63 176Z', ink)
      + path('M69 148C62 90 112 69 171 73C235 80 260 127 224 191L191 236Q178 253 158 237L119 190Z', jade)
      + path('M72 128Q112 58 206 87L169 86L120 105L155 85Q111 93 72 128M183 208L207 146L185 161L169 132L173 159L158 145Z', paper)
      + path('M79 167Q107 225 161 233L170 246L123 224L88 199M74 160L111 131L159 164Q127 99 74 135M196 157Q214 112 238 111Q212 105 196 130M153 216Q167 226 191 211L178 221L164 223Z', ink)
      + path('M82 150Q126 120 166 204Q106 212 82 150M195 198Q188 143 239 127Q243 180 195 198', ink)
      + path('M98 150Q126 140 151 182L132 170L119 172L108 161M201 177Q210 146 232 139L227 152L221 150Z', mid)
      + star(131, 171, 14, paper, .2) + star(219, 152, 10, paper, .2)
      + path('M116 188Q135 196 155 195Q130 203 116 188M201 189L230 161Q218 181 201 189', gold)
      + cuts(ink, 6, 96, 197, 6, 4, 9, 12, 1.3)
      + disc(179, 206, 2, ink) + disc(184, 205, 1.4, ink);
    const palm = path('M167 337L218 275L244 267Q268 241 269 220Q268 211 259 208Q253 197 268 197Q291 201 276 238L280 247L318 236L339 213Q348 198 356 207L354 220L367 211Q382 209 379 226L366 235L372 239Q379 252 357 255L331 269L294 283L270 341Z', ink)
      + path('M212 317L245 275Q279 245 274 215L262 204Q292 198 271 251L286 257L320 240L347 211L341 229L315 250L347 234L372 218L367 227L325 258L365 243L326 266L288 276L269 317Z', jade)
      + path('M245 275L262 255L261 267L297 265L278 273L273 302Z', ink)
      + path('M157 363L201 272L232 265L284 306L270 363Z', ink)
      + path('M171 350L222 277L265 310L193 344L243 310L223 296Z', mid)
      + line('M225 269L279 310', gold, 4);
    const tower = path('M254 161L311 127L357 157L337 168V208L293 221L270 203V172Z', ink)
      + path('M297 166L331 158V204L297 213Z', paper)
      + path('M276 170L291 177V212L276 200Z', mid)
      + path('M266 160L311 134L344 155L294 170Z', red)
      + path('M304 190Q304 171 312 176V195L304 198ZM317 184Q317 169 325 169V191L317 193ZM280 178L287 182V196L280 192', ink);
    return {
      art: path('M0 0H400V68L212 269L0 320Z', night ? mid : red)
        + ring(228,179,154,gold,2) + ring(228,179,168,night ? red : ink,1)
        + skyMarks(paper, [[45,89,3],[279,59,10],[261,24,2],[358,97,5],[378,75,2],[43,207,8],[17,244,3]])
        + orbit + actor('nod', head)
        + hidden('rift', path('M300 232L250 99L300 143L326 26L323 138L393 53L332 198L336 237Z', gold)
          + star(308,157,92,paper,.23,7))
        + actor('house', group(tower, 'transform="translate(1 -12)"'))
        + hidden('ruin', path('M273 144L247 136L259 115ZM296 124L288 101L306 87L324 110ZM330 155L368 114L357 158ZM288 181L267 196L269 161ZM321 200L343 169L359 180Z', ink)
          + path('M288 102L307 85L328 107Z', red) + star(312,154,37,gold,.2))
        + actor('hand', palm),
      motion: {
        nod: move(165,253,[.19,'rotate(-4deg)'],[.49,'rotate(5deg)']),
        hand: move(232,344,[.23,'rotate(5deg)'],[.44,'translate(4px,-16px) rotate(-6deg)'],[.7,'rotate(3deg)']),
        house: move(310,179,[.26,'translateY(-15px)','ease-in'],[.41,'translateY(-29px) scale(.02)'],[.68,'scale(.02)','ease-out'],[.88,'scale(1.09)']),
        rift: flare(309,205,[.24,'scaleY(.1)',0],[.44,'scaleY(1)'],[.62,'scaleY(.3)',0]),
        ruin: flare(310,157,[.33,'scale(.25)',0],[.45,'scale(1.14)'],[.69,'translateY(-42px) scale(1.63)',0])
      }
    };
  },

  devil(p) {
    const { ink, shade, mid, paper, gold, red, night } = p;
    const horns = path('M123 150Q2 95 104 11Q83 67 169 90L223 77Q295 65 269 7Q362 58 276 135Z', ink)
      + path('M119 133Q53 79 91 32Q65 89 133 122M289 32Q328 61 271 113Q314 54 289 32', mid)
      + path('M95 70L79 88L90 68M106 80L91 101L114 82M119 89L104 111L126 93M281 65L299 71L285 72M272 77L292 84L276 84', gold)
      + (night ? path('M81 107Q36 65 104 11Q58 71 81 107M269 7Q353 44 283 122Q336 48 269 7', red) : '');
    const wig = path('M80 213Q55 172 90 143Q83 105 121 87Q143 60 180 72Q213 40 245 77Q288 85 278 143L294 185L261 253L87 260Z', ink)
      + path('M96 146Q88 101 126 96Q150 63 183 83Q214 51 239 84Q278 90 271 144L226 121L142 156Z', paper)
      + path('M115 135Q105 109 139 94Q116 116 121 134M142 125Q138 96 177 90Q148 107 153 124M181 114Q176 79 216 76Q190 89 190 112M232 85Q246 86 250 116L234 110Z', mid)
      + repeat(3,i => {
        const x = 95 + 5*i, y = 151 + 40*i;
        return oval(x+20,y,47,26,ink) + oval(x+19,y,41,21,paper)
          + path(`M${x+6} ${y+17}c-29 3 -31 -32 -6 -33 24 -1 19 29 1 26 -14 -3 -8 -21 2 -16 -9 2 -6 14 3 8 8 -7 -6 -17 -14 -8q-10 17 14 23`, shade);
      })
      + repeat(3,i => oval(269-i*4,144+i*36,26,23,ink)+oval(269-i*4,144+i*36,20,17,paper)+oval(270-i*4,145+i*36,9,10,mid));
    const judge = path('M129 151L136 120Q166 126 217 93Q239 115 259 103L263 155L251 182L249 213L211 262L148 221L136 186Z', ink)
      + path('M143 148L145 128Q180 130 217 104L237 117L253 112L256 155L245 182L242 209L214 239L169 211L160 179Z', red)
      + path('M142 146L204 164L186 177L194 204L173 188L183 216L158 201L149 176L138 185L110 163L138 166M225 167L239 179L252 171L232 192Z', shade)
      + path('M156 138L184 143L213 164L198 186L204 166L174 162ZM221 153L259 122L238 157L224 166L233 181L210 193L201 186L221 181Z', ink)
      + path('M171 149L201 161Q184 164 171 149M227 155L247 142Q240 156 227 155', gold)
      + path('M215 119L214 151L199 132M225 125L219 146L249 121M208 171L216 160L221 178L211 181', gold)
      + path('M174 184Q199 211 243 191Q217 227 189 205ZM189 216L217 227L231 214L212 256Z', ink)
      + path('M185 196Q209 206 235 195Q214 212 185 196', paper)
      + cuts(ink, 4, 159, 165, 5, 3, 5, 11, 1.4);
    const robe = path('M-12 411L17 303L113 262L147 222L202 247L256 212L259 253L348 298L420 409Z', ink)
      + path('M0 410L42 304L124 269L91 330L111 312L65 406M225 279L311 397L254 295L313 358L278 291L257 270Z', shade)
      + path('M131 405L198 271L235 282L278 414Z', red)
      + path('M139 222L202 248L252 221L241 257L222 265L251 333L220 340L207 266L200 343L161 331L193 265L139 251Z', paper)
      + path('M136 231L192 267L164 279L116 251L105 292L123 312L74 373L142 312L116 285L129 266L171 294L194 266Z', mid)
      + disc(211,258,10,ink) + disc(211,258,6,gold);
    const finger = path('M279 456L279 328L292 296L280 270L274 239L286 222L290 188L315 138L334 126L325 158L311 190L310 212L326 210L343 217L355 224L365 251L357 279L330 300L342 318L381 452Z', ink)
      + path('M295 315L300 294L287 268L282 241L302 216L296 192L319 144L311 178L302 194L305 220L317 240L305 248L306 269L315 252L327 246L326 233L314 220L324 218L336 233L335 252L348 235L354 249L338 270L319 295L322 312Z', red)
      + path('M289 242L303 226L310 239L300 238L290 259M301 190L319 145L315 173Z', gold)
      + path('M276 453L276 299L336 299L389 450Z', ink)
      + path('M282 309L335 305L343 329L287 336Z', paper) + disc(319,319,6,gold);
    const barb = path('M-87 369C9 279 69 383 129 347L104 330L200 318L148 379L144 355C61 396 33 313 -74 392Z', red, `stroke="${ink}" stroke-width="7" paint-order="stroke"`);
    return {
      art: path('M0 0L203 280L131 0L220 231L332 0L254 237L400 70V400H0Z', night ? mid : gold)
        + horns + wig + judge + robe
        + actor('tail', barb)
        + actor('objection', finger)
        + hidden('sentence', path('M301 184L315 113L288 111L330 6L314 79L350 68Z', paper)
          + star(312,135,57,gold,.18,6) + star(312,135,36,paper,.24)),
      motion: {
        objection: move(311,308,[.23,'rotate(9deg)','ease-in'],[.44,'translate(-4px,-32px) rotate(-7deg)','ease-out'],[.72,'rotate(4deg)']),
        tail: move(47,356,[.16,'translateX(-40px)'],[.48,'translate(104px,-15px) rotate(-14deg) scaleX(1.3)'],[.77,'translateX(25px)']),
        sentence: flare(311,137,[.33,'scaleY(.04)',0],[.45,'scale(1)'],[.65,'scaleY(1.36)',0])
      }
    };
  },

  // The cracks in the sky are much easier to see through her glass.
  checker(p) {
    const { ink, mid, light, paper, gold, red, night } = p;
    const hair = disc(118, 84, 58, ink)
      + path('M78 113Q41 41 127 29Q56 52 78 113M84 98Q73 38 147 43Q89 49 84 98M99 81Q104 48 156 53L126 61Z', mid)
      + line('M49 115L167 47', gold, 3) + star(170,45,10,gold,.57,8)
      + path('M58 419Q-30 358 45 244Q61 227 62 186C49 51 201 26 261 104Q289 137 280 210L321 379Z', ink)
      + path('M35 286C113 232 19 140 143 85Q58 138 93 225Q92 270 35 286M87 158Q110 67 211 85Q130 84 87 158M41 313Q106 270 107 214L108 255Z', mid);
    const collar = path('M0 400L41 303L113 262L134 206L234 220L249 273L348 308L423 404Z', ink)
      + path('M56 293L106 223L151 277L197 290L281 213L304 289L200 348Z', paper)
      + path('M0 362L45 301L87 309L62 317L130 350L92 319L161 316L185 352L205 338L246 305L264 369L303 328L356 353L379 408H0Z', mid)
      + path('M0 394L16 356L51 326L26 357L64 344L48 364L127 372L96 385L163 389L79 400H0M138 408L176 363L194 362L270 409Z', ink)
      + line('M94 265L164 316L199 331L244 282', ink, 6)
      + disc(185,345,13,ink) + star(185,345,10,gold,.5,6);
    const face = path('M84 152L170 95L247 112L268 192L238 265L189 308L161 296L114 257L109 231L85 215Z', ink)
      + path('M109 160Q167 136 192 95Q207 127 248 135L239 253L192 298L157 278L121 241Z', light)
      + path('M119 158Q167 140 191 102L209 136L188 213L198 230L181 237L176 260L152 262L120 223L133 240L162 237L171 223L132 219Z', paper)
      + path('M104 197L90 173L78 183L91 216L112 221L103 211L92 197L98 190Z', light)
      + path('M117 154Q155 145 180 176L139 161L124 163M118 176Q135 166 172 186L146 199L129 189L142 192L121 182L111 184Z', ink)
      + path('M132 180Q152 178 162 186L143 190Z', paper) + disc(147,184,6,ink) + disc(148,182,2,paper)
      + path('M175 186L174 234L191 243L197 235L184 231L187 202L203 200L199 244L211 254L189 251L154 259L193 270L181 276L199 277L232 249L226 178Z', ink)
      + path('M155 259L176 250L186 253L197 248L214 256L188 258L169 256M169 262L203 259L190 267L180 267Z', red)
      + cuts(ink, 6, 126, 203, 5, 2, 8, 11, 1.5)
      + disc(99,223,6,gold) + path('M99 229L89 254L103 265L108 244Z', gold);
    const lens = path('M282 226L309 204L411 381L388 406Z', ink)
      + path('M295 224L305 218L400 382L399 399Z', gold)
      + disc(255,169,92,ink) + ring(255,169,82,gold,7) + disc(255,169,72,mid)
      + path('M184 172Q214 95 283 117Q318 125 326 171Q310 199 278 212L306 193Q265 242 188 192L234 215Z', light)
      + path('M186 180Q237 109 300 147L324 135L308 161L326 157Q256 228 186 180M193 147Q224 82 306 124Q244 105 193 147M206 200Q267 232 303 191Q274 234 206 200', ink)
      + path('M202 177Q257 125 304 161Q256 205 202 177', paper)
      + disc(252,165,32,ink) + disc(252,165,25,mid) + disc(252,165,17,ink)
      + star(238,153,16,paper,.29) + disc(265,174,4,paper)
      + line('M186 126A82 82 0 0 1 269 88M311 229L317 222M322 215L327 208', paper, 3)
      + path('M286 123L265 151L282 154L249 195L263 163L250 160Z', red)
      + path('M403 410L328 388L305 342L279 321L280 302L292 284L314 278L324 267L347 265L371 286L414 366Z', ink)
      + path('M292 315L311 290L337 282L355 292L381 317L343 298L324 306L304 326L318 301ZM309 333L337 308L372 320L343 318L323 343ZM324 351L347 330L379 338L354 340L335 361Z', light)
      + path('M288 306L299 288L320 282L329 272L343 272L354 283L336 279L309 290Z', paper);
    const shard = path('M-25 0L-6 -27L-11 -3L9 -7L-5 27Z M15 -24L31 -9L7 22L21 -11L2 -6Z', red);
    return {
      art: path('M0 0L145 79L400 4V210L274 292L0 170Z', night ? mid : gold)
        + line('M0 50L400 295M30 0L400 243M122 0L400 192M0 367L381 0M0 277L265 0', night ? light : paper, 2)
        + hair + collar + face + actor('glass', lens)
        + hidden('breaks', group(shard,'transform="translate(75 175) rotate(-15)"')
          + group(shard,'transform="translate(322 123) scale(1.4)"')
          + group(shard,'transform="translate(253 278) rotate(9)"'))
        + hidden('sweep', path('M36 54L61 43L379 325L320 304Z', paper) + star(197,182,52,gold,.2)),
      motion: {
        glass: move(360,326,[.17,'rotate(7deg)'],[.45,'translate(-23px,12px) rotate(-22deg)'],[.76,'rotate(3deg)']),
        breaks: flare(200,172,[.22,'scale(.6)',0],[.46,'scale(1.06)'],[.75,'translateY(58px) scale(1.6)',0]),
        sweep: flare(194,185,[.2,'translate(94px,-113px)',0],[.42,'translate(26px,-39px)'],[.64,'translate(-128px,120px)',0])
      }
    };
  },

  atlas(p) {
    const { ink, mid, light, paper, gold, red, night } = p;
    const globe = disc(128,24,190,ink) + disc(128,24,181,mid)
      + path('M-5 104L30 99L47 81L84 66L113 37L129 29L112 10L147 -22L238 -15L209 25L233 40L259 37L243 67L210 58L196 69L198 87L164 103L138 80L129 91L145 106L134 128L90 156L77 194L20 169Z', light)
      + path('M-9 118L51 110L71 87L119 61L128 42L150 49L132 73L142 90L127 87L102 114L79 114L55 144L53 163Z', paper)
      + path('M-49 56Q54 240 200 48Q219 23 222 -28L291 -26C356 140 188 259 62 196L9 168Z', ink)
      + path('M97 183L146 165L161 133L191 130L218 105L209 94L232 67L252 71L282 114L256 132L218 137L205 166L175 188L114 200Z', mid)
      + line('M-33 99Q126 176 267 -21M-19 152Q203 212 294 -16M77 206Q238 111 154 -20M200 193Q285 110 235 -12M-5 69Q82 90 152 -11', ink, 2)
      + line('M-80 119C-25 278 419 58 281 -41', ink, 14)
      + line('M-80 119C-25 278 419 58 281 -41', gold, 7)
      + line('M178 161L193 168L213 133L224 113L247 110L274 84',light,1.6)
      + cuts(ink, 8, 101, 115, 6, -4, 9, -24)
      + disc(260,69,13,ink) + disc(260,69,9,gold)
      + skyMarks(paper, [[213,133,11],[247,110,4],[224,113,2],[274,84,2],[193,168,3],[178,161,7],[281,46,5]]);
    const body = path('M31 426L99 339L148 260L199 185L281 141Q327 182 326 229L344 269L406 344V425Z', ink)
      + path('M129 404Q121 338 204 277L222 224L278 184L332 306L394 370L381 404Z', mid)
      + path('M210 230L301 223L318 279Q332 312 389 357L402 419H205L149 370L175 305Z', paper)
      + path('M294 225L239 264L170 361L251 292L195 383L306 299L237 398L316 347L298 375L344 369L313 392L207 408L157 369L169 316L207 235Z', light)
      + path('M317 272L367 340L215 415L143 420L231 346Z', ink)
      + path('M317 284L351 338L209 413H163L286 329Z', red)
      + line('M318 309L189 401M333 338L216 407', gold, 3);
    const curls = [[73,217,30],[92,191,27],[127,183,31],[156,182,24],[181,197,26],[202,222,28],[194,248,24],[175,255,21]];
    const titan = path('M54 233Q50 191 101 185Q178 171 208 224L179 302L161 349L91 383L70 361L72 318L61 307L64 295L41 287L63 258Z', ink)
      + path('M70 225L122 193L180 235L144 302L122 322L75 295L51 284L73 259Z', gold)
      + path('M65 229L122 208L86 239L75 258L55 282L73 279L79 289L126 260L121 239Z', paper)
      + path('M77 234L124 239L116 251L89 248L80 258M82 260L107 252L120 259L106 257L95 266ZM75 284L90 278L88 289L111 296L87 294L70 303L105 298L133 266L139 230L160 262L151 307L122 336L69 318L65 291Z', ink)
      + path('M75 307L91 301L112 302L90 308ZM140 256Q156 223 166 245L151 266L144 263L155 248Z', gold)
      + path('M111 305Q122 322 81 350L93 319L75 333L79 310L87 319L106 311M151 290L141 328L105 367L121 330L98 358L112 328M177 277L165 308L139 345L159 304', mid)
      + cuts(ink,5,100,268,5,-3,8,11,1.6)
      + curls.map(([x,y,r])=>disc(x,y,r,ink)
        + path(`M${x-r+5} ${y}q4 -32 36 -12q-25 -5 -36 12`,mid)).join('');
    const arm = path('M208 322Q158 273 215 239L242 223L280 220L301 224Q286 205 288 166L276 137L261 120L263 96L272 76L279 83L287 63L297 71L301 56L313 66L315 77L321 72L329 83L327 98L327 115L347 116L346 130L324 151Q374 205 380 255Q392 299 337 304L283 316L249 327Z', ink)
      + path('M191 286Q198 233 269 232L314 239L299 209L295 160L282 131L269 118L269 99L275 88L281 114L294 126L284 87L289 74L301 111L302 65L308 70L312 111L320 82L322 93L319 128L340 123L316 148L345 201L369 256L364 282L326 293L277 307L245 310L223 320Z', gold)
      + path('M194 280Q228 224 272 247L300 247L277 253L207 301L236 268ZM297 156L313 179L349 255L322 234L312 205L304 198ZM282 128L271 105L284 119L301 140L290 104L309 134L317 116L314 139L298 146Z', paper)
      + path('M215 312Q264 295 278 264L319 247L294 268L310 261L293 280L350 265L358 237L365 268L357 282L316 289L273 312L262 303L266 285L244 310Z', ink)
      + cuts(ink,7,321,197,4,7,1,23)
      + line('M291 155L322 139',ink,11) + line('M291 155L322 139',gold,5);
    return {
      art: path('M0 330L400 58V261L320 328L400 297V400H0Z', night ? mid : gold)
        + skyMarks(night ? paper : ink,[[347,49,7],[365,34,2],[381,104,5],[46,176,12],[25,149,2]])
        + body + actor('sky',globe) + actor('bearer',titan) + actor('lift',arm)
        + hidden('noon', star(80,144,99,gold,.36,12) + star(80,144,78,paper,.22,8) + disc(80,144,29,red)),
      motion: {
        sky: move(128,24,[.21,'translateY(11px) rotate(-8deg)'],[.48,'translateY(-58px) rotate(28deg)'],[.72,'translateY(-13px) rotate(8deg)'],[.84,'translateY(4px)']),
        lift: move(218,285,[.21,'translateY(5px) rotate(5deg)'],[.46,'translateY(-17px) rotate(-15deg)'],[.78,'rotate(2deg)']),
        bearer: move(163,258,[.23,'rotate(-6deg)'],[.48,'translate(-3px,-15px) rotate(10deg)'],[.8,'rotate(-3deg)']),
        noon: flare(80,144,[.25,'translateY(-40px) scale(.1)',0],[.45,'scale(.86)'],[.68,'translate(-80px,20px) scale(.45)',0])
      }
    };
  },

  realist(p) {
    const { ink, mid, light, paper, gold, red, night } = p;
    const rain = (colour, n) => path(repeat(n,i => {
      const x = (i*131)%600 - 80, y = (i*83)%510 - 108, h = 42 + (i%4)*21;
      return `M${x} ${y}l${-h*.43} ${h} 5 -6Z`;
    }),colour);
    const brolly = path('M-99 -73H476L441 44Q303 3 231 91Q112 30 41 176Q-38 152 -115 231Z', ink)
      + path('M31 -38L263 -59L48 141Q58 36 31 -38M72 93L277 -63L404 -51L235 73L261 21L164 61ZM361 -42L445 -16L425 27Q333 -2 265 49Z', mid)
      + path('M226 83L380 -67L329 -32L227 56L260 -24L107 77L233 14ZM66 97L129 -34L94 15L59 -26L63 58L27 162Z', ink)
      + line('M63 132L232 -42M232 77L314 -56M47 166L60 -42', light, 2.5)
      + disc(41,174,7,gold) + disc(232,87,6,gold);
    const coat = path('M53 429L124 294L171 270L184 209L310 188L329 237L411 277V422Z', ink)
      + path('M117 400L175 266L226 305L310 236L360 259L308 275L342 290L282 359L319 304L233 395L193 365Z', mid)
      + path('M164 267L191 246L251 261L303 219L308 246L210 345Z', paper)
      + path('M173 270L232 307L243 278L289 243L215 320Z', light)
      + path('M314 237L340 247L276 278L316 294L186 414L244 331L212 362L276 264Z', ink)
      + cuts(light,6,300,334,6,-5,-26,40)
      + line('M371 376L398 313M363 369L398 283M332 371L354 318',mid,2);
    const countenance = path('M171 158L298 120L326 176L294 233L240 267L207 287L173 281L173 260L156 250L157 230L136 216L166 185Z', ink)
      + path('M182 166L277 161L276 214L224 256L196 276L180 273L183 253L166 245L168 227L145 216L170 195Z', light)
      + path('M179 179L210 179L170 207L166 220L145 216L166 199ZM184 235L233 198L207 245L189 244L206 255L184 264L181 250L169 245Z', paper)
      + path('M152 165L250 161L213 185L195 196L205 184L171 196L191 174ZM163 223L178 216L201 224L225 220L209 235L185 233L176 237L155 230ZM160 245L191 242L176 247L171 255M225 187L277 156L272 182L254 186L249 208L227 218L247 191L224 206Z', ink)
      + path('M175 186L201 178L184 191Z', gold)
      + path('M273 196Q308 155 303 187L283 210L276 205L295 183Z', light)
      + cuts(ink,6,209,244,5,-4,-4,14,1.6);
    const bowler = path('M155 166C138 34 313 4 330 141Q383 119 391 93C396 164 246 174 174 183Q107 186 88 152Q118 171 155 166Z', ink)
      + path('M162 157C143 63 262 21 310 109Q252 43 186 116L174 161Z', mid)
      + path('M171 134Q174 64 260 72Q200 81 171 134M117 172Q182 185 321 149Q182 191 117 172', light)
      + path('M154 144Q240 144 326 117L331 135Q266 159 155 163Z', mid)
      + path('M158 154L272 138L209 153L305 136L164 161Z', ink)
      + line('M155 144Q235 144 325 118',gold,2);
    const handle = line('M138 -32L71 317Q64 373 117 369Q158 367 148 319', ink, 18)
      + line('M139 -32L71 323Q67 363 116 365Q154 362 145 324', gold, 6)
      + line('M138 -12L94 222',paper,2)
      + path('M47 423L31 321L39 306L28 284L37 247L49 241L52 228L94 228L111 238L110 252L121 265L111 300L100 316L155 417Z', ink)
      + path('M39 277L44 252L69 249L99 261L96 271L54 265L95 277L92 286L49 280L87 293L78 301L53 298L44 289L75 292Z', light)
      + path('M52 242L58 233L93 234L107 245L101 255L68 244L43 257L91 266L48 263Z',paper)
      + path('M39 321L104 311L113 328L42 345Z', paper)
      + path('M41 404L47 361L111 338L70 375L98 369L71 407Z',mid);
    return {
      art: path('M-20 261L446 56L402 389H-17Z', night ? light : paper)
        + rain(night ? paper : ink,48) + actor('canopy',brolly)
        + coat + actor('brim', countenance + bowler)
        + actor('tie',path('M190 299L220 309L211 329L228 352L219 428L176 409L178 383L196 334L187 326Z',red))
        + handle
        + hidden('squall', rain(paper,65)
          + path('M-33 371L63 182L47 261L171 38L82 262L94 252L39 367L52 312ZM323 291L416 66L388 190L433 148L330 399L353 305L291 381Z',gold)),
      motion: {
        canopy: move(124,77,[.21,'rotate(-6deg)'],[.45,'translateY(-27px) rotate(10deg)'],[.71,'rotate(-4deg)']),
        brim: move(240,258,[.49,'translateX(11px) rotate(10deg)']),
        tie: move(205,310,[.19,'rotate(9deg)'],[.43,'rotate(-65deg)'],[.69,'rotate(-36deg)'],[.85,'rotate(-41deg)']),
        squall: flare(200,200,[.16,'translate(41px,-114px)',0],[.41,'translate(7px,-20px)'],[.56,'translate(-20px,43px)'],[.85,'translate(-83px,213px)',0])
      }
    };
  },

  // Three possible reactions and only one stable product.
  creed(p) {
    const { ink, mid, light, paper, gold, red, night } = p;
    const lab = path('M-13 418L18 289L96 221L165 202L219 273L302 330L341 416Z', ink)
      + path('M-13 384L28 288L81 245L74 275L104 275L92 292L152 367L119 416H-20Z', paper)
      + path('M9 381L52 296L43 334L77 301L50 371L20 401L66 373L79 408H16Z',light)
      + path('M36 256L86 207L220 344L232 409H211L91 317L104 285L79 294Z', ink)
      + path('M45 255L82 222L171 331L210 391L102 316L116 278L85 287Z', paper)
      + path('M65 249L82 236L133 299L106 276L90 266L93 282Z',light)
      + repeat(4,i => turn(113,382,-17,
        line(`M${77+i*20} 331v50`,ink,18)+line(`M${77+i*20} 331v50`,i===1?red:mid,10)
        +line(`M${71+i*20} 329h12`,ink,5)))
      + path('M65 405L57 380L157 349L179 413Z',ink)
      + path('M70 403L65 385L154 358L168 408Z',paper);
    const head = path('M105 250L60 248L73 229L12 204L53 188L-6 134L57 151L12 71L76 99L58 21L123 61L142 15L165 65L210 34L203 85L246 54L224 133L195 163L107 213Z', ink)
      + path('M69 212L29 205L77 190L20 152L78 172L33 91L87 131L69 45L117 88L112 66L135 85L141 40L155 82L198 56L180 109L231 72L210 130L135 132L85 194Z', paper)
      + path('M66 123L124 161L106 99L145 125L156 98L182 83L160 132L114 169L74 161L93 147ZM49 198L98 171L91 202Z',light)
      + path('M79 189L180 101L218 125L218 175L208 192L223 231L201 233L197 249L189 255L183 274L158 287L119 267L88 232L78 215L62 211L55 181Z', ink)
      + path('M102 191L134 139L198 127L211 170L198 193L214 225L195 228L193 241L174 244L187 255L176 272L154 275L121 247L112 212L94 202L117 222Z', light)
      + path('M124 186L163 149L201 144L211 170L195 190L204 220L184 213L155 236L123 223L131 200M135 247L165 255L178 260L167 273Z', paper)
      + path('M125 185L158 170L194 196L158 184L136 189ZM149 194L168 191L186 202L166 207ZM168 217L185 209L160 222L131 212ZM178 222L194 228L183 231ZM148 231Q167 247 195 236L189 251L179 245L163 245ZM81 169L138 154L113 186L113 210L96 199L110 184L88 190Z', ink)
      + path('M154 195L171 195L164 201Z',paper)
      + cuts(ink,5,119,222,5,5,3,16,2);
    const spectacles = path('M47 144L145 96L220 94L227 131L159 141L50 170Z',ink)
      + line('M46 160L121 129', gold,4)
      + [[150,120,37],[217,116,29]].map(([x,y,r]) =>
        disc(x,y,r,ink) + ring(x,y,r-7,gold,5) + disc(x,y,r-13,mid)
        + path(`M${x-r+14} ${y}q7 -21 ${r-9} ${15-r}l-11 13 14 -3 -17 17 3 -12Z`,paper)).join('');
    const glass = path('M268 155L315 144L324 163L316 168L328 198C415 229 370 343 291 318C231 305 229 241 288 207L280 174L272 176Z',ink)
      + path('M276 160L312 151L316 160L306 163L322 204C395 227 361 328 294 310C240 295 242 245 296 212L285 168L278 168Z',paper)
      + path('M292 166L300 164L315 214L347 232L279 236L303 214Z',light)
      + path('M260 250Q291 230 322 240Q352 250 359 231C394 308 263 339 260 250Z',mid)
      + path('M266 250Q310 267 357 241Q364 302 310 303Q273 304 266 250Z',gold)
      + path('M281 274Q288 296 313 296Q294 292 281 274M348 254Q346 273 336 282Q352 269 348 254',paper)
      + line('M280 166L309 158',ink,3) + star(307,270,18,paper,.29,6);
    const fingers = path('M175 420L208 333L217 284L248 261L266 269L259 297L285 316L331 317L356 303L369 308L386 295L390 309L354 348L296 361L300 426Z',ink)
      + path('M224 320L226 287L244 273L255 273L245 299L271 322L303 334L337 326L356 311L366 311L340 335L307 343L352 334L380 307L352 341L286 357L263 348Z',light)
      + path('M224 306L228 284L246 271L237 299L268 332L248 328M265 319L295 328L328 320L296 334Z',paper)
      + path('M215 314L292 355L262 412H176Z',ink)
      + path('M215 323L283 358L258 412H181Z',paper)
      + path('M223 339L263 362L256 375L210 404L241 371Z',light);
    const bubbles = [[274,123,12],[305,85,18],[261,52,9]].map(([x,y,r], i) =>
      disc(x,y,r+4,ink)+disc(x,y,r,i===1?red:gold)+star(x,y,r*.84,paper)).join('');
    return {
      art: path('M0 0H400L165 370L361 0L0 350Z',night ? mid : gold)
        + ring(304,258,102,night ? light : paper,2) + ring(304,258,110,night ? mid : red,1)
        + lab + actor('lean',head + spectacles)
        + actor('test',glass + fingers) + actor('three',bubbles)
        + hidden('reaction',path('M300 180L198 85L259 101L247 18L294 75L336 20L323 102L390 81Z',gold)
          + star(293,115,80,paper,.28,7) + disc(293,115,28,red) + star(293,115,23,paper)),
      motion: {
        lean: move(112,251,[.24,'rotate(6deg)'],[.48,'translateX(-10px) rotate(-9deg)'],[.76,'rotate(2deg)']),
        test: move(251,356,[.14,'rotate(-6deg)'],[.26,'rotate(5deg)'],[.39,'rotate(-4deg)'],[.52,'rotate(6deg)'],[.72,'rotate(-2deg)']),
        three: move(291,144,[.2,'translate(10px,24px) scale(.62)'],[.42,'scale(.01)'],[.6,'scale(.01)'],[.83,'scale(1.12)']),
        reaction: flare(295,142,[.31,'scale(.05)',0],[.46,'scale(1.06)'],[.72,'translateY(-80px) scale(1.3)',0])
      }
    };
  },

  twin(p) {
    const { ink, mid, light, paper, gold, red, night } = p;
    const reverse = body => group(body, 'transform="translate(400 0) scale(-1 1)"');
    const twin = (cloth, skin, glow) => {
      const silhouette = path('M-10 162Q9 41 111 66Q161 74 168 128L163 145L184 174L167 179L171 192L166 198L169 205L162 213Q166 234 147 234L125 232L125 263L167 334L198 417H-10Z',ink);
      return silhouette
        + path('M64 193L102 103L142 92Q163 107 161 133L156 146L177 170L157 179L166 189L155 194L163 202L155 210Q161 232 144 227L103 219L116 254L92 280L55 237Z',skin)
        + path('M80 161L137 91Q165 112 157 138L145 150L174 170L154 170L135 183L152 187L125 193L108 209L89 186Z',glow)
        + path('M92 127L132 120L157 140L127 131ZM107 143L139 140L153 149L135 156L122 150ZM151 168L158 177L147 175M133 196L157 187L167 193L154 197L165 201L154 204ZM107 207L138 226L115 223L113 234L95 214Z',ink)
        + path('M122 145L142 144L146 149L134 151Z',paper) + disc(138,147,4,ink)
        + path('M0 229L10 111L83 71L137 88Q82 120 81 166L95 203L68 177L75 218L51 203L74 248L29 224L23 265Z',ink)
        + path('M9 185Q20 66 123 79Q50 84 9 185M23 173Q49 94 120 87Q65 104 23 173M43 165Q57 121 101 105L66 133Z',mid)
        + path('M72 169Q50 141 50 170L67 187L59 163Z',skin)
        + cuts(ink,5,99,166,4,2,9,13,1.4)
        + disc(96,61,40,ink) + path('M67 74Q59 16 115 33Q77 34 67 74M79 72Q79 41 114 39Q87 48 79 72',mid)
        + line('M58 86Q87 61 129 73',cloth,10)
        + disc(64,187,6,gold) + star(62,208,14,gold,.33,6)
        + path('M-20 300L44 228L128 267L161 335L206 409H-20Z',ink)
        + path('M-9 307L45 237L121 274L144 328L192 410H-9Z',cloth)
        + path('M2 377L56 309L10 329L62 254L37 308L74 294L55 345L25 403H-9Z',ink)
        + path('M29 239L40 219L81 231L129 257L138 274L105 267Z',paper)
        + line('M22 247L87 276M13 266L47 288',gold,3);
    };
    const hand = path('M12 420L52 351L92 330L88 301L99 278L114 298L148 307L178 303L193 308L180 325L183 336L147 353L128 411Z',ink)
      + path('M75 361L104 331L96 305L99 288L109 307L145 317L181 309L170 320L149 327L163 329L175 326L172 334L140 346L114 379Z',light)
      + path('M100 298L109 308L151 316L181 309L161 319L139 324L124 318L135 333L110 326Z',paper)
      + path('M20 423L83 326L139 371L119 419Z',ink)
      + path('M75 352L88 335L131 373L124 389Z',gold)
      + line('M81 345L126 383',ink,4);
    const sun = (a,b) => disc(149,279,28,ink) + star(149,279,24,a,.71,10) + disc(149,279,13,b);
    return {
      art: path('M200 0H400V400H200Z', night ? light : mid)
        + pair(line('M200 48Q84 58 76 158M200 34Q83 34 58 155', gold, 2))
        + twin(red, light, paper) + reverse(twin(mid, gold, paper))
        + pair(hand)
        + actor('ember',sun(gold,red)) + actor('frost',reverse(sun(paper,mid)))
        + hidden('double', path('M200 16L214 171L201 240L217 286L200 391L183 286L199 240L186 171Z',gold)
          + star(200,236,62,paper,.2,6)),
      motion: {
        ember: move(149,279,[.16,'translateY(-10px)'],[.39,'translate(51px,-60px)','ease-in'],[.55,'translate(102px,0px)'],[.74,'translate(51px,23px) scale(.73)']),
        frost: move(251,279,[.16,'translateY(-10px)'],[.39,'translate(-51px,23px) scale(.73)'],[.55,'translate(-102px,0px)'],[.74,'translate(-51px,-60px)','ease-in']),
        double: flare(200,236,[.23,'scaleY(.15)',0],[.43,'scaleY(1)'],[.64,'scaleX(.15)',0])
      }
    };
  },

  flower(p) {
    const { ink, mid, light, paper, gold, red, night } = p;
    const vine = path('M205 226Q232 290 196 375H174Q201 306 179 231Z',ink)
      + path('M197 251Q224 281 187 368Q209 286 197 251Z',light);
    const leaf = path('M193 361Q83 378 -12 220Q6 239 58 247Q166 249 193 361Z',ink)
      + path('M12 244Q169 258 181 348Q125 259 12 244M25 262Q96 279 167 342Q80 333 25 262',mid)
      + path('M25 254L87 277L144 315L124 287L173 346L99 296L48 283L79 286Z',light)
      + path('M115 316L77 305L99 306M129 326L97 317L116 319M141 335L118 327L126 333Z',ink);
    const pot = path('M91 404L86 360Q181 339 301 359L291 403Z',ink)
      + path('M93 368Q176 349 294 364L290 390Q190 375 97 391Z',red)
      + path('M94 369Q174 352 249 362Q154 363 98 380Z',gold);
    const petals = (a, shorter) => repeat(13,i =>
      turn(200,166,a + i*360/13,
        group(path('M199 113Q148 63 177 21L199 1L219 12Q254 53 199 113Z',ink)
          + path('M200 106Q158 57 182 23L199 9Q246 33 200 106Z',shorter ? (night ? light : gold) : paper)
          + path('M200 97Q175 62 189 31Q184 49 200 77L207 35L207 65L220 40Z',shorter ? ink : light)
          + path('M203 37L200 83L193 59L199 94Z',ink),
          `transform="translate(200 166) scale(${shorter ? .9 : 1} ${[1,.84,.97,.92,1.06][i%5]}) translate(-200 -166)"`)));
    const heart = disc(200,166,93,ink) + disc(200,166,85,gold)
      + repeat(26, i => turn(200,166,i*360/26, path('M196 87L200 74L204 87L199 96Z',red)))
      + path('M134 151L147 118L187 96L222 102L253 122L269 169L245 207L200 234L162 221Z',ink)
      + path('M137 152L168 112L202 104L247 122L261 169L238 206L201 229L169 214Z',gold)
      + path('M139 164L160 130L188 108L223 109L249 128L258 151L217 143L205 153L214 180L194 175L195 154L163 164L175 197L158 182Z',paper)
      + path('M140 142L164 129L190 144L166 138ZM209 143L231 130L256 136L231 139ZM192 153L191 174L183 179L197 185L212 178L199 178ZM174 188L192 194L223 187L202 203L186 201ZM188 210L203 207L197 213Z',ink)
      + path('M179 194L194 199L214 194L202 205L188 204Z',red)
      + pair(path('M140 148Q166 162 187 150Q173 163 159 159L148 163L153 157ZM142 155L151 158L144 159Z', ink)
        + cuts(red,4,157,168,5,-1,4,9,1.6))
      + star(200,126,13,red,.28,6)
      + pair(path('M152 184L165 190L158 192ZM161 197L171 201L166 204Z',red));
    return {
      art: path('M0 0H400V396L229 324L146 339L0 398Z',night ? ink : mid)
        + pair(path('M0 56L200 166L0 126L92 147L0 188L96 173L0 252Z',night ? mid : light))
        + skyMarks(night ? paper : gold, [[50,114,8],[48,136,2],[365,217,9],[346,241,3],[292,324,6],[69,222,4]])
        + vine + actor('foliage',leaf + group(leaf,'transform="translate(377 -10) scale(-1 1)"'))
        + actor('rays',petals(17,true)) + actor('bloom',petals(4,false))
        + heart + pot
        + hidden('awake',pair(path('M144 151Q164 136 188 151Q175 168 144 151Z',ink)
          + path('M151 151Q169 141 181 151Q171 157 151 151Z',paper) + disc(166,151,5,ink)))
        + hidden('light',star(200,126,87,gold,.22,8) + star(200,126,59,paper,.34) + disc(200,126,14,gold)),
      motion: {
        foliage: move(190,353,[.24,'scaleX(.93)'],[.53,'scaleX(1.18) scaleY(1.14)']),
        rays: move(200,166,[.19,'scale(.86)'],[.48,'rotate(-16deg) scale(1.24)']),
        bloom: move(200,166,[.2,'rotate(-4deg) scale(.89)'],[.46,'rotate(13deg) scale(1.12)'],[.75,'rotate(-3deg)']),
        awake: flare(200,152,[.22,'scaleY(.1)',0],[.34,'scaleY(1)'],[.69,'scaleY(1)'],[.78,'scaleY(.1)',0]),
        light: flare(200,126,[.22,'scale(.03)',0],[.45,'translateY(-60px) scale(.94)'],[.79,'translateY(-170px) scale(.6)',0])
      }
    };
  },

  optimist(p) {
    const { ink, shade, mid, paper, gold, red, night } = p;
    const balloon = path('M276 170C213 137 207 55 265 32C331 6 378 67 350 129Q338 161 300 181L307 196L282 191L288 180Z',ink)
      + path('M288 176C237 153 218 81 257 47C295 15 361 40 351 103Q345 150 295 175Z',red)
      + path('M301 164Q328 134 333 95Q330 143 301 164M251 100Q242 58 277 44Q249 68 251 100',gold)
      + path('M246 81Q247 39 299 38Q259 50 246 81M249 90L260 114L249 103Z',paper)
      + path('M268 159L300 171L325 151L301 176L291 177Z',shade)
      + star(299,89,25,gold,.22,8) + disc(299,89,10,paper);
    const curls = [[141,105,33],[67,145,48],[26,111,39],[33,154,31],[64,195,28],[119,136,55],[13,206,33],[47,245,26],[96,177,50],[100,208,31]];
    const hair = path('M-5 273Q63 216 120 257L92 145L23 141L-5 167Z',ink)
      + curls.map(([x,y,r]) => disc(x,y,r,ink) + path(`M${x-r+6} ${y+5}q-4 -${r} ${r} -${r}q-22 9 -${r} ${r}`,mid)).join('')
      + path('M56 104Q70 74 107 93L121 115L86 104L102 134Q68 118 56 104',red)
      + disc(87,104,8,gold) + star(86,103,6,paper);
    const face = path('M57 250L107 210L100 161L171 109L196 120L212 145L235 151L231 167L242 176L239 183L245 190L243 197L251 211Q254 225 231 234L182 243L175 283L197 330L78 298Z',ink)
      + path('M79 257L126 207L128 165L173 117L194 129L207 149L228 155L222 168L236 180L226 199L244 211Q250 220 224 229L169 237L163 279L172 293Z',mid)
      + path('M130 172Q159 155 173 118L194 129L207 149L228 155L215 163L226 175L209 202L177 181L150 206L161 173L147 186M207 220L225 206L242 214L237 224L208 226L171 222Z',gold)
      + path('M172 122L194 129L207 149L225 154L203 155L196 140L176 140M157 177L183 162L167 189Z',paper)
      + path('M153 144L181 119L194 136L182 129ZM169 158Q190 158 200 132L199 146L209 141L201 151L207 150L191 158Q176 163 169 158M215 159L206 166L223 165M178 176Q208 188 236 169Q239 198 218 205Q200 205 178 176ZM123 208L154 212L171 235L146 230L126 270L117 238L85 252Z',ink)
      + path('M190 182Q218 185 232 176L222 189Q202 192 190 182',paper)
      + path('M210 201L221 193L230 193L221 201Z', red)
      + path('M126 184Q82 166 99 206L122 215L104 190Z',gold)
      + ring(114,225,15,gold,4) + star(114,239,12,paper)
      + cuts(shade,5,145,196,4,-2,8,11,1.5);
    const parade = path('M-12 322L36 274L132 254L193 284L236 329L293 344L329 411H-12Z',ink)
      + path('M-10 354L46 288L107 274L149 292L200 311L252 374L317 420H-10Z',gold)
      + path('M0 372L59 317L116 302L87 343L163 306L92 368L121 366L73 407H0Z',red)
      + path('M0 394L90 324L50 342L18 340L83 298L40 314L0 346ZM96 408L174 339L121 400L213 352L165 404Z',ink);
    const collar = path('M52 263L87 232L153 270L178 260L191 311L136 294L112 308Z',ink)
      + path('M67 261L87 241L145 274L162 289L120 281L112 298Z',paper);
    const fist = path('M238 430L265 336L258 310L250 295L257 272L273 269L286 243L306 235L331 242L338 253L336 268L348 287L339 310L317 324L326 428Z',ink)
      + path('M277 333L270 309L259 290L263 278L284 275L309 284L310 292L282 290L267 298L290 295L301 309L327 306L306 323L300 348Z',mid)
      + path('M277 270L292 249L303 245L294 272L301 273L310 243L319 247L313 276L319 274L325 250L332 255L328 278L311 283L291 270ZM321 289L338 283L331 301L313 297ZM258 292L266 279L284 279L304 285L272 286Z',gold)
      + path('M188 428L252 323L334 342L337 433Z',ink)
      + path('M218 423L256 333L325 349L319 395L292 373L285 404L253 368Z',gold)
      + line('M262 334L321 350M248 359L318 376',paper,5);
    const flags = line('M-10 52Q287 -13 432 190',ink,3)
      + repeat(6,i => turn(20+i*66,49-11*i+5*i*i,i*8-13,
        path(`M${i*66} ${49-11*i+5*i*i}l42 0 -22 39Z`,[red,mid,paper][i%3])));
    return {
      art: path('M0 308L400 9L400 47L67 327L400 130L400 196L152 366L400 286V400H0Z',night ? mid : paper)
        + actor('flags',flags) + parade + actor('cheer',hair + face) + collar
        + actor('rise',line('M293 178Q264 223 290 269L294 385', ink,4) + balloon)
        + fist
        + hidden('confetti', repeat(22,i => turn(207,218,i*16.36,
          path(`M200 ${24+17*(i%5)}l12 -6 3 25 -12 -4Z`,[red,gold,paper][i%3])))),
      motion: {
        rise: move(294,270,[.17,'translateY(10px) rotate(-6deg)'],[.46,'translateY(-31px) rotate(14deg)'],[.73,'translateY(-15px) rotate(6deg)']),
        flags: move(20,43,[.47,'translateY(29px) rotate(8deg)']),
        cheer: move(126,226,[.23,'rotate(5deg)'],[.49,'translateY(-9px) rotate(-10deg)'],[.74,'rotate(2deg)']),
        confetti: flare(207,218,[.18,'translateY(46px) scale(.45)',0],[.45,'rotate(11deg) scale(.92)'],[.79,'translateY(92px) rotate(29deg) scale(1.36)',0])
      }
    };
  },

  // Steff turns the fractured hour back into one piece.
  steff(p) {
    const { ink, mid, light, paper, gold, red, night } = p;
    const works = path('M0 323V16H102L384 -20L423 21L0 80V98L400 46V78L0 129Z',night ? mid : light)
      + path('M0 222L405 118V401H0V316L104 285V231L84 241L0 264Z',night ? mid : gold)
      + line('M-1 330L400 208M359 321L421 237M298 124L427 8M-2 228L95 313',ink,4);
    const coat = path('M101 427L112 316L178 264L212 227L308 207L352 249Q408 269 428 380V425Z', ink)
      + path('M124 373L140 309L182 284L231 276L290 230L372 271L411 328V400Z',red)
      + path('M133 417L157 287L186 263L203 311L248 323L305 229L348 252L305 352L334 416Z',ink)
      + path('M143 417L175 282L187 310L190 331L260 341L318 245L336 253L293 350L306 417Z',mid)
      + path('M148 392L220 354L282 363L267 374L277 387L192 408Z',ink)
      + line('M268 345L327 249M229 367L279 373M165 308L182 295',light,2)
      + path('M310 414Q348 281 385 297L403 345L396 332L343 411Z',gold)
      + disc(272,341,13,ink) + disc(272,341,7,gold) + disc(270,339,3,paper);
    const face = path('M186 121L333 85L355 149L347 179Q342 219 369 241L318 231L271 274L226 311L202 280L200 254L173 241L167 226L158 217L159 204L143 197L163 171L165 151Z',ink)
      + path('M179 143L298 129L302 170L282 223L290 245L235 291L209 270L216 237L180 235L167 210L170 201L151 194L168 174Z',mid)
      + path('M156 194L173 166L214 158L203 184L183 195L188 203L204 188L227 194L253 181L238 215L206 244L181 235L175 219L195 215L166 207L170 199Z',light)
      + path('M154 194L174 173L174 193ZM177 226L202 218L225 210L209 225L189 234Z',paper)
      + path('M157 165L168 138L268 125L238 175L214 165L188 169L176 190L166 193L174 168ZM195 180L209 171L238 174L228 180L216 187L204 185M186 189L177 198L188 200L194 195M161 207L175 204L182 207L207 203L188 216L167 215M190 239L218 235L243 211L213 262Z',ink)
      + path('M201 180L211 175L224 177L213 183Z',paper) + disc(211,179,4,ink) + disc(211,178,1,paper)
      + path('M166 209L178 207L195 208L179 212L191 212L177 217L165 215Z',red)
      + path('M245 174L280 144L252 191L270 172L255 214L280 200L251 239L283 226L299 191L306 206L327 151L247 132Z',ink)
      + path('M275 187Q305 147 300 186L280 213L277 201L295 177Z',gold)
      + path('M314 166Q314 226 354 233L323 214L339 222L324 198Z',mid)
      + ring(287,214,13,gold,4) + cuts(ink,5,224,191,4,-2,-5,12,1.7);
    const hat = path('M131 120L148 112C157 57 209 19 276 38Q343 49 350 126L365 132L366 158L263 172L133 142Z',ink)
      + path('M154 118Q164 43 246 42Q337 43 343 134L244 146Z',gold)
      + path('M162 112Q177 44 251 49Q189 60 185 118M176 125L291 144L240 150Z',paper)
      + path('M240 44L260 33Q319 55 319 143L292 144Q295 81 240 44Z',ink)
      + path('M254 43L263 42Q310 67 311 140L301 141Q299 77 254 43',gold)
      + path('M134 127L150 119L259 143L358 134L359 151L265 164L137 137Z',gold)
      + path('M144 130L265 148L359 138L258 156Z',red)
      + path('M214 64L222 98L250 108L212 108L197 126L202 101L182 90L205 92Z',paper);
    const cog = repeat(12,i=>turn(86,153,i*30,path('M75 91H96L102 119H69Z',ink)))
      + disc(86,153,55,ink) + disc(86,153,46,gold) + ring(86,153,38,ink,6)
      + path('M85 125L108 137L109 162L87 178L65 166L62 141Z',ink)
      + path('M83 130L103 140L104 160L87 170L68 163L68 144Z',gold)
      + path('M70 143L85 133L98 139L82 144L74 160Z',paper);
    const tool = path('M129 134Q148 164 117 191L241 397L196 428L82 199Q34 185 41 140L63 168L88 175L110 161L108 120Z',ink)
      + path('M118 138L128 146L126 168L109 191L234 401L209 415L88 193L64 185L49 159L63 175L94 181L118 161Z',light)
      + path('M100 191L125 172L113 192L228 397L212 403Z',paper)
      + line('M98 204L183 368',ink,6)
      + disc(213,396,30,ink) + disc(213,396,23,light) + disc(213,396,15,ink) + disc(211,393,8,mid)
      + path('M195 392Q201 373 222 380Q207 379 195 392',paper)
      + path('M43 459L62 354L71 316L61 289L69 263L82 262L98 249L129 239L148 245L154 259L165 269L170 284L161 299L168 314L153 335L132 345L116 390L123 451Z',ink)
      + path('M73 301L73 285L92 264L127 248L144 250L150 260L115 266L88 285L116 275L147 269L158 277L157 284L120 288L95 302L122 296L152 295L155 301L118 313L155 308L147 325L110 338L86 336Z',mid)
      + path('M78 286L94 264L126 247L144 251L119 258L103 268L119 266ZM94 296L119 277L145 272L157 280L119 283L103 295ZM106 302L142 293L151 298L116 306ZM116 320L147 313L137 323Z',light)
      + path('M3 487L55 308L136 359L110 490Z',ink)
      + path('M17 487L62 323L120 363L100 490Z',red)
      + path('M56 351L69 331L112 363L102 375Z',gold);
    return {
      art: works + coat + face + hat + group(actor('gear',cog)
        + actor('split',path('M101 86L88 108L95 116L76 130L82 109L74 104L85 86Z',red))
        + actor('turn',tool), 'transform="translate(-14 0)"')
        + hidden('repair',star(72,153,91,paper,.3,8) + star(72,153,56,gold,.4,8) + disc(72,153,23,paper))
        + hidden('solder',skyMarks(paper,[[28,102,19],[112,66,15],[141,124,10],[97,235,19],[42,212,13],[178,85,7]])),
      motion: {
        split: move(85,128,[.19,'scale(1.12)'],[.44,'scaleX(0)'],[.83,'scaleX(0)']),
        gear: move(86,153,[.23,'rotate(6deg)'],[.52,'rotate(-30deg)'],[.83,'rotate(-30deg)']),
        turn: move(86,153,[.2,'rotate(7deg)','ease-in'],[.47,'rotate(-21deg)'],[.62,'rotate(-22deg)'],[.84,'rotate(3deg)']),
        repair: flare(72,153,[.25,'scale(.1)',0],[.46,'scale(1)'],[.69,'scale(.68)',0]),
        solder: flare(72,153,[.29,'scale(.36)',0],[.5,'scale(1.19)'],[.84,'translateY(-34px) scale(1.8)',0])
      }
    };
  },
};
