// The projects, as small buildings. Twelve to twenty-three.
export default {
  joker: {
    // Three points to its hat, one for each of its selves.
    ink: { 1: '#efd6c4', 2: '#fbf1e6', 3: '#c8455a', 4: '#4a3f8c', 14: '#e0a63c', 15: '#2f8a7f' },
    finish: 'if(m==13){vec2 u=vec2(atan(p.z,p.x)*3.8197,(p.y-.2)*3.6);vec2 k=floor(vec2(u.x+u.y,u.x-u.y));s.color=mod(k.x+k.y,2.)<.5?ink[2].rgb:(mod(k.x,2.)<.5?ink[3].rgb:ink[4].rgb);}',
    scene: `
      U(cyl(p-vec3(0.,.06,0.),1.2,.06,.02),1);
      U(cyl(p-vec3(0.,.15,0.),1.04,.05,.015),2);
      U(cyl(p-vec3(0.,.62,0.),.66,.44,.01),13);
      U(cyl(p-vec3(0.,1.08,0.),.74,.05,.015),14);
      vec3 f=facing(p);
      U(slab(arch(f.xy-vec2(0.,.2),.21,.3),f.z-.65,.035,.01),2);U(slab(arch(f.xy-vec2(0.,.2),.15,.29),f.z-.68,.012,.0),9);
      // the hat
      vec3 h=p-vec3(0.,1.1,0.);
      vec3 a=vec3(-.62,1.02,.36),b=vec3(.36,.98,-.68),c=vec3(.66,.86,.66);
      float A=min(horn(h,vec3(-.12,.12,.08),vec3(-.36,.82,.2),.52,.2),horn(h,vec3(-.36,.82,.2),a,.2,.045));
      float B=min(horn(h,vec3(.1,.12,-.14),vec3(.18,.84,-.36),.5,.2),horn(h,vec3(.18,.84,-.36),b,.2,.045));
      float C=min(horn(h,vec3(.12,.1,.12),vec3(.36,.6,.36),.5,.19),horn(h,vec3(.36,.6,.36),c,.19,.045));
      A=max(A,-h.y);B=max(B,-h.y);C=max(C,-h.y);
      U(A*.8,3);U(B*.8,4);U(C*.8,15);
      U(ball(h-a-vec3(-.03,-.03,.0),.085),5);U(ball(h-b-vec3(.03,-.03,-.02),.085),5);U(ball(h-c-vec3(.02,-.03,.02),.085),5);
    `
  },
  voice: {
    // Say three words into the horn.
    ink: { 1: '#e6cdbd', 2: '#f6eadc', 3: '#4a3f8c', 4: '#2f7f86', 14: '#c8523f' },
    scene: `
      U(cyl(p-vec3(0.,.06,0.),1.14,.06,.02),1);
      U(cone(p-vec3(0.,.1,0.),.52,.36,1.22,.015),2);
      U(cyl(p-vec3(0.,1.36,0.),.5,.05,.015),1);
      U(cyl(p-vec3(0.,1.52,0.),.42,.13,.01),2);
      vec3 f=facing(p);
      door(f-vec3(0.,.12,.5),.14,.26);
      win(f-vec3(.0,.78,.415),.065,.15);
      vec3 w=p-vec3(0.,1.46,0.);w.xz=turn(rot(.785)*w.xz,8.);win(vec3(w.z,w.y,w.x-.42),.05,.08);
      // a hat for a roof
      vec3 h=p-vec3(0.,1.64,0.);
      float brim=cone(h,.62,.5,.06,.01);
      float hat=min(horn(h,vec3(0.,.02,0.),vec3(.04,.46,-.04),.44,.17),horn(h,vec3(.04,.46,-.04),vec3(.26,.78,-.24),.17,.02));
      U(brim,3);U(max(hat,-h.y)*.85,3);U(ball(h-vec3(.29,.79,-.27),.05),5);
      // the horn that listens
      vec3 a=vec3(-.3,1.02,.3),b=vec3(-.96,1.3,.72);
      vec3 q=p-a;vec3 v=normalize(b-a);float t=dot(q,v),L=length(b-a);float r=length(q-v*t);
      float k=clamp(t/L,0.,1.);float R=.05+.42*pow(k,2.4);
      U(max(max(abs(r-R)-.016,-t),t-L)*.55,5);
      U(max(max(r-R+.02,abs(t-L*.55)-.01),-t)*.6,14);
      U(length(vec2(r-.47,t-L))-.02,5);
      tree(p-vec3(.72,.1,-.24),.3,.13,8);tree(p-vec3(.86,.1,.14),.22,.1,8);
    `
  },
  forge: {
    // Every city starts as a spark in here.
    ink: { 1: '#e2c6b4', 2: '#f3e2d2', 3: '#3d4766', 4: '#a8503f', 15: '#ff8a35' },
    finish: 'if(m==15){s.light=vec3(3.8,1.1,.16)*(night>.5?1.7:1.25);}if(m==4){float r=floor(p.y*11.);vec2 u=vec2(p.x+p.z+mod(r,2.)*.09,p.y*11.);float g=min(abs(fract(u.x*5.5)-.5),abs(fract(u.y)-.5)*.6);s.color*=.82+.3*hash(vec3(floor(u.x*5.5),r,1.));}',
    scene: `
      U(box(p-vec3(0.,.07,0.),vec3(1.22,.07,1.02),.02),1);
      U(box(p-vec3(.1,.52,-.06),vec3(.82,.4,.62),.012),2);
      vec3 r=p-vec3(.1,.92,-.06);
      U(max(wedge(r.zyx,.76,.52,.92,.0),-max(wedge(r.zyx-vec3(0.,-.07,0.),.76,.52,1.,.0),0.)),3);
      // the mouth
      vec3 m=p-vec3(.06,.14,.56);
      S(slab(arch(m.xy,.3,.28),m.z,.42,.0),7);
      U(slab(arch(m.xy,.29,.28),m.z+.4,.01,.0),15);
      U(ball((m-vec3(0.,.02,-.2))*vec3(1.,2.4,1.),.22)*.45,15);
      vec3 s=vec3(-p.z,p.y,p.x);
      port(s-vec3(.06,1.12,.92+.1),.1);
      win(s-vec3(-.18,.38,.92),.075,.2);win(s-vec3(.28,.38,.92),.075,.2);
      // the chimney
      U(box(p-vec3(-.78,1.02,-.3),vec3(.2,.9,.2),.01),4);U(box(p-vec3(-.78,1.94,-.3),vec3(.25,.05,.25),.01),2);
      U(box(p-vec3(-.78,1.99,-.3),vec3(.13,.02,.13),.0),15);
      // the anvil
      vec3 a=p-vec3(.72,.14,.82);
      U(box(a-vec3(0.,.07,0.),vec3(.1,.07,.09),.01),9);
      U(box(a-vec3(0.,.19,0.),vec3(.05,.05,.05),.008),12);U(box(a-vec3(.02,.26,0.),vec3(.14,.035,.07),.01),12);U(horn(a,vec3(-.1,.265,0.),vec3(-.25,.275,0.),.035,.008),12);
    `
  },
  tones: {
    // Twelve windows, in the order you know by heart.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#c8453f', 4: '#8f2f3f', 15: '#ffc163' },
    scene: `
      U(box(p-vec3(0.,.06,0.),vec3(.92,.06,.92),.02),1);
      U(box(p-vec3(0.,.16,0.),vec3(.74,.05,.74),.015),2);
      U(box(p-vec3(0.,1.08,0.),vec3(.5,.88,.5),.03),3);
      U(box(p-vec3(0.,1.98,0.),vec3(.58,.05,.58),.015),2);
      vec3 b=p-vec3(0.,2.02,0.);
      U(max(length(b*vec3(1.,1.35,1.))-.46,-b.y)*.8,3);
      U(cyl(b-vec3(0.,.37,0.),.05,.05,.01),5);U(ball(b-vec3(0.,.45,0.),.05),5);
      for(int k=0;k<2;k++){
        vec3 q=k==0?p-vec3(0.,1.24,.5):vec3(-p.z,p.y-1.24,p.x-.5);
        S(box(q,vec3(.4,.58,.02),.02),4);
        vec2 c=clamp(floor(q.xy/vec2(.24,.28)+vec2(.5,0.)),vec2(-1.,-2.),vec2(1.,1.));
        vec3 g=vec3(q.xy-c*vec2(.24,.28)-vec2(0.,.14),q.z);
        U(cyl((g+vec3(0.,0.,.012)).xzy,.098,.02,.008),2);
        U(cyl((g-vec3(0.,0.,.006)).xzy,.07,.012,.006),6);
      }
      door(p-vec3(0.,.2,.5),.13,.2);
      win(vec3(-p.z,p.y-.2,p.x-.5)-vec3(0.,.1,0.),.1,.12);
    `
  },
  helpqueue: {
    // Keep to the stairs. Someone will see you soon.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#e6b7a0', 4: '#3d8f7a', 14: '#c8523f', 15: '#4a5f96' },
    scene: `
      U(box(p-vec3(0.,.06,0.),vec3(1.24,.06,1.24),.02),1);
      // the first flight, up along the front
      U(steps(p-vec3(-1.06,.1,.86),12.,.155,.062,.2),2);
      U(box(p-vec3(.95,.5,.86),vec3(.2,.4,.2),.006),2);
      // the second, up along the side and out of sight
      U(steps(vec3(.66-p.z,p.y-.1,p.x-.95),11.,.155,.062,.2)-0.,2);
      U(max(steps(vec3(.66-p.z,p.y-.82,p.x-.95),11.,.155,.062,.2),-(p.y-.82)),2);
      U(box(p-vec3(.95,.5,-.19),vec3(.2,.4,.86),.006),2);
      // what they're queuing for
      U(box(p-vec3(-.12,.8,-.12),vec3(.86,.7,.78),.012),3);
      U(box(p-vec3(-.12,1.53,-.2),vec3(.94,.04,.86),.012),2);
      vec3 k=p-vec3(-.28,1.56,-.32);
      U(box(k-vec3(0.,.22,0.),vec3(.4,.22,.36),.01),2);U(spire(k-vec3(0.,.44,0.),4.,.5,.36),4);U(ball(k-vec3(0.,.83,0.),.035),5);
      door(k-vec3(-.12,.0,.36),.08,.17);win(k-vec3(.16,.12,.36),.06,.08);win(vec3(-k.z,k.y,k.x-.4)-vec3(0.,.12,0.),.07,.08);
      win(p-vec3(-.6,.95,.66),.07,.17);win(p-vec3(-.2,1.05,.66),.07,.17);win(p-vec3(.24,1.14,.66),.07,.1);
      // and them
      peg(p-vec3(-.82,.24,.86),14);peg(p-vec3(-.51,.36,.86),4);peg(p-vec3(-.2,.485,.86),15);peg(p-vec3(.11,.61,.86),14);peg(p-vec3(.42,.73,.86),5);peg(p-vec3(.92,.9,.82),4);
      peg(p-vec3(.95,1.08,.3),15);peg(p-vec3(.95,1.26,-.16),14);
    `
  },
  balatro: {
    // A house of cards. It has a very good hand.
    ink: { 1: '#efd8c5', 2: '#fdf8f0', 3: '#cf4548', 4: '#2f3a63', 14: '#2f7f86' },
    scene: `
      U(cyl(p-vec3(0.,.06,0.),1.34,.06,.02),1);
      U(cyl(p-vec3(0.,.14,0.),1.22,.03,.012),14);
      vec3 q=p-vec3(0.,.17,0.);
      float H=.6,A=.36;
      for(float row=0.;row<3.;row++){
        float n=3.-row,y=row*(H*.94+.03);
        for(float i=0.;i<n;i++){
          float x=(i-(n-1.)*.5)*.62;
          vec3 c=q-vec3(x,y,0.);float s=c.x>0.?1.:-1.;c.x=abs(c.x);
          // two cards that lean on each other
          vec3 k=c-vec3(.15,H*.47,0.);k.xy*=rot(-.31);
          U(box(k,vec3(.011,H*.5,A),.006),2);
          float u=abs(k.z)*1.25+abs(k.y);
          U(max(u-.13,abs(k.x)-.0135),s>0.?3:4);
          vec2 e=abs(vec2(k.z,k.y))-vec2(A-.07,H*.5-.08);
          U(max(abs(e.x)*1.2+abs(e.y)-.032,abs(k.x)-.0135),s>0.?3:4);
        }
        if(n>1.)for(float i=0.;i<n-1.;i++){float x=(i-(n-2.)*.5)*.62;U(box(q-vec3(x,y+H*.94+.012,0.),vec3(.3,.011,A),.006),2);}
      }
    `
  },
  founders: {
    // Not finished, on purpose.
    ink: { 1: '#efd8c5', 2: '#f8ecdf', 3: '#e0a63c', 4: '#c8523f', 14: '#4a5f96', 9: '#9a6a48' },
    scene: `
      U(box(p-vec3(0.,.06,0.),vec3(1.24,.06,1.24),.02),1);
      // two floors done, one begun
      vec3 b=p-vec3(-.12,.12,.12);
      U(box(b-vec3(0.,.3,0.),vec3(.72,.3,.72),.01),2);
      door(b-vec3(-.3,.0,.72),.12,.24);win(b-vec3(.06,.18,.72),.08,.18);win(b-vec3(.42,.18,.72),.08,.18);
      vec3 s=vec3(-b.z,b.y,b.x-.72);win(s-vec3(-.4,.18,0.),.08,.18);win(s-vec3(0.,.18,0.),.08,.18);win(s-vec3(.4,.18,0.),.08,.18);
      U(box(b-vec3(0.,.63,0.),vec3(.78,.03,.78),.008),1);
      vec3 c=b-vec3(0.,.92,0.);vec3 g=c;g.xz=abs(g.xz);
      U(box(vec3(abs(g.x-.34)-.32,g.y,g.z-.66),vec3(.045,.27,.045),.004),2);
      U(box(vec3(g.x-.66,g.y,abs(g.z-.34)-.32),vec3(.045,.27,.045),.004),2);
      U(box(b-vec3(0.,1.21,0.),vec3(.78,.03,.78),.008),1);
      U(box(b-vec3(-.42,1.36,-.3),vec3(.3,.13,.42),.006),4);
      U(box(b-vec3(-.5,1.55,-.45),vec3(.2,.08,.24),.006),4);
      // the crane
      vec3 k=p-vec3(.74,.12,-.98);
      vec3 l=k;l.y=mod(l.y,.2)-.1;
      float mast=box(k-vec3(0.,1.05,0.),vec3(.09,1.05,.09),.0);
      float frame=min(length(abs(k.xz)-.075)-.016,max(min(abs(abs(l.x)-abs(l.y)*.8)*.75,abs(abs(l.z)-abs(l.y)*.8)*.75)-.008,abs(max(abs(k.x),abs(k.z))-.075)-.012));
      U(max(frame,mast)*.7,3);
      U(box(k-vec3(0.,2.12,0.),vec3(.12,.08,.12),.01),14);
      U(stick(k,vec3(.14,2.2,-.14),vec3(-1.02,2.2,1.02),.03),3);
      U(box(k-vec3(.15,2.14,-.15),vec3(.09,.09,.09),.01),1);
      U(stick(k,vec3(0.,2.2,0.),vec3(0.,2.42,0.),.02),3);U(stick(k,vec3(0.,2.42,0.),vec3(-.86,2.22,.86),.008),3);
      U(stick(k,vec3(-.86,2.2,.86),vec3(-.86,1.66,.86),.007),12);
      U(box(k-vec3(-.86,1.56,.86),vec3(.13,.1,.13),.008),5);
      peg(p-vec3(.3,1.36,.5),14);peg(p-vec3(1.02,.12,.8),4);
    `
  },
  jammin: {
    // Every pipe is a track.
    ink: { 1: '#efd8c5', 2: '#fdf6ec', 3: '#5a3f8c', 4: '#8a4a9c', 12: '#2b2136' },
    scene: `
      U(box(p-vec3(0.,.06,0.),vec3(1.22,.06,1.22),.02),1);
      vec3 f=facing(p);
      U(max(cyl(p-vec3(0.,.44,0.),.98,.34,.02),-(f.z*-1.)-.52),3);
      U(max(cyl(p-vec3(0.,.8,0.),1.03,.035,.012),-(f.z*-1.)-.56),2);
      // the pipes
      float n=9.;float an=atan(f.x,-(f.z-.42))/.27;float i=clamp(floor(an+.5),-4.,4.);
      for(float j=-1.;j<=1.;j++){float k=clamp(i+j,-4.,4.);float a=k*.27;
        vec3 c=f-vec3(sin(a)*.98,.8,.42-cos(a)*.98);float h=1.3-abs(k)*.19;
        U(cyl(c-vec3(0.,h*.5+.06,0.),.105,h*.5,.008),5);
        U(cone(c-vec3(0.,.0,0.),.05,.105,.1,.0),5);
        U(cyl(c-vec3(0.,h+.055,0.),.085,.02,.0),12);
        S(slab(arch(vec2(c.x,c.y-.2),.05,.06),c.z-.1,.05,.0),12);}
      // the keys, which are also the way in
      vec3 k=f-vec3(0.,.12,.62);
      for(float s=0.;s<3.;s++)U(box(k-vec3(0.,.05+s*.09,.5-s*.18),vec3(.72,.05+s*.0,.1),.004),2);
      U(box(k-vec3(0.,.14,.1),vec3(.72,.14,.2),.004),2);
      vec3 b=k-vec3(0.,.29,.24);float kk=clamp(floor(b.x/.2+.5),-3.,3.);
      if(abs(kk-.0)>.1||true){vec3 z=b;z.x-=kk*.2;U(box(z-vec3(0.,.02,-.1),vec3(.045,.03,.16),.006),12);}
      vec3 l=k-vec3(0.,.1,.6);float w=abs(fract(l.x/.2)-.5)*.2;
      door(f-vec3(0.,.42,.52),.12,.16);
    `
  },
  buddy: {
    // It knows your name, and it's always the same one.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#e08a5a', 4: '#fbe6d0', 14: '#8f4a4a', 8: '#54866a' },
    scene: `
      U(cyl(p-vec3(0.,.06,0.),1.3,.06,.02),1);
      vec3 f=facing(p);
      vec3 h=f-vec3(0.,.78,0.);
      float body=max(egg(h,vec3(.86,.78,.8)),-(f.y-.1));
      U(body,3);
      // ears
      vec3 e=h;e.x=abs(e.x);e-=vec3(.46,.5,.05);e.xy*=rot(.34);
      float ear=max(spire(e,4.,.27,.5),-0.);
      U(max(cone(e-vec3(0.,-.05,0.),.27,.03,.52,.02),abs(e.z)-.13),3);
      U(max(cone(e-vec3(0.,-.03,.1),.17,.02,.36,.0),abs(e.z-.1)-.05),14);
      // a face that is a door and two windows
      vec3 w=h;w.x=abs(w.x);w.xz*=rot(.42);port(w-vec3(0.,.12,.775),.1);
      U(max(egg(h,vec3(.875,.795,.815)),length((f-vec3(0.,.3,.8)).xy*vec2(1.,.92))-.36),4);
      door(f-vec3(0.,.12,.72),.15,.2);
      // the tail goes round it
      U(horn(f,vec3(.7,.2,-.3),vec3(1.06,.24,.05),.13,.12),3);U(horn(f,vec3(1.06,.24,.05),vec3(1.08,.24,.42),.12,.1),3);U(horn(f,vec3(1.08,.24,.42),vec3(.84,.24,.7),.1,.075),4);
      U(cyl(f-vec3(-.28,1.62,-.35),.09,.2,.01),14);
      tree(f-vec3(-1.02,.1,.18),.24,.12,8);tree(f-vec3(-.86,.1,.56),.16,.09,8);
    `
  },
  co: {
    // Two towers that used to be strangers.
    ink: { 1: '#efd8c5', 2: '#f8ecdf', 3: '#d9708a', 4: '#3f8f9c', 10: '#2f8a98', 14: '#e0a63c' },
    scene: `
      U(cyl(p-vec3(0.,.06,0.),1.42,.06,.02),1);
      vec3 f=facing(p);
      U(max(cyl(p-vec3(0.,.075,0.),1.3,.055,.0),abs(f.x)-.52+.05*sin(f.z*5.)),10);
      vec3 a=f-vec3(-.82,.1,0.),b=f-vec3(.82,.1,0.);
      U(cyl(a-vec3(0.,.72,0.),.34,.72,.012),2);U(cyl(a-vec3(0.,1.46,0.),.41,.045,.012),1);U(cone(a-vec3(0.,1.5,0.),.42,.0,.56,.0),3);U(ball(a-vec3(0.,2.08,0.),.035),5);
      U(cyl(b-vec3(0.,.58,0.),.34,.58,.012),2);U(cyl(b-vec3(0.,1.18,0.),.41,.045,.012),1);U(dome(b-vec3(0.,1.22,0.),.37),4);U(ball(b-vec3(0.,1.62,0.),.035),5);
      win(a-vec3(0.,1.08,.34),.06,.16);door(a-vec3(0.,.02,.34),.1,.2);
      win(b-vec3(0.,.84,.34),.06,.14);door(b-vec3(0.,.02,.34),.1,.2);
      // the bridge
      vec2 q=vec2(f.x,f.y-.1);
      float top=.72-.62*q.x*q.x*.55;
      float br=max(max(q.y-top,abs(q.x)-.62),-(length(q-vec2(0.,-.12))-.62));
      U(max(br*.8,abs(f.z)-.17),2);
      float rail=max(abs(q.y-top-.06)-.02,abs(q.x)-.55);U(max(rail,abs(abs(f.z)-.155)-.016)*.8,1);
      // halfway
      peg(f-vec3(-.1,.8,.0),3);peg(f-vec3(.1,.8,.0),4);
      tree(f-vec3(-.9,.1,.76),.24,.12,8);tree(f-vec3(1.02,.1,.62),.2,.1,8);
    `
  },
  clones: {
    // The same house four times. They've already started to differ.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#4a5f96', 4: '#c8523f', 14: '#e0a63c', 15: '#2f7f86' },
    scene: `
      U(box(p-vec3(0.,.06,0.),vec3(1.32,.06,.92),.02),1);
      vec3 s=p-vec3(0.,.12,.72);
      for(float i=0.;i<4.;i++){
        float x=(i-1.5)*.62,y=.12+(3.-i)*.17;
        U(box(p-vec3(x,y*.5+.06,0.),vec3(.31,y*.5,.8),.006),1);
        vec3 h=p-vec3(x,y+.06,-.16);
        U(box(h-vec3(0.,.42,0.),vec3(.245,.42,.42),.008),2);
        U(wedge(h-vec3(0.,.83,0.),.29,.34,.46,.0),3);
        U(box(h-vec3(.12,1.12,-.2),vec3(.045,.14,.045),.004),i==2.?4:1);
        door(h-vec3(-.08,.0,.42),.065,.15);
        win(h-vec3(.12,.12,.42),.04,.08);
        if(i==0.){win(h-vec3(-.09,.5,.42),.05,.12);win(h-vec3(.09,.5,.42),.05,.12);}
        if(i==1.)port(h-vec3(0.,.6,.42),.1);
        if(i==2.)win(h-vec3(0.,.48,.42),.12,.12);
        if(i==3.){win(h-vec3(-.09,.5,.42),.05,.12);win(h-vec3(.09,.5,.42),.05,.12);port(h-vec3(0.,.94,.44),.05);}
        vec3 w=vec3(-h.z,h.y,h.x-.245);if(i==3.){win(w-vec3(-.15,.45,0.),.06,.14);win(w-vec3(.15,.45,0.),.06,.14);}
      }
      flag(p-vec3(-.93,1.76,-.2),.36,4);
      peg(p-vec3(.93,.24,.46),14);
    `
  },
  studio: {
    // North light, and one frame that is still empty.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#e6b7a0', 4: '#c8523f', 14: '#2f7f86', 15: '#f2d3bb' },
    scene: `
      U(box(p-vec3(0.,.06,0.),vec3(1.26,.06,1.1),.02),1);
      vec3 b=p-vec3(-.08,.12,-.2);
      U(box(b-vec3(0.,.42,0.),vec3(1.,.42,.7),.01),2);
      // three saw teeth
      vec3 r=b-vec3(0.,.84,0.);
      for(float i=-1.;i<=1.;i++){vec3 t=r-vec3(i*.667,0.,0.);
        float tooth=max(max(dot(vec2(t.x+.333,t.y),normalize(vec2(-.56,.667))),t.x-.31),-t.y);
        U(max(tooth,abs(t.z)-.72),4);
        U(box(t-vec3(.312,.25,0.),vec3(.006,.2,.63),.0),6);
        for(float j=-1.;j<=2.;j++)U(box(t-vec3(.318,.25,j*.42-.21),vec3(.008,.21,.014),.0),2);}
      door(b-vec3(-.62,.0,.7),.15,.3);
      vec3 s=vec3(-b.z,b.y,b.x-1.);win(s-vec3(-.3,.2,0.),.12,.24);win(s-vec3(.24,.2,0.),.12,.24);
      // the frame
      vec3 f=p-vec3(.42,.62,.72);f.yz*=rot(-.2);
      float o=max(abs(max(abs(f.x)-.4,abs(f.y)-.48))-.055,abs(f.z)-.035)-.012;
      U(o,5);U(box(f-vec3(0.,0.,-.02),vec3(.38,.46,.01),.0),15);
      vec3 l=p-vec3(-.62,.12,.92);
      U(box(l-vec3(0.,.14,0.),vec3(.16,.012,.12),.004),9);U(stick(l,vec3(-.13,.0,.09),vec3(-.13,.14,.09),.012),9);U(stick(l,vec3(.13,.0,.09),vec3(.13,.14,.09),.012),9);U(stick(l,vec3(.13,.0,-.09),vec3(.13,.14,-.09),.012),9);
      U(ball(l-vec3(-.06,.18,.02),.035),14);U(ball(l-vec3(.04,.18,-.03),.035),4);U(ball(l-vec3(.08,.18,.05),.03),5);
    `
  }
};
