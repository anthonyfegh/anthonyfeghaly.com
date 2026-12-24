// How the night shift looks when it isn't the village itself. Skills are
// matchbox labels: one coloured stock per group, dark ink, a rising sun, and a
// striking strip along the bottom. It lives in a script so that only the
// visitors who find the portal ever download it.
const strip = `#43202f;background-image:radial-gradient(#6d3a48 .8px,transparent 1.1px),radial-gradient(#260f1d .8px,transparent 1.1px);background-size:4px 4px;background-position:0 0,2px 2px`;
// The edge of a seal, fourteen points around.
const seal = `polygon(${Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * Math.PI * 2,
    r = i % 2 ? 41 : 50;
  return `${(50 + Math.sin(a) * r).toFixed(1)}% ${(50 - Math.cos(a) * r).toFixed(1)}%`;
}).join()})`;
const flame = 'radial-gradient(ellipse 22% 26% at 50% 78%,#fffbe6 0 60%,transparent),radial-gradient(ellipse 40% 44% at 50% 68%,#ffc64f 0 55%,transparent),radial-gradient(ellipse 56% 62% at 50% 62%,#ff7a2ecc 0 40%,transparent 78%)';
const side = (edge, least) => `max(${least}px,env(safe-area-inset-${edge}))`;

export const look = `
.dawn {
  --ink:#23143f; --paper:#fff3d3; --i:var(--ink); --p:var(--paper); --flame:#ffb84a; --ember:#ff5a3c; --mint:#7fe8cf; --night:#150e2e;
  position:absolute; inset:0; z-index:40; overflow:hidden; color:var(--paper); text-align:left;
  font:600 16px/1.35 Bricolage,Inter,system-ui,sans-serif; -webkit-user-select:none; user-select:none; -webkit-tap-highlight-color:transparent;
}
.dawn *,.dawn *::before,.dawn *::after { box-sizing:border-box }
.dawn [hidden] { display:none!important }
.dawn :is(h2,h3,p,ul,dl,dd) { margin:0; padding:0; font:inherit; list-style:none }
.dawn button { font:inherit; color:inherit; background:none; border:0; padding:0; cursor:pointer; text-align:inherit; touch-action:manipulation }
.dawn a { color:inherit }
.dawn svg { display:block; width:100%; height:100% }
.dawn :focus-visible { outline:3px solid #ffe39e; outline-offset:4px; border-radius:3px }
.dawn .unseen { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap }
.dawn .field { position:absolute; inset:0; touch-action:none; cursor:default }
.dawn .shade { position:absolute; inset:0; pointer-events:none; opacity:0; transition:opacity .3s; background:radial-gradient(ellipse at 50% 46%,#150e2eb8,#150e2ee6) }
.dawn[data-shade=low] .shade { opacity:1; background:linear-gradient(0deg,#150e2ef2,#150e2e99 26%,#150e2e00 52%) }
.dawn[data-shade=full] .shade { opacity:1 }
.dawn[data-shade=full] :is(.news,.shipped,.hint) { visibility:hidden }
.dawn[data-shade=dawn] .shade { opacity:1; background:linear-gradient(90deg,#2b1645f0,#4a1f55c4 44%,#7a2f5a1f 78%) }
.dawn .flood { position:absolute; inset:0; pointer-events:none; opacity:0; background:#0b0720 }

/* ---------- a thumb on glass ---------- */
.dawn .stick { position:absolute; left:0; top:0; width:0; height:0; pointer-events:none }
.dawn .stick::before { content:''; position:absolute; inset:-58px; border:2px solid #fff3d355; border-radius:50%; background:#150e2e40 }
.dawn .stick i { position:absolute; inset:-25px; border-radius:50%; background:radial-gradient(circle at 50% 40%,#fff2c4,#ffb84a 45%,#ff8a2ecc); box-shadow:0 0 22px #ffb84a99 }

/* ---------- striking something ---------- */
.dawn .strike {
  position:relative; display:inline-flex; align-items:center; min-height:58px; padding:0 26px 0 84px; border-radius:4px; font-size:20px; font-weight:800; letter-spacing:-.015em; color:var(--paper);
  background:${strip}; box-shadow:inset 0 0 0 2px #ffffff14,0 10px 26px #0a052299; transition:box-shadow .2s;
}
.dawn .match { position:absolute; left:18px; top:50%; width:46px; height:6px; margin-top:-3px; border-radius:3px; background:linear-gradient(#f6dfae,#d8b478); transition:transform .22s cubic-bezier(.3,.7,.3,1) }
.dawn .match::before { content:''; position:absolute; right:-7px; top:-3px; width:15px; height:12px; border-radius:50%; background:#e8432f }
.dawn .match::after { content:''; position:absolute; right:-19px; bottom:-3px; width:36px; height:50px; opacity:0; transform:scale(.2); transform-origin:50% 88%; transition:opacity .1s,transform .22s cubic-bezier(.2,1.6,.4,1);
  background:${flame} }
.dawn .strike:is(:hover,:focus-visible) { box-shadow:inset 0 0 0 2px #ffb84a88,0 10px 34px #ff8a2e55 }
.dawn .strike:is(:hover,:focus-visible) .match,.dawn .label:is(:hover,:focus-visible,.aimed) .match { transform:translateX(4px) }
.dawn .strike:is(:hover,:focus-visible) .match::after,.dawn .label.struck .match::after { opacity:1; transform:none }
.dawn .quiet { min-height:46px; padding:0 4px; font-weight:700; color:#fff3d3; text-decoration:underline; text-decoration-color:#fff3d366; text-underline-offset:5px; text-decoration-thickness:2px }
.dawn .quiet:hover { text-decoration-color:var(--flame) }

/* ---------- a matchbox label ---------- */
.dawn .label {
  --tint:#ffd051; position:relative; display:flex; flex-direction:column; width:244px; min-height:424px; border-radius:4px; color:var(--ink); text-align:center; background:var(--tint);
  box-shadow:0 22px 44px #0a0522a8; transition:transform .16s cubic-bezier(.2,.8,.3,1),filter .16s;
}
.dawn .label .print { flex:1; display:flex; flex-direction:column; align-items:center; margin:9px 9px 0; padding:0 12px 12px; border:2px solid var(--line); box-shadow:inset 0 0 0 3px var(--stock),inset 0 0 0 4px var(--line); overflow:hidden; --line:var(--ink); --stock:var(--tint) }
.dawn .label .sun { position:relative; align-self:stretch; flex:none; display:grid; place-items:center; height:120px; margin:4px -8px 10px; border-bottom:2px solid var(--line); overflow:hidden }
.dawn .label .sun::before { content:''; position:absolute; left:50%; bottom:-198px; width:400px; height:400px; margin-left:-200px; border-radius:50%; background:repeating-conic-gradient(from -6deg,#fff3d3a6 0 12deg,#fff3d300 12.4deg 24deg) }
.dawn .label .sun svg { position:relative; width:92px; height:92px; filter:drop-shadow(-2.5px 2px 0 #ff3d2e59) }
.dawn .label .name { font-size:27px; font-weight:800; line-height:.98; letter-spacing:-.035em; text-wrap:balance }
.dawn .label .does { margin-top:8px; font-size:16.5px; font-weight:650; line-height:1.22; letter-spacing:-.01em; text-wrap:pretty }
.dawn .label .used { margin-top:auto; padding-top:10px; font-size:12.5px; font-weight:550; line-height:1.3; text-wrap:pretty }
.dawn .label .used b { font-weight:800 }
.dawn .label .striker { position:relative; height:30px; margin-top:9px; border-radius:0 0 4px 4px; background:${strip} }
.dawn .label .striker b { position:absolute; right:10px; top:5px; font-size:15px; line-height:20px; color:#fff3d3b3 }
.dawn .label .striker .match { left:12px; width:38px }
.dawn .label .striker .match::after { right:-19px }
.dawn .label:is(:hover,:focus-visible,.aimed) { transform:translateY(-8px) rotate(-.6deg) }
.dawn .label:is(:hover,:focus-visible,.aimed) .striker b { color:var(--flame) }

/* What it is, right under the picture: a row of matches for something better, the
   place it goes for something new. */
.dawn .label .band { position:relative; z-index:1; display:flex; align-items:center; justify-content:space-between; gap:8px; align-self:stretch; flex:none; min-height:39px; margin:-10px -8px 11px; padding:0 9px 0 10px; font-size:15px; font-weight:800; letter-spacing:-.015em; line-height:1.1; text-align:left; white-space:nowrap; color:var(--paper); background:var(--ink) }
.dawn .levels { display:flex; gap:10px; align-self:flex-end; height:32px; padding:0 4px }
.dawn .levels i { position:relative; width:4px; margin-top:16px; border-radius:1px 1px 0 0; background:linear-gradient(#ecd3a0,#b98f5a) }
.dawn .levels i::before { content:''; position:absolute; left:-2.5px; top:-6px; width:9px; height:10px; border-radius:50%; background:#e8432f }
.dawn .levels .burning { background:linear-gradient(#5a3324,#d0a56a 55%) }
.dawn .levels .burning::after { content:''; position:absolute; left:-4px; bottom:calc(100% - 3px); width:12px; height:17px; border-radius:50%/72% 72% 28% 28%; background:radial-gradient(ellipse at 50% 80%,#fffbe0 16%,#ffd661 40%,#ff8427 80%); box-shadow:0 0 9px #ff9a3dcc }
.dawn .levels .next::after { left:-6px; width:16px; height:23px; transform-origin:50% 90%; animation:catch 1.1s cubic-bezier(.3,1.5,.5,1) infinite }
@keyframes catch { 0% { transform:scale(.1) } 26%,84% { transform:none } 100% { transform:scale(.1) } }
.dawn .places { display:flex; gap:4px }
.dawn .places i { display:grid; place-items:center; width:22px; height:22px; padding:3px; border-radius:2px; font-style:normal; background:var(--ink); --i:var(--tint); --p:var(--ink) }
.dawn .places i:empty { background:none; box-shadow:inset 0 0 0 2px #23143f59 }
.dawn .places .here { padding:0; font-size:21px; font-weight:800; line-height:20px; color:#fff; background:#f03a25; animation:throb .55s infinite alternate }

/* Something new: another stock altogether, and a seal nobody has broken yet. */
.dawn .label.fresh { color:var(--paper); background:#1b1035; border:3px solid var(--tint); --i:var(--tint); --p:#1b1035 }
.dawn .label.fresh .print { margin:6px 6px 0; --line:var(--tint); --stock:#1b1035 }
.dawn .label.fresh .sun::before { background:repeating-conic-gradient(from -6deg,var(--tint) 0 12deg,transparent 12.4deg 24deg); opacity:.26 }
.dawn .label.fresh .band { color:var(--ink); background:var(--tint) }
.dawn .label.fresh .striker { margin-top:6px; border-radius:0 }
.dawn .label .seal { position:absolute; z-index:2; right:-20px; top:-22px; width:84px; height:84px; filter:drop-shadow(0 4px 7px #0a0522b3); transform:rotate(13deg); animation:sealed .34s cubic-bezier(.2,1.5,.4,1) backwards; animation-delay:calc(var(--n)*45ms + .2s) }
.dawn .label .seal b { display:grid; place-items:center; width:100%; height:100%; font-size:23px; font-weight:800; letter-spacing:-.03em; color:#fff; clip-path:${seal}; background:radial-gradient(circle,transparent 0 26px,#ffd9cc 26.5px 28px,transparent 28.5px),#f03a25 }
@keyframes sealed { from { opacity:0; transform:rotate(-30deg) scale(2.3) } }

/* What it turns into. */
.dawn .label .goal { display:flex; align-items:center; gap:9px; align-self:stretch; margin:10px -8px -8px; padding:7px 8px 8px; font-size:13px; font-weight:600; line-height:1.18; text-align:left; border-top:2px solid var(--line) }
.dawn .label .goal b { font-weight:800 }
.dawn .still { position:relative; display:block; overflow:hidden; background:var(--ink) }
.dawn .still img { position:absolute; left:0; top:0; width:155%; height:100%; max-width:none; object-fit:cover; object-position:32.3% 50% }
.dawn .label .goal .still { flex:none; width:58px; height:44px; border:2px solid var(--line) }
.dawn .label .pair { display:flex; align-items:center; gap:5px; margin-top:4px; font-size:12px; line-height:1.12 }
.dawn .label .pair i { flex:none; width:20px; height:20px; margin-left:-2px }

/* Something ready to ship: gold, with the real thing on it. */
.dawn .label.gold { --tint:#ffc53d; background:linear-gradient(155deg,#ffdf7e,#ffc02f 38%,#ffe79b 52%,#f2a41c) }
.dawn .label.gold .print { box-shadow:none }
.dawn .label.gold .sun { height:148px; margin:-1px -13px 10px; background:var(--ink) }
.dawn .label.gold .sun::before { display:none }
.dawn .label.gold .sun .still { position:absolute; inset:0 }
.dawn .label.gold .band { justify-content:flex-start; margin-inline:-12px; color:#fff; background:#e8432f }
.dawn .label.gold .band .chip { width:42px; height:42px; margin:-22px 0 -5px; box-shadow:0 0 0 2px var(--ink) }
/* Two of them made this one, so it's printed on both of their stocks. */
.dawn .label.team { background:linear-gradient(104deg,var(--a) 0 49.8%,var(--b) 50.2%) }
.dawn .label.team .print { background:linear-gradient(155deg,#ffdf7e,#ffc02f 38%,#ffe79b 52%,#f2a41c) }
.dawn .label.team .band { gap:10px; white-space:normal; line-height:1 }
.dawn .duo { display:flex; flex:none }
.dawn .duo .chip + .chip { margin-left:-9px!important; transform:translateY(5px) }

/* ---------- picking a card ---------- */
.dawn .screen { position:absolute; inset:0; overflow:auto; overscroll-behavior:contain; scrollbar-width:thin; scrollbar-color:#ffb84a66 transparent; touch-action:pan-y }
.dawn .screen { animation:enter .22s backwards }
@keyframes enter { from { opacity:0 } }
.dawn .choice { display:flex; flex-direction:column; align-items:center; gap:20px; padding:${side('top', 24)} 16px ${side('bottom', 20)} }
.dawn .choice > :last-child { margin-bottom:auto }
.dawn .choice h2 { margin-top:auto; font-size:34px; font-weight:800; line-height:1; letter-spacing:-.035em; text-align:center; text-shadow:0 2px 18px #150e2e }
.dawn .choice h2 + p { margin-top:-12px; text-align:center; color:#fff3d3d9 }
.dawn .deal { display:flex; justify-content:center; gap:18px }
.dawn .deal .label { animation:dealt .3s cubic-bezier(.2,.9,.3,1) backwards; animation-delay:calc(var(--n)*45ms) }
.dawn .deal.done .label { pointer-events:none; opacity:.0; transform:translateY(26px) scale(.96); transition:opacity .2s,transform .24s }
.dawn .deal.done .label.struck { opacity:1; transform:translateY(-8px) scale(1.03); filter:brightness(1.18); transition:none }
.dawn .label.struck .striker .match { transform:translateX(150px); transition:transform .17s ease-in }
.dawn .extra { display:flex; align-items:center; gap:22px; min-height:46px; font-size:15px }
.dawn .extra button { display:flex; align-items:center; gap:9px; min-height:46px; font-weight:700 }
.dawn .extra button svg { width:28px; height:28px; --i:var(--flame); --p:var(--night) }
.dawn .extra button:disabled { opacity:.4; cursor:default }
.dawn .extra span { color:#fff3d3b0 }
@keyframes dealt { from { opacity:0; transform:translateY(46px) rotate(calc((var(--n) - 1)*3deg)) } }

/* ---------- while you play ---------- */
.dawn .hud { position:absolute; inset:0; z-index:0; pointer-events:none; font-size:clamp(13px,.45vw + 10px,17px); text-shadow:0 1px 0 #150e2e,0 0 10px #150e2ecc; transition:opacity .25s }
.dawn .hud :is(button,.rush i) { pointer-events:auto; touch-action:none }
.dawn .hud > :not(.news,.shipped) { transition:opacity .8s }
.dawn[data-over] .hud > :not(.news,.shipped) { opacity:0; pointer-events:none }
.dawn[data-over] .hud :is(button,.rush i) { pointer-events:none }
.dawn .fuse { position:absolute; left:${side('left', 16)}; right:calc(${side('right', 16)} + 78px); top:${side('top', 14)}; height:7px; border-radius:4px; background:repeating-linear-gradient(118deg,#93705a 0 4px,#5b3d4d 4px 8px); box-shadow:0 0 0 2px #150e2e9c }
.dawn .fuse i { position:absolute; inset:0; border-radius:4px; transform-origin:0 50%; transform:scaleX(var(--x,0)); background:linear-gradient(90deg,#ff7a2e,#ffb84a 72%,#fff2c4); transition:transform .12s linear }
.dawn .fuse u { position:absolute; left:calc(var(--x,0)*100%); top:50%; width:34px; height:34px; margin:-17px; background:radial-gradient(#fff 0 9%,#ffe08a 17%,#ff9a3d77 38%,transparent 66%); transition:left .12s linear; animation:spit .22s steps(2) infinite }
.dawn .fuse b { position:absolute; left:calc(100% + 14px); top:50%; transform:translateY(-50%); font-size:1.2em; font-weight:800; letter-spacing:-.02em; white-space:nowrap }
@keyframes spit { 50% { transform:scale(.72) rotate(40deg) } }
.dawn .watch { position:absolute; left:50%; top:calc(${side('top', 14)} + 16px); transform:translateX(-50%); text-align:center; white-space:nowrap }
.dawn .watch strong { display:block; font-size:2.3em; font-weight:800; line-height:1; letter-spacing:-.045em; font-variant-numeric:tabular-nums }
.dawn .watch span { font-size:1em; font-weight:650; color:#fff3d3d9 }
.dawn .mine { position:absolute; left:${side('left', 16)}; top:calc(${side('top', 14)} + 22px); display:grid; gap:10px; justify-items:start }
.dawn .oil { display:flex; align-items:center; gap:8px; font-weight:800; font-variant-numeric:tabular-nums }
.dawn .oil svg { width:2.5em; height:2.5em; --i:#ffcf86; --p:#ff7a2e; margin:-.3em -.2em -.2em -.35em }
.dawn .oil div { position:relative; width:9.5em; height:.85em; border-radius:4px; background:#150e2ecc; box-shadow:0 0 0 2px #150e2ecc; overflow:hidden }
.dawn .oil i { position:absolute; inset:0; transform-origin:0 50%; transform:scaleX(var(--x,1)); background:linear-gradient(#ffd27a,#ff9a2e); transition:transform .14s }
.dawn .oil u { position:absolute; inset:0; transform-origin:0 50%; transform:scaleX(var(--x,1)); background:#ff4b35; transition:transform .7s .25s }
.dawn .oil[data-low] { color:#ff9a86 }
.dawn .oil[data-low] i { background:#ff4b35; animation:throb .5s infinite alternate }
@keyframes throb { to { filter:brightness(1.7) } }
.dawn .kit,.dawn .know { display:flex; gap:7px }
.dawn .slot { --tint:#fff3d3; position:relative; width:3.1em; height:3.1em; padding:.32em .32em .5em; border-radius:3px; background:var(--tint); color:var(--ink); box-shadow:0 3px 0 #150e2e99 }
.dawn .slot.none { background:#150e2e66; box-shadow:inset 0 0 0 2px #fff3d333 }
.dawn .slot u { position:absolute; left:.32em; right:.32em; bottom:.22em; height:.24em; background:repeating-linear-gradient(90deg,var(--ink) 0 calc(var(--of)*1% - 2px),transparent 0 calc(var(--of)*1%)); clip-path:inset(0 calc(100% - var(--got)*1%) 0 0) }
.dawn .slot.gold { background:linear-gradient(145deg,#ffe48f,#ffb92b); box-shadow:0 0 0 2px #fff3d3,0 0 16px #ffb84a }
.dawn .slot.gold u { display:none }
.dawn .slot.gold { padding-bottom:.32em }
.dawn .slot.new { animation:stamp .4s cubic-bezier(.2,1.5,.4,1) }
.dawn .slot.up { animation:hopped .36s cubic-bezier(.2,1.5,.4,1) }
.dawn .slot:is(.new,.up)::after { content:'New'; position:absolute; z-index:1; right:-.55em; top:-.6em; padding:.12em .36em .16em; border-radius:2px; font-size:.86em; font-weight:800; line-height:1.1; text-shadow:none; color:#fff; background:#f03a25; animation:tagged 2.8s both }
.dawn .slot.up::after { content:'+1'; color:var(--ink); background:var(--flame) }
.dawn .slot.gold::after { display:none }
@keyframes hopped { 40% { transform:translateY(-.5em) scale(1.12) } }
@keyframes tagged { 0% { opacity:0; transform:scale(.2) } 9%,80% { opacity:1; transform:none } 100% { opacity:0 } }
.dawn .pairs { display:flex; gap:9px }
.dawn .pairs:empty { display:none }
.dawn .pairs .duo { filter:drop-shadow(0 0 7px #ffb84a99) }
.dawn .pairs .duo.new { animation:stamp .4s cubic-bezier(.2,1.5,.4,1) }
.dawn .pairs .chip { width:2em; height:2em; padding:.24em; background:linear-gradient(145deg,#ffe48f,#ffb92b); box-shadow:0 0 0 2px #fff3d3 }
.dawn .pairs .chip + .chip { margin-left:-.3em!important; transform:translateY(.3em) }
.dawn .know .slot { width:2.15em; height:2.15em; padding:.24em .24em .34em }
.dawn .know .slot u { height:.18em; bottom:.13em; left:.24em; right:.24em }
@keyframes stamp { from { transform:scale(1.9); opacity:.2 } }
.dawn .tally { position:absolute; right:${side('right', 16)}; top:calc(${side('top', 14)} + 20px); display:grid; justify-items:end; gap:8px }
.dawn .knobs { display:flex; gap:8px }
.dawn .knob { display:grid; place-items:center; width:44px; height:44px; border-radius:4px; background:#150e2eb0; --i:var(--paper); --p:var(--night); transition:background .15s }
.dawn .knob svg { width:22px; height:22px }
.dawn .knob:hover { background:#3b2a66 }
.dawn .count { display:flex; align-items:center; gap:6px; font-size:1.15em; font-weight:800; font-variant-numeric:tabular-nums }
.dawn .count svg { width:1.5em; height:1.5em; --i:var(--paper); --p:var(--night) }
.dawn .lamps { display:flex; gap:3px }
.dawn .lamps svg { width:1.35em; height:1.35em; --i:#fff3d366; --p:#150e2e; transition:.4s }
.dawn .lamps .glow svg { --i:var(--flame); --p:#fff6d8; filter:drop-shadow(0 0 5px #ffb84a) }
.dawn .boss { position:absolute; left:50%; bottom:${side('bottom', 22)}; width:min(460px,calc(100vw - 40px)); transform:translateX(-50%); text-align:center }
.dawn .boss b { font-size:1.35em; font-weight:800; letter-spacing:-.025em }
.dawn .boss div { height:11px; margin-top:5px; border-radius:3px; background:#150e2ecc; box-shadow:0 0 0 2px #150e2ecc; overflow:hidden }
.dawn .boss i { display:block; height:100%; transform-origin:0 50%; transform:scaleX(var(--x,1)); background:linear-gradient(#ff7d63,#e8322a); transition:transform .15s }
.dawn .rush { position:absolute; right:${side('right', 18)}; bottom:${side('bottom', 18)}; display:flex; align-items:center; gap:9px; font-size:.95em; font-weight:700 }
.dawn .rush i { --x:1; display:grid; place-items:center; width:46px; height:46px; border-radius:50%; background:radial-gradient(#150e2ed9 59%,transparent 61%),conic-gradient(var(--flame) calc(var(--x)*100%),#fff3d333 0); --i:var(--flame); opacity:.75 }
.dawn .rush[data-ready] i { opacity:1; box-shadow:0 0 16px #ffb84a80 }
.dawn .rush svg { width:22px; height:22px }
.dawn[data-hands=touch] :is(.rush span,.extra .keys) { display:none }
.dawn[data-hands=touch] .rush { right:${side('right', 26)}; bottom:${side('bottom', 34)} }
.dawn[data-hands=touch] .rush i { width:78px; height:78px }
.dawn[data-hands=touch] .rush svg { width:36px; height:36px }
.dawn .way { position:absolute; left:0; top:0; width:0; height:0; transition:opacity .25s }
.dawn .way i { position:absolute; inset:-19px; display:grid; place-items:center; border-radius:50%; background:#150e2ed9; box-shadow:0 0 0 2px var(--c,#ffb84a); --i:var(--c,#ffb84a); --p:var(--night) }
.dawn .way i svg { width:21px; height:21px }
.dawn .way u { position:absolute; left:-7px; top:-7px; width:14px; height:14px; transform:rotate(var(--a)) translateX(27px) rotate(45deg); background:linear-gradient(135deg,transparent 50%,var(--c,#ffb84a) 0) }
.dawn .word { position:absolute; left:0; top:0; white-space:nowrap; font-weight:800; letter-spacing:-.02em; font-size:1.15em; animation:said var(--long,1.1s) forwards }
.dawn .word i { display:block; font-style:normal; transform:translate(-50%,-100%) }
.dawn .word.big { font-size:1.8em; color:#ffe08a }
.dawn .word.talk i { padding:5px 10px 6px; font-size:.86em; font-weight:650; letter-spacing:0; white-space:normal; width:max-content; max-width:15em; line-height:1.2; border-radius:9px 9px 9px 0; color:var(--ink); background:var(--paper); text-shadow:none }
.dawn .word:is(.new,.up) { font-size:1.45em }
.dawn .word.new i { padding:3px 10px 5px; border-radius:3px; color:#fff; background:#f03a25; text-shadow:none }
.dawn .word.up { color:#ffd27a }
@keyframes said { 0% { opacity:0 } 8%,72% { opacity:1 } 100% { opacity:0 } }
.dawn .hint { position:absolute; left:50%; bottom:calc(${side('bottom', 22)} + 84px); transform:translateX(-50%); display:flex; align-items:center; gap:10px; width:max-content; max-width:calc(100vw - 36px); padding:10px 16px 11px; border-radius:4px; font-size:max(16px,1.05em); font-weight:650; text-shadow:none; background:#150e2ed9; animation:rise .3s }
.dawn[data-hands=touch] .hint { bottom:calc(${side('bottom', 34)} + 94px) }
.dawn .hud:has(.shipped) .hint { visibility:hidden }
.dawn .hint kbd { font:inherit; font-weight:800; padding:1px 7px 2px; border-radius:3px; color:var(--ink); background:var(--paper) }
@keyframes rise { from { opacity:0; margin-bottom:-14px } }
@keyframes ache { from { opacity:1 } to { opacity:0 } }
.dawn .sting { position:absolute; inset:0; pointer-events:none; opacity:0; background:radial-gradient(ellipse at center,transparent 46%,#ff3b2a80) }
.dawn .sting.glow { animation:ache .45s ease-out }

/* ---------- news ---------- */
.dawn .news { position:absolute; left:50%; top:calc(${side('top', 14)} + 6.6em); transform:translateX(-50%); width:min(640px,calc(100vw - 32px)); text-align:center; animation:news var(--long,3.2s) both }
.dawn .news b { display:block; font-size:clamp(30px,5.2vw,58px); font-weight:800; line-height:.98; letter-spacing:-.045em; text-wrap:balance }
.dawn .news span { display:block; margin-top:7px; font-size:1.2em; font-weight:650; text-wrap:balance }
.dawn .news.alarm b { color:#ff8a70 }
@keyframes news { 0% { opacity:0; transform:translate(-50%,12px) } 7%,82% { opacity:1; transform:translate(-50%,0) } 100% { opacity:0; transform:translate(-50%,-8px) } }
.dawn .shipped { position:absolute; left:${side('left', 16)}; bottom:${side('bottom', 20)}; display:flex; align-items:center; gap:14px; width:min(384px,calc(100vw - 32px)); padding:9px; border-radius:4px; color:var(--ink); text-shadow:none; background:linear-gradient(150deg,#ffe28a,#ffc02f); box-shadow:0 16px 40px #0a0522aa; animation:slid 5.6s cubic-bezier(.2,.9,.3,1) both }
.dawn .shipped .snapshot { position:relative; flex:none; margin:0 }
.dawn .shipped .still { width:104px; height:76px; border:2px solid var(--ink) }
.dawn .shipped .duo { position:absolute; right:-9px; bottom:-7px }
.dawn .shipped .chip { width:30px; height:30px; padding:4px; box-shadow:0 0 0 2px var(--ink) }
.dawn .shipped b { display:block; font-size:1.35em; font-weight:800; line-height:1.05; letter-spacing:-.03em }
.dawn .shipped div > span { display:block; margin-top:4px; font-size:.95em; line-height:1.25 }
@keyframes slid { 0% { transform:translateX(-110%) } 8%,90% { transform:none } 100% { transform:translateX(-110%) } }

/* ---------- the way in, the wall of tools ---------- */
.dawn .title { display:flex; flex-direction:column; justify-content:flex-end; gap:16px; padding:0 ${side('right', 44)} ${side('bottom', 40)} ${side('left', 44)} }
.dawn .title p { max-width:33em; font-size:clamp(17px,1.25vw + 6px,21px); font-weight:600; line-height:1.36; text-wrap:pretty }
.dawn .acts { display:flex; flex-wrap:wrap; align-items:center; gap:8px 26px }
.dawn .plain h2 { font-size:clamp(34px,4.4vw,56px); font-weight:800; line-height:.96; letter-spacing:-.045em; text-wrap:balance }
.dawn .rack { display:grid; grid-template-columns:minmax(0,auto) auto; align-content:center; justify-content:center; align-items:center; gap:22px 40px; min-height:100%; padding:${side('top', 26)} 26px ${side('bottom', 26)} }
.dawn .rack .plain { grid-column:1/-1 }
.dawn .rack .plain p { margin-top:8px; color:#fff3d3d9 }
.dawn .pegs { display:grid; grid-template-columns:repeat(4,92px); gap:14px; padding:24px; border-radius:4px; background:radial-gradient(circle,#082d35 2.4px,transparent 2.9px) 0 0/21px 21px,#14616b; box-shadow:inset 0 0 0 4px #0c4650,0 24px 60px #0a0522a8 }
.dawn .peg { --tint:#ffd051; position:relative; height:92px; padding:11px; border-radius:3px; color:var(--ink); background:var(--tint); box-shadow:0 5px 0 #06252c80; transition:transform .14s }
.dawn .peg::before { content:''; position:absolute; left:50%; top:-6px; width:9px; height:13px; margin-left:-4.500px; border-radius:5px; background:#e9d9b0; box-shadow:0 2px 0 #06252c }
.dawn .peg:hover { transform:rotate(-2deg) }
.dawn .peg[aria-checked=true] { box-shadow:0 0 0 4px var(--paper),0 0 30px #ffb84a }
.dawn .peg:disabled { cursor:default; transform:none; background:none; box-shadow:none; --i:#0c4650; --p:#14616b }
.dawn .peg:disabled::before { opacity:.5 }
.dawn .rack aside { display:grid; justify-items:center; gap:16px; width:258px }
.dawn .rack aside .label { width:250px; min-height:396px; cursor:default; transform:none }
.dawn .crunch { display:flex; align-items:center; gap:11px; min-height:46px; font-size:15px; line-height:1.25 }
.dawn .crunch i { flex:none; width:46px; height:26px; padding:3px; border-radius:14px; background:#fff3d333; transition:background .15s }
.dawn .crunch i::before { content:''; display:block; width:20px; height:20px; border-radius:50%; background:var(--paper); transition:transform .15s }
.dawn .crunch[aria-checked=true] i { background:var(--ember) }
.dawn .crunch[aria-checked=true] i::before { transform:translateX(20px) }

/* ---------- pages: paused, the record, the morning after ---------- */
.dawn .page { width:min(1080px,100%); min-height:100%; margin:0 auto; padding:${side('top', 44)} ${side('right', 28)} ${side('bottom', 44)} ${side('left', 28)}; display:grid; align-content:center; gap:26px }
.dawn .page h3 { font-size:21px; font-weight:800; letter-spacing:-.02em }
.dawn .page h3 + p { max-width:40em; margin-top:3px; color:#fff3d3cc }
.dawn .made { display:grid; grid-template-columns:repeat(auto-fill,minmax(212px,1fr)); gap:12px; margin-top:14px }
.dawn .made a { display:flex; flex-direction:column; border-radius:4px; overflow:hidden; text-decoration:none; color:var(--ink); background:linear-gradient(150deg,#ffe28a,#ffc02f); padding:6px; transition:transform .14s }
.dawn .made a:hover { transform:translateY(-3px) }
.dawn .made img { width:100%; aspect-ratio:1.9; object-fit:cover; background:#23143f }
.dawn .made a b { display:flex; justify-content:space-between; gap:8px; padding:7px 5px 3px; font-size:16px; font-weight:800; letter-spacing:-.02em; line-height:1.1 }
.dawn .made a small { padding:0 5px 5px; font-size:13px; font-weight:600; line-height:1.28 }
.dawn .recipes { display:grid; grid-template-columns:repeat(auto-fill,minmax(290px,1fr)); gap:14px 26px; margin-top:16px }
.dawn .recipes li { display:flex; align-items:center; gap:13px; line-height:1.2 }
.dawn .recipes li > span { flex:none }
.dawn .recipes b { display:block; font-size:17px; font-weight:800; letter-spacing:-.015em }
.dawn .recipes em { display:block; margin-top:2px; font-style:normal; font-size:14px; color:#fff3d3cc }
.dawn .recipes .done b { color:var(--flame) }
.dawn .chip { --tint:#fff3d3; display:block; width:44px; height:44px; padding:6px; border-radius:3px; color:var(--ink); background:var(--tint) }
.dawn .chip.gold { background:linear-gradient(145deg,#ffe48f,#ffb92b) }
.dawn .recipes .duo .chip { box-shadow:0 0 0 2px var(--night) }
.dawn .recipes .levels { gap:8px; height:24px; margin:1px 0 4px; padding:0 3px }
.dawn .recipes .levels i { width:3px; margin-top:13px }
.dawn .recipes .levels i::before { left:-2px; top:-5px; width:7px; height:8px }
.dawn .recipes .levels .burning::after { left:-3px; width:9px; height:13px }
.dawn .chip.off { background:#1d1440; box-shadow:inset 0 0 0 2px #fff3d340; --i:#fff3d3a6; --p:#1d1440 }
.dawn .recipes .duo .chip.off { box-shadow:0 0 0 2px var(--night),inset 0 0 0 2px #fff3d359 }
.dawn .facts { display:flex; flex-wrap:wrap; gap:10px 40px }
.dawn .facts div { min-width:88px }
.dawn .facts dt { font-size:14px; color:#fff3d3cc }
.dawn .facts dd { font-size:34px; font-weight:800; line-height:1.05; letter-spacing:-.04em; font-variant-numeric:tabular-nums }
.dawn .kinds { display:flex; flex-wrap:wrap; gap:4px 18px; max-width:62em; font-size:15px; color:#fff3d3e0 }
.dawn .kinds b { font-weight:800; color:var(--paper) }
.dawn .small { max-width:46em; font-size:14px; line-height:1.4; color:#fff3d3b8 }

/* ---------- small screens ---------- */
@media (max-width:1080px) and (min-width:761px) and (min-height:561px) {
  .dawn .deal.four { gap:12px }
  .dawn .deal.four .label { width:min(244px,23vw) }
}
@media (max-width:960px) and (min-width:761px) and (min-height:900px) {
  .dawn .deal.four { display:grid; grid-template-columns:repeat(2,272px); gap:16px }
  .dawn .deal.four .label { width:auto; min-height:0 }
  .dawn .deal.four .label .used { display:none }
}
@media (max-width:760px) and (min-height:561px) {
  .dawn[data-shade=dawn] .shade { background:linear-gradient(#2b1645d9,#4a1f55cc) }
  .dawn .title { padding-inline:22px; gap:14px }
  .dawn .title .strike { width:100%; justify-content:flex-start }
  .dawn .choice { gap:13px; padding-inline:12px }
  .dawn .choice h2 { font-size:29px }
  .dawn .choice h2 + p { margin:-8px 0 4px; font-size:15px }
  .dawn .deal { flex-direction:column; gap:10px; width:100%; max-width:460px }
  .dawn .deal .label { flex-direction:row; width:100%; min-height:0; text-align:left }
  .dawn .deal .label .print { display:grid; grid-template-columns:84px minmax(0,1fr); grid-template-rows:auto auto auto 1fr; align-items:start; column-gap:12px; margin:7px 0 7px 7px; padding:0 10px 9px 0; min-width:0 }
  .dawn .deal .label.fresh .print { margin:5px 0 5px 5px }
  .dawn .deal .label .sun { grid-row:1/9; height:auto; align-self:stretch; min-height:92px; margin:4px 0 -5px 4px; border:0; border-right:2px solid var(--line) }
  .dawn .deal .label .sun::before { bottom:-215px }
  .dawn .deal .label .sun svg { width:62px; height:62px }
  .dawn .deal .label .band { min-height:29px; margin:4px -6px 7px -12px; padding:0 8px 0 11px; font-size:14px }
  .dawn .deal .label .levels { height:26px; gap:9px }
  .dawn .deal .label .levels i { margin-top:13px }
  .dawn .deal .label.fresh .band { padding-right:22px }
  .dawn .deal .label .places i { width:19px; height:19px }
  .dawn .deal .label .places .here { font-size:18px; line-height:17px }
  .dawn .deal .label .seal { right:-9px; top:-15px; width:58px; height:58px }
  .dawn .deal .label .seal b { font-size:16px; background:radial-gradient(circle,transparent 0 17.5px,#ffd9cc 18px 19px,transparent 19.5px),#f03a25 }
  .dawn .deal .label .name { font-size:20px }
  .dawn .deal .label .does { margin-top:3px; font-size:14.5px }
  .dawn .deal .label .used { margin-top:4px; padding-top:0; font-size:12px }
  .dawn .deal .label .goal { align-self:end; margin:7px -6px -5px -12px; padding:5px 8px 5px 11px; font-size:12.5px }
  .dawn .deal .label .goal .still { width:40px; height:30px }
  .dawn .deal .label .pair { margin-top:2px; font-size:11.500px }
  .dawn .deal .label .pair i { width:17px; height:17px }
  .dawn .deal .label .striker { width:26px; height:auto; margin:0 0 0 7px; border-radius:0 4px 4px 0 }
  .dawn .deal .label.fresh .striker { margin-left:5px; border-radius:0 }
  .dawn .deal .label .striker b { display:none }
  .dawn .deal .label .striker .match { left:-6px; top:auto; bottom:28px; transform:rotate(-90deg)!important }
  .dawn .deal .label.struck .striker .match { transform:translateY(-52px) rotate(-90deg)!important }
  .dawn .deal .label .striker .match::after { transform:rotate(90deg) scale(.2) }
  .dawn .deal .label.struck .striker .match::after { transform:rotate(90deg) }
  .dawn .deal .label.gold .sun { height:auto; margin:0 0 -9px }
  .dawn .deal .label.gold .band { flex-direction:row-reverse; justify-content:space-between; margin:0 -10px 7px -12px }
  .dawn .deal .label.gold .band .chip { width:34px; height:34px; margin:-1px 0 -10px; padding:4px }
  .dawn .deal .label.gold .name { margin-top:3px }
  .dawn .deal .label.team .name { margin-top:7px }
  .dawn .deal .label.rest .print { grid-template-rows:1fr auto auto 1fr }
  .dawn .deal .label.rest .name { grid-row:2 }
  .dawn .deal .label.rest .does { grid-row:3 }
  .dawn .deal.four .label .used { display:none }
  .dawn .extra span { display:none }
  .dawn .hud { font-size:13px }
  .dawn .watch { top:calc(${side('top', 14)} + 14px) }
  .dawn .watch strong { font-size:1.95em }
  .dawn .watch span { font-size:.95em }
  .dawn .oil div { width:6.2em }
  .dawn .oil > span:last-child { display:none }
  .dawn .mine { gap:8px }
  .dawn .kit .slot { width:2.75em; height:2.75em }
  .dawn .kit,.dawn .know { gap:5px }
  .dawn .kit { margin-top:6px }
  .dawn .knob { width:40px; height:40px }
  .dawn .fuse { right:calc(${side('right', 16)} + 62px) }
  .dawn .fuse b { left:calc(100% + 10px) }
  .dawn .news { top:33% }
  .dawn .boss { bottom:calc(${side('bottom', 22)} + 100px) }
  .dawn .shipped { bottom:auto; top:calc(${side('top', 14)} + 204px) }
  .dawn .hud:has(.shipped) .news { top:calc(${side('top', 14)} + 308px) }
  .dawn .shipped .still { width:92px; height:68px }
  .dawn .rack { grid-template-columns:minmax(0,1fr); justify-items:center; gap:16px; padding-inline:14px }
  .dawn .rack .plain { justify-self:stretch }
  .dawn .pegs { grid-template-columns:repeat(4,minmax(0,1fr)); gap:10px; width:100%; max-width:430px; padding:18px 14px 14px }
  .dawn .peg { height:auto; aspect-ratio:1; padding:12% }
  .dawn .rack aside { width:100%; max-width:430px }
  .dawn .rack aside .label { width:100%; min-height:0 }
  .dawn .rack aside .label .sun { display:none }
  .dawn .rack aside .label .striker { display:none }
  .dawn .rack aside .label .print { margin:7px; padding:12px; min-height:134px }
  .dawn .rack aside .strike { width:100% }
  .dawn .made { grid-template-columns:repeat(2,minmax(0,1fr)); gap:9px }
  .dawn .recipes { grid-template-columns:minmax(0,1fr); gap:12px }
  .dawn .made a small { display:none }
}
/* A phone with the browser's own bars on it. Everything you need fits. */
@media (max-width:560px) and (max-height:780px) {
  .dawn .title { gap:10px; padding-bottom:${side('bottom', 20)} }
  .dawn .title p { font-size:16px }
  .dawn .strike { min-height:54px }
  .dawn .rack { gap:12px; padding-block:${side('top', 16)} ${side('bottom', 14)} }
  .dawn .rack .plain h2 { font-size:25px }
  .dawn .rack .plain p { display:none }
  .dawn .pegs { gap:9px 10px; padding:16px 12px 12px }
  .dawn .peg { aspect-ratio:1.34; padding:8px }
  .dawn .rack aside { gap:12px }
  .dawn .rack aside .label .print { min-height:0; padding-block:9px 11px }
  .dawn :is(.rack aside,.deal) .label .used { display:none }
  .dawn .choice { gap:9px; padding-block:${side('top', 12)} ${side('bottom', 6)} }
  .dawn .choice h2 { font-size:24px }
  .dawn .choice h2 + p { margin:-6px 0 5px; font-size:14px }
  .dawn .deal { gap:6px }
  .dawn .deal .label .print { margin-block:4px; padding-bottom:7px; grid-template-columns:70px minmax(0,1fr) }
  .dawn .deal .label .sun { min-height:0 }
  .dawn .deal .label .sun svg { width:52px; height:52px }
  .dawn .deal .label .band { min-height:25px; margin-bottom:5px; font-size:13px }
  .dawn .deal .label.gold .band .chip { width:29px; height:29px; margin:-2px 0 -6px; padding:3px }
  .dawn .deal .label.rest .sun { min-height:74px }
  .dawn .deal .label .levels { height:23px }
  .dawn .deal .label .levels i { margin-top:12px }
  .dawn .deal .label .name { font-size:18px }
  .dawn .deal .label .does { margin-top:2px; font-size:13.500px; line-height:1.18 }
  .dawn .deal .label .goal { margin-top:5px; padding-block:3px 4px; font-size:12px }
  .dawn .deal .label .goal .still { width:32px; height:24px }
  .dawn .deal.four .label .goal .still { display:none }
}
/* A phone on its side. */
@media (max-height:560px) {
  .dawn .choice { gap:8px }
  .dawn .choice h2 { font-size:23px }
  .dawn .choice h2 + p { display:none }
  .dawn .deal { flex-direction:row; width:auto; max-width:none; gap:10px }
  .dawn .deal .label { flex-direction:column; width:min(216px,23.5vw); min-height:0; text-align:center }
  .dawn .deal .label .print { display:flex; margin:7px 7px 0; padding:0 9px 8px }
  .dawn .deal .label.fresh .print { margin:5px 5px 0 }
  .dawn .deal .label .sun { height:58px; min-height:0; margin:4px -5px 0; border:0; border-bottom:2px solid var(--line) }
  .dawn .deal .label .sun svg { width:48px; height:48px; margin:0 }
  .dawn .deal .label .band { min-height:29px; margin:0 -5px 7px; padding:0 6px 0 8px; gap:5px; font-size:13px }
  .dawn .deal .label .levels { height:26px; gap:8px; padding:0 2px }
  .dawn .deal .label .levels i { margin-top:13px }
  .dawn .deal .label .places { gap:2px }
  .dawn .deal .label .places i { width:16px; height:16px; padding:2px }
  .dawn .deal .label .places .here { padding:0; font-size:15px; line-height:14px }
  .dawn .deal .label .seal { right:-10px; top:-14px; width:54px; height:54px }
  .dawn .deal .label .seal b { font-size:15px; background:radial-gradient(circle,transparent 0 16.5px,#ffd9cc 17px 18px,transparent 18.5px),#f03a25 }
  .dawn .deal .label .name { margin:0; font-size:18px }
  .dawn .deal .label .does { margin-top:5px; font-size:13.500px }
  .dawn .deal .label .used { display:none }
  .dawn .deal .label .goal { margin:auto -5px -4px; padding:5px 6px; justify-content:center; font-size:12px; text-align:center }
  .dawn .deal .label .goal .still { display:none }
  .dawn .deal .label .pair { justify-content:center; margin-top:2px; font-size:11.500px }
  .dawn .deal .label .pair i { width:17px; height:17px }
  .dawn .deal .label.gold .band { margin-inline:-9px; min-height:30px }
  .dawn .deal .label.gold .band .chip { width:32px; height:32px; margin:-14px 0 -5px; padding:4px }
  .dawn .deal .label.team .band { font-size:12px }
  .dawn .deal .label.rest .name { margin-top:9px }
  .dawn .deal:not(:has(.label:nth-child(3))) { margin-top:10px }
  .dawn .deal .label .striker { width:auto; height:20px; margin:7px 0 0 }
  .dawn .deal .label .striker b { display:none }
  .dawn .deal .label .striker .match { left:12px; top:50%; bottom:auto; transform:none!important }
  .dawn .deal .label.struck .striker .match { transform:translateX(120px)!important }
  .dawn .extra { min-height:0 }
  .dawn .hud { font-size:13px }
  .dawn .title { flex-flow:row wrap; align-content:flex-end; justify-content:flex-start; gap:2px 24px; padding:0 ${side('right', 24)} ${side('bottom', 10)} ${side('left', 24)} }
  .dawn .title p { flex:none; width:100%; max-width:52em; font-size:15px; margin-bottom:5px }
  .dawn .title .acts { gap:0 24px }
  .dawn .news { top:27% }
  .dawn .news b { font-size:30px }
  .dawn .rack { grid-template-columns:auto auto; gap:8px 22px; padding-block:12px }
  .dawn .rack .plain p { display:none }
  .dawn .rack .plain h2 { font-size:24px }
  .dawn .pegs { grid-template-columns:repeat(8,clamp(38px,5.2vw,44px)); gap:9px; padding:14px 12px; width:auto }
  .dawn .peg { height:44px; padding:5px }
  .dawn .rack aside { width:226px; gap:8px }
  .dawn .rack aside .label { width:226px; min-height:0 }
  .dawn .rack aside .label :is(.sun,.used,.striker) { display:none }
  .dawn .rack aside .label .print { margin:6px; padding:9px }
  .dawn .strike { min-height:46px; padding:0 18px 0 84px; font-size:17px; white-space:nowrap }
  .dawn .deal .label.gold .sun { height:78px; margin:-1px -10px 0 }
  .dawn .boss { bottom:${side('bottom', 12)}; width:min(300px,30vw) }
  .dawn[data-hands] .hint { bottom:calc(${side('bottom', 14)} + 34px); max-width:calc(100vw - 260px) }
  .dawn .shipped { bottom:12px; top:auto; width:min(300px,31vw) }
  .dawn .shipped .still { width:74px; height:56px }
}
@media (max-height:560px) and (max-width:700px) {
  .dawn .pegs { grid-template-columns:repeat(4,46px) }
}
@media (prefers-reduced-motion:reduce) {
  .dawn *,.dawn *::before,.dawn *::after { animation-duration:.01s!important; transition-duration:.01s!important }
  .dawn :is(.word,.news,.shipped) { animation-duration:var(--long,3.4s)!important; animation-name:said!important }
  .dawn .fuse u { animation:none }
}
`;
