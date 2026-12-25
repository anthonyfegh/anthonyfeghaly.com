// The characters, as pieces you could pick up. Ten to eighteen.
export default {
  chairman: {
    ink: { 3: '#2f2a45', 4: '#8f2f44', 13: '#c98a66', 14: '#f3ece2', 9: '#6d4030' },
    scene: `
      U(cyl(p-vec3(0.,.05,0.),.64,.05,.02),9);
      // the chair is taller than whoever sits in it
      vec3 c=p-vec3(0.,.1,-.3);
      U(slab(arch(c.xy,.4,1.42),c.z,.05,.02),5);U(slab(arch(c.xy-vec2(0.,.06),.33,1.36),c.z-.04,.035,.01),4);
      vec2 q=turn(c.xy-vec2(0.,1.82),1.);U(ball(c-vec3(0.,1.86,0.),.05),5);
      U(robe(p-vec3(0.,.1,0.),.5,.17,1.22,1.8),3);
      // a white front, and a chain of office over it
      float body=robe(p-vec3(0.,.1,0.),.5,.17,1.22,1.8);
      if(p.z>0.)U(max(body-.006,abs(p.x)+.006-.08*clamp((p.y-.55)/.6,0.,1.)),14);
      for(float i=-6.;i<=6.;i++){float a=i*.2;vec3 l=vec3(sin(a)*.2,1.24-.34*cos(a*.95)*cos(a*.95)*cos(a*.5),0.);float r=mix(.5,.17,1.-pow(1.-clamp((l.y-.1)/1.22,0.,1.),1.8));l.z=sqrt(max(.0,r*r-l.x*l.x))+.012;U(ball(p-l,.024),5);}
      U(cyl((p-vec3(0.,.82,.31)).xzy,.055,.014,.006),5);
      U(max(cone(p-vec3(0.,1.26,0.),.15,.2,.09,.01),-(length(p.xz)-.12)),14);
      vec3 h=p-vec3(0.,1.52,.02);
      U(egg(h,vec3(.17,.2,.18)),13);
      U(max(egg(h-vec3(0.,.02,-.025),vec3(.19,.205,.19)),max(h.z-.045,-h.y-.07)),14);
      U(max(egg(h-vec3(0.,-.09,.03),vec3(.15,.17,.16)),h.y+.08-.5*abs(h.x)),14);
      arm(p,vec3(-.2,1.08,.08),vec3(-.24,.8,.32),3,13);arm(p,vec3(.2,1.08,.08),vec3(.38,.9,.3),3,13);
      // the gavel
      vec3 g=p-vec3(.44,1.02,.34);g.xy*=rot(-.35);
      U(stick(g,vec3(0.,-.2,0.),vec3(0.,.12,0.),.018),9);U(cyl((g-vec3(0.,.15,0.)).yxz,.062,.12,.012),9);U(max(abs(length((g-vec3(0.,.15,0.)).yz)-.062)-.008,abs(abs(g.x)-.085)-.012),5);
    `
  },
  intern: {
    ink: { 3: '#5f93c4', 4: '#2f4f86', 13: '#e2b08e', 14: '#c8523f', 15: '#e0a63c', 9: '#3f8a7a' },
    scene: `
      stand(p,4);
      float body=robe(p-vec3(0.,.1,0.),.48,.16,1.2,2.);
      U(body,3);
      U(max(cone(p-vec3(0.,1.25,0.),.14,.2,.09,.01),-(length(p.xz)-.11)),11);
      // a lanyard with a name on it
      vec3 l=p;l.x=abs(l.x);U(horn(l,vec3(.15,1.27,.08),vec3(.0,.94,.255),.013,.013),14);
      vec3 k=p-vec3(0.,.86,.29);k.yz*=rot(-.22);U(box(k,vec3(.075,.095,.01),.008),11);U(box(k-vec3(0.,.03,.01),vec3(.035,.035,.004),.004),3);U(box(k-vec3(0.,-.045,.01),vec3(.045,.008,.004),.002),12);
      vec3 h=p-vec3(0.,1.48,0.);
      U(egg(h,vec3(.17,.2,.175)),13);
      U(max(egg(h-vec3(0.,.03,-.02),vec3(.19,.195,.19)),-(h.y-.04-.42*h.z)),9*0+12);
      // everything there is to read
      vec3 b=h-vec3(0.,.23,0.);
      float y=0.;
      for(float i=0.;i<5.;i++){vec3 q=b-vec3(.012*sin(i*2.3),i*.075,0.);q.xz*=rot(.5*sin(i*1.9+.4));
        float w=.25-.022*i;
        U(box(q,vec3(w,.034,w*.72),.008),i==0.?14:i==1.?4:i==2.?15:i==3.?9:14);
        U(box(q-vec3(.008,0.,.008),vec3(w-.002,.024,w*.72+.002),.004),11);}
      arm(p,vec3(-.18,1.08,.05),vec3(-.36,.86,.18),3,13);arm(p,vec3(.18,1.08,.05),vec3(.36,.86,.18),3,13);
    `
  },
  blob: {
    ink: { 3: '#58b368', 4: '#3a8f58', 12: '#16261f' },
    finish: 'if(m==3){s.coat=1.;s.rough=.12;}',
    scene: `
      vec3 q=p;
      float b=egg(p-vec3(0.,.44,0.),vec3(.66,.5,.58));
      b=melt(b,egg(p-vec3(.04,1.0,0.),vec3(.44,.44,.4)),.4);
      b=melt(b,egg(p-vec3(-.05,1.42,.02),vec3(.27,.26,.25)),.34);
      b=melt(b,horn(p,vec3(-.04,1.6,.02),vec3(.13,1.88,.0),.1,.045),.2);
      // it leaves some of itself behind
      b=melt(b,egg(p-vec3(-.56,.1,.24),vec3(.3,.12,.24)),.2);
      b=melt(b,egg(p-vec3(.6,.09,.2),vec3(.26,.11,.22)),.2);
      b=melt(b,egg(p-vec3(.05,.08,.52),vec3(.34,.1,.22)),.2);
      b=melt(b,horn(p,vec3(-.4,.86,.12),vec3(-.62,1.02,.2),.13,.07),.16);
      b=melt(b,horn(p,vec3(.44,.8,.12),vec3(.66,.72,.24),.13,.07),.16);
      U(max(b,-p.y)*.9,3);
      U(egg(p-vec3(-.86,.05,.34),vec3(.1,.05,.09)),3);U(egg(p-vec3(.92,.04,.05),vec3(.08,.04,.07)),3);
      vec3 e=p-vec3(-.03,1.3,.0);e.x=abs(e.x)-.1;
      if(p.z>0.){U(max(b-.012,length(e.xy*vec2(1.25,1.))-.052)*.9,12);U(max(b-.02,length(e.xy-vec2(-.012,.02))-.013)*.9,11);}
    `
  },
  guide: {
    ink: { 3: '#2f6b6a', 4: '#e6b85c', 13: '#c98a66', 9: '#6d4a35', 14: '#234f52' },
    scene: `
      stand(p,14);
      U(robe(p-vec3(0.,.1,0.),.5,.17,1.3,1.7),3);
      vec3 h=p-vec3(0.,1.52,0.);
      float hood=melt(egg(h,vec3(.25,.28,.26)),horn(h,vec3(0.,.12,-.06),vec3(0.,.33,-.2),.14,.02),.1);
      hood=max(hood,-egg(h-vec3(0.,-.03,.17),vec3(.165,.2,.2)));
      U(hood,3);
      U(egg(h-vec3(0.,-.02,.0),vec3(.17,.2,.17)),13);
      U(ball(p-vec3(0.,1.25,.17),.028),5);
      arm(p,vec3(.17,1.18,.05),vec3(.42,.98,.24),3,13);
      U(stick(p,vec3(.48,.05,.28),vec3(.48,1.78,.28),.02),9);
      vec3 ho=p-vec3(.38,1.78,.28);
      U(max(max(abs(length(ho.xy)-.1)-.014,abs(ho.z)-.014),-ho.y),9);
      vec3 l=p-vec3(.28,1.58,.28);
      U(stick(l,vec3(0.,.2,0.),vec3(0.,.1,0.),.008),5);
      U(cone(l-vec3(0.,.07,0.),.085,.02,.07,.004),5);
      U(cyl(l-vec3(0.,-.085,0.),.075,.014,.004),5);
      U(ball(l,.064),6);
      vec3 lq=l;lq.xz=turn(lq.xz,4.);
      U(box(lq-vec3(.068,0.,0.),vec3(.005,.082,.005),.001),5);
    `
  },
  lemar: {
    ink: { 3: '#8fc97f', 4: '#5a4a9c', 12: '#191426', 13: '#c4ccd8', 15: '#ffd27a' },
    finish: 'if(m==15){s.light=vec3(3.,1.7,.5)*(night>.5?1.5:.8);}if(m==13){s.metal=1.;s.rough=.35;}if(m==12){s.coat=1.;s.rough=.05;}if(m==3){s.coat=.6;s.rough=.4;}',
    scene: `
      // it brought its own stand
      U(egg(p-vec3(0.,.17,0.),vec3(.74,.13,.74)),13);U(cyl(p-vec3(0.,.02,0.),.32,.03,.01),13);
      vec3 q=p;q.xz=turn(rot(.2)*q.xz,14.);U(ball(q-vec3(.66,.185,0.),.042),15);
      U(cyl(p-vec3(0.,.29,0.),.4,.02,.01),4);
      U(robe(p-vec3(0.,.3,0.),.33,.12,.74,1.8),4);
      U(ring(p-vec3(0.,1.0,0.),.13,.024),5);
      vec3 h=p-vec3(0.,1.4,0.);h.xy*=rot(.05);
      float skull=melt(egg(h-vec3(0.,.07,-.02),vec3(.4,.36,.34)),egg(h-vec3(0.,-.17,.06),vec3(.2,.19,.18)),.2);
      U(skull,3);
      vec3 e=h;e.x=abs(e.x)-.165;e-=vec3(0.,.0,.27);e.xy*=rot(.5);e.xz*=rot(.45);
      U(egg(e,vec3(.1,.145,.07)),12);U(ball(e-vec3(-.02,.065,.06),.02),11);
      U(horn(h,vec3(0.,.4,0.),vec3(.07,.6,0.),.02,.012),3);U(ball(h-vec3(.075,.63,0.),.045),15);
      arm(p,vec3(-.14,.9,.04),vec3(-.32,.68,.2),4,3);arm(p,vec3(.14,.9,.04),vec3(.35,.98,.2),4,3);
    `
  },
  devil: {
    ink: { 3: '#2e2638', 4: '#c2413c', 13: '#c9483f', 14: '#f6efe6', 12: '#1d1722' },
    scene: `
      stand(p,4);
      float body=robe(p-vec3(0.,.1,0.),.51,.17,1.24,1.9);
      U(body,3);
      if(p.z>0.)U(max(body-.008,abs(p.x)-.05-.16*clamp(.9-p.y,0.,1.)),4);
      // gown sleeves, and the two white tabs
      vec3 q=p;q.x=abs(q.x);
      U(max(cone(p-vec3(0.,1.27,0.),.15,.2,.08,.01),-(length(p.xz)-.12)),14);
      vec3 t=q-vec3(.045,1.14,.235);t.yz*=rot(-.24);t.xy*=rot(.12);U(box(t,vec3(.034,.12,.01),.006),14);
      vec3 h=p-vec3(0.,1.52,0.);
      U(egg(h,vec3(.17,.205,.175)),13);
      // the wig
      float w=max(egg(h-vec3(0.,.04,-.02),vec3(.215,.22,.21)),-(h.y-.05-.5*(h.z-.06)));
      U((w-.012*abs(sin(h.y*34.)))*.8,14);
      vec3 c=h;c.x=abs(c.x);for(float i=0.;i<3.;i++)U(cyl((c-vec3(.2,.0-i*.075,.0)).yxz.yzx,.04,.09,.02),14);
      U(horn(c,vec3(.1,.2,.03),vec3(.2,.34,.03),.045,.035),12);U(horn(c,vec3(.2,.34,.03),vec3(.17,.5,.05),.035,.006),12);
      // the tail, in case you wondered
      U(horn(p,vec3(.3,.2,-.3),vec3(.66,.24,-.16),.03,.026),4);U(horn(p,vec3(.66,.24,-.16),vec3(.7,.56,-.12),.026,.022),4);
      vec3 a=p-vec3(.695,.62,-.12);U(max(cone(a-vec3(0.,-.04,0.),.075,.004,.15,.0),abs(a.z)-.03),4);
      // both sides of the argument
      arm(p,vec3(-.2,1.08,.06),vec3(-.4,.96,.28),3,13);arm(p,vec3(.2,1.08,.06),vec3(.27,.82,.32),3,13);
      vec3 s=p-vec3(-.45,1.08,.33);s.xy*=rot(.2);U(cyl(s,.035,.17,.006),14);U(cyl(s,.039,.022,.004),4);
    `
  },
  checker: {
    ink: { 3: '#3f7480', 4: '#26505e', 13: '#d9a07c', 14: '#f3e7d6', 9: '#8a5a3c', 15: '#c8523f', 10: '#dfeef2' },
    scene: `
      stand(p,4);
      U(robe(p-vec3(0.,.1,0.),.5,.16,1.24,2.1),3);
      U(max(cone(p-vec3(0.,1.27,0.),.14,.21,.1,.01),-(length(p.xz)-.11)),14);
      vec3 h=p-vec3(0.,1.52,0.);
      U(egg(h,vec3(.175,.205,.18)),13);
      U(max(egg(h-vec3(0.,.04,-.02),vec3(.192,.195,.195)),-(h.y-.03-.35*h.z)),12);
      U(cyl(h-vec3(0.,.19,-.03),.09,.03,.02),12);
      // one eye is much bigger than the other
      arm(p,vec3(.19,1.1,.05),vec3(.34,1.08,.36),3,13);
      vec3 g=p-vec3(.13,1.5,.42);
      U(length(vec2(length(g.xy)-.2,g.z))-.026,5);
      U(horn(p,vec3(.24,1.32,.42),vec3(.37,1.04,.42),.026,.03),9);
      U(egg(g-vec3(-.02,.02,-.05),vec3(.062,.055,.02)),11);U(egg(g-vec3(-.02,.02,-.036),vec3(.03,.035,.016)),12);
      // the list
      arm(p,vec3(-.19,1.1,.05),vec3(-.24,.82,.32),3,13);
      vec3 c=p-vec3(-.17,.84,.42);c.yz*=rot(-.2);c.xy*=rot(.1);
      U(box(c,vec3(.16,.21,.012),.008),9);U(box(c-vec3(0.,-.01,.014),vec3(.135,.175,.005),.003),11);U(box(c-vec3(0.,.2,.02),vec3(.05,.022,.012),.006),5);
      float y=clamp(floor((c.y+.02)/.075+.5),-1.,1.)*.075-.02;U(box(vec3(c.x-.03,c.y-y,c.z-.021),vec3(.07,.007,.002),.001),12);U(box(vec3(c.x+.085,c.y-y,c.z-.021),vec3(.018,.018,.003),.003),15);
    `
  },
  grandma: {
    ink: { 3: '#6f4f8f', 4: '#4a3466', 13: '#e2b08e', 14: '#ddd8e6', 15: '#d98aa4', 9: '#7a4f36' },
    scene: `
      stand(p,4);
      U(robe(p-vec3(0.,.1,0.),.52,.2,.98,1.8),3);
      // a shawl, pinned
      vec3 s=p-vec3(0.,.62,0.);float fr=.015*sin(atan(p.x,p.z)*22.)*smoothstep(.2,.0,s.y);
      float sh=robe(s,.45,.17,.56,1.5)-fr;
      U(max(sh,-(p.y-.62-.42*smoothstep(.0,.34,abs(p.x))*0.-.2*step(.0,p.z)*(1.-smoothstep(.0,.3,abs(p.x)))))*.8,15);
      U(ball(p-vec3(0.,1.05,.25),.036),5);
      vec3 h=p-vec3(0.,1.32,.05);
      U(egg(h,vec3(.17,.19,.175)),13);
      U(max(egg(h-vec3(0.,.035,-.025),vec3(.195,.195,.195)),-(h.y-.03-.5*h.z)),14);
      U(ball(h-vec3(0.,.24,-.05),.09),14);U(stick(h,vec3(-.14,.27,-.03),vec3(.14,.21,-.07),.009),5);
      vec3 g=h;g.x=abs(g.x)-.068;U(length(vec2(length(g.xy-vec2(0.,.0))-.05,g.z-.178))-.007,5);U(box(h-vec3(0.,.005,.182),vec3(.02,.005,.004),.002),5);
      // the stick is not only for walking
      arm(p,vec3(.2,.92,.08),vec3(.36,.78,.3),15,13);arm(p,vec3(-.2,.92,.08),vec3(-.14,.76,.36),15,13);
      U(stick(p,vec3(.42,.06,.36),vec3(.42,.92,.36),.021),9);
      vec3 k=p-vec3(.355,.92,.36);U(max(max(abs(length(k.xy)-.065)-.02,abs(k.z)-.02),-k.y),9);
      U(ball(p-vec3(.29,.915,.36),.022),9);
    `
  },
  atlas: {
    ink: { 3: '#f3e7d6', 4: '#c8694a', 13: '#a86f50', 14: '#3f7fa8', 15: '#7fae72', 12: '#2b2136' },
    finish: 'if(m==14){vec3 q=p-vec3(0.,1.72,0.);q.xz*=rot(.6);if(noise(q*4.2+3.1)+.35*noise(q*9.)>.74)s.color=ink[15].rgb;s.coat=.8;s.rough=.3;}',
    scene: `
      stand(p,4);
      float pl=.012*cos(atan(p.z,p.x)*18.)*clamp(1.-p.y/.9,0.,1.);
      U((robe(p-vec3(0.,.1,0.),.46,.17,.9,2.1)-pl)*.9,3);
      U(ring(p-vec3(0.,.62,0.),.235,.02),5);
      vec3 b=p-vec3(0.,.86,.0);b.xy*=rot(.7);U(max(abs(robe(p-vec3(0.,.1,0.),.46,.17,.9,2.1)-.012)-.012,abs(b.x)-.05)*.8,4);
      vec3 h=p-vec3(0.,1.13,.03);
      U(egg(h,vec3(.14,.165,.145)),13);
      U(max(egg(h-vec3(0.,.015,-.015),vec3(.158,.165,.16)),-(h.y-.03-.4*h.z)),12);
      U(max(egg(h-vec3(0.,-.07,.02),vec3(.125,.14,.13)),h.y+.07-.5*abs(h.x)),12);
      vec3 q=p;q.x=abs(q.x);
      U(horn(q,vec3(.15,.92,.02),vec3(.36,1.08,.06),.075,.06),13);U(horn(q,vec3(.36,1.08,.06),vec3(.34,1.42,.04),.06,.045),13);U(ball(q-vec3(.32,1.46,.03),.055),13);
      // the world, and the line round it
      vec3 g=p-vec3(0.,1.72,0.);
      U(ball(g,.4),14);
      vec3 r=g;r.xy*=rot(.36);r.xz*=rot(.5);
      U(length(vec2(length(r.xy)-.44,r.z))-.018,5);
      vec3 e=g;e.xy*=rot(.36);U(stick(e,vec3(0.,-.5,0.),vec3(0.,.5,0.),.014),5);U(ball(vec3(e.x,abs(e.y)-.5,e.z),.03),5);
    `
  }
};
