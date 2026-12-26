// The fourteen anomalies are the fourteen tiles of Anthony's masthead.
// Their repeated letters have different lives. Drawn as initials, not type.
import { actor as act, disc as dot, group as g, line, oval, path, rect, repeat as rows, ring, star } from './brush.js';

const rot = (n,x=200,y=200) => `transform="rotate(${n} ${x} ${y})"`;
const move = (x,y) => `transform="translate(${x} ${y})"`;
const echo = (d, c, edge, dx = 7, dy = 10) => path(d,edge,move(dx,dy))+path(d,c);
const wave = (x,y,mid,end='none') => [x,y,{transform:'none'},{transform:mid,offset:.43},{transform:end}];
const ripple = (x,y) => [x,y,{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.4)',offset:.38},{opacity:0,transform:'scale(.1)',offset:.4},{opacity:1,transform:'none'}];
const orbit = (x,y,d=180) => [x,y,{transform:'rotate(0deg)'},{transform:`rotate(${d}deg)`,easing:'ease-out'}];
const glints = (c,pts) => pts.map(([x,y,r]) => star(x,y,r,c,.22)).join('');
const pips = (c,x,y,r,n) => rows(n,i=>dot(x,y-r,1.6,c,rot(360*i/n,x,y)));

export default {
  // Jammin'. The bridge of a harp. The low string sets all the others ringing.
  letter0({ink,shade,mid,light,night,paper,gold}) {
    const pink = night?'#ff7598':'#f89799';
    const d='M78 320V306Q108 303 115 277L183 76L208 69L284 289Q292 308 318 306V320H210V306Q244 306 235 282L221 241H146L133 281Q126 307 165 306V320Z M153 220H214L183 126Z';
    const strings=rows(8,i=>line(`M${145+11*i} ${228-i*13}V${290+i*3}`,gold,2)+dot(145+i*11,290+i*3,3,paper));
    return {art:rect(0,0,400,400,ink)+
      dot(200,200,182,shade)+ring(200,200,165,mid,2)+pips(light,200,200,157,64)+
      rows(5,i=>line(`M-5 ${150+i*13} Q85 ${110+i*13} 198 ${174+i*13}T420 ${184+i*13}`,mid,2))+
      act('tone',rows(6,i=>ring(181,194,40+i*18,paper,2,`opacity="0.65"`)))+
      act('chord',strings)+
      act('bridge',echo(d,pink,ink)+line('M102 312Q119 304 127 279L188 98M196 82L272 300Q277 312 288 312M151 230H219',paper,2)+
        star(203,62,18,gold)+dot(202,61,4,paper))+
      act('notes',g(dot(75,236,9,paper)+line('M83 235V201Q109 221 87 224',paper,3),rot(14,75,236))+
        g(oval(289,129,10,7,gold)+oval(321,118,10,7,gold)+path('M296 128V87L330 74V118H326V86L300 95V128Z',gold),rot(-8,310,100)))+
      glints(paper,[[125,123,10],[74,195,6],[306,258,13],[211,350,8]]),
    motion:{bridge:wave(187,318,'skewX(4deg)'),chord:[186,238,...[0,17,-14,11,-8,5,0].map(k=>({transform:`skewX(${k}deg)`}))],
      notes:wave(213,170,'translateY(-28px) rotate(-12deg)'),tone:ripple(181,194)}};
  },

  // Co. A little lower-case n is the meeting place of two streets.
  letter1({ink,shade,mid,light,paper,gold,red,night}) {
    const chalk=night?'#79e0bf':'#a6edcb',rose=night?'#ef88bf':'#feabc0';
    const house=(x,y,w,c)=>rect(x,y,w,365-y,c)+path(`M${x} ${y}l${w*.45} -23L${x+w} ${y}Z`,shade)+rows(2,i=>rect(x+9+i*(w-16)/2,y+13,6,18,night?gold:ink));
    return {art:dot(210,194,121,night?light:paper)+
      act('sun',dot(204,214,73,night?gold:red)+ring(204,214,83,night?light:red,2))+
      path('M0 285L63 232L132 285L249 198L310 225L400 183V400H0Z',mid)+
      house(-5,203,74,shade)+house(66,253,38,mid)+house(299,229,40,shade)+house(337,171,72,mid)+house(331,260,72,shade)+
      path('M0 298L205 259L400 304V400H0Z',ink)+
      act('lane',path('M142 400Q334 323 194 255Q281 332 44 400Z',paper)+path('M277 400Q337 328 204 255Q311 315 218 400Z',gold))+
      act('arch',echo('M90 305V116H142V146Q161 109 212 109Q300 107 300 198V305H239V197Q239 155 201 155Q149 155 149 215V305Z',chalk,ink)+
        path('M149 305V213Q151 140 209 133Q277 129 276 198V305H239V197Q239 155 201 155Q149 155 149 215Z',rose)+
        line('M99 294V124H134M162 139Q179 119 219 119Q291 122 291 199V293',paper,2))+
      act('birds',path('M91 76Q106 68 120 80Q125 62 158 60Q135 68 123 91Z M257 60Q271 57 281 70Q294 65 307 71L279 78Z',night?paper:ink))+
      glints(gold,[[183,90,10],[311,116,6],[193,280,7]]),
      motion:{sun:wave(204,214,'translateY(-68px)'),arch:wave(200,302,'scale(1.17,1.05)'),lane:wave(200,260,'scaleX(1.6)'),birds:wave(200,200,'translateY(-10px) rotate(14deg)')}};
  },

  // hedit. The compositor's block jumps in its press and double-prints.
  letter2({ink,shade,mid,light,paper,red,night}) {
    const pink=night?'#fd4d94':'#df285d', T='M100 97H300V151H232V307H168V151H100Z';
    const corner=path('M27 99V27H99V40H40V99Z',paper)+line('M30 67H52M68 30V52',pink,3)+dot(58,58,4,paper);
    return {art:rect(0,0,400,400,ink)+
      rows(4,i=>g(corner,rot(i*90)))+
      act('press',rect(51,51,298,298,pink)+rect(65,65,270,270,paper)+
        line('M137 54H263M137 346H263',paper,2)+rows(15,i=>rect(83,176+8*i,(i%4===0?30:17),3,light)+rect(i%4===0?287:300,176+8*i,i%4===0?30:17,3,light)))+
      act('pit',path(T,mid,move(-7,-4)))+act('rose',path(T,pink,move(9,6)))+
      act('type',path(T,ink)+line('M111 139V107H288M178 162V297',shade,3))+
      act('crop',rows(4,i=>g(line('M183 20H217M200 8V38',pink,3)+ring(200,21,9,paper,2),rot(90*i))))+
      star(256,262,13,red),
    motion:{press:wave(200,200,'scale(.92) rotate(-5deg)'),type:[200,200,{transform:'none'},{transform:'scale(.88)'},{transform:'scale(1.15) rotate(3deg)'},{transform:'none'}],
      rose:wave(200,200,'translate(41px,12px) rotate(9deg)'),pit:wave(200,200,'translate(-37px,-7px) rotate(-10deg)'),crop:orbit(200,200,90)}};
  },

  // The Observatory. Two counter-rotating armillary rings pass through the H.
  letter3({ink,shade,mid,light,gold,paper,night}) {
    const H='M99 92H184V104Q158 104 158 121V181H241V121Q241 104 214 104V92H299V104Q275 104 275 121V281Q275 297 299 297V310H214V297Q241 297 241 281V199H158V281Q158 297 184 297V310H99V297Q124 297 124 281V121Q124 104 99 104Z';
    return {art:rect(0,0,400,400,night?ink:shade)+dot(200,200,170,ink)+ring(200,200,172,light,1.6)+
      act('stars',pips(mid,200,200,154,48)+rows(12,i=>g(path('M196 61L200 37L204 61Z',light),rot(30*i)))+glints(paper,[[200,52,13],[200,340,8],[105,148,6],[271,120,8],[280,223,11]]))+
      act('orbit',oval(200,200,190,69,'none',`stroke="${mid}" stroke-width="4" ${rot(25)}`)+dot(361,281,10,light)+ring(361,281,15,paper,1.6))+
      g(path(H,gold)+line('M132 109V288M249 109V288',paper,2),`transform="translate(35 0) skewX(-10)"`)+
      act('comet',g(line('M10 200A190 67 0 0 0 390 200',paper,3)+line('M42 238Q144 307 347 250',gold,2)+
        dot(278,260,11,gold)+star(278,260,23,paper,.17)+dot(259,265,3,paper)+dot(246,267,2,paper),rot(-24)))+
      glints(light,[[179,241,6],[116,336,11],[205,157,6]]),
    motion:{stars:orbit(200,200,30),orbit:wave(200,200,'rotate(-46deg)'),comet:orbit(200,200,-360)}};
  },

  // Olivio. The fruit of the two olive trees, sealed with its pimento.
  letter4({ink,shade,mid,light,gold,paper,red,night}) {
    const leaf=(x,y,r)=>g(path('M0 0Q-16 -38 36 -60Q44 -21 0 0Z',mid)+path('M0 0L36 -60Q44 -21 0 0',light)+line('M0 0L31 -52',ink,1.6),`transform="translate(${x} ${y}) rotate(${r})"`);
    const bough=line('M190 367Q30 336 64 163',shade,8)+leaf(86,311,264)+leaf(71,278,229)+leaf(67,236,282)+leaf(65,195,291)+leaf(65,181,0)+leaf(116,330,235)+dot(89,314,10,ink)+dot(89,310,4,gold);
    const green=night?'#b4c847':'#bcd459';
    return {art:dot(200,196,170,night?shade:paper)+
      act('halo',rows(36,i=>path('M199 17H201L204 62H196Z',gold,rot(i*10))))+
      act('left',bough)+act('right',g(bough,'transform="translate(400 0) scale(-1 1)"'))+
      act('olive',echo('M138 78H262Q274 78 282 92L338 187Q346 200 338 213L282 308Q274 322 262 322H138Q126 322 118 308L62 213Q54 200 62 187L118 92Q126 78 138 78Z',green,ink)+
        g(oval(200,200,76,119,paper)+line('M200 311A70 111 0 0 1 200 89',light,3),rot(34))+
        act('seed',oval(247,124,26,11,red,rot(34,247,124))+line('M234 112Q245 112 259 125',gold,3)))+
      star(200,357,19,gold)+dot(200,356,4,ink),
    motion:{olive:wave(200,200,'translateY(-12px) rotate(-21deg)'),halo:orbit(200,200,40),seed:wave(200,200,'rotate(181deg)'),left:wave(186,360,'rotate(-8deg)'),right:wave(213,360,'rotate(8deg)')}};
  },

  // The quiz. An impossible staircase between two library stacks.
  letter5({ink,shade,mid,light,paper,night,gold}) {
    const violet=night?'#6866ee':'#5855c9';
    const stairs=rows(10,i=>g(path('M0 0H15V17H0Z',light)+path('M0 0L22 -12H37L15 0Z',paper)+path('M15 0L37 -12V5L15 17Z',mid),move(126+i*14,123+i*16)));
    const tower=rect(78,86,55,227,paper)+path('M78 86L98 76H154L133 86Z',light)+path('M133 86L154 76V303L133 313Z',mid)+
      rows(3,i=>path(`M92 ${158+i*64}v-19a8 8 0 1 1 16 0v19Z`,ink)+rect(96,135+i*64,5,20,night?gold:violet));
    return {art:rect(0,0,400,400,ink)+path('M0 380L74 0H334L395 380Z',shade)+
      act('portal',dot(203,193,174,violet)+ring(203,193,163,light,2)+pips(paper,203,193,151,56))+
      path('M0 367L111 280H275L400 340V400H0Z',ink)+
      rows(7,i=>line(`M${75+i*29} 281L${i*90-100} 400`,mid,2))+
      act('stair',path('M126 93L273 261V313L126 148Z',paper)+stairs)+
      act('west',tower)+act('east',g(tower,move(175,0)))+
      act('key',g(ring(208,85,13,gold,7)+path('M205 98H212V136H194V127H205Z',gold)+dot(208,85,4,paper),rot(28,208,85)))+
      glints(paper,[[189,277,10],[56,214,8],[239,160,6],[147,45,7],[346,241,13]]),
    motion:{stair:wave(200,201,'rotate(-24deg) scale(1,.94)'),west:wave(114,310,'translateY(44px)'),east:wave(270,310,'translateY(-38px)'),key:wave(208,97,'translate(8px,69px) rotate(-87deg)'),portal:wave(203,193,'scale(.9)')}};
  },

  // Robot. A signal sent through a split antenna, one square at a time.
  letter6({ink,shade,paper,mid,red,night,gold,light}) {
    const phosphor=night?'#f5ff48':'#ffe245';
    const chip=(x,y)=>rect(x,y,34,34,phosphor,'rx="4"')+path(`M${x+4} ${y+25}V${y+4}h23`,paper,'opacity=".68"');
    const mast=chip(182,172)+chip(182,211)+chip(182,250)+chip(182,289);
    const waves=rows(3,i=>line(`M${71-19*i} ${120-16*i}Q${32-19*i} 151 ${66-19*i} ${200+19*i}`,i===2?mid:light,4));
    return {art:rect(0,0,400,400,ink)+
      rows(16,i=>rect(0,24*i+19,400,2,shade)+rect(24*i+19,0,2,400,shade))+
      dot(199,190,131,shade)+rows(26,i=>rect(199,69,1.5,10,mid,rot(360*i/26,199,190)))+
      line('M0 243H51L82 278H134L169 314V400M400 221H329L281 272H251L236 292V400',mid,4)+
      line('M0 258H48L82 293H119L153 330V400M400 240H332L266 303V400',red,2)+dot(17,243,7,paper)+dot(153,335,5,gold)+dot(327,245,5,gold)+
      act('receiver',waves)+act('transmitter',g(waves,'transform="translate(400 0) scale(-1 1)"'))+
      act('armL',chip(104,55)+chip(104,94)+chip(143,133))+
      act('armR',chip(260,55)+chip(260,94)+chip(221,133))+
      act('wire',mast)+act('pixel',rect(187,177,24,24,paper,'rx="2"'))+
      glints(gold,[[79,321,12],[321,87,6],[310,319,7]]),
    motion:{receiver:wave(75,155,'translate(33px,10px) scale(.6)'),transmitter:wave(325,155,'translate(-33px,10px) scale(.6)'),armL:wave(162,164,'rotate(-22deg)'),armR:wave(235,164,'rotate(22deg)'),wire:wave(199,200,'translateY(8px)'),pixel:[199,188,...[0,39,78,117,78,39,0].map(n=>({transform:`translateY(${n}px)`,easing:'steps(1,end)'}))]}};
  },

  // IE Forge. A white F struck out of a steel blank, with the original amber stop.
  letter7({ink,shade,mid,light,paper,gold,red,night}) {
    const hammer=path('M0 0V-108L8 -116H15V-2L7 8Z',mid)+path('M-31 -91L-14 -128H51V-78H-19Z',mid)+path('M-28 -92L-14 -125H47V-119H-11Z',light)+rect(23,-118,6,38,gold);
    const F='M111 84H258V128H165V174H242V219H165V314H111Z';
    return {art:rect(0,0,400,400,night?ink:shade)+
      path('M71 0H329L388 200L329 400H71L12 200Z',mid)+
      path('M88 0H312L370 200L312 400H88L30 200Z',shade)+dot(200,196,157,ink)+
      rows(4,i=>g(ring(59,202+i*12,2.5,gold),rot(90*i)))+
      act('block',echo(F,paper,mid,11,12)+line('M121 307V94H250M163 185H233',light,2)+
        path('M82 314H309L286 325H245L226 365H143L122 336Q99 334 82 314Z',mid)+path('M82 314H309L292 323H96Z',gold))+
      act('fire',rows(8,i=>g(path('M263 298L262 246L269 275Z',i%2?gold:red),rot(i*16-40,265,316))))+
      act('strike',g(hammer,'transform="translate(291 220) rotate(34) scale(.66)"'))+
      act('point',dot(271,84,30,gold)+star(264,79,13,paper,.21))+
      glints(gold,[[81,139,8],[180,53,6],[205,261,12],[318,239,8]]),
    motion:{block:[160,316,{transform:'none'},{transform:'none',offset:.35},{transform:'scale(1.035,.9)',offset:.42},{transform:'none',offset:.64},{transform:'none'}],
      point:wave(270,84,'translateY(-38px) scale(1.23)'),fire:wave(265,316,'scale(1.43) rotate(-21deg)'),strike:[291,220,...[0,-42,122,55,0].map((a,i)=>({transform:`rotate(${a}deg)`,offset:[0,.25,.415,.65,1][i]}))]}};
  },

  // The Studio. A brush signs the easel in one continuous sweep.
  letter8({ink,shade,light,night,paper,mid,gold,red}) {
    const E='M272 89 Q272 101 254 101 C172 104 137 180 164 178 L231 162 Q259 154 257 170 Q254 187 222 193 Q155 208 137 247 C90 351 282 259 301 226 C303 248 282 269 269 277 C198 331 105 343 98 286 Q92 246 132 204 C115 179 119 159 140 132 Q187 74 259 73 Q272 72 272 89Z';
    return {art:rect(0,0,400,400,night?shade:mid)+
      path('M-12 23L105 0L0 369Z M400 129L380 400H216Z',ink)+
      g(rect(43,43,314,314,ink)+rect(31,31,316,316,night?'#ebd9be':paper)+
        rows(7,i=>line(`M45 ${76+i*40}Q175 ${68+i*40} 328 ${74+i*40}`,light,1,'opacity=".52"'))+
        rect(113,18,150,36,gold,'opacity=".83"')+rect(117,328,150,34,gold,'opacity=".83"'),rot(-9))+
      act('splash',dot(97,104,7,red)+dot(84,119,3,red)+dot(281,200,5,mid)+dot(265,212,3,mid)+path('M59 241Q74 210 99 197L76 231Z M198 300L287 265L250 295Z',light))+
      act('stroke',path(E,red)+line('M148 204Q99 251 111 286M145 162Q179 101 227 95',paper,1.7))+
      act('brush',g(path('M0 0Q-29 -36 4 -70L28 -59Q32 -30 0 0',red)+path('M4 -64L25 -55Q28 -29 0 0Q15 -21 4 -64Z',shade)+path('M2 -69L68 -212L27 -57Z',ink)+path('M2 -69L21 -104L38 -97L27 -57Z',gold)+line('M9 -75L27 -67M14 -84L29 -78',paper,2),move(286,242)))+
      glints(shade,[[79,180,9],[278,129,5]]),
    motion:{splash:wave(200,200,'scale(1.25) rotate(-8deg)'),stroke:wave(195,194,'scale(.89) rotate(6deg)'),brush:[286,242,...[[0,0,0],[-23,-140,40],[-145,-63,56],[-54,-61,12],[-165,42,28],[-88,47,20],[0,0,0]].map(([x,y,a])=>({transform:`translate(${x}px,${y}px) rotate(${a}deg)`}))]}};
  },

  // Harmonize. The resonator of a lute hangs from the crescent of the G.
  letter9({ink,shade,mid,light,gold,paper,night}) {
    const G='M284 75V159H271C263 96 224 82 193 88C98 102 134 332 211 308Q245 299 245 274V239Q245 218 204 216V202H319V216Q290 218 290 239V290C262 321 188 345 135 307C34 238 78 65 193 68Q223 65 263 82L277 72Z';
    const bridge='M133 279Q147 262 192 259L197 266Q146 276 141 287Z';
    return {art:rect(0,0,400,400,ink)+
      act('hull',oval(191,210,135,162,shade)+ring(201,205,183,mid,3)+
        rows(27,i=>line(`M${173+i*4} 36Q${(i-10)*24+131} 196 ${167+i*3} 363`,mid,1.8)))+
      act('rose',dot(173,217,67,ink)+ring(173,217,52,light,2)+
        rows(9,i=>g(path('M173 217Q138 192 173 161Q208 192 173 217Z',gold)+path('M173 215Q151 189 173 171Q195 189 173 215Z',ink),rot(i*40,173,217))))+
      act('strings',rows(5,i=>line(`M${116+13*i} ${288-i*6}L${170+i*10} 51`,paper,1.8))+path(bridge,paper))+
      act('letter',echo(G,gold,ink)+line('M176 79C61 116 81 311 193 318M209 209H307M253 223V287',paper,2.4))+
      act('strum',star(260,163,27,paper,.19)+dot(260,163,6,gold)+glints(paper,[[228,147,8],[280,172,6],[65,260,14],[340,222,6]])),
    motion:{rose:orbit(173,217,120),hull:wave(189,210,'scale(1.11,.96)'),letter:wave(200,200,'rotate(7deg)'),strings:[159,260,...[0,8,-6,4,-3,0].map(n=>({transform:`skewX(${n}deg)`}))],strum:wave(260,163,'translate(-98px,41px) rotate(106deg)')}};
  },

  // The Brain. Two sides of a synapse linked by a travelling spark.
  letter10({ink,shade,mid,light,paper,night,gold}) {
    const ice=night?'#9effef':'#51e3ee';
    const stems=line('M119 203Q107 157 73 153L50 120M115 199L82 171L48 198L37 247M65 184L37 168M82 171L74 215L95 237L81 278M120 164L84 113L97 75M89 124L60 96M121 257L159 296L185 324M121 230L161 255L174 277M150 254L178 240M122 132L163 99L166 60M161 100L182 120M130 167L149 147L185 156',mid,3)+
      [[50,120],[37,247],[48,198],[74,215],[73,153],[37,168],[82,171],[81,278],[97,75],[60,96],[185,324],[174,277],[178,240],[166,60],[182,120],[185,156]].map(([x,y],i)=>dot(x,y,i%3?4:6,i%4?light:gold)).join('');
    const pulse=path('M48 198L71 176L95 165L118 191L136 198H258L276 190L344 147L320 178L278 204H128L104 186L94 174Z',paper);
    return {art:rect(0,0,400,400,ink)+
      path('M200 92C155 11 30 60 22 170Q-2 325 165 352Q194 351 200 318C238 390 377 309 382 200Q386 64 276 54Q223 48 200 92Z',shade)+
      act('left',stems)+act('right',g(stems,'transform="translate(400 400) rotate(180)"'))+
      act('link',pulse)+path('M111 78H129V189H271V78H289V321H271V207H129V321H111Z',ice)+
      act('spark',star(199,198,34,paper,.19)+dot(199,198,6,gold))+
      line('M120 81V319M280 81V319',paper,2)+glints(paper,[[200,56,9],[200,333,6],[330,131,10]]),
    motion:{left:wave(122,198,'scale(1.14) rotate(-9deg)'),right:wave(278,198,'scale(1.14) rotate(-9deg)'),link:wave(198,198,'scale(1,2.3)'),spark:[199,198,...[[0,1],[80,.6],[-80,1.7],[52,.7],[0,1]].map(([x,s])=>({transform:`translateX(${x}px) scale(${s})`}))]}};
  },

  // Founders. Crane, truss, lintel. The second A is going up, stone by stone.
  letter11({ink,shade,mid,light,paper,gold,red,night}) {
    const frame='M83 317L165 82H230L316 317H256L239 263H157L141 317Z M170 219H225L197 128Z';
    const lattice=rows(5,i=>line(`M54 ${131+i*50}l30 46h-30l30 -46Z`,ink,3))+rect(51,114,6,276,ink)+rect(83,114,6,276,ink);
    return {art:rect(0,0,400,400,night?shade:red)+
      dot(202,198,149,night?mid:light)+dot(197,184,140,night?shade:red)+
      path('M0 248H30V203H69V271H105V243H180V306H224V215H264V243H310V204H380V245H400V400H0Z',mid)+
      lattice+g(lattice,move(268,47))+path('M0 321H400V400H0Z',ink)+
      rows(4,i=>line(`M0 ${329+10*i}H400`,mid,2))+
      act('stone',echo(frame,paper,ink)+path('M165 82H230L228 93H161Z M83 317H141L137 311H86Z',light))+
      act('crane',path('M22 119L65 73H88L352 42L356 56L88 100V126H61V110Z',ink)+line('M73 70L78 16L318 47M79 20L132 80',ink,4)+
        line('M36 117L63 90H94L349 48',gold,2))+
      act('hook',line('M281 67V133M291 66V133',ink,3)+path('M276 122H296L291 143H282Z',gold)+line('M286 139V153Q293 165 300 150',ink,5))+
      star(178,89,24,gold)+glints(paper,[[112,159,8],[314,180,6],[192,291,10]]),
    motion:{crane:wave(84,95,'rotate(7deg)'),hook:wave(286,69,'translateY(16px) rotate(-21deg)'),stone:[200,318,{transform:'none'},{transform:'translateY(-32px) rotate(6deg)',offset:.43},{transform:'scale(1.04,.94)',offset:.71},{transform:'none'}]}};
  },

  // The Clones. Three prints of the same letter walk down a hall of mirrors.
  letter12({ink,shade,mid,light,paper,gold,night}) {
    const L='M99 83H165V252H276V312H99Z';
    const sidelight=g(path('M65 144Q67 84 163 35V49Q85 91 85 144V313H65Z',mid)+
      rect(65,321,20,8,light)+path('M74 337L25 386H51L90 337Z',mid));
    return {art:rect(0,0,400,400,ink)+
      dot(200,200,170,shade)+sidelight+g(sidelight,'transform="translate(400 0) scale(-1 1)"')+
      rows(5,i=>path(`M${115+32*i} 332L${52+56*i} 400H${80+56*i}L${128+32*i} 332Z`,shade))+
      act('echo2',path(L,paper,move(51,-31))+path(L,shade,'transform="translate(55 -26) scale(.94)"'))+
      act('echo1',path(L,light,move(27,-16))+path(L,mid,'transform="translate(29 -16) scale(.96)"'))+
      act('real',echo(L,night?'#5599ff':'#357be5',ink,-7,8)+line('M109 94V302H264',light,2)+star(140,273,18,paper))+
      act('glass',star(255,128,27,gold,.18)+ring(255,128,37,gold,2)+pips(light,255,128,51,16)+glints(paper,[[212,152,6],[309,90,11],[223,196,13]])),
    motion:{echo2:wave(187,200,'translate(19px,36px) scale(.92) rotate(13deg)'),echo1:wave(187,200,'translate(8px,10px) scale(1.04) rotate(5deg)'),real:wave(150,281,'translate(-18px,16px) rotate(-7deg)'),glass:orbit(255,128,180)}};
  },

  // Femme. The fork between two profiles opens into a rose.
  letter13({ink,shade,mid,light,paper,night,gold}) {
    const rose=night?'#e597ad':'#f3a0ae';
    const cheek=path('M169 18C34 12 22 87 17 167C14 217 72 252 79 331L155 321Q148 286 164 273Q189 250 172 239L180 228L155 223L185 214L177 198L188 191L160 146Z',rose)+
      path('M36 152Q75 43 190 111Q120 88 85 144L27 191Z',light)+
      path('M73 153Q90 133 136 165Q96 146 73 153Z M93 170Q123 188 147 173Q123 196 93 170Z',ink)+
      path('M168 231L152 224L175 220Z',mid)+dot(103,202,3,ink)+
      line('M120 188L116 204M112 184L105 192M128 183L129 193',ink,2)+
      path('M37 124L67 199L71 231Q20 207 37 124Z',mid)+star(49,230,13,paper);
    const petals=rows(7,i=>g(path('M200 0Q158 5 197 -55Q221 -24 200 0Z',i%2?mid:shade)+line('M200 -8L198 -39',light,2),rot(360*i/7,200,0)));
    return {art:rect(0,0,400,400,night?shade:paper)+oval(200,184,179,167,night?mid:light)+
      act('face',cheek)+act('mirror',g(cheek,'transform="translate(400 0) scale(-1 1)"'))+
      act('fork',path('M65 81H141L201 166L259 81H330L231 217V321H168V218Z',ink)+
        line('M83 89L181 214V312M310 89L218 213V312',shade,2))+
      act('flower',g(petals+dot(200,0,14,gold)+star(200,0,10,paper),move(0,288)))+
      glints(gold,[[201,92,23],[161,80,9],[240,80,9],[265,281,9],[128,301,7]]),
    motion:{face:wave(147,210,'translateX(-26px) rotate(-7deg)'),mirror:wave(253,210,'translateX(26px) rotate(7deg)'),fork:wave(200,230,'scale(.97,1.09)'),
      flower:[200,288,{transform:'none'},{transform:'translateY(-88px) rotate(68deg) scale(1.42)',offset:.45},{transform:'rotate(154deg)'},{transform:'rotate(360deg)'}]}};
  }
};
