// ═══ The Sentinels: the giant's kin, across the world ═══
// The caretaker's smaller servants. What they do follows the giant's change of heart:
//   threat    (red lanterns)   Level 1: one stalks him and stares, then leaves. Level 2: they hunt the flooded city.
//   obstacle  (amber)          Level 3's guards, and Level 5's heads buried in the sand: their gaze knocks him back.
//   helper    (gold)           Level 6: once the giant has seen a friend, they reach out an arm across the worst climbs.

const SENT_MOOD=()=>LEVEL===L2||LEVEL===L1?'threat':LEVEL===L6?'helper':'obstacle';
const SENT_COL={ threat:{house:'#7a1810', lamp:'#ff5a3a', tint:'rgba(255,50,30,0.26)', glow:'rgba(255,60,40,0.25)'},
  obstacle:{house:'#7a5418', lamp:'#ffd27a', tint:'rgba(255,190,90,0.17)', glow:'rgba(255,200,100,0.18)'},
  helper:{house:'#8a7020', lamp:'#fff0b0', tint:'rgba(255,240,180,0.15)', glow:'rgba(255,240,180,0.25)'} };

// Level 2: two hunt the city. One walks a floor of the flooded office block, one the floor of the great dome.
L2.hoarders=[]; L2.cover=[];
L2.sentinels=[[1520,328,1410,1700],[2210,400,2140,2300]];
// Level 5: three heads buried in the sand along the race, looking one way and then the other
L5.sentinels=[[1060,0,1060,1060],[1880,0,1880,1880],[2760,0,2760,2760]];

// buried heads sit in the sand: set their height as the level starts
const _makeEnemies=makeEnemies;
makeEnemies=function(L){ const E=_makeEnemies(L); if(L===L5) for(const s of E.sentinels){ const g=L.surf[Math.round(s.x)]||280; s.y=g+14; s.buried=true; } return E; };
// buried heads: drawn only above the sand, and their gaze shown in daylight (no lighting pass on the shore)
const _drawSentinel=drawSentinel;
drawSentinel=function(s){
  if(LEVEL===L5){
    const g=s.y-14;
    // its gaze across the sand
    const ox=s.x+s.dir*3, oy=s.y-25, pts=beamRays(ox,oy,sentAngle(s),s.dir,SENT_LEN,SENT_HALF,24);
    ctx.beginPath(); ctx.moveTo(ox,oy); for(const [x,y] of pts) ctx.lineTo(x,y); ctx.closePath();
    ctx.fillStyle=s.alarm>0?'rgba(255,70,40,0.30)':'rgba(255,225,120,0.30)'; ctx.fill(); ctx.strokeStyle=s.alarm>0?'rgba(255,90,60,0.5)':'rgba(255,235,160,0.45)'; ctx.lineWidth=1; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.rect(s.x-12,g-40,24,40); ctx.clip(); _drawSentinel(s); ctx.restore();
    rect(s.x-7,g-1,15,2,'#c8a878'); rect(s.x-5,g-2,3,1,'#e0c898');                       // sand heaped round its neck
    const c=s.alarm>0?((frame>>2)&1?'#ff3a2a':'#ffa090'):SENT_COL.obstacle.lamp; rect(s.x-2,s.y-29,5,5,c); rect(s.x-1,s.y-28,3,3,'#ffffff');
    return; }
  _drawSentinel(s);
};

// ── Level 1: the watcher ──
// standing among the temple ruins, dark. As he comes near its lantern lights red; it turns, takes a few steps
// towards him, and stares. Then it turns away and walks off into the jungle.
function makeWatcher(){ return {x:1800, y:360, dir:-1, st:'still', t:0, a:1, anim:0, look:0, alarm:0}; }
function updateWatcher(W){
  W.t++;
  const dx=P.x+5-W.x;
  if(W.st==='still'){ if(P.x>1450&&P.y>300){ W.st='wake'; W.t=0; SND.sfx('lever',0.5); } }
  else if(W.st==='wake'){ if(W.t>=40){ W.st='stalk'; W.t=0; } }
  else if(W.st==='stalk'){ W.dir=dx<0?-1:1; if(Math.abs(dx)>72){ W.x+=W.dir*0.4; W.anim+=0.12; } if(Math.abs(dx)<=72||W.t>200){ W.st='stare'; W.t=0; SND.sfx('alarm',0.55); } }
  else if(W.st==='stare'){ W.dir=dx<0?-1:1; if(W.t>=110){ W.st='leave'; W.t=0; W.dir=1; } }
  else if(W.st==='leave'){ W.x+=0.55; W.anim+=0.16; W.a=Math.max(0,1-W.t/150); if(W.a<=0) W.st='gone'; }
  // it doesn't strike: but walk into it and it shoves you away
  if(W.st!=='gone'&&W.st!=='still'&&P.push===0&&ov(P.x,P.y,P.w,P.h,W.x-6,W.y-34,12,34)){ P.push=14; P.pushV=(dx<0?-1:1)*2.4; P.vy=-3; P.grnd=false; SND.sfx('stomp',0.6); }
}
function drawWatcher(W){
  if(W.st==='gone'||W.x<camX-30||W.x>camX+VW+30) return;
  ctx.globalAlpha=W.a;
  const s={x:W.x,y:W.y,dir:W.dir,anim:W.anim,look:W.st==='stare'?1:0,alarm:0};
  _drawSentinel(s);
  const lit=W.st==='still'?0:W.st==='wake'?((W.t>>2)&1?1:0.3):1;
  if(lit>0){ rect(W.x-3,W.y-30,7,7,'#7a1810'); ctx.globalAlpha=W.a*lit; rect(W.x-2,W.y-29,5,5,'#ff5a3a'); rect(W.x-1,W.y-28,3,3,'#ffd0c0');
    ctx.fillStyle='rgba(255,60,40,0.25)'; ctx.fillRect(Math.round(W.x)-6,W.y-33,13,13);
    if(W.st==='stare'){ const ox=W.x+W.dir*3, oy=W.y-26; ctx.fillStyle='rgba(255,60,40,0.10)'; ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox+W.dir*80,oy-14); ctx.lineTo(ox+W.dir*80,oy+26); ctx.closePath(); ctx.fill(); } }
  else { rect(W.x-2,W.y-29,5,5,'#2a1008'); }
  ctx.globalAlpha=1;
}

// ── Level 6: helpers ──
// near the top, where the climb is cruellest, a sentinel waits on a ledge. When he comes close it reaches out
// and holds its open hand in the gap: a step, halfway up.
function makeHelpers(L){
  if(L._helpers){ for(const h of L._helpers){ h.reach=0; h.k=0; h.arm.x=-999; } return L._helpers; }
  const r=L.route, cand=[];
  for(let i=0;i<r.length-2;i++){ const q=r[i], n=r[i+1]; if(q.drift||n.drift||q.rest||n.summit||q.y>1150||q.y<300) continue;
    const gap=n.x>q.x?n.x-(q.x+q.w):q.x-(n.x+n.w), rise=q.y-n.y; if(rise<30) continue;
    cand.push({q,n,score:rise+Math.max(0,gap)}); }
  cand.sort((a,b)=>b.score-a.score);
  const out=[];
  for(const c of cand){ if(out.length>=3) break; if(out.some(o=>Math.abs(o.q.y-c.q.y)<160)) continue;
    const {q,n}=c, right=n.x>q.x, sx=right?q.x+q.w-7:q.x+7;
    const ex=right?Math.max(q.x+q.w+4,(q.x+q.w+n.x)/2-8):Math.min(q.x-20,(n.x+n.w+q.x)/2-8), ey=Math.round((q.y+n.y)/2+3);
    const arm={x:-999,y:ey,w:16,h:6,t:'p',helper:true}; L.colliders.push(arm);
    out.push({x:sx,y:q.y,dir:right?1:-1,q,ex,ey,arm,reach:0,anim:0,look:0,alarm:0,greeted:false}); }
  return L._helpers=out;
}
function updateHelpers(H){
  for(const h of H){ const near=Math.abs(P.x+5-h.x)<90&&Math.abs(P.y+P.h-h.y)<60;
    if(near&&h.reach===0){ SND.sfx('lever',0.8); if(!M6.hints.helper){ M6.hints.helper=true; showToast('A SENTINEL HOLDS OUT ITS HAND. STEP ON IT',220); } }
    if(near||h.reach>0) h.reach=Math.min(1,h.reach+0.03);
    const k=mtEase(h.reach); h.arm.x=h.reach>0.95?h.ex:-999; h.arm.y=h.ey; h.k=k; }
}
function drawHelpers(H){
  for(const h of H){ if(h.y<camY-60||h.y>camY+VH+60) continue;
    _drawSentinel(h);
    rect(h.x-3,h.y-30,7,7,'#2a1c0e'); rect(h.x-2,h.y-29,5,5,SENT_COL.helper.lamp); rect(h.x-1,h.y-28,3,3,'#ffffff');
    ctx.fillStyle=SENT_COL.helper.glow; ctx.fillRect(Math.round(h.x)-6,h.y-33,13,13);
    // the arm, reaching out to its open hand
    const k=h.k||0, sx=h.x+h.dir*4, sy=h.y-18, hx=sx+(h.ex+8-sx)*k, hy=sy+(h.ey-sy)*k;
    const n=Math.max(1,Math.ceil(Math.hypot(hx-sx,hy-sy)/2));
    for(let i=0;i<=n;i++){ const x=Math.round(sx+(hx-sx)*i/n), y=Math.round(sy+(hy-sy)*i/n); rect(x-1,y-1,3,3,'#3a2a12'); rect(x,y,1,1,'#b08a48'); }
    if(k>0.3){ const px0=Math.round(hx-8), py0=Math.round(hy); rect(px0,py0,16,4,'#3a2a12'); rect(px0+1,py0,14,2,'#d8b060'); rect(px0+1,py0+2,14,1,'#7a5a30');
      for(let f=0;f<4;f++) rect(px0+1+f*4,py0-2,2,2,'#b08a48'); }
  }
}

// first sight: say what a sentinel does before it catches you, not only after
const SENT_FIRST=()=>LEVEL===L2?'A SENTINEL! KEEP OUT OF ITS LIGHT':LEVEL===L5?'A BURIED HEAD. WATCH WHICH WAY IT LOOKS':'SENTINELS GUARD THE PALACE. HIDE BEHIND THE COLUMNS';
const _updateEnemies=updateEnemies;
updateEnemies=function(E){
  _updateEnemies(E);
  if(!E.firstHint) for(const s of E.sentinels) if(s.x>camX+8&&s.x<camX+VW-8&&s.y>camY+20&&s.y<camY+VH){ E.firstHint=true; if(frame>200) showToast(SENT_FIRST(),200); else E.firstHint=false; break; }
};
