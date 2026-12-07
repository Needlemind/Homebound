// ═══ Vistas: places to stop and look ═══
// A few spots in the world where, if the player stands still, the game stops pushing. Black bars close in,
// the HUD goes, the music drops away, the camera drifts out to the view, and a line or two of what's
// going through his head. Moving at any time lets the world come back. Each spot glints faintly until it's
// been seen; the first one you come near tells you what to do.

const VISTAS={
  0:[{x:1890, y:170, face:1, look:[60,-10], lines:[
      'THREE YEARS ALONE ON THE RIG. NOT ONE OTHER VOICE',
      'AND THERE, OVER THE WATER... A CITY. LIGHTS']}],
  1:[{x:846, y:176, face:1, look:[50,-14], lines:[
      'ONE SIGN STILL BURNING. NOBODY LEFT TO READ IT',
      'WHOEVER LIVED HERE LEFT A LONG TIME AGO']}],
  2:[{x:605, y:160, face:1, look:[40,-16], lines:[
      'A THRONE ROOM. THE KINGS WHO SAT HERE ARE LONG GONE',
      'ONLY THE CRABS KEEP COURT NOW']}],
  5:[{x:233, y:296, face:-1, look:[-70,30], lines:[
      'SNOW, AND CLOUD, AND THE WHOLE WORLD FAR BELOW',
      'AND SOMEWHERE UP THERE, A LONG WAY UP... HOME']}],
};
const VIS={lv:-1, spots:[], cur:null, still:0, t:0, k:0, cx:0, cy:0, hinted:false, duck:0};

function vistaReset(){
  VIS.lv=lv; VIS.cur=null; VIS.still=0; VIS.t=0; VIS.k=0; VIS.cx=0; VIS.cy=0;
  VIS.spots=(VISTAS[lv]||[]).map(s=>({...s, seen:false}));
}

const visMoveKey=()=>K['ArrowLeft']||K['ArrowRight']||K['KeyA']||K['KeyD']||K['Space']||K['ArrowUp']||K['KeyW']||K['ArrowDown']||K['KeyS'];
const visAt=s=>Math.abs(P.x+P.w/2-s.x)<20&&Math.abs(P.y+P.h-s.y)<8;
const visLineSpan=i=>[70+i*240, 70+i*240+220];          // when each thought is on screen

function updateVistas(){
  if(VIS.lv!==lv) vistaReset();
  if(mode!=='play'||paused||gameover||!VIS.spots.length){ VIS.k=0; VIS.cur=null; VIS.cx=VIS.cy=0; visDuck(0); return; }
  const calm=P.grnd&&Math.abs(P.vx)<0.05&&!visMoveKey();
  if(VIS.cur){
    const s=VIS.cur;
    if(!calm||!visAt(s)){ VIS.k=Math.max(0,VIS.k-0.06); if(VIS.k===0){ VIS.cur=null; VIS.t=0; } }   // he moves on: the world comes back
    else { VIS.t++; VIS.k=Math.min(1,VIS.k+1/50);
      if(!s.seen&&VIS.t>=visLineSpan(s.lines.length-1)[1]) s.seen=true; }
  } else {
    const s=VIS.spots.find(q=>!q.seen&&visAt(q));
    if(s&&calm){ if(++VIS.still>=60){ VIS.cur=s; VIS.t=0; VIS.still=0; P.dir=s.face; toastT=0; } }
    else VIS.still=0;
    // the first one he comes near: say what to do
    if(!VIS.hinted&&toastT<=0){ const n=VIS.spots.find(q=>!q.seen&&Math.abs(P.x+P.w/2-q.x)<46&&Math.abs(P.y+P.h-q.y)<30);
      if(n){ VIS.hinted=true; showToast('A GOOD VIEW. STAND STILL A MOMENT TO TAKE IT IN',220); } }
  }
  const e=VIS.k*VIS.k*(3-2*VIS.k), L=VIS.cur?VIS.cur.look:[0,0];
  VIS.cx=L[0]*e; VIS.cy=L[1]*e;
  visDuck(e);
}
function visDuck(e){ const d=Math.round(e*20)/20; if(d!==VIS.duck){ VIS.duck=d; SND.duck&&SND.duck(d*0.6); } }

// the faint glint that marks a spot: a few warm motes drifting up off the ground
function drawVistaMarks(){
  for(const s of VIS.spots){ if(s.seen||s===VIS.cur) continue;
    for(let i=0;i<3;i++){ const ph=(frame*0.6+i*40)%120, a=Math.sin(ph/120*Math.PI);
      if(a<0.2) continue;
      ctx.fillStyle=a>0.7?'#ffe8c0':'#c89060';
      ctx.fillRect(Math.round(s.x-6+i*6+Math.sin((frame+i*50)*0.04)*2), Math.round(s.y-2-ph*0.18), 1, 1); } }
}

function drawVistaOverlay(){
  if(VIS.k<=0) return;
  const e=VIS.k*VIS.k*(3-2*VIS.k), h=Math.round(26*e);
  ctx.fillStyle='#000'; ctx.fillRect(0,0,VW,h); ctx.fillRect(0,VH-h,VW,h);
  const s=VIS.cur; if(!s) return;
  s.lines.forEach((ln,i)=>{ const [a,b]=visLineSpan(i), t=VIS.t; if(t<a||t>=b) return;
    const al=Math.min(1,(t-a)/30,(b-t)/30)*e; if(al<=0) return;
    ctx.globalAlpha=al; pxc(ln,VH-16,'#ffd8a8'); ctx.globalAlpha=1; });
}
