// The characters, as pieces you could pick up. Nineteen to twenty-six.
export default {
  realist: {
    ink: { 3: '#66707f', 4: '#3f4654', 13: '#e2b08e', 12: '#2a2733', 14: '#f3ece2', 15: '#b8452f' },
    scene: `
      stand(p,4);
      float body=robe(p-vec3(0.,.1,0.),.48,.17,1.24,1.9);
      U(body,3);
      if(p.z>0.){U(max(body-.006,abs(p.x)+.008-.118*clamp((p.y-.72)/.55,0.,1.)),14);U(max(max(body-.016,abs(p.x)-.026-.02*clamp((1.2-p.y)*2.,0.,1.)),.82-p.y),15);}
      vec3 b=p;U(ball(p-vec3(.0,.62,.31),.022),12);U(ball(p-vec3(.0,.46,.36),.022),12);
      U(max(cone(p-vec3(0.,1.27,0.),.14,.19,.08,.01),-(length(p.xz)-.11)),14);
      vec3 h=p-vec3(0.,1.51,0.);
      U(egg(h,vec3(.17,.2,.175)),13);
      // a hat that expects rain
      vec3 t=h-vec3(0.,.09,0.);
      vec3 w=t;w.y-=.5*w.x*w.x;U((max(length(w.xz)-.29,abs(w.y)-.012)-.01)*.8,12);
      U(max(egg(t,vec3(.2,.24,.205)),-t.y),12);U(max(egg(t,vec3(.206,.246,.211)),abs(t.y-.04)-.025),4);
      arm(p,vec3(-.2,1.1,.05),vec3(-.31,.82,.24),3,13);arm(p,vec3(.2,1.1,.05),vec3(.34,.86,.3),3,13);
      // and an umbrella, in case
      vec3 u=p-vec3(.4,0.,.36);
      U(stick(u,vec3(0.,.1,0.),vec3(0.,.96,0.),.014),9);
      vec3 q=u-vec3(0.,.14,0.);q.xz=turn(q.xz,8.);U((cone(u-vec3(0.,.16,0.),.018,.075,.56,.004)-.008*cos(atan(u.z,u.x)*8.))*.8,12);
      vec3 k=u-vec3(-.055,.96,0.);U(max(max(abs(length(k.xy)-.055)-.017,abs(k.z)-.017),-k.y),9);U(ball(u-vec3(-.11,.955,0.),.019),9);
    `
  },
  creed: {
    ink: { 3: '#f4efe6', 4: '#4a7f8f', 13: '#c98a66', 12: '#2b2136', 14: '#7fd1a0', 15: '#d8e6e2', 9: '#5a3f35' },
    finish: 'if(m==14){s.light=vec3(.25,1.5,.6)*(night>.5?1.6:.45);s.coat=1.;}if(m==15){s.coat=1.;s.rough=.05;}',
    scene: `
      stand(p,4);
      float body=robe(p-vec3(0.,.1,0.),.5,.17,1.24,2.);
      U(body,3);
      if(p.z>0.)U(max(body-.006,abs(p.x)-.02-.09*clamp((p.y-.62)/.6,0.,1.)),4);
      vec3 q=p;q.x=abs(q.x);
      vec3 l=q-vec3(.105,1.12,.2);l.yz*=rot(-.22);l.xy*=rot(-.3);U(box(l,vec3(.04,.15,.008),.006),3);
      // four test tubes
      for(float i=0.;i<4.;i++){vec3 t=p-vec3(-.23+i*.045,.9,.285-abs(i-1.5)*.006);t.yz*=rot(-.2);U(stick(t,vec3(0.,-.03,0.),vec3(0.,.075,0.),.015),i==1.?14:15);}
      vec3 pk=p-vec3(-.165,.84,.31);pk.yz*=rot(-.2);U(box(pk,vec3(.1,.06,.008),.006),3);
      vec3 h=p-vec3(0.,1.52,0.);
      U(egg(h,vec3(.175,.205,.18)),13);
      // hair that has seen an experiment
      vec3 hr=h-vec3(0.,.05,-.03);float sp=.045*sin(atan(hr.x,hr.y)*13.)*sin(hr.z*16.+1.);
      U(max(egg(hr,vec3(.215,.24,.2))-sp,-(h.y-.02-.55*h.z))*.6,9);
      vec3 g=h;g.x=abs(g.x)-.075;U(cyl((g-vec3(0.,.115,.15)).xzy,.058,.035,.012),5);U(cyl((g-vec3(0.,.115,.18)).xzy,.044,.012,.004),15);
      arm(p,vec3(-.2,1.1,.05),vec3(-.3,.84,.24),3,13);arm(p,vec3(.2,1.1,.05),vec3(.4,.98,.28),3,13);
      // it's meant to do that
      vec3 f=p-vec3(.46,1.13,.34);
      U(max(ball(f,.13),f.y-.02),14);U(max(max(abs(ball(f,.138))-.004,-(f.y-.0)),f.y-.115),15);U(max(abs(length(f.xz)-.042)-.006,abs(f.y-.19)-.07),15);U(ring(f-vec3(0.,.26,0.),.05,.01),15);
      U(ball(f-vec3(.03,.34,0.),.028),14);U(ball(f-vec3(-.02,.43,.02),.019),14);
    `
  },
  bert: {
    ink: { 3: '#9a6240', 4: '#6d4030', 13: '#e2b08e', 14: '#f6ecdc', 9: '#7a4f36', 15: '#dfeaf0' },
    finish: 'if(m==15){s.coat=1.;s.rough=.04;}',
    scene: `
      stand(p,4);
      U(robe(p-vec3(0.,.1,0.),.47,.17,1.2,2.),3);
      U(ring(p-vec3(0.,.66,0.),.265,.022),9);
      // wings made of wood and cloth
      vec3 w=p;w.x=abs(w.x);w-=vec3(.16,1.1,-.16);w.xy*=rot(-.3);w.xz*=rot(.22);
      float span=.82,x=clamp(w.x/span,0.,1.);
      float chord=.34*(1.-.55*x*x);
      float lobe=.05*abs(sin(w.x*15.3));
      float cloth=max(max(abs(w.z+.05*sin(x*3.))-.008,max(w.y-.03,-w.y-chord+lobe)),max(w.x-span,-w.x));
      U(cloth*.7,14);
      U(horn(w,vec3(0.,.02,-.0),vec3(span,.02,-.02),.022,.012),9);
      for(float i=1.;i<4.;i++){float k=i*.2053;U(stick(w,vec3(k,.02,.005),vec3(k,-.34*(1.-.55*k*k/.6724)+.03,.005),.0085),9);}
      vec3 h=p-vec3(0.,1.48,0.);
      U(egg(h,vec3(.17,.2,.175)),13);
      // cap, flaps and goggles
      U(max(egg(h-vec3(0.,.02,-.015),vec3(.195,.205,.195)),-(h.y-.05-.3*h.z)),4);
      vec3 q=h;q.x=abs(q.x);U(egg(q-vec3(.178,-.06,.0),vec3(.03,.1,.065)),4);
      U(max(abs(egg(h,vec3(.2,.21,.2)))-.008,abs(h.y-.075)-.018),9);
      U(cyl((q-vec3(.072,.075,.17)).xzy,.062,.03,.012),5);U(cyl((q-vec3(.072,.075,.197)).xzy,.046,.01,.004),15);
      // the scarf arrives a moment later
      U(ring((p-vec3(0.,1.27,0.))*vec3(1.,.8,1.),.14,.055),14);
      vec3 s=p-vec3(.12,1.27,.08);float u=clamp(s.x/.62,0.,1.);
      float sc=max(max(abs(s.z+.05*sin(s.x*9.))-.012,abs(s.y-.05*sin(s.x*8.+.4)-.09*u)-.05),max(s.x-.62,-s.x));U(sc*.6,14);
      arm(p,vec3(-.19,1.06,.06),vec3(-.24,.8,.28),3,4);arm(p,vec3(.19,1.06,.06),vec3(.24,.8,.28),3,4);
    `
  },
  twin: {
    ink: { 3: '#d9604a', 4: '#3f5a9c', 13: '#d9a07c', 14: '#f3e7d6', 15: '#5a3f35' },
    scene: `
      U(cyl(p-vec3(0.,.05,0.),.72,.05,.02),14);
      vec3 q=p;float side=p.x>0.?1.:-1.;q.x=abs(q.x)-.29;
      int c=side>0.?4:3;
      U(robe(q-vec3(0.,.1,0.),.3,.11,1.2,1.9),c);
      U(ring(q-vec3(0.,1.27,0.),.105,.026),14);
      vec3 h=q-vec3(0.,1.46,0.);
      U(egg(h,vec3(.135,.165,.14)),13);
      U(max(egg(h-vec3(0.,.02,-.015),vec3(.155,.17,.158)),-(h.y-.02-.5*h.z)),15);
      U(ball(h-vec3(0.,.2,-.02),.055),15);
      // whatever one does, the other does
      U(horn(q,vec3(-.12,1.06,.05),vec3(-.24,.86,.18),.062,.05),c);U(ball(q-vec3(-.275,.83,.2),.042),13);
      U(horn(q,vec3(.12,1.06,.05),vec3(.3,1.2,.14),.062,.05),c);U(ball(q-vec3(.335,1.235,.16),.042),13);
      // a sun each, near enough
      vec3 s=q-vec3(.34,1.37,.16);
      U(ball(s,.075),side>0.?14:5);
    `
  },
  flower: {
    ink: { 3: '#cf6a48', 4: '#e58c66', 8: '#4f8f5a', 14: '#fbf1ea', 15: '#e6a93c', 9: '#4a3028' },
    scene: `
      U(cyl(p-vec3(0.,.04,0.),.5,.04,.015),3);
      U(cone(p-vec3(0.,.07,0.),.31,.43,.42,.015),3);U(cyl(p-vec3(0.,.52,0.),.485,.06,.018),4);
      S(cyl(p-vec3(0.,.57,0.),.41,.05,.0),9);
      U(horn(p,vec3(0.,.5,0.),vec3(.05,.95,0.),.036,.03),8);U(horn(p,vec3(.05,.95,0.),vec3(0.,1.42,.02),.03,.026),8);
      // leaves held like arms
      vec3 l=p-vec3(.04,.82,.0);l.xy*=rot(-.5);U(egg(l-vec3(.26,.02+.0*l.x,.02),vec3(.27,.03,.1))*.8,8);
      l=p-vec3(.03,.7,.0);l.x=-l.x;l.xy*=rot(-.62);U(egg(l-vec3(.24,.02,.02),vec3(.25,.03,.095))*.8,8);
      vec3 h=p-vec3(0.,1.58,.07);h.yz*=rot(-1.28);
      vec3 q=h;q.xz=turn(q.xz,13.);
      U(egg(q-vec3(.3,-.01,0.),vec3(.18,.026,.066))*.8,14);
      vec3 r=h;r.xz=rot(.2417)*r.xz;r.xz=turn(r.xz,13.);U(egg(r-vec3(.27,-.035,0.),vec3(.17,.022,.062))*.8,14);
      U(egg(h,vec3(.155,.075,.155)),15);
    `
  },
  dreamer: {
    ink: { 3: '#7a5fb8', 4: '#4a3a86', 13: '#e2b08e', 14: '#f6e3ae', 15: '#f3e7d6' },
    finish: 'if(m==14){s.light=night*vec3(.95,.78,.42);}',
    scene: `
      stand(p,4);
      // the moon, standing on its edge
      vec3 m=p-vec3(-.02,.99,-.06);m.xy*=rot(-.95);
      U(max(max(length(m.xy)-.88,-(length(m.xy-vec2(.33,.0))-.74)),abs(m.z)-.1)-.012,14);
      U(cyl(p-vec3(-.02,.12,-.08),.2,.05,.02),5);
      // somebody asleep in it
      vec3 s=p-vec3(.12,.47,.0);s.xy*=rot(.2);
      U(robe(s,.3,.11,.66,1.8),3);
      U(ring(s-vec3(0.,.65,0.),.1,.03),15);
      vec3 h=s-vec3(0.,.82,.0);h.xy*=rot(.2);
      U(egg(h,vec3(.135,.155,.14)),13);
      vec3 e=h;e.x=abs(e.x)-.055;e-=vec3(0.,.0,.128);U(max(length(vec2(length(e.xy)-.026,e.z))-.006,e.y),12);
      // the cap goes on for a while
      U(max(egg(h-vec3(0.,.02,0.),vec3(.155,.165,.158)),-(h.y-.045)),4);U(ring(h-vec3(0.,.05,0.),.142,.026),15);
      U(horn(h,vec3(0.,.1,0.),vec3(.16,.27,.0),.115,.07),4);U(horn(h,vec3(.16,.27,.0),vec3(.34,.16,.02),.07,.035),4);U(horn(h,vec3(.34,.16,.02),vec3(.39,-.02,.04),.035,.018),4);
      U(ball(h-vec3(.395,-.06,.045),.045),5);
      vec3 a=s;arm(a,vec3(-.12,.54,.05),vec3(.02,.4,.2),3,13);arm(a,vec3(.13,.54,.05),vec3(.1,.38,.2),3,13);
    `
  },
  optimist: {
    ink: { 3: '#edb23f', 4: '#c8783a', 13: '#a86f50', 14: '#e0594f', 12: '#2f2430', 15: '#fbf1e6' },
    finish: 'if(m==14){s.coat=1.;s.rough=.12;}',
    scene: `
      stand(p,4);
      U(robe(p-vec3(0.,.1,0.),.52,.16,1.2,2.4),3);
      U(ring(p-vec3(0.,1.28,0.),.14,.03),15);
      vec3 h=p-vec3(0.,1.48,0.);
      U(egg(h,vec3(.17,.2,.175)),13);
      U(max(egg(h-vec3(0.,.035,-.03),vec3(.2,.2,.2)),-(h.y-.02-.45*h.z)),12);
      vec3 q=h;q.x=abs(q.x);U(ball(q-vec3(.17,.16,-.05),.095),12);
      U(horn(h,vec3(-.12,.2,.1),vec3(-.12,.21,.11),.0,.0)-.03,14);
      // it will hold
      arm(p,vec3(.19,1.08,.05),vec3(.38,1.2,.2),3,13);arm(p,vec3(-.19,1.08,.05),vec3(-.33,.86,.2),3,13);
      U(stick(p,vec3(.42,1.18,.22),vec3(.46,1.62,.16),.006),15);
      vec3 b=p-vec3(.47,1.92,.15);
      U(egg(b,vec3(.265,.3,.265)),14);U(cone(b-vec3(0.,-.33,0.),.035,.012,.05,.0),14);
    `
  },
  steff: {
    ink: { 3: '#d9703f', 4: '#33466b', 13: '#c98a66', 14: '#edb23f', 15: '#b9c4cc', 12: '#2b2136' },
    finish: 'if(m==15){s.metal=1.;s.rough=.32;}if(m==14){s.coat=1.;s.rough=.3;}',
    scene: `
      stand(p,4);
      float body=robe(p-vec3(0.,.1,0.),.49,.17,1.22,1.9);
      U(body,3);
      // dungarees
      if(p.z>-.05)U(max(max(body-.01,abs(p.x)-.17),p.y-.98),4);
      vec3 q=p;q.x=abs(q.x);if(p.z>-.1)U(max(max(body-.014,abs(q.x-.13+.1*(p.y-.98))-.028),.94-p.y),4);
      U(cyl((q-vec3(.13,.93,.27)).xzy,.026,.02,.006),5);
      U(ring(p-vec3(0.,.58,0.),.3,.03),9);U(box(p-vec3(-.2,.5,.27),vec3(.05,.08,.03),.01),9);U(stick(p,vec3(-.2,.55,.3),vec3(-.2,.68,.3),.016),15);
      vec3 h=p-vec3(0.,1.49,0.);
      U(egg(h,vec3(.17,.2,.175)),13);
      U(max(egg(h-vec3(0.,.0,-.025),vec3(.19,.2,.19)),max(h.z-.03,-h.y-.1)),12);
      // a hard hat
      vec3 t=h-vec3(0.,.085,0.);U(max(egg(t,vec3(.215,.19,.22)),-t.y),14);U((max(length((t-vec3(0.,0.,.04)).xz)-.255,abs(t.y)-.012)-.006),14);U(max(egg(t,vec3(.226,.202,.231)),max(abs(t.x)-.028,-t.y)),14);
      // whatever it is, this will turn it
      arm(p,vec3(-.2,1.08,.05),vec3(-.3,.82,.24),3,13);arm(p,vec3(.2,1.08,.05),vec3(.4,.92,.28),3,13);
      vec3 w=p-vec3(.46,.0,.32);
      U(box(w-vec3(0.,.84,0.),vec3(.034,.62,.018),.012),15);
      vec3 j=w-vec3(0.,1.56,0.);j.xy*=rot(-.26);
      U(max(max(length(j.xy)-.14,-max(abs(j.x)-.058,-(j.y+.03))),abs(j.z)-.028)-.006,15);
      vec3 r=w-vec3(0.,.2,0.);U(max(abs(length(r.xy)-.068)-.03,abs(r.z)-.022)-.005,15);
    `
  }
};
