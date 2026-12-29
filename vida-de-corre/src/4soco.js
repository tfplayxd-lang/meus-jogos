// ===== LUTA: jab, direto, gancho, chute, guarda e nocaute =====
const GLP=[{ps:22,d:.26,dm:8,r:1.75},{ps:2,d:.3,dm:10,r:1.8},{ps:26,d:.36,dm:13,r:1.7,k:1},{ps:23,d:.44,dm:15,r:2.1,k:2}],TACO=[{ps:2,d:.42,dm:24,r:2.4,k:2}];
function leva(q,g,a,src){const eu=src===P,b=q===P;if(eu&&(LUT.esq>T||q.abr>T)){g={...g,dm:g.dm*1.8};q.abr=0;LUT.esq=0;q.gd=0;shake=max(shake,.25)}if(b){if(P.inv||P.down||P.qd)return;hurt(g.dm*.42);P.stun=T+.24;P.x+=cos(a)*.25;P.z+=sin(a)*.25;sfx('hit',P.x,P.z);if(g.k==2&&random()<.3)P.qd={t:.9,vx:cos(a)*4,vz:sin(a)*4,h:2.4,y:.2};return}
 if(q.st=='down'||q.menor)return;const bl=q.st=='mao'&&q.gd>T;for(let i=0;i<(bl?2:6);i++)ptc(q.x-cos(a)*.3,rr(1.5,2),q.z-sin(a)*.3,rr(-2.4,2.4),rr(0,2.6),rr(-2.4,2.4),.25,rr(.05,.1),0,bl?0xd8d8d8:0xfff0c0,0,1);sfx('hit',q.x,q.z);if(bl){q.x+=cos(a)*.15;q.z+=sin(a)*.15;return}
 q.lie=0;q.yy=0;const dm=g.dm+(eu?(SV.fo||0)*2.4:0);q.hp-=dm;q.stun=T+(g.k?.42:.3);q.x+=cos(a)*(g.k?.45:.22);q.z+=sin(a)*(g.k?.45:.22);if(random()<.4)blood(q,3,.12);q.lv=(q.lv||0)+1;
 if(eu){byP=1;if(q.gang>=0&&!q.ang)provoke(q.gang)}
 if(q.hp<=2||g.k==2&&random()<.55||q.lv>=5){q.lv=0;const v=q.st;if(q.hp<=2)q.hp=random()<.75?6:0;knock(q,cos(a)*(g.k==2?6:3.6),sin(a)*(g.k==2?6:3.6),1);q.voa=g.k==2?2.6:1.2;q.yy=.1;if(v=='mao')q.volta=q.nq<1||q.nq===undefined?1:0;q.nq=(q.nq||0)+1;if(eu&&!q.foe&&!q.duel)crime(q.cop||q.pat?2.4:.7,q.x,q.z)}
 else if(q.st!='mao'&&!q.cop&&!(q.gun)&&q.st!='rende'&&q.st!='guarda'&&!q.duel){const br=q.gang!==undefined||q.foe||random()<(q.m=='goon'||q.m=='sold'?.9:.42);if(q.pat&&eu){crime(1.8,q.x,q.z,1)}else if(br&&!q.keep||q.det||q.st=='briga')briga2(q,src);else if(!q.keep){q.ps=undefined;q.st='flee';q.t=8;q.fx=src.x;q.fz=src.z;q.lug=null;if(random()<.5&&eu){q.vai=1;q.lg={n:.9,x:src.x,z:src.z,eu:1}}}if(eu&&!q.foe)crime(.4,q.x,q.z)}
 byP=0}
function briga2(p,tg,t=22){p.st='mao';p.tm_=tg;p.t=t;p.ps=undefined;p.lie=0;p.gun=0;p.nq=p.nq||0;p.lv=0;if(tg===P)p.foe=1;p.cd=rr(.4,1)}
XS.mao=(p,dt)=>{const g=p.tm_,b=g===P,mor=!g||g.del||(b?P.down||P.car||PRI&&!p.det:g.st=='down'||g.st=='maca');const d=g?hypot(g.x-p.x,g.z-p.z):99;
 if(mor||p.t<0||d>28){p.gps=0;if(g&&!g.del&&g.st=='down'&&d<4&&p.t>0&&!p.zo){p.zo=T+1.6;fala(p,pick(['E aí, vai levantar?','Isso que dá!','Quem mandou?','Fica no chão!']),1.6)}if(p.zo>T){p.v=0;p.ps=9;return}p.zo=0;p.foe=p.cg?1:0;p.st=p.det?'lug':'walk';p.ps=p.det?p.p0:undefined;p.c=null;return}
 if(p.hp<9&&random()<dt*.5&&!p.det){p.st='flee';p.t=8;p.fx=g.x;p.fz=g.z;p.foe=0;p.ps=undefined;p.man=1;fala(p,pick(['Chega, chega!','Já deu pra mim!']),1.5);return}
 p.a+=angd(p.a,atan2(g.z-p.z,g.x-p.x))*min(1,dt*10);
 if(p.gt_>T){const w=1-(p.gt_-T)/p.gg.d;p.ps=p.gg.ps;p.pv=sin(min(1,w)*PI);p.v=0;if(w>.42&&!p.ap){p.ap=1;if(d<p.gg.r)leva(g,p.gg,p.a,p)}return}
 p.cd-=dt;const atk=b?P.atk>0:g.gt_>T;if(atk&&d<2.4&&!(p.gd>T)&&random()<dt*(5+IAc('gd')*5))p.gd=T+rr(.3,.7);
 if(p.gd>T){p.v=0;p.ps=24;return}
 if(d>1.55){p.ps=d>5?undefined:24;go(p,g.x,g.z,d>4?5.2:2.9,dt);if(d<=4)p.ps=24;return}
 if(p.abr>T){p.v=0;p.ps=25;return}if(p.pre>T){p.v=0;p.ps=24;p.a=atan2(g.z-p.z,g.x-p.x)}if(p.cd<0){if(b&&!vezG(p)){if(p.pre>T)return}else{p.cb=((p.cb||0)+1)%4;const k=p.cb;p.gg=GLP[k];p.gt_=T+p.gg.d;p.ap=0;p.cd=k==3?rr(.8,1.6):rr(.32,.6);return}}
 const s=sin(T*.8+p.id)>0?1:-1;go(p,p.x-(g.z-p.z)*s,p.z+(g.x-p.x)*s,1.5,dt);p.a=atan2(g.z-p.z,g.x-p.x);p.ps=24};
function socoP(){const w=P.w,L=w?TACO:GLP;let b=null,bd=2.7;for(const p of PEDS)if(p.st!='down'&&p.st!='follow'&&p.st!='maca'&&!p.menor&&!p.inn==!IN){const d=hypot(p.x-P.x,p.z-P.z),q=abs(angd(P.a,atan2(p.z-P.z,p.x-P.x)));if(d*(1+q*.3)<bd){bd=d*(1+q*.3);b=p}}
 if(EVJ&&EVJ.q){golpe(EVJ.q);return}P.cb=T-(P.cbT||-9)<1.05?((P.cb||0)+1)%L.length:0;P.cbT=T;const g=L[P.cb];P.gg=g;P.atk=g.d;P.cd=g.d+(g.k==2?.18:.04);P.ap=0;if(b){P.a=atan2(b.z-P.z,b.x-P.x);const d=hypot(b.x-P.x,b.z-P.z);if(d>1.3&&d<2.7){P.x+=cos(P.a)*min(.7,d-1.2);P.z+=sin(P.a)*min(.7,d-1.2)}P.tg_=b}else{P.tg_=null;if(w)for(const c of CARS){const d=hypot(c.x-P.x,c.z-P.z);if(d<c.t.L+1.4){c.hp-=7;c.lh=T;sfx('crash',c.x,c.z);fagulha(P.x+cos(P.a),1,P.z+sin(P.a),0,0,8);if(!c.vd){c.vd=1;sfx('vidro',c.x,c.z)}if(c.mode=='park'||c.drv)crime(.5,c.x,c.z);break}}}}
function socoU(){const g=P.gg;if(!g||P.atk<=0||P.ap||AMI(P.w))return;if(1-P.atk/g.d>.42){P.ap=1;const b=P.tg_;if(b&&!b.del&&hypot(b.x-P.x,b.z-P.z)<g.r+.5){leva(b,g,P.a,P);shake=max(shake,g.k?.2:.1);if(g.k==2&&!calm&&b.st=='down')SLW=max(SLW,.18);scare(b.x,b.z,12,0)}}}
XS.briga=(p,dt)=>{briga2(p,p.vit,30)};XS.encara2=(p,dt)=>{briga2(p,P,14)};XS.encara=(p,dt)=>{briga2(p,P,14)};
