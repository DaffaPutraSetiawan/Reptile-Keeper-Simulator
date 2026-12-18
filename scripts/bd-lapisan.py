"""Pisahkan foto dasar bearded dragon jadi lapisan untuk bd-foto.js.
Pakai: python3 scripts/bd-lapisan.py bearded_dragon_dewasa_polos_transparan.png   (butuh opencv-python-headless, numpy, scipy, Pillow)
Hasil: assets/bearded/*.webp + mata.png, dan BF_META dicetak untuk disalin ke bd-foto.js.
Foto 2160x2160 dibalik (kepala di kiri) lalu dipotong ke 2020x1480; semua titik di bawah diukur khusus untuk foto ini."""
import sys,cv2,numpy as np,json,os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','bearded');os.makedirs(OUT,exist_ok=True)
from PIL import Image
from scipy.interpolate import PchipInterpolator as PC
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter1d as g1
a=cv2.flip(cv2.imread(sys.argv[1],-1),1)[310:1790,100:2120].copy();H,W=a.shape[:2];B=lambda m,s:cv2.GaussianBlur(m.astype('float32'),(0,0),s)
def poly(p):
    m=np.zeros((H,W),'uint8');cv2.fillPoly(m,[np.int32(np.array(p)*16)],255,cv2.LINE_AA,4);return m.astype('float32')/255
def ell(c,ax,an=0):
    m=np.zeros((H,W),'uint8');cv2.ellipse(m,(int(c[0]*16),int(c[1]*16)),(int(ax[0]*16),int(ax[1]*16)),an,0,360,255,-1,cv2.LINE_AA,4);return m.astype('float32')/255
# cakar yang tidak ada di foto: dua jari kaki depan kiri & jempol kaki belakang kanan (garis tengah, tebal pangkal)
CAKAR=[([(201,1151),(187,1143),(175,1143),(166,1150),(162,1163)],7.6),([(126,1203),(114,1206),(106,1215),(103,1226),(104,1240)],7.8),([(1168,344),(1166,330),(1161,320),(1152,314),(1143,315)],7.0)]
def cakar(a,P,r0):
    P=np.array(P,float);k=np.arange(len(P));t=np.linspace(0,len(P)-1,160);q=np.stack([PC(k,P[:,0])(t),PC(k,P[:,1])(t)],1);h=np.zeros((H,W),'float32');Y_,X_=np.mgrid[0:H,0:W]
    for (x,y),u in zip(q,np.linspace(0,1,160)):
        r=r0*(1-u)**.62+.9;x0,y0=int(x-9),int(y-9);c=(slice(max(y0,0),y0+20),slice(max(x0,0),x0+20));h[c]=np.maximum(h[c],r*np.sqrt(np.clip(1-((X_[c]-x)**2+(Y_[c]-y)**2)/r**2,0,1)))
    m=np.clip(cv2.GaussianBlur((h>0).astype('float32'),(0,0),.8),0,1);gy,gx=np.gradient(cv2.GaussianBlur(h,(0,0),1.));n=1/np.sqrt(gx*gx+gy*gy+1);v=np.clip(.52+.42*np.clip((gx*.45+gy*.6+.66)*n,0,1),0,1)
    awal=np.clip(np.hypot(X_-q[0,0],Y_-q[0,1])/9.-.35,0,1);w=m*awal;o=a.astype('float32');c=np.dstack([v*215,v*226,v*240])
    o[...,:3]=np.where((a[...,3:]>0),o[...,:3]*(1-w[...,None])+c*w[...,None],c);o[...,3]=np.maximum(o[...,3],m*255);return np.rint(o).clip(0,255).astype('uint8')
for P_,r_ in CAKAR:a=cakar(a,P_,r_)
al=a[...,3].astype('float32')/255;in_=al>.6;ix=edt(~in_,return_indices=True)[1];rgb=(a[...,2::-1].astype('float32')/255)[ix[0],ix[1]];Y=rgb@np.array([.3,.59,.11],'float32')
hole=np.maximum(ell((351,590),(28,19),4),ell((109,385),(14,8),32));mata=ell((220,427),(31,27));buka=ell((220,427.5),(22.5,18),-12)
mk=((cv2.dilate(hole,np.ones((9,9)))>.05)|(buka>.02)).astype('uint8');mk=cv2.dilate(mk,np.ones((7,7)))
Yi=cv2.inpaint((Y*255).clip(0,255).astype('uint8'),mk,7,cv2.INPAINT_TELEA).astype('float32')/255
w=in_.astype('float32');nb=lambda v,s:B(v*w,s)/np.maximum(B(w,s),1e-3)
ramp=lambda v,x0,x1:np.clip((v-x0)/(x1-x0),0,1);yy,xx=np.mgrid[0:H,0:W].astype('float32')
fl=poly([(362,735),(430,742),(492,810),(512,870),(546,955),(562,1060),(562,1130),(400,1260),(300,1430),(50,1430),(50,1110),(250,1110),(340,1040),(425,995),(400,940),(392,880)])*ramp(yy,745,850)
ff=poly([(600,575),(625,548),(700,528),(792,548),(802,604),(760,625),(690,625),(640,610)])*(1-ramp(yy,585,622))
hl=poly([(1266,1012),(1266,950),(1285,890),(1315,845),(1365,802),(1425,788),(1500,820),(1520,890),(1480,930),(1440,960),(1540,990),(1700,1130),(1800,1250),(1720,1480),(1450,1400),(1450,1200),(1535,1135),(1310,1096),(1285,1060)])*(1-ramp((xx-1400)*.75-(yy-860)*.66,20,85)*(yy<935))
hf=poly([(1140,650),(1080,565),(1055,500),(950,480),(950,295),(1225,310),(1262,500),(1312,596),(1345,640),(1240,665)])*(1-ramp(yy,590,655))
leg=np.clip(np.maximum.reduce([fl,ff,hl,hf]),0,1);far=np.maximum(ff,hf)
head=1-ramp((xx-505)*.62+(yy-560)*-.30,-30,40);head=np.clip(head*(1-ramp(yy,690,760)),0,1)
# posisi sepanjang kaki (px)
kaki=np.zeros((H,W),'float32')
for m,P in((fl,[(450,800),(470,950),(490,1060),(380,1160),(260,1240),(110,1300)]),(hl,[(1410,840),(1350,1000),(1560,1070),(1600,1200),(1630,1400)]),(hf,[(1235,650),(1150,520),(1130,400),(980,330)]),(ff,[(750,620),(690,545)])):
    P=np.array(P,float);t=np.linspace(0,len(P)-1,90);k=np.arange(len(P));q=np.stack([PC(k,P[:,0])(t),PC(k,P[:,1])(t)],1);c=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]
    s=4;d=np.stack([(xx[::s,::s]-x)**2+(yy[::s,::s]-y)**2 for x,y in q]);wt=np.exp(-(d-d.min(0))/1400);v=(wt*c[:,None,None]).sum(0)/wt.sum(0);v=cv2.resize(v.astype('float32'),(W//s*s,H//s*s));v=cv2.copyMakeBorder(v,0,H-v.shape[0],0,W-v.shape[1],cv2.BORDER_REPLICATE);kaki=np.where(m>.02,v,kaki)
ii=edt(~(leg>.02),return_indices=True)[1];kaki=kaki[ii[0],ii[1]]
# peta badan
S=[((440,328),(300,700),-.9,0),((560,508),(440,790),-.82,0),((640,585),(545,965),-.76,0),((715,605),(645,1055),-.72,0),((800,600),(765,1135),-.68,0),((900,616),(875,1163),-.66,0),((1000,636),(990,1166),-.64,0),((1100,640),(1105,1140),-.6,0),((1200,640),(1200,1070),-.54,0),((1300,630),(1300,1000),-.46,0),((1400,624),(1405,930),-.38,0),((1500,604),(1510,885),-.3,6),((1600,577),(1630,845),-.22,14),((1700,546),(1745,795),-.16,20),((1775,512),(1865,732),-.12,24),((1812,465),(1965,640),-.1,24),((1820,418),(1994,515),-.1,22),((1812,375),(1985,395),-.1,20),((1790,340),(1935,300),-.1,16),((1750,296),(1858,220),-.1,12),((1690,250),(1762,150),-.1,9),((1600,192),(1642,107),-.1,6),((1500,150),(1530,74),-.1,4),((1380,118),(1400,50),-.1,3),((1250,88),(1262,38),-.1,2),((1120,65),(1126,28),-.1,1),((1000,48),(1003,34),-.1,0)]
E0=np.array([s[0] for s in S],float);E1=np.array([s[1] for s in S],float);ps=np.array([s[2] for s in S]);b=np.array([s[3] for s in S])
k=np.arange(len(S));kk=np.linspace(0,len(S)-1,6400);f=lambda v:g1(PC(k,v)(kk),120,mode='nearest')
e0=np.stack([f(E0[:,0]),f(E0[:,1])],1);e1=np.stack([f(E1[:,0]),f(E1[:,1])],1);p_s=f(ps);bb=f(b);mid=(e0+e1)/2;hv=(e1-e0)/2;R=np.hypot(hv[:,0],hv[:,1])
nrm=np.stack([-hv[:,1],hv[:,0]],1)/R[:,None];ax=np.gradient(mid,axis=0);nrm*=-np.sign((nrm*ax).sum(1))[:,None]
X=np.r_[0,np.cumsum(np.hypot(*np.diff(mid,axis=0).T))];Xm=X[-1]
q=5;w4,h4=W//q+1,H//q+1;ac=np.zeros((h4,w4,4))
for pp in np.linspace(-1.12,1.12,1000):
    pt=mid+pp*hv+(bb*(1-pp*pp))[:,None]*nrm;th=np.arcsin(np.clip(pp,-1,1)*.985)-np.arcsin(p_s*.985)
    jx=np.rint(pt[:,0]/q).astype(int);jy=np.rint(pt[:,1]/q).astype(int);ok=(jx>=0)&(jy>=0)&(jx<w4)&(jy<h4);np.add.at(ac,(jy[ok],jx[ok]),np.stack([X,th,np.full_like(X,pp),np.ones_like(X)],1)[ok])
hit=ac[...,3]>0;m=ac[...,:3]/np.maximum(ac[...,3:],1);jj=edt(~hit,return_indices=True)[1];m=m[jj[0],jj[1]];m=np.stack([cv2.GaussianBlur(m[...,i].astype('float32'),(0,0),.8) for i in range(3)],-1)
enc=lambda v:(lambda u:((u>>8).astype('uint8'),(u&255).astype('uint8')))(np.rint(np.clip(v,0,1)*65535).astype('uint32'))
x1,x0=enc(m[...,0]/Xm);t1,t0=enc(m[...,1]/5+.5);Z=np.zeros_like(x1);Image.fromarray(np.concatenate([np.dstack([x1,x0,Z]),np.dstack([t1,t0,Z])],0)).save(OUT+'/peta.webp',lossless=True,quality=100,method=6)
full=cv2.resize(m.astype('float32'),(w4*q,h4*q))[:H,:W];xb=float(np.interp(11,kk,X))
# alfa tanpa duri tepi
zona=np.maximum.reduce([poly([(420,310),(660,560),(640,640),(380,420)]),poly([(790,540),(1750,480),(1750,620),(1340,700),(1140,700),(790,680)]),poly([(150,560),(400,690),(400,760),(330,745),(190,680)]),poly([(1430,850),(1530,850),(1530,960),(1430,960)])])
op=cv2.morphologyEx((al*255).astype('uint8'),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(51,51)));op=np.clip((B(op/255.,5)-.5)/.3+.5,0,1);zb=np.clip(B(zona,6),0,1);licin=np.minimum(al,al*(1-zb)+op*zb)
# duri: baris sisi badan, jenggot, duri tepi
bar=np.zeros((H,W),'uint8');cv2.polylines(bar,[np.int32([(560,770),(600,830),(650,910),(715,985),(800,1040),(950,1070),(1100,1068),(1190,1030),(1240,970)])],False,255,44,cv2.LINE_AA)
duri=np.maximum.reduce([B(bar/255.,6)*(1-leg),B(poly([(215,640),(250,650),(330,655),(480,655),(470,700),(330,712),(270,692)]),4),np.clip((al-licin)*1.5,0,1)])
# kulit
Yn=Yi/np.percentile(Yi[in_],70);lo=nb(Yn,34);det=Yn/np.maximum(lo,.05)
pf=full[...,2];bd=full[...,0]<xb;vol=1-.2*np.clip(pf-.1,0,1)**1.5*bd-.16*np.clip(pf-.3,0,1)**1.4*(~bd)-.1*np.clip(-pf-.45,0,1)*(~bd)
vol=B(vol,16);vol=vol*(1-leg)+leg;vol=vol*(1-head)+head*(1-.16*ramp(yy-.9*(xx-60),430,640)*(xx<420));d=edt(al>.5);vol*=1-.2*np.exp(-d/8.)-.12*np.exp(-d/32.);vol*=1-.12*far
sh=np.where(in_,lo*det**1.3*vol,1);hal=np.where(in_,nb(np.where(in_,lo*det*vol,1),8),1)   # hal = kulit tanpa tonjolan sisik
sh=sh[ix[0],ix[1]];hal=hal[ix[0],ix[1]];g=lambda v:np.clip(v/1.5,0,1)*255;LW,LH=1440,1055;rs=lambda v,w_,h_:cv2.resize(v.astype('float32'),(w_,h_),interpolation=cv2.INTER_AREA)
u8=lambda v:np.rint(np.clip(v,0,255)).astype('uint8')
Image.fromarray(u8(np.dstack([rs(g(sh),LW,LH)]*3+[rs(al*255,LW,LH)]))).save(OUT+'/kulit.webp',quality=84,alpha_quality=90,method=6)
Image.fromarray(u8(np.dstack([rs(leg*255,1010,740),rs(head*255,1010,740),rs(hole*255,1010,740)]))).save(OUT+'/area.webp',quality=88,method=6)
Image.fromarray(u8(np.dstack([rs(licin*255,1010,740),rs(duri*255,1010,740),rs(g(hal),1010,740)]))).save(OUT+'/bantu.webp',quality=88,method=6)
ck=np.zeros((H,W),'uint8')
for p,q_ in(((64,1287),(86,1262)),((94,1384),(108,1348)),((247,1390),(245,1350)),((1516,1322),(1506,1288)),((1576,1396),(1562,1352)),((1686,1450),(1658,1412)),((1757,1237),(1738,1206)),((970,328),(990,322)),((972,392),(992,382)),((1036,456),(1050,446)),((162,1160),(177,1143)),((104,1237),(108,1213)),((1144,314),(1163,323)),((1505,1254),(1495,1234))):cv2.line(ck,p,q_,255,17,cv2.LINE_AA)
ck=B(ck/255.,3)
Image.fromarray(u8(np.dstack([rs(np.clip(kaki/900,0,1)*255,1010,740),rs(ck*255,1010,740),np.zeros((740,1010))]))).save(OUT+'/kaki.webp',quality=92,method=6)
# mata: R iris, G bukaan, B kilau ; baris kedua R pupil
eb=(180,390,262,466);c=(slice(eb[1],eb[3]),slice(eb[0],eb[2]));pup=ell((221,424.5),(10.5,10.5));gl=ell((221.5,415.5),(2.6,2.2));iris=cv2.inpaint((Y*255).astype('uint8'),((pup>.02)|(gl>.02)).astype('uint8'),3,cv2.INPAINT_TELEA)/255.
Image.fromarray(u8(np.concatenate([np.dstack([iris,buka,gl])[c],np.dstack([pup,pup,pup])[c]],0)*255)).save(OUT+'/mata.png')
q1=W/1440;PB=round(W*.075);gs=lambda dx,dy:cv2.warpAffine(al,np.float32([[1,0,dx*q1+PB],[0,1,dy*q1+PB]]),(W+2*PB,H+2*PB))   # pinggiran PB = .075 lebar, sama dengan pb di bd-foto.js
sd=1-(1-B(gs(7,12),9*q1)*.85)*(1-B(gs(22,38),25*q1)*.55)*(1-B(gs(34,58),52*q1)*.40);y2,x2=np.mgrid[0:H+2*PB,0:W+2*PB];sd*=np.clip((H+2*PB-y2)/40,0,1)*np.clip((W+2*PB-x2)/40,0,1)
sd=rs(sd*255,414,318);z=np.zeros_like(sd);Image.fromarray(u8(np.dstack([z,z,z,sd]))).save(OUT+'/bayang.webp',quality=60,alpha_quality=70,method=6)
at=lambda i:float(np.interp(i,kk,X));meta=dict(W=W,H=H,q=q,w4=w4,h4=h4,Xmax=round(float(Xm),1),R=np.interp(np.linspace(0,Xm,64),X,R).round(1).tolist(),eye=eb,x_neck=round(at(1)/Xm,4),x_tail=round(at(10.5)/Xm,4))
print('const BF_META='+json.dumps(meta,separators=(',',':'))+';')
