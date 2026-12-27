#!/usr/bin/env python3
"""v100: lapisan gambar hognose dari satu foto. Jalankan: python3 scripts/hg-lapisan.py foto.jpg (fotonya tidak disimpan di repo).
Foto dasar: Albino Superconda 800x698 berlatar putih. Langkah: garis tepi (ditelusuri tangan, A & B) -> warna & corak dihilangkan (kanal merah)
-> badan dipetakan (panjang badan T, melintang U dengan kamera miring 27 derajat) -> tiap sisik asli diberi nomor.
Hasil di assets/hognose/: kulit.webp (bayangan + sisik + alfa), kepala.webp (R = corak kepala & tengkuk dari foto, G = mata, B = terang mata),
peta.webp + peta.bin (nomor sisik 16 bit di R & G; .bin = salinan kebal kompresi browser hemat data), bayang.webp; dan hg-peta.js (letak tiap sisik)."""
import cv2,numpy as np,sys,json,random
from PIL import Image
im=cv2.imread(sys.argv[1]);K=3
im=cv2.fastNlMeansDenoisingColored(im,None,1.2,3,5,15)
big=cv2.resize(im,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
H,W=big.shape[:2];r=big[:,:,2];g=big[:,:,1];b=big[:,:,0]
G=lambda x,s:cv2.GaussianBlur(x,(0,0),s)
sat=im.astype(np.float32).max(2)-im.astype(np.float32).min(2)
# --- masker badan: garis tepi ditelusuri dari foto (A = kepala s.d. sisi kanan, B = sisi kanan s.d. ekor, A menutupi B)
A=[(18,389),(20,384.5),(27,382),(33,377),(39,374),(43,366),(49,358),(58,350.5),(68,348),(79,346),(88,341),(98,338.5),(115,336.8),(135,336.2),(155,335),(172,332.5),(200,326),(220,319),(250,309.5),(275,299),(300,285.5),(325,267),(350,252.5),(375,240.5),(400,232),(425,226),(450,224),(475,226),(500,233),(515,239),(530,247.5),(545,261),(558,276),(568,290),(575,302.5),(579.5,315),(582,330),(582.5,349),(579,372),(571,395),(562,408),(550,420),(537,433),(520,446),(505,459),(494,470),(488.7,482),(488,494),(492.5,502.5),(502.5,510),(517.5,515.5),(535,517.8),(552.5,517.3),(572.5,513),(590,507),(610,499),(630,489.5),(650,477),(667.5,463.5),(682.5,450),(695,435),(702,420),(704,405),(702.5,393),(708,382),(728,356),(748,335),(757,335.5),(765,345),(773.7,365),(778,385),(779,405),(777.5,430),(773.7,450),(766,471),(755,491),(740,511),(722.5,530),(700,547.5),(675,561),(650,573.7),(625,583.7),(600,592),(575,597),(550,599.3),(525,598),(500,593),(477.5,583.7),(457.5,570.5),(441,557),(426,543),(412,526),(403.5,509),(400,490),(400.8,470),(407,450),(416,431),(428,414),(444,399),(459,387),(472.5,375),(484,365),(493,355),(497.3,346),(496,337),(490,327.5),(480,320),(467.5,315),(455,313),(437.5,314.5),(420,320),(405,327.5),(390,337),(370,349.5),(350,360.5),(330,369.5),(300,382),(275,391),(250,398.7),(225,404.3),(200,410),(180,415.3),(165,419),(150,423.3),(135,427.3),(118,429.8),(100,430),(85,428.3),(70,424.8),(55,421),(42,415.5),(32,409),(24,401.5),(19.5,395)]
B=[(750,327.5),(740,317.5),(722.5,307.5),(700,300.5),(680,295.5),(660,291),(649,287.5),(638.5,282),(630.7,275.5),(628,268),(627.5,259),(630,248),(633,238),(634.5,228),(634,218),(631.5,208),(625.7,197.5),(617,188.5),(605.7,181.5),(593,176.7),(578.5,174.7),(564,175.7),(551.5,179),(539,185.3),(530,192),(521.5,200),(514,209),(510,219),(508,229.5),(509,238),(515,248),(522,248),(523,240.7),(525.7,230.7),(530.7,222),(538,214),(547,208),(557,204.3),(568.5,203.3),(580,205),(589,210),(594.5,216.5),(595,223),(590,230),(583.5,238.5),(577,248),(571.5,258),(568.5,268),(567.5,278),(566,290),(568,306),(576,317),(588.5,330),(600,338),(613,344.5),(627,351),(640,356.5),(650,360.5),(670,366.5),(685,372.5),(695,380.5),(701,389),(712,398),(740,388),(760,362),(761,343)]
def poly(P):
    P=np.array(P,float);n=len(P);o=[]
    for i in range(n):
        p0,p1,p2,p3=P[i-1],P[i],P[(i+1)%n],P[(i+2)%n]
        for t in np.linspace(0,1,8,endpoint=False):o.append(.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.round((np.array(o)+.5)*K*16-8).astype(np.int32)],1,shift=4);return m
mA,mB=poly(A),poly(B)
a=np.clip((G(np.maximum(mA,mB).astype(np.float32),2.6)-.5)/.5+.42,0,1)
# --- polos: kanal merah hampir tidak memuat oranye/kuning; sisa bercak diratakan
eye=np.zeros((H,W),np.float32);cv2.ellipse(eye,(int(84.4*K),int(406.6*K)),(int(12.2*K),int(9.2*K)),-6,0,360,1,-1);es=G(eye,2.2)
S=G(cv2.resize(sat,(W,H)),4);org=np.clip((S-26)/30,0,1)*(1-np.clip(G(eye,6)*2,0,1));w=(1-org)*a*(1-np.clip(G(eye,8)*2,0,1))+1e-3
base=G(r*w,26)/G(w,26);cur=G(r*(1-eye)+base*eye,7);gain=1+(base/np.maximum(cur,1)-1)*np.clip(org*1.2,0,1)
v=np.clip(r*np.clip(gain,.9,1.2),0,255)/255
lo=G(v*a,60)/np.maximum(G(a,60),1e-3);v=np.clip(v/np.clip(lo,.8,1)*.955,0,1)
hw=1/(1+np.exp((np.mgrid[0:H,0:W][1]-150*K)/(14*K)));v=v*(1-hw)+(G(v,1.6)*.75+v*.25)*hw;v=np.clip(1-(1-v)*(1.5-.25*hw),0,1)
# bentuk badan: tepi sedikit lebih gelap, terang dari kiri atas
dA,dB=[cv2.distanceTransform(m,cv2.DIST_L2,5) for m in(mA,mB)];mid=cv2.distanceTransform(np.maximum(mA,mB),cv2.DIST_L2,5);X=np.mgrid[0:H,0:W][1];sm=(mA==1)&(mB==1)&(X>640*K);d=np.where(sm|(X>640*K),mid,np.where(mA==1,dA,dB)).astype(np.float32);rim=1-np.exp(-d/16);v=v*(.74+.26*rim)
gx,gy=cv2.Sobel(G(np.minimum(d,75),14),cv2.CV_32F,1,0),cv2.Sobel(G(np.minimum(d,75),14),cv2.CV_32F,0,1);lt=np.clip((gx*.45+gy*.9)/8,-1,1);v=v*(1+.07*lt)
v=np.clip(v,0,1)*250
out=np.dstack([v*.985,v*.993,v])*(1-es[...,None])+big*es[...,None]
rgba=np.dstack([np.clip(out,0,255),a*255]).astype(np.uint8)
ys,xs=np.where(a>.02);p=30;rgba=rgba[max(0,ys.min()-p):ys.max()+p,max(0,xs.min()-p):xs.max()+p]

from scipy.interpolate import CubicSpline
x0,y0=max(0,xs.min()-p),max(0,ys.min()-p)   # potongan yang sama dengan gambar polos
CP=[(28,392),(60,388),(100,384),(150,380),(200,367),(250,354),(300,333),(350,306),(400,283),(450,269),(497,276),(530,302),(540,340),(520,390),(467,437),(444,482),(466,528),(525,557),(575,555),(625,537),(677,510),(719,470),(740,422),(738,378),(715,346),(668,330),(635,316),(604,291),(600,258),(613,224),(607,200),(570,189.5),(545,195.5),(528,209),(518,225),(515,241)]
nA=21;CP=np.array(CP,float);u=np.r_[0,np.cumsum(np.hypot(*np.diff(CP,axis=0).T))];cs=CubicSpline(u,CP);uu=np.linspace(0,u[-1],900);C=cs(uu);iA=np.searchsorted(uu,u[nA+1]);iB=np.searchsorted(uu,u[nA+2])
dA2=cv2.distanceTransform(mA,cv2.DIST_L2,5)/K;dU=cv2.distanceTransform(np.maximum(mA,mB),cv2.DIST_L2,5)/K;dB2=cv2.distanceTransform(mB,cv2.DIST_L2,5)/K
def at(D,q):
    X,Y=(q[:,0]*K).astype(int),(q[:,1]*K).astype(int);return D[np.clip(Y,0,H-1),np.clip(X,0,W-1)]
R=np.where(uu<u[nA-1],at(dA2,C),np.where(uu>u[nA+5],at(dB2,C),at(dU,C)));R=np.maximum(cv2.GaussianBlur(R[None].astype(np.float32),(0,0),9)[0],3);pass
arc=np.r_[0,np.cumsum(np.hypot(*np.diff(C,axis=0).T))];LT=arc[-1];tan=np.gradient(C,axis=0);tan/=np.linalg.norm(tan,axis=1)[:,None]
q=2;w,h=(rgba.shape[1])//q,(rgba.shape[0])//q
gy_,gx_=np.mgrid[0:h,0:w];PXo=(gx_*q+x0+q/2)/K;PYo=(gy_*q+y0+q/2)/K
smp=lambda M:cv2.resize(M[y0:y0+h*q,x0:x0+w*q].astype(np.float32),(w,h),interpolation=cv2.INTER_AREA)
a_=smp(a);ins=a_>.01;inA=(smp(mA)>.5)&(PXo<640);inB=(smp(mB)>.5)&~(smp(mA)>.5)&(PXo<690)
def near(px,py,lo,hi):
    idx=np.arange(lo,hi);best=np.full(len(px),1e9);bi=np.zeros(len(px),int)
    for i in idx:
        dd=((px-C[i,0])**2+(py-C[i,1])**2)/R[i]**2;m=dd<best;best[m]=dd[m];bi[m]=i
    return bi
BI=np.zeros((h,w),int)
for m,lo,hi in((ins&inA,0,iA),(ins&inB&~inA,iB,900),(ins&~inA&~inB,0,900)):BI[m]=near(PXo[m],PYo[m],lo,hi)
dx,dy=PXo-C[BI,0],PYo-C[BI,1];tx,ty=tan[BI,0],tan[BI,1];Tm=arc[BI]+dx*tx+dy*ty;s=np.clip((-dx*ty+dy*tx)/R[BI],-1,1)
# kamera miring ±32°: garis punggung bergeser ke atas gambar
phi=np.deg2rad(27);ey=tx;th=np.arcsin(s)-np.arctan2(-np.sin(phi)*ey,np.cos(phi));Um=np.where(np.abs(th)<np.pi/2,np.sin(th),np.sign(th)*(1+np.abs(th)-np.pi/2))
# sisik asli: tiap sisik satu warna. v101 (web): kontras dinormalkan setempat dulu, supaya garis antar sisik di bagian foto yang terang ikut terbaca
# (dulu sisik di sana menyatu atau pecah, jadi coraknya tampak robek)
from skimage.segmentation import watershed
from skimage.morphology import reconstruction
vv=smp(v/250.)*np.where(a_>0,1,0);m_=(a_>.6).astype(np.float32);gm=lambda x,s:G(x*m_,s)/np.maximum(G(m_,s),1e-3)
f=vv-gm(vv,6);f=G((np.clip(f/np.sqrt(np.maximum(gm(f*f,10),1e-7)),-3,1.2)*m_).astype(np.float32),1.6)
mx=(f>=cv2.dilate(f,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))-1e-6)&(a_>.5);mk=watershed(-f,cv2.connectedComponents(mx.astype(np.uint8))[1],mask=a_>.004,compactness=.004)
S2=cv2.resize(sat,(W,H),interpolation=cv2.INTER_CUBIC);hp=np.clip((G(S2,2.2)-52)/30,0,1)*(np.mgrid[0:H,0:W][1]<207*K);hp=smp(hp*(1-np.clip(G(eye,3)*1.5,0,1)))
gx_=np.indices((h,w))[1];hp=reconstruction(np.where((gx_>165)&(gx_<330),1.,hp),hp,method='erosion')   # noda pucat (pantulan cahaya) di tengah bercak tengkuk ditutup
E=smp(es);el=smp(np.clip(big[:,:,1]/120,0,1.6)*es);EX=[(84.2-x0/K)*K/q,(405.6-y0/K)*K/q]

D='assets/hognose/';H8=lambda x:np.clip(np.round(x),0,255).astype(np.uint8)
ids=np.unique(mk[a_>.004]);ren=np.zeros(mk.max()+1,int);ren[ids]=np.arange(1,len(ids)+1);idm=ren[mk]
cT=np.bincount(idm.ravel(),Tm.ravel())/np.maximum(np.bincount(idm.ravel()),1);cU=np.bincount(idm.ravel(),Um.ravel())/np.maximum(np.bincount(idm.ravel()),1)
Image.fromarray(np.dstack([H8(vv*255)]*3+[H8(a_*255)])).save(D+'kulit.webp',quality=88,alpha_quality=95,method=6)
Image.fromarray(np.dstack([H8(hp*255),H8(E*255),H8(el/1.6*255)])).save(D+'kepala.webp',quality=90,method=6)
P=np.dstack([idm>>8,idm&255,idm*0]).astype(np.uint8);Image.fromarray(P).save(D+'peta.webp',lossless=True,quality=100,method=6);open(D+'peta.bin','wb').write(b'MLP1'+open(D+'peta.webp','rb').read())
pb=60;sh=np.pad(a_,pb);sh=np.roll(sh,(14,4),(0,1));sh=.62*cv2.GaussianBlur(sh,(0,0),11)+.28*cv2.GaussianBlur(np.pad(a_,pb),(0,0),4);sm=cv2.resize(np.clip(sh,0,.8),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
Image.fromarray(np.dstack([H8(sm*0)]*3+[H8(sm*255)])).save(D+'bayang.webp',quality=80,alpha_quality=80,method=6)
r_=random.Random(95);isi=[i for i in range(w*h) if 8<(P[i//w,i%w,1])<247];cek=[int(x) for i in sorted(r_.sample(isi,40)) for x in (i,int(P[i//w,i%w,0])*256+int(P[i//w,i%w,1]))]
M=dict(W=w,H=h,LT=round(float(LT),1),hw=round(float(np.median(R[200:700])),2),eye=[round(x,1) for x in EX],pb=pb,n=len(ids))
open('hg-peta.js','w').write('// Dibuat scripts/hg-lapisan.py: letak tiap sisik asli hognose. T = jarak dari moncong (piksel foto), U = melintang x100 (0 = punggung).\n'
 +'const HF_META='+json.dumps(M,separators=(',',':'))+';\nHF_META.T='+json.dumps([int(round(x)) for x in cT],separators=(',',':'))+';\nHF_META.U='+json.dumps([int(round(x*100)) for x in cU],separators=(',',':'))
 +';\nif(typeof PETA_CEK!=="undefined")PETA_CEK["assets/hognose/peta.webp"]='+json.dumps(cek,separators=(',',':'))+';\n');print(M)
