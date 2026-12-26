# Latar habitat di balik gambar hewan, 3 variasi per spesies → assets/latar/{sp}{0-2}.webp (640x296) & ...b.webp (1280x592).
# Jalankan: python3 scripts/latar.py [ball cs leo bd axo rs hg af]
# Latar kartu per spesies: lantai habitat dalam perspektif, belakang kabur (seperti foto), cahaya lampu di tengah.
import numpy as np,cv2,sys,os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/latar')
W,H=1280,592;N=1900
L=np.array([-.45,-.6,.66]);L/=np.linalg.norm(L)
def nz(rng,n,f,o=4,ax=1.):
    a=np.zeros((n,n),'float32');k=1.
    for _ in range(o):
        g=rng.random((max(2,int(f*ax)),max(2,int(f)))).astype('float32');a+=k*cv2.resize(g,(n,n),interpolation=cv2.INTER_CUBIC);f*=2;k*=.5
        if f>n/2:break
    a-=a.min();return a/a.max()
def shade(h,k):
    gy,gx=np.gradient(cv2.GaussianBlur(h,(0,0),.8));n=np.sqrt((gx*k)**2+(gy*k)**2+1);return np.clip((-gx*k*L[0]-gy*k*L[1]+L[2])/n,0,1.4)
class Lantai:
    def __init__(s,rng,base):s.r=rng;s.c=base.astype('float32')
    def stamp(s,h,a,col,x,y,ang,sc,k=1.6,bay=.5):
        # h tinggi (0..1), a alfa, col (h,w,3) warna; diputar dulu lalu diberi cahaya
        n=h.shape[0];m=int(n*sc*1.5)|1;M=cv2.getRotationMatrix2D((n/2,n/2),ang,sc);M[:,2]+=m/2-n/2
        w=lambda q,b=0:cv2.warpAffine(q,M,(m,m),flags=cv2.INTER_AREA if sc<1 else 1,borderValue=b)
        H_,A=w(h),w(a);C=w(col);sh=shade(H_*n*sc,k)/L[2];C=C*(np.clip(.35+.65*sh,.15,1.7))[...,None]
        o=max(2,int(m*.035));S=cv2.GaussianBlur(A,(0,0),max(1.2,m*.03));S=np.roll(S,(o,int(o*.8)),(0,1))*bay
        x0,y0=int(x-m/2),int(y-m/2);X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(N,x0+m),min(N,y0+m)
        if X1<=X0 or Y1<=Y0:return
        q=(slice(Y0-y0,Y1-y0),slice(X0-x0,X1-x0));D=s.c[Y0:Y1,X0:X1];D*=(1-S[q])[...,None];A=A[q][...,None];D*=1-A;D+=C[q]*A
def grid(n=160):v=(np.arange(n)-n/2+.5)/(n/2);return np.meshgrid(v,v)
X,Y=grid()
def daun(r,col):
    b=.3+r.random()*.16;e=b*np.clip(1-np.abs(X/.95)**(1.5+r.random()),0,1)**.8;cy=.12*np.sin(X*2+r.random()*6);d=Y-cy
    a=np.clip((e-np.abs(d))*60,0,1);f=np.abs(d)/(e+1e-3)
    v=np.abs(((X*7-np.abs(d)*9)%1)-.5);h=.10+.22*(1-f**2)*(r.random()*2-.7)+.05*np.clip(v*4,0,1)+.06*X*(r.random()*2-1)-.07*np.exp(-(d/.02)**2)
    t=nz(r,160,5);c=np.array(col)[None,None]*(.72+.5*t)[...,None]*(1-.22*np.exp(-(d/.025)**2))[...,None]
    return h.astype('float32'),a.astype('float32'),c.astype('float32')
def kulit(r,col):
    b=.2+r.random()*.2;j=nz(r,160,5)-.5;e=b*np.clip(1-np.abs(X/.95)**5,0,1)**.5;a=np.clip((e-np.abs(Y)+j*.16)*45,0,1)*(np.abs(X+j*.3)<.95)
    s=nz(r,160,3,5,12);h=.22*np.clip(1-(np.abs(Y)/(b+.05))**3,0,1)+.10*s;c=np.array(col)[None,None]*(.55+.8*s)[...,None]
    return h.astype('float32'),a.astype('float32'),c.astype('float32')
def batu(r,col,q=.75):
    t=np.arctan2(Y,X);R=np.hypot(X,Y/q);p=r.random(4)*6.28;e=.82+.06*np.cos(2*t+p[0])+.05*np.cos(3*t+p[1])+.03*np.cos(5*t+p[2]);f=R/e
    a=np.clip((1-f)*38,0,1);n1=nz(r,160,4,6);h=.42*np.sqrt(np.clip(1-f**2.6,0,1))+.06*n1;c=np.array(col)[None,None]*(.65+.6*n1)[...,None]
    return h.astype('float32'),a.astype('float32'),c.astype('float32')
def jarum(r,col):
    h=np.zeros((160,160),'float32');a=h.copy();p=r.random()*.5-.25
    for q in(-1,1):
        pts=np.int32([[8*(80-74*1+i*148/20),8*(80+q*(i/20)*7+np.sin(i/20*2.2)*p*40)] for i in range(21)]);cv2.polylines(a,[pts],False,1.,3,cv2.LINE_AA,3)
    h=cv2.GaussianBlur(a,(0,0),1.)*.1;return h,a,np.ones((160,160,3),'float32')*np.array(col,'float32')
def sebar(F,n,mk,cols,s0,s1,seed,k=1.6,bay=.5,V=14):
    r=F.r;B=[mk(r,cols[i%len(cols)]) for i in range(V)]
    for _ in range(n):
        h,a,c=B[r.integers(V)];g=.75+r.random()*.5;F.stamp(h,a,c*g,r.random()*N,r.random()*N,r.random()*360,s0+(s1-s0)*r.random()**1.6,k,bay)
def pasir(rng,c,riak=0.,ar=.5):
    f=nz(rng,N,6,6);g=rng.normal(0,1,(N,N)).astype('float32');g2=cv2.GaussianBlur(g,(0,0),1.3)*2.6;h=f*70+g2*.55+g*.15
    if riak:
        yy,xx=np.mgrid[:N,:N].astype('float32');h+=riak*np.sin((yy*.055+xx*.012)+nz(rng,N,5,3)*9)
    s=shade(h,.9)/L[2];b=np.array(c,'float32')[None,None]*(.8+.35*nz(rng,N,9,5))[...,None];return b*(.3+.7*s)[...,None]*(1+.05*g2)[...,None]
def persp(tex,hz,x0,z1,miring=0.):
    # hz: garis cakrawala (0..1 tinggi, boleh negatif); z1 skala
    y=(np.arange(H)+.5)/H;z=1/(np.maximum(y-hz,.02));u=(np.arange(W)-W/2)[None]*z[:,None]*x0;v=z*z1
    mx=(N/2+u)%N;my=np.repeat(((N*.5-v*N)%N)[:,None],W,1)
    return mx.astype('float32'),my.astype('float32')
def ambil(tex,hz,x0,z1):
    mx,my=persp(tex,hz,x0,z1);o=cv2.remap(tex,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP);T2=cv2.GaussianBlur(tex,(0,0),3);o2=cv2.remap(T2,mx,my,1,borderMode=cv2.BORDER_WRAP)
    y=((np.arange(H)+.5)/H)[:,None,None];w=np.clip((y-.45)/.3,0,1);return o*w+o2*(1-w)
def kabur(im,fok=.72,s=15.):
    # kedalaman: tajam di sekitar baris fok, makin jauh makin kabur
    y=(np.arange(H)+.5)/H;d=np.where(y<fok,(fok-y)/fok,(y-fok)*1.1);lv=[0.8,2.2,4.5,9.,s];im=cv2.copyMakeBorder(im,60,60,60,60,cv2.BORDER_REFLECT);P=[cv2.GaussianBlur(im,(0,0),q)[60:-60,60:-60] for q in lv]
    t=np.clip(d*1.35,0,1)*(len(lv)-1);i=np.clip(t.astype(int),0,len(lv)-2);f=(t-i)[:,None,None];return np.stack([P[i[k]][k]*(1-f[k])+P[i[k]+1][k]*f[k] for k in range(H)])
def bokeh(im,r,n,cols,y0,y1,s0,s1,a):
    for _ in range(n):
        q=s0+(s1-s0)*r.random();m=np.zeros((H,W),'float32');cv2.circle(m,(int(r.random()*W*8),int((y0+(y1-y0)*r.random())*H*8)),int(q*8),1.,-1,cv2.LINE_AA,3);m=cv2.GaussianBlur(m,(0,0),2+q*.10);im+=m[...,None]*(np.array(cols[r.integers(len(cols))],'float32')*a*(.4+.6*r.random()))
def cahaya(im,warna=(1.,.94,.82),pus=(.5,.5),lv=(.40,1.12),rx=.62,ry=.85):
    yy,xx=np.mgrid[:H,:W].astype('float32');d=np.sqrt(((xx/W-pus[0])/rx)**2+((yy/H-pus[1])/ry)**2);v=lv[0]+(lv[1]-lv[0])*np.exp(-(d*1.25)**2.4)
    return im*v[...,None]*np.array(warna,'float32')
def simpan(im,nm,lum):
    c=im[int(H*.25):int(H*.85),int(W*.2):int(W*.8)].mean();im=im*(lum/c);im=255*(1-np.exp(-im/255*1.25))/(1-np.exp(-1.25))
    im=np.clip(im+np.random.default_rng(1).normal(0,.8,(H,W,1)),0,255).astype('uint8')[...,::-1];cv2.imwrite(f'{OUT}/{nm}b.webp',im,[cv2.IMWRITE_WEBP_QUALITY,72]);cv2.imwrite(f'{OUT}/{nm}.webp',cv2.resize(im,(640,296),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,76])
def jauh(im,bg,hz,tr=.10):
    y=((np.arange(H)+.5)/H)[:,None,None];w=np.clip((y-hz)/tr,0,1);w=w*w*(3-2*w);return bg*(1-w)+im*w
def latbel(r,atas,bawah):
    y=((np.arange(H)+.5)/H)[:,None,None]/.4;y=np.clip(y,0,1);return (np.array(atas,'float32')*(1-y)+np.array(bawah,'float32')*y)*np.ones((H,W,1),'float32')
# Ular & bearded dragon difoto dari atas, jadi lantainya juga dilihat dari atas (sedikit miring): tanpa cakrawala & tanpa latar jauh.
def atas(tex,sk,hz=-2.6,pj=.9):
    y=(np.arange(H)+.5)/H;z=1/(y-hz);zc=1/(.5-hz);u=(np.arange(W)-W/2)[None]*(z/zc)[:,None]/sk;v=-(z-zc)/(zc*zc)*H/sk/pj
    return cv2.remap(tex,(N/2+u).astype('float32'),np.repeat((N/2+v)[:,None],W,1).astype('float32'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def tepikabur(im,s0=1.1,s1=5.):
    yy,xx=np.mgrid[:H,:W].astype('float32');d=np.hypot((xx/W-.5)/.62,(yy/H-.5)/.72);w=np.clip((d-.55)/.5,0,1)[...,None];return cv2.GaussianBlur(im,(0,0),s0)*(1-w)+cv2.GaussianBlur(im,(0,0),s1)*w
def lumut(F,f,hijau,a,amb=.56):
    r=F.r;m=np.clip((nz(r,N,f,5)-amb)*7,0,1);b=nz(r,N,60,4);h=cv2.GaussianBlur(r.random((N,N)).astype('float32'),(0,0),1.6);h=(h-h.mean())*60+b*16;q=np.array(hijau,'float32')*((.35+.65*shade(h,.8)/L[2])*(.7+.6*b))[...,None]
    S=cv2.GaussianBlur(m,(0,0),7)[...,None];F.c=F.c*(1-.35*S);m=(m*a)[...,None];F.c=F.c*(1-m)+q*m
def ball(v=0):
    r=np.random.default_rng(3+v*101);F=Lantai(r,pasir(r,(62,47,36)));sebar(F,1500,batu,[(58,46,38),(74,58,46),(48,38,32)],.04,.13,0,1.6)
    sebar(F,420,kulit,[(80,60,46),(64,49,39),(94,72,54),(54,43,36)],.35,1.1,0,1.3);lumut(F,7,(62,66,42),.62,.6);sebar(F,46,daun,[(88,70,50),(76,58,42),(92,78,56),(70,70,48)],1.0,1.7,0,.8)
    return cahaya(tepikabur(atas(F.c,1.0)),(1.,.97,.91),lv=(.42,1.12)),54
def cs(v=0):
    r=np.random.default_rng(5+v*101);F=Lantai(r,pasir(r,(78,62,46)));sebar(F,900,batu,[(74,60,48),(92,76,58),(60,50,42)],.04,.14,0,1.6);lumut(F,6,(74,78,50),.66,.55)
    sebar(F,150,kulit,[(82,61,46),(68,51,40),(94,71,53)],.5,1.3,0,1.3);sebar(F,420,jarum,[(98,76,54),(84,66,47),(74,57,42),(106,86,62)],1.3,2.1,0,.8,.4);sebar(F,18,daun,[(100,72,48),(86,61,42),(90,80,52)],1.3,2.0,0,.8)
    return cahaya(tepikabur(atas(F.c,1.0)),(1.,.98,.91),lv=(.42,1.12)),58
def leo(v=0):
    r=np.random.default_rng(7+v*101);F=Lantai(r,pasir(r,(168,134,92)));sebar(F,900,batu,[(150,122,90),(128,106,82),(170,140,104),(110,94,78)],.06,.2,0,2.);sebar(F,34,batu,[(142,120,94),(122,104,86),(156,130,98)],.7,1.7,0,1.5)
    g=ambil(F.c,-.28,1.05,.62);b=latbel(r,(78,60,42),(124,96,64))
    for _ in range(12):
        x=r.random()*W;q=60+r.random()*130;k=.6+r.random()*.5;cv2.ellipse(b,(int(x),int(H*(.12+r.random()*.12))),(int(q),int(q*.45)),r.random()*20-10,0,360,(112*k,88*k,62*k),-1)
    b=cv2.GaussianBlur(b,(0,0),13);return cahaya(kabur(jauh(g,b,.10,.16)),(1.,.93,.80)),70
def af(v=0):   # v101: fat-tailed gecko: savana kering Afrika Barat: tanah cokelat berbatu dengan serasah daun & ranting. Fotonya diambil agak dari atas, jadi
    # lantainya memenuhi gambar (tanpa cakrawala), sama seperti bearded dragon; kalau tidak, tangan yang jauh tampak melayang di latar kabur
    r=np.random.default_rng(29+v*101);F=Lantai(r,pasir(r,(122,90,64),1.4));sebar(F,1400,batu,[(116,86,62),(96,72,54),(140,108,78),(84,66,52)],.04,.14,0,1.8)
    sebar(F,90,kulit,[(98,74,54),(80,62,46),(116,90,66)],.4,1.2,0,1.2);sebar(F,300,daun,[(112,82,52),(98,70,44),(126,96,62),(84,62,42),(106,86,56)],.42,.86,0,.62);sebar(F,170,jarum,[(136,112,72),(112,90,58),(154,130,88)],.9,1.7,0,.8,.4);sebar(F,34,batu,[(122,96,74),(102,82,66),(138,112,88)],.2,.5,0,1.5)
    for k in range(3):   # batu besar hanya di pinggir
        h,a,c=batu(r,[(118,92,72),(98,80,66),(134,108,86)][k]);F.stamp(h,a,c,N/2+(-1)**k*(500+r.random()*170),N/2+(r.random()-.5)*620,r.random()*360,.6+r.random()*.7,1.3)
    return cahaya(tepikabur(atas(F.c,1.,-1.7,.82)),(1.,.95,.86),lv=(.42,1.12)),58
def bd(v=0):   # difoto agak dari atas: lantai dari atas, sedikit lebih miring daripada ular
    r=np.random.default_rng(11+v*101);F=Lantai(r,pasir(r,(150,90,60),3.2));sebar(F,1500,batu,[(132,76,52),(108,64,46),(158,102,70),(92,60,48)],.04,.15,0,1.8);sebar(F,70,batu,[(126,74,52),(142,88,62),(104,68,52)],.2,.5,0,1.5)
    
    for k in range(5):   # batu besar hanya di pinggir, tidak di bawah hewan
        h,a,c=batu(r,[(128,78,56),(144,92,66),(112,74,58)][k%3]);F.stamp(h,a,c,N/2+(-1)**k*(450+r.random()*190),N/2+(r.random()-.5)*640,r.random()*360,.7+r.random()*.8,1.3)
    sebar(F,60,kulit,[(122,98,74),(98,78,60),(138,114,88)],.35,.95,0,1.2);sebar(F,110,jarum,[(134,112,78),(112,92,62),(150,128,92)],.9,1.7,0,.8,.4)
    return cahaya(tepikabur(atas(F.c,1.,-1.7,.82)),(1.,.96,.90),lv=(.42,1.12)),60
def hg(v=0):   # v100: hognose: padang rumput pendek berpasir (prairie): pasir cokelat muda, kerikil, rumput kering & tambalan rumput hijau keabu-abuan
    r=np.random.default_rng(23+v*101);F=Lantai(r,pasir(r,(160,132,94),1.6));sebar(F,1900,batu,[(150,136,110),(118,106,86),(172,156,126),(98,92,80)],.03,.12,0,1.7);lumut(F,6,(84,88,54),.70,.60)
    sebar(F,560,jarum,[(168,150,104),(138,124,82),(118,114,72),(184,168,122),(98,100,62)],.8,1.8,0,.8,.45);sebar(F,60,batu,[(136,124,102),(112,104,90),(156,142,116)],.16,.36,0,1.5)
    for k in range(3):
        h,a,c=batu(r,[(132,122,104),(112,104,92),(148,136,112)][k]);F.stamp(h,a,c,N/2+(-1)**k*(520+r.random()*160),N/2+(r.random()-.5)*600,r.random()*360,.5+r.random()*.5,1.3)
    return cahaya(tepikabur(atas(F.c,1.,-1.7,.82)),(1.,.955,.87),lv=(.42,1.12)),63
def air(im,r,n,a,y0=0.,y1=1.):
    yy,xx=np.mgrid[:H,:W].astype('float32');q=np.abs(np.sin(xx*.011/(.35+yy/H)+nz(r,1280,5,3)[:H,:W]*13)+np.sin(yy*.05/(.25+yy/H)+nz(r,1280,6,3)[:H,:W]*11));c=np.exp(-(q/.16)**1.2);c=cv2.GaussianBlur(c,(0,0),2.4);w=np.clip((yy/H-y0)/(y1-y0),0,1);return im+(c*w)[...,None]*np.array(a,'float32')
def axo(v=0):
    r=np.random.default_rng(13+v*101);F=Lantai(r,pasir(r,(150,146,124)));sebar(F,2600,batu,[(150,150,130),(120,128,116),(176,172,148),(98,108,102),(140,124,104)],.10,.3,0,2.);sebar(F,18,batu,[(96,112,104),(112,122,108)],.7,1.5,0,1.5)
    g=ambil(F.c,-.2,1.05,.62)*np.array((.50,.86,.90),'float32');b=latbel(r,(40,120,130),(26,84,94))
    for _ in range(26):   # tanaman air
        x=r.random()*W;k=.5+r.random()*.7
        if .3*W<x<.7*W and r.random()<.6:continue
        p=r.random()*6;pts=np.int32([[x+np.sin(i*.35+p)*16*(i/12),H*(.46-i*.045)] for i in range(13)]);cv2.polylines(b,[pts],False,(24*k,92*k,62*k),int(12+r.random()*22),cv2.LINE_AA)
    b=cv2.GaussianBlur(b,(0,0),9);im=jauh(g,b,.26,.2);im=kabur(im,.78);im=air(im,r,0,(26,44,42),.3,.9)
    yy,xx=np.mgrid[:H,:W].astype('float32');s=np.zeros((H,W),'float32')
    for _ in range(7):
        x=r.random()*W;w=20+r.random()*60;s+=np.exp(-((xx-x-yy*.35)/w)**2)*(.3+.7*r.random())
    im+=(cv2.GaussianBlur(s,(0,0),10)*np.clip(1-yy/H*1.15,0,1))[...,None]*np.array((24,52,52),'float32');bokeh(im,r,26,[(170,230,230)],0,.9,1.5,4,.30);return cahaya(im,(1.,1.,1.),lv=(.42,1.1)),68
def rs(v=0):
    r=np.random.default_rng(17+v*101);F=Lantai(r,pasir(r,(96,92,68)));sebar(F,1300,batu,[(122,120,100),(96,98,82),(146,138,112),(84,92,70)],.14,.5,0,1.8);sebar(F,60,batu,[(112,114,94),(92,102,76),(130,124,100)],.8,1.7,0,1.5);sebar(F,170,daun,[(92,104,48),(120,96,48),(76,92,42)],.3,.6,0,1.3)
    lm=nz(r,N,7,5)[...,None];lm=np.clip((lm-.52)*5,0,1)*.45;F.c=F.c*(1-lm)+F.c.mean(2,keepdims=True)*np.array((.72,1.0,.45),'float32')*lm
    g=ambil(F.c,-.28,1.05,.62);b=latbel(r,(50,82,54),(64,96,86));yy,xx=np.mgrid[:H,:W].astype('float32');b+=(np.sin(yy*.9+nz(r,1280,8,3)[:H,:W]*30)*np.clip((yy/H-.05)*9,0,1)*9)[...,None]
    for _ in range(14):
        x=r.random()*W;cv2.line(b,(int(x),int(H*.28)),(int(x+r.normal()*50),-10),(44,84,36),int(6+r.random()*16))
    b=cv2.GaussianBlur(b,(0,0),9);bokeh(b,r,24,[(170,200,110),(140,190,150)],-.05,.2,10,32,.22);return cahaya(kabur(jauh(g,b,.14,.12)),(.95,.99,.95)),56
if __name__=='__main__':
    for n in(sys.argv[1:] or ['ball','cs','leo','bd','axo','rs','hg','af']):
        for v in range(3):im,l=globals()[n](v);simpan(im,f'{n}{v}',l)
