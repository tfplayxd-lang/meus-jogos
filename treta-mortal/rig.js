'use strict';
// ───────── Boneco 2.5D: a arte original em peças, com volume, luz e esqueleto; o rosto é o da arte ─────────
const SC=1.9/1030;
const v3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2]);if(!(l>1e-7))return[0,1,0];return[a[0]/l,a[1]/l,a[2]/l]},mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const RIGS={
 gordox:{cx:440,gy:1088,neck:[430,258],waist:[440,505],pel:[440,585],sL:[312,328],eL:[205,425],hL:[232,275],sR:[575,322],eR:[650,475],hR:[648,630],pL:[350,650],kL:[262,825],aL:[258,995],pR:[530,650],kR:[592,845],aR:[672,1045]},
 myco:{cx:425,gy:1078,neck:[472,255],waist:[440,500],pel:[445,590],sL:[312,308],eL:[196,408],hL:[222,585],sR:[572,322],eR:[655,415],hR:[628,258],pL:[385,650],kL:[292,815],aL:[190,1000],pR:[525,650],kR:[622,795],aR:[612,985]},
 guin:{cx:430,gy:1075,neck:[452,250],waist:[430,480],pel:[430,570],sL:[312,290],eL:[218,435],hL:[372,452],sR:[555,312],eR:[628,412],hR:[590,265],pL:[365,650],kL:[285,805],aL:[192,1005],pR:[525,650],kR:[635,790],aR:[608,962]},
 rosca:{cx:430,gy:1105,neck:[432,258],waist:[438,515],pel:[438,600],sL:[318,325],eL:[250,470],hL:[226,340],sR:[578,328],eR:[640,482],hR:[478,474],pL:[345,655],kL:[272,815],aL:[172,1010],pR:[525,655],kR:[578,830],aR:[552,985],pipe:[228,262]}};
const ORDER={gordox:['tL','oL','sL','oR','tR','sR','uR','torso','padR','head','fR','uL','padL','fL']};ORDER.myco=ORDER.guin=ORDER.rosca=['oL','tL','sL','oR','tR','sR','uR','torso','head','fR','uL','fL'];
const LZ={fL:.13,uL:.09,padL:.1,fR:.1,uR:0,padR:.05,sL:.05,tL:.03,oL:.06,tR:-.02,sR:-.02,oR:-.02,head:.04,torso:0},VS=11;
const ap=(m,p)=>[m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]];
const rotAbout=(a,p,q=p)=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,-s,c,q[0]-c*p[0]+s*p[1],q[1]-s*p[0]-c*p[1]]};
const mul2=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
function boneM(A0,B0,A,B){const d0=[B0[0]-A0[0],B0[1]-A0[1]],d=[B[0]-A[0],B[1]-A[1]],t0=Math.atan2(d0[1],d0[0]),t=Math.atan2(d[1],d[0]),s=clamp(Math.hypot(...d)/Math.hypot(...d0),.5,1.35),c0=Math.cos(t0),s0=Math.sin(t0),c=Math.cos(t),q=Math.sin(t),a=c*s*c0+q*s0,b=q*s*c0-c*s0,e=c*s*s0-q*c0,f=q*s*s0+c*c0;return[a,b,e,f,A[0]-a*A0[0]-e*A0[1],A[1]-b*A0[0]-f*A0[1],t-t0]}
const RIGC={};
function buildRig(id){if(RIGC[id])return RIGC[id];
  const R=RIGS[id],m=META.rig[id],J={};for(const k in R)if(Array.isArray(R[k]))J[k]=[(R[k][0]-R.cx)*SC,(R.gy-R[k][1])*SC];
  const mo=m.f.m;J.mouth=[(mo[0]-R.cx)*SC,(R.gy-mo[1]-mo[4])*SC];J.face=[(m.f.cx-R.cx)*SC,(R.gy-190)*SC];
  const L={},side=(a,b,c)=>{const d=[c[0]-a[0],c[1]-a[1]],e=[b[0]-a[0],b[1]-a[1]];return{l1:Math.hypot(...e),l2:Math.hypot(c[0]-b[0],c[1]-b[1]),b:d[0]*e[1]-d[1]*e[0]>=0?1:-1}};
  L.aL=side(J.sL,J.eL,J.hL);L.aR=side(J.sR,J.eR,J.hR);L.gL=side(J.pL,J.kL,J.aL);L.gR=side(J.pR,J.kR,J.aR);
  const AR=L.aR.l1+L.aR.l2,AL=L.aL.l1+L.aL.l2;
  const rest={lean:0,chest:0,head:0,tw:0,hx:0,hy:0,rot:0,px:0,py:0,turn:1,sw:0,rx:(J.hR[0]-J.sR[0])/AR,ry:(J.hR[1]-J.sR[1])/AR,rz:0,rb:L.aR.b,lx:(J.hL[0]-J.sL[0])/AL,ly:(J.hL[1]-J.sL[1])/AL,lz:0,lb:L.aL.b,fx:0,fy:0,fr:0,fk:0,kx:0,ky:0,fb:L.gR.b,gx:0,gy:0,gr:0,gk:0,jx:0,jy:0,gb:L.gL.b};
  const BL={uL:'eL',fL:'eL',uR:'eR',fR:'eR',tL:'kL',sL:'kL',tR:'kR',sR:'kR'},V=[],I=[],AS=1.7;
  for(const k of ORDER[id]){const[ax,ay,,,ix,iy,iw]=m.p[k],g=m.z[k],nx=g[0],ny=g[1],H=g[2],s0=V.length;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=ix+iw*i/nx,y=iy+H*j/ny,p=[(x-R.cx)*SC,(R.gy-y)*SC];let w=0,sg=0;
      if(BL[k]){const jt=J[BL[k]];w=.5*(1-smooth(Math.hypot(p[0]-jt[0],p[1]-jt[1])/(52*SC)))}
      else if(k==='torso'){w=1-smooth((J.waist[1]+45*SC-p[1])/(95*SC));sg=Math.max(0,(J.pel[1]-.05-p[1])/.5);sg*=sg}
      else if(k==='head'){sg=Math.max(0,(m.f.hl-y)/60);sg*=sg}
      V.push({k,p,z:g[3+j*(nx+1)+i]*SC,x,y,ox:ax-ix*AS,oy:ay-iy*AS,w,sg})}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=s0+j*(nx+1)+i;I.push(a,a+1,a+nx+2,a,a+nx+2,a+nx+1)}}
  const gl=G.gl,va=mkVA(VS,[3,2,2,2,2]),ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);
  const h=m.p.head;return RIGC[id]={id,J,L,rest,V,ni:I.length,va:va.va,vb:va.vb,sz:[m.W,m.H],f:m.f,hr:[h[4],h[5],h[4]+h[6],h[5]+h[7]],newB:()=>new Float32Array(V.length*VS)}}
function ik(A,T,L,b,st){let d=[T[0]-A[0],T[1]-A[1]],l=Math.hypot(...d);const mx=(L.l1+L.l2)*st;if(l>mx){d=[d[0]*mx/l,d[1]*mx/l];l=mx}if(l<.04){l=.04;d=[.04,0]}
  const S=Math.max(1,l/((L.l1+L.l2)*.995)),a=L.l1*S,c=L.l2*S,l2=Math.max(l,Math.abs(a-c)*1.02),x=(a*a-c*c+l2*l2)/(2*l2)*(l/l2),h=Math.sqrt(Math.max(0,a*a-x*x)),u=[d[0]/l,d[1]/l];
  return[[A[0]+u[0]*x-u[1]*h*b,A[1]+u[1]*x+u[0]*h*b],[A[0]+d[0],A[1]+d[1]]]}
const MATE={uL:'fL',fL:'uL',uR:'fR',fR:'uR',tL:'sL',sL:'tL',tR:'sR',sR:'tR'},QZ={hL:.2,hR:.18,eL:.14,eR:.1,mouth:.13,pipe:.2,aL:.08,kL:.07};
function solve(R,P,B){const J=R.J,q={},pelM=mul2([1,0,0,1,P.hx,P.hy],rotAbout(-P.lean*.35,J.pel)),wa=ap(pelM,J.waist),tw=1-Math.abs(P.tw)*.12;
  let chM=rotAbout(-(P.lean+P.chest),J.waist,wa);chM=mul2(chM,[tw,0,0,1,J.waist[0]*(1-tw)+P.tw*.04,0]);
  q.sR=ap(chM,[J.sR[0]+Math.max(0,P.tw)*.1,J.sR[1]]);q.sL=ap(chM,[J.sL[0]+Math.max(0,-P.tw)*.22,J.sL[1]]);q.neck=ap(chM,J.neck);q.waist=wa;q.pel=ap(pelM,J.pel);
  const lr=R.L.aR,ll=R.L.aL,AR=lr.l1+lr.l2,AL=ll.l1+ll.l2;[q.eR,q.hR]=ik(q.sR,[q.sR[0]+P.rx*AR,q.sR[1]+P.ry*AR],lr,P.rb,1.22);[q.eL,q.hL]=ik(q.sL,[q.sL[0]+P.lx*AL,q.sL[1]+P.ly*AL],ll,P.lb,1.22);
  // as mãos nunca tampam o rosto: se passarem na frente, desviam para fora
  q.face=ap(rotAbout(-(P.lean+P.chest)*.5-P.head,J.neck,q.neck),J.face);const off=(h,s)=>{let x=h[0]-q.face[0],y=h[1]-q.face[1];const l=Math.hypot(x,y),r=.27;if(l>=r)return h;const k=1-l/r;x+=s*.12*k;y-=.05*k;const m=Math.hypot(x,y)||1;return[q.face[0]+x/m*r,q.face[1]+y/m*r]};
  {const h=off(q.hR,1),g=off(q.hL,-1);if(h!==q.hR)[q.eR,q.hR]=ik(q.sR,h,lr,P.rb,1.22);if(g!==q.hL)[q.eL,q.hL]=ik(q.sL,g,ll,P.lb,1.22)}
  q.pR=ap(pelM,J.pR);q.pL=ap(pelM,J.pL);const gr=R.L.gR,gl=R.L.gL,GR=gr.l1+gr.l2,GL=gl.l1+gl.l2;
  const tR=[lerp(J.aR[0]+P.fx,q.pR[0]+P.kx*GR,P.fk),lerp(J.aR[1]+P.fy,q.pR[1]+P.ky*GR,P.fk)],tL=[lerp(J.aL[0]+P.gx,q.pL[0]+P.jx*GL,P.gk),lerp(J.aL[1]+P.gy,q.pL[1]+P.jy*GL,P.gk)];
  [q.kR,q.aR]=ik(q.pR,tR,gr,P.fb,1.12);[q.kL,q.aL]=ik(q.pL,tL,gl,P.gb,1.12);
  const M={torso:chM,head:rotAbout(-(P.lean+P.chest)*.5-P.head,J.neck,q.neck)};M.padR=M.padL=chM;
  for(const[k,a,b]of[['uR','sR','eR'],['fR','eR','hR'],['uL','sL','eL'],['fL','eL','hL'],['tR','pR','kR'],['sR','kR','aR'],['tL','pL','kL'],['sL','kL','aL']])M[k]=boneM(J[a],J[b],q[a],q[b]);
  const wr=x=>{while(x>Math.PI)x-=TAU;while(x<-Math.PI)x+=TAU;return x};
  M.oR=rotAbout(wr(M.sR[6])*P.fk+P.fr,J.aR,q.aR);M.oL=rotAbout(wr(M.sL[6])*P.gk+P.gr,J.aL,q.aL);
  q.mouth=ap(M.head,J.mouth);q.pipe=J.pipe?ap(M.fL,J.pipe):q.hL;
  // o relevo aparece quando o lutador torce o tronco; nos giros completos a silhueta vira
  let c=Math.cos((1-P.turn)*Math.PI/2);c=(c<0?-1:1)*Math.max(.72,Math.abs(c));const by=clamp(.1+P.tw*.26+Math.sin(W2.now*1.1)*.035,-.38,.42),hyw=clamp(.07+P.tw*.12+Math.sin(W2.now*.8+1)*.05,-.2,.24);
  const root=mul2([c,0,0,1,P.px,P.py],rotAbout(P.rot,J.pel)),AN={},hsw=clamp(P.sw*.12,-.03,.03)+Math.sin(W2.now*2.1)*.0025;for(const k in M)AN[k]=M[k].length>6?M[k][6]:Math.atan2(M[k][1],M[k][0]);
  const cb=Math.cos(by),sb=Math.sin(by),ch=Math.cos(hyw),sh=Math.sin(hyw),px=q.pel[0],hx=q.face[0];let o=0;
  for(const v of R.V){let a=ap(M[v.k],v.p),z=v.z+LZ[v.k];
    if(v.k==='torso'){if(v.w<1){const b=ap(pelM,v.p);a=[lerp(b[0],a[0],v.w)+v.sg*P.sw,lerp(b[1],a[1],v.w)+v.sg*Math.abs(P.sw)*.25]}}
    else if(v.k==='head'){const dx=a[0]-hx;a[0]=hx+dx*ch+(v.z-.055)*sh+v.sg*hsw;z=v.z*ch-dx*sh+LZ.head}
    else if(v.w>0){const b=ap(M[MATE[v.k]],v.p);a=[lerp(a[0],b[0],v.w),lerp(a[1],b[1],v.w)]}
    if(v.k!=='head'){const f=clamp((v.p[1]-.25)/.6),zc=v.k==='torso'?v.z-.06:LZ[v.k]*.6;a[0]+=((a[0]-px)*(cb-1)+zc*sb)*f}
    a=ap(root,a);B[o]=a[0];B[o+1]=a[1];B[o+2]=z-.05;B[o+3]=v.x;B[o+4]=v.y;B[o+5]=v.ox;B[o+6]=v.oy;B[o+7]=AN[v.k]+P.rot;B[o+8]=v.k==='head'?1:0;B[o+9]=v.p[0];B[o+10]=v.p[1];o+=VS}
  for(const k in q){const p=ap(root,q[k]);q[k]=[p[0],p[1],QZ[k]||.05]}
  return q}
let W2={now:0};
