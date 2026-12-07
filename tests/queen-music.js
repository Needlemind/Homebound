const path=require('path'), fs=require('fs'); const OUT=path.join(__dirname,'out'); fs.mkdirSync(OUT,{recursive:true});
const GAME='file://'+path.resolve(__dirname,'..','index.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(GAME+'?nolog');await p.waitForTimeout(600); await p.mouse.click(300,300);
await p.evaluate(()=>{ SND.start(); startAt(6); enterFoot(); }); await p.waitForTimeout(2500);
for(const r of [1,2,3]){ await p.evaluate(r=>{ enterCourt(); SND.queenMood(r,0); },r); await p.waitForTimeout(2500); }
await p.evaluate(()=>SND.queenMood(3,1)); await p.waitForTimeout(800);
console.log('ok', errs.slice(0,3)); await b.close(); })();
