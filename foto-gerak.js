// ===== Gerakan halus untuk gambar dari foto (detail hewan) =====
// Gambar hewan tidak dipecah jadi potongan: sebagian kecil gambarnya dibengkokkan per piksel (insang axolotl, leher & kepala kura-kura),
// jadi corak, kilau & bayangannya ikut bergerak. Hanya piksel di daerah yang bergerak yang dihitung ulang.
// cv._fx={k:'warp',kotak:[x0,y0,x1,y1],medan(ke,W,H,kotak)}; medan mengembalikan {B:[[dx,dy],...],koef(T,ev),diam} dalam px gambar akhir.
const fgBlur=(a,w,h,r)=>{const t=new Float32Array(a.length),o=new Float32Array(a.length),n=2*r+1;   // blur kotak 2 arah (tepi = 0)
 for(let y=0;y<h;y++){let q=0;const k=y*w;for(let x=0;x<r;x++)q+=a[k+Math.min(w-1,x)];for(let x=0;x<w;x++){q+=(x+r<w?a[k+x+r]:0)-(x-r-1>=0?a[k+x-r-1]:0);t[k+x]=q/n}}
 for(let x=0;x<w;x++){let q=0;for(let y=0;y<r;y++)q+=t[Math.min(h-1,y)*w+x];for(let y=0;y<h;y++){q+=(y+r<h?t[(y+r)*w+x]:0)-(y-r-1>=0?t[(y-r-1)*w+x]:0);o[y*w+x]=q/n}}return o};
// alas: gambar yang sama tanpa bagian yang bergerak, dipotong di kotak gerak (P, warna dikalikan alfa). Bayi: warnanya disesuaikan seperti di thumb().
// Q = bayangan yang dijatuhkan bagian itu ke kulit (per warna); ikut dibengkokkan, jadi bayangannya bergerak bersama insangnya.
function fgAlas(M,x0,y0,w,h,src,G,R0){const a=document.createElement('canvas'),b=document.createElement('canvas'),n=w*h;a.width=b.width=M.W;a.height=b.height=M.H;M.alas(a);const x=b.getContext('2d');x.drawImage(a,M.ox,M.oy,M.W*M.s,M.H*M.s);
 const d=x.getImageData(x0,y0,w,h).data,P=new Float32Array(n*4),j=(1-M.s)/.3,bs=1+.07*j,st=1+.16*j,V=new Float32Array(n),Q=[0,1,2].map(()=>new Float32Array(n));
 for(let i=0,z=0;i<n;i++,z+=4){const A=d[z+3];let C=[d[z],d[z+1],d[z+2]];if(j>.001){const m=(C[0]+C[1]+C[2])/3;C=C.map(v=>clamp((m+(v-m)*st)*bs,0,255))}for(let c=0;c<3;c++)P[z+c]=C[c]*A;P[z+3]=A;
  for(let c=0;c<3;c++)Q[c][i]=1;if(G[i]<.03&&A>150&&src[z+3]>150&&Math.abs(A-src[z+3])<12){V[i]=1;for(let c=0;c<3;c++)Q[c][i]=clamp((src[z+c]+6)/(C[c]+6),.45,1.12)}}
 const isi=V.slice();for(const r of[2,4,8,16,32,64]){if(!isi.includes(0))break;const bv=fgBlur(V,w,h,r),B=Q.map((q,c)=>fgBlur(q.map((v,i)=>V[i]?v:0),w,h,r));for(let i=0;i<n;i++)if(!isi[i]&&bv[i]>.08){isi[i]=1;for(let c=0;c<3;c++)Q[c][i]=B[c][i]/bv[i]}}
 // I = insangnya saja (warna dikalikan alfa): gambar asli dikurangi alasnya, jadi dalam keadaan diam hasilnya sama persis dengan gambar asli
 // G dibatasi oleh bening tidaknya piksel itu (tepi bulu di atas air), dan di pangkal insang (hampir tidak bergerak) alasnya = gambar asli
 for(let i=0,z=0;i<n;i++,z+=4){const pa=P[z+3]/255,w=R0[i];if(G[i]>0&&pa<.95)G[i]=Math.min(G[i],clamp((src[z+3]/255-pa)/(1-pa),0,1));if(w>0){const A=src[z+3];for(let c=0;c<3;c++){const q=Q[c][i];P[z+c]=(P[z+c]*q)*(1-w)+src[z+c]*A*w;Q[c][i]=q*(1-w)+w;P[z+c]/=Q[c][i]}P[z+3]+=(A-P[z+3])*w}}
 const I=new Float32Array(n*4);for(let i=0,z=0;i<n;i++,z+=4){const e=1-G[i],A=src[z+3];if(G[i]<=0)continue;I[z+3]=Math.max(0,A-P[z+3]*e);for(let c=0;c<3;c++)I[z+c]=clamp(src[z+c]*A-P[z+c]*Q[c][i]*e,0,I[z+3]*255)}
 return{P,Q,I}}
// pemutar: gambar hewan ada di kanvas (x2), tiap bingkai hanya kotak geraknya yang ditulis ulang
function fotoGerak(ctx,img,M){const W=M.W,H=M.H,s=M.s,ke=(x,y)=>[(x-M.ox)/s,(y-M.oy)/s];ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);ctx.drawImage(img,0,0,W,H);
 const K=M.kotak,x0=Math.max(0,Math.floor(M.ox+K[0]*s)),y0=Math.max(0,Math.floor(M.oy+K[1]*s)),x1=Math.min(W,Math.ceil(M.ox+K[2]*s)),y1=Math.min(H,Math.ceil(M.oy+K[3]*s)),w=x1-x0,h=y1-y0;if(w<4||h<4)return null;
 const S=ctx.getImageData(x0,y0,w,h),src=S.data,out=new ImageData(new Uint8ClampedArray(src),w,h),o=out.data,F=M.medan((x,y)=>ke(x+x0,y+y0),w,h,s),m=F.B.length,D=F.diam,G0=F.G,A0=G0&&fgAlas(M,x0,y0,w,h,src,G0,F.R0);
 const id=[];for(let i=0;i<w*h;i++){if(D&&D[i])continue;let e=0;for(const[a,b]of F.B)e+=Math.abs(a[i])+Math.abs(b[i]);if(e>.03)id.push(i)}
 const P=new Uint32Array(id),n=P.length,G=F.B.map(([a,b])=>{const u=new Float32Array(n),v=new Float32Array(n);for(let q=0;q<n;q++){u[q]=a[P[q]];v[q]=b[P[q]]}return[u,v]});
 return(T,ev)=>{const c=F.koef(T,ev);for(let q=0;q<n;q++){const i=P[q];let dx=0,dy=0;for(let j=0;j<m;j++){dx+=c[j]*G[j][0][q];dy+=c[j]*G[j][1][q]}
   const X=i%w,Y=(i/w)|0;let fx=X-dx,fy=Y-dy;fx=fx<0?0:fx>w-1.01?w-1.01:fx;fy=fy<0?0:fy>h-1.01?h-1.01:fy;const a=fx|0,b=fy|0,u=fx-a,v=fy-b,k=b*w+a;let r=0,g=0,bl=0,al=0,tw=0,gs=0,q0=0,q1=0,q2=0;
   for(let t=0;t<4;t++){const kk=k+(t&1)+(t>1?w:0);if(D&&D[kk])continue;const ww=((t&1)?u:1-u)*(t>1?v:1-v),z=kk*4,A=src[z+3]*ww;tw+=ww;if(G0){const I=A0.I;gs+=G0[kk]*ww;r+=I[z]*ww;g+=I[z+1]*ww;bl+=I[z+2]*ww;al+=I[z+3]*ww;q0+=A0.Q[0][kk]*ww;q1+=A0.Q[1][kk]*ww;q2+=A0.Q[2][kk]*ww}else{r+=src[z]*A;g+=src[z+1]*A;bl+=src[z+2]*A;al+=A}}
   const z=i*4;if(G0){const e=1-gs,p=A0.P;r+=p[z]*q0*e;g+=p[z+1]*q1*e;bl+=p[z+2]*q2*e;al+=p[z+3]*e}
   if(tw<.02){o[z]=src[z];o[z+1]=src[z+1];o[z+2]=src[z+2];o[z+3]=src[z+3];continue}if(al>0){o[z]=r/al;o[z+1]=g/al;o[z+2]=bl/al}o[z+3]=G0?al:al/tw}
  ctx.putImageData(out,x0,y0)}}
// --- insang axolotl: tiap tangkai berayun di pangkalnya (fase beda-beda), bulunya beriak, sesekali mengibas cepat
const XF_TANGKAI=[[[2590,1478],[2553,1432],[2515,1375],[2484,1313],[2456,1247],[2435,1180]],[[2580,1594],[2539,1605],[2492,1598],[2447,1575],[2406,1540]],[[2577,1536],[2531,1510],[2482,1471],[2435,1421],[2393,1365],[2364,1310]],[[2627,1335],[2608,1257],[2596,1200],[2594,1146]],[[2555,1318],[2531,1229],[2518,1180],[2510,1136]]];
function gerakInsang(pw,ox,oy,alas){const M=XF.M,u=pw/M.W*M.U,kx=x=>ox+(x-M.ox)*u,ky=y=>oy+(y-M.oy)*u;
 return{k:'warp',alas,kotak:[kx(2180),ky(1010),kx(2740),ky(1790)],medan(ke,w,h,sk){const L=xfLayers(pw),n=w*h,ins=new Float32Array(n),G=new Float32Array(n),R0=new Float32Array(n),LX=new Float32Array(n),LY=new Float32Array(n);
  for(let i=0;i<n;i++){const[a,b]=ke(i%w+.5,((i/w)|0)+.5),px=Math.floor(a-ox),py=Math.floor(b-oy);LX[i]=(a-ox)/u+M.ox;LY[i]=(b-oy)/u+M.oy;R0[i]=1-ss01((Math.hypot(LX[i]-M.akar[0],LY[i]-M.akar[1])-95)/60);if(px<0||py<0||px>=L.pw||py>=L.ph)continue;const q=(py*L.pw+px)*4;if(L.k[q+3]>8){const g=(L.j[q]+L.j[q+1])/255;G[i]=clamp(g*1.5-.06,0,1);if(g>.2)ins[i]=1}}
  const U=u*sk,r=Math.max(2,Math.round(26*U)),fall=fgBlur(fgBlur(ins,w,h,r),w,h,r),B=[];for(let j=0;j<7;j++)B.push([new Float32Array(n),new Float32Array(n)]);
  const C=XF_TANGKAI.map(P=>{const c=[0];for(let i=1;i<P.length;i++)c.push(c[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const e=P[P.length-1],l=Math.hypot(e[0]-P[0][0],e[1]-P[0][1]);return{P,c,len:c[c.length-1],nx:-(e[1]-P[0][1])/l,ny:(e[0]-P[0][0])/l}});
  for(let i=0;i<n;i++){const f=ss01(fall[i]*5);if(f<.01)continue;const x=LX[i],y=LY[i];let tw=0;const W_=[],T_=[],D_=[];
   for(const S of C){let bd=1e9,bt=0;for(let k=1;k<S.P.length;k++){const[ax,ay]=S.P[k-1],dx=S.P[k][0]-ax,dy=S.P[k][1]-ay,l2=dx*dx+dy*dy,q=clamp(((x-ax)*dx+(y-ay)*dy)/l2,0,k===S.P.length-1?1.25:1),d=Math.hypot(x-ax-dx*q,y-ay-dy*q);if(d<bd){bd=d;bt=(S.c[k-1]+q*Math.sqrt(l2))/S.len}}
    const ww=Math.exp(-bd*bd/2600)+1e-9;W_.push(ww);T_.push(bt);D_.push(bd);tw+=ww}
   // dua insang sisi jauh: pangkalnya menempel di garis tengkuk, jadi dekat garis itu tidak bergerak
   const yt=x<2615?1282+(x-2424)*.251:1330+(x-2615)*.326,kt=ss01((yt-y-6)/65),sx=y>1478?2590:y>1432?2553+(y-1432)*.80:y>1375?2515+(y-1375)*.67:y>1313?2484+(y-1313)*.5:2435+(y-1180)*.37,kn=1-(1-kt)*ss01((x-sx-12)/22);let bx=0,by=0,ph=0;C.forEach((S,k)=>{const q=W_[k]/tw*(k>2?kt:kn),a=q*f*34*U*Math.pow(Math.max(0,T_[k]),1.35);B[k][0][i]=a*S.nx;B[k][1][i]=a*S.ny;bx+=q*S.ny;by-=q*S.nx;ph+=q*(D_[k]*.05+T_[k]*3+k)});
   const D=C.reduce((a,S,k)=>a+W_[k]/tw*D_[k],0),am=f*4.2*U*clamp((D-12)/60,0,1);B[5][0][i]=am*bx*Math.cos(ph);B[5][1][i]=am*by*Math.cos(ph);B[6][0][i]=am*bx*Math.sin(ph);B[6][1][i]=am*by*Math.sin(ph)}
  // ev 0..1 = kibasan cepat
  return{B,G,R0,koef:(T,ev)=>{const kb=ev>0?Math.sin(ev*Math.PI*3)*(1-ev)*1.35:0;return[0,1,2,3,4].map(k=>.62*Math.sin(T*1.55-k*.75)+.28*Math.sin(T*2.9+k*1.9)+kb*(1-.12*k)).concat([Math.sin(T*3.4),-Math.cos(T*3.4)])}}}}}
// --- kepala kura-kura: leher memendek & memanjang di balik tempurung, kepala sedikit menoleh; tempurung & kaki diam
function gerakKepala(pw,ox,oy){const M=TF.M,u=pw/M.W*M.U,kx=x=>ox+(x-M.ox)*u,ky=y=>oy+(y-M.oy)*u;
 return{k:'warp',kotak:[kx(1540),ky(470),kx(2110),ky(1060)],medan(ke,w,h,sk){const L=tfLayers(pw),n=w*h,kep=new Float32Array(n),diam=new Uint8Array(n),U=u*sk,bx=1625,by=838,ax=.912,ay=-.410,B=[0,1,2].map(()=>[new Float32Array(n),new Float32Array(n)]),X=new Float32Array(n),Y=new Float32Array(n);
  for(let i=0;i<n;i++){const[a,b]=ke(i%w+.5,((i/w)|0)+.5),px=Math.floor(a-ox),py=Math.floor(b-oy);X[i]=(a-ox)/u+M.ox;Y[i]=(b-oy)/u+M.oy;if(px<0||py<0||px>=L.pw||py>=L.ph)continue;const q=(py*L.pw+px)*4,id=Math.round(L.h[q]/5);if(L.k[q+3]>90){if(id===M.n+1)kep[i]=1;else if(id>0)diam[i]=1}}
  const r=Math.max(2,Math.round(26*U)),f=fgBlur(fgBlur(kep,w,h,r),w,h,r);
  for(let i=0;i<n;i++){if(diam[i])continue;const dx=X[i]-bx,dy=Y[i]-by,p=dx*ax+dy*ay,m=ss01((p-6)/175)*Math.min(1,f[i]*2.4);if(m<.004)continue;const e=m*26*U;B[0][0][i]=e*ax;B[0][1][i]=e*ay;const g=m*.055*sk*u;B[1][0][i]=-dy*g;B[1][1][i]=dx*g}
  return{B:B.slice(0,2),diam,koef:(T,ev)=>{const tk=ev>0?Math.sin(ev*Math.PI):0;return[.85*Math.sin(T*.9)-.45-1.5*tk,.75*Math.sin(T*.47+1)+.25*Math.sin(T*1.3)]}}}}}
