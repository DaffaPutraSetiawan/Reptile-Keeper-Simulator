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
def koord(P):
    q,t=jalur(P);s=np.zeros((H,W),np.float32);v=np.full((H,W),99,np.float32);x0,y0=(q.min(0)-30).astype(int);x1,y1=(q.max(0)+30).astype(int);c=(slice(max(0,y0),y1),slice(max(0,x0),x1))
    d=np.hypot(xx[c][...,None]-q[:,0],yy[c][...,None]-q[:,1]);i=d.argmin(-1);g=np.gradient(q,axis=0);n=np.stack([-g[:,1],g[:,0]],1);n/=np.hypot(*n.T)[:,None]
    s[c]=t[i];v[c]=(xx[c]-q[i,0])*n[i,0]+(yy[c]-q[i,1])*n[i,1];e=((i==0)|(i==len(q)-1))&(np.abs(d.min(-1)-np.abs(v[c]))>.6);w=v[c];w[e]=99;v[c]=w;return s,v
s,v=koord([(818,292),(800,268),(781,245),(764,226),(753,215)])
hw=(12.5-4.2*s)*(1+.05*np.sin(s*26)+.03*np.sin(s*47+1));u=v/hw
toe=1-R(-.9,.9,np.abs(v)-hw);toe*=(np.abs(v)<90)*(1-R(.96,1,s))
q,_=jalur([(798,281),(755,259),(709,234)]);i=np.clip(s*399,0,399).astype(int);g=np.gradient(q,axis=0);n=np.stack([-g[:,1],g[:,0]],1);n/=np.hypot(*n.T)[:,None]
o=np.clip(u,-1,1)*7.5;tx=cv2.remap(K[...,0],(q[i,0]+o*n[i,0]).astype(np.float32),(q[i,1]+o*n[i,1]).astype(np.float32),cv2.INTER_CUBIC)
tx=tx*(1.08-.42*np.abs(np.clip(u,-1,1))**3)
cs,cv=koord([(756,218),(748,210),(739,206),(731,207),(726,212)]);ch=6.2*(1-cs)**.62+.6;cl=(1-R(-.8,.8,np.abs(cv)-ch))*(np.abs(cv)<90)
ct=88+62*np.clip(1-((cv/np.maximum(ch,1)-.25)/.8)**2,0,1)
m=np.maximum(toe,cl);S=np.where(cl>.5,ct,tx);S=G(S.astype(np.float32),.45);S=np.where(m>.01,S,0)
# pangkal jari menyatu dengan telapak; di atasnya jari berada di belakang telapak
al=K[...,3]/255;w=1-al
muka=toe*R(.0,.16,s);w=np.maximum(w,muka*R(.1,.5,1-np.abs(np.clip(u,-1,1))**6))*m
na=np.maximum(al,m);base=np.where(al[...,None]>.02,K[...,:3],S[...,None])
K[...,:3]=base*(1-w[...,None])+S[...,None]*w[...,None];K[...,3]=na*255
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
f=rd('kaki.webp');f[...,1]=np.maximum(f[...,1],z(G(cl.astype(np.float32),1.2))*255);ck=putar(f[...,1]*z(T1),KZ);f[...,1]=np.where(dz,np.maximum(f[...,1]*(1-HZ),ck),f[...,1]);sv(f,'kaki.webp',quality=95)
# bayangan (rumus sama dengan bd-lapisan.py), alpha tanpa kompresi supaya memudar halus
W2,H2=2020,1480;x=cv2.resize(K[...,3]/255,(W2,H2));q1=W2/1440;PB=round(W2*.075);gs=lambda dx,dy:cv2.warpAffine(x,np.float32([[1,0,dx*q1+PB],[0,1,dy*q1+PB]]),(W2+2*PB,H2+2*PB))
sd=1-(1-G(gs(7,12),9*q1)*.85)*(1-G(gs(22,38),25*q1)*.55)*(1-G(gs(34,58),52*q1)*.40);y2,x2=np.mgrid[0:H2+2*PB,0:W2+2*PB];sd*=np.clip((H2+2*PB-y2)/40,0,1)*np.clip((W2+2*PB-x2)/40,0,1)
sd=cv2.resize(sd.astype(np.float32)*255,(414,317),interpolation=cv2.INTER_AREA);o=np.zeros((317,414,4),np.float32);o[...,3]=sd;sv(o,'bayang.webp',quality=60,alpha_quality=100)
