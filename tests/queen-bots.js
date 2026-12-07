const path=require('path'), fs=require('fs'); const OUT=path.join(__dirname,'out'); fs.mkdirSync(OUT,{recursive:true});
const GAME='file://'+path.resolve(__dirname,'..','index.html');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:960,height:600}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack));
await p.goto(GAME+'?nolog');await p.waitForTimeout(800);
const r=await p.evaluate((skill)=>{ const out=[];
 for(const seed of [1,2,3]){ let sd=seed*99; const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  startAt(6); enterCourt(); for(let i=0;i<340;i++) update();
  let dHeld=false, t=0, outs=0, hits=0, rT=[], lastR=1;
  for(;t<60*300&&!gameover;t++){
    for(const k in K)K[k]=false; const q=Q8.queen, k=Q8.king, px5=P.x+5, go=x=>{ if(Math.abs(px5-x)>3) K[px5<x?'ArrowRight':'ArrowLeft']=true; };
    if(Q8.phase==='fight'){
      if(q.st==='dazzled'){ const crack=q.x-q.dir*13; go(crack); if(Math.abs(px5-crack)<30&&P.grnd&&P.on!=='p') K.Space=true; }
      else {
        if(Q8.round===1){ const m=Q8.mirrors[0]; go(m.x); if(Math.abs(px5-m.x)<=4&&m.s!==(q.x>m.x?1:2)&&!dHeld) K.ArrowDown=true; }
        else if(Q8.round===2){ const m=Q8.mirrors[0];
          if(k.st==='meddle'||(k.st!=='dazed'&&Math.abs(k.x-m.x)<40)){ go(k.x); if(Math.abs(px5-k.x)<22&&P.grnd) K.Space=true; }
          else { go(m.x); if(Math.abs(px5-m.x)<=4&&m.s!==(q.x>m.x?1:2)&&!dHeld) K.ArrowDown=true; } }
        else { if(!Q8.hasPlate){ if(Q8.plate) go(Q8.plate.x); else if(['strut','shine','gloat'].includes(k.st)){ go(k.x); if(Math.abs(px5-k.x)<22&&P.grnd) K.Space=true; } else go(165); }
          else { const want=q.x-120; go(Math.max(150,want)); if(Math.abs(px5-q.x)<170&&Q8.beamCool===0&&!dHeld){ P.dir=q.x>px5?1:-1; K.ArrowDown=true; K.ArrowLeft=K.ArrowRight=false; } } }
        if(rnd()<0.85){ for(const w of q.waves) if(Math.abs(w.x-px5)<26&&(w.x-px5)*w.d<0) K.Space=true;
          if(q.st==='snip'&&q.t>22&&q.t<34&&Math.abs(q.x-px5)<110) K.Space=true; }
      } }
    dHeld=K.ArrowDown; const ph=Q8.phase, hp=Q8.hp; update(); if(Q8.hp<hp) hits++; if(Q8.phase==='out'&&ph!=='out') outs++; if(Q8.round!==lastR){ rT.push((t/60).toFixed(0)); lastR=Q8.round; } }
  out.push({seed, won:gameover&&win, secs:(t/60).toFixed(0), rounds:rT, hits, thrownOut:outs, parts:partsFound.length}); }
 return out; }, 0);
r.forEach(x=>console.log(JSON.stringify(x))); console.log(errs.slice(0,3)); await b.close(); })();
