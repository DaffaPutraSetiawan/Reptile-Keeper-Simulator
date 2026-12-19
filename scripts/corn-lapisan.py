#!/usr/bin/env python3
"""Membuat lapisan gambar corn snake (assets/corn/) dari foto ular di latar putih kebiruan.
Pakai: python3 scripts/corn-lapisan.py foto.jpg [folder keluaran]      (butuh gcc, opencv, scipy, pillow)
Titik-titik di PQ, letak kepala, mata, dan lipatan ditulis khusus untuk foto yang dipakai game; foto lain butuh titik baru.
Tahap: 1) peta() = siluet & lekuk badan, 2) lukis() = bayangan & sisik polos di atas peta itu, 3) lapisan() = webp + CF_META untuk corn-foto.js."""
import sys,os,json,tempfile,subprocess,ctypes
import cv2,numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator,splprep,splev
FOTO=sys.argv[1];KELUAR=sys.argv[2] if len(sys.argv)>2 else os.path.join(os.path.dirname(__file__),'..','assets','corn');os.makedirs(KELUAR,exist_ok=True);KERJA=tempfile.mkdtemp()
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
def peta():
    f=cv2.imread(FOTO)[...,::-1].astype('float32')/255;H,W=f.shape[:2];S=3
    h,wd=H*S,W*S;F3=cv2.resize(f,(wd,h),interpolation=cv2.INTER_CUBIC)
    c=cv2.GaussianBlur(F3[...,0]-F3[...,2],(0,0),3);sd=((c+.085)*60).astype('float32')     # latar biru (<0), ular merah muda keabu-abuan (>0)
    PQ='''783.5,175,783.5,177 781,167.5,782,185 770,158,772,196 755,153.5,757,204 738,153,740,213 720,156,722,225 700,160,700,234 680,167,680,243 660,176,660,251 640,191,640,258 615,207,615,268 590,219,585,276 565,226,555,277 545,225,525,273 527,214,500,261 512,201,480,245
    502,186,460,226 498,168,444,205 495,148,437,182 488,128,430,165 474,110,424,156 455,98,418,150 432,91,412,148 410,90,407,149 388,95,404,153 367,107,402,158 352,124,402,165 344,146,403,172 342,168,405,181 345,190,410,194 353,208,425,208 364,224,443,217
    376,241,460,227 390,258,475,240 404,276,487,254 414,290,493,270 421,302,497,292 425,309,499,318 424,312,497,342 419,314,488,366 411,317,470,388 401,320,445,403 388,321,415,412 374,321,385,414 363,319.5,355,411 357,318,328,402 354,317,305,385 354,316,287,360
    354,315,278,335 355,313,276,310 358,309,279,285 364,302,288,262 373,294,303,241 383,285,322,223 394,276,343,208 406,266,358,199 428,245,380,180 450,215,395,155 455,180,400,142 440,125,393,138 410,104,385,150 380,108,370,175 352,120,358,190 330,125,350,202
    308,134,340,216 288,147,330,229 272,167,322,240 259,193,312,256 250,217,303,275 243,237,296,295 230,255,284,317 212,267,268,332 190,275,238,349 168,279,205,360 148,281,170,365 132,280,135,364 122,277,102,355 118,274,72,336 117,271,50,307 118,268,39,277
    121,264,39,248 126,259,46,224 135,253,62,203 147,246,84,183 163,240,110,168 182,233,140,158 203,228,172,152 228,222,205,148 249.9,219.3,238.9,142.1 277.7,215.8,267,137.9 307,211.6,293.6,133.6 336.5,206.1,319.4,128.2 365,199.5,345.9,121.9 392.5,192.6,373.2,115.1 419.4,186,401.2,108.3 446,180.1,429.7,102
    472.6,174.9,458.5,96.4 499.2,170.5,487.6,91.7 525.9,167,516.9,87.9 552.6,164.4,546.4,85.1 579.2,162.9,576.2,83.4 605.7,162.4,606.2,83 632.2,162.8,636.1,84.1 658.8,164.3,665.8,86.5 685.2,167,695.5,90.2 711.3,170.8,725.1,95.2 737.1,175.8,754.6,101.6 762.4,182.2,783.9,109.7 786.9,190,812.9,119.6 807,197.4,837.1,130.3 826.1,206.1,860.9,142.9 843.6,216,884,158
    859,227.1,905.9,176.7 871.2,239.1,925.3,200.2 880,252.8,939.3,228 884,262,946,265 884,282,946,293 883,296,941,318 880,303,930,340 870,309,910,357 852,317,882,371 828,330,850,378 800,341,815,383 765,351,777,388 720,360,733,397 682,369,697,406 648,382,665,418 620,397,635,431
    592,416,607,444 560,433,575,457 528,444,540,470 495,450,500,479 465,448,462,477 440,440,428,464 423,428,406,446 413,414,395,425 411,400,394,400 418,390,405,378 440,382,434,364 470,380.5,470,361.5 500,379.5,502,361.5 540,379.5,543,364.5 567,384,571,370.5 592,389.5,595,378
    612,391.5,613.5,382.2 626,390.6,626.5,384 637,387.4,637,385.4'''
    K=np.array([list(map(float,s.split(',')))for s in PQ.split()]);N=len(K)
    ds=np.hypot(*np.diff(K.reshape(-1,2,2),axis=0).transpose(2,0,1)).mean(1);s=np.r_[0,np.cumsum(ds)];n=3600;q=np.linspace(0,s[-1],n);D=PchipInterpolator(s,K)(q)
    ix=np.interp(q,s,np.arange(N))
    for k in range(4):D[:,k]=nd.gaussian_filter1d(D[:,k],8,mode='nearest')
    r=np.arange(-6,6.1,.25)
    for a,b in((0,2),(2,0)):
        dx=D[:,a]-D[:,b];dy=D[:,a+1]-D[:,b+1];L=np.maximum(np.hypot(dx,dy),1);dx/=L;dy/=L
        X=D[:,a][:,None]+dx[:,None]*r;Y=D[:,a+1][:,None]+dy[:,None]*r;v=cv2.remap(sd,np.float32(X*S),np.float32(Y*S),cv2.INTER_LINEAR);of=np.full(n,np.nan)
        for i in range(n):
            z=np.where((v[i,:-1]>0)&(v[i,1:]<=0))[0]
            if len(z):
                j=z[np.argmin(abs(r[z]))]
                if v[i,min(j+8,len(r)-1)]<-.8 or j+8>=len(r):of[i]=r[j]
        ok=~np.isnan(of);w_=nd.gaussian_filter1d(ok.astype(float),14);of=nd.gaussian_filter1d(np.where(ok,of,0),14)/np.maximum(w_,.05)*np.clip(w_*1.3,0,1)
        if a==0:of[ix<2]*=.3
        of*=np.maximum(np.clip((88-ix)/1.5,0,1),np.clip((ix-114)/3,0,1))      # titik 88-114 bukan dari foto: badan dibuat melengkung landai di belakang kepala & lilitan (permintaan pemilik game)
        D[:,a]+=dx*of;D[:,a+1]+=dy*of
    # menuju ekor: garis tengah & lebar dihaluskan terpisah, lebar hanya boleh mengecil
    t0=np.argmax(ix>=108);C=(D[:,:2]+D[:,2:])/2;hv=(D[:,2:]-D[:,:2])/2;hw=np.hypot(*hv.T);an=np.unwrap(np.arctan2(hv[:,1],hv[:,0]))
    kw=np.array([[108,hw[t0-30:t0+30].mean()],[115,31.5],[118,27.5],[121,23],[124,19.3],[127,17.3],[130,15.6],[133,14],[136,12.6],[138,11.2],[140,9.7],[141.2,8.2],[142.2,6.7],[143.2,5.1],[144.2,3.5],[145.1,2.1],[146,.7]])
    hw2=PchipInterpolator(kw[:,0],kw[:,1])(np.clip(ix,108,146));b=np.clip((ix-108)/4,0,1);b=b*b*(3-2*b)
    C2=np.stack([nd.gaussian_filter1d(C[:,k],26,mode='nearest') for k in(0,1)],1);T=np.gradient(nd.gaussian_filter1d(C2,14,axis=0,mode='nearest'),axis=0);an2=np.unwrap(np.arctan2(T[:,1],T[:,0])+np.pi/2)
    sg=np.sign((np.cos(an2)*np.cos(an)+np.sin(an2)*np.sin(an))[t0+200]);nv=np.stack([np.cos(an2),np.sin(an2)],1)*sg
    cc=C*(1-b[:,None])+C2*b[:,None];hh=hv*(1-b[:,None])+nv*hw2[:,None]*b[:,None];D=np.concatenate([cc-hh,cc+hh],1)
    wid=np.hypot(D[:,2]-D[:,0],D[:,3]-D[:,1]);wid=np.maximum(nd.gaussian_filter1d(wid,50),6);wid[ix<9]=np.maximum(wid[ix<9],60)
    V=np.r_[0,np.cumsum(np.diff(q)/wid[1:])]
    grp=np.where(ix<22,4,np.where(ix<48,5,np.where(ix<59,3,np.where(ix<85.5,2,np.where(ix<138.5,1,0)))))
    dirx=D[:,2]-D[:,0];diry=D[:,3]-D[:,1];LL=np.maximum(np.hypot(dirx,diry),.5);dirx/=LL;diry/=LL
    def tri(gs):
        o=[]
        for g in gs:
            for i in np.where(grp[:-1]==g)[0][::-1]:
                j=i+1;A=(D[i,0]*S,D[i,1]*S,V[i],-1,g,dirx[i],diry[i]);B=(D[i,2]*S,D[i,3]*S,V[i],1,g,dirx[i],diry[i]);C=(D[j,0]*S,D[j,1]*S,V[j],-1,g,dirx[j],diry[j]);E=(D[j,2]*S,D[j,3]*S,V[j],1,g,dirx[j],diry[j]);M=tuple((np.array(A)+B+C+E)/4);o+=[A+B+M,B+E+M,E+C+M,C+A+M]
        return np.array(o,'float32')
    lib=ctypes.CDLL(KERJA+'/ras.so');pp=lambda a:a.ctypes.data_as(ctypes.c_void_p)
    def ras(gs):
        o=[np.full((h,wd),-9,'float32'),np.zeros((h,wd),'float32'),np.full((h,wd),255,'uint8'),np.zeros((h,wd),'float32'),np.zeros((h,wd),'float32')];T=tri(gs);lib.ras(pp(T),len(T),wd,h,*map(pp,o));return o
    v,u,g,dx,dy=ras((0,1,2,3,4,5));cov=v>-5
    def isi(a,ok):
        i=nd.distance_transform_edt(~ok,return_indices=True)[1];return [x[i[0],i[1]] for x in a]
    m=cv2.GaussianBlur(nd.binary_closing(cov,iterations=2).astype('float32'),(0,0),1.5)>.5
    v,u,g,dx,dy=isi((v,u,g,dx,dy),cov)
    return dict(m=m,v=v,u=u,g=g,dx=dx,dy=dy,ixv=np.stack([ix,V,wid])),ras,isi
def lukis(z):
    m,v,u,g,dx,dy=[z[k] for k in('m','v','u','g','dx','dy')];S=3;h,w=m.shape
    B=lambda a,s:cv2.GaussianBlur(a.astype('float32'),(0,0),s)
    Yy,Xx=np.mgrid[0:h,0:w].astype('float32')/S
    ho,_n=nd.label(~m);sz=np.bincount(ho.ravel());m=m|((sz[ho]<300*S*S)&(ho>0))
    ixv=z['ixv'];vh=float(np.interp(3.6,ixv[0],ixv[1]));vh2=float(np.interp(6.6,ixv[0],ixv[1]))
    rng=np.random.default_rng(4)
    def ns(s,amp=1):
        a=cv2.resize(rng.standard_normal((int(h/s)+3,int(w/s)+3)).astype('float32'),(w,h),interpolation=cv2.INTER_CUBIC);return a*amp
    d=cv2.distanceTransform((m&(g==4)).astype('uint8'),cv2.DIST_L2,5)/S
    uc=np.clip(u,-.999,.999);th=np.arcsin(uc)
    kw=np.clip((vh2-v)/(vh2-vh),0,1)*(g==4);kw=B(kw,4)*(g==4)
    nb=np.stack([uc*dx,uc*dy,np.sqrt(1-uc*uc)],-1)
    # sisik: kisi belah ketupat
    ROW=23.;WA=ns(70,.035)+ns(24,.012);WB=ns(70,.06)+ns(24,.02);Rl=ROW*np.clip(ixv[2]/60,.02,1)**.6;Ac=np.r_[0,np.cumsum((Rl[1:]+Rl[:-1])/2*np.diff(ixv[1]))]/3.9;RR=np.interp(v,ixv[1],Rl).astype('float32');a=np.interp(v,ixv[1],Ac).astype('float32')+WA;b=th/np.pi*RR+ROW/2+WB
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
    # kepala: polos & halus (garis pelat dihapus atas permintaan pemilik game)
    tex=tex+(ns(20,.010)+ns(7,.007))*kw
    # cahaya dari kiri atas, arah pandang dari atas
    n=nb;n/=np.linalg.norm(n,axis=-1,keepdims=True)
    n=np.dstack([B(n[...,k]*m,3)/np.maximum(B(m,3),.05) for k in range(3)])
    Lg=np.array([-.36,-.50,.79]);dif=np.clip((n*Lg).sum(-1),-.3,1)
    sh=.60+.42*np.clip(dif,0,1)+.10*np.minimum(dif,0)
    sh-=.20*(1-np.clip(n[...,2],0,1))**1.6
    H=Lg+[0,0,1];H=H/np.linalg.norm(H);sp=np.clip((n*H).sum(-1),0,1)**30*.085
    # bayangan di tempat badan bertumpuk
    Z=g.astype(int).copy();Z[(g==255)]=0
    ao=np.zeros((h,w),'float32');gar=np.zeros((h,w),'float32')
    for k in range(1,6):
        at=(Z==k)&m
        dis,lb=cv2.distanceTransformWithLabels((~at).astype('uint8'),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
        vv=np.zeros(lb.max()+1,'float32');vv[lb[at]]=v[at];jauh=np.abs(v-vv[lb])
        bw=(Z<k)&m&(jauh>1.3);dis=dis/S
        ao=np.maximum(ao,np.where(bw,.46*np.exp(-dis/4.)+.30*np.exp(-dis/16.),0))
        gar=np.maximum(gar,np.where(bw,np.exp(-(dis/1.3)**2),0))
    ao=B(ao,1.2)
    # lipatan tempat badan menekuk tajam
    for x,y,r_ in((118,272,12),(355,317,12),(424,311,12),(404,160,12),(487,252,8)):
        ao=np.maximum(ao,.40*np.exp(-np.hypot(Xx-x,Yy-y)/r_*1.6))
    sh=sh*(1-ao)*(1-.35*gar)
    out=sh*np.exp(tex)+sp*(1-ao)*(1+tex*3)+ns(60*S/3,.006)+ns(9,.006)
    return dict(Rl=Rl,Ac=Ac,ixv=ixv,ROW=ROW,val=out.astype('float32'),m=m,kw=kw,WA=WA,WB=WB,g=g,v=v)
def lapisan(z,ras,isi):
    val,m,kw,WA,WB,g,ixv,Rl,Ac=[z[k] for k in('val','m','kw','WA','WB','g','ixv','Rl','Ac')];ROW=float(z['ROW']);h,w=m.shape;S=3
    W,H=1800,round(1800*h/w);k=W/(w/S);B=lambda a,s:cv2.GaussianBlur(a.astype('float32'),(0,0),s);rs=lambda a:cv2.resize(a.astype('float32'),(W,H),interpolation=cv2.INTER_AREA);u8=lambda a:np.clip(a+.5,0,255).astype('uint8')
    def oval(x,y,ax,ay,an,bl):
        a=np.zeros((h,w),'uint8');cv2.ellipse(a,(int(x*S*16),int(y*S*16)),(int(ax*S*16),int(ay*S*16)),an,0,360,255,-1,cv2.LINE_AA,4);return B(a/255.,bl)
    val=val*(1-.22*oval(775.3,176.6,2.6,1.9,20,3)*.6)*(1-.82*oval(775.4,176.4,1.55,1.0,25,1.2))*(1-.16*oval(755.5,184.8,12.3,15.3,12,7))
    inn=cv2.erode(m.astype('uint8'),np.ones((5,5)));ii=nd.distance_transform_edt(inn==0,return_indices=True)[1];val=val[ii[0],ii[1]]
    A=np.clip((rs(B(m,1.4))-.2)/.6,0,1);K=rs(val)/1.15*255;Image.fromarray(u8(np.dstack([K,K,K,A*255]))).save(KELUAR+'/kulit.webp',quality=84,alpha_quality=90,method=6)
    # kepala: G = jarak bertanda ke motif kepala (mata tombak, garis belakang mata, pita moncong) ; B = bibir & dagu
    def pita(Q,r):
        Q=np.array(Q,float);t,_=splprep(Q.T,s=0,k=min(3,len(Q)-1));q=np.stack(splev(np.linspace(0,1,120),t),1);rr=np.interp(np.linspace(0,1,120),np.linspace(0,1,len(r)),r);a=np.zeros((h,w),'uint8')
        for (x,y),c in zip(q,rr):cv2.circle(a,(int(x*S*16),int(y*S*16)),int(c*S*16),255,-1,cv2.LINE_8,4)
        return a>0
    mot=pita([(731,165),(714,169),(694,177),(673,190),(658,200)],[9,13,15.5,15,10])|pita([(745,198),(735,206),(724,211)],[3.5,5,3.5])   # bercak mahkota seperti sadel + bercak kecil di belakang mata
    sd=(nd.distance_transform_edt(mot)-nd.distance_transform_edt(~mot))/S;sd=B(sd,3)
    bib=np.zeros((h,w),'uint8');cv2.fillPoly(bib,[np.int32(np.array([(786,181),(776,187),(766,194),(756,200),(744,207),(732,214),(718,222),(704,229),(690,236),(690,260),(790,260)])*S)],255);bib=B(bib/255.,7)
    Image.fromarray(u8(np.dstack([rs(kw),rs(np.clip(.5+sd/24,0,1)),rs(bib)])*255)).resize((W//2,H//2),Image.LANCZOS).save(KELUAR+'/area.webp',quality=90,method=6)
    # halaman peta: 0={5}, 1={4,0}, 2={3,1}, 3={2}
    HAL=[(5,),(0,4),(1,3),(2,)];pg=np.zeros((h,w),'uint8')
    for i,gr in enumerate(HAL):pg[np.isin(g,gr)]=i*85
    Image.fromarray(cv2.resize(pg,(W,H),interpolation=cv2.INTER_NEAREST)).quantize(4).convert('L').save(KELUAR+'/hal.png',optimize=True)
    q=5;w4,h4=W//q,H//q;Am=float(Ac[-1])+1
    fx=(np.arange(w4)+.5)*q/k*S-.5;fy=(np.arange(h4)+.5)*q/k*S-.5;gx,gy=np.meshgrid(fx.astype('float32'),fy.astype('float32'));pick=lambda a:cv2.remap(a.astype('float32'),gx,gy,cv2.INTER_NEAREST)
    pl=[]
    for gr in HAL:
        v,u=ras(gr)[:2];v,u=isi((v,u),v>-5);a=np.interp(v,ixv[1],Ac)+WA;b=np.arcsin(np.clip(u,-.999,.999))/np.pi*np.interp(v,ixv[1],Rl)+ROW/2+WB
        for x,lo,hi,bit in((pick(a),-1,Am,13),(pick(b),-1,ROW+1,11)):pl.append(np.round(np.clip((x-lo)/(hi-lo),0,1)*(2**bit-1)).astype('int')<<(16-bit))
    img=np.concatenate([np.dstack([e>>8,e&255,np.zeros_like(e)]) for e in pl],0);Image.fromarray(img.astype('uint8')).save(KELUAR+'/peta.webp',lossless=True,quality=100,method=6)
    PB=120;gs=lambda dx,dy:cv2.warpAffine(rs(m),np.float32([[1,0,dx+PB],[0,1,dy+PB]]),(W+2*PB,H+2*PB));bs=1-(1-B(gs(8,13),10)*.85)*(1-B(gs(26,42),28)*.55)*(1-B(gs(40,66),60)*.40);yy,xx=np.mgrid[0:H+2*PB,0:W+2*PB];bs*=np.clip((H+2*PB-yy)/40,0,1)*np.clip((W+2*PB-xx)/40,0,1)
    bs=cv2.resize((bs*255).astype('float32'),((W+2*PB)//4,(H+2*PB)//4),interpolation=cv2.INTER_AREA);o=np.zeros_like(bs);Image.fromarray(u8(np.dstack([o,o,o,bs]))).save(KELUAR+'/bayang.webp',quality=60,alpha_quality=70,method=6)
    t=np.linspace(0,Ac[-1],160);X=np.interp(t,Ac,ixv[1]);R=np.interp(t,Ac,Rl);v0=float(np.interp(7.4,ixv[0],ixv[1]))
    meta=dict(W=W,H=H,q=q,w4=w4,h4=h4,Amax=round(Am,3),ROW=ROW,Aend=round(float(Ac[-1]),3),X0=round(v0,3),Xend=round(float(ixv[1][-1]),3),k=round(k,5),TX=X.round(2).tolist(),TR=R.round(2).tolist());print('const CF_META='+json.dumps(meta)+';')
z,ras,isi=peta();lapisan(lukis(z),ras,isi)
