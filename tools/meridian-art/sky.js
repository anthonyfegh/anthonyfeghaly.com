// The events: ten things that cross the sky. And the parade, which walks.
// A flat star with n points, R to the tips and r to the hollows.
const star = (p, n, R, r, thick, ink, id) =>
  `{vec2 q${id}=turn((${p}).xy,${n}.);q${id}.y=abs(q${id}.y);float a${id}=PI/${n}.;vec2 v${id}=${r}*vec2(cos(a${id}),sin(a${id}));U(max(dot(q${id}-vec2(${R},0.),normalize(vec2(v${id}.y,${R}-v${id}.x))),abs((${p}).z)-${thick})*.85-.006,${ink});}`;
const cloud = `
  float puff=ball(c-vec3(-.42,.0,0.),.26);
  puff=melt(puff,ball(c-vec3(-.12,.16,.02),.34),.12);
  puff=melt(puff,ball(c-vec3(.24,.1,.0),.29),.12);
  puff=melt(puff,ball(c-vec3(.52,-.03,.0),.22),.12);
  puff=melt(puff,ball(c-vec3(.02,-.06,.16),.25),.12);
  puff=max(puff,-(c.y+.17));`;

export default {
  eclipse: {
    ink: { 3: '#1c1a3a', 4: '#e9b04a', 15: '#ffe2a0' },
    finish: 'if(m==15){s.light=vec3(3.4,2.3,.95)*(night>.5?1.3:1.);}if(m==3){s.color=ink[3].rgb*(.7+.6*noise(p*7.));}',
    scene: `
      vec3 c=p-vec3(0.,1.,0.);
      ${star('c+vec3(0.,0.,.16)', 24, '1.02', '.74', '.014', 5, 'a')}
      U(cyl((c+vec3(0.,0.,.08)).xzy,.74,.05,.02),15);
      U(ball(c-vec3(.07,-.045,.12),.66),3);
    `
  },
  noon: {
    ink: { 15: '#ffdf8a', 4: '#d9643f' },
    finish: 'if(m==15){s.light=vec3(1.5,.92,.26)*(night>.5?1.25:1.);}',
    scene: `
      vec3 c=p-vec3(0.,1.,0.);
      ${star('c+vec3(0.,0.,.1)', 12, '1.04', '.5', '.03', 5, 'a')}
      vec3 d=c+vec3(0.,0.,.05);d.xy*=rot(.2618);
      ${star('d', 12, '.8', '.5', '.03', 4, 'b')}
      U(ring(c.xzy,.5,.05),5);
      U(egg(c,vec3(.47,.47,.2)),15);
    `
  },
  meteors: {
    ink: { 3: '#7a4030', 15: '#ffc27a' },
    finish: 'if(m==15){float t=dot(p-vec3(0.,1.,0.),normalize(vec3(.75,.8,0.)));float k=fract(p.z*.5+.5);s.light=mix(vec3(3.,1.6,.45),vec3(1.5,.18,.05),clamp(k*0.+s.color.r*0.+tail,0.,1.));s.color=vec3(.05);}if(m==3)s.color*=.6+.8*noise(p*11.);',
    scene: `
      vec3 v=normalize(vec3(.72,.82,-.12));
      vec4 r[5]=vec4[5](vec4(-.42,.42,.2,.2),vec4(.24,.78,.0,.15),vec4(-.62,1.16,-.1,.11),vec4(.34,.26,.1,.1),vec4(-.05,1.42,-.2,.085));
      tail=0.;float near=1e9;
      for(int i=0;i<5;i++){vec3 a=r[i].xyz;float s=r[i].w;
        U(ball(p-a,s)-.02*noise(p*14.),3);
        float len=s*5.4;vec3 b=a+v*len;
        float h=horn(p,a+v*s*.25,b,s*.94,.004)*.8;
        if(h<near){near=h;tail=clamp(dot(p-a,v)/len*1.25,0.,1.);}
        U(max(h,-(dot(p-a,v)-s*.12)),15);}
    `
  },
  lightning: {
    ink: { 3: '#8f86b8', 15: '#ffd45a' },
    finish: 'if(m==15){s.light=vec3(2.6,1.7,.35)*(night>.5?1.35:1.);s.color=vec3(.1);}',
    scene: `
      vec3 c=p-vec3(0.,1.52,0.);${cloud}
      U(puff,3);
      vec2 b=p.xy-vec2(.02,0.);
      float up=max(abs(dot(b-vec2(.02,1.1),normalize(vec2(.88,-.47))))-.13,max(b.y-1.42,.8-b.y));
      float low=max(max(dot(b-vec2(-.2,.06),normalize(vec2(-.8,.2))),dot(b-vec2(-.2,.06),normalize(vec2(.8,-.5)))),b.y-.92);
      U(max(min(up,low),abs(p.z-.06)-.07)-.012,15);
    `
  },
  lion: {
    ink: { 3: '#e0a35c', 4: '#c8623f', 14: '#8f3f36', 12: '#2b1a22', 13: '#f3dcb8' },
    scene: `
      vec3 c=p-vec3(0.,1.,0.);
      ${star('c+vec3(0.,0.,.2)', 16, '1.02', '.72', '.03', 14, 'a')}
      vec3 d=c+vec3(0.,0.,.12);d.xy*=rot(.196);
      ${star('d', 16, '.88', '.62', '.035', 4, 'b')}
      ${star('c+vec3(0.,0.,.03)', 16, '.72', '.54', '.035', 5, 'c')}
      float f=egg(c-vec3(0.,.02,.06),vec3(.45,.47,.24));
      vec3 q=c;q.x=abs(q.x);
      f=melt(f,egg(q-vec3(.1,-.17,.27),vec3(.15,.12,.12)),.08);
      f=melt(f,horn(c,vec3(0.,.26,.24),vec3(0.,-.06,.36),.075,.095),.06);
      U(f,3);
      U(egg(q-vec3(.41,.33,-.02),vec3(.105,.11,.06)),3);U(egg(q-vec3(.41,.33,.025),vec3(.06,.065,.035)),14);
      U(max(egg(c-vec3(0.,-.03,.42),vec3(.105,.085,.05)),(c.y+.03)*.7-.03+.0*abs(c.x))-.004,12);
      U(egg(c-vec3(0.,-.31,.22),vec3(.12,.11,.09)),13);
      vec2 e=q.xy-vec2(.185,.14);if(c.z>0.)U(max(max(f-.012,abs(length(e)-.068)-.014),e.y+.01)*.8,12);
      if(c.z>0.)U(max(max(f-.01,abs(c.x)-.008),abs(c.y+.15)-.06)*.8,12);
    `
  },
  hail: {
    ink: { 3: '#dfe3f3', 14: '#cfe6f5' },
    finish: 'if(m==14){s.coat=1.;s.rough=.06;}',
    scene: `
      vec3 c=p-vec3(0.,1.56,0.);${cloud}
      U(puff,3);
      vec4 r[10]=vec4[10](vec4(-.5,1.12,.05,.085),vec4(-.18,1.02,.1,.11),vec4(.2,1.14,.05,.075),vec4(.5,1.0,.0,.095),vec4(-.4,.72,.0,.1),vec4(.04,.7,.12,.085),vec4(.38,.62,.05,.115),vec4(-.6,.36,.05,.075),vec4(-.14,.32,.0,.115),vec4(.22,.22,.1,.08));
      for(int i=0;i<10;i++)U(ball(p-r[i].xyz,r[i].w),14);
    `
  },
  dusk: {
    ink: { 15: '#ff9a4a', 3: '#c8455a', 4: '#7a3560' },
    finish: 'if(m==15){float t=clamp((p.y-.92)/.8,0.,1.);s.light=mix(vec3(2.2,.42,.1),vec3(2.4,1.25,.28),t)*(night>.5?1.15:1.);s.color=vec3(.1);}',
    scene: `
      vec3 c=p-vec3(0.,.92,0.);
      U(max(cyl(c.xzy,.78,.06,.012),-c.y+.012),15);
      // the water has the other half of it
      float n=5.;for(float i=0.;i<n;i++){float y=-.1-i*.145;float w=.8*sqrt(max(0.,1.-pow((y+.0)/.86,2.)))*(1.-.05*i);float o=.06*sin(i*2.4);
        U(box(c-vec3(o,y,0.),vec3(w,.052-.005*i,.05),.045),i<2.?3:4);}
      U(box(c-vec3(0.,.0,.02),vec3(1.04,.014,.07),.01),5);
      vec3 b=p-vec3(-.44,1.62,.1);b.x=abs(b.x);U(horn(b,vec3(0.,0.,0.),vec3(.12,.06,0.),.016,.006),12);
      b=p-vec3(-.7,1.47,.1);b.x=abs(b.x);U(horn(b,vec3(0.,0.,0.),vec3(.09,.045,0.),.013,.005),12);
    `
  },
  storm: {
    ink: { 3: '#a79fc6', 4: '#8279a8', 14: '#c8623f', 8: '#54866a' },
    scene: `
      float near=1e9;int m=3;
      for(float i=0.;i<9.;i++){float t=i/8.;float y=.12+t*1.66;float R=.06+.78*pow(t,1.35);float w=.035+.075*t;
        vec3 q=p-vec3(.16*sin(t*5.2+.4),y,.05*cos(t*4.));q.xy*=rot(.16*sin(i*1.7)+.05);
        float an=atan(q.z,q.x);q.y+=.055*R*sin(an*2.+i);
        float d=length(vec2(length(q.xz)-R,q.y*1.25))-w*(.75+.25*sin(an+i*1.9));
        if(d<near){near=d;m=mod(i,2.)<.5?3:4;}}
      U(near*.75,m);
      // things that were somebody's
      vec3 a=p-vec3(-.74,.86,.25);a.xy*=rot(.7);a.xz*=rot(.5);U(box(a,vec3(.1,.085,.09),.006),11);U(wedge(a-vec3(0.,.085,0.),.125,.11,.1,.0),14);
      vec3 b=p-vec3(.8,.6,.2);b.xy*=rot(-.9);U(cypress(b+vec3(0.,.15,0.),.34,.07),8);
      vec3 d=p-vec3(.62,.24,.3);d.xy*=rot(.5);d.xz*=rot(.4);U(box(d,vec3(.075,.05,.06),.006),11);
    `
  },
  aurora: {
    ink: { 15: '#7fe0b0', 3: '#eef0fa', 8: '#3f6f66' },
    finish: 'if(m==15){float t=clamp((p.y-foot)/max(crown,.1),0.,1.);vec3 g=mix(vec3(.25,1.9,.85),vec3(.4,.55,1.9),smoothstep(.1,.6,t));g=mix(g,vec3(1.3,.25,1.3),smoothstep(.55,1.,t));s.light=g*(night>.5?1.1:.75)*(1.15-.6*t);s.color=vec3(.08);}',
    scene: `
      foot=0.;crown=1.;float near=1e9;
      for(float k=0.;k<3.;k++){
        float w=.068;float id0=clamp(floor(p.x/w+.5),-14.,14.);
        for(float j=-1.;j<=1.;j++){float id=clamp(id0+j,-14.,14.);float x=id*w;
          float z=-.42+k*.34+.17*sin(x*3.4+k*1.9);
          float lo=.62+.1*sin(x*2.6+k*2.3)-k*.05;float hi=.62+.26*sin(x*4.1+k*1.3)*.7+.2*cos(x*1.7+k);hi*=.86-.0*k;hi=max(hi,.2);
          float d=stick(p,vec3(x,lo,z),vec3(x,lo+hi,z),.0185);
          if(d<near){near=d;foot=lo;crown=hi;}
          U(d,15);}
      }
      // hills, with nobody up but the trees
      float hill=min(egg(p-vec3(-.35,.0,.1),vec3(.85,.4,.5)),egg(p-vec3(.5,-.06,.2),vec3(.68,.36,.46)));
      U(max(hill,-(p.y-.02)),3);
      U(cypress(p-vec3(-.62,.3,.36),.3,.065),8);U(cypress(p-vec3(-.48,.33,.38),.22,.052),8);U(cypress(p-vec3(.66,.24,.44),.26,.058),8);
    `
  },
  wish: {
    ink: { 15: '#ffe9b0', 4: '#e08a5a', 14: '#d9708a' },
    finish: 'if(m==15){s.light=vec3(1.5,1.,.36)*(night>.5?1.3:1.);s.color=vec3(.4,.26,.08);}',
    scene: `
      vec3 c=p-vec3(-.3,.66,.1);c.xy*=rot(1.18);
      vec2 q=turn(c.xy,5.);q.y=abs(q.y);vec2 v=.2*vec2(cos(.6283),sin(.6283));vec2 nn=normalize(vec2(v.y,.44-v.x));
      float e=dot(q-vec2(.44,0.),nn);
      U((max(e+.55*abs(c.z),abs(c.z)-.16)*.7)-.02,15);
      // three ribbons, all late
      for(float i=0.;i<3.;i++){vec3 r=p-vec3(1.32-.1*i,-.04+.2*i,-.02-.05*i);float R=1.42+.12*i-.1*i;float an=atan(r.y,r.x);
        float w=.05-.008*i;float t=clamp((an-1.72)/.7,0.,1.);
        float d=max(max(abs(length(r.xy)-R)-w*smoothstep(0.,.45,t),abs(r.z)-.02),max(1.74+.03*i-an,an-2.45+.07*i));
        U(d*.8-.004,i<.5?5:i<1.5?4:14);}
      vec3 s=p-vec3(.62,.6,.1);${star('s', 4, '.13', '.035', '.012', 5, 'b')}
      vec3 u=p-vec3(-.72,1.5,.0);${star('u', 4, '.17', '.045', '.012', 5, 'c')}
      vec3 w=p-vec3(.24,.24,.1);${star('w', 4, '.09', '.026', '.012', 5, 'd')}
    `
  }
};

export const parade = {
  parade: {
    ink: { 3: '#c8455a', 4: '#e0a63c', 14: '#2f7f86', 15: '#5a4a8f', 9: '#7a4f36' },
    scene: `
      U(cyl(p-vec3(0.,.05,0.),.95,.05,.02),1);
      // the drum
      vec3 d=p-vec3(-.02,.42,.32);
      U(cyl(d,.33,.24,.012),3);U(cyl(d-vec3(0.,.24,0.),.36,.035,.012),4);U(cyl(d+vec3(0.,.24,0.),.36,.035,.012),4);U(cyl(d-vec3(0.,.265,0.),.31,.015,.004),11);
      vec3 z=d;float an=atan(z.x,z.z);float tri=abs(fract(an*2.2282)-.5)*4.-1.;U(max(abs(length(z.xz)-.335)-.008,abs(z.y-tri*.19)*.42-.008)*.7,11);
      U(stick(d,vec3(-.12,.33,.05),vec3(.2,.56,.22),.013),9);U(ball(d-vec3(-.12,.33,.05),.035),11);
      U(stick(d,vec3(.14,.33,-.02),vec3(-.12,.6,.16),.013),9);U(ball(d-vec3(.14,.33,-.02),.035),11);
      // the banners
      for(float i=-1.;i<=1.;i++){vec3 b=p-vec3(i*.56,0.,-.18-.06*abs(i));float h=i==0.?2.02:1.74;
        U(stick(b,vec3(0.,.1,0.),vec3(0.,h,0.),.02),9);U(ball(b-vec3(0.,h+.03,0.),.045),5);
        vec3 f=b-vec3(0.,h-.42,.04+.02*sin(b.y*7.+i));U(stick(b,vec3(-.21,h-.07,.04),vec3(.21,h-.07,.04),.012),5);
        float cut=max(box2(f.xy,vec2(.19,.34)),(-.34+(.19-abs(f.x))*.9-f.y)*.74);
        U(max(cut,abs(f.z)-.01)*.8,i==0.?3:i<0.?14:15);
        U(max(length(f.xy-vec2(0.,.08))-.085,abs(f.z-.004)-.014)*.8,i==0.?4:11);}
    `
  }
};
