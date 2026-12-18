#!/usr/bin/env python3
"""Membuat lapisan gambar ball python (assets/ball/) dari foto ular melingkar di latar putih.
Pakai: python3 scripts/ball-lapisan.py foto.jpg [folder keluaran]      (butuh gcc, opencv, scipy, pillow)
Titik-titik di PQ, letak kepala, mata, dan sudut lipatan ditulis khusus untuk foto yang dipakai game; foto lain butuh titik baru.
Tahap: 1) siluet + peta lekuk badan (v = panjang dalam satuan lebar badan, u = melintang), 2) bayangan & sisik digambar di atas
peta itu (corak foto terlalu pekat untuk diputihkan), 3) lapisan webp + PF_META untuk ball-foto.js."""
import sys,os,tempfile,subprocess
FOTO=sys.argv[1];KELUAR=sys.argv[2] if len(sys.argv)>2 else os.path.join(os.path.dirname(__file__),'..','assets','ball');os.makedirs(KELUAR,exist_ok=True);KERJA=tempfile.mkdtemp()
RAS=r"""// cat segitiga: simpan v (panjang badan), u (melintang -1..1), grup
#include <math.h>
void ras(const float*P,int n,int W,int H,float*V,float*U,unsigned char*G,float*DX,float*DY){ // P: n*(x,y,v,u,g,dx,dy)*3
 for(int k=0;k<n;k++){const float*a=P+k*21,*b=a+7,*c=a+14;
  float D=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(fabsf(D)<1e-7)continue;
  int x0=floorf(fminf(a[0],fminf(b[0],c[0]))),x1=ceilf(fmaxf(a[0],fmaxf(b[0],c[0]))),y0=floorf(fminf(a[1],fminf(b[1],c[1]))),y1=ceilf(fmaxf(a[1],fmaxf(b[1],c[1])));
  if(x0<0)x0=0;if(y0<0)y0=0;if(x1>=W)x1=W-1;if(y1>=H)y1=H-1;
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float w1=((x-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/D,w2=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/D,w0=1-w1-w2;
   if(w0<-1e-3||w1<-1e-3||w2<-1e-3)continue;int i=y*W+x;V[i]=w0*a[2]+w1*b[2]+w2*c[2];U[i]=w0*a[3]+w1*b[3]+w2*c[3];G[i]=a[4];DX[i]=w0*a[5]+w1*b[5]+w2*c[5];DY[i]=w0*a[6]+w1*b[6]+w2*c[6];}}}
"""
open(KERJA+'/ras.c','w').write(RAS);subprocess.check_call(['gcc','-O3','-shared','-fPIC',KERJA+'/ras.c','-o',KERJA+'/ras.so','-lm'])
# ===== 1. siluet & peta badan =====
import cv2,numpy as np,ctypes
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator
f=cv2.imread(FOTO)[...,::-1].astype('float32')/255;H,W=f.shape[:2];S=3
# siluet
mn=cv2.resize(f.min(-1),None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC);mn=cv2.GaussianBlur(mn,(0,0),1.6)
m=(mn<.83).astype('uint8');cv2.fillPoly(m,[np.int32(np.array([(112,571),(130,567),(150,562.5),(163,558),(178,550.5),(190,544),(199,539.5),(206,538),(216,541),(221,547),(228,560),(228,520),(180,500),(110,545)])*S)],1)
lb,n=nd.label(m);m=lb==1+np.argmax(nd.sum(m,lb,range(1,n+1)))
hole=nd.label(~m)[0];sz=np.bincount(hole.ravel());m=m|((sz[hole]<250*S)&(hole>0))   # tutup titik terang, sisakan celah asli
m=cv2.GaussianBlur(m.astype('float32'),(0,0),2.2)>.5
PQ='''165,455,190,537 195,449,205,530 225,453,212,536 250,464,221,545 270,491,224,560 284,507,230,580 293,530,242,600 300,548,262,620 308,554,290,633 316,555,322,637
322,552,355,633 325,545,388,612 323,542,412,580 317,532,420,545 309,523,418,505 299,516,400,472 286,508,370,443 268,487,350,424 250,468,335,411 225,453,323,401 205,440,314,393 187,415,311,390
174,385,310,388 170,350,310,386 175,315,312,386 192,283,314,387 220,259,316,389 255,246,319,392 295,242,322,396 335,246,326,400 375,256,331,405 410,271,338,412 440,291,348,421 465,318,360,433
488,347,374,446 510,377,388,459 528,410,397,477 543,443,400,500 553,475,397,527 558,505,395,555 565,540,393,585 569,570,394,610 567,598,398,640 580,607,407,670 590,622,422,705 594,628,445,740
595,629,480,775 596,629,525,803 597,628,575,818 599,626,630,819 603,622,685,808 610,616,735,785 622,610,780,750 636,607,815,710 643,600,840,665 643,585,856,615 641,570,862,565 629,552,859,520
616,535,850,480 603,519,834,452 588,503,812,434 570,488,785,415 551,470,750,390 528,430,715,364 505,400,685,343 478,370,655,310 450,345,632,287 425,320,609,270 402,293,590,250 385,270,572,232
371,245,560,220 364,215,553,214 362,180,552,212 366,145,555,212 380,108,559,211 405,77,563,211 440,54,567,211 485,40,571,212 535,34,575,212 585,35,580,213 635,45,585,215 675,64,589,218 705,90,593,222
728,121,597,228 742,150,600,235 757,184,603,246 766,210,607,262 772,235,614,280 779,258,630,305 787,272,655,335 800,281,690,370 812,287,730,405 820,292,775,430 825,295,825,434 828,297,868,430
829,297,905,413 829,296,932,385 829,293,947,350 828,285,953,310 827,270,951,275 826,250,940,240 824,237,920,210 810,224,893,182 795,211,862,162 778,198,825,147 760,184,785,136 742,172,750,126 725,160,725,118'''
K=np.array([list(map(float,s.split(',')))for s in PQ.split()]);N=len(K)
c=(K[:,:2]+K[:,2:])/2;w=np.hypot(*(K[:,2:]-K[:,:2]).T);ds=np.hypot(*np.diff(K.reshape(-1,2,2),axis=0).transpose(2,0,1)).mean(1)
s=np.r_[0,np.cumsum(ds)];q=np.linspace(0,s[-1],2600);D=PchipInterpolator(s,K)(q)
for k in range(4):D[:,k]=nd.gaussian_filter1d(D[:,k],9,mode='nearest')
wid=np.hypot(D[:,2]-D[:,0],D[:,3]-D[:,1]);wid=nd.gaussian_filter1d(wid,60)
V=np.r_[0,np.cumsum(np.diff(q)/wid[1:])]
ix=np.interp(q,s,np.arange(N))
# tempelkan ke tepi siluet bila dekat
dist_in=nd.distance_transform_edt(m)/S;dist_out=nd.distance_transform_edt(~m)/S;sd=dist_in-dist_out
def at(x,y):return cv2.remap(sd.astype('float32'),np.float32(x*S),np.float32(y*S),cv2.INTER_LINEAR)
r=np.arange(-9,9.1,.25)
for a,b in((0,2),(2,0)):
    dx=D[:,a]-D[:,b];dy=D[:,a+1]-D[:,b+1];L=np.hypot(dx,dy);dx/=L;dy/=L
    X=D[:,a][:,None]+dx[:,None]*r;Y=D[:,a+1][:,None]+dy[:,None]*r;v=at(X.astype('float32'),Y.astype('float32'))
    of=np.full(len(D),np.nan)
    for i in range(len(D)):
        z=np.where((v[i,:-1]>0)&(v[i,1:]<=0))[0]
        if len(z):of[i]=r[z[np.argmin(abs(r[z]))]]
    ok=~np.isnan(of);wgt=nd.gaussian_filter1d(ok.astype(float),8);of=nd.gaussian_filter1d(np.where(ok,of,0),8)/np.maximum(wgt,.05)*np.clip(wgt*1.2,0,1)
    D[:,a]+=dx*(of+2.4*np.clip(wgt*2,0,1));D[:,a+1]+=dy*(of+2.4*np.clip(wgt*2,0,1))
# urutan tumpuk: lilitan leher + lengkung kiri (bawah) -> ekor -> ... -> badan depan -> leher
grp=np.where(ix<8.5,5,np.where(ix<24,0,np.where(ix<56,4,np.where(ix<76,3,np.where(ix<100,2,1)))))
ord_=[i for g in(0,1,2,3,4,5) for i in (np.where(grp[:-1]==g)[0][::-1])]
tri=[]
dirx=D[:,2]-D[:,0];diry=D[:,3]-D[:,1];LL=np.hypot(dirx,diry);dirx/=LL;diry/=LL
for i in ord_:
    j=i+1;A=(D[i,0]*S,D[i,1]*S,V[i],-1,grp[i],dirx[i],diry[i]);B=(D[i,2]*S,D[i,3]*S,V[i],1,grp[i],dirx[i],diry[i]);C=(D[j,0]*S,D[j,1]*S,V[j],-1,grp[i],dirx[j],diry[j]);E=(D[j,2]*S,D[j,3]*S,V[j],1,grp[i],dirx[j],diry[j])
    M=tuple((np.array(A)+B+C+E)/4)
    tri+=[A+B+M,B+E+M,E+C+M,C+A+M]
T=np.array(tri,'float32');h,wd=H*S,W*S
o=[np.full((h,wd),-9,'float32'),np.zeros((h,wd),'float32'),np.full((h,wd),255,'uint8'),np.zeros((h,wd),'float32'),np.zeros((h,wd),'float32')]
lib=ctypes.CDLL(KERJA+'/ras.so');p=lambda a:a.ctypes.data_as(ctypes.c_void_p);lib.ras(p(T),len(T),wd,h,*map(p,o))
HAL={}
for nm,gr in(('A',(2,4,5)),('B',(1,3,0))):
    Th=T[np.isin(T[:,4],gr)]
    oh=[np.full((h,wd),-9,'float32'),np.zeros((h,wd),'float32'),np.full((h,wd),255,'uint8'),np.zeros((h,wd),'float32'),np.zeros((h,wd),'float32')]
    Th=np.ascontiguousarray(Th);lib.ras(p(Th),len(Th),wd,h,*map(p,oh))
    jj=nd.distance_transform_edt(oh[0]<-5,return_indices=True)[1];HAL[nm]=(oh[0][jj[0],jj[1]],oh[1][jj[0],jj[1]])
v,u,g,dx,dy=o;cov=v>-5
ii=nd.distance_transform_edt(~cov,return_indices=True)[1]
v,u,g,dx,dy=[a[ii[0],ii[1]] for a in(v,u,g,dx,dy)]
np.savez(KERJA+'/peta.npz',m=m,v=v,u=u,g=g,dx=dx,dy=dy,cov=cov,VA=HAL['A'][0],UA=HAL['A'][1],VB=HAL['B'][0],UB=HAL['B'][1],Vmax=V[-1])

# ===== 2. bayangan & sisik =====
import cv2,numpy as np
from scipy import ndimage as nd
from PIL import Image
z=np.load(KERJA+'/peta.npz');m,v,u,g,dx,dy,cov=[z[k] for k in('m','v','u','g','dx','dy','cov')];S=3;h,w=m.shape
B=lambda a,s:cv2.GaussianBlur(a.astype('float32'),(0,0),s)
Yy,Xx=np.mgrid[0:h,0:w].astype('float32')/S
def pl(P):
    a=np.zeros((h,w),'uint8');cv2.fillPoly(a,[np.int32(np.array(P)*S)],1);return a>0
# tepi perut bawah yang hilang di latar putih
m=m|(pl([(440,700),(440,738),(452,751),(466,764),(482,777),(500,789),(520,800),(542,809),(566,815.5),(590,818),(615,819),(640,817),(665,812),(690,804),(700,700)]))
m0=m.copy();tj=np.zeros((h,w),'float32')
for x,y in((595.5,629),(609,270),(829,298),(554,475),(336,412),(311,389),(283,505),(757,184),(728,121),(200,538),(213,444),(370,251),(808,434),(393,621)):tj=np.maximum(tj,np.exp(-((Xx-x)**2+(Yy-y)**2)/100))
ms=B(m,7.5);m=(ms*(1-tj)+B(m,2)*tj)>.5
# haluskan garis tepi sepanjang lengkungnya, sudut lipatan tetap tajam
ks,_=cv2.findContours(m.astype('uint8'),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);baru=[]
for c in ks:
    c=c[:,0].astype(float)
    if len(c)<60:continue
    luar=len(c)>3000;sg=min(50 if luar else 12,len(c)/30);G=lambda p,q:nd.gaussian_filter1d(p,q,axis=0,mode='wrap')
    hal=2*G(c,sg)-G(G(c,sg),sg);X,Y=np.int32(c).T;kp=(X<260*S)&(Y>430*S)
    bb=np.clip(G((np.clip(tj[Y,X]*1.6+kp,0,1))[:,None],10)*1.3,0,1);hs=c*bb+hal*(1-bb)
    # sambungan badan depan & leher: lurus dari sudut ke lengkung halus
    if luar:
        i0=np.argmin(np.hypot(*(c-np.array([393.5,622])*S).T));dst=np.hypot(*(c-c[i0]).T)
        for a0,b0 in(((388,616),(430,668)),):
            L_=[q for q in range(len(c)) if a0[0]*S<c[q,0]<b0[0]*S and c[i0,1]+2<c[q,1]<b0[1]*S]
            if len(L_)>20:
                L_=np.array(L_);o=L_[np.argsort(hs[L_,1])];y=hs[o,1];co=np.polyfit(y,hs[o,0],3);t_=np.clip((b0[1]*S-y)/(20*S),0,1);hs[o,0]=hs[o,0]*(1-t_)+np.polyval(co,y)*t_
    baru.append(hs)
z_=np.zeros((h,w),'uint8');cv2.fillPoly(z_,[np.int32(np.rint(c*16)) for c in baru],255,cv2.LINE_AA,4);m=z_>127
rng=np.random.default_rng(4)
def ns(s,amp=1):
    a=cv2.resize(rng.standard_normal((int(h/s)+3,int(w/s)+3)).astype('float32'),(w,h),interpolation=cv2.INTER_CUBIC);return a*amp
uc=np.clip(u,-.999,.999);th=np.arcsin(uc)
# kepala: bentuk dari jarak ke tepi
kep=pl([(20,620),(20,430),(150,430),(172,448),(184,480),(200,545),(150,600)]);kw=np.clip(B(kep,14)*1.0,0,1)
d=cv2.distanceTransform(m.astype('uint8'),cv2.DIST_L2,5)/S
Rk=30.;hk=np.sqrt(np.clip(1-(1-np.clip(d/Rk,0,1))**2,0,1))*Rk*.8;hk=B(hk*m,7)/np.maximum(B(m,7),.2)
# tonjolan alis & pipi
for x,y,a,sx,sy in((100,540,5,16,7),(140,515,4,30,20),(60,562,2.5,16,8)):
    c,s_=np.cos(-.45),np.sin(-.45);X=(Xx-x)*c+(Yy-y)*s_;Y=-(Xx-x)*s_+(Yy-y)*c;hk=hk+a*np.exp(-(X/sx)**2-(Y/sy)**2)
gx=cv2.Sobel(hk.astype('float32'),cv2.CV_32F,1,0,ksize=3)/8*S;gy=cv2.Sobel(hk.astype('float32'),cv2.CV_32F,0,1,ksize=3)/8*S
nk=np.stack([-gx,-gy,np.ones_like(gx)],-1);nk/=np.linalg.norm(nk,axis=-1,keepdims=True)
nb=np.stack([uc*dx,uc*dy,np.sqrt(1-uc*uc)],-1)
# sisik: kisi belah ketupat
ROW=30.;WA=ns(80,.055)+ns(26,.02);WB=ns(80,.10)+ns(26,.035);a=v*ROW/1.62+WA;b=(th/np.pi+.5)*ROW+WB
def kisi(a,b):
    best=np.full(a.shape,9,'float32');ga=np.zeros_like(best);idn=np.zeros_like(best)
    for k in(0,1):
        j=np.round((b-k)/2)*2+k;i=np.round(a-k*.5)+k*.5;da=a-i;db=b-j
        e=(np.abs(da)/.5)**1.18+np.abs(db)**1.18;s_=e<best;best=np.where(s_,e,best);ga=np.where(s_,da,ga);idn=np.where(s_,np.sin(i*12.9+j*78.2)*43758.5%1,idn)
    return best,ga,idn
e,ga,idn=kisi(a,b)
ux=np.hypot(*np.gradient(b))*1.0;px=1/np.maximum(ux,1e-3)                     # lebar baris sisik dalam piksel
kuat=np.clip((px-2.)/6,0,1)*(1-kw)
celah=np.clip((e-.70)/.30,0,1)**1.4*(.72+.5*np.clip(.5+ns(40,.35),0,1))
tex=-.225*celah+.075*np.sqrt(np.clip(1-e,0,1))+.05*ga*2+.075*(idn-.5)
tex=tex*(.5+.5*np.cos(th))*kuat
# sisik kecil tak beraturan di kepala
pt=rng.random((9000,2))*[180,180]+[25,435];lab=cv2.resize(np.zeros((1,1),'float32'),(w,h))+9;lab2=lab.copy()
from scipy.spatial import cKDTree
for _ in range(6):
    t=cKDTree(pt);q=rng.random((60000,2))*[180,180]+[25,435];ii=t.query(q)[1];cn=np.bincount(ii,minlength=len(pt));pt=np.where(cn[:,None]>0,np.stack([np.bincount(ii,q[:,k],len(pt)) for k in(0,1)],1)/np.maximum(cn,1)[:,None],pt)
ys,xs=np.where(kw>.01);dd=cKDTree(pt).query(np.stack([xs/S,ys/S],1),k=2)[0];tk=np.zeros((h,w),'float32');tk[ys,xs]=-.16*np.exp(-((dd[:,1]-dd[:,0])/.45)**2)
tex=tex+tk*kw*(d>1.5)
# cahaya dari kiri atas, arah pandang dari atas
n=nb*(1-kw[...,None])+nk*kw[...,None];n/=np.linalg.norm(n,axis=-1,keepdims=True)
n=np.dstack([B(n[...,k]*m,3)/np.maximum(B(m,3),.05) for k in range(3)])
Lg=np.array([-.36,-.50,.79]);dif=np.clip((n*Lg).sum(-1),-.3,1)
sh=.60+.42*np.clip(dif,0,1)+.10*np.minimum(dif,0)
sh-=.20*(1-np.clip(n[...,2],0,1))**1.6
H=Lg+[0,0,1];H=H/np.linalg.norm(H);sp=np.clip((n*H).sum(-1),0,1)**30*.085
# kerutan di sisi dalam tikungan
dv=np.hypot(*np.gradient(v));rap=np.clip(dv*px*0+ (B(dv,6)*S*90-1.15)/2.2,0,1)*(dv<.2)
ker=np.sin(v*2*np.pi*9+np.sin(u*5+v*3)*.6);sh-=.07*rap*np.clip(ker,0,1)**2*(1-kw)*np.clip((1-u*u)*3,0,1)
# bayangan di tempat badan bertumpuk
Z=g.astype(int).copy();Z[(g==255)]=5
ao=np.zeros((h,w),'float32');gar=np.zeros((h,w),'float32')
for k in range(1,6):
    at=(Z==k)&m
    dis,lb=cv2.distanceTransformWithLabels((~at).astype('uint8'),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    vv=np.zeros(lb.max()+1,'float32');vv[lb[at]]=v[at];jauh=np.abs(v-vv[lb])
    bw=(Z<k)&m&(jauh>1.1);dis=dis/S
    ao=np.maximum(ao,np.where(bw,.46*np.exp(-dis/4.)+.30*np.exp(-dis/16.),0))
    gar=np.maximum(gar,np.where(bw,np.exp(-(dis/1.3)**2),0))
ao=B(ao,1.2)
# lipatan tempat badan menekuk tajam
for x,y,r_ in((595.5,630,20),(609,271,15),(829,299,17),(554,477,14),(336,413,14),(311,389,14),(201,527,11),(252,466,9),(728,122,9)):
    ao=np.maximum(ao,.42*np.exp(-np.hypot(Xx-x,Yy-y)/r_*1.6))
sh=sh*(1-ao)*(1-.35*gar)
out=sh*np.exp(tex)+sp*(1-ao)*(1+tex*3)+ns(60*S/3,.006)+ns(9,.006)
val=np.clip(out,0,1)
t=np.clip((val-.30)/.62,0,1)[...,None]
col=np.array([.62,.53,.49])*(1-t)+np.array([1.,.952,.895])*t
rgb=np.clip(val[...,None]*col/col.max(-1,keepdims=True)*1.03,0,1)
np.savez(KERJA+'/lap.npz',val=out.astype('float32'),tex=tex.astype('float32'),m=m,kw=kw,WA=WA,WB=WB,g=g,v=v)

# ===== 3. lapisan =====
import cv2,numpy as np,json,os
from PIL import Image
z=np.load(KERJA+'/lap.npz');P=np.load(KERJA+'/peta.npz');val,m,kw,WA,WB,g=[z[k] for k in('val','m','kw','WA','WB','g')];h,w=m.shape;S=3
W,H=1600,round(1600*h/w);k=W/(w/S);B=lambda a,s:cv2.GaussianBlur(a.astype('float32'),(0,0),s);rs=lambda a:cv2.resize(a.astype('float32'),(W,H),interpolation=cv2.INTER_AREA)
def garis(Q,tb,blur):
    a=np.zeros((h,w),'uint8');cv2.polylines(a,[np.int32(np.array(Q)*S*16)],False,255,tb,cv2.LINE_AA,4);return B(a/255.,blur)
def poly(Q,blur):
    from scipy.interpolate import splprep,splev
    Q=np.array(Q+[Q[0]],float);t,_=splprep(Q.T,s=len(Q)*.15,per=True);q=np.stack(splev(np.linspace(0,1,400),t),1);a=np.zeros((h,w),'uint8');cv2.fillPoly(a,[np.int32(q*S*16)],255,cv2.LINE_AA,4);return B(a/255.,blur)
# lubang hidung ikut di kulit
n1=garis([(57.9,577.9),(59.2,576.5),(61,575.8),(62.8,575.9)],6,1.8);n2=garis([(58.3,577.6),(59.4,576.6),(60.9,576.1),(62.1,576.1)],4,.9)
val=val*(1-.5*n1)*(1-.85*n2)
inn=cv2.erode(m.astype('uint8'),np.ones((5,5)));from scipy import ndimage as nd
ii=nd.distance_transform_edt(inn==0,return_indices=True)[1];val=val[ii[0],ii[1]]
A=np.clip((rs(B(m,1.4))-.2)/.6,0,1)
u8=lambda a:np.clip(a+.5,0,255).astype('uint8')
K=rs(val)/1.15*255;Image.fromarray(u8(np.dstack([K,K,K,A*255]))).save(KELUAR+'/kulit.webp',quality=84,alpha_quality=90,method=6)
# area kepala: R bobot kepala, G garis terang, B bibir/dagu pucat
st=np.maximum.reduce([poly([(50,571),(54,565),(62,560.5),(72,557.5),(84,556),(94,552),(102,549),(113,546.5),(120,544),(130,538),(140,533),(150,527),(160,521),(168,513),(175,508),(181,509),(184,515),(186.5,524),(184,533),(178,535),(171,531),(163,535.5),(152,541.5),(140,546),(130,550),(119,556),(108,562),(95,566),(88,566.5),(80,568),(72,572),(66,574.5),(59,577),(54,577)],2.2),.8*poly([(40,562),(46,553),(52,547.5),(58,541),(60,543),(55,549),(49,556),(44,563)],3)])
bb=poly([(88,578),(100,573),(112,566),(122,562),(135,556.5),(150,556),(160,553),(168,548.5),(177,543),(181,536),(187,533),(192,526),(199,521),(209,524),(216,536),(210,556),(150,590),(100,600),(80,596)],2.6)
ba=poly([(34,580),(48,590),(66,591),(84,585),(100,577),(104,600),(40,612),(28,590)],9)*.75
bib=np.maximum(bb,ba);kep=B((kw>.5).astype('float32'),9)
Image.fromarray(u8(np.dstack([rs(kep),rs(st),rs(bib)])*255)).resize((W//2,H//2),Image.LANCZOS).save(KELUAR+'/area.webp',quality=88,method=6)
# halaman peta tiap piksel (0/255)
pg=np.isin(g,(2,4,5,255)).astype('uint8')*255;Image.fromarray(cv2.resize(pg,(W//2,H//2),interpolation=cv2.INTER_AREA)).convert('L').save(KELUAR+'/hal.png',optimize=True)
# peta badan: a (sisik ke-) dan b (baris) ; 2 halaman
q=5;w4,h4=W//q,H//q;ROW=30.;Am=float(P['Vmax'])*ROW/1.62+2
fx=(np.arange(w4)+.5)*q/k*S-.5;fy=(np.arange(h4)+.5)*q/k*S-.5;gx,gy=np.meshgrid(fx.astype('float32'),fy.astype('float32'))
pick=lambda a:cv2.remap(a.astype('float32'),gx,gy,cv2.INTER_NEAREST)
pl=[]
for n in 'AB':
    a=P['V'+n]*ROW/1.62+WA;b=(np.arcsin(np.clip(P['U'+n],-.999,.999))/np.pi+.5)*ROW+WB
    for x,lo,hi,bit in((pick(a),-1,Am,13),(pick(b),-1,ROW+1,11)):
        e=np.round(np.clip((x-lo)/(hi-lo),0,1)*(2**bit-1)).astype('int')<<(16-bit);pl.append((e,))
img=np.concatenate([np.dstack([e[0]>>8,e[0]&255,np.zeros_like(e[0])]) for e in pl],0)
Image.fromarray(img.astype('uint8')).save(KELUAR+'/peta.webp',lossless=True,quality=100,method=6)
# bayangan di lantai
PB=120;gs=lambda dx,dy:cv2.warpAffine(rs(m),np.float32([[1,0,dx+PB],[0,1,dy+PB]]),(W+2*PB,H+2*PB));sd=1-(1-B(gs(8,13),10)*.85)*(1-B(gs(26,42),28)*.55)*(1-B(gs(40,66),60)*.40);yy,xx=np.mgrid[0:H+2*PB,0:W+2*PB];sd*=np.clip((H+2*PB-yy)/40,0,1)*np.clip((W+2*PB-xx)/40,0,1)
sd=cv2.resize((sd*255).astype('float32'),((W+2*PB)//4,(H+2*PB)//4),interpolation=cv2.INTER_AREA);o=np.zeros_like(sd);Image.fromarray(u8(np.dstack([o,o,o,sd]))).save(KELUAR+'/bayang.webp',quality=60,alpha_quality=70,method=6)
meta=dict(W=W,H=H,q=q,w4=w4,h4=h4,Amax=round(Am,3),ROW=ROW,Vmax=round(float(P['Vmax']),3),k=round(k,5));print('const PF_META='+json.dumps(meta)+';')
