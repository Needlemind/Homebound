const path=require('path'), fs=require('fs'); const OUT=path.join(__dirname,'out'); fs.mkdirSync(OUT,{recursive:true});
const GAME='file://'+path.resolve(__dirname,'..','index.html');
const {chromium}=require('playwright'); 
const body=fs.readFileSync(path.join(__dirname,'queen-bot-body.txt'),'utf8');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:960,height:600}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack));
await p.goto(GAME+'?nolog');await p.waitForTimeout(800);
const r=await p.evaluate((body)=>{ window.__sd=99; const rnd=()=>(__sd=(__sd*16807)%2147483647)/2147483647; let dHeld=false;
  const step=new Function('rnd','dHeld','t', body+'\n return K.ArrowDown;');
  startAt(6); enterCourt(); for(let i=0;i<340;i++) update();
  let t=0; for(;t<60*300&&Q8.phase!=='grab';t++){ dHeld=step(rnd,dHeld,t); update(); }
  for(const k in K) K[k]=false;
  return {t:(t/60).toFixed(0), phase:Q8.phase, chains:Q8.chains.join('')}; },body);
console.log(JSON.stringify(r));
const shots=[['f',[1000,1100,1230,1280,1330,1380,1430,1490]]];
for(const [kind,ts] of shots) for(const T of ts){
  const info=await p.evaluate(([kind,T])=>{ let n=0; while(n<3000&&!gameover&&(kind==='g'?(Q8.phase==='grab'&&Q8.pt<T):(Q8.phase!=='finale'||Q8.ft<T))){ update(); n++; } draw(); return {ph:Q8.phase,pt:Q8.pt,ft:Q8.ft,hp:Q8.hp,go:gameover}; },[kind,T]);
  await p.screenshot({path:path.join(OUT,`fin_${kind}${T}.png`)}); console.log(kind,T,JSON.stringify(info)); }
const e=await p.evaluate(()=>{ let n=0; while(!gameover&&n<3000){update();n++;} for(let i=0;i<200;i++) update(); draw(); return {go:gameover,win,parts:partsFound.length,mode}; });
await p.screenshot({path:path.join(OUT,'fin_end.png')}); console.log(JSON.stringify(e)); console.log(await p.evaluate(()=>{ for(let i=0;i<500;i++){update(); draw();} return mode; })); console.log(errs.slice(0,3)); await b.close(); })();
