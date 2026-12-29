// ===== MAPA EDITADO: o que o jogador tirou, colocou ou trocou (roda tambem no trabalhador) =====
const MKEY='brazukasmapa';let EDT=null,EX=new Map();const PECAS=new Map(),FONTE=new Map();
function normE(o){o=o&&typeof o=='object'?o:{};return{v:o.v||{},n:o.n||{},r:Array.isArray(o.r)?o.r:[],a:Array.isArray(o.a)?o.a:[],q:o.q||{}}}
{let o=null;try{o=self.EDTX||JSON.parse(localStorage.getItem(MKEY))}catch(e){}EDT=normE(o)}
const CSE=128;let cseV=0;
function indexaE(cs,nn){cseV=nn;EX.clear();PECAS.clear();const g=k=>{let e=EX.get(k);if(!e)EX.set(k,e={r:[],a:[]});return e};for(const r of EDT.r)g(r[1]*nn+r[0]).r.push(r);EDT.a.forEach((a,n)=>{g(floor(a.z/cs)*nn+floor(a.x/cs)).a.push(a)});for(const k in EDT.q)g(+k).q=EDT.q[k]}
const sigE=k=>{const e=EX.get(k);return e?JSON.stringify([e.r,e.a.map(a=>[a.t,a.x,a.z,a.a,a.s,a.y,a.v,a.f]),e.q]):''};
MB.prototype.mete=function(u,n){if(this.n+n>this.cap){while(this.n+n>this.cap)this.cap*=2;const b=new ArrayBuffer(this.cap*28);new Uint8Array(b).set(this.u.subarray(0,this.n*28));this.b=b;this.f=new Float32Array(b);this.u=new Uint8Array(b);this.s=new Int8Array(b)}this.u.set(u.subarray(0,n*28),this.n*28);this.n+=n};
// gira, estica e leva os vertices (28 bytes cada) para o lugar
function levaV(u,n,e,o){const r=o||new Uint8Array(n*28);if(r!==u)r.set(u.subarray(0,n*28));const f=new Float32Array(r.buffer,r.byteOffset,n*7),s=new Int8Array(r.buffer,r.byteOffset,n*28),C=cos(e.a||0),S=sin(e.a||0),k=e.s||1,y=e.y||0;for(let i=0;i<n;i++){const j=i*7,x=f[j]*k,z=f[j+2]*k,q=i*28,a=s[q+12],b=s[q+14];f[j]=e.x+x*C-z*S;f[j+1]=f[j+1]*k+y;f[j+2]=e.z+x*S+z*C;s[q+12]=a*C-b*S;s[q+14]=a*S+b*C}return r}
const pontoE=(e,x,z)=>{const C=cos(e.a||0),S=sin(e.a||0),k=e.s||1;return[e.x+(x*C-z*S)*k,e.z+(x*S+z*C)*k]};
function poeE(B,A,p,e){const k=e.s||1,a=e.a||0;if(p.n)B.mete(levaV(p.u,p.n,e),p.n);const C=cos(a),S=sin(a),D=(x,z)=>[x*C-z*S,x*S+z*C];
 for(const o of p.cols){const q=pontoE(e,o.x,o.z),c={...o,x:q[0],z:q[1],hx:o.hx*k,hz:o.hz*k,h:o.h*k+(e.y||0),r:o.r*k,c:o.c*C-o.s*S,s:o.c*S+o.s*C};if(o.d){const w=pontoE(e,o.d.x,o.d.z),m=D(o.d.nx,o.d.nz);c.d={...o.d,x:w[0],z:w[1],nx:m[0],nz:m[1]}}A.cols.push(c)}
 for(const[L,M]of[[p.lamps,A.lamps],[p.por,A.por]])for(let i=0;i<L.length;i+=2)M.push(...pontoE(e,L[i],L[i+1]));
 for(const o of p.park){const q=pontoE(e,o[0],o[1]);A.park.push([q[0],q[1],o[2]+a,...o.slice(3)])}
 for(const o of p.lug){const q=pontoE(e,o.x,o.z),l={...o,x:q[0],z:q[1],a:o.a+a,ed:1};for(const w of['hx','hz','X','Z'])if(o[w])l[w]=o[w]*k;if(o.O)l.O=o.O.map(w=>[w[0]*k,w[1]*k]);A.lug.push(l)}}
// junta pecas soltas que se encostam num objeto so
function juntaE(B,P,mk){const f=B.f,O=[];for(const[a,b]of P){if(b<=a)continue;let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;for(let i=a;i<b;i++){const j=i*7,x=f[j],y=f[j+1],z=f[j+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}const c=y1<.34;if(c&&(a<mk||max(x1-x0,z1-z0)>46))continue;O.push({b:[x0,y0,z0,x1,y1,z1],r:[a,b],c,p:-1})}
 O.sort((a,b)=>a.b[0]-b.b[0]);const ac=i=>{while(O[i].p>=0)i=O[i].p;return i},ex=.1;for(let i=0;i<O.length;i++){const A=O[i];for(let j=i+1;j<O.length;j++){const D=O[j];if(D.b[0]>A.b[3]+ex)break;if(A.c!=D.c||D.b[2]>A.b[5]+ex||D.b[5]<A.b[2]-ex||D.b[1]>A.b[4]+ex||D.b[4]<A.b[1]-ex)continue;const p=ac(i),q=ac(j);if(p==q)continue;const m=O[p].g||(O[p].g=[...O[p].b]),n=O[q].g||(O[q].g=[...O[q].b]),u=[0,1,2].map(k=>min(m[k],n[k])).concat([3,4,5].map(k=>max(m[k],n[k])));if(max(u[3]-u[0],u[5]-u[2])>130)continue;O[q].p=p;O[p].g=u}}
 const M=new Map();O.forEach((o,i)=>{const p=ac(i);let g=M.get(p);if(!g)M.set(p,g={k:o.c?'chao':'peca',b:O[p].g||o.b,rs:[]});g.rs.push(o.r)});for(const g of M.values()){g.rs.sort((a,b)=>a[0]-b[0]);const L=[g.rs[0]];for(const r of g.rs.slice(1)){const u=L[L.length-1];if(r[0]==u[1])L[L.length-1]=[u[0],r[1]];else L.push(r)}g.rs=L}return[...M.values()]}
const casaE=(O,k,x,z)=>{let b=null,m=.7;for(const o of O)if(o.k==k){const d=hypot((o.b[0]+o.b[3])/2-x,(o.b[2]+o.b[5])/2-z);if(d<m){m=d;b=o}}return b};
// recorta um objeto pronto (vertices, paredes, postes de luz) e centra em 0,0
function cortaE(D,o,morto){const cx=(o.b[0]+o.b[3])/2,cz=(o.b[2]+o.b[5])/2;let n=0;for(const[a,b]of o.rs)n+=b-a;let u=new Uint8Array(n*28),q=0;for(const[a,b]of o.rs)for(let i=a;i<b;){if(morto&&morto[i]){i++;continue}let j=i+1;while(j<b&&!(morto&&morto[j]))j++;u.set(D.u.subarray(i*28,j*28),q*28);q+=j-i;i=j}const f=new Float32Array(u.buffer);for(let i=0;i<q;i++){f[i*7]-=cx;f[i*7+2]-=cz}
 const L=(A,g)=>{const r=[];for(const[a,b]of g||[])for(let i=a;i<b;i++)r.push(A[i]);return r},P2=A=>A.map((v,i)=>v-(i%2?cz:cx));
 return{u:u.subarray(0,q*28),n:q,cx,cz,cols:L(D.cols,o.cs).filter(Boolean).map(c=>({...c,x:c.x-cx,z:c.z-cz,ch:undefined,d:c.d?{...c.d,x:c.d.x-cx,z:c.d.z-cz}:undefined})),lamps:P2(L(D.lamps,o.ls)),por:P2(L(D.por,o.ps)),park:L(D.park,o.qs).map(p=>[p[0]-cx,p[1]-cz,...p.slice(2)]),lug:L(D.lug,o.gs).map(l=>({...l,x:l.x-cx,z:l.z-cz}))}}
