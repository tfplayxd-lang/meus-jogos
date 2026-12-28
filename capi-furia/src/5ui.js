// ===== DESENHO, TELAS E CONTROLES =====
function bgd(t,x,w=W,g=cx,ox=0){g.drawImage(t.sky,0,0,w,H,ox,0,w,H);for(const l of t.L){let o=-floor(x*l.par)%LW;for(;o<w;o+=LW)g.drawImage(l.c,o+ox,l.dy)}}
function drawP(){
 if(P.dead){S('capi','x0',P.x-cam.x,P.y,P.f<0,P.dead>92);return}
 const x=P.x-cam.x,y=P.y,bl=P.inv>0&&P.inv%6<2&&!P.veh,fl=P.f<0;if(P.ft)glow(x,y-15,34+sin(tick*.3)*4,tick&4?'#ffb02e':'#ff4fa0',.9);
 const an=(a,ox,oy,n,f)=>{const q=round(a/(PI/12));S(n,f(q),x+P.f*ox,y+oy,fl,P.ft&&tick%8<2)};
 if(P.veh){S('capi','i'+(floor(tick/8)%6),x-P.f*4,y-24,fl);S('trator',abs(P.vx)>.2?floor(tick/4)%4:floor(tick/12)%2,x,y,fl,P.inv>21);an(clamp(P.a,-PI/2,.3),4,-34,'canhao',q=>q+','+max(0,round(P.rec)));return}
 if(bl)return;const nf={i:6,r:8,o:8,d:2}[P.st]||1;S('capi',P.st=='h'?'h0':P.win?'w'+floor(tick/8)%6:P.st+(floor(P.an)%nf),x,y,fl,P.ft&&tick%8<2);if(P.roll||P.win)return;
 const oy=P.st=='d'?-9:-15+(P.st=='r'?-abs(sin(floor(P.an)%8/8*TAU))*2:0);an(P.a,2,oy,'gun',q=>P.w+','+q+','+clamp(round(P.rec*.6),0,3));
 if(P.mz>0&&P.w<4){const L0=[19,26,26,29][P.w];cx.save();cx.translate(x+P.f*(2+cos(P.a)*L0),y+oy+sin(P.a)*L0);if(fl)cx.scale(-1,1);cx.rotate(P.a);S('muz',P.mz%3,0,0);cx.restore();glow(x+P.f*(2+cos(P.a)*L0),y+oy+sin(P.a)*L0,30,'#ffb02e')}}
function world(){const t=L.th,k=calm?.25:1,sx=round(rr(-shake,shake)*.5*k),sy=round(rr(-shake,shake)*.5*k),X=cam.x;bgd(t,cam.x);cx.save();cx.translate(sx,sy);
 // liquido nos buracos e chao
 const c0=max(0,floor(X/16)-1),c1=min(L.cols.length-1,c0+ceilW()+2);
 for(let i=c0;i<=c1;i++){const y=L.cols[i],x=i*16-floor(X);if(y>900){cx.fillStyle=t.t.liq;cx.fillRect(x,222,16,24);cx.fillStyle=t.t.li2;for(let k=0;k<16;k+=2)cx.fillRect(x+k,222+round(sin((i*16+k)*.12+tick*.08)*1.5),2,1);if((i+(tick>>4))%5==0)cx.fillRect(x+4,230,7,1)}else{cx.drawImage(t.st[(i*7+(i>>2))%6],x,y-6);if((L.cols[i-1]??y)>y){cx.fillStyle=t.t.b2;cx.fillRect(x,y+2,2,240)}if((L.cols[i+1]??y)>y){cx.fillStyle=t.t.b2;cx.fillRect(x+13,y+2,3,240)}}}
 const vis=(o,m=60)=>o.x>X-m&&o.x<X+W+m;
 for(const p of L.plats)if(p.x>X-70&&p.x<X+W)S('plat'+lvl,p.w,p.x-X,p.y);
 for(const p of L.props)if(vis(p))S(p.k,p.k=='caixa'?p.c||0:p.k=='cxarma'?p.c:p.fl?1:0,p.x-X,p.y+(p.k=='cxarma'?0:0),0,p.fl>0),p.k=='cxarma'&&S('icon',p.c,p.x-X-6,p.y-9-(sin(tick*.1)+1)*1);
 for(const i of IT)if(vis(i)){const x=i.x-X;if(i.k=='trator'){S('trator',0,x,i.y);if(tick%40<26)T('ENTRE!',x,i.y-62,{a:.5,c:'#ffe45c'})}else if(i.t>720&&tick&4);else if(i.k=='moeda')S('moeda',floor(tick/4+i.x*.1)%8,x,i.y);else if(i.k=='cura'){glow(x,i.y-2,16,'#ff9a2e');S('cura',0,x,i.y)}else if(i.k=='bombas')S('manga',0,x,i.y);else{glow(x,i.y,20,'#4ab8ff');S('icon',i.w,x-7,i.y+sin(tick*.1)*2)}}
 for(const z of Z)drawZ(z,z.x-X);
 for(const e of EN)if(vis(e,120)){const x=e.x-X+(e.sx||0);if(e.boss){const s=e.k=='freez'&&!e.g?'j':e.q?'a':'i';if(!e.fly)shd(e.x,e.hw);S(e.k,s+floor(e.t/6)%8,x,e.y-(e.fly?e.h/2:0),e.k=='core'?0:e.f<0,0);if(e.fl>0){cx.globalAlpha=.38;S(e.k,s+floor(e.t/6)%8,x,e.y-(e.fly?e.h/2:0),e.k=='core'?0:e.f<0,1);cx.globalAlpha=1}}else{const d=DEFE[e.k];shd(e.x,e.hw);if(e.k=='lamp')glow(x,e.y,24,'#ffd94a');S(e.k,d.fr(e),x,e.y,e.f<0,e.fl>1||e.dy&&e.dy%6<2)}}
 if(C2&&state!='over'){const c=C2,x=c.x-X;if(SV.comp==1)S('tuc',floor(c.t/3)%4,x,c.y,c.f<0);if(SV.comp==2)S('tatu',c.st||!c.g?'o'+floor(c.t/3)%4:'r'+(abs(c.vx)>.2?floor(c.t/4)%4:0),x,c.y,c.f<0);if(SV.comp==3)S('mico',abs(c.vx)>.2||!c.g?floor(c.t/4)%6:0,x,c.y,c.f<0)}
 shd(P.x,8);drawP();
 for(const b of PB){const x=b.x-X;if(b.k==5){S('chama',clamp(floor((24-b.l)/4),0,5),x,b.y);if(b.l%3==0)glow(x,b.y,18,'#ff8a2e')}else if(b.k==6)SR('manga',0,x,b.y,b.rot);else{if(b.k!=2)glow(x,b.y,b.k>2?18:11,'#ffb02e',.8);cx.save();cx.translate(round(x),round(b.y));cx.rotate(atan2(b.vy,b.vx));S('b'+min(b.k,4),0,0,0);cx.restore()}}
 for(const z of ZP)for(const[w,c]of[[4,'#7a4fff'],[2,'#6ff2ff'],[1,'#fff']]){cx.fillStyle=c;for(let i=1;i<z.s.length;i++){const[a,b]=z.s[i-1],[d,e]=z.s[i],n=max(3,floor(hypot(d-a,e-b)/9));let x=a,y=b;for(let j=1;j<=n;j++){const o=j==n?0:5,u=lerp(a,d,j/n)+rr(-o,o),v=lerp(b,e,j/n)+rr(-o,o),m=max(abs(u-x),abs(v-y),1);for(let q=0;q<m;q+=1)cx.fillRect(round(lerp(x,u,q/m)-X-w/2),round(lerp(y,v,q/m)-w/2),w,w);x=u;y=v}if(w==1)glow(d-X,e,26,'#6ff2ff')}}
 for(const b of EB){const x=b.x-X;if(b.k=='orb')glow(x,b.y,12,'#ff4f8a');if(b.k=='gib')SR('gib',(floor(b.x)%2?0:1)+',0',x,b.y,b.rot);else if(b.k=='orb')S('orb',tick>>2&1,x,b.y);else SR(b.k,0,x,b.y,b.sp?b.rot:atan2(b.vy,b.vx))}
 for(const p of PT){if(p.dl)continue;const x=p.x-X,q=1-p.l/p.m;if(x<-90||x>W+90)continue;switch(p.k){
  case'sp':cx.fillStyle=p.c;cx.fillRect(round(x),round(p.y),p.l>6?2:1,p.l>6?2:1);if(p.l>5)cx.fillRect(round(x-p.vx),round(p.y-p.vy),1,1);break;case'sq':cx.fillStyle=p.c;cx.fillRect(round(x-2),round(p.y-2),4,4);cx.fillStyle='#1a0e22';cx.fillRect(round(x-2),round(p.y+2),4,1);break;
  case'fumo':S('fumo',min(5,floor(q*6)),x,p.y);break;case'fag':S('fag',min(3,floor(q*4)),x,p.y);break;case'casc':if(p.l>14||p.l&2)S('casc',floor(p.x+p.l/3)&7,x,p.y);break;case'gib':if(p.l>16||p.l&2)S('gib',p.c+','+(floor(p.l/4)&7),x,p.y);break;
  case'muz':S('muz',1,x,p.y,p.f);break;case'txt':T(p.s,x,p.y,{a:.5,c:'#ffe45c'});break;case'gh':cx.globalAlpha=p.l/30;S('capi',DFst(p.s),x,p.y,p.f,1);cx.globalAlpha=1;break;
  case'ring':{const r=p.r*(1-(1-q)**2);cx.fillStyle=q<.5?'#fffbe0':'#ffb86a';const n=ceil3(r*3);for(let i=0;i<n;i++){const a=i/n*TAU;if(q>.55&&i%2)continue;cx.fillRect(round(x+cos(a)*r),round(p.y+sin(a)*r*.8),q<.4?2:1,q<.4?2:1)}break}
  default:{const s=+p.k[2];if(q<.5)glow(x,p.y,SZ[s]*2.2,'#ff8a2e',1-q);S(p.k,min(12,floor(q*13)),x,p.y)}}}
 {let o=-floor(X*1.35)%LW;for(;o<W;o+=LW)cx.drawImage(t.fg.c,o,0)}weather(t.w);cx.restore()}
const ceilW=()=>floor(W/16)+2,ceil3=v=>max(6,floor(v)),DFst=s=>{const n={i:6,r:8,o:8,d:2}[s[0]]||1;return s[0]+(+s.slice(1)%n)};
function shd(x,w){const g=gt(x);if(g>900)return;cx.globalAlpha=.3;cx.fillStyle='#12081c';cx.fillRect(round(x-cam.x-w),g-1,w*2,2);cx.fillRect(round(x-cam.x-w+3),g-2,w*2-6,4);cx.globalAlpha=1}
function drawZ(z,x){if(z.k=='pil'&&z.t>0){if(z.t<46){if(z.t&4){cx.fillStyle='#ff3c5c';cx.fillRect(round(x-11),181,22,3)}T('!',x,164-(z.t%10)*.4,{a:.5,s:2,c:'#ff5a6a'})}else{const k=z.t-46,h=min(1,k/6)*min(1,(42-k)/10)*104;for(let y=0;y<h;y+=9)S('chama',clamp(floor(y/h*4)+(tick+y&1),0,4),x+sin(y*.3+tick*.5)*4,182-y);for(let y=4;y<h;y+=14)S('chama',1+(tick>>1&1),x+cos(y+tick*.6)*5,182-y);glow(x,160,46,z.ice?'#5cc4f0':'#ff8a2e')}}
 if(z.k=='wave'){for(let i=0;i<4;i++)S('fumo',i%3,x-z.vx*i*3,180-i*2-(i%2)*8);S('chama',tick&1,x,172)}
 if(z.k=='beam'&&z.t>0){const x0=z.x-cam.x+z.f*16,l=z.w*z.f,R=(h,c)=>{cx.fillStyle=c;cx.fillRect(round(min(x0,x0+l)),round(z.y-h/2),abs(l),h)};if(z.t<z.a){if(z.t&2)R(1,'#ff6a7a');glow(x0,z.y,8+z.t*.4,'#ff9a5c')}else{const h=(z.t>z.b?(z.b+8-z.t)/8:1)*(9+(tick&2));R(h+4,'#c81e5a');R(h,'#ff8a5c');R(max(1,h-5),'#fffbe0');for(let i=0;i<abs(l);i+=60)glow(x0+z.f*i,z.y,26,'#ff5a7a',.7)}}}
const WX=Array.from({length:70},()=>[random(),random(),random()]);
function weather(w){for(const[a,b,c]of WX){const s=.5+c;let x,y;const m=(v,n)=>((v%n)+n)%n;if(w=='rain'){x=m(a*W-cam.x*s*.6-tick*2*s,W);y=m(b*H+tick*7*s,H);cx.fillStyle='#8ac4c8';cx.fillRect(floor(x),floor(y),1,5)}
 if(w=='snow'){x=m(a*W-cam.x*s*.8+sin(tick*.02+c*9)*12-tick*.4,W);y=m(b*H+tick*.7*s,H);cx.fillStyle='#fff';const z=c>.6?2:1;cx.fillRect(floor(x),floor(y),z,z)}
 if(w=='ember'||w=='fire'){if(w=='fire'&&c>.45)continue;x=m(a*W-cam.x*s*.7+sin(tick*.03+c*9)*10,W);y=m(b*H-tick*.6*s,H);cx.fillStyle=w=='fire'?((tick*.05+c*20)%3<2?'#ffe08a':'#ff9a5c'):c>.5?'#ffb02e':'#ff5a2e';cx.fillRect(floor(x),floor(y),c>.7?2:1,1)}
 if(w=='volt'&&c<.4){x=m(a*W-cam.x*s*.7,W);y=m(b*H-tick*.4*s,H);cx.fillStyle=c<.2?'#46f0e0':'#ff7ac0';cx.fillRect(floor(x),floor(y),1,3)}}}
// ----- interface -----
let HT=[],touch=matchMedia('(pointer:coarse)').matches;
function btn(x,y,w,h,f,o={}){HT.push({x,y,w,h,f});const c=o.c||'#3a2a5c';cx.fillStyle='#1a0e22';cx.fillRect(x-1,y,w+2,h+2);cx.fillRect(x,y-1,w,h+4);cx.fillStyle=sh(c,-.45);cx.fillRect(x,y,w,h+1);cx.fillStyle=c;cx.fillRect(x,y,w,h-2);cx.fillStyle=sh(c,.3);cx.fillRect(x+1,y,w-2,1);if(o.on){cx.fillStyle='#ffe45c';cx.fillRect(x-2,y-2,w+4,2);cx.fillRect(x-2,y+h+1,w+4,2);cx.fillRect(x-2,y-2,2,h+5);cx.fillRect(x+w,y-2,2,h+5)}if(o.t)T(o.t,x+w/2,y+h/2-(o.s||1)*3.5-1,{a:.5,s:o.s||1,c:o.tc||'#fff6dc'})}
const CT=()=>[['fire',W-40,H-88,25,'#d23b4e'],['j',W-92,H-40,24,'#2f8f6a'],['b',W-96,H-92,17,'#d8752a'],['r',W-38,H-34,18,'#3f6ab8'],['u',W-44,H-138,17,'#8a3ac0']];
const disc=(x,y,r,c,al)=>{cx.globalAlpha=al;cx.fillStyle=c;for(let j=-r;j<=r;j++){const w=round(sqrt(r*r-j*j));cx.fillRect(round(x-w),round(y+j),w*2,1)}cx.globalAlpha=1};
function hud(){const mh=5+SV.up[0];for(let i=0;i<mh;i++)S('cor',i<P.hp?1:0,11+i*12,12);S('cara',0,14,37);T('X'+P.lives,26,33);S('icon',P.w,52,37);T(P.am||'--',74,33,{c:P.am&&P.am<20?'#ff7a5c':'#fff6dc'});S('manga',0,106,37);T(P.bm,114,33);
 if(P.veh){T('TRATOR',8,57,{c:'#ff9a2e'});for(let i=0;i<6;i++){cx.fillStyle=i<P.veh.hp?'#ff9a2e':'#3a2a4c';cx.fillRect(50+i*8,59,6,5)}}
 const fx=80,fw=76,on=P.fury>=100||P.ft;cx.fillStyle='#1a0e22';cx.fillRect(fx-1,7,fw+2,9);cx.fillStyle='#3a2a4c';cx.fillRect(fx,8,fw,7);cx.fillStyle=on?(tick&4?'#ffe45c':'#ff4fa0'):'#b45ae0';cx.fillRect(fx,8,fw*P.fury/100,7);cx.fillStyle='rgba(255,255,255,.35)';cx.fillRect(fx,8,fw*P.fury/100,2);T('FÚRIA',fx+fw/2,8,{a:.5});
 T(String(score).padStart(6,'0'),W-34,8,{a:1});const cw=T(P.co||0,W-34,20,{a:1,c:'#ffe45c'});S('moeda',0,W-42-cw,24);
 if(combo>2)T(combo+' COMBO',W-34,33,{a:1,c:'#ff9a2e'});
 if(boss){const bw=min(220,W-200),x=(W-bw)/2,y=H-14;T(L.V.bn,W/2,y-12,{a:.5});cx.fillStyle='#1a0e22';cx.fillRect(x-2,y-2,bw+4,10);cx.fillStyle='#4a1830';cx.fillRect(x,y,bw,6);boss.sh=lerp(boss.sh??boss.mx,max(0,boss.hp),.05);cx.fillStyle='#ffd98a';cx.fillRect(x,y,bw*boss.sh/boss.mx,6);cx.fillStyle='#ff3c5c';cx.fillRect(x,y,bw*max(0,boss.hp)/boss.mx,6);cx.fillStyle='#ff9aa8';cx.fillRect(x,y,bw*max(0,boss.hp)/boss.mx,1)}
 if(goT&&tick%30<20)T('VAI! >>',W-44,80,{a:1,s:2,c:'#ffe45c',c2:'#ff9a2e'});
 btn(W-24,6,18,16,()=>{state='pause';sfx('ui')},{c:'#4a3a7c'});cx.fillStyle='#fff6dc';cx.fillRect(W-19,10,3,7);cx.fillRect(W-13,10,3,7);
 if(touch){const J=joy||{x:58,y:H-52,dx:0,dy:0};disc(J.x,J.y,34,'#fff',.13);disc(J.x,J.y,31,'#1a0e22',.2);disc(J.x+J.dx*22,J.y+J.dy*22,15,'#fff6dc',joy?.6:.32);
  for(const[k,x,y,r,c]of CT()){if(k=='u'&&(P.fury<100||P.ft))continue;const h=Object.values(tp).some(t=>t.b==k);disc(x,y,r,'#1a0e22',.4);disc(x,y-1,r-2,h?'#fff6dc':c,h?.8:.55);if(k=='fire')S('fag',1,x,y);if(k=='j'){cx.fillStyle='#fff6dc';for(let j=0;j<8;j++)cx.fillRect(x-j,y-7+j,j*2+1,1);cx.fillRect(x-3,y+1,7,6)}if(k=='b')S('manga',0,x,y);if(k=='r')S('capi','o'+(tick>>3&7),x,y+11);if(k=='u')T('FÚRIA',x,y-4,{a:.5,c:tick&8?'#ffe45c':'#fff'})}}
 if(msg){const k=min(1,(msg.m-msg.d)/8,msg.d/8),y=78;if(msg.t)T(msg.t,W/2-(1-k)*90,y,{a:.5,s:3,c:'#ffe45c',c2:'#ff7a2e'});if(msg.s)T(msg.s,W/2+(1-k)*90,y+(msg.t?28:0),{a:.5,s:msg.t?2:1})}}
const dim=a=>{cx.fillStyle=`rgba(20,8,30,${a})`;cx.fillRect(0,0,W,H)};
const go=s=>()=>{state=s;fade=16;sfx('ui');music(0)};
const TT={x:0};
function title(){const t=theme(0);TT.x+=1.3;bgd(t,TT.x);for(let i=-1;i<W/16+1;i++)cx.drawImage(t.st[(i+floor(TT.x/16)+600)%6],i*16-floor(TT.x)%16,190);
 const a=W*.3,f=tick/4;S('tuc',floor(tick/3)%4,a-46,150+sin(tick*.06)*6);S('tatu','r'+floor(tick/4)%4,a-50,196);S('mico',floor(tick/4)%6,a-84,196);S('capi','r'+floor(tick/5)%8,a,196);S('gun','1,0,'+(tick>>2&1),a+2,181-abs(sin(floor(tick/5)%8/8*TAU))*2);if(tick%8<4){S('muz',tick&1,a+29,180);glow(a+30,180,34,'#ffb02e')}for(let i=0;i<4;i++){const x=a+40+((tick*8+i*70)%280);S('b1',0,x,181)}
 S('tv','p'+floor(tick/3)%8,W*.74,196);S('liq',floor(tick/3)%8,W*.82,196);S('torr','r'+floor(tick/4)%8,W*.92,196);S('vent',floor(tick/2)%6,W*.86,122+sin(tick*.05)*8);
 {let o=-floor(TT.x*1.35)%LW;for(;o<W;o+=LW)cx.drawImage(t.fg.c,o,0)}weather('fire');
 T('CAPI FÚRIA',W/2,30+sin(tick*.04)*2,{a:.5,s:5,c:'#fff0a0',c2:'#ff7a2e'});T('REVOLTA DOS ELETROS',W/2,78,{a:.5,s:2,c:'#fff6dc'});
 btn(W/2-62,104,124,30,()=>{sel=SV.open-1;go('base')()},{t:'JOGAR',s:2,c:'#d23b4e'});btn(W/2-62,142,60,18,go('help'),{t:'CONTROLES'});btn(W/2+2,142,60,18,()=>{SV.mus=SV.mus?0:1;SV.sfx=SV.mus;setV()},{t:SV.mus?'SOM: SIM':'SOM: NÃO'});
 if(document.fullscreenEnabled&&!document.fullscreenElement)btn(W-74,6,68,16,fs,{t:'TELA CHEIA'})}
const setV=()=>{if(ac){mg.gain.value=SV.mus*.3;sg.gain.value=SV.sfx*.5}save();sfx('ui')};
const fs=()=>{document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape').catch(()=>{})).catch(()=>{})};
const AJ=[['SOZINHO','SEM AJUDANTE'],['TUCANO BICO','VOA E ATIRA NOS INIMIGOS'],['TATU BOLA','ROLA E ATROPELA'],['MICO CHICO','JOGA MANGAS E TRAZ ITENS']],UP=[['VIDA','+1 CORAÇÃO'],['DANO','+22% NOS TIROS'],['MANGAS','+1 BOMBA'],['FÚRIA','ENCHE MAIS RÁPIDO']],UC=[60,150,300];
function base(){bgd(theme(sel),tick*.4);dim(.62);T('ACAMPAMENTO',12,11,{s:2,c:'#fff0a0',c2:'#ff9a2e'});const w=T(SV.coins,W-12,13,{a:1,c:'#ffe45c'});S('moeda',floor(tick/5)%8,W-20-w,16);btn(W-96-w,8,60,16,go('title'),{t:'VOLTAR'});
 const cw=floor((W-24-16)/5);for(let i=0;i<5;i++){const x=12+i*(cw+4),lk=i>=SV.open;btn(x,34,cw,58,()=>{if(lk)sfx('err');else{sel=i;sfx('ui')}},{on:sel==i,c:'#2a1c44'});cx.save();cx.beginPath();cx.rect(x+2,36,cw-4,40);cx.clip();if(!lk){cx.translate(0,-96+0);bgd(theme(i),i*70,cw,cx,x)}cx.restore();if(lk)T('?',x+cw/2,46,{a:.5,s:3,c:'#5a4a80'});T((i+1)+'',x+5,39,{c:'#ffe45c'});T(lk?'FECHADA':SV.best[i]||'NOVA',x+cw/2,80,{a:.5,c:lk?'#8a7ab0':'#fff6dc'})}
 const V=LV[sel];T('FASE '+(sel+1)+': '+V.n,12,100,{c:'#ffe45c'});T('CHEFE: '+V.bn,W-12,100,{a:1});
 const hw=floor((W-32)/2);T('AJUDANTE: '+AJ[SV.comp][1],12,115);const aw=floor((hw-12)/4);for(let i=0;i<4;i++){const x=12+i*(aw+4);btn(x,127,aw,46,()=>{SV.comp=i;save();sfx('ui')},{on:SV.comp==i,c:'#33507a'});const m=x+aw/2;if(i==0)T('-',m,143,{a:.5,s:2});if(i==1)S('tuc',floor(tick/3)%4,m,149+sin(tick*.08)*2);if(i==2)S('tatu','r'+floor(tick/5)%4,m,160);if(i==3)S('mico',floor(tick/5)%6,m,165)}
 const ux=20+hw,uw=floor((hw-4)/2);T('MELHORIAS',ux,115);for(let i=0;i<4;i++){const n=SV.up[i],x=ux+(i%2)*(uw+4),y=127+floor(i/2)*24;btn(x,y,uw,20,()=>{if(n<3&&SV.coins>=UC[n]){SV.coins-=UC[n];SV.up[i]++;save();sfx('pow')}else sfx('err')},{c:n<3&&SV.coins>=UC[n]?'#2f7a5a':'#4a3a6c'});T(UP[i][0],x+5,y+6);for(let k=0;k<3;k++){cx.fillStyle=k<n?'#ffe45c':'#1a0e22';cx.fillRect(x+uw-44+k*6,y+6,4,6)}T(n<3?UC[n]:'MAX',x+uw-4,y+6,{a:1,c:'#ffe45c'})}
 btn(W/2-70,190,140,32,()=>{sfx('pow');start(sel)},{t:'PARTIR!',s:2,c:'#d23b4e'})}
function help(){bgd(theme(0),tick*.4);dim(.72);T('CONTROLES',W/2,14,{a:.5,s:3,c:'#fff0a0',c2:'#ff9a2e'});const R=[['ALAVANCA','A / D  OU SETAS','ANDAR E MIRAR (CIMA, DIAGONAL)'],['TIRO','J','SEGURE PARA ATIRAR'],['PULO','ESPAÇO OU K','DUAS VEZES = PULO DUPLO'],['MANGA','L','BOMBA QUE EXPLODE'],['ROLAR','SHIFT','DESVIA E ATROPELA'],['FÚRIA','F','COM A BARRA CHEIA: INVENCÍVEL'],['TRATOR','','ENTRE ENCOSTANDO; BAIXO+PULO SAI']];R.forEach((r,i)=>{const y=46+i*19;T(r[0],W/2-190,y,{c:'#ffe45c'});T(r[1],W/2-120,y,{c:'#8cf0ff'});T(r[2],W/2-20,y)});T('NO AR, ATIRE PARA BAIXO PARA FLUTUAR',W/2,182,{a:.5,c:'#ff9a5c'});btn(W/2-45,200,90,24,go('title'),{t:'VOLTAR'})}
function pause(){world();dim(.6);T('PAUSA',W/2,24,{a:.5,s:4,c:'#fff0a0',c2:'#ff9a2e'});const b=(i,t,f,c)=>btn(W/2-75,68+i*30,150,24,f,{t,c});b(0,'CONTINUAR',()=>{state='play';sfx('ui')},'#d23b4e');b(1,'MÚSICA: '+(SV.mus?'SIM':'NÃO'),()=>{SV.mus^=1;setV()});b(2,'EFEITOS: '+(SV.sfx?'SIM':'NÃO'),()=>{SV.sfx^=1;setV()});b(3,'TIRO AUTOMÁTICO: '+(SV.auto?'SIM':'NÃO'),()=>{SV.auto^=1;setV()});b(4,'SAIR DA FASE',()=>{SV.coins+=P.co||0;save();go('base')()})}
function over(){world();dim(.68);S('capi','x0',W/2,96);T('FIM DE LINHA',W/2,34,{a:.5,s:4,c:'#ff9aa8',c2:'#d23b4e'});T('PONTOS '+score,W/2,112,{a:.5});btn(W/2-80,132,160,28,()=>{sfx('pow');start(lvl,cp)},{t:cp?'DO ÚLTIMO PONTO':'TENTAR DE NOVO',c:'#d23b4e'});btn(W/2-80,170,160,24,go('base'),{t:'ACAMPAMENTO'})}
function clear(){bgd(theme(lvl),tick*.6);dim(.55);const E=state=='end';T(E?'O BRASIL ESTÁ SALVO!':'FASE COMPLETA!',W/2,18,{a:.5,s:E?3:4,c:'#fff0a0',c2:'#ff9a2e'});if(E)T('OS ELETROS VOLTARAM PARA A TOMADA. BOM DESCANSO, CAPI!',W/2,48,{a:.5});
 S('capi','w'+floor(tick/8)%6,W*.25,150);S('tuc',floor(tick/3)%4,W*.25-40,110+sin(tick*.1)*5);S('tatu','r'+floor(tick/5)%4,W*.25+34,150);S('mico',floor(tick/5)%6,W*.25-34,150);
 const s=time/60|0;[['PONTOS',score],['INIMIGOS',kills],['MOEDAS',(P.co||0)+' +30'],['TEMPO',(s/60|0)+':'+String(s%60).padStart(2,'0')]].forEach((r,i)=>{T(r[0],W*.46,74+i*18);T(r[1],W*.72,74+i*18,{a:1,c:'#ffe45c'})});T(P.rk,W*.84,78,{a:.5,s:7,c:'#ffe45c',c2:'#ff5a3c'});
 btn(W/2-75,186,150,30,()=>{sel=min(4,lvl+1);go('base')()},{t:'CONTINUAR',s:2,c:'#d23b4e'})}
// ----- entrada -----
const st=document.getElementById('s');let rot=0,scl=1,joy=null,tp={};
function size(){let w=innerWidth,h=innerHeight;touch=touch||matchMedia('(pointer:coarse)').matches;rot=touch&&h>w;if(rot)[w,h]=[h,w];W=clamp(round(H*w/h),400,540);W-=W%2;scl=min(w/W,h/H);cv.width=W;cv.height=H;const cw=W*scl,ch=H*scl;cv.style.width=cw+'px';cv.style.height=ch+'px';st.style.width=w+'px';st.style.height=h+'px';st.style.transform=rot?`translateX(${h}px) rotate(90deg)`:'';cx.imageSmoothingEnabled=false;size.ox=(w-cw)/2;size.oy=(h-ch)/2}
addEventListener('resize',size);
const pos=e=>{let x=e.clientX,y=e.clientY;if(rot)[x,y]=[y,innerWidth-x];return[(x-size.ox)/scl,(y-size.oy)/scl]};
const which=(x,y)=>{let b=null,d=1e9;for(const[k,X,Y,r]of CT()){if(k=='u'&&(!P||P.fury<100||P.ft))continue;const q=hypot(x-X,y-Y)-r;if(q<9&&q<d){d=q;b=k}}return b};
const press=k=>{if(k=='fire')return;I[k]=1};
function stick(t,x,y){let dx=x-t.x,dy=y-t.y;const d=hypot(dx,dy),R=26;if(d>R*1.5){t.x=x-dx/d*R*1.5;t.y=y-dy/d*R*1.5}const m=min(1,d/R);joy={x:t.x,y:t.y,dx:d?dx/d*m:0,dy:d?dy/d*m:0}}
cv.addEventListener('pointerdown',e=>{e.preventDefault();audio();if(e.pointerType!='mouse')touch=true;const[x,y]=pos(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}
 for(let i=HT.length;i--;){const b=HT[i];if(x>=b.x-3&&x<=b.x+b.w+3&&y>=b.y-3&&y<=b.y+b.h+3){b.f();return}}
 if(state!='play'||!touch)return;const b=which(x,y);if(b){tp[e.pointerId]={b};press(b)}else if(x<W*.5&&!joy){const t=tp[e.pointerId]={s:1,x,y};stick(t,x,y)}});
cv.addEventListener('pointermove',e=>{const t=tp[e.pointerId];if(!t)return;const[x,y]=pos(e);if(t.s)stick(t,x,y);else{const b=which(x,y);if(b&&b!=t.b){t.b=b;press(b)}}});
const upE=e=>{const t=tp[e.pointerId];if(t&&t.s)joy=null;delete tp[e.pointerId]};for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,upE);
for(const n of['touchstart','touchmove','contextmenu','gesturestart'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
const K={};addEventListener('keydown',e=>{audio();if(/^(Arrow|Space)/.test(e.code))e.preventDefault();if(e.repeat)return;K[e.code]=1;const m={Space:'j',KeyK:'j',KeyL:'b',ShiftLeft:'r',ShiftRight:'r',KeyF:'u'}[e.code];if(m)I[m]=1;if(e.code=='Escape'||e.code=='KeyP')state=state=='play'?'pause':state=='pause'?'play':state;if(e.code=='Enter'){if(state=='title')go('base')(),sel=SV.open-1;else if(state=='base')start(sel);else if(state=='over')start(lvl,cp);else if(state=='clear'||state=='end')sel=min(4,lvl+1),go('base')()}});
addEventListener('keyup',e=>K[e.code]=0);
const stopAll=()=>{for(const k in K)K[k]=0;tp={};joy=null;if(state=='play')state='pause';save()};addEventListener('blur',()=>{for(const k in K)K[k]=0});document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAll();ac?.suspend()}else ac?.resume()});
function input(){const a=k=>+(K[k]||0),h=k=>Object.values(tp).some(t=>t.b==k);I.x=joy?joy.dx:max(a('KeyD'),a('ArrowRight'))-max(a('KeyA'),a('ArrowLeft'));I.y=joy?joy.dy:max(a('KeyS'),a('ArrowDown'))-max(a('KeyW'),a('ArrowUp'));I.fire=a('KeyJ')||h('fire');I.jh=a('Space')||a('KeyK')||h('j')}
const SCR={title,base,help,pause,over,clear,end:clear};
function draw(){HT=[];cx.imageSmoothingEnabled=false;if(state=='play'){world();hud()}else SCR[state]();if(fade){cx.fillStyle='#140a1e';const n=fade/30;for(let x=0;x<W;x+=16)for(let y=0;y<H;y+=16){const s=clamp(n*2.2-x/W,0,1)*16;if(s>0)cx.fillRect(x+8-s/2,y+8-s/2,s,s)}}}
let last=0,acc=0;function step1(){input();if(state=='play')upd();else{tick++;if(fade)fade--;I.j=I.b=I.r=I.u=0}}
function loop(t){const d=min(80,t-last);last=t;acc+=d;let n=0;while(acc>=16.6&&n++<5){acc-=16.6667;step1()}if(acc<0)acc=0;seq();draw();requestAnimationFrame(loop)}
size();theme(0);music(0);
// pre-carrega os quadros mais pesados aos poucos, para nao travar na hora da acao
const WARM=[];for(const n of['bo0','bo1','bo2'])for(let f=0;f<13;f++)WARM.push([n,f]);for(let i=0;i<8;i++)WARM.push(['capi','r'+i],['capi','o'+i],['tv','r'+i],['torr','r'+i],['liq',i],['gela','r'+i]);for(let i=0;i<6;i++)WARM.push(['capi','i'+i],['fumo',i],['chama',i],['vent',i]);
(function warm(){for(let i=0;i<2&&WARM.length;i++){const[n,f]=WARM.shift();if(!SC.has(n+'|'+f))SC.set(n+'|'+f,bake(n,f))}if(WARM.length)setTimeout(warm,12)})();
if(location.hash!='#teste')requestAnimationFrame(loop);
window.CAPI={start,step1,draw,get s(){return{state,P,EN,cam,L,boss,arena,W,PT:PT.length}},set(k,v){eval(k+'=v')},I,K,SV};
