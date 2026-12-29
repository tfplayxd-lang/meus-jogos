const cv=document.getElementById('c'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl){document.getElementById('load').textContent='Este aparelho não tem WebGL2, necessário para o jogo.';throw Error('sem webgl2')}
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec4 n;layout(location=2)in vec4 c;layout(location=3)in vec2 u;layout(location=4)in vec4 i0;layout(location=5)in vec4 i1;layout(location=6)in vec4 i2;layout(location=7)in vec4 i3;
uniform mat4 VP,SM;uniform float T;out vec3 W,N;out vec3 C;out vec2 U;out vec4 S;flat out int M;flat out float K,FL;out float LY,MU;
vec3 up(float f){return vec3(floor(f/65536.),floor(mod(f,65536.)/256.),mod(f,256.))/255.;}
void rt(inout vec3 q,inout vec3 m,vec2 o,float a){float c=cos(a),s=sin(a);q.xy-=o;q.xy=vec2(q.x*c-q.y*s,q.x*s+q.y*c)+o;m.xy=vec2(m.x*c-m.y*s,m.x*s+m.y*c);}
void main(){MU=0.;vec3 q=p,m=n.xyz;int k=int(n.w*127.+.5);M=int(c.a*255.+.5);K=float(k);C=c.rgb;U=u;FL=i1.z;LY=p.y;
if(i1.w>.001){int ps=int(i3.z+.5);float A=i3.y,v=i3.w,dy=0.,g0=i3.x;
 if(ps==20){if((M==32||M==33||M==30||M==12||M==24||M==25)&&p.y>.3){float d=sin(p.x*3.3+g0)*sin(p.z*4.1+g0*2.3+p.y*2.)+.3*sin(p.x*9.+g0*5.);q-=m*v*.3*smoothstep(.0,.7,d);q.y-=v*.1*smoothstep(.6,1.6,p.y)*(.5+.5*sin(p.x*2.+g0));q.x*=1.-v*.07*(.5+.5*sin(g0+p.z*2.));}if(i1.x!=0.){float c1=cos(i1.x),s1=sin(i1.x);q.y-=.8;q.yz=vec2(q.y*c1-q.z*s1,q.y*s1+q.z*c1);q.y+=.8;m.yz=vec2(m.y*c1-m.z*s1,m.y*s1+m.z*c1);}K=100.+v;}
 else{
 if(k==1||k==2||k==7||k==8){bool R=k==2||k==8;float sd=R?3.14159:0.,ph=g0+sd,s=sin(ph),c=cos(ph),h=s*A*.86+A*A*.2,kn=-(.09+A*1.3*smoothstep(-.3,1.,cos(ph-.35))+A*.35*max(0.,-s)),w=1.-smoothstep(-.5,.45,c),ft=-(h+kn)*mix(.2,.85,w)-A*.75*max(0.,-s)*w;
  if(ps>0&&ps!=4&&ps!=5&&ps!=9&&ps!=13&&ps!=14&&ps!=15&&!(ps==1&&A>.1))ft=0.;
  if(ps==3){h=1.95;kn=-2.5;}if(ps==6){h=1.2;kn=-1.45;}if(ps==7){h=R?.4:-.18;kn=R?-.85:-.2;}if(ps==2){h=R?-.35:.42;kn=-.38;}if(ps==1&&A<.1){h=R?-.24:.3;kn=-.18;}
  if(ps==11||ps==17){h=1.5;kn=-1.5;}if(ps==18){h=.1;kn=-.15;}if(ps==12){h=R?-.1:1.5;kn=-1.6;}if(ps==22||ps==24||ps==26){h=R?-.32:.36;kn=-.36;}if(ps==23){h=R?mix(-.2,1.62,v):.02;kn=R?-mix(1.5,.06,v):-.2;}if(ps==25){h=R?-.4:.25;kn=-.3;}if(ps==27){h=(R?1.:-1.)*sin(T*5.+g0)*.35+1.2;kn=-.5;}if(ps==10){float z=T*7.+g0;h=(R?1.:-1.)*sin(z)*.32+.15;kn=-.3-.3*abs(cos(z));}
  if(k>6){if(p.y<.16)rt(q,m,vec2(0.,.11),ft);rt(q,m,vec2(0.,.5),kn);}rt(q,m,vec2(0.,.93),h);}
 else{if(k==3||k==4||k==9||k==10){bool r=k==4||k==10;float ph=g0+(r?0.:3.14159),h=sin(ph)*A*.8-.06+A*.1,e=.28+A*A*1.25+A*.22*sin(ph);q.z+=(r?1.:-1.)*max(0.,1.42-p.y)*.1;
  if(ps==1){h=1.42;e=.12;}if(ps==19&&r){h=1.45;e=.08;}if(ps==21){h=.7+sin(T*4.+g0)*.25;e=.7;}if(ps==22){h=r?1.05:mix(1.1,1.62,v);e=r?2.15:mix(2.1,.04,v);}if(ps==23||ps==24){h=r?1.02:1.2;e=2.15;}if(ps==26){h=r?mix(.3,2.35,v):1.1;e=r?mix(1.7,1.,v):2.1;}if(ps==25){h=.55;e=.7;}if(ps==27){h=1.2+sin(T*5.+g0+(r?0.:3.1))*.6;e=.5;}if(ps==28){h=1.25;e=.75+sin(T*9.+g0)*.22;}if(ps==2){h=r?mix(.7,1.62,v):.95;e=r?mix(2.,.05,v):1.9;}if(ps==3){h=2.5;e=1.5;}if(ps==4&&r){h=1.15;e=.95;}if(ps==5&&!r){h=2.75+sin(T*9.)*.28;e=.35;}if(ps==6){h=.95;e=.35;}if(ps==7){h=r?2.3:-.7;e=.5;}if(ps==8){h=g0+(r?0.:3.14159);e=.2;}
  if(ps==9){h=2.85;e=.3;}if(ps==10){h=1.2+sin(T*7.+g0+(r?0.:3.1))*.9;e=1.2;}if(ps==11){h=.55;e=.9;}if(ps==17){float z=r?smoothstep(.55,.85,sin(T*.9+g0*3.)):0.;h=mix(r?.8:.55,1.45,z);e=mix(r?1.:.9,2.15,z);}if(ps==18){h=2.75+sin(T*9.+g0*4.)*.3;e=.35;}if(ps==12){h=.95+sin(T*6.)*.12;e=.45;}if(ps==13&&r){h=.55+sin(T*3.1+g0*7.)*.35;e=1.35;}if(ps==14){h=.72;e=.75;}if(ps==15&&r){h=.75;e=2.35;}if(ps==16){h=r?1.35+sin(T*5.)*.15:1.1;e=.5;}
  if(k>8)rt(q,m,vec2(0.,1.15),e);rt(q,m,vec2(0.,1.42),h);if(ps==1||(ps==2&&r)){float d=q.x*.32;q.z+=r?-d:d;}}
  if(p.y>.6&&k!=5&&k!=6){float hd=k==0?1.-smoothstep(1.4,1.55,p.y):1.,t=(-sin(g0)*A*.26*min(1.,(p.y-.85)*3.)+(ps==2?.35*v:0.))*hd,c1=cos(t),s1=sin(t);q.xz=vec2(q.x*c1-q.z*s1,q.x*s1+q.z*c1);m.xz=vec2(m.x*c1-m.z*s1,m.x*s1+m.z*c1);rt(q,m,vec2(0.,.95),-A*A*.2-(ps==12?.35:0.)-(ps==25?-.42:ps==23?-.3*v:ps==24||ps==22||ps==26?.13:0.));}}
 if(k!=5&&k!=6){dy=A*.045*cos(g0*2.)-(ps==3?.5:ps==11||ps==17?.42:ps==12?.42:0.)+(ps==10?abs(sin(T*7.+g0))*.05:ps==18?abs(sin(T*6.+g0*3.))*.16:0.);q.y+=dy;q.z+=sin(g0)*A*.035;if(ps==3)rt(q,m,vec2(0.,.4),-.5);if(i1.x!=0.){float c1=cos(i1.x),s1=sin(i1.x);q.yz=vec2(q.y*c1-q.z*s1,q.y*s1+q.z*c1);}}}
 if(k==5){float a=T*34.;q=vec3(q.x*cos(a)-q.z*sin(a),q.y,q.x*sin(a)+q.z*cos(a));}
 if(k==6){float a=T*40.;q.xy=vec2((q.x+6.2)*cos(a)-(q.y-2.4)*sin(a)-6.2,(q.x+6.2)*sin(a)+(q.y-2.4)*cos(a)+2.4);}
 if(ps==20)MU=i2.y;q*=i1.w;if(i1.y!=0.)rt(q,m,vec2(0.),i1.y);if(M>=20&&M<24)C=up(i2[M-20]);if(M>30&&M<37)C=up(i2[0]);}
if(M==16||M==17){q.x+=sin(T*1.7+p.x*.7+p.z*.5)*.07*min(1.,p.y*.3);q.z+=cos(T*1.3+p.z*.8)*.05*min(1.,p.y*.3);}
float a=i0.w,cs=cos(a),sn=sin(a);W=vec3(q.x*cs-q.z*sn,q.y,q.x*sn+q.z*cs)+i0.xyz;N=vec3(m.x*cs-m.z*sn,m.y,m.x*sn+m.z*cs);S=SM*vec4(W+N*.1,1.);gl_Position=VP*vec4(W,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;precision mediump sampler2DArray;in vec3 W,N;in vec3 C;in vec2 U;in vec4 S;flat in int M;flat in float K,FL;in float LY,MU;out vec4 o;
uniform vec3 L,LC,AC,EY,PL;uniform float NG,T,CR,SH,WT,TL,RN;uniform vec4 HB,HC,FG,HL[8];uniform int HN;uniform float HE;uniform sampler2DShadow SMP;uniform sampler2D TX;uniform sampler2DArray TA;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float ln(float x,float w){float a=fwidth(x)+.001;return 1.-smoothstep(w-a,w+a,abs(x));}
vec2 wnm(vec2 p){return (texture(TA,vec3(p*.083+T*vec2(.013,.009),3.)).ba+texture(TA,vec3(p.yx*.139-T*vec2(.011,.016),3.)).ba+texture(TA,vec3(p*.031+T*vec2(-.004,.006),3.)).ba-1.506)*1.5;}
float caus(vec2 p){vec2 q=mod(p*.85,6.28318)-250.,i=q;float c=1.;for(int k=0;k<3;k++){float t=T*.55*(1.-3.5/float(k+1));i=q+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(q.x/(sin(i.x+t)/.0055),q.y/(cos(i.y+t)/.0055)));}c=1.17-pow(c/3.,1.4);return clamp(pow(abs(c),7.),0.,1.);}
void main(){
 vec2 hd=W.xz-HB.xy;hd=abs(vec2(hd.x*HC.x+hd.y*HC.y,-hd.x*HC.y+hd.y*HC.x));float inr=HC.w>.5&&hd.x<HB.z&&hd.y<HB.w?1.:0.;if(HC.z>.5&&((hd.x<HB.z+.02&&hd.y<HB.w+.14)||(W.y>1.9&&hd.x<HB.z+HE&&hd.y<HB.w+2.)))discard;
 if(CR>0.&&W.y>PL.y+2.6){vec3 d=PL-EY;float t=clamp(dot(W-EY,d)/dot(d,d),0.,1.);float r=length(W-(EY+d*t));float k=smoothstep(CR*.6,CR,r);if(t<.985&&k<fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25)))+.12&&k<.95)discard;}
 if(TL<.5&&W.y>EY.y-9.)discard;
 // --- uma leitura de textura principal e uma secundaria ---
 float l1=7.,l2=3.,bk=0.;vec2 u1=W.xz*.2,u2=W.xz*.31;
 if(M==1){l1=2.;u1=W.xz*.36;l2=3.;u2=W.xz*.22;}else if(M==2){l1=C.b>.15&&C.b<.35?3.:C.b>.35&&C.b<.7?1.:0.;u1=W.xz*(l1>2.5?.21:l1>.5?.27:.24);l2=3.;u2=W.xz*.2;}
 else if(M==3){l1=4.;u1=W.xz*.3;}else if(M==4){l1=K==3.?8.:7.;u1=U*(K==3.?.5:.21);}else if(M==5){l1=5.;u1=U*.5;}else if(M==6){l1=6.;u1=U*.5;}else if(M==14){l1=2.;u1=U*.4;}else if(M==15||M==18){l1=3.;u1=W.xz*.25;}
 else if(M==16){l1=9.;u1=U;}else if(M==11){l1=12.;u1=W.xz*.45+W.y*.3;}else if(M==19){l1=11.;u1=U*.42;}
 vec4 t1=texture(TA,vec3(u1,l1)),t2=texture(TA,vec3(u2,l2));
 if(M==16&&t1.g<.42)discard;
 if(M==17){float a=abs(U.y);if(fract(U.x*13.-a*2.1)>.72-a*.12||a>1.-.55*U.x*U.x)discard;}
 vec3 b=C,E=vec3(0),n=normalize(N);float sp=0.,shn=60.,fz=0.,gr=t1.r;vec3 V=normalize(EY-W);if(dot(n,V)<0.&&M!=11&&M!=16&&M!=17)n=-n;vec4 bt=t1;
 if(M==1){float f=U.x+vn(W.xz*.13)*5.-2.5,g=smoothstep(.35,.65,U.y+(t1.g-.5)*.5+(vn(W.xz*.35)-.5)*.6);float big=vn(W.xz*.07);vec3 gg=mix(vec3(.13,.27,.06),vec3(.27,.38,.11),big*.6+t1.g*.4)*mix(vec3(1.),C*2.,.3);b=mix(C*(.55+.9*t2.r*.5+big*.2),gg*(t1.r*1.55+.05),g);bt=mix(t2,t1,g);bk=.9;float sd=1.-smoothstep(26.,33.,f+t2.r*4.);b=mix(b,vec3(.9,.76,.5)*(.62+.42*t2.r),sd);
  if(f<3.2){float e=f+sin(T*.55+W.x*.05+W.z*.04)*1.1+sin(T*.9+W.x*.13)*.35;if(e<0.){float d=clamp(-e/70.,0.,1.);vec2 wv=wnm(W.xz);float sw=vn(W.xz*.045+T*.05);b=mix(vec3(.13,.52,.52),vec3(.02,.17,.31),pow(d,.55));b=mix(b,vec3(.05,.33,.40),(sw-.5)*.35*d+.08);b*=.92+.16*wv.x;n=normalize(vec3(wv.x*.62,1.,wv.y*.62));bk=0.;sp=1.5;shn=90.;fz=.75;float s1=texture(TA,vec3(W.xz*.045+vec2(T*.006,-T*.004),3.)).r,s2=texture(TA,vec3(W.xz*.11-vec2(T*.011,T*.007),3.)).r,on=smoothstep(-4.6,-.1,e),li=.5+.5*sin(e*1.9+T*1.25);b=mix(b,vec3(.90,.95,.95),smoothstep(.62,.92,s1*.55+s2*.55+on*.62-.2)*on*.8*(.45+.55*li)+smoothstep(-.7,-.05,e)*.65);b+=vec3(.05,.09,.08)*(1.-d)*smoothstep(.55,.9,s2);}else b*=mix(.66,1.,smoothstep(0.,3.,e));}}
 else if(M==2){float we=C.r,hw=C.g*20.,x=U.x,big=vn(W.xz*.16),av=C.b;bk=.8;if(l1>2.5){float rt=abs(abs(x)-1.);b=vec3(.56,.37,.22)*(.35+.9*t1.r)*(.8+.35*big);b*=1.-.25*(1.-smoothstep(.15,.5,rt+vn(W.xz*.7)*.25));b=mix(b,vec3(.2,.3,.09)*(.5+t1.r),smoothstep(.55,.8,vn(W.xz*.9)*.7+.3*smoothstep(hw-2.2,hw,abs(x)))*step(.1,hw));bk=1.2;}else if(l1>.5){b=mix(vec3(.36,.35,.35),vec3(.46,.42,.38),t1.g)*(.25+.95*t1.r);b*=.82+.3*big;b=mix(b,vec3(.5,.31,.17)*t2.r,smoothstep(.66,.95,vn(W.xz*.5)*.8+t2.g*.25+.2*smoothstep(hw-2.6,hw,abs(x)))*we*.8);bk=1.4;}
  else{b=vec3(.175,.17,.178)*(.35+.85*t1.r);b*=.86+.32*big;float lane=av>.7?min(abs(abs(x)-4.2),abs(abs(x)-8.9)):abs(abs(x)-2.35);b*=1.+.16*(1.-smoothstep(.2,1.2,abs(lane-.75)));b=mix(b,vec3(.07),.45*smoothstep(.62,.86,vn(W.xz*.8+9.))*(1.-smoothstep(.0,1.3,lane)));
   float pt=vn(W.xz*.13+7.);b=mix(b,vec3(.12,.118,.125)*(.4+.9*t1.r),smoothstep(.79,.795,pt));b=mix(b,vec3(.33,.22,.13)*t2.r,step(.55,we)*smoothstep(.74,.86,vn(W.xz*.31+3.)*.85+t2.g*.2));}
  if(hw>0.){float wo=1.-(.25+we*.5)*smoothstep(.4,.7,vn(W.xz*2.1)*.6+t1.r*.35),mk=0.;if(l1<.5){if(av>.7){mk=max(ln(abs(x)-6.6,.08)*step(fract(U.y/8.),.45),ln(abs(x)-hw+.4,.08));b=mix(b,vec3(.86),mk*wo);mk=ln(abs(x)-1.5,.07);b=mix(b,vec3(.92,.66,.1),mk*wo);}else{mk=max(ln(x-.13,.055),ln(x+.13,.055)*step(fract(U.y/9.),.62));b=mix(b,vec3(.93,.66,.1),mk*wo);float pk=ln(abs(x)-hw+2.3,.05),tk=ln(fract(U.y/7.5)*7.5-3.7,.05)*step(hw-2.3,abs(x));b=mix(b,vec3(.82),max(pk,tk)*wo*.75*step(we,.7));}}}
  b*=1.-.35*smoothstep(hw-.7,hw,abs(x))*step(.1,hw);}
 else if(M==3){bk=1.;if(K>2.5){float s=sin(W.x*.9+W.z*.35),y=(W.z*.9-W.x*.35)*1.5+s*.85,d=abs(fract(y*.5)-.5);b=mix(vec3(.07,.075,.08),vec3(.84,.82,.76),smoothstep(.23,.27,d))*(.45+.75*t1.r);}else if(K>1.5){vec2 q=W.xz*.62,c=floor(q),a=fract(q)-.5;float s=mod(c.x+c.y,2.);float d=s>.5?abs(a.x+a.y):abs(a.x-a.y);b=mix(vec3(.80,.76,.66),vec3(.62,.24,.16),step(d,.17));b*=.4+.72*t1.r;}else{b*=.38+.74*t1.r;b=mix(b,b*vec3(.8,.76,.7),smoothstep(.5,.8,vn(W.xz*.4)));if(K>.5)b=mix(b,vec3(.55,.36,.21)*t2.r*1.1,smoothstep(.62,.95,vn(W.xz*.6+5.)*.85+t2.g*.25)*.7);}}
 else if(M==4){vec2 q=U;bk=K==3.?1.3:.35;if(K==3.)b=mix(vec3(.62,.56,.5),b*(.7+.6*t1.g),smoothstep(.3,.5,t1.r))*(.45+.65*t1.r);else b*=.62+.42*t1.r;b*=.84+.16*vn(q*vec2(.9,.25));b*=.62+.38*smoothstep(0.,1.1,q.y+t1.r*.4);
  if(K<9.){float cw=K==2.?2.:3.,fh=3.;vec2 id=floor(vec2(q.x/cw,q.y/fh)),a=vec2(fract(q.x/cw),fract(q.y/fh));vec2 lo=K==2.?vec2(.04,.1):K==1.?vec2(.13,.16):vec2(.26,.32),hi=K==2.?vec2(.96,.95):K==1.?vec2(.87,.84):vec2(.74,.79);
  float hsd=h(id+floor(C.rg*37.)+floor(W.zz*.02));if((K!=0.&&K!=3.)||hsd>.3){vec2 fw=vec2(.018/cw*3.,.018);float in_=step(lo.x,a.x)*step(a.x,hi.x)*step(lo.y,a.y)*step(a.y,hi.y);vec2 l0=lo-.04,h0=hi+.04;float fr=step(l0.x,a.x)*step(a.x,h0.x)*step(l0.y,a.y)*step(a.y,h0.y);if(K!=2.)b=mix(b,vec3(.86,.84,.79)*(.6+.4*t1.r),fr);b*=1.-.4*step(l0.x,a.x)*step(a.x,h0.x)*smoothstep(l0.y-.09,l0.y,a.y)*step(a.y,l0.y);
  vec2 ip=(a-lo)/(hi-lo);vec3 rf=reflect(-V,n);vec3 gs=mix(vec3(.05,.08,.12),vec3(.42,.62,.8)*(1.-NG*.85),.2+.45*ip.y*ip.y+.25*vn(q*.35+hsd*9.));gs=mix(gs,vec3(.75,.7,.62),step(.55,hsd)*step(ip.x,.3)*.6);if(K==2.)gs=mix(gs,C*1.1,.35);b=mix(b,gs,in_);float mu=max(1.-smoothstep(.0,.03,abs(ip.x-.5)),K==1.?0.:1.-smoothstep(0.,.03,abs(ip.y-.55)));if(K!=2.)b=mix(b,vec3(.8),mu*in_*.9);else b*=1.-.5*mu*in_;b*=1.-.45*in_*smoothstep(.82,1.,ip.y);if(in_>.5){sp=.9;bk=0.;}
  float lit=step(.56,fract(hsd*7.3));E+=in_*(1.-mu*.8)*lit*NG*mix(vec3(1.,.66,.28),vec3(.7,.86,1.),step(.8,fract(hsd*13.)))*(.55+.5*ip.y);}
  if(K==1.&&a.y<.08)b=mix(b,vec3(.88)*(.6+.4*t1.r),.6);}}
 else if(M==5){b=mix(b,b*vec3(.62,.5,.45),t1.g*.8)*(.3+.95*t1.r);b*=.8+.35*vn(W.xz*.5);b=mix(b,vec3(.2,.2,.16),.35*smoothstep(.6,.85,vn(W.xz*.8+4.)));bk=1.5;}
 else if(M==6){float ru=smoothstep(.55,.8,t1.g*.6+vn(U*.5+C.rg*9.)*.55);b=mix(b,vec3(.36,.17,.08),ru*.75)*(.35+.85*t1.r);bk=1.2;sp=.35*(1.-ru);}
 else if(M==7){b*=.42+.7*t1.r;b*=1.-.22*smoothstep(.5,.8,vn(W.xz*.35))*step(.5,n.y);bk=.5;}
 else if(M==8){E=C*(NG*1.1+.05);b*=.9;}
 else if(M==9){float g=step(fract(U.x/1.25),.52);if(g<.5||t1.r<.42)discard;b=vec3(.8)*(.45+.6*t1.r);}
 else if(M==10){vec2 wv=wnm(W.xz*1.7);if(C.r+C.g>.05){float d=vn(W.xz*.09);b=mix(C*1.05,C*.5,d)*(.95+.25*wv.x);n=normalize(vec3(wv.x*.5,1.,wv.y*.5));sp=1.3;shn=80.;fz=.8;}
  else{vec2 p=W.xz+wv*.16;float c=caus(p);vec2 tl=abs(fract(p/.75)-.5);float fw=fwidth(p.x)/.75+.02,ln_=max(smoothstep(.5-fw*1.6,.5,tl.x),smoothstep(.5-fw*1.6,.5,tl.y))*clamp(1.2-fw*9.,0.,1.);b=mix(vec3(.10,.47,.58),vec3(.17,.62,.70),.5+.5*wv.y);b*=1.-.16*ln_;b+=vec3(.42,.52,.48)*c;n=normalize(vec3(wv.x*.34,1.,wv.y*.34));sp=1.6;shn=140.;fz=.6;E=b*NG*.45;}}
 else if(M==11){b*=.35+1.05*t1.r;b*=.8+.25*n.y;bk=1.2;}
 else if(M==12){fz=1.;b=vec3(.03,.04,.055);sp=2.;shn=140.;if(K>100.45){float g=K-100.;b=mix(b,vec3(.62,.68,.72),step(1.02-g*.22,vn(U*vec2(140.,9.)+LY*30.)));}}
 else if(M==13){vec4 t=texture(TX,U);b=t.rgb;E=t.rgb*NG*.75;}
 else if(M==14){b=C*vec3(.54,.56,.54)*(.3+.95*t1.r)*(.9+.2*step(.5,fract(U.x/3.2)));bk=.7;}
 else if(M==15){float r=abs(fract(U.x*.45)-.5);b=mix(vec3(.34,.2,.11)*(.5+.7*t1.r),C,smoothstep(.12,.24,r)*(.5+.5*gr));bk=1.;}
 else if(M==16){b=C*(.3+1.1*t1.r);b*=.72+.4*n.y;bk=.8;}
 else if(M==17){float a=abs(U.y);b=C*(.62+.5*fract(U.x*13.-a*2.1))*(1.-.3*step(a,.06));b*=.8+.3*U.x;}
 else if(M==18){b=C*(.4+.75*t1.r);bk=1.;}
 else if(M==19){b=C*(.35+.8*t1.r);bk=1.;}
 else if(M==20){b*=.9+.14*vn(U*vec2(40.,26.));b*=.88+.12*smoothstep(.75,1.25,LY);}
 else if(M==21){b*=.88+.2*vn(U*vec2(50.,40.));}
 else if(M==22){b=mix(b,b*vec3(1.1,.86,.78),.25);sp=.12;shn=18.;}
 else if(M==23){b*=.72+.5*vn(U*vec2(30.,8.)+W.xz*3.);sp=.3;shn=24.;}
 else if(M==31){b=mix(b,vec3(.92),step(.5,fract(LY*8.5)));}
 else if(M==34){vec2 g=abs(fract(vec2(U.x*8.,LY*9.))-.5);b=mix(b,b*.45,step(.34,g.x)*.6);b=mix(b,vec3(.9),step(.4,g.y)*.55);}
 else if(M==35){vec2 g=vec2(U.x*7.,LY*8.),q=floor(g);float d=length(fract(g)-.5-(vec2(h(q),h(q+7.))-.5)*.4);b=mix(b,mix(vec3(1.,.85,.2),vec3(.98),step(.5,h(q+3.))),1.-smoothstep(.2,.27,d));}
 else if(M==36){b=mix(b,vec3(.93),step(.44,abs(fract(U.x+.25)-.5))*step(1.05,LY));b=mix(b,vec3(.95),step(abs(LY-1.27),.035));}
 else if(M==32){b*=.9;fz=.55;sp=1.7;shn=110.;if(K>100.){float g=K-100.;float s1=smoothstep(.75-g*.4,.95-g*.3,vn(U*vec2(34.,3.1)+K)*.6+vn(W.xz*0.+vec2(U.x*90.,LY*22.))*.5);b=mix(b,vec3(.13,.12,.115),s1*min(1.,g*1.3));fz*=1.-g*.7;sp*=1.-g*.6;}}
 else if(M==33){float a=vn(U*vec2(17.,0.)+vec2(0.,LY*6.)),c=vn(U*vec2(23.,0.)+vec2(9.,LY*8.));b=mix(b,b*vec3(.45,.5,.5),step(.55,a));b=mix(b,vec3(.33,.24,.13),step(.64,c));}else if(M==30)sp=.8;
 else if(M==24){b=vec3(.92,.93,.9);E=vec3(1.,.95,.8)*(.12+NG*1.2);sp=1.;fz=.3;}else if(M==25){float k=mod(FL,2.)>.5?1.:0.;b=vec3(.55,.02,.03);E=vec3(1.,.08,.05)*(k*1.3+NG*.6);sp=1.;}
 else if(M==26||M==27){float k=FL>1.5?step(.5,fract(T*2.6+(M==26?0.:.5))):0.;b=M==26?vec3(.06,.18,.9):vec3(.9,.05,.05);E=b*k*3.;sp=1.;}
 else if(M==28||M==29){float t=mod(T,22.);if(M==29)t=mod(t+11.,22.);float s=t<9.?2.:t<11.?1.:0.;b=vec3(.05);if(abs(U.x-s)<.3)E=s<.5?vec3(1.5,.1,.08):s<1.5?vec3(1.5,.8,.1):vec3(.1,1.4,.4);}
 if(WT>.01&&inr<.5&&W.y<.5&&n.y>.8&&(M==2||M==3||M==7||M==14||M==9||M==18||M==1&&U.x>3.)){bool dt=M==2&&l1>2.5;float th=.66-.17*WT,pv=vn(W.xz*.31+4.)*.8+t1.r*.2,pu=smoothstep(th,th+.05,pv)*WT*(M==2||M==3||M==7||M==18?1.:.4);if(dt||M==18)b=mix(b*(1.-.25*WT),vec3(.23,.15,.09),pu*.75);vec2 rg=vec2(0.);if(RN>.05&&pu>.05)for(int k=0;k<2;k++){vec2 rc=W.xz*(k==0?1.3:.9)+float(k)*7.3,ri=floor(rc);float hh=h(ri+floor(T*1.3+h(ri)*5.)*3.1),rt=fract(T*1.3+h(ri)*5.);vec2 dd=fract(rc)-.5-(vec2(hh,fract(hh*7.))-.5)*.5;float dl=length(dd)+.001;rg+=dd/dl*(1.-smoothstep(0.,.07,abs(dl-rt*.48)))*(1.-rt);}b*=1.-.36*WT-.18*pu;bk*=1.-.85*pu;sp=max(sp,.5*WT+1.6*pu);fz=max(fz,.16*WT+.85*pu);n=normalize(n+vec3(vn(W.xz*7.+T*3.)-.5,0.,vn(W.xz*7.-T*3.4)-.5)*.16*pu+vec3(rg.x,0.,rg.y)*.55*pu*RN);b+=.10*pu*RN*length(rg);}
 if(MU>.02){float g=smoothstep(1.05-MU*1.25,1.35-MU*1.05,(1.-smoothstep(.1,1.5,LY))*.95+vn(W.xz*0.+U*vec2(23.,7.)+LY*9.)*.5);b=mix(b,vec3(.30,.19,.10)*(.8+.4*vn(U*31.+LY*17.)),g*min(1.,MU*1.5)*.93);sp*=1.-g*.9;fz*=1.-g;}
 if(bk>0.){vec3 tg=abs(n.y)>.96?vec3(1,0,0):normalize(vec3(-n.z,0.,n.x)),bn=abs(n.y)>.96?vec3(0,0,1):cross(tg,n);vec2 d=(bt.ba-.502)*2.*bk;n=normalize(n+tg*d.x+bn*d.y);}
 float df=max(dot(n,L),0.),sh=1.;if(M==16||M==17)df=df*.75+.18;if(SH>.5&&df>0.){vec3 s=S.xyz*.5+.5;if(all(greaterThan(s,vec3(0)))&&all(lessThan(s,vec3(1)))){s.z-=.0011;float e=.8/2048.;sh=(texture(SMP,s+vec3(-e,-e,0))+texture(SMP,s+vec3(e,-e,0))+texture(SMP,s+vec3(-e,e,0))+texture(SMP,s+vec3(e,e,0)))*.25;}}
 vec3 am=AC*(.56+.44*n.y);if(inr>.5)am+=vec3(.34,.30,.22)+NG*vec3(.62,.47,.26);vec3 hl=vec3(0);for(int i=0;i<8;i++){if(i>=HN)break;vec2 d=W.xz-HL[i].xy;float u=dot(d,HL[i].zw),w=abs(d.x*HL[i].w-d.y*HL[i].z);if(u>0.&&u<30.){float f=1.-u/30.;hl+=smoothstep(.5,.08,w/(u+2.2))*f*f*smoothstep(5.,1.,W.y);}}vec3 col=b*(am+LC*df*sh+min(hl,1.6)*vec3(2.5,2.2,1.6)*NG);
 if(fz>0.){vec3 r=reflect(-V,n);float fr=pow(1.-max(dot(n,V),0.),4.);float cl=vn(r.xz*2.6+W.xz*.05);vec3 sk=mix(vec3(.18,.2,.2),mix(vec3(.3,.5,.8),vec3(1.),smoothstep(.5,.75,cl)*.7),smoothstep(-.1,.35,r.y))*AC*1.5;col=mix(col,sk,clamp((.07+.75*fr)*fz*1.3+(M==12?.16:0.),0.,.85));}
 if(sp>0.){vec3 H=normalize(L+V);col+=LC*sh*sp*pow(max(dot(n,H),0.),shn)*.7;}
 if(M>=20&&M<24||M==31||M>33&&M<37)col+=b*AC*.45*pow(1.-max(dot(n,V),0.),2.);
 col+=E;col*=.66;col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.1);col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14)*1.1;vec2 vg=gl_FragCoord.xy;col=pow(clamp(col,0.,1.),vec3(.84));float fd=TL>.5?length(W-EY):max(0.,length(W.xz-PL.xz)-7.);o=vec4(mix(col,FG.rgb,(1.-exp(-fd*FG.a))*(1.-inr)),1.);}`;
const VS2=`#version 300 es
precision highp float;layout(location=0)in vec2 p;layout(location=4)in vec4 i0;layout(location=5)in vec4 i1;layout(location=6)in vec4 i2;uniform mat4 VP;uniform vec3 RX,RY;out vec2 U;out vec4 C;flat out float K;
void main(){U=p;C=i2;K=i1.w;float a=i1.z,cs=cos(a),sn=sin(a);vec2 q=p*i1.xy;q=vec2(q.x*cs-q.y*sn,q.x*sn+q.y*cs);vec3 w=i0.xyz+(i0.w>.5?vec3(q.x,0,q.y):RX*q.x+RY*q.y);gl_Position=VP*vec4(w,1.);}`;
const FS2=`#version 300 es
precision highp float;in vec2 U;in vec4 C;flat in float K;out vec4 o;void main(){float r=length(U),a=0.;if(K<.5)a=smoothstep(1.,.15,r);else if(K<1.5)a=smoothstep(1.,.75,r)*(.75+.25*U.y);else if(K<2.5){float x=U.x*.5+.5;a=smoothstep(0.,.12,x)*(1.-x)*smoothstep(.12+x*.88,x*.35,abs(U.y));}else if(K<3.5)a=smoothstep(1.,.85,r)*smoothstep(.68,.82,r);else if(K<5.5)a=1.;else if(K<6.5)a=smoothstep(1.,.25,r);else{float g=atan(U.y,U.x);a=1.-smoothstep(.8,.86,r+.09*sin(g*3.+C.a*40.)+.05*sin(g*5.+C.a*70.));}o=vec4(C.rgb*C.a*a,C.a*a*(K==1.||K>4.5?1.:0.));}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}}
const PR=prog(VS,FS),PD=prog(VS,`#version 300 es
precision highp float;precision mediump sampler2DArray;in vec3 W;in vec2 U;flat in int M;uniform sampler2DArray TA;uniform vec4 HB,HC;uniform float HE;void main(){if(HC.z>.5){vec2 q=W.xz-HB.xy;q=abs(vec2(q.x*HC.x+q.y*HC.y,-q.x*HC.y+q.y*HC.x));if(q.x<HB.z+HE&&q.y<HB.w+2.)discard;}if(M==16&&textureLod(TA,vec3(U,9.),1.).g<.42)discard;if(M==17){float a=abs(U.y);if(fract(U.x*13.-a*2.1)>.72-a*.12||a>1.-.55*U.x*U.x)discard;}}`),PP=prog(VS2,FS2);
function attr(){gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.BYTE,true,28,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,28,16);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.FLOAT,false,28,20)}
function upMesh(u,n){const vao=gl.createVertexArray(),bf=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,u,gl.STATIC_DRAW);attr();gl.bindVertexArray(null);return{vao,bf,n}}
MB.prototype.end=function(){return upMesh(this.fin(),this.n)};
// --- instancias ---
const IB=gl.createBuffer(),ID=new Float32Array(16*700);let idc=0;
gl.bindBuffer(gl.ARRAY_BUFFER,IB);gl.bufferData(gl.ARRAY_BUFFER,ID.byteLength,gl.DYNAMIC_DRAW);
function instVAO(m,part){gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,IB);for(let i=0;i<4;i++){gl.enableVertexAttribArray(4+i);gl.vertexAttribPointer(4+i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(4+i,1)}gl.bindVertexArray(null);return m}
const MESH={};let LQ={};// lista por malha
function put(k,x,y,z,a,sw=0,pt=0,fl=0,sc=1,c1=0,c2=0,c3=0,c4=0,ph=0,am=0,ps=0,v=0){(LQ[k]=LQ[k]||[]).push(x,y,z,a,sw,pt,fl,sc,c1,c2,c3,c4,ph,am,ps,v)}
let PQ=[],PA=[];const quadV=(()=>{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);return instVAO({vao:v})})();
// tipo k: 0 brilho aditivo, 1 fumaca, 2 facho, 3 anel, 4 retangulo aditivo, 5 retangulo escuro
function spr(x,y,z,sx,sy,rot,k,c,al,flat=0){PQ.push(x,y,z,flat,sx,sy,rot,k,(c>>16)/255,(c>>8&255)/255,(c&255)/255,al,0,0,0,0)}
// --- sombra ---
const SMS=2048,smT=gl.createTexture(),smF=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,smT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SMS,SMS);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
gl.bindFramebuffer(gl.FRAMEBUFFER,smF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,smT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
// --- placas (atlas de texto) ---
const sgT=gl.createTexture();{const k=document.createElement('canvas');k.width=1024;k.height=2048;const g=k.getContext('2d'),P=[['#d8352a','#fff'],['#0f7a4a','#fff'],['#5a2a8a','#ffe45c'],['#f2b51d','#2a1a10'],['#1b4fa0','#fff'],['#222','#ffcf3a'],['#ef7b1a','#fff'],['#f7f2e4','#b8281e']];SG.forEach((s,i)=>{const x=i%2*512,y=(i>>1)*64,p=s=='HOSPITAL'?P[7]:s=='DELEGACIA'||s=='POLÍCIA'?['#1c2b4a','#fff']:P[(i*5+3)%8];g.fillStyle=p[0];g.fillRect(x,y,512,64);g.strokeStyle=p[1];g.lineWidth=4;g.strokeRect(x+5,y+5,502,54);g.fillStyle=p[1];g.textAlign='center';g.textBaseline='middle';let z=42;do g.font=`900 ${z--}px Arial,sans-serif`;while(g.measureText(s).width>470);g.fillText(s,x+256,y+34)});gl.bindTexture(gl.TEXTURE_2D,sgT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,k);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}

// ===== TEXTURAS GERADAS (originais): R=luz G=mascara BA=relevo =====
const TS=256,taT=gl.createTexture();(function(){const H=(i,j,s)=>hs(i,j,s),pn=(x,y,p,s)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const m=a=>((a%p)+p)%p,a=m(i),b=m(i+1),c=m(j),d=m(j+1);return lerp(lerp(H(a,c,s),H(b,c,s),u),lerp(H(a,d,s),H(b,d,s),u),v)},fb=(u,v,p,s,o=4)=>{let r=0,a=.5,t=0;for(let k=0;k<o;k++){r+=a*pn(u*p,v*p,p,s+k);t+=a;a*=.5;p*=2}return r/t},
 wo=(u,v,p,s)=>{const x=u*p,y=v*p,I=floor(x),J=floor(y);let a=9,b=9,id=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=((I+i)%p+p)%p,Y=((J+j)%p+p)%p,dx=I+i+.1+.8*H(X,Y,s)-x,dy=J+j+.1+.8*H(X,Y,s+1)-y,d=dx*dx+dy*dy;if(d<a){b=a;a=d;id=H(X,Y,s+2)}else if(d<b)b=d}return[sqrt(a),sqrt(b),id]};
 const leafs=[];{const q=RNG(77);for(let k=0;k<130;k++){const a=q()*TAU,r=sqrt(q())*.38;leafs.push([.5+cos(a)*r,.5+sin(a)*r,a+(q()-.5)*1.6,.055+q()*.035,q()])}}
 const F=[
  (u,v)=>{const a=wo(u,v,56,1),b=wo(u,v,22,5),f=fb(u,v,6,9),s=a[2];const c=abs(fb(u,v,5,20,3)-.5),ck=c<.007?.45:0;return[.78+(s-.5)*.55+(f-.5)*.4+(b[2]>.86&&b[0]<.3?.35:0)-ck,s,(1-a[0])*.5+s*.25-ck*2]},
  (u,v)=>{const R=12,y=v*R,j=floor(y),x=u*7+(j%2)*.5,i=floor(x),fx=x-i-.5,fy=y-j-.5,id=H(((i%7)+7)%7,j,3),w=.42+.04*fb(u,v,24,8,2),d=max(abs(fx)/w,abs(fy)/(w-.01)),e=clamp((1-d)*5,0,1);return[lerp(.38,.86+(id-.5)*.36+(fb(u,v,32,4,3)-.5)*.35,e),id,sqrt(e)*1.3+fb(u,v,32,4,2)*.3]},
  (u,v)=>{let m=0,id=0;for(let k=0;k<3;k++){const s=wo(u+fb(u,v,8,k*9)*.03,v*.999,30+k*14,30+k*7);const q=1-s[0];if(q>m){m=q;id=s[2]}}const f=fb(u,v,40,3,3),g=fb(u,v,5,60);return[.5+.45*m+(f-.5)*.7+(id-.5)*.25,clamp(g*.7+id*.4-.05,0,1),m*.8+f]},
  (u,v)=>{const f=fb(u,v,8,70,5),p=wo(u,v,26,71),q=wo(u,v,9,75),st=p[2]>.72&&p[0]<.28?1-p[0]/.28:0,S=q[2]>.7&&q[0]<.17?1-q[0]/.17:0;return[.78+(f-.5)*.75+st*.3+S*.35,f,f*1.2+st*.7+S*1.3]},
  (u,v)=>{const n=4,x=u*n,y=v*n,i=floor(x),j=floor(y),fx=abs(x-i-.5),fy=abs(y-j-.5),d=max(fx,fy),g=d>.478?1:0,id=H(i,j,80),f=fb(u,v,24,81,3),k=abs(fb(u,v,4,84,3)-.5)<.006?1:0;return[(g?.55:.92+(id-.5)*.22)+(f-.5)*.3-k*.3,id,(g?0:.55)+f*.25-k*.4]},
  (u,v)=>{const R=6,c=8,y=v*R,j=floor(y),fy=y-j,x=u*c,i=floor(x),fx=x-i-.5,id=H(i,j,90),r=sqrt(max(0,.25-fx*fx))*2,lip=fy>.9?.45:1;return[(.42+.55*r)*(.72+.28*(1-fy))*lip+(id-.5)*.22+(fb(u,v,24,91,3)-.5)*.2,id*(fb(u,v,6,93)>.5?1:.3),r*1.6+(1-fy)*.5]},
  (u,v)=>{const w=sin(u*TAU*9)*.5+.5,f=fb(u,v,6,100,5),sc=v<.012||abs(v-.5)<.006?.55:1,nl=wo(u,v,6,103)[0]<.05?.5:1;return[(.62+.42*w+(f-.5)*.35)*sc*nl,f,w*1.5+f*.3]},
  (u,v)=>{const f=fb(u,v,6,110,5),g=fb(u,v,40,115,2),k=abs(fb(u,v,3,118,4)-.5)<.004?1:0;return[.84+(f-.5)*.5+(g-.5)*.22-k*.25,f,f*.6+g*.5-k*.4]},
  (u,v)=>{const R=14,y=v*R,j=floor(y),x=u*5+(j%2)*.5,i=floor(x),fx=x-i,fy=y-j,m=fx<.045||fy<.12,id=H(((i%5)+5)%5,j,120),f=fb(u,v,40,121,3);return[m?.22:.8+(id-.5)*.35+(f-.5)*.35,id,(m?0:.8)+f*.3]},
  (u,v)=>{let h=0,l=.35,m=0;for(const[x,y,a,r,t]of leafs){const dx=u-x,dy=v-y,c=cos(a),s=sin(a),p=dx*c+dy*s,q=-dx*s+dy*c,L=r*1.55,W=r*.62*(1-abs(p/L)**1.6);if(abs(p)<L&&abs(q)<W){const e=1-abs(q/W);m=1;h=t*2+e*.6;l=.42+t*.42+e*.13-(abs(q)<r*.05?.1:0)+(p/L)*.12}}return[l,m,h]},
  (u,v)=>{const f=fb(u,v,10,130,4);return[.85+.14*sin(v*TAU*9+f*7)+(f-.5)*.3,f,sin(v*TAU*9+f*7)*.4+f]},
  (u,v)=>{const n=7,x=u*n,i=floor(x),fx=x-i,id=H(i,1,140),y=(v+id)%1,g=fx<.05||y<.012,f=pn(u*90,v*7,90,141)*.5+fb(u,v,12,143,3)*.5;return[g?.3:.82+(id-.5)*.3+(f-.5)*.45,id,(g?0:.7)+f*.3]},
  (u,v)=>{const a=wo(u,v,22,150),b=wo(u,v,34,155),m=max(1-a[0],(1-b[0])*.9);return[.32+m*.55+(a[2]-.5)*.35,a[2],m*1.6]}];
 gl.bindTexture(gl.TEXTURE_2D_ARRAY,taT);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,9,gl.RGBA8,TS,TS,F.length);const px=new Uint8Array(TS*TS*4),hh=new Float32Array(TS*TS);F.forEach((f,l)=>{for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const k=y*TS+x,o=f((x+.5)/TS,(y+.5)/TS);px[k*4]=clamp(o[0],0,1.3)/1.3*255;px[k*4+1]=clamp(o[1],0,1)*255;hh[k]=o[2]}for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const k=y*TS+x,a=hh[y*TS+(x+1)%TS]-hh[y*TS+(x+TS-1)%TS],b=hh[(y+1)%TS*TS+x]-hh[(y+TS-1)%TS*TS+x];px[k*4+2]=clamp(128-a*105,0,255);px[k*4+3]=clamp(128-b*105,0,255)}gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,l,TS,TS,1,gl.RGBA,gl.UNSIGNED_BYTE,px)});gl.generateMipmap(gl.TEXTURE_2D_ARRAY);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const ax=gl.getExtension('EXT_texture_filter_anisotropic');ax&&gl.texParameterf(gl.TEXTURE_2D_ARRAY,ax.TEXTURE_MAX_ANISOTROPY_EXT,4)})();
