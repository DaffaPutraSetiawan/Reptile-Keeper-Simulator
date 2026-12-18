// ===== Kura-kura brazil dari foto (berlapis) =====
// Lapisan: kulit (R bayangan, G kilau), hal (nomor daerah: tiap keping tempurung, kulit, kuku, bibir bawah), area (R jarak ke sambungan keping,
// G arah garis kulit 0..1 melintang, B jarak ke bercak merah). Warna & aturan gen tetap dari rsLook(); corak digambar kode dari seed.
// Memakai fungsi game di index.html (rsLook, lerp, clamp) dan gecko-foto.js (gfH, gfVN, ss01). Dipanggil dari thumb() lewat FOTO.
// Lapisan ada di assets/turtle/, dibuat oleh scripts/rs-lapisan.py (TF_META ikut dicetak skrip itu).
const TF_SRC={kulit:'assets/turtle/kulit.webp',area:'assets/turtle/area.png',hal:'assets/turtle/hal.png',bayang:'assets/turtle/bayang.webp'};
const TF_META={"W":1662,"H":979,"U":0.77664,"ox":-80,"oy":290,"n":37,"mata":[1866.0,687.0],"mon":[2017.8000000000002,642.0],"sk":[["M",893,335,-1.421,24,116],["M",484,419,-1.915,25,125],["M",1322,391,-1.333,24,122],["C",710,403,2.942,169,38],["C",1011,384,-3.109,150,32],["C",1310,445,-2.77,165,33],["V",856,572,1.754,186,152],["M",1476,448,-0.822,51,65],["V",1135,569,1.266,174,145],["C",446,488,2.62,143,23],["M",337,514,-2.402,23,74],["V",562,599,2.533,173,149],["M",1554,513,-0.438,74,59],["V",1402,610,-2.475,157,101],["M",1576,589,-0.448,60,62],["M",235,626,-2.474,26,88],["V",306,714,2.027,156,88],["M",1583,665,0.145,53,32],["C",1307,868,2.013,203,163],["C",999,912,1.722,224,177],["C",688,902,1.836,206,166],["C",434,858,1.699,145,116],["M",168,745,-2.931,33,57],["M",1571,771,0.686,88,78],["M",166,851,2.659,69,63],["M",1552,910,0.295,82,83],["M",224,935,2.453,87,63],["M",302,1026,2.374,98,75],["M",1463,1030,0.713,76,93],["M",427,1097,1.456,98,96],["M",1314,1116,1.199,72,99],["M",593,1159,1.881,101,114],["M",1146,1162,1.158,88,100],["M",787,1177,1.554,100,104],["M",969,1189,1.778,91,102],["M",684,353,-1.658,23,116],["M",1107,348,-1.299,25,119]]};
const TF={ok:false,im:{},cache:new Map(),M:null};
function tfLoad(src,meta){TF.M=meta;return Promise.all(Object.entries(src).map(([k,u])=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>{TF.im[k]=i;res()};i.onerror=()=>rej(new Error('lapisan '+k));i.src=u}))).then(()=>{TF.ok=true})}
function tfLayers(pw){if(TF.cache.has(pw))return TF.cache.get(pw);const M=TF.M,s=pw/M.W,ph=Math.round(M.H*s),px=(im,tajam)=>{const c=document.createElement('canvas');c.width=pw;c.height=ph;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=!tajam;x.imageSmoothingQuality='high';x.drawImage(im,0,0,pw,ph);return x.getImageData(0,0,pw,ph).data};
 const L={s,pw,ph,k:px(TF.im.kulit),a:px(TF.im.area),h:px(TF.im.hal,true)};if(TF.cache.size>4)TF.cache.delete(TF.cache.keys().next().value);TF.cache.set(pw,L);return L}
function tfLook(tr){const A=rsLook(tr),has=k=>tr.includes(k),alb=has('realb'),leu=has('releu'),lum=c=>c[0]*.3+c[1]*.59+c[2]*.11;
 A.gelap=leu?0:alb?.12:has('recar')?.35:has('rehyp')?.45:1;                         // seberapa kuat bercak gelap di keping
 A.bibir=leu?lerp(A.shell,[255,255,255],.3):has('rechar')?lerp(A.plast,A.line,.75):alb||has('recar')?lerp(A.plast,A.shell,.75):A.plast;
 A.kuku=leu||alb?lerp(A.skin,[255,250,236],.4):lerp(A.skin.map(v=>v*.7),[176,156,120],.55);
 A.kilau=lum(A.shell)<120?1:.45;return A}
function tfRender(pw,tr,seed){const L=tfLayers(pw),M=TF.M,A=tfLook(tr),st=A.st,n=L.pw*L.ph,out=new ImageData(L.pw,L.ph),o=out.data,k0=seed%991,ss=(a,b,x)=>ss01((x-a)/(b-a)),u1=1/(L.s*M.U),aa=Math.max(.9,u1*.8),H=(i,j)=>gfH(i,j,k0),V=(x,y,j)=>gfVN(x,y,k0+j);
 // tiap keping: pusat corak sedikit digeser, jumlah lingkaran & tebal batang tengah beda-beda
 const K=M.sk.map(([tp,cx,cy,an,rx,ry],i)=>{const c=Math.cos(an),s=Math.sin(an),m=tp==='M';return{m,tp,cx:cx+(H(i,1)-.5)*rx*.22,cy:cy+(H(i,2)-.5)*ry*.18+(m?0:tp==='C'?ry*.12:0),c,s,rx:Math.max(m?34:60,rx),ry:Math.max(m?34:60,ry),per:(m?.36:.30)+.07*H(i,3),f:H(i,4),bar:(m?.16:.085)+.05*H(i,5),tilt:(H(i,6)-.5)*.35,api:H(i,7),bl:H(i,8)}});
 const nk=15+Math.floor(H(1,90)*3),[mx,my]=M.mata,gk=A.gelap;
 for(let i=0,q=0;i<n;i++,q+=4){const al=L.k[q+3];if(al<3)continue;const id=Math.round(L.h[q]/5),xx=(i%L.pw+.5)/L.s/M.U+M.ox,yy=(((i/L.pw)|0)+.5)/L.s/M.U+M.oy,S=L.k[q]/255*1.15,g=L.k[q+1]/255,d=L.a[q]/3;let r,gg,b,kil=0;
  const mix=(C,w)=>{r+=(C[0]-r)*w;gg+=(C[1]-gg)*w;b+=(C[2]-b)*w};
  if(id>0&&id<=M.n){const k=K[id-1],dx=xx-k.cx,dy=yy-k.cy;[r,gg,b]=A.shell;
   // koordinat keping: p = melintang, w = memanjang (keping tepi: ke arah luar; keping besar: tegak lurus punggung)
   let p,w;if(k.m){w=(dx*k.c+dy*k.s)/k.rx;p=(-dx*k.s+dy*k.c)/k.ry}else{p=(dx+dy*k.tilt)/Math.max(70,Math.min(k.rx,k.ry));w=dy/Math.max(k.rx,k.ry)}
   const w1=V(xx/70,yy/70,11)-.5,w2=V(xx/26,yy/26,12)-.5,w3=V(xx/9,yy/9,13)-.5;
   mix([A.shell[0]*1.18+10,A.shell[1]*1.12+6,A.shell[2]*1.05],(.12+.43*gk)*clamp(w1*1.6+.2,0,1));
   // bercak gelap: di samping batang tengah & dekat sambungan
   const bl=gk>.1?ss(.10,.42,V(xx/44,yy/58,20)-.42+.18*(Math.abs(p)-.35)+.10*w2):0;if(gk){mix(A.seam,.62*gk*bl);mix(A.seam,.30*gk*(1-ss(4,26,d+w2*14)))}
   if(A.line&&st.lines){const R_=cfHypT(p*(k.m?.95:1),w*(k.m?.7:.82)),t=R_/k.per+w1*1.15+w2*.34+k.f,e=Math.abs(t-Math.round(t)),j=Math.round(t),lb=(.052+.05*H(id*7+j,30))*(.55+.45*st.lines),ea=Math.max(.045,aa/(k.per*(k.m?45:110)));
    const ln=e>lb+ea?0:(1-ss(lb,lb+ea,e))*ss(.30,.55,V(xx/52+j*3.1,yy/52,31)+.12)*ss(5,12,d)*(j>0||k.m?1:.6);mix(A.line,ln*(.42+.36*st.lines)*(1-.35*bl*gk));
    // batang kuning di tengah keping
    const bp=Math.abs(p+w1*.35+w2*.10),bt=bp>.45?0:k.bar*(.75+.5*V(yy/60,id*3,32)),by=bp>.45?0:ss(-.95,-.55,w+w2*.4)*(1-ss(.62,.98,w+w2*.4)),ba=(1-ss(bt*.55,bt+Math.max(.05,aa/90),bp))*by*ss(4,11,d);mix(A.line,ba*(k.tp==='V'?.35:.72)*(.5+.5*st.lines))}
   if(st.flame){const F=st.flame,rr=cfHypT(p*1.1,w*.85)+.02,ca=p*1.1/rr,sa=w*.85/rr,fv=.56*V(ca*1.7+id*5.3,sa*1.7+rr*.9+id*2.1,40)+.30*V(xx/34+w2*.8,yy/52,41)+.16*V(xx/10,yy/19,42),th=(F>1.5?.43:F>.8?.585:.63)-.07*(k.api-.5),f=ss(th,th+.07,fv+.05*(rr-.6))*ss(2,7,d);
    mix([232,118,28],f*(F<1?.6:.9));mix([252,190,66],ss(th+.07,th+.20,fv+.05*(rr-.6))*(F<1?.5:.85))}
   mix(A.seam,.80*(1-ss(1.2,3.6+aa*.6,d)));const m=1+.10*w3+.05*w2;r*=m;gg*=m;b*=m;kil=g*A.kilau}
  else if(id===M.n+5){[r,gg,b]=A.kuku}
  else if(id===M.n+6){[r,gg,b]=A.bibir;const w2=V(xx/34,yy/34,50);mix(A.seam,.55*gk*ss(.56,.66,w2))}
  else{const kep=id===M.n+1,t=L.a[q+1]/255;[r,gg,b]=A.skin;const w1=V(xx/60,yy/60,60)-.5,w2=V(xx/20,yy/20,61)-.5;
   mix([A.skin[0]*.62,A.skin[1]*.62,A.skin[2]*.62],(gk*.75+.1)*clamp(.35+w1*1.1,0,1)*(A.stripe?1:.25));
   if(A.stripe){const N=kep?nk:id===M.n+2?9:id===M.n+3?8:4,v=t*N+w1*.55+w2*.22+H(3,id)*.8,j=Math.round(v),e=Math.abs(v-j),lebar=H(j,70+id),lebar2=kep&&t>.62?.16*ss(.62,.8,t):0,lb=.10+.13*lebar*lebar+lebar2+(lebar>.80?.14:0),pud=kep?.35+.65*ss(.06,.42,t):.85,
     ob=kep?cfHypT((xx-mx-2)/55,(yy-my)/49):9,ea=Math.max(.11,aa*N/(kep?300:170));
    if(e<lb+ea)mix(A.stripe,(1-ss(lb,lb+ea,e))*pud*(kep?ss(.96,1.10,ob):ss(.28,.46,V(xx/40+j*2.3,yy/40,64)+.1))*.92);
    if(kep&&ob<1.05){const rg=Math.abs(ob-.80);mix(A.stripe,.30*(1-ss(.02,.07,rg)))}}
   if(kep){const ed=(L.a[q+2]-128)/4+w2*5+w1*4,w=ss(-aa*.7,aa*.7+.6,ed);mix(A.skin.map(v=>v*.45),.55*gk*ss(-6,-1.5,ed)*(1-w));if(w){mix(A.ear,w*.97);mix([A.ear[0]*1.06,A.ear[1]*1.5+14,A.ear[2]*1.2],w*.35*clamp(w1*1.8+.3,0,1))}}
   const m=1+.10*w2+.06*(V(xx/7,yy/7,66)-.5);r*=m;gg*=m;b*=m}
  const C=(r*.3+gg*.59+b*.11)/255,sh=clamp(S*1.02,.05,1.12),l=Math.log(sh),dk=1-ss(.12,.55,C),hl=10*clamp((S-.82)/.2,0,1)+kil*(30+74*dk);
  o[q]=r*Math.exp(l)+hl;o[q+1]=gg*Math.exp(l*1.07)+hl*.97;o[q+2]=b*Math.exp(l*1.13)+hl*.90;o[q+3]=al}
 tfEye(o,L,A);return{img:out,L,A}}
const cfHypT=(a,b)=>Math.sqrt(a*a+b*b);
function tfEye(o,L,A){const M=TF.M,s=L.s*M.U,cx=(M.mata[0]-M.ox)*s,cy=(M.mata[1]-M.oy)*s,R=34*s,w_=Math.max(.8,1.1*s),cl=(d,w)=>clamp(.5-d/w,0,1),el=(x,y,a,b)=>(cfHypT(x/a,y/b)-1)*Math.min(a,b),I=A.iris,merah=I[0]>180,polos=!A.stripe||merah;
 for(let y=Math.max(0,Math.floor(cy-R));y<=cy+R&&y<L.ph;y++)for(let x=Math.max(0,Math.floor(cx-R));x<=cx+R&&x<L.pw;x++){const q=(y*L.pw+x)*4;if(!o[q+3])continue;const X=x+.5-cx,Y=y+.5-cy,put=(C,w)=>{for(let c=0;c<3;c++)o[q+c]+=(C[c]-o[q+c])*w};
  put(merah?[120,44,50]:[26,24,18],cl(el(X,Y,33*s,31.5*s),w_*1.6)*(merah||!A.stripe?.6:.95));const b=cl(el(X,Y,30*s,28.5*s),w_*1.3),v=Y/(28*s),f=1.02-.16*Math.max(0,-v-.35)*2+.10*v;put(I.map(c=>clamp(c*f*1.04,0,255)),b);put(I.map(c=>c*.55),b*.45*clamp((cfHypT(X,Y)/(29*s)-.72)*3.4,0,1));
  if(!merah&&A.stripe)put(lerp(I,[14,22,14],.82),b*.75*cl(Math.abs(Y+.05*X)-3.2*s,w_*1.6));
  put(A.pupil,cl(el(X,Y,12.4*s,12.4*s),w_*1.2));put([255,255,255],.95*cl(el(X+4*s,Y+5*s,4.4*s,3.8*s),w_));put([10,10,8],b*.32*clamp((-v-.62)*3,0,1))}}
function drawTurtleFoto(cv,tr,seed,lb,o){o=o||{};const W=cv.width,H=cv.height,x=cv.getContext('2d');x.clearRect(0,0,W,H);
 const M=TF.M,u=M.U,B=[30,22,2112,1222].map(v=>v*u),fit=Math.min(W/(B[2]-B[0])*.97,H/(B[3]-B[1])*.96),pw=Math.round(M.W*fit),k=pw<620?1.5:1,r=tfRender(Math.round(pw*k),tr,seed),c=document.createElement('canvas');c.width=r.L.pw;c.height=r.L.ph;c.getContext('2d').putImageData(r.img,0,0);
 const s=pw/M.W,w=pw,h=Math.round(M.H*s),ox=Math.round(W/2-(B[0]+B[2])/2*s),oy=Math.round(H/2-(B[1]+B[3])/2*s);x.imageSmoothingQuality='high';if(o.shadow!==false){x.globalAlpha=.8;x.drawImage(TF.im.bayang,ox,oy,w,h);x.globalAlpha=1}x.drawImage(c,ox,oy,w,h);if(o.anim)cv._fx=gerakKepala(pw,ox,oy)}
