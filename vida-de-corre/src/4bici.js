// ===== BICICLETA DE VERDADE: da para pedalar, cair e largar no chao =====
MT.bici={...CT.moto,nm:'Bicicleta',v:14,ac:7,m:.13,L:.95,W:.3,H:1};
const bici9=(x,z,a,o={})=>mkCar('moto',x,z,a,{vr:'bici',col:pick([0xd8352a,0x2a78c8,0x2a9a5a,0xf2a21a,0x18181c,0xe8609a]),...o});
function biciV(c,y){const C=cos(c.a),S=sin(c.a),pr=c===P.car;if(pr||c.drv){const h=y+(c.hop||0)+(c.sh||0);HID=pr?P:c;put(pr?'h_'+HM():'p'+[0,2,5,12][c.id%4],c.x,h,c.z,c.a,clamp(-(c.st||0)*.2,-.3,.3),0,0,1.15,pr?LK[SV.fit][0]:SHIRT[c.id%11],pr?LK[SV.fit][1]:0x2a2c34,pr?0xa8693f:SKIN[c.id%5],0x1a1210,c.pd||0,0,33,0);HID=null}}
function biciU(dt){for(const c of CARS)if(c.vr=='bici')c.pd=(c.pd||0)+max(0,c.f||0)*dt*1.5;
 // ciclista derrubado: a bicicleta cai de lado e fica no chao
 for(const p of PEDS)if(p.bic&&(p.st=='down'||p.st=='flee'&&p.bic==1&&random()<dt)){p.bic=0;const b=bici9(p.x,p.z,p.a,{mode:'free',col:p.c1,rm:T+120});b.vx=(p.vx||0)*.7;b.vz=(p.vz||0)*.7;b.ls=2;b.ok9=1;cai(b,8);b.rm=T+120}
 if(tick%90==0&&!IN&&!PRI)for(const l of LUGS())if(['praca','q_parque','q_clube','q_bosque','escola'].includes(l.k)&&!l.bk9&&hypot(l.x-P.x,l.z-P.z)<120&&hypot(l.x-P.x,l.z-P.z)>30&&CARS.length<90){l.bk9=1;for(let k=0;k<3;k++){const w=lw(l,-9+k*.9,(l.Z||18)*.55);bici9(w[0],w[1],l.a+PI/2,{mode:'park'})}}}
