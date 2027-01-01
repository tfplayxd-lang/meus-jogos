'use strict';
// ───────── explosão em camadas: clarão, bola de fogo, onda de choque, cogumelo de fumaça, brasas
let bolaM,fumM,anelM,estilM;const EXPL=[];
{const b=mkMundo;mkMundo=function(){b();const g=(f,o)=>{const b=new MB();f(b);return b.done(o)};bolaM=g(b=>b.blob(0,0,0,1,1,1,0,FOGO,2,.09,3),{shadow:false});fumM=g(b=>b.blob(0,0,0,1,1,1,0,FUMO,3,.13,5));
 anelM=g(b=>{for(let i=0;i<30;i++){const a=i/30*TAU,c=(i+1)/30*TAU;b.quad([cos(c)*.8,0,sin(c)*.8],[cos(a)*.8,0,sin(a)*.8],[cos(a),.02,sin(a)],[cos(c),.02,sin(c)],0,PUFF)}},{tr:1});estilM=g(b=>b.box(-.5,-.5,0,1,1,.7,0,PAINT))}}
const RAMPA=[[0,0xfffbe4],[.12,0xffe890],[.3,0xffb83a],[.52,0xf8742a],[.75,0xc8381e],[1,0x5a2420]];const corR=u=>{let i=0;while(i<RAMPA.length-2&&u>RAMPA[i+1][0])i++;const[a,c]=RAMPA[i],[b,d]=RAMPA[i+1],k=sat((u-a)/(b-a)),f=s=>Math.round(lerp(c>>s&255,d>>s&255,k));return f(16)<<16|f(8)<<8|f(0)};
explode=function(x,y,z,src,big){const F=big||src&&src.mass>3000?1.45:src||big?1.2:1;const gy=x>3000?0:max(terr(x,z),WLY),l=[],r=rr;
 for(let i=0;i<11;i++){const a=rnd()*TAU,e=r(0,1.1),s=r(3,7.5);l.push({x:0,y:.5,z:0,vx:cos(a)*s*cos(e),vy:sin(e)*s*1.25+1.5,vz:sin(a)*s*cos(e),r:r(.8,1.55)*F,d:r(0,.09),v:r(.42,.72)})}l.push({x:0,y:.8,z:0,vx:0,vy:2,vz:0,r:1.8*F,d:0,v:.5});
 const f=[];for(let i=0;i<(TOUCH?11:15);i++){const a=i/(TOUCH?5.5:7.5)*TAU+r(-.3,.3);f.push({x:cos(a)*.9,y:r(.8,2),z:sin(a)*.9,vx:cos(a)*r(1.2,2.6),vy:r(2.6,5),vz:sin(a)*r(1.2,2.6),r:r(.5,1)*F,d:r(.14,.42),v:r(2,3.4),c:pick([0x4a4450,0x3a3540,0x5e5764])})}for(let i=0;i<5;i++)f.push({x:r(-.3,.3),y:1.5+i*.7,z:r(-.3,.3),vx:r(-.3,.3),vy:5.2+i*.9,vz:r(-.3,.3),r:(.85+i*.16)*F,d:.2+i*.05,v:r(2.8,4),c:pick([0x524c5a,0x3e3944])});
 const e=[];for(let i=0;i<(TOUCH?16:24);i++){const a=rnd()*TAU,s=r(5,14);e.push({x:0,y:.7,z:0,vx:cos(a)*s,vy:r(4,12),vz:sin(a)*s,v:r(.7,1.7),s:r(.07,.17),q:rnd()*6,m:i%4===0})}
 if(EXPL.length>6)EXPL.shift();EXPL.push({x,y:max(y,gy),z,gy,t:0,F,l,f,e});if(x<3000)scorch(x,z,2.3*F);HOOK.sfx('boom',[x,y,z],1);if(F>1)setTimeout(()=>HOOK.sfx('boom',[x,y,z],.45),190);
 const pd=hyp(x-VIEW.x,z-VIEW.z);shake=max(shake,1.5*F*sat(1-pd/60));if(pd<34){const w=$('clar');w.className='';void w.offsetWidth;w.style.setProperty('--f',(.62*sat(1-pd/36)).toFixed(2));w.className='on'}FLASH.push({x,y:y+1.5,z,t:.35});
 for(let i=0;i<14;i++){const a=i/14*TAU;puff(x+cos(a)*1.4,gy+.2,z+sin(a)*1.4,cos(a)*r(7,10),.5,sin(a)*r(7,10),r(.4,.7),r(.5,.85),0xd8c8ae,{grow:1.8,a:.7})}
 for(const v of V)if(v!==src){const dx=v.p[0]-x,dz=v.p[2]-z,d=hyp(dx,dz);if(d<8*F){const k=1-d/8/F,j=v.mass*8.5*k;imp(v,[rr(-.5,.5),-.3,rr(-.5,.5)],[dx/(d||1)*j,j*.95,dz/(d||1)*j]);damage(v,[v.p[0]-dx*.2,v.p[1],v.p[2]-dz*.2],[dx/(d||1),0,dz/(d||1)],14*k);if(v.ai)v.ai.mood='flee'}else if(d<30&&v.ai){v.ai.mood='flee';v.ai.mt=6}}
 for(const p of[...PEDS,pl])if(p.st!=='drive'){const dx=p.x-x,dz=p.z-z,d=hyp(dx,dz);if(d<8*F&&p.st!=='dead')ragdoll(p,[dx/(d||1)*10*(1.2-d/8/F),7.5*(1.2-d/8/F),dz/(d||1)*10*(1.2-d/8/F)],p===pl?55*max(0,1.15-d/8/F):95*max(0,1.1-d/8/F));if(p!==pl&&d<8*F)p.bl=3}
 const L=[];near(x,z,6.5,o=>L.push(o));for(const o of L){if(o.prop&&o.prop.alive&&hyp(o.x-x,o.z-z)<6.5){const dx=o.x-x,dz=o.z-z,q=hyp(dx,dz)||1;breakProp(o.prop,[dx/q*9,5,dz/q*9])}else if(o.tree&&!o.tree.dead&&hyp(o.x-x,o.z-z)<4)fellTree(o.tree,[o.x-x,0,o.z-z])}scare(x,z,45,true);if(big&&HOOK.blast)HOOK.blast(x,z);
 if(x<3000&&FIRES.length<8&&gy>WLY+.2)for(let i=0;i<2;i++)FIRES.push({x:x+rr(-2,2),z:z+rr(-2,2),y:gy+.2,r:.6,t:rr(5,9)})};
function stepExpl(dt){for(let i=EXPL.length-1;i>=0;i--){const e=EXPL[i];e.t+=dt;if(e.t>4.6){EXPL.splice(i,1);continue}for(const p of e.l)if(e.t>p.d){const k=Math.exp(-5*dt);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=k;p.vz*=k;p.vy=p.vy*k+2*dt}for(const p of e.f)if(e.t>p.d){const k=Math.exp(-1.7*dt);p.x+=(p.vx+.5)*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=k;p.vz*=k;p.vy=max(.9,p.vy*k)}
  for(const p of e.e){if(e.t>p.v)continue;p.vy-=13*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const g=e.gy+.08-e.y;if(p.y<g){p.y=g;p.vy*=-.35;p.vx*=.6;p.vz*=.6}if(p.m&&chance(20*dt))puff(e.x+p.x,e.y+p.y,e.z+p.z,0,.4,0,.13,.6,0x5a5460,{grow:1.6,a:.6})}}}
function drawExpl(){for(const e of EXPL){if(!vis(e.x,e.y+3,e.z,12))continue;const S=(m,x,y,z,s,c,a=255,sy=s)=>m.put([s,0,0,x,0,sy,0,y,0,0,s,z],c,c,0,a);
  for(const p of e.l){const u=(e.t-p.d)/p.v;if(u<0||u>1)continue;const s=p.r*(u<.25?.35+.65*sqrt(u/.25):1-.9*((u-.25)/.75)**2.2);S(bolaM,e.x+p.x,e.y+p.y,e.z+p.z,s,corR(u*.95))}
  for(const p of e.f){const u=(e.t-p.d)/p.v;if(u<0||u>1)continue;const s=p.r*(u<.2?.3+.7*sqrt(u/.2):u<.6?1+.25*(u-.2):1.1*(1-((u-.6)/.4)**1.6));if(s<.05)continue;const q=sat(1-u*4),f=k=>Math.round(lerp(p.c>>k&255,0xe8703a>>k&255,q));S(fumM,e.x+p.x,e.y+p.y,e.z+p.z,s,f(16)<<16|f(8)<<8|f(0))}
  for(const p of e.e)if(e.t<p.v){const s=p.s*(1-e.t/p.v*.6);if(p.m)estilM.put(M.m(M.t(e.x+p.x,e.y+p.y,e.z+p.z),M.rx(e.t*9+p.q),M.rz(e.t*7),M.s(s*2.2,s*1.6,s*2.6)),0x2e2b38);else S(bolaM,e.x+p.x,e.y+p.y,e.z+p.z,s,corR(e.t/p.v*.7))}
  const u=e.t/.5;if(u<1){const R=1+10*e.F*(1-(1-u)**2.4);anelM.put([R,0,0,e.x,0,1,0,e.gy+.22,0,0,R,e.z],0xfff2d8,0,0,190*(1-u))}}}
{const b=HOOK.luz;HOOK.luz=l=>{b(l);for(const e of EXPL)if(e.t<1){const k=(1-e.t)**1.6;l.unshift({p:[e.x,e.y+2,e.z,17*e.F],c:[2*k,1.25*k,.55*k]})}}}
{const b=stepFx;stepFx=function(dt){b(dt);stepExpl(dt)}}
{const b=drawPl;drawPl=function(){b();drawExpl()}}
