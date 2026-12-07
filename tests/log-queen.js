const path=require('path'), fs=require('fs'); const OUT=path.join(__dirname,'out'); fs.mkdirSync(OUT,{recursive:true});
const GAME='file://'+path.resolve(__dirname,'..','index.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:960,height:600}});
await ctx.addInitScript(()=>{ window.__logs=[]; const cap=body=>{ try{ JSON.parse(body).ev.forEach(e=>window.__logs.push(e)); }catch(e){} };
  window.fetch=(u,o)=>{ cap(o&&o.body); return Promise.resolve(new Response('')); }; navigator.sendBeacon=(u,blob)=>{ blob.text().then(cap); return true; }; });
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack));
await p.goto(GAME);await p.waitForTimeout(800);
const res=await p.evaluate(()=>{ const out={};
  const run=(n,f)=>{ for(let i=0;i<n;i++){ for(const k in K)K[k]=false; f(i); update(); } };
  startAt(6); enterCourt(); run(340,()=>{});
  // naive: run at her and jump on her, over and over
  let h0=Q8.hp, hits=0, bounces=0; const bc=()=>window.__logs.filter(e=>e.what==='bounce').length;
  run(60*40,i=>{ const q=Q8.queen; K[(P.x+5<q.x)?'ArrowRight':'ArrowLeft']=true; if(Math.abs(P.x+5-q.x)<70&&P.grnd) K.Space=true; });
  out.naive={hurtRows:0};
  // toe-hider: stand on the toe for 30s
  courtPlaces(Q8); P.x=110; P.y=114; let hp=Q8.hp; run(60*30,()=>{}); out.toe={hpLost:hp-Q8.hp, queenMinX:Math.round(Q8.queen.x)};
  TELE.flush(); return out; });
await p.waitForTimeout(300);
const logs=await p.evaluate(()=>window.__logs);
const court=logs.filter(e=>e.st==='court');
const count=(f)=>court.filter(f).length;
console.log('naive/toe:',JSON.stringify(res));
console.log('hurt by:',JSON.stringify(court.filter(e=>e.e==='hurt').reduce((a,e)=>(a[e.by]=(a[e.by]||0)+1,a),{})));
console.log('queen events:',JSON.stringify(court.filter(e=>e.e==='queen').reduce((a,e)=>(a[e.what]=(a[e.what]||0)+1,a),{})));
console.log('resets:',JSON.stringify(court.filter(e=>e.e==='reset')));
console.log('sample rows:',JSON.stringify(court.slice(0,6)));
console.log(errs.slice(0,3)); await b.close(); })();
