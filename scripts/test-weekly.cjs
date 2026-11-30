require(require('path').join(__dirname,'..','core.js'));const C=globalThis.MorphCore;
let P=0,F=0;const ok=(c,m)=>{if(c)P++;else{F++;console.log('FAIL',m)}};
const realNow=Date.now;let NOW=Date.parse('2026-12-02T05:00:00Z');Date.now=()=>NOW;
const S=C.newGame();const A=a=>C.applyAction(S,a);
const m=S.snakes.find(s=>s.sex==='M'),f=S.snakes.find(s=>s.sex==='F');
A({type:'clearlog'});
ok(S.wq&&S.wq.w===C.wqWeek(NOW)&&Object.keys(S.wq.p).length===0,'wq dibuat saat aksi pertama');
// pasangkan lalu batalkan berulang: tidak dihitung
for(let i=0;i<5;i++){A({type:'pair',m:m.id,f:f.id});A({type:'unpair',f:f.id})}
ok(!(S.wq.p.pair>0),'pasangkan + batalkan tidak dihitung');
A({type:'pair',m:m.id,f:f.id});ok(!(S.wq.p.pair>0),'belum dihitung sebelum lanjut bulan');
A({type:'advance'});ok(S.wq.p.pair===1,'dihitung saat lanjut bulan: '+S.wq.p.pair);
// target & hadiah: paksa progres
S.wq.p.pair=29;const m0=S.money,r0=S.rep;
for(let i=0;i<40&&!(S.wq.p.pair>=30);i++){const ff=S.snakes.find(s=>s.sex==='F'&&!C.femaleReady(s)&&!s.pairedWith);const mm=S.snakes.find(s=>s.sex==='M'&&!C.maleReady(s));if(ff&&mm)A({type:'pair',m:mm.id,f:ff.id});
 const r=A({type:'advance'});for(const b of S.broods.slice())A({type:'brood',bid:b.bid,keep:[]})}
ok(S.wq.d.includes('pair'),'misi kawin selesai');
const lw=S.log.find(l=>l.m==='l_wq'&&l.p.q==='pair');ok(!!lw&&lw.p.v==='$1,000'&&lw.p.r===1,'catatan + hadiah kawin');
const before=S.money;S.wq.p.pair=60;A({type:'clearlog'});ok(S.money===before&&S.wq.d.filter(x=>x==='pair').length===1,'hadiah sekali per minggu');
// pesanan: pembeli besar dihitung 2 (panggil langsung lewat state)
C.use(S);S.wq.p.order=4;const big={oid:777,big:1,items:[{tr:[],sex:null,reward:10},{tr:['albino'],sex:null,reward:10}],reward:20,left:9,bi:1};
S.orders.push(big);const s1=C.addSnake(C.newSnake({sex:'M',age:20,w:900,g:C.G({}),hp:{}}));const s2=C.addSnake(C.newSnake({sex:'M',age:20,w:900,g:C.G({albino:[1,1]}),hp:{albino:1}}));s1.q=C.qInit();s2.q=C.qInit();
const res=A({type:'fulfill',oid:777,sids:[s1.id,s2.id]});ok(S.wq.p.order===6&&S.wq.d.includes('order'),'pembeli besar dihitung 2: '+S.wq.p.order);
ok((res.quests||[]).includes('w_order'),'balasan aksi memuat w_order');
// clutch & bonus
const rb=S.rep;S.wq.p.clutch=30;const r2=A({type:'clearlog'});ok(S.wq.d.includes('clutch')&&S.wq.d.includes('all')&&(r2.quests||[]).join()==='w_clutch,w_all','clutch + bonus: '+(r2.quests||[]).join());
ok(S.rep===rb+2+2,'reputasi clutch +2 & bonus +2');
// minggu berganti: progres mulai dari 0
NOW=C.wqEnds(S.wq.w)+1000;A({type:'clearlog'});ok(S.wq.w===C.wqWeek(NOW)&&!Object.keys(S.wq.p).length&&!S.wq.d.length,'minggu baru: progres 0');
// clutch menetas dihitung (jalan sungguhan)
let n=0;for(let i=0;i<120&&!(S.wq.p.clutch>=1);i++){const ff=S.snakes.find(s=>s.sex==='F'&&!C.femaleReady(s)&&!s.pairedWith);const mm=S.snakes.find(s=>s.sex==='M'&&!C.maleReady(s));if(ff&&mm)A({type:'pair',m:mm.id,f:ff.id});A({type:'advance'});for(const b of S.broods.slice())A({type:'brood',bid:b.bid,keep:[]});n++}
ok(S.wq.p.clutch>=1,'clutch menetas dihitung setelah '+n+' bulan');
Date.now=realNow;console.log(P+' PASS, '+F+' FAIL');
