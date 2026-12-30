// ===== TEMPO QUE MUDA AOS POUCOS: gente que corre da chuva, abre e fecha o guarda-chuva =====
const GCH7=[0x1c1c22,0x1c1c22,0xd8352a,0x2f6fb0,0x3a9a5a,0xf2c21a,0xe86ab0,0x7a4ac0];let tvD=20;
function tempoU(dt){const r=WX.r;
 // trovao de longe, sem clarao, enquanto o ceu fecha
 if((tvD-=dt)<0){tvD=rr(22,46);if(WX.c>.35&&WX.k!=4&&r<.5&&(WX.k==2||WX.k==3||random()<.35)&&!IN){const a=rr(0,TAU);sfx('trov',P.x+cos(a)*70,P.z+sin(a)*70,.1)}}
 for(const p of PEDS){if(p.gca>0||p.gc7==1){const ab=p.gc7==1&&p.gon<T&&p.st!='down'&&!p.lie&&p.st!='flee'&&!p.inn?1:0;p.gca=clamp((p.gca||0)+(ab?dt*2.6:-dt*2),0,1)}}
 if(tick%6)return;
 for(const p of PEDS){if(r<.05&&p.gc7===undefined){p.sec7=1;continue}
  if(r>.07&&p.gc7===undefined){if(!civil(p)||p.lug||p.menor&&p.st!='walk'||p.bic||p.cao_||p.placa||p.viola||p.inn||!['walk','parado','idle'].includes(p.st)){if(p.sec7&&p.st!='walk')continue;if(!civil(p)||p.bic){p.gc7=0;continue}continue}
   // quem ja estava na rua quase sempre foi pego de surpresa; quem chega depois ja vem prevenido
   const sec=p.sec7,h=hs(p.id,SV.day,41);p.gc7=h<(sec?.3:.82)?1:2;p.gon=T+(sec?rr(.6,5):0);p.gco=GCH7[p.id%GCH7.length];if(p.gc7==2)p.ch7=T+rr(0,sec?4:.5);if(sec&&random()<.3&&hypot(p.x-P.x,p.z-P.z)<32)later(rr(.4,3),()=>!p.del&&p.st!='down'&&fala(p,pick(p.gc7==1?['Ainda bem que eu trouxe.','Sabia que ia chover.','Abre, guarda-chuva teimoso!']:['Começou a pingar!','Minha roupa no varal!','Corre que vai molhar!','E eu sem guarda-chuva!','Minha chapinha!']),2))}
  if(p.gc7==2&&r>.09&&T>p.ch7&&!p.abr7&&p.st=='walk'&&!p.cr){p.abr7=1;const q=random();if(q<.5){const e=porta1(p,24);if(e){if(q<.2){p.st='entra';p.pt=e;p.sk=0}else{p.st='marq7';p.pt=e;p.t=rr(50,140);p.gc7=2}}}}
  // parou de chover: cada um percebe na sua hora
  if(r<.05&&p.gc7){if(!p.fe7)p.fe7=T+rr(1,9);else if(T>p.fe7){if(p.gc7==1&&random()<.16&&hypot(p.x-P.x,p.z-P.z)<30)fala(p,pick(['Parou. Graças a Deus.','Olha, abriu o sol!','Já posso fechar isso aqui.']),2);p.gc7=undefined;p.fe7=0;p.abr7=0;p.sec7=1}}else p.fe7=0}}
// espera a chuva passar encostado na porta
XS.marq7=(p,dt)=>{p.sk=(p.sk||0)+dt;const d=hypot(p.pt[0]-p.x,p.pt[1]-p.z);if(d>.9&&p.sk<9){p.ps=undefined;go(p,p.pt[0],p.pt[1],5.4,dt);return}if(WX.r<.06||p.t<0||d>3){p.st='walk';p.ps=undefined;p.c=null;p.cr=null;return}p.v=0;if(p.am7===undefined){const c=nearE(p.x,p.z);p.am7=c?atan2(c.pz-p.z,c.px-p.x):p.a}p.a+=angd(p.a,p.am7+sin(T*.4+p.id)*.4)*min(1,dt*4);p.ps=[15,4,14,undefined][p.id%4];if(random()<dt*.012)fala(p,pick(['Será que passa logo?','Só um chuvisco, diziam.','Vou esperar mais cinco minutos.']),2.2)};
const poseCh=p=>p.gca>.4?34:p.gc7==2&&WX.r>.09&&T>p.ch7&&p.st=='walk'&&(p.v||0)>2.5&&p.id%3?35:0;
function tempoV(ok){for(const p of PEDS)if(p.gca>.02&&!p.del&&ok(p.x,p.z)){const s=p.gca,C=cos(p.a),S=sin(p.a),k=p.sc||1,v=min(1,(p.v||0)/6);put('gchuv',p.x+C*.26*k-S*-.16,(1.02+.14*sin(p.ph*2)*v)*k+(p.yy||0),p.z+S*.26*k+C*-.16,p.a,sin(T*1.3+p.id)*.05,-.1-.16*v,0,k,p.gco);put('gcupu',p.x+C*(.26+.1)*k-S*-.16,(2.02-.5*(1-s)+.14*sin(p.ph*2)*v)*k+(p.yy||0),p.z+S*(.26+.1)*k+C*-.16,p.a+p.id,sin(T*1.3+p.id)*.05,-.08-.12*v,0,k*(.16+.84*s),p.gco)}}
{const E=(n,B)=>{MESH[n]=instVAO(B.end())};let B=new MB(100);B.cyl(0,0,0,.018,1.08,0x3a3f44,30,5);B.box(0,-.06,0,.03,.1,.03,0x5a3a24,19);E('gchuv',B);
 B=new MB(900);const N=8,M_=4,R=.78,P7=(g,k)=>{const u=k/M_,a=g/N*TAU,m=g%1?1:1;return[cos(a)*R*sin(u*1.35)/sin(1.35)*m,.26*(cos(u*1.35)-cos(1.35))/(1-cos(1.35))-(g%1?0:.03*u*u),sin(a)*R*sin(u*1.35)/sin(1.35)*m]};for(let g=0;g<N*2;g++)for(let k=0;k<M_;k++){const a=(g+.5)/(N*2)*TAU,q=[P7(g/2,k),P7((g+1)/2,k),P7((g+1)/2,k+1),P7(g/2,k+1)];B.q4(...q,0,32,null,0,[cos(a)*k/M_*.8,1,sin(a)*k/M_*.8])}B.cyl(0,.26,0,.015,.1,0x9aa0a6,30,5);E('gcupu',B)}
