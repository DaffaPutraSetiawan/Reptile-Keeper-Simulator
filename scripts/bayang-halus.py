"""v102 (web): haluskan bayangan yang bergaris-garis. Alpha bayang.webp dulu disimpan dengan alpha_quality rendah sehingga tinggal 16 tingkat.
Skrip ini menghaluskan tangganya lalu menyimpannya lagi dengan alpha tanpa kompresi. Jalankan sekali; berkas yang sudah halus (> 40 tingkat) dilewati."""
import numpy as np,cv2,os
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')
for sp in ['ball','gecko','corn','axolotl','turtle']:
    f=f'{D}/{sp}/bayang.webp';a=np.array(Image.open(f).convert('RGBA'));A=a[...,3].astype(np.float32);n=len(np.unique(a[...,3]))
    if n>40:print(sp,'sudah halus');continue
    k=a.shape[1]/414;x=A.copy();lv=np.unique(A);st=float(np.diff(lv).max())
    for s in (1.2,2,3,4,5):   # menghaluskan, tapi tidak pernah menjauh lebih dari satu tingkat dari nilai asalnya
        x=np.clip(cv2.GaussianBlur(x,(0,0),s*k),A-st*.6,A+st*.6)
    x=cv2.GaussianBlur(x,(0,0),1.4*k);H,W=x.shape;yy,xx=np.mgrid[0:H,0:W];t=np.clip(np.minimum.reduce([xx,yy,W-1-xx,H-1-yy])/(22*k),0,1);x=np.clip(x-2.5,0,255)*(t*t*(3-2*t));o=np.zeros_like(a);o[...,3]=np.rint(np.clip(x,0,255));Image.fromarray(o).save(f,quality=60,alpha_quality=100,method=6);print(sp,a.shape,n,'->',len(np.unique(o[...,3])),'beda maks',float(np.abs(x-A).max()),os.path.getsize(f))
