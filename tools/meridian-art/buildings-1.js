// The projects, as small buildings. One to eleven.
export default {
  robot: {
    // A house with a face of little lights. A third of them don't work.
    ink: { 1: '#efd9c6', 2: '#f6eadb', 3: '#3f7f86', 4: '#2b5a66', 5: '#d9a03f', 15: '#ffb347' },
    finish: 'if(m==15){s.light=vec3(3.2,1.35,.3)*(night>.5?1.5:.95);}',
    scene: `
      U(box(p-vec3(0.,.07,0.),vec3(1.08,.07,1.08),.02),1);
      U(box(p-vec3(0.,.19,0.),vec3(.94,.06,.94),.02),2);
      U(box(p-vec3(0.,.55,0.),vec3(.56,.32,.52),.05),3);
      door(p-vec3(0.,.25,.52),.13,.24);
      win(vec3(-p.z,p.y,p.x)-vec3(-.22,.42,.56),.075,.16);
      win(vec3(-p.z,p.y,p.x)-vec3(.22,.42,.56),.075,.16);
      U(cyl(p-vec3(0.,.92,0.),.26,.07,.01),5);
      U(box(p-vec3(0.,1.4,0.),vec3(.74,.43,.6),.1),2);
      vec3 f=p-vec3(0.,1.4,.6);
      S(box(f,vec3(.61,.3,.035),.03),4);
      vec2 c=clamp(floor(f.xy/.135),vec2(-4.,-2.),vec2(3.,1.)),g=f.xy-(c+.5)*.135;
      int lamp=hash(vec3(c+7.3,2.))>.36?15:12;
      U(max(box2(g,vec2(.042))-.008,abs(f.z+.03)-.014),lamp);
      // ears and aerials
      vec3 e=p-vec3(0.,1.4,0.);e.x=abs(e.x)-.76;
      U(cyl(e.yxz,.17,.05,.015),3);
      U(stick(p,vec3(.42,1.8,-.1),vec3(.42,2.2,-.1),.016),5);U(ball(p-vec3(.42,2.24,-.1),.055),3);
      U(stick(p,vec3(-.42,1.8,-.1),vec3(-.42,2.05,-.1),.016),5);U(ball(p-vec3(-.42,2.09,-.1),.055),3);
      for(float i=0.;i<3.;i++)U(box(p-vec3(0.,.035+i*.07,1.13-i*.1),vec3(.24,.035+i*.035,.1),.005),2);
    `
  },
  brain: {
    // Two halves of one labyrinth, with somewhere quiet in the middle.
    ink: { 1: '#f1dfd0', 2: '#fbf1e6', 3: '#d9708a', 4: '#8f3e63', 8: '#d9708a' },
    scene: `
      U(cyl(p-vec3(0.,.07,0.),1.36,.07,.02),1);
      U(cyl(p-vec3(0.,.17,0.),1.24,.05,.015),2);
      // each half folds in on itself
      vec3 q=facing(p);
      vec3 h=q;float side=sign(h.x);h.x=abs(h.x)-.1;
      float an=atan(h.z,h.x+.06),r=length(vec2(h.x+.05,h.z*.86));
      r+=.05*sin(an*5.+side*.4)*smoothstep(.12,.5,r)+.03*sin(an*9.+2.)*smoothstep(.5,.9,r);
      float w=.2,id=clamp(floor(r/w+.5),1.,5.);
      float wall=abs(r-id*w)-.055;
      float ga=1.05*sin(id*2.4+side)+.1;
      wall=max(wall,.075/max(r,.2)-abs(an-ga));
      wall=max(wall,-h.x);
      wall=max(wall,r-1.05);
      U((max(wall,abs(p.y-.36)-.15)-.02)*.6,3);
      // the quiet place
      U(cyl(p-vec3(0.,.24,0.),.2,.03,.01),2);
      vec3 c=p-vec3(0.,.27,0.);c.xz=turn(c.xz,6.);
      U(cyl(c-vec3(.14,.17,0.),.018,.17,.004),2);
      U(dome(p-vec3(0.,.61,0.),.2),4);U(cyl(p-vec3(0.,.61,0.),.215,.018,.006),2);
      U(ball(p-vec3(0.,.84,0.),.03),5);
      for(float i=0.;i<2.;i++)U(box(facing(p)-vec3(0.,.035+i*.07,1.4-i*.12),vec3(.2,.035+i*.035,.12),.005),2);
    `
  },
  office: {
    // Four who work here, and a tower each.
    ink: { 1: '#efd6c2', 2: '#f8ebdd', 3: '#e0a63c', 4: '#c8523f', 14: '#2f7f86', 15: '#5a4a8f' },
    scene: `
      U(box(p-vec3(0.,.07,0.),vec3(1.12,.07,1.12),.02),1);
      U(box(p-vec3(0.,.56,0.),vec3(.66,.44,.66),.02),2);
      U(box(p-vec3(0.,1.02,0.),vec3(.73,.04,.73),.012),1);
      door(p-vec3(0.,.14,.66),.15,.3);
      win(p-vec3(-.36,.34,.66),.07,.2);win(p-vec3(.36,.34,.66),.07,.2);
      vec3 s=vec3(-p.z,p.y,p.x);
      win(s-vec3(-.3,.34,.66),.07,.2);win(s-vec3(0.,.34,.66),.07,.2);win(s-vec3(.3,.34,.66),.07,.2);
      vec3 a=p-vec3(-.72,0.,-.72);U(cyl(a-vec3(0.,.8,0.),.27,.8,.01),1);U(cone(a-vec3(0.,1.58,0.),.36,.0,.52,.0),3);U(ball(a-vec3(0.,2.12,0.),.035),5);
      vec3 b=p-vec3(.74,0.,-.66);U(cyl(b-vec3(0.,.7,0.),.25,.7,.01),1);U(cone(b-vec3(0.,1.38,0.),.34,.0,.48,.0),14);
      vec3 c=p-vec3(-.66,0.,.74);U(cyl(c-vec3(0.,.62,0.),.25,.62,.01),1);U(cone(c-vec3(0.,1.22,0.),.34,.0,.5,.0),4);
      vec3 d=p-vec3(.78,0.,.78);U(cyl(d-vec3(0.,.44,0.),.23,.44,.01),1);U(cone(d-vec3(0.,.86,0.),.31,.0,.44,.0),15);
      win(a-vec3(0.,1.14,.27),.055,.17);
      win(vec3(-b.z,b.y,b.x)-vec3(0.,1.0,.25),.055,.15);
      win(c-vec3(0.,.74,.25),.055,.16);
      win(d-vec3(0.,.42,.23),.05,.13);win(vec3(-d.z,d.y,d.x)-vec3(0.,.42,.23),.05,.13);
      flag(p-vec3(0.,1.05,0.),.62,4);
    `
  },
  odysseus: {
    // Home from a wall of doors, some of which opened.
    ink: { 1: '#ecd2bd', 2: '#f8ecdf', 3: '#fbf1e2', 4: '#c8523f', 9: '#7b4630', 10: '#2f8a98' },
    scene: `
      U(cyl(p-vec3(0.,.06,0.),1.36,.06,.02),1);
      U(cyl(p-vec3(0.,.075,0.),1.24,.055,.0),10);
      // the stand
      for(float i=-1.;i<=1.;i++){U(box(p-vec3(i*.56,.27,0.),vec3(.1,.2,.26),.01),2);}
      // the hull
      vec3 h=p-vec3(0.,.92,0.);
      float sheer=.12+.34*h.x*h.x*.7;
      float hull=max(egg(h-vec3(0.,.1,0.),vec3(1.2,.62,.38)),h.y-sheer);
      U(hull,9);
      U(max(egg(h-vec3(0.,.1,0.),vec3(1.225,.645,.4)),abs(h.y-sheer+.045)-.03),4);
      // prow and stern
      U(horn(p,vec3(1.02,1.12,0.),vec3(1.24,1.62,0.),.075,.04),9);U(ball(p-vec3(1.25,1.68,0.),.06),5);
      U(horn(p,vec3(-1.02,1.12,0.),vec3(-1.26,1.5,0.),.075,.05),9);U(horn(p,vec3(-1.26,1.5,0.),vec3(-1.1,1.68,0.),.05,.025),9);
      // the mast, and a sail full of wind
      U(stick(p,vec3(0.,1.,0.),vec3(0.,2.42,0.),.03),9);
      U(stick(p,vec3(0.,2.24,-.66),vec3(0.,2.24,.66),.024),9);
      vec3 s=p-vec3(.05,1.75,0.);
      float full=.27*(1.-s.z*s.z/.4)*(1.-pow(abs(s.y+.1)/.62,2.));
      float sail=max(box2(s.zy,vec2(.62-.08*(s.y+.45),.46)),abs(s.x-full)-.014)*.6;
      U(sail,abs(s.z)<.13?4:3);
      // oars
      vec3 o=p;float k=clamp(floor(o.x/.22+.5),-3.,3.);o.x-=k*.22;
      U(stick(o,vec3(0.,1.,.3),vec3(-.08,.42,.88),.014),9);
      U(egg(o-vec3(-.09,.36,.93),vec3(.02,.1,.045)),9);
    `
  },
  moodscape: {
    // A mountain that looks calm.
    ink: { 1: '#efd6c4', 2: '#fbf3ea', 3: '#8a4a6b', 4: '#c8523f', 8: '#54866a', 15: '#ff7a2f' },
    finish: 'if(m==15){s.light=vec3(3.6,.85,.12)*(night>.5?1.7:1.3);}if(m==3){float t=smoothstep(1.1,1.2,p.y+.07*sin(atan(p.z,p.x)*7.)+.05*sin(atan(p.z,p.x)*3.+1.));s.color=mix(mix(ink[3].rgb,ink[4].rgb,.35*smoothstep(1.1,.0,p.y)),ink[2].rgb,t);}',
    scene: `
      U(cyl(p-vec3(0.,.06,0.),1.42,.06,.02),1);
      float an=atan(p.z,p.x);
      float m=robe(p-vec3(0.,.1,0.),1.24,.3,1.62,1.75)-.03*sin(an*7.)*smoothstep(1.6,.5,p.y)*step(.12,p.y);
      m=bite(m,ball(p-vec3(0.,1.84,0.),.3),.06);
      U(m*.8,3);
      U(cyl(p-vec3(0.,1.55,0.),.24,.03,.01),15);
      // a road round it, and people who live there anyway
      vec3 h=p-vec3(.86,.12,.72);
      U(box(h-vec3(0.,.16,0.),vec3(.17,.16,.14),.008),2);U(wedge(h.zyx-vec3(0.,.32,0.),.19,.17,.19,.0),4);
      win(h-vec3(0.,.12,.14),.035,.08);win(vec3(-h.z,h.y,h.x)-vec3(0.,.12,.17),.035,.08);
      vec3 i=p-vec3(.38,.12,1.12);
      U(box(i-vec3(0.,.12,0.),vec3(.13,.12,.12),.008),2);U(wedge(i-vec3(0.,.24,0.),.16,.15,.14,.0),4);
      win(i-vec3(0.,.08,.12),.03,.07);
      U(cypress(p-vec3(1.18,.1,.36),.5,.09),8);U(cypress(p-vec3(1.26,.1,.12),.38,.08),8);
      U(cypress(p-vec3(.0,.1,1.28),.42,.08),8);U(cypress(p-vec3(-.22,.1,1.27),.3,.07),8);
    `
  },
  ecomute: {
    // The station of the great wheel.
    ink: { 1: '#efd8c5', 2: '#f8ecdf', 3: '#3d8f7a', 4: '#e0a63c', 9: '#6d4a35', 14: '#c8523f' },
    scene: `
      U(box(p-vec3(0.,.07,0.),vec3(1.24,.07,.86),.02),1);
      U(box(p-vec3(0.,.3,-.1),vec3(1.06,.17,.5),.015),2);
      vec3 q=p-vec3(0.,.14,.4);float k=clamp(floor(q.x/.42+.5),-2.,2.);q.x-=k*.42;
      win(q,.13,.12);
      vec3 e=vec3(-p.z,p.y,p.x)-vec3(.1,.14,1.06);win(e,.16,.12);
      // the wheel
      vec3 w=p-vec3(0.,1.42,-.1);
      float R=length(w.xy);
      U(length(vec2(R-.86,w.z))-.05,3);
      U(max(abs(R-.78)-.012,abs(w.z)-.03),4);
      vec2 s=turn(w.xy,18.);
      U(max(max(length(vec2(s.y,w.z))-.008,R-.8),.08-R),5);
      U(cyl(w.xzy,.11,.09,.02),4);U(cyl(w.xzy,.05,.16,.01),14);
      // what holds it up
      vec3 l=w;l.z=abs(l.z)-.17;
      U(stick(l,vec3(0.,0.,0.),vec3(-.5,-1.,.1),.034),9);U(stick(l,vec3(0.,0.,0.),vec3(.5,-1.,.1),.034),9);
      // lamps on the rim
      vec2 g=turn(w.xy*rot(.17),9.);
      U(length(vec3(g.x-.86,g.y,abs(w.z)-.06))-.034,6);
      peg(p-vec3(.7,.47,.22),14);peg(p-vec3(-.62,.47,.26),3);
      for(float i=0.;i<3.;i++)U(box(p-vec3(-.84,.14+i*.055,.86-i*.1),vec3(.17,.055+i*.055,.1),.004),1);
    `
  },
  femme: {
    // Two sides that open like one book.
    ink: { 1: '#efd6c4', 2: '#f8ecdf', 3: '#d98a94', 4: '#2f7480', 14: '#a83f58', 10: '#e2b565' },
    scene: `
      U(box(p-vec3(0.,.07,0.),vec3(1.1,.07,1.1),.02),1);
      U(box(p-vec3(-.03,.18,-.03),vec3(.98,.05,.98),.015),2);
      vec3 a=p-vec3(.06,.2,-.86);
      U(slab(arch(a.xy,.82,1.12),a.z,.09,.015),3);
      S(slab(arch(a.xy-vec2(0.,.0),.62,1.1),a.z-.12,.07,.0),14);
      vec3 b=vec3(-p.z,p.y,p.x)-vec3(-.06,.2,-.86);
      U(slab(arch(b.xy,.82,1.12),b.z,.09,.015),4);
      S(slab(arch(b.xy,.62,1.1),b.z-.12,.07,.0),4);
      win(a-vec3(0.,.42,.05),.2,.5);win(b-vec3(0.,.42,.05),.2,.5);
      U(cyl((a-vec3(0.,1.45,.06)).xzy,.13,.02,.006),5);U(cyl((b-vec3(0.,1.45,.06)).xzy,.13,.02,.006),5);
      for(float i=0.;i<4.;i++){U(box(a-vec3(0.,.05+i*.05,.56-i*.13),vec3(.3,.05+i*.05,.09),.004),2);U(box(b-vec3(0.,.05+i*.05,.56-i*.13),vec3(.3,.05+i*.05,.09),.004),2);}
      // one piano between them
      vec3 f=p-vec3(.52,.23,.52);
      U(cyl(f-vec3(0.,.05,0.),.24,.05,.02),2);U(cyl(f-vec3(0.,.09,0.),.2,.02,.0),10);
      U(horn(f,vec3(0.,.1,0.),vec3(0.,.42,0.),.03,.012),5);U(ball(f-vec3(0.,.46,0.),.045),5);
    `
  },
  reachy: {
    // It looks at whoever is at the door.
    ink: { 1: '#efd8c5', 2: '#fbf4ec', 3: '#fbf4ec', 4: '#e0a63c', 14: '#5a4a8f' },
    scene: `
      U(cyl(p-vec3(0.,.07,0.),1.16,.07,.02),1);
      U(cyl(p-vec3(0.,.18,0.),1.,.05,.015),14);
      U(cone(p-vec3(0.,.22,0.),.52,.4,.42,.02),2);
      vec3 f=facing(p);
      door(f-vec3(0.,.22,.5),.13,.18);
      U(cyl(p-vec3(0.,.67,0.),.46,.045,.015),5);
      // the head
      vec3 h=f-vec3(0.,1.22,0.);h.yz*=rot(.12);
      U(egg(h,vec3(.74,.6,.64)),3);
      for(float i=-1.;i<=1.;i+=2.){vec3 e=h-vec3(i*.27,.02,.54);
        e.xz*=rot(i*.38);
        U(cyl(e.xzy,.2,.09,.02),14);U(cyl((e-vec3(0.,0.,.09)).xzy,.145,.02,.006),6);}
      // two aerials that move when it's happy
      vec3 a=h;float s=sign(a.x);a.x=abs(a.x);
      U(horn(a,vec3(.26,.5,-.1),vec3(.33,.78,-.14),.03,.018),5);
      U(horn(a,vec3(.33,.78,-.14),vec3(.5+.05*s,.98,-.16),.018,.014),5);U(ball(a-vec3(.5+.05*s,1.,-.16),.05),14);
      U(tree1,0);
    `
      .replace('U(tree1,0);', 'tree(p-vec3(1.,.1,-.1),.34,.13,8);tree(p-vec3(-.1,.1,1.),.26,.11,8);')
  },
  smartpot: {
    // Someone lives under the flower.
    ink: { 1: '#efd8c5', 2: '#f8ecdf', 3: '#cf6a48', 4: '#e58c66', 8: '#4f8a5a', 14: '#f0b9c4', 15: '#e0a63c' },
    scene: `
      U(cyl(p-vec3(0.,.06,0.),1.12,.06,.02),1);
      U(cyl(p-vec3(0.,.15,0.),.74,.05,.02),3);
      U(cone(p-vec3(0.,.18,0.),.52,.74,.78,.015),3);
      U(cyl(p-vec3(0.,1.02,0.),.84,.11,.025),4);
      S(cyl(p-vec3(0.,1.1,0.),.7,.1,.0),9);
      vec3 f=facing(p);
      door(f-vec3(-.02,.2,.56),.13,.28);
      vec3 w=f;w.xz*=rot(.75);win(w-vec3(0.,.42,.62),.085,.18);
      w=f;w.xz*=rot(-.75);win(w-vec3(0.,.42,.62),.085,.18);
      // what grows in it
      U(horn(p,vec3(0.,1.,0.),vec3(.06,1.55,.02),.05,.035),8);U(horn(p,vec3(.06,1.55,.02),vec3(-.02,1.95,.0),.035,.028),8);
      vec3 l=f-vec3(.0,1.2,0.);l.x=abs(l.x);l.xy*=rot(.62);
      U(egg(l-vec3(.36,.0,0.),vec3(.36,.045,.17))*.8,8);
      vec3 l2=f-vec3(.03,1.5,0.);l2.x=-abs(l2.x);l2.xy*=rot(-.8);
      U(egg(l2-vec3(-.24,.0,.06),vec3(.24,.035,.12))*.8,8);
      vec3 h=f-vec3(-.02,2.04,.03);h.yz*=rot(-.95);
      vec3 q=h;q.xz=turn(q.xz,9.);
      U(egg(q-vec3(.25,0.,0.),vec3(.17,.035,.085))*.8,14);
      U(egg(h,vec3(.13,.075,.13)),15);
    `
  },
  company: {
    // Everything here is growing.
    ink: { 1: '#efd6c2', 2: '#f8ecdf', 3: '#e6b7a0', 8: '#4f8a5a', 14: '#79a865', 10: '#3f98a8', 15: '#d9708a' },
    scene: `
      U(cyl(p-vec3(0.,.06,0.),1.4,.06,.02),1);
      for(float i=0.;i<4.;i++){
        float r=1.16-i*.27,y=.12+i*.42;
        U(cyl(p-vec3(0.,y+.2,0.),r,.21,.015),i==1.||i==3.?3:2);
        // a hedge round every floor
        vec3 q=p-vec3(0.,y+.43,0.);float n=floor(r*17.);q.xz=(rot(i*.3)*q.xz);q.xz=turn(q.xz,n);
        U(ball(q-vec3(r-.09,.02,0.),.082)*.9,mod(i,2.)<.5?8:14);
        vec3 w=p-vec3(0.,y,0.);w.xz=turn(rot(.785)*w.xz,floor(r*9.));
        if(i<3.)win(vec3(w.z,w.y-.07,w.x-r),.06,.12);
      }
      // the heart of it, and the water that comes out
      vec3 t=p-vec3(0.,1.78,0.);
      U(stick(t,vec3(0.),vec3(0.,.3,0.),.04),9);
      U(ball(t-vec3(0.,.44,0.),.24),8);U(ball(t-vec3(.17,.34,.1),.15),14);U(ball(t-vec3(-.1,.36,.18),.14),14);U(ball(t-vec3(.05,.6,-.05),.15),14);
      vec3 f=facing(p);
      for(float i=0.;i<4.;i++){float r=1.16-i*.27,y=.12+i*.42;U(box(f-vec3(0.,y+.215,r+.004),vec3(.085,.215,.02),.008),10);U(box(f-vec3(0.,y+.425,r-.12),vec3(.085,.01,.14),.004),10);}
      U(cyl(f-vec3(0.,.12,1.25),.2,.02,.01),10);
    `
  },
  council: {
    // A round table, so nobody sits at the head of it.
    ink: { 1: '#efd8c5', 2: '#fbf1e6', 3: '#4a5f96', 4: '#c8523f', 15: '#ffcf7a' },
    finish: 'if(m==15){s.light=night*vec3(3.,1.5,.45)*1.6;}',
    scene: `
      for(float i=0.;i<4.;i++)U(cyl(p-vec3(0.,.05+i*.09,0.),1.36-i*.13,.05,.012),mod(i,2.)<.5?1:2);
      vec3 q=p;q.xz=turn(rot(.16)*q.xz,12.);q.x-=.8;
      U(cone(q-vec3(0.,.36,0.),.078,.062,.82,.0),2);
      U(cyl(q-vec3(0.,.385,0.),.098,.03,.01),2);U(cyl(q-vec3(0.,1.19,0.),.098,.03,.01),2);
      U(max(cyl(p-vec3(0.,1.29,0.),.93,.075,.012),-(length(p.xz)-.68)),2);
      U(max(cyl(p-vec3(0.,1.39,0.),.98,.03,.01),-(length(p.xz)-.68)),1);
      // the roof is open to whatever they might be missing
      vec3 d=p-vec3(0.,1.2,0.);
      float shell=max(max(abs(length(d*vec3(1.,1.25,1.))-.93)-.026,-(d.y-.2)),-(length(d.xz)-.27));
      U(shell*.8,3);
      U(length(vec2(length(d.xz)-.27,d.y-.71))-.035,5);
      // the table, the lamp and the ones who disagree
      U(cyl(p-vec3(0.,.55,0.),.32,.02,.006),4);U(cyl(p-vec3(0.,.46,0.),.06,.09,.0),9);
      U(ball(p-vec3(0.,.66,0.),.085),15);
      vec3 s=p-vec3(0.,.36,0.);s.xz=turn(s.xz,8.);peg(s-vec3(.48,0.,0.),4);
    `
  }
};
