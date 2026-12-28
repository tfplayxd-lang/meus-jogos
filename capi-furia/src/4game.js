// ===== JOGO =====
let L,P,EN=[],PB=[],EB=[],PT=[],Z=[],IT=[],ZP=[],cam={x:0,a:0,b:1e9},shake=0,stop=0,tick=0,score=0,kills=0,combo=0,comboT=0,arena=null,boss=null,msg=null,C2=null,state='title',lvl=0,sel=0,cp=0,time=0,fade=0,goT=0;
const WP=[{n:'PISTOLA',cd:9,d:1},{n:'METRALHA',cd:4,d:.9,am:160},{n:'ESCOPETA',cd:23,d:1.1,am:28},{n:'FOGUETE',cd:24,d:6,am:22},{n:'RAIO',cd:5,d:1,am:130},{n:'CHAMAS',cd:3,d:.55,am:200}];
const I={x:0,y:0,fire:0,j:0,b:0,r:0,u:0,jh:0};
const say=(t,s='',d=110)=>msg={t,s,d,m:d};
function part(k,x,y,vx,vy,l,o){if(PT.length<420)PT.push({k,x,y,vx,vy,l,m:l,...o})}
function newP(x){return{x,y:140,vx:0,vy:0,hw:6,h:26,hp:5+SV.up[0],f:1,g:0,w:0,am:0,cd:0,bm:3+SV.up[2],inv:90,a:0,rec:0,an:0,dj:0,roll:0,rcd:0,fury:0,ft:0,lives:3,st:'i',duck:0,veh:null,saf:x,mz:0,dead:0,hurt:0}}
function start(n,from){lvl=n;L=build(n);P=newP(from||60);cp=from||0;EN=[];PB=[];EB=[];PT=[];Z=[];ZP=[];LT.length=0;winT=0;arena=boss=null;IT=L.it;score=from?score:0;kills=from?kills:0;combo=0;if(!from)time=0;
 if(from){L.sp=L.sp.filter(s=>s.x>from+60);L.ar.forEach(a=>{if(a.x+300<from)a.done=1});IT=L.it=IT.filter(i=>i.x>from-40)}
 cam={x:max(0,(from||0)-120),a:0,b:L.w-W};C2=SV.comp?{x:P.x-30,y:120,t:0,vx:0,st:0}:null;state='play';fade=30;say('FASE '+(n+1),L.V.n,150);music(n+1);goT=0}
// fisica
function top(x,hw){return min(gt(x-hw+1),gt(x+hw-1))}
function phys(o,gr=.27){o.vy=min(o.vy+gr,7);if(o.vx){const nx=o.x+o.vx,s=sign(o.vx),t=gt(nx+s*o.hw);if(t<o.y-7&&t<900)o.wall=1;else{o.x=nx;o.wall=0;if(o.g&&t<o.y)o.y=t}}
 const y0=o.y;o.y+=o.vy;const was=o.g;o.g=0;o.pl=null;let t=top(o.x,o.hw);if(o.vy>=0){if(o.y>=t&&y0<=t+9){o.y=t;o.vy=0;o.g=1}
  if(!o.drop)for(const p of L.plats)if(o.x+o.hw>p.x&&o.x-o.hw<p.x+p.w&&y0<=p.y+3&&o.y>=p.y){o.y=p.y;o.vy=0;o.g=1;o.pl=p;break}
  if(!o.g)for(const p of L.props)if(p.k!='cxarma'&&abs(o.x-p.x)<o.hw+11&&y0<=p.y-24&&o.y>=p.y-27){o.y=p.y-27;o.vy=0;o.g=1;break}}
 if(o.drop)o.drop--;o.land=o.g&&!was}
// efeitos
const SZ=[15,28,50];
function boom(x,y,s,q){part('bo'+s,x,y,0,0,26+s*8,{});const n=[5,10,22][s];for(let i=0;i<n;i++){const a=rr(-PI,0),v=rr(1,2.6+s);part('gib',x,y,cos(a)*v,sin(a)*v-1,rr(40,80),{g:.17,c:floor(rr(0,7)),bo:1})}for(let i=0;i<n;i++){const a=rr(0,TAU),v=rr(1.5,4+s);part('sp',x,y,cos(a)*v,sin(a)*v,rr(10,24),{c:pick(['#ffe45c','#ff9a2e','#fff6d0'])})}
 for(let i=0;i<3+s*3;i++)part('fumo',x+rr(-1,1)*SZ[s]*.6,y+rr(-1,1)*SZ[s]*.5,rr(-.4,.4),rr(-.9,-.3),rr(36,60),{dl:10});part('ring',x,y,0,0,12+s*4,{r:SZ[s]*1.7});shake=max(shake,[3,6,12][s]);if(!q)sfx(s>1?'big':'boom',.06)}
function blast(x,y,r,d,own){for(const e of EN)if(!e.dy&&abs(e.x-x)<r+e.hw&&abs(e.y-e.h/2-y)<r+e.h/2)hurtE(e,d,x,y,1);for(const p of[...L.props])if(abs(p.x-x)<r+12&&abs(p.y-13-y)<r+13)hitProp(p,3);if(!own&&abs(P.x-x)<r+4&&abs(P.y-13-y)<r+12)hurtP(1,x)}
function drop(k,x,y,o){IT.push({k,x,y,vx:rr(-1.3,1.3),vy:rr(-3.6,-2),t:0,...o})}
function hitProp(p,d){p.hp-=d;p.fl=3;if(p.hp>0||p.gone)return;p.gone=1;L.props=L.props.filter(o=>o!=p);for(const o of L.props)if(abs(o.x-p.x)<20&&o.y<p.y)o.fall=1;
 if(p.k=='barril'){boom(p.x,p.y-14,1);later(4,()=>blast(p.x,p.y-14,44,6))}else{for(let i=0;i<9;i++)part('sq',p.x+rr(-10,10),p.y-rr(2,24),rr(-2,2),rr(-3.4,-1),rr(30,55),{g:.18,c:p.k=='caixa'?(p.c?'#8a8fb0':'#c48a4a'):'#ffc933',bo:1});sfx('hit');shake=max(shake,2);
  if(p.k=='cxarma'){drop('arma',p.x,p.y-14,{w:p.c,vx:0})}else{for(let i=0;i<3;i++)drop('moeda',p.x,p.y-14);if(random()<.12)drop('cura',p.x,p.y-14)}}}
const LT=[];function later(n,f){LT.push({n,f})}
// dano
function hurtE(e,d,x,y,ex){if(e.dy||e.hp<=0)return;if(P.ft)d*=2;d*=1+SV.up[1]*.22;
 if(e.k=='gela'&&e.st!='a'&&!ex&&sign(x-e.x)==e.f){d*=.25;sfx('clk',.05);part('fag',x,y,0,0,10,{});}else{sfx('hit',.04);part('fag',x+rr(-3,3),y+rr(-3,3),0,0,10,{})}
 e.hp-=d;e.fl=3;P.fury=min(100,P.fury+(P.ft?0:d*(.7+SV.up[3]*.2)));if(!e.boss)e.kx=(e.kx||0)+sign(e.x-x)*min(1.2,d*.35);if(e.hp<=0)killE(e)}
function killE(e){e.dy=e.boss?150:16;e.vy=-2.6;kills++;combo++;comboT=130;score+=(e.boss?5000:DEFE[e.k].s)*min(8,1+floor(combo/5));if(e.boss){EB=[];Z=[];stop=calm?6:22;EN.forEach(o=>{if(!o.boss&&!o.dy)later(floor(rr(5,40)),()=>{if(!o.dy)killE(o)})});music(-1)}else stop=max(stop,2)}
function hurtP(d,x){if(P.inv||P.ft||P.dead||P.roll>4||state!='play')return;shake=max(shake,6);sfx('dor');if(P.veh){P.veh.hp-=d;P.inv=26;P.veh.fl=5;if(P.veh.hp<=0){boom(P.x,P.y-18,2);P.veh=null;P.vy=-5;P.inv=90;P.hw=6}return}
 P.hp-=d;P.inv=95;P.hurt=14;P.vy=-2.6;P.vx=sign(P.x-x)*2.4;stop=5;combo=0;for(let i=0;i<8;i++)part('sq',P.x,P.y-14,rr(-2,2),rr(-3,0),30,{g:.15,c:FUR});if(P.hp<=0){P.dead=100;P.vy=-4;boom(P.x,P.y-10,0)}}
function eb(k,x,y,vx,vy,o){EB.push({k,x,y,vx,vy,l:320,r:4,rot:0,...o})}
function aimed(k,x,y,sp,off=0,o){const a=atan2(P.y-14-y,P.x-x)+off;eb(k,x,y,cos(a)*sp,sin(a)*sp,o)}
function lob(k,x,y,tx,T,o){const g=.11;eb(k,x,y,(tx-x)/T,(P.y-y)/T-g*T/2,{g,sp:1,...o})}
// ----- inimigos comuns -----
const DEFE={
 tv:{hp:2.6,hw:10,h:36,s:100,u(e){const d=P.x-e.x,ad=abs(d);if(e.st=='a'){e.vx=0;if(e.t==16||e.t==28||e.t==40){eb('orb',e.x+e.f*21,e.y-12,e.f*(2+lvl*.12),0);e.kick=3;sfx('met',.05);part('muz',e.x+e.f*20,e.y-12,0,0,5,{f:e.f<0,fx:1})}if(e.t>66){e.st='r';e.t=0;e.w=rr(60,130)}return}
   e.f=sign(d)||1;e.vx=ad>95?e.f*.95:ad<45?-e.f*.7:0;if(e.wall&&e.g)e.vy=-5;if(e.t>e.w&&ad<240&&e.g){e.st='a';e.t=0}if(random()<.0015&&kills){e.st='r'}},fr:e=>e.dy?'p'+(e.t%8):e.st=='a'?'a'+(e.kick>0?(e.kick--,3):0):e.vx?'r'+(floor(e.t/4)%8):'i0'},
 torr:{hp:3.6,hw:11,h:27,s:120,u(e){const d=P.x-e.x;if(e.st=='a'){e.vx=0;if(e.t==26){for(const k of[-26,26])lob('toast',e.x+k/4,e.y-26,P.x+k,58);sfx('dbl');part('fumo',e.x,e.y-30,0,-.6,24,{})}if(e.t>52){e.st='r';e.t=0;e.w=rr(70,140)}return}e.f=sign(d)||1;e.vx=abs(d)>120?e.f*.8:sin(e.t*.05)*.6;if(e.wall&&e.g)e.vy=-5;if(e.t>e.w&&abs(d)<250){e.st='a';e.t=0}},fr:e=>e.st=='a'?'a'+(e.t<26?min(3,floor(e.t/7)):e.t<34?0:3):'r'+(floor(e.t/4)%8)},
 liq:{hp:2.4,hw:9,h:42,s:130,ct:1,u(e){const d=P.x-e.x;if(e.g&&(e.t%50==0||e.wall)){e.f=sign(d)||1;if(e.wall)e.vy=-5.4}e.vx=lerp(e.vx,e.f*(1.9+lvl*.08),.06);if(e.g&&abs(d)<80&&abs(d)>50&&random()<.04)e.vy=-4.4},fr:e=>floor(e.t/3)%8},
 vent:{hp:3,hw:13,h:30,fly:1,s:140,u(e){const d=P.x-e.x;e.f=sign(d);const tx=P.x+sin(e.t*.017+e.id)*110,ty=68+sin(e.t*.04+e.id)*16;e.vx=lerp(e.vx,clamp((tx-e.x)*.02,-1.7,1.7),.06);e.vy=(ty-e.y)*.04;if(e.t%95==60&&abs(d)<200){aimed('orb',e.x,e.y+6,1.8);sfx('pis',.1)}if(random()<.4)part('fumo',e.x+pick([-17,17]),e.y-8+8,0,1.2,14,{})},fr:e=>floor(e.t/2)%6},
 lamp:{hp:1,hw:8,h:18,fly:1,s:90,ct:1,u(e){if(e.st=='a'){if(e.t<24){e.vx*=.85;e.vy=-.5}else if(e.t==24){const a=atan2(P.y-12-e.y,P.x-e.x);e.vx=cos(a)*3.5;e.vy=sin(a)*3.5}if(e.t>24&&(e.y>=gt(e.x)-4||e.t>120)){e.hp=0;e.dy=1}return}e.f=sign(P.x-e.x);e.vx=lerp(e.vx,e.f*1.2,.04);e.vy=sin(e.t*.09)*.9+(82-e.y)*.02;if(abs(P.x-e.x)<100&&e.t>50){e.st='a';e.t=0;sfx('bip')}},fr:e=>e.st=='a'?3-(e.t>>2&1)*2:floor(e.t/3)%2},
 ferro:{hp:4.2,hw:16,h:21,s:160,ct:1,u(e){const d=P.x-e.x;if(e.st=='a'){e.vx=0;if(random()<.5)part('fumo',e.x-e.f*18,e.y-12,-e.f,-.6,20,{});if(e.t>36){e.st='s';e.t=0;e.vx=e.f*4.2;sfx('fog')}}else if(e.st=='s'){part('fumo',e.x-e.f*16,e.y-4,-e.f*.5,-.5,18,{});if(e.t%3==0)part('sp',e.x-e.f*14,e.y-2,-e.f*3,-rr(0,2),12,{c:'#ffb02e'});e.vx*=.985;if(e.wall||e.t>62||gt(e.x+e.f*24)>900){e.st='r';e.t=0;e.vx=0}}else{e.f=sign(d)||1;e.vx=e.f*.45;if(e.t>50&&abs(d)<190){e.st='a';e.t=0}}},fr:e=>e.st+(floor(e.t/3)%4)},
 chal:{hp:4.6,hw:12,h:32,s:170,u(e){e.f=sign(P.x-e.x)||1;e.vx=0;if(e.st=='a'){if(e.t>=20&&e.t<=44&&e.t%8==4){lob('drop',e.x+e.f*17,e.y-26,P.x+rr(-34,34),62);sfx('jmp',.05)}if(random()<.4)part('fumo',e.x+e.f*18,e.y-27,e.f*.6,-.8,22,{});if(e.t>58){e.st='r';e.t=0;e.w=rr(50,100)}}else if(e.t>e.w&&abs(P.x-e.x)<260){e.st='a';e.t=0}},fr:e=>e.st=='a'?'a'+min(4,floor(e.t/6)%5):'r'+(floor(e.t/7)%6)},
 micro:{hp:8,hw:18,h:32,s:220,u(e){e.vx=0;if(e.st!='a')e.f=sign(P.x-e.x)||1;if(e.st=='a'){if(e.t==1)Z.push({k:'beam',o:e,x:e.x,y:e.y-19,f:e.f,t:0,a:46,b:76,w:300});if(e.t>90){e.st='r';e.t=0;e.w=rr(70,120)}}else if(e.t>e.w&&abs(P.x-e.x)<230&&abs(P.y-e.y)<60){e.st='a';e.t=0;sfx('ale',.5)}},fr:e=>e.st+(floor(e.t/4)%2)},
 gela:{hp:12,hw:15,h:58,s:350,ct:1,u(e){const d=P.x-e.x;if(e.st=='a'){e.vx=0;if(e.t>=20&&e.t<=60&&e.t%10==0){aimed('ice',e.x+e.f*12,e.y-34,2.5,rr(-.22,.22));sfx('clk')}if(e.t>86){e.st='r';e.t=0}}else{if(e.g)e.f=sign(d)||1;e.vx=e.f*.5;if(e.g&&e.t%16==0)shake=max(shake,1.5);if(e.t>120&&abs(d)<240){e.st='a';e.t=0;sfx('rol')}}},fr:e=>e.st=='a'?'a0':'r'+(floor(e.t/6)%8)},
 robo:{hp:1.4,hw:13,h:14,s:80,ct:1,u(e){const d=P.x-e.x;e.f=sign(d)||1;const n=abs(d)<30&&abs(P.y-e.y)<40;if(e.st=='a'){e.vx=0;if(e.t%6==0)sfx('bip');if(e.t>26){e.hp=0;e.dy=1;e.ex=1}}else{e.vx=lerp(e.vx,e.f*1.7,.05);if(n){e.st='a';e.t=0}}},fr:e=>e.st=='a'?e.t%4:floor(e.t/6)%4}
};
let eid=0;function spawn(k,x,y,o){const d=DEFE[k];const e={k,x,y,vx:0,vy:0,hw:d.hw,h:d.h,hp:d.hp*(1+lvl*.13),f:-1,t:floor(rr(0,20)),st:'r',w:rr(20,80),fl:0,id:eid++,...o};EN.push(e);return e}
function updE(e){e.t++;if(e.fl)e.fl--;const d=DEFE[e.k];
 if(e.dy){e.dy--;if(e.boss){e.fl=e.dy%8<3?1:0;if(e.dy%7==0)boom(e.x+rr(-1,1)*e.hw,e.y-rr(.1,1)*e.h,e.dy%21?1:0);if(e.dy==1){for(const k of[-40,0,40])boom(e.x+k,e.y-e.h*.5+rr(-20,20),2);stop=8;shake=22;for(let i=0;i<40;i++)drop('moeda',e.x+rr(-40,40),e.y-50,{vy:rr(-6,-3),vx:rr(-3,3)});boss=null;winT=230;say('CHEFE DESTRUÍDO!',L.V.bn,150);music(-1);sfx('win')}}
  else{e.x+=(e.kx||0)+-e.f*.8;e.kx*=.9;if(!d.fly){e.vy+=.2;e.y=min(e.y+e.vy,max(gt(e.x)==999?300:gt(e.x),e.y))}part('sp',e.x+rr(-8,8),e.y-rr(0,e.h),rr(-2,2),rr(-2,1),8,{c:'#8cf0ff'});if(e.dy<=0){boom(e.x,e.y-(d.fly?0:e.h/2),['gela','micro'].includes(e.k)?1:e.ex?1:0);if(e.ex)blast(e.x,e.y-6,30,3);const n=1+floor(d.s/110);for(let i=0;i<n;i++)drop('moeda',e.x,e.y-12);const r=random();if(r<.05)drop('cura',e.x,e.y-12);else if(r<.1)drop('arma',e.x,e.y-12,{w:1+floor(random()*5)});else if(r<.13)drop('bombas',e.x,e.y-12)}}return e.dy>0}
 if(e.boss){updBoss(e);return true}
 d.u(e);if(e.kx){const t=gt(e.x+e.kx+sign(e.kx)*e.hw);if(t>=e.y-7)e.x+=e.kx;e.kx*=.7;if(abs(e.kx)<.05)e.kx=0}
 if(d.fly){e.x+=e.vx;e.y+=e.vy}else{if(e.g&&e.st!='s'&&!e.pl&&gt(e.x+sign(e.vx)*(e.hw+4))>900){if(e.k=='liq'||e.k=='robo'){if(abs(P.x-e.x)<200&&e.k=='liq')e.vy=-5.6;else e.vx=0}else e.vx=0}phys(e)}
 if(arena)e.x=clamp(e.x,arena.x-60,arena.x+640);
 if(!P.dead){const Y=d.fly?e.y+e.h/2:e.y;if(abs(e.x-P.x)<e.hw+P.hw&&Y>P.y-P.h&&Y-e.h<P.y){if(P.veh&&!d.fly&&P.vy>=0){hurtE(e,.35,P.x,P.y-10,1)}else if(P.roll>0||P.ft){if(!e.rh||tick-e.rh>14){e.rh=tick;hurtE(e,3,P.x,P.y-10,1);shake=max(shake,3)}}else if(d.ct)hurtP(1,e.x)}}
 return e.y<330&&e.x>cam.x-260}
// ----- chefes -----
const BS={fogao:{hw:46,h:100,hp:175,at:['lob','pil','fan','sum','pil']},aspi:{hw:42,h:84,hp:215,at:['suc','cha','lob','ring','sum']},freez:{hw:40,h:122,hp:250,at:['jmp','fan','beam','pil','jmp']},lava:{hw:44,h:112,hp:290,at:['cha','lob','beam','pil','ring']},core:{hw:42,h:88,hp:360,fly:1,at:['ring','beam','sum','fan','pil','lob']}};
const LOBK={fogao:'pan',aspi:'gib',freez:'ice',lava:'sock',core:'orb'};
const AT={
 lob(b,k,f){if(k>24&&k%(f?7:10)==0&&k<84){lob(LOBK[b.k],b.x-b.f*0,b.y-b.h,P.x+rr(-60,60),74);sfx('dbl',.05)}return k>104},
 fan(b,k,f){const n=f?3:2;if(k%26==20&&k<26*n+10)for(let i=-2;i<=2;i++)aimed(b.k=='freez'?'ice':'orb',b.x+b.f*20,b.y-b.h*.6,2.1,i*.24);if(k%26==20)sfx('esc');return k>26*n+20},
 pil(b,k,f){if(k==10){const n=f?6:4;for(let i=0;i<n;i++)Z.push({k:'pil',x:i?arena.x+rr(40,536):P.x,t:-i*7,ice:b.k=='freez',v:b.k=='core'});sfx('ale')}return k>100},
 cha(b,k,f){if(k<34){b.vx=0;b.sx=rr(-2,2);b.f=sign(P.x-b.x)||1;if(k==2)sfx('ale')}else{b.sx=0;b.vx=b.f*min(5,(k-34)*.25+1)*(f?1.15:1);part('fumo',b.x-b.f*b.hw,b.y-6,-b.f,-.6,26,{});if(k%6==0)shake=max(shake,3);if((b.x<arena.x+58&&b.f<0)||(b.x>arena.x+518&&b.f>0)){b.vx=0;shake=10;sfx('big');for(let i=0;i<5;i++)eb('gib',P.x+rr(-90,90),-10-i*16,0,1.5,{g:.04,sp:1});return true}}return k>200},
 jmp(b,k){if(k==20){b.vy=-7.2;b.vx=clamp((P.x-b.x)/54,-4,4);sfx('fog')}if(k>24&&b.g){b.vx=0;shake=11;sfx('big');for(const s of[-1,1])Z.push({k:'wave',x:b.x+s*30,vx:s*2.6,t:0});for(let i=0;i<8;i++)part('fumo',b.x+rr(-50,50),b.y,rr(-1.5,1.5),-rr(.2,1),30,{});return true}return k>140},
 ring(b,k,f){const n=f?3:2;if(k%30==20&&k<30*n){const m=f?16:12,o=random();for(let i=0;i<m;i++){const a=(i+o)/m*TAU;eb('orb',b.x,b.y-b.h*.5,cos(a)*1.7,sin(a)*1.7)}sfx('fur',.2)}return k>30*n+25},
 sum(b,k){if(k==24){const V=LV[lvl];for(const s of[40,536])if(EN.length<6)spawn(random()<.4?pick(V.a):pick(V.g),arena.x+s,random()<.4?40:20);sfx('ale')}return k>60},
 beam(b,k,f){if(k==4){b.lo=random()<.5;Z.push({k:'beam',x:b.x,y:b.lo?174:158,f:b.f,t:0,a:54,b:96,w:560,big:1});if(f)Z.push({k:'beam',x:b.x,y:b.lo?174:158,f:-b.f,t:-20,a:54,b:96,w:560,big:1});sfx('ale')}return k>124},
 suc(b,k,f){if(k>16&&k<100){P.vx-=0;P.push=sign(b.x-P.x)*-0;const d=b.x-P.x;P.px=sign(d)*.95;for(let i=0;i<2;i++){const x=b.x+b.f*rr(60,230);part('sp',x,rr(90,184),-b.f*4,0,18,{c:'#d8f0ff'})}if(k%8==0)sfx('fog',.1)}if(k>104&&k%5==0&&k<150){aimed('gib',b.x+b.f*70,b.y-46,3,rr(-.4,.4),{sp:1});sfx('esc')}return k>165}};
function mkBoss(){const k=L.V.boss,d=BS[k];boss=spawn('tv',arena.x+450,-30,{boss:1,k,hw:d.hw,h:d.h,hp:d.hp,mx:d.hp,f:-1,fly:d.fly,q:null,wait:120,n:0});music(6);say('PERIGO!',L.V.bn,130);sfx('ale')}
function updBoss(b){const D=BS[b.k],fz=b.hp<b.mx*.5;b.sx=0;if(!b.q){b.vx=b.fly?0:(b.g?clamp((P.x-b.x)*.01,-.5,.5)*(abs(P.x-b.x)>120?1:0):0);b.f=sign(P.x-b.x)||1;if((b.g||b.fly)&&--b.wait<0){b.q=D.at[b.n++%D.at.length];b.kt=0}}else{b.vx*=b.q=='jmp'?1:.9;if(AT[b.q](b,b.kt++,fz)){b.q=null;b.wait=fz?26:54}}
 if(fz&&tick%5==0)part('fumo',b.x+rr(-30,30),b.y-b.h*rr(.5,1),0,-1,40,{});
 if(b.fly){const tx=arena.x+288+sin(b.t*.012)*170,ty=128+sin(b.t*.031)*22;b.x=lerp(b.x,tx,b.q=='beam'?0:.03);b.y=lerp(b.y,ty,.04)}else{phys(b,.24);if(b.land&&b.t<200){shake=14;sfx('big')}}b.x=clamp(b.x,arena.x+50,arena.x+526);
 if(!P.dead&&abs(b.x-P.x)<b.hw-6+P.hw&&b.y>P.y-P.h&&b.y-b.h<P.y){if(P.ft&&tick%12==0)hurtE(b,2,P.x,P.y-12,1);hurtP(1,b.x)}}
// ----- heroi -----
function shoot(){const w=P.w,wd=WP[w];let a=P.aim,px=P.x+P.f*2,py=P.y-(P.duck?10:15);
 if(P.veh){if(P.cd>0)return;P.cd=P.ft?7:13;const b=clamp(a,-PI/2,.3);px=P.x+P.f*4;py=P.y-34;PB.push({k:4,x:px+cos(b)*P.f*28,y:py+sin(b)*28,vx:cos(b)*P.f*7,vy:sin(b)*7,d:3.2,l:70,ex:22});P.rec=4;P.mz=5;shake=max(shake,2.5);sfx('esc');casc();return}
 let best=null,bd=.34;for(const e of EN){if(e.dy)continue;const dx=(e.x-px)*P.f,dy=e.y-(DEFE[e.k]?.fly?0:e.h/2)-py,D=hypot(dx,dy);if(D>250||D<14)continue;const q=abs(atan2(dy,dx)-a);if(q<bd){bd=q;best=atan2(dy,dx)}}if(best!==null)a=best;P.sa=a;
 if(P.cd>0)return;P.cd=wd.cd*(P.ft?.55:1);const L0=w==2||w==1?25:w==3?28:w==4?27:19,mx=px+cos(a)*P.f*L0,my=py+sin(a)*L0;P.rec=w==2||w==3?5:3;P.mz=4;
 const B=(da,sp,o)=>PB.push({k:w,x:mx,y:my,vx:cos(a+da)*P.f*sp,vy:sin(a+da)*sp,d:wd.d,l:60,...o});
 if(w==0){B(rr(-.02,.02),7.5);sfx('pis')}if(w==1){B(rr(-.06,.06),9);sfx('met');shake=max(shake,1)}
 if(w==2){for(let i=-3;i<=3;i++)B(i*.085+rr(-.02,.02),rr(7,9),{l:16});sfx('esc');shake=max(shake,4);if(!P.g)P.vx-=cos(a)*P.f*1.2}
 if(w==3){B(0,2.5,{l:110,ex:34,ac:1});sfx('fog');shake=max(shake,2)}
 if(w==5){B(rr(-.12,.12),4.6,{l:24,pi:1});sfx('cha',.08)}
 if(w==4){let x=mx,y=my,used=[],n=0;const seg=[[x,y]];for(;n<4;n++){let t=null,bd=n?80:170;for(const e of EN){if(e.dy||used.includes(e))continue;const ey=e.y-(DEFE[e.k]?.fly?0:e.h/2),d=hypot(e.x-x,ey-y);if(d<bd&&(n||(e.x-x)*P.f*cos(a)+(ey-y)*sin(a)>d*.6)){bd=d;t=e}}if(!t)break;used.push(t);y=t.y-(DEFE[t.k]?.fly?0:t.h/2);x=t.x;seg.push([x,y]);hurtE(t,wd.d*(1-n*.15),x-P.f*4,y)}if(!n){seg.push([mx+cos(a)*P.f*90,my+sin(a)*90]);for(const p of L.props)if(abs(p.x-mx-P.f*40)<46&&abs(p.y-13-my)<24){hitProp(p,1);break}}ZP.push({s:seg,l:5});sfx('rai')}
 if(w<3)casc();if(P.am){P.am--;if(!P.am){P.w=0;say('','SEM MUNIÇÃO',40)}}
 // rajada para baixo no ar segura a queda
 if(!P.g&&a>1)P.vy=min(P.vy,.35)}
function casc(){part('casc',P.x+P.f*4,P.y-(P.veh?38:18),-P.f*rr(.8,2),-rr(2,3.6),rr(50,80),{g:.2,bo:1})}
function updP(){
 if(P.dead){P.dead--;P.vy+=.2;P.y=min(P.y+P.vy,gt(P.x)>900?P.y+P.vy:max(gt(P.x),P.y));if(P.dead==1){P.lives--;if(P.lives<=0){state='over';fade=20;music(-1);SV.coins+=P.co||0;P.co=0;save();return}const o=P,x=P.saf;P=Object.assign(newP(x),{lives:o.lives,co:o.co,fury:o.fury});P.y=-10;P.inv=150}return}
 for(const k of['inv','cd','rcd','mz','hurt'])if(P[k]>0)P[k]--;if(P.rec>0)P.rec-=.7;
 if(P.ft){P.ft--;P.fury=P.ft/480*100;if(tick%3==0)part('gh',P.x,P.y,0,0,14,{s:P.st+floor(P.an)%8,f:P.f<0});if(!P.ft)P.fury=0}
 const V=P.veh,sp=V?1.75:P.ft?2.6:2.05;let mx=abs(I.x)>.3?sign(I.x):0;const up=I.y<-.42,dn=I.y>.5;
 P.duck=dn&&P.g&&!V&&!mx&&!P.roll;
 if(mx&&!P.roll)P.f=mx;
 let ta=0;if(up)ta=abs(I.x)>.38?-PI/4:-PI/2;else if(dn&&!P.g)ta=abs(I.x)>.38?PI/4:PI/2;P.aim=ta;
 if(I.r&&P.rcd<=0&&!V){P.roll=20;P.rcd=34;P.rd=mx||P.f;sfx('rol');for(let i=0;i<4;i++)part('fumo',P.x,P.y-2,-P.rd*rr(0,1.4),-rr(0,.8),18,{})}
 if(P.roll>0){P.roll--;P.vx=P.rd*3.7}else if(P.hurt<=0)P.vx=lerp(P.vx,P.duck?0:mx*sp,P.g?.28:.16);if(abs(P.vx)<.04)P.vx=0;
 if(I.j){if(V&&dn){P.veh=null;IT.push({k:'trator',x:P.x,y:P.y,hp:V.hp,t:0,no:60});P.vy=-4.5;P.hw=6;P.inv=30}
  else if(dn&&P.g&&P.pl){P.drop=8;P.g=0;P.y+=2}
  else if(P.g||P.co2>0){P.vy=V?-5.1:-5.5;P.g=0;P.co2=0;P.dj=0;sfx('jmp');for(let i=0;i<3;i++)part('fumo',P.x+rr(-5,5),P.y,rr(-1,1),0,16,{})}
  else if(!P.dj&&!V){P.dj=1;P.vy=-4.9;sfx('dbl');part('ring',P.x,P.y-4,0,0,12,{r:20});for(let i=0;i<5;i++)part('fumo',P.x+rr(-7,7),P.y,rr(-1,1),rr(.4,1.3),16,{})}}
 if(!I.jh&&P.vy<-2.4&&!P.hurt)P.vy=lerp(P.vy,-2.2,.25);
 if(I.b){if(V){if(P.bm>0){P.bm--;PB.push({k:3,x:P.x+P.f*30,y:P.y-26,vx:P.f*3,vy:-.6,d:12,l:120,ex:52,ac:1});sfx('fog')}else sfx('err')}else if(P.bm>0){P.bm--;PB.push({k:6,x:P.x+P.f*6,y:P.y-22,vx:P.f*3+P.vx*.5,vy:up?-5:-3.2,d:7,l:100,ex:44,g:.17,rot:0});sfx('jmp')}else sfx('err')}
 if(I.u&&P.fury>=100&&!P.ft){P.ft=480;stop=10;shake=10;sfx('fur');say('FÚRIA!','',50);blast(P.x,P.y-14,90,5,1);part('ring',P.x,P.y-14,0,0,24,{r:130});EB=[]}
 I.j=I.b=I.r=I.u=0;
 P.a=lerp(P.a,(I.fire&&P.sa!==undefined)?P.sa:P.aim,.45);
 if((I.fire||SV.auto&&EN.some(e=>!e.dy&&(e.x-P.x)*P.f>0&&abs(e.x-P.x)<240))&&!P.roll)shoot();else P.sa=undefined;
 if(P.px){P.x+=P.px;P.px=0}
 P.g?P.co2=6:P.co2--;P.h=P.duck||P.roll?15:V?42:26;const pv=P.vy;if(P.pl&&P.pl.dx)P.x+=P.pl.dx;if(P.pl&&P.pl.dyy&&P.g)P.y+=P.pl.dyy;phys(P);if(P.land){P.dj=0;if(pv>3){sfx('hit',.1);for(let i=0;i<4;i++)part('fumo',P.x+rr(-8,8),P.y,rr(-1,1),-.2,14,{})}}
 P.x=clamp(P.x,cam.x+10,cam.x+W-10);if(P.g&&!P.pl&&gt(P.x-14)<900&&gt(P.x+14)<900)P.saf=P.x;
 if(P.y>250){if(V){P.veh=null;P.hw=6}for(let i=0;i<14;i++)part('sq',P.x,226,rr(-2,2),-rr(2,5),40,{g:.2,c:L.th.t.li2});P.x=P.saf;P.y=P.pl?P.y:gt(P.saf)-60;P.vy=0;P.vx=0;P.inv=0;const f=P.ft;P.ft=0;hurtP(1,P.x);P.ft=f;P.vx=0;P.inv=110}
 // animacao
 const o=P.st;P.st=P.roll?'o':P.hurt>0?'h':P.duck?'d':!P.g?(P.vy<0?'j':'f'):abs(P.vx)>.3?'r':'i';if(o!=P.st)P.an=0;P.an+=P.st=='r'?abs(P.vx)*.13:P.st=='o'?.4:.1;if(P.st=='r'&&tick%9==0&&!V)part('fumo',P.x-P.f*5,P.y,-P.f*.4,-.2,12,{});
}
// ----- ajudantes -----
function updC(){const c=C2;c.t++;const near=()=>EN.filter(e=>!e.dy&&abs(e.x-c.x)<210&&e.x>cam.x&&e.x<cam.x+W).sort((a,b)=>abs(a.x-c.x)-abs(b.x-c.x))[0];
 if(SV.comp==1){c.x=lerp(c.x,P.x-P.f*26,.07);c.y=lerp(c.y,P.y-46+sin(c.t*.08)*5,.09);c.f=P.f;const e=near();if(e&&c.t%22==0){const y=e.y-e.h/2,a=atan2(y-c.y,e.x-c.x);c.f=sign(e.x-c.x);PB.push({k:1,x:c.x+c.f*14,y:c.y-3,vx:cos(a)*7,vy:sin(a)*7,d:.8,l:50});sfx('pis',.1)}return}
 c.hw=6;c.y??=100;const far=abs(P.x-c.x)>190||c.y>250;if(far){c.x=P.x-P.f*20;c.y=P.y-30;c.vy=0;c.vx=0;c.st=0}
 if(SV.comp==2){if(c.st){c.st--;const e=c.e;c.vx=c.d*4;for(const o of EN)if(!o.dy&&abs(o.x-c.x)<o.hw+10&&abs(o.y-o.h/2-c.y+8)<o.h/2+12&&tick-(o.ch||-99)>22){o.ch=tick;hurtE(o,2.4,c.x,c.y-8,1);shake=max(shake,2)}part('fumo',c.x-c.d*8,c.y-2,0,-.3,12,{})}
  else{const d=P.x-P.f*24-c.x;c.vx=abs(d)>10?clamp(d*.05,-2.2,2.2):0;if(abs(c.vx)>.2)c.f=sign(c.vx);const e=near();if(e&&c.t%80==0&&!DEFE[e.k]?.fly){c.st=34;c.d=c.f=sign(e.x-c.x)||1;sfx('rol')}}}
 else{const d=P.x-P.f*28-c.x;c.vx=abs(d)>12?clamp(d*.05,-2.2,2.2):0;c.f=abs(c.vx)>.2?sign(c.vx):P.f;const e=near();if(e&&c.t%70==0){lobM(c,e);}if(c.t%900==899){const r=random();drop(P.hp<3?'cura':r<.5?'arma':'bombas',c.x,c.y-20,{w:1+floor(random()*5)});sfx('pow')}}
 if((c.wall||P.y<c.y-40)&&c.g)c.vy=-5.6;if(c.g&&gt(c.x+sign(c.vx)*12)>900)c.vy=-5.4;phys(c)}
function lobM(c,e){const T=40,g=.17;PB.push({k:6,x:c.x,y:c.y-22,vx:(e.x-c.x)/T,vy:(e.y-c.y)/T-g*T/2,g,d:2.5,l:90,ex:24,rot:0});sfx('jmp',.1)}
// ----- laco -----
let winT=0;
function upd(){tick++;if(fade)fade--;if(shake>0)shake=max(0,shake-.6);if(msg&&!--msg.d)msg=null;
 if(stop>0){stop--;return}time++;
 for(let i=LT.length;i--;)if(--LT[i].n<=0){const f=LT[i].f;LT.splice(i,1);f()}
 if(comboT&&!--comboT)combo=0;
 for(const p of L.plats)if(p.mv){p.t+=.025;const x=p.x0+sin(p.t)*p.a,y=p.y0+cos(p.t*.8)*p.a*.6;p.dx=x-p.x;p.dyy=y-p.y;p.x=x;p.y=y}
 for(const p of L.props){if(p.fl)p.fl--;if(p.fall){p.y+=3;let g=gt(p.x);for(const o of L.props)if(o!=p&&abs(o.x-p.x)<20&&o.y>p.y-3)g=min(g,o.y-26);if(p.y>=g){p.y=g;p.fall=0}}}
 updP();if(state!='play')return;if(C2)updC();
 // camera e ondas
 let tx=P.x-W*.42+P.f*26;const lo=arena?arena.x:0,hi=arena?arena.x+576-W:L.w-W;cam.x+=clamp((clamp(tx,lo,hi)-cam.x)*.085,-5,5);if(!arena)cam.x=max(cam.x,0);
 while(L.sp.length&&L.sp[0].x<cam.x+W+24){const s=L.sp.shift();spawn(s.k,s.x,s.y)}
 if(!arena){const a=L.ar.find(a=>!a.done&&P.x>a.x+90);if(a){arena=a;a.i=0;a.t=60;cp=a.x+40;if(a.boss)mkBoss();else{say('EMBOSCADA!','',70);sfx('ale')}}}
 else if(!arena.boss){if(EN.length==0&&!arena.pd||arena.t>0&&arena.t<9999){if(arena.t-->0);else if(arena.i<arena.w.length){const V=L.V;arena.w[arena.i++].forEach((c,i)=>{arena.pd=(arena.pd||0)+1;later(1+i*22,()=>{arena.pd--;const s=i%2?1:-1,k=pick(c=='g'?V.g:c=='a'?V.a:V.h);spawn(k,c=='h'?arena.x+(P.x>arena.x+288?120:460):clamp(s<0?cam.x-20:cam.x+W+20,arena.x-30,arena.x+606),c=='h'?-20:c=='a'?50:gt(P.x)-20)})});arena.t=70+0}else{arena.done=1;arena=null;goT=170;say('LIMPO!','',50);sfx('pow');for(let i=0;i<8;i++)drop('moeda',P.x+rr(-40,40),40)}}}
 else if(!boss&&winT){if(--winT==60)P.win=1;if(winT<=0){finish();return}}
 if(goT)goT--;
 EN=EN.filter(updE);
 // tiros do jogador
 PB=PB.filter(b=>{b.l--;if(b.ac){b.vx*=1.05;b.vy*=1.05;const v=hypot(b.vx,b.vy);let t=null,bd=130;for(const e of EN)if(!e.dy&&(e.x-b.x)*b.vx>=0){const d=hypot(e.x-b.x,e.y-e.h/2-b.y);if(d<bd){bd=d;t=e}}if(t){const a=atan2(t.y-(DEFE[t.k]?.fly?0:t.h/2)-b.y,t.x-b.x);b.vx=lerp(b.vx,cos(a)*v,.1);b.vy=lerp(b.vy,sin(a)*v,.1)}const m=hypot(b.vx,b.vy);if(m>7){b.vx*=7/m;b.vy*=7/m}part('fumo',b.x-b.vx*2,b.y-b.vy*2,rr(-.2,.2),rr(-.3,.1),20,{});part('sp',b.x-b.vx,b.y-b.vy,-b.vx*.3,rr(-.5,.5),6,{c:'#ffb02e'})}
  if(b.g){b.vy+=b.g;b.rot+=.3}b.x+=b.vx;b.y+=b.vy;let dead=b.l<=0,hit=0;if(b.x<cam.x-20||b.x>cam.x+W+20||b.y<-60||b.y>260)return false;
  if(b.y>gt(b.x)){dead=1;hit=1;if(!b.ex&&b.k!=5)part('fag',b.x,b.y,0,0,8,{})}
  if(!dead||hit)for(const e of EN){if(e.dy||b.h1&&b.h1.includes(e))continue;const f=DEFE[e.k]?.fly?e.h/2:0;if(abs(b.x-e.x)<e.hw+4&&b.y>e.y-e.h+f-4&&b.y<e.y+f+3){if(!b.ex)hurtE(e,b.d,b.x-b.vx,b.y);if(b.pi)(b.h1=b.h1||[]).push(e);else{dead=1;hit=1}break}}
  if(!hit)for(const p of L.props)if(abs(b.x-p.x)<13&&b.y>p.y-27&&b.y<p.y){if(!b.ex)hitProp(p,b.d);if(!b.pi){dead=1;hit=1}break}
  if(dead&&b.ex){boom(b.x,b.y,b.ex>40?2:b.ex>28?1:0);blast(b.x,b.y,b.ex,b.d,1)}return!dead});
 // tiros inimigos
 EB=EB.filter(b=>{b.l--;if(b.g)b.vy+=b.g;b.rot+=b.sp?.18:0;b.x+=b.vx;b.y+=b.vy;if(b.y>gt(b.x)&&b.vy>0){part('fag',b.x,b.y,0,0,10,{});if(b.g)for(let i=0;i<4;i++)part('sp',b.x,b.y,rr(-2,2),-rr(1,2.5),12,{c:'#ffb84a'});return false}if(!P.dead&&abs(b.x-P.x)<P.hw+b.r&&b.y>P.y-P.h-2&&b.y<P.y+1){if(P.roll<=4||P.ft){if(P.ft){part('fag',b.x,b.y,0,0,10,{});return false}if(!P.inv){hurtP(1,b.x);return false}}}return b.l>0&&b.x>cam.x-50&&b.x<cam.x+W+50&&b.y<270});
 // perigos
 Z=Z.filter(z=>{z.t++;const hitB=(x0,x1,y0,y1)=>!P.dead&&P.x+P.hw>x0&&P.x-P.hw<x1&&P.y>y0&&P.y-P.h<y1;
  if(z.k=='pil'){if(z.t==46){sfx('boom');shake=max(shake,5)}if(z.t>46&&z.t<80&&hitB(z.x-10,z.x+10,80,200))hurtP(1,z.x);return z.t<88}
  if(z.k=='wave'){z.x+=z.vx;part('sp',z.x,183,z.vx*.4,-rr(1,3),12,{c:'#c9f4ff'});if(hitB(z.x-7,z.x+7,166,200))hurtP(1,z.x);return z.t<150&&z.x>arena?.x&&z.x<arena?.x+576}
  if(z.k=='beam'){if(z.o&&(z.o.dy||z.o.hp<=0))return false;if(z.t==z.a){sfx('fur',.1);shake=max(shake,4)}if(z.t>z.a&&z.t<z.b){const x0=z.x+z.f*16,x1=z.x+z.f*z.w;if(hitB(min(x0,x1),max(x0,x1),z.y-4,z.y+4))hurtP(1,z.x);shake=max(shake,1.5)}return z.t<z.b+8}});
 // itens
 IT=IT.filter(i=>{if(i.k=='trator'){if(i.no)i.no--;i.vy=(i.vy||0)+.27;i.y=min(i.y+i.vy,gt(i.x));if(i.y>=gt(i.x))i.vy=0;if(!P.veh&&!P.dead&&!i.no&&abs(P.x-i.x)<24&&P.y>i.y-44&&P.y<=i.y+2){P.veh={hp:i.hp||6,fl:0};P.hw=16;P.x=i.x;P.y=i.y;sfx('pow');say('TRATOR BLINDADO','ABAIXO + PULO PARA SAIR',90);return false}return i.x>cam.x-400}
  i.t=(i.t||0)+1;if(!i.st){i.vy+=.2;i.x+=i.vx;i.y+=i.vy;const g=gt(i.x)-6;if(i.y>g&&g<900){i.y=g;i.vy*=-.45;i.vx*=.7}if(i.y>260||i.t>900)return false}
  const d=hypot(P.x-i.x,P.y-13-i.y);if(!P.dead&&i.k=='moeda'&&d<56&&(i.st||i.t>22)){i.st=1;i.x+=(P.x-i.x)*.2;i.y+=(P.y-13-i.y)*.2}
  if(!P.dead&&d<(i.k=='moeda'?13:20)&&(i.st||i.t>12)){if(i.k=='moeda'){P.co=(P.co||0)+1;score+=10;sfx('moe',.05)}if(i.k=='cura'){P.hp=min(5+SV.up[0],P.hp+2);sfx('pow');part('txt',i.x,i.y-10,0,-.5,50,{s:'+VIDA'})}if(i.k=='bombas'){P.bm=min(9,P.bm+2);sfx('pow');part('txt',i.x,i.y-10,0,-.5,50,{s:'+2 MANGAS'})}if(i.k=='arma'){P.w=i.w;P.am=WP[i.w].am;sfx('pow');part('txt',i.x,i.y-10,0,-.5,60,{s:WP[i.w].n+'!'})}return false}return true});
 PT=PT.filter(p=>{if(p.dl){p.dl--;return true}p.x+=p.vx;p.y+=p.vy;if(p.g)p.vy+=p.g;if(p.bo&&p.y>gt(p.x)-1&&p.vy>0){p.y=gt(p.x)-1;p.vy*=-.45;p.vx*=.6}return--p.l>0});ZP=ZP.filter(z=>--z.l>0)}
function finish(){SV.coins+=(P.co||0)+30;const m=floor(time/60);P.rk=P.lives==3&&m<300?'S':P.lives==3?'A':P.lives==2?'B':'C';SV.best[lvl]=max(SV.best[lvl],score);SV.open=max(SV.open,min(5,lvl+2));save();state=lvl==4?'end':'clear';fade=20;music(0)}
