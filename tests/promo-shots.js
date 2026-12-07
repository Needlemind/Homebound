const path=require('path'), fs=require('fs'); const OUT=path.join(__dirname,'out'); fs.mkdirSync(path.join(OUT,'shots'),{recursive:true});
const GAME='file://'+path.resolve(__dirname,'..','index.html');
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(GAME+'?nolog');await p.waitForTimeout(900);
await p.evaluate(()=>{ localStorage.clear(); window._draw=draw; });
const shot=async(name,setup,post)=>{ await p.evaluate(([s,q])=>{ draw=window._draw; drawHUD=()=>{}; drawGuideArrow=()=>{}; drawMountainHUD=()=>{}; drawHeartHUD=()=>{}; drawCourtHUD=()=>{}; try{drawPauseBtn=()=>{};}catch(e){}
   eval(s); toastT=0; frame=frame-(frame%64)+(frame%64<32?0:64); if(s.indexOf('camX=1752')>=0){ camX=1752; camY=26; } draw(); if(q) eval(q); draw=()=>{}; },[setup,post||'']); await p.waitForTimeout(150);
  await (await p.$('canvas')).screenshot({path:path.join(OUT,`shots/${name}.png`)}); };
const jungle=`beginLevel(0); VIS.spots.forEach(s=>s.seen=true); J1.att=false; for(let i=0;i<40;i++){ Object.assign(P,{x:1870,y:140,vx:0,vy:0,dir:1}); update(); } for(let i=0;i<200;i++) update(); frame=2000; camX=1752; camY=26; J1.jx=camX+128; J1.jy=camY+74; draw=window._draw; drawHUD=()=>{};`;
await shot('poster',jungle,`const g=ctx.createLinearGradient(0,0,0,70); g.addColorStop(0,'rgba(2,4,18,0.75)'); g.addColorStop(1,'rgba(2,4,18,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,VW,70);
  ctx.drawImage(LOGO,(VW-LOGO.width)>>1,10); const s='STRANDED ON AN ALIEN WORLD'; px(s,(VW-textW(s))>>1,14+LOGO.height,'#8affff');`);
await shot('jungle',jungle);
await shot('city_lamp',`startBridge('city',1); while(BR.t<330) update(); frame=0;`);
await shot('city_lightning',`startBridge('city',1); while(BR.t<343) update(); frame=0;`);
await shot('palace',`startBridge('palace',2); while(BR.t<250) update(); frame=0;`);
await shot('mountain_eye',`startBridge('mountain',5); while(BR.t<470) update(); frame=0;`);
await shot('mountain_foot',`beginLevel(5); for(let i=0;i<30;i++) update(); K['ArrowRight']=true; for(let i=0;i<110;i++) update(); K['ArrowRight']=false; for(let i=0;i<30;i++) update(); frame=960;`);
//await shot('court',`startAt(6); enterCourt(); for(let i=0;i<500;i++) update(); frame=1024;`);
console.log(errs.slice(0,3)); await b.close();})()
