// A small path tracer for signed distance fields, in one fragment shader. Every
// scene is a few lines of GLSL that say what stands where and what it's made of.
export const library = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec2 res,shift,span;uniform int frame,passes,bounces;uniform sampler2D past,glyph;
uniform vec3 eye,look,sunAt,sunTint,zenith,horizon,under;uniform float sunSize,lens,glow,fogLow,fogHigh,night,shade,reach;uniform vec3 shadeTint;
out vec4 paint;
const float PI=3.14159265;
uvec4 dice;
void toss(){dice=dice*1664525u+1013904223u;dice.x+=dice.y*dice.w;dice.y+=dice.z*dice.x;dice.z+=dice.x*dice.y;dice.w+=dice.y*dice.z;dice^=dice>>16u;dice.x+=dice.y*dice.w;dice.y+=dice.z*dice.x;dice.z+=dice.x*dice.y;dice.w+=dice.y*dice.z;}
vec2 rnd(){toss();return vec2(dice.xy)*2.3283064365386963e-10;}

float D;int M;
void U(float d,int m){if(d<D){D=d;M=m;}}
void S(float d,int m){if(-d>D){D=-d;M=m;}}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float box2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float ball(vec3 p,float r){return length(p)-r;}
float egg(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-5);}
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
// From y=0 (radius a) up to y=h (radius b), with an edge of e.
float cone(vec3 p,float a,float b,float h,float e){
  a-=e;b-=e;h-=2.*e;vec2 q=vec2(length(p.xz),p.y-e-h*.5);h*=.5;
  vec2 k1=vec2(b,h),k2=vec2(b-a,2.*h),ca=vec2(q.x-min(q.x,q.y<0.?a:b),abs(q.y)-h),cb=q-k1+k2*clamp(dot(k1-q,k2)/dot(k2,k2),0.,1.);
  float s=(cb.x<0.&&ca.y<0.)?-1.:1.;return s*sqrt(min(dot(ca,ca),dot(cb,cb)))-e;}
float ring(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
float stick(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
// Thicker at one end than the other.
float horn(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float slab(float d,float z,float h,float e){vec2 w=vec2(d,abs(z)-h)+e;return min(max(w.x,w.y),0.)+length(max(w,0.))-e;}
// An arch in the plane: w to each side, straight up to h, and round above it.
float arch(vec2 p,float w,float h){p.x=abs(p.x);return p.y>h?length(p-vec2(0.,h))-w:max(p.x-w,-p.y);}
float gate(vec3 p,float w,float h,float t){return max(arch(p.xy,w,h),abs(p.z)-t);}
float dome(vec3 p,float r){return max(length(p)-r,-p.y);}
float melt(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float bite(float a,float b,float k){return -melt(-a,b,k);}
float wedge(vec3 p,float w,float h,float t,float e){p.x=abs(p.x);vec2 n=normalize(vec2(h,w));float d=max(dot(p.xy-vec2(0.,h),n),-p.y);return max(d,abs(p.z)-t)-e;}
// A body of revolution whose radius follows a curve from the hem to the neck.
float robe(vec3 p,float a,float b,float h,float k){float t=clamp(p.y/h,0.,1.),r=mix(a,b,1.-pow(1.-t,k));vec2 d=vec2(length(p.xz)-r,abs(p.y-h*.5)-h*.5)+.03;return (min(max(d.x,d.y),0.)+length(max(d,0.))-.03)*.8;}
// n steps going up along +x, w wide in z, each a long and b high. Solid below.
float steps(vec3 p,float n,float a,float b,float w){float i=clamp(floor(p.x/a),0.,n-1.),d=1e9;for(float j=-1.;j<=1.;j++){float k=clamp(i+j,0.,n-1.);d=min(d,box(p-vec3((k+.5)*a,(k+1.)*b*.5,0.),vec3(a*.5,(k+1.)*b*.5,w),.004));}return d;}
vec2 turn(vec2 p,float n){float a=PI/n,b=mod(atan(p.y,p.x)+a,2.*a)-a;return length(p)*vec2(cos(b),sin(b));}
float turns(vec2 p,float n){float a=PI/n;return floor((atan(p.y,p.x)+a)/(2.*a));}
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float cypress(vec3 p,float h,float r){float t=clamp(p.y/h,0.,1.),w=r*sqrt(max(t*(1.-t),0.))*2.*(1.18-.55*t);vec2 d=vec2(length(p.xz)-w,abs(p.y-h*.5)-h*.5);return max(d.x*.55,d.y);}

// A wall's face is at z=0 and looks along +z. A window, a door, a round window.
void win(vec3 q,float w,float h){float a=arch(q.xy,w,h);S(slab(a,q.z,.07,.0),7);U(slab(a,q.z+.055,.01,.0),6);}
void door(vec3 q,float w,float h){float a=arch(q.xy,w,h);S(slab(a,q.z,.09,.0),7);U(slab(a,q.z+.08,.01,.0),9);}
void port(vec3 q,float r){float a=length(q.xy)-r;S(slab(a,q.z,.07,.0),7);U(slab(a,q.z+.055,.01,.0),6);}
// A roof with n sides, r to the middle of each, h high.
float spire(vec3 p,float n,float r,float h){vec2 q=turn(p.xz,n);return max((q.x-r*(1.-p.y/h))*h/sqrt(h*h+r*r),-p.y);}
// Towards the right of the picture, and towards you.
vec3 facing(vec3 p){return vec3((p.x-p.z)*.70711,p.y,(p.x+p.z)*.70711);}
void flag(vec3 p,float h,int m){U(stick(p,vec3(0.),vec3(0.,h,0.),.011),5);vec3 q=facing(p-vec3(0.,h-.1,0.));U(max(max(abs(q.y)-.085*(1.-q.x/.34),-q.x),abs(q.z+.02*sin(q.x*14.))-.007)*.7,m);}
void tree(vec3 p,float h,float r,int m){U(stick(p,vec3(0.),vec3(0.,h,0.),.022),9);U(ball(p-vec3(0.,h+r*.7,0.),r),m);}
// Somebody small, to show how big the rest is.
void peg(vec3 p,int m){U(cone(p,.055,.018,.15,.006),m);U(ball(p-vec3(0.,.175,0.),.036),13);}
// The parts most characters share.
void stand(vec3 p,int m){U(cyl(p-vec3(0.,.05,0.),.58,.05,.02),m);}
void arm(vec3 p,vec3 a,vec3 b,int cloth,int hand){U(horn(p,a,b,.088,.066),cloth);U(ball(p-b-normalize(b-a)*.045,.05),hand);}
`;

export const engine = `
float map(vec3 p){D=1e9;M=0;scene(p);return D;}
vec3 bend(vec3 p){vec2 e=vec2(1.,-1.)*.0006;return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
float far;
bool march(vec3 o,vec3 d,float most,out float t){t=0.;for(int i=0;i<220;i++){float s=map(o+d*t);if(s<.0005+.00004*t)return true;t+=s*.86;if(t>most)return false;}return t<most&&D<.01;}
bool blocked(vec3 o,vec3 d){float t=.004;for(int i=0;i<110;i++){float s=map(o+d*t);if(s<.0005)return true;t+=s*.9;if(t>9.)return false;}return false;}
vec3 sky(vec3 d){float k=d.y;return k>0.?mix(horizon,zenith,pow(k,.55)):mix(horizon,under,pow(-k,.4));}
void frameOf(vec3 n,out vec3 a,out vec3 b){float s=n.z>=0.?1.:-1.,k=-1./(s+n.z),c=n.x*n.y*k;a=vec3(1.+s*n.x*n.x*k,s*c,-s*n.x);b=vec3(c,s+n.y*n.y*k,-n.y);}
vec3 lean(vec3 n,vec2 u){float r=sqrt(u.x),f=6.2831853*u.y;vec3 a,b;frameOf(n,a,b);return normalize(a*r*cos(f)+b*r*sin(f)+n*sqrt(max(0.,1.-u.x)));}
vec3 disc(vec3 n,float size,vec2 u){vec3 a,b;frameOf(n,a,b);float r=sqrt(u.x)*size,f=6.2831853*u.y;return normalize(n+a*r*cos(f)+b*r*sin(f));}

struct Stuff{vec3 color,light;float rough,metal,coat;};
Stuff stuff(int m,vec3 p,vec3 n){Stuff s;s.color=ink[m].rgb;s.light=vec3(0.);s.rough=1.;s.metal=0.;s.coat=0.;finish(m,p,n,s);return s;}

vec4 look1(vec2 at){
  vec3 f=normalize(look-eye),r=normalize(cross(f,vec3(0.,1.,0.))),u=cross(r,f);
  vec3 o,d;
  if(lens<=0.){o=eye+r*at.x*span.x+u*at.y*span.y;d=f;}else{o=eye;d=normalize(f*lens+r*at.x*span.x+u*at.y*span.y);}
  vec3 sum=vec3(0.),keep=vec3(1.);float solid=0.;
  for(int b=0;b<=bounces;b++){
    float t;
    if(!march(o,d,b==0?FAR:12.,t)){if(b>0)sum+=keep*sky(d);break;}
    vec3 p=o+d*t;map(p);int m=M;vec3 n=bend(p);
    if(dot(n,d)>0.)n=-n;
    if(b==0&&m==16&&shade>0.){
      float open=blocked(p+n*.002,disc(normalize(sunAt),sunSize,rnd()))?0.:1.,air=blocked(p+n*.002,lean(n,rnd()))?0.:1.;
      float a=shade*(.72*(1.-open)+.42*(1.-air))*smoothstep(reach,reach*.35,length(p.xz));
      vec2 e=abs(at-shift);a=min(a,1.)*smoothstep(1.,.62,max(e.x,e.y));return vec4(shadeTint*a,a);
    }
    if(b==0){solid=clamp((p.y-fogLow)/(fogHigh-fogLow),0.,1.);solid=solid*solid*(3.-2.*solid);if(fogHigh<=fogLow)solid=1.;solid*=veil(m,p);}
    Stuff s=stuff(m,p,n);
    sum+=keep*s.light*(b==0?1.:glow);
    vec2 q=rnd();
    float face=pow(1.-clamp(dot(n,-d),0.,1.),5.),shine=s.metal>0.?1.:s.coat*(.04+.96*face);
    if(q.x<shine){
      vec3 h=reflect(d,n);h=normalize(mix(h,lean(n,rnd()),s.rough*s.rough));
      if(dot(h,n)<=0.)break;
      keep*=s.metal>0.?mix(s.color,vec3(1.),face):vec3(1.);
      o=p+n*.0016;d=h;
      // The lamp itself, in anything polished.
      float hot=smoothstep(cos(sunSize*1.6+s.rough*.5),1.,dot(d,normalize(sunAt)));
      if(hot>0.&&!blocked(o,d))sum+=min(keep*sunTint*hot*mix(3.,.35,s.rough),vec3(4.));
      continue;
    }
    vec3 l=disc(normalize(sunAt),sunSize,rnd());float on=dot(n,l);
    keep*=s.color;
    if(on>0.&&!blocked(p+n*.0016,l))sum+=keep*sunTint*on;
    o=p+n*.0016;d=lean(n,rnd());
    if(b>1){float live=max(keep.r,max(keep.g,keep.b));if(rnd().x>live)break;keep/=live;}
  }
  return vec4(min(sum,vec3(7.)),1.)*solid;
}
void main(){
  dice=uvec4(uvec2(gl_FragCoord.xy),uint(frame),uint(frame)*719u+17u);toss();toss();
  vec4 all=vec4(0.);
  for(int i=0;i<passes;i++){
    vec2 j=rnd()+rnd()-1.;
    vec2 at=((gl_FragCoord.xy+j*.62+.5*0.)/res*2.-1.)+shift;
    all+=look1(at);
  }
  paint=all+texelFetch(past,ivec2(gl_FragCoord.xy),0);
}`;

export const develop = `#version 300 es
precision highp float;uniform sampler2D past;uniform float count,exposure,punch,soft;uniform vec3 tone;out vec4 paint;
vec3 film(vec3 x){x*=exposure;vec3 a=x*(x+.0245786)-.000090537,b=x*(.983729*x+.4329510)+.238081;return clamp(a/b,0.,1.);}
void main(){
  vec4 s=texelFetch(past,ivec2(gl_FragCoord.xy),0)/count;float a=clamp(s.a,0.,1.);
  vec3 c=a>0.001?s.rgb/a:vec3(0.);
  c=mix(film(c),1.-exp(-c*exposure*1.05),soft);
  float g=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(g),c,punch)*tone;
  c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(vec3(.0031308),c));
  paint=vec4(clamp(c,0.,1.),a);
}`;
