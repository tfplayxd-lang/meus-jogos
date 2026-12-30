// ===== AGUA: piscina, lagoa e mar em que da para entrar, afundar, nadar e sair =====
let AGL=[];
function dentroO(O,x,z){let k=0,m=1e9;for(let i=0,j=O.length-1;i<O.length;j=i++){const a=O[i],b=O[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])k=!k;const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);m=min(m,hypot(x-a[0]-dx*t,z-a[1]-dz*t))}return k?m:0}
// profundidade em metros (0 = seco)
function fundoL(x,z){for(const l of AGL){const dx=x-l.x,dz=z-l.z;if(abs(dx)>90||abs(dz)>90)continue;const C=cos(l.a),S=sin(l.a),u=dx*C+dz*S,v=-dx*S+dz*C;if(l.O){const d=dentroO(l.O,u,v);if(d>.2)return min(1.2,d*.45)}else if(abs(u)<l.hx-.15&&abs(v)<l.hz-.15)return 1.2}return 0}
function fundoM(x,z){const f=land(x,z);return f<-.4&&!onDock(x,z)&&!onRoad(x,z)&&!naPonte(x,z)?min(1.25,(-f-.4)*.17):0}
function aguaP(){if(IN||P.car||P.vlt)return 0;return max(fundoL(P.x,P.z),PRI?0:fundoM(P.x,P.z))}
function chuaa(x,z,n){sfx('splash',x,z,.1);for(let k=0;k<n;k++){const a=rr(0,TAU),v=rr(1,3.4);ptc(x+cos(a)*.3,.2,z+sin(a)*.3,cos(a)*v,rr(1.6,4),sin(a)*v,rr(.4,.8),rr(.1,.24),.3,0xd8f0f6,1,.85)}for(let k=0;k<3;k++)ptc(x,.19,z,0,0,0,.7+k*.4,.4+k*.3,1.8,0xf4fafa,3,.6)}
function aguaU(dt){
 if(tick%20==0||!AGL.t){AGL=[];AGL.t=1;for(const l of LUGS())if((l.k=='pisc'||l.k=='agua')&&abs(l.x-P.x)<170&&abs(l.z-P.z)<170)AGL.push(l)}
 // jogador
 const g=P.car||P.down||P.qd?0:aguaP(),v=P.v||0;
 if(g>.95&&!(P.agA>.95)){chuaa(P.x,P.z,16);if(!SV.stat.nado){SV.stat.nado=1;toast('Você está nadando. Para sair, vá até a borda.',2.6)}}
 if(g>.1){P.molh=T+14;if(tick%(v>.5?24:40)==0)ptc(P.x,.19,P.z,0,0,0,1.1,.45,1.5,0xf4fafa,3,.5);if(v>1&&tick%5==0)ptc(P.x-cos(P.a)*.5+rr(-.3,.3),.2,P.z-sin(P.a)*.5+rr(-.3,.3),rr(-.5,.5),rr(.5,1.3),rr(-.5,.5),.4,rr(.07,.15),.2,0xe4f4f8,1,.7)}
 else if(P.agA>.5&&!P.car&&!P.down)chuaa(P.x,P.z,7);
 if(g<.1&&P.molh>T&&!P.car&&!IN){if(tick%7==0)ptc(P.x+rr(-.25,.25),rr(.5,1.3),P.z+rr(-.25,.25),0,-.6,0,.4,.05,0,0xc8e4ee,1,.7);const d=P.mlx===undefined?9:hypot(P.x-P.mlx,P.z-P.mlz);if(d>.75){P.mlx=P.x;P.mlz=P.z;P.mlk=-(P.mlk||1);if(PG.length>420)PG.shift();PG.push([P.x-sin(P.a)*.13*P.mlk,P.z+cos(P.a)*.13*P.mlk,P.a,0x24221e,.4*(P.molh-T)/14,.176])}}
 P.agA=g;
 // gente
 const pr=land(P.x,P.z)<190;if(AGL.length||pr)for(const p of PEDS){if(p.st=='lug'||p.st=='nada'||p.st=='nocar'||p.cap9||p.yy>0||p.inn){p.ag=0;continue}if((tick+p.id)%6==0){const a=p.ag||0;p.ag=max(fundoL(p.x,p.z),pr?fundoM(p.x,p.z):0);if(p.ag>.8&&a<.5&&abs(p.x-P.x)<50)chuaa(p.x,p.z,8)}if(p.ag>.05){p.yy=p.st=='down'?-.12:-min(1,p.ag);if((tick+p.id)%40==0)ptc(p.x,.19,p.z,0,0,0,1.1,.45,1.2,0xf4fafa,3,.45)}}
 // carro na piscina: afunda e o motor morre
 if(AGL.length)for(const c of CARS){if(c.t.boat||c.t.heli)continue;const f=abs(c.f||0);if(f<.3&&!c.agC)continue;const d=fundoL(c.x,c.z);if(d>.6){if(!c.agC){c.agC=T;chuaa(c.x,c.z,30)}c.vx*=.93;c.vz*=.93;c.y=lerp(c.y||0,-.75,.08);if(c.afog&&c==P.car){leave(1);toast("Motor afogado.",1.6)}if(T-c.agC>1.6&&!c.afog){c.afog=1;if(c==P.car){leave(1);toast('O motor afogou. Esse não sai mais daí.',2.4)}c.mode='free';c.rm=T+90}}else if(c.agC){c.agC=0;c.y=0}}}
