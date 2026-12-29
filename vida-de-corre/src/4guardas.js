// ===== GUARDAS DO PRESIDIO: correm para a briga, separam e aumentam a pena de quem pegarem =====
const GD_F=['ACABOU! Mão na cabeça!','Separa! Separa!','Todo mundo no chão!','De novo vocês dois?!'];
const brigP=()=>{const t=P.tg_;return!!(PRI&&!P.down&&(PRI.lu||T-(PRI.bri||-99)<4||T-(P.cbT||-99)<3&&t&&t.det&&hypot(t.x-P.x,t.z-P.z)<4))};
const soltaG=p=>{p.st='gvolta';p.ps=undefined;p.sk=0;p.gal=null};
function guardasU(dt){const R=PRI;if(R.reb||P.down)return;const L=PEDS.filter(p=>p.det&&p.st=='mao'&&!p.del),eu=brigP();if(eu)R.fuiEu=T;
 const G=PEDS.filter(p=>p.pat&&!p.yy&&!p.del&&(p.st=='lug'||p.st=='gsep'||p.st=='gvolta'));
 if(!L.length&&!(T-(R.fuiEu||-99)<9)){R.gt=0;R.ag=0;for(const g of G)if(g.st=='gsep')soltaG(g);return}
 R.gt=(R.gt||0)+dt;const c=L.length?L[0]:P,m=G.filter(p=>p.st=='gsep').length;
 // demora um pouco para perceber: menos se for no meio do patio
 if(R.gt>(R.lu?9:2.2)&&m<3&&tick%12==0){const g=G.filter(p=>p.st!='gsep').sort((a,b)=>hypot(a.x-c.x,a.z-c.z)-hypot(b.x-c.x,b.z-c.z))[0];if(g&&hypot(g.x-c.x,g.z-c.z)<75){if(g.st=='lug'){g.g0=[g.x,g.z];g.ga=g.a}g.st='gsep';g.gal=null;g.ps=undefined;g.sk=0;if(!m){sfx('juiz',g.x,g.z);later(.35,()=>sfx('juiz',g.x,g.z));fala(g,pick(GD_F),2.4);if(eu)toast('O guarda apitou! Pare de brigar e saia de perto, ou a pena aumenta.',3)}}}
 if(R.ag>0&&!G.some(g=>g.st=='gsep'&&hypot(g.x-P.x,g.z-P.z)<1.9)){R.ag=max(0,R.ag-dt*1.5);if(!R.ag)act=null}}
XS.gsep=(p,dt)=>{const R=PRI;if(!R||R.reb||P.down){soltaG(p);return}p.sk+=dt;let g=p.gal;const eu=T-(R.fuiEu||-99)<9;
 if(!g||g!==P&&(g.del||g.st!='mao')||g===P&&!eu){g=null;let b=99;for(const q of PEDS)if(q.det&&q.st=='mao'){const n=PEDS.some(o=>o!==p&&o.st=='gsep'&&o.gal===q)?6:0,d=hypot(q.x-p.x,q.z-p.z)+n;if(d<b){b=d;g=q}}if(eu){const n=PEDS.some(o=>o!==p&&o.st=='gsep'&&o.gal===P)?5:-2,d=hypot(P.x-p.x,P.z-p.z)+n;if(d<b){b=d;g=P}}p.gal=g}
 if(!g||p.sk>30){soltaG(p);return}const d=hypot(g.x-p.x,g.z-p.z);if(d>1.35){p.ps=undefined;if(p.hit)p.nav=T+2;go(p,g.x,g.z,g===P?5.7:6.2,dt);return}
 if(p.solT>T){p.v=0;p.ps=25;return}p.v=0;p.ps=2;p.pv=1;p.a=atan2(g.z-p.z,g.x-p.x);
 if(g===P){R.ag=(R.ag||0)+dt;P.seg=T+.12;act={n:'O GUARDA TE AGARROU: ROLE PARA ESCAPAR!',q:R.ag/1.4};if(tick%14==0)sfx('hit',P.x,P.z,.3);if(R.ag>1.4)pegoG(p);return}
 // imobiliza o preso
 sfx('baque',g.x,g.z);const o=g.tm_;g.st='gchao';g.foe=0;g.ps=undefined;g.t=rr(5,8);g.gd=0;g.gt_=0;g.hp=max(g.hp,30);if(o&&o!==P&&o.st=='mao'){o.hesT=T+1}fala(p,pick(GD_F),2);p.gal=null;for(const q of PEDS)if(q.st=='torce')q.t=min(q.t,rr(.4,2))};
// de joelhos, mao na cabeca, depois volta para o lugar
XS.gchao=(p,dt)=>{p.v=0;p.ps=9;if(!PRI){p.st='walk';p.ps=undefined;return}if(p.t<0){p.st=p.g0?'gvolta':'lug';p.ps=p.p0;p.inj=0;p.foe=0;p.sk=0;if(random()<.5)fala(p,pick(['Foi ele que começou!','Uma semana sem sobremesa...','Tá bom, seu guarda.']),2)}};
XS.gvolta=(p,dt)=>{p.sk+=dt;if(!PRI){p.st='walk';p.ps=undefined;p.c=null;return}if(!p.g0||p.sk>25||go(p,p.g0[0],p.g0[1],2.2,dt)<.7){p.st='lug';p.ps=p.p0;if(p.ga!==undefined)p.a=p.ga}};
function pegoG(g){const R=PRI,lu=R.lu;R.ag=0;R.fuiEu=R.bri=-99;P.cbT=-99;act=null;R.pg=(R.pg||0)+1;SV.stat.cbr=(SV.stat.cbr||0)+1;const n=[18,32,50][min(2,R.pg-1)];if(lu){lu.q.keep=0;lu.q.st='gchao';lu.q.t=6;lu.q.foe=0;lu.q.det=1;R.lu=null}for(const p of PEDS){if(p.det&&p.st=='mao'){p.st='gchao';p.t=rr(5,8);p.foe=0}if(p.st=='gsep')soltaG(p);if(p.st=='torce')p.t=0}
 moral(1);fala(g,pick(['Te peguei! Vai pensar na cela.','Brigando? Mais um tempo aqui dentro!']),2.4);sfx('juiz');fade(()=>{if(!PRI)return;const c=pw(-31.9,-18);P.x=c[0];P.z=c[1];P.a=PRI.a+PI/2;P.hp=max(P.hp,45);PRI.br=max(PRI.br,35);castigo(n,R.pg>2?'Terceira briga: castigo pesado!':'Pego brigando!')})}
