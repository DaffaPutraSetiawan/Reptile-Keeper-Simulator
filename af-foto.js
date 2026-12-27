// ===== African fat-tailed gecko dari foto (berlapis) =====
// Sama caranya dengan gecko-foto.js: gambar dasar polos dipisah jadi kulit (terang + alfa), area (kaki, jari, lubang hidung), mata, bayangan,
// dan peta tubuh: t = 0..32 (moncong 0, tengkuk ±5, pangkal ekor 14, ujung ekor 32), u = -1..1 (tepi jauh, 0 = punggung, tepi dekat).
// Warna & pola dari gen (afLook di index.html); belang digambar kode memakai seed hewan. Memakai gfVN, gfH, ss01, petaPx (gecko-foto.js), lerp, clamp.
// Lapisan ada di assets/fattail/, dibuat scripts/af-lapisan.py (AF_META ikut dicetak skrip itu).
const AF_SRC={kulit:'assets/fattail/kulit.webp',area:'assets/fattail/area.webp',mata:'assets/fattail/mata.png',bayang:'assets/fattail/bayang.webp',peta:'assets/fattail/peta.webp'};
const AF_META={W:1592,H:764,q:4,w4:399,h4:192,eye:[137,391,245,487],pb:60};
if(typeof PETA_CEK!=='undefined')PETA_CEK['assets/fattail/peta.webp']=[3708,15654,4134,17247,7003,22182,8274,27083,12934,18056,24271,33844,28019,10112,31196,8463,31641,12231,36589,25220,39733,21075,43818,38672,45138,4760,51089,535,51276,19258,52822,15749,55609,13733,55906,3128,73146,6783,79684,5847,80718,8223,87871,7732,97228,28336,100347,46909,102860,25949,102886,14567,105645,36570,106817,48868,110487,20501,111775,39615,113176,57876,132975,60054,139417,60073,143404,60072,144685,60074,148771,56752,149002,60074,149207,5574,149483,60069,151518,59119];
// v101 (web): letak garis punggung dikoreksi per bagian tubuh, karena foto diambil dari atas samping: dekat tepi jauh, lalu satu lengkungan mulus lewat
// pinggul & ekor mengikuti penanda di foto asli (putusnya tanda putih di ekor). [t, geser u]
const AF_MID=[[0,0],[3,0.02],[4.7,0.05],[6,0.08],[8.0,0.082],[8.5,0.105],[9.0,0.142],[9.5,0.18],[10.0,0.213],[10.5,0.232],[11.0,0.234],[11.5,0.21],[12.0,0.165],[12.5,0.156],[13.0,0.128],[13.5,-0.022],[14.0,-0.173],[14.5,-0.165],[15.0,-0.155],[15.5,-0.188],[16.0,-0.221],[16.5,-0.216],[17.0,-0.207],[17.5,-0.234],[18.0,-0.27],[18.5,-0.262],[19.0,-0.249],[19.5,-0.266],[20.0,-0.286],[20.5,-0.285],[21.0,-0.276],[21.5,-0.257],[22.0,-0.229],[22.5,-0.204],[23.0,-0.167],[23.5,-0.12],[24.0,-0.07],[24.5,-0.023],[25.0,0.019],[25.5,0.035],[26.0,0.041],[26.5,0.049],[27.0,0.055],[27.5,0.05],[28.0,0.044],[28.5,0.055],[29.0,0.066],[29.5,0.055],[30.0,0.024],[30.5,-0.054],[31.0,-0.088],[33,-0.088]];
const afMid=(t,u)=>{let i=1;while(i<AF_MID.length-1&&t>AF_MID[i][0])i++;const[a,b]=AF_MID[i-1],[c,d]=AF_MID[i],m=b+(d-b)*clamp((t-a)/(c-a),0,1);return u<m?(u-m)/(1+m):(u-m)/(1-m)};
const AFF={ok:false,im:{},cache:new Map(),M:null};
function afLoad(src,meta){AFF.M=meta;return Promise.all(Object.entries(src).map(([k,u])=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>{AFF.im[k]=i;res()};i.onerror=()=>rej(new Error('lapisan '+k));i.src=u}))).then(()=>{
 const M=meta,px=(im,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);return x.getImageData(0,0,w,h).data};
 return petaPx(AFF.im.peta,src.peta,M.w4,M.h4*2,px).then(p=>{const n=M.w4*M.h4;AFF.T=new Float32Array(n);AFF.U=new Float32Array(n);
 for(let i=0;i<n;i++){const j=i+n;AFF.T[i]=(p[i*4]*256+p[i*4+1])/65535*32;AFF.U[i]=((p[j*4]*256+p[j*4+1])/65535-.5)*2.4}
 const ew=M.eye[2]-M.eye[0],eh=M.eye[3]-M.eye[1];AFF.E={w:ew,h:eh,d:px(AFF.im.mata,ew,eh)};AFF.px=px;AFF.ok=true})})}
function afLayers(pw){if(AFF.cache.has(pw))return AFF.cache.get(pw);const M=AFF.M,s=pw/M.W,ph=Math.round(M.H*s),n=pw*ph,F=()=>new Float32Array(n),k=AFF.px(AFF.im.kulit,pw,ph),a=AFF.px(AFF.im.area,pw,ph),L={s,pw,ph,S:F(),D:F(),al:new Uint8Array(n),leg:F(),toe:F(),hole:F(),T:F(),U:F()};
 for(let y=0,i=0;y<ph;y++){const fy=Math.min(M.h4-1.001,(y+.5)/s/M.q),y0=fy|0,wy=fy-y0;for(let x=0;x<pw;x++,i++){const q=i*4;L.al[i]=k[q+3];L.S[i]=k[q]/255*1.5;L.leg[i]=a[q]/255;L.toe[i]=a[q+1]/255;L.hole[i]=a[q+2]/255;
  const fx=Math.min(M.w4-1.001,(x+.5)/s/M.q),x0=fx|0,wx=fx-x0,j=y0*M.w4+x0,b=A=>(A[j]*(1-wx)+A[j+1]*wx)*(1-wy)+(A[j+M.w4]*(1-wx)+A[j+M.w4+1]*wx)*wy;L.T[i]=b(AFF.T);L.U[i]=afMid(L.T[i],b(AFF.U))}}
 // tekstur halus (S dikurangi rata-rata sekitarnya): tepi corak mengikuti sisik
 // (rata-ratanya hanya dari piksel hewan, supaya tepi siluet tidak ikut menyala)
 const r=Math.max(1,Math.round(7*s)),m=F(),v=F(),t=F(),c=F();for(let i=0;i<n;i++)if(L.al[i]>140){m[i]=1;v[i]=L.S[i]}
 const kot=(A,B)=>{for(let y=0;y<ph;y++){let q=0;const o=y*pw;for(let x=-r;x<=r;x++)q+=A[o+clamp(x,0,pw-1)];for(let x=0;x<pw;x++){B[o+x]=q;q+=A[o+Math.min(pw-1,x+r+1)]-A[o+Math.max(0,x-r)]}}
  for(let x=0;x<pw;x++){let q=0;for(let y=-r;y<=r;y++)q+=B[clamp(y,0,ph-1)*pw+x];for(let y=0;y<ph;y++){c[y]=q;q+=B[Math.min(ph-1,y+r+1)*pw+x]-B[Math.max(0,y-r)*pw+x]}for(let y=0;y<ph;y++)A[y*pw+x]=c[y]}};
 kot(v,t);kot(m,t);for(let i=0;i<n;i++)L.D[i]=L.al[i]>140&&m[i]>.5?L.S[i]-v[i]/m[i]:0;
 AFF.cache.set(pw,L);return L}
// pola: jarak bertanda dalam satuan t (positif = di dalam belang gelap). st.pat: band | stinger | sstinger | zulu | none ; st.stripe, st.jungle, st.wo ikut mengubah
const af_max=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k*.25};   // gabungan dengan sudut membulat
const AF_BANDS=[[6.75,8.55],[9.95,12.05],[14.0,15.95],[17.9,20.1],[22.1,24.2],[26.1,27.9],[29.6,31.2]];
function afPattern(A,seed){const st=A.st,k0=seed%997,H=(i,j)=>gfH(i,j,k0)-.5,B=AF_BANDS.map(([a,b],i)=>{const m=(a+b)/2+H(i,3)*(i<2?.36:.5),h=(b-a)/2*(1+H(i,5)*.26)*(st.pat==='zulu'?.62:1);return[m,h,i<2?1.05+.7*H(i,8):0]}),z=H(1,21),z2=H(2,22),z3=H(3,23),ZW=[[4.2,.13],[5.8,.12+.05*z],[6.8,.40+.1*z2],[7.6,.60+.14*z],[8.5,.42+.1*z3],[9.35,.17+.42*z2],[10.0,.50+.12*z],[10.7,.62+.12*z3],[11.8,.42],[13.0,.18],[13.9+.4*z,-.06]];
 return(t,u,D,lod)=>{const au=Math.abs(u),as=Math.sqrt(u*u+.012);if(st.pat==='none')return -9;
  const wobF=()=>{const w1=gfVN(u*2.2+9,t*.55,k0+1)-.5,w2=gfVN(u*6.5+3,t*1.9,k0+2)-.5,w3=gfVN(u*15,t*4.6,k0+3)-.5,wr=(t>14?.42:.50)*w1+.17*w2+.03*w3+D*(lod?.2:.3);return wr};let d=-9;
  if(st.pat==='sstinger'){const q=(.40+.16*(1-ss01((t-4.4)/2.6)))*(1-ss01((t-9.6)/4.9))-au;return t>14.4?-9:(Math.abs(q)<.3?q+wobF()*.13:q)*2.2}
  // Zulu (menurut 3 foto breeder): garis leher sempit, bercak bahu bersudut, lalu bercak belakang berbentuk mata tombak yang meruncing ke arah ekor
  if(st.pat==='zulu'&&t<14.4){let i=1;const q=t+.55*(as-.3)*ss01((t-6)/2);while(i<ZW.length-1&&q>ZW[i][0])i++;const[a,b]=ZW[i-1],[c,e]=ZW[i],w=b+(e-b)*ss01((q-a)/(c-a)),v=(w-au)*2.4;d=v;const wb=Math.abs(v)<.9?wobF()*.42:0;return v+wb}
  for(let i=0;i<B.length;i++){const[m,h,sl]=B[i],bd=i<2;if(st.pat==='zulu'&&bd)continue;let tc=m+(bd?.30*sl:0)-sl*as,hh=h;
   if(bd){hh*=1-.30*ss01((au-.35)/.5)}
   if(st.pat==='zulu'){tc=m+(.30-as)*1.1;hh*=.80+.3*(gfVN(t*.9,u*3,k0+7)-.2)}
   if(st.jungle){const q=(gfVN(u*1.7+i*3,t*.32,k0+11)-.5)*(bd?3.0:2.4);tc+=q;hh*=.55+1.0*gfVN(u*2.9+i*5,t*.7,k0+12)}
   const v=hh-Math.abs(t-tc);d=af_max(d,v,.10)}
  if(st.pat==='zulu'){const v=.24+.22*(gfVN(t*.8,2,k0+8)-.5)-au;d=af_max(d,v*2.6,.6)}
  if(st.pat==='stinger'&&t>B[0][0]-.3&&t<14.2){const e=B[1][0]+B[1][1]-.35,hw=t<e?.31+.07*(gfVN(t*.8,5,k0+9)-.5):.33*(1-(t-e)/(14.05-e));if(hw>0)d=af_max(d,(hw-au)*3.2,1.1)}
  const wob=st.jungle||st.wo||(d>-.8&&d<1.1)?wobF():0;d+=wob;
  if(st.jungle)d=Math.min(d,(.62-gfVN(u*3.1+20,t*.95,k0+13))*3.4+wob*.4);
  if(st.wo){const n=gfVN(u*2.6+31,t*.8,k0+14)*.65+gfVN(u*6+7,t*2.1,k0+15)*.35;d=Math.min(d,(.60-n-.34*ss01((au-.22)/.5))*3.6+wob*.55)}
  return d}}
function afRender(pw,tr,seed,lb){const L=afLayers(pw),A=afLook(tr,lb),st=A.st,P=afPattern(A,seed),n=L.pw*L.ph,out=new ImageData(L.pw,L.ph),o=out.data,k0=seed%983,ss=(a,b,x)=>ss01((x-a)/(b-a)),lod=L.s<.5,sf=lod?.10:.055;
 const g=A.g,p=A.p,ed=A.ed,be=A.belly,W=A.w,lum=(g[0]*.3+g[1]*.59+g[2]*.11)/255,spec=34+30*(1-lum),none=st.pat==='none',ssg=st.pat==='sstinger';
 for(let i=0,k=0;i<n;i++,k+=4){const al=L.al[i];if(al<3)continue;const x=(i%pw)/L.s,y=((i/pw)|0)/L.s,t=L.T[i],u=L.U[i],au=Math.abs(u),lg=L.leg[i],D=L.D[i],S=L.S[i],nl=1-lg;
  let r=g[0],gg=g[1],b=g[2];const mix=(C,w)=>{if(!w)return;r+=(C[0]-r)*w;gg+=(C[1]-gg)*w;b+=(C[2]-b)*w};
  if(A.back&&nl>0&&au<.95)mix(A.back,nl*(1-ss(.30,.86,au+.10*(gfVN(t*1.3,u*3,k0+4)-.5)))*(t>14?A.backT:1));   // punggung lebih pekat (Patternless)
  {const m=1+.10*(gfVN(t*1.6,u*4,k0)-.5)+.07*(gfVN(x/13,y/13,k0+3)-.5);r*=m;gg*=m;b*=m}
  if(A.tbase&&nl>0)mix(A.tbase,nl*.75*ss(12.0,13.6,t)*(1-ss(15.5,20,t)));                         // Starburst: oranye di pangkal ekor
  // kepala: tudung gelap dari moncong sampai tengkuk, dibatasi garis terang
  let hd=0,col=0;if(t<5.7&&nl>0){const jaw=.60+.10*ss(1.2,3.5,t)+.05*(gfVN(t*2.4,u*2,k0+5)-.5),e=4.72+.16*(gfVN(u*3+5,1,k0+6)-.5)-.22*au;hq=1-Math.pow(Math.pow(clamp(1-(jaw-u)/.62,0,3),3)+Math.pow(clamp(1-(e-t)/1.9,0,3),3),1/3);hd=nl*ss(-.05,.05,hq+D*.18)*ss(-.9,.1,t+.3);col=nl*Math.exp(-(((t-e-.24)/.17)**2))*(1-ss(.72,.9,u));
   mix(be,nl*ss(.50,.74,u+.05*(gfVN(t*3,4,k0)-.5))*.85*(1-ss(4.2,5.6,t)));if(!none||A.head){mix(A.head,hd*A.hw);if(st.pat==='zulu')mix(p,hd*.92*ss(3.75,4.25,t+.35*(gfVN(u*4+3,t*2,k0+26)-.5)+.10*(1-au)))}if(col>.004&&A.cw)mix(W,col*A.cw*(.55+.45*ss(.35,.6,gfVN(t*9,u*16,k0+7)+D*2)))}
  // perut & sisi bawah
  if(nl>0)mix(be,u<.7?0:nl*ss(.80,.99,u+.05*(gfVN(t*2,9,k0+8)-.5))*(t>14?.35:.92));
  if(lg>0){mix(A.leg,lg);mix(be,lg*L.toe[i]*.45);if(A.lm&&lg>.4)mix(p,lg*A.lm*ss(.50,.72,gfVN((x+.5*y)/40,(y-.4*x)/34,k0+9)*.6+gfVN((x-.6*y)/19,(y+.5*x)/17,k0+10)*.4+D*.8)*(1-L.toe[i]))}
  let wo=0;if(st.wo){wo=(.56+.40*ss(.15,.6,au))*(.75+.5*ss(.35,.65,gfVN(t*.9+5,u*2.3,k0+16)));wo=clamp(wo,0,1)*(1-.45*hd*(1-ss(.3,.7,gfVN(t*2+3,u*3,k0+17))));mix(st.woC,lg>.4?wo*.72:wo)}
  // belang
  if(!none&&nl>0&&t>(ssg?3.2:st.pat==='zulu'?4.5:5.0)){const d=P(t,u,D,lod)-lg*3;const sf1=ssg?.13:sf;let q=ss(-sf1,sf1,d)*nl*(ssg?ss(3.2,4.4,t):1)*(1-ss(.84,.97,u)*(t>14?.3:1));
   if(st.stripe){const sw=A.sw*(.42+.58*ss(4.2,6.4,t))*(1+.35*(gfVN(t*1.1,3,k0+20)-.5));q*=ss(-.02,.02,au-sw-.012)}
   if(q>0){const din=clamp(d/(t>14?.55:.7),0,1);let C=p;const inn=st.blush?lerp(p,g,.62*ss(.15,.75,din)):p;r+=(inn[0]-r)*q;gg+=(inn[1]-gg)*q;b+=(inn[2]-b)*q;mix(ed,q*(1-ss(.0,.30,d))*A.edw);if(t<14)mix(g,q*.34*ss(.03,.13,D)*ss(.10,.55,u));
    if(st.granite)mix(A.gr,q*.62*ss(.52,.68,gfVN(t*(t>14?4.5:7),u*13,k0+21)*.65+gfVN(t*(t>14?9:14),u*26,k0+22)*.35+D*1.3))}
   // titik putih di sepanjang tepi belang (khas AFT) & bercak putih ekor
   if(A.wd){const zu=st.pat==='zulu'&&t<14.4,ex=Math.exp(-(((d+(zu?.17:.11))/(zu?.14:.09))**2)),e=ex<.01?0:ex*ss(zu?.22:.42,zu?.50:.66,gfVN(t*4.2,u*9,k0+23)+D*1.0);mix(W,e*A.wd*nl*(1-ss(.8,.95,u))*(t>14?1:.85))}
   if(A.wt&&t>16)mix(W,A.wt*nl*(1-q)*ss(.50,.66,gfVN(t*1.7,u*2.4,k0+24)*.7+gfVN(t*4,u*7,k0+25)*.3+D*1.2)*ss(16,19,t))}
  else if(A.wt&&t>16&&nl>0)mix(W,A.wt*.6*nl*ss(.54,.70,gfVN(t*1.2,u*2.4,k0+24)*.7+gfVN(t*4,u*7,k0+25)*.3+D*1.2)*ss(16,19,t));
  if(st.stripe&&t>.35&&nl>0){const sw=A.sw*(1+.35*(gfVN(t*1.1,3,k0+20)-.5))*(.42+.58*ss(4.2,6.4,t)),q=(1-ss(sw-.022,sw+.022,au+D*.10))*nl;mix(A.sc,q*(t<5.6?.42*ss(.35,1.4,t)+.52*ss(4.0,5.6,t):t>14?.94-.40*ss(14,19,t):.94));if(none||st.pat==='sstinger'){}}
  if(st.wo&&nl>0&&al>200){const c=t<5?20:25,ci=Math.floor(x/c),cj=Math.floor(y/c);let m=0;for(let a=-1;a<=1;a++)for(let q=-1;q<=1;q++){const I=ci+a,J=cj+q,h=gfH(I,J,k0+31);if(h>(t<5?.34:.30))continue;const R=2.2+4.2*gfH(I,J,k0+32)**2,dx=x-(I+.2+.6*gfH(I,J,k0+33))*c,dy=y-(J+.2+.6*gfH(I,J,k0+34))*c,e=ss(-.8,1.2,R*(1+D*1.5)-Math.hypot(dx,dy*(.8+.4*h/.3)));if(e>m)m=e}mix(p,m*.72*(1-ss(.60,.82,u)))}   // bintik gelap jarang
  if(st.wo&&hd>0)mix(p,hd*.55*ss(.52,.74,gfVN(t*1.2+3,u*2.2,k0+18)*.75+gfVN(t*3.4,u*6,k0+19)*.25+D*.4));
  // cahaya: bagian gelap lebih hangat & pekat, kilau kecil di puncak sisik
  const bd=nl*ss(4.8,6.2,t)*(t>14?.45:1),sh=clamp(S+D*(.25+1.05*bd+.35*lg),.05,1.25),l=Math.log(sh),hl=spec*clamp(S-.98,0,.25)+(lum<.45?16*clamp(D*4+.1,0,.6):0)+bd*170*clamp(D-.015,0,.14);r=r*Math.exp(l*1.05)+hl;gg=gg*Math.exp(l*1.2)+hl;b=b*Math.exp(l*1.3)+hl*.95;
  const ho=L.hole[i];if(ho>.02){const C=A.hole;r+=(C[0]-r)*ho;gg+=(C[1]-gg)*ho;b+=(C[2]-b)*ho}
  o[k]=r;o[k+1]=gg;o[k+2]=b;o[k+3]=al}
 afEye(o,L,A);return{img:out,L,A}}
function afEye(o,L,A){const M=AFF.M,E=AFF.E,[x0,y0,x1,y1]=M.eye,s=L.s,d=E.d,sub=s<.6?3:2,at=(x,y,c)=>{x=clamp(x,0,E.w-1.001);y=clamp(y,0,E.h-1.001);const i=x|0,j=y|0,u=x-i,v=y-j,f=(a,b)=>d[(b*E.w+a)*4+c];return((f(i,j)*(1-u)+f(i+1,j)*u)*(1-v)+(f(i,j+1)*(1-u)+f(i+1,j+1)*u)*v)/255};
 for(let y=Math.floor(y0*s);y<=Math.ceil(y1*s)&&y<L.ph;y++)for(let x=Math.floor(x0*s);x<=Math.ceil(x1*s);x++){let v=0,c=0,op=0;for(let a=0;a<sub;a++)for(let b=0;b<sub;b++){const X=(x+(a+.5)/sub)/s-x0-.5,Y=(y+(b+.5)/sub)/s-y0-.5;if(X<0||Y<0||X>E.w-1||Y>E.h-1)continue;v+=at(X,Y,0);c+=at(X,Y,1);op+=at(X,Y,2)}
  const q=sub*sub;v/=q;c/=q;op/=q;if(c<.01)continue;const k=(y*L.pw+x)*4,w=clamp((v-.22)*1.45,0,1.12);   // kelopak
  // tepi kelopak (terang di foto) berwarna krem; sisi atas kelopak mengikuti warna kulit kepala, hanya sedikit lebih gelap (dulu tampak hitam)
  const rim=clamp((v-.47)/.13,0,1),sh=clamp(.70+(v-.30)*1.1,.62,.96),lid=A.lid.map((z,i)=>z*w**(1+.12*i)*rim+o[k+i]*sh*(1-rim)),gl=clamp((v-.13)/.22,0,1),ey=A.eye.map((z,i)=>z*(.55+1.7*v)+gl*26);
  for(let i=0;i<3;i++){const C=lid[i]+(ey[i]-lid[i])*op;o[k+i]+=(C-o[k+i])*clamp(c*1.15,0,1)}}}
function drawFatFoto(cv,tr,seed,lb,o){o=o||{};const W=cv.width,H=cv.height,x=cv.getContext('2d');x.clearRect(0,0,W,H);
 const M=AFF.M,fit=Math.min(W/M.W*.97,H/M.H*.93),tw=M.W*fit,pw=Math.min(M.W,Math.round(tw*(tw<560?1.5:1.1))),r=afRender(pw,tr,seed,lb),c=document.createElement('canvas');c.width=r.L.pw;c.height=r.L.ph;c.getContext('2d').putImageData(r.img,0,0);
 const w=tw,h=M.H*fit,ox=(W-w)/2,oy=(H-h)/2;x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';if(o.shadow!==false)x.drawImage(AFF.im.bayang,ox-M.pb*fit,oy-M.pb*fit,w+2*M.pb*fit,h+2*M.pb*fit);x.drawImage(c,ox,oy,w,h);
 cv._fx={k:'blink',eyes:[{x:ox+194*fit,y:oy+443*fit,r:40*fit,ry:27*fit}],c:`rgb(${r.A.lid.map(v=>v*.9|0).join(',')})`}}
