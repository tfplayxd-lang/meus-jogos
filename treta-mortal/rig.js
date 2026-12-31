'use strict';
// ───────── Corpo 3D: tubos com o contorno e a pele da sua arte, cabeça esculpida, esqueleto, IK e tecido ─────────
const SC=1.9/1030;
const v3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2]);if(!(l>1e-7))return[0,1,0];return[a[0]/l,a[1]/l,a[2]/l]},mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
// medidas por lutador (linhas da arte original) e postura de luta
const RIGS={
 gordox:{gy:1088,neck:262,waist:505,sh:328,sw:.236,tor:[232,600],dep:[.085,.12,.15,.15,.142,.13,.135,.145],yaw:.66,rest:{rx:.7,ry:-.02,rz:-.02,lx:.34,ly:-.34,lz:.28,lean:.05}},
 myco:{gy:1078,neck:256,waist:500,sh:312,sw:.232,tor:[222,660],dep:[.08,.115,.145,.148,.135,.125,.13,.13],yaw:.6,rest:{rx:.56,ry:.3,rz:.0,lx:.22,ly:-.42,lz:.3,lean:.07}},
 guin:{gy:1075,neck:250,waist:490,sh:300,sw:.222,tor:[222,600],dep:[.08,.11,.142,.142,.13,.12,.125,.135],yaw:.74,rest:{rx:.86,ry:.06,rz:.0,lx:.2,ly:-.5,lz:.24,lean:.03}},
 rosca:{gy:1085,neck:258,waist:515,sh:325,sw:.24,tor:[232,625],dep:[.085,.12,.15,.158,.156,.15,.145,.15],yaw:.56,rest:{rx:.66,ry:-.06,rz:.02,lx:.4,ly:-.2,lz:.4,lean:.03}}};
const BN={pel:0,ch:1,hd:2,uL:3,fL:4,uR:5,fR:6,tL:7,sL:8,oL:9,tR:10,sR:11,oR:12};
const LEN={u:.3,f:.29,t:.41,s:.4},ANK=.105,HIPW=.098;
const b64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const RIGC={};
// cabeça: o recorte da sua arte com relevo (testa, nariz, bochecha); o rosto nunca é redesenhado
function buildHead(id,Y){const h=META.head[id],R=RIGS[id],[ax,ay,ix,iy,iw]=h.p,g=h.z,nx=g[0],ny=g[1],HH=g[2],V=[],I=[],AS=1.7;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=ix+iw*i/nx,y=iy+HH*j/ny,s=Math.max(0,(h.f.hl-y)/60);V.push((x-h.f.cx)*SC,(R.gy-y)*SC-Y(R.neck),g[3+j*(nx+1)+i]*SC,x,y,ax-ix*AS,ay-iy*AS,s*s)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+1,a+nx+2,a,a+nx+2,a+nx+1)}
  const gl=G.gl,o=mkVA(8,[3,2,2,1]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);
  const m=h.f.m;return{va:o.va,ni:I.length,sz:[h.W,h.H],f:h.f,hr:[ix,iy,ix+iw,iy+h.p[5]],mouthP:[(m[0]-h.f.cx)*SC,(R.gy-m[1]-m[4])*SC-Y(R.neck),.09],faceP:[0,(R.gy-185)*SC-Y(R.neck),.08]}}
function buildRig(id){if(RIGC[id])return RIGC[id];
  const D=BODY[id],R=RIGS[id],V=[],I=[],AW=2048,AH=1024,Y=y=>(R.gy-y)*SC;
  const uvr=(n,u,v)=>{const r=D.rect[n];return[(r[0]+.5+u*(r[2]-1))/AW,(r[1]+.5+v*(r[3]-1))/AH]};
  // grade de pontos -> malha com normais suaves; f(i,j) devolve {p,b,w,pb,uv}
  const grid=(ni,nj,f,a,mat,center)=>{const s=V.length/16,pt=[];for(let j=0;j<=nj;j++)for(let i=0;i<=ni;i++)pt.push(f(i/ni,j/nj,i,j));const at=(i,j)=>pt[clamp(j,0,nj)*(ni+1)+((i%ni)+ni)%ni].p;
    for(let j=0;j<=nj;j++)for(let i=0;i<=ni;i++){const q=pt[j*(ni+1)+i];let n=v3.cross(v3.sub(at(i+1,j),at(i-1,j)),v3.sub(at(i,j+1),at(i,j-1)));if(v3.len(n)<1e-9)n=v3.sub(q.p,q.c||center||[0,0,0]);n=v3.norm(n);const c=q.c||center||[0,0,0];if(v3.dot(n,v3.sub(q.p,c))<0)n=v3.mul(n,-1);const pb=q.pb||q.p;V.push(...q.p,...pb,...n,...q.uv,a,q.b===undefined?a:q.b,q.w||0,mat,0)}
    for(let j=0;j<nj;j++)for(let i=0;i<ni;i++){const k=s+j*(ni+1)+i;I.push(k,k+1,k+ni+2,k,k+ni+2,k+ni+1)}};
  const fu=(t,m)=>{const a=(t<=.5?t*2:2-t*2);return .5+.5*lerp(Math.cos(a*Math.PI),1-2*a,m)};
  const samp=(a,t)=>{const x=clamp(t)*(a.length-1),i=Math.min(a.length-2,x|0);return lerp(a[i],a[i+1],x-i)};
  // tubo genérico: eixo ax, lateral pl, profundidade dz
  const tube=(n,bone,o)=>{const g=o.tm?{...D.segs[n],t1:o.tm,w:D.segs[n].w.slice(0,Math.ceil(D.segs[n].w.length*(o.tm-D.segs[n].t0)/(D.segs[n].t1-D.segs[n].t0))+1),c:D.segs[n].c.slice(0,Math.ceil(D.segs[n].c.length*(o.tm-D.segs[n].t0)/(D.segs[n].t1-D.segs[n].t0))+1)}:D.segs[n],vk=o.tm?(o.tm-D.segs[n].t0)/(D.segs[n].t1-D.segs[n].t0):1,L=o.L,ax=o.ax||[0,-1,0],pl=o.pl||[1,0,0],dz=v3.cross(pl,v3.mul(ax,-1)),org=o.o||[0,0,0],cs=o.cs||0,ce=o.ce||0,N=o.n||22,nj=N+cs+ce,seg=o.seg||18;const wk=o.wk||1;
    grid(seg,nj,(u,_,i,j)=>{let k=1,ex=0,s;if(j<cs){const a=(1-j/cs)*Math.PI/2;k=Math.cos(a);ex=-Math.sin(a);s=0}else if(j>nj-ce){const a=(j-(nj-ce))/ce*Math.PI/2;k=Math.cos(a);ex=Math.sin(a);s=1}else s=lerp(o.s0||0,1,(j-cs)/N);if(o.s0&&j<cs)s=o.s0;
      const t=lerp(g.t0,g.t1,s),w=Math.min(samp(g.w,s)*wk,o.wmax?o.wmax(t):9),c=samp(g.c,s)*(o.ck===undefined?1:o.ck),d=(o.d?o.d(s,w):w*(o.k||.95));const th=u*TAU,cw=Math.cos(th),sw=Math.sin(th);const sq=o.sq||1;const rl=o.rl?o.rl(s,cw,sw,c,w):0;const x=(c+(w+rl)*k*Math.sign(cw)*Math.pow(Math.abs(cw),sq))+(o.lx?o.lx(t,cw):0),z=(d+rl)*k*Math.sign(sw)*Math.pow(Math.abs(sw),sq)+(o.dzf?o.dzf(s,sw,cw):0),y=t*L+ex*(o.er||Math.min(w,d))*.92;
      const p=v3.add(org,v3.add(v3.mul(ax,y),v3.add(v3.mul(pl,x),v3.mul(dz,z)))),cc=v3.add(org,v3.add(v3.mul(ax,t*L),v3.mul(pl,c)));const e={p,c:cc,uv:uvr(n,fu(u,o.m===undefined?.5:o.m),(j<cs?(1-j/cs)*(o.cv===undefined?.16:o.cv):j>nj-ce?1-(j-(nj-ce))/ce*.12:s)*vk)};
      if(o.child!==undefined&&Math.abs(y-L)<.085){e.b=o.child;e.w=.5*(1-smooth(Math.abs(y-L)/.085));e.pb=[p[0],p[1]+L,p[2]]}
      if(o.par!==undefined&&Math.abs(y)<.085){e.b=o.par;e.w=.5*(1-smooth(Math.abs(y)/.085));e.pb=[p[0],p[1]-o.pL,p[2]]}
      if(o.wf){const f=o.wf(p);e.b=f[0];e.w=f[1];e.pb=v3.add(p,f[2])}
      return e},bone,o.mat||0)};
  const bio=id==='myco';
  for(const s of['L','R']){const m=bio&&s==='L'?4:1;
    tube('u'+s,BN['u'+s],{L:LEN.u,cs:5,ce:3,seg:24,n:26,child:BN['f'+s],mat:m,k:1,ck:.35,wk:1,dzf:(t,q)=>m===4?0:q>0?.017*Math.exp(-Math.pow((t-.56)/.2,2))*q:.013*Math.exp(-Math.pow((t-.42)/.24,2))*q,lx:(t,c)=>m===4?0:.010*Math.exp(-Math.pow((t-.12)/.16,2))*c});tube('f'+s,BN['f'+s],{L:LEN.f,cs:3,ce:4,par:BN['u'+s],pL:LEN.u,mat:bio&&s==='L'?4:2,k:.93,ck:.5,n:28,er:.012,seg:22,tm:.76,wmax:t=>lerp(.09,.041,smooth((t-.3)/.42)),d:(t,w)=>w*.96,dzf:(t,q)=>bio&&s==='L'?0:.007*Math.exp(-Math.pow((t-.24)/.16,2))*Math.abs(q)*Math.sign(q)});
    tube('t'+s,BN['t'+s],{L:LEN.t,cs:4,ce:3,child:BN['s'+s],mat:0,k:1.02,ck:.2,wk:.98});tube('s'+s,BN['s'+s],{L:LEN.s,cs:3,ce:2,par:BN['t'+s],pL:LEN.t,mat:id==='gordox'?2:0,k:1,ck:.35,n:26,dzf:(t,q)=>t>.1&&t<.62&&q<0?-.018*Math.sin((t-.1)/.52*Math.PI):0});
    // bota: contorno lateral da arte vira o perfil
    const F=D.segs.foot,up=id==='gordox'?-1:1,B=BN['o'+s];grid(14,16,(u,t)=>{const t2=t,w=Math.min(samp(F.w,t2),.092),th=u*TAU,cw=Math.cos(th),sw=Math.sin(th);const e=Math.pow(Math.max(0,1-Math.pow(Math.abs(t*2-1),7)),.5),hh=lerp(w*2,.17,smooth((.42-t)/.3))*e*.98,W=lerp(.05,.062,Math.sin(t*2.6))*e*(t>.72?1-(t-.72)*1.1:1);const y=-ANK+hh*.5+hh*.5*Math.sign(sw)*Math.pow(Math.abs(sw),sw<0?.35:.8),x=W*Math.sign(cw)*Math.pow(Math.abs(cw),.8);const uu=clamp(((y+ANK)/Math.max(hh,.01)-.5)*up+.5);return{p:[x,y,lerp(-.095,.215,t)],c:[0,-ANK+hh*.5,lerp(-.095,.215,t)],uv:uvr('foot',lerp(.06,.94,uu),t)}},B,2)}
  // relevo do equipamento: tiras, cintos e lapelas ganham espessura
  const RL={gordox:[[13,.011,345,318,385,385,450,440,552,487],[13,.010,470,322,420,400,338,452],[22,.013,335,543,548,545],[11,.008,342,508,548,506],[18,.014,349,321,351,322],[21,.014,470,322,472,323],[16,.016,360,548,362,549]],
   myco:[[16,.014,372,236,388,290,402,332],[14,.013,522,236,537,300,541,400],[12,.013,308,432,560,441],[11,.012,322,470,552,478],[14,.014,330,571,545,572],[18,.017,539,357,541,358],[7,.010,482,290,482,385]],
   guin:[[15,.010,398,218,430,300,470,365,492,412],[15,.011,488,232,512,310,500,400,440,500],[13,.013,316,526,535,530],[18,.015,490,540,492,542]],
   rosca:[[26,.012,300,548,562,552],[14,.011,472,250,410,360,372,440,345,505],[12,.012,352,275,340,310,316,362],[15,.013,500,290,508,370,545,435],[9,.010,340,450,392,462],[22,.016,405,548,408,556]]}[id];
  const relief=(g,sv,px)=>{const y=lerp(R.tor[0],R.tor[1],sv),x=({gordox:438,myco:448,guin:432,rosca:430})[id]+px;let h=0;for(const l of RL){let m=1e9;for(let i=2;i<l.length-3;i+=2){const ax=l[i],ay=l[i+1],bx=l[i+2],by=l[i+3],dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy+1e-6));m=Math.min(m,Math.hypot(x-ax-dx*t,y-ay-dy*t))}h=Math.max(h,l[1]*smooth((l[0]+2.5-m)/5))}return h};
  // tronco com peito, cintura e quadril
  const wy=Y(R.waist),py=.925,T0=Y(R.tor[0]),T1=Y(R.tor[1]);
  tube('torso',BN.ch,{L:T0-T1,o:[0,T0-wy,0],n:74,cs:3,ce:2,seg:72,rl:(s,cw,sw,c,w)=>sw>0?relief(D.segs.torso,s,(c+w*cw)/SC):0,m:.12,sq:.86,ck:.12,er:.03,mat:0,d:s=>lerp(.06,samp(R.dep,s),smooth((s-.05)/.13)),dzf:(s,q,cw)=>-.05*(1-smooth((s-.03)/.13))+(q>0?(.012+.013*Math.exp(-Math.pow((Math.abs(cw||0)-.42)/.3,2)))*Math.exp(-Math.pow((s-.29)/.10,2)):-.012*Math.exp(-Math.pow((s-.25)/.16,2))),wf:p=>{const y=p[1];return[BN.pel,1-smooth((y+.07)/.15),[0,wy-py,0]]}});
  // quadril (calça)
  {const pw=[.17,.196,.19,.15,.06],pd=[.12,.135,.13,.105,.04],n='tL';grid(20,12,(u,t)=>{const w=samp(pw,t),d=samp(pd,t),a=u*TAU;return{p:[w*Math.cos(a),lerp(.1,-.17,t),d*Math.sin(a)],c:[0,lerp(.1,-.17,t),0],uv:uvr(n,fu(u,.5)*.6+.2,.3+t*.25)}},BN.pel,0)}
  if(id==='gordox'){for(const s of['R','L']){const sg=s==='R'?1:-1;tube('pad'+s,BN.ch,{L:s==='R'?.215:.155,o:[sg*(s==='R'?.088:.14),Y(300)-wy+.004,0],ax:[sg,0,0],pl:[0,sg,0],n:14,cs:2,ce:6,seg:26,k:1,d:(t,w)=>.142*Math.sqrt(1-.5*t*t),wk:1.0,ck:.75,mat:2,er:.04,m:.3})}
    for(const sg of[1,-1]){const n='plate';grid(8,8,(u,t)=>{const x=sg*(.2+t*.075),a=(u*2-1)*1.05,k=1-Math.pow(Math.abs(u*2-1),6)*.2;return{p:[x*.0+sg*(.12+.085*Math.cos(a)+t*.06),.03-t*.2*k,.155*Math.sin(a)],c:[0,-.05,0],uv:uvr(n,u,t)}},BN.pel,2)}}
  if(bio||id==='rosca'){const bx=(n,o,sz,b,ry,rz)=>{const c=Math.cos(ry),s=Math.sin(ry),q=(x,y,z)=>{const X=x*Math.cos(rz)-y*Math.sin(rz),Y2=x*Math.sin(rz)+y*Math.cos(rz);return[o[0]+X*c+z*s,o[1]+Y2,o[2]-X*s+z*c]};for(const[ax,sg]of[[2,1],[2,-1],[0,1],[0,-1],[1,1],[1,-1]])grid(2,2,(u,v)=>{const e=[0,0,0],i=(ax+1)%3,j=(ax+2)%3;e[ax]=sg*sz[ax];const U=u*2-1,W=v*2-1;e[i]=U*sz[i];e[j]=W*sz[j];const bev=1-.12*(Math.abs(U)*Math.abs(W));const p=q(e[0]*bev,e[1]*bev,e[2]*bev);return{p,c:o,uv:uvr(n,clamp(e[0]/sz[0]*.5+.5+(ax===0?e[2]/sz[2]*.3:0)),clamp(.5-e[1]/sz[1]*.5))}},b,2)};
    const wp=Y(bio?552:578)-py;if(id==='rosca'){for(const[a,n]of[[1.0,'pouch'],[1.75,'pouch'],[-1.25,'pouch'],[-2.2,'pouch']])bx(n,[Math.sin(a)*.21,wp,Math.cos(a)*.17],[.045,.06,.03],BN.pel,a,0);
   // cachimbo na mão
   const pb=BN.fL,o=[.0,-LEN.f-.05,.035];grid(14,10,(u,t)=>{const a=u*TAU,r=[.02,.036,.041,.042,.04,.044,.046,.036,.03,.028,.002][Math.round(t*10)],y=[0,-.012,-.03,-.05,-.068,-.074,-.088,-.09,-.08,-.06,-.06][Math.round(t*10)];return{p:[o[0]+r*Math.cos(a),o[1]+y,o[2]+r*Math.sin(a)],c:[o[0],o[1]-.045,o[2]],uv:uvr('pipe',fu(u,.5),1-t*.9)}},pb,2);
   const sp=t=>[o[0]-.035-t*.16,o[1]-.03-t*.03-t*t*.05,o[2]-t*.02];grid(8,10,(u,t)=>{const a=u*TAU,r=lerp(.016,.007,t),c=sp(t);return{p:[c[0]+r*Math.cos(a)*.3,c[1]+r*Math.cos(a),c[2]+r*Math.sin(a)],c,uv:uvr('pipe',.3+.3*u,.75+t*.2)}},pb,2)}
   else{for(const[a,n]of[[-1.15,'pouch'],[-.72,'pouch'],[.95,'pouch'],[1.9,'pouch'],[-2.1,'pouch']])bx(n,[Math.sin(a)*.2,wp,Math.cos(a)*.155],[.04,.066,.026],BN.pel,a,0);for(const[a,y]of[[-.62,452],[-.25,452],[.98,470]])bx('mag',[Math.sin(a)*.2,Y(y)-wy,Math.cos(a)*.15],[.034,.062,.02],BN.ch,a,0);bx('hol',[-.105,-.09,.02],[.03,.1,.045],BN.tL,-1.35,.05)}}
  // punhos com dedos
  {const h=HAND,v=b64(h.v,Int16Array),hn=b64(h.n,Int8Array),hr=b64(h.r,Int8Array),ha=b64(h.ao,Int8Array),t=b64(h.i,Uint16Array),N=h.nv;for(const sd of['L','R']){const s0=V.length/16,mir=sd==='R'?-1:1,mt=bio&&sd==='L';for(let i=0;i<N;i++){const p=[v[i]/40000*mir*.98,v[N+i]/40000,v[2*N+i]/40000],n=v3.norm([hn[i]*mir,hn[N+i],hn[2*N+i]]),g=hr[i];const k=mt?(g===2?'glo':'met'):g===1?'skn':g===2&&id==='gordox'?'dk':id==='guin'&&g===2?'dk':'glv';const q=uvr(k,clamp((p[0]+.07)/.14*.8+.1),clamp((p[1]+.38)/.19*.8+.1));V.push(...p,...p,...n,...q,BN['f'+sd],BN['f'+sd],0,mt?4:g===1?1:2,0)}for(let i=0;i<t.length;i++)I.push(t[i]+s0)}}
  // grava na placa: 15 floats por vértice
  const nv=V.length/16,F=new Float32Array(nv*15);for(let i=0;i<nv;i++)for(let j=0;j<15;j++)F[i*15+j]=V[i*16+j];
  const gl=G.gl,o=mkVA(15,[3,3,3,2,4]);gl.bufferData(gl.ARRAY_BUFFER,F,gl.STATIC_DRAW);const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,nv<65536?new Uint16Array(I):new Uint32Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);
  const rest={lean:0,chest:0,head:0,tw:0,hx:0,hy:0,rot:0,px:0,py:0,turn:1,sw:0,rx:.6,ry:.1,rz:0,rb:-1,lx:.5,ly:.1,lz:.15,lb:-1,fx:0,fy:0,fr:0,fk:0,kx:0,ky:0,fb:1,gx:0,gy:0,gr:0,gk:0,jx:0,jy:0,gb:1,...R.rest};
  return RIGC[id]={id,R,head:buildHead(id,Y),rest,va:o.va,ni:I.length,it:nv<65536?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,wy,py,shY:Y(R.sh)-wy,nkY:Y(R.neck)-wy,uvr}}
// matriz 3x4 por linhas: colunas x,y,z e origem
const M3=(x,y,z,t)=>[x[0],y[0],z[0],t[0],x[1],y[1],z[1],t[1],x[2],y[2],z[2],t[2]];
const mApp=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3],m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]];
const mMul=(a,b)=>{const o=[];for(let r=0;r<3;r++)for(let c=0;c<4;c++)o.push(a[r*4]*b[c]+a[r*4+1]*b[4+c]+a[r*4+2]*b[8+c]+(c===3?a[r*4+3]:0));return o};
const eul=(rz,ry,t)=>{const c=Math.cos(rz),s=Math.sin(rz),a=Math.cos(ry),b=Math.sin(ry);return[c*a,-s,c*b,t[0],s*a,c,s*b,t[1],-b,0,a,t[2]]};
function boneTo(A,B,front,L){const d=v3.sub(B,A),l=v3.len(d)||.01,y=v3.mul(d,-1/l);let z=v3.sub(front,v3.mul(y,v3.dot(front,y)));if(v3.len(z)<.05)z=v3.sub([.3,.9,.2],v3.mul(y,v3.dot([.3,.9,.2],y)));z=v3.norm(z);const x=v3.cross(y,z);return M3(x,v3.mul(y,l/L),z,A)}
function ik3(A,T,l1,l2,pole,st){let d=v3.sub(T,A),l=v3.len(d);const mx=(l1+l2)*st;if(l>mx){d=v3.mul(d,mx/l);l=mx}if(l<.1){d=v3.mul(v3.norm(d),.1);l=.1}const S=Math.max(1,l/((l1+l2)*.997)),a=l1*S,b=l2*S,u=v3.mul(d,1/l),x=(a*a-b*b+l*l)/(2*l),h=Math.sqrt(Math.max(0,a*a-x*x));let p=v3.sub(pole,v3.mul(u,v3.dot(pole,u)));p=v3.norm(p);return[v3.add(A,v3.add(v3.mul(u,x),v3.mul(p,h))),v3.add(A,d)]}
const BB=new Array(13);
function solve(R,P,out){const Q=R.R,q={};
  const tw=-P.tw*.8,cy=Q.yaw+tw,pyw=Q.yaw+tw*.42,hyw=clamp(.06+P.tw*.16+Math.sin(W2.now*.8+1)*.05,-.2,.26);
  const pc=[P.hx,R.py+P.hy,0],pel=eul(-P.lean*.35,pyw,pc);const wst=mApp(pel,[0,R.wy-R.py,0]),ch=eul(-(P.lean+P.chest),cy,wst);
  q.pel=pc;q.waist=wst;q.neck=mApp(ch,[0,R.nkY,-.01]);q.sR=mApp(ch,[Q.sw,R.shY,0]);q.sL=mApp(ch,[-Q.sw,R.shY,0]);
  const hr=-(P.lean+P.chest)*.45-P.head;const cf=[ch[2],ch[6],ch[10]],cx=[ch[0],ch[4],ch[8]],pf=[pel[2],pel[6],pel[10]],px=[pel[0],pel[4],pel[8]];
  const AL=LEN.u+LEN.f;const arm=(S,x,y,z,sd,b)=>{const ex=smooth((x-.35)/.6),T=[S[0]+x*AL,S[1]+y*AL,lerp(q.neck[2]+z,.02*sd,ex)];if(x<.1&&y<-.3)T[2]=S[2]+sd*-.05+z*.3;const up=smooth((y-.55)/.4);const pole=v3.add(v3.add(v3.mul(cx,sd*lerp(.55,.9,up)),v3.mul(cf,lerp(-.35,.25,up))),[0,lerp(-1,-.15,up),0]);const[E,H]=ik3(S,T,LEN.u,LEN.f,pole,1.13);const f=v3.norm(v3.add(v3.mul(cf,.45),[0,.12,1]));return[E,H,f]};
  let fr,fl;[q.eR,q.hR,fr]=arm(q.sR,P.rx,P.ry,P.rz,1);[q.eL,q.hL,fl]=arm(q.sL,P.lx,P.ly,P.lz,-1);
  q.pR=mApp(pel,[HIPW,-.115,0]);q.pL=mApp(pel,[-HIPW,-.115,0]);const GL=LEN.t+LEN.s;
  const leg=(H,gx,gy,gz,k,x,y,sd,rs)=>{const T=v3.mix([gx,gy+ANK,gz],[H[0]+x*GL,H[1]+y*GL,lerp(gz*.5,.03,Math.abs(x))],k);const kf=v3.norm(v3.add(v3.add(v3.mul(pf,.8),v3.mul(px,sd*.45)),[rs*.35+.25*k,.25*k,.1]));const[K,A]=ik3(H,T,LEN.t,LEN.s,kf,1.08);return[K,A,kf]};
  let kr,kl;[q.kR,q.aR,kr]=leg(q.pR,.3+P.fx,P.fy,-.07,P.fk,P.kx,P.ky,1,1);[q.kL,q.aL,kl]=leg(q.pL,-.33+P.gx,P.gy,.16,P.gk,P.jx,P.jy,-1,0);
  const B=BB;B[0]=pel;B[1]=ch;B[2]=ch;B[3]=boneTo(q.sL,q.eL,fl,LEN.u);B[4]=boneTo(q.eL,q.hL,fl,LEN.f);B[5]=boneTo(q.sR,q.eR,fr,LEN.u);B[6]=boneTo(q.eR,q.hR,fr,LEN.f);
  B[7]=boneTo(q.pL,q.kL,kl,LEN.t);B[8]=boneTo(q.kL,q.aL,kl,LEN.s);B[10]=boneTo(q.pR,q.kR,kr,LEN.t);B[11]=boneTo(q.kR,q.aR,kr,LEN.s);
  const foot=(K,A,kf,k,g,r)=>{const sh=v3.norm(v3.sub(K,A));let z=v3.norm(v3.mix(g,v3.add(v3.sub(kf,v3.mul(sh,v3.dot(kf,sh))),v3.mul(sh,-.25)),k));let y=v3.norm(v3.mix([0,1,0],sh,k));y=v3.norm(v3.sub(y,v3.mul(z,v3.dot(y,z))));return M3(v3.cross(y,z),y,z,A)};
  const lift=v=>clamp(v*4);B[12]=foot(q.kR,q.aR,kr,Math.max(P.fk,lift(P.fy)*.35),[.88,0,.48]);B[9]=foot(q.kL,q.aL,kl,Math.max(P.gk,lift(P.gy)*.35),[.5,0,.86]);
  // giro do corpo e queda
  const an=(1-P.turn)*Math.PI/2,c=Math.cos(P.rot),s=Math.sin(P.rot);const ro=[c,-s,0,pc[0]-c*pc[0]+s*pc[1],s,c,0,pc[1]-s*pc[0]-c*pc[1],0,0,1,0],ty=eul(0,an,[P.px,P.py,0]),rt=mMul(ty,ro);
  for(const k in q)q[k]=mApp(rt,q[k]);for(let i=0;i<13;i++){const m=mMul(rt,B[i]);out.set(m,i*12)}
  // a cabeça acompanha o corpo mas mantém os olhos na luta, como um lutador que "marca" a cabeça no giro
  const m=eul(hr+P.rot,hyw,q.neck);out.set(m,24);q.mouth=mApp(m,R.head.mouthP);q.face=mApp(m,R.head.faceP);const g=Array.from(out.subarray(48,60));q.pipe=mApp(g,[0,-.43,.035]);
  return q}
// ───────── tecido: aba, saia do quimono e pontas da faixa (Verlet) ─────────
class Cloth{constructor(o){Object.assign(this,o);const n=(this.nx+1)*(this.ny+1);this.p=new Float32Array(n*3);this.o=new Float32Array(n*3);this.on=false}
 step(dt,B,q,dx,face){const{nx,ny,p,o,p0}=this,W=nx+1;const m=Array.from(B.subarray(0,12));const pin=[];for(let i=0;i<=nx;i++)pin.push(mApp(m,p0(i/nx,0)));if(!this.on||Math.abs(p[0]-pin[0][0])+Math.abs(p[1]-pin[0][1])>.9){for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const a=mApp(m,p0(i/nx,j/ny)),k=(j*W+i)*3;p.set(a,k);o.set(a,k)}this.on=true}
  const g=-9.5*dt*dt,sh=-dx*face;const caps=[[q.pL,q.kL,.115],[q.pR,q.kR,.115],[q.kL,q.aL,.09],[q.kR,q.aR,.09]];
  for(let i=0;i<=nx;i++){p.set(pin[i],i*3);o.set(pin[i],i*3)}
  for(let k=W;k<W*(ny+1);k++){const a=k*3;for(let c=0;c<3;c++){const v=(p[a+c]-o[a+c])*.965;o[a+c]=p[a+c];p[a+c]+=v+(c===1?g:c===0?sh*.75:Math.sin(W2.now*2.1+k)*.00012)}}
  const lk=(a,b,L)=>{const i=a*3,j=b*3;let x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2];const d=Math.hypot(x,y,z)||1e-5,e=(d-L)/d*.5;x*=e;y*=e;z*=e;const wa=a<W?0:b<W?2:1,wb=b<W?0:a<W?2:1;p[i]+=x*wa;p[i+1]+=y*wa;p[i+2]+=z*wa;p[j]-=x*wb;p[j+1]-=y*wb;p[j+2]-=z*wb};
  for(let it=0;it<5;it++){for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const k=j*W+i;if(j<ny)lk(k,k+W,this.ly);if(j&&i<nx)lk(k,k+1,this.lx*(1+(this.fl||0)*j/ny));if(j<ny-1)lk(k,k+W*2,this.ly*2)}
   for(let k=W;k<W*(ny+1);k++){const a=k*3;for(const[A,Bq,r]of caps){const d=[Bq[0]-A[0],Bq[1]-A[1],Bq[2]-A[2]],l=d[0]*d[0]+d[1]*d[1]+d[2]*d[2],t=clamp(((p[a]-A[0])*d[0]+(p[a+1]-A[1])*d[1]+(p[a+2]-A[2])*d[2])/l),x=p[a]-A[0]-d[0]*t,y=p[a+1]-A[1]-d[1]*t,z=p[a+2]-A[2]-d[2]*t,e=Math.hypot(x,y,z)||1e-4;if(e<r){const f=(r-e)/e;p[a]+=x*f;p[a+1]+=y*f;p[a+2]+=z*f}}}}}
 emit(M,f){const{nx,ny,p}=this,W=nx+1,at=(i,j)=>{const k=(clamp(j,0,ny)*W+clamp(i,0,nx))*3;return[p[k],p[k+1],p[k+2]]},N=[],F=f.face;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)N.push(v3.norm(v3.cross(v3.sub(at(i+1,j),at(i-1,j)),v3.sub(at(i,j-1),at(i,j+1)))));
  const w=(i,j)=>{const a=at(i,j);return[a[0]*F+f.x,Math.max(.01,a[1]+f.y),a[2]]},n=(i,j)=>{const a=N[j*W+i];return[a[0]*F,a[1],a[2]]};for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const u0=this.uv(i/nx,j/ny),u1=this.uv((i+1)/nx,(j+1)/ny);M.q([w(i,j+1),w(i+1,j+1),w(i+1,j),w(i,j)],[[u0[0],u1[1]],[u1[0],u1[1]],[u1[0],u0[1]],[u0[0],u0[1]]],this.col||[1,1,1],[n(i,j+1),n(i+1,j+1),n(i+1,j),n(i,j)])}}}
let W2={now:0};
function mkCloth(R){const id=R.id,u=R.uvr,L=[];if(id==='gordox'){for(const s of[1,-1])L.push(new Cloth({nx:4,ny:9,lx:.04,ly:.046,p0:(a,b)=>[(a-.5)*.16,.0-b*.42,s*(.15+b*.02)],uv:(a,b)=>u('flap',a,b),col:s<0?[.8,.8,.8]:[1,1,1]}))}
 if(id==='guin'){for(const s of[1,-1])L.push(new Cloth({nx:12,ny:4,lx:.047,ly:.05,fl:.12,p0:(a,b)=>{const t=lerp(-1.62,1.62,a);return[Math.sin(t)*(.196+b*.03),.06-b*.2,Math.cos(t)*(.15+b*.03)*s]},uv:(a,b)=>u('skirt',.02+a*.96,b),fl2:1}));for(const x of[.02,.07])L.push(new Cloth({nx:1,ny:7,lx:.04,ly:.042,p0:(a,b)=>[x+a*.04,.09-b*.3,.165],uv:(a,b)=>u('tail',.35+a*.5,.3+b*.68),col:[.9,.9,.9]}))}
 if(id==='rosca'){for(const s of[1,-1])L.push(new Cloth({nx:5,ny:8,lx:.036,ly:.036,p0:(a,b)=>[(a-.5)*.18,.02-b*.29,s*(.16+b*.02)],uv:(a,b)=>u('flap',a,b)}));for(const c of[1.05,-1.05,2.1,-2.1])L.push(new Cloth({nx:4,ny:4,lx:.05,ly:.044,p0:(a,b)=>{const t=c+(a-.5)*1.05;return[Math.sin(t)*(.205+b*.04),.02-b*.18,Math.cos(t)*(.165+b*.04)]},uv:(a,b)=>u('panel',a,b)}));L.push(new Cloth({nx:1,ny:8,lx:.045,ly:.036,p0:(a,b)=>[.03+a*.045,.06-b*.29,.185],uv:(a,b)=>u('tail',a,b)}))}
 return L}
