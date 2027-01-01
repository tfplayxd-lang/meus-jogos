'use strict';
// ───────── balões: só conversa, e só de perto
let acAt=-9,sayCd=0;{const b=btns.int;btns.int=()=>{acAt=T;b()}}
const CONV=new Set(['fala','truco','abraca','acena','prega','rap','viola']),MONO=new Set([...FRASES,...FSAI,...FCOMP]);
// fala dirigida ao jogador: polícia, quem briga com ele, passageiro, missão, ou resposta ao que ele acabou de fazer
const comigo=p=>p===pl||acAt>T-3||p.foe===pl||p.cli||p.falaPl||p.role==='cop'&&(W.st>0||p.mira>T||p.near)||INN.on&&p.mo||MI.on&&(MI.e.includes(p)||MI.v&&p.mis)||CUT.on||typeof CPS==='object'&&CPS&&CPS.p===p||CENA.some(c=>(c.vai||c.ok)&&c.p.includes(p));
{const b=say;say=function(p,t,d=2.8){if(!p)return;const q=p.p&&p.st==='rag'?p.p:[p.x,0,p.z],e=hyp(q[0]-VIEW.x,q[2]-VIEW.z),me=comigo(p);if(me){if(e>15)return;for(let i=SAY.length-1;i>=0;i--)if(!SAY[i].me){SAY[i].e.remove();SAY.splice(i,1)}if(SAY.length>1)return}else{if(e>3.3||pl.car||SAY.length||T<sayCd||MONO.has(t))return;const a=p.ctl&&p.ctl.a||p.act&&p.act.k;if(!(p.cn||p.st==='talk'||p.mate||CONV.has(a)))return;sayCd=T+5}const n=SAY.length;b(p,t,d);if(SAY.length>n)SAY[SAY.length-1].me=me}}
{const b=stepSay;stepSay=function(dt){for(let i=SAY.length-1;i>=0;i--){const s=SAY[i],p=s.p;if(hyp(p.x-VIEW.x,p.z-VIEW.z)>(s.me?18:4.4)){s.e.remove();SAY.splice(i,1)}}b(dt)}}
// avisos da cidade que não dizem respeito ao jogador não aparecem
const QUIETO=/^(Começou uma obra|Rua pronta|Telhado |Casa pintada|Puxadinho pronto|Mudança feita|Casa nova pronta|Horário de pico|Levaram o caminhão|Assalto ao banco: fim|Os assaltantes se entregaram|Roubo na loja)/;
{const b=HOOK.toast;HOOK.toast=(t,s)=>{if(!t||QUIETO.test(t))return;if(/^GOL! /.test(t)&&!PEL.some(m=>hyp(m.x-VIEW.x,m.z-VIEW.z)<12))return;b(t,s)}}
for(const k in EVS)if(!EVS[k].g)EVS[k].av=null;
// ───────── o que tampa o personagem fica transparente
function tapa(p){const dx=p.x-VIEW.x,dz=p.z-VIEW.z;if(dx*dx+dz*dz>64||pl.car)return 0;const C=CORPO[p.n],hx=(Array.isArray(C)?C[0]:p.d.r)+.45,hz=(Array.isArray(C)?C[1]:p.d.r)+.45,c=cos(p.yaw),s=sin(p.yaw),d=R.dir;for(let t=.3;t<6;t+=.35){const X=VIEW.x-d[0]*t-p.x,Z=VIEW.z-d[2]*t-p.z,Y=VIEW.y+.9-d[1]*t-p.y;if(Y>p.d.h+.5)return 0;if(abs(X*c-Z*s)<hx&&abs(X*s+Z*c)<hz)return 90}return 0}
// ───────── começo do jogo: calçada aberta em frente de casa, sem nada na frente
const vistaLivre=(x,z,lk)=>{const d=[sin(lk),cos(lk)];for(let t=-1.5;t<11;t+=.6){const X=x-d[0]*t,Z=z-d[1]*t;let h=false;near(X,Z,1.9,o=>{if(h)return;if(o.tree?!o.tree.dead&&pushOut(X,Z,3.4,o):o.prop?o.prop.alive&&o.prop.d.h>1&&pushOut(X,Z,1.3,o):o.h>1.2&&pushOut(X,Z,1,o))h=true});if(h)return false}for(const v of V)if(hyp(v.p[0]-x,v.p[2]-z)<v.rad+1.2)return false;return true};
function comecoBom(){if(!LAR)return;const q=frenteL(LAR,3),n=nearEdge(q[0],q[1]);if(!n)return;let g=0;while(stream(q[0],q[1],165,8,parkFrom,parkOff)>0&&g++<60);for(const r of[1.3,2.2,.6,3.2])for(let i=0;i<40;i++){const s=clamp(n.s+(i%2?1:-1)*ceilN(i/2)*1.6,n.e.sa+2,n.e.L-n.e.sb-2),p=ePos(n.e,s),o=(n.e.hw+r)*n.side,x=p.x+p.nx*o,z=p.z+p.nz*o;if(tyAt(x,z)<2||!clearSpot([x,groundH(x,z)+.1,z]))continue;for(const a of[0,.5,-.5,1,-1]){const lk=atan2(p.nx*n.side,p.nz*n.side)+a;if(vistaLivre(x,z,lk)){warp(x,z);look=lk;pl.yaw=lk+PI*.85;CAM.x=x;CAM.z=z;return true}}}}
{const b=mkHist;mkHist=function(){b();try{comecoBom()}catch(e){console.log('começo',e.message)}}}
