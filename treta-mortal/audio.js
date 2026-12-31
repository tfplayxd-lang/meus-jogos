'use strict';
// ───────── Som sintetizado: impactos, poderes, tambores e locutor ─────────
const S={on:true,ac:null};
S.init=()=>{if(S.ac){if(S.ac.state==='suspended')S.ac.resume();return}try{const a=S.ac=new(window.AudioContext||window.webkitAudioContext)();S.out=a.createDynamicsCompressor();S.g=a.createGain();S.g.gain.value=.8;S.out.connect(S.g);S.g.connect(a.destination);S.mus=a.createGain();S.mus.gain.value=.34;S.mus.connect(S.out);
  const n=S.nb=a.createBuffer(1,a.sampleRate,a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;a.resume()}catch(e){S.ac=null}};
S.noise=(dur,f0,f1,v,type='bandpass',q=1,at=0,out)=>{if(!S.ac||!S.on)return;const a=S.ac,t=a.currentTime+at,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=S.nb;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(out||S.out);s.start(t,Math.random()*.8);s.stop(t+dur)};
S.tone=(dur,f0,f1,v,type='sine',at=0,out)=>{if(!S.ac||!S.on)return;const a=S.ac,t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(out||S.out);o.start(t);o.stop(t+dur)};
const SFX={
 whoosh:()=>S.noise(.16,500,1600,.16,'bandpass',1.4),hit:()=>{S.tone(.12,190,60,.7);S.noise(.09,1900,500,.5,'lowpass')},heavy:()=>{S.tone(.32,150,34,1);S.noise(.2,2600,240,.8,'lowpass');S.noise(.07,4200,1800,.35,'highpass')},
 block:()=>{S.noise(.07,1400,700,.35);S.tone(.08,320,180,.25,'triangle')},wood:()=>{for(let i=0;i<5;i++)S.noise(.07,rnd(700,2100),300,.5,'bandpass',3,i*.028)},glass:()=>{for(let i=0;i<7;i++)S.tone(.16,rnd(2200,6200),rnd(1800,4200),.1,'triangle',i*.024);S.noise(.2,5200,2400,.25,'highpass')},
 metal:()=>{for(const f of[310,527,811,1290])S.tone(.6,f,f*.98,.13,'square');S.noise(.1,3200,900,.4)},stone:()=>{S.tone(.5,95,26,1);S.noise(.6,900,90,.9,'lowpass');for(let i=0;i<6;i++)S.noise(.09,rnd(300,900),160,.35,'lowpass',1,.1+i*.06)},
 boom:()=>{S.tone(.95,120,20,1.2);S.noise(1,1500,50,1.1,'lowpass')},fire:()=>{S.noise(.55,300,1300,.45,'bandpass',.7);S.tone(.4,90,50,.4)},elec:()=>{for(let i=0;i<7;i++)S.tone(.05,rnd(90,1900),rnd(60,900),.13,'sawtooth',i*.03);S.noise(.3,4200,2200,.22,'highpass')},
 slash:()=>{S.noise(.2,6500,1400,.36,'bandpass',2.5);S.tone(.18,2300,700,.1,'sawtooth')},wind:()=>S.noise(.5,350,1500,.35,'bandpass',2),crack:()=>{for(let i=0;i<5;i++)S.noise(.035,rnd(1300,2800),600,.9,'bandpass',4,i*.05);S.tone(.7,60,24,1)},
 land:()=>{S.tone(.13,100,42,.5);S.noise(.12,500,130,.35,'lowpass')},ui:()=>S.tone(.08,420,640,.16,'triangle'),ready:()=>{S.tone(.5,220,880,.16,'sawtooth');S.tone(.5,330,1320,.1,'square')},gong:()=>{for(const f of[92,147,219,331,460])S.tone(2.4,f,f*.985,.2)},grab:()=>{S.noise(.1,800,300,.35,'lowpass');S.tone(.1,140,90,.3)}
};
const sfx=n=>{if(S.ac&&S.on)SFX[n]()};
let vo=null;S.say=t=>{try{if(!S.on||!window.speechSynthesis)return;const v=speechSynthesis.getVoices();vo=vo||v.find(q=>/pt.BR/i.test(q.lang))||v.find(q=>/^pt/i.test(q.lang));if(!vo)return;const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';u.voice=vo;u.pitch=.1;u.rate=.85;u.volume=1;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}};
S.beat=0;S.next=0;S.mode='menu';
const SCALE={temple:[0,1,5,7,8],alley:[0,3,5,6,10],favela:[0,2,3,7,10],menu:[0,1,5,7,8]};
S.tick=()=>{if(!S.ac||!S.on||!S.music&&S.music!==undefined)return;const a=S.ac;if(S.next<a.currentTime)S.next=a.currentTime+.05;
  const bpm=S.mode==='menu'?84:S.mode==='favela'?130:S.mode==='alley'?118:108,st=60/bpm/4;while(S.next<a.currentTime+.18){const at=S.next-a.currentTime,b=S.beat%16,bar=S.beat>>4,m=S.mus,k=SCALE[S.mode]||SCALE.menu,rt=S.mode==='alley'?41:36.7;
   const funk=S.mode==='favela';const kick=funk?[0,3,6,10,12]:S.mode==='menu'?[0,8]:[0,6,8,11],sn=funk?[4,7,12,14]:[4,12];
   if(kick.includes(b))S.tone(.28,130,38,1.1,'sine',at,m);if(sn.includes(b)&&S.mode!=='menu')S.noise(.13,funk?1500:1900,700,.55,'bandpass',.8,at,m);if(S.mode==='temple'&&(b===14||b===15||b===3))S.tone(.2,210,120,.6,'sine',at,m);
   if(S.mode!=='menu'&&b%2===0)S.noise(.03,8000,7000,.14,'highpass',1,at,m);
   if(b%4===0||(b%4===3&&S.mode!=='menu')){const f=rt*Math.pow(2,k[(bar*3+(b>>2))%k.length*(bar%2)]/12);S.tone(.24,f*2,f*2,.42,'sawtooth',at,m)}
   if(bar%4>1&&b%2===0){const f=rt*8*Math.pow(2,k[(S.beat*7+bar*5>>1)%k.length]/12);S.tone(.2,f,f,.1,S.mode==='alley'?'square':'triangle',at,m)}
   S.beat++;S.next+=st}};
