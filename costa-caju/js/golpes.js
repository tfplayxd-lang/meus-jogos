'use strict';
// ───────── derrubar gente da moto
const montado=v=>v.kind==='bike'&&!v.dead&&!v.burnt&&(v.ai||v.rider)&&v!==pl.car&&!(RAC.on&&RAC.riv.some(r=>r.v===v));
function derrubaMoto(v,f,m,by){const s=seatPos(v),k=1+(m.f||2)*.25,emp=(q,o=0)=>{ragdoll(q,[v.v[0]*.75+f[0]*3.2*k+rr(-.6,.6),2.6+(m.up||0)*.35,v.v[2]*.75+f[1]*3.2*k+rr(-.6,.6)],m.dmg*.7+abs(v.sp)*.9);q.ko=max(q.ko||0,1.1)};
 HOOK.sfx('hit',[s[0],1,s[2]],1);HOOK.sfx('metal',v.p,.6);shake=max(shake,.24);const cai=()=>{v.on=false;v.ai=null;v.rider=v.garupa=null;v.lean=0;v.caida=true;v.ctl={t:0,b:0,h:0,s:0,p:0};v.v[0]=v.v[0]*.7+f[0]*1.5;v.v[2]=v.v[2]*.7+f[1]*1.5;v.sleep=0};
 const fu=FUGA.find(q=>q.v===v&&!q.fim);if(fu){v.hp=min(v.hp,33);after(120,()=>{cai();for(const p of PEDS)if(p.crim&&p.st==='role'&&hyp(p.x-v.p[0],p.z-v.p[2])<3.2)emp(p)});if(by===pl)HOOK.toast('Derrubou os fugitivos!','win');return}
 const g=GANG.l.find(q=>q.on&&q.v===v),bo=BONDE.some(q=>q.v===v),gp=v.garupa,look=v.rider||v.look||mkLook();let q;
 if(bo||v.rider&&!g&&!v.ai&&!v.entr){q=mkBan(s[0],s[2],{look,crim:true,wpn:chance(.5)?'w_pist':null});if(gp){const r=mkBan(s[0]-sin(v.yaw)*.6,s[2]-cos(v.yaw)*.6,{look:gp,crim:true,wpn:v.gw||null});emp(r)}}
 else{const ifo=v.k==='ifood';q=mkPed(s[0],s[2],{look,gang:ifo||undefined,brv:ifo?1:rr(.2,.9)});v.drv0=q}
 q.yaw=v.yaw;cai();emp(q);if(g){g.on=false;g.p=q;q.keep=true;q.hp=min(q.hp,62)}q.foe=by;if(by===pl){q.memP=T;HOOK.crime('soco',s[0],s[2],q);scare2(q,pl);if(q.gang)gangCall(q);if(chance(.6))after(900,()=>PEDS.includes(q)&&q.st!=='dead'&&say(q,pick(['Minha moto!','Tá maluco?!','Eu tava só passando!','Ai, meu cóccix!'])))}}
// quem apanha em cima da moto também cai
function tomba(f,m){const v=pl.car;if(!v||pl.st!=='drive'||v.kind!=='bike'||pl.inv>0)return false;const sp=v.sp,a=[v.v[0],v.v[2]];throwRider(v,2);if(pl.st==='rag'){pl.v[0]=a[0]*.7+f[0]*3.4;pl.v[2]=a[1]*.7+f[1]*3.4;pl.v[1]=3}HOOK.hurt(m.dmg*.4);HOOK.sfx('hit',[pl.x,1,pl.z],1);HOOK.toast('Te derrubaram da moto!','lose');return true}
const noAlvo=(a,x,z,r)=>{const dx=x-a.x,dz=z-a.z,d=hyp(dx,dz);return d<r&&(d<.5||(dx*sin(a.yaw)+dz*cos(a.yaw))/d>.3)};
{const b=atkHit;atkHit=function(a,k,foe){const n=b(a,k,foe);if(n||k==='pisao')return n;const m=MV[k],f=[sin(a.yaw),cos(a.yaw)];
 if(a===pl){for(const v of V){if(!montado(v)||abs(v.p[1]-pl.y)>2)continue;const s=seatPos(v);if(noAlvo(pl,s[0],s[2],m.r+.75)){derrubaMoto(v,f,m,pl);return 1}}}
 else if(!foe&&pl.st==='drive'&&noAlvo(a,pl.x,pl.z,m.r+.6)&&tomba(f,m))return 1;return n}}
// mira o golpe em quem vem de moto
{const b=doMove;doMove=function(k){if(!pl.act&&!(pl.stun>0)&&!PEDS.some(p=>p.st!=='dead'&&hyp(p.x-pl.x,p.z-pl.z)<1.8)){const vo=k==='voadora',ld=vo?.24:.14;let bd=vo?4.8:3.6,t=null;for(const v of V){if(!montado(v))continue;const s=seatPos(v),x=s[0]+v.v[0]*ld,z=s[2]+v.v[2]*ld,d=hyp(x-pl.x,z-pl.z);if(d<bd&&abs(angDiff(pl.yaw,atan2(x-pl.x,z-pl.z)))<1.7){bd=d;t=[x,z]}}if(t)pl.yaw=atan2(t[0]-pl.x,t[1]-pl.z)}b(k)}}
// ───────── a polícia te arranca do carro
const PUX={p:null,v:null,sd:1,f:0,t:0,tt:0,cd:0,liv:0};
const puxOk=v=>v&&pl.st==='drive'&&(v.kind==='car'||v.kind==='bike')&&v.k!=='tanque'&&!pl.busted&&!pl.dead&&W.st>0&&!INN.on&&!JAIL.on;
HOOK.semPrender=()=>puxOk(pl.car)&&!(PUX.liv>T);
function puxFim(){const v=PUX.v,n=v&&dn(v,PUX.sd);if(PUX.f===1&&v&&pl.car===v&&v.pt[n])v.pt[n].t=0;if(PUX.p)PUX.p.alvV=null;PUX.p=null;PUX.v=null;PUX.f=0}
{const b=copAI;copAI=function(p,dt){if(PUX.p!==p)return b(p,dt);const v=PUX.v,sd=PUX.sd,D=doorPos(v,sd);p.near=false;p.aim=0;W.seen=true;
 if(PUX.f===0){const e=hyp(D[0]-p.x,D[2]-p.z);p.alvV=v;if(e<.5){PUX.f=1;PUX.t=0;if(hasD(v,sd)){v.pt[dn(v,sd)].t=1;HOOK.sfx('door',v.p,.9)}say(p,pick(['Desce do carro!','Sai daí, agora!','Perdeu, desce!']));HOOK.toast('Estão te puxando! Acelere','lose');return[0,0,0,atan2(v.p[0]-p.x,v.p[2]-p.z)]}const g=rodeia(p,v,D),dx=g[0]-p.x,dz=g[2]-p.z,d=hyp(dx,dz)||1;return[dx/d,dz/d,e<1.2?2.6:5.8,null]}
 p.near=true;return[0,0,0,atan2(v.p[0]-p.x,v.p[2]-p.z)]}}
function stepPuxa(dt){PUX.cd-=dt;const v=pl.car;if(!PUX.p){if(PUX.cd>0||!puxOk(v)||abs(v.sp)>2.2)return;PUX.cd=.3;let bd=15,p=null;for(const q of PEDS){if(q.role!=='cop'||q.st!=='role'||q.stun>0||q.busy||q.u&&(q.u.tg||q.u.back>0)||q.tg||!q.see)continue;const d=hyp(q.x-pl.x,q.z-pl.z);if(d<bd){bd=d;p=q}}if(!p)return;
   const c=[1,-1].map(s=>[s,doorPos(v,s)]).filter(([s,D])=>livre(D,v)&&!(v.kind==='car'&&!v.m.nodoor&&!v.m.parts[dn(v,s)])).sort((a,b)=>hyp(a[1][0]-p.x,a[1][2]-p.z)-hyp(b[1][0]-p.x,b[1][2]-p.z));if(!c.length){PUX.liv=T+3;return}Object.assign(PUX,{p,v,sd:c[0][0],f:0,t:0,tt:0});return}
 const p=PUX.p;PUX.t+=dt;PUX.tt+=dt;if(!PEDS.includes(p)||p.st!=='role'||p.stun>0||pl.car!==PUX.v||!puxOk(v)||p.u&&p.u.back>0){puxFim();PUX.cd=.8;return}
 if(PUX.f===0){if(abs(v.sp)>5||hyp(p.x-pl.x,p.z-pl.z)>24){puxFim();PUX.cd=.6}else if(PUX.tt>9){puxFim();PUX.cd=2;PUX.liv=T+3}return}
 const D=doorPos(v,PUX.sd),ox=D[0]-v.p[0],oz=D[2]-v.p[2],l=hyp(ox,oz)||1;
 if(abs(v.sp)>3.2){const q=p;puxFim();PUX.cd=3;ragdoll(q,[v.v[0]*.9+ox/l*1.5,2.6,v.v[2]*.9+oz/l*1.5],8);q.ko=1.2;HOOK.toast('Você escapou das mãos dele!','win');HOOK.crime('policia',pl.x,pl.z,q);return}
 pl.puxado=min(1,PUX.t/.95);if(PUX.t<.95)return;
 const n=dn(v,PUX.sd),bk=v.kind==='bike';v.on=false;v.ctl={t:0,b:1,h:0,s:0,p:0};if(bk)v.caida=true;if(v.pt[n]){v.pt[n].t=1;after(2500,()=>{if(v.pt[n])v.pt[n].t=0})}pl.car=null;pl.st='free';pl.last=v;pl.lastT=T;pl.tgt=null;pl.x=D[0];pl.z=D[2];pl.y=D[1]+.15;pl.vx=pl.vz=0;pl.yaw=atan2(ox,oz);const vz=V.length;ragdoll(pl,[ox/l*2.6,1.7,oz/l*2.6],5);if(pl.st==='rag')pl.w=[oz/l*2.5,0,-ox/l*2.5];HOOK.sfx('thud',[pl.x,1,pl.z],.9);HOOK.toast(bk?'A polícia te derrubou da moto!':'A polícia te arrancou do carro!','lose');W.car=v;p.near=false;PUX.p=null;p.alvV=null;PUX.v=null;PUX.f=0;PUX.cd=4}
{const b=stepPolice;stepPolice=function(dt){stepPuxa(dt);b(dt)}}
