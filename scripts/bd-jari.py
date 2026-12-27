"""v101 (web): tambah jari ke-5 di kaki belakang jauh bearded dragon (di foto aslinya tidak terlihat), renggangkan jari terkecil kaki belakang dekat, dan haluskan bayangan (dulu bergaris karena alpha dikompres).
Jalankan sekali setelah bd-lapisan.py. Teksturnya diambil dari jari panjang di sebelahnya. Koordinat memakai ukuran kulit.webp (1440x1055)."""
import numpy as np,cv2,os,sys
from PIL import Image
from scipy.interpolate import PchipInterpolator as PC
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','bearded')+'/'
A=sys.argv[1]+'/' if len(sys.argv)>1 else D   # folder lapisan asal
rd=lambda f:np.array(Image.open(A+f)).astype(np.float32);G=lambda x,s:cv2.GaussianBlur(x,(0,0),s);R=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
K=rd('kulit.webp');H,W=K.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def jalur(P,n=400):
    P=np.array(P,float);k=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];t=np.linspace(0,k[-1],n);q=np.stack([PC(k,P[:,0])(t),PC(k,P[:,1])(t)],1);return q,t/k[-1]
def pol0(P,b=.7):
    q=np.zeros((H,W),np.uint8);cv2.fillPoly(q,[np.int32(np.array(P,float)*16)],255,cv2.LINE_AA,4);return G(q.astype(np.float32)/255,b)
def koord(P):
    q,t=jalur(P);s=np.zeros((H,W),np.float32);v=np.full((H,W),99,np.float32);x0,y0=(q.min(0)-30).astype(int);x1,y1=(q.max(0)+30).astype(int);c=(slice(max(0,y0),y1),slice(max(0,x0),x1))
    d=np.hypot(xx[c][...,None]-q[:,0],yy[c][...,None]-q[:,1]);i=d.argmin(-1);g=np.gradient(q,axis=0);n=np.stack([-g[:,1],g[:,0]],1);n/=np.hypot(*n.T)[:,None]
    s[c]=t[i];v[c]=(xx[c]-q[i,0])*n[i,0]+(yy[c]-q[i,1])*n[i,1];e=((i==0)|(i==len(q)-1))&(np.abs(d.min(-1)-np.abs(v[c]))>.6);w=v[c];w[e]=99;v[c]=w;return s,v
# kaki belakang jauh (kanan). v102 (web): dirapikan - semua jari punya cakar seragam, jari terbawah (di foto hanya tonjolan) dipanjangkan,
# sambungan memakai gabungan alpha penuh supaya tidak ada celah tipis.
def jari(P,h0,h1,src,so,fase,b0,b1):
    """P = garis tengah jari, h0/h1 = setengah lebar pangkal/ujung, src = garis jari asli untuk tekstur, b0..b1 = pangkal memudar ke telapak"""
    s,v=koord(P);hw=(h0+(h1-h0)*s)*(1+.035*np.sin(s*31+fase)+.02*np.sin(s*57+fase*2))*(1-.34*R(.78,1,s));u=np.clip(v/hw,-1,1)
    a=(1-R(-.9,.9,np.abs(v)-hw))*(np.abs(v)<90)
    q,_=jalur(src);i=np.clip(s*399,0,399).astype(int);g=np.gradient(q,axis=0);n=np.stack([-g[:,1],g[:,0]],1);n/=np.hypot(*n.T)[:,None]
    x=cv2.remap(K0,(q[i,0]+u*so*n[i,0]).astype(np.float32),(q[i,1]+u*so*n[i,1]).astype(np.float32),cv2.INTER_CUBIC)*(1.07-.4*np.abs(u)**3)
    return a,x,a*R(b0,b1,s)
def cakar(P,h):
    s,v=koord(P);w=h*(1-s)**.6+.5;a=(1-R(-.8,.8,np.abs(v)-w))*(np.abs(v)<90)*R(0,.05,s+.03);return a,(86+62*np.clip(1-((v/np.maximum(w,1)-.25)/.8)**2,0,1))*(1-.25*np.exp(-s*9))
K0=K[...,0].astype(np.float32).copy();al=K[...,3]/255
isi=lambda x,a,k:G((x*a).astype(np.float32),k)/np.maximum(G(a.astype(np.float32),k),1e-3)
KW=np.where(al>.6,K0,isi(K0,(al>.6)*1.,2.5))   # warna diteruskan sedikit ke luar tepi
# ujung dua jari kiri yang terpotong rata di foto dibulatkan, tonjolan kecil lama & serpihan di antaranya dibuang
kotak=lambda x0,x1,y0,y1:((xx>x0)&(xx<x1)&(yy>y0)&(yy<y1))*1.
al=al*(1-kotak(680,740,215,250)*R(-1,1,np.hypot(xx-717,(yy-235)*1.42)-17)*(xx<717))*(1-kotak(680,740,255,292)*R(-1,1,np.hypot(xx-713,(yy-271)*1.3)-13.5)*(xx<709))
al=al*(1-pol0([(728,299),(741,293),(752,300),(764,305),(770,312),(769,322),(766,331),(763.5,340),(762,348),(728,348)]))
KS1=KW.copy();AL=al.copy();C=np.zeros_like(al);M=np.zeros_like(al)
def tempel(a,x,w):
    global KS1,AL
    bay=G(a.astype(np.float32),3.);KS1=KS1*(1-.30*np.clip(bay-a,0,1)*(AL>.5))          # bayangan tipis di sekeliling jari yang ada di depan
    KS1=KS1*(1-w)+x*w;t=np.where(AL>.02,0,1)*(a>.01);KS1=KS1*(1-t)+x*t;AL=1-(1-AL)*(1-a)
J2=jari([(818,292),(800,268),(781,245),(764,226),(755,217)],12.5,7.2,[(798,281),(755,259),(709,234)],9.,1,.0,.2)
J5=jari([(792,305),(771,311),(752,319),(735,328),(724,335)],12.6,7.0,[(800,284),(757,258),(716,236)],9.5,3,.06,.4)
for a,x,w in (J2,J5):tempel(a,x,w);M=np.maximum(M,a)
for P,h in (([(756,217.5),(750,211.5),(742,207),(734,207),(729,211)],5.8),([(707,232),(698,231),(690,233),(685,238),(683,244)],5.6),([(706,270),(698,271),(691,274),(687,280),(686,286)],5.6),([(727,333),(719,337),(712,343),(708,349),(707,355)],5.6)):
    a,x=cakar(P,h);tempel(a,x,a);C=np.maximum(C,a);M=np.maximum(M,a)
kk=(xx>670)&(xx<835)&(yy>190)&(yy<372)
S=np.where(kk,KS1,0);m=np.where(kk,M,0);cl=np.where(kk,C,0);lama=np.clip(K[...,3]/255-AL,0,1)*kk   # lama = bagian foto yang dibuang
K[...,:3]=np.where(kk[...,None],KS1[...,None],K[...,:3]);K[...,3]=np.where(kk,AL*255,K[...,3])
# kaki belakang kiri (dekat kamera): jari terkecil di foto melipat & menempel ke jari sebelahnya; diputar keluar, celahnya dibuka
SD=29;PV=(1094,840)
def pol(P,b=.7):
    q=np.zeros((H,W),np.uint8);cv2.fillPoly(q,[np.int32(np.array(P,float)*16)],255,cv2.LINE_AA,4);return G(q.astype(np.float32)/255,b)
T1=pol([(1090,822),(1099,828),(1099,850),(1091,860),(1080,866),(1075,872),(1074,888),(1071,898),(1050,896),(1050,850),(1078,832)])
HP=pol([(1078,834),(1050,850),(1050,899),(1071,899.5),(1080,889.5),(1088,882),(1093,875),(1097,866),(1099,857),(1098,851),(1093,848),(1087,841)])
def putar(a,sk=1.):
    M=cv2.getRotationMatrix2D((PV[0]*sk,PV[1]*sk),-SD,1.);return cv2.warpAffine(a.astype(np.float32),M,(a.shape[1],a.shape[0]),flags=cv2.INTER_CUBIC)
Kp=np.clip(K[...,3]/255,0,1);JA=np.clip(putar(Kp*T1),0,1);JS=np.clip(putar(K[...,0]*T1)/np.maximum(putar(T1),.05),0,255)
sisa=Kp*(1-HP);dd=cv2.distanceTransform((sisa>.5).astype(np.uint8),cv2.DIST_L2,5);tepi=1-.38*np.exp(-dd/2.2)*G(HP,3).clip(0,.5)*2
KS=K[...,0]*tepi;w1=JA*R(-3,9,np.hypot(xx-PV[0],yy-PV[1])-4)
NA=np.maximum(sisa,JA);KS=np.where(sisa>.02,KS*(1-w1)+JS*w1,JS);dk=(xx>1010)&(xx<1130)&(yy>800)&(yy<930)
K[...,:3]=np.where(dk[...,None],KS[...,None],K[...,:3]);K[...,3]=np.where(dk,NA*255,K[...,3])
sv=lambda a,f,**k:Image.fromarray(np.rint(np.clip(a,0,255)).astype(np.uint8)).save(D+f,method=6,**k)
sv(K,'kulit.webp',quality=90,alpha_quality=100)
z=lambda a:cv2.resize(a.astype(np.float32),(1010,740),interpolation=cv2.INTER_AREA)
mm=z(m)
a=rd('area.webp');a[...,0]=np.maximum(a[...,0],mm*255);a[...,1]*=1-mm;dz=z(dk)>.5;JZ=z(JA);HZ=z(HP);a[...,0]=np.where(dz,np.maximum(a[...,0],JZ*255),a[...,0]);sv(a,'area.webp',quality=92)
b=rd('bantu.webp');b[...,0]=np.maximum(b[...,0],mm*255);b[...,1]*=1-mm;hal=z(G((S*m).astype(np.float32),4)/np.maximum(G(m.astype(np.float32),4),1e-2));b[...,2]=b[...,2]*(1-mm)+hal*mm;KZ=1010/1440;b[...,0]=np.where(dz,np.maximum(b[...,0]*(1-HZ),JZ*255),b[...,0]);hj=np.clip(putar(b[...,2]*z(T1),KZ)/np.maximum(putar(z(T1),KZ),.05),0,255);b[...,2]=np.where(dz,b[...,2]*(1-JZ)+hj*JZ,b[...,2]);b[...,1]=np.where(dz,b[...,1]*(1-JZ),b[...,1]);sv(b,'bantu.webp',quality=92)
f=rd('kaki.webp');f[...,1]*=1-z((m*(1-cl)).astype(np.float32));f[...,1]=np.maximum(f[...,1],z(G(cl.astype(np.float32),1.2))*255);ck=putar(f[...,1]*z(T1),KZ);f[...,1]=np.where(dz,np.maximum(f[...,1]*(1-HZ),ck),f[...,1]);sv(f,'kaki.webp',quality=95)
# bayangan (rumus sama dengan bd-lapisan.py), alpha tanpa kompresi supaya memudar halus
W2,H2=2020,1480;x=cv2.resize(K[...,3]/255,(W2,H2));q1=W2/1440;PB=round(W2*.075);gs=lambda dx,dy:cv2.warpAffine(x,np.float32([[1,0,dx*q1+PB],[0,1,dy*q1+PB]]),(W2+2*PB,H2+2*PB))
sd=1-(1-G(gs(7,12),9*q1)*.85)*(1-G(gs(22,38),25*q1)*.55)*(1-G(gs(34,58),52*q1)*.40);y2,x2=np.mgrid[0:H2+2*PB,0:W2+2*PB];sd*=np.clip((H2+2*PB-y2)/40,0,1)*np.clip((W2+2*PB-x2)/40,0,1)
sd=cv2.resize(sd.astype(np.float32)*255,(414,317),interpolation=cv2.INTER_AREA);o=np.zeros((317,414,4),np.float32);o[...,3]=sd;sv(o,'bayang.webp',quality=60,alpha_quality=100)
