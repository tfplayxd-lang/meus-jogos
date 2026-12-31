// ===== IMAGEM: a cena vai para uma tela interna e recebe sombra de contato, brilho das luzes, nitidez e cor de cinema =====
// SV.gf: 2 alto (tudo), 1 medio (sem sombra de contato), 0 baixo (desenha direto na tela)
const POS9={w:0,h:0,ok:1};const TELA9=`#version 300 es
precision highp float;layout(location=0)in vec2 p;out vec2 U;void main(){U=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
function posMonta(W,H){const g=gl,Q=POS9;const tx=(w,h,f,l)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,f,w,h);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,l],[g.TEXTURE_MAG_FILTER,l],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);return t},fb=(c,d)=>{const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);if(c)g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,c,0);if(d)g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,d,0);return f};
 if(Q.w){for(const t of Q.tx)g.deleteTexture(t);for(const f of Q.fb)g.deleteFramebuffer(f);for(const r of Q.rb)g.deleteRenderbuffer(r)}
 if(!Q.pA){Q.pA=prog(TELA9,`#version 300 es
precision highp float;in vec2 U;out vec4 o;uniform highp sampler2D D;uniform vec2 PX;uniform vec4 NF;
float z(vec2 u){float d=textureLod(D,u,0.).r*2.-1.;return NF.x/(NF.y-d*NF.z);}
void main(){float c=z(U);if(c>NF.w*.8){o=vec4(1.);return;}float dx=z(U+vec2(PX.x,0.))-c,dx2=c-z(U-vec2(PX.x,0.)),dy=z(U+vec2(0.,PX.y))-c,dy2=c-z(U-vec2(0.,PX.y));vec2 sl=vec2(abs(dx)<abs(dx2)?dx:dx2,abs(dy)<abs(dy2)?dy:dy2)/PX;
 float a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.2832,oc=0.,wt=0.;for(int k=0;k<10;k++){float fk=float(k),r=(fk+.7)/10.,t=a+fk*2.4;vec2 v=vec2(cos(t),sin(t))*r;vec2 off=v*vec2(PX.x/PX.y,1.)*min(.075,1.75/(c*.42));float s=z(U+off),e=c+dot(sl,off)-s;float w=1.-smoothstep(1.4,3.2,e);oc+=smoothstep(.05,.55,e)*w*(1.-r*.35);wt+=1.;}
 o=vec4(1.-oc/wt*1.45);}`);
 Q.pB=prog(TELA9,`#version 300 es
precision highp float;in vec2 U;out vec4 o;uniform sampler2D S;uniform vec2 PX;uniform float B;void main(){vec3 c=vec3(0.);for(int k=0;k<4;k++){vec2 d=vec2(k&1,k>>1)*2.-1.;vec3 s=texture(S,U+d*PX).rgb;if(B>0.){float l=max(s.r,max(s.g,s.b));s*=smoothstep(B,1.02,l);}c+=s;}c+=B>0.?vec3(0.):texture(S,U).rgb*2.;o=vec4(c/(B>0.?4.:6.),1.);}`);
 Q.pF=prog(TELA9,`#version 300 es
precision highp float;in vec2 U;out vec4 o;uniform sampler2D S,A,B1,B2,B3;uniform vec2 PX;uniform vec4 G;uniform float T;
void main(){vec3 c=texture(S,U).rgb;vec3 n=texture(S,U+vec2(PX.x,0.)).rgb+texture(S,U-vec2(PX.x,0.)).rgb+texture(S,U+vec2(0.,PX.y)).rgb+texture(S,U-vec2(0.,PX.y)).rgb;c=clamp(c+(c-n*.25)*.32,0.,1.);
 if(G.x>0.){vec2 q=PX*1.6;float a=(texture(A,U+q*vec2(1.,.4)).r+texture(A,U+q*vec2(-.4,1.)).r+texture(A,U+q*vec2(-1.,-.4)).r+texture(A,U+q*vec2(.4,-1.)).r)*.25;float l=max(c.r,max(c.g,c.b));c*=mix(vec3(1.),mix(vec3(.10,.11,.20),vec3(1.),a),G.x*(1.-smoothstep(.75,1.,l)*.6));}
 vec3 b=texture(B1,U).rgb*.5+texture(B2,U).rgb*.55+texture(B3,U).rgb*.6;b*=G.y;c=1.-(1.-c)*(1.-clamp(b,0.,1.));
 float l=dot(c,vec3(.3,.59,.11));c=mix(c,c*vec3(.90,.97,1.10),(1.-smoothstep(.0,.45,l))*.55);c=mix(c,c*vec3(1.045,1.005,.93),smoothstep(.45,.95,l)*.7*(1.-G.z));c=mix(vec3(l),c,1.05);c=mix(c,c*c*(3.-2.*c),.30);
 vec2 v=U-.5;c*=1.-dot(v,v)*.46*G.w;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+T)*43758.5)-.5)*.008;o=vec4(c,1.);}`)}
 Q.w=W;Q.h=H;Q.tx=[];Q.fb=[];Q.rb=[];const w2=W>>1,h2=H>>1,w4=max(2,W>>2),h4=max(2,H>>2);const T_=(w,h,f,l)=>{const t=tx(w,h,f,l);Q.tx.push(t);return t},F_=(c,d)=>{const f=fb(c,d);Q.fb.push(f);return f};
 Q.c=T_(W,H,g.RGBA8,g.LINEAR);Q.d=T_(W,H,g.DEPTH_COMPONENT24,g.NEAREST);Q.fR=F_(Q.c,Q.d);Q.sm=min(4,g.getParameter(g.MAX_SAMPLES)||0);const r1=g.createRenderbuffer(),r2=g.createRenderbuffer();Q.rb.push(r1,r2);g.bindRenderbuffer(g.RENDERBUFFER,r1);g.renderbufferStorageMultisample(g.RENDERBUFFER,Q.sm,g.RGBA8,W,H);g.bindRenderbuffer(g.RENDERBUFFER,r2);g.renderbufferStorageMultisample(g.RENDERBUFFER,Q.sm,g.DEPTH_COMPONENT24,W,H);Q.fM=F_();g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,r1);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,r2);if(g.checkFramebufferStatus(g.FRAMEBUFFER)!=g.FRAMEBUFFER_COMPLETE)Q.ok=0;
 Q.a=T_(w2,h2,g.RGBA8,g.LINEAR);Q.fA=F_(Q.a);Q.b=[[w4,h4],[max(2,W>>3),max(2,H>>3)],[max(2,W>>4),max(2,H>>4)]].map(([w,h])=>{const t=T_(w,h,g.RGBA8,g.LINEAR);return{w,h,t,f:F_(t)}});g.bindFramebuffer(g.FRAMEBUFFER,null)}
const gf9=()=>POS9.ok?(SV.gf??2):0;
function posB(W,H){POS9.on=gf9()>0;if(!POS9.on)return;if(POS9.w!=W||POS9.h!=H)posMonta(W,H);if(!POS9.ok){POS9.on=0;return}gl.bindFramebuffer(gl.FRAMEBUFFER,POS9.fM)}
function posE(W,H,ne,fa,ng){const g=gl,Q=POS9;if(!Q.on)return;g.bindFramebuffer(g.READ_FRAMEBUFFER,Q.fM);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,Q.fR);g.blitFramebuffer(0,0,W,H,0,0,W,H,g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT,g.NEAREST);g.invalidateFramebuffer(g.READ_FRAMEBUFFER,[g.COLOR_ATTACHMENT0,g.DEPTH_ATTACHMENT]);
 g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.bindVertexArray(quadV.vao);const b=(n,t)=>{g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t)},go_=(f,w,h)=>{g.bindFramebuffer(g.FRAMEBUFFER,f);g.viewport(0,0,w,h);g.drawArrays(g.TRIANGLES,0,6)};const ao=gf9()>1?1:0;
 if(ao){g.useProgram(Q.pA.p);b(0,Q.d);g.uniform1i(Q.pA.u.D,0);g.uniform2f(Q.pA.u.PX,1/W,1/H);g.uniform4f(Q.pA.u.NF,2*ne*fa,fa+ne,fa-ne,fa);go_(Q.fA,W>>1,H>>1)}
 g.useProgram(Q.pB.p);g.uniform1i(Q.pB.u.S,0);let s=Q.c,sw=W,sh=H;Q.b.forEach((e,i)=>{b(0,s);g.uniform2f(Q.pB.u.PX,1/sw,1/sh);g.uniform1f(Q.pB.u.B,i?0:lerp(.93,.80,ng));go_(e.f,e.w,e.h);s=e.t;sw=e.w;sh=e.h});
 g.useProgram(Q.pF.p);const u=Q.pF.u;b(0,Q.c);b(1,Q.a);b(7,Q.b[0].t);b(8,Q.b[1].t);b(9,Q.b[2].t);g.uniform1i(u.S,0);g.uniform1i(u.A,1);g.uniform1i(u.B1,7);g.uniform1i(u.B2,8);g.uniform1i(u.B3,9);g.uniform2f(u.PX,1/W,1/H);g.uniform4f(u.G,ao?.95:0,lerp(.35,.52,ng),ng,1);g.uniform1f(u.T,T%10);go_(null,W,H);b(0,null);g.enable(g.DEPTH_TEST);g.bindVertexArray(null)}
