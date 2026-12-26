# 5. lapisan game → assets/fattail/ (argumen: folder tujuan)
# lapisan game dari gambar polos: kulit (terang + alfa), area (kaki, kepala, lubang), mata, peta (t,u), bayangan
import cv2,numpy as np,os,json,sys
from PIL import Image
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
v=np.load('v2.npy');a=np.load('a.npy');es=np.load('es.npy');Z=np.load('mask2.npz');m=np.load('peta.npy');H,W=v.shape;y0,y1,x0,x1=[int(k) for k in np.load('bx.npy')]
W2=(x1-x0)//4*4;H2=(y1-y0)//4*4;cr=lambda A:A[y0:y0+H2,x0:x0+W2];G=lambda x,s:cv2.GaussianBlur(x.astype(np.float32),(0,0),s)
v3=v.copy();in_=a>.5
S=np.clip(cr(v3)/.9*.96,0,1.5)                                       # 1 = terang rata-rata
leg=np.clip(np.maximum(np.maximum(Z['near'],0),np.clip(Z['far'],0,1)),0,1)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
hole=np.exp(-(((xx-164)/8.)**2+((yy-740)/6.5)**2)**2)
toe=np.clip(G(Z['toes'].max(0),1.2),0,1)
u8=lambda x:np.clip(np.rint(x),0,255).astype(np.uint8)
al=u8(cr(a)*255);k=u8(S/1.5*255);Image.fromarray(np.dstack([k,k,k,al]),'RGBA').save(OUT+'/kulit.webp',quality=92,method=6,alpha_quality=95,exact=True)
Image.fromarray(np.dstack([u8(cr(G(leg,.8))*255),u8(cr(toe)*255),u8(cr(hole)*255)])).save(OUT+'/area.webp',quality=90,method=6)
# mata: R = terang foto, G = tutup kelopak+mata, B = bukaan mata (bagian hitam)
im=cv2.imread('thick.png').astype(np.float32);gr=im.mean(2)
op=np.zeros((H,W),np.uint8);cv2.fillPoly(op,[np.int32(np.array([(243,699),(258,690),(276,680),(294,669),(310,660),(313,675),(309,690),(300,701),(286,707),(270,708),(255,705)])*16)],1,cv2.LINE_8,4) if False else cv2.fillPoly(op,[np.int32([(243,699),(258,690),(276,680),(294,669),(310,660),(313,675),(309,690),(300,701),(286,707),(270,708),(255,705)])],1)
op=np.clip(G(op,1.3),0,1);ex=[222,628,330,724]
Image.fromarray(np.dstack([u8(gr),u8(es*255),u8(op*255)])[ex[1]:ex[3],ex[0]:ex[2]]).save(OUT+'/mata.png',optimize=True)
# peta 16 bit
q=4;mm=m[y0//q:,x0//q:] if False else None
big=cv2.resize(m,(m.shape[1]*q,m.shape[0]*q),interpolation=cv2.INTER_LINEAR);big=np.dstack([cr(big[...,0]),cr(big[...,1])]);w4,h4=W2//q+1,H2//q+1
yy4,xx4=np.mgrid[0:h4,0:w4];M4=big[np.minimum(yy4*q,H2-1),np.minimum(xx4*q,W2-1)]
enc=lambda z:(lambda u:((u>>8).astype(np.uint8),(u&255).astype(np.uint8)))(np.rint(np.clip(z,0,1)*65535).astype(np.uint32))
t1,t0=enc(M4[...,0]/32);u1,u0=enc(M4[...,1]/2.4+.5);z=np.zeros_like(t1)
Image.fromarray(np.concatenate([np.dstack([t1,t0,z]),np.dstack([u1,u0,z])],0)).save(OUT+'/peta.webp',lossless=True,quality=100,method=6)
# bayangan lantai
A=cr(a);pb=60;b=cv2.copyMakeBorder(A,pb,pb,pb,pb,cv2.BORDER_CONSTANT);M_=np.float32([[1,0,-10],[0,1,20]]);sh=cv2.warpAffine(b,M_,(b.shape[1],b.shape[0]));sh=np.clip(G(sh,9)*.62+G(sh,26)*.3,0,1);s2=cv2.resize(sh,None,fx=.4,fy=.4,interpolation=cv2.INTER_AREA)
Image.fromarray(np.dstack([np.zeros(s2.shape,np.uint8)]*3+[u8(s2*255*.72)]),'RGBA').save(OUT+'/bayang.webp',quality=60,method=6)
print(json.dumps(dict(W=W2,H=H2,q=q,w4=w4,h4=h4,eye=[ex[0]-x0,ex[1]-y0,ex[2]-x0,ex[3]-y0],pb=pb)));os.system('ls -la '+OUT)
