// ===== Corn snake dari foto (berlapis) =====
// Sama caranya dengan ball-foto.js: kulit (bayangan + sisik), area kepala, halaman peta, dan peta badan (a = sisik ke- dari leher, b = baris sisik melintang).
// Empat halaman peta supaya lilitan yang bertumpuk tidak tercampur. Warna & aturan gen tetap dari cornLook(); pola digambar kode dan menyambung sampai ke kepala.
// Memakai cornLook, hash3, lerp, clamp dari index.html dan gfVN, gfH, ss01 dari gecko-foto.js.
// Lapisan ada di assets/corn/, dibuat oleh scripts/corn-lapisan.py (CF_META ikut dicetak skrip itu; TX/TR = panjang & keliling badan per urutan sisik).
const CF_SRC={kulit:'assets/corn/kulit.webp',area:'assets/corn/area.webp',hal:'assets/corn/hal.png',peta:'assets/corn/peta.webp',bayang:'assets/corn/bayang.webp'};
const CF_META={"W": 1800, "H": 924, "q": 5, "w4": 360, "h4": 184, "Amax": 331.244, "ROW": 23.0, "Aend": 330.244, "X0": 2.048, "Xend": 69.546, "k": 1.85185, "TX": [0.0, 0.35, 0.7, 1.06, 1.41, 1.76, 2.11, 2.47, 2.82, 3.17, 3.52, 3.88, 4.25, 4.61, 4.98, 5.34, 5.69, 6.05, 6.4, 6.75, 7.1, 7.46, 7.81, 8.16, 8.51, 8.86, 9.22, 9.57, 9.92, 10.27, 10.62, 10.98, 11.33, 11.68, 12.03, 12.39, 12.74, 13.09, 13.44, 13.79, 14.15, 14.5, 14.85, 15.2, 15.56, 15.91, 16.26, 16.61, 16.96, 17.32, 17.67, 18.02, 18.37, 18.73, 19.08, 19.43, 19.78, 20.13, 20.49, 20.84, 21.19, 21.54, 21.89, 22.25, 22.6, 22.95, 23.3, 23.66, 24.01, 24.36, 24.71, 25.06, 25.42, 25.77, 26.12, 26.47, 26.83, 27.18, 27.53, 27.88, 28.23, 28.59, 28.94, 29.29, 29.64, 30.0, 30.35, 30.7, 31.05, 31.4, 31.76, 32.11, 32.46, 32.81, 33.16, 33.52, 33.87, 34.22, 34.57, 34.93, 35.28, 35.63, 35.98, 36.33, 36.69, 37.04, 37.41, 37.78, 38.17, 38.57, 38.97, 39.39, 39.82, 40.25, 40.69, 41.14, 41.59, 42.05, 42.52, 42.99, 43.46, 43.95, 44.43, 44.92, 45.42, 45.92, 46.43, 46.94, 47.46, 47.98, 48.51, 49.04, 49.58, 50.12, 50.67, 51.23, 51.79, 52.36, 52.94, 53.53, 54.14, 54.75, 55.37, 56.01, 56.66, 57.32, 58.0, 58.7, 59.41, 60.15, 60.92, 61.72, 62.55, 63.43, 64.35, 65.32, 66.33, 67.38, 68.45, 69.55], "TR": [23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 22.86, 22.36, 22.09, 22.06, 22.25, 22.63, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 22.47, 21.86, 21.26, 20.68, 20.15, 19.67, 19.25, 18.87, 18.53, 18.23, 17.96, 17.72, 17.5, 17.3, 17.11, 16.92, 16.74, 16.57, 16.4, 16.23, 16.07, 15.91, 15.75, 15.6, 15.45, 15.29, 15.14, 14.98, 14.81, 14.64, 14.46, 14.26, 14.05, 13.83, 13.6, 13.35, 13.11, 12.86, 12.6, 12.34, 12.07, 11.78, 11.47, 11.13, 10.76, 10.36, 9.92, 9.48, 9.02, 8.59, 8.2, 7.86, 7.61, 7.45, 7.39]};
const CF={ok:false,im:{},cache:new Map(),M:null};
const cfHyp=(a,b)=>Math.sqrt(a*a+b*b);
function cfLoad(src,meta){CF.M=meta;return Promise.all(Object.entries(src).map(([k,u])=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>{CF.im[k]=i;res()};i.onerror=()=>rej(new Error('lapisan '+k));i.src=u}))).then(()=>{
 const M=meta,px=(im,w,h,tajam)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=!tajam;x.drawImage(im,0,0,w,h);return x.getImageData(0,0,w,h).data};
 const p=px(CF.im.peta,M.w4,M.h4*8),n=M.w4*M.h4,rd=(pg,lo,hi)=>{const o=new Float32Array(n);for(let i=0;i<n;i++){const j=(i+n*pg)*4;o[i]=lo+(p[j]*256+p[j+1])/65535*(hi-lo)}return o};
 CF.pa=[0,1,2,3].map(i=>rd(i*2,-1,M.Amax));CF.pb=[0,1,2,3].map(i=>rd(i*2+1,-1,M.ROW+1));CF.px=px;CF.ok=true})}
function cfLayers(pw){if(CF.cache.has(pw))return CF.cache.get(pw);const M=CF.M,s=pw/M.W,ph=Math.round(M.H*s),n=pw*ph,F=()=>new Float32Array(n);
 const k=CF.px(CF.im.kulit,pw,ph),a=CF.px(CF.im.area,pw,ph),h=CF.px(CF.im.hal,pw,ph,true),L={s,pw,ph,S:F(),al:new Uint8Array(n),head:F(),sd:F(),bib:F(),hd:new Uint8Array(n),a:F(),b:F(),ia:F(),ib:F(),e:F()};
 for(let y=0,i=0;y<ph;y++){const fy=clamp((y+.5)/s/M.q-.5,0,M.h4-1.001),y0=fy|0,wy=fy-y0;for(let x=0;x<pw;x++,i++){const q=i*4;L.al[i]=k[q+3];if(!k[q+3])continue;L.S[i]=k[q]/255*1.15;L.head[i]=a[q]/255;L.sd[i]=(a[q+1]/255-.5)*24;L.bib[i]=a[q+2]/255;
  const fx=clamp((x+.5)/s/M.q-.5,0,M.w4-1.001),x0=fx|0,wx=fx-x0,j=y0*M.w4+x0,pg=Math.round(h[q]/85),hd_=L.hd[i]=pg===1?1:0,A=CF.pa[pg],B=CF.pb[pg],bl=A=>(A[j]*(1-wx)+A[j+1]*wx)*(1-wy)+(A[j+M.w4]*(1-wx)+A[j+M.w4+1]*wx)*wy;
  const a_=L.a[i]=bl(A),b_=L.b[i]=bl(B),m0=Math.round(b_/2)*2,i0=Math.round(a_),m1=Math.round((b_-1)/2)*2+1,i1=Math.round(a_-.5)+.5,e0=Math.pow(Math.abs(a_-i0)*2,1.18)+Math.pow(Math.abs(b_-m0),1.18),e1=Math.pow(Math.abs(a_-i1)*2,1.18)+Math.pow(Math.abs(b_-m1),1.18);L.ia[i]=e0<e1?i0:i1;L.ib[i]=e0<e1?m0:m1;L.e[i]=Math.min(e0,e1)}}
 if(CF.cache.size>5)CF.cache.delete(CF.cache.keys().next().value);CF.cache.set(pw,L);return L}
// medan pola. X = panjang badan (satuan lebar badan) dari pangkal kepala, T = -1..1 melintang (0 = punggung).
// hasil: sd = isi sadel, bd = garis tepi (0..1)
function cfPattern(A,seed){const st=A.st,k0=seed%991,ph=hash3(3,7,seed),H=(i,j)=>gfH(i,j,k0),ss=(a,b,x)=>ss01((x-a)/(b-a)),P={sd:0,bd:0,li:0},per=1.22+.14*hash3(5,2,seed),bw=.062*st.bw,q3=(a,b)=>{const m=a>b?a:b;return .72*cfHyp(a,b)+.28*m};
 const Xf=-1.27,ujung=(X,au,p,h)=>X>Xf+p?9:(1-cfHyp((Xf+p-X)/p,au/h))*.34;   // ujung depan membulat
 return(X,T,fine)=>{const au=Math.abs(T),sd=T<0?0:1;P.sd=P.bd=P.li=0;if(st.pat==='palm')return P;
  const w2=gfVN(X*3.2,T*3+3,k0+2)-.5,so=(X-1.12-.14*(ph-.5))/per+.16*(gfVN(X*.4,5,k0+11)-gfVN(.45,5,k0+11)),k=Math.round(so),d=(so-k)*per,hk=H(k,10),e=fine*.5+(st.dif?.07:.012);
  let f=-9,inv=null,lat=-9;   // f > 0 = di dalam sadel (satuan lebar badan)
  const wv=st.wavy?.075*Math.sin(X*13+au*5+H(k,3)*6)+.08*(gfVN(X*7,T*6,k0+4)-.5):0;
  if(st.pat==='saddle'){const L=(st.round?.36:.40)*(.92+.2*hk),hh=(st.round?.46:.50)*(.94+.16*H(k,12)),sk=(H(k,13)-.5)*.16*T;
   f=st.round?(1-cfHyp((d+sk)/L,au/hh))*.38:(1-q3(Math.abs(d+sk)/L,au/hh))*.42;f+=w2*.05+wv;
   const s2=so+.5,k2=Math.round(s2),d2=(s2-k2)*per,h2=H(k2,20+sd);lat=(1-q3(Math.abs(d2)/(.22+.08*h2),Math.abs(au-.75)/.15))*.17+w2*.05+wv*.6;
   if(st.dif)lat=-9}
  else if(st.pat==='motley'){const ov=X-d<-.15?-9:(1-cfHyp(d/(.29+.07*hk),au/(.25+.05*H(k,12))))*.26+w2*.03+wv*.5,hh=.50-.06*(1-ss(-1.1,.5,X));f=Math.min((hh+.05*w2+wv*.4-au)*.8,-ov,ujung(X,au,.55,hh))}
  else if(st.pat==='stripe'){const j=ss(-1.28,.1,X),c=(.33+.03*(gfVN(X*.9,sd*5,k0+6)-.5))*(.16+.84*j),lb=.085+.055*(1-j);f=Math.min((lb+.02*w2-Math.abs(au-c))*.8,ujung(X,au,.35,.22+.3*j))}
  else if(st.pat==='tess'){   // pita gelap lebar, garis punggung terang tipis (kadang terputus), mozaik di sisi badan
   const hh=.385+.055*(1-ss(-.4,1.2,X)),sg=(X-.35)/2.3+.22*(gfVN(X*.5,9,k0+8)-.5),n=Math.round(sg),gp=n<=0||H(n,40)<.62?Math.abs(sg-n)*2.3-(n<=0?0:.10+.10*H(n,41)):9;
   let g=Math.min(.132+.03*(gfVN(X*2.1,4,k0+7)-.5)+.03*w2-au,X<.35?-9:gp*.9);
   const hx=X+.42,t=ss(-.5,.5,hx);g=Math.max(g,(1-cfHyp(hx/.50,au/(.13+.12*t)))*.15+w2*.03);   // bercak terang di atas kepala
   f=Math.min((hh+.05*w2+wv*.4-au)*.8,-g,ujung(X,au,.55,hh));
   if(X>-.1&&au>.4&&au<1.02){const a=X/.30,b=(au-.49)/.165,cj=Math.floor(b),ci=Math.floor(a+(cj&1)*.5),fx=a+(cj&1)*.5-ci-.5,fy=b-cj-.5,on=gfH(ci,cj,k0+30+sd)<.50;if(on)lat=(.44+.12*gfH(ci,cj,k0+33)-q3(Math.abs(fx),Math.abs(fy)))*.20+w2*.04}}
  if(st.pat==='saddle'){if(X-d<.7)f=-9;if(X-(so+.5-Math.round(so+.5))*per<.2)lat=-9}   // di belakang kepala: mata tombak dulu, baru sadel pertama
  const isi=(v,b)=>{const i=ss(-e,e,v),o=ss(-e,e,v+b);return[i,o*(1-i)]};
  if(f>-.4){const[i,o]=isi(f,bw);P.sd=i;P.bd=o;P.li=f}
  if(lat>-.3){const[i,o]=isi(lat,bw*.75);if(i+o>P.sd+P.bd){P.sd=i*.86;P.bd=o*.92}}
  return P}}
function cfRender(pw,tr,seed,lb){const L=cfLayers(pw),M=CF.M,A=cornLook(tr,lb),st=A.st,pat=cfPattern(A,seed),n=L.pw*L.ph,out=new ImageData(L.pw,L.ph),o=out.data,k0=seed%983,ss=(a,b,x)=>ss01((x-a)/(b-a)),s=L.s,nT=M.TX.length-1,aS=nT/M.Aend;
 const g=A.g,sd=A.sd,bd=A.bd,be=A.belly,lumC=c=>(c[0]*.3+c[1]*.59+c[2]*.11)/255,W=[255,250,240],snap=clamp((s*22-2.2)/4,0,.42),fine=clamp(.034/Math.max(.2,s),0,.14)*.5,palm=st.pat==='palm',hit=tr.includes('csanery')||tr.includes('cschar'),
  gs=lerp(g,lerp(g,hit?[168,168,172]:[196,170,140],.45),palm?0:.7),sdT=lerp(sd,sd[0]>sd[2]+60?[236,124,58]:W,.12),sdB=lerp(sd,bd,.22),fade=st.dif?.45:1;
 for(let i=0,k=0;i<n;i++,k+=4){const al=L.al[i];if(al<3)continue;const xx=(i%pw)/s,yy=((i/pw)|0)/s,S=L.S[i],h=L.head[i],ia=L.ia[i],ib=L.ib[i],idn=gfH(ia*2,ib,k0+60);let qs=0,L_D=0;let a=L.a[i]+(ia-L.a[i])*snap,b=L.b[i]+(ib-L.b[i])*snap;
  const fa=clamp(a*aS,0,nT-.001),f0=fa|0,fr=fa-f0,X=M.TX[f0]*(1-fr)+M.TX[f0+1]*fr-M.X0,R=M.TR[f0]*(1-fr)+M.TR[f0+1]*fr,T0=clamp((b-M.ROW/2)/R*2,-1,1),T=T0+.52*(1-ss(-.4,6.5,X)),au=Math.abs(T);let r=g[0],gg=g[1],bb=g[2];const mix=(C,w)=>{r+=(C[0]-r)*w;gg+=(C[1]-gg)*w;bb+=(C[2]-bb)*w};
  if(h<.99){mix(gs,ss(.3,.85,au+.16*(gfVN(X*1.3,T*2,k0+21)-.5)));mix(be,ss(.84,1.12,au)*(au>1?.85:.62));
   if(st.neck)mix(st.neck,.42*ss(.25,.6,au)*(1-ss(1.5,8,X)));
   if(palm){const c=gfVN(X*.55,T*.9,k0+14)*.6+gfVN(X*1.9,T*2.4,k0+15)*.4,q=gfH(ia*2,ib,k0+31);if(q<.012+.30*ss(.48,.82,c)){const p=gfH(ia*2,ib,k0+32);mix(st.fl[p<.5?0:p<.78?1:2],.92*(1-ss(.72,1.05,L.e[i])*.5))}}
   else{const Q=pat(X,T,fine);qs=Q.sd*(1-h);if(Q.bd)mix(bd,Q.bd*fade);if(Q.sd){const v=ss(.02,.22,Q.li);mix([sdB[0]+(sdT[0]-sdB[0])*v,sdB[1]+(sdT[1]-sdB[1])*v,sdB[2]+(sdT[2]-sdB[2])*v],Q.sd*(st.dif?.8:1))}}
   const m=1+(idn-.5)*.07+.12*(gfVN(X*1.2,T*1.5,k0+33)-.5);r*=m;gg*=m;bb*=m}
  if(h>0){let Rr=g[0],G=g[1],Bb=g[2];const mx=(C,w)=>{Rr+=(C[0]-Rr)*w;G+=(C[1]-G)*w;Bb+=(C[2]-Bb)*w},v=gfVN(xx/34,yy/34,k0+40)-.5,v2=gfVN(xx/9,yy/9,k0+41)-.5,q0=0;mx(gs,.25);mx(lerp(be,g,.12),L.bib[i]*.8);
   if(st.neck)mx(st.neck,.22*L.bib[i]);
   if(palm){const gx=xx/15,gy=yy/13,ci=Math.floor(gx),cj=Math.floor(gy),q=gfH(ci,cj,k0+43);if(q<.07+.34*ss(.5,.75,gfVN(xx/55,yy/45,k0+44))){const fx=gx-ci-.3-.4*gfH(ci,cj,k0+47),fy=gy-cj-.3-.4*gfH(ci,cj,k0+48),c=gfH(ci,cj,k0+49);mx(st.fl[c<.5?0:c<.78?1:2],.88*(1-ss(.8,1.15,(Math.abs(fx+fy*.5)+Math.abs(fy-fx*.3))/(.30+.16*c)+v2*.5)))}}
   if(!palm&&st.pat!=='saddle'){const Q=pat(X,T,fine);if(Q.bd)mx(bd,Q.bd*fade);if(Q.sd){const v=ss(.0,.12,Q.li);mx([sdB[0]+(sdT[0]-sdB[0])*v,sdB[1]+(sdT[1]-sdB[1])*v,sdB[2]+(sdT[2]-sdB[2])*v],Q.sd*(st.dif?.8:1))}}
   const ml=1+.10*v+.07*v2;Rr*=ml;G*=ml;Bb*=ml;r+=(Rr-r)*h;gg+=(G-gg)*h;bb+=(Bb-bb)*h}
  // motif kepala (mata tombak, garis belakang mata, pita moncong): tebal tepi, warna, dan tepi bersisiknya sama dengan sadel badan
  const nm=st.pat!=='saddle';   // pola memanjang: garis tipis di belakang mata, bukan bercak
  if(L.hd[i]&&!palm&&X<2.2&&(nm?xx>690*M.k&&yy>186*M.k:L.sd[i]>-11)){if(nm){const px=xx/M.k-746,py=yy/M.k-197,t=clamp((px*-44+py*25)/2561,0,1);L_D=4.6-2.6*t-cfHyp(px+44*t,py-25*t-3*t*(1-t))}else L_D=L.sd[i];const wv=st.wavy?.05*Math.sin(xx*.11+yy*.05)+.07*(gfVN(xx/22,yy/22,k0+45)-.5):0,D=L_D/62+(idn-.5)*.05*(1-h)+(gfVN(xx/16,yy/16,k0+46)-.5)*.035+wv,bt=.062*Math.min(1.7,st.bw)*(1-.22*h),e=fine*.5+(st.dif?.07:.012),ii=ss(-e,e,D),oo=ss(-e,e,D+bt)*(1-ii),hp=1;
   mix(bd,oo*fade*hp*(1-qs));const v=ss(.0,.13,D);mix([sdB[0]+(sdT[0]-sdB[0])*v,sdB[1]+(sdT[1]-sdB[1])*v,sdB[2]+(sdT[2]-sdB[2])*v],ii*hp*(st.dif?.8:1))}
  const C=(r*.3+gg*.59+bb*.11)/255,sh=clamp(S,.05,1.15),l=Math.log(sh),dk=1-ss(.1,.5,C),hl=8*clamp((S-.80)/.22,0,1)+dk*90*clamp(S-.965,0,.2);
  o[k]=r*Math.exp(l)+hl;o[k+1]=gg*Math.exp(l*1.10)+hl*(hit?1:.86);o[k+2]=bb*Math.exp(l*(hit?1.08:1.18))+hl*(hit?1:.72);o[k+3]=al}
 cfEye(o,L,A);return{img:out,L,A}}
function cfEye(o,L,A){const K=CF.M.k,s=L.s,cx=755.6*K,cy=184.8*K,ca=Math.cos(.21),sa=Math.sin(.21),Rr=15*K,E=A.eye,red=E[0]>180&&E[1]<90,cl=(d,w)=>clamp(.5-d/w,0,1),aa=Math.max(.9,1/s),el=(u,v,a,b)=>(cfHyp(u/a,v/b)-1)*Math.min(a,b)*K;
 for(let y=Math.floor((cy-Rr)*s);y<=(cy+Rr)*s;y++)for(let x=Math.floor((cx-Rr)*s);x<=(cx+Rr)*s;x++){const q=(y*L.pw+x)*4;if(x<0||y<0||x>=L.pw||y>=L.ph||!o[q+3])continue;const X=((x+.5)/s-cx)/K,Y=((y+.5)/s-cy)/K,u=X*ca+Y*sa,v=-X*sa+Y*ca,put=(C,w)=>{for(let c=0;c<3;c++)o[q+c]+=(C[c]-o[q+c])*w};
  put(red?[84,34,36]:lerp(E,[26,16,14],.78),cl(el(u,v,9.4,12.7),aa*1.8)*.95);const f=.92+.030*v+(red?0:.02*Math.abs(u));put(E.map((c,i)=>c*f),cl(el(u,v,8.2,11.4),aa*1.5));
  put(red?lerp(E,[70,4,12],.8):[12,8,8],cl(el(u-.4,v,red?4.6:5.3,red?6.2:7.2),aa*(red?3:1.4)));put([255,255,252],cl(el(X+3.9,Y+4.7,2.0,1.5),aa)*.94)}}
function drawCornFoto(cv,tr,seed,lb,o){o=o||{};const W=cv.width,H=cv.height,x=cv.getContext('2d');x.clearRect(0,0,W,H);
 const M=CF.M,B=[36,28,947,481].map(v=>v*M.k),fit=Math.min(W/(B[2]-B[0])*.97,H/(B[3]-B[1])*.93),pw=Math.round(M.W*fit),r=cfRender(pw,tr,seed,lb),c=document.createElement('canvas');c.width=r.L.pw;c.height=r.L.ph;c.getContext('2d').putImageData(r.img,0,0);
 const s=r.L.s,ox=Math.round(W/2-(B[0]+B[2])/2*s),oy=Math.round(H/2-(B[1]+B[3])/2*s);if(o.shadow!==false){const q=c.width/M.W,pb=120*q;x.drawImage(CF.im.bayang,ox-pb,oy-pb,c.width+2*pb,M.H*q+2*pb);x.globalAlpha=1}x.drawImage(c,ox,oy);
 cv._fx={k:'tongue',x:ox+782*M.k*s,y:oy+181*M.k*s,a:.12,len:30*M.k*s,w:Math.max(1.3,2.2*M.k*s)}}
