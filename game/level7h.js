// ── Level 7, the heart: under the stair, the giant's heart. Four chambers, and in each one its wiring is cut: loose wires
// fizz and spark, and the heart stutters. A severed nerve still throws out light. Turn the prisms to carry that light across
// the break to the chamber's crystal: red, blue, yellow, green. Mend all four and their light runs together, white, and the heart opens.
const HEART_COL={red:'#ff4a4a',blue:'#4a8aff',yellow:'#ffd84a',green:'#5aff7a'};
const HEART_DIM={red:'#6a2a2a',blue:'#2a3a6a',yellow:'#6a5a2a',green:'#2a5a34'};
const HDX=[1,0,-1,0], HDY=[0,1,0,-1];          // E S W N
// Rooms are 320×200 on a 3×2 grid; each room's 20×12 map of 16px cells starts 8px down.
// '#' solid, '=' ledge you can jump up through, '.' air. Prisms: o is which way the long face looks (0 NE, 1 SE, 2 SW, 3 NW).
const HEART_ROOMS=[
  { id:'red', rx:0, ry:0, src:{c:6,r:1,d:1}, crystal:{c:15,r:10}, prisms:[{c:6,r:10,o:2}], map:[
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#...................',
    '#...................',
    '#...................',
    '####################']},
  { id:'blue', rx:2, ry:0, src:{c:14,r:1,d:1}, crystal:{c:6,r:3}, prisms:[{c:14,r:9,o:1},{c:6,r:9,o:2}], map:[
    '####################',
    '#..................#',
    '#.....#............#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '...................#',
    '...................#',
    '......#.......#....#',
    '####################']},
  { id:'yellow', rx:0, ry:1, src:{c:3,r:1,d:1}, crystal:{c:6,r:4}, prisms:[{c:3,r:8,o:2},{c:14,r:8,o:1},{c:14,r:4,o:0}], map:[
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#.....#........===.#',
    '#..................#',
    '#................==#',
    '#...................',
    '#.===....#...===....',
    '#........#..........',
    '####################']},
  { id:'green', rx:2, ry:1, src:{c:18,r:10,d:2}, crystal:{c:8,r:10}, prisms:[{c:12,r:10,o:2},{c:12,r:5,o:0},{c:4,r:5,o:3},{c:4,r:10,o:2}], map:[
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#===.........===...#',
    '#..................#',
    '.....===.......==..#',
    '...................#',
    '...................#',
    '####################']},
  { id:'hub', rx:1, ry:0, map:[
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '....................',
    '....................',
    '....................',
    '#####========#######']},
  { id:'hub2', rx:1, ry:1, map:[
    '#####........#######',
    '#..................#',
    '#....===...........#',
    '#..................#',
    '#..................#',
    '#....===...........#',
    '#..................#',
    '#..................#',
    '.....===............',
    '....................',
    '....................',
    '####################']},
];
const HEART_CORE={x:488, y:330};
const hCell=(R,c,r)=>({x:R.rx*320+c*16, y:R.ry*200+8+r*16});
const L7H = (()=>{
  const L=newLevel(960,400,{x:-9999,y:-9999}); L.heart=true; L.spawn={x:483,y:30};
  for(const R of HEART_ROOMS){
    if(R.map.length!==12||R.map.some(s=>s.length!==20)) throw new Error('heart map '+R.id);
    R.map.forEach((row,r)=>{ let c=0;
      while(c<20){ const ch=row[c]; if(ch==='.'){ c++; continue; } let e=c; while(e<20&&row[e]===ch) e++;
        const p=hCell(R,c,r); if(ch==='#') L.solids.push({x:p.x,y:p.y,w:(e-c)*16,h:16,t:'g'}); else L.plats.push({x:p.x,y:p.y,w:(e-c)*16,h:8,t:'p'});
        c=e; } });
  }
  // the flesh between rooms: a margin above and below each row of rooms, open only where the hub's shaft drops through
  L.solids.push({x:0,y:0,w:960,h:8,t:'g'}, {x:0,y:392,w:960,h:8,t:'g'});
  L.solids.push({x:0,y:192,w:400,h:16,t:'g'}, {x:528,y:192,w:432,h:16,t:'g'});
  L.colliders=[...L.solids,...L.plats];
  return L;
})();

// ── Art ──
function buildHeartTerrain(){
  const W=960, H=400, p=new Pix(W,H), N=noise2(91,W), N2=noise2(92,W);
  const solid=new Uint8Array(W*H), ledge=new Uint8Array(W*H);
  for(const s of L7H.solids) for(let y=s.y;y<s.y+s.h;y++) for(let x=s.x;x<s.x+s.w;x++) solid[y*W+x]=1;
  for(const s of L7H.plats) for(let y=s.y;y<s.y+s.h;y++) for(let x=s.x;x<s.x+s.w;x++) ledge[y*W+x]=1+(y-s.y)+(x===s.x||x===s.x+s.w-1?16:0);
  const FL=['#1a060a','#2a0a12','#40121c','#5a1a28','#782434'], BR=['#2a1a10','#4a3018','#6a4a22','#9a7438','#c8a050'];
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const k=y*W+x;
    if(solid[k]){
      const edge=!solid[k-W]||!solid[k+W]||!solid[k-1]||!solid[k+1], top=y>0&&!solid[k-W];
      const plate=N(x/40+7,y/40)>0.58, n=N(x/12,y/12)*0.6+N2(x/4,y/4)*0.4;
      let c=plate?ramp(BR,0.15+n*0.5,x,y):ramp(FL,0.2+n*0.6,x,y);
      if(plate&&(x%24===0||y%24===0)) c=BR[0];
      if(plate&&x%24===4&&y%24===4) c=BR[4];
      if(!plate&&(y+Math.round(Math.sin(x*0.15)*2))%7===0&&n>0.35) c=FL[0];          // muscle striations
      if(top) c=plate?BR[4]:'#a8445a'; else if(edge) c='#0a0204';
      p.set(x,y,c);
    } else if(ledge[k]){
      const v=ledge[k], ly=(v-1)&15, end=v>16; p.set(x,y,end?'#1a0e08':ly===0?'#f0c870':ly<3?'#c8a050':ly<7?'#6a4a22':'#1a0e08');
      if(ly===4&&x%12===6&&!end) p.set(x,y,'#d8b060');
    }
  }
  return p.done();
}
function buildHeartBackground(){
  // the inside of the heart: wet red walls, vessels branching, the brass of the giant's machinery showing through
  const W=960, H=400, p=new Pix(W,H), N=noise2(93,W), N2=noise2(94,W);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const n=N(x/30,y/30)*0.6+N2(x/9,y/9)*0.4;
    let c=ramp(['#0e0306','#16050a','#200810','#2c0c16'],0.25+n*0.6,x,y);
    const v=Math.abs(Math.sin(x*0.045+Math.sin(y*0.03)*2.5)*10-5+N(x/8,y/8)*3);
    if(v<0.8&&N2(x/40,y/40)>0.4) c='#4a1420';                                     // vessels
    if(((x+11)%80<2)&&N(x/80,y/50)>0.5) c='#2a1a10';                              // brass struts
    p.set(x,y,c); }
  return p.done();
}

// ── Runtime ──
function makeHeart(L){
  const rooms={};
  for(const R of HEART_ROOMS) if(R.src) rooms[R.id]={R, fixed:false, at:-1, prisms:R.prisms.map(q=>({...q,spin:0})), path:[], hit:false, seen:false};
  for(const id in rooms) hTrace(rooms[id]);                                // the light is there from the first frame
  return { rooms, eat:false, dn:false, open:-1, fade:40, bt:0, next:60, hints:{}, done:false, cx:null, cy:null };
}
const hHint=(H,k,msg,d)=>{ if(!H.hints[k]){ H.hints[k]=true; showToast(msg,d||200); } };
function hRoomAt(x,y){ const rx=Math.max(0,Math.min(2,Math.floor(x/320))), ry=Math.max(0,Math.min(1,Math.floor(y/200))); return HEART_ROOMS.find(R=>R.rx===rx&&R.ry===ry); }
function hPrismNear(H){
  const R=hRoomAt(P.x+5,P.y+11), S=H.rooms[R.id]; if(!S||S.fixed) return null;
  for(const q of S.prisms){ const p=hCell(R,q.c,q.r);
    if(P.x+P.w>p.x-6&&P.x<p.x+22&&P.y<p.y+16&&P.y+P.h>p.y) return q; }
  return null;
}
// before he moves: Down beside a prism turns it (and doesn't drop him through the ledge he's on)
// the theft: as he reaches for it, the King drops down the shaft, takes the plate, and is off through the floor
const HEART_HOLE={x:520,y:384};
function heartHold(H){
  if(H.theft&&H.theft.t<130){ const t=++H.theft.t;
    if(t===1) SND.sfx('stomp',0.6);
    if(t===26){ SND.sfx('stomp',0.8); burst(HEART_CORE.x,HEART_CORE.y-26,'#ffffff',8); }
    if(t===44){ SND.sfx('pinch',0.6); showToast("~THE KING CRAB! HE'S STOLEN THE HULL PLATE!",220); }
    if(t===72){ SND.sfx('rumble'); }
    if(t===112) SND.sfx('splash',0.7);
    if(t===128) showToast("AFTER HIM! DOWN INTO THE GIANT'S LEG",260);
    P.vx=0; return true; }
  const down=K['ArrowDown']||K['KeyS'];
  if(!down) H.eat=false;
  if(down&&!H.dn&&P.grnd){ const q=hPrismNear(H); if(q){ q.o=(q.o+1)%4; q.spin=8; H.eat=true; SND.sfx('lever',1.3); TL('ev','prism',{room:hRoomAt(P.x+5,P.y+11).id}); } }
  H.dn=down;
  return false;
}
// trace a chamber's light from the severed nerve: prisms turn it, solid flesh stops it, the crystal drinks it
function hTrace(S){
  const R=S.R; let c=R.src.c, r=R.src.r, d=R.src.d; const c0=hCell(R,c,r), pts=[[c0.x+8,c0.y+8]]; let hit=false;
  for(let i=0;i<80;i++){
    const nc=c+HDX[d], nr=r+HDY[d];
    if(nc<0||nr<0||nc>=20||nr>=12||R.map[nr][nc]==='#'){ const p=hCell(R,c,r); pts.push([p.x+8+HDX[d]*8,p.y+8+HDY[d]*8]); break; }
    c=nc; r=nr; const p=hCell(R,c,r);
    if(c===R.crystal.c&&r===R.crystal.r){ pts.push([p.x+8,p.y+8]); hit=true; break; }
    const q=S.prisms.find(q=>q.c===c&&q.r===r);
    if(q){ pts.push([p.x+8,p.y+8]);
      const enter=(d+2)%4, a=(3+q.o)%4, b=q.o%4;
      if(enter===a) d=b; else if(enter===b) d=a; else { pts.blocked=true; break; } }
  }
  S.path=pts; S.hit=hit;
}
function updateHeart(H){
  if(H.fade>0) H.fade--;
  const R=hRoomAt(P.x+5,P.y+11);
  let fixedN=0;
  for(const id in H.rooms){ const S=H.rooms[id]; hTrace(S);
    for(const q of S.prisms) if(q.spin>0) q.spin--;
    if(S.hit&&!S.fixed){ S.fixed=true; S.at=frame; TL('ev','mended',{room:id}); const cp=hCell(S.R,S.R.crystal.c,S.R.crystal.r);
      burst(cp.x+8,cp.y+8,HEART_COL[id],24); burst(cp.x+8,cp.y+8,'#ffffff',10); SND.sfx('orb');
      const left=Object.values(H.rooms).filter(s=>!s.fixed).length;
      showToast(left?`THE ${id.toUpperCase()} LINE IS MENDED. ${left} TO GO`:'ALL FOUR LINES MENDED',200); }
    if(S.fixed) fixedN++;
    // the break: loose wires fizzing, sparks jumping, while it's still cut
    if(!S.fixed&&R===S.R&&Math.random()<0.05){ const cp=hCell(S.R,S.R.crystal.c,S.R.crystal.r); burst(cp.x+8+(Math.random()<0.5?-7:9),cp.y+15,Math.random()<0.5?'#fff0a0':'#ffffff',4); if(Math.random()<0.4) SND.sfx('flick',1.6+Math.random()*0.6); }
  }
  SND.heartMood(fixedN);
  // the heartbeat: weak and stumbling while it's broken, steadier with every line mended, strong once it's whole
  if(++H.bt>=H.next){ H.bt=0; SND.sfx('heart',fixedN===4?1:0.85+fixedN*0.03);
    H.next=fixedN===4?44:Math.round(50+(4-fixedN)*12+Math.random()*(4-fixedN)*25); H.pulse=1; }
  H.pulse=Math.max(0,(H.pulse||0)-0.05);
  // hints
  hHint(H,'enter','~THE HEART IS BROKEN. ITS WIRES ARE CUT',240);
  if(R.src&&!H.rooms[R.id].fixed) hHint(H,'room','CARRY THE LIGHT TO THE CRYSTAL. DOWN TURNS A PRISM',260);
  // the heart opens
  if(fixedN===4&&H.open<0){ H.open=0; }
  if(H.open>=0){ H.open++;
    if(H.open===40){ showToast('~THE HEART BEATS AGAIN. IT OPENS...',220); SND.sfx('rumble'); }
    if(H.open===120){ burst(HEART_CORE.x,HEART_CORE.y,'#ffffff',30); SND.sfx('win'); }
    if(H.open>140&&!H.done&&ov(P.x,P.y,P.w,P.h,HEART_CORE.x-30,HEART_CORE.y-14,60,80)){ H.done=true; H.theft={t:0}; P.vx=0; } }
  // after the King: the hole he went down is still open in the floor
  if(H.theft&&H.theft.t>=130&&P.grnd&&Math.abs(P.x+5-HEART_HOLE.x)<12&&P.y+P.h>=383){ enterChase(); }
}
function heartCamera(H){          // flip-screen: the view slides to the room he's in, and nothing else moves it
  const tx=Math.max(0,Math.min(640,Math.floor((P.x+5)/320)*320)), ty=Math.max(0,Math.min(200,Math.floor((P.y+11)/200)*200));
  if(H.cx===null){ H.cx=tx; H.cy=ty; }
  H.cx+=(tx-H.cx)*0.25; H.cy+=(ty-H.cy)*0.25; if(Math.abs(tx-H.cx)<0.5) H.cx=tx; if(Math.abs(ty-H.cy)<0.5) H.cy=ty;
  camX=H.cx; camY=H.cy;
}
function enterHeart(){
  if(!CUR.hterrain){ CUR.hterrain=buildHeartTerrain(); CUR.hbg=buildHeartBackground(); }
  CUR.terrain=CUR.hterrain;
  orbs.forEach(o=>{ if(!o.got) o.lost=true; });
  LEVEL=L7H; WW=LEVEL.w; WH=LEVEL.h; CAM_MAXY=WH-VH; SPAWN=LEVEL.spawn;
  T7=null; H7=makeHeart(LEVEL);
  Object.assign(P,{x:SPAWN.x,y:SPAWN.y,vx:0,vy:0,grnd:false,apexY:SPAWN.y,push:0,inv:0,chute:false});
  camX=320; camY=0; H7.cx=320; H7.cy=0; SND.sfx('splash',0.6); SND.setSong('heart'); SND.heartMood(0);
}

// ── Drawing ──
function drawHeartBackground(H,cx,cy){
  ctx.drawImage(CUR.hbg,cx,cy,VW,VH,0,0,VW,VH);
}
const HEART_SOCKET={red:[-16,-14],blue:[16,-14],yellow:[-16,12],green:[16,12]};
function hConduit(S){                              // the line each chamber's light runs along to the heart
  const R=S.R, cp=hCell(R,R.crystal.c,R.crystal.r), cx=cp.x+8, cy=cp.y+8, top=R.ry*200+30+(R.ry?0:4);
  const edge=R.rx===0?320:640, so=HEART_SOCKET[R.id], sx=HEART_CORE.x+so[0], sy=HEART_CORE.y+so[1];
  const hx=R.rx===0?sx-20:sx+20;
  return [[cx,cy],[cx,top],[edge,top],[hx,top],[hx,sy],[sx,sy]];
}
function hLine(pts,w,col){ if(!pts||pts.length<2) return; ctx.strokeStyle=col; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]); ctx.stroke(); }
function drawHeartWorld(H){
  ctx.save(); ctx.lineCap='square';
  // conduits: dead and dark until mended, then their colour pulses along them to the heart
  for(const id in H.rooms){ const S=H.rooms[id], pts=hConduit(S);
    hLine(pts,5,'#120608'); hLine(pts,3,S.fixed?HEART_DIM[id]:'#2a1a14');
    if(S.fixed){ ctx.setLineDash([3,9]); ctx.lineDashOffset=-frame*0.8; hLine(pts,2,HEART_COL[id]); ctx.setLineDash([]); }
    else { const b=pts[1]; ctx.fillStyle='#120608'; ctx.fillRect(b[0]-3,b[1]+10,6,10);           // the cut, just above the crystal
      if((frame>>1)%7===0){ ctx.fillStyle='#fff0a0'; ctx.fillRect(b[0]-1+((frame*7)%5)-2,b[1]+12+((frame*3)%6),2,2); } } }
  ctx.restore();
  for(const id in H.rooms){ const S=H.rooms[id], R=S.R;
    // the severed nerve the light comes from
    const sp=hCell(R,R.src.c,R.src.r), sx=sp.x+8, sy=sp.y+8, d=R.src.d, bx=sx-HDX[d]*6, by=sy-HDY[d]*6;
    ctx.fillStyle='#3a0e16'; ctx.fillRect(bx-5,by-5,10,10); ctx.fillStyle='#7a2434'; ctx.fillRect(bx-4,by-4,8,8); ctx.fillStyle='#a83a4c'; ctx.fillRect(bx-3,by-4,3,2);
    ctx.fillStyle=(frame>>2)&1?'#ffffff':'#d8f0ff'; ctx.fillRect(sx-2+HDX[d]*-2,sy-2+HDY[d]*-2,4,4);
    // its light
    const fl=0.75+0.25*Math.sin(frame*0.5+R.rx);
    ctx.save(); ctx.lineCap='round';
    hLine(S.path,5,`rgba(200,230,255,${(0.18*fl).toFixed(2)})`); hLine(S.path,3,`rgba(220,240,255,${(0.35*fl).toFixed(2)})`); hLine(S.path,1,'#ffffff');
    ctx.restore();
    const e=S.path[S.path.length-1]; if(!S.hit){ ctx.fillStyle='#ffffff'; ctx.fillRect(e[0]-1,e[1]-1,3,3); ctx.fillStyle='rgba(220,240,255,0.4)'; ctx.fillRect(e[0]-3,e[1]-3,7,7); }
    // the prisms
    for(const q of S.prisms) drawHeartPrism(H,S,R,q);
    // the crystal in its cradle, with the cut wires hanging from it until it's mended
    const cp=hCell(R,R.crystal.c,R.crystal.r), x=cp.x+8, y=cp.y+8, lit=S.fixed, col=lit?HEART_COL[id]:HEART_DIM[id];
    if(lit){ const g=0.3+0.2*Math.sin(frame*0.2); ctx.fillStyle=HEART_COL[id]; ctx.globalAlpha=g; ctx.beginPath(); ctx.arc(x,y,12,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1; }
    for(let yy=-6;yy<=6;yy++){ const w=6-Math.abs(yy); ctx.fillStyle=yy<-2?(lit?'#ffffff':'#8a8a8a'):col; ctx.fillRect(x-w,y+yy,w*2+1,1); }
    ctx.fillStyle=lit?'#ffffff':'#4a4a4a'; ctx.fillRect(x-2,y-4,2,2);
    ctx.fillStyle='#6a4a22'; ctx.fillRect(x-6,y+6,13,2); ctx.fillStyle='#c8a050'; ctx.fillRect(x-6,y+6,13,1);
    if(!lit){ const sw=Math.sin(frame*0.13)*2;
      ctx.fillStyle='#2a2a30'; for(let i=0;i<7;i++){ ctx.fillRect(x-6-Math.round(sw*i/7),y+8+i,1,1); ctx.fillRect(x+7+Math.round(sw*i/7),y+8+i,1,1); }
      if((frame+R.rx*7)%9<2){ ctx.fillStyle='#fff6c0'; ctx.fillRect(x-7-Math.round(sw),y+15,2,2); }
      if((frame+R.ry*5)%11<2){ ctx.fillStyle='#ffffff'; ctx.fillRect(x+6+Math.round(sw),y+15,2,2); } }
  }
  drawHeartCore(H);
  drawTheft(H);
}
function kingTheftPos(t){
  const C=HEART_CORE;
  if(t<26) return {x:C.x, y:C.y-26-Math.round((1-t/26)**2*130), dir:1};                 // dropping down the shaft onto the heart
  if(t<56) return {x:C.x, y:C.y-26, dir:1};                                            // takes it
  if(t<74){ const h=(t-56)/18; return {x:C.x+(HEART_HOLE.x-C.x)*h*0.6, y:C.y-26+(384-(C.y-26))*h-Math.sin(h*Math.PI)*20, dir:1}; }
  if(t<96){ const h=(t-74)/22; return {x:C.x+(HEART_HOLE.x-C.x)*(0.6+0.4*h), y:384, dir:1}; }
  return {x:HEART_HOLE.x, y:384+Math.min(30,(t-96)*1.5), dir:1};                       // and down through the floor
}
function drawTheft(H){
  if(!H.theft) return; const t=H.theft.t;
  // the hole in the floor, irising open
  if(t>=72){ const o=Math.min(1,(t-72)/20), w=Math.round(12*o);
    ctx.fillStyle='#6a4a22'; ctx.fillRect(HEART_HOLE.x-w-3,HEART_HOLE.y-1,2*w+6,3); ctx.fillStyle='#000000'; ctx.fillRect(HEART_HOLE.x-w,HEART_HOLE.y,2*w,8);
    if(t>=130&&(frame>>3)&1){ ctx.fillStyle='#8affff'; ctx.fillRect(HEART_HOLE.x-2,HEART_HOLE.y-14,4,1); ctx.fillRect(HEART_HOLE.x-1,HEART_HOLE.y-13,2,1); } }
  if(t<112){ const k=kingTheftPos(t);
    ctx.save(); if(t>=96){ ctx.beginPath(); ctx.rect(k.x-40,0,80,384); ctx.clip(); }
    drawKingCrab(k.x,k.y,1,frame,t>=44,k.dir); ctx.restore(); }
}
function drawHeartPrism(H,S,R,q){
  const p=hCell(R,q.c,q.r), x0=p.x+1, y0=p.y+1, x1=p.x+15, y1=p.y+15;
  const C=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]], ra=[3,0,1,2][q.o], v=[C[ra],C[(ra+1)%4],C[(ra+3)%4]];
  const jig=q.spin>0?Math.round(Math.sin(q.spin)*1):0;
  ctx.save(); ctx.translate(jig,0);
  ctx.fillStyle='rgba(150,210,255,0.45)'; ctx.beginPath(); ctx.moveTo(...v[0]); ctx.lineTo(...v[1]); ctx.lineTo(...v[2]); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#e8f8ff'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(v[1][0],v[1][1]); ctx.lineTo(v[2][0],v[2][1]); ctx.stroke();   // the long face, catching the light
  ctx.strokeStyle='rgba(90,140,180,0.9)'; ctx.beginPath(); ctx.moveTo(...v[1]); ctx.lineTo(...v[0]); ctx.lineTo(...v[2]); ctx.stroke();
  const lit=S.path.some(pt=>pt[0]===p.x+8&&pt[1]===p.y+8);
  if(lit){ const k=(frame>>2)%3; ctx.fillStyle=['#ff6a6a','#6aff8a','#6a9aff'][k]; ctx.fillRect(p.x+7,p.y+7,2,2); }
  ctx.restore();
  ctx.fillStyle='#4a3018'; ctx.fillRect(p.x+3,p.y+15,10,1);
  // a little arrow over the one he's standing by
  if(!S.fixed&&hPrismNear(H)===q&&(frame>>3)&1){ ctx.fillStyle='#8affff'; ctx.fillRect(p.x+6,p.y-7,4,1); ctx.fillRect(p.x+7,p.y-6,2,1); }
}
function drawHeartCore(H){
  const {x,y}=HEART_CORE, o=H.open<0?0:Math.min(1,Math.max(0,(H.open-40)/80)), pu=H.pulse||0, sp=Math.round(o*7);
  // great vessels out of the top: brass-sleeved tubes running up into the dark
  for(const [vx,vw] of [[-10,7],[3,9],[14,5]]){ for(let yy=y-60;yy<y-14;yy++){ const t=(yy-(y-60))/46;
      ctx.fillStyle='#120608'; ctx.fillRect(x+vx-1+(vx<0?-sp:sp),yy,vw+2,1); ctx.fillStyle=t<0.3?'#5a1a26':'#7a2434'; ctx.fillRect(x+vx+(vx<0?-sp:sp),yy,vw,1);
      if((yy+Math.round(vx))%12===0){ ctx.fillStyle='#c8a050'; ctx.fillRect(x+vx-1+(vx<0?-sp:sp),yy,vw+2,2); } } }
  // the heart itself: a heavy, lopsided knot of muscle, bound in brass, beating
  const R=26+Math.round(pu*2);
  for(let yy=-R;yy<=R+6;yy++) for(let xx=-R-4;xx<=R+4;xx++){
    const e=Math.hypot((xx+2+yy*0.25)/(R*0.82),(yy-2)/(R*0.95)); if(e>1) continue;
    if(o>0&&Math.abs(xx)<o*5) continue;                                             // it parts down the middle
    const seam=Math.abs(xx+3-yy*0.35)<1&&e<0.92, lit=(xx<-6&&yy<-4), stri=(yy*3+xx+Math.round(Math.sin(xx*0.3)*3))%9===0;
    let c=e>0.92?'#1a0408':seam?'#2a0a12':lit?(stri?'#a83a4c':'#c84a5a'):yy>10?(stri?'#3a0c16':'#5a1420'):(stri?'#6a1c2a':'#8a2434');
    if(Math.abs(yy+6)<1.5&&e<0.96) c='#c8a050'; if(Math.abs(yy-12)<1&&e<0.9) c='#9a7438';      // brass bands
    ctx.fillStyle=c; ctx.fillRect(x+xx+(xx<0?-sp:sp),y+yy,1,1); }
  for(const id in H.rooms){ const s=HEART_SOCKET[id], f=H.rooms[id].fixed, sx=x+s[0]+(s[0]<0?-sp:sp);
    ctx.fillStyle='#120608'; ctx.fillRect(sx-3,y+s[1]-3,7,7); ctx.fillStyle='#c8a050'; ctx.fillRect(sx-3,y+s[1]-3,7,1);
    ctx.fillStyle=f?HEART_COL[id]:(frame%40<3?'#fff0a0':'#2a1a14'); ctx.fillRect(sx-2,y+s[1]-2,5,5); }
  // once whole, the four lights meet in white, and the part rises out of the opening
  if(H.open>=0){ const w=Math.min(1,H.open/40);
    ctx.fillStyle=`rgba(255,255,255,${(0.25*w+0.15*Math.sin(frame*0.2)*w).toFixed(2)})`; ctx.beginPath(); ctx.arc(x,y,10+o*16,0,Math.PI*2); ctx.fill();
    if(H.open>100&&!(H.theft&&H.theft.t>=44)){ const rise=Math.min(1,(H.open-100)/40); drawPartPickup(3,x,y+8-Math.round(rise*6)+Math.round(Math.sin(frame*0.08)*1.5),false,0); } }
}
function drawHeartHUD(H){
  px('HEART',4,14,'#e8b0b8');
  let i=0; for(const id in H.rooms){ const f=H.rooms[id].fixed, x=36+i*9; rect(x,14,7,5,'#120608'); rect(x+1,15,5,3,f?HEART_COL[id]:HEART_DIM[id]); i++; }
  if(H.fade>0){ ctx.fillStyle=`rgba(255,255,255,${(H.fade/40).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
}
function drawHeartEnd(t){
  ctx.fillStyle='#050102'; ctx.fillRect(0,0,VW,VH);
  const g=0.5+0.5*Math.sin(t*0.12); ctx.fillStyle=`rgba(255,255,255,${(0.12+g*0.12).toFixed(2)})`; ctx.beginPath(); ctx.arc(160,80,26+g*4,0,Math.PI*2); ctx.fill();
  drawPartPickup(3,160,96,false,0);
  pxc('THE HULL PLATE',112,'#ffd0c0');
}
