// Meridian · the court. Cut the light out of each silhouette before laying in the gold.
import { path, line, rect, disc, oval, ring, group, actor, star, repeat } from './brush.js';

const turn = (body, a, x, y) => group(body, 'transform="rotate(' + [a,x,y].join(' ') + ')"');
const reflect = body => group(body, 'transform="translate(400 0) scale(-1 1)"');
const both = body => body + reflect(body);
const rim = (colour, width = 4) => 'stroke="' + colour + '" stroke-width="' + width + '"';
const transient = (key, body) => group(body, 'data-act="' + key + '" opacity="0"');
const flecks = (colour, points) => points.map(([x,y,r]) => disc(x,y,r,colour)).join('');
const sparks = (colour, points) => points.map(([x,y,r]) => star(x,y,r,colour,.22)).join('');
// A row of tapered gouge marks. Change the reach of the cut at each step.
const hatch = (colour, n, x, y, dx, dy, reach, rise, w = 2, step = 0) =>
  path(repeat(n, i => 'M' + (x+i*dx) + ' ' + (y+i*dy) + 'l' + (reach+step*i) + ' ' + rise + 'h' + w + 'Z'), colour);
const beats = (x,y,...keys) => [
  x,y,{transform:'none'},...keys.map(([offset,transform]) => ({offset,transform})),{transform:'none'}
];
const flash = (x,y,...keys) => [
  x,y,{opacity:0,transform:'none'},...keys.map(([offset,transform,opacity=1]) => ({offset,transform,opacity})),
  {opacity:0,transform:'none'}
];

export default {
  // The Lucky One has drawn twice. The second parcel kicks the lid off the first.
  lucky(p) {
    const {ink,mid,gold,red,paper,night} = p;
    const clover = turn(repeat(4,i=>turn(
      path('M164 85C165 70 136 64 141 46Q149 33 164 45Q177 30 187 43C199 57 169 73 164 85Z',night?p.light:mid,rim(ink,4)) +
      path('M164 79L158 48 163 57 173 47Z',ink) + path('M145 52Q143 43 155 44Z',paper),
      90*i,164,81)) + star(164,81,12,gold),-35,164,81);
    const box =
      path('M53 274L154 283 181 266 176 328 144 350 52 338Z',red,rim(ink,6)) +
      path('M150 281L181 266 176 328 144 350Z',ink) +
      path('M94 279L110 280 104 344 88 342ZM52 310L148 321 178 304 178 316 147 333 52 322Z',gold) +
      hatch(ink,5,59,310,5,0,1,-18,2,2);
    const lid =
      path('M50 260L86 247 188 251 184 274 153 292 49 281Z',ink,rim(ink,3)) +
      path('M52 264L154 271 152 286 51 277ZM159 270L184 255 181 270 157 283Z',red) +
      path('M95 281L97 264 129 252H143L111 267 110 282Z',gold);
    const extra = turn(
      path('M79 207L148 210 166 197 164 245 144 261 76 255Z',paper,rim(ink,5)) +
      path('M145 212L166 197 164 245 144 261Z',mid) +
      path('M80 224L145 229 165 215 164 226 143 238 79 234ZM108 208L120 208 115 258 103 256Z',red) +
      path('M113 208Q63 202 82 181Q93 172 113 201 125 164 140 180 153 199 113 208M108 201Q85 178 87 194ZM119 201Q146 179 128 186Z',red,'fill-rule="evenodd" '+rim(ink,2)),
      -11,121,235);
    return {
      art:
        path('M0 192L400 29V214L0 313Z',night?mid:paper) +
        path('M0 148L114 131 0 176ZM400 216L318 249 400 238Z',gold) +
        sparks(night?gold:ink,[[80,106,10],[46,203,6],[344,175,12],[358,104,5]]) +
        path('M0 282L45 239 42 274 188 337 263 284 281 306 400 194V400H0Z',mid) +
        path('M0 403L105 363Q159 299 215 278L204 215Q297 178 350 300L405 344V409Z',ink) +
        path('M285 246Q357 265 381 343L351 326 396 386 323 342 374 409H257L203 324Z',mid) +
        path('M328 318L387 363 333 333 358 374 296 331 347 395 284 351Z',ink) +
        path('M197 266L264 285 180 390Z',paper) +
        path('M263 249L221 287 267 330 310 243Z',ink,rim(gold,3)) +
        path('M225 313L200 351 232 337 216 397H247L286 342 268 344 319 292 302 253Z',ink) +
        hatch(gold,7,254,346,6,-6,-19,-12,3,-1) +
        path('M178 144L180 184 159 209 180 214 177 225 182 231 178 240 187 243Q190 263 206 259L224 253 223 274 266 255 268 212 294 177 259 116Z',gold,rim(ink,5)) +
        path('M177 176L195 168 229 173 215 183 212 207 232 191Q245 173 252 192L241 210 249 225 220 249 219 261 225 268 269 245Q273 209 292 216L282 208Q301 205 303 181L272 192 282 133 173 151Z',ink) +
        path('M181 184L205 181 186 194ZM175 209L193 206 186 212ZM181 228L202 226 192 232ZM188 246L212 242 198 247Z',ink) +
        path('M184 185H197L188 190Z',paper) + disc(187,187,3,ink) +
        path('M194 216Q201 211 212 218Q226 225 233 209Q232 235 196 221L171 223 158 218 174 219 184 214Z',ink) +
        hatch(ink,4,203,209,4,1,-1,-11,2,1) +
        line('M242 196Q255 187 248 200L241 205',ink,2) +
        actor('hat',
          path('M159 141L151 59Q216 28 284 52L276 126C368 114 361 163 259 165Q133 170 100 148Q85 124 159 141Z',ink) +
          path('M165 72Q213 44 274 57L267 100 237 111 242 65 211 108 214 71 183 114 171 114Z',mid) +
          path('M155 113Q217 119 277 97L277 115Q211 134 158 128Z',gold) +
          path('M105 143Q223 159 328 132Q257 161 105 143Z',mid) +
          path('M117 142L165 141 202 147ZM159 71L170 63 177 105Z',paper) +
          path('M185 125L159 76 165 76 193 122Z',ink) + clover) +
        actor('parcel',box) +
        transient('jackpot',star(122,240,80,gold,.44,10) + star(122,240,62,paper,.35,10)) +
        actor('lid',lid) + actor('bonus',group(extra,'transform="translate(-19 -3)"')) +
        path('M84 348Q119 348 155 337L183 310Q192 309 191 321L177 338 193 342 240 375 202 406 140 379 97 371 60 355Q51 346 62 344Z',gold,rim(ink,5)) +
        path('M62 351L118 361 146 356 182 338 167 353 203 377 193 390 143 373 105 369Z',ink) +
        path('M182 402L226 351 244 357 221 403Z',paper) +
        path('M202 402L242 350 334 407Z',ink) + line('M220 397L246 363 293 392',gold,3),
      motion:{
        hat:beats(250,152,[.21,'rotate(6deg)'],[.46,'translateY(-19px) rotate(-11deg)'],[.72,'rotate(3deg)']),
        parcel:beats(121,346,[.18,'scale(1.03,.87)'],[.42,'scale(.96,1.12)'],[.67,'scale(1.04,.95)']),
        lid:beats(169,270,[.18,'translateY(8px)'],[.47,'translate(-27px, -28px) rotate(31deg)'],[.8,'translateY(-6px)']),
        bonus:beats(100,221,[.18,'translateY(11px)'],[.45,'translate(-25px, -87px) rotate(-22deg)'],[.61,'translate(-27px, -83px) rotate(-26deg)'],[.81,'translateY(5px) rotate(6deg)']),
        jackpot:flash(111,258,[.29,'scale(.2)',0],[.46,'translate(-23px, -31px) scale(1.03)'],[.7,'translate(-29px, -63px) scale(.5)',0])
      }
    };
  },

  // Nova's other star is small enough to throw over a whole city.
  nova(p) {
    const {ink,mid,shade,gold,paper,sky,night} = p;
    const halo = turn(star(143,153,185,gold,.45,8) + star(143,153,139,ink,.5,8) +
      star(143,153,127,gold,.57,8) + ring(143,153,103,gold,2),-8,143,153);
    const hand =
      path('M249 412Q278 360 277 298L268 265Q265 250 250 237L239 219Q245 213 252 221L275 240Q287 247 298 237L331 214Q337 211 339 218L354 210Q359 211 358 217L332 249 305 272Q302 281 304 309L316 411Z',ink,rim(ink,5)) +
      path('M253 223L279 245Q290 248 301 239L337 216 315 239 355 214 327 244 298 257 284 270 282 257Z',gold) +
      path('M291 250L320 247 297 253 285 264ZM320 245L349 222 336 237Z',ink) +
      path('M330 222L353 209 344 217ZM264 239L279 245 269 245Z',paper) +
      path('M297 269L304 264 299 291 306 346 295 304Z',gold) +
      path('M278 296L309 289 309 301 278 308Z',mid) +
      line('M277 294L308 287M281 311L309 303',gold,3) +
      star(294,299,7,paper) +
      path('M218 464L268 321 311 311Q318 365 393 457Z',ink,rim(mid,4)) +
      hatch(mid,5,286,330,5,-1,-23,65,2,6);
    return {
      art:
        path('M0 0H330L229 45 400 11V79L251 127 400 111 400 168 159 265 0 236Z',night?shade:mid) +
        actor('crown',halo) +
        path('M0 348L86 304 227 328 400 265V400H0Z',mid) +
        path('M337 329L400 286V315ZM361 347L400 314V333Z',sky) +
        sparks(paper,[[267,57,7],[292,95,4],[350,40,11],[74,41,8],[357,142,5]]) +
        path('M-5 118C65 147 52 37 157 62Q205 63 219 118L207 171 158 241 182 302 0 365Z',ink) +
        path('M-9 178C71 186 32 102 136 81Q61 108 84 156C103 200 51 244 -9 228Q36 224 46 204L-9 225Z',mid) +
        path('M-6 163Q41 161 61 123Q43 168 -6 177ZM0 255C120 237 84 159 120 130C83 192 137 224 0 277Z',gold) +
        repeat(5,i => path('M0 '+(192+i*6)+'Q55 '+(189+i*6)+' '+(57+i*4)+' 146Q58 '+(194+i*6)+' 0 '+(194+i*6),ink)) +
        path('M108 254Q153 210 130 140L167 93Q199 86 213 114L219 146 239 174 224 180 225 192 219 197 222 203 214 208Q215 225 203 224L183 219 180 244 208 281 125 311Z',gold,rim(ink,5)) +
        path('M103 252Q146 225 130 182L145 146Q170 141 166 100L194 95 185 123 158 161 181 157 161 181 177 208 196 218 182 218 176 251 185 263 142 240Z',ink) +
        path('M178 144Q190 130 214 139L213 146 204 141ZM178 150L211 151 204 166 199 159ZM216 156L230 173 217 175ZM207 176L217 179 213 174ZM194 196L225 188 219 198 209 197 222 201 208 204Z',ink) +
        path('M188 152L205 153 199 157ZM204 110L215 143 211 122ZM220 158L235 173 229 171Z',paper) +
        disc(201,155,3,ink) +
        hatch(ink,6,176,183,3,3,4,-13,2,1) +
        path('M153 191Q136 183 139 165Q147 151 156 168L142 167Z',gold) +
        line('M146 185V229',gold,2) + disc(146,190,5,paper) + star(146,219,15,gold,.28) +
        path('M-10 351Q20 257 109 232L174 257 198 239 225 279Q253 294 298 414H-10Z',ink) +
        path('M0 341Q37 277 100 258L156 282Q80 289 18 366L55 311ZM162 284L201 263 221 316 196 296 235 374Z',mid) +
        path('M12 398Q55 311 145 296Q46 328 36 400ZM176 267L197 252 207 277 195 266Z',shade) +
        path('M106 233Q144 262 197 241L201 249Q145 277 100 239Z',gold) +
        line('M90 242Q133 283 206 255',gold,1.8) +
        star(195,267,18,paper,.24) + sparks(gold,[[58,338,5],[100,311,8],[151,345,11],[120,393,5],[73,376,4]]) +
        line('M58 338L100 311 151 345 120 393 73 376',gold,1.3) +
        actor('palm',hand) +
        transient('streak',path('M315 222L252 62 291 203ZM339 200L273 84 317 179Z',paper)) +
        actor('gift',turn(star(305,180,52,ink,.38,5) + star(305,180,41,gold,.39,5) +
          star(305,180,20,paper,.27,5),11,305,180) +
          sparks(ink,[[260,183,6],[350,198,4]])),
      motion:{
        crown:beats(143,153,[.15,'scale(.94)'],[.47,'rotate(36deg) scale(1.25)'],[.7,'rotate(41deg)']),
        palm:beats(285,394,[.18,'translate(-5px, 17px) rotate(-5deg)'],[.43,'translate(-3px, -29px) rotate(5deg)'],[.77,'rotate(-3deg)']),
        gift:beats(305,180,[.18,'translate(-19px, 20px) rotate(-29deg) scale(.87)'],[.45,'translate(-29px, -89px) scale(1.24) rotate(80deg)'],[.63,'translate(-47px, -152px) rotate(209deg) scale(.4)'],[.82,'translate(-7px, 5px) rotate(0deg)']),
        streak:flash(305,198,[.23,'scale(.2)',0],[.43,'scale(1.16)'],[.61,'translate(-23px, -101px)',0])
      }
    };
  },

  // The tide goes out twice. The pincers close around the lost hour.
  lobster(p) {
    const {ink,mid,gold,red,paper,sky,night} = p;
    const claw =
      path('M178 264L96 292 74 279 52 214 84 208 104 247 168 232Z',red,rim(ink,7)) +
      path('M69 255L84 267 100 247 88 273 123 259 109 273 154 258 151 273 98 293 77 280Z',ink) +
      path('M104 254L143 245 114 255 102 265ZM68 238L80 245 82 260Z',gold) +
      path('M60 239C16 217 2 147 79 86Q68 109 70 124L79 124 76 137 86 140 81 151 91 156 88 164Q84 179 97 177C108 174 100 159 100 151L109 144 104 135 109 121Q146 183 105 218L90 237Z',red,rim(ink,7)) +
      path('M70 225C30 201 36 150 67 112Q22 173 52 208L60 201 59 217ZM99 212Q122 187 114 156 129 185 99 212',gold) +
      path('M77 237Q64 223 61 203L72 211 70 197 84 208 80 182 89 191 102 183 103 196 115 190 102 216 88 230Z',mid) +
      path('M48 164Q47 139 65 119L57 139ZM101 180Q113 170 109 145L114 157 112 172Z',paper) +
      hatch(ink,5,57,184,4,4,4,-18,2,1) +
      flecks(gold,[[84,215,3],[94,203,2],[55,161,2],[69,152,2]]);
    const whisker =
      path('M182 221C150 170 137 77 70 57Q151 60 191 219ZM179 206Q128 155 139 94Q132 164 193 203Z',ink,rim(ink,3)) +
      path('M182 206Q140 69 70 57Q137 59 182 206M169 190Q134 154 139 94Q138 149 169 190',gold) +
      disc(70,57,5,red);
    const shell =
      path('M126 379L139 310Q146 289 145 257C137 206 153 207 179 193L185 175 191 185 200 153 209 185 215 175 221 193C247 205 263 206 255 257Q254 289 261 310L274 379Z',red,rim(ink,7)) +
      both(path('M151 234Q151 208 185 201L161 220 174 217ZM150 258Q161 282 189 282L181 289 155 278Z',gold) +
        path('M161 238Q176 254 193 234Q182 264 161 244L154 245Z',ink) +
        path('M160 233L170 224 188 227 176 228Z',mid) +
        flecks(paper,[[166,259,2],[174,262,1.5],[162,254,1.5]])) +
      path('M200 167L208 199 218 189 210 215 204 209 201 246 194 219 198 206 193 211Z',ink) +
      star(200,206,11,paper,.23) +
      path('M249 225Q255 271 217 279L224 273 209 276 218 288 200 303 183 281 176 286 146 276 151 304 249 335 256 309Z',mid) +
      repeat(3,i=>group(path('M138 282Q200 311 262 282L276 320Q200 350 124 320Z',red,rim(ink,6)) +
        path('M138 289Q176 305 222 303Q171 314 137 298ZM235 301L253 296 262 311 220 320Z',gold) +
        path('M239 316L252 303 267 306 267 318 194 330Z',mid),'transform="translate(0 '+i*31+')"')) +
      both(path('M137 286L94 306 54 293 94 319 145 302ZM134 312L101 331 69 323 104 344 141 328Z',red,rim(ink,4)));
    const dial = ring(200,99,79,gold,1.5) +
      repeat(36,i => turn(path(i%3===0?'M197 24L200 13 203 24 200 36Z':'M199 23L200 16 201 23Z',gold),i*10,200,99)) +
      path('M129 102Q119 69 152 39L146 52 155 50Q131 72 129 102',paper);
    return {
      art:
        path('M0 216Q30 186 45 126C84 -39 314 -39 355 126Q370 186 400 216V400H0Z',night?mid:ink) +
        disc(200,99,87,ink) +
        actor('hours',dial) +
        actor('dream',
          path('M219 43C154 67 188 149 250 112A54 54 0 1 1 219 43Z',paper) +
          path('M161 80Q154 135 216 142Q148 143 161 80',gold) +
          sparks(gold,[[223,82,19],[249,64,5],[205,104,4]])) +
        sparks(night?paper:ink,[[26,111,9],[358,53,10],[301,21,5],[84,25,5]]) +
        both(whisker) +
        path('M0 237L101 302 200 279 348 265 400 223V400H0Z',ink) +
        actor('west',claw) + actor('east',reflect(claw)) + shell +
        actor('tide',path('M-70 314Q2 348 46 332L22 348C91 333 148 386 262 352L234 367Q297 344 357 339L332 333 462 310V409H-70Z',ink) +
          path('M-36 338Q68 328 159 371L80 353 110 365ZM202 380Q351 327 436 328L333 348 377 347ZM26 372L90 376 46 378Z',night?mid:sky) +
          path('M5 347L41 349 73 355ZM239 386L303 366 362 357 316 370Z',gold)),
      motion:{
        hours:beats(200,99,[.14,'rotate(9deg)'],[.48,'rotate(-104deg)'],[.68,'rotate(-91deg)']),
        dream:beats(200,99,[.18,'translateY(10px)'],[.45,'translateY(-27px) rotate(-52deg) scale(.84)'],[.77,'rotate(9deg)']),
        west:beats(153,260,[.16,'rotate(-10deg)'],[.43,'rotate(27deg)'],[.56,'rotate(24deg)'],[.8,'rotate(-5deg)']),
        east:beats(247,260,[.16,'rotate(10deg)'],[.43,'rotate(-27deg)'],[.56,'rotate(-24deg)'],[.8,'rotate(5deg)']),
        tide:beats(200,385,[.3,'translate(-44px, 15px)'],[.58,'translate(39px, -23px)'])
      }
    };
  },

  // Only an unguarded roof is close enough for Spark's breath.
  spark(p) {
    const {ink,mid,red,gold,paper,night} = p;
    const flame =
      path('M214 280Q130 263 125 194C108 151 128 127 99 105Q131 112 149 151C133 63 245 88 241 -13C309 71 206 88 260 155C262 118 313 125 313 66C357 128 313 133 304 184Q332 151 365 152C325 179 347 208 283 235L283 259Z',red) +
      path('M177 250C161 229 103 175 135 151Q116 178 149 191C145 145 170 112 219 94L192 128Q209 120 225 122C206 163 280 156 269 210Q311 193 319 167C323 216 276 213 266 263Z',gold) +
      path('M252 228Q238 189 202 190Q172 191 204 153Q166 170 165 193L157 206 133 223 157 225 156 235 167 235 162 241 172 247 172 263Q197 261 207 245L229 274Z',paper) +
      path('M157 205Q163 190 199 201L178 201ZM163 208L194 209 174 216 177 213 165 211ZM143 222L157 220 161 223ZM156 235L176 232 164 238ZM201 245L238 220 224 237 191 257Z',ink) +
      path('M205 112C245 65 245 76 260 35Q263 81 205 112M277 171C282 141 321 134 320 96Q336 129 277 171',gold) +
      path('M213 158Q271 162 259 202Q261 177 213 158M146 201L130 183 143 191ZM228 157L212 133 218 148Z',paper) +
      hatch(red,5,182,228,4,-2,2,-7,2,1);
    const roof =
      path('M20 301H50V274L86 254 122 273V313L90 330 22 323Z',ink,rim(ink,3)) +
      path('M83 265L116 277V311L82 319Z',paper) +
      path('M35 278L65 249 112 249 134 273 85 279 68 261Z',red,rim(ink,3)) +
      repeat(3,i=>path('M'+(88+i*9)+' 301v-12q3-8 6 0v12Z',ink)) +
      path('M58 303V288Q66 275 74 288V303Z',gold) + line('M91 258L121 255M98 265L125 262',gold,2);
    return {
      art:
        path('M0 147L400 8V400H0Z',night?mid:ink) +
        path('M43 235L127 128 156 204 239 97 400 64V338L43 330Z',ink) +
        path('M0 205L83 145 0 181ZM0 246L61 191 0 219ZM400 198L320 237 400 218Z',night?ink:mid) +
        path('M0 319L62 292 101 317 400 235V400H0Z',ink) +
        actor('cinders',
          path('M90 206Q73 192 89 159 89 182 99 190ZM285 90L298 40Q320 59 285 90M175 75L172 31Q203 47 175 75M337 235L370 206 359 230Z',red) +
          flecks(gold,[[66,229,4],[103,144,3],[151,82,4],[344,132,5],[114,60,3],[363,128,2]])) +
        path('M129 340L164 284 120 234 187 270 372 185 309 338Z',ink) +
        actor('fire',flame) +
        path('M114 243L235 268 379 192 334 287 405 324V408H90L185 306Z',ink) +
        path('M117 237L220 269 385 184 337 282 352 256 347 288 252 339 315 280 330 243 222 291Z',mid) +
        path('M128 246L196 267 216 290 176 272ZM219 270L386 183 357 223 366 204 220 278Z',gold) +
        path('M226 325L324 262 283 294 360 266 292 308 303 311 232 340Z',red) +
        path('M234 340Q316 292 353 290L415 317 360 309 400 337 359 321Q303 361 299 404L290 400 310 349 246 402Z',mid) +
        path('M232 367L358 296 390 311 353 306 298 340 320 334 235 402 272 364Z',ink) +
        repeat(6,i=>path('M'+(328+i*9)+' '+(324+i*3)+'q-22 18 -35 68l23 -53Z',i<3?ink:mid)) +
        hatch(gold,7,252,332,9,-5,6,-14,2,1) +
        line('M199 297L223 323 293 278',gold,2) + star(223,323,17,gold,.4,6) + disc(223,323,6,ink) +
        actor('house',roof) +
        path('M0 307L61 317 124 308Q138 294 152 293L159 299 138 317 167 310Q179 308 181 316L151 335 171 331 158 351 202 384 144 409 111 376Q62 377 0 338Z',ink) +
        path('M12 320L76 329 125 316 150 298 129 325 90 345 146 332 114 357 48 348 1 324Z',mid) +
        path('M60 321L123 312 152 297 130 318 87 328ZM128 334L177 312 154 328ZM44 342L97 359 60 352Z',gold) +
        path('M125 353L154 342 146 353 190 368 224 407H161L169 396Z',mid) +
        path('M107 389L165 342 187 363 139 413Z',ink) +
        line('M121 392L174 350M130 402L182 362',red,5) +
        path('M140 412L179 383 195 404 187 396 169 406Z',ink) +
        transient('breath',
          path('M157 230Q140 246 100 270L52 241 81 278 21 271 72 296 39 302 104 310 158 286 115 281 142 258 114 269Z',gold) +
          path('M158 231L91 298 74 269 96 281Z',paper) + sparks(paper,[[68,262,15],[125,288,10],[43,287,8]])),
      motion:{
        fire:beats(221,269,[.16,'scale(.88,.81)'],[.41,'skewX(-10deg) scale(1.12,1.15)'],[.63,'skewX(6deg) scale(.89,1.04)']),
        breath:flash(157,230,[.19,'scale(.04)',0],[.39,'translate(2px, -3px) scale(.9)'],[.49,'translate(3px, -11px) scale(1.06)'],[.7,'translate(-52px, 27px) scale(.6)',0]),
        house:beats(92,315,[.36,'none'],[.47,'translate(-12px, -16px) rotate(-14deg)'],[.6,'translate(3px, 4px) rotate(7deg)']),
        cinders:beats(184,237,[.24,'translate(-12px, 26px)'],[.49,'translate(11px, -57px) scale(1.18)'],[.76,'translate(35px, -32px)'])
      }
    };
  },

  rowdy(p) {
    const {ink,gold,red,paper,night} = p;
    // The sheriff's oxidised metal against the copper sky.
    const patina = night ? '#579797' : '#45817d';
    const head = turn(
      path('M73 127H235Q255 127 253 155L246 227 222 248 87 241 66 223Z',patina,rim(ink,8)) +
      path('M76 133L103 168 99 229 231 232 215 247 78 243 65 203Z',ink) +
      path('M110 165L122 155 248 147 248 173 223 170Z',paper) +
      rect(99,156,146,45,ink,'rx="17"') +
      path('M115 168L159 180 154 191 118 188ZM186 180L226 163 223 183 190 192Z',gold) +
      path('M123 177L149 183 124 185ZM194 182L219 172 217 180Z',paper) +
      path('M121 209Q179 220 220 202L212 223Q171 238 131 226Z',ink) +
      repeat(7,i=>path('M'+(133+i*12)+' '+(216-i*i*.22)+'l7 0 0 8 -6 0Z',paper)) +
      disc(79,183,22,patina,rim(ink,7)) + disc(79,183,12,ink) + line('M74 187L85 178',paper,3) +
      flecks(ink,[[235,213,3],[112,215,3]]) +
      path('M13 85Q24 97 82 108L104 39Q110 24 139 42Q167 54 192 35Q210 26 226 57L245 109 318 71C335 104 281 155 166 164Q31 163 13 85Z',ink,rim(ink,6)) +
      path('M101 93L111 51Q129 66 153 64L125 73 130 96ZM160 64L201 43 222 84 195 57Z',red) +
      path('M87 88Q177 118 239 81L245 101Q179 138 80 109Z',red) +
      path('M11 83Q144 157 317 68Q298 112 158 138Q44 137 11 83Z',gold) +
      path('M25 102Q95 157 210 132Q83 173 25 102Z',patina) +
      line('M106 52Q165 83 204 42',gold,2) +
      hatch(ink,7,98,104,6,1,2,-12,3,1) + star(177,108,17,paper,.42,5),
      -10,165,150);
    const clamp =
      path('M233 431Q220 377 242 310L300 290Q372 317 418 409Z',ink) +
      path('M255 392L242 374 249 327 306 306 378 375 319 347 331 369 273 338Z',patina) +
      repeat(3,i=>line('M'+(250+i*7)+' '+(370+i*12)+'q40 -48 96 -17',ink,6)) +
      disc(295,289,56,patina,rim(ink,8)) + disc(295,289,42,ink) +
      path('M259 305Q206 247 247 199L269 181 266 235 286 251 317 239 322 221 304 167Q373 179 369 252L343 297 321 304 317 322 270 333Z',gold,rim(ink,8)) +
      path('M232 256L247 280 252 262 271 280 304 284 328 264 337 220 322 186Q363 212 348 267L330 293 288 301 316 311 272 321Z',ink) +
      path('M234 247L242 215 260 195 247 222ZM326 186Q360 200 359 248L350 217Z',paper) +
      disc(288,281,18,ink,rim(gold,3)) + disc(288,281,10,patina) +
      line('M283 286L293 276',ink,4) + hatch(ink,5,325,250,1,-6,11,-6);
    return {
      art:
        path('M0 63L276 228 0 169ZM244 193L400 49V176ZM0 220L108 261 0 252Z',night?patina:paper) +
        path('M0 311L61 267 109 268 143 251 283 235 400 313V400H0Z',ink) +
        path('M50 406Q49 270 169 262Q266 237 296 308L287 411Z',patina) +
        path('M0 322Q45 289 81 310L38 315 0 372ZM81 396L39 355 40 333 70 328ZM271 320L115 375 90 405H258Z',ink) +
        path('M57 290L114 251 264 251 324 197 290 266 324 279 265 284 212 328 104 286Z',red,rim(ink,6)) +
        path('M120 275L205 301 262 282 205 314ZM286 254L316 219 296 254Z',ink) +
        rect(109,220,110,53,ink,'rx="18"') + line('M128 259H202',patina,4) +
        actor('jaw',head) +
        actor('badge',turn(star(132,341,53,ink,.47,5) + star(132,341,43,gold,.45,5) +
          disc(132,341,12,ink) + star(132,341,11,paper,.6,5),-14,132,341)) +
        transient('crash',star(296,196,153,red,.45,12) + star(296,196,119,paper,.39,12)) +
        actor('punch',clamp),
      motion:{
        jaw:beats(168,258,[.2,'translate(9px, 9px) rotate(7deg)'],[.45,'translate(-23px, -16px) rotate(-9deg)'],[.57,'translate(8px, 5px) rotate(5deg)'],[.7,'translateX(-4px)']),
        badge:beats(132,341,[.21,'rotate(-17deg)'],[.5,'rotate(39deg) scale(1.23)'],[.68,'rotate(-12deg)']),
        punch:beats(299,277,[.23,'translate(26px, 48px) rotate(16deg) scale(.82)'],[.435,'translate(-15px, -56px) rotate(-15deg) scale(1.48)'],[.55,'translate(-17px, -51px) rotate(-13deg) scale(1.4)'],[.76,'translateY(19px) scale(.94)']),
        crash:flash(289,205,[.34,'scale(.25)',0],[.45,'scale(1)'],[.58,'scale(1.26)',0])
      }
    };
  },

  // The croak carries over the bay. A boat could shelter under one finger.
  frog(p) {
    const {ink,mid,light,paper,gold,red,night} = p;
    const eye = (x,y,r) =>
      disc(x,y,r,ink) + disc(x,y,r*.8,gold) +
      oval(x+r*.09,y+r*.06,r*.64,r*.33,ink) +
      path('M'+(x-r*.5)+' '+(y-r*.32)+'q'+(r*.37)+' '+(-r*.58)+' '+(r*.96)+' 0q'+(-r*.5)+' '+(-r*.23)+' '+(-r*.96)+' 0',paper) +
      disc(x+r*.36,y-r*.19,r*.1,paper) +
      repeat(9,i=>turn(path('M'+x+' '+(y+r*.42)+'l-3 '+(r*.28)+'h6Z',ink),i*12-48,x,y));
    const brow =
      path('M-15 318Q4 199 42 162C79 144 40 54 132 54Q185 52 211 115L241 123Q274 65 312 125Q326 145 315 172C391 208 351 253 298 259L144 265 63 307Z',ink) +
      path('M33 215Q41 180 81 155C74 94 91 68 137 68Q179 68 202 124L253 143Q284 85 303 149L301 174Q338 188 344 212C296 177 200 210 127 228L160 206 83 231 98 213 43 253 57 222Z',mid) +
      path('M87 126Q99 55 167 83Q103 38 87 126M190 119L247 146 214 143 223 154 191 144 202 152 181 150ZM276 173L311 187 335 208 279 193 222 197 203 194 261 186Z',light) +
      eye(138,123,47) + eye(280,147,26) +
      path('M176 150C156 202 102 168 69 212L79 190Q108 170 142 173ZM92 236C146 244 216 188 332 216Q236 206 175 244L113 250Z',ink) +
      path('M136 241Q231 195 331 214Q246 205 153 244Z',gold) +
      path('M236 177Q247 170 255 181L245 184ZM285 183L297 182 299 188Z',ink) +
      hatch(ink,7,155,205,8,-3,9,-18,3,0) +
      flecks(light,[[58,210,4],[69,194,3],[90,185,2],[114,199,4],[121,188,3],[197,166,4],[211,172,2]]) +
      flecks(ink,[[220,160,4],[231,155,2],[83,211,3],[107,204,2]]);
    const throat =
      path('M133 265Q250 221 337 232Q340 318 257 340L178 325Z',gold,rim(ink,7)) +
      path('M210 266Q265 235 325 239L309 246 317 249Q311 300 268 312L277 302 259 311 269 298 223 308Z',paper) +
      path('M201 276L220 283Q250 332 308 293Q270 349 206 308ZM202 266Q237 244 313 238Q248 248 221 266Z',mid) +
      repeat(6,i=>path('M'+(207+i*8)+' 312q'+(8+i*2)+' '+(7+i)+' '+(15+i*4)+' 9Z',ink));
    const hand =
      path('M-10 355Q56 312 98 253C128 210 178 211 184 253L191 296 237 334Q264 339 256 350L206 342Q254 376 224 375L181 352Q207 380 187 383L144 349 106 358 117 342 126 301 48 356Z',ink) +
      path('M86 308Q116 223 159 236Q130 244 137 280L147 267 158 321 192 348 146 336 143 349 136 329 111 340 125 309 121 272Z',mid) +
      path('M156 234Q177 234 177 257L182 299 212 329 166 306 174 303 164 280ZM195 349L222 360 235 371Z',light) +
      flecks(ink,[[254,347,10],[225,370,11],[186,380,9],[112,353,9]]) +
      flecks(light,[[251,345,3],[223,367,3],[185,376,3],[141,318,3],[148,308,2]]);
    return {
      art:
        disc(88,279,249,night?mid:paper) +
        path('M0 184L72 138 127 177 278 251 400 158V400H0Z',mid) +
        path('M0 245L61 193 101 206 309 272 400 207V400H0Z',ink) +
        path('M0 339L154 295 276 338 400 307V400H0Z',mid) +
        sparks(night?paper:ink,[[228,68,9],[259,45,4],[303,70,6]]) +
        actor('throat',throat) +
        transient('pulse',star(266,277,53,paper,.4,8) +
          path('M266 300C214 268 253 246 266 263C280 246 312 268 266 300Z',red)) +
        actor('head',brow) +
        actor('moth',path('M352 158Q316 138 338 127Q351 124 352 158M357 158Q359 124 379 131Q390 142 357 158Z',night?paper:ink) +
          oval(355,159,9,6,gold,rim(ink,3))) +
        transient('tongue',path('M207 231Q331 230 361 188C374 168 365 151 347 151Q359 162 343 179C323 200 263 216 207 231Z',red,rim(ink,3)) +
          path('M349 154Q365 158 359 177L354 185Q362 165 349 154',paper)) +
        hand +
        path('M0 353L87 332 49 349 119 340 66 358 151 363 113 375 198 394 270 370 398 349 400 401H0ZM271 344L333 334 309 344Z',ink) +
        path('M0 367L128 353 55 368 104 368 0 381ZM218 395L371 359 318 376 388 368 314 386Z',light) +
        group(path('M291 338L375 333 359 348 315 351Z',ink) +
        path('M331 332L335 270 366 328ZM324 331H301L329 295Z',paper) +
        path('M340 288L357 325 342 323ZM298 360L356 354 333 359Z',gold),'transform="translate(13 3)"'),
      motion:{
        head:beats(140,222,[.22,'translate(-9px, 10px)'],[.42,'translate(5px, -19px) rotate(-5deg)'],[.66,'translate(-4px, 7px)']),
        tongue:flash(211,230,[.26,'scale(.08)',0],[.41,'scale(1)'],[.48,'scale(.98)'],[.66,'scale(.08)',0]),
        moth:beats(355,159,[.18,'translate(12px, -20px) rotate(32deg)'],[.42,'none'],[.63,'translate(-115px, 63px) scale(.1)'],[.8,'translate(20px, -14px)']),
        throat:beats(188,243,[.21,'scale(.94)'],[.48,'scale(1.23,1.14)'],[.81,'scale(.95)']),
        pulse:flash(266,277,[.22,'scale(.1)',0],[.48,'translate(27px, 0px) scale(1)'],[.76,'scale(1.3)',0])
      }
    };
  },

  // Oli reaches the next roof before the light does.
  oli(p) {
    const {ink,mid,light,paper,red,gold,night} = p;
    const leaf =
      path('M194 99Q186 67 162 47L165 39Q183 48 188 67Q202 41 229 40L192 75 202 98Z',ink) +
      path('M185 70C153 29 131 38 89 32Q127 92 185 70ZM189 70C198 25 256 39 287 6Q258 75 189 70Z',mid,rim(ink,5)) +
      path('M181 69L99 38Q132 77 181 69M194 66L277 18Q235 70 194 66',ink) +
      path('M111 41L179 66 135 55ZM201 60L268 23 227 50Z',paper);
    const scarf =
      path('M193 240C108 217 67 145 -85 226L-33 253 -45 275C56 204 106 274 159 268L190 257C85 230 72 123 -79 155L-7 191 -41 206C61 175 61 226 119 255Z',red,rim(ink,6)) +
      path('M-42 223C53 167 88 229 145 245Q65 210 -15 251ZM0 162Q47 150 110 204Q42 163 0 174Z',ink) +
      path('M18 216Q51 202 105 229Q68 215 18 224M54 176L85 188 125 225Z',paper);
    const letter = turn(
      path('M191 230L343 228 347 329 190 329Z',paper,rim(ink,8)) +
      path('M194 322L254 271 264 276 219 317 288 319 334 321 289 275 297 271 344 322Z',light) +
      path('M193 230L267 291 343 228 288 293 311 307 280 298 264 306 260 299 230 305 251 291Z',ink) +
      path('M202 239L265 271 334 238 267 287Z',light) +
      disc(268,285,21,red,rim(ink,3)) + star(268,285,14,paper,.48,6),
      -16,268,282);
    return {
      art:
        path('M0 88L344 139 0 130ZM0 147L186 148 400 97 400 150 271 162 400 170 400 198 0 229Z',night?mid:paper) +
        path('M0 269L400 180V400H0Z',night?mid:light) +
        path('M0 322L28 299 53 300 115 233 248 291 357 219 400 232V400H0Z',mid) +
        path('M288 319L340 289V259L381 240 406 255V400H275ZM0 350L45 317 92 326V400H0Z',ink) +
        repeat(3,i=>path('M'+(352+i*14)+' 295v-22q5-14 9 0v22Z',gold)) +
        path('M330 266L378 223 408 248 381 242ZM10 344L43 298 95 330 42 321Z',red) +
        sparks(night?gold:ink,[[75,86,9],[41,95,4],[344,111,9],[313,81,4]]) +
        path('M-8 415Q90 271 146 238L221 240Q288 278 306 411Z',paper,rim(ink,8)) +
        path('M3 403Q110 284 150 268L109 337 157 298 118 388 61 411ZM158 286L214 313 182 358Z',light) +
        path('M17 411L103 321 46 403ZM118 404L135 350 141 381 175 305 192 355 272 386 310 410Z',ink) +
        hatch(ink,6,105,365,4,4,7,-30,2,2) +
        actor('ribbon',scarf) +
        path('M201 250C105 253 124 93 199 83C293 70 333 216 242 244Z',mid,rim(ink,8)) +
        path('M173 104C121 185 192 268 274 211Q254 246 187 244C133 223 130 152 173 104Z',ink) +
        path('M171 151Q180 104 232 97Q275 109 284 159C289 218 177 230 171 151Z',light) +
        path('M183 139Q205 97 247 110L225 109Q202 111 183 139Z',paper) +
        path('M164 168Q163 197 194 225Q162 216 164 168Z',mid) +
        hatch(ink,6,197,219,6,1,-4,-14,2,1) +
        oval(216,160,10,15,ink) + oval(265,149,8,13,ink) +
        disc(219,154,3.5,paper) + disc(267,144,3,paper) +
        path('M233 182Q249 189 259 173Q253 198 233 182',ink) +
        flecks(paper,[[193,174,3],[200,179,2],[190,183,1.5],[276,162,2]]) +
        oval(191,93,22,9,ink,'transform="rotate(-19 191 93)"') +
        oval(191,90,16,6,red,'transform="rotate(-19 191 90)"') + actor('sprig',leaf) +
        path('M127 204Q170 239 254 228L247 257 182 281 125 248 143 234Z',red,rim(ink,6)) +
        path('M155 235Q173 245 233 243L191 248 163 244 182 257 136 241Z',ink) +
        path('M101 404Q135 333 208 318L278 354 213 403Z',paper,rim(ink,8)) +
        path('M163 399L197 353 156 373 202 340 243 366 208 404Z',light) +
        transient('flight',path('M76 326L340 156 267 248 384 195 308 276 151 351 207 303Z',gold) +
          sparks(paper,[[301,187,19],[267,253,31],[184,299,23],[364,161,11]])) +
        actor('post',letter) +
        path('M185 341Q216 328 232 312Q237 300 244 303Q252 308 244 323L303 308Q320 313 306 329Q287 365 249 366L216 385Z',mid,rim(ink,6)) +
        path('M208 342L231 325 245 326 228 340 304 315 286 328 307 324Q286 356 244 358L222 374Z',ink) +
        line('M188 345L215 387',red,8),
      motion:{
        post:beats(268,283,[.15,'translate(-24px, 10px) rotate(11deg)'],[.44,'translate(68px, -100px) rotate(-9deg) scale(.71)'],[.63,'translate(129px, -152px) rotate(-2deg) scale(.52)'],[.83,'translate(-6px, 4px)']),
        ribbon:beats(156,245,[.19,'skewY(-9deg)'],[.43,'skewY(17deg) scaleX(1.22)'],[.72,'skewY(-7deg)']),
        sprig:beats(194,93,[.15,'rotate(12deg)'],[.41,'rotate(-11deg)'],[.73,'rotate(9deg)']),
        flight:flash(172,312,[.24,'scale(.1)',0],[.44,'scale(1)'],[.66,'translate(121px, -96px)',0])
      }
    };
  },

  // The Queen. Her diadem and the three stones on her bodice share one meridian.
  queen(p) {
    const {ink,mid,paper,red,gold,night} = p;
    const halfMantle =
      path('M207 394C158 260 45 240 27 95L105 132 171 203 190 307Z',ink) +
      path('M57 132L112 165 143 222 129 224 83 188 111 220Z',mid) +
      path('M24 90Q96 105 156 182L66 127 80 145 40 123 114 228Q36 176 24 90Z',red) +
      path('M46 117L115 154 95 141 166 192ZM64 170L96 201 72 183Z',gold) +
      path('M47 207Q110 261 154 234L195 279 150 411H-10L19 328 72 298 107 272Z',ink) +
      path('M70 282L37 230 111 264 128 245 167 302 154 351 54 403 104 334 33 386 51 347 3 363Z',mid) +
      path('M89 291L10 359 66 348 35 368 7 401H48L151 301 126 339 167 300 123 270 108 285 65 248Z',ink) +
      hatch(gold,8,77,272,5,3,-19,-22,2,-1) +
      path('M3 395Q86 318 132 306L63 349 79 349Z',red);
    const crown =
      path('M121 38L159 78 154 33 184 76 200 10 216 76 246 33 241 78 279 38 251 128 200 147 149 128Z',gold,rim(ink,6)) +
      both(path('M133 59L164 96 169 89 182 105 190 94 200 118 200 136 158 116Z',ink) +
        path('M146 92L171 113 193 117 196 126 157 114Z',paper) +
        disc(122,41,7,gold,rim(ink,3)) + disc(154,33,5,red,rim(ink,3))) +
      path('M200 50L217 92 200 127 183 92Z',ink) + path('M200 65L211 93 200 114 189 93Z',red) +
      star(200,92,13,paper,.26);
    const hand =
      path('M47 405L75 342 64 308 65 268Q69 259 76 268L82 289 82 235Q86 226 92 237L105 278 124 301 132 291Q139 284 143 294L137 322 109 352 113 407Z',ink,rim(ink,4)) +
      path('M85 240L90 244 103 284 122 306 116 321 105 329 117 309 96 289ZM68 271L76 287 76 315 85 334 69 316Z',paper) +
      path('M87 307L97 329 95 311 107 299 97 276ZM120 316L136 291 133 318 100 348Z',gold) +
      path('M69 341L119 352 116 365 65 352Z',gold,rim(ink,4)) +
      path('M66 363L110 373 111 403 74 402Z',red) +
      star(94,288,11,red,.5,6) + disc(94,288,4,paper);
    const gems = repeat(3,i => group(
      path('M200 270L216 292 200 314 184 292Z',gold,rim(ink,4)) +
      path('M200 277L210 292 200 306 190 292Z',red) + star(200,292,10,paper,.22),
      'transform="translate(0 '+i*41+')"'));
    return {
      art:
        path('M0 0H154L64 93 0 112ZM400 0H246L336 93 400 112Z',night?ink:mid) +
        both(path('M0 144L167 294 0 311ZM0 357L108 276 0 265Z',night?mid:gold)) +
        both(halfMantle) +
        path('M111 268Q129 223 130 158Q120 74 200 79Q280 74 270 158Q271 223 289 268L244 250 200 302 156 250Z',ink) +
        both(path('M135 229C162 195 107 125 160 90Q130 127 156 170L151 165 155 211 146 201Z',red) +
          path('M138 127L140 179 145 197 141 139Z',paper)) +
        path('M112 406L153 295 180 253 169 216 231 216 220 253 246 294 288 406Z',paper,rim(ink,5)) +
        path('M173 231L199 271 225 229 200 255ZM174 275L198 295 225 271 261 410H137Z',ink) +
        both(path('M167 288L128 392 160 352 179 305 149 401 180 391 187 310Z',gold)) +
        path('M144 127L160 205 189 237 209 237 240 203 256 127 200 103Z',paper,rim(ink,7)) +
        path('M200 137L251 119 236 199 207 232 196 232 207 218 200 213 213 200 201 190Z',mid) +
        both(path('M149 146L171 143 194 155 187 157 168 151ZM153 158L189 165 179 174 165 171ZM158 175L183 184 168 197Z',ink) +
          path('M163 162L184 166 176 169Z',gold) + disc(174,167,3.3,ink) +
          path('M169 181L175 183 178 191Z',red) +
          line('M149 180L144 210',gold,2) + star(144,218,15,gold,.3)) +
        path('M200 155L211 190 200 194 188 191 199 189Z',ink) +
        path('M181 204L197 199 201 201 205 199 219 204 201 214Z',red) +
        path('M185 204L217 204 200 207Z',ink) +
        actor('diadem',crown) + actor('left',hand) + actor('right',reflect(hand)) +
        actor('jewels',gems) +
        transient('decree',path('M200 -18L209 126 205 210 225 306 209 394 200 430 191 394 175 306 195 210 191 126Z',gold) +
          path('M197 61L202 12 206 414 192 414Z',paper) +
          repeat(3,i=>star(200,287+42*i,42,paper,.26))),
      motion:{
        diadem:beats(200,134,[.21,'translateY(-12px)'],[.44,'translateY(9px) scale(1.1,.98)'],[.68,'translateY(-4px)']),
        left:beats(81,396,[.16,'rotate(7deg)'],[.43,'rotate(-16deg)'],[.67,'rotate(-14deg)']),
        right:beats(319,396,[.16,'rotate(-7deg)'],[.43,'rotate(16deg)'],[.67,'rotate(14deg)']),
        jewels:beats(200,336,[.23,'scale(.7)'],[.43,'scale(1.66,1.22)'],[.67,'scale(.85)']),
        decree:flash(200,94,[.19,'scale(.6, .01)',0],[.43,'scale(1.1, 1)'],[.59,'translateY(54px) scale(.8, 1)'],[.81,'translateY(297px) scale(.15, .44)',0])
      }
    };
  },

  // Out of a broken harbour, with the crescent for a hand.
  pirate(p) {
    const {ink,mid,paper,red,gold,sky,night} = p;
    const hook =
      path('M-10 438L34 309 125 282 193 437Z',ink) +
      path('M2 423L40 332 61 329 27 426ZM92 322L125 305 169 414 135 374Z',red) +
      path('M36 295L127 271 143 328 41 359Z',ink,rim(ink,10)) +
      line('M36 295L127 271 143 328 41 359ZM44 346L134 317',gold,3) +
      disc(113,305,10,gold) + disc(113,305,4,ink) +
      path('M62 302L53 268C-13 239 3 147 72 142Q135 140 137 205L146 193Q149 234 110 247L92 213Q110 222 111 201C113 153 36 173 51 215Q58 238 85 238L100 290Z',gold,rim(ink,8)) +
      path('M47 252C-20 188 81 101 121 179Q65 118 25 199Q20 226 47 252M112 179Q138 207 114 233L107 223Q125 211 112 179',paper) +
      path('M26 208Q36 241 72 250L81 273 67 278 61 258ZM108 227L118 234 114 239Z',ink) +
      hatch(ink,5,75,284,4,-1,-4,-16,2,0) +
      star(41,167,13,paper,.23);
    const coat =
      path('M76 404Q106 273 213 232L367 204 348 272 417 340V405Z',ink) +
      path('M143 286L201 253 297 288 190 414H124Z',paper) +
      path('M210 303L163 355 218 324 195 404 255 312Z',mid) +
      path('M211 391L310 255 400 207 357 297 411 297 377 315 321 411 300 372 276 407Z',ink,rim(ink,6)) +
      path('M221 401L315 260 390 222 343 291 354 305 286 325Z',mid) +
      path('M228 407L317 266 382 231 324 274ZM315 322L406 287 361 314 391 310 319 340Z',gold) +
      hatch(mid,6,312,393,9,-3,37,-54,3,-3) +
      flecks(gold,[[303,309,6],[281,340,6],[259,371,6]]);
    const face =
      path('M164 133L179 198 161 217 180 229Q176 254 167 274L156 288 192 282 175 307Q243 298 280 261L302 264 290 239Q361 264 395 199Q339 226 308 195L356 212Q290 173 321 131Z',ink) +
      path('M171 154L193 202 164 221 190 226 192 242 223 266 262 238 278 198 292 188 276 133Z',gold) +
      path('M168 153L270 143 250 174 252 205 223 220 214 215 222 198 213 180 180 179ZM183 189L203 193 187 202 191 207Z',ink) +
      path('M174 218L202 206 200 217ZM186 186L209 186 196 196Z',paper) +
      disc(195,191,4,ink) +
      path('M171 178L200 174 205 183 190 178ZM177 228L216 217 234 230 259 210 249 244 224 247 201 238 178 241Z',ink) +
      path('M182 243L228 238 211 254 190 253Z',paper) +
      line('M211 244L209 250M217 243L216 251',ink,2) +
      path('M258 205Q289 181 279 208L268 218 272 203ZM193 271L219 263 203 276 237 264 199 290 211 278 175 284Z',mid) +
      path('M168 159Q228 200 298 145L300 157 257 185Q251 213 228 209 210 205 213 180Z',ink) +
      path('M214 181L249 177 246 194 239 198 243 186Z',mid) +
      line('M241 171L235 201',red,3) +
      ring(276,219,13,gold,5) + disc(270,211,4,paper) +
      hatch(ink,4,236,221,4,1,3,-11,2,0);
    const tricorn =
      path('M61 155Q95 82 169 100Q209 17 273 64L317 90Q347 95 387 62L352 153Q288 132 188 168L126 142Z',ink,rim(ink,8)) +
      path('M72 147Q104 98 169 114Q199 84 227 77L179 128Q109 108 72 147M276 88Q333 128 385 67L354 139Q302 120 242 137L315 116Z',mid) +
      path('M54 156Q89 77 165 97Q220 16 279 64Q338 110 391 56Q349 116 274 74Q221 37 172 107Q105 90 54 156Z',gold) +
      path('M151 146Q210 127 285 139L307 155 252 142 175 165Z',red) +
      path('M207 113L268 115 251 126 218 124ZM236 74L235 110 212 108ZM241 84L258 107 241 108Z',paper);
    return {
      art:
        path('M0 112L400 12V58L0 138ZM0 247L400 139V186L0 284Z',night?mid:paper) +
        line('M38 -5L87 144M-3 34L82 143M-2 105L56 62 225 -10M316 0L362 182',ink,3) +
        path('M0 319L93 285 400 267V400H0Z',mid) +
        path('M0 328L58 292 0 312ZM348 263L409 250 375 266 409 267 389 277Z',sky) +
        actor('tails',path('M277 134Q331 188 418 117L396 161 435 153Q349 216 302 166L364 205 264 169Z',red,rim(ink,4)) +
          path('M318 158Q353 171 402 140L382 160 387 158Q365 174 318 158',gold)) +
        coat + actor('captain',turn(face + tricorn,-7,220,188)) +
        transient('slash',path('M4 292C81 158 249 88 407 84C229 67 83 129 4 231L115 167Z',paper) + sparks(gold,[[243,114,24],[286,96,12]])) +
        actor('curl',hook),
      motion:{
        curl:beats(88,380,[.19,'translate(-6px, 35px) rotate(-6deg)'],[.45,'translate(11px, -22px) rotate(34deg)'],[.55,'rotate(30deg)'],[.79,'rotate(-8deg)']),
        captain:beats(249,278,[.18,'rotate(-6deg)'],[.44,'translate(23px, -15px) rotate(9deg)'],[.67,'translateY(7px)']),
        tails:beats(302,155,[.22,'rotate(-17deg)'],[.47,'rotate(16deg) skewY(7deg)'],[.8,'rotate(-7deg)']),
        slash:flash(63,212,[.24,'scaleX(.12)',0],[.43,'scaleX(.92)'],[.66,'translate(85px, -25px)',0])
      }
    };
  },

  // One stroke at the council table echoes all the way down the benches.
  chairman(p) {
    const {ink,mid,paper,gold,red,night} = p;
    const chair =
      path('M9 401L23 152A128 128 0 0 1 279 152L304 400Z',ink) +
      path('M26 397L34 149A117 117 0 0 1 268 149L273 398Z',gold) +
      path('M38 403L45 148A106 106 0 0 1 257 148L266 410Z',ink) +
      path('M50 380L53 153A98 98 0 0 1 249 153L256 379Z',mid) +
      path('M58 148Q70 46 166 59Q216 62 240 113L199 84 168 70 125 70Z',red) +
      repeat(15,i=>turn(disc(151,36,3.5,ink),i*12-84,151,149)) +
      path('M151 0L167 29 151 56 135 29Z',gold,rim(ink,4)) + star(151,27,10,red);
    const elder =
      path('M103 218Q81 210 86 173C57 144 89 89 107 95C125 63 185 60 212 98L228 95 220 116 211 140 207 189 177 242Z',ink) +
      path('M99 169Q69 131 104 108Q106 79 165 78L159 86 182 81 173 90 212 100 209 116 121 154 113 199Z',paper) +
      path('M95 127Q101 104 139 93L117 108 144 101 119 118 126 136 116 164 110 140 105 150Z',ink) +
      path('M113 165L127 127Q126 110 141 106L154 112 172 99 199 115 206 148 199 184 163 209 133 188Z',gold,rim(ink,4)) +
      path('M165 106L177 127 203 130 202 147 193 153 196 175 159 180 137 157 148 158 129 124 124 161 141 189 195 212 209 163 211 130 199 106 172 88Z',mid) +
      path('M129 130L165 146 154 154 143 153ZM176 147L205 134 195 149 187 153ZM167 143L163 172 176 179 188 174 175 172Z',ink) +
      path('M123 126L150 126 165 140 146 134 135 132ZM177 141L196 126 214 127 194 136ZM143 143L163 146 150 149ZM182 146L199 141 190 149Z',paper) +
      disc(155,146,3,ink) + disc(190,145,3,ink) +
      path('M126 154C96 209 127 231 157 252L159 237 174 259Q215 215 204 165L196 190 178 179 151 193Z',paper,rim(ink,4)) +
      path('M125 161L133 181 146 192 134 187 149 219 158 207 158 222 167 235 167 205 180 216 197 201 186 223 173 247 150 230 135 217 126 194Z',ink) +
      path('M134 195L146 205 130 177ZM185 206L200 186 193 206 185 214Z',mid) +
      path('M140 192L168 175 180 180 185 177 203 188 179 187Z',paper) +
      path('M156 195Q183 181 196 195L180 192Z',ink) +
      hatch(ink,4,137,164,4,2,-2,-10,2,1) +
      line('M145 114L168 121 181 115M144 120L167 127',ink,1.6);
    const hammer =
      turn(path('M260 326L264 175 279 174 281 326 272 341Z',mid,rim(ink,7)) +
        path('M269 208L272 208 271 285 266 296Z',gold) +
        path('M222 143H316L322 150V190L316 197H222L217 190V150Z',ink,rim(ink,4)) +
        path('M218 151H319V162H218ZM221 179H317L301 186 230 185Z',mid) +
        rect(229,144,11,52,gold) + rect(299,144,11,52,gold) +
        line('M234 149V177M304 149V177',paper,3) + star(270,170,16,gold,.42,6) +
        path('M249 286Q235 265 247 248L265 230Q281 225 288 232L291 253 285 284 273 297Z',gold,rim(ink,6)) +
        path('M251 257L269 239 286 238 267 249 281 250 265 258 282 261 263 268 275 275 248 277Z',ink),
        17,270,170);
    return {
      art:
        path('M400 23L214 131 400 95ZM400 117L255 154 400 145ZM400 185L284 189 400 226Z',night?mid:paper) +
        chair +
        path('M-5 408L14 277Q29 234 110 209L180 191 254 225 309 354 321 409Z',ink) +
        path('M11 300L103 219 88 243 57 263 86 251 43 292 64 281 13 353ZM187 293L204 229 223 260Z',mid) +
        path('M79 263L41 347 71 306 61 337 91 304 100 322 94 300Z',mid) +
        hatch(ink,5,75,293,4,2,10,-14,3,-1) +
        path('M86 216L124 192 201 207 224 238 190 240 157 339 119 250Z',paper,rim(ink,6)) +
        path('M85 206L175 251 209 214 178 275 159 263 138 274Z',mid) +
        elder +
        actor('chain',line('M76 240Q140 390 219 240',gold,3) +
          repeat(13,i=>{
            const t=i/12;
            return disc(76+128*t+15*t*t,240+300*t*(1-t),i%2?4:7,gold,rim(ink,2));
          }) +
          disc(144,333,19,gold,rim(ink,4)) + star(144,333,13,ink,.47,6)) +
        path('M216 245L257 257 302 346 177 371Z',ink) +
        actor('gavel',hammer) +
        path('M160 363L202 274 243 286 271 356Z',ink) +
        path('M194 291L204 275 253 288 258 308Z',paper) +
        hatch(mid,6,212,314,6,2,-13,36,3,2) +
        rect(0,352,400,55,ink) + path('M0 357L348 351 400 355V363H0Z',gold) +
        oval(348,350,52,11,ink) + oval(348,342,48,8,mid,rim(ink,4)) +
        transient('verdict',path('M304 347L326 341 221 281 290 342 152 313 246 351 105 380 328 362 401 378 404 298 362 324Z',gold) +
          star(354,341,49,paper,.33,8)),
      motion:{
        gavel:beats(232,292,[.22,'rotate(-10deg)'],[.43,'rotate(72deg)'],[.52,'rotate(62deg)'],[.61,'rotate(71deg)'],[.8,'rotate(8deg)']),
        chain:beats(148,240,[.3,'translateY(-3px)'],[.46,'translateY(7px) rotate(-10deg)'],[.65,'rotate(10deg)'],[.85,'rotate(-3deg)']),
        verdict:flash(348,344,[.38,'scale(.1)',0],[.46,'scale(1)'],[.64,'scale(1.35)',.64],[.78,'scale(1.65)',0])
      }
    };
  },

  // Everything the Intern has read, and one impossible thing folded out of it.
  intern(p) {
    const {ink,mid,red,paper,gold,night} = p;
    const book = (x,y,w,angle,colour) => turn(
      path('M'+(x+5)+' '+y+'h'+w+'v24h-'+w+'q-16 -1 -10 -18Z',colour,rim(ink,4)) +
      rect(x+24,y+5,w-18,14,paper) +
      rect(x+10,y+1,4,22,ink) +
      path('M'+(x+w+5)+' '+(y+9)+'l-'+(w-36)+' 2 41 2 '+(w-81)+' 1Z',ink),
      angle,x+w/2,y+12);
    const bird =
      path('M247 267L261 211 284 230 329 170 319 221 342 205 359 213 341 217 308 251 262 257Z',paper,rim(ink,5)) +
      path('M330 169L298 244 318 220 289 253 278 248ZM254 252L279 240 272 249Z',gold) +
      path('M264 216L277 251 285 231 304 208 291 249 327 226 306 249 268 254Z',ink) +
      disc(340,212,2,ink);
    return {
      art:
        path('M-10 330V0H96Q2 97 31 267L30 330ZM231 0H400V37Q293 50 251 208L232 220Z',mid) +
        path('M0 307L400 71V116L0 378ZM0 391L400 201V225L0 400Z',night?mid:paper) +
        path('M285 183Q306 58 420 40V54Q326 74 285 183M337 175V149Q359 84 413 82V160Z',ink) +
        sparks(night?gold:ink,[[274,133,9],[328,65,4],[42,212,7]]) +
        path('M-24 411Q-6 286 71 269L111 249 161 256 213 289 252 410Z',ink) +
        path('M3 400L25 320Q35 303 73 281L104 324 99 374 128 411H92L65 348 72 395 43 366 30 400Z',mid) +
        path('M42 313L80 284 66 310 88 338 69 327 46 349Z',paper) +
        path('M81 264L111 236 159 229 185 276 179 323 125 337Z',gold,rim(ink,6)) +
        path('M98 238L168 282 151 310 124 287Z',ink) +
        path('M72 259L102 242 149 301 176 273 185 281 173 325 153 319 122 363Z',paper,rim(ink,5)) +
        line('M74 265Q80 320 115 353L176 283',red,8) +
        turn(rect(83,342,42,58,paper,rim(ink,5)) + rect(93,350,21,6,ink) + star(104,374,11,mid,.48,6),14,115,350) +
        path('M91 222Q66 181 88 136L201 118 229 150 234 186 226 202 236 226 220 227Q215 256 194 267L128 243Z',gold,rim(ink,5)) +
        path('M103 249Q93 220 71 210L84 211 59 191 77 193Q60 176 84 149L60 154Q73 108 164 118Q205 98 236 134L253 128Q257 150 236 159L251 160Q237 183 199 160L206 174 167 164 145 188 154 202 142 211 133 205 135 233 113 228Z',ink) +
        path('M85 160Q94 132 145 138L125 145 172 141 140 156 124 153 94 177 99 160ZM154 136Q189 115 225 132L192 128 211 138Z',mid) +
        path('M123 215Q102 218 103 197Q110 183 125 199L110 200 118 206Z',gold) +
        path('M157 185L185 180 200 190 179 185ZM163 201L200 205Q190 211 171 208ZM218 196L230 196 225 202ZM209 202L223 224 210 220ZM189 239L216 235 207 242Z',ink) +
        hatch(ink,6,156,233,5,2,0,-13,2,1) +
        line('M123 191L164 201M205 206L219 203',ink,5) +
        ring(183,205,23,ink,6) + oval(232,203,13,20,'none',rim(ink,5)) +
        path('M161 203Q161 181 184 181L177 190ZM222 200Q225 185 237 186Z',paper) +
        actor('volumes',book(63,114,174,-6,red)+book(78,90,142,3,mid)+book(97,69,141,-4,gold)) +
        actor('notes',book(90,46,114,5,mid)+book(116,24,101,-3,red)) +
        path('M158 405L199 306Q265 275 289 322Q328 261 401 266L408 396Z',paper,rim(ink,6)) +
        path('M192 334L257 337 288 366 297 319 369 287 400 282 402 401 207 402Z',mid) +
        path('M174 406L185 331Q251 326 282 361Q310 312 406 295V411Z',ink) +
        path('M208 310Q253 286 276 324Q249 302 208 310M314 308Q344 274 390 279Z',mid) +
        line('M178 342Q244 337 282 375Q301 339 410 309M282 376L276 410',gold,3) +
        path('M95 411Q110 368 165 361L201 358Q211 361 202 370L181 374 222 372Q231 381 220 384L211 390 224 395 213 410Z',gold,rim(ink,6)) +
        path('M139 379L177 373 153 381 201 379 184 389 210 392 135 406Z',ink) +
        path('M251 338L262 345 250 383 246 368 236 372Z',red) +
        line('M328 381Q356 362 394 358M352 380Q370 372 399 371',mid,2) +
        transient('unfold',sparks(gold,[[264,263,23],[306,225,16],[323,173,28],[297,277,13]]) +
          path('M269 324L286 202 298 274 345 202 297 313Z',red)) +
        transient('quills',path('M232 247L309 190 374 209 288 224 215 279 268 227Z',red) +
          path('M243 237L358 201 298 220Z',paper) +
          star(351,200,51,gold,.4,9) + star(351,200,36,paper,.32,8)) +
        actor('paperbird',bird),
      motion:{
        volumes:beats(149,134,[.21,'translateY(-7px) rotate(5deg)'],[.47,'translateY(-17px) rotate(-10deg)'],[.7,'rotate(4deg)']),
        notes:beats(151,74,[.2,'rotate(-5deg)'],[.42,'translate(23px, -39px) rotate(13deg)'],[.7,'translate(-16px, -7px) rotate(-7deg)']),
        paperbird:beats(297,231,[.19,'translate(-7px, 49px) scale(.6) rotate(33deg)'],[.43,'translate(-4px, -66px) rotate(-22deg) scale(1.02)'],[.68,'translate(-19px, -120px) rotate(6deg) scale(.83)'],[.82,'translate(9px, -28px) rotate(-12deg)']),
        unfold:flash(279,308,[.24,'scale(.1)',0],[.45,'scale(1)'],[.64,'translateY(-69px)',0])
      },
      alternate:{
        volumes:beats(151,120,[.25,'translate(8px, -3px) rotate(5deg)'],[.44,'translate(-28px, -7px) rotate(-6deg)'],[.57,'translate(-17px, 2px) rotate(-3deg)'],[.71,'rotate(3deg)']),
        notes:beats(155,70,[.28,'rotate(5deg)'],[.48,'translate(-42px, -8px) rotate(-12deg)'],[.76,'translate(7px, -7px) rotate(7deg)']),
        paperbird:beats(301,223,[.2,'translate(-40px, 26px) rotate(-8deg) scale(.78,1.08)'],[.29,'translate(-51px, 30px) rotate(-2deg) scale(.7,.61)'],[.425,'translate(13px, -19px) rotate(-9deg) scale(1.29,.48)'],[.54,'translate(42px, -21px) rotate(-6deg) scale(1.04,.54)'],[.75,'translate(6px, 3px) rotate(12deg) scale(.83,.96)']),
        quills:flash(351,200,[.31,'scale(.03)',0],[.42,'scale(1)'],[.54,'translate(22px, 0px) scale(1.25)',.85],[.7,'translate(130px, -20px) scale(.84)',0])
      }
    };
  },

  // A little of the Blob always stays behind. A little goes ahead.
  blob(p) {
    const {ink,mid,light,red,paper,gold,night} = p;
    const swell =
      path('M-34 385Q-26 329 46 323C128 318 1 237 29 190C44 168 44 221 79 205C117 183 55 107 153 74Q210 54 203 29Q225 59 192 84C267 65 287 104 282 166Q280 204 308 215C356 237 322 290 338 306Q356 326 396 319Q421 316 429 351Q331 394 129 359Z',mid,rim(ink,8)) +
      path('M-16 376Q79 349 121 301Q100 314 76 296Q82 261 36 219C73 240 114 222 106 177Q85 94 161 82C111 109 133 174 153 204Q173 234 199 236L244 207Q331 201 319 284Q303 321 362 336L332 351 295 331Q336 363 400 337V387H-13Z',ink) +
      path('M77 225C158 209 83 116 163 85Q193 76 200 59Q181 100 240 91Q166 92 150 132L156 105Q118 151 144 191Q122 228 77 225M242 94Q283 115 268 159Q267 114 242 94M282 203Q333 236 324 271Q319 227 282 203Z',light) +
      path('M131 148Q134 101 165 91L149 111 157 111Q140 125 131 148M44 204Q69 232 87 212Q61 233 44 204M237 107Q259 107 262 134Z',paper) +
      path('M159 191Q185 216 226 171Q257 173 274 157Q260 200 300 216Q267 206 243 194Q196 233 159 191Z',ink) +
      turn(oval(185,163,20,29,ink) + oval(240,145,16,24,ink) +
        disc(179,153,6,paper) + disc(236,136,5,paper) +
        path('M170 187Q183 202 201 180Q191 203 170 187M229 164Q242 174 253 159Q244 180 229 164',light),3,200,155) +
      flecks(light,[[162,119,4],[159,133,2],[116,206,3],[106,214,2],[222,108,4],[250,185,4],[301,239,3]]) +
      path('M75 320Q146 330 152 232Q155 291 122 319Q174 311 227 267Q187 348 75 320M280 227Q325 266 272 310L279 296Q297 271 280 227Z',mid) +
      path('M89 324Q130 318 142 290Q135 323 89 324M258 299Q316 243 254 216Q333 236 258 299Z',light);
    const taken =
      path('M171 288L195 260 188 234 175 217Q171 208 178 210L201 224 205 199Q208 191 213 198L214 221 225 193Q232 185 234 194L224 223 242 204Q249 202 248 209L229 236 249 223Q256 223 254 229L231 252 210 261 201 290Z',gold,rim(ink,4)) +
      path('M184 218L202 231 203 243 218 236 211 250 198 254Z',ink) +
      path('M181 249L217 261 209 276 171 264C162 239 118 262 122 229Q139 246 151 239L142 229 167 230Z',red,rim(ink,4)) +
      line('M198 262L202 265',paper,3);
    return {
      art:
        disc(323,143,92,night?gold:red) +
        path('M0 86L104 58 0 71ZM400 107L309 120 400 116ZM400 153L366 163 400 164Z',night?ink:paper) +
        path('M0 183L30 220 104 180 204 246 408 158V400H0Z',ink) +
        path('M0 290L89 249 235 286 411 210V336L0 383Z',night?mid:gold) +
        path('M337 280V245L356 227 381 229V194L400 181V330L318 339ZM0 287L32 264 45 358H0Z',ink) +
        repeat(3,i=>path('M'+(346+10*i)+' 262v-11q3-7 6 0v11Z',gold)) +
        sparks(night?paper:ink,[[94,52,8],[82,89,4],[252,42,5]]) +
        actor('swell',swell) + actor('capture',group(taken,'transform="translate(-4 8)"')) +
        actor('pool',
          path('M90 320Q206 266 284 287Q234 305 175 340Q297 282 348 348L326 343Q368 371 424 346V421H-30V376Q45 373 90 320Z',ink) +
          path('M91 342Q136 281 252 292Q125 304 147 348L111 353 135 337ZM198 371Q283 307 362 361Q290 329 275 361Q307 337 366 372L268 375 193 400 258 356Z',mid) +
          path('M102 335Q140 309 165 311L141 325 134 321ZM286 349Q316 343 335 357Z',light)) +
        transient('wake',path('M212 198Q304 148 377 158L251 190 292 203Z',gold)) +
        actor('bud',path('M281 211C274 187 294 195 303 179C310 166 326 163 334 176Q349 200 319 202Q299 202 304 222Z',mid,rim(ink,5)) +
          path('M294 200L312 176 323 174 309 184Z',paper)) +
        flecks(mid,[[66,344,11],[376,350,9],[33,371,6],[341,297,7],[58,185,7],[49,167,3]]) +
        flecks(paper,[[63,340,3],[373,347,2],[55,183,2]]),
      motion:{
        capture:beats(207,285,[.18,'translate(-10px, 7px) rotate(-9deg)'],[.43,'translate(20px, 66px) rotate(19deg) scale(.55)'],[.69,'translateY(97px) scale(.2)'],[.86,'rotate(-5deg)']),
        swell:beats(186,338,[.2,'scale(1.09,.85)'],[.45,'skewX(-5deg) scale(.97,1.1)'],[.61,'scale(.86,.91)'],[.79,'scale(1.07,1.03)']),
        pool:beats(220,372,[.32,'scale(1.09,1.35)'],[.48,'scale(1.23,1.51)'],[.69,'scale(1.06,.78)']),
        bud:beats(308,194,[.26,'translate(-29px, 16px) scale(.75)'],[.48,'translate(41px, -41px) rotate(13deg) scale(1.35)'],[.68,'translate(137px, -109px) scale(.54)'],[.74,'translate(137px, -109px) scale(0)'],[.78,'translate(-18px, 13px) scale(0)']),
        wake:flash(275,202,[.3,'scale(.09)',0],[.45,'scale(1)'],[.62,'translate(114px, -65px)',0])
      }
    };
  },

  // The Guide lights the road in both directions.
  guide(p) {
    const {ink,mid,light,paper,gold,night} = p;
    const lamp =
      line('M144 104V133',ink,5) + line('M144 104V133',gold,2) +
      ring(144,135,10,ink,5) + ring(144,135,8,gold,2) +
      path('M110 166L143 137 179 166 172 172 165 215 174 221 145 236 115 223 121 217 116 171Z',ink,rim(ink,4)) +
      path('M115 165L143 143 171 165 145 158ZM119 173L137 177 141 215 125 212ZM144 177L168 170 161 213 146 216ZM120 222L166 221 146 230Z',gold) +
      path('M143 163L150 186 174 191 150 198 144 219 138 200 111 195 135 188Z',paper);
    const hood =
      path('M118 419Q128 295 198 249Q157 171 214 85Q238 55 313 28C296 85 390 103 382 224L425 297V422Z',ink) +
      path('M181 171Q178 101 242 67L293 49 244 83 275 75 228 107 236 111Q196 123 181 171M306 51C312 111 382 111 375 239L414 292 352 254 306 199 342 220Q330 155 278 108L326 140Z',mid) +
      path('M199 143Q213 79 295 46L232 97 256 89ZM328 117Q372 165 362 230L390 271 352 239Z',light) +
      path('M240 114Q298 76 335 216C309 187 300 240 245 261Q194 237 196 174Z',ink) +
      repeat(5,i=>path('M'+(326+i*6)+' '+(137+i*9)+'q16 29 20 55l-5 -23Z',ink));
    const face =
      path('M302 204Q270 257 237 245L229 227 219 222 220 217 212 211 216 202 199 196 214 172Q214 140 242 124L276 127 306 154Z',mid) +
      path('M245 124L268 132 242 152 252 166 226 192 246 193 238 210 254 220 239 232 256 239 235 241 226 224 217 223 223 217 211 211 217 201 199 195 216 172 228 142Z',gold) +
      path('M214 173L232 180 251 175 235 186 224 185ZM216 161Q224 148 255 158L232 161 216 169ZM204 195L224 191 215 198ZM211 213L237 215 222 219Z',ink) +
      path('M217 174L238 180 228 182ZM214 170L207 193 201 194Z',paper) +
      disc(224,177,3.5,ink) +
      hatch(ink,4,231,204,4,-2,5,-9,2,2) +
      path('M261 119Q239 139 267 153Q308 182 262 214Q278 183 256 175Q272 192 249 209L259 233 301 197 315 153Z',ink) +
      path('M281 166Q302 160 290 185L278 197 282 179 277 177Z',gold) +
      line('M281 191L286 221',gold,2) + star(284,216,13,paper,.27,6);
    const cloak =
      path('M106 416Q113 273 196 221L238 247Q327 207 343 149L359 253 425 315 404 421Z',ink) +
      path('M123 385Q134 284 195 248L224 265 179 266 216 282 167 297 140 347 187 325ZM240 261Q337 210 340 166L340 214 280 259 314 255 240 296 281 278 229 325 327 288 241 360 286 340 193 407 175 403 211 297Z',mid) +
      path('M184 255L216 272 163 260ZM242 266L322 221 254 267 301 252 241 284ZM171 292L141 316 167 281 198 281Z',light) +
      path('M230 329L356 243 333 271 395 277 344 301 379 302 296 344 352 288 305 302 323 284Z',mid) +
      path('M256 303L355 240 318 268ZM271 362L324 340 296 364 356 329 276 390Z',light) +
      hatch(mid,7,275,411,13,-8,46,-49,3,-3) +
      line('M181 248L225 278 303 235',gold,2) +
      disc(227,277,17,gold,rim(ink,4)) + disc(227,277,11,ink) + star(227,277,12,paper,.33,6);
    const staff =
      path('M38 415L56 100C62 34 164 37 149 111L138 112Q145 65 104 70Q74 72 73 113L57 413Z',ink) +
      path('M45 410L61 101C65 34 157 51 145 99Q145 56 103 63Q69 65 66 112L50 415Z',gold) +
      path('M39 296L37 277 43 249Q46 241 57 241L82 247Q93 251 82 262L90 278 107 295 86 326Z',gold,rim(ink,6)) +
      path('M42 251L76 254 57 261 74 264 54 272 69 275 49 280 66 285 49 293 38 282Z',ink) +
      path('M77 264Q83 253 90 258L95 280 102 289 95 299 86 279Z',paper,rim(ink,3)) +
      path('M67 336L99 285 169 337 156 414 85 412Z',ink) +
      path('M68 334L103 282 111 289 80 342Z',mid) +
      line('M78 342L112 290M85 346L120 295',gold,3);
    return {
      art:
        path('M0 27L241 0 0 89ZM0 176L196 70 0 208Z',night?ink:paper) +
        path('M0 137L133 248 265 197 400 83V400H0Z',mid) +
        path('M0 221L73 192 193 286 279 264 400 336V400H0Z',ink) +
        path('M0 228L92 245 135 278 78 266 144 309 0 269Z',mid) +
        path('M0 246L30 271 12 270 41 296 15 291 40 314 0 322ZM89 314L151 300 115 338 128 337 100 361 131 354 38 405H0Z',ink) +
        sparks(night?paper:ink,[[43,108,7],[171,40,9],[209,29,4]]) +
        actor('halo',disc(144,189,60,gold) + disc(144,189,53,night?mid:paper) +
          repeat(16,i=>turn(path('M141 128L144 112 147 128Z',gold),22.5*i,144,189))) +
        hood + face + cloak + staff +
        transient('outbound',path('M145 175L-3 105 10 179 -18 208 28 208 6 246 152 199Z',gold) +
          path('M128 188L0 151 22 182 0 189 28 200 0 222Z',paper)) +
        transient('returning',path('M0 182L138 191 250 268 211 253 235 287 93 212Z',gold) + star(225,275,41,paper,.4,8)) +
        actor('lantern',lamp),
      motion:{
        lantern:beats(144,104,[.17,'rotate(-15deg)'],[.4,'rotate(42deg)'],[.65,'rotate(-17deg)'],[.84,'rotate(13deg)']),
        halo:beats(144,104,[.17,'rotate(-15deg)'],[.4,'rotate(42deg) scale(1.08)'],[.65,'rotate(-17deg)'],[.84,'rotate(13deg)']),
        outbound:flash(112,176,[.22,'scale(.2)',0],[.37,'scale(1.1)'],[.5,'translateX(-92px)',0]),
        returning:flash(6,182,[.43,'scale(.1)',0],[.64,'scale(1)'],[.77,'translate(27px, 18px)',0])
      }
    };
  }
};
