// The projects, as small buildings. The last eleven.
export default {
  wiggy: {
    // Built straight. Then it heard music.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#2f7f86', 4: '#e0a63c', 14: '#c8523f' },
    finish: 'if(m==2){float y=p.y*5.6;float k=fract(y);if(k<.13)s.color=ink[3].rgb;}',
    scene: `
      U(cyl(p-vec3(0.,.06,0.),1.14,.06,.02),1);
      U(cyl(p-vec3(0.,.15,0.),.86,.05,.015),2);
      vec3 q=facing(p);
      q.y*=1.14;float t=clamp((q.y-.2)/1.7,0.,1.);
      q.x-=.2*sin(q.y*3.7)*smoothstep(0.,.35,t);q.z-=.05*cos(q.y*3.7)*smoothstep(0.,.35,t);
      vec3 g=q;g.xz=turn(rot(.3927)*g.xz,8.);
      float R=mix(.5,.3,t);
      U(max((g.x-R)*.92,abs(q.y-1.05)-.87)*.72,2);
      U((max(length(q.xz)-.45,abs(q.y-1.96)-.05)-.01)*.75,3);
      // little lattice windows, all the way up
      for(float i=0.;i<4.;i++){vec3 w=q-vec3(0.,.5+i*.34,mix(.5,.3,clamp((.3+i*.34)/1.7,0.,1.)));win(w,.062-.004*i,.12);}
      door(q-vec3(0.,.2,.5),.12,.1);
      // an onion on top
      vec3 o=q-vec3(0.,2.0,0.);
      float r=.3*sqrt(max(0.,1.-pow((o.y-.18)/.26,2.)))*step(o.y,.3);
      U(melt(egg(o-vec3(0.,.17,0.),vec3(.33,.24,.33)),horn(o,vec3(0.,.3,0.),vec3(0.,.58,0.),.13,.012),.14)*.8,3);
      U(ball(o-vec3(0.,.6,0.),.035),5);
      U(cypress(p-vec3(.86,.1,-.16),.62,.11),8);U(cypress(p-vec3(.9,.1,.16),.42,.09),8);
    `
  },
  olive: {
    // The door is where you'd expect the pimento to be.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#7f9a3f', 4: '#c8453f', 14: '#5f7a35' },
    finish: 'if(m==3){s.coat=1.;s.rough=.28;}',
    scene: `
      U(cyl(p-vec3(0.,.06,0.),1.3,.06,.02),1);
      U(cyl(p-vec3(0.,.16,0.),1.02,.06,.015),2);
      vec3 f=facing(p);
      vec3 o=f-vec3(0.,1.0,0.);o.yz*=rot(-.0);
      float body=egg(o,vec3(.82,.84,.98));
      U(max(body,-(f.y-.2)),3);
      // the hole, its rim, and what's in it
      vec3 h=o-vec3(0.,-.1,.93);
      S(slab(length(h.xy)-.36,h.z,.2,.03),7);
      U(max(abs(length(h.xy)-.37)-.035,abs(h.z+.03)-.05)-.01,4);
      U(egg(h-vec3(0.,.0,-.2),vec3(.35,.35,.16)),4);
      door(h-vec3(0.,-.24,-.055),.12,.16);
      U(steps(vec3(1.34-f.z,f.y-.1,f.x),5.,.1,.13,.2)*.9,2);
      vec3 w=o;w.x=-abs(w.x);w.xz*=rot(-1.1);
      port(w-vec3(0.,.16,.875),.09);
      // the stick
      vec3 a=vec3(-.98,1.98,-.2),b=vec3(.98,.5,.1);
      U(stick(o+vec3(0.,1.,0.),vec3(.38,1.55,-.1),vec3(.98,2.12,-.24),.03),5);U(ball(o+vec3(0.,1.,0.)-vec3(1.02,2.15,-.25),.085),4);
      U(stick(o+vec3(0.,1.,0.),vec3(-.5,.8,.1),vec3(-1.02,.32,.24),.03),5);
      tree(f-vec3(-.98,.1,-.36),.34,.15,8);tree(f-vec3(1.04,.1,.3),.24,.12,8);
    `
  },
  olivio: {
    // Every bird here goes out with a message and comes back with somebody.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#c8694a', 8: '#7f9468', 9: '#7a5a42', 14: '#93a87c', 4: '#7d3b52' },
    scene: `
      U(cyl(p-vec3(0.,.06,0.),1.36,.06,.02),1);
      vec3 f=facing(p);
      vec3 t=f-vec3(-.36,0.,-.05);
      U(cone(t-vec3(0.,.1,0.),.5,.42,1.32,.01),2);
      U(cyl(t-vec3(0.,1.46,0.),.52,.04,.012),1);
      U(cone(t-vec3(0.,1.5,0.),.58,.12,.36,.0),3);U(cyl(t-vec3(0.,1.92,0.),.11,.08,.005),2);U(cone(t-vec3(0.,2.,0.),.17,.0,.18,.0),3);
      // the holes
      for(float r=0.;r<3.;r++){vec3 q=t-vec3(0.,.74+r*.24,0.);q.xz=turn(rot(r*.2)*q.xz,15.);
        float R=mix(.5,.42,(.64+r*.24)/1.32);
        vec3 w=vec3(q.z,q.y,q.x-R);S(slab(arch(w.xy,.05,.05),w.z,.1,.0),7);U(box(w-vec3(0.,-.02,.03),vec3(.065,.012,.035),.004),1);}
      door(t-vec3(0.,.1,.49),.11,.2);
      // doves
      vec3 d=f-vec3(-.02,1.55,.42);U(egg(d,vec3(.11,.065,.06)),11);U(ball(d-vec3(-.1,.06,0.),.04),11);U(egg(d-vec3(.12,.02,0.),vec3(.07,.02,.04)),11);
      vec3 e=f-vec3(-.62,1.62,.34);U(egg(e,vec3(.1,.06,.055)),11);U(ball(e-vec3(.09,.055,0.),.037),11);U(egg(e-vec3(-.11,.02,0.),vec3(.065,.018,.036)),11);
      e=f-vec3(.5,.17,.78);U(egg(e,vec3(.1,.06,.055)),11);U(ball(e-vec3(-.09,.055,0.),.037),11);U(egg(e-vec3(.11,.02,0.),vec3(.065,.018,.036)),11);
      // the olive tree
      vec3 o=f-vec3(.62,.1,.12);
      U(horn(o,vec3(0.,0.,0.),vec3(.06,.32,0.),.1,.065),9);U(horn(o,vec3(.06,.32,0.),vec3(-.1,.66,.04),.065,.04),9);U(horn(o,vec3(.06,.32,0.),vec3(.22,.62,-.06),.05,.035),9);
      float leaf=min(ball(o-vec3(-.14,.84,.04),.27),min(ball(o-vec3(.26,.8,-.06),.25),ball(o-vec3(.06,1.05,-.02),.24)));
      U((leaf-.025*sin(o.x*31.)*sin(o.y*29.)*sin(o.z*33.))*.8,8);
      U(min(ball(o-vec3(-.3,.7,.14),.14),ball(o-vec3(.4,.64,.1),.13)),14);
    `
  },
  harmonize: {
    // One string sounds. Another one answers.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#2f7480', 4: '#c8523f' },
    scene: `
      U(cyl(p-vec3(0.,.06,0.),1.24,.06,.02),1);
      U(cyl(p-vec3(0.,.15,0.),1.06,.05,.015),2);
      vec3 f=facing(p);
      // a house for a foot
      U(box(f-vec3(-.1,.4,0.),vec3(.62,.2,.34),.02),2);U(box(f-vec3(-.1,.62,0.),vec3(.67,.03,.39),.01),1);
      door(f-vec3(-.42,.2,.34),.1,.18);win(f-vec3(-.08,.3,.34),.06,.12);win(f-vec3(.2,.3,.34),.06,.12);
      vec3 h=f-vec3(0.,.65,0.);
      // the pillar, the neck, the body
      vec3 a=vec3(-.56,0.,0.),b=vec3(-.62,1.52,0.),c=vec3(.38,0.,0.),d=vec3(.62,1.12,0.);
      U(horn(h,a,b,.06,.05),5);U(ball(h-b,.085),5);U(cyl(h-a-vec3(0.,.04,0.),.1,.04,.01),5);
      float neck=1e9;vec3 q=b;for(float i=1.;i<=6.;i++){float t=i/6.;vec3 n=mix(b,d,t)+vec3(0.,.2*sin(t*6.2831)-.12*sin(t*3.1416),0.);neck=min(neck,stick(h,q,n,.05));q=n;}
      U(neck,5);
      U(horn(h,c,d,.13,.075),3);
      for(float i=0.;i<9.;i++){float t=(i+.8)/9.4;
        vec3 lo=mix(a+vec3(.08,.0,0.),c,t)*0.+mix(c,d,1.-t)*1.;
        vec3 up=mix(b,d,1.-t*1.)*0.+vec3(0.);
        float x=mix(-.5,.52,(i+.5)/9.);
        float ty=(x+.62)/1.24;float top=mix(1.52,1.12,ty)+.2*sin(ty*6.2831)-.12*sin(ty*3.1416);
        float bot=x<.38?.0:(x-.38)/.24*1.12;
        U(stick(h,vec3(x,bot,0.),vec3(x,top,0.),.0085),i==3.||i==5.?4:11);}
      peg(f-vec3(.86,.2,.3),4);peg(f-vec3(.66,.2,.52),3);
    `
  },
  hedit: {
    // Whatever falls off, there is a copy of it.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#4a5f96', 4: '#e6b7a0', 14: '#c8523f' },
    scene: `
      U(cyl(p-vec3(0.,.06,0.),1.24,.06,.02),1);
      vec3 q=p-vec3(0.,.1,0.);
      U(cone(q,.58,.5,.86,.01),2);
      vec3 f=facing(q);
      door(f-vec3(0.,.02,.57),.14,.26);win(f-vec3(-.3,.46,.44),.0,.0);
      vec3 w=q;w.xz=turn(rot(.785+.6)*w.xz,5.);win(vec3(w.z,w.y-.48,w.x-.53),.07,.14);
      // the next three rings are on their way back
      vec3 a=q-vec3(.02,1.0,.02);a.xy*=rot(.09);U(cyl(a,.5,.09,.012),4);
      vec3 b=q-vec3(-.05,1.3,.06);b.xz*=rot(.4);b.zy*=rot(.13);U(cyl(b,.485,.12,.012),2);
      vec3 bw=b;bw.xz=turn(bw.xz,8.);S(slab(arch(vec2(bw.z,bw.y+.05),.05,.05),bw.x-.48,.08,.0),7);
      vec3 c=q-vec3(.08,1.62,-.02);c.xy*=rot(-.16);U(cyl(c,.52,.05,.012),4);
      vec3 d=q-vec3(0.,1.84,.02);d.xy*=rot(.12);U(cone(d,.56,.0,.52,.0),3);U(ball(d-vec3(0.,.55,0.),.04),5);
      // loose stones, still deciding
      vec3 s=f-vec3(.82,.98,.2);s.xy*=rot(.5);s.xz*=rot(.4);U(box(s,vec3(.12,.075,.09),.012),2);
      s=f-vec3(-.78,1.24,.24);s.xy*=rot(-.6);s.yz*=rot(.4);U(box(s,vec3(.1,.07,.08),.012),4);
      s=f-vec3(.74,1.42,.1);s.xy*=rot(1.1);U(box(s,vec3(.075,.055,.06),.01),2);
      s=f-vec3(-.7,.72,.42);s.xy*=rot(.9);s.xz*=rot(.6);U(box(s,vec3(.085,.06,.07),.01),2);
      U(box(p-vec3(.86,.17,.3),vec3(.13,.07,.1),.012),2);U(box(p-vec3(.72,.16,.62),vec3(.1,.06,.08),.012),4);
    `
  },
  observatory: {
    // Look long enough and the odd ones turn out to be somebody.
    ink: { 1: '#f0d8c4', 2: '#f8ecdf', 3: '#c9563f', 4: '#7d3b52' },
    scene: `
      U(cyl(p-vec3(0.,.06,0.),1.2,.06,.012),1);
      U(cyl(p-vec3(0.,.16,0.),1.08,.05,.012),2);
      vec3 q=p;
      U(cyl(p-vec3(0.,.62,0.),.74,.46,.01),1);
      U(cyl(p-vec3(0.,1.09,0.),.82,.045,.012),2);
      q.xz=turn(q.xz,10.);win(vec3(q.z,q.y-.42,q.x-.735),.08,.34);
      vec3 o=p-vec3(0.,1.13,0.);
      vec3 z=o;z.xz*=rot(.785);
      float slit=max(abs(z.z)-.13,.1-z.x);
      U(max(max(abs(length(o)-.7)-.03,-o.y),-slit),3);
      U(max(ball(o,.64),-o.y),7);
      vec3 r=o;r.xz=turn(r.xz,12.);
      U(max(max(max(abs(length(r)-.735)-.01,abs(r.z)-.011),-r.y),-slit+.02),4);
      vec3 a=vec3(.16,.2,0.),b=vec3(.86,.82,0.),v=normalize(b-a);
      U(horn(z,a,b,.07,.095),5);
      U(stick(z,b-v*.02,b+v*.02,.115),4);
      vec3 t=p-vec3(-.52,.0,1.02);
      U(cyl(t-vec3(0.,.42,0.),.17,.42,.01),2);
      U(cone(t-vec3(0.,.84,0.),.23,.0,.42,.0),3);
      U(ball(t-vec3(0.,1.28,0.),.032),5);
      win(facing(t)-vec3(0.,.46,.165),.045,.13);
      U(cypress(p-vec3(1.12,.0,.62),.95,.13),8);
      U(cypress(p-vec3(1.3,.0,.22),.66,.11),8);
    `
  },
  clawdio: {
    // It keeps the time, and now and then it takes some.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#d9583f', 4: '#a83a35', 12: '#2b2136' },
    scene: `
      U(box(p-vec3(0.,.06,0.),vec3(.98,.06,.98),.02),1);
      U(box(p-vec3(0.,.16,0.),vec3(.8,.05,.8),.015),2);
      U(box(p-vec3(0.,.86,0.),vec3(.46,.66,.46),.015),2);
      U(box(p-vec3(0.,1.52,0.),vec3(.54,.05,.54),.012),3);
      U(box(p-vec3(0.,.24,0.),vec3(.52,.05,.52),.012),3);
      door(p-vec3(0.,.28,.46),.12,.2);win(vec3(-p.z,p.y,p.x)-vec3(0.,.4,.46),.08,.16);
      for(int k=0;k<2;k++){
        vec3 c=k==0?p-vec3(0.,1.12,.46):vec3(-p.z,p.y-1.12,p.x-.46);
        U(cyl(c.xzy,.31,.035,.01),5);U(cyl((c-vec3(0.,0.,.02)).xzy,.265,.03,.004),11);
        vec2 t=turn(c.xy,12.);U(max(box2(t-vec2(.21,0.),vec2(.03,.009)),abs(c.z-.052)-.006),12);
        U(stick(c,vec3(0.,0.,.06),vec3(.0,.18,.06),.013),12);U(stick(c,vec3(0.,0.,.06),vec3(.12,.06,.06),.016),3);
      }
      // two claws, holding up nothing in particular
      vec3 f=facing(p)-vec3(0.,1.56,0.);float s=sign(f.x);f.x=abs(f.x);
      U(cyl(f-vec3(0.,.05,0.),.3,.06,.02),4);
      U(horn(f,vec3(.12,.06,0.),vec3(.42,.3,0.),.09,.075),3);
      vec3 c=f-vec3(.5,.56,0.);c.xy*=rot(-.18);
      float claw=egg(c,vec3(.25,.37,.13));
      claw=max(claw,-max(box2(c.xy*rot(.12)-vec2(-.045,.3),vec2(.045,.26)),-1.));
      claw=max(claw,-(length(c.xy-vec2(-.05,.12))-.075));
      U(claw*.8,3);
    `
  },
  bondie: {
    // Two rings. Neither of them opens.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#d9708a', 4: '#4a5f96' },
    finish: 'if(m==3){s.coat=1.;s.rough=.3;}',
    scene: `
      for(float i=0.;i<4.;i++)U(cyl(p-vec3(0.,.05+i*.1,0.),1.3-i*.2,.055,.014),mod(i,2.)<.5?1:2);
      vec3 f=facing(p)-vec3(0.,1.2,0.);
      vec3 a=f-vec3(-.27,.1,0.);a.xz*=rot(.62);
      vec3 b=f-vec3(.27,-.05,0.);b.xz*=rot(-.72);
      U(length(vec2(length(a.xy)-.6,a.z))-.1,3);
      U(max(max(abs(length(b.xy)-.6)-.1,abs(b.z)-.085)-.012,-1.),5);
      vec3 k=f+vec3(0.,.77,0.);
      U(box(k-vec3(-.27,-.0,0.),vec3(.16,.1,.14),.02),2);U(box(k-vec3(.27,-.04,0.),vec3(.16,.09,.14),.02),2);
      vec3 l=p;l.xz=turn(rot(.785)*l.xz,4.);
      U(cyl(l-vec3(1.12,.2,0.),.07,.1,.01),2);U(ball(l-vec3(1.12,.36,0.),.075),6);
    `
  },
  course: {
    // It starts at nought, and the first step is the lowest.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#4a8f7f', 4: '#c8523f', 14: '#e6b7a0' },
    scene: `
      U(box(p-vec3(0.,.06,0.),vec3(1.24,.06,1.24),.02),1);
      vec3 f=facing(p);
      // a wall with a round way through
      vec3 w=f-vec3(0.,1.08,-.2);
      float wall=max(max(length(w.xy)-1.04,-(w.y+1.)),abs(w.z)-.12)-.012;
      U(max(wall,-(length(w.xy)-.6)),3);
      U(max(abs(length(w.xy)-.61)-.045,abs(w.z)-.17)-.008,2);
      // the steps go up to it, and on
      for(float i=0.;i<6.;i++){U(box(f-vec3(0.,.1+i*.04,1.02-i*.18),vec3(.5-i*.02,.02+i*.04+.02,.1),.004),2);}
      U(box(f-vec3(0.,.3,-.42),vec3(.38,.2,.5),.006),2);
      for(float i=0.;i<4.;i++)U(box(f-vec3(0.,.52+i*.075,-.5-i*.12),vec3(.34,.04,.08),.004),14);
      peg(f-vec3(-.04,.52,-.16),4);
      U(cypress(f-vec3(-.98,.1,.26),.94,.13),8);U(cypress(f-vec3(-1.22,.1,.02),.64,.1),8);
      U(cypress(f-vec3(.98,.1,.26),.78,.12),8);U(cypress(f-vec3(1.2,.1,.02),1.0,.12),8);
      vec3 b=f;b.x=abs(b.x)-.66;U(cyl(b-vec3(0.,.24,.82),.08,.13,.01),2);U(ball(b-vec3(0.,.44,.82),.08),6);
    `
  },
  wrapped: {
    // Don't open it before the end.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#2f7f7a', 4: '#d9485a', 14: '#a8324a' },
    finish: 'if(m==3){vec2 u=abs(n.y)>.5?p.xz:(abs(n.x)>.5?p.zy:p.xy);u=mat2(.7071,-.7071,.7071,.7071)*u*6.2;vec2 g=fract(u)-.5;if(length(g)<.13)s.color=ink[2].rgb;}if(m==4){s.coat=1.;s.rough=.35;}',
    scene: `
      U(box(p-vec3(0.,.06,0.),vec3(1.14,.06,1.14),.02),1);
      U(box(p-vec3(0.,.72,0.),vec3(.78,.6,.78),.02),3);
      U(box(p-vec3(0.,1.37,0.),vec3(.86,.11,.86),.025),3);
      // the ribbon
      U(box(p-vec3(0.,.72,0.),vec3(.13,.605,.795),.004),4);U(box(p-vec3(0.,.72,0.),vec3(.795,.605,.13),.004),4);
      U(box(p-vec3(0.,1.37,0.),vec3(.13,.118,.875),.004),4);U(box(p-vec3(0.,1.37,0.),vec3(.875,.118,.13),.004),4);
      // the bow
      vec3 f=facing(p)-vec3(0.,1.52,0.);vec3 b=f;b.x=abs(b.x);
      vec3 l=b-vec3(.36,.2,0.);l.xy*=rot(-.42);
      float loop=max(abs(egg(l,vec3(.36,.2,.4)))-.02,abs(l.z)-.15);U(loop*.7,4);
      U(egg(f-vec3(0.,.1,0.),vec3(.12,.12,.16)),14);
      vec3 t=b-vec3(.36,-.0,.3);t.xz*=rot(-.5);U(box(t,vec3(.3,.012,.1),.004),4);
      // and somebody is already in
      door(p-vec3(-.44,.12,.78),.12,.26);win(p-vec3(.44,.5,.78),.1,.18);
      vec3 s=vec3(-p.z,p.y,p.x-.78);win(s-vec3(-.44,.5,0.),.1,.18);win(s-vec3(.44,.5,0.),.1,.18);
    `
  },
  openclaw: {
    // An office with the lid off, so you can see who's in.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#d98a94', 4: '#4a8f8f', 9: '#9a6a48', 14: '#e0a63c', 15: '#ffcf8a' },
    finish: 'if(m==15){s.light=vec3(2.6,1.45,.55)*(night>.5?2.4:.35);}',
    scene: `
      U(box(p-vec3(0.,.06,0.),vec3(1.24,.06,1.24),.02),1);
      vec3 b=p-vec3(-.04,.12,-.04);
      for(float i=0.;i<2.;i++){
        float y=i*.82;vec3 c=b-vec3(0.,y,0.);
        U(box(c-vec3(0.,.02,0.),vec3(.96,.035,.96),.006),2);
        U(box(c-vec3(-.93,.4,0.),vec3(.03,.4,.96),.006),i<.5?4:3);U(box(c-vec3(0.,.4,-.93),vec3(.96,.4,.03),.006),i<.5?4:3);
        // two desks on each floor, and somebody at every one
        for(float j=0.;j<2.;j++){
          vec3 d=c-(j<.5?vec3(.34,.055,-.36):vec3(-.38,.055,.42));if(j>.5)d=vec3(d.z,d.y,-d.x)*vec3(1.,1.,-1.);
          U(box(d-vec3(0.,.22,0.),vec3(.34,.018,.17),.005),9);vec3 g=d;g.xz=abs(g.xz);U(box(g-vec3(.3,.11,.135),vec3(.016,.11,.016),.002),9);
          U(box(d-vec3(-.02,.35,-.07),vec3(.15,.095,.012),.008),12);U(box(d-vec3(-.02,.35,-.056),vec3(.135,.08,.004),.004),6);U(box(d-vec3(-.02,.25,-.07),vec3(.016,.03,.012),.0),12);
          vec3 k=(d-vec3(.02,.0,.32))/1.5;D/=1.5;peg(k,i+j==1.?14:4);D*=1.5;
          U(stick(d,vec3(.25,.24,-.05),vec3(.25,.42,-.05),.008),5);U(cone(d-vec3(.25,.4,-.05),.06,.025,.07,.0),15);
        }
        vec3 w=c-vec3(-.36,.24,-.9);win(w,.13,.2);
        vec3 v=vec3(-c.z,c.y,c.x)-vec3(.4,.24,-.9);win(v,.13,.2);
        tree(c-vec3(-.7,.05,-.7),.2,.14,8);
      }
      U(steps(vec3(-(b.z-.86),b.y-.05,b.x+.72)*vec3(1.,1.,1.)-vec3(.05,0.,0.),8.,.09,.1,.13),2);
      U(box(b-vec3(.93,.4,.93),vec3(.028,.42,.028),.004),2);
    `
  }
};
