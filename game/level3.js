// ═══ Level 3: THE SUNKEN PALACE ═══
// One building, top to bottom: entry gallery → upper galleries → grand hall (Sentinels)
// → servants' tunnels → the throne room, where the King Hoarder sits on the reactor core.
const L3 = LEVEL = newLevel(1440, 1280, {x:1330, y:1270});
L3.spawn = {x:206, y:4};                        // in through the broken dome: he floats down from the roof
L3.water = 1230; L3.waterX = [1200, 1424]; L3.abyss = true; L3.waterBubbles = true; L3.indoor = true; L3.lights = []; L3.ambient = 0.2; L3.darkScale = 0.75; L3.glowMul = 1.4;   // the floor gives way to the deep
{
  const S=(x,y,w,h)=>L3.solids.push({x,y,w,h,t:'g'});
  const Pl=(x,y,w)=>L3.plats.push({x,y,w,h:6,t:'p'});
  const W=(x,y,w,h)=>L3.walls.push({x,y,w,h});
  const O=(x,top)=>L3.orbs.push({x,y:top-11});

  // shell of the palace, with a broken roof letting the moon in at the top left
  S(0,0,16,1280); S(1424,0,16,1280); S(16,0,104,16); S(300,0,1124,16);
  W(16,110,1408,1170); W(16,16,104,94); W(300,16,1124,94);

  // ── 1. Entry gallery ──
  S(16,240,1164,20); S(1260,240,164,20);          // hole at 1180–1260: drop to the next floor
  S(820,222,60,18);                               // fallen column
  Pl(520,190,50); Pl(585,160,50);
  O(150,240); O(330,240); O(540,190); O(605,160); O(900,222); O(1330,240);

  // ── 2. Upper galleries ──
  S(16,420,64,20); S(160,420,1264,20);            // hole at 80–160
  S(600,396,120,24);                              // raised dais
  Pl(300,360,50); Pl(1000,362,50); Pl(1065,318,50);
  O(1300,420); O(1095,318); O(1010,362); O(650,396); O(450,420); O(310,360); O(200,420);

  // ── 3. Grand hall: Sentinels below, a chain of balconies in the shadows above ──
  S(16,760,1264,20); S(1360,760,64,20);           // hole at 1280–1360
  Pl(132,725,40);
  for(let i=0;i<13;i++) Pl(190+i*80,690,50);
  O(400,760); O(560,760); O(900,760); O(1080,760); O(1240,760);
  O(210,690); O(530,690); O(850,690); O(1170,690);

  // ── 4. Servants' tunnels: low ceilings, one taller room ──
  S(16,780,584,160); S(760,780,520,160); S(600,780,160,80); S(1360,780,64,160);
  S(16,1000,44,20); S(140,1000,1284,20);          // hole at 60–140
  S(1000,984,60,16); S(400,984,40,16);            // steps to hop
  Pl(650,942,60);
  O(1300,1000); O(1150,1000); O(1020,984); O(668,942); O(800,1000); O(500,1000); O(200,1000);

  // ── 5. Throne room ──
  S(16,1200,884,80);
  S(900,1170,300,110);                            // the dais
  S(1200,1270,224,10);                            // floor of the flooded breach
  Pl(1206,1232,34);
  Pl(90,1140,50); Pl(158,1100,50); Pl(226,1060,70);   // up to the lever
  O(108,1140); O(176,1100); O(240,1060); O(600,1200); O(760,1200); O(1270,1270); O(930,1170);

  L3.colliders=[...L3.solids, ...L3.plats];

  // Hoarders: [x, floorY, min, max, shell]
  L3.hoarders=[[500,240,380,760,0],[900,420,740,1180,1],[350,420,200,570,2],[1150,1000,1080,1270,3],[700,1000,460,980,1],[500,1200,340,820,2]];
  L3.sentinels=[[480,760,330,600],[1000,760,860,1180]];
  L3.cover=[{x:470,y:760},{x:718,y:760},{x:990,y:760},{x:1232,y:760}];   // broken columns: stand behind one and you can't be seen
  L3.king={x:1150,y:1170};
  L3.lever={x:284,y:1060};
  L3.chand={x:480,y:1070,ceil:1020,floor:1200};

  // light: glowing algae on the murals, moonlight through the roof, the core itself
  const A=(x,y,r,col,w,h)=>L3.lights.push({x,y,r,col,sign:w?{x:x-w/2|0,y:y-h/2|0,w,h,kind:'algae',seed:x}:null});
  A(210,90,170,[130,160,255]);                    // moon through the breach
  A(700,120,140,[60,230,200],30,40);
  A(1000,330,130,[120,255,140],26,30);
  A(380,300,120,[180,120,255],24,30);
  A(150,600,150,[60,230,200],30,60);
  A(1300,600,150,[60,230,200],30,60);
  A(900,975,90,[120,255,140],20,14);
  A(300,975,90,[60,230,200],20,14);
  A(1150,1120,120,[255,180,100]);                 // candles around the throne
  A(200,1130,120,[180,120,255],24,40);
  A(1150,200,140,[255,110,180],26,36);            // rose algae in the entry gallery
  A(560,320,120,[255,190,90],22,30);              // gold-lit mosaic
  A(720,600,170,[255,120,200],30,50);             // over the middle column in the hall
  A(560,940,90,[255,150,90],20,14);
  A(700,1110,140,[255,110,180],26,40);
  A(1380,380,110,[90,180,255],20,40);
  A(1330,1255,130,[80,230,255]);                  // the reactor core, glowing under the water
}
LEVEL = L1;

// ── Palace masonry, murals, gilded balconies ──
const P_MAR=['#0c1422','#14223a','#1c3250','#284468','#365a84','#4a74a0'];
const P_WALL=['#0c0a1c','#141028','#1c1636','#261c46'];
function buildPalaceTerrain(L){
  const W=L.w, H=L.h, N=W*H, p=new Pix(W,H), M=new Uint8Array(N);
  const fill=(r,v)=>{ for(let y=r.y;y<r.y+r.h;y++) for(let x=r.x;x<r.x+r.w;x++) if(x>=0&&y>=0&&x<W&&y<H) M[y*W+x]=v; };
  L.walls.forEach(r=>fill(r,2)); L.solids.forEach(r=>fill(r,1));
  const dT=new Uint16Array(N), dS=new Uint8Array(N), dB=new Uint8Array(N);
  for(let x=0;x<W;x++){
    let c=0; for(let y=0;y<H;y++){ const i=y*W+x; if(M[i]===1){ dT[i]=c; c++; } else c=0; }
    c=40; for(let y=H-1;y>=0;y--){ const i=y*W+x; if(M[i]===1){ dB[i]=Math.min(c,255); c++; } else c=0; }
  }
  for(let y=0;y<H;y++){
    let c=40; for(let x=0;x<W;x++){ const i=y*W+x; if(M[i]===1){ dS[i]=Math.min(c,255); c++; } else c=0; }
    c=40; for(let x=W-1;x>=0;x--){ const i=y*W+x; if(M[i]===1){ dS[i]=Math.min(dS[i],c); c++; } else c=0; }
  }
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const i=y*W+x;
    if(M[i]===1){
      const dt=dT[i], ds=dS[i], db=dB[i]; let c;
      if(ds===0||db===0) c='#04050a';
      else if(dt===0) c=(x>>1)&1?'#c8a040':'#9a7a30';                 // gilded cornice
      else if(dt===1) c='#5a4626';
      else if(dt===2) c='#06070c';
      else {
        const by=Math.floor((y-dt+3)/12), off=(by&1)*12, lx=(x+off)%24, ly=(y-dt+3)%12, bx=Math.floor((x+off)/24);
        if(lx===0||ly===0) c=P_MAR[0];
        else { let t=0.45+hash2(bx,by)*0.25+(ly===1?0.2:0)-(ly===11?0.15:0)-(ds<3?0.2:0);
          if(Math.sin(x*0.13+y*0.05+hash2(bx,by)*9)>0.94) t+=0.18;           // marble veining
          c=ramp(P_MAR,t,x,y); }
      }
      p.set(x,y,c);
    } else if(M[i]===2){
      // interior: pilasters every 96px, an arched niche between, a faded mural frieze
      const lx=x%96, fy=y%180; let c;
      if(lx<10){ c=lx===0||lx===9?'#030408':ramp(P_WALL,0.75+(lx<3?0.2:0),x,y); if(fy<6) c=fy<2?'#5a4626':'#2a2236'; }
      else {
        const ax=lx-53, top=60-Math.sqrt(Math.max(0,38*38-ax*ax))*0.9, inArch=fy>top&&fy<170&&Math.abs(ax)<38;
        c=ramp(P_WALL,inArch?0.15:0.5+hash2(x>>4,y>>4)*0.2,x,y);
        if(inArch&&Math.abs(Math.abs(ax)-37)<1.2) c='#3a2e5a';
        else if(inArch&&fy<top+40){                                       // faded mosaic in the top of each arch
          const hsh=hash2(x>>2,y>>2);
          if((x&3)&&(y&3)) c=hsh<0.25?'#1e3a4a':hsh<0.45?'#3a1e40':hsh<0.6?'#3e3418':ramp(P_WALL,0.4,x,y); }
        if(!inArch&&fy>=8&&fy<=26){                                       // frieze of little crab glyphs
          const gx=(x+7)%22, gy=fy-8;
          const shell=gy>=3&&gy<=9&&Math.hypot(gx-11,(gy-9)*1.4)<7, leg=gy>=10&&gy<=13&&(gx===5||gx===8||gx===14||gx===17);
          if(shell||leg) c=((x/22|0)%3===0)?((x+y)&1?'#6a5420':'#4a3a18'):((x/22|0)%3===1?((x+y)&1?'#1e5a58':'#164240'):((x+y)&1?'#5a2448':'#401a36'));
          if(gy===0||gy===18) c='#2a2236';
        }
      }
      if(hash2(x,7)<0.02&&hash2(x,y>>3)<0.5&&((y+x)&1)) c='#1a5048';        // algae streaks
      p.set(x,y,c);
    }
  }
  // gilded balconies
  for(const q of L.plats){
    for(let j=0;j<6;j++) for(let x=q.x;x<q.x+q.w;x++){
      const lx=x-q.x; let c;
      if(j===0) c=lx&1?'#d8b048':'#a8842e';
      else if(j===5||lx===0||lx===q.w-1) c='#04050a';
      else c=ramp(P_MAR,0.6-j*0.08,x,q.y+j);
      p.set(x,q.y+j,c);
    }
    for(let x=q.x+2;x<q.x+q.w-2;x+=4){ p.set(x,q.y-1,'#8a6a28'); p.set(x,q.y-2,'#8a6a28'); }
    for(let x=q.x;x<q.x+q.w;x++) p.set(x,q.y-3,'#c8a040');
  }
  // the throne behind the King
  const T={x:1120,y:1096,w:60,h:74};
  for(let y=T.y;y<T.y+T.h;y++) for(let x=T.x;x<T.x+T.w;x++){
    const lx=x-T.x, ly=y-T.y, back=ly<54&&lx>8&&lx<52&&!(ly<12&&Math.abs(lx-30)>22-ly), arm=ly>=40&&(lx<12||lx>48);
    if(back||arm){ const edge=lx===9||lx===51||ly===0||(arm&&(lx===0||lx===59||ly===40));
      p.set(x,y,edge?'#c8a040':ly<12&&back?'#8a6a28':((x+y)&1?'#3a1a4a':'#2e1440')); }
  }
  for(const [x,y] of [[1130,1098],[1150,1092],[1170,1098]]) for(let k=-2;k<=2;k++){ p.set(x+k,y,'#d8b048'); p.set(x,y+k,'#d8b048'); }
  L.mask=M;
  return p.done();
}

// ── Enemies and the throne-room set piece ──
function makeEnemies(L){
  return {
    hoarders:L.hoarders.map(([x,y,min,max,shell])=>({x,y,min,max,shell,dir:1,anim:0,stun:0,alert:0})),
    sentinels:L.sentinels.map(([x,y,min,max])=>({x,y,min,max,dir:1,anim:0,look:0,phase:Math.random()*6,alarm:0})),
    king:L.king?{x:L.king.x,y:L.king.y,state:'guard',anim:0,lunge:0,wind:0,hinted:false}:null,
    lever:L.lever?{x:L.lever.x,y:L.lever.y,on:false}:null,
    chand:L.chand?{x:L.chand.x,y:L.chand.y,ceil:L.chand.ceil,floor:L.chand.floor,state:'hang',vy:0}:null,
    cover:(L.cover||[]).map(c=>({...c,w:24})),
    pinchHint:false, spotHint:false, coverHint:false,
  };
}
function spillScrap(n){
  const held=orbs.filter(o=>o.got);
  for(let k=0;k<n&&held.length;k++){
    const o=held.splice(Math.floor(Math.random()*held.length),1)[0];
    Object.assign(o,{got:false,loose:true,x:P.x+2,y:P.y+4,vx:(Math.random()-0.5)*4.5,vy:-3-Math.random()*2.5,cool:40});
  }
}
function hurtPlayer(fromX,n,msg){
  const away=Math.sign(P.x+5-fromX)||-P.dir;
  P.push=16; P.pushV=away*2.4; P.vy=-4; P.grnd=false; P.inv=100; P.chute=false;
  spillScrap(n); SND.sfx('pinch'); burst(P.x+5,P.y+8,'#ffffff',6);
  if(msg) showToast(msg,140);
}
function beamRays(ox,oy,ang,dir,len,half,n){   // world-space end points, stopped by masonry
  const M=LEVEL.mask, W=LEVEL.w, H=LEVEL.h, pts=[];
  for(let i=0;i<=n;i++){
    const a=ang-half+i/n*half*2, dx=Math.cos(a)*dir, dy=Math.sin(a); let d=len;
    for(let t=3;t<len;t+=2){ const x=Math.round(ox+dx*t), y=Math.round(oy+dy*t);
      if(x<0||y<0||x>=W||y>=H||M[y*W+x]===1){ d=t+2; break; } }
    pts.push([ox+dx*d,oy+dy*d]);
  }
  return pts;
}
function clearLine(x0,y0,x1,y1){
  const M=LEVEL.mask, W=LEVEL.w, d=Math.hypot(x1-x0,y1-y0), n=Math.ceil(d/2);
  for(let k=1;k<n;k++){ const x=Math.round(x0+(x1-x0)*k/n), y=Math.round(y0+(y1-y0)*k/n); if(M[y*W+x]===1) return false; }
  return true;
}
const SENT_LEN=92, SENT_HALF=0.3;
const hidden=E=>P.grnd&&E.cover.some(c=>P.x>=c.x-2&&P.x+P.w<=c.x+c.w+2&&Math.abs(P.y+P.h-c.y)<4);
const sentAngle=s=>0.16+(s.look>0?0.2:0.07)*Math.sin(s.phase);       // gently sweeping, never upward

function updateEnemies(E){
  const pb=P.pb, feet=P.y+P.h;
  for(const h of E.hoarders){
    if(h.stun>0){ h.stun--; h.anim+=0.05; continue; }
    const dx=P.x+5-h.x, same=Math.abs(feet-h.y)<8;
    let sp=0.35; h.alert=0;
    if(same&&Math.abs(dx)<84&&P.inv===0){ h.dir=dx>0?1:-1; sp=0.72; h.alert=1; }   // they want your scrap
    h.x+=h.dir*sp; if(h.x<h.min){ h.x=h.min; h.dir=1; } if(h.x>h.max){ h.x=h.max; h.dir=-1; }
    h.anim+=sp*0.35;
    if(ov(P.x,P.y,P.w,P.h,h.x-7,h.y-11,14,11)){
      if(pb<=h.y-7&&P.vy>=0){ h.stun=260; P.vy=-6; P.grnd=false; score+=100; SND.sfx('stomp'); burst(h.x,h.y-10,'#ffe0a0',8); }
      else if(P.inv===0){ TL('hit','hoarder'); hurtPlayer(h.x,3,E.pinchHint?null:'A HOARDER PINCHED YOUR SCRAP! JUMP ON IT'); E.pinchHint=true; }
    }
  }
  if(P.unseen>0) P.unseen--;
  const hid=hidden(E);
  if(hid&&!E.coverHint&&E.spotHint){ E.coverHint=true; showToast('HIDDEN. WAIT FOR THEIR BACKS TO TURN',150); }
  for(const s of E.sentinels){
    s.phase+=s.look>0?0.05:0.03;
    if(s.alarm>0) s.alarm--;
    else if(s.look>0){ if(--s.look===0) s.dir*=-1; }
    else { s.x+=s.dir*0.5; s.anim+=0.16;
      if(s.x<=s.min){ s.x=s.min; s.look=100; } else if(s.x>=s.max){ s.x=s.max; s.look=100; } }
    if(P.push>0||P.unseen>0||hid) continue;
    const ox=s.x+s.dir*3, oy=s.y-25, ang=sentAngle(s);
    for(const [tx,ty] of [[P.x+5,P.y+11],[P.x+5,P.y+3]]){
      const dx=tx-ox, dy=ty-oy, d=Math.hypot(dx,dy); if(d>SENT_LEN) continue;
      const a=Math.atan2(dy,dx*s.dir); if(Math.abs(a-ang)>SENT_HALF||dx*s.dir<0) continue;
      if(!clearLine(ox,oy,tx,ty)) continue;
      s.alarm=50; P.push=16; P.pushV=(dx>0?1:-1)*2.2; P.vy=-3; P.grnd=false; P.unseen=150; P.chute=false;
      SND.sfx('alarm'); burst(P.x+5,P.y+10,'#ffd27a',8);
      if(!E.spotHint){ showToast(LEVEL.shore?'ITS GAZE KNOCKS YOU BACK. WATCH WHICH WAY IT LOOKS':LEVEL===L2?'SPOTTED! KEEP OUT OF THEIR LIGHT':'SPOTTED! HIDE BEHIND THE COLUMNS',160); E.spotHint=true; }
      break;
    }
  }
  // lever → chandelier → the King can't resist
  const L=E.lever, C=E.chand, K=E.king;
  if(!L) return;
  if(!L.on&&ov(P.x,P.y,P.w,P.h,L.x-5,L.y-14,10,14)){ L.on=true; C.state='fall'; SND.sfx('lever'); showToast('~THE CHANDELIER FALLS!',120); }
  if(C.state==='fall'){ C.vy=Math.min(C.vy+0.3,8); C.y+=C.vy;
    if(C.y+14>=C.floor){ C.y=C.floor-14; C.state='down'; SND.sfx('crash'); burst(C.x,C.floor-6,'#ffe08a',20); burst(C.x,C.floor-6,'#ffffff',10);
      showToast('~THE KING CANNOT RESIST SOMETHING SO SHINY',170); } }
  K.anim+=0.04; if(K.lunge>0) K.lunge--;
  if(K.state==='guard'){
    if(C.state==='down') K.state='walk';
    const dx=P.x+5-K.x, near=Math.abs(feet-K.y)<34;
    if(!K.hinted&&near&&Math.abs(dx)<190){ K.hinted=true; showToast('THE KING GUARDS THE CORE. A LEVER, UP ON THE LEFT...',240); }
    const close=P.grnd&&near&&Math.abs(dx)<42&&P.inv===0;            // jump over him and he can't reach you
    if(K.wind>0){ if(--K.wind===0&&close){ K.lunge=20; TL('hit','king'); hurtPlayer(K.x,3,null); } }
    else if(close){ K.wind=40; SND.sfx('stomp'); }
  } else if(K.state==='walk'){
    const tx=C.x+24; K.x+=Math.max(-1.1,Math.min(1.1,tx-K.x)); K.anim+=0.08;
    if(K.y<C.floor&&K.x<900){ K.y=C.floor; }                            // steps off the dais
    if(Math.abs(tx-K.x)<1){ K.state='hoard'; }
    K.wind=0;
  }
}
function updateLooseOrbs(){
  for(const o of orbs){
    if(o.cool>0) o.cool--;
    if(!o.loose) continue;
    o.vy=Math.min(o.vy+0.25,5);
    const nx=o.x+o.vx;
    if(LEVEL.solids.some(s=>ov(nx,o.y,6,11,s.x,s.y,s.w,s.h))) o.vx*=-0.5; else o.x=nx;
    let ny=o.y+o.vy;
    if(o.vy>0) for(const c of LEVEL.colliders){
      if(o.x+3<c.x||o.x+3>c.x+c.w) continue;
      if(o.y+11<=c.y+0.5&&ny+11>=c.y){ ny=c.y-11; o.loose=false; o.vx=0; o.vy=0; break; }
    }
    o.y=ny; o.x=Math.max(16,Math.min(LEVEL.w-24,o.x));
    if(o.y>LEVEL.h){ o.loose=false; o.y=LEVEL.h-30; }
  }
}

// ── Drawing ──
const SHELLS=[
  {c:['#7a8aa8','#b8c4dc','#e8eef8'], spout:true},          // teapot
  {c:['#3a5a32','#5a7a4a','#8aa870'], rim:true},            // army helmet
  {c:['#8a3a3a','#c86a5a','#f0a890'], fringe:true},         // lampshade
  {c:['#5a6068','#9aa2aa','#d0d6dc'], stripes:true},        // tin can
  {c:['#b85a6a','#f0a0a8','#fff0e8'], conch:true},          // conch
  {c:['#c87a2a','#f0b860','#fff0c0'], ridges:true},         // scallop
  {c:['#4a3a5a','#8a7aa0','#d8d0e8'], spots:true},          // whelk
];
function rect(x,y,w,h,c){ ctx.fillStyle=c; ctx.fillRect(Math.round(x),Math.round(y),w,h); }
function drawHoarder(h){
  const S=SHELLS[h.shell], x=Math.round(h.x), y=h.y, st=h.stun>0, f=Math.floor(h.anim)&1;
  const wob=st?Math.round(Math.sin(h.anim*8)*(h.stun<60?1:0)):0;
  if(!st){ // legs and claws
    for(let k=0;k<3;k++){ const lx=x-5+k*4, up=(k+f)&1; rect(lx,y-3+up,1,3-up,'#6a2418'); rect(lx+1,y-3+up,1,1,'#a8402a'); }
    const cx=x+h.dir*8; rect(cx-1,y-6,3,3,'#c85a3a'); rect(cx+(h.dir>0?1:-1),y-7,1,2,'#e87a52');
    // eye stalks (eyes drawn in the glow pass)
    rect(x+h.dir*3,y-13,1,3,'#a8402a'); rect(x+h.dir*5,y-12,1,2,'#a8402a');
  }
  const sy=st?y-8:y-11;
  for(let j=0;j<8;j++){ const w=S.fringe?6+j:Math.round(7*Math.sqrt(1-((7-j)/8)**2)); const t=j/8;
    for(let i=-w;i<=w;i++){ let c=S.c[t<0.3?2:t<0.7?1:0]; if(i===-w||i===w||j===7) c='#07060c';
      if(S.stripes&&(j===3||j===5)) c=S.c[0];
      if(S.conch&&j<7&&((i+j*2+40)%5===0)) c=S.c[0];
      if(S.ridges&&j>1&&j<7&&(i%3===0)) c=S.c[0];
      if(S.spots&&j<7&&hash2(i+9,j)<0.18) c=S.c[2];
      rect(x+i+wob,sy+j,1,1,c); } }
  if(S.spout) { rect(x-h.dir*9+wob,sy+3,3,1,S.c[1]); rect(x-h.dir*10+wob,sy+2,1,1,S.c[1]); rect(x+wob,sy-2,2,2,S.c[2]); }
  if(S.rim) rect(x-8+wob,sy+7,17,1,S.c[0]);
  if(S.fringe) for(let i=-12;i<=12;i+=2) rect(x+i+wob,sy+8,1,1,'#f0c060');
}
function drawSentinel(s){
  const x=Math.round(s.x), y=s.y, f=s.look>0||s.alarm>0?0:Math.floor(s.anim)&1;
  rect(x-4,y-10+f,3,10-f,'#4a3218'); rect(x+1,y-10+(1-f),3,10-(1-f),'#5a3e20');     // legs
  rect(x-5,y-22,11,12,'#7a5a30'); rect(x-5,y-22,11,1,'#b08a48'); rect(x-5,y-11,11,1,'#3a2610');
  rect(x-3,y-19,1,1,'#d8b060'); rect(x+3,y-19,1,1,'#d8b060'); rect(x-2,y-16,5,1,'#4a3218');
  rect(x-1-(s.dir>0?0:6)+(s.dir>0?6:0),y-20,2,7,'#5a3e20');                          // arm
  rect(x-4,y-31,9,9,'#2a1c0e'); rect(x-3,y-30,7,7,s.alarm>0?'#7a1810':SENT_COL[SENT_MOOD()].house);     // lantern housing
  if(s.look>0&&s.look<50&&(s.look>>3)&1){ rect(x-1,y-41,2,4,'#ffd27a'); rect(x-1,y-36,2,1,'#ffd27a'); }   // '!' before it turns round
  rect(x-2,y-33,5,2,'#b08a48'); rect(x,y-35,1,2,'#b08a48');
}
function drawKing(K){
  const x=Math.round(K.x), y=K.y, f=Math.floor(K.anim*2)&1, lunge=K.lunge>0?Math.sin(K.lunge*0.3)*4:0;
  // legs
  for(let k=0;k<4;k++){ const lx=x-15+k*9, up=(k+f)&1&&K.state==='walk'?1:0; rect(lx,y-5+up,2,5-up,'#6a2418'); }
  // great claws
  const up=K.wind>0?6+((K.wind>>1)&1):0;
  for(const sd of [-1,1]){ const cx=x+sd*(22+lunge), y=K.y-up; rect(cx-3,y-14,7,6,'#c85a3a'); rect(cx-3,y-16,3,2,'#e87a52'); rect(cx+1,y-16,3,2,'#e87a52'); rect(cx-2,y-8,5,1,'#6a2418'); }
  // gilded dome shell with a crown on top
  for(let j=0;j<20;j++){ const w=Math.round(19*Math.sqrt(1-((19-j)/20)**2));
    for(let i=-w;i<=w;i++){ let c=j<5?'#f0d070':j<12?'#c8a040':'#8a6a28'; if(i===-w||i===w||j===19) c='#07060c';
      if((i+j*3)%11===0&&j>4&&j<17) c='#5a2a6a'; rect(x+i,y-26+j,1,1,c); } }
  for(let i=-6;i<=6;i++) rect(x+i,y-28,1,2,'#f0d070');
  for(const i of [-6,0,6]) { rect(x+i,y-31,1,3,'#f0d070'); }
  rect(x-1,y-29,3,1,'#e83a5a');
  // stalks
  rect(x-4,y-31,1,4,'#a8402a'); rect(x+4,y-31,1,4,'#a8402a');
}
function drawChandelier(C){
  const x=C.x, y=Math.round(C.y);
  if(C.state==='hang') for(let cy=C.ceil;cy<y;cy+=2) rect(x,cy,1,1,'#5a4626');
  rect(x-12,y+6,25,2,'#c8a040'); rect(x-10,y+8,21,1,'#8a6a28'); rect(x-1,y,3,6,'#c8a040');
  for(let i=-10;i<=10;i+=5){ rect(x+i,y+9,1,3,'#a8d8f0'); rect(x+i,y+3,1,3,'#f0e0a0'); }
}
function drawLever(L){
  rect(L.x-3,L.y-3,7,3,'#3a2c1c'); rect(L.x-3,L.y-3,7,1,'#8a6a28');
  const a=L.on?0.7:-0.7; for(let k=0;k<9;k++) rect(L.x+Math.sin(a)*k,L.y-3-Math.cos(a)*k,1,1,'#9a9aa8');
  rect(L.x+Math.sin(a)*9-1,L.y-3-Math.cos(a)*9-1,3,3,L.on?'#3ac84a':'#c83a3a');
}
function drawEnemies(E){
  if(E.chand){ drawChandelier(E.chand); drawLever(E.lever); }
  for(const h of E.hoarders) if(h.x>camX-20&&h.x<camX+VW+20) drawHoarder(h);
  for(const s of E.sentinels) drawSentinel(s);
  if(E.king) drawKing(E.king);
}
// beams cut the darkness like the torch does, tinted amber (red when they've spotted you)
function sentinelBeams(E,cx,cy,g){
  for(const s of E.sentinels){
    if(s.x<cx-SENT_LEN-20||s.x>cx+VW+SENT_LEN+20) continue;
    const ox=s.x+s.dir*3, oy=s.y-25, pts=beamRays(ox,oy,sentAngle(s),s.dir,SENT_LEN,SENT_HALF,30);
    const path=new Path2D(); path.moveTo(ox-cx,oy-cy); for(const [x,y] of pts) path.lineTo(x-cx,y-cy); path.closePath();
    const cut=g.createRadialGradient(ox-cx,oy-cy,0,ox-cx,oy-cy,SENT_LEN);
    cut.addColorStop(0,'rgba(0,0,0,0.85)'); cut.addColorStop(0.55,'rgba(0,0,0,0.85)'); cut.addColorStop(0.55,'rgba(0,0,0,0.55)'); cut.addColorStop(1,'rgba(0,0,0,0.1)');
    g.globalCompositeOperation='destination-out'; g.fillStyle=cut; g.fill(path);
    s._path=path;
  }
}
function sentinelTint(E){
  for(const s of E.sentinels){ if(!s._path) continue;
    ctx.globalCompositeOperation='lighter'; ctx.fillStyle=s.alarm>0?'rgba(255,60,40,0.16)':SENT_COL[SENT_MOOD()].tint; ctx.fill(s._path); ctx.globalCompositeOperation='source-over'; s._path=null; }
}
function drawEnemyGlows(E){
  for(const h of E.hoarders){ if(h.stun>0) continue;
    const c=h.alert?'#ff5a7a':'#7affe8'; rect(h.x+h.dir*3,h.y-14,1,1,c); rect(h.x+h.dir*5,h.y-13,1,1,c); }
  for(const s of E.sentinels){ const c=s.alarm>0?((frame>>2)&1?'#ff3a2a':'#ffa090'):(s.look>0&&s.look<50&&(s.look>>2)&1)?'#7a5418':SENT_COL[SENT_MOOD()].lamp;
    rect(s.x-2,s.y-29,5,5,c); rect(s.x-1,s.y-28,3,3,'#ffffff');
    ctx.fillStyle=s.alarm>0?'rgba(255,60,40,0.25)':SENT_COL[SENT_MOOD()].glow; ctx.fillRect(Math.round(s.x)-5,s.y-32,11,11); }
  const K=E.king; if(!K) return;
  const kc=K.wind>0?((frame>>2)&1?'#ff3a2a':'#ffffff'):K.state==='hoard'?'#ffe08a':'#ffb030';
  rect(K.x-4,K.y-32,2,2,kc); rect(K.x+3,K.y-32,2,2,kc);
  if(K.state==='hoard'&&((frame>>4)&3)===0) rect(K.x-8+((frame>>6)%3)*8,K.y-38-((frame>>2)&3),1,1,'#ffe08a');
  const C=E.chand; if(((frame+C.x)>>3)%6===0) rect(C.x-10+((frame>>3)%5)*5,Math.round(C.y)+10,1,1,'#ffffff');
  const L=E.lever; rect(L.x+Math.sin(L.on?0.7:-0.7)*9,L.y-3-Math.cos(L.on?0.7:-0.7)*9,1,1,L.on?'#7aff8a':'#ff7a6a');
}
// glowing algae for the palace lights
function drawAlgae(s,on){
  for(let k=0;k<14;k++){ const a=hash2(s.seed,k), b=hash2(k,s.seed+3);
    const x=s.x+Math.round(a*s.w), y=s.y+Math.round(b*s.h), pulse=0.5+0.5*Math.sin(frame*0.03+k);
    ctx.fillStyle=pulse>0.6?'#c8fff0':'#3ad8b8'; ctx.fillRect(x,y,1,1);
    if(pulse>0.8){ ctx.fillStyle='rgba(90,255,210,0.3)'; ctx.fillRect(x-1,y-1,3,3); } }
}

// broken columns, drawn in front of the hero: dithered, so you can still see yourself tucked behind one
function drawCovers(E){
  if(LEVEL.shore) return drawRockCovers(E);
  const hid=hidden(E);
  for(const c of E.cover){ if(c.x+c.w<camX-4||c.x>camX+VW+4) continue;
    const top=c.y-44-((c.x>>3)%3)*4, me=hid&&P.x>=c.x-2&&P.x+P.w<=c.x+c.w+2;
    for(let y=top;y<c.y;y++) for(let x=c.x;x<c.x+c.w;x++){
      const lx=x-c.x, ly=y-top;
      if(ly<4&&hash2(x,c.x)<0.5) continue;                              // broken top
      if(me&&((x+y)&1)&&lx>2&&lx<c.w-3&&ly>4) continue;                 // let the hero show through
      let col=lx===0||lx===c.w-1?'#05070e':(lx%6===3?'#1c3250':ramp(P_MAR,0.75-lx*0.02,x,y));
      if(ly>=c.y-top-5) col=ly===c.y-top-5?'#c8a040':'#5a4626';
      if((ly===10||ly===11)&&lx>0&&lx<c.w-1) col=ly===10?'#c8a040':'#7a6028';
      rect(x,y,1,1,col);
    }
  }
}

// ── The ending: a giant Sentinel's hand rises through the seabed and drags the hero into the deep ──
const GRAB_END=260, BED=1272;
const grabbing=()=>gameover&&win&&LEVEL.abyss;
function grabHand(t){
  let hy=BED+110, open=1;
  if(t>=40&&t<84){ const u=(t-40)/44; hy=BED+110-110*(1-(1-u)*(1-u)); }
  else if(t>=84) hy=BED;
  if(t>=88&&t<100) open=1-(t-88)/12; else if(t>=100) open=0;
  if(t>=110){ const u=t-110; hy=BED+u*0.35+u*u*0.018; }
  return {hx:LEVEL.exit.x, hy, open};
}
function updateGrab(t){
  const H=grabHand(t);
  if(t===6) SND.sfx('rumble');
  if(t===40){ SND.sfx('crash'); burst(H.hx,BED-2,'#4a74a0',16); burst(H.hx,BED-2,'#c8a040',8); }
  if(t===96){ SND.sfx('lever'); SND.sfx('alarm'); }
  if(t===112) SND.sfx('rumble');
  P.vx=0; P.vy=0; P.chute=false;
  if(t>=96) P.y=BED-P.h-2+(H.hy-BED);
  if(t>=96) P.x+=(H.hx-5-P.x)*0.2;
  if(t>=100&&t<190) camY+=(Math.min(P.y-VH*0.45,WH+40)-camY)*0.06;   // follow him down past the floor
}
function drawGrab(t){
  const {hx,hy,open}=grabHand(t);
  if(t>=40) rect(hx-40,BED-2,80,10,'#010308');                       // the hole it punched in the seabed
  drawHand(hx,hy,open,t>=96);
}
// The Giant Sentinel's eye, the same at any size: a brass rim, an amber lantern, a slit pupil, brass lids.
// R is the eye's radius; o.dx/o.dy move the pupil, o.lid closes the lids (0 open, 1 shut), o.stern turns it red.
function drawSentinelEye(cx,cy,R,o){
  o=o||{}; const lid=Math.max(0,Math.min(1,o.lid||0)), st=!!o.stern;
  const gap=Math.max(1,Math.round(R*0.07)), hiW=Math.max(1,Math.round(R*0.13)), olW=Math.max(1,Math.round(R*0.07)), ro=R+gap+hiW+olW;
  if(o.ring!==false) for(let y=-ro;y<=ro;y++) for(let x=-ro;x<=ro;x++){ const d=Math.hypot(x,y)+0.4; if(d<=R||d>ro) continue;   // +0.4: round circles, no stray pixels on the axes
    rect(cx+x,cy+y,1,1,d>R+gap+hiW?'#0a0806':d>R+gap?'#d8b060':'#140c08'); }
  const open=R*(1-lid);
  for(let y=-R;y<=R;y++) for(let x=-R;x<=R;x++){ const d=Math.hypot(x,y)+0.4; if(d>R) continue;
    if(lid>0&&Math.abs(y)>=open){ rect(cx+x,cy+y,1,1,Math.abs(y)-open<1?'#d8b060':'#4a3216'); continue; }   // the lids
    rect(cx+x,cy+y,1,1,d>R*0.9?'#4a2a08':d>R*0.73?(st?'#c83a20':'#c87a20'):(st?'#ff8a5a':'#ffcf70')); }
  if(lid>=0.85) return;
  const dx=Math.round(Math.max(-R*0.45,Math.min(R*0.45,o.dx||0))), dy=Math.round(Math.max(-R*0.33,Math.min(R*0.33,o.dy||0)));
  const ph=Math.max(2,Math.round(R*0.45)), pw=st?0:Math.max(0.5,R*0.09);                                  // the slit: a narrow lens shape
  for(let y=-ph;y<=ph;y++){ const yy=dy+y; if(Math.abs(yy)>=open-1) continue; const w=Math.round(pw*Math.sqrt(1-(y/(ph+1))**2));
    rect(cx+dx-w,cy+yy,2*w+1,1,'#2a1404'); }
  const hs=Math.max(1,Math.round(R*0.1)), hl=Math.round(R*0.4); if(hl<open-1) rect(cx-hl,cy-hl,hs,hs,'#ffffff');      // the glint
}
function drawHand(hx,hy,open,red){
  const BR='#9a7438', HI='#d8b060', DK='#4a3216', RV='#ffe08a', OL='#0a0806';
  // forearm, banded like the Sentinels' bodies
  for(let y=hy+26;y<hy+260;y++){ const band=((y-hy)%16)<3;
    for(let x=hx-26;x<=hx+26;x++){ const edge=Math.abs(x-hx)===26;
      rect(x,y,1,1,edge?OL:band?HI:(x<hx-14?DK:x>hx+18?DK:BR)); } }
  // palm
  for(let y=hy;y<hy+26;y++) for(let x=hx-34;x<=hx+34;x++){
    const edge=Math.abs(x-hx)===34||y===hy+25; rect(x,y,1,1,edge?OL:y<=hy+1?HI:(x-hx<-24?DK:BR)); }
  for(const [rx,ry] of [[-29,5],[29,5],[-29,19],[29,19],[0,22]]) rect(hx+rx,hy+ry,2,2,RV);
  // the lantern eye set in the palm, like the Sentinels' lanterns
  rect(hx-9,hy+4,19,17,OL); rect(hx-7,hy+6,15,13,red?'#8a2010':'#8a6020');
  // four fingers, two jointed segments each: spread when open, curling over him when closed
  const seg=(x,y,ang,len,r)=>{ const pts=[]; for(let k=0;k<=len;k++) pts.push([Math.round(x+Math.sin(ang)*k),Math.round(y-Math.cos(ang)*k)]);
    for(const [px,py] of pts) rect(px-r-1,py-r-1,2*r+3,2*r+3,OL);
    for(const [px,py] of pts) rect(px-r,py-r,2*r+1,2*r+1,BR);
    for(const [px,py] of pts) rect(px-1,py-1,2,2,HI);
    return [x+Math.sin(ang)*len, y-Math.cos(ang)*len]; };
  for(const fx of [-26,-9,9,26]){
    const sd=Math.sign(fx), a1=open*0.32*sd+(1-open)*0.1*sd, a2=a1-(1-open)*1.7*sd;
    let [x,y]=seg(hx+fx,hy+2,a1,20,4); rect(Math.round(x)-3,Math.round(y)-1,7,2,RV);   // knuckle
    [x,y]=seg(x,y,a2,15,3); rect(Math.round(x)-1,Math.round(y)-1,3,3,RV);
  }
  seg(hx-33,hy+14,-1.15*open+0.5*(1-open),18,4);                     // thumb
}
function drawGrabGlow(t){
  const {hx,hy,open}=grabHand(t);
  if(t<20) return;
  const red=t>=96, flick=red&&((frame>>2)&1);
  const col=red?(flick?'#ff3a2a':'#ffa090'):'#ffd27a';
  if(open>0.3){ rect(hx-5,hy+8,11,9,col); rect(hx-2,hy+10,5,5,'#ffffff');
    ctx.fillStyle=red?'rgba(255,60,40,0.18)':'rgba(255,200,100,0.16)'; ctx.beginPath(); ctx.moveTo(hx-6,hy+8); ctx.lineTo(hx-46,hy-100); ctx.lineTo(hx+46,hy-100); ctx.lineTo(hx+6,hy+8); ctx.fill(); }
  else { ctx.fillStyle=red?'rgba(255,60,40,0.35)':'rgba(255,200,100,0.3)'; for(const fx of [-17,0,17]) ctx.fillRect(hx+fx-1,hy-16,3,12); }   // light leaking between the fingers
  if(t<40){ ctx.fillStyle=`rgba(255,200,100,${(0.05+(t-20)/20*0.12).toFixed(2)})`; ctx.fillRect(hx-40,BED-4,80,8); }   // glow coming up through the floor
  // bubbles streaming up off the hand
  for(let k=0;k<16;k++){ const bx=hx-18+((k*29)%36)+Math.sin(frame*0.1+k)*2, by=hy+30-((frame*1.2+k*23)%120);
    if(by>LEVEL.water+2){ ctx.fillStyle=k&1?'#c8f0ff':'#6ab0d8'; ctx.fillRect(Math.round(bx),Math.round(by),1,1); } }
}
