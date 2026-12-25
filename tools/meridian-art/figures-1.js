// The characters, as pieces you could pick up. One to nine.
export default {
  lucky: {
    ink: { 3: '#2f8a6a', 4: '#c8455a', 13: '#d99a78', 8: '#6fb36a', 14: '#f3e7d6' },
    scene: `
      stand(p,3);
      U(robe(p-vec3(0.,.1,0.),.5,.17,1.24,1.9),3);
      U(max(cone(p-vec3(0.,1.22,0.),.2,.27,.1,.012),-cone(p-vec3(0.,1.26,0.),.15,.24,.12,.0)),14);
      vec3 h=p-vec3(0.,1.5,0.);
      U(egg(h,vec3(.175,.2,.18)),13);
      // a hat with a clover growing out of it
      U(cyl(h-vec3(0.,.12,0.),.3,.018,.008),3);U(cone(h-vec3(0.,.13,0.),.19,.165,.2,.03),3);U(cyl(h-vec3(0.,.165,0.),.193,.025,.004),5);
      U(horn(h,vec3(0.,.33,0.),vec3(.03,.5,0.),.012,.009),8);
      vec3 c=h-vec3(.03,.56,.01);vec2 q=turn(rot(.785)*c.xy,4.);
      U(max(min(melt(length(q-vec2(.07,.028))-.038,length(q-vec2(.07,-.028))-.038,.02),box2(q-vec2(.03,0.),vec2(.045,.018))),abs(c.z)-.014)*.8,8);
      // two presents, because one is never enough
      arm(p,vec3(-.2,1.08,.08),vec3(-.2,.86,.36),3,13);arm(p,vec3(.2,1.08,.08),vec3(.2,.86,.36),3,13);
      vec3 g=p-vec3(0.,.86,.44);g.xz*=rot(.12);
      U(box(g,vec3(.2,.15,.16),.012),4);U(box(g,vec3(.035,.154,.165),.004),5);U(box(g,vec3(.204,.154,.03),.004),5);
      vec3 k=g-vec3(.02,.235,0.);k.xz*=rot(.5);U(box(k,vec3(.13,.085,.12),.01),14);U(box(k,vec3(.024,.089,.124),.003),5);
      vec3 b=k-vec3(0.,.12,0.);b.x=abs(b.x)-.05;b.xy*=rot(-.5);U(max(abs(length(b.xy*vec2(1.,1.5))-.045)-.01,abs(b.z)-.02)*.7,5);
    `
  },
  nova: {
    ink: { 3: '#33428c', 4: '#1f2a5e', 13: '#8f5f48', 14: '#f3e7d6' },
    scene: `
      stand(p,4);
      U(robe(p-vec3(0.,.1,0.),.52,.15,1.3,2.3),3);
      vec3 c=p-vec3(0.,.1,-.04);
      U(max(robe(c,.58,.19,1.28,1.9),max(-robe(c-vec3(0.,-.1,.05),.545,.15,1.4,1.9),p.z-.12)),4);
      U(ring(p-vec3(0.,1.36,0.),.15,.024),5);
      U(stick(p,vec3(0.,1.34,0.),vec3(0.,1.46,0.),.06),13);
      vec3 h=p-vec3(0.,1.58,0.);
      U(egg(h,vec3(.16,.195,.165)),13);
      U(max(egg(h-vec3(0.,.035,-.02),vec3(.172,.19,.175)),-(h.y-.05-.5*h.z+.0)),12);
      // the star behind her head
      vec3 s=h-vec3(0.,.04,-.16);vec2 q=turn(s.xy,8.);q.y=abs(q.y);
      float i=turns(s.xy,8.);float R=mod(i,2.)<.5?.5:.34;
      vec2 v=.2*vec2(cos(.3927),sin(.3927));vec2 nn=normalize(vec2(v.y,R-v.x));
      U(max(dot(q-vec2(R,0.),nn),abs(s.z)-.018)*.8,5);
      // and a small one, to give away
      arm(p,vec3(.19,1.14,.06),vec3(.36,.98,.3),3,13);arm(p,vec3(-.19,1.14,.06),vec3(-.26,.88,.28),3,13);
      vec3 t=p-vec3(.41,1.13,.36);vec2 r=turn(rot(1.5708)*t.xy,5.);r.y=abs(r.y);vec2 w=.055*vec2(cos(.628),sin(.628));
      U(max(dot(r-vec2(.12,0.),normalize(vec2(w.y,.12-w.x))),abs(t.z)-.02)*.8,5);
    `
  },
  lobster: {
    ink: { 3: '#cf4a3c', 4: '#a8323a', 14: '#f0c46a', 15: '#fff0c0' },
    finish: 'if(m==15){s.light=night*vec3(.95,.9,.62);}',
    scene: `
      stand(p,4);
      float y=p.y-.1;float ridge=.02*abs(sin(y*14.));
      U((robe(p-vec3(0.,.1,0.),.5,.2,1.2,1.6)-ridge*smoothstep(1.2,.9,y))*.8,3);
      vec3 h=p-vec3(0.,1.36,0.);
      U(egg(h,vec3(.24,.25,.22)),3);
      // eyes shut
      vec3 e=h;e.x=abs(e.x)-.088;e.y-=.05;
      if(h.z>0.)U(max(max(abs(egg(h,vec3(.24,.25,.22)))-.008,abs(length(e.xy)-.045)-.01),e.y)*.8,12);
      vec3 a=h;a.x=abs(a.x);
      U(horn(a,vec3(.08,.2,.08),vec3(.2,.44,.14),.018,.012),4);U(horn(a,vec3(.2,.44,.14),vec3(.42,.5,.1),.012,.006),4);
      // two arms, and the moon it was dreaming about
      vec3 q=p;q.x=abs(q.x);
      U(horn(q,vec3(.18,1.08,.04),vec3(.44,1.12,.16),.085,.07),3);U(horn(q,vec3(.44,1.12,.16),vec3(.5,1.4,.16),.07,.055),3);
      vec3 c=q-vec3(.5,1.62,.16);c.xy*=rot(.16);
      float claw=max(egg(c,vec3(.15,.235,.09)),-box2(c.xy*rot(.12)-vec2(-.03,.2),vec2(.024,.17)));
      claw=max(claw,-(length(c.xy-vec2(-.035,.07))-.045));
      U(claw*.8,3);
      vec3 m=p-vec3(0.,1.93,.12);m.xy*=rot(-.5);
      U(max(max(length(m.xy)-.17,-(length(m.xy-vec2(.085,.0))-.145)),abs(m.z)-.035)-.008,15);
    `
  },
  spark: {
    ink: { 3: '#3a3347', 4: '#241f31', 15: '#ff9a3a' },
    finish: 'if(m==15){float t=clamp((p.y-1.28)/.8,0.,1.);s.light=mix(vec3(2.3,1.25,.28),vec3(1.9,.2,.02),t*1.15)*(night>.5?1.1:1.);s.color=vec3(.1);}',
    scene: `
      stand(p,4);
      U(robe(p-vec3(0.,.1,0.),.5,.16,1.16,2.),3);
      vec3 k=p-vec3(0.,1.2,0.);
      U(max(cone(k,.15,.3,.2,.012),-cone(k-vec3(0.,.03,0.),.11,.28,.22,.0)),3);
      U(ring(p-vec3(0.,1.205,0.),.165,.02),5);
      // where a head would be
      vec3 h=p-vec3(0.,1.52,0.);float t=clamp((h.y+.2)/.8,0.,1.);
      h.x-=.07*sin(h.y*6.5+.6)*t;h.z-=.03*sin(h.y*8.)*t;
      float f=melt(egg(h,vec3(.21,.24,.19)),horn(h,vec3(0.,.08,0.),vec3(.0,.56,0.),.16,.008),.12);
      vec3 g=h-vec3(.15,.02,.02);f=melt(f,horn(g,vec3(-.06,-.02,0.),vec3(.05,.25,0.),.09,.008),.07);
      g=h-vec3(-.15,.0,.0);f=melt(f,horn(g,vec3(.06,-.02,0.),vec3(-.04,.18,0.),.085,.008),.07);
      U(f*.7,15);
      arm(p,vec3(-.18,1.02,.06),vec3(-.33,.84,.26),3,4);arm(p,vec3(.18,1.02,.06),vec3(.33,.84,.26),3,4);
      vec3 b=p-vec3(0.,.62,.31);U(egg(b,vec3(.0,.0,.0)+.001),5);
    `
  },
  rowdy: {
    ink: { 3: '#4f9296', 4: '#2f5f6a', 9: '#8a5638', 13: '#c9d6d2', 14: '#c8523f', 15: '#ffb347' },
    finish: 'if(m==15){s.light=vec3(3.,1.3,.3)*(night>.5?1.4:.9);}if(m==3){s.coat=1.;s.rough=.4;}',
    scene: `
      stand(p,4);
      U(cyl(p-vec3(-.17,.24,0.),.1,.15,.02),4);U(cyl(p-vec3(.17,.24,0.),.1,.15,.02),4);
      U(cyl(p-vec3(-.17,.14,.05),.13,.05,.02),3);U(cyl(p-vec3(.17,.14,.05),.13,.05,.02),3);
      U(cyl(p-vec3(0.,.72,0.),.34,.36,.07),3);
      U(cyl(p-vec3(0.,.55,0.),.352,.045,.01),9);U(box(p-vec3(0.,.55,.35),vec3(.07,.055,.02),.008),5);
      // a sheriff's star
      vec3 t=p-vec3(.14,.88,.32);t.xz*=rot(.4);vec2 q=turn(rot(1.5708)*t.xy,5.);q.y=abs(q.y);vec2 v=.032*vec2(cos(.628),sin(.628));
      U(max(dot(q-vec2(.075,0.),normalize(vec2(v.y,.075-v.x))),abs(t.z)-.02)*.8,5);
      U(cyl(p-vec3(0.,1.12,0.),.12,.05,.01),4);
      vec3 h=p-vec3(0.,1.38,0.);
      U(box(h,vec3(.25,.2,.21),.06),3);
      S(box(h-vec3(0.,.02,.2),vec3(.18,.055,.03),.03),12);
      vec3 e=h-vec3(0.,.02,.19);e.x=abs(e.x)-.085;U(box(e,vec3(.045,.026,.01),.01),15);
      U(box(h-vec3(0.,-.11,.21),vec3(.09,.012,.008),.004),12);
      // the hat came with the job
      vec3 a=h-vec3(0.,.2,0.);vec3 b=a;b.y-=.9*b.x*b.x;
      U((max(length(b.xz*vec2(.72,1.))-.33,abs(b.y)-.014)-.008)*.6,9);
      vec3 cr=a-vec3(0.,.12,0.);float crown=cone(a,.23,.18,.27,.05);crown=max(crown,-egg(a-vec3(0.,.31,0.),vec3(.06,.08,.2)));U(crown*.9,9);U(cyl(a-vec3(0.,.05,0.),.232,.025,.004),14);
      // arms that end in something useful
      vec3 l=p;l.x=abs(l.x);
      U(ball(l-vec3(.36,.96,0.),.1),4);U(horn(l,vec3(.4,.92,.02),vec3(.52,.66,.12),.06,.055),3);
      vec3 g=l-vec3(.55,.56,.15);U(max(max(length(vec2(length(g.xy)-.075,g.z))-.03,-1.),-max(abs(g.x)-.035,g.y)),5);
    `
  },
  frog: {
    ink: { 3: '#4f9a5a', 4: '#2f6b4a', 14: '#e6dfa0', 15: '#e0a63c' },
    finish: 'if(m==3||m==14){s.coat=.8;s.rough=.4;}',
    scene: `
      U(cyl(p-vec3(0.,.05,0.),.78,.05,.02),4);
      vec3 q=p;q.x=abs(q.x);
      float b=egg(p-vec3(0.,.66,-.04),vec3(.6,.6,.52));
      b=melt(b,egg(p-vec3(0.,1.12,.08),vec3(.52,.34,.42)),.24);
      // knees and hands
      b=melt(b,egg(q-vec3(.52,.42,.0),vec3(.24,.32,.36)),.08);
      U(b*.9,3);
      U(egg(q-vec3(.56,.15,.3),vec3(.18,.06,.2)),3);
      U(horn(q,vec3(.3,.7,.38),vec3(.24,.2,.5),.09,.06),3);U(egg(q-vec3(.24,.14,.56),vec3(.13,.05,.12)),3);
      U(egg(p-vec3(0.,.62,.16),vec3(.4,.46,.42)),14);
      // the mouth goes nearly all the way round
      vec3 m=p-vec3(0.,1.12,.08);m.y+=.06-.34*m.x*m.x;
      float line=max(abs(egg(p-vec3(0.,1.12,.08),vec3(.52,.34,.42)))-.012,abs(m.y)-.009);U(max(line,-p.z+.1)*.8,4);
      // eyes
      vec3 e=q-vec3(.27,1.46,.12);
      U(ball(e,.15),3);U(ball(e-vec3(.012,.02,.045),.128),15);U(egg(e-vec3(.02,.03,.155),vec3(.055,.03,.03)),12);
      U(ball(q-vec3(.06,1.24,.47),.014),4);
    `
  },
  oli: {
    ink: { 3: '#f3e6d3', 4: '#7d8f3a', 8: '#5f8f52', 13: '#98ab3f', 14: '#c8453f', 15: '#fdf8f0' },
    finish: 'if(m==13){s.coat=1.;s.rough=.25;}',
    scene: `
      stand(p,4);
      U(robe(p-vec3(0.,.1,0.),.5,.16,1.2,2.),3);
      // a scarf the colour of the pimento
      U(ring((p-vec3(0.,1.24,0.))*vec3(1.,.9,1.),.14,.05),14);
      vec3 sc=p-vec3(.12,1.02,.2);sc.yz*=rot(-.14);sc.xy*=rot(.12);U(box(sc,vec3(.06,.18,.018),.01),14);
      vec3 h=p-vec3(0.,1.56,0.);
      U(egg(h,vec3(.25,.29,.25)),13);
      U(cyl(h-vec3(0.,.285,0.),.05,.012,.005),4);
      U(horn(h,vec3(0.,.27,0.),vec3(.03,.42,0.),.014,.01),9);
      vec3 l=h-vec3(.03,.4,0.);l.xy*=rot(-.5);U(egg(l-vec3(.14,.0,0.),vec3(.15,.02,.06))*.8,8);
      l=h-vec3(.03,.38,0.);l.xy*=rot(.7);l.x=-l.x;U(egg(l-vec3(.1,.0,0.),vec3(.11,.018,.05))*.8,8);
      // the message that brings them back
      arm(p,vec3(-.19,1.06,.07),vec3(-.25,.84,.33),3,13);arm(p,vec3(.19,1.06,.07),vec3(.25,.84,.33),3,13);
      vec3 e=p-vec3(0.,.86,.45);e.yz*=rot(-.24);
      U(box(e,vec3(.24,.155,.016),.006),15);
      float f=abs(e.y-.13+abs(e.x)*.72)-.007;U(max(max(f,abs(e.z-.012)-.012),box2(e.xy,vec2(.235,.15))),9);
      U(cyl((e-vec3(0.,.0,.02)).xzy,.04,.012,.006),14);
    `
  },
  queen: {
    ink: { 3: '#f1e4d3', 4: '#7a2f55', 13: '#e2b08e', 14: '#c94f5d' },
    scene: `
      U(cyl(p-vec3(0.,.05,0.),.6,.05,.02),5);
      vec3 g=p;float pl=.014*cos(atan(p.z,p.x)*16.)*clamp(1.-p.y/.9,0.,1.);
      float body=robe(g-vec3(0.,.1,0.),.54,.1,1.0,2.6)-pl;
      U(body*.9,3);
      U(robe((p-vec3(0.,1.02,0.)),.1,.17,.3,1.),3);
      U(ring(p-vec3(0.,1.03,0.),.112,.022),5);
      vec3 c=p-vec3(0.,.1,-.05);
      float cl=robe(c,.62,.17,1.2,1.7);
      cl=max(max(cl,-robe(c-vec3(0.,-.1,.02),.58,.13,1.32,1.7)),p.z-.02-.12*(1.2-p.y));
      U(cl,4);
      vec3 k=p-vec3(0.,1.27,0.);
      float col=max(cone(k,.12,.32,.32,.008),-cone(k-vec3(0.,.012,0.),.105,.31,.4,.0));
      U(max(col,k.z-.04),4);
      vec3 h=p-vec3(0.,1.56,0.);
      U(stick(p,vec3(0.,1.25,0.),vec3(0.,1.45,0.),.06),13);
      U(egg(h,vec3(.15,.185,.16)),13);
      U(max(egg(h-vec3(0.,.03,-.03),vec3(.175,.19,.175)),h.z-.05+.35*h.y),14);
      vec3 r=h-vec3(0.,.17,-.01);
      vec3 q=r;q.xz=turn(q.xz,8.);
      float cr=max(abs(length(r.xz)-.135-.18*max(r.y,0.))-.012,abs(r.y-.07)-.09);
      cr=max(cr,-(length(vec2(q.z,r.y-.19))-.055));
      U(cr*.85,5);
      vec3 u=r;u.xz=rot(3.14159/8.)*u.xz;u.xz=turn(u.xz,8.);
      U(ball(u-vec3(.165,.175,0.),.02),5);
    `
  },
  pirate: {
    ink: { 3: '#34466b', 4: '#b8452f', 13: '#d9a07c', 12: '#231d2e', 14: '#f3e7d6' },
    scene: `
      stand(p,4);
      float body=robe(p-vec3(0.,.1,0.),.5,.15,1.25,1.9);
      U(body,3);
      float open=abs(p.x)-.06-.10*clamp(1.-p.y/1.2,0.,1.);
      if(p.z>0.)U(max(body-.006,open),14);
      vec3 b=p;b.x=abs(b.x)-.1-.12*clamp(1.-p.y/1.2,0.,1.);float by=clamp(floor((p.y-.72)/.16+.5),0.,2.)*.16+.72;
      if(p.z>0.)U(max(length(vec2(b.x,p.y-by))-.02,body-.02),5);
      U(max(abs(body-.01)-.014,abs(p.y-.56)-.05),4);
      vec3 c=p-vec3(0.,1.27,0.);
      U(max(cone(c,.13,.24,.13,.01),-cone(c-vec3(0.,.02,0.),.1,.22,.2,.0)),3);
      vec3 h=p-vec3(0.,1.53,0.);
      U(egg(h,vec3(.185,.21,.19)),13);
      vec3 sp=h;sp.xy*=rot(-.5);
      U(max(abs(egg(h,vec3(.19,.215,.195)))-.005,abs(sp.y-.03)-.012),12);
      U(egg(h-vec3(-.07,.05,.165),vec3(.05,.045,.03)),12);
      vec3 t=h-vec3(0.,.13,0.);
      U(max(egg(t,vec3(.19,.17,.19)),-t.y),3);
      vec3 w=t;w.y-=.01+1.5*w.z*w.z*.6-.5*w.x*w.x;
      float R=length(w.xz*vec2(.8,1.15));
      U((max(R-.33,abs(w.y)-.014)-.008)*.55,3);
      U((max(abs(R-.335)-.012,abs(w.y)-.022)-.005)*.55,5);
      arm(p,vec3(.19,1.1,.05),vec3(.36,.82,.2),3,13);
      U(horn(p,vec3(-.19,1.1,.05),vec3(-.37,.8,.2),.088,.06),3);
      vec3 k=p-vec3(-.385,.76,.21);
      U(ball(k,.06),5);
      vec3 hk=k-vec3(-.01,-.14,.02);
      float hook=max(max(abs(length(hk.xy)-.075)-.016,abs(hk.z)-.016),-max(-hk.x,hk.y));
      U(min(hook,stick(k,vec3(0.),vec3(-.01,-.065,.02),.016)),5);
    `
  }
};
