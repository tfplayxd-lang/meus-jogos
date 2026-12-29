// ===== MOTOS, SUSPENSAO, BURACO, LOMBADA E CAPOTAMENTO =====
const mt_=(nm,v,ac,m,L=1.05)=>({...CT.moto,nm,v,ac,m,L}),MT={scooter:mt_('Vespinha 125',29,11,.35),chopper:mt_('Asa Negra 1200',46,16,.55),esport:mt_('Falcão 600 RR',66,27,.4,1.1),naked:mt_('Trovão 300',54,22,.4),trilha:mt_('Canela 250',45,20,.36,1.1),mini:mt_('Pulguinha 50',22,9,.28,.8)};
function motoT(c,vr){if(vr!==undefined)c.vr=vr;c.t=MT[c.vr]||CT.moto}
function sorteiaM(c){const d=zone&&zone[1],pob=['favela','rural'].includes(zone[0]),L=pob?['','','trilha','trilha','scooter','mini','naked']:['','','scooter','esport','esport','naked','naked','trilha','chopper'];motoT(c,pick(L))}
// limite de curva de cada carro alto: passou disso, ele levanta as rodas
const TIP={perua:32,van:34,bus:15.5,bau:15,lixo:19,bomb:22,camx:20,guincho:27,cforte:36,lanches:28,marmitao:41,mandacaru:45,monstro:42,resg:42},GIRO={bus:1.25,bau:1.25,lixo:1.55,bomb:1.7,camx:1.6,limo:1.9,guincho:2,blin:2,perua:2.6};
function guia(c,m,dt){c.hb=c.k=='moto'?0:I.hb;let th=0,st=0;const f=c.f||0;
 if(I.kb){th=I.th;st=I.sr}
 else if(SV.vol){st=clamp(I.x*1.15,-1,1);st=sign(st)*Math.pow(abs(st),1.4);th=I.gas?1:0}
 else if(m>.16){const w=atan2(I.z,I.x),d=angd(c.a+(c.yr||0)*.11,w);
  if(abs(d)>(c.rev?1.75:2.3)&&f<4.5){c.rev=1;th=-m;st=f<-.4?clamp(-angd(c.a+PI,w)*1.9,-1,1):0}
  else{c.rev=0;st=clamp(d*2,-1,1);th=max(m,.35);if(abs(d)>1&&f>13)th=-.3;else if(abs(d)>.6&&f>19)th=.15}}
 else c.rev=0;
 if(I.brk){th=f>1?-1:-.75;if(!I.kb&&!SV.vol&&m>.2&&f<1)st=clamp(-angd(c.a+PI,atan2(I.z,I.x))*2,-1,1)}
 // o volante gira aos poucos e volta mais rapido
 c.st+=(st-c.st)*min(1,dt*(abs(st)<abs(c.st)?15:10));c.thr+=clamp(th-c.thr,-dt*9,dt*6);if(!th&&abs(c.thr)<.05)c.thr=0;c.brk=th<0;
 if(c.k=='moto')empina(c,dt)}
function empina(c,dt){const on=I.hb&&(c.f||0)>5&&!c.tomb;c.wh=lerp(c.wh||0,on?.62:0,min(1,dt*(on?4:7)));if(on){c.ept=(c.ept||0)+dt;c.thr=1;c.st*=.5;if(c.ept>3.6){c.ept=0;c.wh=0;toast('Empinou demais!',1.6);cai(c,9)}}else{if(c.ept>1.4){const v=round(c.ept*12);pay(v);toast('Empinada de '+c.ept.toFixed(1)+' s!',1.6)}c.ept=0}}
function lombV(c){const r=irreg(c.nA,c.b);if(!r)return 99;let v=r.t?9.5:99;if(r.l.length){const L=r.L;for(const s0 of r.l){const d=(c.nA<c.b?s0:L-s0)-c.s;if(d>-3.5&&d<20)v=min(v,4.2+max(0,d-2)*.62)}}return v}
function tranco(c,fo,ld,g){const eu=c==P.car,v=abs(c.f||0);c.sv=(c.sv||0)-fo*2.3;c.pv=(c.pv||0)+g*fo*.75;c.rv_=(c.rv_||0)+ld*fo*1.5;if(hypot(c.x-P.x,c.z-P.z)<45)sfx('baque',c.x,c.z,.09);if(eu){shake=max(shake,min(.55,fo*.2));if(v>20)c.hp-=fo*.7}}
function capU(dt){const c=P.car,m=c&&c.k=='moto'&&!c.tomb;if(!m){P.ct=0;if(P.cap){P.cs=(P.cs||0)+dt;if(c||P.cs>1.6&&!P.qd&&!P.down)P.cap=P.cs=0}return}P.cs=0;if(P.cap)return;const v=hypot(c.vx,c.vz),anda=I.gas||I.th||hypot(I.x||0,I.z||0)>.25;if(v<.8&&!anda){P.ct=(P.ct||0)+dt;if(P.ct>=3&&P.ct-dt<3)sfx('ui');if(P.ct>4.35){P.cap=1;P.ct=0;sfx('door');toast('Capacete colocado. Se cair, machuca bem menos.',2.2)}}else P.ct=0;if(v>7&&!(capU.t>T)&&tick%30==0&&PEDS.some(p=>p.cop&&p.st!='down'&&hypot(p.x-P.x,p.z-P.z)<20)){capU.t=T+90;pay(-40);toast('Multa: andando de moto sem capacete, R$ 40.',2.6)}}
function susp(dt){capU(dt);for(const c of CARS){if(c.t.boat||c.t.heli||c.tomb||c.rolT||abs(c.x-P.x)>70||abs(c.z-P.z)>70)continue;const f=c.f||0,v=abs(f);if(c.mode=='park'&&!c.sh&&!c.sr)continue;const C=cos(c.a),S=sin(c.a),pe=1/sqrt(c.t.m);
  if(v>1.5&&!(c.hop>.1)){if((tick+c.id)%6==0||c.ie===undefined)c.ie=nearE(c.x,c.z);const e=c.ie;if(e&&e.d<HW[e.ty&3]+1&&!(e.ty&4)){const r=irreg(e.a,e.b);if(r){const u=(c.x-NX[e.a])*e.ux+(c.z-NZ[e.a])*e.uz,w=-(c.x-NX[e.a])*e.uz+(c.z-NZ[e.a])*e.ux-crL(e.a,e.b,u)[0],al=C*e.dx+S*e.dz,la=-C*e.dz+S*e.dx;
    for(const g of[1,-1]){const q=g*c.t.L*.66,U=u+al*q,W=w+la*q;for(const b of r.b)if(abs(U-b[0])<b[2]+.25&&abs(W-b[1])<b[2]+c.t.W&&!(c.bt>T&&c.bu==b[0]+g)){c.bt=T+.5;c.bu=b[0]+g;const ld=clamp((W-b[1])*(al>0?1:-1),-1,1);tranco(c,min(1.5,(.35+v*.055)*b[2])*pe,abs(ld)<.2?0:ld,-g);if(v>17&&c==P.car)c.vx*=.96,c.vz*=.96;if(WX.wet>.3)for(let k=0;k<6;k++)ptc(c.x+C*q,.2,c.z+S*q,rr(-3,3),rr(1,3),rr(-3,3),.5,.16,.3,r.t?0x6a4a2c:0x9ab0c0,1,.8)}
     for(const s0 of r.l){const k='lo'+g,a=U-s0,b=c[k];c[k]=a;if(b!==undefined&&a*b<0&&abs(a-b)<4&&!(c['lt'+g]>T)){c['lt'+g]=T+.6;c.sv=(c.sv||0)+min(2.6,.7+v*.1)*pe;c.pv=(c.pv||0)+g*min(1.5,.4+v*.06);sfx('baque',c.x,c.z,.05);if(v>11&&g>0){c.hv=max(c.hv||0,min(4.4,v*.17));if(c==P.car){shake=max(shake,.35);c.hp-=v>18?2.5:.5;if(v>16)toast('Voou na lombada!',1.2)}}}}}
    if(r.t&&v>3){c.sv=(c.sv||0)+rr(-1,1)*min(1,v/14)*13*dt*pe;c.rv_=(c.rv_||0)+rr(-1,1)*min(1,v/14)*7*dt}}}}
  // mola e amortecedor
  const h=c.sh||0,yr=c.ya!==undefined?angd(c.ya,c.a)/dt:0;c.ya=c.a;c.ym=lerp(c.ym||0,clamp(yr*f,-60,60),.2);c.sv=(c.sv||0)+(-h*150-(c.sv||0)*9.5)*dt;c.sh=clamp(h+c.sv*dt,-.16,.3);
  const al=c.k=='moto'?0:clamp(c.ym*.0026*c.t.H,-.14,.14),tip=c==P.car&&TIP[c.k]?(c.tp||0)*.55*sign(c.ym):0,k=(al+tip-(c.sr||0));c.rv_=(c.rv_||0)+(k*110-(c.rv_||0)*9)*dt;c.sr=clamp((c.sr||0)+c.rv_*dt,-.5,.5);if(c.mode=='park'&&abs(c.sh)+abs(c.sr)+abs(c.sv)<.004)c.sh=c.sr=c.sv=0;
  if(c==P.car&&TIP[c.k]){const l=TIP[c.k]*(piso(c)==1?.92:1);c.tp=abs(c.ym)>l&&v>12?min(1,(c.tp||0)+dt*1.7*(abs(c.ym)/l)):max(0,(c.tp||0)-dt*2.2);if(c.tp>.35&&T>(susp.av||0)){susp.av=T+4;sfx('pneu',c.x,c.z);toast('Alivia! '+c.t.nm+' está levantando as rodas!',1.6)}if(c.tp>=.95){c.tp=0;capota(c)}}}}
function capota(c){const s=sign(c.ym)||1;c.rolT=s*PI*(random()<.6?1:2);c.sr=0;c.hv=4;c.wz=-s*.8;c.hp=min(c.hp,rr(34,60));sfx('crash',c.x,c.z);sfx('vidro',c.x,c.z);shake=1;SLW=.6;pecas(c,14,c.x,c.z);scare(c.x,c.z,24,0);later(1.5,()=>{if(c.del)return;const v=abs(c.rolT)>4;c.vx*=.3;c.vz*=.3;if(v){c.rolT=0;c.rol=0;toast('Deu uma volta inteira e caiu de roda!',2.4)}else if(P.car==c){leave(1);hurt(16);c.mode='free';c.rm=T+90;toast('CAPOTOU! Carro alto não faz curva correndo.',2.8)}})}
Object.assign(FX,{baque:(t,v)=>{nz(t,'lowpass',260,70,.13,1.1*v);tn(t,'sine',90,45,.1,.5*v)},ronco:(t,v)=>{tn(t,'sawtooth',150,420,.5,.16*v);tn(t+.5,'sawtooth',420,190,.7,.16*v)}});
SITU.rasante=s=>{const e=spawnEdge(VIS()+6,VIS()+70);if(!e||e.s<30)return 1;const n=3+(random()*3|0);for(let k=0;k<n;k++){const q=onEdge(e.a_,e.b_,max(6,e.s-k*6),lane(e.a_,e.b_,0)+(k%2?1.5:-.5)),c=mkCar('moto',q[0],q[1],e.a,{mode:'race',rv:27,drv:1,vr:'esport',vf:1.95,col:pick([0xd8352a,0x2f6ad8,0x4ad83a,0xf4f4f0,0x18181c,0xf0861a]),ln:0,ras:1,emp_:k%2==0});setRail(c,e.a_,e.b_,max(6,e.s-k*6));c.vx=cos(c.a)*24;c.vz=sin(c.a)*24}toast('Ouve esse ronco! Motos de corrida vindo aí!',2.2)};
function rasantes(dt){for(const c of CARS)if(c.ras){if(c==P.car||!c.drv){c.ras=0;c.wh=0;continue}const o=c.emp_&&(T*.45+c.id)%2<1&&(c.f||0)>14&&abs(c.st||0)<.2;c.wh=lerp(c.wh||0,o?.55:0,min(1,dt*4));if((tick+c.id*13)%150==0)sfx('ronco',c.x,c.z)}}
