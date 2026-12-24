// ===== Leopard gecko dari foto (berlapis) =====
// Foto dasar dipisah jadi: kulit (bayangan + tekstur), area (kepala, kaki, lubang telinga/hidung), mata, bayangan lantai,
// dan peta tubuh (X = posisi kepala→ujung ekor, θ = sudut dari punggung ke perut). Warna dari gen (leoLook), bintik/belang
// digambar kode di "kulit yang dibentangkan" (X,θ) memakai seed hewan, lalu dibungkus ke tubuh lewat peta.
// Memakai fungsi game di index.html: leoLook, noise, hash3, rngSeed, lerp, clamp. Dipanggil dari thumb() lewat drawGeckoFoto.
// Lapisan ada di assets/gecko/, dibuat dari foto oleh scripts/gecko-lapisan.py (GF_META ikut dicetak skrip itu).
const GF_SRC={kulit:'assets/gecko/kulit.webp',area:'assets/gecko/area.webp',mata:'assets/gecko/mata.png',peta:'assets/gecko/peta.webp',bayang:'assets/gecko/bayang.webp'};
const GF_META={"W":1750,"H":1060,"q":4,"w4":438,"h4":266,"Xmax":2204.9,"R":[143.6,140.2,137.5,135.8,135.9,138.2,142.4,147.5,152.2,155.9,158.6,160.9,163.3,166.2,169.4,172.6,175.1,176.1,175.5,173.2,169.3,164.2,158.0,151.2,144.2,137.3,131.1,126.2,123.0,121.5,122.0,125.0,131.0,139.5,149.3,157.9,163.0,163.5,160.5,155.4,149.1,141.6,133.1,124.2,115.2,106.4,98.0,90.3,83.3,76.9,70.7,64.8,59.0,53.5,48.3,43.3,38.7,34.3,30.0,26.0,22.1,18.3,14.6,11.1],"eye":[192,104,320,206],"x_neck":0.042617170864007466,"x_tail":0.5067423185345616,"x_base":0.4339105113558551};
const GF={ok:false,im:{},cache:new Map(),M:null};
// v95 (web): peta sisik berisi angka (16 bit di kanal R & G), jadi rusak kalau browser hemat data (Opera Mini, dll.) mengompres ulang gambarnya.
// Hasil bacanya dicocokkan dengan titik contoh; kalau rusak, salinan yang tidak dikenali sebagai gambar (peta.bin) diunduh. Kalau itu juga
// gagal, promise ditolak dan fotoSp memakai gambar lama (bukan foto) yang tetap bersih. Berkas & titik contoh dibuat scripts/peta-bin.py.
const PETA_CEK={"assets/ball/peta.webp":[7315,46736,8147,43424,13915,43416,16503,44392,25861,56560,50746,25496,59928,5816,67657,27664,68635,28088,78891,29504,85261,29144,93836,2784,96627,61568,108708,26176,109094,45536,112201,47840,117730,34688,118321,26592,153591,62496,167172,62624,169442,58528,183960,59672,202784,38936,215356,56560,215417,16808,221150,16536,223542,36760,231177,10992,233818,34280,236603,9520,281164,61888,295629,8800,304631,62816,307527,3040,316779,62304,317301,2912,317762,2656,318378,62304,322745,2912,340024,3104],"assets/gecko/peta.webp":[5021,11046,11071,811,17209,1758,32207,14962,41351,8809,48369,10104,52425,25326,57701,29368,66702,5997,66877,29173,68693,34381,71981,8115,72253,33803,89319,35975,95641,59296,96667,44362,113656,55153,119877,22917,123695,26055,127298,23642,128587,24536,129993,20906,157583,26124,163035,64150,167250,16464,167990,57036,170030,64150,178002,62524,185707,14368,187170,62752,187284,60093,189386,62502,192814,47829,195057,47822,195513,47822,200296,47822,220357,47822,224251,12507,226253,11297,230741,11400],"assets/corn/peta.webp":[7115,9072,16733,9080,26001,10880,48393,14456,62906,13784,74137,61856,80823,5056,89533,61792,104437,61632,107873,61056,113360,62176,113934,44576,162865,7384,165068,6024,198501,58688,210629,61024,218922,60640,226685,30528,229458,61824,289479,28792,300751,17856,309424,58696,310983,44696,315076,16096,331454,61984,351315,48352,355812,20384,363185,3296,368093,3424,369093,61824,379670,11360,421400,19872,429162,27632,433164,24024,442237,23448,455431,25952,462203,19888,468283,4800,469105,61760,503243,4448],"assets/bearded/peta.webp":[5486,63617,12310,65447,19195,65447,34361,36625,43215,27742,49905,1953,53767,30125,58814,2882,67062,21301,67289,810,68957,6001,71878,16114,72199,6490,96717,29450,97758,12276,114102,22180,119676,17022,123750,40249,127286,28292,128501,28292,129832,15745,156282,15775,161925,16840,166287,21924,167046,23652,169119,22072,177205,30021,184860,37436,186327,64913,186434,42811,188514,39200,191964,52635,194307,54660,194777,52946,199847,46252,220649,54889,224632,58729,226673,58262,231292,62051,237802,61484]};
function petaPx(im,src,w,h,px){const C=PETA_CEK[src],ok=p=>{let bad=0;for(let i=0;i<C.length;i+=2){const q=C[i]*4;if(Math.abs(p[q]-(C[i+1]>>8))>2||Math.abs(p[q+1]-(C[i+1]&255))>2)bad++}return bad<=2};
 const p=px(im,w,h);if(ok(p))return Promise.resolve(p);
 return fetch(src.replace('.webp','.bin')).then(r=>{if(!r.ok)throw new Error('peta '+r.status);return r.arrayBuffer()}).then(b=>new Promise((res,rej)=>{
  const u=URL.createObjectURL(new Blob([b.slice(4)],{type:'image/webp'})),i=new Image();i.onload=()=>{const q=px(i,w,h);URL.revokeObjectURL(u);ok(q)?res(q):rej(new Error('peta rusak'))};i.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('peta'))};i.src=u}))}
function gfLoad(src,meta){GF.M=meta;return Promise.all(Object.entries(src).map(([k,u])=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>{GF.im[k]=i;res()};i.onerror=()=>rej(new Error('lapisan '+k));i.src=u}))).then(()=>{
 const M=GF.M,px=(im,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);return x.getImageData(0,0,w,h).data};
 return petaPx(GF.im.peta,src.peta,M.w4,M.h4*2,px).then(p=>{const n=M.w4*M.h4;GF.X=new Float32Array(n);GF.T=new Float32Array(n);
 for(let i=0;i<n;i++){GF.X[i]=(p[i*4]*256+p[i*4+1])/65535*M.Xmax;const j=i+n;GF.T[i]=((p[j*4]*256+p[j*4+1])/65535-.5)*5}
 const ew=M.eye[2]-M.eye[0],eh=M.eye[3]-M.eye[1];GF.E={w:ew,h:eh,d:px(GF.im.mata,ew,eh*2)};GF.px=px;GF.ok=true})})}
// lapisan pada ukuran tertentu (disimpan per ukuran, dipakai semua hewan)
function gfLayers(pw){if(GF.cache.has(pw))return GF.cache.get(pw);const M=GF.M,s=pw/M.W,ph=Math.round(M.H*s),n=pw*ph;
 const k=GF.px(GF.im.kulit,pw,ph),a=GF.px(GF.im.area,pw,ph),S=new Float32Array(n),al=new Uint8Array(n),hole=new Float32Array(n),head=new Float32Array(n),leg=new Float32Array(n),X=new Float32Array(n),T=new Float32Array(n);
 for(let y=0,i=0;y<ph;y++){const fy=Math.min(M.h4-1.001,Math.max(0,(y+.5)/s/M.q-.0)),y0=fy|0,wy=fy-y0;
  for(let x=0;x<pw;x++,i++){al[i]=k[i*4+3];S[i]=k[i*4]/255*1.5;head[i]=a[i*4+1]/255;leg[i]=a[i*4]/255;hole[i]=a[i*4+2]/255;
   const fx=Math.min(M.w4-1.001,(x+.5)/s/M.q),x0=fx|0,wx=fx-x0,j=y0*M.w4+x0,b=(A)=>(A[j]*(1-wx)+A[j+1]*wx)*(1-wy)+(A[j+M.w4]*(1-wx)+A[j+M.w4+1]*wx)*wy;X[i]=b(GF.X);T[i]=b(GF.T)}}
 // tekstur halus (S dikurangi rata-rata sekitarnya): tepi bintik mengikuti benjolan sisik
 const r=Math.max(1,Math.round(9*s)),tmp=new Float32Array(n),D=new Float32Array(n);
 for(let y=0;y<ph;y++){let q=0;const o=y*pw;for(let x=-r;x<=r;x++)q+=S[o+clamp(x,0,pw-1)];for(let x=0;x<pw;x++){tmp[o+x]=q/(2*r+1);q+=S[o+Math.min(pw-1,x+r+1)]-S[o+Math.max(0,x-r)]}}
 for(let x=0;x<pw;x++){let q=0;for(let y=-r;y<=r;y++)q+=tmp[clamp(y,0,ph-1)*pw+x];for(let y=0;y<ph;y++){D[y*pw+x]=S[y*pw+x]-q/(2*r+1);q+=tmp[Math.min(ph-1,y+r+1)*pw+x]-tmp[Math.max(0,y-r)*pw+x]}}
 // petak atlas (px sepanjang badan, radian keliling): mengikuti ukuran gambar, jadi kartu kecil jauh lebih cepat
 const z=clamp(.62/s,1,4),L={s,pw,ph,S,D,al,hole,head,leg,X,T,AX:2.2*z,AT:.0135*z};GF.cache.set(pw,L);return L}
const gfH=(i,j,k)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k|0,1274126177)|0;h=Math.imul(h^h>>>13,1103515245);return((h^h>>>16)>>>0)/4294967296};
const gfVN=(x,y,k)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return(gfH(i,j,k)*(1-a)+gfH(i+1,j,k)*a)*(1-b)+(gfH(i,j+1,k)*(1-a)+gfH(i+1,j+1,k)*a)*b};
const ss01=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const GF_T0=-2.2;   // sudut awal atlas pola (radian dari punggung)
// pola: bidang jarak bertanda dalam px foto (positif = di dalam bintik). atlas (badan+ekor) + img (kepala & kaki)
// Panda (Super Snow + Eclipse + Black Night): moncong, kaki & ujung ekor putih. Nilai = jarak ke batas dibagi lebar zona campuran
// (positif = putih). Dipakai warna dasar (memudar halus mengikuti sisik) dan bintik (tetap utuh, makin jarang ke arah putih).
function gfPutih(px,py,X,T,lg,seed,lv){const M=GF.M,k=seed%971,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};let q=-9;
 // moncong: penuh putih hanya sampai lubang hidung, lalu memudar panjang; sisik bibir sedikit lebih terang ke belakang
 if(px<340&&py<340&&lg<.3){const a=Math.atan2(py-188,px-66),L1=lv<1,jaw=sm(205,250,py),lip=Math.exp(-(((py-(186+.17*px))/13)**2))*(1-sm(120,205,px));
  q=((1-Math.hypot((px-46)/(L1?46:62),(py-192)/(L1?70:92)))*(L1?58:74)+16*(gfVN(a*2.4+7,3.1,k)-.5)+10*(gfVN(a*6+2,8.3,k)-.5))/(L1?20:31+6*jaw)+(L1?.25:.6)*lip}
 if(lv<1&&lg>.3)return Math.max(q,px>1440?(py-590+.35*(px-1620))/24:px<=645&&py<520?(552-px)/24:px<780?(py-598)/26:(py-694)/26);   // sedikit: hanya telapak & jari kaki
 if(lg>.02&&lv>=1){let v=(lg-.5)*3.4;if(px>860&&px<1330&&py<680)v=Math.min(v,(1215+40*(gfVN(py/50,2.2,k+4)-.5)-px)/42);else if(px>440&&px<=645&&py<520)v=Math.min(v,(612+16*(gfVN(py/20,7.7,k+4)-.5)-px)/30);else if(px>645&&px<860&&py<520)v=Math.min(v,(py+.25*(px-690)-408+26*(gfVN(px/40,5.2,k+4)-.5))/26);else if(px>1440&&py<640)v=Math.min(v,(px-1512)/28);q=Math.max(q,v)}
 if(X>M.Xmax*.7&&lg<.5&&lv>=1)q=Math.max(q,(X-M.Xmax*(.951+.014*(hash3(3,8,seed)-.5))+44*(gfVN(T*1.2+9,1.7,k+7)-.5))/62);   // ujung ekor: pendek, memudar panjang
 return q}
// v97: garis Reverse Stripe = satu kurva mulus di tulang punggung seperti terlihat pada foto, tengkuk → ujung ekor (px foto). Gecko menghadap
// serong kiri: garisnya dekat sisi atas badan & sisi atas ekor, dan di tengah pinggul. Dulu memakai θ = 0 dari peta, yang menekuk tajam di pangkal ekor.
const GF_REV=[588,123,672,147,770,154,896,158,1008,171,1120,196,1221,241,1316,315,1383,414,1414,521,1406,616,1379,683,1323,742,1250,792,1162,832,1064,865,952,897,840,924,714,952,588,981,451,1023];
function gfRev(){if(GF.rev)return GF.rev;const n=GF_REV.length/2,o=[],p=i=>{i=clamp(i,0,n-1);return[GF_REV[i*2],GF_REV[i*2+1]]};
 for(let i=0;i<n-1;i++){const a=p(i-1),b=p(i),c=p(i+1),d=p(i+2),m=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/5);
  for(let j=0;j<m;j++){const t=j/m,f=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);o.push([f(0),f(1)])}}
 return GF.rev=o}
function gfPattern(A,seed,L){const pd=A.st.pied,pq=(px,py,X,T,lg)=>pd?gfPutih(px,py,X,T,lg,seed,pd):-9,pkeep=(q,h)=>q<-1.6||h<clamp(.52-q*.36,0,1);
 const M=GF.M,st=A.st,{AX,AT}=L,aw=Math.ceil(M.Xmax/AX)+2,ah=Math.ceil(4.4/AT)+2,F=new Float32Array(aw*ah).fill(-99),I=new Float32Array(L.pw*L.ph).fill(-99),fr=st.frost?new Float32Array(aw*ah).fill(-99):null;
 const R=rngSeed(seed*7+11),n1=noise(seed+1),n2=noise(seed+2),n3=noise(seed+3),Rx=X=>{const f=clamp(X/M.Xmax,0,1)*63,i=Math.min(62,f|0);return M.R[i]+(M.R[i+1]-M.R[i])*(f-i)};
 const tail=M.x_tail*M.Xmax,X0=M.Xmax;
 const lobes=R=>{const a=R()*6.283,b=R()*6.283,c=R()*6.283,k=.05+.11*R();return an=>1+k*Math.sin(2*an+a)+k*.7*Math.sin(3*an+b)+k*.4*Math.sin(5*an+c)};
 const spot=(G,X,T,r,str)=>{const rr=Rx(X),f=lobes(R),m=r*1.5+4,x0=Math.max(0,((X-m*str)/AX)|0),x1=Math.min(aw-1,((X+m*str)/AX)|0),dt=m/rr,t0=Math.max(0,((T-dt-GF_T0)/AT)|0),t1=Math.min(ah-1,((T+dt-GF_T0)/AT)|0);
  for(let j=t0;j<=t1;j++){const dy=(GF_T0+j*AT-T)*rr;for(let i=x0;i<=x1;i++){const dx=(i*AX-X)/str,d=Math.hypot(dx,dy),v=r*f(Math.atan2(dy,dx))-d,q=j*aw+i;if(v>G[q])G[q]=v}}};
 const ispot=(x,y,r,ok)=>{const s=L.s,f=lobes(rngSeed(seed+(x*13|0)*7919+(y*13|0))),m=r*1.5+4;for(let j=Math.max(0,((y-m)*s)|0);j<=Math.min(L.ph-1,((y+m)*s)|0);j++)for(let i=Math.max(0,((x-m)*s)|0);i<=Math.min(L.pw-1,((x+m)*s)|0);i++){const q=j*L.pw+i;if(!ok(q))continue;
   const dx=(i+.5)/s-x,dy=(j+.5)/s-y,v=r*f(Math.atan2(dy,dx))-Math.hypot(dx,dy);if(v>I[q])I[q]=v}};
 if(st.frost)for(let k=0;k<(st.frost>=1?1500:620);k++){const X=120+R()*(X0-150);spot(fr,X,-1.3+R()*2.9,1.6+R()*(st.frost>=1?4.2:2.8),1)}
 if(st.pl)return{F,I,fr,aw,ah};
 const big=st.xb?1.78:st.bold?1.38:1,en=st.enigma,sup=A.sup;
 // peluang bintik tetap ada: Hypo ±separuh, Super Hypo badan bersih (ekor & kepala ±separuh)
 const keepB=X=>st.hypo==null?1:X<tail-40?st.hypo:(st.hypoTail||(X<tail+140?st.hypo:1)),keepH=st.hypo==null?1:st.hypoHead;
 // --- badan & ekor: bintik tersebar (kisi acak), tidak saling menimpa rapi
 const tw=X=>X>tail+200?Math.max(.35,1-(X-tail-200)/(X0-tail-200)*.6):1;
 // Reverse Stripe: garis digambar di lapisan foto; rc(X) = letak garis di atlas, supaya bintik di sekitarnya dikosongkan
 const rcA=[];if(st.pat==='rev'){const C=gfRev(),N=C.length;for(let i=0;i<N;i++){const t=i/(N-1),[a,b]=C[i],q=((b*L.s)|0)*L.pw+((a*L.s)|0);if(L.leg[q]<.3)rcA[(L.X[q]/25)|0]=L.T[q];
   const [c,d]=C[Math.min(N-1,i+1)],[e,g]=C[Math.max(0,i-1)],l=Math.hypot(c-e,d-g)||1,w=10*(n2(i/26)-.5)*(1-t),X=a-(d-g)/l*w,Y=b+(c-e)/l*w;
   const hw=(25+13*(n1(i/11)-.5))*ss01(.25+t*14)*(t<.55?1:1-.86*Math.pow((t-.55)/.45,.85)),m=hw+7;
   for(let y=Math.max(0,((Y-m)*L.s)|0);y<=Math.min(L.ph-1,((Y+m)*L.s)|0);y++)for(let x=Math.max(0,((X-m)*L.s)|0);x<=Math.min(L.pw-1,((X+m)*L.s)|0);x++){const q=y*L.pw+x;if(L.leg[q]>.3)continue;const v=hw-Math.hypot((x+.5)/L.s-X,(y+.5)/L.s-Y);if(v>I[q])I[q]=v}}
  for(let i=0,z=rcA.find(v=>v!=null)||0;i<100;i++)rcA[i]=z=rcA[i]==null?z:rcA[i]}
 const rc=X=>rcA[(X/25)|0]||0;
 const step=en?74:(st.bold?39:36);
 for(let X=150,row=0;X<X0-14;X+=step*(X>tail?.92:.86),row++){const rr=Rx(X),dT=step/rr;
  for(let T=-2.2+(row&1)*dT*.5;T<2;T+=dT){const x=X+(R()-.5)*step*.8,y=T+(R()-.5)*dT*.8,a=R(),b=R(),c=R(),au=Math.abs(y),tl=x>tail;
   if(a>=keepB(x))continue;if(b>(en?.5:st.wy?.5:st.bold?.97:.87))continue;
   const edge=clamp((1.62-au)/.5,0,1);if(edge<=0||c>edge*1.6)continue;   // perut bersih
   if(st.pat==='stripe'&&au<.36)continue;if(st.pat==='rev'&&Math.abs(y-rc(x))<.42)continue;if(st.pat&&tl)continue;
   if(tl&&!en&&!st.pat&&b>.42)continue;
   if(pd&&x>M.Xmax*.7){const q=pq(9e3,9e3,x,y,0);if(q>-.7||!pkeep(q,hash3(x|0,(y*50)|0,seed)))continue}
   let r=(en?10+20*Math.pow(R(),1.6):6.2+7.2*R())*big*(st.spots>1.2&&!st.bold?1.16:1)*(st.wy?.85:1)*(.62+.38*edge);if(tl)r*=.45+.55*clamp(rr/150,0,1);
   spot(F,x,y,r,en?1:1+.25*R());if(en)for(let q=0;q<2;q++)if(R()<.6)spot(F,x+(R()-.5)*r*2.4,y+(R()-.5)*r*2.4/rr,r*(.35+.4*R()),1)}}
 if(en)for(let k=0;k<330;k++)spot(F,130+R()*(X0-160),-1.2+R()*2.7,1.8+R()*2.6,1);
 // --- pola memanjang / belang
 const band=(X,T)=>{const g=(X-tail-34)/118,i=Math.round(g);if(i<0)return -99;const c=i+.16*(hash3(i,3,seed)-.5),hw=(25+9*(hash3(i,5,seed)-.5))*clamp(1.15-.5*(X-tail)/(X0-tail),.5,1),wob=15*(n2(T*1.7+i*5)-.5)+8*(n1(T*4+i*9)-.5);
  const au=Math.abs(T),gap=-46*Math.pow(clamp((n3(T*1.9+i*7.3)-.62)/.3,0,1),2);const qb=pd?pq(9e3,9e3,X,T,0):-9;return hw*(1-.5*ss01((qb+2.6)/1.6))-(qb>-1.3?46*(qb+1.3):0)+gap+9*(n1(T*3.1+i*3)-.5)-Math.abs(X-tail-34-c*118-wob)-Math.max(0,au-1.5)*90};
 for(let j=0;j<ah;j++){const T=GF_T0+j*AT,au=Math.abs(T);if(au>2.1)continue;
  for(let i=Math.ceil(105/AX);i<aw;i++){const X=i*AX,rr=Rx(X),q=j*aw+i;let v=-99;
   if(X>tail&&!en&&!st.pat)v=band(X,T);
   if(st.pat==='jungle'&&X>150){const y=T*rr,k=seed%997,w=(gfVN(X/120,y/95+40,k)-.5)*150+(gfVN(X/42,y/40+9,k+5)-.5)*46,ph=Math.sin((X+w+y*.22)/30),br=gfVN(X/88+7,y/62+3,k+9);v=(ph-.22)*17-Math.max(0,.46-br)*150-Math.max(0,au-1.05)*70}
   if(st.pat==='stripe'&&X>120){const k=tw(X),c=.56*k+.1*(n1(X/46+(T<0?20:0))-.5),hw=(17+9*(n2(X/60+(T<0?9:0))-.4))*k*clamp(rr/130,.3,1);v=hw*ss01((X-115)/130)-Math.abs(au-c)*rr;v-=16*ss01((n3(X/70+(T<0?13:0))-.84)/.1)}
   if(v>F[q])F[q]=v}}
 // --- kepala: bintik kecil rapat di atas garis mulut, menjauhi kelopak mata
 const E=M.eye,ex=(E[0]+E[2])/2,ey=(E[1]+E[3])/2,hs=en?34:23;
 for(let y=34,row=0;y<345;y+=hs*.84,row++)for(let x=44+(row&1)*hs*.5;x<600;x+=hs){const px=x+(R()-.5)*hs*.75,py=y+(R()-.5)*hs*.75,a=R(),b=R(),c=R(),q=((py*L.s)|0)*L.pw+((px*L.s)|0);
  if(a>=keepH||b>(en?.55:st.wy?.5:.84))continue;if(!(L.al[q]>200)||L.leg[q]>.2||L.X[q]>190&&L.head[q]<.5)continue;
  const jaw=px<150?178+.25*px:px<420?212-.05*(px-150):198+.5*(px-420);if(py>jaw+14)continue;if(Math.hypot((px-ex)/84,(py-ey)/66)<1)continue;if(Math.hypot(px-80,py-181)<26)continue;
  const r=(en?4+9*c*c:3.4+4.4*c)*(st.xb?1.6:st.bold?1.35:1)*(px<150?.78:1)*(py>jaw-18?.75:1)*(st.spots>1.2&&!st.bold?1.12:1);if(pd){const w=pq(px,py,0,0,0);if(w>.55||!pkeep(w*(pd<1?3:1.5),hash3(px|0,py|0,seed)))continue}ispot(px,py,r,q=>L.leg[q]<.3)}
 // --- kaki: bintik kecil, makin jarang ke telapak
 const ls=en?34:27;for(let y=350,row=0;y<800;y+=ls*.86,row++)for(let x=430+(row&1)*ls*.5;x<1720;x+=ls){const px=x+(R()-.5)*ls*.8,py=y+(R()-.5)*ls*.8,a=R(),b=R(),c=R(),q=((py*L.s)|0)*L.pw+((px*L.s)|0);
  if(!(L.leg[q]>.55)||L.al[q]<200)continue;if(a>=(st.hypo==null?1:Math.max(.3,st.hypo))||b>(st.wy?.3:st.bold?.85:.66))continue;
  const foot=(px<700&&py>585)||(px<1000&&py>690)||(px>1620)||(px<560&&py<520);if(foot&&b>.22)continue;if(pd&&!pkeep(pq(px,py,0,0,1),hash3(px|0,py|0,seed)))continue;ispot(px,py,(foot?2.6:3.6+4*c)*(st.xb?1.5:st.bold?1.25:1),q=>L.leg[q]>.4)}
 return{F,I,fr,aw,ah}}
// penyesuaian warna untuk foto: sumber tetap leoLook (aturan gen & label game)
function gfLook(tr,lb){const A=leoLook(tr,lb),s=new Set(tr),st=A.st,W=[255,252,244];A.sup=s.has('supersnow');
 const L0=new Set(lb||[]);if(!L0.has('High Yellow')&&!L0.has('Tangerine')&&!L0.has('Tangelo')&&!s.has('lemonfrost')&&!s.has('superlemonfrost')&&!s.has('supersnow')&&!s.has('blizzard')&&!st.bn){const m=c=>{const l=c[0]*.3+c[1]*.59+c[2]*.11;return lerp(c,[l*1.12,l*.98,l*.74],.3)};A.g=m(A.g);if(!s.has('murphy'))A.tail=lerp(m(A.tail),[238,226,204],.3)}   // Murphy: ekor putih dari leoLook
 if(st.lav)A.tail=lerp(A.tail,[214,196,222],st.lav===2?.25:.5);   // v80 (web): Lavender + Tangerine: ekor oranye tidak terlalu dicuci ungu
 const bl=s.has('blizzard'),alb=st.alb;if(st.carrot&&alb)A.p=lerp(A.p,A.tail.map(v=>v*.74),.8);A.legc=lerp(A.g,A.belly,st.bnA||st.bnS?.3:st.bn?.12:bl?.2:st.pl?.35:.6);A.under=lerp(A.belly,st.bn?A.belly:[250,238,228],.5);
 st.halus=s.has('murphy')||s.has('blizzard');   // Murphy Patternless & Blizzard (v73 web): bayangan di sela benjolan kulit diredam (di badan polos terlihat seperti flek hitam)
 A.lid=st.bn?(st.bnA?lerp(A.g,[190,150,126],.25):st.bnS?[74,72,78]:[35,32,32]):bl?lerp(A.g,W,.5):lerp([248,236,212],A.g,.2);
 A.holeC=alb||bl?[176,100,96]:st.bn?[22,16,16]:[74,44,40];
 A.iris=st.eyeBn?[45,39,36]:st.solidEye?A.eye:alb||bl?A.eye:[150,138,116];return A}
function gfRender(pw,tr,seed,lb){const L=gfLayers(pw),M=GF.M,A=gfLook(tr,lb),st=A.st,P=gfPattern(A,seed,L),{F,I,fr,aw,ah}=P,n=L.pw*L.ph,{AX,AT}=L,out=new ImageData(L.pw,L.ph),o=out.data,n1=noise(seed+21),n2=noise(seed+22),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
 const tail=M.x_tail*M.Xmax,soft=Math.max(2.5,1/L.s),bump=17,g=A.g,tc=A.tail,be=A.under,lc=A.legc,p=A.p,lum=(g[0]*.3+g[1]*.59+g[2]*.11)/255,spec=26+46*(1-lum),CAR=[250,96,18],EM=[134,156,58],LAV=[192,158,226],WY=[252,250,246],pat=!st.pl&&!st.bn,hal=st.halus;
 const plum=(p[0]*.3+p[1]*.59+p[2]*.11)/255;
 const pk=seed%971,PWC=st.alb&&!st.bn?[250,243,235]:[247,243,240],pwht=!st.pied?null:(i,X,T,D,lg)=>{const px=(i%L.pw+.5)/L.s,py=((i/L.pw|0)+.5)/L.s,q=gfPutih(px,py,X,T,lg,seed,st.pied);if(q<-3.4)return 0;
  const N=X>M.Xmax*.7&&lg<.5?.8*(gfVN(px/24,py/22,pk+8)-.5)+.6*(gfVN(px/10+py/21,py/10,pk+9)-.5):1.1*(gfVN(px/27+py/60,py/25-px/70,pk+1)-.5)+.8*(gfVN(px/11+py/19,py/11-px/23,pk+2)-.5);return ss(-1.25,1.05,q+N*1.15+D*2.6)};
 for(let i=0,k=0;i<n;i++,k+=4){const al=L.al[i];if(al<3)continue;const X=L.X[i],T=L.T[i],au=Math.abs(T),D=L.D[i],lg=L.leg[i],hd=L.head[i];let S=L.S[i];if(hal){const w=(1-.75*hd)*(1-.6*lg)*(1-ss(tail-60,tail+60,X));if(w>0){const B=S-D,b=B<.93?B+(.93-B)*.82:B,d=D<0?-.042*Math.tanh(-D/.06):D*.72;S+=(b+d-S)*w}}
  // warna dasar per area
  const kt=ss(tail-150,tail+90,X)*(1-lg);let r=g[0]+(tc[0]-g[0])*kt,gg=g[1]+(tc[1]-g[1])*kt,b=g[2]+(tc[2]-g[2])*kt,c;
  const mix=(C,w)=>{r+=(C[0]-r)*w;gg+=(C[1]-gg)*w;b+=(C[2]-b)*w};
  if(pat){const v=(n1(X/92)+n2(X/31+T*1.3)*.5-.75)*.5;mix(be,(st.carrot?.07:.16)*ss(-.02,.4,v)*(1-lg)*(1-hd))}   // pita samar alami
  if(!st.bn){const m=1+.075*(gfVN(X/26,T*5.5,seed%983+3)-.5)+.06*(gfVN(X/7,T*20,seed%977+5)-.5);r*=m;gg*=m;b*=m}
  if(st.carrot&&!st.bn){const w=clamp((X-(tail-170))/(M.Xmax*.4),0,1);if(w>0&&w<1)mix(CAR,.5*Math.sin(w*Math.PI)*(1-lg))}
  if(st.emer&&!st.bn){const sd=clamp((au-.55)/.6,0,1);
   if(st.carrot)mix(EM,.58*Math.max(hd,sd)*(1-lg*.5));   // v80 (web): + Tangerine: hijau di kepala & sisi, lebih kuat di atas oranye
   else mix(EM,clamp(Math.max((.4+.02*Math.max(1-ss(400,700,X),sd))*(1-ss(tail-60,tail+260,X)),.4*sd)*(1+(n1(X/80+9)+n2(X/33+T*1.6)*.5-.75)*.12),0,1)*(1-lg*.5))}   // v90 (web): tanpa Tangerine: hijau rata dari kepala sampai pangkal ekor
  if(st.lav===2&&!st.bn)mix(LAV,.62*clamp((au-.35)/.45,0,1)*(1-lg*.4)*(1-hd*.6));   // v80 (web): Lavender + Tangerine: ungu muda di sisi badan
  mix(lc,lg);
  const wp=pwht?pwht(i,X,T,D,lg,hd):0;
  const bw=ss(.92,1.5,T<0&&X<tail+150?0:au)*(1-lg);mix(be,bw*(st.bn?.5:.82));
  if(wp>0)mix(PWC,wp*(.97-.1*bw));
  if(st.wy)mix(WY,clamp((au-.5)*.9,0,.72)*(1-lg)+.5*lg);
  // pigmen bintik/belang, tepinya mengikuti benjolan kulit
  let f=I[i];if(lg<.5){const ax=X/AX,ay=(T-GF_T0)/AT,x0=ax|0,y0=ay|0;if(X>2&&x0<aw-1&&y0>=0&&y0<ah-1){const wx=ax-x0,wy=ay-y0,q=y0*aw+x0,fa=(F[q]*(1-wx)+F[q+1]*wx)*(1-wy)+(F[q+aw]*(1-wx)+F[q+aw+1]*wx)*wy-Math.max(0,lg-.08)*(L.al[i]>250?34:0);if(fa>f)f=fa;
    if(fr){const ff=fr[((ay+.5)|0)*aw+((ax+.5)|0)];if(ff>-1.5)mix([255,255,255],.8*clamp((ff+1.5)/2.2,0,1))}}}
  const pg=f>-60?ss(-soft,soft,f-D*bump)*(.94-.22*clamp(D*5,0,1)-.08*gfVN(X/9,T*18,seed%991)):0;
  if(pg>0){r+=(p[0]-r)*pg;gg+=(p[1]-gg)*pg;b+=(p[2]-b)*pg}
  // bayangan kulit: bagian gelap sedikit lebih hangat & pekat; kilau kecil di puncak sisik
  const sh=Math.min(S,1.16),l=Math.log(sh<.05?.05:sh),hl=spec*clamp(S-.93,0,.3)*(1-.25*pg)+ (lum<.35||pg*(1-plum)>.5?22*clamp(D*4+.15,0,.6):0);
  r=r*Math.exp(l*1.0)+hl;gg=gg*Math.exp(l*1.18)+hl;b=b*Math.exp(l*1.28)+hl*.95;
  const h=L.hole[i];if(h>.02){const q=clamp(.55+.5*S,0,1.1)*.9;r+=(A.holeC[0]*q-r)*h;gg+=(A.holeC[1]*q-gg)*h;b+=(A.holeC[2]*q-b)*h}
  o[k]=r;o[k+1]=gg;o[k+2]=b;o[k+3]=al}
 gfEye(o,L,A,seed);return{img:out,L,A}}
function gfEye(o,L,A,seed){const M=GF.M,E=GF.E,[x0,y0,x1,y1]=M.eye,s=L.s,st=A.st,d=E.d,nA=noise(seed+31),nB=noise(seed+32);
 const at=(x,y,c)=>{x=clamp(x,0,E.w-1.001);y=clamp(y,0,E.h-1.001);const i=x|0,j=y|0,u=x-i,v=y-j,q=(c>2?E.h:0),f=(a,b)=>d[((b+q)*E.w+a)*4+c%3];return((f(i,j)*(1-u)+f(i+1,j)*u)*(1-v)+(f(i,j+1)*(1-u)+f(i+1,j+1)*u)*v)/255};
 const sub=s<.6?3:2;
 for(let y=Math.floor(y0*s);y<=Math.ceil(y1*s)&&y<L.ph;y++)for(let x=Math.floor(x0*s);x<=Math.ceil(x1*s);x++){let ir=0,op=0,ld=0,pu=0,gl=0;
  for(let a=0;a<sub;a++)for(let b=0;b<sub;b++){const X=(x+(a+.5)/sub)/s-x0-.5,Y=(y+(b+.5)/sub)/s-y0-.5;if(X<0||Y<0||X>E.w-1||Y>E.h-1)continue;ir+=at(X,Y,0);op+=at(X,Y,1);ld+=at(X,Y,2);pu+=at(X,Y,3);gl+=at(X,Y,4)}
  const q=sub*sub;ir/=q;op/=q;ld/=q;pu/=q;gl/=q;if(op+ld<.01)continue;const k=(y*L.pw+x)*4;
  if(ld>0){const v=clamp(ir/.83,0,1.1);for(let c=0;c<3;c++)o[k+c]+=(A.lid[c]*v**(1+.15*c)-o[k+c])*ld}
  if(op>0){const ex=(x/s-254)/44,ey=(y/s-158)/30,rd=ex*ex+ey*ey;let C;
   if(st.solidEye){const v=(.3+.66*clamp(ir/.5,0,1))*(1-.35*clamp(rd,0,1));C=A.eye.map(z=>z*v+14*clamp(-ey,0,1))}
   else{const v=clamp(ir/.47,0,1.35)*1.08;C=A.iris.map((z,c)=>z*v**(1+.1*c));
    if(st.eyeBn){const f=(1-.62*clamp((rd-.12)/.8,0,1))*(.50+.50*clamp(ir/.47,0,1.3)**1.6),br=.34*Math.exp(-(((Math.abs(ex)-.20)/.13)**2));C=C.map((z,c)=>z*f*(1-br)+[92,66,42][c]*v*f*br)}   // Black Night: arang, sedikit perunggu di tepi pupil
    let w=pu;if(st.marble){const m=nA(ex*2.3+ey*1.1+9)+nB(ey*2.6-ex*.9+5)*.8;w=Math.max(w,clamp((m-1.02)/.1,0,1)*.95)}
    const P=st.alb?[120,26,40]:[8,7,9];for(let c=0;c<3;c++)C[c]+=(P[c]-C[c])*w*.96}
   const g2=Math.max(gl,st.solidEye?clamp(1.25-Math.hypot((x/s-246)/9,(y/s-141)/5.5),0,1)*.9:0);for(let c=0;c<3;c++){C[c]+=(250-C[c])*g2;o[k+c]+=(C[c]-o[k+c])*op}}}}
// pengganti drawGecko: tanda tangan sama (cv, gen visual, seed, label line-bred, opsi)
function drawGeckoFoto(cv,tr,seed,lb,o){o=o||{};const W=cv.width,H=cv.height,x=cv.getContext('2d');x.clearRect(0,0,W,H);
 const M=GF.M,fit=Math.min(W/(M.W*.97),H/(M.H*1.02)),sz=.93+(leoLook(tr,lb).st.size-1)*.44,pw=Math.round(M.W*fit*sz),r=gfRender(pw,tr,seed,lb),c=document.createElement('canvas');c.width=r.L.pw;c.height=r.L.ph;c.getContext('2d').putImageData(r.img,0,0);
 const ox=Math.round((W-c.width)/2),oy=Math.round((H-c.height)/2);if(o.shadow!==false){x.globalAlpha=.75;x.drawImage(GF.im.bayang,ox,oy,c.width,c.height);x.globalAlpha=1}x.drawImage(c,ox,oy);
 const s=r.L.s;cv._fx={k:'blink',eyes:[{x:ox+254*s,y:oy+157*s,r:41*s,ry:28*s}],c:`rgb(${r.A.lid.map(v=>v*.93|0).join(',')})`}}
