"""Lukis ulang axolotl dari foto dasar (garis tepi & pose dari foto), lalu pisahkan jadi lapisan untuk axo-foto.js.
Pakai: python3 scripts/axo-lapisan.py foto.png   (butuh opencv-python-headless, numpy, scipy, Pillow)
Hasil: assets/axolotl/*.webp, dan XF_META dicetak untuk disalin ke axo-foto.js. Foto 1920x1920 latar hitam, kepala ke kanan;
semua titik di bawah diukur khusus untuk foto itu. Insang, kaki sisi jauh, jari, kulit & sirip digambar ulang."""
import sys,os,json
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','axolotl');os.makedirs(OUT,exist_ok=True)
import cv2,numpy as np
# ---- garis (dari foto) ----
from scipy.ndimage import gaussian_filter1d as gf
kk=1.7
a=lambda s:np.array([[float(v) for v in p.split(',')] for p in s.split()])
P=lambda s:a(s)*kk
K=lambda s:(a(s)/3.3+(1360,700))*kk     # pembesaran kepala
B4=lambda s:(a(s)/4+(840,890))*kk       # kaki belakang
D4=lambda s:((a(s)-(680,0))/4+(1380,960))*kk   # kaki depan
g=cv2.GaussianBlur(cv2.imread(sys.argv[1]).max(2).astype('float32'),(0,0),1.2)>22
n,lb,st,_=cv2.connectedComponentsWithStats(g.astype('uint8'));g=lb==1+np.argmax(st[1:,4]);xs=np.arange(66,1817);at=np.zeros(len(xs));bw=np.zeros(len(xs))
for i,x in enumerate(xs):
    y=np.where(g[:,x])[0];at[i]=y[0];L_=np.split(y,np.where(np.diff(y)>1)[0]+1);c_=np.interp(x,[66,700,1100,1800],[800,800,870,935]);bw[i]=min(L_,key=lambda q:0 if q[0]<=c_<=q[-1] else min(abs(q-c_)))[-1]
def jembatan(v,x0,x1):
    i,j=x0-66,x1-66;s0=(v[i]-v[i-12])/12;s1=(v[j+12]-v[j])/12;t=np.linspace(0,1,j-i+1);L=j-i;v[i:j+1]=(2*t**3-3*t**2+1)*v[i]+(t**3-2*t**2+t)*L*s0+(-2*t**3+3*t**2)*v[j]+(t**3-t**2)*L*s1
jembatan(at,1392,1500);jembatan(bw,908,996);jembatan(bw,1416,1494);jembatan(at,150,330);jembatan(bw,100,330)   # insang, kaki, sobekan sirip
at=gf(at,9,mode='nearest');b2=gf(bw,9,mode='nearest')
s=slice(16,-20,14);UJK=np.array([[1803,914],[1812,926],[1818,942],[1813,957],[1802,968]],float)
ATAS=np.c_[xs,at][s]*kk;BAWAH_=np.c_[xs,b2][s]*kk
PENUH=np.r_[P('64,800 68,789'),ATAS,UJK*kk,BAWAH_[::-1],P('69,811')]
Ux=np.array([40,160,250,420,600,800,950,1100,1200,1270,1340,1400,1450]);Uy=np.array([799,792,783,763,750,746,745,747,750,0,0,0,0.])
for q,o in((9,30),(10,18),(11,6),(12,-6)):Uy[q]=at[Ux[q]-66]+o
Lx=np.array([900,852,790,690,570,430,260,160,40]);Ly=np.array([0,0,892,864,838,816,806,803,801.]);Ly[0]=b2[900-66]+8;Ly[1]=b2[852-66]-3
i=ATAS[:,0]>1470*kk;j=BAWAH_[:,0]>915*kk
BADAN=np.r_[np.c_[Ux,Uy]*kk,ATAS[i]-(0,45),(UJK+[(10,-30),(35,-18),(40,0),(35,18),(10,32)])*kk,BAWAH_[j][::-1]+(0,45),np.c_[Lx,Ly]*kk]   # sisi luar dilebihkan, dipotong siluet
MULUT=K('1498,838 1462,868 1415,892 1360,908 1290,916 1215,908 1140,893 1082,876')
MATA=K('1300,690')[0];HIDUNG=K('1462,772')[0]
KDN=D4('905,-60 1020,-60 1072,60 1068,180 1058,300 1050,480 1034,650 1016,770 1000,850 965,900 915,895 882,850 866,750 868,640 888,480 890,300 874,170 872,60')
JDN=[D4('905,850 872,915 838,945 792,966'),D4('925,870 900,960 872,1030 838,1088'),D4('950,880 962,960 958,1050 928,1138'),D4('975,860 1015,930 1045,1000 1068,1080')]
KBN=B4('400,-60 520,-20 590,120 590,270 550,430 500,580 448,720 425,800 370,850 290,850 225,790 215,710 262,610 322,500 348,340 338,180 345,40')
JBN=[B4('260,690 200,725 130,755 58,786'),B4('255,760 205,830 150,885 92,925'),B4('285,800 262,890 225,960 178,1018'),B4('335,810 330,910 318,1000 296,1082'),B4('385,790 408,890 416,990 402,1090')]
INSANG_J=[(K('655,350 612,240 575,130 552,20 548,-85'),17,5,86,26),
 (K('505,310 458,190 425,75 400,-20 385,-105'),17,5,84,24)]
INSANG_D=[(K('540,560 468,470 395,360 333,238 280,110 238,-20'),21,5,104,30),
 (K('520,785 440,806 350,792 262,748 182,680'),19,5,92,26),
 (K('515,672 425,622 330,545 238,448 158,340 100,232'),21,5,108,28)]
def jauh_(p,pusat,ke,sk,rot):      # kaki sisi jauh: searah kaki dekat, digeser & diputar sedikit
    q=(np.asarray(p)-pusat)*(sk,sk);c,s_=np.cos(rot),np.sin(rot);return np.c_[q[:,0]*c+q[:,1]*s_,-q[:,0]*s_+q[:,1]*c]+ke
PD,QD=D4('970,60')[0],P('1518,962')[0];PB,QB=B4('470,60')[0],P('1046,922')[0]
KDJ=jauh_(KDN,PD,QD,.90,.16);JDJ=[jauh_(p,PD,QD,.90,.16) for p in JDN];TDJ=jauh_(D4('945,720'),PD,QD,.90,.16)[0]
KBJ=jauh_(KBN,PB,QB,.90,.10);JBJ=[jauh_(p,PB,QB,.90,.10) for p in JBN];TBJ=jauh_(B4('380,620'),PB,QB,.90,.10)[0]
# ---- alat gambar ----
import cv2,numpy as np,time
from scipy import ndimage as nd, sparse as sp
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree
from scipy.interpolate import splprep,splev
S=1.;OX,OY=20,950;W,H=3180,1260;rng=np.random.default_rng(7)
T=lambda p:(np.asarray(p,float)-(OX,OY))*S
B=lambda a,s:cv2.GaussianBlur(a.astype('float32'),(0,0),s*S)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
Y,X=np.mgrid[0:H,0:W].astype('float32');X=X/S+OX;Y=Y/S+OY
def halus(p,tutup,s=1.2):
    p=np.asarray(p,float);q=np.r_[p,p[:1]] if tutup else p
    if len(q)<4:
        u=np.linspace(0,1,90);n_=np.linspace(0,1,len(q));return np.stack([np.polyval(np.polyfit(n_,q[:,k],len(q)-1),u) for k in(0,1)],1)
    t,_=splprep(q.T,s=len(q)*s**2,k=3,per=tutup);return np.stack(splev(np.linspace(0,1,len(q)*14),t),1)
def isi(p,s=1.2,lurus=False):
    a=np.zeros((H,W),'uint8');q=T(p if lurus else halus(p,True,s));cv2.fillPoly(a,[np.int32(q*16)],255,cv2.LINE_AA,4);return a/255.
def garis(ps,s=.8,lurus=False):
    a=np.full((H,W),255,'uint8')
    for p in ps:cv2.polylines(a,[np.int32(np.round(T(p if lurus else halus(p,False,s))))],False,0,1,cv2.LINE_8)
    d=cv2.distanceTransform(a,cv2.DIST_L2,5)/S;return cv2.GaussianBlur(d,(0,0),1.5)
def gembung(m,c=4):   # bentuk menggembung dari siluet: akar solusi Poisson
    w,h=W//c,H//c;k=cv2.resize(m.astype('float32'),(w,h),interpolation=cv2.INTER_AREA)>.5;id_=-np.ones((h,w),int);n=k.sum();id_[k]=np.arange(n);ys,xs=np.where(k);r=[np.arange(n)];cc=[np.arange(n)];v=[np.full(n,4.)]
    for dy,dx in((0,1),(1,0),(0,-1),(-1,0)):
        yy,xx=ys+dy,xs+dx;ok=(yy>=0)&(yy<h)&(xx>=0)&(xx<w);j=np.where(ok,id_[np.clip(yy,0,h-1),np.clip(xx,0,w-1)],-1);g=j>=0;r.append(np.arange(n)[g]);cc.append(j[g]);v.append(np.full(g.sum(),-1.))
    f=spsolve(sp.csr_matrix((np.concatenate(v),(np.concatenate(r),np.concatenate(cc))),(n,n)),np.full(n,(c/S)**2*2.));o=np.zeros((h,w),'float32');o[k]=f
    return cv2.GaussianBlur(np.sqrt(np.maximum(cv2.resize(o,(W,H),interpolation=cv2.INTER_CUBIC),0)+.5),(0,0),c*.6)
def ns(s,a=1,sy=None):
    sy=sy or s;n=cv2.resize(rng.standard_normal((int(H/(sy*S))+3,int(W/(s*S))+3)).astype('float32'),(W,H),interpolation=cv2.INTER_CUBIC);return n*a
def sisik(m,uk,an=0.,rasio=1.,acak=.45):  # sisik kulit kecil (Worley); uk boleh peta ukuran
    ys,xs=np.where(m);x,y=xs/S,ys/S;ca,sa=np.cos(an),np.sin(an);p,q=x*ca+y*sa,(-x*sa+y*ca)*rasio;g=uk
    gx,gy=np.meshgrid(np.arange(p.min()-3*g,p.max()+3*g,g),np.arange(q.min()-3*g,q.max()+3*g,g*.866));gx[1::2]+=g/2;pts=np.c_[(gx+rng.uniform(-acak,acak,gx.shape)*g).ravel(),(gy+rng.uniform(-acak,acak,gx.shape)*g).ravel()]
    d,i=cKDTree(pts).query(np.c_[p,q],k=2,workers=-1);o=np.zeros((H,W),'float32');o[ys,xs]=np.clip((d[:,1]-d[:,0])/g,0,.55)/.55;r=np.zeros((H,W),'float32');r[ys,xs]=rng.random(len(pts))[i[:,0]]
    return o,r
Lg=np.array([-.42,-.56,.715]);Lg/=np.linalg.norm(Lg);Hf=Lg+[0,0,1];Hf/=np.linalg.norm(Hf)
def sinar(z,kil=(40,.10),amb=.60):
    gy,gx=np.gradient(z.astype('float32'));gx*=S;gy*=S;n=1/np.sqrt(gx*gx+gy*gy+1);d=(-gx*Lg[0]-gy*Lg[1]+Lg[2])*n;s=np.clip((-gx*Hf[0]-gy*Hf[1]+Hf[2])*n,0,1)
    return amb+.44*np.clip(d,0,1)+.16*np.minimum(d,0)-.20*(1-n)**1.5, s**kil[0]*kil[1]
# ---- lukisan ----
t0=time.time()
def tabung(p,r0,r1,ex=1.,n=90):
    q=halus(p,False,0);q=np.stack([np.interp(np.linspace(0,1,n),np.linspace(0,1,len(q)),q[:,k]) for k in(0,1)],1);o=np.zeros((H,W),'float32')
    for (x,y),u in zip(q,np.linspace(0,1,n)):
        rr=max(r1+(r0-r1)*(1-u)**ex,.9);a0,a1=max(int((x-rr-OX)*S)-1,0),int((x+rr-OX)*S)+2;b0,b1=max(int((y-rr-OY)*S)-1,0),int((y+rr-OY)*S)+2
        d=1-((X[b0:b1,a0:a1]-x)**2+(Y[b0:b1,a0:a1]-y)**2)/rr**2;o[b0:b1,a0:a1]=np.maximum(o[b0:b1,a0:a1],rr*np.sqrt(np.clip(d,0,1)))
    return o
def benjol(c_,ax,ay,an,t):
    c,s_=np.cos(an),np.sin(an);u=((X-c_[0])*c+(Y-c_[1])*s_)/ax;v=(-(X-c_[0])*s_+(Y-c_[1])*c)/ay;return t*np.sqrt(np.clip(1-u*u-v*v,0,1))
kul=lambda:ns(60,1.0)+ns(22,.32)+ns(7,.05)
def cahaya(z,kil=(42,.10),amb=.63):
    sh,sk=sinar(z,kil,amb);return sh+sk*.8+sinar(B(z,6),(18,.07))[1]
# ---------- badan & kepala ----------
mp=isi(PENUH,1.2);mb=isi(BADAN,1.)*mp;z=gembung(mb>.5)*.92
z+=B(benjol(MATA+(-4,-4),70,46,.45,13),11)+B(benjol(K('1330,790')[0],130,70,.35,9),22)+B(benjol(K('900,620')[0],260,150,.2,12),40)
dm=garis([MULUT],.6);pud=ss(K('1075,0')[0,0],K('1180,0')[0,0],X)
z+=pud*(-4.5*np.exp(-(dm/4.2)**2)+2.6*np.exp(-((dm-12)/8)**2))
rus=np.zeros((H,W),'float32')
for q_,x0 in enumerate(np.linspace(1035,1405,10)*1.7):
    d=np.abs(X-(x0-(Y-920*1.7)*.16+10*np.sin((Y-800*1.7)/90+q_)));rus+=np.exp(-(d/13)**2)*(.75+.25*np.sin(q_*2.1))
rus*=ss(815*1.7,870*1.7,Y)*(1-ss(970*1.7,1015*1.7,Y));rus=B(rus,3);z-=2.8*rus
z+=-2.2*np.exp(-(garis([P('330,790 500,785 700,790 860,805')])/12)**2)*(1-ss(700*1.7,880*1.7,X))
GUL=K('520,470 590,560 640,680 600,790 560,900 540,1010');dg=garis([GUL],1.);gl=ss(K('0,470')[0,1],K('0,600')[0,1],Y)*(1-ss(K('0,900')[0,1],K('0,1010')[0,1],Y));z+=(-4*np.exp(-(dg/13)**2)+2*np.exp(-((dg-28)/16)**2))*gl
z+=kul()
z=B(z,2.2);BD=cahaya(z)-pud*(.30*np.exp(-(dm/3.2)**2)+.07*np.exp(-dm/12))-.05*np.exp(-(dg/11)**2)*gl-.012*rus
# ---------- sirip ----------
ms=mp;dsb=cv2.distanceTransform((mb<.5).astype('uint8'),cv2.DIST_L2,5);dst=cv2.distanceTransform((ms>.5).astype('uint8'),cv2.DIST_L2,5)
ga=cv2.resize(rng.standard_normal((5,130)).astype('float32'),(W,H),interpolation=cv2.INTER_CUBIC);Mx=(X-OX+(Y-OY)*.55).astype('float32');ga=cv2.remap(ga,np.clip(Mx*.75,0,W-1),(Y-OY).astype('float32'),cv2.INTER_LINEAR)
zs=ns(160,6)+ns(70,1.2)+B(ga,3)*.9;ls,_=sinar(zs,(20,0),.66)
SR=ls*.90-.0-.05*ss(0,170,dsb)+.06*np.exp(-((dst-7)/6)**2)-.05*np.exp(-((dst-22)/9)**2)+B(ga,4)*.008+ns(160,.010)
AS=np.clip(.94-.24*ss(10,170,dsb)+.10*np.exp(-(dst/10)**2),0,1)
# ---------- kaki ----------
def kaki(g,jari,r0,r1,gp=.95,uj=1.,tp=None):
    m=isi(g,1.5);J=[tabung(p,r0*k,r1*k,.9) for p,k in zip(jari,uj if np.ndim(uj) else [uj]*9)]
    sel=np.zeros((H,W),'float32')
    for p,q in zip(jari[:-1],jari[1:]):
        e=lambda c,u:np.array([np.interp(u,np.linspace(0,1,len(c)),c[:,k]) for k in(0,1)]);A0,A1,B0,B1=p[0],e(p,.42),q[0],e(q,.42);C=(e(p,.20)+e(q,.20))/2;t_=np.linspace(0,1,20)[:,None]
        sel=np.maximum(sel,isi(np.r_[[A0],(1-t_)**2*A1+2*t_*(1-t_)*C+t_*t_*B1,[B0]],0,True))
    hj=np.max(J,0);mj=ss(0,1,B((hj>0).astype('float32'),.8));pl=ss(0,1,tp) if tp is not None else 0;G=gembung(np.maximum(np.maximum(m,mj),sel)>.5)*gp;zb=G*(1-pl)+np.minimum(G,13+.30*G)*pl;zb=B(zb,3);k_=6.;z=k_*np.logaddexp(zb/k_,hj*1.15/k_)+kul()*.6
    T2=np.sort(np.stack(J),0);al=B(np.exp(-((T2[-1]-T2[-2])/4.)**2)*(T2[-2]>2)*(1-np.minimum(cv2.distanceTransform((m>.5).astype('uint8'),cv2.DIST_L2,5)/16,1)),2);z-=1.5*al;z=B(z,1.6)
    M=np.maximum(np.maximum(m,mj),sel);return M,cahaya(z,(36,.10),.62)-.05*al
tl=lambda x0,y0,dx,dy,L:((X-x0)*dx+(Y-y0)*dy)/L
# ---------- insang ----------
def pita(v,m,p,r,c,a=1.):      # helai meruncing
    d=np.gradient(p,axis=0);n_=np.stack([-d[:,1],d[:,0]],1)/(np.hypot(*d.T)[:,None]+1e-6);q=np.r_[p+n_*r[:,None],(p-n_*r[:,None])[::-1]]-(OX,OY)
    cv2.fillPoly(v,[np.int32(q*16)],float(c),cv2.LINE_AA,4)
    if m is not None:cv2.fillPoly(m,[np.int32(q*16)],255,cv2.LINE_AA,4)
def insang(p,r0,r1,ki,ka,gelap=1.):
    q=halus(p,False,0);q=np.stack([np.interp(np.linspace(0,1,200),np.linspace(0,1,len(q)),q[:,k]) for k in(0,1)],1);tg=np.gradient(q,axis=0);tg/=np.hypot(*tg.T)[:,None]
    v=np.zeros((H,W),'uint8');m=np.zeros((H,W),'uint8');pj=np.hypot(*np.diff(q,axis=0).T).sum()
    L_=[]
    for lap in range(3):
        for sd,pn in((-1,ki),(1,ka)):
            n=int(pj/(4.3 if pn>60 else 5.6))
            for k in range(n):
                u=.07+.93*(k+rng.random())/n;L_.append((lap,u,sd,pn))
    L_.sort(key=lambda t:(t[0],t[1]))
    for lap,u,sd,pn in L_:
        i=min(int(u*199),199);t=tg[i];nr=np.array([-t[1],t[0]])*sd;pr=(.50+.5*np.sin(np.pi*min(u*1.25,1)**.8))*(1-.50*u**2.5)
        l=pn*1.28*pr*rng.uniform(.55,1.15)*(1.,.92,.78)[lap];an=rng.uniform(.34,.78)+.48*u;d=nr*np.cos(an)+t*np.sin(an);lk=rng.uniform(-.1,.55)*sd*-1
        s_=np.linspace(0,1,16);th=np.arctan2(d[1],d[0])+lk*s_**1.5*-1+.25*np.sin(s_*5+rng.random()*6)*s_;st=np.stack([np.cos(th),np.sin(th)],1)*l/16;pp=q[i]+nr*(r1+(r0-r1)*(1-u))*.45+np.cumsum(st,0)
        r=(2.9*(1-s_)**.9+.22)*(1 if pn>60 else .9)*rng.uniform(.85,1.15);c=(158,186,212)[lap]+rng.uniform(-12,12)
        pita(v,m,pp+(1.6,2.0),r*1.22+.12,c*.72);pita(v,m,pp,r,c);pita(v,None,pp+(-.7,-.9),r*.42,min(c*1.13,250))
    ht=tabung(p,r0,r1,.9,160);mt=ss(0,1,B((ht>0).astype('float32'),.8));vt=cahaya(ht*1.05+kul()*.5,(30,.10),.62)
    pin=np.exp(-((ht-0)/5.)**2)*mt;vt-=.12*pin
    globals()['MT']=mt;v=v/255.;m=m/255.;v=cv2.GaussianBlur(v.astype('float32'),(0,0),.6);return np.maximum(m,mt).astype('float32'),(v/np.maximum(m,.3)*(1-mt)*np.minimum(m+1e-3,1)/np.maximum(m,1e-3) if 0 else v*(1-mt))+vt*mt
# ---------- susun ----------
gf=np.zeros((H,W),'float32');gs=gf.copy();lg=gf.copy();MT=gf;val=np.zeros((H,W),'float32');A=np.zeros((H,W),'float32');lab=np.zeros((H,W),'uint8');C=np.zeros((H,W),'float32')
def tumpuk(m,v,ao=0,l=0,wt=1.,ps=1,r1=9,r2=30,geser=(10,20)):
    global val,A,lab,C
    C=1-(1-C)*(1-m)
    if ao:
        k=(m>.5).astype('uint8');d=cv2.distanceTransform(1-k,cv2.DIST_L2,5);d2=cv2.distanceTransform(1-cv2.warpAffine(k,np.float32([[1,0,geser[0]],[0,1,geser[1]]]),(W,H)),cv2.DIST_L2,5)
        val=val*(1-wt*ao*.45*np.exp(-d/r1))*(1-wt*ao*.36*np.exp(-d2/r2))
    global gf,gs,lg
    ins=l in(3,8);gf=gf*(1-m)+(m-np.minimum(MT,m) if ins else 0);gs=gs*(1-m)+(MT if ins else 0);lg=lg*(1-m)+(m if l in(1,2,6,7) else 0)
    val=val*(1-m)+(v*m if ps else v);A=np.maximum(A,m);lab[m>.5]=l
gb=1-.42*np.exp(-dsb/22)
m,v=kaki(KBJ,JBJ,12,5.6,tp=tl(*TBJ,-.2,.98,55));tumpuk(m,v*.90*gb,0,1)
m,v=kaki(KDJ,JDJ,11.5,5.6,tp=tl(*TDJ,.16,.98,55));tumpuk(m,v*.90*gb,0,2)
for k_,g in enumerate(INSANG_J):m,v=insang(*g);tumpuk(m,v*.94,.25 if k_ else 0,3,ps=0,r2=14)
# sirip di belakang badan, sedikit tembus

# badan: tepi punggung & ekor melebur ke sirip
din=cv2.distanceTransform((mb>.5).astype('uint8'),cv2.DIST_L2,5);F=((ms>.5)&(mb<.5)).astype('uint8');dF=cv2.distanceTransform(1-F,cv2.DIST_L2,5);yb=np.interp(X[0],[64*1.7,400*1.7,850*1.7],[800*1.7,795*1.7,850*1.7])[None];atas=Y<yb;lb=np.where(atas,52,30);rp=np.where(atas,1-ss(1230*1.7,1395*1.7,X),1-ss(740*1.7,850*1.7,X));mb2=B(ss(0,1,(dF-dsb)/lb),3);mb2=np.where(mb>.5,1-(1-mb2)*rp,mb*(1-rp)+mb2*rp)
tp_=((din<np.where(X>1250*1.7,11,6))&(dsb<8)&((dF>10)|(X>1250*1.7))).astype('uint8');BD=np.where(tp_>0,cv2.GaussianBlur(cv2.inpaint((np.clip(BD,0,1.2)/1.2*255).astype('uint8'),tp_,4,cv2.INPAINT_TELEA),(0,0),2.5)/255.*1.2,BD)
wb=np.where(F>0,mb2,np.where(dF<60,np.maximum(mb2,1-rp),1.));campur=SR*(1-.04*np.exp(-dsb/40))*(1-wb)+BD*wb
val=val*(1-ms)+campur*ms;A=np.maximum(A*(1-ms)+ms*(AS*(1-wb)+wb),0);C=1-(1-C)*(1-ms);lab[ms>.5]=4;lab[mb>.5]=5;gf=gf*(1-ms);gs=gs*(1-ms);lg=lg*(1-ms)
val=np.where(dm>0,val,val)
wl=np.maximum(ss(0,1,(Y-D4('0,20')[0,1])/75),ss(-28,0,dsb-din));m,v=kaki(KDN,JDN,12.5,6,tp=tl(*D4('945,720')[0],0,1,60));tumpuk(m*wl,v,.6,6,ss(0,1,(Y-D4('0,60')[0,1])/90),r1=7,r2=22)
wh=np.maximum(ss(0,1,(Y-B4('0,-10')[0,1])/75),ss(-28,0,dsb-din));m,v=kaki(KBN,JBN,13.5,6,tp=tl(*B4('380,620')[0],-.3,.95,60));tumpuk(m*wh,v,.6,7,ss(0,1,(Y-B4('0,20')[0,1])/90),r1=7,r2=22)
# rongga di pangkal insang
ro=isi(K('500,560 420,600 380,720 400,830 500,850 545,780 560,660'),1.);val*=1-.22*B(ro,14)
for g in INSANG_D:m,v=insang(*g);tumpuk(m,v,.5,8,ps=0,r1=6,r2=20,geser=(8,16))
# pangkal tiga batang insang melebur ke kepala
pk=B(isi(K('520,520 575,540 590,670 575,800 520,815 500,760 497,690 492,610'),1.),9);val=val*(1-pk*.95)+BD*.97*pk*.95
def oval(x,y,ax,ay,an,bl=.8):
    a_=np.zeros((H,W),'uint8');cv2.ellipse(a_,(int((x-OX)*16),int((y-OY)*16)),(int(ax*16),int(ay*16)),an,0,360,255,-1,cv2.LINE_AA,4);return B(a_/255.,bl)
val=val/np.maximum(C,.02);EX,EY=MATA;val*=1-.10*oval(EX+2,EY+4,32,33,0,7);val*=1-.62*oval(*HIDUNG,5.4,3.6,30,1.4)

# ---- lapisan ----
from PIL import Image
rs=lambda a,w,h,m=cv2.INTER_AREA:cv2.resize(a.astype('float32'),(w,h),interpolation=m);u8=lambda a:np.clip(a+.5,0,255).astype('uint8')
LW,LH=1600,round(1600*H/W);U=LW/W
Ai=A>.35;idx=nd.distance_transform_edt(~cv2.erode(Ai.astype('uint8'),np.ones((3,3))).astype(bool),return_indices=True)[1];is_=lambda a:a[idx[0],idx[1]]
gl=sinar(B(z,7),(26,1.),.6)[1]*(1-ss(0,1,1-wb))*(mb>.5)*(1-lg)*(1-np.clip(gf+gs,0,1));gl+=lg*.25*ss(.86,1.02,val)+gs*.30*ss(.86,1.02,val)
AA=rs(A,LW,LH)
def simpan(p,q,n,aq=92):Image.fromarray(u8(np.dstack(p))).save(n,quality=q,alpha_quality=aq,method=6,exact=True)
simpan([rs(is_(np.clip(val,0,1.15)),LW,LH)/1.15*255,rs(is_(gl),LW,LH)*255,rs(is_(gl),LW,LH)*255,AA*255],90,OUT+'/kulit.webp')
pt=K('545,680')[0];gsf=gs*ss(10,120,np.hypot(X-pt[0],Y-pt[1]))
# jenis: R bulu insang, G tangkai insang, B sirip
fin=np.where(ms>.5,1-wb,0)*(1-lg)*(1-np.clip(gf+gs,0,1))
simpan([rs(is_(gf),LW,LH)*255,rs(is_(gsf),LW,LH)*255,rs(is_(fin),LW,LH)*255],88,OUT+'/jenis.webp')
# peta: R punggung->perut, G kaki, B jarak ke pangkal jari
xs_=X[0];yt=np.full(W,np.nan);yb_=yt.copy()
for i in range(W):
    y=np.where(mb[:,i]>.5)[0]
    if len(y):yt[i],yb_[i]=y[0],y[-1]
ok=~np.isnan(yt);f1=lambda a:nd.gaussian_filter1d(np.interp(np.arange(W),np.where(ok)[0],a[ok]),25)
yt,yb_=f1(yt),f1(yb_);t=np.clip(((Y-OY)-yt[None])/np.maximum(yb_-yt,30)[None],0,1);t=t*(1-lg)+.40*lg
uj=np.zeros((H,W),'float32')
for J in(JDN,JBN,JDJ,JBJ):
    for p in J:
        e=p[-1];uj=np.maximum(uj,1-ss(0,95,np.hypot(X-e[0],Y-e[1])))
hw,hh=LW//2,LH//2;simpan([rs(t,hw,hh)*255,rs(lg,hw,hh)*255,rs(uj*lg,hw,hh)*255],84,OUT+'/peta.webp')
bs=cv2.GaussianBlur(cv2.warpAffine(rs(A,LW//4,LH//4),np.float32([[1,0,2],[0,1,5]]),(LW//4,LH//4)),(0,0),3)*.55;o=np.zeros_like(bs);simpan([o,o,o,bs*255],60,OUT+'/bayang.webp',70)
# ---- alas: kulit di bawah insang (untuk insang yang bergerak); lukisan yang sama, tanpa insang & bayangannya
_g=dict(globals());_s=open(os.path.abspath(__file__)).read();_s=_s[_s.index('# ---- garis (dari foto) ----'):_s.index('# ---- lapisan '+'----')].replace('    C=1-(1-C)*(1-m)\n','    if l in(3,8):return\n    C=1-(1-C)*(1-m)\n')
N={'sys':sys,'os':os};exec('import cv2,numpy as np\n'+_s,N)
ax0,ay0,aw,ah=1080,28,290,397;vA,AA2,wb2=N['val'],N['A'],N['wb'];g2=sinar(B(N['z'],7),(26,1.),.6)[1]*(1-ss(0,1,1-wb2))*(N['mb']>.5)*(1-N['lg'])+N['lg']*.25*ss(.86,1.02,vA)
i2=nd.distance_transform_edt(~cv2.erode((AA2>.35).astype('uint8'),np.ones((3,3))).astype(bool),return_indices=True)[1];pt_=lambda a:rs(a[i2[0],i2[1]],LW,LH)[ay0:ay0+ah,ax0:ax0+aw]
simpan([pt_(np.clip(vA,0,1.15))/1.15*255,pt_(g2)*255,pt_(g2)*255,rs(AA2,LW,LH)[ay0:ay0+ah,ax0:ax0+aw]*255],88,OUT+'/alas.webp')
meta=dict(W=LW,H=LH,U=round(U,5),ox=OX,oy=OY,mata=[float(v) for v in MATA],akar=[float(v) for v in pt])
meta['alas']=[ax0,ay0,aw,ah];ys,xs=np.where(AA>.1);meta['kotak']=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())]
print('const XF_META='+json.dumps(meta,separators=(',',':'))+';')
