# 3. gambar polos: kecerahan kulit tanpa corak, tekstur sisik, bayangan dari bentuk badan → v2.npy, a.npy, es.npy, bx.npy, polos.png
import cv2,numpy as np,os;HERE=os.path.dirname(os.path.abspath(__file__))
im=cv2.imread('thick.png').astype(np.float32);M=(cv2.imread(HERE+'/siluet.png',0)>0).astype(np.float32);H,W=M.shape
G=lambda x,s:cv2.GaussianBlur(x,(0,0),s)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
Mc=cv2.morphologyEx(M,cv2.MORPH_OPEN,np.ones((3,3)));a=np.clip((G(M,2.2)-.5)*1.15+.5,0,1);a=np.clip((a-.12)/.8,0,1)
b,g,r=[np.maximum(im[...,i],2) for i in range(3)]
nb=lambda x,s,w:G(x*w,s)/np.maximum(G(w,s),1e-4)
E=cv2.erode(M,np.ones((3,3)))
chroma=nb(np.log(b)-np.log(g),4,E)
# hijau + sedikit biru: abu-abu & oranye jadi sama terang
L=np.log(g)+.155*chroma
# tepi foto bercampur latar putih: pakai nilai kulit sedikit di dalamnya
dist=cv2.distanceTransform((M>0).astype(np.uint8),cv2.DIST_L2,5);In=(dist>5).astype(np.float32);thin=cv2.dilate(In,np.ones((13,13)));t=(1-ss(2.5,6.5,dist))*thin
L=L*(1-t)+np.minimum(L,nb(L,3.2,In+1e-5))*t
# titik & garis putih di tepi corak dan ekor: disamakan dengan kulit sekitarnya
R=np.zeros((H,W),np.uint8);cv2.fillPoly(R,[np.array([(300,470),(330,440),(440,395),(700,255),(930,290),(1060,360),(1330,420),(1480,450),(1700,640),(1640,900),(1470,985),(1440,900),(1478,800),(1270,590),(1255,520),(1190,520),(1090,600),(1000,625),(880,612),(790,585),(690,555),(640,505),(560,520),(520,585),(480,625),(430,600),(440,625),(415,640),(395,600),(425,560),(410,500),(370,465)],np.int32)],1)
R=G(R.astype(np.float32),5)
br=nb(b/r,1.6,E);exc=nb(L,1.8,E)-nb(L,16,E);w=np.maximum(ss(.58,.74,br),ss(.47,.6,br)*ss(.10,.2,exc))*R;w=cv2.dilate(w,np.ones((5,5)));w=G(w,1.8)*ss(4.45,4.75,nb(L,2,E)+0*L)
w=np.clip(w,0,1);k=E*(1-w)**2
for _ in range(2):
    base=nb(L,13,k+1e-4);det=L-nb(L,7,E);L=L*(1-w)+w*(base+det*.75)
ed=np.clip(cv2.dilate(w,np.ones((9,9)))-cv2.erode(w,np.ones((9,9))),0,1)*R;ed=G(ed,1.5)
op=cv2.morphologyEx(L.astype(np.float32),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)));L=L*(1-ed)+np.minimum(L,G(op,1.5)+.015)*ed
# L = kecerahan kulit tanpa warna & garis putih
Z=np.load('mask2.npz');TC=np.load('toec.npz')
val=cv2.erode((M>0).astype(np.uint8),np.ones((5,5))).astype(np.float32)          # bagian yang teksturnya memang ada di foto
a=np.clip((G(Z['a'],.7)-.06)/.9,0,1);M=(Z['a']>.5).astype(np.float32);Mi=(M>0).astype(np.uint8);E=E.astype(np.float32)*val*M
def poly(P):m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.array(P,np.int32)],1);return m&Mi
# --- bagian badan
near=(Z['near']>.5)&(Mi>0);far=(Z['far']>.5)&~near&(Mi>0);body=(Mi>0)&~near&~far
GR=[[(1320,436),(1313,470),(1303,500),(1291,535),(1284,560),(1281,585),(1283,606)],[(1366,436),(1357,470),(1340,490),(1325,520),(1310,550),(1302,575),(1303,600),(1306,625)],
[(1404,448),(1388,475),(1367,508),(1350,535),(1335,560),(1326,590),(1325,615),(1328,642)],[(1447,454),(1428,475),(1408,500),(1388,530),(1368,558),(1355,585),(1348,612),(1351,660)],
[(1494,482),(1465,502),(1440,522),(1415,548),(1395,572),(1380,600),(1373,635),(1378,680)],[(1539,512),(1505,518),(1475,533),(1445,558),(1422,585),(1403,612),(1393,645),(1395,690)],
[(1580,552),(1545,550),(1510,562),(1480,580),(1455,600),(1432,628),(1415,655),(1411,708)],[(1610,592),(1575,583),(1545,583),(1515,592),(1485,610),(1460,630),(1440,655),(1430,682),(1428,727)],
[(1638,632),(1600,622),(1560,621),(1530,632),(1503,650),(1480,672),(1462,695),(1454,717),(1450,755)],[(1650,690),(1612,678),(1575,673),(1535,683),(1507,701),(1488,725),(1476,745),(1468,780)],
[(1650,742),(1620,728),(1590,718),(1555,717),(1528,724),(1508,737),(1496,751),(1487,768),(1480,797)],[(1640,784),(1615,765),(1590,753),(1560,750),(1530,755),(1508,768),(1495,785),(1483,812)],
[(1624,822),(1608,806),(1588,794),(1560,786),(1535,785),(1515,793),(1500,805),(1490,822),(1482,838)],[(1600,848),(1575,828),(1545,818),(1518,816),(1500,825),(1482,850)],
[(1574,874),(1548,853),(1522,845),(1500,849),(1478,868)],[(1552,904),(1527,882),(1505,874),(1472,886)],[(1534,926),(1512,903),(1490,896),(1464,904)],[(1516,946),(1496,924),(1478,916),(1454,922)]]
def smooth(P):
    P=np.array(P,float);n=len(P);o=[]
    for i in range(n-1):
        p0,p1,p2,p3=P[max(0,i-1)],P[i],P[i+1],P[min(n-1,i+2)]
        for t in np.linspace(0,1,14,endpoint=False):o.append(.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    return np.array(o+[P[-1]])
SG=[smooth(p) for p in GR]
def dl(p):
    x0_,y0_=np.maximum(np.floor(p.min(0)-60),0).astype(int);x1_,y1_=np.minimum(np.ceil(p.max(0)+60),[W,H]).astype(int);k=4
    m=np.full(((y1_-y0_)*k,(x1_-x0_)*k),255,np.uint8);cv2.polylines(m,[np.round(((p-[x0_,y0_]+.5)*k-.5)*16).astype(np.int32)],False,0,1,shift=4)
    d=cv2.resize(cv2.distanceTransform(m,cv2.DIST_L2,5),(x1_-x0_,y1_-y0_),interpolation=cv2.INTER_AREA)/k;o=np.full((H,W),60.,np.float32);o[y0_:y1_,x0_:x1_]=d;return o
ring=np.zeros((H,W),np.float32);tail=np.zeros((H,W),np.uint8);DD=[dl(p) for p in SG]
for i in range(len(SG)):
    if i+1<len(SG):
        m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.round(np.vstack([SG[i],SG[i+1][::-1]])).astype(np.int32)],1);d1,d2=DD[i],DD[i+1]
    else:
        m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.round(np.vstack([SG[i],[(1440,1000),(1540,1000)]])).astype(np.int32)],1);d1=DD[i];d2=np.full((H,W),40.,np.float32)
    s=d1/np.maximum(d1+d2,1e-3);w_=np.minimum((d1+d2)/30,1)
    # tiap cincin menggembung: gelap di lipatan, terang di tengah agak ke depan
    pr=np.where(s<.42,np.sin(np.clip(s/.42,0,1)*np.pi/2),np.maximum(np.cos(np.clip((s-.42)/.58,0,1)*np.pi/2),0)**.8);q=(.20*(pr-.62)*w_-(.075*np.exp(-(d1/2.6)**2)+.08*np.exp(-d1/6))*(1 if i else .5)-.045*np.exp(-(d2/3)**2)*(i+1<len(SG)))
    if i+1==len(SG):q=.10*np.exp(-(d1/14)**2)*0+.0-.13*np.exp(-(d1/2.4)**2)
    ring[m>0]=q[m>0];tail|=m
tail&=Mi;tw=G(tail.astype(np.float32),2.5)
# --- tekstur sisik: rata-rata lokal dibuang, kuatnya disamakan di seluruh badan
Bk=[near,far,body&(tail==0),body&(tail>0)];tex=np.zeros((H,W),np.float32)
for m in Bk:
    m=m.astype(np.float32);lo=nb(L,8.5,m*E+1e-6);d=(L-lo)*m*E;sd=np.sqrt(nb(d*d,20,m*E+1e-6));t=.062 if m is not Bk[3] else .050
    tex+=np.tanh(d*np.clip(t/np.maximum(sd,.012),.35,1.9)/.16)*.16*m
tex=np.nan_to_num(tex);tl=G(np.clip(Z['LF']+Z['LB'],0,1),2);tex=(G(tex,.9)*1.12*(1-tl)+G(tex,1.7)*1.05*tl)*(1-.2*tw)
# --- bayangan bentuk badan dibuat dari garis tepi, bukan dari foto, jadi tidak membawa corak
sh=np.zeros((H,W),np.float32);PS=[]
for m,R0 in((body,95),(near,34),(far,34)):
    m8=m.astype(np.uint8)
    if m is body: m8=((body|near).astype(np.uint8))   # badan menerus di balik kaki
    dd=np.minimum(cv2.distanceTransform(cv2.copyMakeBorder(m8,2,2,2,2,cv2.BORDER_CONSTANT),cv2.DIST_L2,5)[2:-2,2:-2],R0);k_=R0*.16;q=G(dd,k_);gx,gy=cv2.Sobel(q,cv2.CV_32F,1,0)/8,cv2.Sobel(q,cv2.CV_32F,0,1)/8
    f=.17*np.clip(gx*.30+gy*.95,-1,1)+.05*G(dd/R0,k_)-.10*np.exp(-dd/7)
    PS.append((m,f))
fN=PS[1][1];sN=G(near.astype(np.float32),5.5);top=1-ss(545,600,np.mgrid[0:H,0:W][0].astype(np.float32));sN=np.clip(Z['near'],0,1)*(1-top)+sN*top   # pangkal kaki menyatu halus dengan badan
# jari: tiap jari membulat sendiri, menyatu dengan telapak di pangkalnya
fN=fN.copy();fJ=PS[2][1].copy();fJ=np.where(fJ<0,fJ*np.where(np.mgrid[0:H,0:W][1]<460,.55,.8),fJ);RR=[5.6,5.1,6.2,6.5,6.3]+[7.6,7.4,7.6,7.4,7.4]+[7.0,7.2,7.3,7.4,6.9];yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
for i in range(15):
    c,t=TC[f'c{i}'],TC[f't{i}'];tm=Z['toes'][i];ys,xs=np.where(tm>.02);bb=slice(max(ys.min()-3,0),ys.max()+4),slice(max(xs.min()-3,0),xs.max()+4)
    X,Y=xx[bb],yy[bb];D=np.hypot(X[...,None]-c[:,0],Y[...,None]-c[:,1]);k_=D.argmin(-1);dx,dy=X-c[k_,0],Y-c[k_,1];q=t[k_];rr=RR[i]*(1.55-.74*q**.7+.07*np.exp(-((q-.72)/.15)**2));fX=fN if i<10 else fJ;u=D.min(-1)/rr
    ln=(dx*(-.30)+dy*(-.95))/np.maximum(rr,1);ft=.13*np.clip(ln,-1,1)-.11*np.clip(u-.45,0,1)**1.5*1.6+.015-.10*ss(.88,1,q)
    w_=ss(.30 if i>9 else .20,.66,q)*np.clip(tm[bb]*1.6,0,1);fX[bb]=fX[bb]*(1-w_)+ft*w_
    # bayangan tipis di sela pangkal jari
    e_=np.exp(-((u-1.15)/.35)**2)*ss(.02,.2,q)*(1-ss(.35,.6,q))*(tm[bb]<.4);fX[bb]-=(.02 if i>9 else .05)*e_
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);pw=np.exp(-(((xx-224)/17)**2+((yy-411)/19)**2)**2)*far;fJ=fJ*(1-pw)+nb(fJ,6,far.astype(np.float32)+1e-6)*pw;sF=np.clip(Z['far'],0,1);fw=far.astype(np.float32);fJx=np.where(far,fJ,nb(fJ,2.5,fw+1e-6));bw=(body|near).astype(np.float32);fBx=np.where(bw>0,PS[0][1],nb(PS[0][1],2.5,bw+1e-6));f0=fBx*(1-sF)+fJx*sF
# kaki depan & belakang yang dekat memang polos di foto, jadi terang-gelapnya diambil dari foto
Lg=np.log(g)+.155*chroma;kv=(cv2.erode(near.astype(np.uint8),np.ones((3,3)))*val).astype(np.float32);kv2=kv*(1-np.clip(Z['toes'][:10].max(0),0,1))
LFm=Z['LF']
for m in(LFm,Z['LB']):
    kk=kv2*(m>.5);bs=nb(Lg,11,kk+1e-7);md_=np.median(bs[kk>.5]);ff=np.clip((bs-md_)*(.85 if m is LFm else .55),-.24,.11);wl=np.clip(m,0,1)*(1-np.clip(G(Z['toes'][:10].max(0),4)*1.5,0,1));fN=fN+(ff-.25*fN)*wl
# telapak & jari tangan dekat: tonjolan jari dan celah gelap di pangkalnya diambil langsung dari foto
hz=ss(655,672,yy)*(np.maximum(Z['LF'],Z['toes'][:5].max(0))>.5);kv3=(cv2.erode((mask_old:=(cv2.imread(HERE+'/siluet.png',0)>0).astype(np.uint8)),np.ones((3,3)))*near).astype(np.float32)
Ls=nb(Lg,1.1,kv3+1e-7);dt_=np.clip((Ls-nb(Lg,11,kv3+1e-7))*.75,-.12,.09);hw_=hz*np.clip(G(kv3,2.2)*1.7-.7,0,1);HAND=dt_*hw_;fN=fN+HAND-.15*(1-ss(572,598,xx))*(1-ss(588,628,yy))*np.clip(Z['LF'],0,1)
nf=near.astype(np.float32);fE=G(fN*nf,4)/np.maximum(G(nf,4),1e-3);fN2=np.where(near,fN,fE)
sh=f0*(1-sN)+fN2*sN
# bayangan kaki di badan
occ=cv2.distanceTransform((~near).astype(np.uint8),cv2.DIST_L2,5);yy,xx=np.mgrid[0:H,0:W]
for (cx,cy,rx,ry,p) in((590,585,75,45,.30),(560,560,40,40,.12),(1262,575,38,48,.34),(1100,625,42,48,.26)):
    sh-=p*np.exp(-(((xx-cx)/rx)**2+((yy-cy)/ry)**2)**1.2)*(1-sN)*(1-sF)
kat=1-.75*(1-ss(545,590,yy.astype(np.float32)))*(xx>560)*(xx<700);sh-=kat*(.13*np.exp(-occ/10)+.06*np.exp(-occ/28))*(1-sN)*(1-sF)
of=cv2.distanceTransform((~body).astype(np.uint8),cv2.DIST_L2,5);sh-=np.where(xx>900,.09,.11)*np.exp(-of/11)*sF
sh=np.where(Mi>0,sh,0)
# lipatan nyata di kepala & kaki tetap dari foto: mulut, hidung, lipatan mata, jari
line=np.zeros((H,W),np.float32)
for P_,t_ in (([(127,744),(142,753.5),(162,760),(188,761.5),(215,759),(240,754),(265,747.5),(290,739.5),(315,731.5),(338,725),(356,721)],3.0),([(1168,706),(1185,709),(1205,708),(1228,703)],3.0)):
    l=smooth(P_);line-=(.26 if P_[0][0]<200 else .13)*np.exp(-(dl(l)/t_)**2)
hid=np.exp(-(((xx-164)/6.)**2+((yy-740)/5.)**2));line-=1.1*hid
T=sh+tex+ring*tw*np.clip(cv2.distanceTransform(Mi,cv2.DIST_L2,5)/10,.35,1)+line
v=np.exp(T*1.15);v=np.where(Mi>0,v,1);in_=cv2.erode(Mi,np.ones((3,3))).astype(np.float32);v=np.where(in_>0,v,nb(v,1.6,in_+1e-6));md=np.median(v[E>0]);v=v/md*.885
v=np.where(v>.8,.8+.2*np.tanh((v-.8)/.2*.95),v);v=np.clip(v,.12,.985)
np.save('v2.npy',v.astype(np.float32))
eye=np.zeros((H,W),np.uint8);cv2.fillPoly(eye,[np.array([(232,688),(252,668),(290,642),(314,636),(320,660),(318,690),(300,708),(270,716),(246,708)],np.int32)],1);es=G(eye.astype(np.float32),3);np.save('es.npy',es)
gr=im.mean(2);gr=np.where(gr>70,70+(gr-70)*1.2,gr);cap=np.dstack([gr*.95,gr*.975,gr])
V=np.clip(v*255,0,250);out=np.dstack([V*.965,V*.985,V]);out=out*(1-es[...,None])+np.clip(cap*1.02,0,250)*es[...,None]
rgba=np.dstack([out,a*255]).round().clip(0,255).astype(np.uint8);ys,xs=np.where(a>.02);p=30;bx=(max(0,ys.min()-p),ys.max()+p,max(0,xs.min()-p),xs.max()+p);np.save('bx.npy',bx);np.save('a.npy',a);y0,y1,x0,x1=bx;rgba=rgba[y0:y1,x0:x1];cv2.imwrite('polos.png',rgba)
al=rgba[...,3:]/255.;c=(rgba[...,:3]*al+np.array([62,78,98])*(1-al)).astype(np.uint8);
