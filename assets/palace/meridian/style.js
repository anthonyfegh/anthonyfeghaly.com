// How it all looks. Sizes grow with the window through --u, which is 1 when the
// window is 1440 by 900.
export const style = `
.meridian{--u:1;--serif:ISerif,'Iowan Old Style',Georgia,serif;position:absolute;inset:0;overflow:hidden;font:550 14px/1.36 Manrope,Inter,system-ui,sans-serif;font-variant-numeric:lining-nums;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none;pointer-events:auto;touch-action:manipulation;color:var(--ink)}
.meridian *{box-sizing:border-box;margin:0}
.meridian button{font:inherit;color:inherit;text-align:inherit;border:0;background:none;padding:0;cursor:pointer;-webkit-appearance:none;appearance:none}
[data-time=day]{--ink:#3d1630;--soft:#5b2c45;--lamp:#fff3c4;--on:#4b1c33;--glow:#ffdf8a;--rule:#3d163026;--wash:#fff7e066;--ground:#fbe6d2}
[data-time=night]{--ink:#f4f2ff;--soft:#d3d3f6;--lamp:#ffe9ae;--on:#171a42;--glow:#ffd98a;--rule:#ffffff2e;--wash:#ffffff1f;--ground:#262a63}
/* the signs, dark on pale ground and bright on dark */
[data-time=day],.m-chit,button.m-row,.m-choice[data-first],.m-card[data-kind=project]{--harm:#c4182f;--end:#7c0f3a;--mend:#187a4b;--gain:#2459ad;--drop:#7b5468;--sun:#b86a00;--odd:#8a2bab;--joy:#c33d00;--late:#0b7180;--core:#ffd23f}
[data-time=night]{--harm:#ff8a80;--end:#ff6b95;--mend:#74e6ab;--gain:#93c4ff;--drop:#c9bfe6;--sun:#ffd766;--odd:#dca3ff;--joy:#ffae6e;--late:#7fe3ee;--core:#fff4c9}
.m-sign{display:inline-block;flex:none;width:1.26em;height:1.26em;fill:currentColor;fill-rule:evenodd;vertical-align:-.27em}
.m-sign:is([data-sign=damage],[data-sign=jab],[data-sign=open]){color:var(--harm)}
.m-sign[data-sign=destroy]{color:var(--end)}
.m-sign:is([data-sign=heal],[data-sign=ready],[data-sign=rebuild]){color:var(--mend)}
.m-sign:is([data-sign=draw],[data-sign=back]){color:var(--gain)}
.m-sign[data-sign=discard]{color:var(--drop)}
.m-sign:is([data-sign=light],[data-sign=win]){color:var(--sun)}
.m-sign:is([data-sign=anomaly],[data-sign=reveal]){color:var(--odd)}
.m-sign[data-sign=cheer]{color:var(--joy)}
.m-sign[data-sign=event]{color:var(--late)}
.m-core{fill:var(--core)}
.m-key{font-weight:750;white-space:nowrap}
.m-key .m-sign{margin-right:.2em}
.m-clock{display:inline-flex;align-items:center;gap:.16em;flex:none;height:1.7em;padding:0 .56em 0 .36em;border-radius:1em;background:var(--late);color:var(--ground);font-weight:800;line-height:1;font-variant-numeric:lining-nums tabular-nums}
.m-clock b{font-weight:800}
.m-clock .m-sign{width:1.08em;height:1.08em;color:inherit}
/* a face: large signs, and the few words that go with them */
.m-shows{display:flex;flex-wrap:wrap;align-items:center;gap:.2em .42em;min-width:0}
.m-bit{display:inline-flex;align-items:center;gap:.32em;max-width:100%}
.m-part{display:contents}
.m-shows .m-sign{width:1.9em;height:1.9em;vertical-align:0}
.m-with{display:inline-flex;align-items:center;gap:.06em;flex:none}
.m-with b{font-weight:800}
.m-with .m-few{margin-left:-.2em}
.m-not{position:relative;display:inline-grid;flex:none}
.m-not::after{content:'';position:absolute;left:44%;width:12%;top:-8%;bottom:-8%;rotate:45deg;border-radius:1em;background:var(--harm)}
.m-then{flex:none;width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round;opacity:.6}
.m-when{display:grid;flex:none;place-items:center;width:1.62em;height:1.62em}
.m-when .m-sign{width:1.5em;height:1.5em}
[data-bare] :is(.m-few,.m-bit[data-plain]){display:none}
/* what a card gives when it's thrown away: a small white card with a sign on it */
.m-chit{display:grid;place-items:center;flex:none;width:2.3em;height:2.9em;border-radius:.44em;rotate:6deg;background:linear-gradient(#fffdf6,#fdeed3);box-shadow:0 .14em .5em -.04em #0008,inset 0 0 0 1px #3d163024}
.m-chit .m-sign{width:1.78em;height:1.78em}
[data-time=day][data-sky=a]{--s1:#f09a7c;--s2:#f8c5a0;--s3:#fbe0c6}
[data-time=day][data-sky=b]{--s1:#ec8887;--s2:#f6b8a9;--s3:#fbdcd0}
[data-time=day][data-sky=c]{--s1:#efa94f;--s2:#f7cd86;--s3:#fce6bf}
[data-time=day][data-sky=d]{--s1:#e4705a;--s2:#f1a084;--s3:#f9ceb2}
[data-time=night][data-sky=a]{--s1:#141a46;--s2:#2b2f70;--s3:#43448c}
[data-time=night][data-sky=b]{--s1:#0a2540;--s2:#154a66;--s3:#276e81}
[data-time=night][data-sky=c]{--s1:#23144a;--s2:#402c7a;--s3:#604b9e}
[data-time=night][data-sky=d]{--s1:#0c1536;--s2:#1a336c;--s3:#2f5a96}

/* --- A card ---------------------------------------------------------------- */
.m-card{position:relative;display:flex;flex-direction:column;overflow:hidden;color:var(--ink);background:linear-gradient(var(--s1),var(--s2) 46%,var(--s3) 78%)}
.m-pic{flex:1 1 0;min-height:0;position:relative;display:block}
.m-pic img{position:absolute;left:50%;bottom:-4%;height:109%;width:auto;max-width:none;transform:translateX(-50%);pointer-events:none;transition:opacity .4s}
.meridian .m-pic img[data-late]{opacity:0}
.m-words{flex:none;display:grid;position:relative;justify-items:center;text-align:center}
.m-disc{display:inline-block;flex:none;width:1.62em;height:1.62em;border-radius:50%;background:var(--lamp);color:var(--on);font-weight:800;line-height:1;font-variant-numeric:lining-nums tabular-nums}
.m-number{display:block;width:100%;height:100%;overflow:visible}
.m-number text{font-size:61.7px;text-anchor:middle;fill:currentColor}
.m-name{display:block;font:400 1.6em/1.08 var(--serif);white-space:nowrap}
.m-card>.m-chit{position:absolute;z-index:2}
.m-edge{position:absolute;z-index:2;display:grid;justify-items:center;gap:.36em}

/* Hit once, a card loses a corner. It's the same corner on all of them, large or small:
   --c is as long as the shorter side of the card, and everything is measured in it. */
.m-bite{position:absolute;z-index:1;right:0;top:0;width:var(--c);height:var(--c);overflow:visible;visibility:hidden;fill:none;stroke:var(--ink);stroke-width:1;stroke-linejoin:round;stroke-linecap:round;pointer-events:none}
.m-bite path{opacity:.5}
.m-bite .m-rim{stroke:#fffaf0;stroke-width:4;opacity:.95}
[data-time=night]>.m-bite .m-rim{stroke:#c9cffb}
:is([data-hurt]>.m-tile,.m-whole[data-hurt]){rotate:-1.6deg;clip-path:polygon(-30% -30%,calc(100% - var(--c)*.35) -30%,calc(100% - var(--c)*.35) 0,calc(100% - var(--c)*.295) calc(var(--c)*.055),calc(100% - var(--c)*.275) calc(var(--c)*.12),calc(100% - var(--c)*.21) calc(var(--c)*.15),calc(100% - var(--c)*.2) calc(var(--c)*.215),calc(100% - var(--c)*.26) calc(var(--c)*.31),calc(100% - var(--c)*.31) calc(var(--c)*.47),calc(100% - var(--c)*.22) calc(var(--c)*.335),calc(100% - var(--c)*.16) calc(var(--c)*.255),calc(100% - var(--c)*.09) calc(var(--c)*.265),calc(100% - var(--c)*.065) calc(var(--c)*.35),100% calc(var(--c)*.4),130% calc(var(--c)*.4),130% 130%,-30% 130%)}
:is([data-hurt]>.m-tile,.m-whole[data-hurt]) .m-bite{visibility:visible}
:is([data-hurt]>.m-tile,.m-whole[data-hurt]) .m-pic img{filter:saturate(.62) brightness(.96)}

/* whole, to read it */
.m-whole{--c:18.72em;width:18.72em;height:26.2em;border-radius:1.15em;font-size:var(--em,14px);line-height:1.34;box-shadow:inset 0 1px 0 #ffffff66,0 1.7em 3.4em -1em #1b0716b3,0 .3em .8em -.2em #1b071666}
.m-whole[data-time=night]{box-shadow:inset 0 1px 0 #ffffff33,0 1.7em 3.4em -1em #02021ecc,0 .3em .8em -.2em #02021e88}
.m-whole .m-pic{margin-top:1em}
.m-whole .m-words{gap:.55em;padding:0 1em 1.2em}
.m-whole .m-name{font-size:min(2.35em,calc(16.4em/var(--n)))}
.m-whole>.m-edge{left:.8em;top:.8em}
.m-whole>.m-edge .m-disc{font-size:1.42em}
.m-whole>.m-edge .m-clock{font-size:1.15em}
.m-whole>.m-chit{right:.75em;top:.7em;font-size:1.36em}
.m-whole>.m-stock{position:absolute;z-index:2;right:.7em;top:.7em;font-size:1.15em;background:var(--ink)}
.m-edge .m-disc[data-short]{background:var(--harm);color:#fff}
.m-rows{display:grid;gap:.4em;max-width:100%}
.m-row{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:.7em;align-items:center;text-align:left;border-radius:1em;padding:.18em .5em;font-weight:620}
.m-row:only-child{justify-self:center}
.m-row>.m-shows:first-child{grid-column:1/3}
.m-row .m-shows{font-size:1.06em}
.m-row .m-few{text-wrap:balance}
.m-row .m-shows .m-sign{width:2.1em;height:2.1em}
.m-row .m-disc{font-size:1.12em}
.m-per{display:inline-flex;align-items:center;gap:.3em;font-size:.86em;color:var(--soft)}
.m-per .m-sign{width:1.6em;height:1.6em}
/* whole sentences are for whoever listens, until you point at the card or press it */
.m-whole:not([data-full]) :is(.m-full,.m-notes),.m-row:not([data-told]) .m-why{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.m-full,.m-why{grid-column:1/3;font-weight:560;text-wrap:pretty}
.m-full{color:var(--soft);padding-top:.15em}
.m-why{color:var(--harm);font-weight:650;padding-top:.25em}
button.m-row{padding:.5em .85em .5em .6em;text-align:left;background:#fffaf0e6;color:#3d1630;box-shadow:0 .2em .7em -.15em #3d163066,inset 0 0 0 1px #3d16301f;transition:background .15s,translate .15s}
button.m-row .m-full{color:#5b2c45}
button.m-row[data-go] .m-disc{background:#ffe08c;color:#4b1c33;box-shadow:0 0 .9em .15em var(--glow)}
button.m-row[data-go]:hover{background:#fff1bd;translate:0 -1px}
button.m-row[data-off]{background:none;color:inherit;box-shadow:none}
.m-row[data-off] :is(.m-disc,.m-shows){opacity:.5}
.m-row[data-off] .m-disc{background:none;color:inherit;box-shadow:inset 0 0 0 max(1px,.11em) currentColor}
/* and what its corners mean, and how it's doing */
.m-notes{display:grid;gap:.34em;width:100%;margin-top:.1em;padding:.62em 0 0;border-top:1px solid var(--rule);list-style:none;color:var(--soft);text-align:left}
.m-notes li{display:grid;grid-template-columns:2.4em minmax(0,1fr);gap:.6em;align-items:center;font-weight:560;text-wrap:pretty}
.m-notes li:not(:has(i)){display:block;text-align:center;text-wrap:balance}
.m-notes i{display:grid;justify-items:center;font-style:normal}
.m-notes .m-disc{font-size:.95em}
.m-notes .m-clock{font-size:.84em}
.m-notes .m-chit{font-size:.62em}
.m-notes .m-stock{background:var(--ink)}
.m-notes [data-no]{color:var(--harm);font-weight:650}
.m-foot{font-size:.96em;color:var(--soft);text-wrap:balance}
button.m-do{justify-self:center;padding:.6em 1.9em;border-radius:2em;font-weight:750;background:linear-gradient(#fff8dc,#ffe09a);color:#3d1630;box-shadow:0 .25em .9em -.2em #3d163099,0 0 1.2em var(--glow);transition:translate .15s}
button.m-do:hover{translate:0 -1px}
/* the corners do something once the card stays open */
button.m-chit{background:linear-gradient(#fffdf6,#fdeed3);box-shadow:0 0 0 .16em #ffe39a,0 0 1em .2em #ffd77fcc,0 .2em .6em #0008;transition:scale .15s,rotate .15s}
button.m-chit:hover{scale:1.1;rotate:0deg}
button.m-chit[data-idle]{box-shadow:0 .14em .5em -.04em #0008,inset 0 0 0 1px #3d163024;filter:saturate(.35);opacity:.72}
button.m-moves{position:absolute;z-index:2;left:.75em;top:.75em;display:grid;place-items:center;width:2.9em;height:2.9em;border-radius:50%;background:#fffaf0;color:#3d1630;box-shadow:0 .2em .7em -.1em #3d163099,inset 0 0 0 1px #3d16301f;transition:scale .15s}
button.m-moves:hover{scale:1.1}
.m-moves .m-sign{width:1.75em;height:1.75em}

/* A project is no painted card but a block of stone, with the building in an alcove. */
.m-card[data-kind=project]{--stone:#fff6e6;--shade:#eed7b8;--edge:#c59b6e;--inlay:#c98a24;--ink:#43182f;--soft:#6d4055;--rule:#43182f2b;--lamp:#ffd350;--on:#43182f;--ground:#fff6e6;--glow:#ffb92e;background:linear-gradient(165deg,var(--stone) 20%,var(--shade))}
.m-card[data-kind=project][data-time=night]{--stone:#eceeff;--shade:#b9c0ec;--edge:#737bc2;--inlay:#5f69bd;--ink:#1d1b4e;--soft:#46467f;--rule:#1d1b4e2b;--on:#1d1b4e;--ground:#eceeff}
.m-card[data-kind=project] .m-pic{align-self:center;aspect-ratio:1.08;max-width:calc(100% - 3em);border-radius:50em 50em .2em .2em;overflow:hidden;background:linear-gradient(var(--s1),var(--s2) 55%,var(--s3));outline:.13em solid var(--inlay);outline-offset:.24em}
.m-card[data-kind=project] .m-pic img{inset:auto 0 0;width:100%;height:100%;object-fit:contain;object-position:50% 100%;transform:translateY(4%) scale(.98);transform-origin:50% 100%}
.m-card[data-kind=project] .m-pic::after{content:'';position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 .5em 1em -.2em #1b071680,inset 0 0 0 1px #1b07162e}
.m-whole[data-kind=project]{border-radius:.5em;box-shadow:inset 0 1px 0 #fff,inset 0 -.5em 0 var(--edge),0 1.7em 3.4em -1em #1b0716b3,0 .3em .8em -.2em #1b071666}
.m-whole[data-kind=project] .m-pic{margin:1.35em 0 .9em}
.m-whole[data-kind=project] .m-words{padding-bottom:1.5em}

/* an event looks out of a round window */
.m-card[data-kind=event]{background:var(--ground)}
.m-card[data-kind=event][data-time=day]{--lamp:#ffd876}
:is(.m-whole,.m-small)[data-kind=event] .m-pic{align-self:center;aspect-ratio:1;max-width:calc(100% - 1.4em);overflow:hidden;border-radius:50%;background:linear-gradient(var(--s1),var(--s2) 60%,var(--s3))}
.m-whole[data-kind=event] .m-pic{flex:0 1 14.6em;margin:2.2em 0 auto}
.m-card[data-kind=event] .m-pic img{bottom:-3%;height:106%}

/* in your hand */
.m-small{--shown:var(--wide,100%);width:100%;height:100%;border-radius:.95em;font-size:var(--card,14px);line-height:1.2;box-shadow:inset 0 1px 0 #ffffff66,0 -.15em 1.5em -.4em #2a081a99}
.m-small[data-time=night]{box-shadow:inset 0 1px 0 #ffffff33,0 -.15em 1.5em -.4em #02021ecc}
.m-small .m-pic{margin-top:.7em;width:var(--shown)}
.m-small[data-kind=character] .m-pic img{height:122%;bottom:-8%}
.m-small .m-words{width:var(--shown);padding:0 .4em .6em;gap:.28em}
.m-small .m-name{font-size:max(11px,min(1.46em,calc((var(--wide,9.9em) - .8em)/var(--n))))}
.m-small[data-two] .m-name{white-space:normal;text-wrap:balance;font-size:max(10px,1.16em);line-height:.96}
.m-small>.m-edge{left:.45em;top:.45em}
.m-small>.m-edge .m-disc{font-size:1.2em}
.m-small>.m-edge .m-clock{font-size:max(.96em,9.5px)}
/* where the next card lies on top of this one, the sign stays in sight next to it */
/* no room for one below the other */
[data-flat] .m-small>.m-edge{grid-auto-flow:column;align-items:center;gap:2px}
[data-flat] .m-small>.m-edge .m-clock{width:1.6em;height:1.6em;padding:0;justify-content:center}
[data-flat] .m-small>.m-edge .m-clock .m-sign{display:none}
.m-small>.m-chit{right:calc(.35em + var(--over,0px));top:max(.4em,min(1.9em,calc((52px - var(--wide,99px))*3)));font-size:1.16em}
.m-small .m-lines{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:.22em .8em;max-width:calc(var(--shown) - 1.2*var(--card,14px));font-size:calc(max(.88em,min(10.5px,1.32em))*var(--fit,1))}
.m-small .m-line{display:inline-flex;align-items:center;gap:.34em;font-weight:650}
.m-small .m-line .m-shows{justify-content:center;flex-wrap:nowrap}
.m-small[data-wrap] .m-line :is(.m-shows,.m-bit:only-child){flex-wrap:wrap;justify-content:center;row-gap:.1em}
.m-small[data-wrap] .m-part{display:inline-flex;align-items:center;gap:.42em;min-width:0;max-width:100%}
.m-small .m-few{white-space:nowrap}
.m-small .m-line .m-disc{font-size:.94em;background:none;color:inherit;box-shadow:inset 0 0 0 max(1px,.11em) currentColor;opacity:.75}
.meridian:not([data-brief]) .m-things .m-small :is(.m-line>.m-disc,.m-line>.m-when){display:none}
.meridian:not([data-brief]) .m-things .m-small .m-lines{column-gap:.55em}
.m-small[data-kind=event] .m-pic{margin:.75em 0 .3em}

/* On the table: whoever stands there, as large as the tile allows. Below are the name and
   what the card can do, one line each, and the picture never has to make room for more. */
.m-tile{--c:min(var(--w),calc(var(--h)*.94));--line:calc(var(--h)*.135);--of-name:calc(var(--h)*.112);width:100%;height:100%;border-radius:calc(var(--u)*14px);font-size:var(--t,12.5px);line-height:1.2;box-shadow:inset 0 1px 0 #ffffff59,.2em .55em 1.1em -.35em #6a231f8c}
.m-tile[data-time=night]{box-shadow:inset 0 1px 0 #ffffff2b,-.2em .55em 1.1em -.3em #02021a99}
.m-tile .m-pic{position:absolute;inset:0 0 calc(var(--of-name) + var(--line) + var(--h)*.02)}
.m-tile .m-pic img{height:112%;bottom:-7%}
.m-tile .m-words{position:absolute;z-index:1;inset:auto 0 0;gap:calc(var(--h)*.012);padding:calc(var(--h)*.03) .3em calc(var(--h)*.045);background:linear-gradient(#0000,var(--s3) calc(var(--h)*.05))}
.m-tile .m-name{font-size:min(calc(var(--of-name)*.98),calc((var(--w) - 12px)/var(--n)))}
.m-tile .m-lines{display:flex;justify-content:center;align-items:center;gap:.9em;height:var(--line);font-size:calc(var(--line)/1.9*var(--fit,1));white-space:nowrap}
.m-tile .m-line{display:inline-flex;align-items:center;gap:.36em}
.m-tile .m-line .m-shows{flex-wrap:nowrap}
.m-tile .m-few{font-size:max(.92em,10.5px);font-weight:650}
.m-tile .m-line .m-disc{font-size:1.02em;background:none;color:inherit;box-shadow:inset 0 0 0 max(1px,.11em) currentColor;opacity:.72}
.m-tile .m-line[data-lit] .m-disc{background:var(--lamp);color:var(--on);opacity:1;box-shadow:0 0 .75em .12em var(--glow)}
.m-tile[data-kind=letter] .m-pic{inset:0}
.m-tile[data-kind=letter] .m-pic img{height:104%;bottom:-6%}
.m-tile[data-kind=project]{border-radius:calc(var(--u)*6px);box-shadow:inset 0 1px 0 #fff,inset 0 calc(var(--u)*-5px) 0 var(--edge),.2em .55em 1.1em -.35em #6a231f8c}
.m-tile[data-kind=project] .m-pic{inset:calc(var(--h)*.055) auto auto 50%;translate:-50% 0;width:auto;height:calc(var(--h)*.59);aspect-ratio:1.12;max-width:calc(100% - 1.6em)}
.m-tile[data-kind=project] .m-words{background:none;padding-bottom:calc(var(--h)*.05 + var(--u)*5px)}
.m-lines{min-width:0}
/* whoever can't act before the next turn is asleep */
[data-rest]>.m-tile{filter:saturate(.5) brightness(.93) contrast(.86)}
/* where a project stood there's only a hollow in the ground */
[data-gone]>.m-tile[data-kind=project][data-time]{--ink:#3d1630;--soft:#5b2c45;--inlay:#3d163038;background:linear-gradient(#0000001f,#00000038);box-shadow:inset 0 2px 7px #00000040;color:var(--ink)}
[data-gone]>.m-tile[data-kind=project][data-time=night]{--ink:#f4f2ff;--soft:#d3d3f6;--inlay:#ffffff38}
[data-gone]>.m-tile .m-pic{background:none!important}
[data-gone]>.m-tile .m-pic img{filter:grayscale(1) contrast(.7);opacity:.26}
[data-gone]>.m-tile .m-name{opacity:.5}
.m-whole[data-gone] .m-pic img{filter:grayscale(1) contrast(.8);opacity:.5}

/* a tile lying on its side: whoever stands there on the left, and the words on the right */
.m-things .m-tile[data-bare] .m-shows{gap:.2em .26em}
[data-tile=side] .m-things .m-tile[data-bare] .m-lines{gap:.45em}
.m-things .m-tile[data-bare] .m-line{gap:.2em}
.m-things .m-tile[data-bare] .m-disc{width:1.72em;height:1.72em}
.m-things .m-tile[data-bare] .m-number text{font-size:78px}
[data-tile=side] .m-things .m-tile{--c:calc(var(--h)*.63);--line:calc(var(--h)*.26);border-radius:calc(var(--h)*.12)}
[data-tile=side][data-lines] .m-things .m-tile{--line:calc(var(--h)*.19)}
[data-tile=side] .m-things .m-tile .m-pic{inset:0 auto 0 0;width:min(46%,calc(var(--h)*.92))}
[data-tile=side] .m-things .m-tile .m-pic img{height:112%;bottom:-6%}
[data-tile=side] .m-things .m-tile .m-pic[data-broad] img{height:91%;bottom:1%}
[data-tile=side] .m-things .m-tile[data-kind=letter] .m-pic{width:100%}
[data-tile=side] .m-things .m-tile[data-kind=letter] .m-pic img{height:112%;bottom:-8%}
[data-tile=side] .m-things .m-tile .m-words{inset:0 0 0 min(46%,calc(var(--h)*.92));align-content:end;justify-items:start;text-align:left;background:none;padding:.3em .5em calc(var(--strip,var(--line)) + var(--h)*.11) .1em}
[data-tile=side] .m-things .m-tile .m-name{font-size:1.38em;line-height:.98;white-space:normal;text-wrap:balance}
[data-tile=side] .m-things .m-tile .m-name[data-long]{font-size:1.22em;letter-spacing:-.01em}
[data-tile=side][data-lines] .m-things .m-tile .m-name{font-size:min(calc(var(--h)*.2),calc(var(--w)*.098));letter-spacing:0}
/* along the bottom, as wide as it has to be */
[data-tile=side] .m-things .m-tile .m-lines{position:absolute;right:0;bottom:calc(var(--foot,0px) + var(--h)*.065);min-width:100%;justify-content:flex-start;gap:.6em;padding:0 .4em 0 .1em;background:linear-gradient(90deg,#0000,color-mix(in srgb,var(--s3) 80%,#0000) 1em)}
[data-tile=side] .m-things .m-tile[data-kind=project]{--foot:calc(var(--h)*.045);border-radius:calc(var(--h)*.05);box-shadow:inset 0 1px 0 #fff,inset 0 calc(var(--h)*-.05) 0 var(--edge),.2em .55em 1.1em -.35em #6a231f8c}
[data-tile=side] .m-things .m-tile[data-kind=project] .m-pic{inset:calc(var(--h)*.1) auto calc(var(--h)*.15) .5em;align-self:stretch;translate:none;width:min(36%,calc(var(--h)*.6));height:auto;aspect-ratio:auto;max-width:none;outline-width:.1em;outline-offset:.14em}
[data-tile=side] .m-things .m-tile[data-kind=project] .m-pic img{inset:auto 0 0;width:100%;height:100%;transform:scale(1.24);transform-origin:50% 90%}
[data-tile=side] .m-things .m-tile[data-kind=project] .m-words{left:min(44%,calc(var(--h)*.76));padding-bottom:calc(var(--strip,var(--line)) + var(--h)*.15)}
[data-tile=side] .m-things .m-tile[data-kind=project] .m-lines{background:none}
[data-tile=side] .m-things [data-gone]>.m-tile[data-kind=project]{--foot:0px;box-shadow:inset 0 2px 7px #00000040}
/* signs that would be too small on one line take two. The name moves up for them, and gets
   smaller, or the corner that breaks off would take a part of it along */
[data-tile=side] .m-things .m-tile[data-rows] .m-name{font-size:1.16em}
[data-tile=side] .m-things .m-tile[data-rows] .m-lines{left:0;min-width:0;height:auto;flex-wrap:wrap;gap:.08em .5em}
[data-tile=side] .m-things .m-tile[data-rows] .m-shows{flex-wrap:wrap;row-gap:.04em}
[data-tile=side] .m-things .m-tile[data-rows] .m-part{display:inline-flex;align-items:center;gap:.26em}

/* on the smallest phones */
[data-tiny][data-tile=side] .m-things .m-tile .m-pic{width:40%}
[data-tiny][data-tile=side] .m-things .m-tile .m-words{left:39%;padding-left:.1em;padding-right:.25em}
[data-tiny][data-tile=side] .m-things .m-tile[data-kind=project] .m-pic{width:31%}
[data-tiny][data-tile=side] .m-things .m-tile[data-kind=letter] .m-pic{width:100%}
[data-tiny][data-tile=side] .m-things .m-tile .m-name{font-size:clamp(10.6px,calc(var(--w)*.132),13.5px);line-height:.95;letter-spacing:-.01em}
[data-tiny][data-tile=side] .m-things .m-tile .m-name:is([data-three],[data-long]){font-size:clamp(10.5px,calc(var(--w)*.118),13px)}
.meridian[data-short] .m-things .m-tile .m-name[data-three]{font-size:calc(var(--h)*.195);line-height:.95}

/* --- The place --------------------------------------------------------------- */
.m-place,.m-view,.m-half,.m-in,.m-air{position:absolute;inset:0}
.m-place,.m-view,.m-half{overflow:hidden}
.m-view[hidden]{display:none}
.m-half,.m-in{will-change:transform}
.m-air{background:linear-gradient(#ee9479,#f9c9a0 55%,#fde6c8)}
[data-time=night]>.m-in>.m-air{background:linear-gradient(#0b0f33,#262a6c 55%,#4a4b9a)}
.m-stars{position:absolute;left:0;top:0;width:100%;height:100%;fill:#fff7e0;preserveAspectRatio:xMidYMin}
.m-sun,.m-moon{position:absolute;width:var(--orb);aspect-ratio:1;border-radius:50%;top:var(--orb-y)}
.m-sun{left:var(--orb-x);background:#fff1c0;box-shadow:0 0 0 calc(var(--orb)*.18) #fff1c030,0 0 0 calc(var(--orb)*.41) #fff1c01c}
.m-moon{right:var(--orb-x);background:radial-gradient(circle at 34% 38%,#c9cdf6 0 11%,#0000 11.500%),radial-gradient(circle at 62% 66%,#c9cdf6 0 15%,#0000 15.500%),radial-gradient(circle at 68% 26%,#c9cdf6 0 7%,#0000 7.500%),#e9ebff;box-shadow:0 0 0 calc(var(--orb)*.18) #dfe3ff14,0 0 0 calc(var(--orb)*.41) #dfe3ff0d}
.m-town{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 34%;transition:opacity .9s}
.m-town[data-late]{opacity:0}
[data-tall] .m-town{object-position:50% 60%}
.m-strip{position:absolute;left:50%;top:0;height:var(--sky);width:calc(var(--sky)*8);margin-left:calc(var(--sky)*-4);background-size:100% 100%}
.m-strip i{position:absolute;top:0;bottom:0;left:var(--l);width:34.100%;background-image:inherit;background-size:293.300% 100%;background-position:var(--p) 0;transform:scaleX(var(--f))}
.m-stone{position:absolute;inset:var(--sky) 0 0;transition:top .7s cubic-bezier(.3,.7,.2,1);background:#dba486 50% 50%/cover}
[data-time=night]>.m-in>.m-stone{background-color:#1a1e52}
[data-wide] .m-stone{box-shadow:inset 0 3px 0 #ffe9cf,0 -6px 14px #5a1f2a55}
[data-wide] [data-time=night]>.m-in>.m-stone{box-shadow:inset 0 3px 0 #7577cf,0 -6px 14px #02021a88}
.m-near:not([data-wide]) .m-stone{inset:0}
.m-warmth{position:absolute;inset:0;opacity:0;transition:opacity .9s}
.m-warmth[data-on]{opacity:1}
[data-time=day]>.m-in>.m-warmth{background:radial-gradient(75% 95% at 0 45%,#fff0cf73,#fff0cf00)}
[data-time=night]>.m-in>.m-warmth{background:radial-gradient(75% 95% at 100% 45%,#7f88ff57,#7f88ff00)}
.m-seam{position:absolute}
.m-seam::before{content:'';position:absolute;background:linear-gradient(90deg,#b98336,#f7dc9a 45%,#c8923f);inset:0 -2px;box-shadow:0 0 14px 1px #ffd98a66}
.m-near:not([data-wide]) .m-seam::before{inset:-2px 0;background:linear-gradient(#b98336,#f7dc9a 45%,#c8923f)}
.m-name-of-it{position:absolute;inset:0;color:#4a1a36}
[data-time=night] .m-name-of-it{color:#f7f0e2}
.m-word{position:absolute;fill:currentColor;height:var(--size);top:var(--at)}
.m-word:first-child{right:calc(50% + var(--gap))}
.m-word:last-child{left:calc(50% + var(--gap))}

/* --- What lies on the table ---------------------------------------------------- */
.m-ground>*,.m-thing,.m-grip{position:absolute!important;left:0;top:0}
.m-ground>*{z-index:0}
.m-slot{border-radius:calc(var(--u)*14px);box-shadow:inset 0 2px 5px #6b262b3d,inset 0 0 0 1px #6b262b14,0 1px 0 #ffeeda66;background:#7a2d2a0f}
.m-slot[data-time=night]{box-shadow:inset 0 2px 6px #02021a8c,inset 0 0 0 1px #02021a33,0 1px 0 #ffffff1c;background:#02021a26}
.m-slot[data-project]{border-radius:calc(var(--u)*6px)}
.meridian[data-tile=side] .m-slot{border-radius:calc(var(--h)*.12)}
.meridian[data-tile=side] .m-slot[data-project]{border-radius:calc(var(--h)*.05)}
.m-thing{display:block;transform-origin:50% 50%}
.m-thing[data-form=small]{pointer-events:none}
.m-thing[data-away]{opacity:0}
[data-covered] :is(.m-voice,.m-thing[data-form=small]){opacity:0;transition:opacity .12s}
.m-arc{fill:none;stroke-width:1.5;stroke-dasharray:1.5 7;stroke-linecap:round;opacity:.6}
.m-ring{border-radius:50%;display:grid!important;place-items:center;font-variant-numeric:lining-nums;background:#fbe3cde6;color:#5b1f36!important;box-shadow:0 0 0 1.5px #5b1f3633}
.m-ring[data-time=day]{background:#fbe3cde6}
button.m-ring{font-weight:700;font-size:max(12px,calc(var(--u)*17px))}
.m-ring[data-time=night]{color:#e6e7ff!important;background:#1b1f58e6;box-shadow:0 0 0 1.5px #dfe0ff3d}
.m-deck{border-radius:calc(var(--u)*11px);display:grid!important}
.m-deck .m-back{position:absolute;inset:0;border-radius:inherit;box-shadow:0 0 0 1px #0002,0 calc(var(--deep)*1px) 0 #f3d9c0,0 calc(var(--deep)*1px + 1px) 0 #0003,0 calc(var(--deep)*1px + 8px) 18px -4px #0009}
.m-draw{position:absolute;left:50%;bottom:7%;transform:translateX(-50%);display:flex;gap:.3em;align-items:center;font-size:max(11.5px,calc(var(--u)*15px));background:#fff9e6;color:#3d1630;padding:.2em .5em .2em .2em;border-radius:2em;box-shadow:0 2px 6px #0004}
.m-draw .m-disc{background:#ffd869;color:#4b1c33}
.m-draw .m-sign{width:1.6em;height:1.6em}
.m-deck:not([data-lit]) .m-draw{background:#e6d6c8;color:#6b4a5c}
.m-deck:not([data-lit]) .m-draw .m-disc{background:none;color:inherit;box-shadow:inset 0 0 0 max(1px,.11em) currentColor}
.m-deck:not([data-lit]) .m-draw .m-sign{opacity:.55}
.m-deck .m-emblem{position:absolute;top:16%;left:28%}
.m-deck .m-left{display:none}
button.m-bin{display:grid!important;border-radius:calc(var(--u)*11px);box-shadow:inset 0 2px 6px #0004,inset 0 0 0 1px #0000001a;background:linear-gradient(90deg,#7a2d2a1c 50%,#02021a4d 50%)}
.m-top{position:absolute;inset:0;border-radius:inherit;overflow:hidden;opacity:.8}
.m-top .m-small{border-radius:inherit;box-shadow:none}
.m-top :is(.m-words,.m-edge,.m-chit){display:none}
.m-top .m-small .m-pic{margin:.2em 0 .9em}
.m-bin .m-left{position:absolute;left:50%;bottom:7%;transform:translateX(-50%);font-size:max(11.500px,calc(var(--u)*14px));font-weight:750;background:#1b0f1fb8;color:#fff4e4;padding:.12em .7em;border-radius:1em}
.m-bin[data-empty] .m-left{background:none;padding:0;bottom:50%;transform:translate(-50%,50%);font-size:calc(var(--u)*24px);opacity:.5}
.m-bin .m-left .m-sign{color:#fff4e4}
.m-lure{position:absolute;inset:0;display:grid;place-items:center}
.m-lure .m-chit{width:72%;height:76%;border-radius:calc(var(--u)*8px)}
.m-lure .m-sign{width:80%;height:auto}
.m-bin:has(.m-lure .m-chit) :is(.m-top,.m-left){opacity:0}
.m-dial{border-radius:50%;box-shadow:0 0 0 2px #f0cd82,0 0 0 6px #7d4c1c33,0 14px 26px -8px #000a}
.m-coin{position:absolute;inset:0}
.m-face{position:absolute;inset:0;border-radius:50%;transform:perspective(700px) rotateY(var(--turn,0deg));transition:transform .8s cubic-bezier(.5,0,.2,1),filter .3s,opacity 0s .31s;display:grid;place-items:center;text-align:center;background:radial-gradient(circle at 38% 32%,#fff9e0,#ffdf8f 62%,#f5bf62);color:#4b1c33;font-weight:800;font-size:max(11px,calc(var(--u)*16px));line-height:1.12}
.m-face b{display:grid;place-items:center;max-width:5.200em}
.m-face .m-line{width:2.7em;height:2.7em;fill:currentColor;stroke:none}
.m-dial[data-night] .m-face[data-time=day]{--turn:180deg;opacity:0}
.m-dial:not([data-night]) .m-face[data-time=night]{--turn:-180deg;opacity:0}
.m-face[data-time=night]{background:radial-gradient(circle at 38% 32%,#f6f7ff,#cfd4fb 62%,#a4abec);color:#171a42}

/* --- Around the lanes ------------------------------------------------------------ */
.m-voice,.m-purse,.m-corner,.m-rival{position:absolute;color:var(--ink)}
.m-voice{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:.6em;padding-right:calc(var(--u)*18px);overflow:hidden}
.m-words-of-it{font-family:var(--serif);line-height:1.14;text-wrap:balance}
/* signs in the middle of a sentence are as large as its letters */
.m-words-of-it :is(.m-bit,.m-with){display:inline}
.m-words-of-it .m-with{white-space:nowrap}
.m-words-of-it .m-with .m-few{margin-left:-.09em}
.m-words-of-it .m-with b{font:800 .74em/1 Manrope,sans-serif}
.m-words-of-it .m-sign{width:1.08em;height:1.08em;vertical-align:-.2em}
.m-words-of-it .m-then{width:.6em;height:.6em;vertical-align:.04em}
.m-words-of-it .m-not{display:inline-block}
.m-next,.m-answer{font-weight:700;background:var(--ink)!important;color:var(--ground)!important;padding:.62em 1.35em!important;border-radius:2em;font-size:max(13px,calc(var(--u)*15px))!important}
.m-purse{display:grid;align-content:center;justify-items:end;gap:calc(var(--u)*13px);font-size:max(11.500px,calc(var(--u)*15px));padding-right:calc(var(--u)*8px)}
.m-lights{display:flex;gap:calc(var(--u)*7px)}
.m-lights i{width:var(--d,calc(var(--u)*34px));aspect-ratio:1;border-radius:50%;box-shadow:inset 0 0 0 1.5px currentColor;opacity:.42;transition:background .3s,box-shadow .3s,opacity .3s}
.m-lights i[data-on]{opacity:1;background:radial-gradient(circle at 40% 34%,#fffdf0,#ffe08c 72%,#f7c667);box-shadow:0 0 calc(var(--u)*18px) calc(var(--u)*2px) #ffd98088}
button.m-lantern{display:flex;align-items:center;gap:.5em;padding:.32em .8em .32em .42em;border-radius:2em;box-shadow:inset 0 0 0 1.5px var(--rule);transition:background .2s,opacity .2s,box-shadow .2s}
.m-lantern .m-line{width:2em;height:2em}
.m-foe-lamp .m-line{width:1.7em;height:1.7em}
.m-lantern[data-held='1']{padding-left:.8em}
.m-lantern .m-pays{display:flex}
.m-lantern :is(.m-pays,.m-gives):empty{display:none}
.m-lantern .m-shows{font-size:.86em}
button.m-lantern:disabled{opacity:.5;cursor:default}
button.m-lantern[data-held='1']:disabled{opacity:.8}
button.m-lantern:not(:disabled):hover{background:var(--wash)}
button.m-lantern[data-held='2']:not(:disabled){background:#ffd76f24;box-shadow:inset 0 0 0 1.5px #ffd76fb0,0 0 1.2em #ffd76f4d}
.m-line:is(svg){fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;display:block}
.m-flame{fill:#ffd76f;stroke:none;opacity:0}
[data-held='1'] .m-flame{opacity:.6}
[data-held='2'] .m-flame{opacity:1}
.m-tools{display:flex;gap:calc(var(--u)*6px)}
.m-tool{width:calc(var(--u)*40px);min-width:34px;aspect-ratio:1;border-radius:50%;display:grid!important;place-items:center;transition:background .2s,opacity .2s}
.m-tool svg{width:58%;height:58%}
.m-tool:not(:disabled):hover{background:var(--wash)}
.m-tool:disabled{opacity:.35;cursor:default}
.m-tool[data-busy]{background:var(--wash);animation:m-busy .7s ease-in-out infinite alternate}
@keyframes m-busy{to{opacity:.4}}
.m-corner{display:flex;gap:6px;align-items:center}
.m-corner .m-tool{height:100%;width:auto}
.m-foe{position:absolute;right:0;bottom:0;display:flex;align-items:center;gap:.6em;padding:.24em .85em;border-radius:2em;background:#0c1040d9;font-size:max(11px,calc(var(--u)*14px));font-weight:700;--d:calc(var(--u)*15px)}
.m-foe .m-lights{gap:4px}
.m-foe-lamp .m-line{opacity:.8}
.m-foe-lamp:not([data-held='1']):not([data-held='2']){display:none}
/* nobody's there at the moment */
.m-foe>*{transition:opacity .4s}
[data-away]>.m-foe>*{opacity:.4}

/* one row, when the window stands upright */
.meridian:not([data-wide]) .m-voice{padding:0;gap:.2em}
.meridian:not([data-wide]) .m-purse{display:flex;justify-content:space-between;align-items:center;padding:0;gap:8px;font-size:clamp(12px,calc(var(--u)*13px),17px)}
.meridian:not([data-wide]) .m-lights{--d:calc(var(--u)*21px);gap:4px}
.meridian:not([data-wide]) .m-lights i[data-on]{box-shadow:0 0 9px 1px #ffc95aaa}
.meridian:not([data-wide]) .m-lantern .m-line{width:1.9em;height:1.9em}
.meridian:not([data-wide]) .m-foe{right:0;top:0;bottom:0;--d:calc(var(--u)*13px);font-size:clamp(12px,calc(var(--u)*13px),18px)}
.meridian:not([data-wide]) .m-draw{font-size:max(11px,calc(var(--u)*12px));bottom:5%}
.meridian:not([data-wide]) .m-bin:not([data-empty]) .m-left,[data-small] .m-bin:not([data-empty]) .m-left{font-size:max(10.5px,calc(var(--u)*11.5px));padding:.1em .55em}
/* and hardly any room, when a phone lies on its side */
[data-wide][data-small] .m-purse{grid-template-columns:1fr auto;gap:3px 6px;padding:0;font-size:11.5px;align-content:space-evenly}
[data-wide][data-small] .m-purse .m-lights{grid-column:1/3;--d:19px;gap:4px}
[data-wide][data-small] .m-tools{gap:0}
[data-wide][data-small] .m-tools .m-tool{min-width:0;width:29px}
[data-wide][data-small] .m-lantern .m-line{width:1.8em;height:1.8em}
[data-wide][data-small] .m-corner .m-tool:last-child{display:none!important}
[data-small] .m-corner .m-tool{background:#fbe6d2cc}
[data-small] .m-corner[data-time=night] .m-tool{background:#0b0f3366}
[data-wide][data-small] .m-foe{background:#0b0f33d9;border-radius:1em;padding:.1em .55em;gap:.4em;--d:9px;font-size:10.5px}

/* crossing the sky */
.m-orb{width:100%;height:100%;border-radius:50%;overflow:visible;background:linear-gradient(var(--s1),var(--s2) 60%,var(--s3))!important;box-shadow:inset 0 0 0 1.5px #ffffff80,0 .3em 1em -.2em #0006}
.m-orb .m-pic{overflow:hidden;border-radius:50%}
.m-orb .m-clock{position:absolute;left:50%;bottom:-.5em;translate:-50% 0;font-size:max(10px,calc(var(--u)*13.5px));box-shadow:0 0 0 1.5px var(--ground),0 .2em .6em #0006}
.meridian:not([data-wide]) .m-orb .m-clock{left:auto;right:-.35em;bottom:-.3em;translate:none;width:1.62em;height:1.62em;padding:0;justify-content:center;font-size:11.5px}
.meridian:not([data-wide]):not([data-lines]) .m-orb .m-clock .m-sign{display:none}
.meridian:not([data-wide])[data-lines] .m-orb .m-clock{width:auto;padding:0 .5em 0 .32em;right:-.5em;font-size:12.5px}
.m-orb .m-pic img{bottom:2%;height:98%}

.m-back{width:100%;height:100%;background:linear-gradient(90deg,#f6b48c 50%,#1c2158 50%);border-radius:.8em;display:grid;place-items:center}
.m-thing .m-back{border-radius:calc(var(--u)*7px);box-shadow:0 0 0 1px #ffffff40,0 2px 5px #0007}
.m-emblem{width:44%;aspect-ratio:1;border-radius:50%;background:linear-gradient(90deg,#fff1c0 50%,#dfe3ff 50%)}

/* --- What can be pressed ---------------------------------------------------------- */
.m-table{position:absolute;inset:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);z-index:1;isolation:isolate}
[data-lit]{--ring:#ffdc7c;--halo:#ffd46e99}
[data-lit=harm]{--ring:#ff4a5c;--halo:#ff3c4f8c}
[data-lit=mend]{--ring:#5fe3ae;--halo:#46d99c80}
[data-lit=soft]{--ring:#ffffffa6;--halo:#0000}
.m-thing[data-ready] .m-tile{box-shadow:0 0 0 1.5px #ffe39acc,0 .5em 1.1em -.3em #0006,inset 0 1px 0 #ffffff59}
.m-thing[data-lit] :is(.m-tile,.m-orb,.m-small){box-shadow:0 0 0 2.5px var(--ring),0 0 1.7em .3em var(--halo),inset 0 1px 0 #ffffff59!important}
.m-thing[data-lit=held] .m-tile{translate:0 -5%;--ring:#fff;box-shadow:0 0 0 2.5px #fff,0 1.3em 1.6em -.5em #0009!important}
.m-thing[data-chosen] :is(.m-tile,.m-orb){box-shadow:0 0 0 3px #fffdf2,0 .7em 1.6em -.2em #000a!important}
.m-thing[data-dim]{opacity:.52}
.m-thing[data-dim][data-form=orb]{opacity:1;filter:brightness(.72) saturate(.7)}
.m-thing[data-off] .m-small{filter:saturate(.5) brightness(.9)}
.m-thing[data-off] .m-small .m-edge{opacity:.7}
.m-thing[data-chosen] .m-small{translate:0 -7%;box-shadow:0 0 0 2.5px #fffdf2,0 0 1.6em #0008!important}
.m-thing[data-raised]{z-index:50!important}
.m-thing[data-raised] .m-small{translate:0 -13%}
.m-small,.m-tile{transition:translate .16s,filter .2s}
.m-slot,.m-ring{transition:background .2s,box-shadow .2s}
.m-slot:not([data-lit]),.m-ring:not([data-lit]){cursor:default}
.m-slot[data-lit]{background:#ffe08c42;box-shadow:inset 0 0 0 2.5px var(--ring),0 0 1.3em var(--halo)}
.m-slot[data-lit=soft]{background:#ffffff14;box-shadow:inset 0 0 0 1.5px var(--ring)}
.m-slot[data-lit]:hover,.m-lane:hover{background:#ffe08c85}
.m-slot[data-price]::after{content:attr(data-price);position:absolute;inset:0;margin:auto;width:2em;height:2em;border-radius:50%;display:grid;place-items:center;background:#fff3c4;color:#4b1c33;font-weight:800;font-size:max(12px,calc(var(--u)*16px))}
.m-ring[data-lit]{background:#ffe08c9e;color:#4b1c33!important;box-shadow:0 0 0 2.5px var(--ring),0 0 1.4em .2em var(--halo)}
.m-bin[data-lit],.m-deck[data-lit]{outline:1.5px solid #fff4d9b3;outline-offset:3px}
.m-bin[data-lit]{outline:2px dashed #fff4d9;outline-offset:3px}
.m-lane{position:absolute!important;z-index:6;border-radius:calc(var(--u)*20px);box-shadow:inset 0 0 0 3px var(--ring),0 0 1.5em .1em var(--halo)}
.m-lane[data-lit=harm]{background:#ff3c4f24}
.m-lane[data-lit=harm]:hover{background:#ff3c4f4d}
.m-thing[data-lit=swap]{--ring:#fff4d9d9;--halo:#ffe39a66}
.m-thing[data-held] .m-tile{rotate:-1.5deg;box-shadow:0 0 0 3px #fffdf2,0 1.6em 2em -.4em #000b!important}
[data-aim] .m-tile{scale:1.04}
.m-slot[data-aim]{background:#ffe9a8b8;box-shadow:inset 0 0 0 3.5px #fffbe6,0 0 1.6em .2em #ffd98a}
.m-ring[data-aim]{scale:1.16;background:#ffe9a8}
.m-bin[data-aim]{scale:1.08;outline:3px solid #fffbe6}
.m-dial{transition:box-shadow .4s}
.m-dial:disabled{cursor:default}
.m-dial .m-face b{transition:opacity .3s}
.m-dial[data-off] .m-face{filter:saturate(.55) brightness(.94)}
.m-dial[data-off] .m-face b{opacity:.42}
.m-dial[data-done]{box-shadow:0 0 0 3px #fff6d2,0 0 0 8px #ffe08c66,0 0 calc(var(--u)*44px) calc(var(--u)*12px) #ffd77fb8}
.m-dial[data-thinking]::after{content:'';position:absolute;inset:-7px;border-radius:50%;background:conic-gradient(#fff0 55%,#fff);-webkit-mask:radial-gradient(closest-side,#0000 calc(100% - 4px),#000 calc(100% - 3px));mask:radial-gradient(closest-side,#0000 calc(100% - 4px),#000 calc(100% - 3px));animation:m-round 1.5s linear infinite}
@keyframes m-round{to{rotate:1turn}}
[data-tip],.m-thing[data-tip] :is(.m-tile,.m-orb,.m-small){animation:m-tip 1.1s ease-in-out infinite}
.m-thing[data-tip]{animation:none}
@keyframes m-tip{50%{box-shadow:0 0 0 4px #fff,0 0 2.4em .7em #ffe39a}}
[data-carry]{cursor:grabbing}
.m-grip{z-index:45;touch-action:none}
.m-thing{touch-action:none}
.m-low .m-grip{pointer-events:none}
[data-low] .m-grip,[data-carry] .m-reader{pointer-events:none}
.m-voice,.m-purse,.m-corner,.m-rival{z-index:12}
.m-rival{z-index:3;pointer-events:none}
.meridian :focus{outline:none}
.meridian :focus-visible{outline:3px solid #fff;outline-offset:3px}
.m-thing:focus-visible{outline:none!important}
.m-thing:focus-visible :is(.m-tile,.m-orb,.m-small){outline:3px solid #fff;outline-offset:2px}
.m-offer:focus-visible{outline:none!important}
.m-offer:focus-visible .m-whole{outline:3px solid #fff;outline-offset:3px}

/* --- To read, and in the middle of things --------------------------------------------- */
.m-beams{position:absolute;inset:0;z-index:100;pointer-events:none}
.m-reader{position:absolute;z-index:130;pointer-events:none;font-size:var(--em)}
.m-reader[hidden]{display:none}
.m-reader[data-pinned]{pointer-events:auto}
.m-reader:not([data-pinned]){z-index:131}
:is(.m-reader,.m-show) .m-whole{width:100%;height:100%}
button.m-shut{flex:none;width:2.5em;height:2.5em;border-radius:50%;display:grid;place-items:center;transition:background .2s}
.m-shut svg{width:1.35em;height:1.35em}
.m-reader>.m-close{left:50%;top:0}
.m-close:focus-visible{width:auto;height:auto;clip-path:none;left:50%;top:-2.6em;translate:-50% 0;padding:.4em 1.1em!important;border-radius:2em;background:#fffaf0!important;color:#3d1630!important}
.m-grab{display:none}
/* on a phone it lies across the bottom, and is pulled down to put it away */
[data-sheet] .m-whole[data-hurt]{rotate:-.6deg}
.m-reader[data-sheet]{--size:14.5px;left:4px;right:4px;bottom:4px;font-size:var(--size);filter:drop-shadow(0 -6px 22px #0007)}
[data-sheet]>.m-grab{display:block;position:absolute;z-index:3;left:50%;top:.42em;width:2.7em;height:.28em;margin-left:-1.35em;border-radius:1em;background:#fffaf0;box-shadow:0 0 0 1px #0002;opacity:.75;touch-action:none}
/* a finger needs more room than that */
.m-grab::before{content:'';position:absolute;inset:-.5em -4em -1.1em}
[data-sheet] .m-whole::after{content:'';grid-area:1/1/6/3;align-self:end;position:sticky;bottom:0;z-index:1;height:2.8em;background:linear-gradient(#0000,var(--ground));opacity:0;transition:opacity .2s;pointer-events:none}
[data-sheet] .m-whole[data-more]::after{opacity:1}
/* the picture, with the name and what it does next to it, and the rest below the two */
[data-sheet] .m-whole{--em:var(--size);--c:6.4em;--pic:40%;display:grid;grid-template:minmax(1.3em,1fr) auto auto minmax(.7em,1fr) auto/var(--pic) minmax(0,1fr);height:auto;min-height:var(--least);max-height:var(--most);border-radius:1.2em;overflow:hidden auto;overscroll-behavior:contain;touch-action:none;box-shadow:inset 0 1px 0 #ffffff66}
[data-sheet] .m-whole .m-pic{grid-area:1/1/5/2;margin:0;min-height:11em}
[data-sheet] .m-whole .m-pic img{width:126%;height:100%;bottom:0;object-fit:contain;object-position:50% 60%}
[data-sheet] .m-whole .m-words{display:contents}
[data-sheet] .m-whole .m-name{grid-area:2/2;margin:0 calc(1.1*var(--size)) 0 calc(.3*var(--size));text-align:left;font-size:min(2em,calc(12em/var(--n)))}
/* the name stands next to the sign in the corner, on two lines if it has to, and its last line is always at the same height */
[data-sheet] .m-whole:has(>.m-chit){grid-template-rows:minmax(1.1em,1fr) auto auto minmax(.7em,1fr) auto}
[data-sheet] .m-whole:has(>.m-chit) .m-name{display:grid;align-content:end;margin-right:calc(4.6*var(--size));min-height:calc(3.6*var(--size));font-size:2em;white-space:normal;text-wrap:balance}
[data-narrow] [data-sheet] .m-whole:has(>.m-chit) .m-name{font-size:1.6em}
/* closer together, where the rows above it have to stay free */
[data-tight] .m-whole>.m-chit{font-size:1.12em}
[data-tight] .m-whole:has(>.m-chit) .m-name{align-content:center;min-height:calc(2.5*var(--size));font-size:1.75em}
[data-tight] .m-rows{gap:.2em;margin-top:.1em}
[data-tight] .m-notes{display:flex;flex-wrap:wrap;column-gap:1.3em;padding:.6em 0 .85em}
[data-tight] .m-notes li{grid-template-columns:auto minmax(0,1fr);gap:.5em}
[data-sheet] .m-rows{grid-area:3/2;justify-items:stretch;margin:.55em 1.1em 0 .3em}
[data-sheet] .m-row{padding-inline:0;justify-self:stretch}
[data-sheet] .m-notes{grid-area:5/1/6/3;width:auto;margin:0 1.1em;padding:.7em 0 1em}
[data-sheet] .m-notes:has(+.m-do){padding-right:7.6em}
:is([data-sheet],[data-list]) .m-notes li{text-align:left;text-wrap:pretty}
[data-sheet] button.m-row{padding-inline:.6em .85em}
[data-sheet] button.m-do{grid-area:5/2;justify-self:end;align-self:center;margin:0 1.1em 0 0}
[data-narrow] [data-sheet] .m-whole{--pic:36%}
[data-narrow] [data-sheet] .m-whole[data-hurt] .m-name{font-size:min(2em,calc(10.8em/var(--n)))}
[data-sheet] .m-whole[data-kind=event]{--d:min(11.4em,38vw);--pic:calc(var(--d) + 2em)}
[data-sheet] .m-whole[data-kind=event] .m-pic{align-self:center;justify-self:center;flex:none;width:var(--d);height:var(--d);min-height:0;margin:1.4em 1em .9em}
[data-sheet] .m-whole[data-kind=event] .m-pic img{width:auto;height:106%;bottom:-3%}
[data-sheet] .m-whole[data-kind=project]{--arch:9em;--pic:calc(var(--arch) + 2.9em);border-radius:.6em;box-shadow:inset 0 1px 0 #fff,inset 0 -.36em 0 var(--edge)}
[data-narrow] [data-sheet] .m-whole[data-kind=project]{--arch:6.6em;--pic:calc(var(--arch) + 2.2em)}
[data-sheet] .m-whole[data-kind=project] .m-pic{flex:none;width:var(--arch);height:var(--arch);min-height:0;aspect-ratio:auto;max-width:none;align-self:center;justify-self:center;margin:1.5em 0 1em .3em;overflow:hidden}
[data-sheet] .m-whole[data-kind=project] .m-pic img{inset:auto 0 0;width:100%;height:100%;object-position:50% 100%}
[data-sheet] .m-whole[data-kind=project] .m-notes{padding-bottom:1.3em}
.m-show{position:absolute;z-index:120;cursor:pointer;font-size:var(--em)}
.m-flip{position:absolute;inset:0}
.m-flip>*{position:absolute!important;inset:0}
.m-other .m-back,.m-loose .m-back{width:100%;height:100%;border-radius:1.15em}
.m-other .m-emblem,.m-loose .m-emblem{width:44%}
.m-loose{position:absolute;z-index:80;pointer-events:none}
/* thrown away: the sign it's thrown away for, as large as it gets */
.m-show .m-words>.m-chit{font-size:2.5em;margin:.12em 0 .1em}
.m-show .m-whole:not([data-full]) .m-words:has(>.m-chit) .m-rows,.m-show [data-full] .m-words>.m-chit{display:none}
.m-flash{position:absolute;z-index:7;pointer-events:none;border-radius:calc(var(--u)*20px);background:#fff6d8cc;opacity:0}

/* answers that aren't on the table lie where your hand was */
.m-answers{position:absolute;z-index:48;display:flex;justify-content:center;align-items:center;gap:calc(var(--u)*14px);font-size:max(13px,calc(var(--u)*16px))}
.m-answers[hidden]{display:none}
button.m-choice{display:flex;align-items:center;justify-content:center;min-width:6.6em;min-height:3.6em;padding:.6em 1.5em;border-radius:1.1em;background:#0e1140e6;color:#f4f2ff;box-shadow:inset 0 0 0 1.5px #ffffff3d,0 .6em 1.4em -.3em #000a;transition:translate .15s,background .15s}
button.m-choice[data-first]{background:linear-gradient(#fff8dc,#ffe09a);color:#3d1630;box-shadow:0 .6em 1.6em -.3em #000a}
.m-choice:hover{translate:0 -2px}
.m-choice .m-shows{font-size:1.2em;font-weight:750}
.meridian:not([data-wide]) .m-answers{flex-wrap:wrap;gap:7px;padding:4px 0}
.meridian:not([data-wide]) .m-choice{flex:1 1 0;min-width:0;min-height:0;padding:.35em .6em}
.meridian:not([data-wide])[data-asking] .m-purse{visibility:hidden}

/* --- The screens around a match ----------------------------------------------------------- */
.m-hidden{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.meridian:not([data-scene=table]):not([data-scene=over]) :is(.m-ground,.m-things,.m-grip,.m-lanes,.m-voice,.m-purse,.m-corner,.m-rival){display:none!important}
:is(.m-ground,.m-things,.m-voice,.m-purse,.m-corner,.m-rival){transition:opacity .7s}
[data-scene=over] :is(.m-ground,.m-things,.m-voice,.m-purse,.m-corner,.m-rival){opacity:0;pointer-events:none}
.meridian:not([data-scene=title]) .m-table>.m-way{display:none}
.m-way{position:absolute;z-index:210;left:clamp(8px,1.6vw,22px);top:clamp(8px,1.6vw,20px)}
.m-way .m-tool{width:44px}
.m-screen{position:absolute;inset:0;z-index:200;pointer-events:none}
.m-screen>*{pointer-events:auto}
.m-pill{display:inline-block;padding:.72em 1.5em!important;border-radius:3em;font-size:clamp(14px,1.9vh,23px)!important;font-weight:700!important;text-align:center!important;white-space:nowrap;background:#fff6e4!important;color:#3d1630!important;box-shadow:0 .35em 1.1em -.35em #3d163080;transition:translate .15s,box-shadow .15s}
.m-pill:hover:not(:disabled){translate:0 -2px;box-shadow:0 .6em 1.4em -.3em #3d163099}
.m-pill:disabled{opacity:.5;cursor:default!important}
.m-pill[data-first]{background:#3d1630!important;color:#fff3dd!important}
[data-time=night] .m-pill{background:#ffffff24!important;color:#f4f2ff!important;box-shadow:inset 0 0 0 1.5px #ffffff40}
[data-time=night] .m-pill[data-first]:disabled{opacity:1;background:#ffffff1f!important;color:#f4f2ff80!important;box-shadow:none}
[data-time=night] .m-pill[data-first]:not(:disabled){background:linear-gradient(#fff8dc,#ffe09a)!important;color:#3d1630!important;box-shadow:0 .4em 1.4em -.3em #000a}

/* the title: day on the left, night on the right, and you start on the line */
.m-gate{position:absolute!important;left:0;right:0;bottom:max(26px,5.4vh);display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:clamp(18px,3.4vw,54px)}
.m-wing{display:flex;gap:clamp(8px,1vw,14px)}
.m-wing:first-child{justify-content:flex-end}
.m-wing:last-child .m-pill{background:#171a42!important;color:#eef0ff!important;box-shadow:0 .35em 1.1em -.35em #02021a}
.m-axis{display:grid;justify-items:center;gap:12px}
.m-big-coin{width:clamp(96px,17.5vh,230px);aspect-ratio:1;border-radius:50%;display:grid!important;place-items:center;text-align:center!important;color:#3d1630!important;background:radial-gradient(circle at 50% 50%,#0000 66%,#fff8 67% 69%,#0000 70%),linear-gradient(90deg,#ffe6a3 50%,#d5daff 50%)!important;box-shadow:0 0 0 3px #fff3cf,0 0 0 9px #ffffff38,0 1.2em 2.4em -.6em #0b0a2499;transition:scale .2s,box-shadow .2s}
.m-big-coin b{font:400 clamp(25px,4.9vh,64px)/1 var(--serif)}
.m-big-coin:hover{scale:1.04;box-shadow:0 0 0 3px #fff3cf,0 0 0 13px #ffffff4a,0 1.2em 2.4em -.6em #0b0a2499}
[data-tall-title] .m-gate{grid-template-columns:1fr 1fr;gap:18px 14px;padding:0 16px;bottom:max(22px,3.4vh)}
[data-tall-title] .m-axis{grid-column:1/3;grid-row:1}
[data-tall-title] .m-wing{flex-direction:column;align-items:stretch}
[data-tall-title] .m-wing .m-pill{padding:.72em .6em!important}
/* not much room next to the coin */
@media (max-width:760px){.meridian:not([data-tall-title]) .m-wing{flex-direction:column}.meridian:not([data-tall-title]) .m-wing:first-child{align-items:flex-end}.meridian:not([data-tall-title]) .m-wing:last-child{align-items:flex-start}.meridian:not([data-tall-title]) .m-wing .m-pill{min-width:9.6em}}

/* two people, two phones: Day's half is yours, and the code lies on the other one */
.m-meet{--k:min(8.8vw,20vh);--c:min(7.4vw,15.5vh);position:absolute!important;inset:0;display:grid;grid-template-columns:1fr 1fr;padding-top:var(--sky,0)}
.m-meet section{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(10px,2.6vh,30px);min-width:0;min-height:0;padding:10px 16px;text-align:center;color:var(--ink)}
.m-hither{grid-area:1/1}
.meridian:not([data-wide]) .m-meet{--k:min(18.6vw,13vh);--c:min(15.4vw,10.6vh);grid-template:var(--cut) 1fr/1fr;padding:0}
.meridian:not([data-wide]) .m-hither{grid-area:2/1}
.meridian:not([data-wide]) .m-meet .m-tool{color:#f4f2ff}
[data-wide][data-small] .m-meet .m-tool{background:#fbe6d2cc}
.m-code,.m-pad{display:grid;grid-template-columns:repeat(4,var(--k));gap:calc(var(--k)*.12)}
.m-pad{grid-template-columns:repeat(5,var(--c));gap:calc(var(--c)*.13)}
.m-nook,.m-letter{display:block!important;position:relative;--card:calc(var(--k)/9.86);height:calc(var(--k)*1.28);border-radius:calc(var(--k)*.096);font-size:var(--card)}
.m-nook{background:#02021a33;box-shadow:inset 0 2px 7px #02021a8c,inset 0 0 0 1px #02021a40,0 1px 0 #ffffff1f}
.m-nook .m-card{position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 1px 0 #ffffff33,0 .5em 1.4em -.3em #02021ae6}
.m-letter{--card:calc(var(--c)/9.86);height:calc(var(--c)*1.28);border-radius:calc(var(--c)*.096);transition:opacity .2s,translate .15s}
.m-letter .m-card{box-shadow:inset 0 1px 0 #ffffff66,0 .5em 1.3em -.35em #5a1f2ab3}
.m-letter:not(:disabled):hover{translate:0 -4px}
.m-letter:disabled{opacity:.26}
.m-said{font-size:clamp(14px,2vh,22px);min-height:1.4em;max-width:24em;text-wrap:balance}
.m-said button{text-decoration:underline;text-underline-offset:.18em;font-weight:750}
[data-state=here] .m-after{opacity:0;pointer-events:none;transition:opacity .3s}
[data-state=asking] .m-nook{animation:m-busy .5s ease-in-out infinite alternate}
.m-where{font-size:clamp(16px,2.5vh,28px);font-weight:650}
.m-qr{width:min(21vh,17vw);aspect-ratio:1;border-radius:calc(var(--k)*.096);overflow:hidden;background:#fff6e4;transition:opacity .3s}
.m-qr:empty{opacity:0}
.m-dots{display:block;width:100%;height:100%;fill:#1c2158}
.meridian:not([data-wide]) .m-qr{width:min(44vw,21vh)}
.m-meet .m-after{margin-top:0}

/* and what the other one is doing */
.m-company{display:inline-flex;align-items:center;gap:.6em;min-height:1.5em;font-weight:650}
.m-company[hidden]{visibility:hidden}
.m-company i{width:.95em;aspect-ratio:1;border-radius:50%;background:#1c2158;box-shadow:0 0 0 .2em #1c215833;transition:opacity .4s}
[data-time=night] .m-company i{background:#e9ebff;box-shadow:0 0 0 .2em #e9ebff33}
.m-company[data-gone] i{opacity:.3}
.m-with-them{justify-self:start;font-size:clamp(14px,1.9vh,24px)}

/* three out of seven */
.m-choose{position:absolute!important;inset:0;display:flex;flex-direction:column;color:var(--ink);padding:clamp(12px,2.4vh,26px) clamp(12px,2.6vw,40px)}
.m-choose header{flex:none;text-align:center;padding-bottom:clamp(8px,1.4vh,14px)}
.m-screen h2{font:400 clamp(27px,4.7vh,64px)/1.04 var(--serif);text-wrap:balance}
.m-choose h2{font-size:clamp(25px,min(4.7vh,8.7vw),64px)}
@media (max-height:480px) and (min-width:560px){.m-choose{padding-top:9px;padding-bottom:7px}.m-choose header{padding-bottom:6px}.m-choose footer{padding-top:4px}.m-choose .m-words{padding-block:.6em!important}.m-choose .m-hours{padding:3px}.m-choose .m-go{padding-block:.5em!important}}
.m-offers{flex:1 1 0;min-height:0;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:16px;padding-inline:calc((100% - var(--cols)*18.72*var(--em) - (var(--cols) - 1)*16px)/2 - 1px)}
.m-offer{display:block!important;flex:none;border-radius:calc(.5*var(--em));transition:translate .18s,opacity .25s,box-shadow .18s;font-weight:inherit}
.m-offer .m-whole{transition:box-shadow .18s}
/* It takes as much room as it needs to be read, over whatever is next to it. */
.m-offers:not([data-list]) .m-offer{position:relative;width:calc(18.72*var(--em));height:calc(24*var(--em))}
.m-offers:not([data-list]) .m-whole{position:absolute;left:0;top:0;height:auto;min-height:100%}
.m-offers:not([data-list]) .m-offer[data-low] .m-whole{top:auto;bottom:0}
.m-offers:not([data-list]) [data-full] .m-pic{min-height:7.6em}
.m-offer:has(>[data-full]){z-index:2}
.m-offer:hover{translate:0 -3px}
.m-offer[aria-pressed=true] .m-whole{box-shadow:inset 0 1px 0 #fff,inset 0 -.5em 0 var(--edge),0 0 0 3px #fffbe8,0 0 0 6px #c98a24,0 0 34px 6px #ffd77fb3}
.m-offer[data-rest]{opacity:.55}
[data-settled] .m-offer{translate:none;cursor:default!important}
[data-settled] .m-offer[data-rest]{opacity:.2}
[data-settled] .m-go{visibility:hidden}
.m-choose footer{flex:none;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px;padding-top:clamp(8px,1.5vh,16px)}
.m-tally{display:flex;align-items:center;justify-content:center;gap:clamp(12px,1.6vw,26px);font-size:clamp(15px,2.1vh,26px)}
.m-pips{display:flex;gap:.5em}
.m-pips i{width:1.15em;aspect-ratio:.86;border-radius:.6em .6em .16em .16em;box-shadow:inset 0 0 0 .13em currentColor;opacity:.42;transition:background .2s,opacity .2s}
.m-pips [data-on]{opacity:1;background:#c98a24;box-shadow:inset 0 0 0 .13em #8a5a10}
[data-time=night] .m-pips [data-on]{background:#ffe9ae;box-shadow:none}
.m-tally .m-stock{background:var(--ink);color:var(--ground)}
.m-go{justify-self:end}
.m-hours{display:flex;gap:4px;justify-self:start;padding:4px;border-radius:3em;background:#3d16301f;font-size:clamp(14px,1.75vh,24px)}
.m-hours button{padding:.5em 1.25em;border-radius:3em;text-align:center;font-weight:700}
.m-hours [aria-checked=true]{background:#1c2158!important;color:#f4f2ff!important}

/* a list, on a phone */
.m-offers[data-list]{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));justify-content:stretch;align-content:start;gap:8px 10px;overflow:hidden auto;overscroll-behavior:contain;touch-action:pan-y;margin:0 -12px;padding:4px 12px 8px}
.m-offers[data-list] .m-offer{display:grid!important}
.m-offers[data-more]{-webkit-mask-image:linear-gradient(#000 calc(100% - 34px),#0000);mask-image:linear-gradient(#000 calc(100% - 34px),#0000)}
.m-offers[data-list] .m-whole{width:100%;height:100%;min-height:8.2em;flex-direction:row}
.m-offers[data-list] .m-offer:not([aria-pressed=true]) .m-whole{box-shadow:inset 0 1px 0 #fff,inset 0 -.4em 0 var(--edge),0 .5em 1em -.4em #1b071688}
.m-offers[data-list] .m-pic{flex:0 0 26%;align-self:stretch;aspect-ratio:auto;max-width:none;margin:.85em .95em 1.25em .95em!important}
.m-offers[data-list] .m-pic img{transform:translateY(3%) scale(1.03);transform-origin:50% 100%}
.m-offers[data-list] .m-words{flex:1 1 0;min-width:0;align-content:center;justify-items:start;text-align:left;padding:.85em 1em 1.2em 0;gap:.5em}
.m-offers[data-list] .m-name{font-size:min(1.7em,calc(11.5em/var(--n)))}
[data-wide] .m-offers[data-list] .m-name{padding-right:2em;white-space:normal;text-wrap:balance;line-height:1}
.m-offers[data-list] .m-row{padding:0}
.m-narrow footer{grid-template-columns:1fr auto;gap:8px 10px}
.m-narrow .m-hours{grid-column:1/3;justify-self:stretch}
.m-narrow .m-with-them{grid-column:1/3;justify-self:center}
.m-narrow .m-hours button{flex:1}
.m-narrow footer>span{display:none}
.m-narrow .m-tally{justify-content:flex-start}

/* how it ended */
.m-end{position:absolute!important;left:0;right:0;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,1.6vh,16px);text-align:center;padding:var(--sky,0) 22px 0;color:var(--ink);font-size:clamp(14px,2vh,25px)}
.m-end h2{font-size:clamp(46px,10vh,144px);line-height:.95}
.m-end p{max-width:34em;text-wrap:balance}
.m-why-it{font:400 1.5em/1.2 var(--serif)}
.m-why-it :is(.m-bit,.m-with){display:inline}
.m-why-it .m-sign{width:1.05em;height:1.05em;vertical-align:-.18em}
.m-three{display:flex;gap:clamp(8px,1.4vw,18px);margin-bottom:clamp(2px,1vh,12px)}
/* the same blocks of stone as on the table, or the hollow where one stood */
.m-three span{--stone:#fff6e6;--shade:#eed7b8;--edge:#c59b6e;--inlay:#c98a24;display:grid;place-items:center;padding-bottom:4px;width:clamp(74px,min(16vh,27vw),164px);aspect-ratio:.98;border-radius:6px;background:linear-gradient(165deg,var(--stone) 20%,var(--shade));box-shadow:inset 0 1px 0 #fff,inset 0 -5px 0 var(--edge),0 1.1em 2em -.8em #0008}
[data-time=night] .m-three span{--stone:#eceeff;--shade:#b9c0ec;--edge:#737bc2;--inlay:#5f69bd}
.m-three i{display:block;position:relative;width:68%;aspect-ratio:1.06;border-radius:50em 50em 3px 3px;overflow:hidden;outline:1.5px solid var(--inlay);outline-offset:3px;background:linear-gradient(#f3a283,#fbdcc0)}
[data-time=night] .m-three i{background:linear-gradient(#1c2158,#4a4b9a)}
.m-three i::after{content:'';position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 .5em 1em -.2em #1b071680,inset 0 0 0 1px #1b07162e}
.m-three img{position:absolute;inset:auto 0 0;width:100%;height:100%;object-fit:contain;object-position:50% 100%;transform:translateY(4%) scale(.98)}
.m-three [data-gone]{--inlay:#3d163045;background:linear-gradient(#0000001f,#00000038);box-shadow:inset 0 2px 7px #00000040}
[data-time=night] .m-three [data-gone]{--inlay:#ffffff45}
.m-three [data-gone] i,[data-time=night] .m-three [data-gone] i{background:none}
.m-three [data-gone] i::after{display:none}
.m-three [data-gone] img{filter:grayscale(1) contrast(.7);opacity:.36}
.m-after{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:clamp(6px,1.4vh,16px)}

/* --- Pages ----------------------------------------------------------------------------------- */
.m-dialog{position:fixed;inset:0;margin:auto!important;border:0;padding:0;width:min(1180px,calc(100vw - 24px));height:min(860px,calc(100dvh - 24px));max-width:none;max-height:none;border-radius:22px;overflow:hidden;color:var(--ink);background:linear-gradient(#2a2e6c,#1b1e50);box-shadow:0 30px 80px -20px #000c,inset 0 1px 0 #ffffff33;font-size:15px}
.m-dialog[open]{display:flex;flex-direction:column}
.m-dialog:focus-visible{outline:none}
.m-dialog::backdrop{background:#0a0a26b8}
.m-dialog header{flex:none;display:flex;align-items:center;gap:14px;padding:16px 18px 12px 26px}
.m-dialog h2{font:400 31px/1 var(--serif);margin-right:auto!important}
.m-dialog .m-shut{background:#ffffff1c}
.m-dialog .m-shut:hover{background:#ffffff3d}
.m-page{flex:1 1 auto;min-height:0;overflow:hidden auto;overscroll-behavior:contain;touch-action:pan-y;padding:6px 26px 26px}
.m-dialog:is([data-kind=menu],[data-kind=ask],[data-kind=tale]){width:min(430px,calc(100vw - 24px));height:fit-content;max-height:calc(100dvh - 24px)}
.m-dialog[data-kind=pile]{height:fit-content;max-height:min(860px,calc(100dvh - 24px))}
.m-dialog[data-kind=ask] p{padding-bottom:6px}
.m-dialog[data-kind=tale]{width:min(560px,calc(100vw - 24px))}
.m-dialog[data-kind=rules]{width:min(820px,calc(100vw - 24px))}
.m-choices{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.m-tabs{display:flex;gap:2px;padding:3px;border-radius:3em;background:#0b0f3366}
.m-tabs button{padding:.45em 1.05em;border-radius:3em;font-weight:650}
.m-tabs :is([aria-selected=true],[aria-checked=true]){background:#fff6e4!important;color:#3d1630!important}
.m-shelf{--em:13px;display:grid;align-items:start;grid-template-columns:repeat(auto-fill,calc(18.72*var(--em)));gap:18px;justify-content:center}
.m-shelf .m-whole{box-shadow:inset 0 1px 0 #ffffff40,0 .8em 1.6em -.8em #000a}
.m-shelf .m-whole[data-kind=project]{box-shadow:inset 0 1px 0 #fff,inset 0 -.5em 0 var(--edge),0 .8em 1.6em -.8em #000a}
.m-small[data-unmet] .m-pic{opacity:.34;filter:grayscale(1)}
button.m-telling{display:block;border-radius:1.15em}
/* it gets taller, sooner than that its picture gets too small */
.m-telling .m-whole[data-full]{height:auto;min-height:26.2em}
.m-telling [data-full] .m-pic{min-height:8.6em}
:is(.m-telling,.m-one):focus-visible{outline:none!important}
:is(.m-telling,.m-one):focus-visible .m-card{outline:3px solid #fff;outline-offset:3px}
/* a small one, lifted off its page */
.m-lift{position:fixed;z-index:9;pointer-events:none;font-size:var(--em)}
.m-lift .m-whole{width:100%;height:100%;box-shadow:inset 0 1px 0 #ffffff40,0 0 0 1px #0000002e,0 1.4em 3.6em -.4em #000d}
.m-low{--em:14px;--card:13px;grid-template-columns:repeat(auto-fill,128px);gap:14px}
button.m-one{display:block;width:100%;height:calc(12.8*var(--card))}
.m-letters{--of:7;--card:calc((min(1180px,100vw - 24px) - 72px - (var(--of) - 1)*14px)/var(--of)/9.86);grid-template-columns:repeat(var(--of),calc(9.86*var(--card)))}
@media (max-width:1000px){.m-letters{--of:5}}
.m-dialog[data-kind=rules] section{display:grid;grid-template-columns:232px 1fr;gap:26px;align-items:center;padding:18px 0;border-top:1px solid var(--rule)}
.m-dialog[data-kind=rules] section:first-child{border:0;padding-top:4px}
.m-dialog[data-kind=rules] section>div:last-child{grid-column:2}
.m-dialog h3{font:400 24px/1.1 var(--serif);margin-bottom:.3em!important}
.m-page section p{max-width:34em;text-wrap:pretty;color:#e4e3fb}
.m-page section p+p{margin-top:.6em}
.m-show-it{display:flex;gap:10px;justify-content:center;align-items:center;--u:.8;--t:11px;--w:88px;--h:108px}
.m-lying{display:block;position:relative;width:var(--w);height:var(--h)}
.m-lying .m-tile .m-pic{bottom:22%}
.m-lying .m-tile[data-kind=project] .m-pic{bottom:auto;height:62%}
.m-lying .m-tile .m-lines{display:none}
.m-lying .m-back{border-radius:9px;box-shadow:0 0 0 1.5px #ffffff3d}
.m-lit{display:grid!important;place-items:center;border-radius:50%;background:#ffffff14;color:#fff3dc}
.m-lit svg{width:58%;height:58%}
.m-keys kbd{font:700 14px/1 Manrope,sans-serif;min-width:30px;padding:9px 0 10px;text-align:center;border-radius:8px;background:#ffffff1a;box-shadow:0 2px 0 #0b0f33aa,inset 0 0 0 1px #ffffff2b}
.m-lying[data-lit] .m-tile{box-shadow:0 0 0 2.5px var(--ring),0 0 1.4em .2em var(--halo)}
.m-round{display:block;width:84px;height:84px}
.m-plain{display:grid;place-items:center;border-radius:22px;background:#ffffff14}
.m-plain>.m-sign{width:46px;height:46px}
.m-corner-of{font-size:21px}
.m-dialog .m-key-to{display:block!important}
.m-key-to ul{list-style:none;padding:0;margin-top:12px!important;display:grid;grid-template-columns:1fr 1fr;gap:16px 30px}
.m-key-to li{display:grid;grid-template-columns:42px 1fr;gap:14px;align-items:center}
.m-dialog .m-keys{gap:10px 30px}
.m-key-to li>.m-sign{width:42px;height:42px;padding:8px;border-radius:12px;background:#0b0f3380}
.m-key-to b{display:block;font-weight:750}
.m-key-to span{display:block;color:var(--soft);font-size:.94em;line-height:1.35;text-wrap:balance}
.m-show-it .m-lights{--u:1;gap:8px}
.m-thanks{border-top:1px solid var(--rule);padding-top:18px;color:var(--soft)}
.m-list{display:grid;gap:4px;margin:0 -10px}
.m-list button{display:flex;align-items:baseline;justify-content:space-between;gap:16px;padding:.72em 1em;border-radius:14px;font-size:17px;font-weight:650;transition:background .15s}
.m-list button:hover{background:#ffffff1f}
.m-list small{font-size:14px;font-weight:550;color:var(--soft)}
@media (max-height:480px){.m-list button{padding:.4em 1em;font-size:15px}.m-dialog header{padding-top:10px;padding-bottom:6px}.m-dialog h2{font-size:25px}.m-page{padding-bottom:14px}.m-list{grid-template-columns:1fr 1fr}}
@media (max-width:900px) and (min-height:481px){.m-dialog[data-kind=cards] header{flex-wrap:wrap}.m-dialog[data-kind=cards] h2{flex:1}.m-dialog[data-kind=cards] .m-choices{order:3;flex:0 0 100%}}
.m-tale{list-style:none;padding:0;display:grid;gap:2px}
.m-tale .m-shows{font-size:.98em;font-weight:600}
.m-tale .m-sign{width:1.7em;height:1.7em}
.m-tale li{padding:.42em .9em;border-radius:12px;border-left:4px solid #ffcf86;background:#ffffff0f}
.m-tale li[data-of=night]{border-color:#8f97f0}
@media (max-width:640px){
.m-dialog header{padding:12px 12px 10px 18px;flex-wrap:wrap;gap:10px}
.m-dialog h2{font-size:27px;flex:1}
.m-dialog .m-choices{order:3;flex:0 0 100%;gap:8px}
.m-dialog .m-tabs button{padding:.5em min(.82em,2vw);font-size:clamp(11px,3.5vw,14px)}
.m-page{padding:4px 18px 20px}
.m-dialog[data-kind=rules] section{grid-template-columns:1fr;gap:12px;justify-items:start}
.m-dialog[data-kind=rules] section>div:last-child{grid-column:1}
.m-key-to ul{grid-template-columns:1fr;gap:13px}
.m-low{--card:min(15px,calc((100vw - 74px)/19.72));grid-template-columns:repeat(auto-fill,calc(9.86*var(--card)))}
.m-letters{--of:3;--card:calc((100vw - 88px)/29.58);grid-template-columns:repeat(3,calc(9.86*var(--card)))}
}

/* two people, one screen */
.m-curtain{position:absolute;inset:0;z-index:300;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;text-align:center;padding:24px;color:var(--ink);background:linear-gradient(var(--s1),var(--s2) 60%,var(--s3))}
.m-curtain .m-emblem{width:min(24vh,42vw);box-shadow:0 0 0 min(2vh,12px) #ffffff24,0 0 0 min(4.6vh,30px) #ffffff14}
.m-curtain h2{font:400 clamp(30px,5.6vh,56px)/1.05 var(--serif);text-wrap:balance}
.m-curtain p{font-size:17px;margin:.6em 0 1.5em!important;color:var(--soft)}

@media (prefers-reduced-motion:reduce){.meridian *,.meridian *::after{animation:none!important;transition-duration:.01s!important;transition-delay:0s!important}.m-thing[data-tip] :is(.m-tile,.m-orb,.m-small),.m-slot[data-tip],.m-lane[data-tip],button[data-tip]{box-shadow:0 0 0 4px #fff!important}}
`;
