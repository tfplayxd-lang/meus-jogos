// ===== CENARIOS E FASES =====
const LW=640,BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function layer(par,sd,fn,dy=0){const c=document.createElement('canvas');c.width=LW;c.height=H;const g=c.getContext('2d'),q=seed(sd);
 const R=(x,y,w,h,k)=>{if(k)g.fillStyle=k;x=round(((x%LW)+LW)%LW);y=round(y);w=round(w);h=round(h);g.fillRect(x,y,w,h);if(x+w>LW)g.fillRect(x-LW,y,w,h)};
 const D=(x,y,r,k,ry=r)=>{g.fillStyle=k;for(let j=-floor(ry);j<=ry;j++){const w=sqrt(max(0,1-j*j/(ry*ry)))*r;R(x-w,y+j,w*2,1)}};
 const Ln=(x,y,X,Y,w,k)=>{g.fillStyle=k;const n=max(abs(X-x),abs(Y-y));for(let i=0;i<=n;i++)R(lerp(x,X,i/n)-w/2,lerp(y,Y,i/n)-w/2,w,w)};
 const Hl=(y,a,k,ks,s2,snow)=>{const p=q()*9;for(let x=0;x<LW;x++){const t=x/LW*TAU;let h=y+sin(t*2+p)*a+sin(t*5+p*2)*a*.5+sin(t*13+p)*a*.18;h=round(h);R(x,h,1,H-h,k);if(ks){R(x,h,1,s2+floor(sin(t*29)*2+2),ks)}}};
 const Pk=(n,y,a,k,k2,sn)=>{for(let i=0;i<n;i++){const x=(i+q()*.6)*LW/n,h=a*(.55+q()*.6),w=h*.95;for(let j=0;j<h+H-y;j++){const e=min(j/h,1.3)*w,o=sin(j*.6+i)*2;R(x-e,y-h+j,e*2,1,k);R(x+o*.6,y-h+j,e-o*.6,1,k2);if(sn&&j<h*.32+sin(j)*3)R(x-e,y-h+j,e*(1.2+sin(j*1.3)*.3),1,sn)}}};
 fn({R,D,Ln,Hl,Pk,q,g});return{c,par,dy}}
function sky(cols,st){const c=document.createElement('canvas');c.width=560;c.height=H;const g=c.getContext('2d'),im=g.createImageData(560,H),C=cols.map(rgb),n=C.length-1,q=seed(5);
 for(let y=0;y<H;y++)for(let x=0;x<560;x++){const v=min(.999,y/205)*n*3,i=min(n*3,floor(v)+((v%1)*16>BY[(y&3)*4+(x&3)]?1:0))/3,a=C[floor(i)],b=C[min(n,floor(i)+1)],t=i%1,j=(y*560+x)*4;for(let k=0;k<3;k++)im.data[j+k]=lerp(a[k],b[k],t);im.data[j+3]=255}
 g.putImageData(im,0,0);if(st)for(let i=0;i<st;i++){g.fillStyle=q()<.3?'#fff':'#a9a6d8';g.fillRect(floor(q()*560),floor(q()*130),1,1)}return c}
const cloud=(p,x,y,s,a,b)=>{for(let i=0;i<7;i++)p.D(x+(i-3)*s*1.1,y+abs(i-3)*s*.22,s*(1.3-abs(i-3)*.26),b,s*(.8-abs(i-3)*.12));for(let i=0;i<7;i++)p.D(x+(i-3)*s*1.1-1,y-2+abs(i-3)*s*.22,s*(1.15-abs(i-3)*.26),a,s*(.6-abs(i-3)*.1))};
const THEMES=[
 ()=>({sky:sky(['#2b1a52','#7a2f72','#e0566a','#ff9c5a','#ffe09a']),L:[
  layer(.02,1,p=>{p.D(330,128,40,'#ffd27a');p.D(330,128,34,'#fff0b8');for(let i=0;i<6;i++)p.R(285,126+i*7,90,1+i*.8,'#f58a5e');for(let i=0;i<6;i++)cloud(p,i*110+30,40+(i*37)%50,9+i%3*4,'#ffb27a','#c95578')}),
  layer(.08,2,p=>{p.Hl(142,16,'#94406f','#b04f74',3)}),layer(.16,3,p=>{p.Hl(160,9,'#6c3268','#854070',2);for(let i=0;i<34;i++){const x=p.q()*640,y=150+p.q()*8;p.Ln(x,y+16,x+2,y-10,2,'#552a5c');for(let k=0;k<5;k++)p.Ln(x+2,y-10,x+2+cos(k*.8+3.1)*9,y-9+sin(k*.8+3.1)*5,2,'#552a5c')}}),
  layer(.3,4,p=>{p.R(0,176,640,64,'#a8486c');for(let i=0;i<90;i++)p.R(p.q()*640,178+p.q()*50,8+p.q()*26,1,i%3?'#ff9c6a':'#ffd98a');
   for(let i=0;i<5;i++){const x=i*128+20+p.q()*30,y=138+p.q()*10,w=52;for(let k=0;k<4;k++)p.R(x+4+k*15,y+20,3,40,'#3a1f45');p.R(x-5,y+20,w+10,4,'#5a2f52');p.R(x,y,w,20,['#b34a5a','#4f7f8a','#c77a45'][i%3]);for(let k=0;k<w;k+=4)p.R(x+k,y,1,20,'#4a2550');p.R(x+8,y+5,9,9,'#ffe08a');p.R(x+30,y+5,10,15,'#3a1f45');for(let k=0;k<11;k++)p.R(x-7+k*1.4,y-k,w+14-k*2.8,1,k%3?'#3d2148':'#5a3058')}}),
  layer(.55,5,p=>{for(let i=0;i<8;i++){const x=i*80+p.q()*30,y=112+p.q()*24;for(let k=0;k<7;k++)p.Ln(x,y+40,x-24+k*8,210,3,'#2c1a3c');p.Ln(x,y+42,x+4,y,7,'#2c1a3c');for(let k=0;k<9;k++){const a=k/9*TAU;p.D(x+4+cos(a)*20,y-8+sin(a)*9,13,'#254a4a',10)}for(let k=0;k<9;k++){const a=k/9*TAU;p.D(x+1+cos(a)*18,y-13+sin(a)*8,9,'#37685a',6)}for(let k=0;k<8;k++)p.D(x-8+p.q()*30,y-20+p.q()*12,4,'#6f9a62',2.5)}})],
  fg:layer(1.35,6,p=>{for(let i=0;i<9;i++){const x=i*71+p.q()*40;for(let k=0;k<8;k++)p.Ln(x+k*3,240,x+k*3+(k-4)*5,214+p.q()*12,2.4,'#170f26')}}),
  t:{a:'#6cae4c',a2:'#a5d65c',b:'#7a4a3c',b2:'#5c3436',b3:'#96604a',liq:'#c9566a',li2:'#ffc08a'},w:'fire',flag:'#a5d65c'}),
 ()=>({sky:sky(['#0c1430','#1a2a4c','#28506a','#4f8a7e','#a8c98a'],70),L:[
  layer(.02,1,p=>{p.D(470,52,22,'#dff0c0');p.D(464,48,18,'#f6ffe0');p.D(474,58,4,'#c4dba8');p.D(462,44,3,'#c4dba8');for(let i=0;i<5;i++)cloud(p,i*130+40,60+(i*29)%40,11,'#3a6a78','#28506a')}),
  layer(.1,2,p=>{for(let i=0;i<30;i++){const x=p.q()*640,h=20+p.q()*50;p.R(x,185-h,18+p.q()*26,80,'#234a5e')}for(let i=0;i<4;i++){const x=i*160+60;p.R(x,70,4,130,'#1c3c52');p.R(x-50,72,90,3,'#1c3c52');p.Ln(x,58,x-48,72,1.4,'#1c3c52');p.Ln(x,58,x+38,72,1.4,'#1c3c52');p.R(x,58,4,14,'#1c3c52');p.R(x-44,74,1,24,'#1c3c52');p.R(x-48,98,9,5,'#1c3c52')}}),
  layer(.28,3,p=>{const C=['#3d5a72','#35506a','#4a6478','#5c5f7a'];for(let i=0;i<7;i++){const x=i*92+20,n=5+floor(p.q()*3);for(let r=0;r<n;r++)for(let k=0;k<n-r;k++){const X=x+(k-(n-r)/2)*17+p.q()*4,Y=188-r*15;p.R(X,Y,16,15,C[floor(p.q()*4)]);p.R(X,Y,16,1,'#6f8c9a');p.R(X+14,Y,2,15,'#22384e');if(p.q()<.6)p.D(X+7,Y+8,5,'#22384e');p.D(X+6,Y+7,2,'#7da0a4')}}p.R(0,200,640,40,'#22384e')}),
  layer(.52,4,p=>{for(let i=0;i<6;i++){const x=i*107+p.q()*30,y=130+p.q()*16;p.R(x,y,46,80,'#5a3d5c');p.R(x,y,46,2,'#8a5a78');p.R(x+42,y,4,80,'#3a2742');for(let k=0;k<4;k++)p.R(x+4,y+8+k*17,34,12,k%2?'#6e4a68':'#4a3250');if(i%2){p.R(x+20,y-38,3,38,'#3a2742');p.R(x,y-48,46,16,'#1a1430');p.R(x+2,y-46,42,12,i%4==1?'#ff4fa0':'#46f0c8');p.R(x+6,y-42,34,1.6,'#fff');p.R(x+6,y-38,20,1.6,'#fff')}for(let k=0;k<7;k++)p.D(x+k*9-6,y+76,9,'#33283f',8)}})],
  fg:layer(1.35,6,p=>{for(let i=0;i<6;i++){const x=i*107+p.q()*50;p.D(x,238,16,'#0c0f20',12);p.D(x,238,7,'#1a2038',5);p.Ln(x+20,240,x+34,216,3,'#0c0f20')}}),
  t:{a:'#a06a4a',a2:'#d69a5c',b:'#4c4660',b2:'#352f4a',b3:'#6a6480',liq:'#3f9a4a',li2:'#b8f05c'},w:'rain',flag:'#46f0c8'}),
 ()=>({sky:sky(['#2a4fa8','#4a8ad8','#86c4f0','#c9ecfa','#fdf3e0']),L:[
  layer(.03,1,p=>{for(let i=0;i<7;i++)cloud(p,i*95+30,36+(i*31)%60,10+i%3*4,'#ffffff','#b8dcf4')}),
  layer(.08,2,p=>p.Pk(6,190,120,'#8fb4e0','#6d94cc','#f6fcff')),layer(.18,3,p=>p.Pk(8,200,80,'#6a8cc4','#4f70ac','#e8f6ff')),
  layer(.34,4,p=>{p.Hl(172,8,'#c4dff2','#f4fbff',4);for(let i=0;i<40;i++){const x=p.q()*640,y=178+p.q()*14,s=.7+p.q()*.6;for(let k=0;k<4;k++)for(let j=0;j<10*s;j++)p.R(x-j*(.5+k*.14),y-(44-k*10)*s+j,j*(1+k*.28),1,j<4*s?'#eaf7ff':k%2?'#2f6470':'#275562')}for(let i=0;i<3;i++){const x=i*213+70;p.R(x,90,5,110,'#4a5a80');p.R(x-14,90,33,4,'#4a5a80')}p.R(0,94,640,1,'#33426a');for(let i=0;i<4;i++){const x=i*160+20;p.R(x+8,95,2,8,'#33426a');p.R(x,103,20,15,'#d8483f');p.R(x+3,106,14,6,'#c9ecfa');p.R(x,103,20,2,'#fff')}}),
  layer(.58,5,p=>{for(let i=0;i<7;i++){const x=i*91+p.q()*40,y=205,s=1.4+p.q()*.6;p.R(x-3,y-16,6,40,'#4a3048');for(let k=0;k<5;k++)for(let j=0;j<13*s;j++)p.R(x-j*(.55+k*.13),y-(74-k*14)*s*.8+j,j*(1.1+k*.26),1,j<5*s+sin(j*3+k)*2?'#ffffff':(j%4<2?'#1f4f5a':'#28616a'))}})],
  fg:layer(1.35,6,p=>{for(let i=0;i<8;i++)p.D(i*80+p.q()*40,248,30,'#e6f4ff',16)}),
  t:{a:'#f4fbff',a2:'#ffffff',b:'#7a9cc8',b2:'#5878ac',b3:'#a8c8e8',liq:'#2f6ab8',li2:'#c9f4ff'},w:'snow',flag:'#ffffff'}),
 ()=>({sky:sky(['#1c0a20','#40101f','#8a2420','#d85a24','#ffb04a']),L:[
  layer(.05,1,p=>{for(let i=0;i<9;i++){const x=i*71+p.q()*20,h=70+p.q()*60;p.R(x,200-h,16,h+40,'#5a1a24');p.R(x-2,200-h,20,5,'#74242a');cloud(p,x+14,188-h,8,'#7a2c30','#4c1622')}}),
  layer(.18,2,p=>{for(let i=0;i<8;i++){const x=i*80,h=60+p.q()*50;p.R(x,195-h,74,h+50,'#3f1322');for(let k=0;k<4;k++)for(let j=0;j<4;j++)p.R(x+8+k*16,203-h+j*18,9,9,p.q()<.6?'#ffa03c':'#6a1e26');for(let k=0;k<4;k++)for(let j=0;j<9;j++)p.R(x+k*18+j*2,195-h-j,2,j+1,'#3f1322')}}),
  layer(.36,3,p=>{p.R(0,60,640,9,'#2c0e1c');p.R(0,61,640,2,'#6a2430');for(let i=0;i<8;i++){const x=i*80+12;p.R(x,60,8,180,'#2c0e1c');p.R(x+1,60,2,180,'#5a1c2a');for(let k=0;k<12;k++)p.R(x+40,69+k*5,k%2?3:5,4,'#1f0a16');p.D(x+42,140,13,'#4a1828',12);p.D(x+42,136,10,'#ff7a22',4);p.D(x+42,135,7,'#ffe08a',2)}p.R(0,188,640,52,'#7a1c1c');for(let i=0;i<70;i++)p.R(p.q()*640,190+p.q()*40,8+p.q()*20,2,i%2?'#ff7a22':'#ffc04a')}),
  layer(.6,4,p=>{for(let i=0;i<5;i++){const x=i*128+20;p.R(x,118,56,100,'#24101e');p.R(x,118,56,3,'#6a3440');p.R(x+10,140,36,30,'#160812');p.R(x+13,143,30,24,'#ff6a1e');p.R(x+18,150,20,17,'#ffd04a');for(let k=0;k<5;k++)p.R(x+14+k*7,140,2,30,'#160812');for(let k=0;k<4;k++){p.R(x+3,124+k*22,3,3,'#8a4a50');p.R(x+50,124+k*22,3,3,'#8a4a50')}p.R(x+70,96,14,140,'#341626');p.R(x+72,96,3,140,'#7a3a44');for(let k=0;k<4;k++)p.R(x+68,110+k*30,18,5,'#241020')}})],
  fg:layer(1.35,6,p=>{for(let i=0;i<4;i++){const x=i*160+p.q()*60;for(let k=0;k<9;k++)p.R(x,k*7-4,k%2?4:7,6,'#12060e');p.Ln(x-4,58,x+8,66,3,'#12060e')}}),
  t:{a:'#8a7a88',a2:'#c9b8b4',b:'#4a2c3a',b2:'#331c2c',b3:'#6e4450',liq:'#e8481e',li2:'#fff0a0',met:1},w:'ember',flag:'#ff9a2e'}),
 ()=>({sky:sky(['#0a0820','#1c1450','#40249a','#8a3ac0','#ff7ac0'],60),L:[
  layer(.04,1,p=>{for(let i=0;i<22;i++){const x=p.q()*640,h=50+p.q()*80,w=18+p.q()*22;p.R(x,195-h,w,h+50,'#2c1e6a');for(let k=0;k<h/7;k++)for(let j=0;j<w/6-1;j++)if(p.q()<.35)p.R(x+3+j*6,199-h+k*7,2,3,p.q()<.5?'#ff7ac0':'#6ad8ff')}}),
  layer(.16,2,p=>{for(let i=0;i<5;i++){const x=i*128+40;for(let k=0;k<100;k++)p.R(x-k*.16,96+k,k*.32,1,'#20144e');for(let k=0;k<6;k++){p.D(x,92+k*9,12-k,k%2?'#5a3ab0':'#8a5ae0',3)}p.D(x,80,9,'#46f0e0');p.D(x-2,78,5,'#e8ffff')}}),
  layer(.34,3,p=>{for(let i=0;i<6;i++){const x=i*107+10,y=96+p.q()*30;p.R(x+34,y+40,8,110,'#1a1040');p.R(x,y,76,46,'#1a1040');p.R(x+4,y+4,68,38,i%2?'#1f5a8a':'#7a2470');const c=i%2?'#7af0ff':'#ffa0d8';p.D(x+38,y+22,15,'#f4ecff',11);p.D(x+38,y+22,8,c);p.D(x+38,y+22,4,'#140a30');for(let k=0;k<9;k++)p.R(x+4,y+6+k*4,68,1,'#1a1040')}}),
  layer(.58,4,p=>{for(let i=0;i<7;i++){const x=i*91+p.q()*20;p.R(x,120+i%3*14,40,120,'#140c34');p.R(x,120+i%3*14,40,2,'#6a4ad0');for(let k=0;k<9;k++){p.R(x+6,130+i%3*14+k*10,3+p.q()*16,2,k%2?'#46f0e0':'#ff4fa0');p.R(x+30,130+i%3*14+k*10,3,3,p.q()<.5?'#ffe45c':'#3a2a80')}for(let k=0;k<40;k++)p.R(x+40+k*1.3,132+sin(k/40*PI)*26,2,3,'#0e0828')}})],
  fg:layer(1.35,6,p=>{for(let i=0;i<5;i++){const x=i*128+p.q()*40;for(let k=0;k<70;k++)p.R(x+k,sin(k/70*PI)*22-2,2,4,'#070414')}}),
  t:{a:'#6a5ac0',a2:'#46f0e0',b:'#2c2260',b2:'#1e1648',b3:'#4a3a90',liq:'#c81e8a',li2:'#ffd0f0',met:1},w:'volt',flag:'#46f0e0'})
];
const TH=[];function theme(i){if(TH[i])return TH[i];const t=TH[i]=THEMES[i](),c=t.t,q=seed(i+40);
 t.st=Array.from({length:6},(_,v)=>{const s=document.createElement('canvas');s.width=16;s.height=140;const g=s.getContext('2d'),R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(floor(x),floor(y),floor(w),floor(h))};R(0,6,16,134,c.b);
  if(c.met){for(let y=20;y<140;y+=24){R(0,y,16,1,c.b2);R(0,y+1,16,1,c.b3)}if(v%2)R(15,6,1,134,c.b2);for(let y=25;y<140;y+=24){R(3,y,2,2,c.b3);R(11,y+12,2,2,c.b2)}R(0,6,16,6,c.a);R(0,6,16,2,c.a2);R(0,12,16,2,c.b2);for(let k=0;k<16;k+=8)R(k+(v%2)*4,8,4,4,c.b2)}
  else{for(let k=0;k<12;k++){const x=q()*13,y=18+q()*116,w=3+q()*5;R(x,y,w,3,c.b2);R(x,y,w-1,1,c.b3)}for(let k=0;k<4;k++){const x=q()*8,y=24+q()*100;R(x,y,7,5,c.b3);R(x+1,y+4,6,1,c.b2)}for(let x=0;x<16;x++){const h=5+floor(q()*5);R(x,6,1,h,c.a);R(x,6+h,1,2,c.b2);R(x,6-floor(q()*3),1,4,c.a2)}}return s});
 DEF('plat'+i,64,24,0,4,w=>{w=+w;G.rb(0,2,w,9,2,c.b2);G.r(1,2,w-2,6,c.b);G.r(0,0,w,4,c.a);G.r(0,0,w,1.6,c.a2);for(let x=6;x<w;x+=12)G.r(x,6,2,2,c.b3)});return t}
const LV=[
 {n:'MANGUE EM CHAMAS',g:['tv','tv','torr','liq'],a:['lamp'],h:['chal'],boss:'fogao',bn:'FOGÃO-MOR',seq:'camp stairs pits arena1 trac road tower bridge arena2 camp steps boss'},
 {n:'FERRO-VELHO',g:['tv','robo','torr','liq'],a:['vent','lamp'],h:['chal','micro'],boss:'aspi',bn:'ASPIRADOR TITÃ',seq:'road tower camp pits arena1 steps bridge bunker trac road arena2 stairs tower boss'},
 {n:'SERRA GELADA',g:['tv','ferro','robo','torr'],a:['vent','vent','lamp'],h:['gela','micro'],boss:'freez',bn:'BARÃO FREEZER',seq:'steps bridge camp arena1 pits bunker tower stairs arena2 trac road bridge camp boss'},
 {n:'FUNDIÇÃO',g:['ferro','liq','torr','tv'],a:['vent','lamp','lamp'],h:['gela','chal','micro'],boss:'lava',bn:'LAVA-TUDO',seq:'pits tower bunker arena1 bridge camp steps pits arena2 stairs bunker bridge tower boss'},
 {n:'CENTRAL 220V',g:['tv','liq','ferro','robo','torr'],a:['vent','lamp'],h:['gela','micro','chal'],boss:'core',bn:'NÚCLEO 220',seq:'bunker bridge camp arena1 trac road tower pits steps arena2 bunker bridge stairs tower boss'}];
function build(n){const V=LV[n],q=seed(n*77+3),L={n,V,th:theme(n),cols:[],plats:[],props:[],sp:[],ar:[],it:[]};let gy=184;const C=L.cols,pk=a=>a[floor(q()*a.length)];
 const X=()=>C.length*16,flat=k=>{for(let i=0;i<k;i++)C.push(gy)},pit=k=>{for(let i=0;i<k;i++)C.push(999)};
 const E=(p,x,y)=>L.sp.push({k:Array.isArray(p)?pk(p):p,x,y}),pl=(x,y,w,mv,a)=>L.plats.push({x,y,w,mv,a:a||0,x0:x,y0:y,t:q()*6}),pr=(k,x,y,c)=>L.props.push({k,x,y:y||gy,c,hp:k=='barril'?2:k=='cxarma'?1:3});
 const box=x=>pr('cxarma',x,0,1+floor(q()*5)),coins=(x,y,k)=>{for(let i=0;i<k;i++)L.it.push({k:'moeda',x:x+i*13,y:y-sin(i/(k-1)*PI)*14,st:1})};
 const F={
  camp(){const x=X();flat(26);E(V.g,x+130);E(V.g,x+190);E(V.g,x+260);E(V.h,x+330);pr('caixa',x+100);pr('caixa',x+100,gy-26);pr('barril',x+215);pr('caixa',x+300);pl(x+140,gy-52,64);pl(x+204,gy-52,64);E(V.g,x+230,gy-54);coins(x+150,gy-66,5);box(x+380)},
  road(){const x=X();flat(30);for(let i=0;i<5;i++)E(V.g,x+110+i*75);E(V.a,x+260,90);E(V.a,x+380,75);pr('barril',x+180);pr('barril',x+330);pr('caixa',x+240);coins(x+200,gy-50,6);if(q()<.8)box(x+60)},
  stairs(){for(let k=0;k<4;k++){const x=X();flat(5);if(k)E(V.g,x+50);if(k==2)pr('barril',x+20);if(k<3)gy-=16}const x=X();flat(6);E(V.h,x+60);box(x+20);coins(x+14,gy-34,4);gy=184;flat(4)},
  steps(){for(let k=0;k<3;k++){const x=X();gy-=k==1?16:32;gy=max(gy,120);flat(6);E(V.g,x+60);pr(k%2?'caixa':'barril',x+34);gy+=k==1?0:32;flat(4);E(V.a,x+120,80)}gy=184;flat(4)},
  pits(){flat(4);for(let k=0;k<3;k++){const x=X();pit(4);coins(x+8,gy-46,4);const y=X();flat(7);E(V.g,y+70);if(k==1){box(y+56);E(V.a,y+80,85)}else pr('caixa',y+90)}},
  bridge(){flat(3);const x=X();pit(20);for(let k=0;k<5;k++){pl(x+4+k*64,gy-4-(k%2)*20,52,k%2?1:0,k%2?14:0);if(k%2)E(V.a,x+40+k*62,70+k*6)}coins(x+70,gy-60,5);coins(x+200,gy-60,5);flat(5);E(V.g,X()-30)},
  tower(){const x=X();flat(24);pl(x+80,gy-46,64);pl(x+144,gy-46,64);pl(x+112,gy-92,64);pl(x+250,gy-46,64);E(V.g,x+130,gy-48);E(V.h,x+145,gy-94);E(V.g,x+280,gy-48);E(V.g,x+200);E(V.g,x+300);pr('caixa',x+180);pr('barril',x+240);box(x+135);L.props[L.props.length-1].y=gy-92;coins(x+255,gy-62,4)},
  bunker(){const x=X();flat(28);E(V.h,x+170);E(V.h,x+320);E(V.g,x+230);E(V.g,x+390);E(V.a,x+250,80);for(const d of[120,146])pr('caixa',x+d,0,1);pr('caixa',x+133,gy-26,1);pr('barril',x+205);pr('barril',x+290);box(x+70);pl(x+240,gy-52,64)},
  trac(){const x=X();flat(12);L.it.push({k:'trator',x:x+90,y:gy-60})},
  ar(w){flat(3);const x=X();flat(36);pl(x+120,gy-50,64);pl(x+392,gy-50,64);box(x+288);L.ar.push({x,w,done:0});flat(3)},
  arena1(){this.ar([[...'gga'],[...'ggah']])},arena2(){this.ar([[...'ggaa'],[...'ghg'],[...'ggagh']])},
  boss(){flat(5);const x=X();box(x-50);L.it.push({k:'cura',x:x-20,y:gy-20});flat(36);if(n!=2)pl(x+100,gy-52,64),pl(x+412,gy-52,64);L.ar.push({x,boss:1,done:0});flat(4)}};
 flat(16);coins(120,150,5);for(const s of V.seq.split(' '))F[s]();L.w=X();L.sp.sort((a,b)=>a.x-b.x);return L}
function gt(x){const c=L.cols[floor(x/16)];return c===undefined?184:c}
