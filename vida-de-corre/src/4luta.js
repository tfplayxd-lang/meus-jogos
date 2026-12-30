// ===== COMBATE: rolar, esquiva, trava de mira, indicador por arma, vez de atacar e pecas do carro que caem =====
const LUT={tk:0,esq:0,trv:null,trT:0};
function rolaP(){if(state!='play'||P.car||P.down||P.qd||P.ent||P.swim||P.rol||P.vlt||P.tx||P.tr||P.pq||P.sa||P.cs_||EVJ||IN&&IN.sen||T<(P.rolC||0))return;const x=I.kb?I.sr:I.x,z=I.kb?-I.th:I.z,a=hypot(x,z)>.2?atan2(z,x):P.a;P.rol={t:0,a,v0:max(5.4,min(8,(P.v||0)+1.6)),g:0};P.rolC=T+.82;P.inv=max(P.inv||0,.42);P.mir=0;P.atk=0;sfx('door');for(let k=0;k<5;k++)ptc(P.x,.2,P.z,-cos(a)*rr(.5,2)+rr(-.6,.6),rr(.4,1.2),-sin(a)*rr(.5,2)+rr(-.6,.6),.6,.16,.6,0xb8a888,1,.5);
 // esquiva no momento certo: quem ia bater erra e fica aberto
 let ok=0;for(const p of PEDS)if(p.st=='mao'&&p.tm_===P&&(p.pre>T||p.gt_>T&&!p.ap)&&hypot(p.x-P.x,p.z-P.z)<3.4){ok=1;p.gt_=0;p.pre=0;p.ap=1;p.cd=1.5;p.abr=T+1.3;p.ps=25}
 if(PRI&&PRI.ag>0){ok=1;PRI.ag=0;for(const g of PEDS)if(g.st=='gsep'&&g.gal===P)g.solT=T+1.1}
 if(ok){LUT.esq=T+1.3;if(!calm)SLW=max(SLW,.22);toast('Esquivou! Contra-ataque agora.',1.1);sfx('coin')}}
function rolU(dt){const r=P.rol;if(!r)return false;r.t+=dt/.62;{const x=I.kb?I.sr:I.x,z=I.kb?-I.th:I.z;if(hypot(x,z)>.4&&r.t>.5)r.a+=angd(r.a,atan2(z,x))*min(1,dt*6)}const q9=clamp((r.t-.1)/.72,0,1);r.g=q9*q9*(3-2*q9)*TAU;const sp=r.v0*(r.t<.18?1.25:r.t<.7?1.12:.86),v=sp*dt;P.x+=cos(r.a)*v;P.z+=sin(r.a)*v;P.a+=angd(P.a,r.a)*min(1,dt*22);P.v=sp;P.mx=cos(r.a)*sp;P.mz=sin(r.a)*sp;if(r.t>.42&&!r.p){r.p=1;sfx('baque',P.x,P.z,.1);for(let k=0;k<5;k++)ptc(P.x+rr(-.3,.3),.12,P.z+rr(-.3,.3),cos(r.a)*rr(0,1.5)+rr(-.6,.6),rr(.3,.9),sin(r.a)*rr(0,1.5)+rr(-.6,.6),.55,.18,.7,0xb8a888,1,.45)}near(P.x,P.z,.5,o=>{if(IN&&(IN.gr||o===IN.o))return;const q=obbPush(P.x,P.z,.38,o);if(q){P.x+=q[0]*q[2];P.z+=q[1]*q[2]}});if(IN)for(const o of IN.cols){const q=obbPush(P.x,P.z,.34,o);if(q){P.x+=q[0]*q[2];P.z+=q[1]*q[2]}}if(r.t>=1)P.rol=null;return true}
// so dois batem ao mesmo tempo; o golpe e avisado antes
function vezG(p){if(p.pre===undefined||p.pre===0){let n=0;for(const q of PEDS)if(q!==p&&q.st=='mao'&&q.tm_===P&&(q.pre>T||q.gt_>T))n++;if(n>1){p.cd=rr(.35,.8);return 0}p.pre=T+.38;return 0}if(T<p.pre)return 0;p.pre=0;return 1}
// ----- trava de mira -----
function travaU(){const t=LUT.trv;if(P.atk>0&&AMI(P.w)&&P.alvo&&P.alvoT==T&&P.alvo!==t){LUT.trv=P.alvo;LUT.trT=T}if(P.alvoT>T-.1)LUT.trT=T;const q=LUT.trv;if(q&&(q.del||q.st=='down'||q.dead||T-LUT.trT>2.2||!AMI(P.w)||hypot(q.x-P.x,q.z-P.z)>48||!q.inn!=!IN))LUT.trv=null;if(LUT.trv&&!I.am&&!P.car&&!P.rol&&I.fire)P.a+=angd(P.a,atan2(LUT.trv.z-P.z,LUT.trv.x-P.x))*.35}
const ALCI=[0,42,38,26,0,54],ABR_=[0,.03,.07,.17,0,.025];
function miraInd(ok){const t=LUT.trv;if(t&&ok(t.x,t.z)){const r=(t.t?t.t.L:.75)+.25+sin(T*8)*.05;spr(t.x,.2,t.z,r,r,T*2,3,0xff4a3a,.95,1);for(let k=0;k<4;k++){const a=T*2+k*PI/2;spr(t.x+cos(a)*r*1.12,.22,t.z+sin(a)*r*1.12,.16,.05,a,4,0xffffff,.95,1)}}
 if(P.car&&!I.am||P.down||P.rol||P.ent||!AMI(P.w)||!(I.am||P.atk>0||P.mir>T))return;const a=I.am?I.aa:P.a,R=ALCI[P.w],w=ABR_[P.w]+(P.rc||0)*.9,red=P.alvoT>T-.4,co=red?0xff5a4a:0xffe28a;
 const raio=(q,al,g)=>{const C=cos(a+q),S=sin(a+q),d=IN?6:min(R,parede(P.x+C*.8,P.z+S*.8,a+q,R)+.8);spr(P.x+C*(d/2+.6),.19,P.z+S*(d/2+.6),d/2-.5,g,a+q,4,co,al,1);return[P.x+C*d,P.z+S*d]};
 if(P.w==3){for(let k=-2;k<3;k++)raio(k*w/2,k%2?.16:.34,.035)}else if(P.w==2){raio(-w,.4,.03);raio(w,.4,.03)}else{const e=raio(0,.55,.032);spr(e[0],.2,e[1],.22,.22,0,3,co,.95,1);if(P.w==5){raio(-w,.16,.02);raio(w,.16,.02)}}
 if(P.rl>0)return;const n=P.mag&&P.mag[P.w]||0;if(n<=3&&n>0)spr(P.x,.2,P.z,.95,.95,0,3,0xff4a3a,.5+.4*sin(T*14),1)}
function avisoV(ok){for(const p of PEDS){if(p.st!='mao'||p.tm_!==P||!ok(p.x,p.z))continue;if(p.pre>T){const q=1-(p.pre-T)/.38;spr(p.x,2.75,p.z,.34,.34,0,0,0xff3a2a,.95,0);spr(p.x,.2,p.z,.6+1.1*(1-q),.6+1.1*(1-q),0,3,0xff3a2a,.9,1)}else if(p.abr>T)spr(p.x,.2,p.z,.9,.9,T*3,3,0x5aff8a,.8,1)}}
// ----- pecas grandes: capo, portas e para-choques abrem, penduram e caem -----
const PCG=[],PCK=c=>c&&c.k!='moto'&&!c.t.heli&&!c.t.boat&&c.t.L<3.2&&c.t.m<3;
function soltaPc(c,m,u,w,y,im){const C=cos(c.a),S=sin(c.a);PCG.push({m,x:c.x+C*u-S*w,z:c.z+S*u+C*w,y,vx:c.vx*.6+rr(-2,2)-S*w*1.5,vz:c.vz*.6+rr(-2,2)+C*w*1.5,vy:rr(3,5)+min(3,im*.1),a:c.a,w:rr(-6,6),r:0,rw:rr(-9,9),c:c.dead?0x1a1816:c.col,t:T});if(PCG.length>26)PCG.shift();sfx('lata',c.x,c.z)}
function quebraPc(c,im,x,z){if(!PCK(c)||im<9)return;const u=(x-c.x)*cos(c.a)+(z-c.z)*sin(c.a),w=-(x-c.x)*sin(c.a)+(z-c.z)*cos(c.a),q=c.pcs=c.pcs||{},L=c.t.L;
 if(u>L*.35){if(!q.cp)q.cp=1;else if(q.cp==1&&im>11){q.cp=2;soltaPc(c,'capoP',L*.7,0,c.t.H*.7,im)}if(im>12){if(!q.pf)q.pf=1;else if(q.pf==1){q.pf=2;soltaPc(c,'pchoque',L,0,.4,im)}}}
 else if(u<-L*.35){if(im>10){if(!q.pt)q.pt=1;else if(q.pt==1){q.pt=2;soltaPc(c,'pchoque',-L,0,.4,im)}}}
 if(abs(w)>c.t.W*.6||im>19&&random()<.5){const s=(w||rr(-1,1))>0?1:-1,k=s>0?'d1':'d0';if(!q[k])q[k]=1;else if(q[k]==1){q[k]=2;soltaPc(c,'portac',.75,s*c.t.W,.3,im)}}}
{const i0=impacto;impacto=function(c,im,x,z){i0(c,im,x,z);quebraPc(c,im,x,z)}}
function pcsU(dt){for(let i=PCG.length;i--;){const p=PCG[i];if(T-p.t>75||hypot(p.x-P.x,p.z-P.z)>120){PCG.splice(i,1);continue}if(!p.no){p.vy-=15*dt;p.y+=p.vy*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.a+=p.w*dt;p.r+=p.rw*dt;if(p.y<.06){p.y=.06;if(abs(p.vy)>2)sfx('lata',p.x,p.z);p.vy*=-.3;p.vx*=.55;p.vz*=.55;p.w*=.5;p.rw*=.3;if(p.vy<.7&&hypot(p.vx,p.vz)<1){p.no=1;p.r=0}else sparks(p.x,.1,p.z,2)}}
  else if(tick%6==i%6)for(const c of CARS){const v=hypot(c.vx,c.vz);if(v>4&&abs(c.x-p.x)<3&&abs(c.z-p.z)<3&&hypot(c.x-p.x,c.z-p.z)<c.t.L){p.no=0;p.vx=c.vx*.7+rr(-2,2);p.vz=c.vz*.7+rr(-2,2);p.vy=rr(1.5,3);p.w=rr(-6,6);p.rw=rr(-6,6);break}}}
 for(const c of CARS){const q=c.pcs;if(!q)continue;if(c.hp-(q.h??c.hp)>20){c.pcs=null;continue}q.h=c.hp;const v=abs(c.f||0);if((q.pf==1||q.pt==1)&&v>4&&tick%3==0){const s=q.pt==1?-1:1;sparks(c.x+cos(c.a)*c.t.L*s-sin(c.a)*.5,.08,c.z+sin(c.a)*c.t.L*s+cos(c.a)*.5,1)}if(q.cp==1&&v>19){q.vt=(q.vt||0)+dt;if(q.vt>2.6){q.cp=2;soltaPc(c,'capoP',c.t.L*.5,0,c.t.H,8);if(c==P.car)toast('O capô voou!',1.2)}}}}
function pcsV(ok){for(const p of PCG)if(ok(p.x,p.z)){put(p.m,p.x,p.y+(p.m=='portac'&&p.no?.05:0),p.z,p.a,p.m=='portac'&&p.no?PI/2:p.r,0,0,1,p.c);spr(p.x,.07,p.z,.7,.5,p.a,6,0,.35,1)}
 for(const c of CARS){const q=c.pcs;if(!q||!ok(c.x,c.z)||c.rolT)continue;const C=cos(c.a),S=sin(c.a),y=(c.y||0)+(c.hop||0)+(c.sh||0),L=c.t.L,W=c.t.W,co=c.dead?0x1a1816:c.col,j=min(1,abs(c.f||0)/14),tr=sin(T*31+c.id)*.05*j,hy=c.t.H>1.6?1.12:c.t.H<1.3?.84:.95;
  if(q.cp){put('motorP',c.x+C*(L-.62),y+hy-.02,c.z+S*(L-.62),c.a,0,0,0,W);if(q.cp==1)put('capoP',c.x+C*(L-1.12),y+hy+.04,c.z+S*(L-1.12),c.a,0,.95+j*.35+tr,0,W,co)}
  if(q.pf==1)put('pchoque',c.x+C*(L+.06),y+.2,c.z+S*(L+.06),c.a,.17+tr,0,0,W,co);if(q.pt==1)put('pchoque',c.x-C*(L+.06),y+.2,c.z-S*(L+.06),c.a,-.17-tr,0,0,W,co);
  for(const[k,s]of[['d1',1],['d0',-1]])if(q[k]){const u=.75,e=c.t.H>2?1.25:c.t.H>1.6?1.1:1,x=c.x+C*u-S*s*W*.97,z=c.z+S*u+C*s*W*.97;put('vao',c.x+C*(u-.5*e)-S*s*(W*.97-.02),y+.02,c.z+S*(u-.5*e)+C*s*(W*.97-.02),c.a,0,0,0,e);if(q[k]==1)put('portac',x,y+.02,z,c.a-s*(.75+tr*4-j*.35),0,0,0,e,co)}}}
{const E=(n,B)=>{MESH[n]=instVAO(B.end())};let B=new MB(120);B.box(.52,0,0,.52,.035,.84,0,32);B.box(.52,-.02,0,.44,.02,.74,0x1a1c1e);for(const s of[-1,1])B.box(.5,.036,s*.4,.42,.012,.03,0,32);E('capoP',B);
 B=new MB(160);B.box(0,0,0,.5,.02,.8,0x0c0d0f);B.box(-.05,.02,0,.28,.07,.32,0x6a6e74,30);B.box(-.05,.09,0,.18,.03,.12,0x9a2a1e,30);B.box(.2,.02,.5,.16,.08,.14,0x1c1e22);for(const s of[-1,1])B.cyl(-.3,.02,s*.55,.08,.07,0x3a3d42,30,8);E('motorP',B);
 B=new MB(80);B.box(0,0,0,.09,.17,.95,0,32);B.box(.05,.05,0,.05,.06,.8,0x1a1c1e);B.box(.1,.06,0,.006,.05,.2,0xe8e8e8);E('pchoque',B)}
{{const j=$('bJ');j.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();pulo9()});addEventListener('keydown',e=>{if(e.code=='KeyZ'&&!e.repeat)pulo9()})}}
let bLv=null;function lutaU(dt){travaU();pcsU(dt);const v=!P.car&&!P.down&&!P.swim&&!P.tx&&!P.pq&&!P.tr&&!P.ent&&!EVJ&&state=='play'&&!(SEQ&&P.pzT_)?1:0;if(v!==bLv){bLv=v;$('bJ').style.display=v?'':'none'}}
function lutaV(ok){miraInd(ok);avisoV(ok);pcsV(ok)}
