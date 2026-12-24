// ===== Ball python dari foto (berlapis) =====
// Foto dasar polos dipisah jadi kulit (bayangan + sisik), area kepala, halaman peta, dan peta badan (a = sisik ke- dari leher, b = baris sisik melintang).
// Dua halaman peta dipakai supaya lilitan yang bertumpuk tidak tercampur di garis pertemuannya.
// Warna & aturan gen tetap dari appearance(); pola digambar kode mengikuti lilitan badan dan sisiknya.
// Memakai appearance, noise, hash3, lerp, clamp dari index.html dan gfVN, gfH, ss01 dari gecko-foto.js.
// Lapisan ada di assets/ball/, dibuat oleh scripts/ball-lapisan.py (PF_META ikut dicetak skrip itu).
const PF_SRC={kulit:'assets/ball/kulit.webp',area:'assets/ball/area.webp',hal:'assets/ball/hal.png',peta:'assets/ball/peta.webp',bayang:'assets/ball/bayang.webp'};
const PF_META={"W": 1600, "H": 1373, "q": 5, "w4": 320, "h4": 274, "Amax": 370.957, "ROW": 30.0, "Vmax": 19.924, "k": 1.61943};
const hyp=(a,b)=>Math.sqrt(a*a+b*b);
const PF={ok:false,im:{},cache:new Map(),M:null};
function pfLoad(src,meta){PF.M=meta;return Promise.all(Object.entries(src).map(([k,u])=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>{PF.im[k]=i;res()};i.onerror=()=>rej(new Error('lapisan '+k));i.src=u}))).then(()=>{
 const M=meta,px=(im,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);return x.getImageData(0,0,w,h).data};
 return (typeof petaPx==='function'?petaPx(PF.im.peta,src.peta,M.w4,M.h4*4,px):Promise.resolve(px(PF.im.peta,M.w4,M.h4*4))).then(p=>{const n=M.w4*M.h4,rd=(pg,lo,hi)=>{const o=new Float32Array(n);for(let i=0;i<n;i++){const j=(i+n*pg)*4;o[i]=lo+(p[j]*256+p[j+1])/65535*(hi-lo)}return o};
 PF.pa=[rd(0,-1,M.Amax),rd(2,-1,M.Amax)];PF.pb=[rd(1,-1,M.ROW+1),rd(3,-1,M.ROW+1)];PF.px=px;PF.ok=true})})}
function pfLayers(pw){if(PF.cache.has(pw))return PF.cache.get(pw);const M=PF.M,s=pw/M.W,ph=Math.round(M.H*s),n=pw*ph,F=()=>new Float32Array(n);
 const k=PF.px(PF.im.kulit,pw,ph),a=PF.px(PF.im.area,pw,ph),h=PF.px(PF.im.hal,pw,ph),L={s,pw,ph,S:F(),al:new Uint8Array(n),head:F(),st:F(),bib:F(),a:F(),b:F(),ia:F(),ib:F(),e:F()};
 for(let y=0,i=0;y<ph;y++){const fy=clamp((y+.5)/s/M.q-.5,0,M.h4-1.001),y0=fy|0,wy=fy-y0;for(let x=0;x<pw;x++,i++){const q=i*4;L.al[i]=k[q+3];L.S[i]=k[q]/255*1.15;L.head[i]=a[q]/255;L.st[i]=a[q+1]/255;L.bib[i]=a[q+2]/255;
  const fx=clamp((x+.5)/s/M.q-.5,0,M.w4-1.001),x0=fx|0,wx=fx-x0,j=y0*M.w4+x0,pg=h[q]>127?0:1,A=PF.pa[pg],B=PF.pb[pg],bl=A=>(A[j]*(1-wx)+A[j+1]*wx)*(1-wy)+(A[j+M.w4]*(1-wx)+A[j+M.w4+1]*wx)*wy;
  const a_=L.a[i]=bl(A),b_=L.b[i]=bl(B),m0=Math.round(b_/2)*2,i0=Math.round(a_),m1=Math.round((b_-1)/2)*2+1,i1=Math.round(a_-.5)+.5,e0=Math.pow(Math.abs(a_-i0)*2,1.18)+Math.pow(Math.abs(b_-m0),1.18),e1=Math.pow(Math.abs(a_-i1)*2,1.18)+Math.pow(Math.abs(b_-m1),1.18);L.ia[i]=e0<e1?i0:i1;L.ib[i]=e0<e1?m0:m1;L.e[i]=Math.min(e0,e1)}}
 if(PF.cache.size>5)PF.cache.delete(PF.cache.keys().next().value);PF.cache.set(pw,L);return L}
// medan pola: X = panjang badan dalam satuan lebar badan, T = -1..1 melintang (0 = punggung). Hasil di P.*
function pfPattern(A,seed){const st=A.st,k0=seed%991,ph=hash3(3,7,seed),Xm=PF.M.Vmax,ss=(a,b,x)=>ss01((x-a)/(b-a)),H=(i,j)=>gfH(i,j,k0),P={d:0,rim:0,wh:0,sp:0,eye:0};
 const per=.80+.10*hash3(5,2,seed),rd=st.reduce;
 return(X,T,fine)=>{const au=Math.abs(T),sd=T<0?0:1;P.d=P.rim=P.wh=P.sp=P.eye=0;
  const w1=gfVN(X*1.5,T*1.6+9,k0+1)-.5,w2=gfVN(X*5,T*4+3,k0+2)-.5,wob=w1*.34+w2*.12;let li;
  if(st.clown){const hw=.17+.20*(gfVN(X*1.25,2,k0+5)-.35)+.05*w2,sid=ss(.78,.95,gfVN(X*1.7,sd*7+3,k0+6))*(1-Math.abs(au-.6)/.2);   // Clown: garis punggung gelap, sisi hampir bersih
   li=Math.min(au-hw,.22-sid*.5+w2*.1);P.rim=1-ss(.02,.10,Math.abs(li-.03))}
  else if(st.spider||st.pin){const c=.05*(gfVN(X*1.9,4,k0+5)-.5);let q=9;   // jaring tipis Spider / garis tipis Pinstripe
   if(st.pin){const a=.15+.09*(gfVN(X*1.4,sd*9+1,k0+7)-.5);q=Math.min(q,Math.abs(au-a)-.026);
    const n=X/.95+sd*.5,k=Math.round(n),hk=H(k,40+sd);if(hk>.35){const cx=(k-sd*.5)*.95+(hk-.5)*.5+.28*Math.sin(au*5+hk*9);q=Math.min(q,hyp((X-cx)*.95,Math.max(0,a-au,au-(.35+.4*H(k,44+sd))))-.016)}}
   if(st.spider){if(!st.pin)q=Math.min(q,Math.abs(T-c)-(.048+.05*ss(.5,.9,gfVN(X*2.6,8,k0+8))));
    const pp=st.pin?.8:.46,n=X/pp+sd*.5,k=Math.round(n),hk=H(k,50+sd);if(hk>(st.pin?.45:.14)){const cx=(k-sd*.5)*pp+(H(k,52+sd)-.5)*.26+(H(k,54+sd)-.5)*.5*au+.07*Math.sin(au*9+hk*20),end=.42+.42*H(k,56+sd);q=Math.min(q,hyp((X-cx)*.95,Math.max(0,au-end)*.8)-(.021+.018*(1-au)))}
    P.wh=ss(.60,.86,au+w1*.2)*.62}
   li=q*2.2+w2*.03;P.rim=0}
  else{const so=X/per+ph+sd*.47+.22*(gfVN(X*.55,sd*5,k0+11)-.5),k=Math.round(so),d=so-k,hk=H(k,10+sd),h2=H(k,20+sd);let ac=0,f1=-9;   // bercak samping "alien head"
   for(const q of d<0?[0,-1]:[0,1]){const K=k+q,D=d-q,hq=H(K,10+sd),hh2=H(K,20+sd);let A=(au-.60-.05*(hq-.5))/.37;if(hq>.78&&A<0)A/=1.75;const al=Math.abs(D/((.345+.075*hh2)*(1-.30*A))),aa=Math.abs(A),f=(1-.765*Math.sqrt(al*al+aa*aa)-.235*(al>aa?al:aa))*.36;if(!q)ac=A;if(f>f1)f1=f}
   const s2=X/per+ph+.24+.16*(gfVN(X*.8,7,k0+12)-.5),k2=Math.round(s2);let f2=-9;
   for(const K of s2<k2?[k2,k2-1]:[k2,k2+1])if(H(K,30)>.24){const ln=.22+.20*H(K,31),f=(1-hyp(Math.max(0,Math.abs(s2-K)-ln*.45)/(ln*.55),(T-(H(K,32)-.5)*.16)/(.17+.07*H(K,33))))*.2;if(f>f2)f2=f}
   const nk=Math.max(1-X/3.2,(X-Xm+3)/4),f3=nk>0?(.15+.05*w1-Math.abs(T))*1.1-(1-ss(0,.3,nk))*.4:-9;   // garis punggung terang di leher & ekor
   li=Math.max(f1,f2,f3)+rd*.50+wob*.24;
   if(rd<.34&&hk>(st.hollow?9:st.fire?.72:.30)&&!st.leo){const e=.23-hyp((d+.08*(h2-.5))*per*1.0/.80,(ac-.05)*.34)-.085+w2*.05;P.eye=ss(-.012,.025,e*(1-rd*1.5)-.02);if(H(k,24+sd)>.62)P.eye=Math.max(P.eye,ss(-.01,.02,.055-hyp((d-.2)*per,(ac-.42)*.34)))}
   if(st.leo){const b=gfVN(X*6.5,T*5.5+2,k0+14)-.5,b2=gfVN(X*12,T*10+5,k0+15)-.5;li=li*.62+b*.46+b2*.30+.02}
   if(st.keyhole){const kh=ss(.02,.06,-.10-li)*ss(.25,.4,au)*ss(.5,.62,gfVN(X*2.4,T*2.5,k0+16));P.wh=Math.max(P.wh,kh*.0);P.kh=kh}
   P.rim=ss(-.005,.02,li)*(1-ss(.035,.10,li))*(1-ss(.0,.6,rd*1.2))}
  const e=fine*.55+.018;P.d=1-ss(-e,e,li);P.li=li;
  return P}}
function pfRender(pw,tr,seed,lb){const L=pfLayers(pw),M=PF.M,A=appearance(tr,lb),st=A.st,pat=pfPattern(A,seed),n=L.pw*L.ph,out=new ImageData(L.pw,L.ph),o=out.data,k0=seed%983,ss=(a,b,x)=>ss01((x-a)/(b-a)),s=L.s,Xm=M.Vmax,LB=1.62/M.ROW;
 const g=A.g,p=A.p,be=A.belly,lumC=c=>(c[0]*.3+c[1]*.59+c[2]*.11)/255,lg=lumC(g),sol=st.solid,W=[255,250,240],snap=clamp((s*16-2.2)/4,0,1)*(st.spider||st.pin?.22:st.leo?.45:.5),fine=clamp(.030/Math.max(.2,s),.0,.12)*.5;
 const gr=lerp(g,lerp(g,[150,122,98],.5),sol>.9?0:(st.ghost||st.spider||lg>.82)?.25:.75),rimC=st.outline||lerp(g,W,.55),dc=lerp(p,g,sol),dm=lerp(dc,[104,62,40],lumC(dc)<.22&&!st.ghost?.22:0),top=st.spider?lerp(dc,g,.62):st.clown?lerp(dc,g,.35):lerp(dc,g,.10),grey=tr.includes('axanthic');
 const gl=grey?lerp(g,[150,150,156],.5):gr,dml=grey?dc:dm;
 for(let i=0,k=0;i<n;i++,k+=4){const al=L.al[i];if(al<3)continue;const xx=(i%pw)/s,yy=((i/pw)|0)/s,S=L.S[i],h=L.head[i];let a=L.a[i],b=L.b[i],idn=.5,sid=1;
  const ia=L.ia[i],ib=L.ib[i],ed=L.e[i];idn=gfH(ia*2,ib,k0+60);if(st.speckle)sid=gfH(ia*2,ib,k0+31);a+=(ia-a)*snap;b+=(ib-b)*snap;
  const X=a*LB,T=clamp((b/M.ROW-.5)*2,-1,1),au=Math.abs(T),t=X/Xm;let r=g[0],gg=g[1],bb=g[2];const mix=(C,w)=>{r+=(C[0]-r)*w;gg+=(C[1]-gg)*w;bb+=(C[2]-bb)*w};
  let d=0;
  if(h<.99){const Q=pat(X,T,fine);d=Q.d;
   mix(gl,ss(.35,.8,au+.2*(gfVN(X*1.3,T*2,k0+21)-.5))*.62);                         // sisi badan lebih cokelat-abu daripada punggung
   if(Q.eye&&!sol)mix(dc,Q.eye*(st.ghost?.8:.9)*(1-st.reduce*1.2));
   if(Q.rim)mix(rimC,Q.rim*(st.outline?.8:.42)*(1-Q.eye)*(1-sol)*ss(.15,.4,au+.15));
   if(Q.wh)mix(W,Q.wh);
   const fl=st.flame?ss(.60,.98,au+.45*(gfVN(X*3.2,T>0?3:8,k0+23)-.5)):ss(.80,1.02,au);mix(be,fl*(st.flame?.72:.5)*(1-.35*d));
   if(st.blush)mix([246,230,198],.34*(1-ss(0,.26,t)));
   if(d>0){let f=st.fade?.35+.4*t:0;const v=gfVN(X*2.2,T*2,k0+25);const C0=dml,q=ss(.5,.95,v)*.7;let R=dc[0]+(C0[0]-dc[0])*q,G=dc[1]+(C0[1]-dc[1])*q,B=dc[2]+(C0[2]-dc[2])*q;if(Q.kh){R+=(228-R)*Q.kh*.5;G+=(206-G)*Q.kh*.5;B+=(170-B)*Q.kh*.5}
    const w=d*(1-f);r+=(R-r)*w;gg+=(G-gg)*w;bb+=(B-bb)*w}
   if(st.tailStripe)mix(st.tailStripe,.72*(1-.85*d)*(1-ss(.10,.24,au+.1*(gfVN(X*2,1,k0+26)-.5)))*ss(.42,.7,t));
   if(st.blot)mix(st.blot,.75*ss(.66,.80,gfVN(X*1.1,T*1.2+4,k0+27)+.14*(gfVN(X*6,T*5,k0+28)-.5))*(1-ss(.3,.85,au)));
   if(st.dorsal)mix(st.dorsal,.8*(1-ss(.07,.2,au+.1*(gfVN(X*3,1,k0+29)-.5))));
   if(st.speckle){const c=ss(.45,.8,gfVN(X*1.1,T*1.3,k0+30));if(sid<.008+.05*c&&ed<.62)mix(st.speckle,.8)}
   if(st.pied){const wm=.5+(noiseP(st,seed)(t*4.2+20)-.45)*1.5+.14*au-ss(.17,.10,t)*1-(t>.93?.15:0)+.13*(gfVN(X*2.4,T*2.4,k0+32)-.5);const w=ss(.50,.535,wm);if(w>0){mix([251,249,244],w);d*=1-w}}
   const m=1+(idn-.5)*.06+.14*(gfVN(X*1.2,T*1.5,k0+33)-.5);r*=m;gg*=m;bb*=m}
  if(h>0){let R=top[0],G=top[1],B=top[2];const mx=(C,w)=>{R+=(C[0]-R)*w;G+=(C[1]-G)*w;B+=(C[2]-B)*w},v=gfVN(xx/34,yy/34,k0+40)-.5,v2=gfVN(xx/9,yy/9,k0+41)-.5;
   const ml=1+.22*v+.14*v2;R*=ml;G*=ml;B*=ml;if(st.clown||st.spider)mx(dc,.7*ss(.52,.66,gfVN(xx/60+5,yy/44,k0+42)));
   mx(lerp(g,W,.12),L.st[i]*.95);mx(lerp(be,g,.10),L.bib[i]*.96);if(st.blush)mx([246,230,198],.3);if(st.speckle&&gfH(Math.floor(xx/7),Math.floor(yy/7),k0+43)<.03)mx(st.speckle,.6);
   r+=(R-r)*h;gg+=(G-gg)*h;bb+=(B-bb)*h;d=Math.max(d*(1-h),h*(1-L.st[i])*(1-L.bib[i]))}
  // cahaya: bayangan lebih hangat; sisik gelap diberi kilau supaya tidak jadi hitam rata
  const C=(r*.3+gg*.59+bb*.11)/255,sh=clamp(S,.05,1.15),l=Math.log(sh),dk=1-ss(.1,.5,C),hl=(12-2*dk)*clamp((S-.80)/.22,0,1)+dk*130*clamp(S-.965,0,.2),e2=1.10,e3=grey?1.06:1.18;
  o[k]=r*Math.exp(l)+hl;o[k+1]=gg*Math.exp(l*e2)+hl;o[k+2]=bb*Math.exp(l*e3)+hl;o[k+3]=al}
 pfEye(o,L,A,tr);return{img:out,L,A}}
function noiseP(st,seed){return st._n||(st._n=noise(seed+2))}
// mata: cincin gelap, iris, pupil tegak, kilau
function pfEye(o,L,A,tr){const K=PF.M.k,s=L.s,cx=111*K,cy=556.5*K,ca=Math.cos(-.38),sa=Math.sin(-.38),R=11.5*K,eye=A.eye,red=tr.includes('superfire'),lt=(eye[0]+eye[1]+eye[2])/3>60;
 const cl=(d,w)=>clamp(.5-d/w,0,1),aa=Math.max(.9,1/s);
 for(let y=Math.floor((cy-R)*s);y<=(cy+R)*s;y++)for(let x=Math.floor((cx-R)*s);x<=(cx+R)*s;x++){const q=(y*L.pw+x)*4;if(x<0||y<0||x>=L.pw||y>=L.ph||!o[q+3])continue;
  const X=((x+.5)/s-cx)/K,Y=((y+.5)/s-cy)/K,u=X*ca+Y*sa,v=-X*sa+Y*ca,r1=(hyp(u/7.1,v/6.1)-1)*6.5*K,r2=(hyp(u/5.9,v/5)-1)*5.4*K,pu=(hyp(u/1.35,v/3.9)-1)*1.5*K,gl=(hyp((X+1.6)/1.55,(Y+2.1)/1.2)-1)*1.3*K;
  const put=(C,w)=>{for(let c=0;c<3;c++)o[q+c]+=(C[c]-o[q+c])*w};
  put(lt?lerp(eye,[60,40,36],.72):[22,17,15],cl(r1,aa*2.2)*.82);const f=1.18-.5*clamp((hyp(u/5.9,v/5)-.2),0,1)+.1*Y/5;put(eye.map(c=>c*f),cl(r2,aa*1.2));
  put(red?[150,24,28]:lt?lerp(eye,[20,6,10],.78):[7,5,5],cl(pu,aa*1.3)*.94);put([255,255,255],cl(gl,aa)*.92)}}
function drawSnakeFoto(cv,tr,seed,lb,o){o=o||{};const W=cv.width,H=cv.height,x=cv.getContext('2d');x.clearRect(0,0,W,H);
 // ular melingkar lebih tinggi daripada kartu: pas-kan badannya (bukan tepi lapisan) ke kartu, lalu taruh di tengah
 const M=PF.M,B=[32,32,956,822].map(v=>v*M.k),fit=Math.min(W/(B[2]-B[0])*.97,H/(B[3]-B[1])*.93),pw=Math.round(M.W*fit),r=pfRender(pw,tr,seed,lb),c=document.createElement('canvas');c.width=r.L.pw;c.height=r.L.ph;c.getContext('2d').putImageData(r.img,0,0);
 const s=r.L.s,ox=Math.round(W/2-(B[0]+B[2])/2*s),oy=Math.round(H/2-(B[1]+B[3])/2*s);if(o.shadow!==false){const q=c.width/M.W,pb=120*q;x.drawImage(PF.im.bayang,ox-pb,oy-pb,c.width+2*pb,M.H*q+2*pb);x.globalAlpha=1}x.drawImage(c,ox,oy);
 cv._fx={k:'tongue',x:ox+36*M.k*s,y:oy+584*M.k*s,a:2.62,len:46*M.k*s,w:Math.max(1.4,3.2*M.k*s)}}
