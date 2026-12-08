// ═══════════════════════════════════════════
//  HOMEBOUND: the game itself, plugged into the engine
// ═══════════════════════════════════════════
// The level list, how each level behaves (its hooks into the engine's frame), the scrap-and-parts goal,
// the HUD, the end-of-level screens, Level 7's checkpoints and passwords. Loaded after every level file.

// ── Each level's own state, made when it starts (see the behaviours below) ──
let J1=null, E=null, D=null, S5=null, M6=null, T7=null, H7=null;      // Q8 lives in levelq.js
let partsFound=[];                                                    // the Kestrel's parts recovered so far
try{ localStorage.removeItem('homebound-save'); }catch(e){}          // old save format

const BG = buildBackground();
const TERRAIN = buildTerrain(L1); paintCityEdge(TERRAIN);      // the city begins at the end of the jungle

// ── How each level behaves ──
// The engine calls these hooks at fixed points of every frame (engine/core.js, and the list in ARCHITECTURE.md).
// A level points at one with L.play; a level that mixes two kinds of thing (the shore has hoarders) says so here.
const scrapCheck=()=>{ if(unlocked&&orbs.filter(q=>q.got).length<CUR.need) unlocked=false; };   // a hoarder took some back
const enemyGlow=(cx,cy)=>{ ctx.save(); ctx.translate(-cx,-cy); const gt=frame-overAt; if(grabbing()) drawGrab(gt); drawEnemyGlows(E); if(grabbing()) drawGrabGlow(gt); ctx.restore(); };

const PLAY_JUNGLE={                                      // Level 1: the jelly follows, then catches him; the storm at the end
  start(L){ J1=makeJungle(L); },
  tick(){ if(gameover&&win) jungleWin(J1,frame-overAt); },   // the jelly comes to him at the end, if it never caught him
  update(){ updateJungle(J1); },
  drawBackground(){ const vt=Math.max(0,Math.min(1,(camX-1250)/700)); drawBackground(ctx,BG,camX,camY,CAM_MAXY,vt*vt*(3-2*vt)); },
  drawWorld(){ drawJungleWorld(J1); },
  drawWeather(){ if(gameover&&win) drawJungleStorm(frame-overAt); },
  drawCaption(){ if(J1.late&&gameover) drawJellyCaption(frame-overAt); },
  rain(){ if(gameover&&win) return [Math.min(1,(frame-overAt)/60)*0.9,false]; },
  endDelay:()=>J1.late?JELLY_LATE_END:150,                    // a beat for the storm
};
const PLAY_CITY={                                        // Levels 2 and 3: hoarder crabs, sentinels, the dark; the hand from the deep
  start(L){ E=makeEnemies(L); },
  tick(){ if(grabbing()) updateGrab(frame-overAt); },
  update(){ updateEnemies(E); updateLooseOrbs(); scrapCheck(); },
  drawBackground(){ drawBackground(ctx,CUR.bg,camX,camY,CAM_MAXY,0); },
  drawWorld(){ drawEnemies(E); },
  hidePlayer:()=>grabbing()&&frame-overAt>215,
  drawWorldFront(){ drawCovers(E); },
  drawLight(cx,cy){ if(CUR.dark) drawLighting(cx,cy); },
  drawGlow:enemyGlow,
  drawTop(){
    if(grabbing()){ const t=frame-overAt;
      if(t>100&&t<215){ const w=textW('SOMETHING DOWN THERE HAS HOLD OF YOU!')+8; ctx.fillStyle='rgba(4,8,18,0.8)'; ctx.fillRect((VW-w)>>1,36,w,11); pxc('SOMETHING DOWN THERE HAS HOLD OF YOU!',39,'#ff8a7a'); }
      if(t>190){ ctx.fillStyle=`rgba(0,1,4,${Math.min(1,(t-190)/60).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); } }
  },
  rain(){ if(lv===1&&LEVEL===L2) return [0.45,false]; },
  endDelay:()=>LEVEL.abyss?GRAB_END:50,
};
const PLAY_DEEP={                                        // Level 4: swimming in the dark, air, the torch, the dawn
  start(L){ D=makeDeep(L); },
  tick(){ updateDeepWorld(D); },
  move(){ updateDeep(D); },                              // its own movement: swimming, not walking
  drawBackground(){ drawDeepBackground(CUR.bg,camX,camY); },
  drawWorld(){ drawDeepWorld(D); },
  drawWorldFront(){ drawIntroHand(D); },
  drawLight(cx,cy){ drawLighting4(cx,cy,D); drawDeepOverlay(D,cx,cy); },
  drawHUD(){ drawDeepHUD(D); },
  endDelay:()=>250,
};
const PLAY_SHORE={                                       // Level 5: run from the Bloom, pull the levers; hoarders on the sand
  start(L){ E=makeEnemies(L); S5=makeShore(L); },
  key(e){ if(S5.intro>0&&!e.repeat&&['Space','ArrowUp','KeyW','Enter'].includes(e.code)) S5.skipReq=true; },
  hold:()=>shoreHold(S5),
  speed:()=>shoreSpeed(),
  camX:()=>P.x-VW/2+P.w/2-35+VIS.cx,                     // a little ahead of him: see what's coming
  update(){ updateEnemies(E); updateLooseOrbs(); scrapCheck(); updateShore(S5); if(S5.lost) return true; },
  drawBackground(){ drawShoreBackground(CUR.bg,camX,camY); },
  drawWorld(){ drawShoreWorld(S5); drawEnemies(E); },
  drawWorldFront(){ drawDayBeams(E); drawCovers(E); },
  drawLight(){ drawShoreTint(); },
  drawGlow:enemyGlow,
  hideToast:()=>S5.intro>0||S5.lost>0,
  drawHUD(){ drawShoreHUD(S5); },
  drawOverlay(){ drawShoreOverlay(S5); },
};
const mtOnTop=()=>P.y+P.h<=202&&P.x>240;                 // on the summit shelf: frame him with the giant's eye
const PLAY_MOUNTAIN={                                    // Level 6: the climb; wind, ice, vents, the jelly rafts
  start(L){ M6=makeMountain(L); M6.helpers=makeHelpers(L); },
  hold:()=>mountainHold(M6),
  onIce:()=>mtOnIce(),
  wind:()=>mountainWind(),
  camX:()=>mtOnTop()?Math.min(P.x-70,Math.max(P.x-VW/2+P.w/2,300)):P.x-VW/2+P.w/2+VIS.cx,
  camY:()=>mtOnTop()?42:P.y-VH*0.55+VIS.cy,
  update(){ updateMountain(M6); updateHelpers(M6.helpers); },
  drawBackground(){ drawMountainBackground(CUR.bg,camX,camY); },
  drawWorld(){ drawMountainWorld(M6); drawHelpers(M6.helpers); },
  drawFG(){ drawMountainNear(); drawMountainFore(); },   // the palms and ferns are nearer than he is: he walks behind them
  drawLight(){ drawMountainTint(); },
  drawHUD(){ drawMountainHUD(M6); },
  drawOverlay(){ if(!gameover) drawMountainOverlay(M6); },
};
const PLAY_TOWER={                                       // Level 7: the belly's turning column, and the chase down the leg
  start(L){ T7=makeTower(L); },
  hold:()=>towerHold(T7),
  beforeStep(){ T7.feet0=P.y+P.h; towerColliders(T7); },
  camY:()=>P.y-VH*(LEVEL.chase?0.42:0.55)+VIS.cy,
  camera(){ T7.view=P.x+P.w/2; camX=T7.view-VW/2; },
  update(){ updateTower(T7); if(!T7||T7.transit||T7.caught) return true; },
  preDraw(){ if(T7.shake>0){ const k=T7.shake*0.35; ctx.translate(Math.round((Math.random()-0.5)*k),Math.round((Math.random()-0.5)*k)); } },
  drawBackground(){ drawTowerBackground(CUR.bg,camY); },
  drawTerrain(){ drawTower(T7); },
  hidePlayer:()=>T7.transit&&T7.transit.t>6,
  drawFG(){ drawTowerFG(T7); },
  drawHUD(){ drawTowerHUD(T7); },
  restart(){ if(LEVEL.chase){ enterChase(); return true; } },   // the chase is a checkpoint
};
const PLAY_HEART={                                       // Level 7: the heart's four prism rooms
  start(L){ H7=makeHeart(L); },
  hold:()=>heartHold(H7),
  downTaken:()=>H7.eat,
  camera(){ heartCamera(H7); },                          // the column turns; he stays in the middle
  update(){ updateHeart(H7); if(gameover) return true; },
  drawBackground(cx,cy){ drawHeartBackground(H7,cx,cy); },
  drawWorld(){ drawHeartWorld(H7); },
  drawHUD(){ drawHeartHUD(H7); },
};
const PLAY_COURT={                                       // Level 7: the giant's foot, and the Crab Queen's court; the finale
  start(L){ Q8=makeCourt(L); },
  hold:()=>courtHold(Q8),
  downTaken:()=>Q8.eat,
  camera(){ if(Q8.shake>0) camX+=(Math.random()-0.5)*Q8.shake*0.3; },
  update(){ updateCourt(Q8); return true; },
  drawBackground(cx){ drawCourtBackground(Q8,cx); },
  drawWorld(){ drawCourtWorld(Q8); },
  drawFG(){ drawCourtFG(Q8); },
  hideHUD:()=>Q8.phase==='finale'||(Q8.phase==='grab'&&Q8.pt>=330),
  drawHUD(){ drawCourtHUD(Q8); },
  hidePauseBtn:()=>Q8.phase==='finale',
  restart(){ enterCourt(); return true; },               // the court is a checkpoint
  final:true,                                            // the end of the game: no replaying it from the end screen
};
L1.play=PLAY_JUNGLE; L2.play=PLAY_CITY; L3.play=PLAY_CITY; L4.play=PLAY_DEEP; L5.play=PLAY_SHORE; L6.play=PLAY_MOUNTAIN;
L7.play=PLAY_TOWER; L7C.play=PLAY_TOWER; L7H.play=PLAY_HEART; L7F.play=PLAY_COURT; L7Q.play=PLAY_COURT;
L7.wrapX=true; L7C.wrapX=true;                           // the belly and the leg are columns: their left and right edges join
L7.noChute=true; L7F.noChute=true; L7Q.noChute=true;     // no room for the canopy in the belly, nor at the Queen's foot and court

// ── The levels, in order ──
const VISTAS={                        // places to stop and look (engine/vistas.js), by level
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

LEVELS.push(
  {L:L1, part:0, need:25, num:1, name:'THE JUNGLE', bg:BG, terrain:TERRAIN, hint:'ARROWS MOVE. UP OR SPACE JUMPS', song:'jungle', bridge:'city'},
  {L:L2, part:1, need:25, num:2, name:'THE DROWNED CITY', password:'BRINE', hint:'THE STREETS ARE FLOODED. STAY HIGH', song:'city', bridge:'palace',
   build(){ this.bg=buildCityBackground(); this.terrain=buildCityTerrain(L2); paintRoofHut(this.terrain); Object.assign(this,buildLightmap(L2)); }},
  {L:L3, part:6, need:25, num:3, name:'THE SUNKEN PALACE', password:'CROWN', hint:'HOARDERS WANT YOUR SCRAP. JUMP ON THEIR SHELLS', song:'palace',
   build(){ if(!LEVELS[1].bg) LEVELS[1].build(); this.bg=LEVELS[1].bg; this.terrain=buildPalaceTerrain(L3); Object.assign(this,buildLightmap(L3)); }},
  {L:L4, part:5, need:20, num:4, name:'THE DEEP', password:'ABYSS', hint:'SWIM WITH JUMP. HOLD IT TO KEEP KICKING', song:'deep',
   build(){ this.bg=buildDeepBackground(); this.terrain=buildCaveTerrain(L4); this.dark=buildCaveDark(L4); this.rim=L4.rim; }},
  {L:L5, part:2, need:18, num:5, name:'THE SHORE', password:'DUNES', hint:'PULL THE THREE LEVERS. FREE THE LANDING GEAR', song:'shore', bridge:'mountain',
   build(){ this.bg=buildShoreBackground(); this.terrain=buildShoreTerrain(L5); }},
  {L:L6, part:4, need:22, num:6, name:'THE MOUNTAIN', password:'PEAKS', hint:'CLIMB. IF YOU FALL, THE CHUTE WILL CATCH YOU', song:'mountain',
   build(){ this.bg=buildMountainBackground(); this.terrain=buildMountainTerrain(L6); }},
  {L:L7, part:3, need:12, num:7, name:'THE BELLY OF THE BEAST', password:'BELLY', hint:'DOWN INTO THE GIANT. MOVE WITH ITS HEARTBEAT', song:'belly',
   build(){ this.bg=buildTowerBackground(); this.tex=buildTowerTex(); this.terrain=document.createElement('canvas'); }},
);
LEVELS.forEach((L,i)=>{ if(VISTAS[i]) L.vistas=VISTAS[i]; });
if(TOUCH) LEVELS[0].hint='USE THE PADS TO MOVE AND JUMP';

function drawScrap(o){
  if(o.got||(o.cool>0&&(o.cool>>1)&1)) return;
  if(o.x+12<camX||o.x>camX+VW||o.y+12<camY||o.y>camY+VH) return;
  const f=Math.floor(frame/5+o.x*0.1)&7, bob=Math.round(Math.sin(frame*0.05+o.x*0.3));
  ctx.drawImage(SCRAP[o.type][f],o.x-2,o.y-1+bob);
}

function drawHUD(){
  ctx.fillStyle='#040812';ctx.fillRect(0,0,VW,11);
  ctx.fillStyle='#1a4a88';ctx.fillRect(0,10,VW,1);
  px('SCORE',2,2,'#44ccff');
  px(String(score).padStart(6,'0'),26,2,'#fff');
  const got=orbs.filter(o=>o.got).length;
  if(!LEVEL.chase&&!Q8){ ctx.drawImage(SCRAP[0][(frame/6|0)&7],226,0);
  px(`${got}/${CUR.need}`,239,3,got>=CUR.need?'#7aff9a':'#fff'); }
  px('PARTS',118,2,'#f0a040'); px(`${partsFound.length}/7`,144,2,'#fff');
  // minimap
  ctx.fillStyle='#040810';ctx.fillRect(0,193,VW,7);
  ctx.fillStyle='#111c44';ctx.fillRect(0,193,VW,1);
  orbs.forEach(o=>{if(o.got||o.eaten)return;ctx.fillStyle='#8a7a5a';ctx.fillRect((o.x/WW*VW)|0,195+((o.y/WH)*3|0),1,1);});
  ctx.fillStyle=unlocked?'#f0a040':'#5a5468';ctx.fillRect((LEVEL.exit.x/WW*VW)|0,194,1,5);
  ctx.fillStyle='#ffcc66';ctx.fillRect((P.x/WW*VW)|0,194+((P.y/WH)*3|0),2,2);
}

// what the arrow points at, level by level
function guideTarget(){
  if(gameover||paused||Q8||H7||(T7&&LEVEL.chase)||VIS.k>0) return null;
  if(E&&E.lever&&E.king&&E.king.hinted&&!E.lever.on) return {x:E.lever.x, y:E.lever.y-18};   // the palace: the lever the King can't resist
  if(!unlocked) return null;
  const ex=LEVEL.exit;
  if(T7){ const d=uDist(ex.x,T7.view), on=Math.cos(d/TC*Math.PI*2)>0.2;                        // round the column
    return {x:camX+(on?mx(ex.x,0):(d>0?VW+60:-60)), y:ex.y-24}; }
  return {x:ex.x, y:ex.y-24};
}

// Level 7 is long: the chase and the court are checkpoints, and their passwords bring you straight back to them
const STAGES={ chase:{name:'DOWN THE LEG', pw:'CHASE', hint:''},
               court:{name:'THE QUEEN\'S COURT', pw:'QUEEN', hint:''} };
let stageBan=null;
function checkpointsReached(){ return parseInt(SAVE.get('checkpoints'))||0; }          // saved as homebound-checkpoints
function stageCheckpoint(k){ const n=k==='court'?2:1; if(n>checkpointsReached()) SAVE.set('checkpoints',n);
  stageBan={...STAGES[k],k,f0:frame}; if(STAGES[k].hint) showToast(STAGES[k].hint,240); }

function drawLevelBanner(bf=frame){ drawBanner(`LEVEL ${CUR.num}`,CUR.name,CUR.password?`PASSWORD  ${CUR.password}`:'',bf); }

// ── The game's hooks into the engine ──
Object.assign(GAME,{
  id:'homebound',                       // save keys: homebound-best, homebound-checkpoints
  titleSong:'jungle',
  plannedLevels:7,
  opening(){ startIntro(); },           // a new game opens with the crash
  newRun(n){ partsFound=LEVELS.slice(0,n).map(L=>L.part); },   // starting at level n: the parts before it count as found
  onBeginLevel(){ stageBan=null; },
  onReset(){ E=null; D=null; S5=null; M6=null; T7=null; H7=null; Q8=null; J1=null; partUnlockAt=-999; },
  onPlayerReset(){ P.unseen=0; },
  // collecting scrap, and reaching the part at the exit
  goal(){
    orbs.forEach(o=>{
      if(!o.got&&!o.lost&&!(o.cool>0)&&ov(P.x,P.y,P.w,P.h,o.x-1,o.y,8,11)){
        o.got=true;o.loose=false;if(!o.scored){score+=200;o.scored=true;}burst(o.x+3,o.y+5,'#ffc060',6);burst(o.x+3,o.y+5,'#d8e0f0',5);SND.sfx('scrap');
        if(!unlocked&&orbs.filter(q=>q.got).length>=CUR.need){
          unlocked=true; partUnlockAt=frame; SND.sfx('orb');
          showToast(`ENOUGH SCRAP! REPAIR THE ${SHIP_PARTS[CUR.part].name}`,180);
        }
      }
    });

    const ex=LEVEL.exit;
    if(LEVEL.chase) return;
    if(T7&&unlocked&&ov(P.x,P.y,P.w,P.h,ex.x-9,ex.y-16,18,16)){ enterHeart(); return; }   // through the great valve, into the heart
    if(S5&&shoreBlocked(S5)&&ov(P.x,P.y,P.w,P.h,ex.x-9,ex.y-16,18,16)){
      if(frame-nagAt>150){ nagAt=frame; const n=S5.locks.filter(v=>!v).length;
        showToast(`STILL CLAMPED. ${n} LEVER${n>1?'S':''} MISSED`,120); SND.sfx('drop'); }
    } else if(ov(P.x,P.y,P.w,P.h,ex.x-9,ex.y-16,18,16)&&!unlocked){
      if(frame-nagAt>150){ nagAt=frame; const n=CUR.need-orbs.filter(q=>q.got).length;
        showToast(LEVEL.tower?`THE VALVE STAYS SHUT. ${n} MORE SCRAP NEEDED`:`TOO DAMAGED. ${n} MORE SCRAP NEEDED`,120); SND.sfx('drop'); }
    } else if(ov(P.x,P.y,P.w,P.h,ex.x-9,ex.y-16,18,16)){
      gameover=true; win=true; overAt=frame; P.vx=0;
      if(!partsFound.includes(CUR.part)&&!LEVEL.tower) partsFound.push(CUR.part);
      const got=orbs.filter(o=>o.got).length;
      score+=1000+(got===orbs.length?5000:0);
      burst(ex.x,ex.y-8,'#ffc060',24); burst(ex.x,ex.y-8,'#ffffff',12); SND.sfx('win');
    }
  },
  drawPickups(){
    if(!(gameover&&win)&&!T7&&!H7&&!Q8) drawPartPickup(CUR.part,LEVEL.exit.x,LEVEL.exit.y-1,!unlocked,CUR.need-orbs.filter(q=>q.got).length);
    if(!T7&&!H7) orbs.forEach(drawScrap);
  },
  drawHUD:()=>drawHUD(),
  drawBanners(){
    const bf=S5?S5.banner+80:frame;
    if(bf>=0&&bf<200&&!gameover&&!paused) drawLevelBanner(bf);
    if(stageBan&&frame-stageBan.f0<240&&!gameover&&!paused&&!(frame-stageBan.f0>200&&(frame&2))){            // a slim strip: out of the way of speech and the fight's coaching
      const s1='CHECKPOINT', s2=`PASSWORD ${stageBan.pw}`, w=textW(s1)+textW(s2)+22, x=(VW-w)>>1;
      ctx.fillStyle='rgba(2,4,12,0.85)'; ctx.fillRect(x,22,w,11); ctx.fillStyle='#ff6ae0'; ctx.fillRect(x,22,w,1); ctx.fillRect(x,32,w,1);
      px(s1,x+6,25,'#8affff'); px(s2,x+16+textW(s1),25,'#ffc060'); }
  },
  guide:()=>guideTarget(),
  // the end of a level: the ship screen (or the story's own), the score, the next password, what to press
  drawEnd(t){
    const got=orbs.filter(o=>o.got).length;
    if(Q8) drawCourtEnd(t); else if(H7) drawHeartEnd(t); else if(T7&&LEVEL.chase) drawChaseEnd(t); else if(T7) drawTowerEnd(t); else drawShipScreen(partsFound,CUR.part,t);
    if(!LEVEL.chase&&!Q8) pxc(`SCRAP SALVAGED ${got}/${orbs.length}`,140,'#ffc060');
    const fin=Q8&&win;                                                    // the very end: just THE END, then home to the title
    if(fin){ if(t>60&&(blink>>4)&1) pxc(TOUCH?'TAP FOR TITLE':'FIRE FOR TITLE',174,'#6a7498'); if(t===600) advance(); return; }
    pxc(`SCORE ${score}`,150,'#ffffff');
    const last=lv===LEVELS.length-1;
    if(last&&t>30) pxc(LEVEL.abyss?'THROWN OUT LIKE A PEST... INTO THE DEEP':LEVEL.dawn?'OUT TOWARDS THE DAWN... TO BE CONTINUED':LEVEL.shore?'ALONG THE SHORE... TO BE CONTINUED':LEVEL.mountain?'INTO THE GIANT... TO BE CONTINUED':LEVEL.court?'BUT THE QUEEN IS STILL OUT THERE...':LEVEL.chase?'THE QUEEN IS WAITING... TO BE CONTINUED':LEVEL.heart?'BUT SOMETHING IS WATCHING... TO BE CONTINUED':LEVEL.tower?'INTO THE HEART... TO BE CONTINUED':'TO BE CONTINUED...',162,'#ff6ae0');
    else if(t>30&&LEVELS[lv+1].password) pxc(`NEXT LEVEL PASSWORD: ${LEVELS[lv+1].password}`,162,'#ffc060');
    if(t>60&&(blink>>4)&1) pxc(TOUCH?(last?'TAP FOR TITLE':'TAP TO CONTINUE'):(last?'FIRE FOR TITLE':'FIRE TO CONTINUE'),174,'#ffffff');
    if(t>60) pxc(TOUCH?'DOWN TO REPLAY LEVEL':'R TO REPLAY LEVEL',184,'#6a7498');
  },
  drawTitle:t=>drawTitle(t),
  menuBackdrop(t){ drawBackground(ctx,BG,900+Math.sin(t*0.0012)*700,CAM_MAXY-50,CAM_MAXY); },
  password(word){                       // Level 7's checkpoints
    if(word==='QUEEN'){ SND.start(); SND.sfx('orb'); startAt(6); enterCourt(); return true; }   // checkpoint: straight to the Queen's court
    if(word==='CHASE'){ SND.start(); SND.sfx('orb'); startAt(6); enterChase(); return true; }   // checkpoint: straight to the chase down the leg
  },
  morePasswords(i,rows){ const cp=checkpointsReached();
    if(i===LEVELS.length-1){ if(cp>=1) rows.push(['   '+STAGES.chase.name,STAGES.chase.pw]); if(cp>=2) rows.push(['   '+STAGES.court.name,STAGES.court.pw]); } },
});

// ── Start ──
CUR=LEVELS[0]; SPAWN=L1.spawn;
reset();
startEngine();
