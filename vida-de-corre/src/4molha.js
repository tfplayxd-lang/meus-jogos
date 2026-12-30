// ===== CHUVA VISTA DE CIMA, SPRAY DOS PNEUS E LIXO LEVADO PELO VENTO =====
// cada gota e uma linha que cai de verdade: a direcao sai da perspectiva da camera, com um pouco de vento
function chuva(lim,ok){const r=WX.r;if(r<.04||IN&&IN.gr)return;const E=EYE,A=[cam.x-E[0],altP()-E[1],cam.z-E[2]],al=hypot(...A)||1,f=A.map(v=>v/al),tl=-A[2]/(-A[1]||1),q9=hypot(1,tl),ry=[tl/q9,-1/q9],h=E[1],X=min(lim*max(1,vw/vh*.55),h*.62),Z=min(lim*.75,h*.42),fo=ss(.62,.95,r),ng=L_NG(),wx=.30+.12*sin(T*.35)+fo*.22,wz=.12*cos(T*.27),
 pj=(x,y,z)=>{const a=x-E[0],b=y-E[1],c=z-E[2],d=a*f[0]+b*f[1]+c*f[2];return[a/d,(b*ry[0]+c*ry[1])/d,d]};
 for(let i=0,n=(460+300*fo)*min(1,r*1.15);i<n;i++){const gx=cam.x+rr(-X,X),gz=cam.z+rr(-Z,Z);if(IN&&inHouse(gx,gz,.5))continue;const u=random()*random()*.62,x=lerp(gx,E[0],u),y=lerp(.2,h,u),z=lerp(gz,E[2],u),l=rr(.8,2.3)*(1-u*.55)*(1+.25*fo),a=pj(x,y+l,z),b=pj(x+l*wx,y,z+l*wz),dx=b[0]-a[0],dy=b[1]-a[1],d=(a[2]+b[2])/2,m=hypot(dx,dy)*d/2,g=random();spr(x+l*wx*.5,y+l*.5,z+l*wz*.5,max(.05,m),d*(g>.86?.00062:.00036),atan2(dy,dx),4,0xdce8f2,(g>.86?.62:.2+g*.34)*(1-.25*ng))}
 // gotas fora de foco, bem perto da lente
 for(let i=0,n=(20+14*fo)*r;i<n;i++){const u=rr(.3,.6),x=lerp(cam.x+rr(-X,X),E[0],u),z=lerp(cam.z+rr(-Z,Z),E[2],u);if(!(IN&&inHouse(x,z,2)))spr(x,h*u,z,rr(.05,.11),rr(.05,.11),0,6,0xdfe8ee,.16)}
 // coroa de respingo no chao
 for(let i=0,n=(46+34*fo)*r;i<n;i++){const x=cam.x+rr(-X,X),z=cam.z+rr(-Z,Z),q=rr(.06,.19);if(!(IN&&inHouse(x,z,.4)))spr(x,.19,z,q,q,0,3,0xe6f0f6,.42,1)}}
const L_NG=()=>1-ss(4.9,7.5,tod)*(1-ss(17.1,19.9,tod));
const VENT=[];
function molhaU(dt){if(IN||PRI)return;
 // pneu levantando agua
 if(WX.wet>.3&&tick%3==0)for(const c of CARS){const v=hypot(c.vx,c.vz);if(v<7||c.y>.4||c.t.boat||c.t.heli||abs(c.x-cam.x)>42||abs(c.z-cam.z)>26||!onRoad(c.x,c.z))continue;const C=cos(c.a),S=sin(c.a),k=min(1,v/22)*WX.wet;for(const e of[-1,1])ptc(c.x-C*c.t.L*.75-S*c.t.W*.8*e,.18,c.z-S*c.t.L*.75+C*c.t.W*.8*e,-C*v*.22+rr(-.6,.6)-S*e*1.2,rr(.5,1.3),-S*v*.22+rr(-.6,.6)+C*e*1.2,.42,.16+.16*k,1.5,0xc4d0d8,1,.26*k)}
 // sacola e papel rolando com o vento
 if(tick%50==0&&VENT.length<9&&WX.r<.3){const a=rr(0,TAU),d=rr(16,40),x=P.x+cos(a)*d,z=P.z+sin(a)*d*.6;if(onRoad(x,z))VENT.push({x,z,a:rr(0,6),k:random()<.45?1:0,s:rr(.6,1.5),t:rr(14,30),h:0,c:pick([0xf0eee6,0xe4e0d2,0xf2c21a,0xd8e4ea])})}
 const w=T*.05;for(let i=VENT.length;i--;){const p=VENT[i],g=max(0,sin(T*.6+p.a*3))*p.s+(WX.c>.5?1:0);p.t-=dt;p.x+=cos(w)*g*dt*1.6;p.z+=sin(w)*g*dt*1.6;p.a+=g*dt*1.4;p.h=g>.3?abs(sin(T*3+p.s*9))*.32*g:p.h*.9;for(const c of CARS)if(abs(c.x-p.x)<3&&abs(c.z-p.z)<3&&hypot(c.vx,c.vz)>5){p.x+=c.vx*dt*.5;p.z+=c.vz*dt*.5;p.h=.9;p.a+=dt*9}if(p.t<0||hypot(p.x-P.x,p.z-P.z)>75||WX.wet>.6)VENT.splice(i,1)}}
function molhaV(ok){for(const p of VENT)if(ok(p.x,p.z))put(p.k?'sacov9':'papel9',p.x,.17+p.h,p.z,p.a,sin(p.a*2)*.6*min(1,p.h*3),p.h*1.5,0,1,p.c)}
{const B=new MB(120);B.box(0,0,0,.17,.012,.12,0,20);MESH.papel9=instVAO(B.end());const D=new MB(400);D.ball(0,.13,0,.19,0,20,.13,.5,3);D.box(.1,.22,.05,.05,.1,.02,0,20);MESH.sacov9=instVAO(D.end())}
