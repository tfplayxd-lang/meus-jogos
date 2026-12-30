// ===== VIDA NA CADEIA: o preso fica trancado na cela; a porta abre para servico e banho de sol, e fecha na sirene =====
const CLX9=[-11.5,-49],pCela=()=>pw(-10.4,-48.6);
const naCela=()=>{const q=lgP(P.x,P.z);return abs(q[0]-CLX9[0])<2.3&&q[1]>-51.8&&q[1]<-46.2};
const lgP=(x,z)=>{const dx=x-PRI.l.x,dz=z-PRI.l.z,C=cos(PRI.a),S=sin(PRI.a);return[dx*C+dz*S,-dx*S+dz*C]};
function tranca(p=30){const R=PRI;if(!R)return;const w=pCela();P.x=w[0];P.z=w[1];P.a=R.a+PI/2;P.v=0;P.sob=0;P.jmp=null;R.f='cela';R.ft=p;R.ab=0;R.pose=undefined;act=null}
const CELF=[
 {b:'DORMIR UM POUCO',x:-12.1,z:-49.2,cd:26,f(){const w=pw(-13.05,-49.2);P.pzT_={ps:7,t:T+4.4};P.dt9={x:P.x,z:P.z};P.x=w[0];P.z=w[1];P.a=PRI.a-PI/2;P.dor9=T+4.4;for(let k=0;k<4;k++)later(k*1.1,()=>PRI&&fala({get x(){return P.x},get z(){return P.z},st:'',yy:.2},'Zzz',1));later(4.4,()=>{if(PRI&&P.dt9){P.x=P.dt9.x;P.z=P.dt9.z;P.dt9=null;P.hp=min(100,P.hp+20);PRI.ft-=14;pMenos(14,'O tempo passou')}})}},
 {b:'FAZER FLEXÃO',x:-10.2,z:-47.9,cd:14,f(){P.pzT_={ps:8,t:T+4};P.fx9=T+4;later(4,()=>{if(PRI){treinaH('for',2);pMenos(6,'Vinte flexões')}})}},
 {b:'BATER NA GRADE',x:-12.4,z:-47,cd:22,f(){P.pzT_={ps:28,t:T+2};P.a=PRI.a+PI/2;for(let k=0;k<6;k++)later(k*.3,()=>sfx('lata',P.x,P.z,.1));const g=PEDS.find(p=>p.pat&&p.cg9);later(2,()=>{if(!PRI||PRI.f!='cela')return;if(random()<.45){PRI.ft=min(PRI.ft,3);g&&fala(g,'Tá bom, tá bom! Já vou abrir!',2.2)}else g&&fala(g,pick(['Cala a boca aí dentro!','Aqui não é hotel!','Bate mais que eu gosto.']),2.2)})}}];
const CELT=CELF.map(()=>0);
function celaU(dt){const R=PRI;if(!R.f){tranca(clamp(R.t0*.25,16,34))}
 R.ab+=clamp((R.f=='cela'?0:1)-R.ab,-dt*1.1,dt*1.1);if(R.reb||R.lu||EVJ)return;R.ft-=dt;
 if(R.f=='cela'){const q=lgP(P.x,P.z);if(!(P.dor9>T)){const w=pw(clamp(q[0],-13.8,-9.2),clamp(q[1],-51.6,-46.5));if(hypot(w[0]-P.x,w[1]-P.z)>1.8&&!naCela()){tranca(R.ft)}else{P.x=w[0];P.z=w[1]}}
  if(R.ft<0){R.f='livre';R.ft=110;sfx('lata',P.x,P.z);later(.4,()=>sfx('lata',P.x,P.z));const g=PEDS.find(p=>p.pat&&p.cg9);g&&fala(g,pick(['Levanta! Banho de sol e serviço!','Porta aberta. Sem gracinha!','Quem trabalha sai mais cedo.']),2.8);toast('A cela abriu. Trabalhe nos pontos amarelos e volte quando tocar a sirene.',3.6)}}
 else if(R.f=='livre'){if(R.ft<0){R.f='volta';R.ft=45;sfx('alar',P.x,P.z);banner('RECOLHER','Volte para a sua cela',1)}}
 else{if(tick%150==0)sfx('alar',P.x,P.z,.1);if(naCela()){tranca(rr(26,38));sfx('lata',P.x,P.z);pMenos(8,'Voltou na hora')}else if(R.ft<0){R.ft=99;fade(()=>{if(!PRI)return;tranca(34);castigo(18,'Os guardas trouxeram você de volta!')})}}}
function celaP(){if(!PRI||P.down||EVJ||PRI.f!='cela'||P.pzT_)return null;for(let i=0;i<CELF.length;i++){const c=CELF[i],w=pw(c.x,c.z);if(hypot(w[0]-P.x,w[1]-P.z)<1.05&&T>CELT[i])return{b:c.b,f(){CELT[i]=T+c.cd;c.f()}}}return null}
// ----- portao da frente, camburao chegando e portas das celas -----
const GP9={ab:0,o:null,van:null,vt:14};
function presU(dt){const l=pl();if(!l||hypot(l.x-P.x,l.z-P.z)>330){GP9.o=null;GP9.van=null;return}const G=GP9,gx=l.x,gz=l.z+PSD.Z0;
 let q=0;for(const c of CARS)if((c.t.pol||c.pr9)&&abs(c.x-gx)<7&&abs(c.z-gz)<17&&!(c.mode=='park'))q=1;for(const p of PEDS)if((p.pr9||p.lv9)&&hypot(p.x-gx,p.z-gz)<9)q=1;if(PRI&&PRI.reb)q=0;
 if(q&&G.ab<.05&&!G.s){G.s=1;sfx('lata',gx,gz)}if(!q)G.s=0;G.ab+=clamp(q-G.ab,-dt*.5,dt*.6);
 if(!G.o||!CH.has(l.c.j*NN+l.c.i)){G.o=null;near(gx,gz,1,o=>{if(abs(o.hx-5.2)<.01&&abs(o.z-gz)<1)G.o=o})}if(G.o)G.o.x=G.ab>.75?gx+9e4:gx;
 // camburao entra, deixa um preso e vai embora
 if(!G.van){if((G.vt-=dt)<0&&!stars&&CARS.length<108){G.vt=rr(70,130);const c=mkCar('van',gx+2.4,l.z-172,PI/2,{mode:'pris9',keep:1,drv:1,col:0x1a1e26,pol9:1,pr9:1,txt9:'Chegando com um preso'});G.van={c,f:0,t:0}}}
 else{const V=G.van,c=V.c;V.t+=dt;if(c.del||c.dead||c===P.car||V.t>150){c.keep=0;c.pr9=0;if(c.mode=='pris9'){c.mode='free';c.drv=0;c.rm=T+40}G.van=null;return}
  const alvo=V.f==0?gz-13:V.f==2?gz+14:V.f==4?l.z-176:c.z,dir=V.f==4?-1:1,falta=(alvo-c.z)*dir,trava=hypot(P.x-c.x,P.z-(c.z+dir*5))<3.4&&!IN;let v=V.f==1||V.f==3?0:min(6,falta*.9+.4);if(trava)v=0;c.vz+=(v*dir-c.vz)*min(1,dt*5);c.vx=0;c.a=PI/2;c.x=gx+2.4;c.f=c.vz;
  if(V.f==0&&falta<.4){V.f=1;V.w=T}else if(V.f==1&&G.ab>.95)V.f=2;else if(V.f==2&&falta<.5){V.f=3;V.w=T;sfx('door',c.x,c.z);const p=mkPed(c.x-2,c.z-2,pick(['p0','p2','p5'])),g=mkPed(c.x-2.6,c.z-3,'cop');Object.assign(p,{keep:1,c1:pick(SHIRT),pr9:1,det:1,ps:30});Object.assign(g,{keep:1,pol:1,pr9:1,pat:1});fala(g,pick(['Anda, novato! Bem-vindo ao hotel.','Triagem, segunda porta.']),2.4);const R=[[-9,-75],[-18,-75],[-26.5,-75]].map(q=>lw({x:l.x,z:l.z,a:0},...q));trilha(p,R,1.9,p=>{p.del=1},{ps9:30});trilha(g,[[gx-7,gz+14],...R],1.9,p=>{p.del=1})}else if(V.f==3&&T-V.w>9)V.f=4;else if(V.f==4&&falta<.6){c.del=1;G.van=null}}}
function presV(ok){const l=pl();if(!l||hypot(l.x-cam.x,l.z-cam.z)>300)return;const w=(x,z)=>[l.x+x,l.z+z],G=GP9;
 for(const s of[-1,1]){const p=w(s*(2.6+G.ab*4.9),PSD.Z0);if(ok(...p))put('portP',p[0],0,p[1],0)}
 {const p=w(-6.6,-106);if(ok(...p))put('canc9',p[0],1.05,p[1],0,0,-G.ab*1.35)}
 const C=PSD.nc;for(const[x0,z0,un]of PSD.ala){if(abs(l.x+x0+40-cam.x)>120||abs(l.z+z0+9-cam.z)>70)continue;for(let k=0;k<C;k++)for(const s of[0,1]){const x=l.x+x0+k*5+3.65,z=l.z+(s?z0+12:z0+6);if(!ok(x,z))continue;const meu=PRI&&un>0&&z0<0&&!s&&k==PSD.cela,h=hs(k+s*40,z0,33),ab=meu?PRI.ab:h<.16?1:0;put('gradP',x-ab*2.25,0,z+(s?-.14:.14),0)}}
 if(!PRI)return;
 if(PRI.f!='livre'||PRI.ft<20){const p=pw(-10.2,-46);if(PRI.f=='volta'){const q=pw(-10.4,-48);spr(q[0],.2,q[1],2,2,0,3,0xffd23a,1,1);put('arrow',q[0],3+sin(T*4)*.3,q[1],T*2)}}
 if(PRI.f=='cela')for(let i=0;i<CELF.length;i++){const q=pw(CELF[i].x,CELF[i].z),on=T>CELT[i];spr(q[0],.2,q[1],.55,.55,0,3,on?0x5affa0:0x808080,.8,1)}
 // ferramenta na mao de quem esta trabalhando
 const t=PRI.j>=0&&PRI.pose!==undefined?TRAB[PRI.j]:null;if(t&&t.o){const s=sin(T*5.4),a=P.a;P.sw9=s;if(t.o=='vass9')put('vass9',P.x+cos(a)*(.55+s*.12)-sin(a)*s*.35,0,P.z+sin(a)*(.55+s*.12)+cos(a)*s*.35,a+s*.3,0,.38+s*.08);else if(t.o=='serr9')put('serr9',P.x+cos(a)*(.75+s*.22),1.02,P.z+sin(a)*(.75+s*.22),a,0,0);else if(t.o=='rolo9')put('rolo9',P.x+cos(a)*.62,1.45+s*.42,P.z+sin(a)*.62,a);else if(t.o=='pano9')put('pano9',P.x+cos(a)*.75-sin(a)*s*.2,1.02,P.z+sin(a)*.75+cos(a)*s*.2,a+s*.4,0,0,0,1,0xe8741a);else if(t.o=='concha9')put('concha9',P.x+cos(a)*.7-sin(a)*s*.3,1.15+abs(s)*.2,P.z+sin(a)*.7+cos(a)*s*.3,a)
  if(tick%9==0){if(t.o=='vass9')ptc(P.x+cos(a)*1.1,.12,P.z+sin(a)*1.1,cos(a)*.5+rr(-.4,.4),.4,sin(a)*.5+rr(-.4,.4),.7,.2,.7,0xb8a888,1,.4);else if(t.o=='serr9')ptc(P.x+cos(a)*.95,.95,P.z+sin(a)*.95,rr(-.5,.5),.7,rr(-.5,.5),.6,.06,.1,0xe8c078,1,.9);else if(t.o=='pano9')ptc(P.x+cos(a)*.9,1.1,P.z+sin(a)*.9,rr(-.3,.3),.6,rr(-.3,.3),.8,.12,.3,0xe8f4fa,1,.7);else if(t.o=='concha9')ptc(P.x+cos(a)*1,1.4,P.z+sin(a)*1,0,.6,0,1.2,.2,.6,0xf0f0ea,1,.3)}}}
{const E=(n,B)=>{MESH[n]=instVAO(B.end())};let B=new MB(700);B.box(0,.1,0,2.6,.16,.12,0x2a3a4a,30);B.box(0,5.9,0,2.6,.16,.12,0x2a3a4a,30);B.box(0,3,0,2.6,.12,.1,0x2a3a4a,30);for(let k=0;k<11;k++)B.box(-2.5+k*.5,.1,0,.06,5.9,.06,0x3a4a5a,30);B.box(0,.2,.02,2.5,1.6,.03,0x344656,30);E('portP',B);
 B=new MB(200);B.box(2.9,-.08,0,3.1,.16,.07,0xf4f4ee,0);for(let k=0;k<5;k++)B.box(.7+k*1.2,-.085,0,.3,.17,.075,0xd8261e);E('canc9',B);
 B=new MB(400);for(let k=0;k<8;k++)B.box(-1.05+k*.3,.05,0,.03,2.8,.03,0x2c3238,30);for(const y of[.08,1.5,2.8])B.box(0,y,0,1.12,.05,.05,0x2c3238,30);B.box(-.85,1.15,.05,.14,.22,.05,0x8a9098,30);E('gradP',B);
 B=new MB(200);B.box(.0,.1,0,.03,1.55,.03,0xb8803a,19);B.box(0,0,0,.09,.2,.34,0xe8b43a,18);E('vass9',B);B=new MB(100);B.box(.1,0,0,.38,.16,.012,0xc8d0d4,30);B.box(-.34,-.02,0,.1,.22,.03,0x8a4a24,19);E('serr9',B);B=new MB(200);B.box(-.12,-.3,0,.02,.36,.02,0x3a3f44,30);B.box(0,.06,0,.07,.13,.24,0xf4f0e4,18);E('rolo9',B);B=new MB(60);B.box(0,0,0,.24,.07,.2,0,18);E('pano9',B);B=new MB(100);B.box(0,.05,0,.02,.36,.02,0xb8c0c4,30);B.cyl(.06,0,0,.1,.09,0xb8c0c4,30,8);E('concha9',B)}
