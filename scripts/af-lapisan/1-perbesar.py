# v101: gambar fat-tailed gecko dari satu foto (436x289 setelah tepi dipotong). Fotonya tidak disimpan di repo.
# Urutan (jalankan di satu folder kerja yang berisi src.jpg):
#   1. npm i --prefix up @upscalerjs/esrgan-thick && python3 1-perbesar.py esrgan-thick thick.png 1   (foto diperbesar 4x)
#   2. python3 2-garis.py · 3. python3 3-polos.py · 4. python3 4-peta.py · 5. python3 5-lapisan.py <repo>/assets/fattail
#   6. python3 scripts/peta-bin.py untuk peta.bin (salinan peta yang kebal kompresi browser hemat data)
# siluet.png = bentuk badan hasil pemisahan latar, dirapikan dengan tangan.
import json,numpy as np,onnx,onnxruntime as ort,cv2,sys,time
from onnx import helper as h,TensorProto as T,numpy_helper as nh
name=sys.argv[1];D=f'up/node_modules/@upscalerjs/{name}/models/x4/';J=json.load(open(D+'model.json'))
buf=b''.join(open(D+p,'rb').read() for g in J['weightsManifest'] for p in g['paths']);W={};o=0
for g in J['weightsManifest']:
    for w in g['weights']:
        n=int(np.prod(w['shape']));assert w['dtype']=='float32' and 'quantization' not in w
        W[w['name']]=np.frombuffer(buf,np.float32,n,o).reshape(w['shape']);o+=4*n
assert o==len(buf)
N=[];I=[];last=None
def init(n,a):I.append(nh.from_array(np.ascontiguousarray(a),n));return n
for l in J['modelTopology']['model_config']['config']['layers']:
    c=l['class_name'];cf=l['config'];nm=l['name'];inp=[x[0] for x in l['inbound_nodes'][0]] if l['inbound_nodes'] else []
    if c=='InputLayer':inn=nm;continue
    if c=='Conv2D':
        k=W[nm+'/kernel'].transpose(3,2,0,1);s=k.shape[2]//2;out=nm if cf['activation']=='linear' else nm+'_l'
        N.append(h.make_node('Conv',[inp[0],init(nm+'_k',k),init(nm+'_b',W[nm+'/bias'])],[out],pads=[s]*4))
        if cf['activation']!='linear':assert cf['activation']=='relu';N.append(h.make_node('Relu',[out],[nm]))
    elif c=='Activation':assert cf['activation']=='relu',cf;N.append(h.make_node('Relu',inp,[nm]))
    elif c=='Concatenate':N.append(h.make_node('Concat',inp,[nm],axis=1))
    elif c=='Add':N.append(h.make_node('Add',inp,[nm]))
    elif c=='MultiplyBeta':N.append(h.make_node('Mul',[inp[0],init(nm+'_v',np.array(cf['beta'],np.float32))],[nm]))
    elif c.startswith('PixelShuffle'):N.append(h.make_node('DepthToSpace',inp,[nm],blocksize=cf['scale'],mode='DCR'))
    elif c=='UpSampling2D':
        print(cf);sc=float(cf['size'][0]);N.append(h.make_node('Resize',[inp[0],'',init(nm+'_s',np.array([1,1,sc,sc],np.float32))],[nm],mode='nearest' if cf['interpolation']=='nearest' else 'linear',**({'coordinate_transformation_mode':'asymmetric','nearest_mode':'floor'} if cf['interpolation']=='nearest' else {'coordinate_transformation_mode':'half_pixel'})))
    else:raise Exception(c,cf)
    last=nm
g=h.make_graph(N,'g',[h.make_tensor_value_info(inn,T.FLOAT,[1,3,None,None])],[h.make_tensor_value_info(last,T.FLOAT,None)],I)
m=h.make_model(g,opset_imports=[h.make_opsetid('',13)]);m.ir_version=8;S=ort.InferenceSession(m.SerializeToString())
a=cv2.cvtColor(cv2.imread('src.jpg')[2:291,2:438],cv2.COLOR_BGR2RGB)
def run(a):
    x=a.astype(np.float32).transpose(2,0,1)[None]/255;H,Wd=a.shape[:2];out=np.zeros((H*4,Wd*4,3),np.float32);TT,P=145,16
    for y in range(0,H,TT):
        for q in range(0,Wd,TT):
            y0,x0,y1,x1=max(0,y-P),max(0,q-P),min(H,y+TT+P),min(Wd,q+TT+P);r=S.run(None,{inn:x[:,:,y0:y1,x0:x1]})[0][0].transpose(1,2,0)
            ye,xe=min(H,y+TT),min(Wd,q+TT);out[y*4:ye*4,q*4:xe*4]=r[(y-y0)*4:(ye-y0)*4,(q-x0)*4:(xe-x0)*4]
    return out
t=time.time();r=run(a);print(time.time()-t,r.min(),r.max(),r.shape)
if len(sys.argv)>3: # rata-rata dengan versi dicerminkan
    r=(r+run(a[:,::-1])[:,::-1])/2
cv2.imwrite(sys.argv[2],cv2.cvtColor((np.clip(r,0,1)*255).round().astype(np.uint8),cv2.COLOR_RGB2BGR))
