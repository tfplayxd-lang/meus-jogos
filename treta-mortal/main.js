'use strict';
// ───────── Desenho da cena, interface, controles e laço principal ─────────
const $=i=>document.getElementById(i),show=(id)=>{for(const s of document.querySelectorAll('.scr'))s.classList.toggle('on',s.id===id);document.body.dataset.scr=id||'game'};
const store={get:(k,d)=>{try{const v=localStorage.getItem('treta_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem('treta_'+k,JSON.stringify(v))}catch(e){}}};
W.now=0;W.phase='menu';
let hintP=null;
// ───────── Simulação ─────────
function step(dt,rdt){
  W.now+=dt;const[a,b]=W.f;
  if(W.fz>0)W.fz-=rdt;else{
   if(W.tsr>0){W.tsr-=rdt;if(W.tsr<=0)W.ts=1}
   if(W.stop>0)W.stop-=rdt;else{
    for(let i=0;i<W.q.length;i++)W.q[i].t-=dt;let g=0;while(g++<60){const i=W.q.findIndex(e=>e.t<=0);if(i<0)break;const e=W.q.splice(i,1)[0];e.fn()}
    if(a.cpu)aiThink(a,b,dt);aiThink(b,a,dt);if(!a.cpu)readInput(a);a.update(dt,b);b.update(dt,a);
    if(![a,b].some(f=>['cine','grabbed','fly','down','dead'].includes(f.st))&&Math.abs(a.y-b.y)<1){const d=b.x-a.x,m=.72;if(Math.abs(d)<m){const s=(d>=0?1:-1),k=(m-Math.abs(d))/2;a.x-=s*k;b.x+=s*k}}
    const lim=5.9,dd=Math.abs(a.x-b.x);if(dd>lim)for(const f of W.f)f.x+=((a.x+b.x)/2-f.x)*(1-lim/dd);
    stepProj(dt);stepZones(dt);
    if(W.phase==='fight'&&W.kind!=='train'){W.timer-=dt;if(W.timer<=0){W.timer=0;timeUp()}}
    if(W.phase==='finish'&&!W.detonou){W.finT-=dt;if(W.finT<=0&&W.finL.st==='dizzy'){const l=W.finL;l.set('fly',null);l.vy=1;l.y=.02;l.vx=-l.face*.6;l.rr=.2;l.spin=2.2}}
   }}
  const wd=W.fz>0?0:dt;
  for(const p of W.parts){p.t+=wd;p.vy-=p.g*wd;if(p.dr){const k=Math.exp(-p.dr*wd);p.vx*=k;p.vy*=k;p.vz*=k}p.x+=p.vx*wd;p.y+=p.vy*wd;p.z+=p.vz*wd;if(p.y<0&&(p.k==='blood'||p.k==='spark')){if(p.k==='blood'){p.t=9;if(Math.random()<.3)splat(p.x,p.z,.2)}else{p.y=0;p.vy*=-.4}}}W.parts=W.parts.filter(p=>p.t<p.life);
  for(const q of W.shards){q.t+=wd;if(q.rest)continue;q.vy-=11*wd;q.x+=q.vx*wd;q.y+=q.vy*wd;q.z=clamp(q.z+q.vz*wd,-3.4,1.7);q.a+=q.va*wd;q.f+=q.vf*wd;if(q.y<.03){q.y=.03;if(Math.abs(q.vy)<1.4)q.rest=true;q.vy*=-.35;q.vx*=.6;q.vz*=.6;q.va*=.5;q.vf*=.5}}W.shards=W.shards.filter(q=>q.t<q.life);
  for(const L of[W.lights,W.shocks,W.slash,W.pill,W.bolts,W.lava])for(const l of L)l.t+=wd;W.lava=W.lava.filter(l=>l.t<l.l);W.lights=W.lights.filter(l=>l.t<l.life);W.shocks=W.shocks.filter(l=>l.t<.6);W.slash=W.slash.filter(l=>l.t<.34);W.pill=W.pill.filter(l=>l.t<.75);W.bolts=W.bolts.filter(l=>l.t<l.l);
  for(const k of['beam','teth','dragon'])if(W[k]){W[k].t+=wd;if(W[k].t>W[k].l)W[k]=null}
  for(const f of W.f){for(const t of f.trail)t.t+=wd;f.trail=f.trail.filter(t=>t.t<.22);cap(f.trail,16);if(f.blade>0&&wd>0){const[a,b]=bladeGeo(f);f.trail.push({a:b,b:v3.mix(b,a,.6),t:0})}for(const t of f.after)t.t+=wd;f.after=f.after.filter(t=>t.t<t.l)}
  for(const p of W.props)p.hit-=dt;W.props=W.props.filter(p=>!p.dead);
  W.shake*=Math.exp(-rdt*7);W.zb*=Math.exp(-rdt*6);W.ab*=Math.exp(-rdt*7);W.white=(W.white||0)*Math.exp(-rdt*9);const dk=W.fz>0?.72:W.focus>0?.45:W.phase==='pre'?.25:W.phase==='finish'?.3:0;W.dark+=(dk-W.dark)*(1-Math.exp(-rdt*9))}
function stepProj(dt){for(const p of W.proj){p.t+=dt;p.x+=p.vx*dt;p.vy-=(p.g||0)*dt;p.y+=p.vy*dt;if(p.vr)p.rot+=p.vr*dt;
   if(p.k==='fireball'&&Math.random()<dt*45){part('boom',p.x-Math.sign(p.vx)*.35,p.y+rnd(-.12,.12),.05,{vx:p.vx*.25,vy:rnd(.2,.8),s:rnd(.5,.85),life:.5,col:FIRE,seed:rnd(6)});part('ember',p.x,p.y,.1,{vx:p.vx*.2+rnd(-1,1),vy:rnd(0,2),s:.013,life:.9,col:FIRE})}
   if(p.k==='wave'&&Math.random()<dt*50)part('ember',p.x,p.y+rnd(-.8,.8),.1,{vx:p.vx*.2,vy:rnd(-.5,.5),s:.012,life:.5,col:TEAL});
   if(p.k==='orb'){if(p.home&&p.home.st!=='dead')p.vy+=((p.home.y+1.1)-p.y)*dt*4,p.vy*=.97;if(p.t>3)p.dead=true;if(Math.random()<dt*9)sfx('elec')}
   if(p.k==='herb'){if(Math.random()<dt*22)FX.smoke(p.x,p.y,1,.35,0,.1,[.4,.6,.35],.5,.6);if(p.y<.12){p.y=.1;p.dead=true;herbPop(p)}}
   const o=W.f[0]===p.o?W.f[1]:W.f[0];const hitF=Math.abs(o.x-p.x)<p.r+.24&&p.y<o.y+1.95&&p.y>o.y-.1&&o.st!=='down'&&o.st!=='dead'&&o.inv<=0;
   if(hitF){p.dead=true;o.hurt(p.k==='prop'?{d:p.d,kx:4.2,ky:2.8,h:'H',heavy:1,dir:Math.sign(p.vx),at:[p.x,p.y]}:{...p.h,d:p.d,dir:Math.sign(p.vx),at:[p.x,p.y]},p.o);if(p.k==='fireball'){FX.fire(p.x,p.y,18,1.4);sfx('fire');FX.light(p.x,p.y,[2,.9,.25],3.6,.35)}if(p.k==='wave')slash(p.x,p.y,TEAL,1.6);if(p.k==='orb'){FX.elec(p.x,p.y,5);FX.light(p.x,p.y,[1,2,4],5,.3);sfx('boom')}if(p.k==='herb')herbPop(p,1)}
   for(const q of W.props)if(!p.dead&&!q.dead&&!q.held&&!q.d.hang&&!q.d.weapon&&q.z>-1.3&&q.z<.6&&Math.abs(q.x-p.x)<q.d.w*.5+p.r*.5&&p.y-p.r*.5<q.d.h&&p.t>.05){const big=q.d.big;dmgProp(q,p.vx*.6,2);if(big||p.k==='prop')p.dead=true;if(p.k==='herb'){p.dead=true;herbPop(p)}}
   const bd=W.bound[p.vx<0?0:1];if(Math.abs(p.x)>bd){p.dead=true;FX.dust(p.x,p.y,6,W.st.dust,.8);if(p.k!=='wave'&&bd===7&&Math.random()<.5)breakWall(Math.sign(p.x));if(p.k==='fireball')FX.fire(p.x,p.y,14,1.3)}
   if(p.k==='prop'&&(p.y<.15||p.dead)){p.dead=true;p.p.held=false;p.p.x=p.x;p.p.y=Math.max(0,p.y-.3);p.p.z=.1;p.p.dead=false;shatter(p.p,p.vx*.5,1.2)}}
  W.proj=W.proj.filter(p=>!p.dead)}
function herbPop(p,hit){FX.fire(p.x,p.y+.2,15,.75,0,[.35,1,.18]);FX.smoke(p.x,p.y+.2,4,1,0,.6,[.35,.5,.32],.7,1.5);FX.leaves(p.x,p.y+.2,8,.9);FX.light(p.x,.6,[.7,2.2,.5],3.6,.35);sfx('boom');shake(.08);W.lava.length<8&&W.decals.push({r:GEN.scorch,x:p.x,z:.1,w:1.1,d:.8,rot:0,col:[1,1,1,.8]});if(!hit){const o=W.f[0]===p.o?W.f[1]:W.f[0];if(Math.abs(o.x-p.x)<.85&&o.y<1)o.hurt({...p.h,d:p.d,dir:Math.sign(o.x-p.x)||1},p.o)}}
function camera(rdt){const[a,b]=W.f,asp=G.W/G.H;let x=(a.x+b.x)/2,s=Math.abs(a.x-b.x),z=clamp((s+2.5)/(1.05*asp),2.75,4.7),y=1.12+Math.max(a.y,b.y)*.42,roll=0,p=.03,yaw=(W.cam?W.cam.sway:0)||0,sp=5;yaw=Math.sin(W.now*.23)*.045+clamp((a.vx+b.vx)*.008,-.04,.04);
  if(asp<1.6)z=Math.max(z,3.2);
  if(W.phase==='pre'&&W.intro){const I=W.intro,f=W.f[clamp(I.i,0,1)],t=I.t,D=f.face;x=f.x+D*lerp(.05,.22,smooth(t/3));y=lerp(f.id==='gordox'?.95:1.3,1.36,smooth((t-.2)/1.2));z=lerp(1.75,2.0,smooth(t/3))+(t>1.1?.45*smooth((t-1.1)/.3):0);yaw=D*lerp(.42,-.16,smooth(t/2.8));p=lerp(-.1,-.02,smooth(t/2));roll=D*lerp(.05,-.02,t/3);sp=W.cam?6:99}
  else if(W.fz>0){const f=W.phase==='finish'?W.finW:W.furyF||a;x=f.x+f.face*.2;z=1.55;y=1.42;roll=.06*f.face;yaw=f.face*(.38-(.95-W.fz)*.55);p=-.06;sp=10}
  else if(W.fatal){const o=W.fatal===a?b:a;x=(W.fatal.x*.8+o.x*1.2)/2;z=2.35;y=1.1;yaw=Math.sin(W.now*.75)*.34;p=-.05+Math.sin(W.now*.5)*.03;roll=Math.sin(W.now*.9)*.04;sp=4}
  else if(W.focus>0){z=2.35;y=1.12;yaw=Math.sin(W.now*1.7)*.32;roll=Math.sin(W.now*2.1)*.06;p=-.02;sp=7}
  if(W.f.some(f=>f.xray>0)&&!W.fatal){const f=a.xray>0?a:b;x=f.x;y=1.15;z=1.6;yaw=-.28*f.face;roll=-.08;p=-.04;sp=14}
  if(W.phase==='ko'&&W.tsr>0){z=Math.max(2.4,z*.8);yaw=.2;p=-.03}
  const c=W.cam||(W.cam={x,y,z:W.phase==='pre'?z:z+1.4,roll,p,yaw});const k=1-Math.exp(-rdt*sp);c.x+=(x-c.x)*k;c.y+=(y-c.y)*k;c.z+=(z-c.z)*k;c.roll+=(roll-c.roll)*k;c.p+=(p-c.p)*k;c.yaw+=(yaw-c.yaw)*k;
  const mx=Math.max(.5,(c.x<0?W.bound[0]:W.bound[1])+1.2-c.z*.52*asp),tx=clamp(c.x,-mx,mx);cam.yaw=c.yaw;cam.pitch=c.p;cam.roll=c.roll+rnd(-1,1)*W.shake*.05;cam.x=tx+Math.sin(c.yaw)*c.z+rnd(-1,1)*W.shake*.3;cam.z=Math.cos(c.yaw)*c.z;cam.y=Math.max(.18,c.y+Math.sin(c.p)*c.z+rnd(-1,1)*W.shake*.3);camUpdate()}
function render(){for(const f of W.f)f.em=f.id==='myco'?(f.hp<40&&Math.sin(W.now*31)>.2?[.1,.03,.01]:[1,.42,.1].map(v=>v*(.75+.3*Math.sin(W.now*4)+(f.aura>0||f.charge>0?2:0)))):f.id==='gordox'?[.35,.11,.02]:[.05,.02,.01];
  drawWorld();const w=W.white||0,E=G.env,t=W.st.tint;post({cx:.5,cy:.5,zoomBlur:W.zb+(W.fz>0?.03:0),ab:W.ab+W.shake*.012+.0012,bloom:.3+w,thr:E.thr,exp:E.exp*(1+w*1.6),vig:W.fz>0||W.focus>0||W.phase==='pre'?.28:0,tint:t})}
// ───────── Placar e avisos ─────────
let bT,tT;function banner(t,d,c=''){const e=$('ban');e.textContent=t;e.className='';void e.offsetWidth;e.className='on '+c;clearTimeout(bT);bT=setTimeout(()=>e.className='',d*1000)}
function toast(t){const e=$('toast');e.textContent=t;e.className='on';clearTimeout(tT);tT=setTimeout(()=>e.className='',1100)}
let cT;function hudCombo(n){const e=$('combo');e.innerHTML='<b></b><span></span>';e.firstChild.textContent=n;e.lastChild.textContent=n>7?'golpes! Massacre':n>4?'golpes! Brabo':'golpes';e.className='';void e.offsetWidth;e.className='on';clearTimeout(cT);cT=setTimeout(()=>e.className='',1300)}
function say(f){const e=$('line');if(!f){e.className='';return}e.innerHTML='<b></b><span></span>';e.firstChild.textContent=f.c.name;e.lastChild.textContent=f.c.intro[1];e.style.setProperty('--c',f.c.hex);e.className='';void e.offsetWidth;e.className=f.face<0?'on r':'on'}
function cutin(f,fin){const e=$('cut');e.style.setProperty('--c',f.c.hex);e.querySelector('i').style.backgroundImage=`url(${ART['card_'+f.id]})`;e.querySelector('i').style.backgroundPosition='50% 5%';e.querySelector('b').textContent=fin?f.c.fat:f.c.fury;e.querySelector('span').textContent=f.c.name;e.className=f.face<0?'on r':'on';setTimeout(()=>e.className='',1000)}
function hudPips(){W.f.forEach((f,i)=>{$('p'+i).innerHTML='<i></i><i></i>'.replace(/<i>/g,(m,o)=>(o<4?0:1)<f.rounds?'<i class="w">':m)})}
const hl=[100,100];function hud(rdt){W.f.forEach((f,i)=>{hl[i]=f.hp>hl[i]?f.hp:Math.max(f.hp,hl[i]-rdt*(f.ct>0?0:38));$('h'+i).style.transform=`scaleX(${f.hp/100})`;$('l'+i).style.transform=`scaleX(${hl[i]/100})`;$('e'+i).style.transform=`scaleX(${f.en/100})`;$('f'+i).style.transform=`scaleX(${f.fu/100})`;$('f'+i).parentNode.classList.toggle('full',f.fu>=100);$('s'+i).classList.toggle('low',f.hp<30)});
  document.body.classList.toggle('cin',W.phase==='pre'||W.focus>0||W.fz>0);const t=W.kind==='train'?'∞':String(Math.ceil(W.timer));if($('time').textContent!==t)$('time').textContent=t;const f=W.f[0];$('bF').classList.toggle('on',f.fu>=100&&W.phase==='fight'||W.phase==='finish'&&W.finW===f&&!W.detonou);$('bP').classList.toggle('dim',f.en<25);const h=hintP&&W.phase==='fight';$('bG').classList.toggle('prop',!!h);const lab=f.held?'Jogar':h?'Pegar':'Agarrar';if($('bGl').textContent!==lab)$('bGl').textContent=lab;hintP=null}
// ───────── Controles ─────────
const keys={},joy={x:0,y:0,id:null};let blockId=null;
function readInput(f){const k=c=>keys[c]?1:0;let x=joy.x+k('ArrowRight')+k('KeyD')-k('ArrowLeft')-k('KeyA'),y=joy.y+k('ArrowUp')+k('KeyW')-k('ArrowDown')-k('KeyS');f.in.x=clamp(x,-1,1);f.in.y=clamp(y,-1,1);f.in.block=blockId!==null||!!keys.Space}
let lastTap={d:0,t:0};function dashTap(d){const n=performance.now(),f=W.f&&W.f[0];if(d&&lastTap.d===d&&n-lastTap.t<280&&f&&f.free()&&W.phase==='fight'){const fw=d*f.face>0;f.set('dash',fw?'dash':'back');f.vx=d*(fw?7.4:6);if(!fw)f.inv=.14;sfx('whoosh');FX.dust(f.x,0,4,W.st.dust,.6);lastTap.d=0}else lastTap={d,t:n}}
const KB={KeyJ:'S',KeyK:'K',KeyL:'P',KeyU:'G',KeyI:'F'};
addEventListener('keydown',e=>{if(e.repeat)return;keys[e.code]=1;if(W.phase==='menu'||!W.f)return;if(KB[e.code])W.f[0].press(KB[e.code]);if(e.code==='ArrowRight'||e.code==='KeyD')dashTap(1);if(e.code==='ArrowLeft'||e.code==='KeyA')dashTap(-1);if(e.code==='Escape')pause(!W.paused);if(/Arrow|Space/.test(e.code))e.preventDefault()});addEventListener('keyup',e=>delete keys[e.code]);
let rot=false;const loc=e=>rot?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
function bindTouch(){const z=$('joy'),st=$('stk');let ox=0,oy=0,ld=0;
  z.addEventListener('pointerdown',e=>{if(joy.id!==null)return;joy.id=e.pointerId;try{z.setPointerCapture(e.pointerId)}catch(_){}const[x,y]=loc(e);ox=x;oy=y;ld=0;st.style.left=x+'px';st.style.top=y+'px';st.className='on';S.init();e.preventDefault()});
  const mv=e=>{if(e.pointerId!==joy.id)return;const[x,y]=loc(e);let dx=x-ox,dy=y-oy;const l=Math.hypot(dx,dy),R=44;if(l>R){dx*=R/l;dy*=R/l;if(l>R*1.5){ox=x-dx*1.4;oy=y-dy*1.4}}joy.x=Math.abs(dx)<9?0:dx/R;joy.y=Math.abs(dy)<13?0:-dy/R;st.firstElementChild.style.transform=`translate(${dx}px,${dy}px)`;const d=joy.x>.6?1:joy.x<-.6?-1:0;if(d!==ld){if(d)dashTap(d);ld=d}};
  z.addEventListener('pointermove',mv);const up=e=>{if(e.pointerId!==joy.id)return;joy.id=null;joy.x=joy.y=0;st.className='';st.firstElementChild.style.transform=''};z.addEventListener('pointerup',up);z.addEventListener('pointercancel',up);z.addEventListener('lostpointercapture',up);
  for(const b of document.querySelectorAll('#pad button')){const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();S.init();b.classList.add('dn');if(k==='B')blockId=e.pointerId;else if(W.f)W.f[0].press(k);if(W.phase==='pre')nextIntro();try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}});const u=e=>{b.classList.remove('dn');if(k==='B'&&blockId===e.pointerId)blockId=null};for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,u)}
  document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest('.sc'))e.preventDefault()},{passive:false})}
function pause(v){if(W.phase==='menu')return;W.paused=v;$('pause').classList.toggle('on',v)}
// ───────── Telas ─────────
const IDS=['gordox','myco','guin','rosca'];const sel={p:store.get('p','gordox'),o:'myco',s:'temple',kind:'arcade',diff:store.get('diff',1)};if(!CH[sel.p])sel.p='gordox';W.opts.diff=clamp(+sel.diff||0,0,2);W.opts.blood=store.get('blood',true)!==false;S.on=store.get('snd',true)!==false;
function resize(){const w=innerWidth,h=innerHeight;rot=h>w;const L=Math.max(w,h),H=Math.min(w,h),g=$('game');g.style.width=L+'px';g.style.height=H+'px';g.style.transform=rot?`translateX(${w}px) rotate(90deg)`:'';g.style.setProperty('--u',Math.min(H/390,L/760)+'px');const q=W.q3||1,dpr=Math.min(devicePixelRatio||1,3),ph=Math.min(H*dpr,q>=1?860:q>.7?640:460);if(G.gl&&L>0&&H>0)resizeGL(Math.round(ph*L/H/2)*2,Math.round(ph/2)*2,q>.7?4:q>.45?2:1)}
function startMatch(p,o,stage,kind,shadow){sel.lastArgs=[p,o,stage,kind,shadow];W.kind=kind;loadStage(stage);W.f=[new Fighter(p,-1.35,1,kind==='demo',false),new Fighter(o,1.35,-1,true,shadow)];W.round=1;W.gauntlet=false;W.paused=false;$('pause').classList.remove('on');hl[0]=hl[1]=100;
  W.f.forEach((f,i)=>{$('n'+i).textContent=(f.shadow?'SOMBRA ':'')+f.c.name;$('a'+i).style.backgroundImage=`url(${ART['card_'+f.id]})`;$('a'+i).style.backgroundPosition=f.c.head});hudPips();if(kind!=='demo'){show('');$('place').textContent=W.st.name;$('place').className='';void $('place').offsetWidth;$('place').className='on'}startRound()}
function demo(){W.round=1;startMatch(pick(IDS),pick(IDS),pick(Object.keys(ST)),'demo');W.opts2=1;W.phase='fight';W.q=[];$('ban').className=''}
function toMenu(){pause(false);document.body.classList.remove('fin');demo();S.mode='menu';show('title')}
function startArcade(){const o=IDS.filter(i=>i!==sel.p);const st=Object.keys(ST).sort(()=>Math.random()-.5);o.sort(()=>Math.random()-.5);sel.run=[[o[0],st[0]],[o[1],st[1]],[o[2],st[2]],[sel.p,st[2],true]];sel.ri=0;ladder()}
function ladder(){const[o,s,sh]=sel.run[sel.ri];const L=$('vsL'),R=$('vsR');L.style.backgroundImage=`url(${ART['card_'+sel.p]})`;R.style.backgroundImage=`url(${ART['card_'+o]})`;R.classList.toggle('sh',!!sh);$('vsLn').textContent=CH[sel.p].name;$('vsRn').textContent=(sh?'SOMBRA ':'')+CH[o].name;$('vsT').textContent=sel.kind==='arcade'?`Luta ${sel.ri+1} de 4 · ${ST[s].name}`:ST[s].name;show('vs');S.say(CH[sel.p].name.toLowerCase()+' contra '+CH[o].name.toLowerCase());sfx('gong');clearTimeout(sel.vt);sel.vt=setTimeout(()=>{if(document.body.dataset.scr==='vs')startMatch(sel.p,o,s,sel.kind,sh)},2300)}
function endMatch(w){W.phase='end';if(W.kind==='demo'){demo();return}const me=w===W.f[0],arc=W.kind==='arcade',last=arc&&me&&sel.ri>=3;$('endT').textContent=last?'CAMPEÃO DA TRETA':me?'VITÓRIA':'DERROTA';$('endN').textContent=w.shadow?'SOMBRA '+w.c.name:w.c.name;$('endQ').textContent=w.c.win;$('endI').style.backgroundImage=`url(${ART['card_'+w.id]})`;$('endI').classList.toggle('sh',!!w.shadow);const b=$('endGo');b.textContent=arc&&me&&!last?'Próxima luta':last?'Novo torneio':'Revanche';b.onclick=()=>{sfx('ui');if(arc&&me&&!last){sel.ri++;ladder()}else if(last)startArcade();else ladder2()};if(me)store.set('wins',store.get('wins',0)+1);show('end')}
const ladder2=()=>startMatch(...sel.lastArgs);
function buildUI(){
  const card=(id,k)=>`<button class="card" data-id="${id}" style="--c:${CH[id].hex}"><i style="background-image:url(${ART['card_'+id]})"></i><b>${CH[id].name}</b><span>${CH[id].sub}</span></button>`;
  $('cards').innerHTML=IDS.map(card).join('');$('foes').innerHTML=IDS.map(i=>`<button class="mini" data-id="${i}" style="--c:${CH[i].hex}"><i style="background-image:url(${ART['card_'+i]});background-position:${CH[i].head}"></i>${CH[i].name}</button>`).join('');
  $('stages').innerHTML=Object.keys(ST).map(k=>`<button class="stg" data-id="${k}"><i style="background-image:url(${ART[k+'_pano']})"></i>${ST[k].name}</button>`).join('');
  $('diffs').innerHTML=['De boa','Treta','Pesadelo'].map((d,i)=>`<button data-id="${i}">${d}</button>`).join('');
  $('moves').innerHTML=IDS.map(i=>{const c=CH[i],s=c.sp;return`<div style="--c:${c.hex}"><h3>${c.name}</h3><p><b>Poder</b> ${s.n[0]}</p><p><b>Frente + Poder</b> ${s.f[0]}</p><p><b>Trás + Poder</b> ${s.b[0]}</p><p><b>Baixo + Poder</b> ${s.d[0]}</p><p><b>Cima + Poder</b> ${s.u[0]}</p><p><b>No ar + Poder</b> ${s.a[0]}</p><p><b>Defesa + Poder</b> ${s.g[0]}</p><p><b>Arrancada + Poder</b> ${s.r[0]}</p><p><b>Fúria cheia</b> ${c.fury[0]+c.fury.slice(1).toLowerCase()}</p><p><b>Fatality</b> ${c.fat[0]+c.fat.slice(1).toLowerCase()}</p></div>`}).join('');
  const mark=()=>{for(const[q,v]of[['#cards',sel.p],['#foes',sel.o],['#stages',sel.s],['#diffs',W.opts.diff]])for(const b of document.querySelectorAll(q+' button'))b.setAttribute('aria-pressed',b.dataset.id===String(v));$('vsopts').hidden=sel.kind==='arcade';$('selT').textContent={arcade:'Torneio: escolha seu lutador',free:'Luta livre',train:'Treino'}[sel.kind];$('oBlood').textContent='Sangue: '+(W.opts.blood?'ligado':'desligado');$('oSnd').textContent='Som: '+(S.on?'ligado':'desligado');$('oSnd2').textContent=$('oSnd').textContent};
  const on=(q,fn)=>document.querySelector(q).addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.id!==undefined){S.init();sfx('ui');fn(b.dataset.id);mark()}});
  on('#cards',v=>{sel.p=v;store.set('p',v);S.say(CH[v].name.toLowerCase())});on('#foes',v=>sel.o=v);on('#stages',v=>sel.s=v);on('#diffs',v=>{W.opts.diff=+v;store.set('diff',+v)});
  const go=(id,fn)=>$(id).addEventListener('click',()=>{S.init();sfx('ui');fn();mark()});
  const pickMode=k=>()=>{sel.kind=k;full();show('sel')};go('mA',pickMode('arcade'));go('mF',pickMode('free'));go('mT',pickMode('train'));go('mH',()=>show('help'));go('hB',()=>show('title'));go('sB',()=>show('title'));
  go('sGo',()=>{if(sel.kind==='arcade')startArcade();else{sel.run=[[sel.o,sel.s,sel.o===sel.p]];sel.ri=0;ladder()}});go('endM',toMenu);go('pz',()=>pause(true));go('pR',()=>pause(false));go('pX',toMenu);go('pN',()=>ladder2());
  const snd=()=>{S.on=!S.on;store.set('snd',S.on)};go('oSnd',snd);go('oSnd2',snd);go('oBlood',()=>{W.opts.blood=!W.opts.blood;store.set('blood',W.opts.blood)});mark()}
function full(){try{const e=document.documentElement;if(!document.fullscreenElement&&e.requestFullscreen&&matchMedia('(pointer:coarse)').matches)e.requestFullscreen().then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(_){}}).catch(()=>{})}catch(_){}}
// ───────── Laço ─────────
let last=0,ema=16,slow=0;function frame(t){requestAnimationFrame(frame);let rdt=Math.min(.05,(t-last)/1000||.016);last=t;if(document.hidden||!W.f)return;W2.now=W.now;if(W.intro)W.intro.t+=rdt;S.tick();if(W.paused)return;
  ema+=(rdt*1000-ema)*.04;if(ema>25&&(slow+=rdt)>2.2&&(W.q3||1)>.6&&!window.KEEP){W.q3=(W.q3||1)-.25;slow=0;ema=16;resize()}else if(ema<20)slow=0;
  advance(rdt);render()}
function advance(rdt){if(window.KEEP&&W.intro)W.intro.t+=rdt;const n=rdt>.024?2:1;for(let i=0;i<n;i++){const r=rdt/n;step(r*(W.fz>0?1:W.ts),r)}camera(rdt);hud(rdt)}
async function boot(){const bar=$('bar');const names=Object.keys(ART).filter(k=>!k.startsWith('card_'));let n=0;const im={};
  if(!initGL($('gl'))){$('load').innerHTML='<p>Este aparelho não liberou o WebGL2, que o jogo precisa. Abra em outro navegador ou atualize o sistema.</p>';return}
  $('gl').addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});
  await Promise.all(names.map(k=>new Promise((r,j)=>{const i=new Image();i.onload=()=>{im[k]=i;bar.style.width=(++n/names.length*100)+'%';r()};i.onerror=()=>j(Error('imagem '+k));i.src=ART[k]})));
  try{await Promise.race([document.fonts.load('700 40px Teko'),new Promise(r=>setTimeout(r,1800))])}catch(e){}
  G.imgs=im;G.tx={};for(const k of IDS)G.tx[k]=tex(im[k],{aniso:1});G.nx={};G.hx={};for(const k of IDS){G.nx[k]=tex(im[k+'_fn']);G.hx[k]=tex(im[k+'_f'],{aniso:1})}G.fx=tex(im.fx,{nomip:1});G.bl=tex(im.bl,{nomip:1});G.props=tex(im.props);G.pano={};G.floor={};for(const k in ST){G.pano[k]=tex(im[k+'_pano'],{repeat:1,mirror:1});const gl=G.gl;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);G.floor[k]=tex(im[k+'_floor'],{repeat:1,mirror:1,aniso:1})}
  buildGen();buildProps();buildUI();bindTouch();G.time=0;const o=step;resize();addEventListener('resize',resize);toMenu();$('load').remove();requestAnimationFrame(frame);window.READY=true}
$('game').addEventListener('pointerdown',()=>{if(W.phase==='pre'&&W.intro&&W.intro.t>.4)nextIntro()});
Object.defineProperty(G,'time',{get:()=>W.now,set(){}});
boot().catch(e=>{$('load').innerHTML='<p></p>';$('load').firstChild.textContent='O jogo não carregou: '+e.message+'. Recarregue a página.'});
