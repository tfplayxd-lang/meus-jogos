// ===== NUCLEO: tela, assador de sprites, fonte, som =====
const {sin,cos,abs,min,max,floor,random,hypot,atan2,PI,sign,round,sqrt}=Math,TAU=PI*2;
const H=240;let W=426;
const cv=document.getElementById('c'),cx=cv.getContext('2d',{alpha:false});
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rr=(a,b)=>a+random()*(b-a),pick=a=>a[floor(random()*a.length)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function seed(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rgbM={};function rgb(h){return rgbM[h]||(rgbM[h]=[1,3,5].map(i=>parseInt(h.substr(i,2),16)))}
const hex=a=>'#'+a.map(v=>round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
const shM={};function sh(h,k){const q=h+k;if(shM[q])return shM[q];const c=rgb(h),t=k>0?[255,244,214]:[28,12,44];k=abs(k);return shM[q]=hex(c.map((v,i)=>v+(t[i]-v)*k))}

// --- assador: desenha em vetor e converte em pixel art com contorno ---
const bk=document.createElement('canvas');bk.width=bk.height=260;const bg=bk.getContext('2d',{willReadFrequently:true});
let used=new Set();
const G={
 c(c){used.add(c);bg.fillStyle=c;bg.strokeStyle=c},
 r(x,y,w,h,c){this.c(c);bg.fillRect(x,y,w,h)},
 e(x,y,a,b,c,rot=0){this.c(c);bg.beginPath();bg.ellipse(x,y,max(a,.1),max(b,.1),rot,0,TAU);bg.fill()},
 p(p,c){this.c(c);bg.beginPath();for(let i=0;i<p.length;i+=2)bg.lineTo(p[i],p[i+1]);bg.closePath();bg.fill()},
 l(x,y,X,Y,w,c){this.c(c);bg.lineWidth=w;bg.lineCap='round';bg.beginPath();bg.moveTo(x,y);bg.lineTo(X,Y);bg.stroke()},
 ar(x,y,r,a,b,w,c){this.c(c);bg.lineWidth=w;bg.lineCap='butt';bg.beginPath();bg.arc(x,y,r,a,b);bg.stroke()},
 rb(x,y,w,h,q,c){this.c(c);bg.beginPath();bg.roundRect(x,y,w,h,q);bg.fill()},
 // volumes
 ball(x,y,a,b,c,rot=0){this.e(x,y,a,b,sh(c,-.38),rot);this.e(x-a*.08,y-b*.12,a*.88,b*.84,c,rot);this.e(x-a*.25,y-b*.42,a*.45,b*.3,sh(c,.3),rot)},
 box(x,y,w,h,c,q=2){this.rb(x,y,w,h,q,sh(c,-.4));this.rb(x,y,w-max(2,w*.14),h-max(2,h*.1),q,c);this.rb(x+1,y+1,w-max(4,w*.2),max(1.5,h*.12),1,sh(c,.35))},
 limb(x,y,X,Y,w,c){this.l(x,y,X,Y,w,sh(c,-.35));this.l(x-.5,y-.7,X-.5,Y-.7,max(1,w-2),c)},
 at(x,y,rot,f,s=1,s2=s){bg.save();bg.translate(x,y);bg.rotate(rot);bg.scale(s,s2);f();bg.restore()}
};
const DF={},SC=new Map();
function DEF(n,w,h,ox,oy,fn,ol=1){DF[n]={w,h,ox,oy,fn,ol}}
function bake(n,f){
 const d=DF[n],w=d.w,h=d.h;bg.setTransform(1,0,0,1,0,0);bg.clearRect(0,0,w,h);used=new Set();bg.translate(d.ox,d.oy);d.fn(f);bg.setTransform(1,0,0,1,0,0);
 const im=bg.getImageData(0,0,w,h),p=im.data,pal=[...used].map(rgb),m=new Map(),out=new ImageData(w,h),q=out.data,A=new Uint8Array(w*h);
 for(let i=0,j=0;i<p.length;i+=4,j++){if(p[i+3]<118)continue;A[j]=1;const k=p[i]>>2<<12|p[i+1]>>2<<6|p[i+2]>>2;let c=m.get(k);if(!c){let bd=1e9;for(const o of pal){const D=(o[0]-p[i])**2+(o[1]-p[i+1])**2+(o[2]-p[i+2])**2;if(D<bd){bd=D;c=o}}m.set(k,c)}q[i]=c[0];q[i+1]=c[1];q[i+2]=c[2];q[i+3]=255}
 if(d.ol)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const j=y*w+x;if(!A[j]&&((x&&A[j-1])||(x<w-1&&A[j+1])||(y&&A[j-w])||(y<h-1&&A[j+w]))){q[j*4]=26;q[j*4+1]=14;q[j*4+2]=34;q[j*4+3]=255}}
 const a=document.createElement('canvas');a.width=w;a.height=h;a.getContext('2d').putImageData(out,0,0);
 for(let i=0;i<q.length;i+=4)if(q[i+3]){q[i]=255;q[i+1]=250;q[i+2]=235}
 const b=document.createElement('canvas');b.width=w;b.height=h;b.getContext('2d').putImageData(out,0,0);return{a,b}
}
function S(n,f,x,y,flip,fl,g=cx){
 const k=n+'|'+f;let s=SC.get(k);if(!s)SC.set(k,s=bake(n,f));const d=DF[n],c=fl?s.b:s.a;x=round(x);y=round(y);
 if(flip){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(c,-d.ox,y-d.oy);g.restore()}else g.drawImage(c,x-d.ox,y-d.oy)
}
function SR(n,f,x,y,rot,fl){cx.save();cx.translate(round(x),round(y));cx.rotate(round(rot/(PI/8))*(PI/8));S(n,f,0,0,0,fl);cx.restore()}

// --- fonte 5x7 ---
const FT={};`0:3E5149453E 1:00427F4000 2:4261514946 3:2141454B31 4:1814127F10 5:2745454539 6:3C4A494930 7:0171090503 8:3649494936 9:064949291E A:7E1111117E B:7F49494936 C:3E41414122 D:7F4141221C E:7F49494941 F:7F09090901 G:3E4149497A H:7F0808087F I:00417F4100 J:2040413F01 K:7F08142241 L:7F40404040 M:7F020C027F N:7F0408107F O:3E4141413E P:7F09090906 Q:3E4151215E R:7F09192946 S:4649494931 T:01017F0101 U:3F4040403F V:1F2040201F W:3F4038403F X:6314081463 Y:0708700807 Z:6151494543 .:0060600000 ,:0050300000 !:00005F0000 ?:0201510906 -:0808080808 +:08083E0808 /:2010080402 %:2313086462 (:001C224100 ):0041221C00 ':0000050300 >:0041221408 <:0814224100 *:14083E0814 =:1414141414`.split(' ').forEach(s=>{const a=s.slice(2).match(/../g).map(v=>parseInt(v,16));while(a.length>1&&!a[0])a.shift();while(a.length>1&&!a[a.length-1])a.pop();FT[s[0]]=a});FT[':']=[0x36,0x36];
const AC={'\u0303':[[0,1],[1,0],[2,1],[3,1],[4,0]],'\u0301':[[2,1],[3,0]],'\u0300':[[1,0],[2,1]],'\u0302':[[1,1],[2,0],[3,1]],'\u0327':[[2,10],[1,11]]};
const TC=new Map();
function T(str,x,y,o={}){
 str=String(str).toUpperCase();const {c='#fff6dc',c2=c,s=1,a=0,o:ol='#1a0e22',g=cx}=o,k=str+c+c2+s+ol;let t=TC.get(k);
 if(!t){const n=str.normalize('NFD');let w=2,L=[];for(const h of n){if(AC[h]){L.push([h,L.lx]);continue}const q=FT[h];L.lx=w;L.push([h,w]);w+=(q?q.length:2)+1}
  t=document.createElement('canvas');t.width=w*s+2;t.height=14*s+2;const z=t.getContext('2d'),P=[];
  for(const[h,X]of L){if(AC[h])AC[h].forEach(([i,j])=>P.push([X+i,j]));else if(FT[h])FT[h].forEach((v,i)=>{for(let j=0;j<7;j++)if(v>>j&1)P.push([X+i,j+3])})}
  if(ol){z.fillStyle=ol;for(const[i,j]of P)z.fillRect(i*s-1,j*s-1+1,s+2,s+2+(s>1?s-1:0))}
  for(const[i,j]of P){z.fillStyle=j<6?c:c2;z.fillRect(i*s,j*s+1,s,s)}
  if(TC.size>500)TC.clear();TC.set(k,t)}
 g.drawImage(t,round(x-t.width*a),round(y-3*s));return t.width
}
// --- brilhos ---
const GL={};function glow(x,y,r,c,al=1){r=round(r);if(r<2)return;const k=c+r;let g=GL[k];if(!g){g=GL[k]=document.createElement('canvas');g.width=g.height=r*2;const z=g.getContext('2d'),[a,b,d]=rgb(c);for(let i=4;i>0;i--){z.fillStyle=`rgba(${a},${b},${d},${.11})`;z.beginPath();z.arc(r,r,r*i/4,0,TAU);z.fill()}}
 cx.globalCompositeOperation='lighter';cx.globalAlpha=al;cx.drawImage(g,round(x-r),round(y-r));cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}

// --- progresso ---
const SV0={coins:0,up:[0,0,0,0],best:[0,0,0,0,0],open:1,comp:0,mus:1,sfx:1,auto:0};let SV={...SV0};
try{SV={...SV0,...JSON.parse(localStorage.getItem('capifuria')||'{}')}}catch(e){}
function save(){try{localStorage.setItem('capifuria',JSON.stringify(SV))}catch(e){}}

// --- som ---
let ac,mg,sg,nb;
function audio(){if(ac){if(ac.state!='running')ac.resume();return}
 try{ac=new(window.AudioContext||window.webkitAudioContext)();const cp=ac.createDynamicsCompressor();cp.connect(ac.destination);mg=ac.createGain();mg.gain.value=SV.mus*.3;mg.connect(cp);sg=ac.createGain();sg.gain.value=SV.sfx*.5;sg.connect(cp);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1;nextN=ac.currentTime+.1}catch(e){ac=null}}
function tone(t,ty,f,F,d,v,out){const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(F!=f)o.frequency.exponentialRampToValueAtTime(max(20,F),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d)}
function noise(t,ft,f,F,d,v,out){const o=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();o.buffer=nb;q.type=ft;q.frequency.setValueAtTime(f,t);q.frequency.exponentialRampToValueAtTime(max(30,F),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q).connect(g).connect(out);o.start(t,random()*.5);o.stop(t+d)}
const lastS={};
const FX={
 pis:t=>{noise(t,'bandpass',2600,700,.09,.7,sg);tone(t,'square',520,120,.07,.25,sg)},
 met:t=>{noise(t,'bandpass',1900,500,.07,.8,sg);tone(t,'square',340,80,.05,.25,sg)},
 esc:t=>{noise(t,'lowpass',3800,220,.26,1.1,sg);tone(t,'sine',190,45,.2,.7,sg)},
 fog:t=>{noise(t,'bandpass',500,2600,.35,.6,sg)},rai:t=>{tone(t,'sawtooth',900+random()*900,160,.08,.2,sg);noise(t,'highpass',4000,2500,.05,.2,sg)},
 cha:t=>noise(t,'lowpass',900,300,.14,.45,sg),
 boom:t=>{noise(t,'lowpass',1500,60,.5,1.3,sg);tone(t,'sine',130,30,.4,1,sg)},big:t=>{noise(t,'lowpass',2400,40,1.1,1.7,sg);tone(t,'sine',95,24,.9,1.3,sg)},
 hit:t=>{noise(t,'bandpass',3200,1500,.04,.35,sg)},clk:t=>{tone(t,'triangle',2100,1500,.06,.25,sg)},
 jmp:t=>tone(t,'square',210,460,.11,.16,sg),dbl:t=>{tone(t,'square',320,760,.13,.16,sg);noise(t,'bandpass',900,2400,.14,.25,sg)},rol:t=>noise(t,'bandpass',500,1500,.18,.35,sg),
 dor:t=>{tone(t,'sawtooth',420,110,.24,.35,sg)},moe:t=>{tone(t,'square',1050,1050,.05,.13,sg);tone(t+.05,'square',1580,1580,.12,.13,sg)},
 pow:t=>[440,554,659,880].forEach((f,i)=>tone(t+i*.05,'square',f,f,.11,.17,sg)),
 ui:t=>tone(t,'square',660,880,.05,.14,sg),err:t=>tone(t,'square',160,120,.14,.18,sg),
 fur:t=>{[220,277,330,440,554,660].forEach((f,i)=>tone(t+i*.04,'sawtooth',f,f*1.02,.3,.14,sg));noise(t,'bandpass',300,4000,.6,.5,sg)},
 ale:t=>[0,.22,.44].forEach(k=>tone(t+k,'sawtooth',560,410,.18,.22,sg)),win:t=>[523,659,784,1046,784,1046].forEach((f,i)=>tone(t+i*.12,'square',f,f,.2,.18,sg)),
 bip:t=>tone(t,'square',980,980,.05,.12,sg)
};
function sfx(n,gap=.03){if(!ac||!SV.sfx||ac.state!='running')return;const t=ac.currentTime;if(t-(lastS[n]||-1)<gap)return;lastS[n]=t;FX[n](t)}
// musica original gerada por sequenciador (levada de baiao + rock)
const TR=[
 {bpm:104,r:45,ch:[0,5,3,4],m:'0.24.42.5.420.2.',m2:'4.57.75.4.2.0...',w:'triangle',sc:[0,2,4,5,7,9,10]},
 {bpm:138,r:45,ch:[0,3,0,4],m:'0.02.4.54.2.0.2.',m2:'7.75.4.24.5.4.2.',w:'square',sc:[0,2,4,6,7,9,10]},
 {bpm:128,r:40,ch:[0,5,6,4],m:'0..3.2.0..5.4.2.',m2:'7..6.4.3..2.0.2.',w:'square',sc:[0,2,3,5,7,8,10]},
 {bpm:146,r:47,ch:[0,4,5,3],m:'4.2.0.2.4.4.7...',m2:'9.7.4.5.7.4.2...',w:'triangle',sc:[0,2,4,5,7,9,11]},
 {bpm:150,r:38,ch:[0,0,1,6],m:'0.0.3.0.5.0.4.3.',m2:'7.7.5.4.3.4.1.0.',w:'sawtooth',sc:[0,1,3,5,7,8,10]},
 {bpm:158,r:42,ch:[0,5,3,4],m:'0.7.4.7.0.6.4.3.',m2:'7.9.7.6.4.3.2.4.',w:'square',sc:[0,2,3,5,7,8,11]},
 {bpm:172,r:40,ch:[0,1,0,6],m:'0.0040.60.0050.4',m2:'7.7.8.7.5.4.3.1.',w:'sawtooth',sc:[0,1,3,5,7,8,10]}];
let trk=-1,step=0,nextN=0;
function music(n){if(trk!=n){trk=n;step=0;if(ac)nextN=ac.currentTime+.06}}
function seq(){if(!ac||trk<0||!SV.mus||ac.state!='running')return;if(nextN<ac.currentTime-.3)nextN=ac.currentTime;
 while(nextN<ac.currentTime+.14){const k=TR[trk],s=step%16,bar=floor(step/16),d=60/k.bpm/4,t=nextN+(s%2?d*.12:0),root=k.ch[bar%4],nt=(g,oc)=>440*2**((k.r+k.sc[((g%7)+7)%7]+12*floor(g/7)+12*oc-69)/12);
  if([0,3,8,11].includes(s))tone(t,'sine',130,42,.17,s%8?.6:1,mg);
  if(s==4||s==12||(s==15&&bar%4==3))noise(t,'highpass',1500,900,.12,.5,mg);
  noise(t,'highpass',7500,7000,s%4==2?.09:.03,.16,mg);
  if([0,3,6,8,11,14].includes(s))tone(t,'sawtooth',nt(root,-1),nt(root,-1),d*1.8,.3,mg);
  if(s%4==2)[0,2,4].forEach(i=>tone(t,'square',nt(root+i,1),nt(root+i,1),d*1.1,.055,mg));
  const M=(bar%8<4||bar%16>11?k.m:k.m2)[s];if(M&&M!='.'&&bar%16>1)tone(t,k.w,nt(root+ +M,2),nt(root+ +M,2),d*2.2,k.w=='triangle'?.3:.13,mg);
  step++;nextN+=d}}
