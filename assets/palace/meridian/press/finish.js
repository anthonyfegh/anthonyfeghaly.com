import { midnight, noon, reverse, seal, tooth } from './binding.js';

import { colourways, pigments } from './inks.js';

// Keep pigments on the print even when the board moves the old card into
// an absolute position, replacing its inline style during a turn.
const papers = Object.keys(colourways).flatMap(name=>['day','night'].map((time,p)=>{
  const { mid, ink, sky, shade } = pigments(name, p);
  return `.m-card[data-pigment=${name}][data-time=${time}]{--colour:${mid};--night-ink:${ink};--s1:${sky};--s2:${shade};--s3:${ink}}`;
})).join('\n');

// The board still owns card sizes and hit targets. The press owns only what
// is printed inside them. All full cards use the same physical trim.
export const finish = `
${papers}
.meridian{--tooth:${tooth};--seal:${seal};--noon:${noon};--midnight:${midnight};--reverse:${reverse}}
.m-card{isolation:isolate;--edge:#88502b;--paper:#f6e6c7;--foil:#ac7938;--metal:#875327;--stock:linear-gradient(125deg,#fff4d9 0%,var(--paper) 62%,#ead0a7);--dial:var(--noon)}
.m-card[data-time=day]{--ink:var(--night-ink);--soft:#53382d;--ground:var(--paper);--lamp:#f8c566;--on:#261921;--rule:#91592859}
.m-card[data-time=night]{--ink:#fff1ce;--soft:#f2e6d3;--edge:#080d1d;--ground:var(--paper);--paper:color-mix(in srgb,var(--night-ink) 89%,#5b6b95);--foil:#c08e54;--metal:#f2cc88;--lamp:#ffe6a2;--on:#091b33;--rule:#ffd18742;--dial:var(--midnight);--stock:linear-gradient(125deg,color-mix(in srgb,var(--colour) 23%,var(--paper)),var(--paper) 64%,var(--night-ink))}
.m-card[data-plate]:not(.m-orb){background:var(--stock)}
.m-card:not(.m-orb)::before{content:"";position:absolute;inset:0;z-index:3;border-radius:inherit;pointer-events:none;background:var(--tooth) 0 0/112px 112px;mix-blend-mode:soft-light;opacity:.35}
.m-card:not(.m-orb):not(.m-back)::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;box-shadow:inset 1px 1px #fff8,inset -1px -1px #0002;z-index:4}
.m-back{background:#10192f var(--reverse) center/100% 100% no-repeat;box-shadow:inset 0 1px 0 #fff7,inset 0 -2px 0 #0a0e1d,0 2px 6px #0006}
.m-back::before{box-shadow:inset 0 0 0 1px #ffe4ac, inset 0 0 1em #0007}
.m-card[data-plate] .m-pic{overflow:hidden;background:var(--night-ink)}
.m-card .m-pic::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;box-shadow:inset 0 0 0 1px #11081540,inset 0 0 1.25em #17091e2b;background:linear-gradient(115deg,#fff0 17%,#ffecd114 36%,#fff0 57%)}
.m-card .m-pic .m-live{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
.m-pic:has(>.m-live) img{visibility:hidden}
.m-card .m-pic>.m-gleam{position:absolute;pointer-events:none;inset:-50% -20%;background:linear-gradient(119deg,transparent 40%,#ffedbd37 46%,#fffff482 48%,transparent 53%);opacity:0}
.m-whole.m-card{border-radius:.92em;box-shadow:0 1px 0 var(--edge),0 2px 0 var(--edge),0 .44em .56em -.28em #100c1ea3,0 1.35em 2.6em -.9em #130e19b3}
.m-card.m-whole[data-plate]::after{inset:.36em;clip-path:polygon(0 0,100% 0,100% 100%,calc(50% + 1.23em) 100%,calc(50% + 1.23em) 95%,calc(50% - 1.23em) 95%,calc(50% - 1.23em) 100%,0 100%);border-radius:.66em;box-shadow:inset 0 0 0 .069em var(--foil),inset 0 0 0 .128em #fff3;z-index:0}
.m-whole.m-card::before{box-shadow:inset .06em .1em .07em #fffb,inset -.05em -.15em .11em #08030999}
.m-stamp,.m-serial{position:absolute;z-index:1;left:50%;transform:translateX(-50%);pointer-events:none}
.m-stamp{width:1.65em;height:1.65em;top:.22em;background:var(--dial) center/contain no-repeat;filter:drop-shadow(0 1px 1px #24130f59)}
.m-stamp::after,.m-stamp::before{content:"";width:2.4em;height:.38em;position:absolute;right:94%;top:calc(50% - .18em);clip-path:polygon(0 50%,80% 33%,90% 0,100% 50%,90% 100%,80% 67%);background:var(--foil)}
.m-stamp::after{left:94%;transform:rotate(180deg)}
.m-serial{font:750 .66em/1.3 Manrope,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:.13em;padding:0 1.18em 0 1.31em;color:var(--metal);bottom:.16em}
.m-serial::before,.m-serial::after{content:"";position:absolute;left:.4em;top:39%;width:.36em;height:.36em;rotate:45deg;background:var(--foil)}
.m-serial::after{left:auto;right:.4em}
.m-whole .m-pic{flex:1 1 0;aspect-ratio:1;align-self:center;max-width:calc(100% - 1.8em);max-height:16.86em;margin:1.04em 0 .64em;outline:1px solid var(--foil);outline-offset:.18em;border-radius:.22em}
.m-whole[data-kind=project] .m-pic{border-radius:50% 50% .22em .22em/32% 32% .22em .22em}
.m-whole[data-kind=character] .m-pic{border-radius:14% 14% 5% 5%}
.m-whole[data-kind=event] .m-pic{border-radius:50%;box-shadow:0 0 0 .34em var(--paper),0 0 0 .39em var(--foil)}
.m-whole[data-kind=letter] .m-pic{border-radius:28% 5%}
.m-whole .m-words{position:relative;z-index:1}
.m-whole .m-name{letter-spacing:-.012em;text-shadow:0 .025em 0 #fff3}
.m-whole[data-time=night] .m-name{text-shadow:0 .035em .06em #0006}
.m-whole .m-rows{position:relative}
.m-whole .m-rows::before{content:"";width:7.8em;height:.36em;position:absolute;left:50%;bottom:calc(100% + .02em);translate:-50% 0;background:linear-gradient(90deg,transparent,var(--foil) 25% 75%,transparent);clip-path:polygon(0 43%,46% 38%,47% 50%,50% 0,53% 50%,54% 38%,100% 43%,100% 56%,54% 62%,53% 50%,50% 100%,47% 50%,46% 62%,0 56%)}
.m-whole>.m-stock{background:var(--night-ink);color:#fff3cf;border-radius:.44em;border:1px solid var(--foil)}
.m-whole>.m-edge>.m-disc{border-radius:50%;box-shadow:0 0 0 .1em #172032,0 0 0 .16em #daa861,inset 0 0 0 .08em #ffe1a4,inset 0 0 0 .12em #ad742b,0 .18em .4em #1007128c}
.m-whole>.m-edge>.m-clock{box-shadow:0 0 0 1px var(--paper),0 .12em .3em #1007128c}
.m-whole>.m-chit{rotate:4deg;border-radius:.3em;outline:1px solid #c1904e;outline-offset:-.17em}
.m-whole>.m-chit .m-sign{width:1.52em;height:1.52em}
.m-small>.m-edge .m-disc{box-shadow:0 0 0 1px #1c193e,0 0 0 2px #f7cb7c,0 .13em .35em #0008}
.m-small>.m-chit{rotate:4deg;border-radius:.33em}
.m-small .m-pic{width:calc(var(--shown) - .78em);margin:.39em .39em .35em;border-radius:.55em .55em .15em .15em;outline:1px solid var(--foil)}
.m-small[data-compact] .m-pic{margin-block:.24em .2em}
.m-small[data-compact] .m-words{gap:.17em;padding-bottom:.18em}
.m-small[data-compact=narrow] .m-words{gap:0}
.m-small[data-compact] .m-name{line-height:.94;letter-spacing:-.018em}
.m-small[data-compact=narrow] .m-lines{font-size:calc(max(.76em,min(9.1px,1.17em))*var(--fit,1));gap:.08em .32em}
.m-small[data-compact=narrow] .m-name{font-size:max(9.6px,1.08em);line-height:.91}
[data-flat] .m-small[data-compact=narrow] .m-pic{margin-block:.15em .1em}
[data-flat] .m-small[data-compact=narrow] .m-name{line-height:.88;font-size:9.4px}
[data-flat] .m-small[data-compact=narrow] .m-shows .m-sign{width:1.63em;height:1.63em}
.m-small[data-kind=event] .m-pic{border-radius:48% 48% 24% 24%}
.m-small[data-kind=letter] .m-pic{border-radius:.52em}
/* A letter is whole wherever it lies. Its rim goes on to the edges of the card. */
.m-card:is(.m-tile,.m-small)[data-kind=letter] .m-pic{container-type:size;isolation:isolate}
.m-card:is(.m-tile,.m-small)[data-kind=letter] .m-pic::before{content:"";position:absolute;inset:0;box-sizing:border-box;border:solid #0000;border-width:calc(50cqh - 50cqmin + 1px) calc(50cqw - 50cqmin + 1px);border-image:var(--print) 1% stretch}
.m-card:is(.m-tile,.m-small)[data-kind=letter] .m-pic>:is(img,.m-live){z-index:-1;inset:50% auto auto 50%;translate:-50% -50%;width:100cqmin;height:100cqmin}
.m-tile .m-pic{outline:1px solid var(--foil);border-radius:.33em}
.m-tile[data-kind=project] .m-pic{border-radius:50% 50% .2em .2em/32% 32% .2em .2em}
.m-tile[data-kind=project]{border-radius:calc(var(--h)*.055);box-shadow:inset 0 calc(var(--h)*-.024) 0 var(--edge),0 .15em .3em #10091773}
.m-tile[data-kind=character] .m-pic{border-radius:.35em .35em 0 0}
[data-tile=side] .m-things .m-tile[data-kind=character] .m-pic{border-radius:0 .35em .35em 0}
[data-sheet] .m-whole .m-stamp,[data-sheet] .m-serial,[data-sheet] .m-whole::before,.m-offers[data-list] :is(.m-serial,.m-stamp){display:none}
[data-sheet] .m-card.m-whole::after{clip-path:none;inset:auto 0 0;position:sticky;border-radius:0;box-shadow:none;z-index:1}
[data-sheet] .m-whole .m-pic{outline:none;max-width:none;max-height:none;aspect-ratio:auto}
[data-sheet] .m-whole:is([data-kind=character],[data-kind=letter]) .m-pic{border-radius:0 .8em .8em 0}
[data-sheet] .m-whole[data-kind=project] .m-pic{outline:1px solid var(--foil)}
.m-offers[data-list] .m-pic{max-height:none}
.m-offers[data-list] .m-rows::before,[data-sheet] .m-whole .m-rows::before{display:none}
.m-three img{object-fit:cover}
`;
