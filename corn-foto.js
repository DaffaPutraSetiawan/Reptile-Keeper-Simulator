// ===== Corn snake dari foto (berlapis) =====
// Sama caranya dengan ball-foto.js: kulit (bayangan + sisik), area kepala, halaman peta, dan peta badan (a = sisik ke- dari leher, b = baris sisik melintang).
// Empat halaman peta supaya lilitan yang bertumpuk tidak tercampur. Warna & aturan gen tetap dari cornLook(); pola digambar kode dan menyambung sampai ke kepala.
// Memakai cornLook, hash3, lerp, clamp dari index.html dan gfVN, gfH, ss01 dari gecko-foto.js.
// Lapisan ada di assets/corn/, dibuat oleh scripts/corn-lapisan.py (CF_META ikut dicetak skrip itu; TX/TR = panjang & keliling badan per urutan sisik).
const CF_SRC={kulit:'assets/corn/kulit.webp',area:'assets/corn/area.webp',hal:'assets/corn/hal.png',peta:'assets/corn/peta.webp',bayang:'assets/corn/bayang.webp'};
const CF_META={"W": 1800, "H": 924, "q": 5, "w4": 360, "h4": 184, "Amax": 318.21, "ROW": 23.0, "Aend": 317.21, "X0": 2.046, "Xend": 67.375, "k": 1.85185, "TX": [0.0, 0.34, 0.68, 1.01, 1.35, 1.69, 2.03, 2.37, 2.71, 3.04, 3.38, 3.72, 4.07, 4.43, 4.78, 5.13, 5.48, 5.81, 6.15, 6.49, 6.83, 7.17, 7.51, 7.84, 8.18, 8.52, 8.86, 9.2, 9.54, 9.87, 10.21, 10.55, 10.89, 11.23, 11.56, 11.9, 12.24, 12.58, 12.92, 13.26, 13.59, 13.93, 14.27, 14.61, 14.95, 15.29, 15.62, 15.96, 16.3, 16.64, 16.98, 17.32, 17.65, 17.99, 18.33, 18.67, 19.01, 19.35, 19.68, 20.02, 20.36, 20.7, 21.04, 21.38, 21.71, 22.05, 22.39, 22.73, 23.07, 23.41, 23.74, 24.08, 24.42, 24.76, 25.1, 25.43, 25.77, 26.11, 26.45, 26.79, 27.13, 27.46, 27.8, 28.14, 28.48, 28.82, 29.16, 29.49, 29.83, 30.17, 30.51, 30.85, 31.19, 31.52, 31.86, 32.2, 32.54, 32.88, 33.22, 33.55, 33.89, 34.23, 34.57, 34.91, 35.27, 35.63, 36.0, 36.38, 36.77, 37.17, 37.58, 38.0, 38.42, 38.85, 39.29, 39.73, 40.17, 40.62, 41.08, 41.54, 42.0, 42.47, 42.95, 43.43, 43.91, 44.4, 44.89, 45.39, 45.89, 46.4, 46.91, 47.43, 47.95, 48.48, 49.02, 49.56, 50.11, 50.66, 51.23, 51.81, 52.39, 52.99, 53.6, 54.22, 54.85, 55.49, 56.15, 56.83, 57.53, 58.25, 59.0, 59.78, 60.59, 61.44, 62.34, 63.28, 64.26, 65.27, 66.32, 67.38], "TR": [23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 22.5, 22.14, 22.0, 22.08, 22.36, 22.79, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 23.0, 22.89, 22.33, 21.74, 21.17, 20.62, 20.11, 19.65, 19.24, 18.88, 18.55, 18.26, 18.0, 17.77, 17.56, 17.36, 17.17, 16.99, 16.81, 16.64, 16.48, 16.32, 16.16, 16.0, 15.85, 15.7, 15.56, 15.41, 15.26, 15.11, 14.96, 14.8, 14.64, 14.46, 14.27, 14.07, 13.86, 13.63, 13.4, 13.17, 12.93, 12.68, 12.44, 12.18, 11.91, 11.63, 11.32, 10.98, 10.61, 10.21, 9.78, 9.34, 8.9, 8.48, 8.11, 7.79, 7.54, 7.39, 7.33]};
const CF={ok:false,im:{},cache:new Map(),M:null};
const cfHyp=(a,b)=>Math.sqrt(a*a+b*b);
function cfLoad(src,meta){CF.M=meta;return Promise.all(Object.entries(src).map(([k,u])=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>{CF.im[k]=i;res()};i.onerror=()=>rej(new Error('lapisan '+k));i.src=u}))).then(()=>{
 const M=meta,px=(im,w,h,tajam)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=!tajam;x.drawImage(im,0,0,w,h);return x.getImageData(0,0,w,h).data};
 return (typeof petaPx==='function'?petaPx(CF.im.peta,src.peta,M.w4,M.h4*8,px):Promise.resolve(px(CF.im.peta,M.w4,M.h4*8))).then(p=>{const n=M.w4*M.h4,rd=(pg,lo,hi)=>{const o=new Float32Array(n);for(let i=0;i<n;i++){const j=(i+n*pg)*4;o[i]=lo+(p[j]*256+p[j+1])/65535*(hi-lo)}return o};
 CF.pa=[0,1,2,3].map(i=>rd(i*2,-1,M.Amax));CF.pb=[0,1,2,3].map(i=>rd(i*2+1,-1,M.ROW+1));CF.px=px;CF.ok=true})})}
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
 const M=CF.M,B=[36,82,947,481].map(v=>v*M.k),fit=Math.min(W/(B[2]-B[0])*.95,H/(B[3]-B[1])*.93),pw=Math.round(M.W*fit),r=cfRender(pw,tr,seed,lb),c=document.createElement('canvas');c.width=r.L.pw;c.height=r.L.ph;c.getContext('2d').putImageData(r.img,0,0);
 const s=r.L.s,ox=Math.round(W/2-(B[0]+B[2])/2*s),oy=Math.round(H/2-(B[1]+B[3])/2*s);if(o.shadow!==false){const q=c.width/M.W,pb=120*q;x.drawImage(CF.im.bayang,ox-pb,oy-pb,c.width+2*pb,M.H*q+2*pb);x.globalAlpha=1}x.drawImage(c,ox,oy);
 cv._fx={k:'tongue',x:ox+782*M.k*s,y:oy+181*M.k*s,a:.12,len:30*M.k*s,w:Math.max(1.3,2.2*M.k*s)}}
