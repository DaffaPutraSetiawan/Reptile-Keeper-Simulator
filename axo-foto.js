// ===== Axolotl dari foto (berlapis) =====
// Lapisan: kulit (R bayangan, G kilau, alfa = sirip sedikit tembus pandang), jenis (R bulu insang, G tangkai insang, B sirip),
// peta (R punggung 0 -> perut 1, G kaki, B ujung jari). Warna & aturan gen tetap dari axoLook(); bintik & kilau digambar kode dari seed.
// Memakai fungsi game di index.html (axoLook, lerp, clamp) dan gecko-foto.js (gfH, gfVN, ss01). Dipanggil dari thumb() lewat FOTO.
// Lapisan ada di assets/axolotl/, dibuat oleh scripts/axo-lapisan.py (XF_META ikut dicetak skrip itu).
const XF_SRC={kulit:'assets/axolotl/kulit.webp',jenis:'assets/axolotl/jenis.webp',peta:'assets/axolotl/peta.webp',bayang:'assets/axolotl/bayang.webp',alas:'assets/axolotl/alas.webp'};
const XF_META={"W":1600,"H":634,"U":0.50314,"ox":20,"oy":950,"mata":[2981.6969696969695,1545.4545454545455],"akar":[2592.757575757576,1540.3030303030303],"alas":[1080,28,290,397],"kotak":[46,44,1543,589]};
const XF={ok:false,im:{},cache:new Map(),M:null};
function xfLoad(src,meta){XF.M=meta;return Promise.all(Object.entries(src).map(([k,u])=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>{XF.im[k]=i;res()};i.onerror=()=>rej(new Error('lapisan '+k));i.src=u}))).then(()=>{XF.ok=true})}
// alas=true: kulit di bawah insang (lapisan alas ditempel di kotaknya, tanpa insang), dipakai saat insang bergerak
function xfLayers(pw,alas){const ck=pw+(alas?'a':'');if(XF.cache.has(ck))return XF.cache.get(ck);const M=XF.M,ph=Math.round(M.H*pw/M.W),px=(im,g)=>{const c=document.createElement('canvas');c.width=pw;c.height=ph;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(im,0,0,pw,ph);if(alas&&g){const s=pw/M.W,[a,b,w,h]=M.alas;x.clearRect(a*s,b*s,w*s,h*s);if(g===1)x.drawImage(XF.im.alas,a*s,b*s,w*s,h*s)}return x.getImageData(0,0,pw,ph).data};
 const L={s:pw/M.W,pw,ph,k:px(XF.im.kulit,1),j:px(XF.im.jenis),p:px(XF.im.peta)};if(alas)for(let i=0;i<L.j.length;i+=4)L.j[i]=L.j[i+1]=0;if(XF.cache.size>4)XF.cache.delete(XF.cache.keys().next().value);XF.cache.set(ck,L);return L}
function xfLook(tr,lb){const A=axoLook(tr,lb),has=k=>tr.includes(k),alb=has('axalb'),leu=has('axleu'),mel=has('axmel'),lum=c=>c[0]*.3+c[1]*.59+c[2]*.11,st=A.st;
 A.alb=alb;A.leu=leu;A.terang=alb||leu;
 // sedikit lebih terang supaya terbaca di kartu gelap (tampak samping lebih banyak bayangannya daripada gambar lama)
 if(!A.terang&&!has('axcop')){const f=mel?1.30:1.16;A.g=A.g.map(v=>v*f);A.belly=A.belly.map(v=>v*1.08);if(A.sp)A.sp=A.sp.map(v=>v*1.04)}
 // rona merah muda di pangkal insang, perut & ujung jari (kulit pucat memperlihatkan darah di bawahnya)
 A.rona=has('axaxa')&&!alb?.10:A.terang?(mel?.30:.42):0;
 A.sirip=A.terang?lerp(A.g,[255,255,255],.25):lerp(A.g,A.belly,.30);
 A.tangkai=A.terang?lerp(A.g,A.gill,.42):lerp(A.g,A.gill,.45);
 A.loreng=A.terang?0:mel?.30:has('axcop')?.62:has('axaxa')?.80:1;                 // bintik rapat khas kulit berpigmen
 A.kil=mel?.35:1;A.gelap=1-clamp((lum(A.g)-40)/150,0,1);
 if(!A.sp)A.sp=A.g.map(v=>v*.6);return A}
function xfRender(pw,tr,seed,lb,alas){const L=xfLayers(pw,alas),M=XF.M,A=xfLook(tr,lb),st=A.st,n=L.pw*L.ph,out=new ImageData(L.pw,L.ph),o=out.data,k0=seed%991,ss=(a,b,x)=>ss01((x-a)/(b-a)),u1=1/(L.s*M.U),V=(x,y,j)=>gfVN(x,y,k0+j),H=(i,j,k)=>gfH(i,j,k0+k);
 const [ax,ay]=M.akar,hx=ax+40;                                  // kepala: x > hx
 // bintik bulat acak: jarak bertanda ke bintik terdekat di petak ukuran c (satuan), peluang p
 // (tiap petak dihitung sekali lalu disimpan, supaya kartu cepat digambar)
 const TB={},N8=8,titik=(x,y,c,p,k,r0,r1)=>{let T=TB[k];if(!T){const w=Math.ceil(3400/c)+4,h=Math.ceil(1500/c)+4;T=TB[k]={w,h,i0:Math.floor(-60/c),j0:Math.floor(860/c),d:new Float32Array(w*h*N8),ada:new Uint8Array(w*h)}}
  const i=Math.floor(x/c),j=Math.floor(y/c);let b=-9;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const ci=i+u,cj=j+v,n=(cj-T.j0)*T.w+ci-T.i0,e=n*N8,D=T.d;if(n<0||n>=T.ada.length)continue;
   if(!T.ada[n]){T.ada[n]=1;const a=H(ci,cj,k+4)*3.1;D[e]=H(ci,cj,k);D[e+1]=r0+(r1-r0)*H(ci,cj,k+1)**2;D[e+2]=Math.cos(a);D[e+3]=Math.sin(a);D[e+4]=1+.7*H(ci,cj,k+5);D[e+5]=(ci+.15+.7*H(ci,cj,k+2))*c;D[e+6]=(cj+.15+.7*H(ci,cj,k+3))*c}
   if(D[e]>p)continue;const dx=x-D[e+5],dy=y-D[e+6],r=D[e+1];if(dx>r+9||dx<-r-9||dy>r+9||dy<-r-9)continue;const p_=dx*D[e+2]+dy*D[e+3],q_=(dy*D[e+2]-dx*D[e+3])*D[e+4],d=r-Math.sqrt(p_*p_+q_*q_);if(d>b)b=d}return b};
 const dirty=st.dorsal,spotL=st.spots&&A.leu&&!dirty,aa=Math.max(1.2,u1*.8);
 for(let i=0,q=0;i<n;i++,q+=4){const al=L.k[q+3];if(al<3)continue;const xx=(i%L.pw+.5)*u1+M.ox,yy=(((i/L.pw)|0)+.5)*u1+M.oy,S=L.k[q]/255*1.15,kg=L.k[q+1]/255,bl=L.j[q]/255,tg=L.j[q+1]/255,fin=L.j[q+2]/255,t=L.p[q]/255,kaki=L.p[q+1]/255,uj=L.p[q+2]/255,kul=1-Math.min(1,bl+tg);
  let r=A.g[0],g=A.g[1],b=A.g[2],fl=0;const mix=(C,w)=>{r+=(C[0]-r)*w;g+=(C[1]-g)*w;b+=(C[2]-b)*w};
  const w1=V(xx/190,yy/120,1)-.5,w2=V(xx/46,yy/40,2)-.5,w3=V(xx/15,yy/14,3)-.5,da=xx-ax,db=yy-ay;
  if(kul>.02){
   mix(A.belly,.80*ss(.52+.10*w1,.98,t)*(1-fin)*(1-kaki));mix(A.sirip,fin*.85);if(kaki)mix(A.belly,kaki*.22);
   if(A.rona){const dk=Math.sqrt(da*da*.75+db*db);mix([240,128,134],A.rona*(1-fin)*(.75*(1-ss(40,330,dk))+.45*ss(.45,.95,t)*(.6+w1)*(1-kaki)+.55*uj+.18*kaki))}
   // pigmen rapat (Wild Type, Axanthic, Copper, Melanoid): bercak kabur + bintik kecil, lebih jarang di perut
   if(A.loreng){const pk=A.loreng*(1-.72*ss(.55,.95,t)*(1-kaki)),a=ss(.46,.76,V((xx*.8+yy*.6)/30+w3*.5,(yy*.8-xx*.6)/27,10)*.55+V(xx/13+w2,yy/12,11)*.45+.22*w1+.06),c=ss(-aa,aa,titik(xx+w2*14,yy+w3*8,30,.46,20,3.5,12.5));
    mix(A.sp,pk*.62*a);mix(A.sp.map(v=>v*.72),pk*.72*c);mix(lerp(A.g,A.belly,.7),pk*.30*ss(.58,.78,V(xx/36,yy/30,14)))}
   // Copper / Axanthic Leucistic: bintik halus
   if(spotL){const c=ss(-aa,aa,titik(xx+w2*10,yy,44,.40*st.spots+.14,30,2.5,9));mix(A.sp,.62*c*(1-.6*ss(.5,.9,t)))}
   // Dirty Leucistic & Piebald: bintik di kepala dan sepanjang punggung
   if(dirty){const kp=ss(hx-60,hx+60,xx),dd=1-ss(.20,.50,t+w1*.22),lk=Math.max(kp*(1-ss(.62,.86,t)),dd*(1-fin)*.95,fin*ss(0,.03,.05-Math.abs(t))*.35)*(1-kaki*.8),pr=st.pie?.34:.50;
    const c=lk<.03?0:ss(-aa-1.2,aa+.8,Math.max(titik(xx+w2*20,yy+w3*10,52,pr*lk,40,4,17),titik(xx,yy+w2*9,27,pr*.62*lk,46,2.5,8)));mix(A.sp,.86*c);mix(A.sp,.16*ss(.45,.95,V(xx/60+w2,yy/44+w3*.6,48))*lk);
    if(st.pie){const ru=xx*.83+yy*.56+w2*34,rv=yy*.83-xx*.56+w3*22,f=V(ru/150,rv/118,50)*.60+V(ru/50,rv/46,51)*.26+V((xx-yy*.7)/19,(yy+xx*.7)/19,52)*.14+(.5-t)*.16-.09*fin-.5*kaki-.6*ss(.50,.85,t),e=ss(.515,.565,f);mix(A.sp,.88*e*(.90+.10*ss(.56,.66,f)))}}
   // iridofor: serpih mengilap kecil, lebih rapat di punggung & sisi
   if(st.fleck){const m=Math.min(1,st.fleck/1.6),tb=st.fleck>1.5,p=tb?.52+.05*st.fleck:.30*st.fleck,d=titik(xx,yy+w2*8,tb?17:24,p*(tb?ss(.30,.62,V(xx/58,yy/46,61)+.16):1),60,1.6,tb?6.6:4.6);fl=ss(-aa,aa*.8,d)*(1-.65*ss(.55,.95,t))*(1-.45*fin);mix(A.fleck,fl*(.45+.45*m));
    if(tb)mix(A.fleck,.26*ss(.40,.75,V(xx/80,yy/60,64))*(1-fin*.5))}}
  if(tg>.02)mix(A.tangkai,tg*.92);
  if(bl>.02){const G=A.gill;mix([G[0]*(1+.22*w3),G[1]*(1+.3*w3),G[2]*(1+.25*w3)],bl*.97)}
  const m=1+.05*w2+.04*w3;r*=m;g*=m;b*=m;
  const gw=st.glow;if(gw){const K=st.gk==null?1:st.gk,G2=st.glow2;mix(gw,((A.terang?.30:.40)*(1-.35*t)+.16*fin+.12*uj)*K+(G2?0:.22*bl*Math.max(.5,K)));if(G2)mix(G2,.62*bl);const sc=1+.06*K;r*=sc;g*=sc;b*=sc}   // v74 (web): kuat pendar st.gk, GFP + RFP = insang pink
  const C=(r*.3+g*.59+b*.11)/255,dk=1-ss(.10,.55,C),sh=clamp(S*1.03,.06,1.10),l=Math.log(sh)*(bl>.4?1.25:1),hl=5*clamp((S-.84)/.2,0,1)*kul+kg*A.kil*(7+63*dk)+fl*kg*46*A.kil,hg=A.terang?1.10:1.04;
  o[q]=r*Math.exp(l)+hl;o[q+1]=g*Math.exp(l*hg)+hl*.98;o[q+2]=b*Math.exp(l*(hg+.04))+hl*.94;o[q+3]=al}
 xfEye(o,L,A);return{img:out,L,A}}
function xfEye(o,L,A){const M=XF.M,s=L.s*M.U,cx=(M.mata[0]-M.ox)*s,cy=(M.mata[1]-M.oy)*s,R=32*s,cl=(d,w)=>clamp(.5-d/w,0,1),hyp=(a,b)=>Math.sqrt(a*a+b*b),el=(x,y,a,b)=>(hyp(x/a,y/b)-1)*Math.min(a,b),w_=Math.max(.8,1.2*s),gw=A.st.glow,bola=A.alb?lerp(A.eye,[232,150,160],.35):gw?lerp(A.eye,gw,.25):A.eye,pup=A.alb?[176,58,84]:[10,9,10],tepi=A.alb?lerp(A.g,[214,120,130],.55):A.g.map(v=>v*.52);
 for(let y=Math.max(0,Math.floor(cy-R));y<=cy+R&&y<L.ph;y++)for(let x=Math.max(0,Math.floor(cx-R));x<=cx+R&&x<L.pw;x++){const q=(y*L.pw+x)*4;if(!o[q+3])continue;const X=x+.5-cx,Y=y+.5-cy,put=(C,w)=>{for(let c=0;c<3;c++)o[q+c]+=(C[c]-o[q+c])*w};
  put(tepi,.62*cl(el(X,Y,23.5*s,26*s),5*s));put(bola,cl(el(X,Y,19*s,21.5*s),w_));
  if(A.ring)put(A.ring,.88*cl(Math.abs(el(X,Y,12.6*s,14.4*s))-2.3*s,w_*1.3));
  put(pup,cl(el(X,Y,9.6*s,11.2*s),w_));const v=Y/(21*s);put(A.alb?[255,236,236]:[120,124,140],.28*clamp((v-.35)*1.8,0,1)*cl(el(X,Y,17*s,19.5*s),w_*2));
  put([255,255,255],.95*cl(el(X+5.4*s,Y+8*s,4.4*s,3.9*s),w_))}}
function drawAxoFoto(cv,tr,seed,lb,o){o=o||{};const W=cv.width,H=cv.height,x=cv.getContext('2d');x.clearRect(0,0,W,H);
 const M=XF.M,B=M.kotak,fit=Math.min(W/(B[2]-B[0])*.89,H/(B[3]-B[1])*.92),pw=Math.round(M.W*fit),k=pw<620?1.5:1,r=xfRender(Math.round(pw*k),tr,seed,lb),c=document.createElement('canvas');c.width=r.L.pw;c.height=r.L.ph;c.getContext('2d').putImageData(r.img,0,0);
 const s=pw/M.W,h=Math.round(M.H*s),ox=Math.round(W/2-(B[0]+B[2])/2*s),oy=Math.round(H/2-(B[1]+B[3])/2*s),g=r.A.st.glow;x.imageSmoothingQuality='high';if(o.shadow!==false){x.globalAlpha=.8;x.drawImage(XF.im.bayang,ox,oy,pw,h);x.globalAlpha=1}
 // pendar GFP / RFP: halo lembut mengikuti siluet (dibuat dari gambar kecil supaya ringan)
 if(g){const q=document.createElement('canvas'),f=Math.max(1,pw/160);q.width=Math.round(W/f);q.height=Math.round(H/f);const y=q.getContext('2d');y.drawImage(c,ox/f,oy/f,pw/f,h/f);y.globalCompositeOperation='source-in';y.fillStyle=`rgb(${g})`;y.fillRect(0,0,q.width,q.height);const z=document.createElement('canvas');z.width=q.width;z.height=q.height;const v=z.getContext('2d');v.globalCompositeOperation='lighter';for(let i=0;i<60;i++){const rad=7.5*Math.sqrt((i+.5)/60),th=i*2.39996;v.globalAlpha=.026*(1.25-rad/9)*Math.max(.2,r.A.st.gk==null?1:r.A.st.gk);v.drawImage(q,Math.cos(th)*rad,Math.sin(th)*rad)}x.drawImage(z,0,0,W,H)}
 if(o.alas){const a=xfRender(c.width,tr,seed,lb,true);c.getContext('2d').putImageData(a.img,0,0)}
 x.drawImage(c,ox,oy,pw,h);if(o.anim)cv._fx=gerakInsang(pw,ox,oy,a=>drawAxoFoto(a,tr,seed,lb,{alas:true}))}
