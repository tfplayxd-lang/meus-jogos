// tira a planta da cidade (predios, piscinas, quarteiroes, costa) para pintar o mapa: node mapa1.js inicio fim saida.json
const fs=require('fs'),S=__dirname+'/../src/',[,,A,B_,OUT]=process.argv;
eval(['0core.js','1edt.js','2city.js'].map(f=>fs.readFileSync(S+f,'utf8')).join('\n')+`;{
const R=[];for(let j=${A};j<${B_};j++)for(let i=0;i<NC;i++){const c=cell(i,j);let r=null,sea=1;for(const p of [[c.cx,c.cz],...c.sd.map(s=>s.a)])if(land(p[0],p[1])>-20)sea=0;if(sea)continue;try{r=build(i,j)}catch(e){}
const L=[],T=[];for(const o of (r&&r.cols)||[]){const a=atan2(o.s,o.c);if(o.d&&!o.d.ab||o.d){const k={casa:0,barraco:1,mansao:2,loja:3,predio:4}[o.d.k]??4;L.push([o.x,o.z,o.hx,o.hz,a,k])}else if(!o.o&&o.h>2.3&&o.hx>1.7&&o.hz>1.7)L.push([o.x,o.z,o.hx,o.hz,a,5]);else if(o.o&&o.hx>=.2&&o.h>=2.9)T.push([Math.round(o.x),Math.round(o.z)])}
for(const l of (r&&r.lug)||[])if(l.k=='pisc'&&l.hx)L.push([l.x,l.z,l.hx,l.hz,l.a,6]);
R.push({i,j,t:SITES[c.si][0],n:SITES[c.si][1],u:c.poi?'poi:'+c.poi.k:c.lm?'lm:'+c.lm.k:usoQ(c),any:!!c.any,P:c.sd.map(s=>[Math.round(s.a[0]),Math.round(s.a[1])]),L:L.map(o=>o.map(v=>+v.toFixed(2))),T})}
fs.writeFileSync(${JSON.stringify(OUT)},JSON.stringify(R));
if(${A}==0){const n=3072,q=MAPS/n,G=new Int16Array(n*n/4),Z=new Uint8Array(n*n/16);for(let y=0;y<n/2;y++)for(let x=0;x<n/2;x++)G[y*n/2+x]=clamp(Math.round(land((x+.5)*q*2,(y+.5)*q*2)*4),-32000,32000);for(let y=0;y<n/4;y++)for(let x=0;x<n/4;x++)Z[y*n/4+x]=dist((x+.5)*q*4,(y+.5)*q*4);fs.writeFileSync(${JSON.stringify(OUT)}+'.g',Buffer.from(G.buffer));fs.writeFileSync(${JSON.stringify(OUT)}+'.z',Buffer.from(Z.buffer));
const E=[];for(let k=0;k<NN*NN;k++)for(const[e,b]of[[EH[k],k+1],[EW[k],k+NN]])if(e){const p=[];const l=hypot(NX[b]-NX[k],NZ[b]-NZ[k]);for(let g=0;g<=8;g++){const w=onEdge_(k,b,g/8*l);p.push([Math.round(w[0]),Math.round(w[1])])}E.push([e&3,DIRT.has?.(k*NN*NN+b)?1:0,p])}
fs.writeFileSync(${JSON.stringify(OUT)}+'.e',JSON.stringify({E,RIO:RIO.map(L=>L.map(p=>[Math.round(p[0]),Math.round(p[1])])),TRL:TRL.map(t=>t.p),RAIL:RAIL.map(p=>[Math.round(p[0]),Math.round(p[1])]),S:SITES,MAPS,IL:typeof MILZ!='undefined'?Object.keys(MILZ):[]}))}
function onEdge_(a,b,s){const dx=NX[b]-NX[a],dz=NZ[b]-NZ[a],l=hypot(dx,dz)||1,h=typeof crL=='function'?crL(a,b,s):[0,0];return[NX[a]+dx/l*s-dz/l*h[0],NZ[a]+dz/l*s+dx/l*h[0]]}
}`);
