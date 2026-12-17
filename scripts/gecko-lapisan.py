"""Pisahkan foto dasar leopard gecko jadi lapisan untuk gecko-foto.js.
Pakai: python3 scripts/gecko-lapisan.py foto.png      (butuh opencv-python-headless, numpy, scipy, Pillow)
Hasil: assets/gecko/{kulit,area,bayang,peta}.webp + mata.png, dan GF_META dicetak untuk disalin ke gecko-foto.js.
Titik-titik di bawah (kaki, mata, potongan badan) diukur khusus untuk foto ini (1946x1946, dipotong ke 1750x1060)."""
import sys,os,cv2,numpy as np,json
from PIL import Image
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','gecko');os.makedirs(OUT,exist_ok=True)
from scipy.interpolate import PchipInterpolator as PC
from scipy.ndimage import distance_transform_edt as edt
a=cv2.imread(sys.argv[1],-1)[500:1560,130:1880].copy()
H,W=a.shape[:2];B=lambda m,s:cv2.GaussianBlur(m.astype('float32'),(0,0),s)
def poly(pts):
    m=np.zeros((H,W),'uint8');cv2.fillPoly(m,[np.int32(np.array(pts)*16)],255,cv2.LINE_AA,4);return m.astype('float32')/255
al=a[...,3].astype('float32')/255
al*=1-poly([(1026,794),(1042,776),(1055,802),(1038,807)])   # buang serpihan di tumit
rgb=a[...,2::-1].astype('float32')/255
# jempol kaki belakang kiri: di foto ujungnya menempel ke ekor (sisanya bulatan tumpul), jadi dibentuk ulang dari jempol kaki depan kiri
M_=cv2.getAffineTransform(np.float32([(660.7,665.7),(684.4,695.5),(687,668)]),np.float32([(998,769),(1021,809),(1035,773)]))
jp=poly([(660,666),(660.5,657),(664,649),(670,643.5),(677,641.5),(684,645),(688,653),(689,664),(687.5,672),(688.5,682),(688,691),(685,695.5),(680,695),(674,688),(667,678)])
jw=cv2.warpAffine(rgb,M_,(W,H),flags=cv2.INTER_CUBIC);jm=cv2.warpAffine(jp*al,M_,(W,H),flags=cv2.INTER_LINEAR);zn=poly([(994,769.5),(1040,773),(1048,801),(1036,806),(1028,816),(994,816)])
yj=np.mgrid[0:H,0:W][0];pu=np.clip(cv2.GaussianBlur(jm,(0,0),3)*1.9-.75,0,1);mj=np.where(yj>768,jm>.02,pu)*1.;mj=np.where(yj>768,np.clip((yj-768)/6.,0,1)*(1-pu)+pu,pu)*(cv2.dilate(jm,np.ones((3,3)))>0)
rgb=np.clip(rgb*(1-mj[...,None])+jw*mj[...,None],0,1);al=al*(1-zn)+np.maximum(jm,al*0)*zn;al=np.where((yj<=771)&(zn>0),np.maximum(al,a[...,3]/255.*(yj<=771)),al).astype('float32')
# isi warna di luar alpha supaya tepi bersih
in_=al>.6;idx=edt(~in_,return_indices=True)[1];rgb=rgb[idx[0],idx[1]]
Y=rgb@np.array([.299,.587,.114],'float32')
# --- mata
eye_open=poly([(209,160),(211,154),(217,144),(223,136),(230,131),(238,128.5),(255,128),(275,129),(287,131),(293,134),(297,140),(298,148),(297,158),(293,167),(286,175),(277,182),(265,186),(252,187),(241,185),(230,178),(219,169)])
lid=poly([(199,160),(200,148),(205,137),(214,126),(226,118),(240,113),(256,111.5),(275,113),(290,118),(301,125),(308,134),(311,142),(309,153),(306,165),(300,178),(291,188),(278,195),(260,198.5),(242,196),(226,189),(212,180),(203,171)])
# --- lubang telinga & hidung (merah)
red=np.clip((rgb[...,0]-rgb[...,1]-.17)/.12,0,1);box=np.zeros((H,W),'float32');box[190:275,425:505]=1;box[160:200,62:100]=1
hole=B(red*box,1.0);holeD=cv2.dilate(hole,np.ones((7,7)))
# --- kulit: tutup mata & lubang, lalu ratakan
mk=((holeD>.05)|(lid>.02)).astype('uint8');mk=cv2.dilate(mk,np.ones((5,5)))
Yi=cv2.inpaint((Y*255).clip(0,255).astype('uint8'),mk,7,cv2.INPAINT_TELEA).astype('float32')/255
w=in_.astype('float32');lo=B(Yi*w,38)/np.maximum(B(w,38),1e-3);det=Yi/np.maximum(lo,.05)
# bayangan sekitar kelopak tetap ada
# --- bagian tubuh
def ramp(p0,p1,s0,s1): # jarak bertanda dari garis p0->p1 (kiri=-)
    yy,xx=np.mgrid[0:H,0:W].astype('float32');dx,dy=p1[0]-p0[0],p1[1]-p0[1];n=np.hypot(dx,dy)
    d=((xx-p0[0])*dy-(yy-p0[1])*dx)/n;return np.clip((d-s0)/(s1-s0),0,1)
fl=poly([(705,352),(752,376),(795,400),(816,430),(829,452),(845,520),(780,630),(700,730),(500,730),(500,590),(640,575),(690,470),(648,420),(660,385)])*(1-ramp((640,430),(712,340),-60,5))
ff=poly([(578,385),(612,402),(648,418),(645,460),(580,525),(400,525),(400,400),(540,400)])
hl=poly([(978,496),(1000,478),(1020,465),(1055,457),(1120,453),(1180,456),(1225,467),(1290,490),(1330,560),(1300,634),(1200,640),(1090,640),(1088,720),(1060,772),(1048,803),(1030,812),(980,800),(790,800),(790,670),(950,670),(950,500)])*ramp((1262,650),(1245,450),-50,30)
hf=poly([(1440,430),(1540,395),(1650,500),(1760,570),(1760,730),(1560,720),(1551,655),(1546,632),(1538,540),(1512,563),(1480,540),(1450,480)])*(1-ramp((1505,565),(1452,435),-45,0))
leg=np.clip(np.maximum.reduce([fl,ff,hl,hf]),0,1);far=np.clip(np.maximum(ff,hf),0,1)
head=ramp((510,352),(548,85),-25,25)
# --- peta tubuh: E0 (sisi jauh / luar ekor), E1 (perut / sisi dalam ekor), ps = letak punggung, b = lengkung
S=[((430,44),(390,336),-.86,0),((560,88),(520,352),-.83,0),((640,124),(605,395),-.8,0),((740,134),(705,448),-.78,0),((850,136),(838,458),-.76,0),((960,139),(930,484),-.73,0),((1070,153),(1005,505),-.68,0),((1180,178),(1080,505),-.6,0),((1280,233),(1150,512),-.5,4),((1360,304),(1200,530),-.38,8),((1425,400),(1240,565),-.24,16),((1495,510),(1262,602),-.08,38),((1552,725),(1272,640),.06,66),((1532,815),(1235,680),.14,86),((1490,872),(1200,712),.2,85),((1430,906),(1160,745),.22,74),((1360,936),(1120,765),.24,60),((1275,962),(1080,790),.25,46),((1190,977),(1030,822),.25,32),((1080,990),(960,860),.25,20),((970,997),(880,885),.25,12),((840,999),(780,914),.25,6),((720,1006),(680,944),.25,3),((590,1020),(560,988),.25,1),((440,1034),(436,1018),.25,0)]
E0=np.array([s[0] for s in S],float);E1=np.array([s[1] for s in S],float);ps=np.array([s[2] for s in S]);b=np.array([s[3] for s in S])
k=np.arange(len(S));kk=np.linspace(0,len(S)-1,5200);from scipy.ndimage import gaussian_filter1d as g1
f=lambda v:g1(PC(k,v)(kk),130,mode='nearest')
e0=np.stack([f(E0[:,0]),f(E0[:,1])],1);e1=np.stack([f(E1[:,0]),f(E1[:,1])],1);p_s=f(ps);bb=f(b)
mid=(e0+e1)/2;hv=(e1-e0)/2;R=np.hypot(hv[:,0],hv[:,1])
nrm=np.stack([-hv[:,1],hv[:,0]],1)/R[:,None]  # arah tegak lurus; pilih ke arah pangkal (kepala)
ax=np.gradient(mid,axis=0);sg=np.sign((nrm*ax).sum(1));nrm*=-sg[:,None]
spine=mid+p_s[:,None]*hv+(bb*(1-p_s**2))[:,None]*nrm
X=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(mid+0.0*spine,axis=0).T))]) # panjang sepanjang sumbu tengah
Xmax=X[-1]
q=4;w4,h4=W//q+1,H//q+1;ac=np.zeros((h4,w4,4))
for pp in np.linspace(-1.12,1.12,900):
    pt=mid+pp*hv+(bb*(1-pp*pp))[:,None]*nrm
    th=np.arcsin(np.clip(pp,-1,1)*.985)-np.arcsin(p_s*.985)
    ix=np.rint(pt[:,0]/q).astype(int);iy=np.rint(pt[:,1]/q).astype(int);ok=(ix>=0)&(iy>=0)&(ix<w4)&(iy<h4)
    ac_=np.stack([X,th,np.full_like(X,pp),np.ones_like(X)],1)[ok];np.add.at(ac,(iy[ok],ix[ok]),ac_)
hit=ac[...,3]>0;m=ac[...,:3]/np.maximum(ac[...,3:],1);ii=edt(~hit,return_indices=True)[1];m=m[ii[0],ii[1]]
# jangan campur ekor dengan badan saat menghaluskan
m=np.stack([cv2.GaussianBlur(m[...,i].astype('float32'),(0,0),.8) for i in range(3)],-1)
Xn=np.clip(m[...,0]/Xmax,0,1);Tn=np.clip(m[...,1]/5+.5,0,1)
u16=lambda v:np.rint(v*65535).astype('uint32')
def enc(v):u=u16(v);return (u>>8).astype('uint8'),(u&255).astype('uint8')
x1,x0=enc(Xn);t1,t0=enc(Tn);Z=np.zeros_like(x1)
peta=np.concatenate([np.dstack([x1,x0,Z]),np.dstack([t1,t0,Z])],0)
Image.fromarray(peta).save(f'{OUT}/peta.webp',lossless=True,quality=100,method=6)
full=cv2.resize(m.astype('float32'),(w4*q,h4*q),interpolation=cv2.INTER_LINEAR)[:H,:W]
# --- volume halus buatan
pf=full[...,2];vol=1-.16*np.clip(pf-.15,0,1)**1.5*(full[...,0]<X[np.searchsorted(kk,11)])-.1*np.clip(-pf-.35,0,1)**1.5*(full[...,0]>X[np.searchsorted(kk,11)])
vol=B(vol,14);vol=vol*(1-leg)+leg
d=edt(al>.5);rim=1-.2*np.exp(-d/7.)-.1*np.exp(-d/26.)
vol*=rim;vol*=1-.10*far
sh=(lo/np.percentile(lo[in_],72))*det**1.22*vol
sh=np.where(in_,sh,1);
# skala 0..1.5 -> 0..255
g=np.clip(sh/1.5,0,1)
k_=cv2.resize(np.dstack([g*255]*3+[al*255]).round().astype('uint8'),(1250,757),interpolation=cv2.INTER_AREA);Image.fromarray(k_).save(f'{OUT}/kulit.webp',quality=86,alpha_quality=90,method=6)
a_=(np.dstack([leg,head,hole])*255).round().astype('uint8')   # R = kaki, G = kepala, B = lubang
Image.fromarray(cv2.resize(a_,(875,530),interpolation=cv2.INTER_AREA)).save(f'{OUT}/area.webp',lossless=True,method=6)
# mata: R=iris (kecerahan), G=bukaan, B=kelopak ; pupil & kilau dari kecerahan
ey=Y.copy();pup=poly([(257,131),(259.5,137),(261,145),(262,156),(261,168),(260,176),(257.5,183),(255,176),(253,168),(251.5,156),(253,145),(255,137)])
gl=np.clip((Y-.78)/.12,0,1)*poly([(240,144),(241,138),(248,134),(253,137),(252,142),(246,146)])
iris=ey.copy();mm=((pup>.02)|(gl>.02)).astype('uint8');iris=cv2.inpaint((iris*255).astype('uint8'),cv2.dilate(mm,np.ones((3,3))),3,cv2.INPAINT_TELEA).astype('float32')/255
eb=(192,104,320,206);x0,y0,x1_,y1_=eb
lidY=Y*(lid>.0);E1_=np.dstack([lid*(1-eye_open),eye_open,iris*eye_open+lidY*(1-eye_open)])[y0:y1_,x0:x1_]
E2_=np.dstack([np.zeros_like(pup),gl,pup])[y0:y1_,x0:x1_]
cv2.imwrite(f'{OUT}/mata.png',np.rint(np.concatenate([E1_,E2_],0).clip(0,1)*255).astype('uint8'))
Rt=np.interp(np.linspace(0,Xmax,64),X,R).round(1).tolist()
kx=lambda i:float(X[np.argmin(abs(kk-i))]/Xmax)
meta=dict(W=W,H=H,q=q,w4=w4,h4=h4,Xmax=round(float(Xmax),1),R=Rt,eye=eb,x_neck=kx(1),x_tail=kx(11.6),x_base=kx(10));print('const GF_META='+json.dumps(meta,separators=(',',':'))+';')
sc=np.zeros((H,W),'float32');M=np.float32([[1,0,8],[0,1,16]]);sa=cv2.warpAffine(al,M,(W,H))
wide=poly([(560,440),(820,560),(1000,700),(1280,690),(1520,700),(1500,600),(1000,470),(700,420)])
yy=np.arange(H)[:,None].astype('float32');xx=np.arange(W)[None].astype('float32')
sd=np.maximum(B(sa,11)*.62,B(wide,55)*.5)*np.clip((H-6-yy)/34,0,1)*np.clip((W-4-xx)/40,0,1)*np.clip((xx-4)/26,0,1)
b_=cv2.resize((sd.clip(0,1)*255).astype('uint8'),(438,265),interpolation=cv2.INTER_AREA);z_=np.zeros_like(b_);Image.fromarray(np.dstack([z_,z_,z_,b_])).save(f'{OUT}/bayang.webp',quality=60,alpha_quality=70,method=6)
