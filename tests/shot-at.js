const path=require('path'), fs=require('fs'); const OUT=path.join(__dirname,'out'); fs.mkdirSync(OUT,{recursive:true});
const GAME='file://'+path.resolve(__dirname,'..','index.html');
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:640,height:400}})).newPage();await p.goto(GAME+'?nolog');await p.waitForTimeout(800);
const C=JSON.parse(process.argv[2]);
for(const [n,x,y] of C){
 const r=await p.evaluate(([n,x,y])=>{ beginLevel(+n); for(let i=0;i<30;i++){ Object.assign(P,{x,y,vx:0,vy:0}); update(); } for(let i=0;i<200;i++) update(); draw(); return {x:Math.round(P.x),y:Math.round(P.y+P.h),g:P.grnd}; },[n,x,y]);
 await p.screenshot({path:path.join(OUT,`vp_${n}_${x}.png`)}); console.log(n,x,JSON.stringify(r)); }
await b.close();})()
