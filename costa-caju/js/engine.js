'use strict';
// ───────── util
const PI=Math.PI,TAU=PI*2,abs=Math.abs,min=Math.min,max=Math.max,sin=Math.sin,cos=Math.cos,sqrt=Math.sqrt,floor=Math.floor,hyp=Math.hypot,atan2=Math.atan2;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, sat=x=>clamp(x,0,1), smooth=t=>{t=sat(t);return t*t*(3-2*t)};
const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
let _seed=7;const rnd=()=>{_seed=(_seed*1664525+1013904223)>>>0;return _seed/4294967296};
const rr=(a,b)=>a+(b-a)*rnd(), pick=a=>a[floor(rnd()*a.length)], chance=p=>rnd()<p;
const hash3=(x,y,z)=>{const s=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-floor(s)};
// ───────── matrizes 3x4 (linhas): [r00 r01 r02 tx | r10 r11 r12 ty | r20 r21 r22 tz]
const M={
 id:()=>[1,0,0,0,0,1,0,0,0,0,1,0],
 t:(x,y,z)=>[1,0,0,x,0,1,0,y,0,0,1,z],
 s:(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0],
 rx:a=>{const c=cos(a),s=sin(a);return[1,0,0,0,0,c,-s,0,0,s,c,0]},
 ry:a=>{const c=cos(a),s=sin(a);return[c,0,s,0,0,1,0,0,-s,0,c,0]},
 rz:a=>{const c=cos(a),s=sin(a);return[c,-s,0,0,s,c,0,0,0,0,1,0]},
 mul(a,b){const o=new Array(12);for(let r=0;r<3;r++){const i=r*4,x=a[i],y=a[i+1],z=a[i+2];o[i]=x*b[0]+y*b[4]+z*b[8];o[i+1]=x*b[1]+y*b[5]+z*b[9];o[i+2]=x*b[2]+y*b[6]+z*b[10];o[i+3]=x*b[3]+y*b[7]+z*b[11]+a[i+3]}return o},
 m(...a){let r=a[0];for(let i=1;i<a.length;i++)r=M.mul(r,a[i]);return r},
 p:(m,x,y,z)=>[m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]],
 yaw(x,y,z,a,s=1){const c=cos(a)*s,n=sin(a)*s;return[c,0,n,x,0,s,0,y,-n,0,c,z]},
 q(p,q){const x=q[0],y=q[1],z=q[2],w=q[3];return[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),p[0],2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),p[1],2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y),p[2]]}
};
const qYaw=a=>[0,sin(a/2),0,cos(a/2)];
function qInt(q,w,dt){const[x,y,z,s]=q,a=w[0]*dt/2,b=w[1]*dt/2,c=w[2]*dt/2;q[0]+=a*s+b*z-c*y;q[1]+=b*s+c*x-a*z;q[2]+=c*s+a*y-b*x;q[3]+=-a*x-b*y-c*z;const l=1/hyp(q[0],q[1],q[2],q[3]);q[0]*=l;q[1]*=l;q[2]*=l;q[3]*=l}
// 4x4 colunas
function persp(fy,as,n,f){const t=1/Math.tan(fy/2);return[t/as,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]}
function ortho(w,h,n,f){return[1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]}
function lookDir(e,d,up=[0,1,0]){let z=[-d[0],-d[1],-d[2]],l=1/hyp(...z);z=z.map(v=>v*l);let x=[up[1]*z[2]-up[2]*z[1],up[2]*z[0]-up[0]*z[2],up[0]*z[1]-up[1]*z[0]];l=1/hyp(...x);x=x.map(v=>v*l);const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
 return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]),-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]),-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]),1]}
function mul4(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
// ───────── materiais
const PLAIN=0,PAINT=1,PAINT2=2,LEAF=3,CORR=4,SIDING=5,WINDOW=6,SIGN=7,HEAD=8,TAIL=9,WATER=10,GRASS=11,SHINGLE=12,BRICK=13,WOOD=14,CGLASS=15,WIRE=16,ASPH=17,FLOWER=18,PALM=19,CHAIN=20,PUFF=21,SAND=22,CONT=23,NEON=24,SIREN=25,GARAGE=26,STUCCO=27,BARK=28,GLOW=29,TILE_=30,ONDA=31,SLAB=32,PAPEL=33,ONDAM=34,ESPU=35,FEIXE=36,XADR=37,PARQ=38,TAPT=39,AZUL=40,FOGO=41,FUMO=42;
const cv=document.getElementById('gl');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
const VS=`#version 300 es
precision highp float;precision highp sampler2D;precision highp int;
layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aC;layout(location=3)in vec2 aU;
layout(location=4)in vec4 i0;layout(location=5)in vec4 i1;layout(location=6)in vec4 i2;layout(location=7)in vec4 iA;layout(location=8)in vec4 iB;
uniform mat4 uVP,uSVP;uniform float uT;
out vec3 vW,vN;out vec4 vS;out vec2 vU;out vec4 vK;flat out vec3 vC;flat out ivec2 vM;flat out float vA;
void main(){int m=int(aC.a*255.+.5);int fl=int(iB.a*255.+.5);vec4 p=vec4(aP,1.);vec3 w=vec3(dot(i0,p),dot(i1,p),dot(i2,p));
 if(m==19||m==3||m==18){float s=sin(uT*1.6+w.x*.35+w.z*.3)*.035*max(aP.y-2.,0.)*.5;w.x+=s;w.z+=s*.6;}
 vN=vec3(dot(i0.xyz,aN.xyz),dot(i1.xyz,aN.xyz),dot(i2.xyz,aN.xyz));
 vC=(m==1||m==21||m==41||m==42)?iA.rgb:m==2?iB.rgb:aC.rgb;vA=iA.a;vM=ivec2(m,fl);vU=aU;vW=w;
 gl_Position=uVP*vec4(w,1.);vK=gl_Position;vS=uSVP*vec4(w+normalize(vN+1e-5)*.11,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2D;precision highp int;precision highp sampler2DShadow;
in vec3 vW,vN;in vec4 vS;in vec2 vU;in vec4 vK;flat in vec3 vC;flat in ivec2 vM;flat in float vA;
layout(location=0)out vec4 oC;layout(location=1)out vec4 oN;
uniform sampler2DShadow uSh;uniform sampler2D uSg;uniform vec3 uSun,uCam,uShade,uAmb;uniform float uT,uNight;uniform vec4 uFade;uniform vec2 uRes;uniform vec4 uL[16];uniform vec4 uWx;uniform vec3 uFogC;uniform vec2 uVw;uniform float uTr,uGl,uFr;uniform vec3 uLc[16];uniform int uLn;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float pt(float c,float w,float du,float dk){return mix(1.,fract(c)<du?dk:1.,1.-smoothstep(.2,.42,w));}
float hr(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
float ju(vec2 g,vec2 w,float s){vec2 a=min(fract(g),1.-fract(g));float k=max(w.x,w.y);return mix(step(min(a.x,a.y),s),0.,smoothstep(.25,.55,k));}
float bay(vec2 p){ivec2 i=ivec2(p)&3;int k=i.x+i.y*4;int b[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return(float(b[k])+.5)/16.;}
void main(){int m=vM.x,fl=vM.y;vec3 n=normalize(vN),c=vC;float edge=1.;bool leaf=m==3||m==18||m==19;
 if(!leaf&&dot(n,uCam-vW)<0.)n=-n;
 vec2 px=gl_FragCoord.xy;vec2 fw=fwidth(vU);
 if(uTr<.5&&vW.y>uFade.w+2.3){vec2 q=(px-uFade.xy)/uRes.y;if(uFr>.01&&length(q*vec2(.62,1.)-vec2(0.,.02))+.016*hr(floor(px*.5)*.013)<uFr&&vK.w<uFade.z-1.6)discard;}if(vN.y<-.5&&vW.y<.25&&vW.x<3000.&&uTr<.5)discard;
 if(m==20){vec2 g=vU*3.2;vec2 a=abs(fract(vec2(g.x+g.y,g.x-g.y))-.5);if(max(a.x,a.y)<.40&&vU.y<1.5&&vU.y>.1)discard;}
 bool burnt=(fl&4)!=0;
 float glow=0.;
 // padrões
 if(m==4){c*=pt(vU.x*1.6,fw.x*1.6,.14,.86);}
 else if(m==5){c*=pt(vU.y*2.,fw.y*2.,.14,.89);}
 else if(m==23){c*=pt(vU.x*2.,fw.x*2.,.35,.8);}
 else if(m==26){c*=pt(vU.y*2.2,fw.y*2.2,.2,.8);}
 else if(m==12){vec2 g=vec2(vU.x*1.6+floor(vU.y*2.4)*.5,vU.y*2.4);c*=pt(g.y,fw.y*2.4,.16,.86);c*=.95+.08*h2(floor(g));}
 else if(m==13){vec2 g=vec2(vU.x*1.7+floor(vU.y*3.4)*.5,vU.y*3.4);c*=pt(g.y,fw.y*3.4,.16,.88);}
 else if(m==14){c*=pt(vU.x*2.2,fw.x*2.2,.1,.8);c*=.95+.08*h2(vec2(floor(vU.x*2.2),1.));}
 else if(m==28){c*=fract(vU.y*2.3+vU.x*.4)<.28?.74:1.;}
 else if(m==27){c*=.985+.03*h2(floor(vU*3.));}
 else if(m==11){float q=ns(vW.xz*.11)+.35*ns(vW.xz*.9);c*=q>.86?1.06:q<.42?.94:1.;c*=.97+.06*ns(vW.xz*2.6);vec2 g=floor(vW.xz*4.);float r=hr(g);if(r>.955){vec2 f=fract(vW.xz*4.);if(abs(f.x-.5)<.2)c*=f.y<.5?.84:1.14;}else if(r<.0045&&ns(vW.xz*.09+4.)>.5)c=hr(g+7.)>.6?vec3(.98,.9,.45):hr(g+3.)>.5?vec3(.95,.93,.9):vec3(.93,.55,.66);}
 else if(m==30){vec2 g=vW.xz*1.35;c*=.955+.09*hr(floor(g));c*=1.-.13*ju(g,fwidth(g),.045);}
 else if(m==32){vec2 g=vW.xz*.42;c*=.97+.06*hr(floor(g));c*=1.-.1*ju(g,fwidth(g),.018);if(hr(floor(vW.xz*3.))>.985)c*=.92;}
 else if(m==31){float f=fract(vW.z*.42+.2*sin(vW.x*1.35)),w=fwidth(vW.z*.42);float k=smoothstep(.46-w,.46+w,f)-smoothstep(.94-w,.94+w,f);c=mix(vec3(.93,.9,.83),vec3(.33,.33,.4),k*.86);vec2 g=vW.xz*3.;c*=.95+.09*hr(floor(g));}
 else if(m==33){vec2 g=vU*vec2(2.4,2.4);vec2 f=abs(fract(g+vec2(floor(g.y)*.5,0.))-.5);c*=f.x+f.y<.2?1.12:.985;}
 else if(m==37){vec2 g=floor(vW.xz*1.25);c=mod(g.x+g.y,2.)<.5?c:mix(c*.42,vec3(.2,.18,.24),.35);vec2 h=vW.xz*1.25;c*=1.-.1*ju(h,fwidth(h),.03);}
 else if(m==38){vec2 q=vW.xz*1.4,k=floor(q),f=fract(q);bool v=mod(k.x+k.y,2.)<.5;float s=v?f.x:f.y;c*=.9+.16*hr(k*4.+floor(s*4.)+(v?9.:0.));if(fract(s*4.)<.08)c*=.88;}
 else if(m==39){vec2 a=abs(vU-.5)*2.;float e=max(a.x,a.y);if(e>.86)c*=.62;else if(e>.76)c=mix(c,vec3(.98,.93,.8),.85);else{vec2 g=abs(fract(vU*vec2(5.,4.))-.5);float d=g.x+g.y;if(d<.2)c=mix(c,vec3(.98,.9,.7),.8);else if(d>.42&&d<.5)c*=.72;}}
 else if(m==40){vec2 g=vU*2.6;vec2 f=fract(g);float k=hr(floor(g));float d=length(f-.5);c=mix(c,vec3(.96,.96,.94),step(.12,abs(d-.3)));c*=.97+.06*k;c*=1.-.14*ju(g,fwidth(g),.04);}
 else if(m==34){edge=0.;float q=ns(vec2(vW.x*.9+vW.z*.7,vU.y*3.)+uT*vec2(.3,-.9));if(vU.y<.1+q*.12)discard;c=mix(vec3(.13,.56,.58),vec3(.36,.84,.76),smoothstep(.15,.95,vU.y));c=floor(c*16.)/16.;if(abs(fract(vU.y*2.6+q*.8)-.5)<.045)c+=.14;float fo=float((fl>>5)&7)/7.;if(vU.y>1.04-fo*(.55+.5*q)||vU.y<fo*.5*q)c=vec3(.95,.99,.97);}
 else if(m==35){edge=0.;float q=abs(ns(vW.xz*1.15+uT*vec2(.1,.05))-.5),r=abs(ns(vW.xz*2.4-uT*.1)-.5);float k=vU.y;if(min(q,r*.8)>.035+.16*k)discard;c=vec3(.95,.99,.97);}
 else if(m==36){edge=0.;}
 else if(m==22){c*=ns(vW.xz*vec2(.3,.16))>.62?.965:1.;if(h2(floor(vW.xz*2.5))>.985)c*=.93;c*=.975+.05*hr(floor(vW.xz*6.));c=mix(c,vec3(.72,.8,.88),uNight*.55);}
 else if(m==17){c*=.965+.07*hr(floor(vW.xz*5.));if(h2(floor(vW.xz*2.))>.98)c*=.93;c*=ns(vW.xz*.12)>.7?.96:1.;float k=abs(ns(vW.xz*.55)-.5);if(k<.008&&ns(vW.xz*.07+3.)>.56)c*=.8;}
 else if(m==6||m==15){float s=fract((vW.x+vW.z)*.45+vW.y*.8);c=s<.17?c*1.75+.04:s<.23?c*1.35:c;
  if(m==6&&uNight>.35){vec2 g=floor(vW.xz*.4)+floor(vW.y*.33)*5.;float r=hr(g+3.);if(r>.4){vec3 q=r>.93?mix(vec3(.35,.6,1.),vec3(.75,.9,1.),ns(vec2(uT*3.+g.x,g.y))):r>.84?vec3(1.,.66,.62):r>.72?vec3(.95,.93,.8):vec3(1.,.8,.4);c=q*(vU.y>.0&&fract(vW.y*.5)>.8?.86:1.);glow=1.;}}}
 else if(m==7||m==24){vec4 t=texture(uSg,vU);c=t.rgb;if(m==24||uNight>.4)glow=m==24?1.:.6;}
 else if(m==8){glow=(fl&1)!=0?1.:0.;c=(fl&1)!=0?vec3(1.,.97,.75):vec3(.93,.92,.86);}
 else if(m==9){glow=(fl&2)!=0?1.:(fl&1)!=0?.6:0.;c=(fl&2)!=0?vec3(1.,.2,.15):vec3(.72,.13,.13);}
 else if(m==25){bool on=(fl&8)!=0;float s=step(.5,fract(uT*2.4+c.r*.5));c=on?c*(.55+s*.9):c*.8;glow=on?s:0.;}
 else if(m==41){edge=0.;glow=1.;float fc=abs(dot(n,normalize(uCam-vW)));float q=ns(vec2(vW.x*1.1+vW.y*.7,vW.z*1.1-vW.y*.9)+uT*vec2(1.6,-2.4));c=mix(c*vec3(.98,.5,.2),c,smoothstep(.25,.75,fc+(q-.5)*.7));if(q>.72)c=mix(c,vec3(1.,.97,.75),.55);}
 else if(m==42){edge=0.;float q=ns(vec2(vW.x*.9+vW.y*.6,vW.z*.9-vW.y*.5)+uT*.3);c*=q>.55?1.1:.94;}
 else if(m==29){glow=uNight>.3?1.:0.;}
 if(burnt&&m!=21){c=vec3(.135,.12,.15)*(.85+.4*h2(floor(vU*4.)));glow=0.;}
 if(m==10){float d=vU.x;vec2 p=vW.xz;float w=ns(p*.16+uT*.12)+.5*ns(p*vec2(.5,.3)-uT*.2);
  c=mix(vec3(.24,.74,.68),vec3(.13,.56,.60),smoothstep(3.,26.,d+w*7.-floor(d/6.)*.0));c=floor(c*18.)/18.;
  float l=abs(fract(w*3.2)-.5);if(l<.05&&ns(p*.25+9.)>.5)c+=.12;c*=.97+.05*ns(p*.9+uT*.3);if(d<9.&&d>0.){float q=abs(ns(p*.8+uT*.25)-.5);if(q<.035)c+=.12*(1.-d/9.);}{float sg=hr(floor(p*2.2)+floor(uT*2.5));if(sg>.9965){c=vec3(1.,1.,.96);glow=.35;}}
  float f=d-1.2-sin(uT*.8+p.x*.05+p.y*.06)*1.1+ns(p*.6)*1.6;float lc=abs(ns(p*1.1+vec2(0.,uT*.1))-.5);if(f<-.7){c=mix(vec3(.80,.69,.45),vec3(.66,.78,.66),.12+.22*ns(p*.5+uT*.2))+(lc<.035&&f>-4.?.12:0.);c=mix(c,vec3(.9,.78,.5),smoothstep(-3.5,-8.,f+w*1.5));}else if(f<.7||abs(f-3.4)<.22&&lc>.06)c=vec3(.95,.99,.96);
  if(d<-90.)c=vec3(.13,.56,.60);
  if(uGl>.02){float g=ns(p*vec2(1.5,.8)+vec2(uT*.7,-uT*.4))*.6+ns(p*3.1-uT*.8)*.4;if(g>.8-uGl*.09){c=mix(c,uNight>.6?vec3(.75,.84,1.):vec3(1.,.8,.46),min(1.,uGl*1.1));glow=max(glow,uGl*.25);}}
  edge=0.;}
 // luz
 float ndl=dot(n,uSun);vec3 sp=vS.xyz*.5+.5;float sh=1.;
 if(all(greaterThan(sp,vec3(0.)))&&all(lessThan(sp,vec3(1.))))sh=texture(uSh,vec3(sp.xy,sp.z-.0009));
 vec3 base=c;
 if(leaf){vec2 cell=floor(vW.xz*2.6+vW.y*vec2(1.7,2.3));float r=h2(cell);float v=ndl*.52+n.y*.36+(r-.5)*.34+(sh-1.)*.38;
  if(m==19)v=ndl*.35+n.y*.3+sh*.3-.12+(fract(vU.x*5.)<.35?-.3:0.);
  vec3 dk=m==18?vec3(.55,.12,.16):vec3(.13,.36,.29);
  if(m==18&&ns(vW.xz*.9+vW.y*.7)>.74){c=vec3(.2,.45,.27);dk=vec3(.1,.27,.27);}
  c=v>.66?c*1.1+vec3(.03,.03,.0):v>.34?c:v>.08?mix(c,dk,.48):mix(c,dk,.9);base=c;edge=.5;}
 else if(m!=16&&m!=21&&m!=10&&m!=34&&m!=35&&m!=36){float lit=ndl>.03?sh:0.;
  if(abs(n.y)<.5&&vW.x<3000.)c*=mix(.83,1.,smoothstep(-.1,1.3,vW.y))*(1.+.06*smoothstep(3.,16.,vW.y));
  if((fl&16)!=0&&(m==1||m==2)){vec3 vd=normalize(vW-uCam),r=reflect(vd,n);float s=fract((vW.x-vW.z)*.22+vW.y*.55);c=mix(c,c*1.12+.07,step(s,.2)*(.55+.45*n.y));c+=pow(max(dot(r,uSun),0.),26.)*.42*lit*(1.-uNight);}
  if(lit>.5)c*=(ndl>.78?1.06:ndl>.45?1.01:.91)*vec3(1.02,1.005,.965);else c*=uShade*(n.y>.5?1.03:abs(n.x)>.7?.93:1.);}
 if(m==10&&sh<.5)c*=.8;
 if(uNight<.5&&vW.x<3000.&&m!=21){float cl=smoothstep(.5,.66,ns(vW.xz*.011+uT*vec2(.021,.012))*.72+ns(vW.xz*.034+uT*.03)*.28);c*=1.-.15*cl*(1.-uNight*2.);}
 if(m==16)edge=0.;
 if(uWx.x>.01&&m!=10&&m!=21){if(n.y>.6)c*=1.-uWx.x*(m==17?.3:.13);if(m==17&&ns(vW.xz*.21)>.7-uWx.x*.08)c=mix(c,vec3(.42,.52,.64),uWx.x*.55);}
 if(uWx.z>.01&&(m==11||leaf))c=mix(c,vec3(.86,.92,.97),uWx.z*(n.y>.5?.42:.16));
 c*=uAmb;
 if(uNight>.05){vec3 add=vec3(0.);for(int i=0;i<uLn;i++){vec3 d=(vW-uL[i].xyz)*vec3(1.,.55,1.);float a=1.-length(d)/uL[i].w;if(a>0.){float k=a*a*(3.-2.*a);k=mix(k,floor(k*5.+.6)/5.,.35);add+=uLc[i]*k*.74;}}
  c+=mix(base,vec3(dot(base,vec3(.34))),.22)*min(add,vec3(1.1))*uNight*(m==16?.0:1.);float mx=max(c.r,max(c.g,c.b));if(mx>.72)c*=(.72+(mx-.72)*.45)/mx;}
 if(glow>0.)c=mix(c,base*1.08,glow*(m==6||m==29||m==7?uNight:1.));
c+=uWx.w*vec3(.3,.33,.42);
 if(uWx.y>.01){float d=length(vW.xz-uVw)+(ns(vW.xz*.05+uT*.05)-.5)*16.;c=mix(c,uFogC*max(uAmb,vec3(.35)),uWx.y*(.16+.8*smoothstep(3.,27.,d)));}
 oC=vec4(c,uTr>.5?vA:clamp(glow*(m==10?1.:m==8||m==9||m==25||m==41?.95:m==24?.75:uNight*.62),0.,1.));oN=vec4(n*.5+.5,edge);}`;
const SFS=`#version 300 es
precision highp float;precision highp sampler2D;precision highp int;in vec2 vU;flat in ivec2 vM;in vec3 vW;in vec3 vN;in vec4 vS;in vec4 vK;flat in vec3 vC;flat in float vA;
void main(){if(vM.x==21||vM.x==10||vM.x==34||vM.x==35)discard;if(vM.x==20){vec2 g=vU*3.2;vec2 a=abs(fract(vec2(g.x+g.y,g.x-g.y))-.5);if(max(a.x,a.y)<.36)discard;}}`;
const PVS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const PFS=`#version 300 es
precision highp float;precision highp sampler2D;uniform sampler2D uC,uN,uD;uniform vec2 uNF;uniform float uNight,uGl;uniform sampler2D uB;uniform vec4 uWx;out vec4 o;
float ld(ivec2 p){float z=texelFetch(uD,p,0).r*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}
void main(){ivec2 p=ivec2(gl_FragCoord.xy),s=textureSize(uC,0)-1;vec3 c=texelFetch(uC,p,0).rgb;vec4 n=texelFetch(uN,p,0);
 ivec2 L=max(p-ivec2(1,0),0),R=min(p+ivec2(1,0),s),D=max(p-ivec2(0,1),0),U=min(p+ivec2(0,1),s);
 float d=ld(p),l=ld(L),r=ld(R),b=ld(D),u=ld(U);
 float t=max(.0045*d,d*d/uNF.x*.00064);vec2 lap=vec2(l+r-2.*d,b+u-2.*d);
 vec4 nl=texelFetch(uN,L,0),nr=texelFetch(uN,R,0),nb=texelFetch(uN,D,0),nu=texelFetch(uN,U,0);
 float mn=min(min(l,r),min(b,u));float en=mn==l?nl.a:mn==r?nr.a:mn==b?nb.a:nu.a;
 if(min(lap.x,lap.y)<-max(t,.26)&&en>.1){c=c*.2+vec3(.035,.02,.06);}
 else if(n.a>.8){vec3 a=n.xyz*2.-1.;float k=0.;
  if(abs(l-d)<.4)k=max(k,1.-dot(a,nl.xyz*2.-1.));if(abs(u-d)<.4)k=max(k,1.-dot(a,nu.xyz*2.-1.));
  if(k>.35&&a.y>.25)c=c*1.13+.05;else if(k>.35)c*=.84;}
 vec2 uv=(vec2(p)+.5)/vec2(s+1);vec3 blo=texture(uB,uv).rgb;c+=blo*(1.05-c*.45);
 float wt=max(uWx.x*.9,uNight*.16);if(wt>.02&&n.a>.8&&n.y>.93){vec3 q=texture(uB,uv+vec2(sin(uv.y*90.)*.002,.045)).rgb+texture(uB,uv+vec2(0.,.09)).rgb*.7;c+=q*wt;}
 float y=dot(c,vec3(.3,.59,.11));c=mix(vec3(y),c,1.1);c=mix(c,c*c*(3.-2.*c),.12);c+=(1.-y)*(1.-y)*vec3(.006,.0,.022)+y*y*vec3(.02,.01,-.012);
 c+=uGl*(1.-uNight)*vec3(.13,.075,.05)*smoothstep(.2,1.25,uv.x*.45+uv.y);vec2 v=uv-.5;c*=1.-dot(v,v)*.34;
 o=vec4(c,1.);}`;
const BFS=`#version 300 es
precision highp float;precision highp sampler2D;uniform sampler2D uC;uniform vec2 uDir;uniform float uFirst;out vec4 o;
void main(){vec2 s=vec2(textureSize(uC,0));vec3 a=vec3(0.);if(uFirst>.5){vec2 uv=gl_FragCoord.xy*uDir;vec2 e=1./s;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec4 t=texture(uC,uv+vec2(i,j)*e*1.4);a+=t.rgb*t.a;}o=vec4(a/9.*1.5,1.);return;}
 vec2 uv=gl_FragCoord.xy/s;float w[5]=float[5](.227,.194,.121,.054,.016);a=texture(uC,uv).rgb*w[0];for(int i=1;i<5;i++){a+=(texture(uC,uv+uDir*float(i)/s).rgb+texture(uC,uv-uDir*float(i)/s).rgb)*w[i];}o=vec4(a,1.);}`;
let bprog,buni={},fbB=[],texB=[],BW=0,BH=0;let prog,sprog,pprog,uni={},suni={},puni={};
function mkProg(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error('shader: '+gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('link: '+gl.getProgramInfoLog(p));
 const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]=gl.getUniformLocation(p,a.name)}return[p,u]}
// ───────── malhas
const STRIDE=28;
class MB{constructor(){this.buf=new ArrayBuffer(STRIDE*512);this.f=new Float32Array(this.buf);this.u8=new Uint8Array(this.buf);this.i8=new Int8Array(this.buf);this.n=0;this.m=null;this.st=[];this.lo=[1e9,1e9,1e9];this.hi=[-1e9,-1e9,-1e9]}
 push(m){this.st.push(this.m);this.m=this.m?M.mul(this.m,m):m;return this}
 pop(){this.m=this.st.pop();return this}
 v(p,n,c,mt,u,w){if((this.n+1)*STRIDE>this.buf.byteLength){const b=new ArrayBuffer(this.buf.byteLength*2);new Uint8Array(b).set(this.u8);this.buf=b;this.f=new Float32Array(b);this.u8=new Uint8Array(b);this.i8=new Int8Array(b)}
  const i=this.n*7,o=this.n*STRIDE;this.f[i]=p[0];this.f[i+1]=p[1];this.f[i+2]=p[2];this.i8[o+12]=n[0]*127;this.i8[o+13]=n[1]*127;this.i8[o+14]=n[2]*127;this.u8[o+16]=c>>16&255;this.u8[o+17]=c>>8&255;this.u8[o+18]=c&255;this.u8[o+19]=mt;this.f[i+5]=u;this.f[i+6]=w;this.n++;
  for(let k=0;k<3;k++){if(p[k]<this.lo[k])this.lo[k]=p[k];if(p[k]>this.hi[k])this.hi[k]=p[k]}}
 tri(a,b,c,col,mt=0,ua=[0,0],ub=[1,0],uc=[1,1]){if(this.m){const m=this.m;a=M.p(m,...a);b=M.p(m,...b);c=M.p(m,...c)}
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],p=c[0]-a[0],q=c[1]-a[1],r=c[2]-a[2];let n=[y*r-z*q,z*p-x*r,x*q-y*p],l=hyp(...n);if(l<1e-9)return;n=[n[0]/l,n[1]/l,n[2]/l];
  this.v(a,n,col,mt,ua[0],ua[1]);this.v(b,n,col,mt,ub[0],ub[1]);this.v(c,n,col,mt,uc[0],uc[1])}
 quad(a,b,c,d,col,mt=0,uv){if(!uv){const w=hyp(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=hyp(d[0]-a[0],d[1]-a[1],d[2]-a[2]);uv=[[0,0],[w,0],[w,h],[0,h]]}
  this.tri(a,b,c,col,mt,uv[0],uv[1],uv[2]);this.tri(a,c,d,col,mt,uv[0],uv[2],uv[3])}
 // caixa: centro xz, base y
 box(x,y,z,w,h,d,col,mt=0,o={}){const a=w/2,b=d/2,t=o.taper??1,tz=o.taperZ??t,A=a*t,B=b*tz,Y=y+h,tc=o.top??col,tm=o.topM??mt;
  const p=[[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b]],q=[[x-A,Y,z+B],[x+A,Y,z+B],[x+A,Y,z-B],[x-A,Y,z-B]];
  for(let i=0;i<4;i++){const j=(i+1)%4,ww=i%2?d:w;this.quad(p[i],p[j],q[j],q[i],col,mt,[[0,y],[ww,y],[ww,Y],[0,Y]])}
  this.quad(q[0],q[1],q[2],q[3],tc,tm);if(!o.nobot)this.quad(p[3],p[2],p[1],p[0],col,mt);return this}
 cyl(x,y,z,r0,r1,h,n,col,mt=0,o={}){for(let i=0;i<n;i++){const a=i/n*TAU+(o.ph||0),b=(i+1)/n*TAU+(o.ph||0),c0=cos(a),s0=sin(a),c1=cos(b),s1=sin(b),u=i/n*TAU*r0,w=(i+1)/n*TAU*r0;
   this.quad([x+c1*r0,y,z+s1*r0],[x+c0*r0,y,z+s0*r0],[x+c0*r1,y+h,z+s0*r1],[x+c1*r1,y+h,z+s1*r1],col,mt,[[w,y],[u,y],[u,y+h],[w,y+h]]);
   if(r1>.01)this.tri([x,y+h,z],[x+c1*r1,y+h,z+s1*r1],[x+c0*r1,y+h,z+s0*r1],o.top??col,o.topM??mt)}return this}
 // tubo entre dois pontos
 rod(a,b,r,col,mt=0,n=4,r1=r){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=hyp(...d),yw=atan2(d[0],d[2]),pt=Math.acos(clamp(d[1]/L,-1,1));this.push(M.m(M.t(...a),M.ry(yw),M.rx(pt)));this.cyl(0,0,0,r,r1,L,n,col,mt,{ph:PI/4});this.pop();return this}
 blob(x,y,z,rx,ry,rz,col,mt=LEAF,sub=1,jit=.12,seed=1){const T=1.618;let vs=[[-1,T,0],[1,T,0],[-1,-T,0],[1,-T,0],[0,-1,T],[0,1,T],[0,-1,-T],[0,1,-T],[T,0,-1],[T,0,1],[-T,0,-1],[-T,0,1]].map(v=>{const l=hyp(...v);return v.map(q=>q/l)});
  let fs=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]].map(f=>f.map(i=>vs[i]));
  for(let s=0;s<sub;s++){const o=[];const md=(a,b)=>{const v=[a[0]+b[0],a[1]+b[1],a[2]+b[2]],l=hyp(...v);return v.map(q=>q/l)};for(const[a,b,c]of fs){const d=md(a,b),e=md(b,c),f=md(c,a);o.push([a,d,f],[d,b,e],[f,e,c],[d,e,f])}fs=o}
  const P=v=>{const k=1+(hash3(v[0]*3+seed,v[1]*3,v[2]*3)-.5)*2*jit;let p=[x+v[0]*rx*k,y+v[1]*ry*k,z+v[2]*rz*k];return this.m?M.p(this.m,...p):p};
  for(const f of fs)for(const v of f)this.v(P(v),v,col,mt,v[0]*2,v[1]*2);return this}
 grid(f,nu,nv,cf){for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const u0=i/nu,u1=(i+1)/nu,v0=j/nv,v1=(j+1)/nv,c=cf((u0+u1)/2,(v0+v1)/2,i,j);if(!c)continue;this.quad(f(u0,v0),f(u1,v0),f(u1,v1),f(u0,v1),c[0],c[1]||0,[[u0*4,v0],[u1*4,v0],[u1*4,v1],[u0*4,v1]])}return this}
 add(o){for(let i=0;i<o.n;i++){const k=i*7,q=i*STRIDE;this.v([o.f[k],o.f[k+1],o.f[k+2]],[o.i8[q+12]/127,o.i8[q+13]/127,o.i8[q+14]/127],o.u8[q+16]<<16|o.u8[q+17]<<8|o.u8[q+18],o.u8[q+19],o.f[k+5],o.f[k+6])}return this}
 done(o={}){return new Mesh(this,o)}}
const meshes=[];
class Mesh{constructor(mb,o={}){this.n=mb.n;this.raw=mb.buf.slice(0,mb.n*STRIDE);this.lo=mb.lo;this.hi=mb.hi;this.vb=gl.createBuffer();this.va=gl.createVertexArray();gl.bindVertexArray(this.va);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferData(gl.ARRAY_BUFFER,this.raw,o.dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,STRIDE,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,STRIDE,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,STRIDE,16);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.FLOAT,false,STRIDE,20);gl.bindVertexArray(null);
  this.shadow=o.shadow!==false;this.cnt=0;this.off=0;this.cap=0;this.st=!!o.st;this.tr=!!o.tr;if(this.tr)this.shadow=false;if(o.free)this.raw=null;if(!o.st)meshes.push(this)}
 clone(){const o=Object.create(Mesh.prototype);const mb={n:this.n,buf:this.raw,lo:this.lo,hi:this.hi};return new Mesh(mb,{dyn:true})}
 ghost(){if(this.gh)return this.gh;const g=new Mesh({n:this.n,buf:this.raw||new ArrayBuffer(this.n*STRIDE),lo:this.lo,hi:this.hi},{tr:1});g.raw=null;return this.gh=g}
 upload(){gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.raw)}
 free(){gl.deleteBuffer(this.vb);gl.deleteVertexArray(this.va);const i=meshes.indexOf(this);if(i>=0)meshes.splice(i,1);this.cnt=0}
 put(m,a=0xffffff,b=0xffffff,fl=0,al=255){if(this.cnt>=this.cap){this.cap=max(8,this.cap*2);const f=new Float32Array(this.cap*14);if(this.fi)f.set(this.fi);this.fi=f;this.ui=new Uint32Array(f.buffer)}
  const o=this.cnt*14,f=this.fi;for(let i=0;i<12;i++)f[o+i]=m[i];this.ui[o+12]=(a>>16&255|a&0xff00|(a&255)<<16|al<<24)>>>0;this.ui[o+13]=(b>>16&255|b&0xff00|(b&255)<<16|fl<<24)>>>0;this.cnt++}}
// ───────── placas (atlas pixelado)
const FT={};('A7E1111117E B7F49494936 C3E41414122 D7F4141221C E7F49494941 F7F09090901 G3E4149497A H7F0808087F I00417F4100 J2040413F01 K7F08142241 L7F40404040 M7F020C027F N7F0408107F O3E4141413E P7F09090906 Q3E4151215E R7F09192946 S4649494931 T01017F0101 U3F4040403F V1F2040201F W3F4038403F X6314081463 Y0708700807 Z6151494543 03E5149453E 100427F4000 24261514946 32141454B31 4181412 7F10 52745454539 63C4A494930 70171090503 83649494936 9064949291E -0808080808 .0060600000 !00005F0000 $242A7F2A12 /2010080402 +08083E0808'.replace('12 7F10','127F10')).split(' ').forEach(s=>{FT[s[0]]=[1,3,5,7,9].map(i=>parseInt(s.substr(i,2),16))});
const SGW=1024,SGH=1024,sgc=document.createElement('canvas');sgc.width=SGW;sgc.height=SGH;const sgx=sgc.getContext('2d');let sgX=1,sgY=1,sgR=0;const sgMap={};
const hx=c=>'#'+c.toString(16).padStart(6,'0');
// linhas: [texto,corTexto,escala]
function mkSign(lines,bg,bd,o={}){const key=JSON.stringify([lines,bg,bd,o]);if(sgMap[key])return sgMap[key];const pad=o.pad??4;let w=0,h=pad*2;for(const[t,,s=1]of lines){w=max(w,(t.length*6-1)*s);h+=8*s}h--;w+=pad*2;w=max(w,o.w||0);
 if(sgX+w+2>SGW){sgX=1;sgY+=sgR+2;sgR=0}const X=sgX,Y=sgY;sgX+=w+2;sgR=max(sgR,h);
 sgx.fillStyle=hx(bg);sgx.fillRect(X-1,Y-1,w+2,h+2);if(bd!=null){sgx.fillStyle=hx(bd);sgx.fillRect(X+1,Y+1,w-2,1);sgx.fillRect(X+1,Y+h-2,w-2,1);sgx.fillRect(X+1,Y+1,1,h-2);sgx.fillRect(X+w-2,Y+1,1,h-2)}
 let y=Y+pad;for(const[t,c,s=1]of lines){let x=X+floor((w-(t.length*6-1)*s)/2);sgx.fillStyle=hx(c);for(const ch of t){const g=FT[ch];if(g)for(let i=0;i<5;i++)for(let j=0;j<7;j++)if(g[i]>>j&1)sgx.fillRect(x+i*s,y+j*s,s,s);x+=6*s}y+=8*s}
 return sgMap[key]={u0:X/SGW,v0:Y/SGH,u1:(X+w)/SGW,v1:(Y+h)/SGH,as:w/h,w,h}}
MB.prototype.sign=function(s,x,y,z,W,mt=SIGN,back=false){const H=W/s.as,a=W/2;this.quad([x-a,y,z],[x+a,y,z],[x+a,y+H,z],[x-a,y+H,z],0xffffff,mt,[[s.u0,s.v1],[s.u1,s.v1],[s.u1,s.v0],[s.u0,s.v0]]);if(back)this.quad([x+a,y,z-back],[x-a,y,z-back],[x-a,y+H,z-back],[x+a,y+H,z-back],0xffffff,mt,[[s.u0,s.v1],[s.u1,s.v1],[s.u1,s.v0],[s.u0,s.v0]]);return H};
// ───────── render
const SHN=2048;let fbS,texS,fbM,texC,texN,texD,texSg,ibuf,RW=0,RH=0,emptyVA;
const R={cam:[0,60,60],dir:[0,-1,-1],tgt:[0,0,0],fov:22*PI/180,near:8,far:900,dist:54,night:0,sun:[-.52,.74,.42],shade:[.6,.56,.74],amb:[1,1,1],lights:[],t:0,fade:[0,0,0,0],px:400,wx:[0,0,0,0],fogC:[.8,.84,.88],clear:[.13,.56,.6],vw:[0,0],gl:0,fr:0};
function initGL(){[prog,uni]=mkProg(VS,FS);[sprog,suni]=mkProg(VS,SFS);[pprog,puni]=mkProg(PVS,PFS);[bprog,buni]=mkProg(PVS,BFS);fbB=[gl.createFramebuffer(),gl.createFramebuffer()];emptyVA=gl.createVertexArray();ibuf=gl.createBuffer();
 texS=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texS);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SHN,SHN,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 fbS=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbS);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,texS,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);fbM=gl.createFramebuffer()}
function upSigns(){if(texSg)gl.deleteTexture(texSg);texSg=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texSg);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sgc);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)}
function resizeRT(w,h){if(w===RW&&h===RH)return;RW=w;RH=h;cv.width=w;cv.height=h;for(const t of[texC,texN,texD])if(t)gl.deleteTexture(t);const mk=(i,f,t)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return x};
 texC=mk(gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE);texN=mk(gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE);texD=mk(gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT);
 BW=max(2,Math.ceil(w/3));BH=max(2,Math.ceil(h/3));for(let i=0;i<2;i++){if(texB[i])gl.deleteTexture(texB[i]);const x=texB[i]=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,BW,BH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,fbB[i]);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbM);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texC,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,texN,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,texD,0);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])}
let VPm=null,fr=[];
function setCam(){const as=RW/RH;VPm=mul4(persp(R.fov,as,R.near,R.far),lookDir(R.cam,R.dir));const m=VPm;fr=[[0,1],[0,-1],[1,1],[1,-1]].map(([r,s])=>{const p=[m[3]+s*m[r],m[7]+s*m[4+r],m[11]+s*m[8+r],m[15]+s*m[12+r]],l=hyp(p[0],p[1],p[2]);return p.map(v=>v/l)})}
const vis=(x,y,z,r)=>{for(const p of fr)if(p[0]*x+p[1]*y+p[2]*z+p[3]<-r)return false;return true};
const proj=(x,y,z)=>{const m=VPm,w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(m[0]*x+m[4]*y+m[8]*z+m[12])/w,(m[1]*x+m[5]*y+m[9]*z+m[13])/w,w]};
let stat={tris:0,draws:0};
function instOff(){for(let i=4;i<9;i++)gl.disableVertexAttribArray(i)}
function drawAll(statics,shadow,tr=false){for(let i=4;i<9;i++)0;gl.vertexAttrib4f(4,1,0,0,0);gl.vertexAttrib4f(5,0,1,0,0);gl.vertexAttrib4f(6,0,0,1,0);gl.vertexAttrib4f(7,1,1,1,1);gl.vertexAttrib4f(8,1,1,1,0);
 for(const s of statics){if(shadow&&!s.shadow)continue;gl.bindVertexArray(s.va);gl.drawArrays(s.lines?gl.LINES:gl.TRIANGLES,0,s.n);stat.tris+=s.n/3;stat.draws++}
 for(const m of meshes){if(!m.cnt||shadow&&!m.shadow||m.tr!==tr)continue;gl.bindVertexArray(m.va);gl.bindBuffer(gl.ARRAY_BUFFER,ibuf);const o=m.off;for(let i=0;i<3;i++){gl.enableVertexAttribArray(4+i);gl.vertexAttribPointer(4+i,4,gl.FLOAT,false,56,o+i*16);gl.vertexAttribDivisor(4+i,1)}
  gl.enableVertexAttribArray(7);gl.vertexAttribPointer(7,4,gl.UNSIGNED_BYTE,true,56,o+48);gl.vertexAttribDivisor(7,1);gl.enableVertexAttribArray(8);gl.vertexAttribPointer(8,4,gl.UNSIGNED_BYTE,true,56,o+52);gl.vertexAttribDivisor(8,1);
  gl.drawArraysInstanced(gl.TRIANGLES,0,m.n,m.cnt);stat.tris+=m.n/3*m.cnt;stat.draws++}gl.bindVertexArray(null)}
let ibCap=0;
function render(statics){stat.tris=stat.draws=0;let tot=0;for(const m of meshes)if(m.cnt){m.off=tot*56;tot+=m.cnt}
 gl.bindBuffer(gl.ARRAY_BUFFER,ibuf);ibCap=max(ibCap,tot*56,4096);gl.bufferData(gl.ARRAY_BUFFER,ibCap,gl.STREAM_DRAW);for(const m of meshes)if(m.cnt)gl.bufferSubData(gl.ARRAY_BUFFER,m.off,m.fi,0,m.cnt*14);
 // sombra
 const S=R.sun,hs=R.dist*.62+6,tx=hs*2/SHN;let V=lookDir([0,0,0],[-S[0],-S[1],-S[2]]);const c=R.tgt,lx=V[0]*c[0]+V[4]*c[1]+V[8]*c[2],ly=V[1]*c[0]+V[5]*c[1]+V[9]*c[2],lz=V[2]*c[0]+V[6]*c[1]+V[10]*c[2];V[12]=-Math.round(lx/tx)*tx;V[13]=-Math.round(ly/tx)*tx;V[14]=-lz;const SVP=mul4(ortho(hs,hs,-160,160),V);
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,fbS);gl.viewport(0,0,SHN,SHN);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(sprog);gl.uniformMatrix4fv(suni.uVP,false,SVP);if(suni.uSVP)gl.uniformMatrix4fv(suni.uSVP,false,SVP);gl.uniform1f(suni.uT,R.t);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2.5,4);drawAll(statics,true);gl.disable(gl.POLYGON_OFFSET_FILL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbM);gl.viewport(0,0,RW,RH);gl.clearColor(...R.clear,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(prog);
 gl.uniformMatrix4fv(uni.uVP,false,VPm);gl.uniformMatrix4fv(uni.uSVP,false,SVP);gl.uniform3fv(uni.uSun,S);gl.uniform3fv(uni.uCam,R.cam);gl.uniform3fv(uni.uShade,R.shade);gl.uniform3fv(uni.uAmb,R.amb);gl.uniform1f(uni.uT,R.t);gl.uniform1f(uni.uNight,R.night);gl.uniform4fv(uni.uFade,R.fade);gl.uniform4fv(uni.uWx,R.wx);gl.uniform3fv(uni.uFogC,R.fogC);gl.uniform2fv(uni.uVw,R.vw);gl.uniform1f(uni.uTr,0);gl.uniform1f(uni.uFr,R.fr);if(uni.uGl)gl.uniform1f(uni.uGl,R.gl);gl.uniform2f(uni.uRes,RW,RH);
 const n=min(16,R.lights.length);gl.uniform1i(uni.uLn,n);if(n){const a=new Float32Array(64),b=new Float32Array(48);for(let i=0;i<n;i++){a.set(R.lights[i].p,i*4);b.set(R.lights[i].c,i*3)}gl.uniform4fv(uni.uL,a);gl.uniform3fv(uni.uLc,b)}
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texS);gl.uniform1i(uni.uSh,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,texSg);gl.uniform1i(uni.uSg,1);drawAll(statics,false);gl.uniform1f(uni.uTr,1);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);drawAll([],false,true);gl.depthMask(true);gl.disable(gl.BLEND);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);
 gl.disable(gl.DEPTH_TEST);gl.useProgram(bprog);gl.bindVertexArray(emptyVA);gl.viewport(0,0,BW,BH);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(buni.uC,0);const bp=(t,f,x,y,k)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,fbB[f]);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform2f(buni.uDir,x,y);gl.uniform1f(buni.uFirst,k);gl.drawArrays(gl.TRIANGLES,0,3)};bp(texC,0,1/BW,1/BH,1);const bz=BH/150;bp(texB[0],1,bz*1.3,0,0);bp(texB[1],0,0,bz*1.3,0);bp(texB[0],1,bz*2.6,0,0);bp(texB[1],0,0,bz*2.6,0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,RW,RH);gl.useProgram(pprog);gl.bindVertexArray(emptyVA);[texC,texN,texD,texB[0]].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)});gl.uniform1i(puni.uC,0);gl.uniform1i(puni.uN,1);gl.uniform1i(puni.uD,2);gl.uniform1i(puni.uB,3);gl.uniform1f(puni.uGl,R.gl);gl.uniform4fv(puni.uWx,R.wx);gl.uniform2f(puni.uNF,R.near,R.far);if(puni.uNight)gl.uniform1f(puni.uNight,R.night);gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0);
 for(const m of meshes)m.cnt=0}

function meshPatch(ms,a,b,f){const n=b-a;if(n<=0)return;const raw=new ArrayBuffer(n*STRIDE);gl.bindBuffer(gl.ARRAY_BUFFER,ms.vb);gl.getBufferSubData(gl.ARRAY_BUFFER,a*STRIDE,new Uint8Array(raw));const v=new Float32Array(raw),i8=new Int8Array(raw);for(let i=0;i<n;i++)f(v,i*7);for(let t=0;t<n;t+=3){const o=t*7,x1=v[o+7]-v[o],y1=v[o+8]-v[o+1],z1=v[o+9]-v[o+2],x2=v[o+14]-v[o],y2=v[o+15]-v[o+1],z2=v[o+16]-v[o+2];let nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2;const l=hyp(nx,ny,nz)||1;for(let q=0;q<3;q++){const k=(t+q)*STRIDE+12;i8[k]=nx/l*127;i8[k+1]=ny/l*127;i8[k+2]=nz/l*127}}gl.bindBuffer(gl.ARRAY_BUFFER,ms.vb);gl.bufferSubData(gl.ARRAY_BUFFER,a*STRIDE,new Uint8Array(raw))}
