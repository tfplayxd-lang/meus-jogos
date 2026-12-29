// ===== CORPO REALISTA: malha com ossos, captura de movimento e roupas =====
// malhas e animacoes em 3dados.js (corpo CC0 MakeHuman, movimentos CMU mocap)
const HMN=(()=>{
const bin=(()=>{const s=atob(CORPO_B),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer})(),D=CORPO,NB=24,B={Hips:0,Spine:1,Spine1:2,Spine2:3,Neck:4,Head:5,LS:6,LA:7,LF:8,LH:9,LU:10,LL:11,LP:12,LT:13,RS:14,RA:15,RF:16,RH:17,RU:18,RL:19,RP:20,RT:21,LD:22,RD:23},PAI=D.par,CL=D.cl;
for(const k in CL){const c=CL[k];c.Q=new Int16Array(bin,c.q,c.n*88);c.H=new Int16Array(bin,c.h,c.n*3)}
// ----- shader: mesma saida do shader do jogo, mas com pele de 3 ossos -----
const VSK=`#version 300 es
precision highp float;precision highp int;layout(location=0)in vec4 p;layout(location=1)in vec4 n;layout(location=2)in vec4 c;layout(location=3)in vec2 u;layout(location=4)in vec4 i0;layout(location=5)in vec4 i1;layout(location=6)in vec4 i2;layout(location=7)in vec4 i3;layout(location=8)in uvec4 b;layout(location=9)in vec4 w;
uniform mat4 VP,SM;uniform float T,ALT;uniform highp sampler2D BT;out vec3 W,N;out vec3 C;out vec2 U;out vec4 S;flat out int M;flat out float K,FL;out float LY,MU;out vec4 SG;
vec3 up(float f){return vec3(floor(f/65536.),floor(mod(f,65536.)/256.),mod(f,256.))/255.;}
void main(){int row=int(i3.x+.5);vec3 q=p.xyz*2.184533,m=normalize(n.xyz);M=int(c.a*255.+.5);K=200.;FL=0.;MU=0.;LY=q.y*1.85/ALT;U=M>=40?u:vec2(u.x,u.y*2.2);
 float gd=i1.z;if(abs(gd)>.001&&abs(gd)<.9){float y=LY,t=smoothstep(.82,1.04,y)*(1.-smoothstep(1.3,1.5,y));q+=vec3(m.x*.09,0.,m.z*(m.z>0.?.17:.08))*gd*t*step(abs(q.x),.26*ALT/1.85)+m*gd*.035*(1.-smoothstep(1.5,1.6,y));}
 if(M==21&&LY>.84)q-=vec3(m.x,0.,m.z)*.020*smoothstep(.84,.93,LY);vec4 r0=vec4(0),r1=vec4(0),r2=vec4(0);for(int k=0;k<3;k++){float g=w[k];if(g<.01)continue;int j=int(b[k])*3;r0+=g*texelFetch(BT,ivec2(j,row),0);r1+=g*texelFetch(BT,ivec2(j+1,row),0);r2+=g*texelFetch(BT,ivec2(j+2,row),0);}
 vec4 h=vec4(q,1.);q=vec3(dot(r0,h),dot(r1,h),dot(r2,h));m=vec3(dot(r0.xyz,m),dot(r1.xyz,m),dot(r2.xyz,m));q=vec3(q.z,q.y,-q.x);m=vec3(m.z,m.y,-m.x);
 if(i1.x!=0.){float c1=cos(i1.x),s1=sin(i1.x);q.yz=vec2(q.y*c1-q.z*s1,q.y*s1+q.z*c1);m.yz=vec2(m.y*c1-m.z*s1,m.y*s1+m.z*c1);}
 q*=i1.w;if(i1.y!=0.){float c1=cos(i1.y),s1=sin(i1.y);q.xy=vec2(q.x*c1-q.y*s1,q.x*s1+q.y*c1);m.xy=vec2(m.x*c1-m.y*s1,m.x*s1+m.y*c1);}
 C=c.rgb;if(M>=20&&M<24)C=up(i2[M-20]);if(M>30&&M<37)C=up(i2[0]);if(M>=40)C=up(i2[2]);C*=max(.35,p.w);SG=vec4((LY-1.24)*2.6,p.x*2.1845*(p.z>0.?3.4:4.6),LY,i3.y);
 float a=i0.w,cs=cos(a),sn=sin(a);W=vec3(q.x*cs-q.z*sn,q.y,q.x*sn+q.z*cs)+i0.xyz;N=vec3(m.x*cs-m.z*sn,m.y,m.x*sn+m.z*cs);S=SM*vec4(W+N*.05,1.);gl_Position=VP*vec4(W,1.);}`;
const PRK=prog(VSK,FS),PDK=prog(VSK,FSD);
const NR=256,BT=gl.createTexture(),BD=new Float32Array(NR*NB*12);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,BT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,NB*3,NR);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
const SKT=gl.createTexture();gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D_ARRAY,SKT);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,11,gl.RGBA8,1024,1024,2);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);{const u=new Uint8Array(1024*1024*4);for(let i=0;i<u.length;i+=4){u[i]=171;u[i+1]=122;u[i+2]=94;u[i+3]=255}for(const l of[0,1])gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,l,1024,1024,1,gl.RGBA,gl.UNSIGNED_BYTE,u);gl.generateMipmap(gl.TEXTURE_2D_ARRAY)}
CORPO_P.forEach((s,l)=>{const im=new Image();im.onload=()=>{gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D_ARRAY,SKT);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,l,1024,1024,1,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D_ARRAY)};im.src=s});gl.activeTexture(gl.TEXTURE0);
// ----- montagem do personagem a partir das opcoes antigas -----
const NK={k0:1,k1:1};
function receita(o,nome){const sx=NK[nome]?'K':o.f?'F':'M',L=[],esc=new Set(),p=(n,c,m)=>L.push([n,c,m]),top=o.top||20,pn=o.pn||21,her=/^(dito|nanda)/.test(nome);
 const longa=(o.sl===2)||o.vest&&o.sl===2;const hide=(...r)=>r.forEach(q=>esc.add(q));
 if(!o.bare){if(o.dress){p(o.reg?'regata':'camiseta',0,top);p(o.long?'saiona':'saia',0,top);hide(1,6)}
  else if(o.jkt){p(o.crop?'crop':'camiseta',0,20);p('jaqueta',o.jkt,o.jm??39);hide(1,2,3)}
  else if(o.aberta&&!her){p('regata',o.sub||0xf1ede3,39);p('aberta',0,top);hide(1,2)}
  else if(o.sl===2){p('manga',0,top);hide(1,2,3,4)}
  else if(o.crop)p('crop',0,top);
  else if(o.reg||o.sl===0){p('regata',0,top);hide(1)}
  else{p('camiseta',0,top);hide(1,2)}
  if(o.vest){p('colete',o.vest,o.refl?0:39);if(o.refl)p('faixa',0,0)}if(o.avental)p('colete',o.avental,39)}
 if(o.skirt){p(o.long?'saiona':'saia',0,o.skirt);hide(6)}else if(o.dress){}else if(o.short){p('bermuda',0,pn);hide(6,sx=='F'?6:7)}else{p('calca',0,pn);hide(6,7,8)}
 if(o.chin||o.sh===22){if(o.chin){p('chinelo',o.sh||0x2a2624,18);p('tira',o.sh||0x2a2624,18)}}else{p('tenis',o.boot||o.sh||0x2a2624,o.boot?18:0);p('sola',o.boot?0x141414:o.salto?o.sh:0xf0eee8,18);if(o.boot){if(o.short||o.skirt)p('cano',o.boot,18)}hide(9)}
 if(o.hair&&!o.full&&!o.helm){if(o.cap===undefined&&!o.straw&&!o.buc)p('cabelo',0,23);if(o.hair==2||o.hair==9)p('cabelao',0,23)}if(o.beard&&sx=='M'&&!o.full)p('barba',0,23);return{sx,L,esc,her}}
const CB=(sx)=>{const S=D.c[sx],a=S.cab[0],b=S.cab[1];return[(a[2]+b[2])/2,(b[2]-a[2])/2,(b[0]-a[0])/2,b[1]]};
const cache={};
function malha(nome){const c=cache[nome];if(c)return c;const hi=nome[0]=='h'&&nome[1]=='_',k=nome.replace(/^[hl]_/,''),o=PEDO[k],R=receita(o,k),S=D.c[R.sx],P=[];const pg=n=>hi&&S.hi[n]||S.lo[n];
 P.push([pg('corpo'),0xffffff,R.sx=='F'||R.sx=='K'&&o.f?41:40,R.esc],[pg('olhos'),0,-1]);for(const[n,co,m]of R.L)if(n!='faixa'){const q=pg(n);if(q)P.push([q,co,m])}
 // acessorios antigos (chapeu, mochila, oculos...) presos nos ossos
 const ac=PEDX({...o,ac:1,sx:R.sx}),AU=ac.n?ac.fin():null,na=ac.n||0;let nv=na,ni=na;for(const q of P){nv+=q[0].n;if(q[3])for(const r of q[0].r)ni+=q[3].has(r[0])?0:r[2];else ni+=q[0].t}
 const V=new ArrayBuffer(nv*28),u8=new Uint8Array(V),i16=new Int16Array(V),dv=new DataView(V),I=new Uint16Array(ni);let v0=0,j=0;
 for(const[q,co,m,esc]of P){const src=new Uint8Array(bin,q.v,q.n*24);for(let i=0;i<q.n;i++){const s=i*24,d=(v0+i)*28;for(let k=0;k<24;k++)u8[d+k]=src[s+k];let c=co,mm=m;if(m<0){const t=dv.getUint16(d+12,true)/65535;c=t<.25?0xe8e2dc:t<.75?0x3a2010:0x0a0808;mm=t>.7?30:0}u8[d+24]=c>>16;u8[d+25]=c>>8&255;u8[d+26]=c&255;u8[d+27]=mm}const ix=new Uint16Array(bin,q.i,q.t);if(esc){for(const r of q.r)if(!esc.has(r[0]))for(let k=0;k<r[2];k++)I[j++]=ix[r[1]+k]+v0}else for(let k=0;k<q.t;k++)I[j++]=ix[k]+v0;v0+=q.n}
 if(na){const f=new Float32Array(AU.buffer,AU.byteOffset,na*7),b8=new Uint8Array(AU.buffer,AU.byteOffset,na*28),n8=new Int8Array(AU.buffer,AU.byteOffset,na*28),[hc,hx,hz,ht]=CB(R.sx),e=S.alt/1.865;
  for(let i=0;i<na;i++){const x=f[i*7],y=f[i*7+1],z=f[i*7+2],kk=n8[i*28+15],d=(v0+i)*28;let X,Y,Z,b0=5,b1=5,w=1;if(y>1.53||kk==9){// cabeca antiga: centro x 0, meio 0.1 x 0.079, topo 1.842
     X=hc+(x+.002)*hx/.099;Z=z*hz/.079*1.02;Y=ht+(y-1.842)*(.128*e)/.127}
    else{const t=(y-.95)/.5;Y=S.cin-.0*e+t*(S.H[4][1]-.055*e-S.cin);const cx=S.H[3][2]*.5+S.H[0][2]*.5;X=cx+.028*e+x*1.06*e;Z=z*1.04*e;b0=y>1.22?3:y>1.05?2:0;b1=b0==3?2:b0==2?1:0;w=.8;if(y<.8&&Math.abs(z)<.17){b0=0;b1=0}}
   i16[d/2]=round(-Z*15000);i16[d/2+1]=round(Y*15000);i16[d/2+2]=round(X*15000);i16[d/2+3]=32000;const nn=[n8[i*28+12],n8[i*28+13],n8[i*28+14]];u8[d+8]=-nn[2];u8[d+9]=nn[1];u8[d+10]=nn[0];dv.setUint16(d+12,clamp(f[i*7+5],0,1)*65535,true);dv.setUint16(d+14,clamp(f[i*7+6]/2.2,0,1)*65535,true);u8[d+16]=b0;u8[d+17]=b1;u8[d+18]=0;u8[d+20]=w*255;u8[d+21]=255-(w*255|0);u8[d+22]=0;for(let k=0;k<4;k++)u8[d+24+k]=b8[i*28+16+k];I[j++]=v0+i}}
 const vao=gl.createVertexArray(),bf=gl.createBuffer(),ib=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,u8,gl.STATIC_DRAW);const at=(l,n,t,nr,o,it)=>{gl.enableVertexAttribArray(l);it?gl.vertexAttribIPointer(l,n,t,28,o):gl.vertexAttribPointer(l,n,t,nr,28,o)};at(0,4,gl.SHORT,true,0);at(1,4,gl.BYTE,true,8);at(3,2,gl.UNSIGNED_SHORT,true,12);at(8,4,gl.UNSIGNED_BYTE,false,16,1);at(9,4,gl.UNSIGNED_BYTE,true,20);at(2,4,gl.UNSIGNED_BYTE,true,24);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,IB);for(let i=0;i<4;i++){gl.enableVertexAttribArray(4+i);gl.vertexAttribPointer(4+i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(4+i,1)}gl.bindVertexArray(null);
 return cache[nome]={vao,t:I.length,sx:R.sx,alt:S.alt,sk:1}}
// ----- quaternions em vetor corrido -----
const qm=(o,oi,a,ai,b,bi)=>{const ax=a[ai],ay=a[ai+1],az=a[ai+2],aw=a[ai+3],bx=b[bi],by=b[bi+1],bz=b[bi+2],bw=b[bi+3];o[oi]=aw*bx+ax*bw+ay*bz-az*by;o[oi+1]=aw*by-ax*bz+ay*bw+az*bx;o[oi+2]=aw*bz+ax*by-ay*bx+az*bw;o[oi+3]=aw*bw-ax*bx-ay*by-az*bz};
const rot=(q,i,x,y,z,o)=>{const a=q[i],b=q[i+1],c=q[i+2],w=q[i+3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);o[0]=x+w*tx+b*tz-c*ty;o[1]=y+w*ty+c*tx-a*tz;o[2]=z+w*tz+a*ty-b*tx};
const nz_=v=>{const l=hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]},cr_=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt_=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sb_=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const de=(a,b)=>{a=nz_(a);b=nz_(b);const c=cr_(a,b),d=1+dt_(a,b),l=hypot(c[0],c[1],c[2],d)||1;return[c[0]/l,c[1]/l,c[2]/l,d/l]},rx=a=>[sin(a/2),0,0,cos(a/2)],ry=a=>[0,sin(a/2),0,cos(a/2)],rz=a=>[0,0,sin(a/2),cos(a/2)],mq=(a,b)=>{const o=[0,0,0,0];qm(o,0,a,0,b,0);return o};
// base: braco e perna retos para baixo, medidos em cada corpo
const ZP={};for(const s in D.c){const H=D.c[s].H,z=ZP[s]={},d=(a,b)=>sb_(H[b],H[a]);for(const[l,g]of[['L',1],['R',-1]]){z[l+'A']=de(d(B[l+'A'],B[l+'F']),[g*.13,-1,.0]);const f=de(d(B[l+'F'],B[l+'H']),[g*.02,-1,.10]);z[l+'F']=f;z[l+'U']=de(d(B[l+'U'],B[l+'L']),[g*.035,-1,.0]);z[l+'L']=de(d(B[l+'L'],B[l+'P']),[g*.02,-1,-.03]);const m=l=='L'?0:1,ax=nz_(cr_(d(B[l+'H'],B[l+'D']),D.c[s].pal[m]));z['e'+l]=ax}z.k=H[0][1]/D.c.M.H[0][1];z.e=(sx=>sx=='M'?1.85/1.865:sx=='F'?1.74/1.643:1.80/1.33)(s);z.tor=H[B.LP][1]}
// fase de cada passada: angulo da coxa esquerda, para as marchas casarem
for(const n of['andar','trotar','correr','ferido']){const c=CL[n];let a=0,b=0;const o=[0,0,0];for(let i=0;i<c.n-1;i++){const q=[0,1,2,3].map(k=>c.Q[i*88+40+k]/32000);rot(q,0,0,-1,0,o);const t=i/(c.n-1)*TAU;a+=o[2]*cos(t);b+=o[2]*sin(t)}c.fs=atan2(b,a)/TAU;c.st=c.v*c.d}
const Qa=new Float32Array(100),Qb=new Float32Array(100),Qc=new Float32Array(100),PS=new Float32Array(72),tv=[0,0,0];
// indices 0..95 quaternions globais, 96..98 quadril
function amo(n,t,o){const c=CL[n],m=c.n-1;let f=c.l?((t%1)+1)%1*m:clamp(t,0,1)*m;const i=min(m-1,floor(f)),k=f-i,A=c.Q,a=i*88,b=a+88;for(let j=0;j<88;j+=4){const x0=A[a+j],y0=A[a+j+1],z0=A[a+j+2],w0=A[a+j+3],x1=A[b+j],y1=A[b+j+1],z1=A[b+j+2],w1=A[b+j+3],s=x0*x1+y0*y1+z0*z1+w0*w1<0?-k:k,e=1-k,x=x0*e+x1*s,y=y0*e+y1*s,z=z0*e+z1*s,w=w0*e+w1*s,l=1/sqrt(x*x+y*y+z*z+w*w);o[j]=x*l;o[j+1]=y*l;o[j+2]=z*l;o[j+3]=w*l}for(let j=0;j<3;j++)o[96+j]=(c.H[i*3+j]*(1-k)+c.H[i*3+3+j]*k)/8000}
function mis(o,b,k,i0=0,i1=88){if(k<=0)return;for(let j=i0;j<i1;j+=4){const s=o[j]*b[j]+o[j+1]*b[j+1]+o[j+2]*b[j+2]+o[j+3]*b[j+3]<0?-k:k,e=1-k,x=o[j]*e+b[j]*s,y=o[j+1]*e+b[j+1]*s,z=o[j+2]*e+b[j+2]*s,w=o[j+3]*e+b[j+3]*s,l=1/sqrt(x*x+y*y+z*z+w*w);o[j]=x*l;o[j+1]=y*l;o[j+2]=z*l;o[j+3]=w*l}if(i1>=88)for(let j=96;j<99;j++)o[j]+=(b[j]-o[j])*k}
const pre=(o,j,q)=>{qm(tq,0,q,0,o,j*4);for(let k=0;k<4;k++)o[j*4+k]=tq[k]},tq=[0,0,0,0],poeQ=(o,j,q)=>{for(let k=0;k<4;k++)o[j*4+k]=q[k]};
// ----- marcha: parado, andar, trotar, correr -----
function marcha(o,v,f,t){const A=CL.andar,B_=CL.trotar,C_=CL.correr;if(v<A.v){amo('parado',t/CL.parado.d,o);const k=ss(.05,1,v/A.v);if(k>0){amo('andar',f+A.fs,Qb);mis(o,Qb,k)}return lerp(A.st*.8,A.st,k)}const per=(a,b,k)=>v*lerp(a.d,b.d,k);if(v<B_.v){const k=clamp((v-A.v)/(B_.v-A.v),0,1);amo('andar',f+A.fs,o);amo('trotar',f+B_.fs,Qb);mis(o,Qb,k);return per(A,B_,k)}const k=clamp((v-B_.v)/(C_.v-B_.v),0,1);amo('trotar',f+B_.fs,o);amo('correr',f+C_.fs,Qb);mis(o,Qb,k);return v<C_.v?per(B_,C_,k):lerp(C_.st,v*C_.d,.45)}
// angulos das poses do jogo: pernas [coxa,joelho] e bracos [ombro,cotovelo]; e = esquerda, d = direita
function perna(ps,R,g,v,A){switch(ps){case 3:return[1.95,-2.5];case 6:case 32:return[1.2,-1.45];case 7:return R?[.4,-.85]:[-.18,-.2];case 29:return R?[.1,-.12-.5*v]:[-.06,-.1];case 31:return R?[-.1,-.6]:[.5,-.6];case 2:return R?[-.35,-.38]:[.42,-.38];case 11:case 17:return[1.5,-1.5];case 18:return[.1,-.15];case 12:return R?[-.1,-1.6]:[1.5,-1.6];case 22:case 24:case 26:return R?[-.32,-.36]:[.36,-.36];case 23:return R?[lerp(-.2,1.62,v),-lerp(1.5,.06,v)]:[.02,-.2];case 25:return R?[-.4,-.3]:[.25,-.3];case 27:return[(R?1:-1)*sin(T*5+g)*.35+1.2,-.5]}return null}
function braco(ps,r,g,v){switch(ps){case 19:return r?[1.45,.08]:null;case 21:return[.7+sin(T*4+g)*.25,.7];case 22:return r?[1.05,2.15]:[lerp(1.1,1.62,v),lerp(2.1,.04,v)];case 23:case 24:return[r?1.02:1.2,2.15];case 26:return r?[lerp(.3,2.35,v),lerp(1.7,1,v)]:[1.1,2.1];case 25:return[.55,.7];case 27:return[1.2+sin(T*5+g+(r?0:3.1))*.6,.5];case 28:return[1.25,.75+sin(T*9+g)*.22];case 2:return r?[lerp(.7,1.62,v),lerp(2,.05,v)]:[.95,1.9];case 3:return[2.5,1.5];case 4:return r?[1.15,.95]:null;case 5:return r?null:[2.75+sin(T*9)*.28,.35];case 6:return[.95,.35];case 7:return[r?2.3:-.7,.5];case 29:return[.1,.3];case 30:return[2.35+sin(T*3+g*5)*.08,2.25];case 31:return[1.02+sin(T*13)*.05,.62];case 32:return[lerp(.95,2.2,v),lerp(.35,1.75,v)];case 8:return[g+(r?0:PI),.2];case 9:return[2.85,.3];case 10:return[1.2+sin(T*7+g+(r?0:3.1))*.9,1.2];case 11:return[.55,.9];case 17:{const z=r?ss(.55,.85,sin(T*.9+g*3)):0;return[lerp(r?.8:.55,1.45,z),lerp(r?1:.9,2.15,z)]}case 18:return[2.75+sin(T*9+g*4)*.3,.35];case 12:return[.95+sin(T*6)*.12,.45];case 13:return r?[.55+sin(T*3.1+g*7)*.35,1.35]:null;case 14:return[.72,.75];case 15:return r?[.75,2.35]:null;case 16:return r?[1.35+sin(T*5)*.15,.5]:[1.1,.5]}return null}
const BX={3:-.5,11:-.42,17:-.42,12:-.42},LIVRE={3:1,6:1,7:1,8:1,11:1,17:1,27:1,29:1,32:1,12:1,31:0},MEX={12:.35,25:-.12,24:-.13,22:-.13,26:-.13,11:.02,31:.35};
function membros(o,z,s,ps,g,v,yaw){// bracos por angulo
 for(const l of['L','R']){const a=braco(ps,l=='R',g,v);if(!a)continue;const Y=ry(yaw),u=mq(Y,mq(rz((l=='L'?1:-1)*(ps==14?-.28:ps==9||ps==18?.18:.04)),mq(rx(-a[0]),z[l+'A']))),i=ps==14||ps==22||ps==23||ps==24||ps==26||ps==2||ps==15||ps==16?(l=='L'?-1:1)*(ps==14?1:.38):0,f=mq(Y,mq(ry(i),mq(rx(-(a[0]+a[1])),z[l+'F'])));poeQ(o,B[l+'A'],u);poeQ(o,B[l+'F'],f);poeQ(o,B[l+'H'],f)}}
// mira: as duas maos vao ate a arma
function ikB(o,z,s,l,al,pol){const H=D.c[s].H,a=B[l+'A'],b=B[l+'F'],h=B[l+'H'],S=[PS[a*3],PS[a*3+1],PS[a*3+2]],l1=hypot(...sb_(H[b],H[a])),l2=hypot(...sb_(H[h],H[b]));let d=sb_(al,S),L=hypot(...d);const m=(l1+l2)*.99;if(L>m){d=d.map(v=>v*m/L);L=m}const x=nz_(d),c=clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),q=sqrt(1-c*c),k=dt_(pol,x),y=nz_([pol[0]-x[0]*k,pol[1]-x[1]*k,pol[2]-x[2]*k]),E=[0,1,2].map(i=>S[i]+x[i]*l1*c+y[i]*l1*q),W=[0,1,2].map(i=>S[i]+x[i]*L);poeQ(o,a,de(sb_(H[b],H[a]),sb_(E,S)));const f=de(sb_(H[h],H[b]),sb_(W,E));poeQ(o,b,f);poeQ(o,h,mq(de(sb_(W,E),[sin(0),.02,1]),f))}
function fk(o,s){const H=D.c[s].H;for(let i=0;i<NB;i++){const a=PAI[i];if(a<0){PS[0]=o[96];PS[1]=o[97];PS[2]=o[98];continue}const h=H[i],g=H[a];rot(o,a*4,h[0]-g[0],h[1]-g[1],h[2]-g[2],tv);PS[i*3]=PS[a*3]+tv[0];PS[i*3+1]=PS[a*3+1]+tv[1];PS[i*3+2]=PS[a*3+2]+tv[2]}}
const ST=new WeakMap();let lin=0;
const RIF=h=>h===P?P.w>1&&AMI(P.w):h&&(h.rif||h.wk==5||h.wk==2);
// monta a pose de uma pessoa e escreve uma linha na textura de ossos. a = dados da instancia, i = inicio dela
function pose(a,i,id,s){const r=lin++;if(r>=NR){a[i+12]=NR-1;return}const z=ZP[s],o=Qa,ps0=a[i+14]|0,g=a[i+12],am=a[i+13],pv=a[i+15],sc=a[i+7]*z.e;let ps=ps0,S=id&&ST.get(id);const nov=!S;if(id&&!S){S={q:new Float32Array(100),ps:-1,fd:0,x:a[i],z:a[i+2],T:T,f:random(),v:0,s:random()*9,mt:-1};ST.set(id,S)}
 let v=am>.18?max(0,(am-.2)/.165)/sc:0,fz=g/TAU,re=1,dt=0;
 if(S){dt=T-S.T;if(dt>0&&dt<.25){const dx=a[i]-S.x,dz=a[i+2]-S.z,d=hypot(dx,dz)/dt/sc;if(d<14){S.v+=(d-S.v)*min(1,dt*12);if(d>.3)S.re=dx*cos(a[i+3])+dz*sin(a[i+3])<-.3*hypot(dx,dz)?-1:1}else S.v=v}else if(dt!=0||nov){S.v=v}if(am<.02&&S.v<.35)S.v*=.8;v=S.v;re=S.re||1;S.x=a[i];S.z=a[i+2];S.T=T;fz=S.f}
 const tt=T+(S?S.s*3:g),st=marcha(o,ps==8||ps==27?0:v,fz,tt);if(S)S.f+=re*v*dt/st;const gs=ps?0:pv|0;
 // morte com captura de movimento
 let mor=0;if(S&&(ps==29||ps==25||ps==12)&&(id.st=='down'||id===P&&P.down)&&!(id.st=='maca')){if(S.mt<0)S.mt=nov&&(id.t||0)>1?T-9:T;const n=id.drm?'morred':'morrec',c=CL[n],t=(T-S.mt)/c.d*(id.drm?1.6:1.25);amo(n,t,o);const af=id.frt&&!id.drm;a[i+5]=0;a[i+4]=0;a[i+1]-=id===P?.16:.12;if(af)a[i+3]+=PI;mor=1;ps=290;a[i+13]=min(.62,.3+(T-S.mt)*.12)}else{if(S&&S.mt>=0){S.mt=-1}if(S&&id.hp>(S.hm||0))S.hm=id.hp;a[i+13]=S&&id.hp!==undefined&&id.hp<S.hm*(id===P?.4:.7)?.42:0}
 if(id&&id.menor)a[i+13]=0;
 if(!mor&&ps!=10&&ps!=29){rot(o,20,0,0,1,tv);const e=clamp((-tv[1]-.03)*.9,-.5,.5);rot(o,20,1,0,0,tv);for(const[j,w]of[[4,.4],[5,1]]){const h=-e*w/2,q=sin(h);pre(o,j,[tv[0]*q,tv[1]*q,tv[2]*q,cos(h)])}}
 if(!mor){if(ps==10)amo('dancar',tt/CL.dancar.d,o);else if(ps==0&&gs==3){const q=rx(.16);for(const j of[1,2,3])pre(o,j,q);const w=rx(.30);for(const j of[4,6,7,8,9,14,15,16,17])pre(o,j,w);pre(o,5,rx(.12))}
  o[96]*=z.k;o[97]*=z.k;o[98]*=z.k;
  if(ps&&ps!=10){const L=perna(ps,false,g,pv,am),R=perna(ps,true,g,pv,am);let tw=(ps==2?.35*pv:ps==22?-.25*pv:0),lean=MEX[ps]||0;if(ps==23)lean=-.3*pv;
   if(L){if(v>.5&&(ps==22||ps==24||ps==26||ps==2||ps==25));else{for(const[l,q]of[['L',L],['R',R]]){const h=rx(-q[0]),k=rx(-(q[0]+q[1])),e=(l=='L'?1:-1)*(ps==11||ps==17||ps==6||ps==32?.13:ps==24||ps==22||ps==26?.10:.02);poeQ(o,B[l+'U'],mq(rz(e),mq(h,z[l+'U'])));poeQ(o,B[l+'L'],mq(rz(e*.3),mq(k,z[l+'L'])));const f=LIVRE[ps]&&ps!=11&&ps!=17&&ps!=12?rx(-(q[0]+q[1])*.6):[0,0,0,1];poeQ(o,B[l+'P'],f);poeQ(o,B[l+'T'],f)}o[97]=D.c[s].H[0][1]+(BX[ps]||0)*D.c[s].alt/1.85;o[96]=0;o[98]=0}}
   if(tw||lean){const q=mq(ry(tw),rx(lean));for(const j of[1,2,3])pre(o,j,q);const w=mq(ry(tw*.3),rx(lean*.3));pre(o,4,w);pre(o,5,w);for(const j of[6,7,8,9,14,15,16,17])pre(o,j,q)}
   membros(o,z,s,ps,g,pv,tw);
   if(L&&!LIVRE[ps]){fk(o,s);const m=min(PS[B.LP*3+1],PS[B.RP*3+1]);o[97]+=z.tor-m}}
  if(ps==1||ps==19&&0){// tronco de lado, maos na arma
   const rif=RIF(id),q=ry(rif?-.5:-.12);for(const j of[1,2,3])pre(o,j,ry((rif?-.5:-.12)*(j/3)));for(const j of[6,14])pre(o,j,q);fk(o,s);const e=1/z.e,k=S&&id.atk>0?min(1,id.atk*6):0,x=(.56-k*.03)*e,y=1.40*e,hR=[-.035*e,y-.075*e,x-.075*e],hL=rif?[.0,y-.05*e,x+.20*e]:[.02*e,y-.09*e,x-.06*e];ikB(o,z,s,'R',hR,[-.6,-1,.05]);ikB(o,z,s,'L',hL,[.6,-1,.05])}}
 // passagem suave de uma pose para outra
 if(S){const kp=ps;if(S.ps!=kp){if(S.ps>=0&&!nov){S.p0||(S.p0=new Float32Array(100));S.p0.set(S.q);S.fd=1;S.fr=mor?7:(ps==2||ps==22||ps==23||ps==26)?14:5}S.ps=kp}if(S.fd>0){S.fd-=dt*S.fr;if(S.fd>0){mis(o,S.p0,ss(0,1,S.fd),0,88)}}S.q.set(o)}
 const cu=ps==1||ps==19||ps==2||ps==22||ps==23||ps==24||ps==26||ps==31?1.25:ps==9||ps==5||ps==18?.05:v>2.2?1.5:.45;for(const[l,g]of[['L',1],['R',1]]){const e=z['e'+l],h=cu/2;tq2[0]=e[0]*sin(h);tq2[1]=e[1]*sin(h);tq2[2]=e[2]*sin(h);tq2[3]=cos(h);qm(o,B[l+'D']*4,o,B[l+'H']*4,tq2,0)}
 fk(o,s);if(S){S.mx=PS[51];S.my=PS[52];S.mz=PS[53];S.sc=sc}
 const H=D.c[s].H,E=z.e;let k=r*NB*12;for(let j=0;j<NB;j++,k+=12){const b=j*4,x=o[b],y=o[b+1],y2=o[b+2],w=o[b+3],h=H[j],m00=1-2*(y*y+y2*y2),m01=2*(x*y-y2*w),m02=2*(x*y2+y*w),m10=2*(x*y+y2*w),m11=1-2*(x*x+y2*y2),m12=2*(y*y2-x*w),m20=2*(x*y2-y*w),m21=2*(y*y2+x*w),m22=1-2*(x*x+y*y);BD[k]=m00*E;BD[k+1]=m01*E;BD[k+2]=m02*E;BD[k+3]=(PS[j*3]-(m00*h[0]+m01*h[1]+m02*h[2]))*E;BD[k+4]=m10*E;BD[k+5]=m11*E;BD[k+6]=m12*E;BD[k+7]=(PS[j*3+1]-(m10*h[0]+m11*h[1]+m12*h[2]))*E;BD[k+8]=m20*E;BD[k+9]=m21*E;BD[k+10]=m22*E;BD[k+11]=(PS[j*3+2]-(m20*h[0]+m21*h[1]+m22*h[2]))*E}
 a[i+12]=r}
const tq2=[0,0,0,0];
// posicao da mao direita no mundo, do quadro anterior
function mao(id,a,x,y,z){const S=ST.get(id);if(!S||S.mx===undefined)return null;const fx=S.mz*S.sc,fz=-S.mx*S.sc;return[x+cos(a)*fx-sin(a)*fz,y+S.my*S.sc,z+sin(a)*fx+cos(a)*fz]}
return{PRK,PDK,malha,
 prepara(LQ,HQ){lin=0;for(const k in LQ){const m=MESH[k];if(!m||!m.sk)continue;const g=malha(k),a=LQ[k],h=HQ[k]||[];for(let i=0,j=0;i<a.length;i+=16,j++)pose(a,i,h[j],g.sx)}if(lin){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,BT);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,NB*3,min(NR,lin),gl.RGBA,gl.FLOAT,BD,0)}},
 desenha(u,L){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,BT);gl.uniform1i(u.BT,4);if(u.SKT){gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D_ARRAY,SKT);gl.uniform1i(u.SKT,5)}for(const[k,f,n]of L){const m=malha(k);gl.uniform1f(u.ALT,m.alt);gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,IB);for(let i=0;i<4;i++)gl.vertexAttribPointer(4+i,4,gl.FLOAT,false,64,f*64+i*16);gl.drawElementsInstanced(gl.TRIANGLES,m.t,gl.UNSIGNED_SHORT,0,n)}},mao,ST,cache,CL,ZP}})();
