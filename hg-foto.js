// ===== Hognose dari foto (v100, berlapis) =====
// Beda dari ular lain: tiap sisik asli di foto punya nomor (peta), jadi corak dihitung sekali per sisik (HF_META.T/U di hg-peta.js) lalu piksel tinggal
// mengambil warna sisiknya. Corak kepala & tengkuk memakai pola asli dari foto (kepala.webp). Warna & aturan gen dari hogLook() di index.html.
// Lapisan di assets/hognose/ dibuat scripts/hg-lapisan.py. Memakai petaPx, gfVN, gfH, ss01 dari gecko-foto.js; lerp, clamp dari index.html.
const HF_SRC={kulit:'assets/hognose/kulit.webp',kepala:'assets/hognose/kepala.webp',peta:'assets/hognose/peta.webp',bayang:'assets/hognose/bayang.webp'};
const HF={ok:false,im:{},cache:new Map(),M:null};
function hfLoad(src,meta){HF.M=meta;return Promise.all(Object.entries(src).map(([k,u])=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>{HF.im[k]=i;res()};i.onerror=()=>rej(new Error('lapisan '+k));i.src=u}))).then(()=>{
 const M=meta,px=(im,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);return x.getImageData(0,0,w,h).data};
 return petaPx(HF.im.peta,src.peta,M.W,M.H,px).then(p=>{const n=M.W*M.H,I=HF.id=new Uint16Array(n);for(let i=0;i<n;i++)I[i]=p[i*4]*256+p[i*4+1];HF.px=px;HF.ok=true})})}
function hfLayers(pw){if(HF.cache.has(pw))return HF.cache.get(pw);const M=HF.M,s=pw/M.W,ph=Math.round(M.H*s),n=pw*ph,k=HF.px(HF.im.kulit,pw,ph),h=HF.px(HF.im.kepala,pw,ph),L={s,pw,ph,V:new Float32Array(n),al:new Uint8Array(n),hp:new Uint8Array(n),e:new Uint8Array(n),el:new Uint8Array(n),id:new Uint16Array(n),i2:new Uint16Array(n)};
 for(let y=0,i=0;y<ph;y++){const yy=Math.min(M.H-1,((y+.5)/s)|0)*M.W;for(let x=0;x<pw;x++,i++){const q=i*4;L.al[i]=k[q+3];if(!k[q+3])continue;L.V[i]=k[q]/255;L.hp[i]=h[q];L.e[i]=h[q+1];L.el[i]=h[q+2];L.id[i]=HF.id[yy+Math.min(M.W-1,((x+.5)/s)|0)]}}
 for(let i=pw;i<n-pw;i++){const a=L.id[i];if(!a)continue;for(const d of[1,-1,pw,-pw]){const b=L.id[i+d];if(b&&b!==a){L.i2[i]=b;break}}}   // sisik tetangga di piksel batas
 if(HF.cache.size>4)HF.cache.delete(HF.cache.keys().next().value);HF.cache.set(pw,L);return L}
// corak satu sisik: 0 = dasar, 1 = bercak, 2 = tepi bercak, 3..4 = garis punggung samar, 5 = bintik samping, 6 = dasar pucat tepat di luar bercak.
// x = jarak dari moncong (satuan setengah lebar badan), u = melintang (0 = punggung).
// v101 (web): mengikuti foto & deskripsi hognose asli (Montana Field Guide, MDC, CAAR 698): bercak punggung mulai tepat di belakang garis tengkuk (dulu ada
// leher kosong), ±35 bercak yang makin rapat ke arah ekor, dan 2 baris bintik samping yang berselang-seling dengan bercak punggung.
function hfPola(st,seed){const M=HF.M,k0=seed%991,z=(a,b,i)=>a+(b-a)*gfH(i,11,k0),X0=(st.pat==='conda'?3.15:3.42)+z(-.06,.12,1),XS=28,XE=M.LT/M.hw,kp=z(.93,1.08,2),kl=z(-.022,.028,3),[Pb,Pt]=(st.pat==='conda'?[2.15,1.5]:st.pat==='tiger'?[1.04,.7]:[1.06,.7]).map(v=>v*kp),kr=(Pt-Pb)/(XE-XS);
 const F=x=>x<XS?(x-X0)/Pb:(XS-X0)/Pb+Math.log(1+kr*(x-XS)/Pb)/kr,per=x=>x<XS?Pb:Pb+kr*(x-XS);
 return(x,u)=>{if(st.pat==='none')return 0;const au=Math.abs(u);
  if(st.pat==='super'){const w=.05+.03*gfVN(x*.9,2,k0);return x>4.3&&au<w*3?3+.34*(1-au/(w*3)):0}
  if(x<X0-.05)return 0;const P=per(x),wob=(gfVN(x*2.4,u*2.4+4,k0)-.5)*.11,q=F(x)-.36,j=Math.round(q),d=(q-j)*P,r=gfH(j,3,k0),c0=-.27*(1-ss01((x-3)/4)),v=u-c0,av=Math.abs(v),box=(dx,dy,a,b)=>Math.pow(Math.pow(Math.abs(dx)/a,2.8)+Math.pow(Math.abs(dy)/b,2.8),1/2.8)+wob;let e=9,s=9;
  const q2=q+.5,d2=(q2-Math.round(q2))*P,r2=gfH(Math.round(q2),8,k0),sam=u>0?x>4.25:x>3.4;   // bintik samping: baris 1 di sela bercak punggung, baris 2 di bawahnya
  if(st.pat==='blotch'){e=Math.pow(Math.pow(Math.abs(d)/(P*(.33+kl+.06*(r-.5))),4)+Math.pow(Math.abs(v-(r-.5)*.13)/(j?.60:.48),3.4),1/3.6)+wob;if(sam)s=Math.min(box(d2,av-.84,P*(.27+.05*r2),.135),box(d,av-1.12,P*.24,.10))}
  else if(st.pat==='conda'){if(r>.03||j<4)e=box(d+(j?(r-.5)*P*.16:0),v-(j?(r-.5)*.28:0),Math.min(.62,P*(.2+.10*gfH(j,5,k0))),.38+.16*gfH(j,6,k0)-(j?0:.08))}
  else if(st.pat==='tiger')e=Math.abs(d)/(P*.31)+wob*.9;
  else if(st.pat==='twin'){e=box(d,av-.33,P*.33,.215);if(sam)s=box(d2,av-.88,P*.20,.11)}
  return e<1-(st.pat==='twin'?Math.min(st.ow,.24):st.ow)?1:e<1.02?2:s<1?5:e<1.26?6:0}}
function hfRender(pw,tr,seed,lb){const L=hfLayers(pw),M=HF.M,A=hogLook(tr,lb),st=A.st,pola=hfPola(st,seed),k0=seed%983,out=new ImageData(L.pw,L.ph),o=out.data,N=L.pw*L.ph,C=new Float32Array((M.n+1)*3),gl=(A.g[0]*.3+A.g[1]*.59+A.g[2]*.11)/255,ss=(a,b,x)=>ss01((x-a)/(b-a));
 const tepi=st.arc?A.bd:lerp(A.sd,A.bd,.38),sisi=st.arc?lerp(A.sd,A.bd,.55):lerp(A.sd,A.bd,.30),luar=lerp(A.g,[255,244,214],.22),isi=st.arc?lerp(A.sd,A.g,.14):A.sd;
 for(let i=1;i<=M.n;i++){const x=M.T[i]/M.hw,u=M.U[i]/100,au=Math.abs(u),p=pola(x,u),ht=gfH(i,7,k0);let c=p===1?isi:p===2?tepi:p===5?sisi:p===6?luar:p>=3?lerp(A.g,A.bd,(p-3)*1.3):A.g;
  if(!st.leu){const bc=p===1||p===2||p===5;c=lerp(c,bc?A.g:A.sd,(bc?.06:.10)*ht);if(!bc&&au>.75)c=lerp(c,[252,246,236],.28*ss(.75,1.1,au)*(gl>.45?1:.35))}   // sisi bawah lebih pucat
  C[i*3]=c[0];C[i*3+1]=c[1];C[i*3+2]=c[2]}
 const hk=lerp(A.sd,A.bd,st.arc?.55:.18),hw=st.leu?0:(st.pat==='super'?.9:1)*st.hp,red=A.eye[0]>150&&A.eye[1]<80,ex=M.eye[0]*L.s,ey=M.eye[1]*L.s,pin=[0,0,0];
 const sh=new Float32Array(256),sp=new Float32Array(256);for(let v=0;v<256;v++){sh[v]=Math.pow(v/255,1.12);sp[v]=Math.pow(Math.max(0,(v/255-.90)/.10),2)*(9+16*(1-gl))}
 for(let i=0,k=0;i<N;i++,k+=4){const al=L.al[i];if(al<3)continue;const j=L.id[i]*3;let r=C[j],g=C[j+1],b=C[j+2];if(L.i2[i]){const z=L.i2[i]*3;r=r*.6+C[z]*.4;g=g*.6+C[z+1]*.4;b=b*.6+C[z+2]*.4}
  if(L.hp[i]&&hw){const w=L.hp[i]/255*hw;r+=(hk[0]-r)*w;g+=(hk[1]-g)*w;b+=(hk[2]-b)*w}
  const vi=(L.V[i]*255+.5)|0,s=sh[vi],q=sp[vi],wm=(1-L.V[i])*.34;let R=r*(s*1.03+wm*.30)+q,G=g*(s*1.02+wm*.16)+q,B=b*(s*1.02+wm*.14)+q;
  if(L.e[i]>2){const e=L.e[i]/255,dx=((i%L.pw)+.5-ex)/L.s/1.12,dy=(((i/L.pw)|0)+.5-ey)/L.s,d=Math.sqrt(dx*dx+dy*dy),pm=1-ss(red?4.6:5.6,red?7.4:7.4,d),rm=ss(12,16.5,d)*.8,f=(.78+.3*Math.min(1.5,L.el[i]/255*1.6)),hl=Math.exp(-((dx+1.5)*(dx+1.5)+(dy+6.8)*(dy+6.8))/5)*215;
   for(let c=0;c<3;c++){let z=A.eye[c]+(A.pu[c]-A.eye[c])*pm;z=(z*(1-rm*.65))*f+hl;pin[c]=z}R+=(pin[0]-R)*e;G+=(pin[1]-G)*e;B+=(pin[2]-B)*e}
  o[k]=R;o[k+1]=G;o[k+2]=B;o[k+3]=al}
 return{img:out,L,A}}
function drawHogFoto(cv,tr,seed,lb,o){o=o||{};const W=cv.width,H=cv.height,x=cv.getContext('2d');x.clearRect(0,0,W,H);
 const M=HF.M,fit=Math.min(W/M.W*.96,H/M.H*.95),tw=M.W*fit,pw=Math.min(M.W,Math.round(tw*(tw<560?1.6:1.15))),r=hfRender(pw,tr,seed,lb),c=document.createElement('canvas');c.width=r.L.pw;c.height=r.L.ph;c.getContext('2d').putImageData(r.img,0,0);   // dihitung sedikit lebih besar lalu dikecilkan supaya tepi sisik halus
 const w=tw,h=M.H*fit,ox=(W-w)/2,oy=(H-h)/2;x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';if(o.shadow!==false)x.drawImage(HF.im.bayang,ox-M.pb*fit,oy-M.pb*fit,w+2*M.pb*fit,h+2*M.pb*fit);x.drawImage(c,ox,oy,w,h);
 cv._fx={k:'tongue',x:ox+17*fit,y:oy+343*fit,a:Math.PI-.12,len:44*fit,w:Math.max(1.3,3*fit)}}
