const path=require('path'), fs=require('fs'); const OUT=path.join(__dirname,'out'); fs.mkdirSync(OUT,{recursive:true});
const GAME='file://'+path.resolve(__dirname,'..','index.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:960,height:600}});
await ctx.addInitScript(()=>{ window.__logs=[]; const cap=body=>{ try{ JSON.parse(body).ev.forEach(e=>window.__logs.push(e)); }catch(e){} };
  window.fetch=(u,o)=>{ cap(o&&o.body); return Promise.resolve(new Response('')); }; navigator.sendBeacon=(u,blob)=>{ blob.text().then(cap); return true; }; });
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack));
await p.goto(GAME);await p.waitForTimeout(800);
await p.evaluate(()=>{ const run=(n,f)=>{ for(let i=0;i<n;i++){ for(const k in K)K[k]=false; f&&f(i); update(); } };
  // Level 4 start, then idle for 40s, then move
  startAt(3); run(60); run(60*40); run(30,()=>K.ArrowRight=true);
  // a pit fall in level 1
  beginLevel(0); run(60); P.y=WH+50; run(20);
  startAt(6); enterHeart(); run(60); P.x=1000; P.y=300; run(30); const q=H7?null:null; P.x=500; P.y=150; run(30); K.ArrowDown=true; update(); run(5);
  // the belly: walk round the column across the seam
  startAt(6); run(120); for(let i=0;i<200;i++){ for(const k in K)K[k]=false; K.ArrowRight=true; update(); }
  P.x=638; run(10,()=>K.ArrowRight=true);
  TELE.flush(); });
await p.waitForTimeout(300);
const logs=await p.evaluate(()=>window.__logs);
for(const e of logs.filter(e=>!['trail','session'].includes(e.e))) console.log(JSON.stringify(e));
console.log(errs.slice(0,3)); await b.close(); })();
