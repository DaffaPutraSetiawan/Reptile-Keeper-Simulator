// ===== Bearded dragon dari foto (berlapis) =====
// Sama caranya dengan gecko-foto.js: satu foto dasar polos dipisah jadi kulit, area, mata, bayangan, dan peta tubuh (X, θ).
// Tambahan: bantu (siluet tanpa duri, letak duri, kulit halus) untuk Leatherback / Silkback / Microscale, dan kaki (posisi sepanjang kaki, cakar).
// Memakai bdLook, noise, hash3, rngSeed, lerp, clamp dari index.html dan gfVN, gfH, ss01 dari gecko-foto.js.
// Lapisan ada di assets/bearded/, dibuat oleh scripts/bd-lapisan.py (BF_META ikut dicetak skrip itu).
const BF_SRC={kulit:'assets/bearded/kulit.webp',area:'assets/bearded/area.webp',bantu:'assets/bearded/bantu.webp',kaki:'assets/bearded/kaki.webp',bayang:'assets/bearded/bayang.webp',mata:'assets/bearded/mata.png',peta:'assets/bearded/peta.webp'};
const BF_META={"W":2020,"H":1480,"q":5,"w4":405,"h4":297,"Xmax":2847.5,"R":[186.5,175.2,167.6,164.4,166.4,173.5,184.8,198.7,213.5,229.1,245.0,258.9,268.1,271.9,271.5,268.8,265.0,259.9,252.5,242.0,228.4,213.9,200.2,187.1,174.2,162.2,152.5,145.8,141.4,138.3,135.7,133.1,130.0,126.6,123.1,119.9,117.4,115.0,110.3,102.7,94.3,87.2,80.7,74.4,69.2,65.4,62.7,59.6,55.4,50.8,46.7,43.6,41.2,39.0,36.9,34.4,31.6,28.6,25.8,23.2,20.5,17.4,13.8,9.6],"eye":[180,390,262,466],"x_neck":0.0516,"x_tail":0.4257};
const BF={ok:false,im:{},cache:new Map(),M:null};
function bfLoad(src,meta){BF.M=meta;return Promise.all(Object.entries(src).map(([k,u])=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>{BF.im[k]=i;res()};i.onerror=()=>rej(new Error('lapisan '+k));i.src=u}))).then(()=>{
 const M=meta,px=(im,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);return x.getImageData(0,0,w,h).data};
 return (typeof petaPx==='function'?petaPx(BF.im.peta,src.peta,M.w4,M.h4*2,px):Promise.resolve(px(BF.im.peta,M.w4,M.h4*2))).then(p=>{const n=M.w4*M.h4;BF.X=new Float32Array(n);BF.T=new Float32Array(n);
 for(let i=0;i<n;i++){const j=i+n;BF.X[i]=(p[i*4]*256+p[i*4+1])/65535*M.Xmax;BF.T[i]=((p[j*4]*256+p[j*4+1])/65535-.5)*5}
 const ew=M.eye[2]-M.eye[0],eh=M.eye[3]-M.eye[1];BF.E={w:ew,h:eh,d:px(BF.im.mata,ew,eh*2)};BF.px=px;BF.ok=true})})}
function bfLayers(pw){if(BF.cache.has(pw))return BF.cache.get(pw);const M=BF.M,s=pw/M.W,ph=Math.round(M.H*s),n=pw*ph,F=()=>new Float32Array(n);
 const k=BF.px(BF.im.kulit,pw,ph),a=BF.px(BF.im.area,pw,ph),h=BF.px(BF.im.bantu,pw,ph),f=BF.px(BF.im.kaki,pw,ph),L={s,pw,ph,S:F(),D:F(),al:new Uint8Array(n),al2:new Uint8Array(n),hal:F(),duri:F(),hole:F(),head:F(),leg:F(),kk:F(),cakar:F(),X:F(),T:F()};
 for(let y=0,i=0;y<ph;y++){const fy=Math.min(M.h4-1.001,(y+.5)/s/M.q),y0=fy|0,wy=fy-y0;for(let x=0;x<pw;x++,i++){const q=i*4;L.al[i]=k[q+3];L.S[i]=k[q]/255*1.5;L.leg[i]=a[q]/255;L.head[i]=a[q+1]/255;L.hole[i]=a[q+2]/255;L.al2[i]=Math.min(h[q],k[q+3]);L.duri[i]=h[q+1]/255;L.hal[i]=h[q+2]/255*1.5;L.kk[i]=f[q]/255*900;L.cakar[i]=f[q+1]/255;
  L.D[i]=L.S[i]-L.hal[i];const fx=Math.min(M.w4-1.001,(x+.5)/s/M.q),x0=fx|0,wx=fx-x0,j=y0*M.w4+x0,b=A=>(A[j]*(1-wx)+A[j+1]*wx)*(1-wy)+(A[j+M.w4]*(1-wx)+A[j+M.w4+1]*wx)*wy;L.X[i]=b(BF.X);L.T[i]=b(BF.T)}}
 BF.cache.set(pw,L);return L}
// warna: sumber tetap bdLook (aturan gen & label game), dilengkapi untuk foto
function bfLook(tr,lb){const A=bdLook(tr,lb),s=new Set(tr),L=new Set(lb||[]),st=A.st,W=[255,248,236],zero=s.has('bdzero');
 A.silk=s.has('bdsilk');A.micro=s.has('bdleather')&&s.has('bdsmooth');A.leather=!A.silk&&!A.micro&&(s.has('bdleather')||s.has('bdsmooth'));
 A.tex=A.silk?.16:A.micro?.46:s.has('bdleather')?.68:s.has('bdsmooth')?.6:1;
 A.wit=s.has('bdwit')&&!zero;if(A.wit){A.g=lerp(A.g,[232,206,166],.4);A.head=lerp(A.head,[236,214,180],.4)}
 A.trans=s.has('bdtrans');A.hypo=s.has('bdhypo');
 A.light=lerp(A.g,W,zero?.3:.42);A.belly=lerp(A.belly,W,zero?.5:.45);if(A.trans&&!zero)A.belly=lerp(A.belly,L.has('Blue')?[150,166,212]:[206,200,220],.45);
 A.duri=lerp(A.spk,lerp(A.g,W,.6),.62);A.legc=lerp(A.g,A.light,.3);
 A.holeC=zero?[92,78,76]:A.hypo||A.wit?[120,74,62]:[64,40,32];
 A.iris=st.solidEye?[16,13,18]:zero||A.wit?[132,110,86]:[158,104,52];return A}
// kekuatan pola 0..1 di badan & ekor (X px, θ rad) ; R = jari-jari badan di X
function bfPattern(A,seed){const st=A.st,M=BF.M,tail=M.x_tail*M.Xmax,X0=M.Xmax,n1=noise(seed+1),n2=noise(seed+2),n3=noise(seed+3),k0=seed%997,P=st.pat,ph=hash3(3,7,seed);
 const pit=118,ss=(a,b,x)=>ss01((x-a)/(b-a));
 const ring=(X,T,duty,wob)=>{const tl=X-tail,w=(gfVN(T*1.6+9,X/240,k0)-.5)*wob+(gfVN(T*4.5,X/60,k0+4)-.5)*wob*.45,v=(tl+w)/(pit*(1-.22*tl/(X0-tail)))+ph,f=Math.abs(v-Math.floor(v)-.5)*2;return 1-f/duty};   // >0 di dalam cincin
 const spots=(X,T,R)=>{const c=46,y=T*R,ci=Math.floor(X/c),cj=Math.floor(y/c);let m=-9;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const i=ci+a,j=cj+b;if(gfH(i,j,k0+11)>.72)continue;const r=9+11*gfH(i,j,k0+12),dx=X-(i+.15+.7*gfH(i,j,k0+13))*c,dy=y-(j+.15+.7*gfH(i,j,k0+14))*c,d=1-Math.hypot(dx,dy*(1+.3*gfH(i,j,k0+15)))/r;if(d>m)m=d}return m};
 // v102 (web): noda Wero [x, t, rx, rt, pekat, lengkung], beda tiap hewan. t = 0 di garis punggung, jadi noda bahu terbagi ke dua sisi badan (sudut pandang agak dari atas).
 const WR=[];if(st.wero){const h=i=>hash3(i,29,seed),q=(i,a,b)=>a+(b-a)*h(i),add=(x,t,rx,rt,a,c)=>WR.push([x,t,rx,rt,a,c||0]),a1=q(1,.5,.72),a2=q(2,.5,.72),x0=q(3,435,500),f=h(4),e=h(5);
  if(f<.34)add(x0,q(6,-.1,.15),q(7,62,105),q(8,.6,.95),a1,q(9,-20,25));                                                   // satu noda pelana di atas bahu
  else if(f<.64){add(x0+q(6,-18,18),q(7,.5,.72),q(8,52,88),q(9,.3,.42),a1);add(x0+q(10,-18,18),-q(11,.45,.62),q(12,48,78),q(13,.28,.4),a1*q(14,.8,1))}   // dua noda, kiri & kanan punggung
  else if(f<.86){add(x0-10,q(6,0,.3),q(7,50,75),q(8,.45,.65),a1);const m=2+Math.floor(q(9,0,2.99));for(let i=0;i<m;i++)add(x0+q(20+i,85,260),q(25+i,-.45,.8),q(30+i,20,38),q(35+i,.13,.24),a1*q(40+i,.6,.95))}   // noda kecil + percikan ke belakang
  else add(x0,h(6)<.6?q(7,.45,.7):-q(7,.4,.55),q(8,50,80),q(9,.3,.45),a1*.85);                                          // satu sisi saja
  if(e<.36)add(tail+q(50,20,60),0,q(51,75,125),1.1,a2,q(52,-15,20));                                                       // pita di pangkal ekor
  else if(e<.62){add(tail+q(50,0,30),q(51,-.15,.25),q(52,50,75),q(53,.6,1),a2);add(tail+q(54,150,205),q(55,-.2,.25),q(56,32,55),q(57,.5,.9),a2*.8)}   // dua noda berurutan
  else if(e<.85)add(tail+q(50,30,90),q(51,-.1,.15),q(52,120,175),q(53,.38,.55),a2);                                      // memanjang di punggung ekor
  else add(tail+q(50,10,60),q(51,.2,.55),q(52,42,65),q(53,.35,.5),a2*.8)}                                                 // kecil di satu sisi
 return(X,T,D)=>{const au=Math.abs(T),b=D*1.1;if(P==='none'&&!st.wero)return 0;
  const fr=clamp(X/M.Xmax,0,1)*63,fi=Math.min(62,fr|0),R=M.R[fi]+(M.R[fi+1]-M.R[fi])*(fr-fi),in0=ss(150,260,X),side=1-ss(1.2,1.5,au),toT=ss(tail-70,tail+50,X);let d=0;
  if(P==='classic'||P==='tiger'){const tg=P==='tiger',w=(gfVN(X/150,T*1.5+3,k0+1)-.5)*(tg?56:40)+(gfVN(X/40,T*5,k0+2)-.5)*22,v=(X+w+T*(tg?16:10))/(pit*1.12)+ph,f=Math.abs(v-Math.floor(v)-.5)*2;
   const r=ring(X,T,tg?.56:.5,34),dt=ss(-.04,tg?.22:.34,r-b*.5)*(tg?.95:.8)*(1-ss(1.35,1.7,au)*.6);let db;
   if(tg)db=ss(-.05,.2,(.5+.12*(gfVN(X/90,T*3,k0+6)-.5)-.12*ss(.7,1.4,au))-f-b*.5)*.95*side;
   else{const ce=.4+.06*(gfVN(X/80,5,k0+3)-.5),e=1-(f/.62)**2-((au-ce)/.3)**2,fl=ss(.72,.9,au)*side*ss(.0,.5,.44-f+(gfVN(X/34,T*6,k0+5)-.5)*.9-b*.4);db=Math.max(ss(-.05,.45,e-b*.6)*.85,fl*.6)}
   d=in0*db*(1-toT)+dt*toT}
  else if(P==='stripe'){const k=clamp(1-.45*(X-tail)/(X0-tail),.5,1),c=(.44+.05*(n1(X/70+(T<0?20:0))-.5))*(X>tail?k:1),hw=(21+8*(n2(X/80+(T<0?9:0))-.5))*clamp(R/170,.22,1),v=(hw-Math.abs(au-c)*R)/Math.max(6,hw*.5);
   d=ss(-.15,.5,v-b*1.2)*.92*ss(110,240,X)*(1-.5*ss(X0*.7,X0*.95,X))}
  else if(P==='dunner'||P==='dunfaint'){const sc=P==='dunfaint'?.28:.9,sp=ss(-.02,.35,spots(X,T,R)-b*.5)*in0*side*(1-toT),v=(X-tail+(gfVN(T*3,X/70,k0)-.5)*46)/58,f=Math.abs(v-Math.floor(v)-.5)*2,t2=ss(0,.3,.38+.3*(gfVN(X/60,T*2.2,k0+8)-.5)-f-b*.4)*.85*toT;d=Math.max(sp,t2)*sc}
  if(st.wero){const n=(gfVN(X/42,T*4,k0)-.5)*1.1+(gfVN(X/15,T*12,k0+2)-.5)*.5;for(const w of WR){const e=((X-w[0]-w[5]*Math.abs(T))/w[2])**2+((T-w[1])/w[3])**2;if(e<2.2)d=Math.max(d,w[4]*ss(-.25,1.05,1-e-n-b*.9))}}
  return d}}
function bfRender(pw,tr,seed,lb){const L=bfLayers(pw),M=BF.M,A=bfLook(tr,lb),st=A.st,pat=bfPattern(A,seed),n=L.pw*L.ph,out=new ImageData(L.pw,L.ph),o=out.data,k0=seed%983,ss=(a,b,x)=>ss01((x-a)/(b-a)),s=L.s;
 const smooth=A.silk||A.micro||A.leather,al_=smooth?L.al2:L.al,g=A.g,hd=A.head,li=A.light,p=A.p,be=A.belly,du=A.duri,lum=(g[0]*.3+g[1]*.59+g[2]*.11)/255,spec=(A.silk?70:A.micro?52:30)+30*(1-lum),none=st.pat==='none';
 const legP=st.pat==='tiger'?.8:st.pat==='classic'?.5:st.pat==='stripe'?.25:st.pat==='dunner'?.45:0,durK=A.silk?0:A.micro?.1:A.leather?.55:1;
 for(let i=0,k=0;i<n;i++,k+=4){const al=al_[i];if(al<3)continue;const xx=(i%pw)/s,yy=((i/pw)|0)/s,X=L.X[i],T=L.T[i],au=Math.abs(T),lg=L.leg[i],h=L.head[i],dr=L.duri[i]*durK,tx=A.tex+(1-A.tex)*dr*.5,S=L.hal[i]+L.D[i]*tx+(A.silk?.11*(gfVN(X/7,T*9+xx/90,k0+21)-.5)+.07*(gfVN(xx/5,yy/5,k0+22)-.5):0),D=L.D[i]*tx;
  let r=g[0],gg=g[1],b=g[2];const mix=(C,w)=>{r+=(C[0]-r)*w;gg+=(C[1]-gg)*w;b+=(C[2]-b)*w};
  if(h>0)mix(hd,h);if(lg>0)mix(A.legc,lg);
  {const m=1+.11*(gfVN(xx/60,yy/60,k0)-.5)+.09*(gfVN(xx/13,yy/13,k0+3)-.5);r*=m;gg*=m;b*=m}   // variasi warna kulit alami
  const body=(1-lg)*(1-h);
  if(!none&&body>0)mix(li,.36*body*(1-ss(0,.3,au+.12*(gfVN(X/34,1,k0)-.5)-D*.35))*(1-.7*ss(M.x_tail*M.Xmax-160,M.x_tail*M.Xmax+200,X)));   // garis tengah punggung lebih terang
  if(body>0)mix(be,ss(1.22,1.62,T<0?0:T)*body*.9);
  if(h>0){mix(be,h*.75*ss(0,70,yy-(1.28*(xx-30)+395)+(gfVN(xx/30,yy/30,k0)-.5)*40));                         // dagu & rahang lebih pucat
   if(!none&&!st.solidEye){const t=clamp(((xx-245)*215+(yy-440)*120)/(215*215+120*120),0,1),q=Math.hypot(xx-245-t*215,yy-440-t*120);mix(p,h*.42*(1-ss(6,20,q+D*14)))}
   if(!none)mix(p,h*.3*ss(.58,.75,gfVN(xx/48,yy/34,k0+7)-D*.2)*(1-ss(330,470,yy-.2*xx)))}
  let d=body>0?pat(X,T,D)*(1-h)*(1-ss(0,.5,lg)):0;
  if(lg>.3&&legP){const v=(L.kk[i]+(gfVN(xx/40,yy/40,k0+9)-.5)*34)/92,f=Math.abs(v-Math.floor(v)-.5)*2;d=Math.max(d,legP*ss(.3,.7,lg)*ss(0,.35,.5-f-D*.6))}
  if(d>0){d=clamp(d*(1-.2*clamp(D*4,0,1)),0,1)*(1-.55*L.duri[i]);mix(p,d)}
  if(dr>0)mix(du,dr*.8);
  const ck=L.cakar[i]*lg;if(ck>.02)mix(A.claw,ck*.85);
  // cahaya: bagian gelap lebih hangat & pekat; kilau di puncak sisik
  const sh=clamp(S,.06,1.2),l=Math.log(sh),hl=spec*clamp(S-.93,0,.3)*(1-.3*d)+(lum<.35?18*clamp(D*4+.1,0,.6):0);
  r=r*Math.exp(l)+hl;gg=gg*Math.exp(l*1.14)+hl;b=b*Math.exp(l*1.24)+hl*.95;
  if(st.pink){const w=.16*(1-ss(.75,1,S));r+=(214-r)*w;gg+=(120-gg)*w;b+=(108-b)*w}
  const ho=L.hole[i];if(ho>.02){const C=A.holeC,q=.75+.35*ss(0,1,(yy-572)/40)*(xx>250?1:0);r+=(C[0]*q-r)*ho;gg+=(C[1]*q-gg)*ho;b+=(C[2]*q-b)*ho}
  o[k]=r;o[k+1]=gg;o[k+2]=b;o[k+3]=al}
 bfEye(o,L,A);return{img:out,L,A}}
function bfEye(o,L,A){const M=BF.M,E=BF.E,[x0,y0,x1,y1]=M.eye,s=L.s,d=E.d,sub=s<.6?3:2;
 const at=(x,y,c,row)=>{x=clamp(x,0,E.w-1.001);y=clamp(y,0,E.h-1.001);const i=x|0,j=y|0,u=x-i,v=y-j,q=row?E.h:0,f=(a,b)=>d[((b+q)*E.w+a)*4+c];return((f(i,j)*(1-u)+f(i+1,j)*u)*(1-v)+(f(i,j+1)*(1-u)+f(i+1,j+1)*u)*v)/255};
 for(let y=Math.floor(y0*s);y<=Math.ceil(y1*s)&&y<L.ph;y++)for(let x=Math.floor(x0*s);x<=Math.ceil(x1*s);x++){let ir=0,op=0,gl=0,pu=0;
  for(let a=0;a<sub;a++)for(let b=0;b<sub;b++){const X=(x+(a+.5)/sub)/s-x0-.5,Y=(y+(b+.5)/sub)/s-y0-.5;if(X<0||Y<0||X>E.w-1||Y>E.h-1)continue;ir+=at(X,Y,0);op+=at(X,Y,1);gl+=at(X,Y,2);pu+=at(X,Y,0,1)}
  const q=sub*sub;ir/=q;op/=q;gl/=q;pu/=q;if(op<.01)continue;const k=(y*L.pw+x)*4,so=A.st.solidEye,v=so?.8+ir*.6:clamp(ir/.3,.12,1.5),g2=Math.max(gl,clamp(1.2-Math.hypot((x/s-214)/5,(y/s-418)/3.4),0,1)*(so?.95:.75));
  for(let c=0;c<3;c++){let C=A.iris[c]*v;if(!so)C+=([10,8,8][c]-C)*pu*.97;C+=(250-C)*g2;o[k+c]+=(C-o[k+c])*op}}}
function drawBeardieFoto(cv,tr,seed,lb,o){o=o||{};const W=cv.width,H=cv.height,x=cv.getContext('2d');x.clearRect(0,0,W,H);
 const M=BF.M,fit=Math.min(W/(M.W*.99),H/(M.H*1.04)),pw=Math.round(M.W*fit),r=bfRender(pw,tr,seed,lb),c=document.createElement('canvas');c.width=r.L.pw;c.height=r.L.ph;c.getContext('2d').putImageData(r.img,0,0);
 const ox=Math.round((W-c.width)/2),oy=Math.round((H-c.height)/2);if(o.shadow!==false){const pb=c.width*.075;x.drawImage(BF.im.bayang,ox-pb,oy-pb,c.width+2*pb,c.height+2*pb);x.globalAlpha=1}x.drawImage(c,ox,oy);
 const s=r.L.s;cv._fx={k:'blink',eyes:[{x:ox+220*s,y:oy+427*s,r:20*s,ry:16*s}],c:`rgb(${lerp(r.A.head,[70,50,40],.25).map(v=>v*.92|0).join(',')})`}}
