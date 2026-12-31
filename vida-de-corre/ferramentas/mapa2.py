# pinta o mapa e grava src/3mapad.js. uso: python3 mapa2.py  (depois de rodar mapa1.js em 4 partes para /tmp/mp_a..d.json)
import json,base64,io,math,os,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
R=sum((json.load(open(f'/tmp/mp_{k}.json')) for k in 'abcd'),[]);E=json.load(open('/tmp/mp_a.json.e'))
N=3072;M=E['MAPS'];q=M/N
f=np.fromfile('/tmp/mp_a.json.g',np.int16).reshape(N//2,N//2).astype(np.float32)/4;f=nd.zoom(f,2,order=1)
z=np.fromfile('/tmp/mp_a.json.z',np.uint8).reshape(N//4,N//4);S=E['S'];rng=np.random.default_rng(7)
def ruido(k):
    a=rng.standard_normal((N//k+3,N//k+3)).astype(np.float32);return nd.zoom(a,k,order=1)[k//2:k//2+N,k//2:k//2+N]
n1,n2,n3=nd.gaussian_filter(ruido(64),12),nd.gaussian_filter(ruido(16),4),ruido(4)
norm=lambda a:a/(a.std()+1e-6)
n1,n2,n3=norm(n1),norm(n2),norm(n3)
C=dict(centro=(108,112,96),orla=(120,132,88),hist=(112,118,84),nobre=(88,122,66),medio=(98,118,74),favela=(120,108,78),ind=(112,110,98),rural=(92,116,56),mata=(48,74,40),serra=(98,98,68),duna=(204,178,122))
SE={'Sertânia':(170,112,72),'Barro Vermelho':(168,104,66),'Fazendas do Sol':(158,118,70)}
pal=np.array([SE.get(s[1],C[s[0]]) for s in S],np.float32);img=pal[z];img=np.stack([nd.zoom(nd.gaussian_filter(img[...,k],2.2),4,order=1) for k in range(3)],-1)
esc=np.array([1 if s[0] in('mata','rural','serra','nobre') else .45 for s in S],np.float32)[z];esc=nd.zoom(nd.gaussian_filter(esc,2),4,order=1)
im=Image.fromarray(np.clip(img,0,255).astype(np.uint8));D=ImageDraw.Draw(im)
AG=dict(milho=((196,184,72),(120,140,48)),cana=((132,170,70),(92,132,50)),soja=((92,150,62),(66,116,46)),cafe=((74,108,48),(112,84,52)),horta=((110,168,78),(116,86,56)),laranjal=((88,132,52),(150,118,60)),vinha=((120,104,110),(92,120,62)),eucalipto=((60,104,62),(44,82,50)),pasto=((138,164,84),(128,154,76)),estufa=((190,206,206),(120,140,120)))
CH=dict(bosque=(58,92,46),parque=(84,134,62),praca=(96,140,72),pracaB=(100,140,74),campo=(84,142,66),clube=(110,146,84),golfe=(100,160,80),acude=(70,150,176),skate=(150,150,146),estac=(110,110,112),logist=(128,128,126),fabrica=(126,122,118),deserto=(208,176,116),baldio=(142,128,86),barro=(160,116,76),mina=(150,130,104),pedras=(140,130,112),ruina=(128,120,96),aero=(120,122,122),pistam=(110,112,108),usina=(130,128,124),refin=(130,128,124),calcadao=(176,168,150),vaquejada=(182,146,96),aquap=(112,170,176),resort=(140,170,110),quintal=(100,138,68))
P=lambda p:(p[0]/q,p[1]/q)
for r in R:
    u=r['u'];poly=[P(p) for p in r['P']]
    if len(poly)<3:continue
    if u in AG:
        a,b=AG[u];D.polygon(poly,fill=a)
        ma=Image.new('L',(64,64),0);x0=min(p[0] for p in poly);y0=min(p[1] for p in poly);md=ImageDraw.Draw(ma);md.polygon([(p[0]-x0,p[1]-y0) for p in poly],fill=255)
        t=Image.new('RGB',(64,64),a);td=ImageDraw.Draw(t);v=(r['i']*7+r['j']*3)%4
        for k in range(-64,128,3):
            if v%2:td.line([(k,0),(k+(22 if v>1 else 0),64)],fill=b)
            else:td.line([(0,k),(64,k+(18 if v>1 else 0))],fill=b)
        im.paste(t,(int(x0),int(y0)),ma)
    elif u in CH:D.polygon(poly,fill=CH[u])
a=np.asarray(im).astype(np.float32);soft=np.stack([nd.gaussian_filter(a[...,k],.7) for k in range(3)],-1)
a=soft*(1+(.055*n1+.045*n2)[...,None]*esc[...,None]+.022*n3[...,None])
# mata: massas escuras
T=np.zeros((N,N),np.float32)
for r in R:
    for x,y in r['T']:
        i,j=int(y/q),int(x/q)
        if 0<=i<N and 0<=j<N:T[i,j]+=1
d=np.clip(nd.gaussian_filter(T,1.0)*5,0,1);d2=np.clip(nd.gaussian_filter(T,5)*9,0,1)*(n2>-.4);k=np.clip(d*.62+d2*.3*(esc>.6),0,.85)[...,None]
a=a*(1-k)+np.array([40,66,34],np.float32)*(1+.08*n3[...,None])*k
im=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
# predios bem de leve (de longe aparecem; de perto o jogo desenha por cima)
lay=Image.new('RGBA',(N*2,N*2),(0,0,0,0));D=ImageDraw.Draw(lay);BC=[(178,96,62),(156,84,58),(196,120,84),(186,186,182),(206,206,202),(170,170,168),(74,178,206)]
for r in R:
    for x,y,hx,hz,an,k in r['L']:
        c,s=math.cos(an),math.sin(an);D.polygon([((x+u*hx*c-v*hz*s)*2/q,(y+u*hx*s+v*hz*c)*2/q) for u,v in((-1,-1),(1,-1),(1,1),(-1,1))],fill=BC[k]+(200,))
lay=lay.resize((N,N),Image.BOX);im.paste(lay,(0,0),lay);a=np.asarray(im).astype(np.float32)
# praia e mar com brilho na beirada
lerp=lambda A,B,t:A+(B-A)*t
sand=np.array([206,184,140],np.float32)*(1+.03*n3[...,None]);w=np.clip((26+5*n2-f)/9,0,1)[...,None];a=lerp(a,sand,w)
dp=-f+6*n2;st=[(0,(196,232,214)),(10,(126,226,226)),(34,(72,190,216)),(80,(42,138,190)),(190,(28,98,158)),(420,(24,80,142))];sea=np.zeros_like(a)
for k in range(3):sea[...,k]=np.interp(dp,[s[0] for s in st],[s[1][k] for s in st])
sea*=(1+.02*n1+.012*n2)[...,None];w=np.clip((-f)/3,0,1)[...,None];a=lerp(a,sea,w)
im=Image.fromarray(np.clip(a,0,255).astype(np.uint8));b=io.BytesIO();im.save(b,'WEBP',quality=62,method=6);im.save('/tmp/mapa.png')
# planta dos predios
o=bytearray()
for r in R:
    L=sorted(r['L'],key=lambda v:-v[2]*v[3]*(v[5]!=6))[:255]
    if not L:continue
    o+=bytes((r['i'],r['j'],len(L)))
    for x,y,hx,hz,an,k in L:
        g=lambda v:max(0,min(255,int(round(v))));o+=bytes((g(x-r['i']*128+64),g(y-r['j']*128+64),max(1,g(hx/.4)),max(1,g(hz/.4)),(int(round((an%math.pi)/math.pi*32))%32)<<3|k))
print('imagem',len(b.getvalue()),'planta',len(o))
open(os.path.dirname(os.path.abspath(__file__))+'/../src/3mapad.js','w').write("// GERADO por ferramentas/mapa1.js e mapa2.py: pintura do mapa e planta dos predios\nconst MPI9='data:image/webp;base64,"+base64.b64encode(b.getvalue()).decode()+"',MPB9='"+base64.b64encode(bytes(o)).decode()+"';\n")
