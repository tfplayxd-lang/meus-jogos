'use strict';
// ───────── ilha: ~3 km
const C={road:0x5e5964,road2:0x625d67,grass:0x6f9c41,grassL:0x84af4c,walk:0xe0d4b4,lot:0xbfad90,sand:0xf0d08a,white:0xe9e4d4,yel:0xe0a94a,dirt:0xb58a5c};
const WS=1600,CS=1,GN=WS*2,TY=new Uint8Array(GN*GN).fill(255);// 0 água 1 areia 2 grama 3 lote 4 calçada 5 rua 6 canteiro 7 pista 8 terra
let MODE='paint',CUR=null;const SPOT={ofi:[],posto:[]};
const LP=[[1420,0],[1400,220],[1290,420],[1180,560],[1120,760],[980,960],[760,1060],[480,1080],[200,1010],[-60,1040],[-330,1090],[-640,1060],[-900,1100],[-1180,980],[-1330,760],[-1300,540],[-1400,300],[-1480,20],[-1400,-260],[-1290,-480],[-1300,-720],[-1120,-930],[-820,-1040],[-500,-1000],[-220,-1080],[80,-1060],[380,-1110],[720,-1090],[1010,-1060],[1250,-900],[1250,-620],[1330,-380],[1410,-180]];
const LAKES=[[-1010,-215,92],[330,372,36],[-548,-28,19]];
// montanhas: x, z, raio, altura, nome
const PEAKS=[[-1080,180,165,96,'PICO DO GAVIÃO'],[-385,-75,190,80,'SERRA DO VÉU'],[-940,-440,138,68,'PEDRA DO SINO'],[-318,-582,136,54,'MORRO DA ANTENA'],[-1150,-690,108,42,'FIM DO MUNDO']];
// clareiras planas na encosta: x, z, raio
const PADS=[[-1080,180,11],[-1012,232,9],[-385,-75,15],[-470,-140,19],[-940,-440,11],[-886,-398,14],[-318,-582,12],[-1150,-690,11],[-300,-20,13]];
function catmull(pts,closed,step){const o=[],n=pts.length,g=i=>closed?pts[(i+n)%n]:i<0?[2*pts[0][0]-pts[1][0],2*pts[0][1]-pts[1][1]]:i>=n?[2*pts[n-1][0]-pts[n-2][0],2*pts[n-1][1]-pts[n-2][1]]:pts[i];
 for(let i=0;i<(closed?n:n-1);i++){const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2),k=max(1,Math.round(hyp(p2[0]-p1[0],p2[1]-p1[1])/step));for(let j=0;j<k;j++){const t=j/k,a=t*t,b=a*t,f=q=>.5*(2*p1[q]+(p2[q]-p0[q])*t+(2*p0[q]-5*p1[q]+4*p2[q]-p3[q])*a+(3*p1[q]-p0[q]-3*p2[q]+p3[q])*b);o.push([f(0),f(1)])}}
 if(!closed)o.push(pts[n-1].slice(0,2));return o}
const LB=catmull(LP,true,28);
const DN=321,DS=10,DF=new Float32Array(DN*DN),HF=new Float32Array(DN*DN);
const gridS=(G,x,z)=>{const u=clamp((x+WS)/DS,0,DN-1.001),v=clamp((z+WS)/DS,0,DN-1.001),i=floor(u),j=floor(v),a=u-i,b=v-j,k=j*DN+i;return lerp(lerp(G[k],G[k+1],a),lerp(G[k+DN],G[k+DN+1],a),b)};
for(let j=0;j<DN;j++)for(let i=0;i<DN;i++){const x=i*DS-WS,z=j*DS-WS;let b=1e9,ins=false;for(let k=0,n=LB.length;k<n;k++){const a=LB[k],c=LB[(k+1)%n],dx=c[0]-a[0],dz=c[1]-a[1],t=sat(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)),q=(a[0]+dx*t-x)**2+(a[1]+dz*t-z)**2;if(q<b)b=q;if((a[1]>z)!==(c[1]>z)&&x<a[0]+(z-a[1])/(c[1]-a[1])*dx)ins=!ins}
 let d=sqrt(b)*(ins?1:-1);for(const l of LAKES)d=min(d,hyp(x-l[0],z-l[1])-l[2]-6*sin(atan2(z-l[1],x-l[0])*3));DF[j*DN+i]=d}
const shoreD=(x,z)=>gridS(DF,x,z);
const WLY=-.55,slopeH=d=>d>15?0:d>0?-.62*(1-d/15)**1.4:max(-4,-.62+d*.22);
const dune=(x,z)=>smooth(1-hyp((x+1120)/330,(z-790)/290)),beachW=(x,z)=>13+30*smooth((x-900)/200)*smooth((620-abs(z))/150)+190*dune(x,z);
// relevo em triângulos (igual à malha desenhada)
function terr(x,z){if(x>3000)return 0;const u=clamp((x+WS)/DS,0,DN-1.001),v=clamp((z+WS)/DS,0,DN-1.001),i=floor(u),j=floor(v),a=u-i,b=v-j,k=j*DN+i,h00=HF[k],h10=HF[k+1],h01=HF[k+DN],h11=HF[k+DN+1];if(h00===0&&h10===0&&h01===0&&h11===0)return 0;return a+b>1?h11+(1-a)*(h01-h11)+(1-b)*(h10-h11):h00+a*(h10-h00)+b*(h01-h00)}
const tyAt=(x,z)=>{const i=floor(x+WS),j=floor(z+WS);if(i<0||j<0||i>=GN||j>=GN)return 0;const t=TY[j*GN+i];if(t!==255)return t;const d=shoreD(x,z);return d<0?0:d<beachW(x,z)?1:2};
// ───────── bairros
const ZN=[['CENTRO',520,-210,1.25],['PRAIA DO SOL',1080,-10,1.1],['VILA CAJU',-230,430,1.45],['PORTO',660,740,1.1],['MORRO DAS CORES',-20,-640,1],['MATA DO GAVIAO',-850,-90,1.6],['FAZENDA VELHA',-740,-740,1.15],['AEROPORTO',900,-860,1],['DUNAS',-1090,770,1.15],['VILA DOS PESCADORES',-640,940,.75],['PARQUE DO LAGO',330,360,.65]];
const zoneAt=(x,z)=>{let b=1e9,r=0;ZN.forEach((q,i)=>{const d=hyp(x-q[1],z-q[2])/q[3];if(d<b){b=d;r=i}});return r};
// ───────── plataformas, rampas, lombadas
const plats=[],PC=20,pHash=new Map(),pk=(x,z)=>floor(x/PC)*1000+floor(z/PC);
function addPlat(x,z,yaw,hx,hz,h0,h1,o={}){const p={x,z,c:cos(yaw),s:sin(yaw),yaw,hx,hz,h0,h1,...o};plats.push(p);const r=hyp(hx,hz);for(let i=floor((x-r)/PC);i<=floor((x+r)/PC);i++)for(let j=floor((z-r)/PC);j<=floor((z+r)/PC);j++){const k=i*1000+j;(pHash.get(k)||pHash.set(k,[]).get(k)).push(p)}return p}
let lastTy=0;
function groundH(x,z,y=99){if(x>3000){lastTy=3;if(INN.agua&&INN.agua(x,z)){lastTy=0;return-2.1}if(INN.raso&&INN.raso(x,z))return-.34;return 0}const t=lastTy=tyAt(x,z);let h=t===5||t===7?.05:t===4?.12:t===6?.16:t===3?.05:t===8?.05+.035*sin(x*1.1)*sin(z*1.3):0;
 if(t===2)h=.03+.05*sin(x*.9)*sin(z*.8)+terr(x,z);else if(t<2){const d=shoreD(x,z);h=slopeH(d)+terr(x,z);if(d>0)h+=.07*sin(x*.45+z*.2)*sin(z*.5)*min(1,d/8)}
 const l=pHash.get(pk(x,z));if(l)for(const p of l){const dx=x-p.x,dz=z-p.z,a=dx*p.c-dz*p.s,b=dx*p.s+dz*p.c;if(abs(a)<p.hx&&abs(b)<p.hz){let q;if(p.bump)q=.05+p.h1*sqrt(max(0,1-(b/p.hz)**2));else q=lerp(p.h0,p.h1,(b/p.hz+1)/2);if(q<y+.55&&(q>h||p.pit)){h=q;if(!p.bump)lastTy=t<2?3:t}}}
 return h}
const waveH=(x,z,t)=>WLY+.1*sin(x*.25+t*1.1)+.08*sin(z*.31-t*.9);
// ───────── ruas: desenha curvas, cruzamentos são detectados sozinhos
const NODES={},EDGES=[],HW={av:9.2,orla:4.8,st:4.3,rod:5,dirt:3.1};
const RD=[
['av',[-330,880],[-300,700],[-235,520],[-262,340],[-180,170],[-20,40],[120,-90],[236,-260],[272,-440],[330,-620],[470,-745],[640,-770]],
['av',[236,-260],[420,-232],[600,-172],[780,-150],[960,-92],[1130,-62],[1262,-50]],
['rod',[236,-260],[60,-300],[-140,-380],[-360,-420],[-600,-470],[-820,-560],[-1030,-620]],
['orla',[1010,-560],[1150,-400],[1235,-230],[1262,-50],[1250,130],[1170,310],[1040,440],[930,560]],
['rod',[930,560],[915,700],[810,830],[640,900],[440,920],[220,870],[40,880],[-150,920],[-330,880]],
['rod',[-330,880],[-540,900],[-760,880],[-960,850],[-1040,700],[-1120,520],[-1210,330],[-1290,90],[-1230,-170],[-1130,-390],[-1030,-620]],
['rod',[-1030,-620],[-930,-810],[-660,-890],[-380,-850],[-120,-900],[110,-880],[300,-860],[470,-745]],
['rod',[640,-770],[840,-720],[1010,-560]],
// centro
['st',[-52,68],[-120,20],[-172,-30],[-190,-76]],
['orla',[443,-600],[420,-420],[432,-228],[410,-60],[398,112]],
['orla',[582,-585],[568,-400],[602,-172],[570,-20],[556,122]],
['orla',[735,-575],[718,-380],[776,-150],[738,20],[722,160]],
['orla',[272,-440],[420,-420],[568,-400],[718,-380],[870,-340],[1000,-330],[1195,-318]],
['orla',[330,-620],[443,-600],[582,-585],[735,-575],[870,-585],[1010,-560]],
['orla',[120,-90],[268,-72],[410,-60],[570,-20],[738,20],[890,42],[1050,50],[1260,58]],
['orla',[-20,40],[180,112],[398,112],[556,122],[722,160],[872,198],[1022,228],[1215,232]],
['st',[500,-412],[508,-330],[496,-203]],['st',[655,-160],[650,-80],[655,-4]],['st',[322,-65],[312,20],[318,110]],['st',[646,-393],[640,-480],[656,-582]],
// praia
['st',[1000,-330],[1034,-210],[1004,-82],[1045,50],[1022,228],[962,380],[1040,440]],
['st',[870,-340],[892,-220],[862,-122],[890,42],[872,198],[822,330],[868,470],[930,560]],
['st',[822,330],[962,380],[1132,366]],['st',[1040,-205],[1140,-190],[1244,-180]],['st',[1045,140],[1150,150],[1245,146]],
// vila
['st',[-180,170],[-340,182],[-500,150],[-640,222],[-684,380],[-640,540],[-560,680],[-430,742],[-300,700]],
['st',[-110,110],[40,190],[150,290],[182,440],[132,590],[10,690],[-150,722],[-300,700]],
['st',[-684,380],[-520,350],[-400,372],[-262,340],[-120,362],[30,330],[166,360]],
['st',[-640,540],[-480,510],[-360,540],[-235,520],[-90,500],[42,522],[166,500]],
['st',[-500,150],[-470,250],[-520,350],[-455,430],[-480,510],[-520,610],[-430,742]],
['st',[-340,182],[-384,270],[-400,372],[-345,450],[-360,540],[-380,640],[-300,700]],
['st',[40,190],[2,260],[30,330],[66,420],[42,522],[66,610],[10,690]],
['st',[-120,362],[-60,430],[-90,500],[-104,610],[-150,722]],
['st',[-560,680],[-600,790],[-556,900]],['st',[10,690],[62,780],[44,880]],
['st',[163,320],[290,262],[372,200],[398,112]],
['rod',[182,440],[330,478],[480,420],[640,400],[822,330]],['st',[480,420],[512,280],[556,122]],
// porto
['rod',[640,400],[618,540],[646,700],[640,900]],['rod',[618,548],[780,592],[928,640]],['rod',[646,740],[770,735],[900,730]],['rod',[132,590],[300,622],[460,652],[642,682]],['rod',[460,652],[436,780],[440,920]],
// morro
['st',[60,-300],[42,-420],[112,-515],[24,-605],[112,-695],[14,-765],[110,-880]],['st',[-140,-380],[-164,-500],[-90,-582],[-172,-664],[-96,-762],[-120,-900]],['st',[-90,-582],[24,-605]],['st',[-96,-762],[14,-765]],['st',[112,-515],[200,-545],[300,-535]],['st',[112,-695],[240,-690],[384,-680]],
// fazenda
['dirt',[-600,-470],[-556,-600],[-622,-735],[-660,-890]],['dirt',[-820,-560],[-806,-690],[-622,-735],[-410,-700],[-380,-850]],
// mata
['dirt',[-360,-420],[-420,-290],[-556,-200],[-640,-60],[-780,4],[-900,-60],[-1040,-30],[-1160,30],[-1290,90]],['dirt',[-820,-560],[-775,-390],[-850,-250],[-775,-120],[-780,4],[-822,140],[-920,250],[-1000,380],[-1120,520]],['dirt',[-640,222],[-740,190],[-822,140]],['dirt',[-556,-200],[-700,-275],[-850,-250]],
// dunas e pescadores
['dirt',[-684,380],[-830,430],[-1000,380]],['dirt',[-760,880],[-815,725],[-920,655],[-1050,680]],['dirt',[-830,430],[-866,560],[-815,725]],['st',[-650,895],[-660,975],[-560,1000],[-440,985],[-420,893]],
];
(function(){const ch=RD.map(r=>({t:r[0],P:catmull(r.slice(1),false,5),cut:[]}));const cum=c=>{c.S=[0];for(let i=1;i<c.P.length;i++)c.S.push(c.S[i-1]+hyp(c.P[i][0]-c.P[i-1][0],c.P[i][1]-c.P[i-1][1]));c.L=c.S[c.P.length-1]};
 let nn=0;const node=(x,z,tol=16)=>{for(const k in NODES)if(hyp(NODES[k].x-x,NODES[k].z-z)<tol)return NODES[k];const id='n'+nn++;return NODES[id]={id,x,z,e:[]}};
 const proj=(c,x,z)=>{let b=1e9,r;for(let i=1;i<c.P.length;i++){const a=c.P[i-1],q=c.P[i],dx=q[0]-a[0],dz=q[1]-a[1],l=dx*dx+dz*dz,t=sat(((x-a[0])*dx+(z-a[1])*dz)/l),d=hyp(a[0]+dx*t-x,a[1]+dz*t-z);if(d<b){b=d;r={d,x:a[0]+dx*t,z:a[1]+dz*t}}}return r};
 for(const c of ch)for(const e of[0,1]){const i=e?c.P.length-1:0,p=c.P[i];let b=null;for(const o of ch)if(o!==c){const q=proj(o,p[0],p[1]);if(q.d<30&&(!b||q.d<b.d))b=q}if(b)c.P[i]=[b.x,b.z];const n=node(c.P[i][0],c.P[i][1]);c.P[i]=[n.x,n.z];c.end=c.end||[];c.end[e]=n}
 ch.forEach(cum);
 for(let i=0;i<ch.length;i++)for(let j=i+1;j<ch.length;j++){const A=ch[i],B=ch[j];for(let a=1;a<A.P.length;a++){const p=A.P[a-1],q=A.P[a];for(let b=1;b<B.P.length;b++){const r=B.P[b-1],s=B.P[b];if(abs(p[0]-r[0])>12||abs(p[1]-r[1])>12)continue;const dx=q[0]-p[0],dz=q[1]-p[1],ex=s[0]-r[0],ez=s[1]-r[1],D=dx*ez-dz*ex;if(abs(D)<1e-6)continue;const t=((r[0]-p[0])*ez-(r[1]-p[1])*ex)/D,u=((r[0]-p[0])*dz-(r[1]-p[1])*dx)/D;if(t<-.01||t>1.01||u<-.01||u>1.01)continue;node(p[0]+dx*t,p[1]+dz*t)}}}
 for(const c of ch){const cs=[];for(const k in NODES){const n=NODES[k];let b=1e9,s=0;for(let i=1;i<c.P.length;i++){const a=c.P[i-1],q=c.P[i],dx=q[0]-a[0],dz=q[1]-a[1],t=sat(((n.x-a[0])*dx+(n.z-a[1])*dz)/(dx*dx+dz*dz)),d=hyp(a[0]+dx*t-n.x,a[1]+dz*t-n.z);if(d<b){b=d;s=c.S[i-1]+t*(c.S[i]-c.S[i-1])}}if(b<14)cs.push([s,n])}cs.sort((a,b)=>a[0]-b[0]);
  const at=s=>{let i=1;while(i<c.S.length-1&&c.S[i]<s)i++;const t=(s-c.S[i-1])/(c.S[i]-c.S[i-1]||1);return[lerp(c.P[i-1][0],c.P[i][0],t),lerp(c.P[i-1][1],c.P[i][1],t)]};
  for(let i=1;i<cs.length;i++){const[s0,a]=cs[i-1],[s1,b]=cs[i];if(a===b||s1-s0<8)continue;const n=max(2,Math.round((s1-s0)/4)),P=[];for(let k=0;k<=n;k++)P.push(at(lerp(s0,s1,k/n)));const da=[a.x-P[0][0],a.z-P[0][1]],db=[b.x-P[n][0],b.z-P[n][1]];P.forEach((p,k)=>{const u=max(0,1-k*4/16),v=max(0,1-(n-k)*4/16);p[0]+=da[0]*u+db[0]*v;p[1]+=da[1]*u+db[1]*v});
   const e={id:EDGES.length,a:a.id,b:b.id,type:c.t,P,hw:HW[c.t],noAI:c.t==='dirt'||hyp(P[n][0]+190,P[n][1]+76)<20};e.S=[0];for(let k=1;k<P.length;k++)e.S.push(e.S[k-1]+hyp(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]));e.L=e.S[P.length-1];e.N=P.map((q,k)=>{const u=P[max(0,k-1)],w=P[min(P.length-1,k+1)],dx=w[0]-u[0],dz=w[1]-u[1],l=hyp(dx,dz);return[-dz/l,dx/l]});const m=P[P.length>>1];e.zone=zoneAt(m[0],m[1]);EDGES.push(e);a.e.push(e);b.e.push(e)}}})();
function ePos(e,s){s=clamp(s,0,e.L);let i=clamp(floor(s/e.L*(e.S.length-1)),1,e.S.length-1);while(i<e.S.length-1&&e.S[i]<s)i++;while(i>1&&e.S[i-1]>s)i--;const t=(s-e.S[i-1])/(e.S[i]-e.S[i-1]||1),a=e.P[i-1],b=e.P[i],n=e.N[i-1],m=e.N[i];let nx=lerp(n[0],m[0],t),nz=lerp(n[1],m[1],t);const l=hyp(nx,nz);nx/=l;nz/=l;return{x:lerp(a[0],b[0],t),z:lerp(a[1],b[1],t),nx,nz,tx:nz,tz:-nx}}
for(const k in NODES){const n=NODES[k];n.hw=max(...n.e.map(e=>e.hw));n.av=n.e.some(e=>e.type==='av');n.sig=n.e.length>=4&&(n.av||n.e.every(e=>e.type==='orla'));n.occ=null;n.occT=0;
 n.dir=n.e.map(e=>{const p=ePos(e,e.a===k?9:e.L-9),dx=p.x-n.x,dz=p.z-n.z,l=hyp(dx,dz);return{e,dx:dx/l,dz:dz/l,an:atan2(dz,dx)}}).sort((a,b)=>a.an-b.an);
 // grupo do semáforo: ruas alinhadas com a primeira avenida
 const m=n.dir.find(d=>d.e.type==='av')||n.dir[0];n.grp={};for(const d of n.dir)n.grp[d.e.id]=d===m||(m.dx*d.dx+m.dz*d.dz)<-.75?0:1}
const setBack=(e,nid)=>{const n=NODES[nid];if(n.e.length<2)return 3;let o=0;for(const f of n.e)if(f!==e)o=max(o,f.hw);return n.e.length===2?4:o+(n.av?7.5:n.sig?7:5.5)};
for(const e of EDGES){e.sa=setBack(e,e.a);e.sb=setBack(e,e.b);if(e.sa+e.sb>e.L-4){const k=(e.L-4)/(e.sa+e.sb);e.sa*=k;e.sb*=k}}
// distância à rua (grade 10 m) → relevo só longe das ruas
const RDg=new Float32Array(DN*DN).fill(1e4);for(const e of EDGES)for(const p of e.P){const ci=Math.round((p[0]+WS)/DS),cj=Math.round((p[1]+WS)/DS);for(let j=cj-10;j<=cj+10;j++)for(let i=ci-10;i<=ci+10;i++)if(i>=0&&j>=0&&i<DN&&j<DN){const d=hyp(i*DS-WS-p[0],j*DS-WS-p[1])-e.hw;if(d<RDg[j*DN+i])RDg[j*DN+i]=d}}
const vn=(x,z)=>{const i=floor(x),j=floor(z),a=smooth(x-i),b=smooth(z-j);return lerp(lerp(hash3(i,j,1),hash3(i+1,j,1),a),lerp(hash3(i,j+1,1),hash3(i+1,j+1,1),a),b)};
const FLAT=[[900,-900,330,110],[-1130,-190,0,0]];
for(let j=0;j<DN;j++)for(let i=0;i<DN;i++){const x=i*DS-WS,z=j*DS-WS,k=j*DN+i,d=DF[k];if(d<22)continue;const r=RDg[k],dn=dune(x,z);const dirtNear=r<14;let h=0;
 const wild=smooth(1-hyp((x+860)/520,(z+60)/480)*1.0+.25),mor=smooth(1.15-hyp((x+20)/330,(z+640)/300)),farm=smooth(1.1-hyp((x+760)/330,(z+740)/230));
 h+=wild*(26*vn(x*.011+3,z*.011)**1.5+5*vn(x*.03,z*.03))*smooth((r-10)/55);h+=mor*36*(.35+.65*vn(x*.018+9,z*.018))*smooth((r-15)/42);h+=farm*3*vn(x*.02,z*.02+5)*smooth((r-34)/30);h+=dn*8.5*vn(x*.022,z*.034+2)**1.3*smooth((r-6)/40);
 for(const p of PEAKS){const q=hyp(x-p[0],z-p[1])/p[2];if(q<1)h=max(h*q,h*q*.5+p[3]*smooth(1-q)*(.9+.22*(vn(x*.026+p[0],z*.026)-.5)*min(1,q*3)))*smooth((r-9)/38)}h*=smooth((d-22)/60);if(abs(x-900)<360&&abs(z+905)<110||abs(x+190)<90&&abs(z+130)<75)h=0;HF[k]=h<.12?0:h}
for(const p of PADS){const h0=gridS(HF,p[0],p[1]);for(let j=0;j<DN;j++)for(let i=0;i<DN;i++){const d=hyp(i*DS-WS-p[0],j*DS-WS-p[1]);if(d<p[2]+18){const k=j*DN+i;HF[k]=lerp(HF[k],h0,1-smooth((d-p[2])/18))}}}
// trilhas: da rua mais perto até o topo, em caracol
const TRILS=PEAKS.map((p,n)=>{let b=1e9,q=null;for(const e of EDGES)for(const a of e.P){const d=hyp(a[0]-p[0],a[1]-p[1]);if(d<b){b=d;q=a}}const a0=atan2(q[1]-p[1],q[0]-p[0]),P=[[q[0],q[1]]],s=n%2?1:-1,W=n===4?.8:1.2;for(let i=0;i<=60;i++){const t=i/60,r=p[2]*.94*(1-t)**.8+5*t,a=a0+s*t*TAU*W;P.push([p[0]+cos(a)*r,p[1]+sin(a)*r])}return catmull(P,false,1.2)});
const rockC=(x,z,h)=>{const m=max(...h),s=(m-min(...h))/DS;const q=hash3(x,z,7),v=vn(x*.03,z*.03);return m>62&&v>.35?(q>.6?0xb9b0a6:q>.3?0xafa59c:0xc2b9ad):s>.8||m>30&&v>.52?(q>.6?0x9c9088:q>.3?0x8f847e:0xa89c90):m>30?(q>.5?0x7f9a4c:0x8aa050):null};
// ───────── pintura do chão
const TILE=280,tiles=new Map();const tileAt=(x,z)=>{const i=floor(x/TILE),j=floor(z/TILE),k=i*100+j;let t=tiles.get(k);if(!t)tiles.set(k,t={mb:new MB(),x:(i+.5)*TILE,z:(j+.5)*TILE});return t.mb};let layY=0;
function fillTri(a,b,c,ty){const x0=floor(min(a[0],b[0],c[0])+WS),x1=Math.ceil(max(a[0],b[0],c[0])+WS),z0=floor(min(a[1],b[1],c[1])+WS),z1=Math.ceil(max(a[1],b[1],c[1])+WS);const A=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(abs(A)<1e-6)return;const s=A>0?1:-1;
 for(let j=max(0,z0);j<min(GN,z1);j++)for(let i=max(0,x0);i<min(GN,x1);i++){const x=i+.5-WS,z=j+.5-WS;if(((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]))*s>=-.01&&((c[0]-b[0])*(z-b[1])-(c[1]-b[1])*(x-b[0]))*s>=-.01&&((a[0]-c[0])*(z-c[1])-(a[1]-c[1])*(x-c[0]))*s>=-.01)TY[j*GN+i]=ty}}
function gtri(a,b,c,col,mt,ty){if(MODE==='real')return;if(!mt&&col===C.walk)mt=ty===4&&zoneAt((a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3)===1?ONDA:TILE_;else if(!mt&&col===C.lot)mt=SLAB;const s=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(s>0){const t=b;b=c;c=t}tileAt((a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3).tri([a[0],layY,a[1]],[b[0],layY,b[1]],[c[0],layY,c[1]],col,mt);if(ty!=null)fillTri(a,b,c,ty)}
const gquad=(a,b,c,d,col,mt,ty)=>{gtri(a,b,c,col,mt,ty);gtri(a,c,d,col,mt,ty)};
const gfan=(ps,col,mt,ty)=>{for(let i=1;i<ps.length-1;i++)gtri(ps[0],ps[i],ps[i+1],col,mt,ty)};
function ribbon(e,s0,s1,o0,o1,col,mt,ty,step=6){const n=max(1,Math.ceil((s1-s0)/step));let p=ePos(e,s0);for(let i=1;i<=n;i++){const q=ePos(e,lerp(s0,s1,i/n));gquad([p.x+p.nx*o0,p.z+p.nz*o0],[q.x+q.nx*o0,q.z+q.nz*o0],[q.x+q.nx*o1,q.z+q.nz*o1],[p.x+p.nx*o1,p.z+p.nz*o1],col,mt,ty);p=q}}
const disc=(x,z,r,col,mt,ty,n=20)=>{const a=[];for(let i=0;i<n;i++)a.push([x+cos(i/n*TAU)*r,z+sin(i/n*TAU)*r]);gfan(a,col,mt,ty)};
function net(ex,col,mt,ty,filt){for(const e of EDGES)if(filt(e))ribbon(e,0,e.L,-e.hw-ex,e.hw+ex,col,mt,ty);
 for(const k in NODES){const n=NODES[k],D=n.dir.filter(d=>filt(d.e));if(!D.length)continue;disc(n.x,n.z,max(...D.map(d=>d.e.hw))+ex*.98,col,mt,ty);if(D.length<2)continue;
  for(let i=0;i<D.length;i++){const a=D[i],b=D[(i+1)%D.length];let da=(b.an-a.an+TAU)%TAU;if(da>PI*.93||da<.35)continue;const ha=a.e.hw+ex,hb=b.e.hw+ex;
   const na=[-a.dz,a.dx],nb=[b.dz,-b.dx],cr=a.dx*b.dz-a.dz*b.dx;if(abs(cr)<.15)continue;const ox=nb[0]*hb-na[0]*ha,oz=nb[1]*hb-na[1]*ha,ta=(ox*b.dz-oz*b.dx)/cr,X=[n.x+na[0]*ha+a.dx*ta,n.z+na[1]*ha+a.dz*ta],tb=(X[0]-n.x)*b.dx+(X[1]-n.z)*b.dz,R=6.5-ex*.4,p1=[X[0]+a.dx*R,X[1]+a.dz*R],p2=[X[0]+b.dx*R,X[1]+b.dz*R],ps=[[n.x,n.z],[n.x+a.dx*(ta+R),n.z+a.dz*(ta+R)]];for(let t=0;t<=8;t++){const u=t/8;ps.push([(1-u)**2*p1[0]+2*u*(1-u)*X[0]+u*u*p2[0],(1-u)**2*p1[1]+2*u*(1-u)*X[1]+u*u*p2[1]])}ps.push([n.x+b.dx*(tb+R),n.z+b.dz*(tb+R)]);gfan(ps,col,mt,ty)}}}
function paintLand(){const clip=(T,g)=>{const o=[];for(let i=0;i<T.length;i++){const a=T[i],b=T[(i+1)%T.length],ga=g[i],gb=g[(i+1)%T.length];if(ga>=0)o.push(a);if(ga>=0!==gb>=0){const t=ga/(ga-gb);o.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)])}}return o};
 for(let j=0;j<DN-1;j++){let run=-1;const flush=e=>{if(run<0)return;const x0=run*DS-WS,x1=e*DS-WS,z=j*DS-WS,y=-.012;tileAt(x0+1,z+1).quad([x0,y,z+DS],[x1,y,z+DS],[x1,y,z],[x0,y,z],C.grass,GRASS);run=-1};
  for(let i=0;i<DN-1;i++){const k=j*DN+i,ks=[k+DN,k+DN+1,k+1,k],d=ks.map(q=>DF[q]),mx=max(...d);if(mx<-24){flush(i);continue}const x=i*DS-WS,z=j*DS-WS,V=[[x,z+DS],[x+DS,z+DS],[x+DS,z],[x,z]],h=ks.map(q=>HF[q]),g=d.map((q,n)=>q-beachW(V[n][0],V[n][1])),full=min(...g)>0;
   if(full&&h.every(q=>q===0)){if(run<0)run=i;if((i+1)*DS%TILE===WS%TILE)flush(i+1);if((((i+1)*DS-WS)%TILE+TILE)%TILE===0)flush(i+1);continue}flush(i);
   const mb=tileAt(x+1,z+1),p=V.map((q,n)=>[q[0],h[n]+slopeH(d[n]),q[1]]);const T=[[0,1,2],[0,2,3]];
   const rk=rockC(x,z,h);for(const t of T){const a=t.map(q=>p[q]),ga=t.map(q=>g[q]);if(!full)mb.tri(...a.map(q=>[q[0],q[1]-.03,q[2]]),C.sand,SAND);const c=full?a:clip(a,ga);for(let n=1;n<c.length-1;n++)mb.tri(...[c[0],c[n],c[n+1]].map(q=>[q[0],q[1]-.012,q[2]]),rk??(zoneAt(x,z)===4&&h[0]+h[1]>1.5?0xa3905f:C.grass),rk==null?GRASS:PLAIN)}}flush(DN-1)}
 for(const P of TRILS)for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1],n=(p,q)=>{const x=q[0]-p[0],z=q[1]-p[1],l=hyp(x,z)||1;return[-z/l*1.15,x/l*1.15]},u=n(a,b),v=n(b,c);if(tyAt(b[0],b[1])!==2)continue;const f=(p,o,s)=>{const X=p[0]+o[0]*s,Z=p[1]+o[1]*s;return[X,terr(X,Z)+.1,Z]},mb=tileAt(b[0],b[1]);for(const[s,t]of[[-1,0],[0,1]])mb.quad(f(a,u,s),f(b,v,s),f(b,v,t),f(a,u,t),i%9<5?0xb8935f:0xad8855);const o=oi(b[0],b[1]);for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++)OCC[o+q*GN+r]=1}
 for(let j=0;j<DN-1;j++)for(let i=0;i<DN-1;i++){const k=j*DN+i;const m=[DF[k+DN],DF[k+DN+1],DF[k+1],DF[k]];if(max(...m)<-150||min(...m)>6)continue;const x=i*DS-WS,z=j*DS-WS;tileAt(x+1,z+1).quad([x,WLY,z+DS],[x+DS,WLY,z+DS],[x+DS,WLY,z],[x,WLY,z],0x23a09a,WATER,m.map(q=>[-q,0]))}
 seaMB=new MB();const F=5000;seaMB.quad([-F,-1.0,F],[F,-1,F],[F,-1,-F],[-F,-1,-F],0x23a09a,WATER,[[200,0],[200,0],[200,0],[200,0]])}
let seaMB,seaM;
// ───────── blocos carregados sob demanda
const CH=70,chunks=new Map();const chunkAt=(x,z)=>{const i=floor(x/CH),j=floor(z/CH),k=i*1000+j;let c=chunks.get(k);if(!c)chunks.set(k,c={i,j,k,desc:[],lots:[],x:(i+.5)*CH,z:(j+.5)*CH,on:false,trees:[],deco:[],cols:[],parked:[]});return c};
const BC=16,cHash=new Map(),cKey=(i,j)=>(i+500)*4096+j+500;
function hashIn(o,x0,z0,x1,z1){o.cells=[];for(let i=floor(x0/BC);i<=floor(x1/BC);i++)for(let j=floor(z0/BC);j<=floor(z1/BC);j++){const k=cKey(i,j);o.cells.push(k);(cHash.get(k)||cHash.set(k,[]).get(k)).push(o)}if(CUR)CUR.cols.push(o)}
function unhash(o){for(const k of o.cells){const l=cHash.get(k),i=l?l.indexOf(o):-1;if(i>=0)l.splice(i,1)}}
function addBox(x,z,yaw,hx,hz,h,y0=0){const b={k:0,x,z,yaw,c:cos(yaw),s:sin(yaw),hx,hz,h,y0};const r=hyp(hx,hz);hashIn(b,x-r,z-r,x+r,z+r);return b}
function addCirc(x,z,r,h,o={}){const b={k:1,x,z,r,h,y0:0,...o};hashIn(b,x-r,z-r,x+r,z+r);return b}
let nearQ=0;const near=(x,z,r,f)=>{const q=++nearQ;for(let i=floor((x-r)/BC);i<=floor((x+r)/BC);i++)for(let j=floor((z-r)/BC);j<=floor((z+r)/BC);j++){const l=cHash.get(cKey(i,j));if(l)for(const o of l)if(o.q!==q){o.q=q;f(o)}}};
const park=o=>{if(MODE==='real')CUR.parked.push(o)};
const OCC=new Uint8Array(GN*GN),oi=(x,z)=>floor(z+WS)*GN+floor(x+WS),occR=(x,z)=>OCC[oi(x,z)];
function parcelFree(x,z,yaw,w,d,sea){const c=cos(yaw),s=sin(yaw);for(let a=-w/2;a<=w/2+.1;a+=w/max(3,Math.ceil(w/2)))for(let b=-d/2;b<=d/2+.1;b+=d/max(3,Math.ceil(d/2))){const X=x+a*c+b*s,Z=z-a*s+b*c;if(shoreD(X,Z)<beachW(X,Z)+5||occR(X,Z)||terr(X,Z)>.01)return false}return true}
function occMark(x,z,yaw,w,d,m=1){const c=cos(yaw),s=sin(yaw);for(let a=-w/2-m;a<=w/2+m;a+=.8)for(let b=-d/2-m;b<=d/2+m;b+=.8)OCC[oi(x+a*c+b*s,z-a*s+b*c)]=1}
