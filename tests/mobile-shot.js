const path=require('path'), fs=require('fs'); const OUT=path.join(__dirname,'out'); fs.mkdirSync(OUT,{recursive:true});
const GAME='file://'+path.resolve(__dirname,'..','index.html');
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [n,d] of [['land',devices['iPhone 13 landscape']],['port',devices['iPhone 13']]]){
const p=await (await b.newContext({...d})).newPage();await p.goto(GAME+'?nolog');await p.waitForTimeout(900);
await p.evaluate(()=>{ beginLevel(0); for(let i=0;i<60;i++) update(); toastT=0; });
if(process.argv[2]) await p.evaluate(()=>{ document.getElementById('bJ').classList.add('down'); });
await p.waitForTimeout(200); await p.screenshot({path:path.join(OUT,`mob_${n}${process.argv[3]||''}.png`)}); }
await b.close();})()
