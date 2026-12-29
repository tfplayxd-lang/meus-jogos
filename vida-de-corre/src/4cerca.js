// ===== CERCAS QUE QUEBRAM E CAMINHO PELOS OBSTACULOS =====
const CQV=[];
function meshC(o){const k='cq'+o.cq+'_'+(o.h*10|0);if(!MESH[k]){const B=new MB(260),h=o.h;for(const y of[h*.5,h])B.box(0,y,0,2,.05,.035,o.cq);for(const x of[-2,0,2])B.box(x,0,0,.06,h,.06,o.cq);if(h>1.4)for(let x=-1.6;x<1.8;x+=.4)B.box(x,.1,0,.018,h-.1,.018,o.cq);MESH[k]=instVAO(B.end())}return k}
// derruba um pedaco de cerca
function quebraC(o,vx,vz){if(o.qb)return;o.qb=1;const v=hypot(vx,vz)||1;CQV.push({x:o.x,z:o.z,y:0,a:-atan2(o.s,o.c)*-1,k:meshC(o),vx:vx*.55+rr(-1,1),vz:vz*.55+rr(-1,1),vy:1.5+min(4,v*.16),p:0,va:rr(-2,2),t:T+40});o.hx=o.hz=0;o.r=-9;if(CQV.length>40)CQV.shift();sfx('crash',o.x,o.z,.12);sparks(o.x,.8,o.z,8);if(hypot(o.x-P.x,o.z-P.z)<12)shake=max(shake,.35)}
// batida do carro: true quando a cerca cedeu
function furaCerca(c,o,im){if(!o.cq||o.qb)return false;const min_=c.t.pol||c.direct?1.6:c.t.m>2.5?2:3;if(im<min_)return false;quebraC(o,c.vx,c.vz);const f=c.t.m>2.5?.94:.84;c.vx*=f;c.vz*=f;if(c.k!='moto')c.hp-=min(3,im*.15);return true}
function cercaU(dt){for(let i=CQV.length;i--;){const q=CQV[i];if(T>q.t){CQV.splice(i,1);continue}if(q.y>0||q.vy>0){q.x+=q.vx*dt;q.z+=q.vz*dt;q.y+=q.vy*dt;q.vy-=13*dt;q.a+=q.va*dt;q.p=min(PI/2,q.p+dt*3.4);if(q.y<=0){q.y=0;q.vy=0;q.p=PI/2;sfx('hit',q.x,q.z)}}}}
function cercaV(ok){for(const m of CH.values()){if(abs(m.c.cx-cam.x)>210||abs(m.c.cz-cam.z)>200)continue;m.cqs??=m.cols.filter(o=>o.cq);for(const o of m.cqs)if(!o.qb&&ok(o.x,o.z))put(meshC(o),o.x,0,o.z,atan2(o.s,o.c))}for(const q of CQV)if(ok(q.x,q.z))put(q.k,q.x,q.y+.06,q.z,q.a,0,0,0,1,0,0,0,0,0,0,0,0)}
