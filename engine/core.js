// ═══════════════════════════════════════════
//  The engine: screen, text, state, and the frame
// ═══════════════════════════════════════════
// One canvas at Amiga resolution (320×200), scaled up with crisp pixels. 60 updates a second, counted in frames.
// loop() → update() → draw(). The engine knows nothing about any particular game: the game fills in
// LEVELS and GAME (see game/homebound.js), and gives every level a behaviour, L.play, whose hooks the
// frame calls at fixed points. The hooks, in the order a frame calls them, are listed in ARCHITECTURE.md.
const SCALE = 3, VW = 320, VH = 200;
const c = document.getElementById('c');
c.width = VW*SCALE; c.height = VH*SCALE;
function fitScreen(){
  const coarse=matchMedia('(pointer:coarse)').matches, land=innerWidth>innerHeight;
  let aw=innerWidth, ah=innerHeight;
  if(coarse&&land){ const pw=Math.max(document.getElementById('padL').offsetWidth,document.getElementById('padR').offsetWidth);   // room for the side pads, measured
    aw-=2*Math.max(90,pw)+2*8+2*10+4; }
  else if(coarse) ah-=80;                                              // room for the pad underneath
  const sc=Math.max(1,Math.min(aw/VW, ah/VH));
  c.style.width=Math.floor(VW*sc)+'px'; c.style.height=Math.floor(VH*sc)+'px';
}
fitScreen();
addEventListener('resize',fitScreen);
addEventListener('orientationchange',()=>setTimeout(fitScreen,200));
const ctx = c.getContext('2d');
ctx.scale(SCALE, SCALE);
ctx.imageSmoothingEnabled = false;

const FRAME_MS = 1000/60;
const G = 0.50, JUMP = -8.5, WALK = 1.10, FRIC = 0.55, MAXFALL = 9;
let CAM_MAXY = WH - VH;

// ── 4×5 pixel font ────────────────────────
const F={
  A:'0110,1001,1111,1001,1001',B:'1110,1001,1110,1001,1110',
  C:'0111,1000,1000,1000,0111',D:'1110,1001,1001,1001,1110',
  E:'1111,1000,1110,1000,1111',F:'1111,1000,1110,1000,1000',
  G:'0111,1000,1011,1001,0111',H:'1001,1001,1111,1001,1001',
  I:'111,010,010,010,111',    J:'0111,0010,0010,1010,0110',
  K:'1001,1010,1100,1010,1001',L:'1000,1000,1000,1000,1111',
  M:'1001,1111,1111,1001,1001',N:'1001,1101,1011,1001,1001',
  O:'0110,1001,1001,1001,0110',P:'1110,1001,1110,1000,1000',
  Q:'0110,1001,1011,0110,0001',R:'1110,1001,1110,1010,1001',
  S:'0111,1000,0110,0001,1110',T:'111,010,010,010,010',
  U:'1001,1001,1001,1001,0110',V:'1001,1001,1001,0110,0100',
  W:'1001,1001,1111,1111,1001',X:'1001,0110,0110,0110,1001',
  Y:'101,101,010,010,010',    Z:'1111,0001,0110,1000,1111',
  '0':'0110,1011,1101,1001,0110','1':'010,110,010,010,111',
  '2':'0110,0001,0110,1000,1111','3':'1110,0001,0110,0001,1110',
  '4':'1001,1001,1111,0001,0001','5':'1111,1000,1110,0001,1110',
  '6':'0111,1000,1110,1001,0110','7':'1111,0001,0010,0100,0100',
  '8':'0110,1001,0110,1001,0110','9':'0110,1001,0111,0001,0110',
  ' ':'000,000,000,000,000',    '/':'001,001,010,100,100',
  '-':'000,000,111,000,000',    '!':'010,010,010,000,010', '?':'0110,1001,0010,0000,0010', "'":'1,1,0,0,0',
  '.':'000,000,000,000,010',    ':':'0,1,0,1,0',  ',':'00,00,00,01,10',
};
function px(text, x, y, col) {
  ctx.fillStyle = col||'#fff';
  for (const ch of text.toUpperCase()) {
    const rows = (F[ch]||F[' ']).split(',');
    rows.forEach((r,ry)=>{ for(let rx=0;rx<r.length;rx++) if(r[rx]==='1') ctx.fillRect(x+rx,y+ry,1,1); });
    x += rows[0].length+1;
  }
}
const textW = t => [...t.toUpperCase()].reduce((w,ch)=>w+(F[ch]||F[' ']).split(',')[0].length+1,0)-1;
const pxc = (t,y,col) => px(t, (VW-textW(t))>>1, y, col);
// scaled pixel text with a per-row colour gradient
function pxs(text,x,y,s,cols){
  for(const ch of text.toUpperCase()){
    const rows=(F[ch]||F[' ']).split(',');
    rows.forEach((r,ry)=>{ ctx.fillStyle=cols[ry]; for(let rx=0;rx<r.length;rx++) if(r[rx]==='1') ctx.fillRect(x+rx*s,y+ry*s,s,s); });
    x+=(rows[0].length+1)*s;
  }
}

// single pixels and Bresenham lines, in whatever space ctx is in
function plot(x,y,col){ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),1,1);}
function line(x0,y0,x1,y1,col){
  x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
  const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;
  ctx.fillStyle=col;
  for(;;){ctx.fillRect(x0,y0,1,1);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}
}

const HERO = buildHeroSprites();

// ── What the game plugs in ────────────────
// LEVELS: the game's levels in order, each {L (the level data), name, num, hint, password, song, bridge, vistas,
//   build() (paints bg and terrain the first time it's played), …anything else the game wants}.
// GAME: game-wide hooks and settings (id, titleSong, opening, newRun, onReset, goal, drawPickups, drawHUD,
//   drawBanners, guide, drawEnd, drawTitle, menuBackdrop, password, morePasswords, plannedLevels).
// MODES: full-screen modes other than play, title, password and level select (the intro, the bridges):
//   MODES[name]={update, draw, key(e), tap(e), rain()}.
const LEVELS=[], GAME={}, MODES={};
// the current level's behaviour; a level without one gets the plain engine: walk, jump, collect, exit
const NOPLAY={};
const levelPlay=()=>LEVEL.play||NOPLAY;

let lv=0, CUR=null;
function loadLevel(n){
  lv=n; CUR=LEVELS[n]; if(!CUR.terrain) CUR.build();
  LEVEL=CUR.L; WW=LEVEL.w; WH=LEVEL.h; CAM_MAXY=WH-VH; SPAWN=LEVEL.spawn;
}

// ── State ─────────────────────────────────
let mode='title', titleT=0, overAt=0;
const TOUCH=window.matchMedia&&matchMedia('(pointer: coarse)').matches;
const endDelay=()=>{ const B=levelPlay(); return B.endDelay?B.endDelay():50; };   // how long the end of a level plays before its screen
const canReplay=()=>gameover&&frame-overAt>endDelay()+60;
let scoreAtStart=0;
let nagAt=-999, unlocked=false;
let orbs, parts, score, gameover, win, frame, blink, camX, camY, toast, toastT;
const P={x:0,y:0,vx:0,vy:0,w:10,h:22,grnd:false,dir:1,anim:0,at:0,inv:0,drop:0,on:'',
         apexY:0,push:0,pushV:0};
let SPAWN = null;

function reset(){
  score=scoreAtStart; gameover=false; win=false; frame=0; blink=0; parts=[];
  orbs = LEVEL.orbs.map((o,i)=>({...o, got:false, type:(i*7+(o.x>>4))%4, cool:0, loose:false, scored:false}));
  if(GAME.onReset) GAME.onReset();                   // the game clears whatever the last level left behind
  { const B=levelPlay(); if(B.start) B.start(LEVEL); }    // and the level sets itself up
  unlocked=false; nagAt=-999;
  Object.assign(P,{x:SPAWN.x,y:SPAWN.y,vx:0,vy:0,grnd:false,dir:1,anim:0,at:0,inv:0,drop:0,on:'',
                   apexY:SPAWN.y,wet:false,push:0,pushV:0});
  abilities('reset');
  if(GAME.onPlayerReset) GAME.onPlayerReset();
  camX=Math.max(0,Math.min(WW-VW,SPAWN.x-VW/2)); camY=Math.max(0,Math.min(CAM_MAXY,SPAWN.y-VH*0.55));   // start framed on him
}
// reaching a level unlocks it (the level select offers every level up to the furthest one reached)
function beginLevel(n){ saveBest(n); paused=false; if(GAME.onBeginLevel) GAME.onBeginLevel(n); SND.setSong(LEVELS[n].song||'city'); loadLevel(n); vistaReset(); scoreAtStart=score; reset(); mode='play'; showToast(CUR.hint,240); }
function startAt(n){ if(GAME.newRun) GAME.newRun(n); score=0; saveBest(n); if(n===0&&GAME.opening){ GAME.opening(); return; } beginLevel(n); }   // a new game can open with a scene
function startGame(){ if(bestLevel()>0) openSelect(); else startAt(0); }
// end screen: continue to the next level (through its bridge scene, if it has one), or back to the title after the last one
function advance(){
  if(lv<LEVELS.length-1){ saveBest(lv+1); const br=LEVELS[lv].bridge; if(br) startBridge(br,lv+1); else beginLevel(lv+1); }
  else { mode='title'; titleT=0; SND.setSong(GAME.titleSong); }
}
function startEngine(){ requestAnimationFrame(loop); }

// Guidance, the same everywhere:
//   cyan line   how something works, or what to do (first time only)
//   warm line   the story: what's happening (marked with a leading ~)
//   yellow arrow  where to go next (the game says where: GAME.guide)
let toastStory=false;
function showToast(t,dur){ toastStory=t[0]==='~'; toast=toastStory?t.slice(1):t; toastT=dur||100; }

function burst(x,y,col,n){
  for(let i=0;i<n;i++) parts.push({x,y,vx:(Math.random()-0.5)*2.8,vy:(Math.random()-0.5)*2.8-0.8,life:14+Math.random()*22|0,col});
}

// ── Update (fixed 60fps) ──────────────────
// the rain's sound: the mode (a bridge scene) or the level decides how loud and how muffled
let rainKey='';
function rainNow(){
  const M=MODES[mode]; if(M) return M.rain?M.rain():[0,false];
  if(mode==='play'&&!paused){ const B=levelPlay(); if(B.rain){ const r=B.rain(); if(r) return r; } }
  return [0,false];
}
function update(){
  TL('tick');                                      // anonymous play log (off unless the game has one)
  { const [v,m]=rainNow(), key=v.toFixed(2)+m; if(key!==rainKey){ rainKey=key; SND.rain(v,m); } }
  { const M=MODES[mode]; if(M){ M.update(); frame++; return; } }
  if(mode==='title'||mode==='pass'||mode==='select'){ titleT++; frame++; if(passMsgT>0) passMsgT--; return; }
  if(paused){ titleT++; return; }
  frame++; blink=(blink+1)%60;
  if(toastT>0) toastT--;
  parts=parts.filter(p=>p.life>0);
  parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=0.1;p.life--;});
  if(levelPlay().tick) levelPlay().tick();                   // runs even after the level is over: endings play out here
  if(gameover) return;
  if(levelPlay().hold&&levelPlay().hold()) return;           // a held moment: a scene, a pause in the action, a respawn

  if(levelPlay().move) levelPlay().move(); else movePlayer(levelPlay());

  // camera: smooth follow on both axes
  updateVistas();                                                          // a place to stop and look: the camera drifts out to the view
  { const B=levelPlay(), tx=B.camX?B.camX():P.x-VW/2+P.w/2+VIS.cx, ty=B.camY?B.camY():P.y-VH*0.55+VIS.cy;
    camX+=(tx-camX)*(VIS.k>0?0.03:0.10);
    camY+=(ty-camY)*(VIS.k>0?0.03:0.08); }
  camX=Math.max(0,Math.min(WW-VW,camX));
  camY=Math.max(0,Math.min(CAM_MAXY,camY));
  if(levelPlay().camera) levelPlay().camera();               // the last word on the camera

  if(levelPlay().update&&levelPlay().update()) return;       // the level's own world; true stops the frame here
  if(GAME.goal) GAME.goal();                       // pickups, the exit, winning
}

// ── Draw ──────────────────────────────────
function draw(){
  { const M=MODES[mode]; if(M){ M.draw(); return; } }
  if(mode==='title'){ GAME.drawTitle(titleT); return; }
  if(mode==='pass'){ drawPass(titleT); return; }
  if(mode==='select'){ drawSelect(titleT); return; }
  const B=levelPlay(), cx=Math.round(camX), cy=Math.round(camY);
  if(B.preDraw) B.preDraw();                                          // e.g. shaking the screen
  if(B.drawBackground) B.drawBackground(cx,cy);
  else { ctx.fillStyle='#000'; ctx.fillRect(0,0,VW,VH); }
  if(LEVEL.water) drawWaterBack(cx,cy);
  const vh=Math.min(VH,WH-cy);                       // the camera can sink below the level in the ending
  if(vh<VH){ ctx.fillStyle='#010308'; ctx.fillRect(0,vh,VW,VH-vh); }
  if(B.drawTerrain) B.drawTerrain(cx,cy,vh); else ctx.drawImage(CUR.terrain,cx,cy,VW,vh,0,0,VW,vh);

  ctx.save();
  ctx.translate(-cx,-cy);                            // world space from here
  if(GAME.drawPickups) GAME.drawPickups();
  parts.forEach(p=>{ctx.globalAlpha=Math.min(1,p.life/32);ctx.fillStyle=p.col;ctx.fillRect(p.x|0,p.y|0,2,2);});
  ctx.globalAlpha=1;
  if(B.drawWorld) B.drawWorld();
  if(!(B.hidePlayer&&B.hidePlayer())) { abilities('drawBack'); drawPlayer(); abilities('drawFront'); }
  drawVistaMarks();
  if(B.drawWorldFront) B.drawWorldFront();
  ctx.restore();                                     // screen space from here
  if(B.drawFG) B.drawFG(cx,cy);                      // things nearer than he is
  if(B.drawLight) B.drawLight(cx,cy);                // darkness, lamps, tints
  if(B.drawGlow) B.drawGlow(cx,cy);                  // things that glow through the dark
  if(LEVEL.water) drawWaterFront(cx,cy);
  if(B.drawWeather) B.drawWeather();
  if(GAME.drawBanners) GAME.drawBanners();

  { const g=GAME.guide?GAME.guide():null; if(g) drawGuideArrow(g.x,g.y); }
  if(!(B.hideHUD&&B.hideHUD())&&GAME.drawHUD) GAME.drawHUD();
  if(B.drawHUD&&!gameover) B.drawHUD();
  if(toastT>0&&!gameover&&!paused&&!(B.hideToast&&B.hideToast())){ const w=textW(toast)+8; ctx.fillStyle='rgba(4,8,18,0.8)'; ctx.fillRect((VW-w)>>1,170,w,11); pxc(toast,173,toastStory?'#ffd8a8':'#8affff'); }
  if(B.drawCaption) B.drawCaption();
  drawVistaOverlay();
  if(!gameover&&!(B.hidePauseBtn&&B.hidePauseBtn())) drawPauseBtn();
  if(B.drawOverlay) B.drawOverlay();
  if(paused) drawPause(titleT);
  if(B.drawTop) B.drawTop();                         // over everything, even the pause menu
  if(gameover&&frame-overAt>endDelay()&&GAME.drawEnd) GAME.drawEnd(frame-overAt-endDelay());
}

// ── Main loop ─────────────────────────────
let acc=0, prevT=0;
function loop(now){
  requestAnimationFrame(loop);
  if(!prevT){prevT=now;return;}
  acc+=now-prevT; prevT=now;
  if(acc>FRAME_MS*4) acc=FRAME_MS;
  while(acc>=FRAME_MS){update();acc-=FRAME_MS;}
  // start every frame from a clean slate, so one drawing error can never leave the screen shifted or smeared
  ctx.setTransform(SCALE,0,0,SCALE,0,0); ctx.globalAlpha=1; ctx.setLineDash([]);
  try{ draw(); } catch(err){ console.error(err); }
}
