// The town, and the table. The town climbs a hill by the water, and a tower stands
// in the middle of it, exactly on the line.

// Rows of houses go up from the quay. Row k is k*DEEP back, and every house fills
// a cell of its own, so a point only has to look at the four nearest.
const houses = `
float rise(float x,float k){float t=k*STEP*exp(-pow(abs(x)/WIDE,2.2));return floor(t*8.+.5)/8.;}
vec4 lot(float i,float k){return vec4(hash(vec3(i,k,1.7)),hash(vec3(k,i,5.1)),hash(vec3(i+9.,k,3.3)),hash(vec3(i,k+4.,8.9)));}
void house(vec3 p,float i,float k){
  vec4 r=lot(i,k);float foot=rise(i,k);
  float w=.4+.09*r.x,d=.42,h=(.62+.72*r.y)*(k<.5?.86:1.);
  int wall=r.z<.24?1:r.z<.52?2:r.z<.7?3:r.z<.87?14:15,top=r.w<.6?4:r.w<.84?13:9;
  // the hill itself, as a wall under whoever is on it
  U(box(p-vec3(0.,foot*.5-.5,0.),vec3(.5,foot*.5+.5,DEEP*.5),.0),1);
  if(taken(i,k))return;
  p.y-=foot;
  bool green=k>.5&&r.x>.86;
  if(green){U(cypress(p-vec3(-.22,-.03,.1),1.05+.4*r.y,.135),8);U(cypress(p-vec3(.06,-.03,.3),.8+.3*r.z,.115),8);U(cypress(p-vec3(.3,-.03,.0),1.2*r.w+.6,.13),8);return;}
  p.x+=(r.w-.5)*.12;
  U(box(p-vec3(0.,h*.5,0.),vec3(w,h*.5,d),.006),wall);
  vec3 q=p-vec3(0.,0.,d);
  if(abs(q.z)<.2&&p.y<h&&p.y>-.05){
    vec2 n=vec2(floor(w*2./.27),max(1.,floor((h-.06)/.36))),c=vec2(w*2./n.x,.36),g=q.xy+vec2(w,-.05),id=clamp(floor(g/c),vec2(0.),n-1.);
    vec2 a=g-(id+.5)*c;a.y+=.09;
    float o=arch(a,.047,.105);S(slab(o,q.z,.045,.0),7);
    U(slab(o,q.z+.034,.006,.0),hash(vec3(id,i*3.1+k))>LIT?6:7);
  }
  vec3 t=p-vec3(0.,h,0.);
  if(r.x<.3){U(box(t-vec3(0.,.025,0.),vec3(w+.03,.025,d+.03),.004),2);U(box(t-vec3((r.y-.5)*.4,.1,-.05),vec3(.13,.1,.13),.004),wall);}
  else if(r.x<.62)U(wedge(t,w+.05,.3+.1*r.y,d+.045,.0),top);
  else if(r.x<.8)U(spire(t,4.,w+.05,.34),top);
  else{U(cyl(t-vec3(0.,.04,0.),w*.86,.05,.004),2);U(dome(t-vec3(0.,.08,0.),w*.8),top);U(stick(t,vec3(0.,w*.8,0.),vec3(0.,w*.8+.26,0.),.012),5);}
}
void row(vec3 p,float k){
  if(k<0.||k>=ROWS)return;
  float o=mod(k,2.)*.5;vec3 q=p-vec3(o,0.,-k*DEEP);float i=floor(q.x+.5),s=q.x-i<0.?-1.:1.;
  for(int j=0;j<2;j++){float n=i+float(j)*s;if(abs(n+o)<=LONG&&abs(n+o)>GAP)house(q-vec3(n,0.,0.),n+o,k);}
}
void quay(vec3 p){
  // arches along the water, for boats
  vec3 q=p-vec3(0.,0.,DEEP*.5+.42);float w=LONG+.5;
  U(box(q-vec3(0.,.05,0.),vec3(w,.3,.42),.01),2);
  vec3 a=q-vec3(0.,-.25,.42);a.x-=clamp(floor(a.x/.74+.5),-floor((w-.4)/.74),floor((w-.4)/.74))*.74;
  S(slab(arch(a.xy,.24,.2),a.z,.3,.0),7);
  U(box(q-vec3(0.,.375,.36),vec3(w+.03,.025,.09),.006),1);
  vec3 l=q-vec3(1.48,.4,.3);l.x-=clamp(floor(l.x/2.96+.5),-floor(w/2.96),floor(w/2.96)-1.)*2.96;
  U(stick(l,vec3(0.),vec3(0.,.42,0.),.012),12);U(ball(l-vec3(0.,.46,0.),.055),11);
}
// The tower. One half of the clock is gold, the other is silver.
void tower(vec3 p){
  U(box(p-vec3(0.,TALL*.5-.5,0.),vec3(.46,TALL*.5+.5,.44),.012),2);
  for(float i=1.;i<4.;i++)U(box(p-vec3(0.,TALL*(.13+.2*i),0.),vec3(.51,.035,.49),.01),1);
  vec3 q=p-vec3(0.,0.,.44);
  if(abs(q.z)<.2){for(float i=0.;i<3.;i++){vec3 a=q-vec3(0.,TALL*(.16+.2*i),0.);S(slab(arch(a.xy,.1,.46),a.z,.06,.0),7);U(slab(arch(a.xy,.1,.46),a.z+.045,.008,.0),6);}}
  vec3 c=p-vec3(0.,TALL*.865,.46);
  U(cyl(c.xzy,.38,.03,.006),1);U(cyl(c.xzy-vec3(0.,.02,0.),.325,.03,.004),c.x<0.?5:11);U(box(c-vec3(0.,0.,.05),vec3(.012,.325,.012),.0),12);
  U(box(p-vec3(0.,TALL+.03,0.),vec3(.58,.05,.56),.012),1);
  vec3 t=p-vec3(0.,TALL+.08,0.);
  vec3 g=t;g.xz=abs(g.xz);U(cyl(g-vec3(.34,.34,.34),.06,.34,.005),2);U(cyl(t-vec3(0.,.3,0.),.15,.24,.01),6);
  U(box(t-vec3(0.,.71,0.),vec3(.48,.04,.48),.01),1);U(dome(t-vec3(0.,.75,0.),.4),4);
  U(stick(t,vec3(0.,1.1,0.),vec3(0.,1.75,0.),.018),5);U(ball(t-vec3(0.,1.46,0.),.07),5);
}
// Somewhere to look at the other half from.
void observatory(vec3 p){
  U(cyl(p-vec3(0.,.42,0.),.98,.42,.01),2);U(cyl(p-vec3(0.,.86,0.),1.04,.04,.01),1);
  vec3 a=p;a.xz=turn(p.xz,14.);vec3 q=vec3(a.z,a.y-.22,a.x-.98);float o=arch(q.xy,.085,.24);S(slab(o,q.z,.06,.0),7);U(slab(o,q.z+.045,.01,.0),6);
  vec3 t=p-vec3(0.,.9,0.);U(dome(t,.93),4);vec3 r=t;r.xz*=rot(.5);S(max(abs(r.x)-.13,max(-r.z,.15-t.y))*.9,7);
  U(stick(r,vec3(0.,.3,.2),vec3(0.,.86,1.1),.1),5);
}
// Somewhere to hear about it.
void hall(vec3 p){
  U(box(p-vec3(0.,.09,0.),vec3(1.38,.09,.5),.0),2);U(box(p-vec3(0.,.62,-.14),vec3(1.2,.5,.34),.0),14);
  vec3 c=p-vec3(0.,.62,.36);c.x-=clamp(floor(c.x/.4),-3.,2.)*.4+.2;U(cyl(c,.075,.46,.01),2);
  U(box(p-vec3(0.,1.15,.05),vec3(1.32,.07,.5),.006),1);U(wedge(p-vec3(0.,1.22,.05),1.36,.5,.5,.0),2);
  vec3 r=p-vec3(0.,1.38,.55);S(cyl(r.xzy,.12,.08,.0),7);U(cyl(r.xzy+vec3(0.,.05,0.),.12,.01,.0),6);
}
void mill(vec3 p){
  U(cone(p,.42,.3,1.35,.01),2);U(cone(p-vec3(0.,1.33,0.),.36,.02,.42,.0),4);vec3 q=p-vec3(0.,1.2,.42);q.xy*=rot(.4);
  U(stick(q,vec3(0.,0.,-.2),vec3(0.,0.,.08),.03),9);q.xy=turn(q.xy,4.);U(stick(q,vec3(0.),vec3(.95,0.,0.),.014),9);U(box(q-vec3(.6,.085,0.),vec3(.33,.075,.006),.0),11);
}
void water(vec3 p){U(p.y+.012*sin(p.x*2.1+p.z*5.3)*sin(p.z*7.1-p.x*.9)+.004*sin(p.x*9.+p.z*21.),10);}
void boat(vec3 p,float s,int m){p/=s;D/=s;
  U(max(egg(p-vec3(0.,.1,0.),vec3(.42,.16,.15)),p.y-.1),9);U(stick(p,vec3(.02,.08,0.),vec3(.02,.95,0.),.012),12);
  vec2 q=p.xy-vec2(.05,.18);U(max(max(max(-q.x,-q.y),dot(q-vec2(.34,0.),normalize(vec2(.68,.34)))),abs(p.z)-.01)*.9,11);
  q=vec2(-p.x-.0,p.y-.2);U(max(max(max(-q.x,-q.y),dot(q-vec2(.24,0.),normalize(vec2(.56,.24)))),abs(p.z)-.01)*.9,m);D*=s;}
void lighthouse(vec3 l){U(box(l-vec3(1.2,.12,-.0),vec3(2.2,.2,.4),.01),2);l-=vec3(-.5,.3,0.);
  U(cone(l,.3,.19,1.9,.01),abs(l.y-.95)<.24||l.y>1.6?15:11);U(cyl(l-vec3(0.,1.95,0.),.27,.03,.005),1);U(cyl(l-vec3(0.,2.12,0.),.13,.16,.005),6);U(dome(l-vec3(0.,2.28,0.),.19),4);}
`;
const consts = (o) =>
  Object.entries(o)
    .map(([k, v]) => `const float ${k}=${(+v).toFixed(3)};`)
    .join('');

const inks = { 1: '#e6cdb8', 2: '#f7ecde', 3: '#e6b09c', 14: '#ecd0a6', 15: '#d9917f', 4: '#b05a49', 13: '#7f4350', 9: '#7d5044', 11: '#fbf4ea', 8: '#4c7f58', 10: '#c58f86', 5: '#e0a53c' };
const nightInks = { 1: '#b9a7b4', 2: '#d5cbd6', 3: '#c08c93', 14: '#c4a78f', 15: '#a8646c', 4: '#8f4650', 13: '#6a3a58', 9: '#6b4650' };
// The water is a mirror with a colour of its own.
const wet = 'if(m==10){s.metal=1.;s.coat=0.;s.rough=.02;s.color=night>.5?vec3(.5,.56,.84):vec3(.95,.7,.58);s.light=night>.5?vec3(.0,.002,.02):vec3(.3,.085,.05);}if(m==11&&p.y>.7&&p.y<1.05&&p.z>.3)s.light=night*vec3(5.,2.7,.9);if(m==6)s.light=night*vec3(2.5,1.1,.24);';

export const places = {
  // The picture behind the title.
  town: {
    consts: { DEEP: 1.12, STEP: 0.98, WIDE: 6.4, ROWS: 6, LONG: 13, GAP: 0.9, LIT: 0.4, TALL: 7.4 },
    taken: 'return k==3.&&abs(i+4.5)<1.1||k==4.&&abs(i+4.5)<1.1||k==2.&&abs(i-4.)<1.6||k==3.&&abs(i-4.)<1.6||k==2.&&abs(i+9.)<1.1||k==1.&&abs(i+9.)<.6;',
    rest: `
      tower(p-vec3(0.,0.,-DEEP*2.));
      if(p.x<0.){observatory(p-vec3(-4.5,rise(-4.5,3.),-DEEP*3.));mill(p-vec3(-9.,rise(-9.,2.),-DEEP*2.));}
      else{hall(p-vec3(4.,rise(4.,2.),-DEEP*2.));lighthouse(p-vec3(11.2,0.,2.));}
      boat(p-vec3(-4.6,.0,2.9),1.25,3);boat(p-vec3(6.3,.0,3.6),1.05,15);boat(p-vec3(-8.7,.0,4.6),.9,4);`,
    look: [0, 3.4, 0]
  },
  // The same town from further off, along the top of the table.
  strip: {
    consts: { DEEP: 1.12, STEP: 0.42, WIDE: 9, ROWS: 4, LONG: 30, GAP: 0.9, LIT: 0.4, TALL: 3.5 },
    taken: 'return k==2.&&abs(i+7.)<1.1||k==3.&&abs(i+7.)<1.1||k==1.&&abs(i-6.5)<1.6||k==2.&&abs(i-6.5)<1.6||k==2.&&abs(i-15.)<.6;',
    rest: `tower(p-vec3(0.,0.,-DEEP));
      if(p.x<0.)observatory(p-vec3(-7.,rise(-7.,2.),-DEEP*2.));else{hall(p-vec3(6.5,rise(6.5,1.),-DEEP));mill(p-vec3(15.,rise(15.,2.),-DEEP*2.));}`,
    look: [0, 1.6, 0]
  }
};
export const views = {
  title: { place: 'town', w: 2400, h: 1500, span: [12, 7.5], shift: [0, 0.14] },
  tall: { place: 'town', w: 1080, h: 1920, span: [4.6, 8.18], shift: [0, 0.1] },
  strip: { place: 'strip', w: 2880, h: 360, span: [24, 3], shift: [0, 0.2] }
};
export const townScene = (place) => {
  const t = places[place];
  return {
    ink: inks,
    inks: { night: nightInks },
    finish: wet,
    globals: `${consts(t.consts)}bool taken(float i,float k){${t.taken}}${houses}`,
    // Water that's far enough away is sky.
    veil: 'return m==10?smoothstep(-15.,-5.,p.z):1.;',
    far: 90,
    scene: `
      float k=floor(-p.z/DEEP+.5),s=-p.z/DEEP-k<0.?-1.:1.;
      row(p,k);row(p,k+s);
      quay(p);
      ${t.rest}
      water(p);
      // nobody may step over a house they haven't looked at
      D=min(D,max(max(.42,p.z-.7),p.y-TALL-1.));`,
    eye: [0, t.look[1] + 8, 50],
    look: t.look,
    sun: { day: [-1, 0.72, 0.85], night: [1, 0.9, 0.75] },
    light: { day: { exposure: 0.54, punch: 1.0 }, night: { exposure: 0.72, punch: 1.12, zenith: [0.07, 0.09, 0.3], horizon: [0.16, 0.16, 0.5] } },
    bounces: 3
  };
};

// The table, from straight above. Whatever is casting those shadows is behind you.
views.stone = { place: 'stone', w: 1600, h: 1000, span: [8, 5], shift: [0, 0] };
views.slate = { place: 'stone', w: 900, h: 1500, span: [4.8, 8], shift: [0, 0], upright: true };
export const stone = (view, time) => {
  const side = time === 'day' ? -1 : 1,
    // On a phone the day is below and the night is above, and so are their trees.
    turn = view.upright ? 'p=vec3(p.z*SIDE*-1.,p.y,p.x);' : 'p.x*=-SIDE;';
  return {
    ink: { 16: time === 'day' ? '#f2b9a0' : '#5c5a86', 8: '#5f8a5a' },
    globals: `const float SIDE=${side}.;
      void branch(vec3 p,vec3 a,float yaw,float len){
        p-=a;p.xz*=rot(yaw);p.y+=.012*p.x*p.x;
        U(stick(p,vec3(-3.,0.,0.),vec3(len,0.,0.),.022),9);
        float s=.27,i=clamp(floor(p.x/s+.5),-8.,len/s);
        for(float j=-1.;j<=1.;j++){float n=clamp(i+j,-8.,floor(len/s));vec3 q=p-vec3(n*s,0.,0.);if(mod(n,2.)<.5)q.z=-q.z;q.xz*=rot(-.62-.2*sin(n*2.3));float l=.36*(1.-.45*clamp(n*s/len,0.,1.));U(egg(q-vec3(l,.02*sin(n*4.),0.),vec3(l,.012,l*.27))*.9,8);}
      }`,
    finish: `if(m==16){float a=noise(p*1.1+3.)*.55+noise(p*2.9)*.3+noise(p*7.3)*.15;float g=noise(p*vec3(70.,1.,70.));float v=noise(p*vec3(.55,1.,2.6)+vec3(4.*noise(p*.7),0.,0.));s.color*=.9+.16*a;s.color*=1.-.09*g*g;s.color*=1.-.03*smoothstep(.12,.0,abs(v-.5));}`,
    scene: `U(p.y,16);vec3 w=p;${turn}
      branch(p,vec3(-11.2,1.9,-5.2),-.42,2.9);branch(p,vec3(-11.1,2.2,-4.6),-.12,2.8);branch(p,vec3(-11.3,2.5,-3.2),.14,2.9);
      branch(p,vec3(-10.9,1.6,-3.6),-.3,2.3);branch(p,vec3(-11.1,2.3,.9),.2,2.5);branch(p,vec3(-10.9,1.8,2.1),-.14,2.4);branch(p,vec3(-11.3,2.3,2.7),.16,2.8);`,
    eye: [0, 14, 0.014],
    look: [0, 0, 0],
    sun: { [time]: view.upright ? [-0.42, 0.55, -side] : [side, 0.55, -0.42] },
    light: { day: { exposure: 0.52, punch: 1.1, sunSize: 0.011 }, night: { exposure: 0.4, punch: 0.92, sunSize: 0.011 } },
    bounces: 2
  };
};
