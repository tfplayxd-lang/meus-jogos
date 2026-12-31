'use strict';
// ───────── cérebro dos NPCs: tipos de motorista, de pedestre e de lutador
// DRV e LUT saem do treino (gerações de NPCs competindo entre si no simulador)
const DRV={l0:4,la:.42,vi:.35,cv:4.64,sf:1.6,hd:.25,dc:2.6,br:.306,st:1.9};
const MOT={
 normal:{k:1,pt:1.6,bz:1},
 cauteloso:{k:.84,pt:4,bz:2.2,sf:1.35,hd:1.45,cv:.88,ced:1,am:1.25},
 apressado:{k:1.2,pt:.7,bz:.6,hd:.85,am:.55},
 idoso:{k:.68,pt:7,bz:3,sf:1.5,hd:1.6,cv:.75,ced:1,am:1.5},
 taxista:{k:1.08,pt:.9,bz:.5,am:.75},
 esquentado:{k:1.14,pt:.6,bz:.35,hd:.85,am:.6,bravo:1},
 profissional:{k:.92,pt:2.5,bz:1.6,sf:1.25,hd:1.3,ced:1},
 motoboy:{k:1.22,pt:.4,bz:.6,am:.6,cor:1},
 motoqueiro:{k:1.05,pt:.8,bz:1.2,cor:1},
 ciclista:{k:1,pt:1.6,bz:9,ced:1}};
const mkMot=n=>{const m=MOT[n],o={n,...DRV};for(const k in m)o[k]=o[k]!=null&&DRV[k]!=null?o[k]*m[k]:m[k];return o};
const sorteia=o=>{let s=0;for(const k in o)s+=o[k];let r=rnd()*s;for(const k in o)if((r-=o[k])<0)return k;return Object.keys(o)[0]};
function tipoMot(v){const k=v.k;return mkMot(k==='bici'?'ciclista':k==='ifood'?'motoboy':v.kind==='bike'?sorteia({motoqueiro:3,motoboy:1.2,cauteloso:.8}):k==='taxi'?'taxista':k==='pm'||v.mass>3000||k==='netcar'?'profissional':k==='esporte'?sorteia({apressado:2,esquentado:2,normal:1}):sorteia({normal:4,cauteloso:2,apressado:2,idoso:1.1,esquentado:1.2}))}
{const b=aiHit;aiHit=function(v,o,sp){b(v,o,sp);const a=v.ai;if(a&&a.D.bravo&&sp>3&&!a.mood){a.by=o;a.mood='out';a.mt=2.5;v.horn=1}}}
// ───────── lutadores
const LUT={jab:.4,cruz:1,chute:.9,gancho:.25,giro:.1,cabeca:.95,rasteira:.25,c0:.2,c1:.66,bl:.34,es:.19,cb:.14,rv:1.7,fg:12};
const EST={
 comum:{jab:3,cruz:2,chute:1,gancho:.6,giro:0,cabeca:.5,rasteira:0,c0:.5,c1:1.3,bl:.1,es:.06,cb:.08,rv:1.3,fg:24},
 boxeador:{jab:4,cruz:4,chute:0,gancho:2.2,giro:0,cabeca:.2,rasteira:0,c0:.3,c1:.85,bl:.26,es:.12,cb:.34,rv:2.2,fg:10},
 chutador:{jab:.8,cruz:.5,chute:4,gancho:.4,giro:2.4,cabeca:0,rasteira:1.2,c0:.35,c1:.95,bl:.14,es:.26,cb:.22,rv:2.4,fg:14},
 capoeirista:{jab:0,cruz:.3,chute:1.8,gancho:0,giro:3,cabeca:.6,rasteira:3,c0:.35,c1:.9,bl:.05,es:.42,cb:.2,rv:3,fg:12},
 bruto:{jab:.4,cruz:1.2,chute:.4,gancho:3,giro:.3,cabeca:3,rasteira:0,c0:.55,c1:1.25,bl:.22,es:0,cb:.1,rv:1,fg:0},
 treinado:LUT};
function estilo(p){return p.est||(p.est=EST[p.role==='cop'||p.role==='guard'||p.gang||p.role==='bandit'?sorteia({treinado:3,boxeador:1,bruto:1}):p.tipo&&p.tipo.lt?p.tipo.lt:sorteia({comum:5,boxeador:1,chutador:1,capoeirista:.8,bruto:.8})])}
const golpe=p=>{const e=estilo(p),o={};for(const k of['jab','cruz','chute','gancho','giro','cabeca','rasteira'])if(e[k])o[k]=e[k];return sorteia(o)};
// ───────── pedestres: cada tipo anda e reage do seu jeito
const PES={
 comum:{w:5,sp:[1.15,1.75],re:{foge:4,filma:3,maos:1}},
 medroso:{w:1.6,sp:[1.2,1.7],brv:[0,.2],re:{esconde:5,foge:3},fv:5.8,pr:3.4},
 curioso:{w:1.5,sp:[1,1.5],brv:[.2,.5],re:{filma:8,foge:1}},
 prestativo:{w:1.7,sp:[1.2,1.7],brv:[.4,.7],re:{foge:2,filma:2,maos:1},aju:1,lt:'comum'},
 valente:{w:1,sp:[1.3,1.8],brv:[.8,1],re:{enfrenta:4,filma:2,foge:1},lt:'treinado',aju:.5},
 briguento:{w:.8,sp:[1.3,1.9],brv:[.88,1],re:{enfrenta:3,filma:3},lt:'bruto'},
 atleta:{w:1,sp:[2.7,3.3],brv:[.3,.8],re:{foge:6,filma:1},fv:6.5,lt:'chutador',pr:1.8},
 idoso:{w:1.1,sp:[.68,.9],brv:[.1,.6],re:{maos:3,filma:2,foge:2},fv:2.6,pr:4,lt:'comum'},
 apressado:{w:1.4,sp:[2,2.4],brv:[.2,.6],re:{foge:4,maos:1},pr:1.6},
 capoeira:{w:.5,sp:[1.3,1.8],brv:[.7,1],re:{enfrenta:2,foge:2},lt:'capoeirista'},
 bebado:{w:0,sp:[.8,1.1],brv:[.6,1],re:{filma:3,enfrenta:2},fv:3,lt:'comum'}};
{const mk=mkPed;mkPed=function(x,z,o={}){const p=mk(x,z,o);if(o.role||o.tipo)return p;const w={};for(const k in PES)w[k]=PES[k].w;if(tod>20||tod<5)w.bebado=1.4,w.idoso=.3,w.atleta=.3;const n=sorteia(w),t=p.tipo=PES[n];p.tn=n;if(o.spd==null)p.spd=rr(...t.sp);if(t.brv&&o.brv==null)p.brv=rr(...t.brv);if(!o.look){if(n==='idoso')p.look={...p.look,hair:pick([0xe8e4dc,0xc8c4c0])};if(n==='atleta')p.look={...p.look,bare:true,pants:pick([0x2a2a34,0xd8443a,0x2f7fb0]),shoe:0xf4f0e6}}return p}}
const FALA={esconde:['Entra, entra, fecha a porta!','Não vi nada, não sei de nada!'],foge:['Corre!','Vou embora daqui!','Socorro!'],filma:['Isso vai bombar no zap','Grava, grava!'],maos:['Calma, calma!','Tô parado, tô parado!'],enfrenta:['Larga ele!','Aqui não, meu parceiro!','Vem então!'],ajuda:['Calma, tô ligando pro SAMU!','Fica comigo, respira!','Alguém ajuda aqui!'],volta:['Já acabou?','Passou? Passou.','Vou pra casa...'],raiva:['Você de novo!','Agora a gente resolve!','Lembra de mim?'],medo:['É ELE! É ELE!','Não, você de novo não!']};
const ESC=[];// quem se escondeu e volta depois
const portas=(x,z,R)=>{const o=[];for(const c of loaded)if(c.doors)for(const d of c.doors){const q=hyp(d.x-x,d.z-z);if(q<R&&!d.L.broken)o.push([q,d])}return o.sort((a,b)=>a[0]-b[0])};
function reage(p,x,z,big,src){if(p.role||!['walk','talk','wait','cross','film','segue','angry','maos'].includes(p.st))return;const t=p.tipo||PES.comum,d=hyp(p.x-x,p.z-z);let r=sorteia(t.re);if(big&&(r==='filma'||r==='maos')&&d<9)r='foge';if(r==='enfrenta'&&!(src&&src.st&&src.st!=='dead'&&d<14))r=big?'foge':'filma';if(p.mate){p.mate.mate=null;if(p.mate.st==='talk')p.mate.st='walk';p.mate=null}p.fx=x;p.fz=z;p.fone=false;
 if(r==='esconde'){const D=portas(p.x,p.z,24).find(q=>hyp(q[1].x-x,q[1].z-z)>q[0]*.8+2);if(D){p.st='esconde';p.dt=D[1];p.t=9;if(chance(.4))say(p,pick(FALA.esconde));return}r='foge'}
 if(r==='foge'){p.st='flee';p.t=rr(5,9)}else if(r==='filma'){p.st='film';p.t=rr(5,10);p.fone=chance(.75)}else if(r==='maos'){p.st='maos';p.t=rr(2.5,5)}else{p.st='fight';p.foe=src;p.t=0;p.cd=.4}if(chance(.22))say(p,pick(FALA[r]))}
scare=function(x,z,r,big){for(const p of PEDS){if(p.role||['dead','fight','rag','up','flee','esconde','call','ajuda','maos'].includes(p.st))continue;const d=hyp(p.x-x,p.z-z);if(d<r&&(d<r*.6||chance(.75)))reage(p,x,z,big,null)}};
// ───────── andar sem trombar: testa direções e escolhe a primeira livre
function vaga(p,x,z,r=.34){let h=false;near(x,z,r+.1,o=>{if(h||o.prop&&!o.prop.alive||o.tree&&o.tree.dead)return;const b=o.tree?o.tree.M[7]:o.prop?o.prop.y:o.y0;if(p.y>b+o.h-.15||p.y+1.7<b)return;if(pushOut(x,z,r,o))h=true});if(h)return false;for(const v of p.vcs||V){if(p.ignV===v||p.alvV===v)continue;if(abs(v.p[0]-x)>v.rad+1||abs(v.p[2]-z)>v.rad+1||abs(v.p[1]-p.y)>2.5)continue;if(pushOut(x,z,r,rectV(v)))return false}return true}
const ANG=[.45,-.45,.9,-.9,1.4,-1.4,2,-2];
function desvia(p,ux,uz){if(!(p.avT>T)){p.avT=T+.16+rnd()*.1;const perto=V.filter(v=>abs(v.p[0]-p.x)<v.rad+3&&abs(v.p[2]-p.z)<v.rad+3);p.vcs=perto;const go=a=>{const c=cos(a),s=sin(a),x=ux*c-uz*s,z=ux*s+uz*c;return vaga(p,p.x+x*.7,p.z+z*.7)&&vaga(p,p.x+x*1.5,p.z+z*1.5)};
  // travou no lugar: dá meia volta por um instante
  if(!(p.skT>T)){const m=hyp(p.x-(p.skx??-1e9),p.z-(p.skz??0));p.skx=p.x;p.skz=p.z;p.skT=T+1.6;if(m<.35&&hyp(p.vx,p.vz)>.0){p.av=(chance(.5)?1:-1)*rr(1.6,2.6);p.avT=T+.9;return[ux*cos(p.av)-uz*sin(p.av),ux*sin(p.av)+uz*cos(p.av)]}}
  let a=0;if(!go(0)){a=null;const g=p.avS||(p.avS=chance(.5)?1:-1);for(const q of ANG)if(go(q*g)){a=q*g;break}if(a==null)a=0;else p.avS=sign(a)}p.av=a;p.vcs=null}
 if(!p.av)return[ux,uz];const c=cos(p.av),s=sin(p.av);return[ux*c-uz*s,ux*s+uz*c]}
// fuga: escolhe entre 12 rumos o que afasta do perigo, tem espaço e não tem carro vindo
function fogeDir(p,ax,az){if(!(p.fdT>T)){p.fdT=T+.35;let b=-1e9;for(let i=0;i<12;i++){const a=i/12*TAU,x=cos(a),z=sin(a);let s=(x*ax+z*az)*2.2+(p.fd?(x*p.fd[0]+z*p.fd[1])*.7:0);let l=0;for(const d of[1,2.5,4.5]){if(!vaga(p,p.x+x*d,p.z+z*d))break;l++}s+=l*.8;if(!l)s-=4;const ty=tyAt(p.x+x*5,p.z+z*5);if(ty===5||ty===7)s-=.7;if(shoreD(p.x+x*5,p.z+z*5)<0)s-=4;for(const v of V){const q=hyp(v.v[0],v.v[2]);if(q<4)continue;const X=p.x+x*4-v.p[0]-v.v[0]*.5,Z=p.z+z*4-v.p[2]-v.v[2]*.5;if(hyp(X,Z)<4)s-=2.5}if(s>b){b=s;p.fd=[x,z]}}}return p.fd}
// ───────── estados novos
{const base=stepPed;stepPed=function(p,dt){const s=p.st;
 if(p.role||s==='rag'||s==='dead'||s==='up'){base(p,dt);return}
 if(s==='esconde'){p.t-=dt;const d=p.dt,x=d.x-p.x,z=d.z-p.z,l=hyp(x,z)||1;if(l<1){PEDS.splice(PEDS.indexOf(p),1);if(ESC.length<14)ESC.push({x:d.x,z:d.z,look:p.look,tn:p.tn,tipo:p.tipo,spd:p.spd,brv:p.brv,t:T+rr(12,28)});return}if(p.t<0){p.st='flee';p.t=5;return}moveP(p,dt,[x/l,z/l,5.6,null]);return}
 if(s==='maos'){p.t-=dt;moveP(p,dt,[0,0,0,atan2(p.fx-p.x,p.fz-p.z)],q=>actPose(q,'rende',p));if(p.t<0){p.st='flee';p.t=5}return}
 if(s==='ajuda'){const a=p.alvo;p.t-=dt;if(!a||p.t<0||a!==pl&&!PEDS.includes(a)||!['rag','dead'].includes(a.st)&&p.aj>0||a.st==='walk'){if(a&&a!==pl&&a.st==='up'||a&&a.st==='walk')say(p,pick(['Tá inteiro? Bebe uma água','Anotou a placa?','De nada, viu?']));if(a)a.soc=null;p.st='walk';p.alvo=null;pedAttach(p);return}const x=a.x-p.x,z=a.z-p.z,l=hyp(x,z)||1;if(l>1.15){moveP(p,dt,[x/l,z/l,l>4?4.6:2.4,null]);return}if(!p.aj){p.aj=1;say(p,pick(FALA.ajuda),3.4)}moveP(p,dt,[0,0,0,atan2(x,z)],q=>{q.hy=-.42;q.lL=[1.2,0,.1];q.kL=1.5;q.lR=[.2,0,.1];q.kR=1.7;q.lean=.55;const u=sin(T*7);q.aL=[1+.18*u,0,-.12];q.aR=[1+.18*u,0,-.12];q.eL=q.eR=.35});return}
 if(s==='segue'){const a=p.lider;p.t-=dt;if(!a||p.t<0||!PEDS.includes(a)||!['walk','cross','wait','talk'].includes(a.st)){p.st='walk';p.lider=null;pedAttach(p);return}const c=cos(a.yaw),n=sin(a.yaw),X=a.x+c*.72*p.ld-p.x,Z=a.z-n*.72*p.ld-p.z,l=hyp(X,Z)||1;moveP(p,dt,l>.12?[X/l,Z/l,min(3.6,hyp(a.vx,a.vz)*.8+l*2),l<.5?a.yaw:null]:[0,0,0,a.yaw],(q,v)=>{if(v<2){const w=sin(T*2.6+p.ph);q.hyaw=.45*p.ld*-1;if(w>.2){q.aR=[.5+.3*w,0,.15];q.eR=1.2}}});return}
 base(p,dt);if(p.st!=='walk')return;const q=p.ps;if(p.tn==='idoso'){q.lean+=(.3-q.lean)*min(1,dt*20)}else if(p.tn==='bebado'){q.roll=.16*sin(T*2.1+p.ph);p.x+=cos(p.yaw)*sin(T*1.3+p.ph)*.5*dt;p.z-=sin(p.yaw)*sin(T*1.3+p.ph)*.5*dt;if(chance(.02*dt))say(p,pick(['Quem mexeu nessa rua?','Eu te amo, poste!','A lua tá me seguindo']))}}}
// ───────── percepção: arma na mão, gente caída, lembranças e companhia
let brT=0;function stepBrain(dt){for(let i=ESC.length-1;i>=0;i--){const e=ESC[i];if(e.t>T)continue;const d=hyp(e.x-VIEW.x,e.z-VIEW.z);if(d>120||INN.on){ESC.splice(i,1);continue}if(W.st>1&&d<40){e.t=T+6;continue}ESC.splice(i,1);const p=mkPed(e.x,e.z,{look:e.look,tipo:e.tipo,tn:e.tn,spd:e.spd,brv:e.brv});pedAttach(p);say(p,pick(FALA.volta))}
 brT-=dt;if(brT>0||INN.on||JAIL.on)return;brT=.4;const arma=pl.st==='free'&&WP[wSel].mag&&aimT>0&&!pl.dead;let aj=0;for(const p of PEDS)if(p.st==='ajuda')aj++;
 for(const p of PEDS){if(p.role||!['walk','talk','wait','cross','segue','film'].includes(p.st))continue;const dx=pl.x-p.x,dz=pl.z-p.z,d=hyp(dx,dz);if(d>45)continue;const olha=d<3||(dx*sin(p.yaw)+dz*cos(p.yaw))/d>.1;
  if(arma&&d<13&&olha&&p.st!=='film'&&los(p,pl)){reage(p,pl.x,pl.z,false,pl);continue}
  if(p.memP&&T-p.memP>14&&T-p.memP<300&&d<10&&olha&&pl.st==='free'&&!pl.dead){p.memP=T;if(p.brv>.6&&W.st===0){p.st='fight';p.foe=pl;p.t=0;p.cd=.5;say(p,pick(FALA.raiva))}else{p.fx=pl.x;p.fz=pl.z;p.st='flee';p.t=7;say(p,pick(FALA.medo))}continue}
  const t=p.tipo;if(t&&t.aju&&aj<3&&p.st!=='talk'&&W.st<2&&chance(t.aju*.7)){let b=17,a=null;for(const o of PEDS)if(o!==p&&(o.st==='rag'&&o.rest>.1||o.st==='dead'&&o.t<25)&&!o.soc&&o.role!=='bandit'){const q=hyp(o.x-p.x,o.z-p.z);if(q<b){b=q;a=o}}if(a){a.soc=p;if(a.st==='rag')a.ko=max(a.ko||0,4);p.st='ajuda';p.alvo=a;p.t=a.st==='dead'?11:14;p.aj=0;aj++;continue}}
  if(p.st==='walk'&&!p.par&&chance(.02)){for(const o of PEDS)if(o!==p&&!o.role&&o.st==='walk'&&!o.par&&o.tn!=='atleta'&&p.tn!=='atleta'&&hyp(o.x-p.x,o.z-p.z)<5&&abs(o.spd-p.spd)<.6){o.par=p.par=1;o.st='segue';o.lider=p;o.ld=chance(.5)?1:-1;o.t=rr(25,70);break}}}}
{const b=stepCity;stepCity=function(dt){b(dt);stepBrain(dt)}}
