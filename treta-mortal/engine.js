'use strict';
// ───────── Motor 3D em WebGL2: HDR, sombras, luzes dinâmicas, reflexo, efeitos de fluido e pós-processamento ─────────
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const G={};
const NOISE=`float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n2(p)*.5+n2(p*2.03+7.1)*.27+n2(p*4.1+3.7)*.15+n2(p*8.3)*.08;}`;
const LIT=`uniform vec4 L[8];uniform vec3 C[8];uniform vec3 sunD,sunC,skyC,gndC,eye,rimC;uniform mat4 S;uniform highp sampler2DShadow sh;
float shad(vec3 w,vec3 N){vec4 q=S*vec4(w+N*.018,1);vec3 c=q.xyz*.5+.5;if(any(lessThan(c,vec3(0)))||any(greaterThan(c,vec3(1))))return 1.;c.z-=.0022;float s=0.;for(int i=0;i<4;i++)s+=texture(sh,vec3(c.xy+vec2(i&1,i>>1)*.0014-.0007,c.z));return s*.25;}
vec3 brdf(vec3 al,vec3 F0,vec3 N,vec3 V,vec3 l,float ro,float wr,float s){float nl=dot(N,l);float d=max(0.,(nl+wr)/(1.+wr));d=min(d,1.)*mix(1.,s,step(0.,nl));vec3 H=normalize(l+V);float nh=max(dot(N,H),0.),a=ro*ro,a2=a*a;float g=nh*nh*(a2-1.)+1.;float D=a2/(3.1416*g*g+1e-5);vec3 F=F0+(1.-F0)*pow(1.-max(dot(H,V),0.),5.);return al*d+F*min(D*.25,12.)*max(nl,0.)*s;}
vec3 lit(vec3 al,vec3 N,vec3 w,float ro,float f0,float me,float wr,float ao){vec3 V=normalize(eye-w);float nv=clamp(dot(N,V),0.,1.);vec3 F0=mix(vec3(f0),al*1.2,me),df=al*(1.-me*.85);float s=shad(w,N);
 vec3 o=mix(gndC,skyC,N.y*.5+.5)*df*ao;o+=brdf(df,F0,N,V,sunD,ro,wr,s)*sunC;
 for(int i=0;i<8;i++){vec3 d=L[i].xyz-w;float r=length(d);float a=max(0.,1.-r/L[i].w);if(a<=0.)continue;a=a*a/(.35+r*r*.5);o+=brdf(df,F0,N,V,d/r,ro,max(wr,.25),1.)*C[i]*a;}
 float f=pow(1.-nv,4.);o+=f*rimC*(.25+.6*max(0.,N.y*.4+.6))*(.1+al*1.5)*ao*.75;o+=F0*mix(gndC,skyC*1.6,reflect(-V,N).y*.5+.5)*(1.-ro)*(.5+f*2.);return o;}
vec3 bump(sampler2D t,vec2 uv,vec3 N,vec3 w,float k){vec2 dx=dFdx(uv),dy=dFdy(uv);vec3 W=vec3(.3,.6,.1);float a=dot(texture(t,uv).rgb,W),b=dot(texture(t,uv+dx).rgb,W)-a,c=dot(texture(t,uv+dy).rgb,W)-a;vec3 px=dFdx(w),py=dFdy(w);vec3 r1=cross(py,N),r2=cross(N,px);float d=dot(px,r1);vec3 g=sign(d)*(b*r1+c*r2);k*=smoothstep(.08,.45,abs(dot(N,normalize(eye-w))));return normalize(abs(d)*N-g*k+1e-9);}`;
const SKINV=`in vec3 pA;in vec3 pB;in vec3 nr;in vec2 uv;in vec4 bw;uniform vec4 B[39];uniform mat4 M;uniform vec4 md;out vec2 u;out vec3 w;out vec3 N;out vec3 bp;flat out float mt;
vec3 tr(int i,vec4 p){i*=3;return vec3(dot(B[i],p),dot(B[i+1],p),dot(B[i+2],p));}
void main(){int a=int(bw.x),b=int(bw.y);w=mix(tr(a,vec4(pA,1)),tr(b,vec4(pB,1)),bw.z);N=mix(tr(a,vec4(nr,0)),tr(b,vec4(nr,0)),bw.z);w.x=w.x*md.z+md.x;w.y+=md.y;N.x*=md.z;N=normalize(N);u=uv;mt=bw.w;bp=pA+vec3(bw.x*.37,bw.x*.21,0);gl_Position=M*vec4(w,1);}`;
const PUPV=`in vec3 p;in vec2 a;in vec2 o;in float s;uniform mat4 M;uniform vec4 md,H[3],hq;out vec2 v;out vec3 w;out vec2 rp;flat out vec4 k;void main(){v=a;vec3 q=p;q.x+=s*hq.y;q.z-=.055;q.xz=vec2(q.x*hq.z+q.z*hq.w,q.z*hq.z-q.x*hq.w);q.z+=.055;vec4 h=vec4(q,1);w=vec3(dot(H[0],h),dot(H[1],h),dot(H[2],h));w.x=w.x*md.z+md.x;w.y+=md.y;rp=p.xy;k=vec4(o,atan(H[1].x,H[0].x),1);gl_Position=M*vec4(w,1);}`;
const INV=`vec3 inv(vec3 y){y=min(y,vec3(.93));vec3 a=2.43*y-2.51,b=.59*y-.03,c=.14*y;return (-b-sqrt(max(b*b-4.*a*c,0.)))/(2.*a);}`;
const FACEW=`uniform vec4 E[4],mc,hr;uniform vec4 br[2];uniform float ew[8];uniform float jaw;uniform vec2 sz;uniform float tee;
float ln(vec4 e,float u){return e.y+u*e.w;}
vec2 eye1(vec2 p,vec4 e,vec2 h,float b,float q){float u=(p.x-e.x)/(e.z*1.04);if(abs(u)>=1.||abs(p.y-e.y)>15.)return p;float c=1.-u*u,L=ln(e,u),t=L+h.x*c,d=L+h.y*c,t0=t-8.,t1=mix(t,d-.4,b),d0=d+7.,d1=mix(d,mix(t1,d,.45),q);if(p.y>t0&&p.y<t1)return vec2(p.x,t0+(p.y-t0)*(t-t0)/(t1-t0));if(p.y>d1&&p.y<d0)return vec2(p.x,d0-(d0-p.y)*(d0-d)/(d0-d1));return p;}
float gs(vec2 d,vec2 s){d/=s;return exp(-dot(d,d));}
vec2 warp(vec2 p,out float gap){gap=0.;float J=jaw*15.,x=(p.x-mc.x)/mc.z,s=mc.y+x*mc.w+E[2].x*max(0.,1.-x*x);
 if(J>.05){float pr=abs(x)<1.?sqrt(1.-x*x)*smoothstep(1.,.8,abs(x)):0.,wd=exp(-pow(abs(p.x-mc.x)/44.,4.)),dy=p.y-s;if(dy>0.){float sh=J*mix(pr,wd*.85,smoothstep(0.,34.,dy));float y=p.y-sh;if(y<s&&abs(x)<1.)gap=max(.001,dy/max(J*pr,.01));p.y=max(y,min(p.y,s));}}
 float sm=ew[5];if(abs(sm)>.01)for(int i=0;i<2;i++){float g=i==0?-1.:1.;vec2 c=vec2(mc.x+g*mc.z,mc.y+g*mc.w);p-=gs(p-c,vec2(9.,8.))*vec2(g*1.6,-2.6)*sm;}
 float oo=ew[7]*.55;if(oo>.01)p.x+=(p.x-mc.x)*oo*.5*gs(p-vec2(mc.x,s),vec2(26.,17.));
 float an=ew[1],ra=ew[2];for(int i=0;i<2;i++){float g=i==0?1.:-1.;p-=gs(p-br[i].xy,vec2(13.,8.))*vec2(g*1.8,3.4)*an;p-=gs(p-br[i].zw,vec2(20.,9.))*vec2(0.,-3.2)*ra;p-=gs(p-br[i].xy,vec2(11.,8.))*vec2(0.,-2.)*ra;}
 float q=clamp(ew[3],0.,1.)*.55,b=clamp(ew[0]+ew[3]*.16,0.,1.);p=eye1(p,E[0],E[3].xy,b,q);p=eye1(p,E[1],E[3].zw,b,q);return p;}`;
const MESHV=`in vec3 p;in vec3 n;in vec2 uv;in vec3 c;uniform mat4 M,Mo;out vec2 u;out vec3 w;out vec3 N;out vec3 k;void main(){w=(Mo*vec4(p,1)).xyz;N=mat3(Mo)*n;u=uv;k=c;gl_Position=M*vec4(w,1);}`;
const QV=`in vec2 p;out vec2 u;void main(){gl_Position=vec4(p,0,1);u=p*.5+.5;}`;
const SRC={
pup:[PUPV,`in vec2 v;in vec3 w;in vec2 rp;flat in vec4 k;uniform sampler2D t,D,Nm;uniform vec3 g;uniform vec3 em;uniform vec4 fl;uniform vec4 mo;uniform vec3 tn;uniform float T;uniform vec4 ds;uniform vec4 sc;out vec4 F;${NOISE}${LIT}${FACEW}
${INV}
void main(){if(mo.y>.5&&w.y<0.)discard;bool hd=k.w>.5;float gap=0.;vec2 a=v;if(hd)a=warp(v,gap);float kl=1.;if(hd){if(a.y>hr.w||a.y<hr.y)discard;}
 vec2 uv=(a*1.7+k.xy)/sz;vec4 q=texture(t,uv);if(q.a<.02)discard;q.rgb/=q.a;float dn=0.;if(ds.x>.001){dn=fb(rp*9.)*.75+clamp(w.y/2.2,0.,1.)*.25;if(dn<ds.x*1.12)discard;}
 vec3 nt=texture(Nm,uv).rgb*2.-1.;float eg=nt.x*.5+.5;vec2 n2_=nt.xy;n2_=vec2(texture(Nm,uv).r,texture(Nm,uv).g)*2.-1.;float ed=texture(Nm,uv).b;float c=cos(k.z),s=sin(k.z);vec3 n=vec3(n2_.x*c-n2_.y*s,n2_.x*s+n2_.y*c,0.);n.x*=sc.w;n.z=sqrt(max(.06,1.-dot(n.xy,n.xy)));n=normalize(n);
 if(mo.x>.5){float f=pow(1.-n.z,mo.x>1.5?1.2:.8)+(1.-ed)*.5,nn=fb(w.xy*5.+vec2(0,-T*2.));if(mo.x>1.5){F=vec4(vec3(.12,.55,1.3)*(f*1.8+.05)*mo.z*q.a,0);return;}F=vec4(fl.rgb*(f*1.3+.15)*(.35+nn)*fl.a*mo.z*q.a,0);return;}
 if(gap>0.){float x=(v.x-mc.x)/mc.z;float tg=smoothstep(.55,1.,gap)*(1.-x*x);vec3 m=mix(vec3(.13,.03,.03),vec3(.55,.2,.19),tg*.8);if(tee<.5){float J=jaw*15.,yy=gap*J*sqrt(max(0.,1.-x*x));float th=smoothstep(4.6,3.8,yy)*smoothstep(.93,.8,abs(x));float l=smoothstep(.0,.16,abs(fract((v.x-mc.x)/5.2)-.5)*2.);m=mix(m,vec3(.76,.73,.68)*(.82+.18*l)*(1.-abs(x)*.35),th);}else m*=mix(.55,1.,smoothstep(0.,.35,gap));q.rgb=m;}
 vec3 al=q.rgb;float hot=hd?0.:max(q.r-max(q.g*.72,q.b),0.)*smoothstep(.78,1.,q.r);float wet=0.;
 if(!hd){vec2 A=rp*1.9+k.xy*.001,B=rp.yx*3.1+.37;vec3 d=texture(D,A).rgb,d2=texture(D,B).rgb;float s1=smoothstep(1.02-g.y*.75,1.1-g.y*.75,d.g*.6+d2.g*.5);al=mix(al,al*vec3(.38,.35,.33),s1*.85);float r=smoothstep(1.-g.x*.45,1.06-g.x*.45,d.b);al=mix(al,al*.35+vec3(.16,.02,.015),r*.85);wet=smoothstep(1.02-g.x*.24,1.12-g.x*.24,d.r*.75+d2.r*.35);al=mix(al,al*vec3(.55,.12,.1)+vec3(.16,.005,.0),wet*.85);hot+=smoothstep(.04,.0,abs(d.g*.6+d2.g*.5-(1.03-g.y*.75)))*g.z*s1*fb(w.xy*9.+T);}
 // luz da cena por cima da arte: forte no corpo, leve no rosto
 float fk=hd?.38:1.;vec3 sun=sunC/max(max(sunC.r,sunC.g),sunC.b);vec3 lm=mix(vec3(1),sun,.22)*(.86+.3*max(dot(n,normalize(vec3(sunD.x,sunD.y*.7,sunD.z+.3))),0.));vec3 ad=vec3(0);
 for(int i=0;i<8;i++){vec3 d=L[i].xyz-w;float r=length(d);float at=max(0.,1.-r/L[i].w);if(at<=0.)continue;at=at*at/(.5+r*r*.5);d/=r;lm+=C[i]*at*max(0.,dot(n,normalize(d+vec3(0,0,.35))))*.2;ad+=C[i]*at*pow(1.-n.z,2.)*max(0.,dot(n.xy,d.xy))*.22;}
 float ri=(1.-ed)*max(0.,n.y*.5+.5);ad+=rimC*ri*ri*.22;lm=mix(vec3(1),lm,fk);ad*=hd?.3:1.;lm*=mix(1.,.62,smoothstep(.55,.0,w.y)*(hd?0.:1.));
 vec3 b=pow(clamp(al,0.,1.),vec3(2.2));vec3 o=inv(b)/sc.xyz*tn*min(lm,vec3(2.2))+(b+.06)*ad/sc.xyz;if(wet>0.){vec3 V=normalize(eye-w),H=normalize(sunD+V);o+=wet*pow(max(dot(n,H),0.),40.)*.5;}
 o+=em*hot*2.;if(ds.x>.001){float e=smoothstep(.1,.0,dn-ds.x*1.12);o+=ds.yzw*e*7.+vec3(1)*pow(e,6.)*4.;}o=mix(o,fl.rgb,fl.a);F=vec4(o*q.a,q.a);}`],
pupD:[PUPV,`in vec2 v;in vec3 w;in vec2 rp;flat in vec4 k;uniform sampler2D t;uniform vec2 sz;out vec4 F;void main(){if(texture(t,(v*1.7+k.xy)/sz).a<.55)discard;F=vec4(1);}`],
skin:[SKINV,`in vec2 u;in vec3 w;in vec3 N;in vec3 bp;flat in float mt;uniform sampler2D t,D;uniform vec3 g;uniform vec3 em;uniform vec4 fl;uniform vec4 mo;uniform vec3 tn;uniform float T;uniform vec4 ds,sc;out vec4 F;${NOISE}${LIT}${INV}
void main(){if(mo.y>.5&&w.y<0.)discard;float dn=0.;if(ds.x>.001){dn=fb(bp.xy*9.+bp.z*7.)*.75+clamp(w.y/2.2,0.,1.)*.25;if(dn<ds.x*1.12)discard;}vec3 q=texture(t,u).rgb;vec3 V=normalize(eye-w);vec3 n=normalize(N);
 if(mo.x>.5){float f=pow(1.-abs(dot(n,V)),mo.x>1.5?1.6:2.6);float nn=fb(w.xy*5.+vec2(0,-T*2.));if(mo.x>1.5){F=vec4(vec3(.12,.55,1.3)*(f*2.6+.05)*mo.z,0);return;}F=vec4(fl.rgb*(f*1.5+.12)*(.35+nn)*fl.a*mo.z,0);return;}
 const bool hd=false;float sk=smoothstep(.12,.3,(q.r-q.b)/(q.r+.05))*smoothstep(.22,.42,q.r)*smoothstep(.0,.1,q.g-q.b+.03);if(mt>3.5)sk=0.;if(mt>2.5&&mt<3.5)sk=smoothstep(.17,.4,q.r);
 if(mt>4.5&&mt<5.5&&dot(n,V)<0.)n=normalize(n-V*dot(n,V)*1.2);if(mt<4.5)n=bump(t,u,n,w,hd?.0018:.009);float lu=dot(q,vec3(.3,.6,.1));float ro=mix(.62-lu*.22,.5,sk),f0=.04,me=0.;if(mt>3.5){ro=.3;me=.75;}else if(mt>1.5&&!hd){ro=.42;me=.25*smoothstep(.2,.5,lu);}if(mt>4.5){me=0.;ro=mt<5.5?.36:mt<6.5?.07:mt<7.5?.16:.25;f0=mt<5.5?.055:.05;}else if(hd){ro=mix(.62,.46,sk);f0=.034;}
 float hot=mt>4.5?0.:max(q.r-max(q.g*.72,q.b),0.)*smoothstep(.75,1.,q.r)*(1.-sk*.85);vec3 al=pow(q,vec3(2.2));
 if(!hd){vec2 a=bp.xy*1.9+bp.z,b=bp.yx*3.1+.37;vec3 d=texture(D,a).rgb,d2=texture(D,b).rgb;
  float s=smoothstep(1.02-g.y*.75,1.1-g.y*.75,d.g*.6+d2.g*.5);al=mix(al,al*vec3(.12,.1,.09),s*.85);ro=mix(ro,.9,s);
  float r=smoothstep(1.-g.x*.45,1.06-g.x*.45,d.b);al=mix(al,al*.12+vec3(.03,.006,.004),r*.9);
  float bl=smoothstep(1.02-g.x*.24,1.12-g.x*.24,d.r*.75+d2.r*.35);al=mix(al,vec3(.075,.002,.0015),bl*.9);ro=mix(ro,.16,bl);f0=mix(f0,.06,bl);
  float eg=smoothstep(.04,.0,abs(d.g*.6+d2.g*.5-(1.03-g.y*.75)))*g.z*s;hot+=eg*fb(w.xy*9.+T);}
 al*=tn;float ao=clamp(.55+w.y*.5,.55,1.)*mix(1.,.82,smoothstep(.2,.0,abs(n.z)));
 vec3 o=lit(al,n,w,ro,f0,me,sk*.38+(hd?.12:.08),ao);{float ndl=dot(n,sunD);o+=al*vec3(.55,.09,.03)*sk*exp(-ndl*ndl*9.)*.55*sunC*.4+al*vec3(.5,.12,.05)*sk*.06;}if(mt>5.5&&mt<6.5){o+=vec3(.9,.95,1.)*pow(max(dot(n,normalize(V+vec3(-.3,.5,.1))),0.),260.)*1.1;vec3 h=normalize(sunD+V);o+=sunC*pow(max(dot(n,h),0.),420.)*2.2;}{vec3 sun=sunC/max(max(sunC.r,sunC.g),sunC.b);float dl=dot(n,normalize(vec3(sunD.x,sunD.y,sunD.z+.35)));vec3 lm=mix(vec3(1),sun,.25)*(.33+.70*smoothstep(-.5,.95,dl))*mix(.72,1.,shad(w,normalize(N)));for(int i=0;i<8;i++){vec3 d=L[i].xyz-w;float r=length(d),at=max(0.,1.-r/L[i].w);if(at<=0.)continue;lm+=C[i]*at*at/(.5+r*r*.5)*max(0.,dot(n,d/r)+.15)*.2;}
  vec3 art=inv(clamp(al,0.,1.))/sc.xyz*min(lm,vec3(2.2))*ao+pow(1.-max(dot(n,V),0.),3.5)*rimC*(.12+al)*.55;vec3 hh=normalize(normalize(sunD+vec3(0,0,.4))+V);art+=pow(max(dot(n,hh),0.),mix(38.,16.,ro))*(mt>3.5?.55:sk*.07+(mt>1.5?.05:.015));o=mix(o,art,mt>3.5?.45:.74);}
 o+=em*hot*3.4;if(ds.x>.001){float e=smoothstep(.1,.0,dn-ds.x*1.12);o+=ds.yzw*e*7.+vec3(1)*pow(e,6.)*4.;}o=mix(o,fl.rgb,fl.a);F=vec4(o,1);}`],
skinD:[SKINV,`out vec4 F;void main(){F=vec4(1);}`],
mesh:[MESHV,`in vec2 u;in vec3 w;in vec3 N;in vec3 k;uniform sampler2D t;uniform vec3 tn;uniform vec4 pr;uniform vec4 mo;out vec4 F;${LIT}
void main(){if(mo.y>.5&&w.y<0.)discard;vec4 q=texture(t,u);if(q.a<.35)discard;q.rgb/=q.a;vec3 V=normalize(eye-w);vec3 n=normalize(N);if(dot(n,V)<-.15&&pr.w>.5)n=-n;n=bump(t,u,n,w,.03);vec3 al=pow(q.rgb*k,vec3(2.2))*tn;F=vec4(lit(al,n,w,pr.x,.04,pr.y,.1,1.)+al*pr.z,1);}`],
meshD:[MESHV,`in vec2 u;uniform sampler2D t;out vec4 F;void main(){if(texture(t,u).a<.35)discard;F=vec4(1);}`],
floor:[`in vec3 p;in vec2 uv;uniform mat4 M;out vec3 w;out vec2 u;void main(){w=p;u=uv;gl_Position=M*vec4(p,1);}`,
`in vec3 w;in vec2 u;uniform sampler2D t,R;uniform vec3 tn;uniform vec2 sc;uniform float wet,T;out vec4 F;${NOISE}${LIT}
void main(){vec3 q=texture(t,u).rgb;vec3 n=bump(t,u,vec3(0,1,0),w,.035);float lu=dot(q,vec3(.33));float pd=wet*smoothstep(.38,.62,fb(w.xz*.9+3.));n=normalize(mix(n,vec3(0,1,0),pd*.9));
 vec3 al=pow(q,vec3(2.2))*tn*(1.-pd*.45);float ro=mix(.78-lu*.15,.12,pd);vec3 o=lit(al,n,w,ro,.04+wet*.02,0.,0.,1.);
 if(wet>.01){vec2 s=gl_FragCoord.xy*sc;s+=n.xz*vec2(.05,.09)+(fb(w.xz*7.+T*.7)-.5)*.012;vec3 r=texture(R,s).rgb;float f=pow(1.-max(dot(normalize(eye-w),n),0.),2.);o+=r*(.08+.6*f)*(.25+.75*pd)*wet*1.5;}
 float fd=smoothstep(-2.8,-4.7,w.z);o*=1.-fd*.35;F=vec4(o,1);}`],
fx:[`in vec3 p;in vec2 uv;in vec4 c;in vec2 m;uniform mat4 M;out vec2 u;out vec4 k;flat out vec2 o;out vec3 w;void main(){gl_Position=M*vec4(p,1);u=uv;k=c;o=m;w=p;}`,
`in vec2 u;in vec4 k;flat in vec2 o;in vec3 w;uniform sampler2D t,X,Y;uniform float T;out vec4 F;${NOISE}
vec3 bk(float f,vec2 q,vec2 c){float i=floor(f);vec2 g=vec2(mod(i,6.),floor(i/6.));return texture(X,(c*1024.+g*170.+2.+clamp(q,0.,1.)*166.)/2048.).rgb;}
vec3 bks(float f,vec2 q,vec2 c,bool lp){f=lp?mod(f,36.):clamp(f,0.,35.);float i=floor(f),j=lp?mod(i+1.,36.):min(i+1.,35.);return mix(bk(i,q,c),bk(j,q,c),f-i);}
vec3 hot(float h,vec3 c){h=max(h,0.);return c*h*h*2.1+(c*.85+.12)*pow(h,6.)*2.;}
void main(){float m=o.x,e=o.y;vec2 q=u-.5;float d=length(q)*2.;
 if(m<.5){vec4 a=texture(t,u);F=vec4(pow(clamp(a.rgb/max(a.a,.01),1e-4,1.),vec3(2.2))*k.rgb*a.a*k.a,a.a*k.a);return;}
 if(m<1.5){float s=e*7.31;vec2 v=u;v.x+=(n2(vec2(u.x*5.+s,u.y*4.+T*3.))-.5)*.07*(1.-u.y);if(fract(s*.37)>.5)v.x=1.-v.x;vec3 b=bks(T*26.+s*5.,v,vec2(1,0),true);float h1=b.r*(.8+.45*n2(v*vec2(11.,8.)+vec2(s,T*5.)));F=vec4(hot(h1,k.rgb)*k.a,b.g*.35*k.a*smoothstep(.0,.5,h1));return;}
 if(m<2.5){float a=max(0.,1.-d);F=vec4(k.rgb*a*a*a*k.a*1.6,0);return;}
 if(m<4.5){float s=e*9.;float n=fb(q*3.+s+T*.12);float a=smoothstep(1.,.1,d+(n-.5)*1.1)*k.a;F=vec4(k.rgb*(.6+n*.7)*a,a);return;}
 if(m<5.5){float a=1.-abs(u.y-.5)*2.;a=a*a;F=vec4((k.rgb*a+vec3(max(max(k.r,k.g),k.b))*pow(a,5.)*.8)*k.a,0);return;}
 if(m<6.5){float a=smoothstep(1.,.75,d)*k.a;float s=smoothstep(.34,.05,length(q-vec2(-.13,.17)));F=vec4((k.rgb*(.6+.6*u.y)+s*.35)*a,a);return;}
 if(m<7.5){float a=max(0.,1.-d);a=a*a*k.a;F=vec4(0,0,0,a);return;}
 if(m<8.5){F=vec4(k.rgb*k.a,k.a);return;}
 if(m<10.5){vec2 v=u+(vec2(n2(u*7.+T*2.),n2(u*7.+9.-T*2.))-.5)*.05*e;vec3 b=bks(e*35.,v,vec2(0,0),false);float n=fb(u*9.+e*3.);float hh=b.r*(.75+.5*n);float a=b.g*(1.-hh*.55)*(.65+.35*n);vec3 sm=vec3(.05,.044,.04)*(.25+b.b*1.6)+k.rgb*hh*.25;F=vec4(hot(hh,k.rgb)*k.a+sm*a*k.a*.8,a*k.a*.8);return;}
 if(m<12.5){vec2 v=u+(vec2(n2(u*5.+T),n2(u*5.+9.-T))-.5)*.05;vec3 b=bks(e*35.,v,vec2(0,1),false);float a=pow(b.g,1.6)*k.a*(.4+.75*fb(u*7.+e*2.+w.xy))*smoothstep(.98,.02,d)*1.25;a=min(a,.92*k.a);F=vec4(k.rgb*(.35+b.b*1.1)*a,a);return;}
 if(m<13.5){vec2 v=u+(vec2(n2(u*9.+T*3.),n2(u*9.+9.-T*3.))-.5)*.035;vec3 b=bks(e*35.,v,vec2(1,1),false);float hh=b.r*(.7+.6*n2(u*17.+T*4.));F=vec4(hot(min(hh,1.2),k.rgb)*k.a,0);return;}
 if(m<14.5){float s=e*5.;float a=fb(vec2(u.x*2.6-T*1.6+s,u.y*9.+s)),b=n2(vec2(u.x*7.-T*5.,u.y*34.+s));float ed=smoothstep(.0,.55,u.y)*smoothstep(1.,.93,u.y);float tl=pow(u.x,1.4)*smoothstep(1.,.93,u.x);float i=ed*tl*(a*1.3+b*.55);float co=smoothstep(.72,.93,u.y)*smoothstep(1.,.95,u.y)*tl;F=vec4(k.rgb*(i*i*3.4+co*2.6)*k.a+vec3(1.)*co*co*3.2*k.a,0);return;}
 if(m<15.5){float v=abs(u.y-.5)*2.;float x=u.x*e;float n=fb(vec2(x*1.6-T*11.,u.y*5.)),n1=n2(vec2(x*5.-T*22.,u.y*13.));float bd=.34+.22*n;float c=smoothstep(bd,.0,v);float hl=pow(max(0.,1.-v),2.6)*(.45+.9*n1*n);F=vec4((k.rgb*(hl*1.5+c*2.)+vec3(1)*pow(c,4.)*2.6)*k.a,0);return;}
 if(m<16.5){float f=clamp(e*35.,0.,35.);float i=floor(f);vec2 g=vec2(mod(i,6.),floor(i/6.));vec3 a=texture(Y,(g*170.+2.+u*166.)/1024.).rgb;i=min(i+1.,35.);g=vec2(mod(i,6.),floor(i/6.));a=mix(a,texture(Y,(g*170.+2.+u*166.)/1024.).rgb,fract(f));float al=smoothstep(.25,.6,a.r)*k.a;F=vec4((vec3(.15,.002,.002)*(.3+a.g*1.2)+a.b*vec3(1.,.4,.36)*.16)*al,al);return;}
 if(m<17.5){vec4 a=texture(t,u);float n=fb(w.xz*4.+T*.6);F=vec4(vec3(1.,.27,.04)*a.a*(.5+n*1.8)*5.*k.a,0);return;}
 if(m<18.5){float r=d;float n=fb(q*6.+vec2(T*1.4,-T))*1.4;float f=pow(clamp(r,0.,1.),5.)*smoothstep(1.,.95,r);float l=smoothstep(.06,.0,abs(n-.72))*smoothstep(1.,.6,r);F=vec4(k.rgb*(f*2.4+l*.9*(.3+r))*k.a,0);return;}
 if(m<19.5){float s=e*3.;float v=u.y;float n=fb(vec2(u.x*3.-T*2.4+s,v*3.+s)),b=n2(vec2(u.x*9.-T*8.,v*22.));float a=smoothstep(.0,.35,v)*smoothstep(1.,.6,v)*smoothstep(0.,.25,u.x)*smoothstep(1.,.75,u.x);float i=smoothstep(.35,.9,n*.9+b*.35)*a;F=vec4(k.rgb*i*1.4*k.a,i*.25*k.a);return;}
 if(m<20.5){float r=smoothstep(.55,.85,d)*smoothstep(1.,.85,d);F=vec4(normalize(q+1e-4)*r*k.a,0,0);return;}
 float a=max(0.,1.-d);F=vec4((vec2(n2(u*8.+vec2(e,-T*3.)),n2(u*8.+vec2(5.+e,-T*3.6)))-.5)*a*k.a,0,0);}`],
bright:[QV,`in vec2 u;uniform sampler2D t;uniform vec4 d;out vec4 F;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++)c+=min(texture(t,u+(vec2(i&1,i>>1)*2.-1.)*d.xy).rgb,vec3(24.));c*=.25;if(!(c.x>=0.))c=vec3(0);if(d.z>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(d.w,d.w+1.4,l);}F=vec4(c,1);}`],
up:[QV,`in vec2 u;uniform sampler2D t;uniform vec4 d;out vec4 F;void main(){vec3 c=texture(t,u).rgb*2.;for(int i=0;i<4;i++)c+=texture(t,u+(vec2(i&1,i>>1)*2.-1.)*d.xy).rgb;F=vec4(c/6.*d.z,1);}`],
streak:[QV,`in vec2 u;uniform sampler2D t;uniform vec4 d;out vec4 F;void main(){vec3 c=vec3(0);float s=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)*.06);c+=texture(t,u+vec2(float(i)*d.x,0)).rgb*g;s+=g;}F=vec4(c/s,1);}`],
post:[QV,`in vec2 u;uniform sampler2D t,b,s,X;uniform vec4 g,v;uniform vec3 tint;uniform float T,asp;out vec4 F;${NOISE}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=u+texture(X,u).rg*vec2(1./asp,1.)*.022;vec3 c;vec2 k=(q-g.xy)*g.z;
 if(g.z>.002){c=vec3(0);float j=h(u*731.+T);for(int i=0;i<8;i++)c+=texture(t,q-k*(float(i)+j)/8.).rgb;c/=8.;}else c=texture(t,q).rgb;if(!(c.x>=0.))c=vec3(0);
 if(v.x>.0004){vec2 a=(q-.5)*v.x;c.r=mix(c.r,max(texture(t,q+a).r,0.),.85);c.b=mix(c.b,max(texture(t,q-a).b,0.),.85);}
 c+=texture(b,q).rgb*v.y;c+=texture(s,q).rgb*vec3(.55,.75,1.15)*.16;c*=tint*v.z;c=aces(c);c=pow(c,vec3(1./2.2));
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.04);c=mix(c,c*c*(3.-2.*c),.16);c+=(1.-l)*vec3(-.004,.0,.012);
 float vg=length((u-.5)*vec2(1.05,1.15));c*=1.-smoothstep(.38,.88,vg)*(.55+v.w);c+=(h(u*900.+fract(T))-.5)*.028*(1.-l*.6);F=vec4(c,1);}`]
};
const ATT={skin:['pA','pB','nr','uv','bw'],skinD:['pA','pB','nr','uv','bw'],pup:['p','a','o','s'],pupD:['p','a','o','s'],mesh:['p','n','uv','c'],meshD:['p','n','uv','c'],floor:['p','uv'],fx:['p','uv','c','m']};
function mkVA(st,layout,usage){const gl=G.gl,va=gl.createVertexArray(),vb=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);let o=0;layout.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st*4,o*4);o+=n});return{va,vb}}
function initGL(cv){
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!window.KEEP});if(!gl)return false;G.gl=gl;G.P={};
  G.hdr=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
  for(const k in SRC){const pr=gl.createProgram();[gl.VERTEX_SHADER,gl.FRAGMENT_SHADER].forEach((ty,i)=>{const s=gl.createShader(ty);gl.shaderSource(s,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n'+SRC[k][i]);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(k+' '+gl.getShaderInfoLog(s));gl.attachShader(pr,s)});
    (ATT[k]||['p']).forEach((a,i)=>gl.bindAttribLocation(pr,i,a));gl.linkProgram(pr);const u={},n=gl.getProgramParameter(pr,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const nm=gl.getActiveUniform(pr,i).name.replace('[0]','');u[nm]=gl.getUniformLocation(pr,nm)}G.P[k]={pr,u};
    gl.useProgram(pr);for(const[n2,i]of[['t',0],['D',1],['X',1],['Y',2],['R',1],['sh',3],['Nm',5],['b',1],['s',2]])if(u[n2]&&!(k==='post'&&n2==='X'))gl.uniform1i(u[n2],i);if(k==='post')gl.uniform1i(u.X,4)}
  G.MAXQ=5000;G.data=new Float32Array(G.MAXQ*44);G.nq=0;const ix=new Uint16Array(G.MAXQ*6);for(let i=0;i<G.MAXQ;i++)ix.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);
  G.vs=mkVA(11,[3,2,4,2]);gl.bufferData(gl.ARRAY_BUFFER,G.data.byteLength,gl.DYNAMIC_DRAW);G.ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,G.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
  G.dyn=mkVA(11,[3,3,2,3]);G.vf=mkVA(5,[3,2]);G.vp=mkVA(2,[2]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.bindVertexArray(null);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);G.aniso=gl.getExtension('EXT_texture_filter_anisotropic');
  const st=G.shT=gl.createTexture(),Z=G.shS=1536;gl.bindTexture(gl.TEXTURE_2D,st);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT16,Z,Z);for(const[p,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,p,v);
  G.shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,G.shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,st,0);gl.drawBuffers([gl.NONE]);
  return true}
function tex(img,opt={}){const gl=G.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  if(opt.nomip)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);else{gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
  const w=opt.repeat?(opt.mirror?gl.MIRRORED_REPEAT:gl.REPEAT):gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);if(opt.aniso&&G.aniso)gl.texParameterf(gl.TEXTURE_2D,G.aniso.TEXTURE_MAX_ANISOTROPY_EXT,4);t.w=img.width;t.h=img.height;return t}
function fbo(w,h,depth){const gl=G.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(G.hdr)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const[p,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);const o={t,f,w,h};if(depth){o.d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,o.d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,o.d)}return o}
function resizeGL(w,h,ms){const gl=G.gl;if(G.W===w&&G.H===h&&G.ms===ms)return;for(const o of G.fbs||[]){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f);if(o.d)gl.deleteRenderbuffer(o.d)}if(G.msf){gl.deleteFramebuffer(G.msf);gl.deleteRenderbuffer(G.msc);gl.deleteRenderbuffer(G.msd);G.msf=null}
  G.W=w;G.H=h;G.ms=ms;gl.canvas.width=w;gl.canvas.height=h;G.res=fbo(w,h,true);G.blm=[];let a=w,b=h;for(let i=0;i<6;i++){a=Math.max(4,a>>1);b=Math.max(4,b>>1);G.blm.push(fbo(a,b))}G.st=fbo(Math.max(8,w>>4),Math.max(8,h>>3));G.st2=fbo(Math.max(8,w>>4),Math.max(8,h>>3));G.dis=fbo(Math.max(8,w>>2),Math.max(8,h>>2));G.refl=fbo(w>>1,h>>1,true);G.fbs=[G.res,...G.blm,G.st,G.st2,G.dis,G.refl];
  if(ms>1){const f=G.hdr?gl.RGBA16F:gl.RGBA8,mx=gl.getInternalformatParameter(gl.RENDERBUFFER,f,gl.SAMPLES);const n=mx&&mx.length?Math.min(ms,mx[0]):0;if(n>1){G.msf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,G.msf);G.msc=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,G.msc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,f,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,G.msc);G.msd=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,G.msd);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,G.msd);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)G.msf=null}}}
const cam={x:0,y:1.25,z:6,pitch:.03,roll:0,yaw:0,f:1.9,M:new Float32Array(16),MR:new Float32Array(16)};
function camUpdate(){const a=G.W/G.H,f=cam.f,n=.4,r=70;const cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch),cr=Math.cos(cam.roll),sr=Math.sin(cam.roll),cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw);
  const R=[[cy,0,-sy],[-sp*sy,cp,-sp*cy],[cp*sy,sp,cp*cy]];const X=R[0].map((v,i)=>cr*v+sr*R[1][i]),Y=R[0].map((v,i)=>-sr*v+cr*R[1][i]),Z=R[2];cam.X=X;cam.Y=Y;
  const t=[X,Y,Z].map(q=>-(q[0]*cam.x+q[1]*cam.y+q[2]*cam.z));const A=(r+n)/(n-r),B=2*r*n/(n-r),M=cam.M;
  for(let i=0;i<3;i++){M[i*4]=X[i]*f/a;M[i*4+1]=Y[i]*f;M[i*4+2]=Z[i]*A;M[i*4+3]=-Z[i]}M[12]=t[0]*f/a;M[13]=t[1]*f;M[14]=t[2]*A+B;M[15]=-t[2];cam.MR.set(M);for(let i=4;i<8;i++)cam.MR[i]=-M[i]}
function project(x,y,z){const M=cam.M,w=M[3]*x+M[7]*y+M[11]*z+M[15];return[(M[0]*x+M[4]*y+M[8]*z+M[12])/w*.5+.5,(M[1]*x+M[5]*y+M[9]*z+M[13])/w*.5+.5]}
// matriz da sombra: projeção ortográfica vista da luz principal
G.S=new Float32Array(16);function sunMatrix(d,cx){const l=Math.hypot(...d),z=d.map(v=>v/l);let x=[z[2],0,-z[0]];const lx=Math.hypot(...x);x=x.map(v=>v/lx);const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];const c=[cx,1.2,-.3],hw=4.2,hh=2.9,hd=7,S=G.S;for(let i=0;i<3;i++){S[i*4]=x[i]/hw;S[i*4+1]=y[i]/hh;S[i*4+2]=-z[i]/hd;S[i*4+3]=0}const dt=v=>v[0]*c[0]+v[1]*c[1]+v[2]*c[2];S[12]=-dt(x)/hw;S[13]=-dt(y)/hh;S[14]=dt(z)/hd;S[15]=1;return z}
// ───────── lote de efeitos transparentes ─────────
let curTex=null,fxM=null;
function use(t){if(curTex!==t){flush();curTex=t}}
function flush(){if(!G.nq)return;const gl=G.gl,P=G.P.fx;gl.useProgram(P.pr);gl.bindVertexArray(G.vs.va);gl.bindBuffer(gl.ARRAY_BUFFER,G.vs.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,G.data.subarray(0,G.nq*44));
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,G.bl);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,G.fx);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,curTex||G.white);gl.uniformMatrix4fv(P.u.M,false,fxM||cam.M);gl.uniform1f(P.u.T,G.time%200);gl.drawElements(gl.TRIANGLES,G.nq*6,gl.UNSIGNED_SHORT,0);G.nq=0}
function quadUV(p,uv,col,m=0,e=0,c2){if(G.nq>=G.MAXQ)flush();const D=G.data;let o=G.nq++*44;for(let i=0;i<4;i++){const c=c2&&(i===0||i===3)?c2:col;D[o]=p[i][0];D[o+1]=p[i][1];D[o+2]=p[i][2];D[o+3]=uv[i][0];D[o+4]=uv[i][1];D[o+5]=c[0];D[o+6]=c[1];D[o+7]=c[2];D[o+8]=c[3];D[o+9]=m;D[o+10]=e;o+=11}}
function quad(a,b,c,d,u0,v0,u1,v1,col,m,e=0){quadUV([a,b,c,d],[[u0,v1],[u1,v1],[u1,v0],[u0,v0]],col,m,e)}
// cartaz sempre virado para a câmera
function sprite(x,y,z,w,h,rot,u0,v0,u1,v1,col,m,e=0){const c=Math.cos(rot),s=Math.sin(rot),hw=w/2,hh=h/2,X=cam.X,Y=cam.Y;const p=(a,b)=>{const i=a*c-b*s,j=a*s+b*c;return[x+X[0]*i+Y[0]*j,y+X[1]*i+Y[1]*j,z+X[2]*i+Y[2]*j]};quad(p(-hw,-hh),p(hw,-hh),p(hw,hh),p(-hw,hh),u0,v0,u1,v1,col,m,e)}
const FIRE=[1,.33,.065],ELEC=[.22,.55,1.25],TEAL=[.12,1,.8];
const glow=(x,y,z,r,col)=>sprite(x,y,z,r*2,r*2,0,0,0,1,1,col,2);
const flame=(x,y,z,w,h,seed,a=1,rot=0,col=FIRE)=>{const k=h*.4;sprite(x-Math.sin(rot)*k,y+Math.cos(rot)*k,z,w,h,rot,0,0,1,1,[col[0],col[1],col[2],a],1,seed)};
const book=(m,x,y,z,s,t,rot,col,a=1)=>sprite(x,y,z,s,s,rot,0,0,1,1,[col[0],col[1],col[2],a],m,t);
function line(x0,y0,z0,x1,y1,z1,w,col,m=5,w2=w){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,nx=-dy/l*w/2,ny=dx/l*w/2,k=w2/w;quad([x0-nx,y0-ny,z0],[x1-nx*k,y1-ny*k,z1],[x1+nx*k,y1+ny*k,z1],[x0+nx,y0+ny,z0],0,0,1,1,col,m)}
// raio: deslocamento de ponto médio, com galhos que afinam
function bolt(a,b,w,col,amp=.3,gen=5,z2){let P=[a,b];for(let g=0;g<gen;g++){const N=[P[0]];for(let i=1;i<P.length;i++){const p=P[i-1],q=P[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]);const o=(Math.random()-.5)*amp*l*1.1,ox=-(q[1]-p[1])/(l+1e-4),oy=(q[0]-p[0])/(l+1e-4);N.push([(p[0]+q[0])/2+ox*o,(p[1]+q[1])/2+oy*o,(p[2]+q[2])/2+(Math.random()-.5)*amp*l*.7],q)}P=N}
  const n=P.length-1;for(let i=0;i<n;i++){const p=P[i],q=P[i+1],k=1-.35*i/n;line(...p,...q,w*3.4*k,[col[0]*.35,col[1]*.35,col[2]*.35,1]);line(...p,...q,w*k,[col[0]*4,col[1]*4,col[2]*4,1]);if(gen>3&&Math.random()<.09){const L=rnd(.15,.55),t=Math.atan2(q[1]-p[1],q[0]-p[0])+rnd(-.9,.9);bolt(q,[q[0]+Math.cos(t)*L,q[1]+Math.sin(t)*L,q[2]+rnd(-.15,.15)],w*.5,col,amp,3)}}}
// fita curva (rastros, lâminas): pts=[externo,interno] do rabo à ponta
function ribbon(pts,col,a=1,m=14,e=0){const n=pts.length-1;for(let i=0;i<n;i++){const u0=i/n,u1=(i+1)/n,p=pts[i],q=pts[i+1];quadUV([p[1],q[1],q[0],p[0]],[[u0,0],[u1,0],[u1,1],[u0,1]],[col[0],col[1],col[2],a],m,e)}}
function floorQuad(x,z,w,d,rot,r,col,m,e=0){const c=Math.cos(rot),s=Math.sin(rot),q=(a,b)=>[x+a*c-b*s,.012,z+(a*s+b*c)];const hw=w/2,hd=d/2;quad(q(-hw,hd),q(hw,hd),q(hw,-hd),q(-hw,-hd),r[0],r[1],r[2],r[3],col,m,e)}
// ───────── malhas sólidas ─────────
class Mesh{constructor(){this.a=[]}
 v(p,n,u,c){this.a.push(p[0],p[1],p[2],n[0],n[1],n[2],u[0],u[1],c[0],c[1],c[2])}
 q(p,uv,c,n){if(!n){const e=[p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]],f=[p[3][0]-p[0][0],p[3][1]-p[0][1],p[3][2]-p[0][2]];n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];const l=Math.hypot(...n)||1;n=n.map(v=>v/l)}const N=Array.isArray(n[0])?n:[n,n,n,n];for(const i of[0,1,2,0,2,3])this.v(p[i],N[i],uv[i],c)}
 box(x,y,z,w,h,d,r,c=[1,1,1],side){const a=x-w/2,b=x+w/2,f=y+h,g=z-d/2,k=z+d/2,U=[[r[0],r[3]],[r[2],r[3]],[r[2],r[1]],[r[0],r[1]]],s=side||r,Q=[[s[0],s[3]],[s[2],s[3]],[s[2],s[1]],[s[0],s[1]]];this.q([[a,y,k],[b,y,k],[b,f,k],[a,f,k]],U,c);this.q([[b,y,g],[a,y,g],[a,f,g],[b,f,g]],U,c);this.q([[b,y,k],[b,y,g],[b,f,g],[b,f,k]],Q,c);this.q([[a,y,g],[a,y,k],[a,f,k],[a,f,g]],Q,c);this.q([[a,f,k],[b,f,k],[b,f,g],[a,f,g]],Q,c);this.q([[a,y,g],[b,y,g],[b,y,k],[a,y,k]],Q,c);return this}
 // torno: anéis [y, raioX, raioZ, desloc.X, v]; frente recebe a arte, costas o espelho
 lathe(R,u0,u1,c=[1,1,1],seg=20,mix=.35){const P=(r,i)=>{const t=i/seg*TAU,cs=Math.cos(t),sn=Math.sin(t);let a=(t<=Math.PI?t:TAU-t)/Math.PI;const u=.5+.5*lerp(Math.abs(cs)*Math.sign(cs),1-2*a,mix);return[[r[3]+r[1]*cs,r[0],r[2]*sn],[lerp(u0,u1,u),r[4]],[cs/Math.max(r[1],.02),0,sn/Math.max(r[2],.02)]]};
  for(let j=0;j<R.length-1;j++){const A=R[j],B=R[j+1],dy=B[0]-A[0],dr=((B[1]-A[1])+(B[2]-A[2]))/2;for(let i=0;i<seg;i++){const q=[P(A,i),P(A,i+1),P(B,i+1),P(B,i)],N=q.map(e=>{const l=Math.hypot(e[2][0],e[2][2])||1;const n=[e[2][0]/l,-dr/(Math.abs(dy)+1e-3)*Math.sign(dy||1),e[2][2]/l],k=Math.hypot(...n);return n.map(v=>v/k)});this.q(q.map(e=>e[0]),q.map(e=>e[1]),c,N)}}return this}
 torus(x,y,z,R,r,ax,rc,c=[1,1,1],sx=1){const n=24,m=10;const f=(i,j)=>{const a=i/n*TAU,b=j/m*TAU,q=R+r*Math.cos(b),n1=[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)*1],p=[q*Math.cos(a),q*Math.sin(a),r*sx*Math.sin(b)];const s=ax==='y'?v=>[v[0],v[2],v[1]]:v=>v;const P=s(p);return[[x+P[0],y+P[1],z+P[2]],s(n1),[lerp(rc[0],rc[2],Math.abs((i/n*8)%2-1)),lerp(rc[1],rc[3],Math.abs(j/m*2-1))]]};for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)];this.q(q.map(e=>e[0]),q.map(e=>e[2]),c,q.map(e=>e[1]))}return this}
 cyl(a,b,r,rc,c=[1,1,1],r2=r,seg=12){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),y=d.map(v=>v/l);let x=Math.abs(y[1])>.9?[1,0,0]:[0,1,0];let z=[y[1]*x[2]-y[2]*x[1],y[2]*x[0]-y[0]*x[2],y[0]*x[1]-y[1]*x[0]];const k=Math.hypot(...z);z=z.map(v=>v/k);x=[y[1]*z[2]-y[2]*z[1],y[2]*z[0]-y[0]*z[2],y[0]*z[1]-y[1]*z[0]];const P=(o,t,rr)=>{const cs=Math.cos(t),sn=Math.sin(t),n=[0,1,2].map(i=>x[i]*cs+z[i]*sn);return[[0,1,2].map(i=>o[i]+n[i]*rr),n]};for(let i=0;i<seg;i++){const t=i/seg*TAU,s=(i+1)/seg*TAU,q=[P(a,t,r),P(a,s,r),P(b,s,r2),P(b,t,r2)],u=Math.abs(i/seg*2-1),w=Math.abs((i+1)/seg*2-1);this.q(q.map(e=>e[0]),[[lerp(rc[0],rc[2],u),rc[3]],[lerp(rc[0],rc[2],w),rc[3]],[lerp(rc[0],rc[2],w),rc[1]],[lerp(rc[0],rc[2],u),rc[1]]],c,q.map(e=>e[1]));for(const[o,rr,n]of[[a,r,y.map(v=>-v)],[b,r2,y]]){const e=P(o,t,rr)[0],f=P(o,s,rr)[0],m=[(rc[0]+rc[2])/2,(rc[1]+rc[3])/2];for(const p of[o,e,f])this.v(p,n,m,c)}}return this}
 done(){const gl=G.gl,o=mkVA(11,[3,3,2,3]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(this.a),gl.STATIC_DRAW);gl.bindVertexArray(null);return{va:o.va,vb:o.vb,n:this.a.length/11}}}
const IDM=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const mat=(x,y,z,ry=0,rz=0,s=1,rx=0)=>{const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rz),d=Math.sin(rz),e=Math.cos(rx),f=Math.sin(rx);// T·Ry·Rx·Rz
  const m=[a*c+b*f*d,e*d,-b*c+a*f*d,0,-a*d+b*f*c,e*c,b*d+a*f*c,0,b*e,-f,a*e,0];for(let i=0;i<12;i++)m[i]*=s;return new Float32Array([...m,x,y,z,1])};
// luzes da cena, iguais para todos os materiais
const LS={L:new Float32Array(32),C:new Float32Array(24)};
function setLit(P){const gl=G.gl,u=P.u,E=G.env;gl.uniform4fv(u.L,LS.L);gl.uniform3fv(u.C,LS.C);gl.uniform3fv(u.sunD,E.sunD);gl.uniform3fv(u.sunC,E.sunC);gl.uniform3fv(u.skyC,E.sky);gl.uniform3fv(u.gndC,E.gnd);gl.uniform3fv(u.rimC,E.rim);gl.uniform3f(u.eye,cam.x,cam.y,cam.z);gl.uniformMatrix4fv(u.S,false,G.S);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,G.shT);gl.activeTexture(gl.TEXTURE0)}
function post(o){const gl=G.gl;gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(G.vp.va);gl.activeTexture(gl.TEXTURE0);
  const go=(p,src,dst,a,b,c,d)=>{const P=G.P[p];gl.useProgram(P.pr);gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);gl.viewport(0,0,dst.w,dst.h);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform4f(P.u.d,a,b,c,d);gl.drawArrays(gl.TRIANGLES,0,3)};
  let s=G.res;G.blm.forEach((b,i)=>{go('bright',s,b,.5/b.w*1,.5/b.h*1,i?0:1,o.thr);s=b});go('streak',G.blm[2],G.st,2.2/G.st.w,0,0,0);go('streak',G.st,G.st2,5/G.st.w,0,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=G.blm.length-1;i>0;i--){const b=G.blm[i],d=G.blm[i-1];go('up',b,d,1/b.w,1/b.h,.82,0)}gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const P=G.P.post;gl.useProgram(P.pr);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,G.W,G.H);[[0,G.res],[1,G.blm[0]],[2,G.st2],[4,G.dis]].forEach(([i,t])=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t.t)});gl.activeTexture(gl.TEXTURE0);
  gl.uniform4f(P.u.g,o.cx,o.cy,o.zoomBlur,0);gl.uniform4f(P.u.v,o.ab,o.bloom,o.exp,o.vig);gl.uniform3fv(P.u.tint,o.tint);gl.uniform1f(P.u.T,G.time%50);gl.uniform1f(P.u.asp,G.W/G.H);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.BLEND)}
