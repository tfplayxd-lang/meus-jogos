'use strict';
// ───────── portas sinalizadas, lugares descobertos, baús, asa-delta, morcegos
const visto=id=>X.seg.includes(id);
let setaP,tapP,morcM,bauM0,interM,asaDM,camM2,pinM;
function mkMundo(){const g=(f,o)=>{const b=new MB();f(b);return b.done(o)};
 setaP=g(b=>{b.push(M.rx(PI));b.cyl(0,-.5,0,.34,.02,.5,4,0,PAINT,{ph:PI/4});b.pop();b.box(0,.42,0,.24,.42,.24,0,PAINT)});
 tapP=g(b=>{b.box(0,0,0,1.5,.05,.95,0,PAINT);b.box(0,.05,0,1.2,.02,.65,0xfff4d8)});
 morcM=g(b=>{b.blob(0,0,0,.1,.09,.16,0x2a2030,PLAIN,1,0,1);for(const s of[-1,1]){b.tri([0,.02,.1],[s*.45,.12,-.02],[s*.1,.02,-.14],0x3a2c42);b.tri([0,.02,.1],[s*.1,.02,-.14],[s*.45,.12,-.02],0x3a2c42)}});
 bauM0=g(bauMb);interM=g(b=>{b.box(0,0,0,.18,.62,.18,0,PAINT);b.box(0,.74,0,.18,.18,.18,0,PAINT)});asaDM=g(asaMb);
 camM2=g(b=>{b.box(0,0,0,.18,.2,.42,0x2e2b38);b.cyl(0,.02,.2,.08,.08,.01,6,0x5aa5dc);b.box(0,.2,0,.06,.1,.2,0x2e2b38)});
 pinM=g(b=>{b.push(M.rx(PI));b.cyl(0,-1.4,0,.8,.03,1.4,6,0,PAINT);b.pop();b.blob(0,1.7,0,.8,.7,.8,0,PAINT,1,0,1)})}
// ações do lado de fora
HOOK.act=()=>{if(INN.on||JAIL.on||pl.swim)return null;let r=null;for(const b of BAUS)if(!X.bau.includes(b.id)&&hyp(b.x-pl.x,b.z-pl.z)<1.8)return{n:'Abrir o baú',f:()=>abreBau(b.id,350)};
 if(HOOK.evAct&&(r=HOOK.evAct()))return r;
 const N=(L,d)=>L&&hyp(L.x-pl.x,L.z-pl.z)<d;
 if(N(LUG.sino,3.4))return{n:'Tocar o sino',f:()=>{HOOK.sfx('win',[pl.x,0,pl.z],1);shake=.4;scare(pl.x,pl.z,60);HOOK.toast(pick(['BLÉÉÉM. A ilha inteira ouviu','Uma coruja reclamou']))}};
 if(N(LUG.pedras,3)){return{n:'Tocar na pedra',f:()=>{pl.hp=100;tod=(tod+(tod<12?12:-12)+24)%24;HOOK.sfx('win',[pl.x,0,pl.z],.6);HOOK.toast('O tempo deu um salto de doze horas','win')}}}
 if(LUG.camp){const q=LUG.camp.W(0,2);if(hyp(q[0]-pl.x,q[1]-pl.z)<2.6)return{n:'Descansar na fogueira',f:()=>{pl.act2={k:'senta',t:0,d:3,fn:()=>{pl.hp=100;HOOK.toast('Zé Trilha contou a mesma história duas vezes')}}}}}
 if(LUG.pico){const q=LUG.pico.W(2.2,-3);if(hyp(q[0]-pl.x,q[1]-pl.z)<1.6)return{n:'Olhar na luneta',f:()=>{const p=SEG.filter(s=>!visto(s.id));if(!p.length){HOOK.toast('Você já conhece a ilha inteira');return}const s=pick(p);setGps(s.x,s.z);HOOK.toast('Você avistou: '+s.d)}}}
 for(const p of PEAKS)if(hyp(p[0]-pl.x,p[1]-pl.z)<(p===PEAKS[0]?9:7)&&terr(pl.x,pl.z)>30)return{n:'Voar de asa-delta',f:asaVai};
 return null};
// ───────── asa-delta
function asaVai(){if(pl.st!=='free')return;pl.st='asa';pl.asa={v:13,vy:7,ro:0,pi:0,t:0};pl.yaw=look;pl.y+=1.6;pl.act=null;pl.act2=null;HOOK.sfx('swing',[pl.x,1,pl.z],1);HOOK.toast('Lados viram. Para baixo segura o voo, para cima mergulha')}
{const b=stepPlayer;stepPlayer=function(dt,jx,jy){if(pl.st!=='asa'){b(dt,jx,jy);return}const a=pl.asa;a.t+=dt;a.ro=damp(a.ro,jx*.75,3,dt);a.pi=damp(a.pi,-jy,2.4,dt);pl.yaw-=a.ro*1.25*dt;const vt=clamp(14-a.pi*6,8,21);a.v=damp(a.v,vt,1.2,dt);const sk=-1.3-(a.v>15?(a.v-15)*.75:0)-(a.v<9.5?(9.5-a.v)*1.6:0)+(vt<a.v?(a.v-vt)*.35:0);a.vy=damp(a.vy,a.t<1.5?5:sk,1.6,dt);pl.vx=sin(pl.yaw)*a.v;pl.vz=cos(pl.yaw)*a.v;pl.x+=pl.vx*dt;pl.z+=pl.vz*dt;pl.y+=a.vy*dt;const q=pl.tp=P0();q.flip=1.2;q.hy=.1;q.aL=[1.7,0,.15];q.aR=[1.7,0,.15];q.lL=[-.1,0,.06];q.lR=[-.1,0,.06];q.roll=0;blendPose(pl,dt,9);
  let hit=false;near(pl.x,pl.z,.6,o=>{if(hit||o.prop&&!o.prop.alive||o.tree&&o.tree.dead)return;const y0=o.tree?o.tree.M[7]:o.y0,h=o.tree?5*(o.tree.s||1):o.h;if(pl.y>y0+h||pl.y+1<y0)return;if(pushOut(pl.x,pl.z,.4,o))hit=true});
  const g=groundH(pl.x,pl.z,pl.y+.5),w=lastTy===0&&g<WLY;if(hit&&a.t>2){pl.st='free';pl.q=null;ragdoll(pl,[-pl.vx*.25,1,-pl.vz*.25],16);HOOK.toast('Pousou do jeito errado','lose');if(HOOK.pouso)HOOK.pouso();return}
  if(pl.y<=max(g,w?WLY:g)+.05&&a.t>.8){pl.y=max(g,w?WLY-.4:g);pl.st='free';pl.air=false;pl.q=null;const m=Math.round(a.t*12);if(a.t>6)HOOK.money(min(400,20+m),'Voo de '+Math.round(a.t)+'s');HOOK.sfx('step',[pl.x,0,pl.z],1);if(HOOK.pouso)HOOK.pouso()}}}
// ───────── desenho extra
{const b=drawPl;drawPl=function(){b();if(pl.st==='asa'){const a=pl.asa;asaDM.put(M.m(M.t(pl.x,pl.y+.9,pl.z),M.ry(pl.yaw),M.rz(-a.ro*.7),M.rx(-a.pi*.25)))}
 if(INN.on){if(INN.morc)for(const m of INN.morc){m.a+=.016*m.w;const d=hyp(m.x-pl.x,m.z-pl.z);if(d<3.4&&m.fg<=0){m.fg=2;HOOK.sfx('swing',[pl.x,1,pl.z],.3)}if(m.fg>0){m.fg-=.016;m.r+=.05}else m.r=max(2,m.r-.01);morcM.put(M.m(M.t(m.x+cos(m.a)*m.r,m.h+.2*sin(T*3+m.r),m.z+sin(m.a)*m.r),M.ry(-m.a),M.s(1.4,1.4*sin(T*22+m.w*9),1.4)))}
  if(!pl.act2)for(const p of INN.pts){const d=hyp(p.x-pl.x,p.z-pl.z);if(d<5.5){const s=(d<1.5?.62:.4)*(1+.12*sin(T*5+p.x));interM.put(M.m(M.t(p.x,1.75+.08*sin(T*3+p.z),p.z),M.ry(T*1.4),M.s(s,s,s)),0xf6c84a,0xf6c84a)}}}}}
const PCOR={casa:0xf6c84a,mansao:0xf6c84a,barraco:0xf6c84a,cabana:0xf6c84a,pesca:0xf6c84a};
function drawMundo(){if(pl.st==='free'&&!JAIL.on){const D=[];for(const c of loaded)if(c.doors&&hyp(c.x-pl.x,c.z-pl.z)<85)for(const d of c.doors){const q=hyp(d.x-pl.x,d.z-pl.z);if(q<34&&!d.L.broken)D.push([q,d])}D.sort((a,b)=>a[0]-b[0]);for(const[q,d]of D.slice(0,9)){const y=d.y||0,c=d.L.mine?0x6ae08a:d.L.sale?0xf0903a:PCOR[d.L.kind]||(d.L.f?0xc08aff:0x5ac8f0),yw=atan2(d.nx,d.nz),s=.8+.1*sin(T*4)+(q<2.3?.25:0);tapP.put(M.yaw(d.x-d.nx*.1,y+.03,d.z-d.nz*.1,yw),c);setaP.put(M.m(M.t(d.x,y+2.7+.16*sin(T*3.4+d.x),d.z),M.ry(T*1.6),M.s(s,s,s)),c)}}
 for(const s of SEG)if(!visto(s.id)&&hyp(s.x-VIEWO.x,s.z-VIEWO.z)<95){const y=terr(s.x,s.z)+(s.id==='antena'?30:s.id==='veu'?15:s.id==='casarao'?12:8.5)+.4*sin(T*2);pinM.put(M.m(M.t(s.x,y,s.z),M.ry(T)),0xc08aff)}
 for(const b of BAUS)if(!X.bau.includes(b.id)&&hyp(b.x-VIEWO.x,b.z-VIEWO.z)<50&&chance(.05))puff(b.x+rr(-.5,.5),terr(b.x,b.z)+rr(.4,1.2),b.z+rr(-.5,.5),0,.5,0,.05,.8,0xffe9a0,{});
 const w=LUG.veu;if(w&&hyp(w.x-VIEWO.x,w.z-VIEWO.z)<70)for(let i=0;i<3;i++){const p=w.W(rr(-1.8,1.8),.7);puff(p[0],terr(w.x,w.z)+rr(0,8),p[1],rr(-.3,.3),-3,rr(-.3,.3),rr(.1,.25),.8,pick([0xe8fbfc,0xbfeaf0]),{g:7,a:.8})}
 for(const L of[LUG.camp,LUG.ermitao])if(L&&hyp(L.x-VIEWO.x,L.z-VIEWO.z)<70&&chance(.35)){const p=L===LUG.camp?L.W(0,2):L.W(-5.6,5.6);puff(p[0]+rr(-.3,.3),terr(L.x,L.z)+.6,p[1]+rr(-.3,.3),0,1.6,0,rr(.12,.24),.6,pick([0xffd23a,0xff8a2a]),{grow:.4});if(chance(.3))smoke(p[0],terr(L.x,L.z)+1.6,p[1],0x9a96a0,.3)}}
{const b=drawExtras;drawExtras=function(){b();drawMundo();if(HOOK.evDraw)HOOK.evDraw()}}
// ───────── descobertas
let sgT2=0;function stepMundo(dt){sgT2-=dt;if(sgT2>0||INN.on||JAIL.on||CINE.on)return;sgT2=.5;for(const s of SEG)if(!visto(s.id)&&hyp(s.x-VIEW.x,s.z-VIEW.z)<s.r){X.seg.push(s.id);store();const e=$('desc');e.innerHTML='';const a=document.createElement('small'),h=document.createElement('b'),c=document.createElement('span');a.textContent='Lugar descoberto '+X.seg.length+' de '+SEG.length;h.textContent=s.n;c.textContent=s.d;e.append(a,h,c);e.className='';void e.offsetWidth;e.className='on';HOOK.sfx('win',[VIEW.x,0,VIEW.z],1);HOOK.money(150,'Descoberta');if(X.seg.length===SEG.length)after(()=>HOOK.money(5000,'Explorador da ilha'),4000)}}
{const b=stepExtras;stepExtras=function(dt){b(dt);stepMundo(dt)}}
// gente que mora na mata
{const b=chunkLife;chunkLife=function(c){b(c);for(const[L,f]of[[LUG.camp,L=>{const n=tod>19||tod<6;const p=L.W(-2.8,3.4),q=L.W(2.8,3.6),r=L.W(0,4.6),y=terr(L.x,L.z);actPed(c,p[0],p[1],L.yaw+1.2,'viola',{item:'violao',act:{f:['Essa eu fiz para uma pedra','Conhece o Pico do Gavião? Sobe a trilha']}});actPed(c,q[0],q[1],L.yaw-1.2,'fala',{act:{f:['Ouvi barulho lá no casarão','Tem uma gruta atrás da cachoeira, juro']}});if(n)actPed(c,r[0],r[1],L.yaw+PI,'danca')}],[LUG.ermitao,L=>{const p=L.W(-4,5.8);const e=actPed(c,p[0],p[1],L.yaw+1,'psiu',{look:{...mkLook(),hair:0xe8e4dc,shirt:0x6a5a48,head:'headB'},act:{f:['Vim fugir de grupo de família no zap','O sino toca quando quer','Eu vi o Barão chorar por causa de baralho']}});if(e)e.tn='idoso'}],[LUG.sino,L=>{if(tod>6&&tod<19){const p=L.W(3,2);actPed(c,p[0],p[1],0,'foto',{fone:1,act:{f:['Que vista!','Sem sinal nenhum aqui. Paraíso']}})}}],[LUG.pico,L=>{if(tod>6&&tod<19){const p=L.W(-2,-2.6);actPed(c,p[0],p[1],PI,'foto',{fone:1,act:{f:['Dá para ver minha casa daqui!','Subi e agora? Quem me desce?']}})}}]])if(L&&chunkAt(L.x,L.z)===c)f(L)}}
// mapa: interrogação vira nome
{const b=drawBig;drawBig=function(){b();const s=bm.s,o=bm.ox,q=bm.oy,H=bm.height;for(const g of SEG){const v=visto(g.id),x=o+g.x*s,y=q+g.z*s,r=max(11,H/46);bx2.beginPath();bx2.arc(x,y,r,0,TAU);bx2.fillStyle=v?'#7a4ac0':'#fff8e6';bx2.fill();bx2.lineWidth=3;bx2.strokeStyle='#2a1d33';bx2.stroke();bx2.fillStyle=v?'#fff8e6':'#7a4ac0';bx2.font='700 '+floor(r*1.5)+'px "Pixelify Sans",monospace';bx2.textAlign='center';bx2.fillText(v?'✓':'?',x,y+r*.55)}if(HOOK.mapa)HOOK.mapa((x,z)=>[o+x*s,q+z*s],bx2,H)}}
