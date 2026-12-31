'use strict';
// ───────── Mundo ─────────
const W={ts:1,stop:0,shake:0,zoom:0,zb:0,ab:0,dark:0,flash:0,shocks:[],mode:'menu',round:1,timer:60,q:[],props:[],parts:[],shards:[],decals:[],proj:[],lights:[],slash:[],bound:[7,7],walls:[],st:null,opts:{blood:true,diff:1}};
const at=(t,fn)=>W.q.push({t,fn});
const BL=[.5,.015,.01];
// ───────── Partículas ─────────
function part(k,x,y,z,o={}){if(W.parts.length>620)W.parts.shift();W.parts.push({k,x,y,z,vx:0,vy:0,vz:0,g:0,dr:0,s:.1,life:.5,t:0,col:[1,1,1],seed:rnd(60)|0,...o})}
const FX={
 blood(x,y,dir,n=10,pw=1){if(!W.opts.blood||!n)return;const big=n>14;part('gore',x+dir*.32*(big?1.6:1),y,.25,{s:(big?1.3:.8)*pw,life:big?.75:.55,r:(dir>0?0:0)+rnd(-.3,.3),fx:dir||1});if(big)part('gore',x+dir*.2,y+.1,.3,{s:.9*pw,life:.6,r:rnd(-.9,.9),fx:dir||1});for(let i=0;i<n*.7;i++)part('blood',x,y,rnd(-.1,.3),{vx:dir*rnd(.3,4.2)*pw+rnd(-.8,.8),vy:rnd(-.4,3.4)*pw,vz:rnd(-.9,1.1),g:10,s:rnd(.008,.026)*(1+pw*.2),life:2});part('mist',x,y,.15,{vx:dir*1.2,s:.36*pw,life:.4})},
 spark(x,y,n=10,col=[1,.55,.2],pw=1){for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(1.5,7)*pw;part('spark',x,y,rnd(0,.25),{vx:Math.cos(a)*v,vy:Math.sin(a)*v+1,vz:rnd(-1,1),g:8,s:rnd(.006,.015),life:rnd(.18,.6),col})}},
 impact(x,y,col,big){part('glow',x,y,.25,{s:big?.5:.28,life:.1,col});part('nova',x,y,.28,{s:big?1.25:.65,life:big?.38:.26,col,seed:rnd(6),a:big?.6:.45});FX.spark(x,y,big?22:9,col,big?1.35:.9);part('puff',x,y,.1,{s:big?.32:.16,life:.6,col:[.45,.42,.4],a:.22})},
 dust(x,y,n=8,col=[.5,.45,.4],s=1){n=Math.ceil(n*.55);for(let i=0;i<n;i++)part('puff',x+rnd(-.35,.35)*s,y+rnd(0,.2),rnd(-.4,.5),{vx:rnd(-1.7,1.7)*s,vy:rnd(.1,1)*s,dr:2.6,s:rnd(.26,.5)*s,life:rnd(.8,1.7),col,a:.5,seed:rnd(6)})},
 fire(x,y,n=8,s=1,vx=0,col=FIRE){if(n>=14){const k=Math.min(4,1+n/10|0);for(let i=0;i<k;i++)part('boom',x+rnd(-.22,.22)*s*(i?1:0),y+rnd(-.1,.3)*s*(i?1:0),rnd(-.1,.3),{vx:vx*.5+rnd(-.4,.4),vy:rnd(.2,.8),dr:1.5,s:1.75*s*rnd(.8,1.15),life:rnd(.75,1.15),col,seed:rnd(6)});part('glow',x,y,.3,{s:1.1*s,life:.22,col:col.map(v=>v*2)})}else for(let i=0;i<Math.max(1,n*.45);i++)part(Math.random()<.45?'boom':'lick',x+rnd(-.15,.15)*s,y+rnd(-.15,.15)*s,rnd(-.1,.3),{vx:vx+rnd(-.5,.5),vy:rnd(.4,1.6),s:rnd(.45,.85)*s,life:rnd(.3,.65),col,seed:rnd(60)});for(let i=0;i<n/2;i++)part('ember',x,y,rnd(0,.3),{vx:vx+rnd(-1.8,1.8),vy:rnd(.6,3.4),vz:rnd(-.5,.5),g:-.4,dr:.8,s:rnd(.007,.017),life:rnd(.6,1.8),col})},
 smoke(x,y,n,s,vx=0,vy=.5,col=[.5,.56,.55],a=.55,l=1.8){for(let i=0;i<n;i++)part('puff',x+rnd(-.2,.2)*s,y+rnd(-.2,.2)*s,rnd(-.25,.35),{vx:vx+rnd(-.35,.35),vy:vy+rnd(-.2,.3),dr:1.1,s:rnd(.35,.65)*s,life:l*rnd(.7,1.2),col,a,seed:rnd(6)})},
 leaves(x,y,n,p=1){for(let i=0;i<n;i++)part('leaf',x,y,rnd(-.2,.4),{vx:rnd(-2.4,2.4)*p,vy:rnd(.4,3.6)*p,vz:rnd(-.8,.8),g:3.2,dr:1.2,s:rnd(.1,.19),life:rnd(1,2.2),col:[1.1,1.5,.9],seed:rnd(9)})},
 elec(x,y,n=3){part('nova',x,y,.3,{s:1.5,life:.4,col:ELEC,seed:rnd(6)});for(let i=0;i<n;i++)W.bolts.push({x0:x,y0:y,x1:x+rnd(-.9,.9),y1:Math.max(.02,y+rnd(-1,.9)),t:0,l:.13,w:.45})},
 shock(x,y,p=1){const s=W.shocks;s.push({x,y,t:0,p});if(s.length>4)s.shift()},
 light(x,y,col,r=3,life=.25){W.lights.push({x,y,z:.8,col,r,life,t:0});if(W.lights.length>10)W.lights.shift()},
 rocks(x,y,n,col,pw=1){const r=GEN.noise;for(let i=0;i<n;i++){const s=rnd(.04,.13);const q=[0,1,2,3].map(k=>{const a=k*Math.PI/2+.78+rnd(-.35,.35),l=s*rnd(.8,1.35);return[Math.cos(a)*l,Math.sin(a)*l]});addShard({x:x+rnd(-.4,.4),y:y+.05,z:rnd(-.5,.6),vx:rnd(-2.6,2.6)*pw,vy:rnd(1.6,5)*pw,vz:rnd(-.7,.8),p:q,uv:[[r[0],r[3]],[r[2],r[3]],[r[2],r[1]],[r[0],r[1]]],tx:G.gen,col:col.map(v=>v*.8),th:s*.7,life:9})}},
 crater(x,s=1){W.decals.push({r:GEN.floorcrack,x,z:.12,w:2.1*s,d:1.6*s,rot:rnd(TAU),col:[1,1,1,.95]});cap(W.decals,70);FX.dust(x,0,14,W.st.dust,1.3*s);FX.rocks(x,0,11,W.st.dust.map(v=>v*1.3),s);shake(.16*s)},
};
const cap=(a,n)=>{while(a.length>n)a.shift()};
const shake=v=>{W.shake=Math.max(W.shake,v)};
function addShard(o){o.a=rnd(TAU);o.va=rnd(-9,9);o.f=rnd(TAU);o.vf=rnd(-9,9);o.t=0;W.shards.push(o);cap(W.shards,230)}
// ───────── Cenário destrutível ─────────
function propTex(d){if(d.art){const r=META.props[d.art];return{tx:G.props,uv:[r[0]/G.props.w,r[1]/G.props.h,(r[0]+r[2])/G.props.w,(r[1]+r[3])/G.props.h]}}return{tx:G.gen,uv:GEN[d.gen]}}
function mkProp(k,x,z,y=0){const d=PT[k];return{k,d,x,y,z,hp:d.hp,...propTex(d),sway:rnd(TAU),hit:0,rot:0}}
function loadStage(k){const s=ST[k];W.sk=k;W.st=s;s.dust=k==='favela'?[.72,.62,.48]:k==='alley'?[.34,.33,.38]:[.4,.34,.3];W.props=s.props.map(p=>mkProp(...p));W.shards=[];W.decals=[];W.parts=[];W.proj=[];W.lights=[];W.slash=[];W.q=[];W.bound=[7,7];W.walls=[];W.pill=[];W.bolts=[];W.lava=[];W.intro=null;W.beam=W.teth=W.dragon=null;W.focus=0;W.shocks=[];
  for(const sd of[-1,1])for(let j=0;j<4;j++)for(let i=0;i<8;i++)W.walls.push({sd,y:j*.7,z:-4.6+i*.7,i,j,on:true});
  S.mode=k}
function shatter(p,vx,pw=1){if(p.dead)return;p.dead=true;const d=p.d,nx=clamp(Math.round(d.w/.2),2,6),ny=clamp(Math.round(d.h/.22),1,9),[u0,v0,u1,v1]=p.uv;
  const g=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)g.push([(i+(i&&i<nx?rnd(-.32,.32):0))/nx,(j+(j&&j<ny?rnd(-.32,.32):0))/ny]);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=[g[j*(nx+1)+i],g[j*(nx+1)+i+1],g[(j+1)*(nx+1)+i+1],g[(j+1)*(nx+1)+i]];const cx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,cy=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4;const f=d.tint||[1,1,1];
    addShard({x:p.x+(cx-.5)*d.w,y:p.y+(d.hang?-cy*d.h:cy*d.h),z:p.z+rnd(-.1,.2),vx:vx*rnd(.25,.9)+rnd(-1.6,1.6)*pw,vy:rnd(.4,3.6)*pw,vz:rnd(-.8,1.3),p:q.map(c=>[(c[0]-cx)*d.w,(c[1]-cy)*d.h]),uv:q.map(c=>[lerp(u0,u1,c[0]),lerp(v1,v0,c[1])]),tx:p.tx,col:[f[0],f[1],f[2],1],life:14})}
  FX.dust(p.x,p.y+d.h*.4,d.big?16:7,d.deb.map(v=>v*.8+.08),d.big?1.5:.9);shake(d.big?.22:.09);
  sfx(d.metal?'metal':d.big?'stone':d.gen==='vase'||d.spark?'glass':'wood');
  if(d.fire){FX.fire(p.x,p.y+.4,18,1.3,vx*.3);W.decals.push({r:GEN.scorch,x:p.x,z:p.z+.3,w:1.6,d:1,rot:0,col:[1,1,1,1]});FX.light(p.x,.6,[1.6,.7,.2],3.4,.7);sfx('fire')}
  if(d.spark){FX.spark(p.x,p.y+d.h*.5,26,[.5,.85,1],1.2);FX.light(p.x,p.y+.5,[.5,1,1.8],3,.3)}
  if(d.steam)for(let i=0;i<16;i++)at(i*.12,()=>part('smoke',p.x-.2,.3,p.z,{vx:rnd(-.4,.4),vy:rnd(1.6,3),dr:1,s:rnd(.4,.9),life:1.3,col:[.8,.85,.9],a:.3}));
  if(d.big)FX.rocks(p.x,.5,12,d.deb,1);
  if(d.boom)explode(p.x,p.y+.4)}
function explode(x,y){sfx('boom');FX.fire(x,y,26,2.1);FX.fire(x,y+.5,16,2.4);FX.dust(x,y+.3,14,[.14,.12,.11],1.9);FX.shock(x,y,1.5);FX.light(x,y,[2.6,1.3,.4],6,.55);FX.spark(x,y,34,[1,.6,.2],1.8);shake(.42);W.zb=.12;W.decals.push({r:GEN.scorch,x,z:.1,w:2.8,d:1.9,rot:0,col:[1,1,1,1]});
  for(const f of W.f||[])if(Math.abs(f.x-x)<1.7&&f.y<1.6&&!f.inv)f.hurt({d:12,kx:5.4,ky:4.6,h:'B',heavy:1,dir:Math.sign(f.x-x)||1,scorch:.35,un:1},null);
  at(.08,()=>{for(const p of W.props)if(!p.dead&&!p.held&&Math.abs(p.x-x)<1.7&&Math.abs(p.z)<2.1)dmgProp(p,Math.sign(p.x-x)*4,3)})}
function dmgProp(p,vx,d=1){if(p.dead||p.held)return;p.hp-=d;p.hit=.3;if(p.hp<=0)shatter(p,vx,1+Math.min(1,Math.abs(vx)*.08));else{FX.dust(p.x,.9,5,p.d.deb,.8);FX.rocks(p.x,.8,4,p.d.deb,.7);sfx(p.d.metal?'metal':'stone')}}
function breakWall(sd,y){const i=sd<0?0:1;if(W.bound[i]>7)return;W.bound[i]=10.6;const r=GEN[W.st.wall];sfx('stone');sfx('boom');shake(.4);W.zb=.09;FX.shock(sd*7,1,1.2);
  for(const t of W.walls)if(t.sd===sd&&t.on&&t.z>-2.9+t.j*.35+rnd(-.3,.3)){t.on=false;for(let k=0;k<3;k++){const a=rnd(.1,.24),u=lerp(r[0],r[2],rnd(0,.7)),v=lerp(r[1],r[3],rnd(0,.7)),e=.25*(r[2]-r[0]);addShard({x:sd*7,y:t.y+rnd(.7),z:t.z+rnd(.7),vx:sd*rnd(1,6),vy:rnd(0,4),vz:rnd(-1,1.4),p:[[-a,-a],[a,-a*.8],[a*.8,a],[-a*.9,a*.8]],uv:[[u,v+e],[u+e,v+e],[u+e,v],[u,v]],tx:G.gen,col:[...W.st.wc,1],life:14})}}
  FX.dust(sd*7,.9,24,W.st.dust,2)}
// ───────── Lutador ─────────
function sampleAnim(keys,t,base,out){let i=0;while(i<keys.length&&keys[i].t<t)i++;const b=keys[Math.min(i,keys.length-1)],a=i?keys[i-1]:null;const t0=a?a.t:0,k=i>=keys.length?1:clamp((t-t0)/Math.max(.001,b.t-t0));const e=b.e==='o'?1-Math.pow(1-k,3):smooth(k);
  for(const n in base){const x=a&&a.p[n]!==undefined?a.p[n]:base[n],y=b.p[n]!==undefined?b.p[n]:base[n];out[n]=x+(y-x)*e}return out}
// ───────── Expressões: [piscar, raiva, sobrancelha alta, apertar olhos, fechar boca, sorriso, dentes, bico] + mandíbula ─────────
const FC={
 gordox:{idle:[.08,.15,0,.45,0,0,0,0,0],mad:[0,.75,0,.3,.85,-.75,0,0,0],win:[0,0,.3,.35,0,.5,0,0,.3]},rosca:{idle:[.05,.05,.1,.4,0,0,0,0,0],mad:[0,.7,0,.3,.9,-.75,0,0,0],win:[0,0,.35,.35,0,.4,0,0,.35]},
 myco:{idle:[.06,.2,0,.25,.6,0,0,0,0],mad:[0,.6,0,.35,.4,0,.3,0,0],win:[0,.1,.1,.25,.5,.75,0,0,0]},guin:{idle:[.06,.2,0,.25,.6,0,0,0,0],mad:[0,.6,0,.3,.7,-.4,.1,0,0],win:[0,0,.1,.2,.4,.8,0,0,.05]},
 atk:[0,1,0,.35,0,-.25,.9,0,.28],yell:[0,1,0,.3,0,-.1,.75,0,1],hitH:[.75,.8,0,1,0,-.4,1.1,0,.42],hitB:[.15,.2,.9,0,0,-.5,.1,.75,.85],hitS:[.5,.9,0,.9,0,-.3,.9,0,.6],fly:[0,.1,1,0,0,-.4,.5,.2,.95],out:[1,0,0,0,.35,-.7,0,0,.3],dizzy:[.55,0,.6,0,.1,-.7,0,.15,.42],guard:[0,.75,0,.75,.7,-.45,.55,0,0],puff:[.35,0,.35,.2,1,-.6,0,1,0],blow:[0,.35,.2,0,0,-.4,0,1,.5]};
class Fighter{
 constructor(id,x,face,cpu,shadow){this.id=id;this.c=CH[id];this.rig=buildRig(id);this.tx=G.tx[id];this.B=this.rig.newB();this.em=[0,0,0];this.face3={w:new Float32Array(8),jaw:0,gx:0,gy:0,bt:rnd(1,4),bl:0,sx:0,sy:0,st:0};this.dis=0;this.cpu=cpu;this.shadow=shadow;this.face=face;this.x=x;this.y=0;this.vx=this.vy=0;this.hp=100;this.en=50;this.fu=0;this.P={...this.rig.rest};this.T={...this.rig.rest};this.st='idle';this.t=0;this.an=null;this.atk=null;this.ph=rnd(9);this.scorch=0;this.flash=0;this.fc=[1,1,1];this.trail=[];this.in={x:0,y:0,tap:null,tt:0,block:false};this.combo=0;this.ct=0;this.inv=0;this.jug=0;this.xray=0;this.after=[];this.rounds=0;this.q=solve(this.rig,this.P,this.B);this.vis=1;this.ai={t:.4,mv:0};this.dmg=0}
 chip(n){if(this.hp>0)this.hp=Math.max(1,this.hp-n)}
 free(){return this.st==='idle'||this.st==='walk'||this.st==='crouch'||this.st==='block'}
 wp(k){const p=this.q[k];return[this.x+this.face*p[0],this.y+p[1],p[2]]}
 pipeP(){return this.wp('pipe')}
 mouth(){return this.wp('mouth')}
 set(st,an,rate=1){this.st=st;this.t=0;this.an=an?A[an]:null;this.anr=rate;this.atk=null;this.dur=an?A[an][A[an].length-1].t/rate:.3}
 attack(k){const m=MV[k];this.set(m.air?'air':'atk',k,m.air?1:this.c.spd>2.7?1.12:1);this.atk={...m,k,hit:false};this.air=!!m.air;sfx('whoosh');this.trail=[];if(m.mv)this.vx=this.face*m.mv}
 press(b){this.in.tap=b;this.in.tt=.26}
 act(o){ // executa o comando guardado
  const b=this.in.tap,I=this.in,fwd=I.x*this.face;if(!b)return;const down=I.y<-.45,up=I.y>.45,F=fwd>.4,B=fwd<-.4;
  if(this.st==='air'&&this.y>.12&&!this.atk){if(b==='P'&&this.en>=25){I.tap=null;this.en-=25;return this.special(this.c.sp.a[1],o)}if(b==='S'||b==='K'){this.attack(b==='S'?'airp':'airk');I.tap=null}return}
  const can=this.free(),canc=this.st==='atk'&&this.atk&&this.atk.hit&&this.t>this.atk.b*.7;
  if(this.held&&can&&(b==='S'||b==='G'||b==='K')){I.tap=null;if(this.held.d.weapon&&b!=='G')return this.attack('swing');return this.toss()}
  if(W.phase==='finish'&&W.finW===this&&(b==='P'||b==='F')){I.tap=null;return doFinisher()}
  if(can||canc){
   if(b==='P'){const k=up?'u':down?'d':F?'f':B?'b':'n';if(this.en>=25){I.tap=null;this.en-=25;this.special(this.c.sp[k][1],o)}else if(can){I.tap=null;if(!this.cpu)toast('Sem energia')}return}
   if(b==='F'&&this.fu>=100){I.tap=null;return this.fury(o)}
  }
  if(can){I.tap=null;
   if(b==='S')return this.attack(down?'upper':F?'lunge':'jab');if(b==='K')return this.attack(down?'sweep':F?'sidek':up?'axe':'kick');
   if(b==='G'){const p=this.near();if(p&&Math.abs(o.x-this.x)>1.15)return this.pick(p);this.thr=B?-1:F?1:0;return this.attack('grab')}
  }else if(this.st==='atk'&&this.atk&&this.atk.next&&(b==='S'||b==='K')&&this.t>this.atk.b*.95){I.tap=null;const n=this.atk.next;const same=(MV[n].l[0]==='h')===(b==='S');this.attack(same?n:b==='S'?'hook':'spin')}
 }
 near(){let r=null,d=.95;for(const p of W.props)if(!p.dead&&!p.held&&p.d.th&&Math.abs(p.z)<1.3){const q=Math.abs(p.x-this.x);if(q<d){d=q;r=p}}return r}
 pick(p){p.held=true;this.held=p;this.uses=3;this.set('act','smash',1.8);sfx('grab');if(!this.cpu)toast(p.d.weapon?'SOCO bate · AGARRA arremessa':'SOCO arremessa')}
 toss(){const p=this.held;this.set('act','toss',1.15);at(.15,()=>{if(this.held!==p)return;this.held=null;W.proj.push({k:'prop',p,o:this,x:this.x+this.face*.6,y:p.d.weapon?1.35:1.5,vx:this.face*8.4,vy:1.1,g:5,r:p.d.w*.45+.15,d:p.d.boom?6:13,t:0,rot:0,vr:-this.face*7});sfx('whoosh')})}
 dropHeld(){const p=this.held;if(!p)return;this.held=null;p.held=false;p.x=this.x+this.face*.4;p.z=.55;p.y=0}
 // dano recebido
 hurt(h,by){
  if(this.inv>0||this.st==='dead')return false;const dir=h.dir||(by?by.face:1);
  if(this.pry>0&&by&&!h.grab){this.pry=0;this.counter(by);return false}
  const blk=this.st==='block'&&!h.un&&!h.throw&&(by?(by.x-this.x)*this.face>=0:true);
  const p=h.at||[this.x-dir*.2,this.y+(h.h==='H'?1.62:h.h==='L'?.4:1.15)];
  if(blk){const lowMiss=h.h==='L'&&this.in.y>-.4&&h.trip;if(!lowMiss){this.hp=Math.max(1,this.hp-h.d*.14);this.set('bstun','blockhit');this.vx=dir*(h.kx||2)*.75;FX.spark(p[0],p[1],8,[.8,.9,1]);part('ring',p[0],p[1],.2,{s:.5,life:.18,col:[.6,.8,1]});sfx('block');this.fu=Math.min(100,this.fu+3);if(by){by.vx-=dir*1.2;by.fu=Math.min(100,by.fu+2)}W.stop=Math.max(W.stop,.05);return false}}
  const pw=(by?by.c.pow:1)*(by&&by.cpu?[.62,.85,1.08][W.opts.diff]:1);let d=h.d*pw*(this.ct>0&&this.combo>3?.72:1);
  if(W.mode==='train'&&this.hp-d<8)this.hp=100;
  this.combo=this.ct>0?this.combo+1:1;this.ct=.9;this.hp-=d;this.fu=Math.min(100,this.fu+d*.85);if(by){by.fu=Math.min(100,by.fu+d*1.15);by.en=Math.min(100,by.en+3);if(!by.cpu&&this.combo>1)hudCombo(this.combo)}
  this.dropHeld();if(h.scorch)this.scorch=Math.min(1,this.scorch+h.scorch);
  this.flash=.09;this.fc=h.fc||[1,.93,.85];FX.blood(p[0],p[1],dir,h.heavy?22:9,h.heavy?1.35:.85);FX.impact(p[0],p[1],h.col||[1,.72,.35],h.heavy);sfx(h.heavy?'heavy':'hit');
  W.stop=Math.max(W.stop,h.stop||(h.heavy?.11:.055));shake(h.heavy?.13:.045);if(h.heavy){FX.shock(p[0],p[1],.7);W.ab=.012}
  if(this.hp<=0){this.hp=0;const fin=W.mode==='finish';if(!fin&&W.f&&by&&by.rounds===1&&W.phase==='fight'&&!h.last){this.set('dizzy','dizzy');this.face=-dir;startFinish(by,this);return true}h.ky=Math.max(h.ky||0,3.4);h.kx=Math.max(h.kx||0,4)}
  if(this.st==='cine'&&!h.free){this.an=A[pick(['hitH','hitB','hitS'])];this.t=0;return true}
  if(h.ky||this.y>.05||h.trip){this.jug++;const air=this.y>.05;this.set('fly',null);this.vx=dir*(h.kx||2)*(air?.8:1);this.vy=h.ky<0?h.ky:Math.max(1.6,(h.ky||2.6)*(air?.72:1)*Math.max(.35,1-this.jug*.1));this.y=Math.max(this.y,.02);this.spin=h.heavy?rnd(2.4,3.6):2.6;this.rr=.25;if(this.jug>6)this.inv=.6;this.face=-dir}
  else{this.set('hit',h.h==='B'||h.h==='L'?'hitB':h.h==='S'?'hitS':'hitH');this.vx=dir*(h.kx||2);this.face=-dir}
  return true}
 counter(by){this.set('act','slash',1.3);this.inv=.5;W.stop=.12;W.ts=.35;at(.12,()=>W.ts=1);sfx('slash');FX.shock(this.x+this.face*.6,1.3,1);slash(this.x+this.face*.9,1.25,this.c.col,1.6);part('ring',this.x,1.3,.2,{s:1.4,life:.3,col:this.c.col});at(.05,()=>by.hurt({d:15,kx:6.5,ky:3.4,h:'B',heavy:1,col:this.c.col,un:1},this))}
 special(k,o){const c=this.c.col,f=this;const go=(an,r=1)=>{f.set('sp',an,r);f.aura=.6};const near=(r,h)=>{const dx=(o.x-f.x)*f.face;return dx>-.4&&dx<r&&o.y<(h||1.9)};if(!f.cpu)toast(Object.values(f.c.sp).find(s=>s[1]===k)[0]);
  if(k==='firebreath'){go('puffin',1.25);f.aura=.9;sfx('fire');at(.3,()=>{let n=0;const it=()=>{if(f.st!=='sp'||n++>13)return;const m=f.mouth();for(let i=0;i<3;i++)part(i?'boom':'lick',m[0]+f.face*.15,m[1]-.03,m[2]*.5+rnd(0,.15),{vx:f.face*rnd(3.4,6),vy:rnd(-.6,.5),dr:1.6,s:rnd(.5,1.1),life:rnd(.4,.65),col:FIRE,seed:rnd(60)});FX.light(m[0]+f.face,m[1],[2,.8,.2],4,.12);if(n%4===1&&near(2.6,2))o.hurt({d:4,kx:n>10?5:.7,ky:n>10?2.6:0,h:'S',heavy:n>10,scorch:.14,col:FIRE,fc:[1,.4,.1],un:0},f);if(n%5===0)breakAt(f.x+f.face*1.6,.7,f.face);at(.035,it)};it();sfx('fire')})}
  if(k==='meteor'||k==='thunder'||k==='divecut'){f.set('sp','dive');f.dive={k};f.vy=3.4;f.aura=1;f.vx=clamp((o.x-f.x)*1.5,-4.5,4.5);sfx(k==='thunder'?'elec':k==='divecut'?'slash':'fire');if(k==='divecut')f.blade=1}
  if(k==='orb'){go('cast',.9);f.charge=.24;sfx('elec');at(.24,()=>{W.proj.push({k:'orb',o:f,x:f.x+f.face*.9,y:1.3,vx:f.face*2.6,vy:0,r:.42,d:9,t:0,col:ELEC,home:o,h:{kx:3.4,ky:4.2,heavy:1,h:'B',col:ELEC,fc:[.5,.8,1]}});sfx('elec')})}
  if(k==='clones'){go('aura',1.4);sfx('wind');for(let i=0;i<3;i++)at(.18+i*.14,()=>{const s=i%2?-1:1,x0=o.x+s*2.2,x1=o.x-s*1.3;f.ghost(x0,x1,-s);slash(o.x,1.1+i*.2,TEAL,1.5,s*.3);sfx('slash');if(o.y<2)o.hurt({d:i<2?4:7,kx:i<2?.6:5,ky:i<2?0:3.6,h:'S',heavy:i===2,col:TEAL,fc:[.4,1,.85],dir:i<2?-s:f.face,un:0},f)})}
  if(k==='puff'){go('puffin');f.aura=1;at(.12,()=>{const p=f.pipeP();FX.spark(p[0],p[1],8,FIRE,.4)});at(.4,()=>{sfx('fire');let n=0;const it=()=>{if(f.st!=='sp'||n++>16)return;const m=f.mouth(),t=n/16;for(let i=0;i<2;i++)part('boom',m[0]+f.face*.12,m[1]-.05,m[2]*.4+rnd(0,.15),{vx:f.face*rnd(4.5,7.5),vy:rnd(-.45,.35),dr:1.4,s:rnd(.55,1.25),life:rnd(.45,.75),col:FIRE,seed:rnd(6)});FX.smoke(m[0]+f.face*.5,m[1],1,.7,f.face*4,.5,[.4,.42,.42],.4,1);FX.light(m[0]+f.face*1.4,m[1],[2.2,.9,.22],4.6,.12);if(n%4===1&&near(3.3,2))o.hurt({d:3.6,kx:n>12?5.6:.5,ky:n>12?2.8:0,h:'S',heavy:n>12,scorch:.13,col:FIRE,fc:[1,.4,.1]},f);if(n%5===0){breakAt(f.x+f.face*1.5,.6,f.face);breakAt(f.x+f.face*2.6,.6,f.face)}at(.035,it)};it()})}
  if(k==='superp'){go('superp');f.aura=.8;sfx('ready');for(let i=0;i<9;i++)at(i*.035,()=>{const p=f.wp('hR');FX.smoke(p[0],p[1],1,.55,-f.face*.6,.2,[.7,.75,.72],.5,.7);part('ember',p[0]+rnd(-.5,.5),p[1]+rnd(-.5,.5),.2,{s:.014,life:.3,col:FIRE})});f.rush={t:.24,w:.36,v:9.5,hit:{d:16,kx:10,ky:3,h:'B',heavy:1,col:[1,.75,.4],fc:[1,.9,.7],stop:.16},fx:()=>{const p=f.wp('hR');FX.smoke(p[0],p[1],1,.8,-f.face,.1,[.75,.8,.78],.6,.7);part('lick',p[0],p[1],.2,{vx:-f.face,vy:.3,s:.6,life:.25,col:FIRE,seed:rnd(60)})},end:()=>{FX.shock(f.x+f.face,1.2,1.5);W.zb=.08;shake(.3);sfx('boom')}}}
  if(k==='smokep'){go('aura',1.3);sfx('wind');f.inv=.5;FX.smoke(f.x,1,14,1.5,0,.4,[.42,.48,.46],.8,1.9);at(.26,()=>{const b=W.bound,x=clamp(o.x+f.face*1.0,-b[0]+.5,b[1]-.5);f.x=x;f.face=o.x>x?1:-1;FX.smoke(x,1,10,1.2,0,.3,[.55,.62,.6],.8,1.3);at(.1,()=>{f.attack('hook')})})}
  if(k==='herbs'){go('lob');sfx('whoosh');at(.2,()=>{for(let i=0;i<3;i++)W.proj.push({k:'herb',o:f,x:f.x+f.face*.6,y:1.6,vx:f.face*(2.4+i*1.5),vy:2.9-i*.3,g:8.5,r:.3,d:7,t:0,col:[.25,.9,.15],h:{kx:2.6,ky:3.2,heavy:1,h:'L',col:[.4,1,.25],fc:[.6,1,.4]}})})}
  if(k==='smokerise'){go('rise');f.vy=5.3;at(.14,()=>{f.st==='sp'&&(f.y=.05);sfx('wind')});f.rush={t:.55,v:1.6,air:1,hit:{d:14,kx:2.6,ky:7,h:'H',heavy:1,col:[.6,1,.45],fc:[.9,1,.9]},fx:()=>{const p=f.wp('hL');FX.smoke(p[0],p[1],1,.8,0,-.4,[.6,.68,.64],.6,.9);part('lick',p[0],p[1],.2,{vy:.6,s:.7,life:.3,col:FIRE,seed:rnd(60)})}}}
  if(k==='herbrain'){f.set('sp','lob');f.rain=.5;f.vy=Math.max(f.vy,1.8);sfx('whoosh');for(let i=0;i<6;i++)at(.1+i*.07,()=>W.proj.push({k:'herb',o:f,x:f.x+f.face*.4,y:f.y+1.5,vx:f.face*(.6+i*.85),vy:.6,g:9,r:.3,d:5,t:0,col:[.25,.9,.15],h:{kx:2,ky:2.6,heavy:i===5,h:'H',col:[.4,1,.25],fc:[.6,1,.4]}}))}
  if(k==='fireball'){go('cast');sfx('fire');at(.2,()=>{W.proj.push({k,o:f,x:f.x+f.face*.95,y:1.32,vx:f.face*6.2,vy:0,r:.34,d:11,t:0,h:{kx:4,ky:2.4,heavy:1,h:'B',scorch:.28,col:[1,.6,.2],fc:[1,.5,.1]}});FX.fire(f.x+f.face*.9,1.3,10,1);sfx('fire')})}
  if(k==='firerush'){go('rush');sfx('fire');f.rush={t:.4,v:8.6,hit:{d:13,kx:7.6,ky:2.8,h:'B',heavy:1,scorch:.3,col:[1,.6,.2],fc:[1,.5,.1]},fx:()=>{FX.fire(f.x,rnd(.4,1.5),3,1,-f.face*1.2);W.decals.push({r:GEN.scorch,x:f.x,z:.1,w:.7,d:.6,rot:rnd(6),col:[1,1,1,.6]});cap(W.decals,70)}}}
  if(k==='volcano'){go('smash');at(.26,()=>{FX.crater(f.x+f.face*.6,.8);sfx('stone');for(let i=0;i<5;i++)at(i*.11,()=>{const x=f.x+f.face*(1+i*.8);if(Math.abs(x)>W.bound[x<0?0:1])return;W.pill.push({x,t:0});W.lava.push({x,z:.1,s:1.5,r:rnd(6),t:0,l:2.4});FX.fire(x,.4,14,.9);FX.rocks(x,0,4,W.st.dust,.9);FX.light(x,1,[2,.9,.25],3.4,.4);sfx('fire');if(Math.abs(o.x-x)<.55&&o.y<1.8)o.hurt({d:12,kx:1.6,ky:6.8,h:'B',heavy:1,scorch:.35,col:[1,.6,.2],fc:[1,.5,.1],dir:f.face},f);breakAt(x,.4,f.face)})})}
  if(k==='firerise'){go('rise');f.vy=5.4;at(.14,()=>{f.st==='sp'&&(f.y=.05);sfx('fire')});f.rush={t:.55,v:1.4,air:1,hit:{d:14,kx:2.6,ky:7.2,h:'H',heavy:1,scorch:.3,col:[1,.6,.2],fc:[1,.5,.1]},fx:()=>{const p=f.wp('hL');FX.fire(p[0],p[1],4,.9)}}}
  if(k==='plasma'){go('cast',.9);sfx('elec');f.charge=.24;at(.24,()=>{const y=1.32;W.beam={o:f,x:f.x+f.face*.9,y,t:0,l:.34};sfx('boom');sfx('elec');shake(.12);FX.light(f.x+f.face*2,y,[.7,1.4,2.4],6,.35);f.vx=-f.face*2.4;let hx=f.x+f.face*9;if((o.x-f.x)*f.face>0&&o.y<1.6&&!(o.st==='down')){hx=o.x;o.hurt({d:12,kx:6,ky:2.6,h:'B',heavy:1,scorch:.2,col:[.5,.85,1],fc:[.6,.9,1]},f)}W.beam.x1=hx;for(const p of W.props)if(!p.dead&&Math.abs(p.z)<1.4&&(p.x-f.x)*f.face>.5&&(p.x-f.x)*f.face<(hx-f.x)*f.face+.4)dmgProp(p,f.face*6,2)})}
  if(k==='tether'){go('cast');at(.2,()=>{sfx('elec');const ok=(o.x-f.x)*f.face>0&&Math.abs(o.x-f.x)<6&&o.y<1.4&&o.st!=='down'&&o.inv<=0;W.teth={o:f,v:ok?o:null,t:0,l:.5};if(ok){if(o.st==='block'){o.hurt({d:6,kx:0,h:'B'},f);return}o.hurt({d:6,h:'B',kx:0,col:[.5,.85,1],fc:[.6,.9,1]},f);o.pull=.36;o.pf=f;at(.36,()=>{if(f.st==='sp'||f.free()){f.attack('hook')}})}})}
  if(k==='quake'){go('smash');at(.26,()=>{FX.crater(f.x+f.face*.6,1.5);sfx('boom');shake(.45);W.zb=.06;for(const s of[-1,1])for(let i=0;i<6;i++)at(i*.06,()=>{const x=f.x+f.face*.4+s*(.7+i*.6);if(Math.abs(x)<W.bound[x<0?0:1]){FX.rocks(x,0,3,W.st.dust,.8);FX.dust(x,0,3,W.st.dust,.9);part('spark',x,.1,.2,{vy:5,g:6,s:.02,life:.4,col:[.5,.9,1]});breakAt(x,.35,s)}});if(o.y<.3&&Math.abs(o.x-f.x)<3.6)at(.1,()=>o.hurt({d:12,kx:3,ky:5.6,h:'L',heavy:1,un:o.in.y>-.4,col:[.5,.85,1],dir:Math.sign(o.x-f.x)||1},f))})}
  if(k==='surge'){go('aura');f.inv=.3;f.surge=.6;for(let i=0;i<4;i++)at(.24+i*.1,()=>{sfx('elec');FX.light(f.x,1.2,[.6,1.3,2.4],4,.2);if(Math.abs(o.x-f.x)<1.7&&o.y<2.2)o.hurt({d:i<3?3.4:6,kx:i<3?.4:6.5,ky:i<3?0:4,h:'S',heavy:i===3,un:0,scorch:.08,col:[.5,.85,1],fc:[.7,.95,1],dir:Math.sign(o.x-f.x)||1},f)});at(.5,()=>{FX.shock(f.x,1.2,1.3);breakAt(f.x+.9,.8,1);breakAt(f.x-.9,.8,-1)})}
  if(k==='wave'){go('slash');f.blade=.5;at(.16,()=>{sfx('slash');W.proj.push({k,o:f,x:f.x+f.face*.8,y:1.2,vx:f.face*8.4,vy:0,r:.4,d:10,t:0,h:{kx:4.4,ky:0,heavy:1,h:'S',col:c,fc:c}})})}
  if(k==='blink'){go('slash',1.15);f.blade=.6;sfx('wind');f.inv=.4;const x0=f.x;FX.dust(f.x,.1,6,W.st.dust,.8);at(.14,()=>{const d=clamp((o.x-f.x)*f.face,0,4.4),hit=d>0&&(o.x-f.x)*f.face<4.5&&o.y<1.3;const to=hit?o.x+f.face*1.05:f.x+f.face*3.2;f.ghost(x0,to);f.x=clamp(to,-W.bound[0]+.4,W.bound[1]-.4);slash((x0+f.x)/2,1.15,c,Math.abs(f.x-x0)*.6+.8,0);sfx('slash');if(hit){o.face=f.face;at(.09,()=>o.hurt({d:12,kx:2,ky:2.8,h:'S',heavy:1,col:c,fc:c,dir:f.face,un:0},f))}})}
  if(k==='parry'){go('parry');f.pry=.55;part('ring',f.x,1.2,.2,{s:1.2,life:.35,col:c});sfx('wind')}
  if(k==='tornado'){go('tornado');sfx('wind');f.vy=0;f.tor=.7;for(let i=0;i<5;i++)at(.14+i*.09,()=>{f.vx=f.face*2.4;sfx('whoosh');if(near(1.5))o.hurt({d:i<4?3.2:6,kx:i<4?1.8:5.5,ky:i<4?1.8:4.6,h:'S',heavy:i===4,col:c,fc:c},f);breakAt(f.x+f.face*.7,.6,f.face)})}
 }
 mood(dt){const F=this.face3,s=this.st,C=FC[this.id],an=this.an;let t=C.idle,sp=9,talk=0,look=.05,ly=0;const near=W.f&&W.f.length>1&&Math.abs(W.f[0].x-W.f[1].x)<2.4;
  if(s==='dead')t=FC.out;else if(s==='down')t=this.t>.35?FC.out:FC.hitS;else if(an===A.hitH){t=FC.hitH;sp=26}else if(an===A.hitB){t=FC.hitB;sp=26}else if(an===A.hitS){t=FC.hitS;sp=26}else if(s==='fly'||s==='grabbed'){t=FC.fly;sp=16}else if(an===A.dizzy){t=FC.dizzy;sp=6;look=Math.sin(W.now*2.6)*.16;ly=Math.sin(W.now*3.3)*.08}else if(an===A.win)t=C.win;
  else if(an===A.puffin||an===A.iR){const q=this.t*(this.anr||1),b=an===A.iR?1.3:.36,e=an===A.iR?2.1:.95;if(this.id==='gordox')t=q>.3?FC.yell:C.mad;else t=q<b?FC.puff:q<e?FC.blow:C.idle;sp=14}
  else if(s==='sp'||s==='atk'&&this.atk&&this.atk.heavy||an===A.aura||an===A.smash||an===A.iG&&this.t>1.15&&this.t<2.2){t=FC.yell;sp=20}else if(s==='atk'||s==='cine'&&W.phase!=='pre'){t=FC.atk;sp=22}else if(s==='block'||s==='bstun'){t=FC.guard;sp=18}else if(this.hp<40&&s!=='cine')t=[0,.5,.25,.25,0,-.5,.25,0,.22+.14*Math.sin(W.now*5.5)];else if(near&&W.phase==='fight')t=C.mad;
  if(W.phase==='pre'&&W.intro&&W.f[W.intro.i]===this){const q=W.intro.t;if(q>.35&&q<2.6&&t!==FC.puff&&t!==FC.blow&&t!==FC.yell)talk=1}
  F.bt-=dt;if(F.bt<0){F.bt=rnd(1.4,4.6);F.bl=.15}F.bl-=dt;const bk=F.bl>0?Math.sin(clamp(F.bl/.15)*Math.PI):0,k=1-Math.exp(-dt*sp);F.w0=F.w0||new Float32Array(8);for(let i=0;i<8;i++)F.w0[i]+=(t[i]-F.w0[i])*k;for(let i=0;i<8;i++)F.w[i]=F.w0[i];F.w[0]=Math.max(F.w0[0],bk);
  let jw=t[8];if(talk){const q=W.now*17;const m=Math.max(0,Math.sin(q)*.5+Math.sin(q*.63+1)*.5);jw=.05+m*.5;F.w[7]+=.35*Math.max(0,Math.sin(q*.41));F.w[4]=Math.max(0,.7-m*1.6);F.w[2]+=.35*Math.max(0,Math.sin(q*.17))}F.jaw+=(jw-F.jaw)*(1-Math.exp(-dt*(talk?28:sp*1.2)));
  F.st-=dt;if(F.st<0){F.st=rnd(.5,1.8);F.sx=rnd(-.035,.035);F.sy=rnd(-.03,.03)}const kk=1-Math.exp(-dt*22);F.gx+=(look+F.sx-F.gx)*kk;F.gy+=(ly+F.sy-F.gy)*kk}
 ghost(a,b,fc){const n=Math.abs(a-b)<.05?1:6;const B=new Float32Array(this.B);for(let i=0;i<n;i++)this.after.push({x:lerp(a,b,i/n),y:this.y,face:fc||this.face,t:-i*.014,l:.34,B});cap(this.after,14)}
 fury(o){const f=this;f.fu=0;f.set('cine','aura',1.2);f.inv=3;W.furyF=f;W.fz=.95;sfx('ready');cutin(f);S.say(f.c.fury.toLowerCase());
  at(.02,()=>{f.set('cine','dash',.8);f.vx=f.face*9;sfx('whoosh');let n=0;const run=()=>{const dx=(o.x-f.x)*f.face;f.vx=f.face*9;auraFx(f);if(dx<1.25&&dx>-.6&&o.y<1.5){f.vx=0;if(o.st==='block'){o.hurt({d:20,kx:6,h:'B',heavy:1},f);f.set('act','hook');f.inv=0;return}o.inv=0;return furyHits(f,o,false)}if(++n>26){f.vx=0;f.set('act','lunge');f.inv=0;return}at(.016,run)};run()})}
 update(dt,o){
  this.t+=dt;this.flash-=dt;if(this.inv>0)this.inv-=dt;if(this.pry>0)this.pry-=dt;this.ct-=dt;this.xray-=dt;this.aura-=dt;this.in.tt-=dt;if(this.in.tt<0)this.in.tap=null;this.en=Math.min(100,this.en+dt*7);this.blade-=dt;this.surge-=dt;this.charge-=dt;this.tor-=dt;
  const I=this.in,s=this.st;const fight=W.phase==='fight'||W.phase==='finish';
  if(this.pull>0){this.pull-=dt;const tx=this.pf.x+this.pf.face*1.05;this.x=lerp(this.x,tx,1-Math.exp(-dt*13))}
  if(s==='cine'||s==='grabbed'){this.x+=this.vx*dt;if(s==='cine')this.vx*=Math.exp(-dt*3)}
  else if(this.free()){
   if(o&&Math.abs(o.x-this.x)>.12)this.face=o.x>this.x?1:-1;this.jug=0;
   if(fight){this.act(o)}
   if(this.free()){const fwd=I.x*this.face;
    if(fight&&I.block)this.st='block';else if(fight&&I.y<-.5)this.st='crouch';else if(fight&&I.y>.55&&!this.held){this.set('air',null);this.vy=5.7;this.y=.01;this.vx=(Math.abs(I.x)>.3?Math.sign(I.x)*3:0);sfx('whoosh');FX.dust(this.x,0,4,W.st.dust,.6)}
    else if(fight&&Math.abs(I.x)>.25)this.st='walk';else this.st='idle';
    const sp=this.st==='walk'?this.c.spd*(fwd>0?1:.74)*Math.min(1,Math.abs(I.x)*1.15)*Math.sign(I.x):0;if(this.st!=='air'){this.vx=lerp(this.vx,sp,1-Math.exp(-dt*16));this.x+=this.vx*dt;this.ph+=this.vx*this.face*dt*4.4}}}
  else if(s==='dash'){this.x+=this.vx*dt;this.vx*=Math.exp(-dt*5);this.act(o);if(this.st==='dash'&&this.t>this.dur)this.st='idle'}
  else if(s==='atk'||s==='sp'||s==='act'||s==='bstun'||s==='hit'){
   if(this.rush&&s==='sp'){const r=this.rush;if(this.t>(r.w||.16)){r.t-=dt;this.x+=this.face*r.v*dt;if(r.air){this.y+=this.vy*dt;this.vy-=13*dt;if(this.y<0)this.y=0}r.acc=(r.acc||0)+dt;while(r.acc>.026){r.acc-=.026;r.fx()}breakAt(this.x+this.face*.5,.45,this.face);const dx=(o.x-this.x)*this.face;if(!r.done&&dx<1.2&&dx>-.5&&Math.abs(o.y-this.y)<1.5){r.done=1;o.hurt(r.hit,this);if(r.end)r.end();if(!r.air)r.t=Math.min(r.t,.06)}}if(r.t<=0)this.rush=null}
   else if(this.dive){const d=this.dive;if(this.t>.17){this.vy=-13}else this.vy-=9*dt;this.x+=this.vx*dt;this.y+=this.vy*dt;if(d.k==='divecut'&&this.t>.17)this.ghost(this.x,this.x);if(d.k==='meteor')FX.fire(this.x,this.y+.8,3,.8,0);if(d.k==='thunder'&&Math.random()<.5)FX.elec(this.x,this.y+1,1);if(this.y<=0){this.y=0;this.dive=null;this.vx=0;diveLand(this,o,d.k)}}
   else if(this.rain>0){this.rain-=dt;this.vy-=3*dt;this.x+=this.vx*.4*dt;this.y=Math.max(0,this.y+this.vy*dt);if(this.rain<=0||this.y<=0){this.rain=0;this.an=null;this.st=this.y>0?'air':'idle'}}
   else{this.x+=this.vx*dt;this.vx*=Math.exp(-dt*7);if(this.y>0){this.vy-=14*dt;this.y=Math.max(0,this.y+this.vy*dt)}}
   const a=this.atk;if(a&&s==='atk'){this.act(o);if(this.st==='atk'&&this.atk===a)this.strike(o)}
   if(this.st===s&&this.t>this.dur&&!this.dive&&!(this.rain>0)){this.rush=null;this.y=0;this.st='idle';this.an=null}}
  else if(s==='air'){this.x+=this.vx*dt;this.vy-=14*dt;this.y+=this.vy*dt;if(this.atk)this.strike(o);else this.act(o);if(this.y<=0){this.y=0;this.vy=0;this.set('idle',null);this.vx*=.3;sfx('land');FX.dust(this.x,0,5,W.st.dust,.7);if(this.vy<-7)shake(.05)}}
  else if(s==='fly'){this.vy-=13.5*dt;this.x+=this.vx*dt;this.y+=this.vy*dt;this.rr=Math.min(1.52,this.rr+this.spin*dt);
   if(Math.abs(this.vx)>2.4&&this.x-(this.lx||0)!==0)for(const p of W.props)if(!p.dead&&!p.held&&p.z>-1.45&&p.z<1&&!p.d.hang&&Math.abs(p.x-this.x)<p.d.w*.5+.18&&this.y<p.d.h){const v=this.vx;dmgProp(p,v,2);this.vx*=.8;this.chip(4);FX.blood(this.x,this.y+.9,Math.sign(v),12,1);W.stop=Math.max(W.stop,.06);sfx('heavy')}
   if(this.y<=0){this.y=0;const v=this.vy;sfx('land');FX.dust(this.x,0,7,W.st.dust,.9);if(v<-6.5){FX.crater(this.x,.9);sfx('heavy');shake(.18);if(this.vyb!==1){this.vyb=1;this.vy=2.6;this.y=.01;this.vx*=.6;FX.blood(this.x,.3,0,10,1);return}}else shake(.07);if(W.opts.blood&&this.hp<70)splat(this.x,.2,.9);this.vyb=0;this.set(this.hp<=0?'dead':'down',null);this.dur=.55;if(this.hp<=0)onKO(this,o)}}
  else if(s==='down'){this.x+=this.vx*dt;this.vx*=Math.exp(-dt*6);this.inv=Math.max(this.inv,.05);if(this.t>this.dur){this.st='getup';this.t=0;this.inv=.55}}
  else if(s==='getup'){if(this.t>.4){this.st='idle';this.an=null;this.jug=0;this.inv=.25}}
  else if(s==='dead'){this.x+=this.vx*dt;this.vx*=Math.exp(-dt*5)}
  // limites e paredes
  for(const sd of[-1,1]){const b=W.bound[sd<0?0:1]-.35;if(this.x*sd>b){if(this.st==='fly'&&Math.abs(this.vx)>2.3&&W.bound[sd<0?0:1]===7){breakWall(sd);this.vx*=.85;this.chip(6);W.stop=.1;FX.blood(this.x,1.1,sd,20,1.3);sfx('heavy')}else{this.x=sd*b;if(this.st==='fly'&&Math.abs(this.vx)>2.5){this.vx*=-.35;shake(.12);sfx('stone');FX.dust(this.x,1,8,W.st.dust,1)}}}}
  if(this.hp<45&&Math.random()<dt*(1.5-this.hp/45)*(W.opts.blood?1.3:0)&&s!=='dead'){const p=this.wp(pick(['hL','hR','waist','eR']));part('blood',p[0],p[1],.15,{vx:rnd(-.3,.3),g:9,s:.022,life:2})}
  if(this.id==='myco'&&this.hp<55&&Math.random()<dt*4){const p=this.wp(pick(['eL','hL','sL']));FX.spark(p[0],p[1],4,[.6,.9,1],.5)}
  if(this.scorch>.25&&Math.random()<dt*5*this.scorch){const p=this.wp(pick(['waist','sL','sR']));part('smoke',p[0],p[1],.1,{vy:.7,s:.24,life:.9,col:[.16,.14,.13],a:.3})}
  this.pose(dt)}
 strike(o){const a=this.atk,t=this.t*(this.anr||1);const tip=this.wp(a.l);if(t>a.a-.05&&t<a.b+.05){const h=a.l[0]==='h',e=this.wp(h?'e'+a.l[1]:'k'+a.l[1]),d=v3.norm(v3.sub(tip,e));this.trail.push({a:v3.add(tip,v3.mul(d,.1)),b:v3.mix(tip,e,h?.55:.5),t:0})}if(t<a.b&&!a.hit&&!a.air&&!a.weapon){const g=(o.x-this.x)*this.face;if(g>.98&&g<a.r+.12)this.x+=this.face*Math.min(g-.98,.09)}
  if(t<a.a||t>a.b||a.hit)return;const dx=(o.x-this.x)*this.face,dy=o.y-this.y;
  if(!a.br&&a.heavy||a.k==='spin'&&!a.br){a.br=1;breakAt(this.x+this.face*a.r*.75,.5,this.face)}
  if(dx<-.25||dx>a.r||Math.abs(dy)>(a.anti?1.9:1.35))return;if(o.st==='down'||o.st==='dead'||o.st==='getup'&&a.grab)return;
  if((a.h==='H')&&(o.st==='crouch')&&!a.air&&!a.anti)return;
  if(a.grab){if(o.y>.2||o.inv>0||o.st==='fly')return;a.hit=true;return this.throwIt(o)}
  a.hit=true;const h={...a,at:[lerp(tip[0],o.x-this.face*.12,.55),o.y+lerp(clamp(tip[1]-o.y,.3,1.75),{H:1.62,S:1.4,B:1.12,L:.35}[a.h],.75)],col:this.c.col};
  if(a.weapon&&this.held){const p=this.held;if(--this.uses<=0){this.held=null;p.x=tip[0]+this.face*.4;p.y=tip[1];p.z=.2;p.held=false;shatter(p,this.face*4)}}
  if(this.id==='myco'&&a.l==='hL'){h.d*=1.25;h.kx*=1.2;h.fc=[.7,.95,1];FX.spark(h.at[0],h.at[1],12,[.5,.9,1]);sfx('elec')}
  if(this.id==='gordox'&&a.l[0]==='h'){h.scorch=.05;FX.fire(h.at[0],h.at[1],5,.7)}
  o.hurt(h,this)}
 throwIt(o){const f=this,dir=f.thr||0;f.set('cine','lift');o.dropHeld();o.set('grabbed',null);o.vx=0;sfx('grab');f.gr={o,t:0,dir};
  const T=dir?.42:.53;at(T,()=>{f.gr=null;const d=dir?dir*f.face:f.face;if(dir){o.set('fly',null);o.y=1.15;o.x=f.x+d*.5;o.rr=1.2;o.spin=1;o.face=-d;o.vx=d*9.6;o.vy=1.6;o.chip(7);sfx('whoosh');f.fu=Math.min(100,f.fu+10)}
   else{o.st='idle';o.y=0;o.x=f.x+f.face*1.05;o.hurt({d:14,kx:1.4,ky:3.4,h:'B',heavy:1,throw:1,free:1,stop:.14,at:[o.x,.4]},f);o.rr=1.45;FX.crater(o.x,1.25);sfx('stone');FX.shock(o.x,.3,1);W.zb=.06;splat(o.x,.2,1.4)}});at(T+.42,()=>{if(f.st==='cine'){f.st='idle';f.an=null}})}
 pose(dt){const R=this.rig.rest,T=this.T;let base=R,rate=20;const s=this.st,low=clamp((45-this.hp)/45);
  const B={...R};B.hy-=.012+Math.sin(W.now*(3.2+low*3)+this.ph)*(.012+low*.012);B.lean+=.03+low*.13+Math.sin(W.now*2.2)*.012;B.head+=low*.12;B.ry+=Math.sin(W.now*3.2)*.02-low*.1;B.ly+=Math.sin(W.now*3.2+1)*.02-low*.12;
  if(s==='walk'){const p=this.ph;B.fx+=Math.sin(p)*.15;B.fy+=Math.max(0,Math.cos(p))*.07;B.gx-=Math.sin(p)*.15;B.gy+=Math.max(0,-Math.cos(p))*.07;B.hy-=Math.abs(Math.sin(p))*.025;B.lean+=.05*Math.sign(this.vx*this.face)}
  const ps=s==='crouch'?POSE.crouch:s==='block'?(this.in.y<-.45?{...POSE.block,hy:-.38,lean:.15}:POSE.block):s==='air'?POSE.jump:s==='down'||s==='dead'?POSE.down:s==='getup'?(this.t<.24?POSE.rise0:null):null;if(ps)Object.assign(B,ps);
  if(s==='fly'){Object.assign(B,POSE.fly);B.rot=this.rr;B.py=-this.rr/1.52*.7*clamp(1-this.y*.5)}
  if(this.held&&!this.an)Object.assign(B,this.held.d.weapon?POSE.wield:POSE.hold);
  if(s==='grabbed')Object.assign(B,{rx:.6,ry:.4,lx:-.5,ly:.5,rot:this.P.rot,fk:1,kx:.3,ky:-.8,gk:1,jx:-.1,jy:-.9});
  if(this.an){let t=this.t*(this.anr||1);if((this.an===A.dizzy||this.an===A.win)){const d=this.an[this.an.length-1].t;t=t%d}sampleAnim(this.an,t,B,T);rate=s==='hit'||s==='bstun'?48:75}else Object.assign(T,B);
  if(s==='down'||s==='dead'||s==='fly')rate=16;const k=1-Math.exp(-dt*rate);const P=this.P;while(P.turn-T.turn<-2.2)P.turn+=4;for(const n in R)if(n!=='sw')P[n]+=(T[n]-P[n])*k;
  this.q=solve(this.rig,P,this.B);
  if(this.gr){const g=this.gr;g.t+=dt;const t=g.t,o=g.o,u=smooth(t/.34),e=clamp((t-.4)/.13);const q=this.wp('hL'),r=this.wp('hR');o.x=lerp(this.x+this.face*lerp(.9,.05,u),this.x+this.face*1.05,e);o.y=lerp(u*.95,-.1,e*e);o.P.rot=lerp(0,g.dir?1.3:1.5,u)+e*.1;o.P.py=lerp(0,-.35,u);o.face=-this.face;o.q=solve(o.rig,o.P,o.B)}
  this.mood(dt);
  const lx=this.pX===undefined?this.x:this.pX,dv=clamp((this.x-lx)*this.face/Math.max(dt,.004)*.05,-.22,.22);this.sv=(this.sv||0)+((-dv-(this.sw||0))*120-(this.sv||0)*9)*Math.min(dt,.03);this.sw=(this.sw||0)+this.sv*Math.min(dt,.03);P.sw=clamp(this.sw,-.3,.3);this.pX=this.x}
}
function breakAt(x,r,dir){for(const p of W.props)if(!p.dead&&!p.held&&p.z>-1.45&&Math.abs(p.x-x)<r+p.d.w*.4)dmgProp(p,dir*4,1.5);for(const p of W.props)if(!p.dead&&p.d.hang&&Math.abs(p.x-x)<r*.6&&Math.random()<.4)shatter(p,dir)}
function diveLand(f,o,k){const near=(o.x-f.x)*(o.x-f.x)<3.4&&o.y<1.6,dir=Math.sign(o.x-f.x)||1;FX.crater(f.x,1.3);shake(.35);W.zb=.07;FX.shock(f.x,.4,1.3);sfx('boom');if(k==='meteor'){FX.fire(f.x,.4,26,1.4);W.lava.push({x:f.x,z:.1,s:2.4,r:1,t:0,l:3});FX.light(f.x,.8,[3,1.2,.3],6,.5);sfx('fire')}if(k==='thunder'){for(let i=0;i<4;i++)W.bolts.push({x0:f.x+rnd(-1,1),y0:5.4,x1:f.x+rnd(-.3,.3),y1:0,t:0,l:.22,w:1.6});FX.elec(f.x,.4,5);FX.light(f.x,1,[1.2,2.4,4.5],7,.35);sfx('elec')}if(k==='divecut'){slash(f.x,.5,TEAL,2.2,0);FX.light(f.x,.8,[.4,2,1.7],5,.3);sfx('slash')}
 breakAt(f.x,1.4,dir);if(near)o.hurt({d:14,kx:3.6,ky:5.4,h:'B',heavy:1,un:0,scorch:k==='meteor'?.3:.05,col:k==='meteor'?FIRE:k==='thunder'?ELEC:TEAL,fc:[1,.9,.8],dir},f)}
function slash(x,y,col,len,rot){W.slash.push({x,y,col,len,rot:rot===undefined?rnd(-.9,.9):rot+rnd(-.06,.06),t:0})}
function splat(x,z,s){if(!W.opts.blood)return;W.decals.push({r:GEN['splat'+(Math.random()*4|0)],x:x+rnd(-.2,.2),z:z+rnd(-.2,.2),w:s*rnd(.8,1.3),d:s*rnd(.5,.8),rot:rnd(TAU),col:[.3,.012,.01,.82]});cap(W.decals,70)}
function auraFx(f){const c=f.c.col;if(f.id==='gordox')FX.fire(f.x,rnd(.2,1.6),3,1,-f.face);else if(f.id==='myco'){FX.elec(f.x,rnd(.5,1.7),1)}else if(f.id==='rosca')FX.smoke(f.x,rnd(.3,1.6),1,.8,-f.face*1.5,.2,[.6,.68,.64],.6,.8);else if(Math.random()<.5)f.ghost(f.x,f.x)}
// sequência cinematográfica da FÚRIA e da finalização
function furyHits(f,o,fin){f.set('cine','jab');o.dropHeld();o.set('cine','hitH');o.vx=0;f.inv=o.inv=0;f.inv=9;W.focus=fin?1:.8;const n=fin?12:8,seq=['jab','cross','kick','hook','cross','spin','jab','hook','kick','cross','hook','spin'],c=f.id==='guin'?TEAL:f.id==='myco'?ELEC:f.id==='rosca'?[.5,1,.35]:FIRE;if(fin)return fatality(f,o,c);const each=fin?1:2.6;
  for(let i=0;i<n;i++)at(.05+i*.16,()=>{if(f.id==='guin'&&i%2){const s=-f.face;f.ghost(f.x,o.x+f.face*1);f.x=o.x+f.face*1.02;f.face=s;o.face=-s}
    f.x=lerp(f.x,o.x-f.face*1.05,.6);const k=seq[i%seq.length];f.an=A[f.id==='guin'?pick(['slash','swing','slash']):k];f.t=.06;f.st='cine';f.anr=1.25;f.trail=[];if(f.id==='guin')f.blade=.4;
    at(.07,()=>{o.hurt({d:each,h:pick(['H','B','S']),heavy:i%3===2,col:c,fc:c,un:1,scorch:f.id==='gordox'?.09:.05,stop:.03,dir:f.face,last:1},f);if(f.id==='guin'){slash(o.x,rnd(.7,1.7),c,1.3);sfx('slash')}if(f.id==='gordox'){FX.fire(o.x,rnd(.8,1.6),14,.8);sfx('fire')}if(f.id==='rosca'){FX.smoke(o.x,rnd(.8,1.6),3,1,f.face*2,.3,[.6,.7,.62],.6,.9);FX.leaves(o.x,1.2,3)}if(f.id==='myco'){W.bolts.push({x0:f.x,y0:4.4,x1:o.x,y1:rnd(.6,1.7),t:0,l:.16});sfx('elec');FX.light(o.x,1.4,[.7,1.4,2.6],4,.2)}})});
  const T=.05+n*.16+.1;at(T,()=>{f.an=A.upper;f.t=0;f.anr=.9;at(.17,()=>{o.xray=.17;W.ts=.13;W.tsr=.6;W.zb=.05;sfx('crack');FX.shock(o.x,1.3,1.3);o.an=A.hitB;o.t=.04;FX.blood(o.x,1.2,f.face,26,1.2);o.crk={x:o.x,y:1.25};shake(.1)})});
  at(T+.42,()=>{const D=f.face;if(f.id==='gordox'||f.id==='rosca'){W.dragon={x:f.x-D*.6,dir:D,t:0,l:1.5,sp:5.6,k:f.id==='rosca'?'smoke':'fire',col:f.id==='rosca'?[.3,1,.25]:FIRE};sfx('fire');sfx('boom')}if(f.id==='myco'){for(let i=0;i<9;i++)at(i*.05,()=>{const x=o.x+rnd(-1,1);W.bolts.push({x0:x+rnd(-1,1),y0:5,x1:x,y1:0,t:0,l:.18,w:2});FX.light(x,1,[.9,1.6,2.8],5,.2);sfx('elec');breakAt(x,.6,D)});sfx('boom')}if(f.id==='guin'){for(let i=0;i<9;i++)at(i*.03,()=>{slash(o.x,rnd(.4,1.8),c,2.6);sfx('slash')});f.set('cine','slash')}else f.set('cine','lunge');W.white=.22;
    at(.1,()=>{o.st='idle';o.hurt({d:fin?99:14,kx:fin?9.5:10.5,ky:3,h:'B',heavy:1,free:1,un:1,col:c,fc:c,stop:.18,dir:D,last:1,scorch:f.id==='guin'?0:.3},f);o.hp=fin?0:o.hp;FX.blood(o.x,1.2,D,fin?60:34,1.8);FX.shock(o.x,1.2,1.6);shake(.5);W.focus=0;W.zb=.12;
     if(fin){W.ts=.4;W.tsr=.9;const ps=W.props.filter(p=>!p.dead&&!p.held);ps.forEach(p=>at(.1+Math.abs(p.x-o.x)*.09,()=>shatter(p,D*5,1.5)));for(let i=0;i<5;i++)at(.1+i*.13,()=>FX.crater(o.x+D*i*1.1,1.2));at(.35,()=>{breakWall(-1);breakWall(1)})}
    });at(.6,()=>{f.inv=0;if(f.st==='cine'){f.st='idle';f.an=null}})})}
// ───────── Fatality: cada um com o seu ─────────
function fatality(f,o,c){f.set('cine','jab');o.dropHeld();o.set('cine','hitH');o.vx=0;f.inv=9;W.focus=1;W.fatal=f;o.burn=0;const D=f.face,seq=['jab','cross','kick','hook','spin'];
  for(let i=0;i<5;i++)at(.05+i*.2,()=>{f.x=lerp(f.x,o.x-f.face*1.02,.6);f.an=A[f.id==='guin'?pick(['slash','swing']):seq[i]];f.t=.05;f.st='cine';f.anr=1.2;f.trail=[];if(f.id==='guin')f.blade=.4;at(.08,()=>{o.hurt({d:0,h:pick(['H','B','S']),heavy:i%2===1,col:c,fc:c,un:1,stop:.03,dir:f.face,last:1},f);sfx(f.id==='guin'?'slash':'hit')})});
  const gone=(t0,dur,col,fx)=>{let n=0;const it=()=>{n+=.03;o.disC=col;o.dis=clamp(n/dur);o.burn=1;fx(o,n/dur);if(n<dur)at(.03,it);else{o.dis=1;o.st='dead';o.an=null;W.focus=0;W.fatal=null;f.inv=0;for(let i=0;i<14;i++)part('ash',o.x+rnd(-.4,.4),rnd(.1,1.4),rnd(-.2,.3),{vy:-.2,g:1,s:rnd(.01,.03),life:2,col:[.05,.05,.05]});at(.5,()=>onKO(o,f))}};at(t0,it)};
  const rise=(q,k)=>{for(let i=0;i<3;i++){const y=lerp(0,1.9,Math.min(1,k+rnd(-.15,.15)));part('ember',q.x+rnd(-.3,.3),y,rnd(-.2,.3),{vx:rnd(-.5,.5)+D*.3,vy:rnd(.5,2),s:rnd(.008,.02),life:rnd(.7,1.8),col:q.disC})}};
  if(f.id==='gordox'){at(1.15,()=>{f.set('cine','puffin',1.05);o.an=A.dizzy;o.t=0;f.aura=3});at(1.5,()=>{let n=0;const it=()=>{if(n++>44)return;const m=f.mouth();for(let i=0;i<2;i++)part('boom',m[0]+D*.12,m[1]-.04,rnd(0,.2),{vx:D*rnd(3.5,6),vy:rnd(-.6,.3),dr:1.8,s:rnd(.6,1.3),life:rnd(.4,.7),col:FIRE,seed:rnd(6)});FX.light(o.x,1.2,[3,1.2,.3],5,.1);if(n%9===0){sfx('fire');FX.fire(o.x,rnd(.4,1.6),14,1)}o.scorch=Math.min(1,o.scorch+.03);o.burn=1;if(n>10)f.an=A.puffin,f.t=.6;at(.035,it)};it()});gone(2.6,1.5,FIRE,(q,k)=>{rise(q,k);if(Math.random()<.4)part('lick',q.x+rnd(-.2,.2),rnd(.2,1.6),.2,{vy:1,s:.8,life:.4,col:FIRE,seed:rnd(60)})})}
  if(f.id==='myco'){at(1.15,()=>{f.set('cine','smash',.8);o.an=A.dizzy;o.t=0;f.charge=.6;sfx('elec')});for(let i=0;i<13;i++)at(1.45+i*.11,()=>{const x=o.x+rnd(-.25,.25);W.bolts.push({x0:x+rnd(-1.6,1.6),y0:5.6,x1:x,y1:rnd(.8,1.8),t:0,l:.16,w:1.5});FX.elec(o.x,rnd(.4,1.7),2);FX.light(o.x,1.4,[1,2.2,4.4],6,.14);sfx('elec');shake(.12);if(i%3===1)o.xray=.09;o.an=A[pick(['hitH','hitB','hitS'])];o.t=0;if(i%4===0)sfx('boom')});at(2.95,()=>{FX.shock(o.x,1.2,1.8);W.white=.3;W.zb=.1;sfx('boom');part('nova',o.x,1.2,.3,{s:4,life:.8,col:ELEC})});gone(3,.8,ELEC,(q,k)=>{rise(q,k);FX.elec(q.x,rnd(.3,1.6),1)})}
  if(f.id==='guin'){at(1.2,()=>{o.an=A.dizzy;o.t=0;f.set('cine','slash',.8);f.blade=.7;sfx('slash');const x0=f.x;at(.16,()=>{f.x=o.x+D*1.5;f.ghost(x0,f.x);slash(o.x,1.2,TEAL,2.4,0);sfx('slash')})});at(1.9,()=>{f.set('cine','iN');f.t=.5;f.face=D;W.ts=.45;W.tsr=.7});for(let i=0;i<16;i++)at(2.45+i*.035,()=>{slash(o.x+rnd(-.15,.15),rnd(.3,1.8),TEAL,rnd(1,1.9));sfx('slash');o.flash=.06;o.fc=[.4,1,.9];shake(.06);if(i%4===0)FX.blood(o.x,rnd(.7,1.6),D*(i%8?1:-1),16,1)});gone(3.15,1.4,TEAL,rise)}
  if(f.id==='rosca'){at(1.15,()=>{f.set('cine','iR',1.1);f.aura=2;o.an=A.dizzy;o.t=0;sfx('wind')});at(2.35,()=>{W.dragon={x:f.x,dir:D,t:0,l:2.1,sp:2.3,k:'smoke',col:[.35,1,.3],up:.2};sfx('boom');sfx('wind');const m=f.mouth();FX.smoke(m[0],m[1],8,1.1,D*3,.3,[.6,.7,.64],.8,1.6)});at(2.9,()=>{for(let i=0;i<10;i++)at(i*.08,()=>{FX.smoke(o.x,rnd(.3,1.7),3,1.6,0,.3,[.5,.6,.54],.9,1.8);FX.leaves(o.x,rnd(.5,1.6),4,.8);if(i%3===0)FX.fire(o.x,rnd(.5,1.5),14,.8,0,[.35,1,.2])});sfx('fire')});gone(3.1,.9,[.4,1,.3],rise)}
  at(4.7,()=>{if(f.st!=='dead')f.set('cine','win')})}
// ───────── Apresentação antes da luta ─────────
function introFx(f,n){const I=(t,fn)=>at(t,()=>{if(W.phase==='pre')fn()});f.an=A[f.c.intro[0]];f.t=0;f.st='cine';f.anr=1;say(f);const D=f.face;
  if(f.id==='gordox'){I(.1,()=>sfx('fire'));for(let i=0;i<10;i++)I(.15+i*.1,()=>{FX.fire(f.x+rnd(-.5,.5),.15,3,.7);W.lava.length<4&&W.lava.push({x:f.x+rnd(-.3,.3),z:.1,s:1.5,r:rnd(6),t:0,l:2.6})});I(1.18,()=>{f.aura=1.6;for(const s of[-1,1])W.pill.push({x:f.x+s*1.05,t:0});FX.fire(f.x-.8,.8,20,1.2);FX.fire(f.x+.8,.8,20,1.2);FX.shock(f.x,1,1.2);FX.light(f.x,1.4,[3,1.2,.3],6,.7);shake(.25);sfx('boom');sfx('fire')})}
  if(f.id==='myco'){I(.4,()=>{f.charge=.5;sfx('metal')});for(let i=0;i<7;i++)I(1.1+i*.12,()=>{const q=f.wp('hL');FX.elec(q[0],q[1],3);FX.light(q[0],q[1],[.8,1.8,3.6],4,.14);sfx('elec');f.aura=.4});I(1.2,()=>W.bolts.push({x0:f.x+1,y0:5.6,x1:f.wp('hL')[0],y1:f.wp('hL')[1],t:0,l:.3,w:1.6}));I(2.1,()=>{sfx('heavy');const q=f.wp('hL');FX.impact(q[0],q[1],ELEC,1);shake(.15)})}
  if(f.id==='guin'){I(.1,()=>sfx('gong'));I(1.15,()=>{f.blade=1.9;sfx('slash');FX.light(f.x,1.4,[.4,1.8,1.5],4,.5)});I(1.45,()=>{slash(f.x+D*.6,1.1,TEAL,1.9,-.5*D);sfx('slash');FX.dust(f.x,.05,8,W.st.dust,1.2);f.ghost(f.x-D*1.2,f.x);shake(.1)})}
  if(f.id==='rosca'){for(let i=0;i<9;i++)I(.2+i*.1,()=>{const p=f.pipeP();FX.spark(p[0],p[1],2,FIRE,.25);f.aura=.4});I(.3,()=>sfx('wind'));for(let i=0;i<14;i++)I(1.35+i*.045,()=>{const m=f.mouth();FX.smoke(m[0]+D*.1,m[1]-.03,1,.65,D*rnd(1.5,2.8),rnd(-.1,.3),[.5,.56,.55],.6,1.9)});I(1.4,()=>sfx('wind'));I(2.2,()=>{FX.leaves(f.x,1.4,10,.8)})}}
function startIntro(){W.phase='pre';W.intro={i:-1,t:9};for(const f of W.f){f.st='cine';f.an=null}nextIntro()}
function nextIntro(){const I=W.intro;if(!I)return;W.q=[];I.i++;I.t=0;W.fatal=null;if(I.i>1){W.intro=null;say(null);for(const f of W.f){f.set('idle',null);f.dis=0;f.aura=f.charge=0;f.face=f===W.f[0]?1:-1}startRound(true);$('place').className='';void $('place').offsetWidth;$('place').className='on';return}for(const f of W.f)if(f!==W.f[I.i]){f.st='cine';f.an=null}const f=W.f[I.i];f.dis=0;W.f[1-I.i].dis=1;f.aura=f.charge=0;W.cam=null;introFx(f);S.say(f.c.name.toLowerCase());at(3.1,nextIntro)}
// ───────── Partida ─────────
function onKO(l,w){if(W.phase==='ko'||W.phase==='end')return;const fin=W.phase==='finish';W.phase='ko';w.rounds++;W.ts=.3;W.tsr=.8;sfx('gong');hudPips();
  banner(fin&&W.detonou?'FATALITY!':'NOCAUTE!',1.9,fin&&W.detonou?'red':'');if(fin&&W.detonou)toast(w.c.name+' · '+w.c.fat);S.say(fin&&W.detonou?'Fatality!':'Nocaute!');at(.55,()=>{if(w.st!=='dead')w.set('cine','win')});at(2.3,()=>w.rounds>=2||W.gauntlet?endMatch(w):nextRound())}
function startFinish(w,l){W.phase='finish';W.mode='finish';W.detonou=false;W.finT=5.2;l.hp=0;banner('ACABA COM ELE!',1.8,'red');S.say('Acaba com ele!');sfx('gong');W.dark=.25;w.fu=100;w.en=100;W.finW=w;W.finL=l;document.body.classList.add('fin')}
function doFinisher(){const w=W.finW,l=W.finL;if(!w||W.detonou)return;W.detonou=true;W.finT=99;w.dropHeld();cutin(w,true);W.fz=.95;w.set('cine','aura',1.2);sfx('ready');w.face=l.x>w.x?1:-1;l.face=-w.face;at(.02,()=>{const x0=w.x;w.x=l.x-w.face*1.05;w.ghost(x0,w.x);furyHits(w,l,true)})}
function startRound(done){if(!done&&W.round===1&&W.kind!=='demo'&&W.kind!=='train'&&!W.skipIntro)return prep(),startIntro();prep();begin()}
function prep(){const[a,b]=W.f;W.q=[];W.mode=W.kind==='train'?'train':'vs';W.timer=75;W.ts=1;W.focus=0;W.dark=0;document.body.classList.remove('fin');
  [a,b].forEach((f,i)=>{f.x=i?1.35:-1.35;f.y=0;f.vx=f.vy=0;f.face=i?-1:1;f.hp=100;f.en=Math.max(f.en,50);f.set('idle',null);f.an=null;f.dropHeld();f.inv=0;f.rush=null;f.gr=null;f.combo=0;f.after=[];f.trail=[];f.in.tap=null;f.scorch*=.6;f.pull=0;f.xray=0;f.P={...f.rig.rest};f.dis=0;f.burn=0;f.dive=null;f.rain=0;f.aura=f.charge=f.surge=f.blade=f.tor=f.pry=0;f.q=solve(f.rig,f.P,f.B)});}
function begin(){const[a,b]=W.f;W.phase='intro';
  W.cam=null;W.finW=null;$('combo').className='';const last=a.rounds===1&&b.rounds===1;banner(W.kind==='train'?'TREINO':last?'ROUND FINAL':'ROUND '+W.round,1.1);S.say(last?'Round final':'Round '+W.round);sfx('gong');at(1.25,()=>{banner('LUTEM!',.7,'red');S.say('Lutem!');W.phase='fight'})}
function nextRound(){W.round++;startRound()}
function timeUp(){const[a,b]=W.f;if(a.hp===b.hp){W.phase='ko';banner('EMPATE',1.4);at(1.8,()=>nextRound());return}const w=a.hp>b.hp?a:b;W.phase='ko';w.rounds++;hudPips();banner('TEMPO!',1.4);w.set('cine','win');at(2,()=>w.rounds>=2?endMatch(w):nextRound())}
// ───────── Inteligência do adversário ─────────
function aiThink(f,o,dt){const I=f.in,L=W.opts.diff,ai=f.ai;ai.t-=dt;const dx=Math.abs(o.x-f.x),dir=o.x>f.x?1:-1;
  if(W.kind==='train'){I.x=0;I.y=0;I.block=false;return}
  if(W.phase!=='fight'&&!(W.phase==='finish'&&W.finW===f)){I.x=I.y=0;I.block=false;return}
  if(W.phase==='finish'){I.x=dx>1.2?dir:0;I.block=false;if(W.finT<3.6)doFinisher();return}
  // reação a ataque
  const inc=o.st==='atk'&&dx<1.8&&o.atk&&!o.atk.hit||o.st==='sp'&&dx<3||W.proj.some(p=>p.o===o&&Math.abs(p.x-f.x)<2.4&&(f.x-p.x)*p.vx>0);
  if(inc&&!ai.saw){ai.saw=true;if(Math.random()<[.16,.42,.66][L]){ai.blk=rnd(.25,.55);ai.low=o.atk&&o.atk.h==='L'}}if(!inc)ai.saw=false;
  ai.blk-=dt;I.block=ai.blk>0&&f.free()||false;if(I.block){I.x=0;I.y=ai.low?-1:0;return}
  if(f.st==='atk'&&f.atk&&f.atk.hit&&f.atk.next&&f.t>f.atk.b&&!ai.ch){ai.ch=1;if(Math.random()<[.35,.6,.84][L])f.press(Math.random()<.6===(f.atk.l[0]==='h')?'S':'K')}if(f.st!=='atk'||(f.atk&&!f.atk.hit))ai.ch=0;
  if(ai.t>0){I.x=ai.mv;return}ai.t=rnd([.42,.26,.13][L],[.85,.52,.32][L]);I.y=0;ai.mv=0;const r=Math.random();
  if(f.fu>=100&&dx<4&&r<.55){f.press('F');return}
  if(f.held){if(f.held.d.weapon?dx<1.7:true){f.press('S');return}ai.mv=dir;return}
  if(o.st==='down'||o.st==='getup'){ai.mv=r<.5?-dir*.7:0;if(r>.75&&f.near())f.press('G');return}
  if(o.y>.5&&dx<1.5&&r<.5){I.y=-1;f.press('S');return}
  if(dx>2.6){if(r<.3&&f.en>=25){I.x=0;f.press('P');return}if(r<.42&&f.near()){f.press('G');return}if(r<.5){I.y=1;I.x=dir;ai.mv=dir;return}ai.mv=dir;return}
  if(dx>1.4){if(r<.14&&f.en>=25){I.x=dir;f.press('P');return}if(r<.36){I.x=dir;f.press(r<.25?'S':'K');return}if(r<.44){I.y=1;I.x=dir;at(.25,()=>f.press('K'));return}ai.mv=r<.86?dir:-dir*.8;return}
  if(o.st==='block'&&r<.45){I.x=r<.2?-dir:0;f.press('G');return}
  if(r<.36){I.x=0;f.press('S')}else if(r<.58){I.x=0;f.press('K')}else if(r<.68){I.y=-1;f.press(r<.63?'S':'K')}else if(r<.78){I.x=r<.73?dir:0;f.press('G')}else if(r<.88&&f.en>=25){I.y=r<.83?1:-1;f.press('P')}else ai.mv=-dir*.8}
