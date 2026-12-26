# 4. peta badan (t = panjang, u = melintang) → peta.npy
import os;HERE=os.path.dirname(os.path.abspath(__file__))
import cv2,numpy as np,re
from scipy.interpolate import PchipInterpolator as PC
from scipy.ndimage import distance_transform_edt as edt
H,W=1156,1744
# penampang: titik tepi jauh, garis punggung, tepi dekat (px foto 4x)
S=[((117,716),(124,726),(146,768)),((131,662),(163,692),(222,772)),((142,592),(208,634),(302,757)),((188,536),(264,566),(394,724)),((252,484),(332,508),(452,674)),((318,441),(400,456),(503,612)),
((420,407),(487,414),(588,598)),((506,346),(562,378),(668,582)),((606,296),(655,340),(762,594)),((732,268),(752,326),(872,632)),((868,284),(870,342),(988,648)),((976,326),(972,378),(1086,638)),((1088,386),(1076,430),(1182,604)),((1202,410),(1184,456),(1250,604))]
src=open(HERE+'/3-polos.py').read();GR=eval(src[src.index('GR=')+3:src.index('def smooth')])
def smooth(P,n=60):
    P=np.array(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];t=np.linspace(0,d[-1],n);return np.stack([PC(d,P[:,0])(t),PC(d,P[:,1])(t)],1)
N=80;U=np.linspace(-1,1,2*N+1);CS=[]
for a,m,b in S:   # busur lewat tiga titik (parabola)
    a,m,b=[np.array(p,float) for p in(a,m,b)];u=U[:,None]
    k=.72;lin=np.where(u<0,m+(a-m)*(-u),m+(b-m)*u);par=m+u*(b-a)/2+u*u*((a+b)/2-m);q1=lin*(1-k)+par*k
    # lengkung badan: penampang menggembung ke arah ekor
    CS.append((q1,a,m,b))
C=[]
for q,a,m,b in CS:C.append(q)
nT=len(GR)
for i,g in enumerate(GR):
    p=smooth(g,400);f=.40+.08*i/(nT-1);d=np.linspace(0,1,400);w=np.where(U<0,f*(1+U),f+(1-f)*U);C.append(np.stack([np.interp(w,d,p[:,0]),np.interp(w,d,p[:,1])],1))
tip=np.array([(1466,1000),(1474,1003),(1500,985)],float);C.append(np.stack([np.interp(U,[-1,0,1],[1512,1486,1452]),np.interp(U,[-1,0,1],[975,985,962])],1))
C=np.array(C);K=len(C);print('stasiun',K)
kk=np.arange(K);t=np.linspace(0,K-1,K*70);P=np.stack([PC(kk,C[:,j,:])(t) for j in range(C.shape[1])],1)   # [t][u][2]
# lebih lebar sedikit di luar tepi supaya seluruh tepi terisi
q=4;w4,h4=W//q+1,H//q+1;ac=np.zeros((h4,w4,3));ue=np.linspace(-1,1,P.shape[1])
fu=np.linspace(0,P.shape[1]-1,900);i0=fu.astype(int).clip(0,P.shape[1]-2);w=(fu-i0)[None,:,None];Q=P[:,i0]*(1-w)+P[:,i0+1]*w;uu=np.interp(fu,np.arange(P.shape[1]),ue)
jx=np.rint(Q[...,0]/q).astype(int);jy=np.rint(Q[...,1]/q).astype(int);ok=(jx>=0)&(jy>=0)&(jx<w4)&(jy<h4);T=np.repeat(t[:,None],900,1);UU=np.repeat(uu[None],len(t),0)
np.add.at(ac,(jy[ok],jx[ok]),np.stack([T,UU,np.ones_like(T)],-1)[ok])
hit=ac[...,2]>0;m=ac[...,:2]/np.maximum(ac[...,2:],1);jj=edt(~hit,return_indices=True)[1];m=m[jj[0],jj[1]].astype(np.float32);m=np.dstack([cv2.GaussianBlur(m[...,i],(0,0),1.0) for i in range(2)])
np.save('peta.npy',m)
