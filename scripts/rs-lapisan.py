"""Lukis ulang kura-kura brazil (garis tepi & susunan keping dari foto dasar), lalu pisahkan jadi lapisan untuk rs-foto.js.
Pakai: python3 scripts/rs-lapisan.py   (butuh opencv-python-headless, numpy, scipy, Pillow; fotonya tidak dibaca, titiknya sudah dicatat di bawah)
Hasil: assets/turtle/*.webp & *.png, dan TF_META dicetak untuk disalin ke rs-foto.js."""
import os,json
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','turtle');os.makedirs(OUT,exist_ok=True)
import cv2,numpy as np,time
from scipy import ndimage as nd, sparse as sp
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree
from scipy.interpolate import splprep,splev
# ---- garis (dari foto) ----
# titik dalam piksel foto (800x536), dikali 3 supaya satuannya sama dengan mesin gambar
import numpy as np
P=lambda s:np.array([list(map(float,t.split(','))) for t in s.split()])*3.
KARA=P('251,108 262,108.5 280,109.8 300,112 320,112.5 340,113 364,117.5 372,116 390,117.5 410,121 430,124 436,123 455,128 479,136 484,133 500,139 513,148 522,157 528,157 536,165 542,176 545,188 550,191 547,197 541,214 543,220 543,232 546,247 549,268 550,282 544,288 542,300 538,315 531,328 522,341 510,353 500,361 485,371 472,379 455,387 435,395 415,403 395,410 370,417 345,421 320,423 298,423.5 280,421 260,420.5 230,418.5 205,416.5 190,414.5 170,409 155,403 140,397 125,391 110,382 103,377 90,370 78,360 68,351 72,345 60,333 50,324 47,319 50,315 42,305 38,295 40,284 46,272 47,267 42,266 45,253 52,242 61,231 60,226 63,217 70,204 82,195 90,186 95,176 105,163 112,156 124,149 125,147 121,140 130,132 145,124 160,120 180,117 200,113 220,111.5 240,112 248,111')
RIMDAL=P('498,180 505,194 512,208 513,218 511,229 503,240 495,252 497,265 496,278 493,294 488,307 478,320 467,332 456,343 440,348 420,355 405,358 391,357 370,362 350,371 330,368 310,367 293,370 283,365 272,362 250,361 233,363 215,359 195,353 178,349 168,342 160,336 150,332 141,331 133,333 124,324 112,312 102,303 95,293 87,286 76,280 70,268 64,254')
RIMJAUH=P('64,254 68,240 78,222 92,203 108,185 126,168 147,154 172,142 202,130 236,122 270,118 300,116.5 340,118 375,122 410,128 440,137 465,149 484,163 498,180')
M=[P(x) for x in ('550,283 522,281 498,275','523,337 507,327 488,307','474,376 465,360 456,343','417,400 410,380 405,358','358,418 353,396 350,371','295,422 293,396 293,370','230,418 231,391 233,363','155,402 166,376 178,349','104,377 118,355 133,333','70,348 88,325 102,303','49,316 62,298 77,281','44,266 54,261 64,254','61,229 69,233 74,229','92,184 99,188 104,190','124,148 130,155 135,162','249,111 252,116 254,120','367,117 372,119 375,122','482,135 470,141 455,143','524,157 506,160 484,163','547,189 524,182 498,180','541,215 528,212 512,208','543,233 526,231 511,229')]
VC=P('95.5,298 120,258 141,228 184,263 235,223 282,260 335,222 385,254 427,220 495,252')
VJ=P('116,190 150,168 190,150 238,151 286,130 335,142 385,133 425,159 470,167 498,180')
V=[P(x) for x in ('141,228 139.5,212 133,200 116,190','235,223 236,195 239,172 238,151','335,222 332,195 331,172 335,142','427,220 425,185 425,159')]
C=[P(x) for x in ('184,263 182,290 178,308 162,337','282,260 281,300 277,335 271,362','385,254 386,300 389,340 391,357','190,150 182,143 178,139','286,130 292,123 298,117','385,133 389,128 393,125','116,190 108,188 104,189')]
KIEL=P('108,214 143,194 190,181 239,171 285,168 331,168 380,164 425,162 465,171 498,186')
BAWAH=P('46,322 72,349 104,374 128,387 157,399 190,409 230,414 295,418 358,414 417,397 474,373 510,348 530,324 541,300 544,286')
KEPALA=P('540,240 545,232 555,226.5 568,223.5 580,216 595,208 604,203 611,195 619,188.5 628,186 637,188 643,192 648,195.5 655,198 660,202 663,209 667,216 669.5,223 669,232 667,242 662.5,254 656,265 648,276 640,286 631,295 622,302 613,306.5 600,310 585,314.5 570,319 558,323 549,326 540,324 520,310 515,260')
KDEP=P('540,312 546,321 549.5,331 550,345 550,354 548,361 547.5,370 549,378 554,376 559,375.5 564,378.5 570,381 576,385 580,390 580,396 577,399 581,403 583,409 583,415 578,419 571,421 564,420.5 558,420.5 552,422 544,421 535,417.5 525,413 516,407 510,398 507,388 506,378 503.5,371 499,364 505,345 520,325')
KBEL=P('140,388 128,393 120,398 110,406 102,413 98,420 97,430 98.5,438 103,445 108.5,452 113,460 118,468 125,474.5 132,479 140,482.5 150,485.5 157,486 165,485 172,481.5 180,480 188,477 194,471 199,466 201,459 199.5,451 196,443 192.5,437.5 187.5,433.5 184,430 183,424 185.5,418 192,412 180,396')
MATA=P('622,229')[0];MATA2=P('628,193')[0];HIDUNG=P('657,206')[0]

# ===== versi 2 (mengikuti foto referensi): moncong + paruh, tangan depan, jari belakang, ekor =====
KEPALA=P('540,240 545,232 555,226.5 568,223.5 580,216 594,208.5 603,203.5 610,195.5 618,189 627,186.2 636,187.6 642,191.5 647,196.5 653,199.5 660,201.6 666,204.6 670.5,209 672.6,214 673,220 672.6,226 671.6,231.5 669.8,235.5 667.6,238 665.5,243 662,251.5 656,263 648.5,275 640,286 631,295 622,302 613,306.5 600,310 585,314.5 570,319 558,323 549,326 540,324 520,310 515,260')
MULUT=P('671.6,231.8 667.5,234.6 661,240 653,248 645,255.5 636.5,261.5 628.5,264')
HIDUNG=P('664.6,209')[0]
R2=lambda s:np.array([[(556+(x-1540)*.19)*3,(362+(y-280)*.19)*3] for x,y in P(s)/3.])     # koordinat potongan foto referensi -> foto utama
KDEP=R2('1230,60 1400,60 1470,125 1515,195 1540,275 1535,355 1500,435 1440,505 1394,560 1394,600 1376,632 1320,652 1260,664 1200,668 1150,662 1108,645 1090,605 1108,550 1145,475 1195,395 1250,325 1285,270 1270,190 1220,130')
JDEP=[(R2('1126,585 1114,645 1112,712'),35,26,R2('1112,730 1110,776 1094,818')),(R2('1180,590 1180,660 1178,734'),36,27,R2('1179,754 1178,800 1162,842')),(R2('1238,588 1250,660 1252,734'),36,27,R2('1254,754 1255,800 1238,842')),(R2('1294,580 1318,645 1325,712'),34,26,R2('1328,731 1330,776 1314,814')),(R2('1346,566 1380,620 1391,676'),31,23,R2('1395,694 1399,734 1386,768'))]
KBEL=P('140,388 128,393 120,398 110,406 102,413 98,420 96.5,430 98,438 103,446 111,453.5 121,459.5 134,463.5 150,464.5 166,461.5 180,454.5 189,446 192,438 189,433.5 185,429 183.5,422 186,416 192,410 180,396')
JBEL=[(P('110,436 107,449 106,461'),8.2,6.2,P('106,465.5 105,474 100,481')),      # jari kelima berkuku (keputusan pemilik game)
 (P('125,441 124.5,456 125.5,470'),8.8,6.6,P('126,475 126,484 121.5,492')),(P('141,442 145,460 148,476'),9.4,7.0,P('149,481 150.5,491 146.5,500')),(P('158,440 167,456 173.5,470.5'),9.4,7.0,P('176,475.5 180.5,484.5 179.5,493.5')),(P('173,434 186,446 195.5,458'),8.6,6.5,P('198.5,462.5 204,470 205,479'))]
EKOR=P('74,262 60,264 45,268 31,276 18,288 6.5,303 -2.5,320 -8.5,338 -11,354')      # keluar tepat di garis tengah: sambungan dua keping paling belakang (nomor 11), searah punggung

# ===== dua kaki sisi kiri (jauh): keluar dari tepi tempurung seberang, di atas leher & di atas ekor, hanya telapaknya yang terlihat =====
G_=lambda s:np.array([[(x-62)/.7457,(y-40)/.7457+321] for x,y in P(s)/3.])       # koordinat gambar 1600x960 -> satuan gambar
KDJ=G_('1180,190 1215,140 1252,122 1288,104 1318,96 1350,98 1376,114 1388,140 1384,168 1364,192 1334,214 1306,234 1280,256 1240,290 1190,270')
JDJ=[(G_('1318,124 1324,104 1332,80'),5.6,4.2,G_('1334,70 1334,56 1326,42')),(G_('1338,124 1352,104 1368,86'),5.8,4.3,G_('1374,78 1380,66 1378,50')),(G_('1352,132 1376,118 1397,106'),5.8,4.3,G_('1405,101 1416,92 1420,78')),(G_('1358,146 1386,140 1410,134'),5.6,4.2,G_('1419,131 1432,125 1440,113')),(G_('1352,162 1378,164 1402,164'),5.2,3.9,G_('1411,163 1424,159 1433,149'))]
KBJ=G_('330,250 262,262 226,262 196,246 176,222 170,194 178,166 198,144 228,130 264,128 300,134 340,150 380,200')
JBJ=[(G_('212,214 184,222 158,228'),6.8,5.0,G_('148,230 133,229 121,220')),(G_('204,196 174,194 148,192'),7.2,5.4,G_('138,190 123,184 114,172')),(G_('208,176 182,164 160,152'),7.4,5.6,G_('151,146 139,135 134,121')),(G_('222,162 204,142 190,124'),7.2,5.4,G_('184,115 177,101 177,87')),(G_('244,156 236,132 232,110'),6.6,4.9,G_('230,101 229,87 234,74'))]

def kukuatas(J,pj,gs):      # geser kaki ke dalam tempurung, lalu kuku dibuat pendek & sedikit menunduk (dilihat dari atas)
    o=[]
    for q,a_,b_,_ in J:
        q=q+gs;d=q[-1]-q[-2];d=d/np.hypot(*d);o.append((q,a_,b_,np.array([q[-1]+d*pj*t+np.array([0,pj*g]) for t,g in((.30,.0),(.68,.05),(1.,.20))])))
    return o
_f,_b=np.array([-24.,20.]),np.array([24.,16.]);KDJ=KDJ+_f;JDJ=kukuatas(JDJ,33,_f);KBJ=KBJ+_b;JBJ=kukuatas(JBJ,38,_b)

# ===== tepi atas (jauh) tempurung dirapikan: lebar pinggiran berubah pelan, tiap keping sedikit melekuk di sambungannya, keping panjang dibagi dua =====
def rapikan():
    q=RIMJAUH/3.;t=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];u=np.linspace(0,t[-1],600);g=np.stack([np.interp(u,t,q[:,k]) for k in(0,1)],1)
    ker=np.hanning(61);ker/=ker.sum();g=np.stack([np.convolve(np.pad(g[:,k],30,mode='reflect',reflect_type='odd'),ker,'valid') for k in(0,1)],1)
    d=np.gradient(g,axis=0);d/=np.hypot(*d.T)[:,None];nm=np.stack([d[:,1],-d[:,0]],1)                                    # arah keluar (ke atas)
    sb=np.array([104.,135.,199.,265.,332.,400.,464.]);i_=[int(np.argmin(abs(g[:,0]-x))) for x in sb]       # letak sambungan di tepi dalam
    tb=np.interp(g[:,0],[92,104,135,178,221,264,307,350,393,432,470,480],[12.5,13.,14.3,14.,12.8,11.4,10.2,9.8,10.8,13.6,17.2,18.])
    for k in i_:tb=tb-1.5*np.exp(-((np.arange(600)-k)/5.)**2)
    o=g+nm*tb[:,None];a,b=int(np.argmin(abs(g[:,0]-106))),int(np.argmin(abs(g[:,0]-463)))
    M2=[np.array([g[k]+nm[k]*tb[k]*f-d[k]*f*mr for f in((1.3 if k==i_[-1] else 1.),.5,0.)])*3 for k,mr in zip(i_,np.interp(sb,[104,300,464],[5.,0.,-5.]))]
    return o[a:b:5]*3,M2
_o,_M=rapikan();KARA=np.r_[_o,KARA[15:80]]
M=[M[i] for i in range(len(M)) if i not in(13,14,15,16,17)]+_M

# ---- alat & lukisan ----
S=1.5;OX,OY=-80,290;W,H=int(2140*S),int(1260*S);rng=np.random.default_rng(7)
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
t0=time.time()
mk=isi(KARA,1.1);mh=isi(KEPALA,.7);md=isi(KDEP,1.2);mb=isi(KBEL,1.4)
al=lambda d,w,a:-a*np.exp(-(d/w)**2)
# ---------- tempurung ----------
inti=isi(np.r_[RIMDAL,RIMJAUH[1:-1]],0,True);kb=inti>.5
dR=garis([RIMDAL,RIMJAUH],.6);dRd=garis([RIMDAL],.6);dM=garis(M,0,True);dS=garis([VC,VJ]+V+C,0,True);dK=garis([KIEL],2.);dB=garis([BAWAH],2.)
jauh=1-ss(0,40,np.hypot(np.maximum(0,0),dRd*0)+(dRd-dR))          # 1 = rim dekat, 0 = rim jauh (cakrawala)
pr=.45+.55*jauh
z=gembung(mk>.5)*1.02-.17*np.sqrt(dK**2+16**2)*(kb)-.17*np.sqrt(dK**2+16**2)*(~kb)
lm=lambda a,b,k_:np.maximum(-k_*np.log(np.exp(-a/k_)+np.exp(-b/k_)+1e-9),0);dk=np.where(kb,lm(dS,dR*1.1,7.),lm(dM,dR,3.))
z+=np.where(kb,7.5*(1-np.exp(-dk/30))+al(dS,2.5,3.0),5.0*(1-np.exp(-dk/13))+al(dM,2.2,2.6))+al(dR,3.0,3.8)*pr
dh=-9*np.log(np.exp(-dS/9)+np.exp(-dR*1.1/9)+1e-9);dh=np.where(kb,dh,0);dh=B(dh,2.2)
ring=dh+ns(90,4.)+ns(30,1.1);w=np.where(kb,ss(9,22,dh)*(1-ss(48,95,dh))*(.55+.45*np.clip(1+ns(70,.8),0,2)),0);rg=.5+.5*np.sin(ring*2*np.pi/13.5);z+=w*.40*rg**3*pr     # garis tumbuh keping
z+=ns(150,1.4)+ns(50,.5)+ns(9,.05)
# bibir bawah keping tepi (di foto kuning): sedikit membelok ke dalam
bw=isi(np.r_[BAWAH,P('550,300 560,440 40,440 30,330')],0,True)>.5
z-=np.where(bw,np.minimum(dB,30)*.55,0)
sh,sk=sinar(z,(46,.12),.63);sk2=sinar(B(z,5),(22,.06))[1];kil=sk*(.7+.3*np.clip(1+ns(12,.5),0,2))+sk2
sh-=np.where(kb,.22*np.exp(-(dS/2.2)**2)+.07*np.exp(-dS/9),.22*np.exp(-(dM/1.9)**2)+.05*np.exp(-dM/8))+pr*.24*np.exp(-(dR/2.6)**2)+pr*np.where(kb,.12*np.exp(-dR/16),.03*np.exp(-dR/10))
sh-=.08*np.exp(-(dB/1.8)**2)*mk;sh=np.where(bw,sh*.90,sh)
KAR=sh+kil*(~bw)
# ---------- kepala & leher ----------
def benjol(c_,ax,ay,an,t):
    c,s_=np.cos(an),np.sin(an);u=((X-c_[0])*c+(Y-c_[1])*s_)/ax;v=(-(X-c_[0])*s_+(Y-c_[1])*c)/ay;return t*np.sqrt(np.clip(1-u*u-v*v,0,1))
def lipat(ps,w,a,g=1.):
    d=garis(ps);return -a*np.exp(-(d/w)**2)+a*g*.5*np.exp(-((d-w*2.2)/(w*1.4))**2)
zk=gembung(mh>.5)
zk+=B(benjol(MATA+(1,1),52,44,-.15,15),4)+benjol(MATA+(0,1),33,30,0,5)+B(benjol(MATA2,50,26,-.1,12),3)
zk+=B(lipat([P('656,205 644,211 634,212')],8,-1.8,.2),2)                      # tulang alis
zk+=B(benjol(P('590,268')[0],105,75,-.55,7),9)                                              # pipi
zk+=lipat([P('563,224 561,245 562,262 567,280 570,296')],4.5,2.2)+lipat([P('553,228 551,250 553,275 556,300 560,318')],4.5,1.6)     # tepi kulit leher
cu=np.hypot((X-HIDUNG[0])/15,(Y-HIDUNG[1])/12.5)
zk+=B(benjol(P('662,212')[0],34,30,.5,8),4)+3.2*np.exp(-((cu-.85)/.42)**2)-5.0*np.exp(-(cu/.55)**2)                                 # ujung hidung & tepi lubangnya
zk+=benjol(P('650,228')[0],52,50,.2,5)*.0+B(benjol(P('654,262')[0],58,30,-.95,6),6)                                                   # rahang bawah
dm=garis([MULUT],.3);di=(X-MULUT[0][0])*.67+(Y-MULUT[0][1])*-.0;zk+=-4.2*np.exp(-(dm/3.4)**2)+2.2*np.exp(-((dm-9)/6)**2)
ob=np.hypot((X-MATA[0]-2)/55,(Y-MATA[1])/49);zk+=-1.7*np.exp(-((ob-1)/.08)**2)-(1.1+ns(14,.5))*np.exp(-((ob-.80+ns(40,.012))/.045)**2)          # lingkar & lipatan kelopak mata
zk+=lipat([P('628.5,264 619,272 606,281 592,290')],9,1.5)
hd=ss(555*3,595*3,X+(Y-270*3)*.15)
lh,r1=sisik((mh>.5)&(hd<.98),8,1.4,.62);kp,r3=sisik((mh>.5)&(hd>.02),15,.5,.8,.5)
zk+=(1-hd)*.95*lh+hd*.28*kp+ns(40,.7)+ns(6,.05)
sh,sk=sinar(zk,(34,.11),.62);sh-=.26*np.exp(-(dm/2.3)**2)+.07*np.exp(-dm/8)+.025*np.exp(-((ob-1)/.07)**2);sh-=.075*np.exp(-(garis([P('563,224 561,245 562,262 567,280 570,296')])/4.)**2)+.045*np.exp(-(garis([P('553,228 551,250 553,275 556,300 560,318')])/4.)**2);SKU=sh+sk*(.6+.4*hd)+(r1-.5)*.03*(1-hd)-.075*(1-hd)*(1-lh)**2-.03*hd*(1-kp)**3
# ---------- kaki ----------
def tabung(p,r0,r1,ex=1.,n=70):     # tabung meruncing: peta tinggi
    q=halus(p,False,0);q=np.stack([np.interp(np.linspace(0,1,n),np.linspace(0,1,len(q)),q[:,k]) for k in(0,1)],1);o=np.zeros((H,W),'float32')
    for (x,y),u in zip(q,np.linspace(0,1,n)):
        rr=max(r1+(r0-r1)*(1-u)**ex,.9);a0,a1=int((x-rr-OX)*S)-1,int((x+rr-OX)*S)+2;b0,b1=int((y-rr-OY)*S)-1,int((y+rr-OY)*S)+2;a0=max(a0,0);b0=max(b0,0)
        d=1-((X[b0:b1,a0:a1]-x)**2+(Y[b0:b1,a0:a1]-y)**2)/rr**2;o[b0:b1,a0:a1]=np.maximum(o[b0:b1,a0:a1],rr*np.sqrt(np.clip(d,0,1)))
    return o
def kaki(m,jari,uk,an,lip,gepeng,sk_=3.,sb=.87):
    J=[tabung(p,a*sk_,b*sk_) for p,a,b,_ in jari];K=[tabung(np.r_[p[-1:],c],b*sk_*.74,.9,.72) for p,a,b,c in jari if c is not None]
    sel=np.zeros((H,W),'float32')          # selaput di antara jari: tepi bawahnya melengkung ke dalam
    for (p,*_),(q_,*_) in zip(jari[:-1],jari[1:]):
        e=lambda c,u:np.array([np.interp(u,np.linspace(0,1,len(c)),c[:,k]) for k in(0,1)]);A0,A1,B0,B1=e(p,.05),e(p,1.),e(q_,.05),e(q_,1.);Cm=(e(p,sb)+e(q_,sb))/2;t_=np.linspace(0,1,24)[:,None]
        lk_=(1-t_)**2*A1+2*t_*(1-t_)*(2*Cm-(A1+B1)/2)+t_*t_*B1;sel=np.maximum(sel,isi(np.r_[[A0],lk_,[B0]],0,True))
    zb=np.maximum(gembung(m>.5)*.95*gepeng,B(sel,2.5)*7);m=np.maximum(m,sel);hj=np.max(J,0);kc=np.max(K,0);T2=np.sort(np.stack(J),0)
    mj=ss(0,1.,B((hj>0).astype('float32'),.7)*1.0);mc=B((kc>0).astype('float32'),.7)*(1-ss(0,5,hj-kc*.9));M=np.maximum(np.maximum(m,mj),mc)
    k_=5.;z=k_*np.logaddexp(zb/k_,hj*1.25/k_);alur=np.exp(-((T2[-1]-T2[-2])/3.)**2)*(T2[-2]>1.5)*ss(-2,5,hj*1.25-zb)
    z-=2.5*alur;k,r=sisik(np.maximum(m,mj)>.5,uk,an,.72,.45);z+=1.05*np.sqrt(k)+sum(lipat(ps,w,a) for ps,w,a in lip)+ns(30,.7)+ns(6,.05)
    z=z*(1-mc)+(kc*1.3)*mc;k=k*(1-mc)+mc
    sh,sk=sinar(z,(30,.09),.62);sc=sinar(B(kc,.8)*1.3,(26,.22),.60);sh=sh-(1-mc)*(sum(.034*a*np.exp(-(garis(ps)/(w*.85))**2)+.010*a*np.exp(-(garis(ps)/(w*2.6))**2) for ps,w,a in lip)+.16*B(alur,1.))
    v=sh+sk-.085*sel*(1-ss(3,16,hj*1.25))*ss(0,1,sel)*(1-mc)*(zb<9)+(r-.5)*.05*(1-mc)-.075*(1-k)**2.4
    pk=np.clip(B((hj>kc).astype('float32'),2.2)*(kc>0)*2*(1-B((hj>kc).astype('float32'),2.2)),0,1)
    return M,v*(1-mc)+(sc[0]+sc[1]-.05)*mc-.22*pk
B1y=lambda y:(362+(y-280)*.19)*3
md,DEP=kaki(isi(KDEP,1.2),[(p,a*.19,b*.19,c) for p,a,b,c in JDEP],10,-.6,
 [([R2('1380,95 1402,190 1392,280 1335,350')],6,2.6),([R2('1330,110 1350,190 1335,265')],5,1.8),([R2('1104,556 1190,596 1290,586 1390,556'),R2('1120,520 1200,556 1300,545 1410,512')],5,2.0),([R2('1455,120 1512,225 1508,345 1445,430 1350,500 1262,560')],5,-1.8)],1-.50*ss(B1y(500),B1y(640),Y))
mb,BEL=kaki(isi(KBEL,1.4),JBEL,10,.3,[([P('98,432 114,428 130,425 148,425 164,423'),P('101,441 120,434 142,431 160,430 178,433')],5,2.4)],1-.50*ss(425*3,460*3,Y+.25*(X-150*3)),sb=.93)
mdj,DEJ=kaki(isi(KDJ,1.4),JDJ,9,-.5,[([G_('1330,102 1342,128 1346,154 1338,186'),G_('1306,104 1320,132 1324,164 1314,204')],5,1.9)],1-.42*ss(G_('1290,0')[0,0],G_('1370,0')[0,0],X),sb=.80)
mbj,BEJ=kaki(isi(KBJ,1.4),JBJ,9,.3,[([G_('196,232 206,204 222,178 246,158'),G_('222,250 232,220 250,192 276,172')],5,2.1)],1-.42*ss(-G_('262,0')[0,0],-G_('180,0')[0,0],-X),sb=.88)
# ---------- ekor ----------
hE=tabung(EKOR,15*3,1.6*3,1.05,160);me=B((hE>0).astype('float32'),.8);ke,rE=sisik(me>.5,9,-.75,1.5,.3)
zE=hE*1.05+1.1*np.sqrt(ke)+ns(30,.5);sh,sk=sinar(zE,(30,.08),.62);EKR=sh+sk+(rE-.5)*.05-.08*(1-ke)**2
# ---------- susun ----------
val=np.zeros((H,W),'float32');A=np.zeros((H,W),'float32');lab=np.zeros((H,W),'uint8')
def tumpuk(m,v,k,ao,l):
    global val,A,lab
    if A.max()>0 and ao:
        d=cv2.distanceTransform((m<.5).astype('uint8'),cv2.DIST_L2,5)/S;d2=cv2.distanceTransform(1-(cv2.warpAffine((m>.5).astype('uint8'),np.float32([[1,0,8*S],[0,1,14*S]]),(W,H))),cv2.DIST_L2,5)/S
        val=val*(1-ao*.50*np.exp(-d/5))*(1-ao*.42*np.exp(-d2/10))
    val=val*(1-m)+v*m;A=np.maximum(A,m);lab[m>.5]=l
tumpuk(mbj,BEJ*.77,0,0,8);tumpuk(mdj,DEJ*.77,0,0,7);tumpuk(me,EKR*.98,0,0,1);tumpuk(mb,BEL,0,.6,2);tumpuk(md,DEP,0,0,3);tumpuk(mh,SKU,0,.7,5);tumpuk(mk,KAR,0,1.,6)
def oval(x,y,ax,ay,an,bl=.6):
    a=np.zeros((H,W),'uint8');p=T([(x,y)])[0];cv2.ellipse(a,(int(p[0]*16),int(p[1]*16)),(int(ax*S*16),int(ay*S*16)),an,0,360,255,-1,cv2.LINE_AA,4);return B(a/255.,bl)
EX,EY=MATA;NX,NY=HIDUNG;HA=-4
val*=1-.20*oval(EX+3,EY+1,45,38,HA,6);val*=1-.88*oval(NX,NY,6.6,4.4,38,1.3);val*=1-.75*oval(NX+16.5,NY+2.5,2.4,4.6,12,1.1)
kl=np.clip(oval(EX+2,EY+.5,39.5,33,HA,1.2)-oval(EX,EY+.5,32.5,30.5,HA,1.),0,1);at=1-ss(-6,6,Y-EY);val+=.06*kl*at-.10*kl*(1-at)      # kelopak

# ---- lapisan ----
from PIL import Image
rs=lambda a,w,h,m=cv2.INTER_AREA:cv2.resize(a.astype('float32'),(w,h),interpolation=m);u8=lambda a:np.clip(a+.5,0,255).astype('uint8')
LW,LH=1662,round(1662*H/W);U=LW/(W/S)            # piksel lapisan per satuan
# ---- kulit: R = bayangan, G = kilau, alfa
gl=sinar(B(z,9),(16,1.),.6)[1];sp_=np.zeros((H,W),'float32');sp_=sp_*(1-mh)+(.05*hd+.02)*mh*0;sp_=sp_*(1-mk)+mk*np.clip(kil*2.2+gl*.55*(1-np.exp(-dS/9)*kb)*(1-np.exp(-np.minimum(dM,dR)/7)*(~kb)),0,1)*(~bw)
Ai=A>.5;idx=nd.distance_transform_edt(~cv2.erode(Ai.astype('uint8'),np.ones((5,5))).astype(bool),return_indices=True)[1];isi_=lambda a:a[idx[0],idx[1]]
AA=np.clip((rs(A,LW,LH)-.12)/.76,0,1);Image.fromarray(u8(np.dstack([rs(isi_(np.clip(val,0,1.15)),LW,LH)/1.15*255,rs(isi_(sp_),LW,LH)*255,np.zeros((LH,LW)),AA*255]))).save(OUT+'/kulit.webp',quality=90,alpha_quality=92,method=6)
# ---- nomor daerah
grs=np.ones((H,W),'uint8')
for p in [RIMDAL,RIMJAUH]:cv2.polylines(grs,[np.int32(np.round(T(halus(p,False,.6))))],False,0,3)
pj=lambda p:np.r_[[p[0]+(p[0]-p[1])/np.hypot(*(p[0]-p[1]))*40],p,[p[-1]+(p[-1]-p[-2])/np.hypot(*(p[-1]-p[-2]))*9]]          # sambungan keping tepi diteruskan sampai lewat tepi
for p in [VC,VJ]+V+C+[pj(p) for p in M]:cv2.polylines(grs,[np.int32(np.round(T(p)))],False,0,3)
cang=lab==6;n,L4=cv2.connectedComponents((cang&(grs>0)).astype('uint8'),connectivity=4);sz=np.bincount(L4.ravel());ok=[k for k in range(1,n) if sz[k]>1500]
mv=isi(np.r_[VC,P('512,208 498,180'),VJ[::-1],P('64,254')],0,True)>.5;R=np.zeros((H,W),'int32');SK=[]
for k in ok:
    ys,xs=np.where(L4==k);cx,cy=xs.mean()/S+OX,ys.mean()/S+OY;m_=L4==k;tp='M' if kb[m_].mean()<.5 else 'V' if mv[m_].mean()>.5 else 'C'
    q=np.stack([xs/S+OX-cx,ys/S+OY-cy]);w_,v_=np.linalg.eigh(np.cov(q));ax=v_[:,1]
    if tp=='M':
        rd=np.concatenate([halus(RIMDAL,False),halus(RIMJAUH,False)]);e0=rd[np.argmin(np.hypot(rd[:,0]-cx,rd[:,1]-cy))];ax=np.array([cx,cy])-e0;ax/=np.hypot(*ax)+1e-6;pr_=q[0]*ax[0]+q[1]*ax[1];pt_=-q[0]*ax[1]+q[1]*ax[0];w_=np.array([pt_.std()**2,pr_.std()**2])
    SK.append([tp,round(cx),round(cy),round(float(np.arctan2(ax[1],ax[0])),3),round(float(2*w_[1]**.5)),round(float(2*w_[0]**.5))]);R[m_]=len(SK)
# nomor keping lama dipertahankan (keping baru mendapat nomor di belakang), supaya corak kura-kura pemain tidak berubah
LAMA=[["M",895,342],["M",525,390],["M",1288,386],["C",710,403],["C",1010,384],["C",1310,445],["V",856,572],["M",1471,446],["V",1135,569],["C",446,488],["M",336,506],["V",562,599],["M",1553,513],["V",1402,610],["M",1576,588],["M",236,625],["V",306,714],["M",1583,665],["C",1307,868],["C",999,912],["C",688,902],["C",434,858],["M",167,745],["M",1571,771],["M",166,851],["M",1552,910],["M",224,935],["M",302,1026],["M",1463,1030],["M",427,1097],["M",1314,1116],["M",593,1159],["M",1146,1162],["M",786,1177],["M",969,1189]]
jr=sorted((np.hypot(a[1]-b[1],a[2]-b[2]),i,k) for i,a in enumerate(SK) for k,b in enumerate(LAMA) if a[0]==b[0]);ke={};pakai=set()
for d_,i,k in jr:
    if i not in ke and k not in pakai:ke[i]=k;pakai.add(k)
assert len(pakai)==len(LAMA);n_=len(LAMA)
for i in range(len(SK)):
    if i not in ke:ke[i]=n_;n_+=1
lut=np.zeros(len(SK)+1,'int32');lut[1:]=[ke[i]+1 for i in range(len(SK))];R=lut[R];SK=[SK[i] for i in sorted(ke,key=ke.get)]
R0=R.copy();ii=nd.distance_transform_edt(R0==0,return_indices=True)[1];R=np.where(cang,R0[ii[0],ii[1]],0);nS=len(SK)
R[(lab==5)]=nS+1;R[lab==3]=nS+2;R[lab==2]=nS+3;R[lab==1]=nS+4;R[lab==7]=nS+2;R[lab==8]=nS+3
# kuku
def kukumask(J,sk_=3.):return np.max([tabung(np.r_[p[-1:],c],b*sk_*.74,.9,.72) for p,a,b,c in J if c is not None],0)>0,np.max([tabung(p,a*sk_,b*sk_) for p,a,b,_ in J],0)>0
for J,l in(([(p,a*.19,b*.19,c) for p,a,b,c in JDEP],3),(JBEL,2),(JDJ,7),(JBJ,8)):
    kc,hj=kukumask(J);ujung=kc&~hj&(lab==l);R[ujung]=nS+5
R[cang&bw]=nS+6
idl=cv2.resize(R.astype('uint8'),(LW,LH),interpolation=cv2.INTER_NEAREST);f_=nd.distance_transform_edt(idl==0,return_indices=True)[1];idl=idl[f_[0],f_[1]];luar_=cv2.dilate((cv2.resize(A,(LW,LH))>.02).astype('uint8'),np.ones((9,9)))>0;idl=np.where(luar_,idl,0).astype('uint8');Image.fromarray(idl*5).save(OUT+'/hal.png',optimize=True)
# ---- arah garis kulit: medan t (0..1) di antara dua tepi badan, dari persamaan Laplace
def medan(m,a,b,c=6):
    w,h=W//c,H//c;k=cv2.resize(m.astype('float32'),(w,h),interpolation=cv2.INTER_AREA)>.3;g=np.full((h,w),np.nan)
    for p,v in((a,0.),(b,1.)):
        t_=np.zeros((h,w),'uint8');cv2.polylines(t_,[np.int32(np.round(T(p)/c))],False,1,2);g[t_>0]=v
    k|=~np.isnan(g);id_=-np.ones((h,w),int);id_[k]=np.arange(k.sum());ys,xs=np.where(k);n=len(ys);D=~np.isnan(g[ys,xs]);r=[];cc=[];v=[];dg=np.zeros(n)
    for dy,dx in((0,1),(1,0),(0,-1),(-1,0)):
        yy,xx=np.clip(ys+dy,0,h-1),np.clip(xs+dx,0,w-1);j=id_[yy,xx];o=(j>=0)&~D&(j!=np.arange(n));r.append(np.where(o)[0]);cc.append(j[o]);v.append(-np.ones(o.sum()));dg+=o
    dg[D]=1;dg[dg==0]=1;r.append(np.arange(n));cc.append(np.arange(n));v.append(dg);q=np.zeros(n);q[D]=g[ys,xs][D]
    f=spsolve(sp.csr_matrix((np.concatenate(v),(np.concatenate(r),np.concatenate(cc))),(n,n)),q);o=np.full((h,w),np.nan);o[k]=f;jj=nd.distance_transform_edt(~k,return_indices=True)[1];return cv2.resize(o[jj[0],jj[1]].astype('float32'),(W,H),interpolation=cv2.INTER_LINEAR)
tK=medan(mh>.5,KEPALA[1:19],KEPALA[21:37]);kd_=KDEP;tD=medan(isi(KDEP,0,True)>.5,kd_[[22,21,20,19,18,17,16,15,14]][::1],kd_[1:10]);kb_=KBEL;tB=medan(isi(KBEL,0,True)>.5,kb_[1:12],kb_[16:24])
tJ=medan(isi(KDJ,0,True)>.5,KDJ[1:5],KDJ[8:13]);tBJ=medan(isi(KBJ,0,True)>.5,KBJ[1:5],KBJ[7:12])
q=halus(EKOR,False,0);tr_=cKDTree(q);dd,jj=tr_.query(np.c_[X.ravel(),Y.ravel()],workers=-1);dq=np.gradient(q,axis=0);cr=dq[jj,0]*(Y.ravel()-q[jj,1])-dq[jj,1]*(X.ravel()-q[jj,0]);rad=1.6*3+(15-1.6)*3*(1-jj/len(q))**1.05;tE=(.5+.5*np.clip(np.sign(cr)*dd/rad,-1,1)).reshape(H,W)
t_=np.where(lab==5,tK,np.where(lab==3,tD,np.where(lab==2,tB,np.where(lab==1,tE,np.where(lab==7,tJ,np.where(lab==8,tBJ,np.nan))))));jj=nd.distance_transform_edt(np.isnan(t_),return_indices=True)[1];t_=t_[jj[0],jj[1]]
ds=np.where(kb,np.minimum(dS,dR),np.minimum(dM,dR));ds=np.where(cang,ds,np.nan);jj=nd.distance_transform_edt(np.isnan(ds),return_indices=True)[1];ds=ds[jj[0],jj[1]]
EAR=P('548,272.5 556,270.5 562,268 562.5,258 567,253.5 578,249.5 590,246.5 599,242.5 604.5,241 604.5,244.5 600.5,250 594,256 588,261.5 581,267.5 575.5,274 570,279.5 566,279 562,276.5 552,279.5 547,280')
e_=isi(EAR,.5)>.5;sd=(nd.distance_transform_edt(e_)-nd.distance_transform_edt(~e_))/S
hw,hh=LW//2,LH//2;ar=u8(np.dstack([rs(np.clip(ds*3,0,255),hw,hh),rs(t_*255,hw,hh),rs(np.clip(128+sd*4,0,255),hw,hh)]));ar[cv2.dilate((cv2.resize(A,(hw,hh))>.02).astype('uint8'),np.ones((9,9)))==0]=0;Image.fromarray(ar).save(OUT+'/area.png',optimize=True)
bs=B(cv2.warpAffine(rs(A,LW,LH),np.float32([[1,0,8],[0,1,18]]),(LW,LH)),10)*.60;bs=cv2.resize((bs*255).astype('float32'),(LW//4,LH//4),interpolation=cv2.INTER_AREA);o=np.zeros_like(bs);Image.fromarray(u8(np.dstack([o,o,o,bs]))).save(OUT+'/bayang.webp',quality=60,alpha_quality=70,method=6)
meta=dict(W=LW,H=LH,U=round(U,5),ox=OX,oy=OY,n=nS,mata=[float(MATA[0]),float(MATA[1])],mon=[float(x) for x in KEPALA[17]],sk=SK)
print('const TF_META='+json.dumps(meta,separators=(',',':'))+';')
