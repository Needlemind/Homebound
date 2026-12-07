const path=require('path'), fs=require('fs'); const OUT=path.join(__dirname,'out'); fs.mkdirSync(OUT,{recursive:true});
const GAME='file://'+path.resolve(__dirname,'..','index.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:960,height:600}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack));
await p.goto(GAME+'?nolog');await p.waitForTimeout(800);
await p.evaluate(()=>{ beginLevel(1); LEVELS[4].build&&!LEVELS[4].bg&&LEVELS[4].build(); startBridge('palace',2); });
for(const T of [60,150,240,300,330,420]){ await p.evaluate(T=>{ while(BR&&BR.t<T) updateBridge(); drawBridge(); },T); await p.screenshot({path:path.join(OUT,'br_p'+T+'.png')}); }
let r=await p.evaluate(()=>{ while(mode==='bridge') update(); return [mode,lv,Math.round(P.x),Math.round(P.y)]; }); console.log('after palace',r);
await p.evaluate(()=>{ for(let i=0;i<50;i++) update(); draw(); }); await p.screenshot({path:path.join(OUT,'br_l3a.png')});
r=await p.evaluate(()=>{ for(let i=0;i<120;i++) update(); draw(); return [Math.round(P.x),Math.round(P.y),P.chute,P.grnd]; }); console.log('l3',r); await p.screenshot({path:path.join(OUT,'br_l3b.png')});
await p.evaluate(()=>{ startBridge('mountain',5); });
for(const T of [100,250,330,470]){ await p.evaluate(T=>{ while(BR&&BR.t<T) updateBridge(); drawBridge(); },T); await p.screenshot({path:path.join(OUT,'br_m'+T+'.png')}); }
r=await p.evaluate(()=>{ while(mode==='bridge') update(); return [mode,lv]; }); console.log('after mountain',r);
console.log(errs.slice(0,3)); await b.close(); })();
