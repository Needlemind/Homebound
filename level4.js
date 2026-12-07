// ═══ Level 4: THE DEEP ═══
// Entirely under water. The torch dies; the only light comes from the creatures. Air is the clock:
// vents top it up (and remember your progress), the air pocket in the far corner holds the part.
const L4 = LEVEL = newLevel(1600, 960, {x:1552, y:216});
L4.underwater = true; L4.dawn = true; L4.lights = [];
L4.spawn = {x:120, y:128};
L4.air = [{x:1328, y:120, w:272, h:110}];          // the air pocket; its bottom edge is the waterline
{
  const T=8, TW=L4.w/T, TH=L4.h/T, tile=new Uint8Array(TW*TH).fill(1);
  const CAV={ A:[130,150,100,100], B:[460,280,150,110], C:[625,110,80,55], D:[380,560,90,70], F:[890,330,80,60],
              G:[720,700,170,110], K:[300,880,100,58], H:[1060,720,130,90], L:[1470,860,95,62], I:[1260,470,90,80], J:[1460,220,135,95] };
  const TUN=[[220,190,330,250,30],[560,200,615,140,26],[420,370,400,520,26],[600,300,820,325,24],[450,600,580,680,32],
             [600,760,380,860,28],[870,700,960,720,30],[1170,760,1390,860,28],[1120,640,1240,520,28],[1290,400,1360,290,26]];
  const free=(px,py)=>{
    for(const k in CAV){ const [cx,cy,rx,ry]=CAV[k]; if(((px-cx)/rx)**2+((py-cy)/ry)**2<1) return true; }
    for(const [x1,y1,x2,y2,r] of TUN){ const dx=x2-x1, dy=y2-y1, u=Math.max(0,Math.min(1,((px-x1)*dx+(py-y1)*dy)/(dx*dx+dy*dy)));
      if(Math.hypot(px-x1-dx*u,py-y1-dy*u)<r) return true; }
    return false; };
  for(let ty=1;ty<TH-1;ty++) for(let tx=1;tx<TW-1;tx++) if(free(tx*T+4,ty*T+4)) tile[ty*TW+tx]=0;
  for(let ty=216/T;ty<240/T;ty++) for(let tx=1488/T;tx<TW;tx++) tile[ty*TW+tx]=1;   // the dry ledge in the air pocket
  L4.tile=tile; L4.T=T; L4.CAV=CAV; L4.TUN=TUN;
  // collision: merge solid tiles into rectangles (row runs, then stacked runs)
  const runs=[]; let open={};
  for(let ty=0;ty<TH;ty++){ const now={};
    for(let tx=0;tx<TW;){ if(!tile[ty*TW+tx]){ tx++; continue; } let e=tx; while(e<TW&&tile[ty*TW+e]) e++;
      const key=tx+','+e, prev=open[key];
      if(prev){ prev.h+=T; now[key]=prev; } else { const r={x:tx*T,y:ty*T,w:(e-tx)*T,h:T,t:'g'}; runs.push(r); now[key]=r; }
      tx=e; }
    open=now; }
  L4.solids=runs; L4.colliders=runs;
  const solidAt=(x,y)=>{ const tx=x/T|0, ty=y/T|0; return tx<0||ty<0||tx>=TW||ty>=TH||tile[ty*TW+tx]===1; };
  L4.solidAt=solidAt;
  const floorBelow=(x,y)=>{ while(y<L4.h&&!solidAt(x,y)) y++; return y; };
  // scrap: three or four in each cavern, more in the dead ends (they cost air to reach)
  const r=rng(404), N={A:3,B:4,C:4,D:3,F:3,G:4,K:4,H:3,L:3,I:2};
  for(const k in N){ const [cx,cy,rx,ry]=CAV[k]; let n=N[k], tries=0;
    while(n>0&&tries++<400){ const a=r()*Math.PI*2, d=Math.sqrt(r())*0.72, x=Math.round(cx+Math.cos(a)*rx*d), y=Math.round(cy+Math.sin(a)*ry*d);
      if(solidAt(x-4,y-4)||solidAt(x+10,y-4)||solidAt(x-4,y+14)||solidAt(x+10,y+14)) continue;
      if(L4.orbs.some(o=>Math.hypot(o.x-x,o.y-y)<26)) continue;
      L4.orbs.push({x,y}); n--; } }
  // air vents on the cave floor: breathe, and the cave remembers what you've collected
  L4.vents=[470,720,1262].map((x,i)=>({x, y:floorBelow(x,[280,700,470][i])}));
  // anemones glowing on the floors
  const ANEM=[[90,'A',[255,120,200]],[170,'A',[120,255,170]],[380,'B',[90,200,255]],[560,'B',[255,120,200]],[640,'C',[200,140,255]],
              [350,'D',[120,255,170]],[620,'G',[90,200,255]],[830,'G',[255,170,90]],[260,'K',[255,120,200]],[340,'K',[90,200,255]],
              [1010,'H',[200,140,255]],[1120,'H',[120,255,170]],[1440,'L',[255,120,200]],[880,'F',[90,200,255]],[1230,'I',[255,170,90]]];
  L4.anem=ANEM.map(([x,k,col])=>({x, y:floorBelow(x,CAV[k][1])-2, col}));
  // creatures: drifting jellies in the big caves, little shoals of lanternfish working the tunnels
  L4.fish=[];
  const JEL=[['A',[255,110,200]],['B',[170,120,255]],['B',[255,110,200]],['D',[120,200,255]],['G',[255,110,200]],['G',[170,120,255]],
             ['K',[120,255,200]],['H',[170,120,255]],['I',[255,110,200]],['L',[120,200,255]],['C',[120,255,200]],['F',[255,160,110]],['J',[120,200,255]]];
  JEL.forEach(([k,col],i)=>{ let [cx,cy,rx,ry]=CAV[k]; if(k==='J'){ cy=280; ry=30; } L4.fish.push({kind:'jelly',cx,cy,rx:rx*0.55,ry:ry*0.5,col,ph:i*1.7,sp:0.0025+((i*37)%10)*0.0003}); });
  TUN.forEach(([x1,y1,x2,y2],i)=>{ if(i===3) return; L4.fish.push({kind:'shoal',x1,y1,x2,y2,col:i&1?[120,255,170]:[80,230,255],ph:i*2.1,sp:0.004+(i%3)*0.0012}); });
  for(const k of ['B','G','H']){ const [cx,cy,rx,ry]=CAV[k]; L4.fish.push({kind:'shoal',x1:cx-rx*0.6,y1:cy-ry*0.2,x2:cx+rx*0.6,y2:cy+ry*0.1,col:[80,230,255],ph:cx,sp:0.003}); }
}
LEVEL = L1;

// ── Rock: a cave carved from the tile map, edges eroded so it doesn't look like a grid ──
const ROCK=['#020308','#04060c','#070a14','#0b1020','#111a2c'];
function buildCaveTerrain(L){
  const W=L.w, H=L.h, N=W*H, p=new Pix(W,H), M=new Uint8Array(N), T=L.T, TW=W/T;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++) M[y*W+x]=L.tile[(y/T|0)*TW+(x/T|0)];
  // distance to open water (chamfer), used to erode the edges and shade the rock
  const D=new Uint8Array(N).fill(255);
  for(let i=0;i<N;i++) if(!M[i]) D[i]=0;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const i=y*W+x; if(!D[i]) continue; let d=D[i];
    if(x>0) d=Math.min(d,D[i-1]+1); if(y>0) d=Math.min(d,D[i-W]+1); D[i]=d; }
  for(let y=H-1;y>=0;y--) for(let x=W-1;x>=0;x--){ const i=y*W+x; if(!D[i]) continue; let d=D[i];
    if(x<W-1) d=Math.min(d,D[i+1]+1); if(y<H-1) d=Math.min(d,D[i+W]+1); D[i]=d; }
  const NZ=noise2(77,40);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const i=y*W+x; if(!M[i]) continue;
    const d=D[i], n=NZ(x/9,y/9)*0.7+NZ(x/3,y/3)*0.3;
    if(d<=3&&n*4>d+0.6&&!(L.air[0]&&x>=1488&&y>=216&&y<222)) { M[i]=0; continue; }   // eroded edge (keep the ledge top flat)
    const up=y>0&&D[i-W]<d, top=y>2&&!M[i-W*2];
    let c;
    if(d<=1) c=up?'#2a6a80':'#02040a';
    else if(d<=3&&up) c='#1a4258';
    else c=ramp(ROCK,0.75-Math.min(1,d/40)*0.6+n*0.25,x,y);
    if(d>4&&hash2(x,y)<0.004) c=hash2(y,x)<0.5?'#3ad8c8':'#8a6aff';     // flecks of glowing mineral
    p.set(x,y,c);
  }
  // kelp and tube worms on the floors
  for(let x=20;x<W-20;x+=3){ if(hash2(x,91)>0.22) continue;
    for(let y=20;y<H-2;y++){ const i=y*W+x; if(M[i]||!M[i+W]) continue;
      if(L.air.some(a=>x>a.x&&x<a.x+a.w&&y<a.y+a.h)) break;
      const h=6+Math.floor(hash2(x,y)*18), green=hash2(y,x)<0.6;
      for(let k=0;k<h;k++){ const xx=x+Math.round(Math.sin((y-k)*0.35+x)*1.5); p.set(xx,y-k,green?(k%3?'#0e3a2c':'#165a40'):(k%3?'#3a1838':'#5a2a4e')); }
      break; } }
  for(const a of L.anem){ for(let k=-3;k<=3;k++){ const h=3+((k+3)%3); for(let j=0;j<h;j++) p.set(a.x+k,a.y-j,j===h-1?'#e8f0ff':`rgb(${a.col[0]*0.5|0},${a.col[1]*0.5|0},${a.col[2]*0.5|0})`); } }
  for(const v of L.vents) for(let k=-6;k<=6;k++){ const h=4-Math.abs(k)/2|0; for(let j=0;j<h;j++) p.set(v.x+k,v.y-1-j,j===h-1?'#3a5a6a':'#1a2a3a'); }
  // rim: open water touching rock, drawn faintly over the dark so the cave's shape always reads
  const rim=new Pix(W,H);
  for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++){ const i=y*W+x; if(M[i]) continue;
    if(L.air.some(a=>x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h)) continue;
    if(M[i+W]) rim.set(x,y,(x&1)?'#2a7a90':'#1a6070');
    else if(M[i-1]||M[i+1]||M[i-W]) if((x+y)&1) rim.set(x,y,'#16465a'); }
  L.rim=rim.done();
  L.mask=M;
  return p.done();
}
// darkness: deep everywhere, a little thinner in the open water and the air pocket
function buildCaveDark(L){
  const W=L.w, H=L.h, dark=new Pix(W,H), M=L.mask;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const i=y*W+x;
    const inAir=L.air.some(a=>x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h);
    const a=M[i]?0.9:inAir?0.6:0.6, lv=[0.6,0.72,0.84,0.93], q=(a-0.6)/0.33*3, lo=Math.floor(q);
    const v=lv[Math.min(3,lo+((q-lo)>bay(x,y)?1:0))];
    dark.d[i]=(Math.round(v*255)<<24)|0x0a0401;
  }
  return dark.done();
}
// hand clip: only draw the giant hand where there's open water
function caveClip(L){
  const p=new Path2D();
  for(const k in L.CAV){ const [cx,cy,rx,ry]=L.CAV[k]; p.moveTo(cx+rx,cy); p.ellipse(cx,cy,rx,ry,0,0,Math.PI*2); }
  for(const [x1,y1,x2,y2,r] of L.TUN) for(let u=0;u<=1;u+=0.05){ const x=x1+(x2-x1)*u, y=y1+(y2-y1)*u; p.moveTo(x+r,y); p.arc(x,y,r,0,Math.PI*2); }
  return p;
}

// ── Background: black-blue water, far rock, marine snow, and the giant Sentinel's head watching ──
const HEAD={x:256,y:150};
function buildDeepBackground(){
  const BW=512, BH=314, p=new Pix(BW,BH), NZ=noise2(33,30);
  for(let y=0;y<BH;y++) for(let x=0;x<BW;x++){
    let c=ramp(['#07122e','#081434','#06102a','#050c1e'],y/BH,x,y);
    const ridge=BH-60-NZ(x/40,1)*70-NZ(x/12,2)*14, roof=30+NZ(x/35,5)*50;
    if(y>ridge) c=y>ridge+3?ramp(['#050a16','#03060e'],(y-ridge)/60,x,y):'#0a1426';
    if(y<roof) c=y<roof-3?'#02040a':'#081020';
    if(hash2(x,y)<0.0025) c='#2a4a6a';                                    // marine snow
    p.set(x,y,c); }
  const bgImg=p.done(), hp=new Pix(BW,BH);
  // the head: a great lantern-helmed box, half sunk in silt, kelp hanging off it
  const hx=HEAD.x, hy=HEAD.y, hw=58, hh=48;
  for(let y=hy-hh-12;y<hy+hh+20;y++) for(let x=hx-hw-8;x<=hx+hw+8;x++){
    const lx=x-hx, ly=y-hy; let c=null;
    if(Math.abs(lx)<=hw&&Math.abs(ly)<=hh&&!(Math.abs(lx)>hw-6&&Math.abs(ly)>hh-6&&Math.hypot(Math.abs(lx)-(hw-6),Math.abs(ly)-(hh-6))>6)){
      const edge=Math.abs(lx)>=hw-1||Math.abs(ly)>=hh-1;
      c=edge?'#4a4430':(ly%14===0||lx%20===0)?'#1e1c14':ramp(['#26221a','#343024','#423c2c'],0.6-lx/hw*0.3-ly/hh*0.2,x,y);
      if(Math.hypot(lx,ly)<13) c='#06060a';                              // the eye socket: round, like its eye
      if(ly>22&&ly<38&&Math.abs(lx)<34&&(lx&3)===0) c='#0a0a0c';          // grille
      if((Math.abs(lx)===hw-8)&&(ly%12===4)) c='#8a7a50';                 // rivets
    }
    if(Math.abs(ly+hh+6)<6&&Math.abs(lx)<5) c=ly+hh+6<-3?'#5a5038':'#3a3424';   // crest
    if(Math.abs(lx)>hw&&Math.abs(lx)<hw+8&&Math.abs(ly)<10) c='#3a3428';  // ear bolts
    if(c) hp.set(x,y,c);
  }
  for(let x=hx-hw-30;x<hx+hw+30;x++) for(let y=hy+hh-8;y<BH;y++){ const s=hy+hh-6+Math.sin(x*0.07)*5+NZ(x/9,8)*6; if(y>s&&y<s+18) hp.set(x,y,y<s+2?'#1a2a3a':ramp(['#0a1424','#060c18'],(y-s)/18,x,y)); }
  for(let k=0;k<9;k++){ const kx=hx-hw+6+k*13, len=10+((k*7)%20);
    for(let j=0;j<len;j++) hp.set(kx+Math.round(Math.sin(j*0.4+k)*1.5),hy-hh+j,'#1a4030'); }
  return {img:bgImg, head:hp.done(), BW, BH};
}
function drawDeepBackground(bg,cx,cy){
  const ox=Math.round(-cx*0.15), oy=Math.round(-cy*0.15);
  ctx.drawImage(bg.img,ox,oy);
}

// ── Light sprites: dithered, stepped circles (cut out of the dark) and coloured halos ──
const CUTS={}, GLOWS={};
function cutSprite(r){ if(CUTS[r]) return CUTS[r];
  const cv=document.createElement('canvas'); cv.width=cv.height=r*2; const g=cv.getContext('2d');
  for(let y=0;y<r*2;y++) for(let x=0;x<r*2;x++){ const d=Math.hypot(x-r+0.5,y-r+0.5)/r; if(d>=1) continue;
    const a=d<0.35?0.95:(1-d)/0.65*0.95, q=Math.floor(a*3+bay(x,y))/3; if(q<=0) continue;
    g.fillStyle=`rgba(0,0,0,${Math.min(0.95,q).toFixed(2)})`; g.fillRect(x,y,1,1); }
  return CUTS[r]=cv; }
function glowSprite(r,col){ const key=r+':'+col; if(GLOWS[key]) return GLOWS[key];
  const cv=document.createElement('canvas'); cv.width=cv.height=r*2; const g=cv.getContext('2d');
  for(let y=0;y<r*2;y++) for(let x=0;x<r*2;x++){ const d=Math.hypot(x-r+0.5,y-r+0.5)/r; if(d>=1) continue;
    const a=(1-d)*(1-d), q=Math.floor(a*3+bay(x,y)*0.999)/3*0.42; if(q<=0) continue;
    g.fillStyle=`rgba(${col[0]},${col[1]},${col[2]},${q.toFixed(2)})`; g.fillRect(x,y,1,1); }
  return GLOWS[key]=cv; }

// ── Runtime ──
const AIR_SECS=45, INTRO_FREE=74, TORCH_OFF=150;
function makeDeep(L){
  return { t:0, o2:1, out:0, bub:[], beep:0, strokeT:0, held:false, ventHint:false, lowHint:false,
    check:{x:L.spawn.x, y:L.spawn.y, got:null}, vents:L.vents.map(v=>({...v})),
    fish:L.fish.map(f=>({...f, x:f.cx||f.x1, y:f.cy||f.y1, dir:1})),
    clip:L._clip||(L._clip=caveClip(L)), eye:{x:0,y:0,blink:0}, block:{state:'wait',t:0} };
}
const headInAir=()=>LEVEL.air.some(a=>P.x+5>a.x&&P.x+5<a.x+a.w&&P.y+10<a.y+a.h&&P.y+10>a.y);
const bodyInAir=()=>LEVEL.air.some(a=>P.x+5>a.x&&P.x+5<a.x+a.w&&P.y+14<a.y+a.h);
function introHand(t){
  const hx=LEVEL.spawn.x+5; let hy, open=0;
  if(t<60){ const u=t/60; hy=40+110*(1-(1-u)*(1-u)); }
  else hy=150;
  if(t>=60&&t<74) open=(t-60)/14; else if(t>=74) open=1;
  if(t>=84){ const u=t-84; hy=150+u*u*0.04+u*0.2; }
  return {hx,hy,open};
}
function updateDeep(D){
  D.t++;
  const t=D.t;
  // the giant hand lets go
  if(t<INTRO_FREE){ const H=introHand(t); P.x=H.hx-5; P.y=H.hy-24; P.vx=0; P.vy=0; P.dir=1; P.grnd=false; return; }
  if(t===INTRO_FREE){ P.vy=0.3; SND.sfx('swim'); }
  if(t===INTRO_FREE+40) showToast('~IT LETS YOU GO. SOMETHING VAST IS WATCHING YOU',200);
  if(t>=90&&t<TORCH_OFF&&D.torch!==torchOn(t)){ SND.sfx('flick'); }
  D.torch=torchOn(t);
  if(t===TORCH_OFF+10) showToast('YOUR TORCH HAS DIED. FOLLOW THE GLOW',200);
  if(t===TORCH_OFF+240) showToast('AIR IS RUNNING OUT. FIND THE AIR POCKET',220);
  // blacked out: fade, then wake at the last vent with the scrap you had there
  if(D.out>0){ D.out++; P.vx*=0.9; P.vy=Math.min(P.vy+0.03,0.5);
    if(D.out===70){ Object.assign(P,{x:D.check.x,y:D.check.y,vx:0,vy:0});
      if(D.check.got) orbs.forEach((o,i)=>o.got=D.check.got[i]); else orbs.forEach(o=>o.got=false);
      unlocked=orbs.filter(o=>o.got).length>=CUR.need; D.o2=1; camX=Math.max(0,Math.min(WW-VW,P.x-VW/2)); camY=Math.max(0,Math.min(CAM_MAXY,P.y-VH*0.55)); }
    if(D.out===80) showToast('~YOU WAKE BY THE LAST AIR VENT',160);
    if(D.out>=130) D.out=0;
    const r=stepTiles(P); P.x=r.x; P.y=r.y; P.vx=r.vx; P.vy=r.vy; P.grnd=r.grnd; P.on=r.on;
    return; }

  const air=bodyInAir(), left=K['ArrowLeft']||K['KeyA'], right=K['ArrowRight']||K['KeyD'];
  const up=K['Space']||K['ArrowUp']||K['KeyW'], down=K['ArrowDown']||K['KeyS'];
  let moving=false;
  if(air){
    // the air pocket: ordinary walking and jumping
    if(left){P.vx=-WALK;P.dir=-1;moving=true;} else if(right){P.vx=WALK;P.dir=1;moving=true;} else {P.vx*=FRIC; if(Math.abs(P.vx)<0.08)P.vx=0;}
    if(up&&P.grnd&&!D.held){ P.vy=JUMP*0.8; P.grnd=false; SND.sfx('jump'); }
    P.vy=Math.min(P.vy+G,MAXFALL);
    P.wet=false;
  } else {
    if(!P.wet&&P.vy>1){ P.wet=true; burst(P.x+5,P.y+8,'#c8e8ff',8); SND.sfx('splash'); P.vy*=0.35; }
    P.wet=true;
    if(left){P.vx=Math.max(P.vx-0.09,-1.25);P.dir=-1;moving=true;} else if(right){P.vx=Math.min(P.vx+0.09,1.25);P.dir=1;moving=true;} else P.vx*=0.94;
    if(D.strokeT>0) D.strokeT--;
    if(up&&(!D.held||D.strokeT===0)){                                  // a swim stroke; hold to keep kicking
      const surf=LEVEL.air.find(a=>P.x+5>a.x&&P.x+5<a.x+a.w&&P.y+14-(a.y+a.h)<16);
      P.vy=surf?-5.4:Math.max(P.vy-2.3,-2.8); D.strokeT=24; SND.sfx('swim');
      for(let k=0;k<3;k++) D.bub.push({x:P.x+5+P.dir*3,y:P.y+4,vy:-0.4-Math.random()*0.5,life:60+Math.random()*40,ph:Math.random()*6});
      moving=true; }
    if(down) P.vy=Math.min(P.vy+0.14,2.2);
    else P.vy=Math.min(P.vy+0.055,1.0);
    P.vy*=0.975;
  }
  D.held=up;
  const want=P.vx;
  const r=stepTiles(P); P.x=r.x; P.y=r.y; P.vx=r.vx; P.vy=r.vy; P.grnd=r.grnd; P.on=r.on;
  // swimming into a small step of rock: slide over (or under) it instead of snagging
  if(!air&&moving&&Math.abs(want)>0.2&&r.vx===0){ const sx=Math.sign(want);
    for(const dy of [-1,-2,-3,-4,-5,1,2,3,4,5]) if(boxFree(P.x+sx,P.y+dy)){ P.y+=dy; P.x+=sx; P.vx=want*0.6; break; } }
  P.x=Math.max(0,Math.min(WW-P.w,P.x));
  if(P.grnd&&moving){ if(++P.at>(air?2:5)){P.at=0;P.anim=(P.anim+1)%8; if(air&&(P.anim===0||P.anim===4)) SND.sfx('step');} }
  else if(P.grnd){P.anim=0;P.at=0;}
  if(P.inv>0) P.inv--;
  updateBlock(D);
  // helmet bubbles
  if(!headInAir()&&(moving?t%9===0:t%40===0)) D.bub.push({x:P.x+5+P.dir*3,y:P.y+4,vy:-0.3-Math.random()*0.4,life:70+Math.random()*50,ph:Math.random()*6});
  // air: drains in the water, fills in the pocket and at vents
  let fill=0;
  if(headInAir()) fill=0.02;
  for(const v of D.vents) if(Math.abs(P.x+5-v.x)<10&&P.y+P.h>v.y-80&&P.y<v.y){ fill=0.014;
    if(!v.used||D.check.vent!==v){ D.check={x:v.x-5,y:v.y-40,got:orbs.map(o=>o.got),vent:v}; if(!v.used) D.eye.blink=12; v.used=true; }
    if(!D.ventHint){ D.ventHint=true; showToast('AN AIR VENT! BREATHE IN. YOUR PROGRESS IS SAVED',200); } }
  if(fill) D.o2=Math.min(1,D.o2+fill);
  else if(t>TORCH_OFF&&!gameover) D.o2-=1/(AIR_SECS*60);
  if(D.o2<0.25&&!fill&&++D.beep>=(D.o2<0.1?24:48)){ D.beep=0; SND.sfx('o2'); if(!D.lowHint){ D.lowHint=true; showToast('LOW ON AIR! FIND A VENT',150); } }
  if(D.o2<=0){ D.o2=0; D.out=1; TL('reset','blackout'); SND.sfx('drop'); }
}
// once, the giant reaches up through the floor of the east tunnel: not that way
const BLOCK={x:690, top:338, low:430};
function blockY(B){ if(B.state==='rise') return BLOCK.low-(BLOCK.low-BLOCK.top)*(1-(1-B.t/40)**2);
  if(B.state==='hold') return BLOCK.top+Math.sin(B.t*0.08)*1.5; if(B.state==='fall') return BLOCK.top+(B.t/50)**2*(BLOCK.low-BLOCK.top); return BLOCK.low; }
function updateBlock(D){
  const B=D.block, cx=P.x+5, cy=P.y+11;
  if(B.state==='wait'){ if(cx>600&&cx<655&&cy>270&&cy<345&&P.vx>=0){ B.state='rise'; B.t=0; SND.sfx('rumble'); SND.sfx('crash');
      burst(BLOCK.x,326,'#16465a',14); burst(BLOCK.x,326,'#c8a040',6); showToast('~NOT THAT WAY...',200); } return; }
  if(B.state==='gone') return;
  B.t++;
  if(B.state==='rise'&&B.t>=40){ B.state='hold'; B.t=0; SND.sfx('alarm'); }
  else if(B.state==='hold'&&B.t>=200){ B.state='fall'; B.t=0; SND.sfx('rumble'); }
  else if(B.state==='fall'&&B.t>=50){ B.state='gone'; }
  // the fingers are a barrier while they're up; you drift gently back the way you came
  if(B.state!=='fall'||B.t<20){ const wall=BLOCK.x-33;
    if(P.x+P.w>wall&&P.x<BLOCK.x+30&&cy>268&&cy<358){ P.x=wall-P.w; P.vx=Math.min(P.vx,-0.9); } }
}
function drawBlockHand(D){
  const B=D.block; if(B.state==='wait'||B.state==='gone') return;
  ctx.save(); ctx.clip(D.clip); drawHand(BLOCK.x,Math.round(blockY(B)),1,B.state==='hold'); ctx.restore();
}
// the cave is tiles, so the swimmer moves a pixel at a time and simply stops at rock: he can't pass through it
function boxFree(x,y){ const T=LEVEL.T, x0=Math.floor(x/T), x1=Math.floor((x+P.w-0.01)/T), y0=Math.floor(y/T), y1=Math.floor((y+P.h-0.01)/T), TW=LEVEL.w/T, TH=LEVEL.h/T;
  for(let ty=y0;ty<=y1;ty++) for(let tx=x0;tx<=x1;tx++){ if(tx<0||ty<0||tx>=TW||ty>=TH||LEVEL.tile[ty*TW+tx]) return false; } return true; }
function stepTiles(e){
  let x=e.x, y=e.y, vx=e.vx, vy=e.vy, grnd=false;
  if(!boxFree(x,y)){ const o=unstick(x,y); x=o[0]; y=o[1]; }
  let n=Math.abs(vx); const sx=Math.sign(vx);
  while(n>0){ const d=Math.min(1,n)*sx; if(boxFree(x+d,y)){ x+=d; n-=1; } else { vx=0; break; } }
  n=Math.abs(vy); const sy=Math.sign(vy);
  while(n>0){ const d=Math.min(1,n)*sy; if(boxFree(x,y+d)){ y+=d; n-=1; } else { if(sy>0) grnd=true; vy=0; break; } }
  if(!grnd&&vy>=0&&!boxFree(x,y+1)) grnd=true;
  return {x,y,vx,vy,grnd,on:grnd?'g':''};
}
function unstick(x,y){ for(let r=1;r<64;r++) for(let a=0;a<16;a++){ const nx=x+Math.round(Math.cos(a/8*Math.PI)*r), ny=y+Math.round(Math.sin(a/8*Math.PI)*r); if(boxFree(nx,ny)) return [nx,ny]; } return [LEVEL.spawn.x,LEVEL.spawn.y]; }
function torchOn(t){ if(t<90) return true; if(t>=TORCH_OFF) return false;
  const pattern=[1,0,1,1,0,0,1,0,1,0,0,0,1,0,0,0,0,1,0,0]; return !!pattern[((t-90)/3|0)%pattern.length]&&t<TORCH_OFF-10; }
function updateDeepWorld(D){
  if(gameover&&win) dawnChase(frame-overAt);
  for(const f of D.fish){ f.ph+=f.sp*60/60;
    let nx, ny;
    if(f.kind==='jelly'){ nx=f.cx+Math.sin(f.ph*0.7)*f.rx; ny=f.cy+Math.sin(f.ph*1.1+1)*f.ry; }
    else { const u=0.5+0.5*Math.sin(f.ph); nx=f.x1+(f.x2-f.x1)*u; ny=f.y1+(f.y2-f.y1)*u+Math.sin(f.ph*5)*3; }
    if(Math.abs(nx-f.x)>0.01) f.dir=nx>f.x?1:-1; f.x=nx; f.y=ny; }
  for(const b of D.bub){ b.life--; b.y+=b.vy; b.vy=Math.max(b.vy-0.01,-1.1); b.x+=Math.sin(b.ph+b.life*0.15)*0.3;
    if(LEVEL.solidAt(b.x,b.y)||LEVEL.air.some(a=>b.x>a.x&&b.x<a.x+a.w&&b.y<a.y+a.h)) b.life=0; }
  D.bub=D.bub.filter(b=>b.life>0);
  if(D.bub.length>80) D.bub.splice(0,D.bub.length-80);
  // the head's gaze drifts after you
  const E=D.eye, sx=HEAD.x-camX*0.15, sy=HEAD.y-camY*0.15, tx=P.x+5-camX-sx, ty=P.y+8-camY-sy, d=Math.hypot(tx,ty)||1;
  E.x+=(tx/d*6-E.x)*0.04; E.y+=(ty/d*4-E.y)*0.04;
  if(E.blink>0) E.blink--; else if(Math.random()<0.003) E.blink=12;
}

// ── Drawing ──
function drawFishBody(f){
  const x=Math.round(f.x), y=Math.round(f.y), [r,g,b]=f.col, dim=`rgb(${r*0.35|0},${g*0.35|0},${b*0.35|0})`;
  if(f.kind==='jelly'){ const p=Math.sin(f.ph*6)*1;
    for(let j=0;j<5;j++){ const w=Math.round(5-(4-j)*(4-j)*0.25+p*(j>2?0.5:0)); rect(x-w,y-5+j,w*2+1,1,j===0?`rgb(${r},${g},${b})`:dim); }
    for(let k=-3;k<=3;k+=2) for(let j=0;j<6;j++) if((j+k)&1) rect(x+k+Math.round(Math.sin(f.ph*4+j*0.6+k)*1),y+j,1,1,dim); }
  else for(let k=0;k<4;k++){ const fx=x+Math.round(Math.sin(f.ph*3+k*1.7)*7), fy=y+Math.round(Math.cos(f.ph*2+k*2.3)*4);
    rect(fx-1,fy,3,1,dim); rect(fx-f.dir*2,fy,1,1,dim); }
}
function drawDeepWorld(D){
  for(const f of D.fish) if(f.x>camX-30&&f.x<camX+VW+30&&f.y>camY-30&&f.y<camY+VH+30) drawFishBody(f);
  for(const v of D.vents) if(v.x>camX-20&&v.x<camX+VW+20) for(let k=0;k<10;k++){ const yy=v.y-((frame*0.9+k*17)%80), xx=v.x+Math.sin(frame*0.08+k)*3+((k*5)%9)-4;
    rect(xx,yy,k%3?1:2,k%3?1:2,k&1?'#a8e8ff':'#5aa8d8'); }
  for(const b of D.bub) rect(b.x,b.y,b.life>90?2:1,b.life>90?2:1,'#b8ecff');
}
function drawIntroHand(D){
  drawBlockHand(D);
  if(D.t>200) return;
  const {hx,hy,open}=introHand(D.t);
  ctx.save(); ctx.clip(D.clip); drawHand(hx,hy,open,false); ctx.restore();
}
function deepLights(D){
  const L=[];
  for(const f of D.fish) L.push({x:f.x,y:f.y,r:f.kind==='jelly'?44:32,col:f.col});
  for(const a of LEVEL.anem) L.push({x:a.x,y:a.y-3,r:26+Math.round(Math.sin(frame*0.03+a.x)*3),col:a.col});
  for(const v of D.vents) L.push({x:v.x,y:v.y-30,r:30,col:[150,220,255]});
  L.push({x:P.x+5+P.dir*3,y:P.y+5,r:14,col:[150,200,255]});
  if(D.block.state!=='wait'&&D.block.state!=='gone') L.push({x:BLOCK.x,y:blockY(D.block)-24,r:44,col:D.block.state==='hold'?[255,90,60]:[255,190,90]});          // the faint glow of the visor
  if(!(gameover&&win)) L.push({x:LEVEL.exit.x,y:LEVEL.exit.y-8,r:unlocked?40:26,col:unlocked?[255,200,110]:[120,140,180]});
  return L;
}
function drawLighting4(cx,cy,D){
  const g=LIGHT_SCRATCH.getContext('2d');
  g.globalCompositeOperation='copy'; g.drawImage(CUR.dark,cx,cy,VW,VH,0,0,VW,VH);
  g.globalCompositeOperation='destination-out';
  const lights=deepLights(D).filter(l=>l.x+l.r>cx&&l.x-l.r<cx+VW&&l.y+l.r>cy&&l.y-l.r<cy+VH);
  for(const l of lights){ const s=cutSprite(l.r); g.drawImage(s,Math.round(l.x-cx-l.r),Math.round(l.y-cy-l.r)); }
  let beam=null;
  if(D.torch){ beam=torchBeam(cx,cy); g.fillStyle=beam.cut; g.fill(beam.path); }
  if(gameover&&win){ const t=frame-overAt, a=Math.min(1,t/60); if(a>0){ g.globalAlpha=a*0.8; g.fillStyle='#000'; g.fill(dawnPath(cx,cy,t)); g.globalAlpha=1; } }
  g.globalCompositeOperation='source-over';
  ctx.drawImage(LIGHT_SCRATCH,0,0);
  ctx.globalCompositeOperation='lighter';
  for(const l of lights) ctx.drawImage(glowSprite(l.r,l.col),Math.round(l.x-cx-l.r),Math.round(l.y-cy-l.r));
  if(beam){ ctx.fillStyle=beam.tint; ctx.fill(beam.path); }
  ctx.globalCompositeOperation='source-over';
  // fish and anemones show as bright points of colour on top of everything, like stars
  ctx.save(); ctx.translate(-cx,-cy);
  for(const f of D.fish){ const [r,g2,b]=f.col, c=`rgb(${Math.min(255,r+60)},${Math.min(255,g2+60)},${Math.min(255,b+60)})`;
    if(f.kind==='jelly'){ rect(f.x-2,f.y-4,5,2,c); rect(f.x,f.y-3,1,1,'#ffffff'); if(((frame>>3)+f.cx)%4===0) rect(f.x-1,f.y+3,1,1,c); }
    else for(let k=0;k<4;k++){ const fx=f.x+Math.round(Math.sin(f.ph*3+k*1.7)*7), fy=f.y+Math.round(Math.cos(f.ph*2+k*2.3)*4); rect(fx+f.dir,fy,1,1,c); } }
  for(const a of LEVEL.anem) rect(a.x,a.y-4,1,1,(frame>>4)%2?'#ffffff':`rgb(${a.col[0]},${a.col[1]},${a.col[2]})`);
  ctx.restore();
  // the giant's head, dim through the water, only where open water lets you see past the rock
  ctx.save(); ctx.translate(-cx,-cy); ctx.clip(D.clip); ctx.translate(cx,cy);
  ctx.globalAlpha=0.22; ctx.drawImage(CUR.bg.head,Math.round(-cx*0.15),Math.round(-cy*0.15)); ctx.globalAlpha=1;
  ctx.globalCompositeOperation='lighter'; ctx.drawImage(CUR.rim,cx,cy,VW,VH,0,0,VW,VH); ctx.globalCompositeOperation='source-over';
  drawHeadEye(D);
  ctx.restore();
}
// the giant's hands are right here in the water with him; its head is far off behind them, so the hands hide its eye
function handBoxes(D){
  const out=[], B=D.block, add=(hx,hy)=>{ out.push([hx-56,hy-44,112,72],[hx-28,hy+28,56,236]); };
  if(B.state!=='wait'&&B.state!=='gone') add(BLOCK.x,Math.round(blockY(B)));
  if(D.t<=200){ const H=introHand(D.t); add(H.hx,H.hy); }
  return out;
}
function drawHeadEye(D){
  const boxes=handBoxes(D);
  if(boxes.length){ ctx.save(); ctx.beginPath(); ctx.rect(0,0,VW,VH);
    for(const [x,y,w,h] of boxes) ctx.rect(x-camX+w,y-camY,-w,h);                          // cut the hands out of the eye's drawing area
    ctx.clip('evenodd'); drawHeadEyeIn(D); ctx.restore(); }
  else drawHeadEyeIn(D);
}
function drawHeadEyeIn(D){
  const E=D.eye, sx=Math.round(HEAD.x-camX*0.15), sy=Math.round(HEAD.y-camY*0.15);
  if(sx<-40||sx>VW+40||sy<-40||sy>VH+40) return;
  // the gaze: the faintest cone of lantern light reaching towards you
  const px=P.x+5-camX, py=P.y+8-camY, dx=px-sx, dy=py-sy, d=Math.hypot(dx,dy)||1, nx=-dy/d, ny=dx/d;
  if(!E.blink){ ctx.globalCompositeOperation='lighter'; ctx.fillStyle='rgba(255,190,90,0.035)'; ctx.beginPath();
    ctx.moveTo(sx+nx*4,sy+ny*4); ctx.lineTo(px+nx*26,py+ny*26); ctx.lineTo(px-nx*26,py-ny*26); ctx.lineTo(sx-nx*4,sy-ny*4); ctx.fill(); ctx.globalCompositeOperation='source-over'; }
  ctx.globalCompositeOperation='lighter'; ctx.drawImage(glowSprite(30,[255,170,70]),sx-30,sy-30); ctx.globalCompositeOperation='source-over';
  const stern=D.block.state==='hold'||D.block.state==='rise';
  drawSentinelEye(sx,sy,9,{dx:E.x, dy:E.y, stern, lid:E.blink>0?1-Math.abs(E.blink-6)/6:0});
}
function dawnPath(cx,cy,t){
  const w=Math.min(1,t/70), p=new Path2D();
  p.moveTo(1600-cx,128-cy); p.lineTo(1600-cx,168-cy+20*w);
  p.lineTo(1470-cx-60*w,232-cy); p.lineTo(1420-cx-110*w,232-cy); p.closePath(); return p;
}
function drawDeepOverlay(D,cx,cy){
  // the water itself: a cold blue veil over everything below the surface
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,VW,VH);
  for(const a of LEVEL.air) ctx.rect(a.x-cx+a.w,a.y-cy,-a.w,a.h);
  ctx.fillStyle='rgba(20,60,120,0.07)'; ctx.fill('evenodd'); ctx.restore();
  for(const a of LEVEL.air){ const wy=a.y+a.h-cy; if(wy<0||wy>VH) continue;
    for(let x=Math.max(0,a.x-cx);x<Math.min(VW,a.x+a.w-cx);x++){ const s=Math.sin((x+cx)*0.15+frame*0.05)+Math.sin((x+cx)*0.07-frame*0.03);
      ctx.fillStyle=s>1.2?'#9ad0ff':s>0.2?'#3a6a98':'#1e3a5a'; ctx.fillRect(x,wy+(s>1.4?-1:0),1,1); } }
  if(gameover&&win){ const t=frame-overAt;
    ctx.globalCompositeOperation='lighter'; ctx.fillStyle=`rgba(255,196,130,${(Math.min(1,t/60)*0.42).toFixed(2)})`; ctx.fill(dawnPath(cx,cy,t)); ctx.globalCompositeOperation='source-over';
    for(let k=0;k<20;k++){ const u=((k*0.137+frame*0.002)%1), mx=1600-cx-u*170+Math.sin(frame*0.02+k)*6, my=140-cy+u*90+((k*13)%30);
      if(t>20) rect(mx,my,1,1,'rgba(255,230,180,0.9)'); }
    drawDawnBloom(cx,cy);
    if(t>80&&t<230){ const msg='DAWN LIGHT! THE WAY OUT', w=textW(msg)+8; ctx.fillStyle='rgba(4,8,18,0.7)'; ctx.fillRect((VW-w)>>1,36,w,11); pxc(msg,39,'#ffe0b0'); } }
}
function drawDeepHUD(D){
  const x=120, y=13, w=80, lo=D.o2<0.25, fl=lo&&(frame>>3)&1;
  ctx.fillStyle='rgba(4,8,18,0.75)'; ctx.fillRect(x-22,y-1,w+26,8);
  px('AIR',x-20,y,lo?(fl?'#ff5a4a':'#ffb0a0'):'#8adfff');
  ctx.fillStyle='#0a1a2a'; ctx.fillRect(x,y,w,5);
  ctx.fillStyle=lo?(fl?'#ff3a2a':'#c84a3a'):'#4ac8ff'; ctx.fillRect(x,y,Math.round(w*D.o2),5);
  ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.fillRect(x,y,Math.round(w*D.o2),1);
  if(D.out>0){ const a=D.out<60?D.out/60:D.out<80?1:Math.max(0,(130-D.out)/50);
    ctx.fillStyle=`rgba(0,0,0,${a.toFixed(2)})`; ctx.fillRect(0,0,VW,VH);
    if(D.out>20&&D.out<80) pxc('YOU BLACK OUT...',96,'#8adfff'); }
}

// ── The way out: the Bloom surfaces behind him, he looks back, and runs for the dawn ──
const CHASE={rise:70, look:88, run:112, root:1470, ledge:216, water:230};
function bloomFront(t){ if(t<CHASE.rise) return -1; const u=Math.min(1,(t-CHASE.rise)/150); return CHASE.root+18+(1-(1-u)*(1-u))*104; }
function dawnChase(t){
  if(t===CHASE.rise){ SND.sfx('splash'); SND.sfx('rumble'); burst(CHASE.root,CHASE.water-2,'#ff8ac0',14); burst(CHASE.root,CHASE.water-2,'#9ad0ff',10); }
  if(t>=CHASE.look&&t<CHASE.run) P.dir=-1;                    // he turns to look back at it
  if(t>=CHASE.run){ P.dir=1; P.vx=1.2; P.x+=1.2; P.grnd=true;
    if(++P.at>2){ P.at=0; P.anim=(P.anim+1)%8; if((P.anim===0||P.anim===4)&&P.x<1600) SND.sfx('step'); } }
  else { P.vx=0; P.anim=0; }
}
function drawDawnBloom(cx,cy){
  const t=frame-overAt, fx=bloomFront(t); if(fx<0) return;
  const R=CHASE.root, grow=Math.min(1,(t-CHASE.rise)/25);
  // a knot of coral heaving up out of the water at the ledge's edge
  for(let j=0;j<4;j++){ const n=Math.round(grow*(16+j*3));
    for(let k=0;k<n;k++){ const u=k/22, x=R-6+j*5+u*(12-j*2)+Math.sin(k*0.35+j*2+t*0.06)*2.5, y=CHASE.water+4-k*0.9;
      rect(x-1-cx,y-1-cy,3,3,'#3a0a1e'); rect(x-cx,y-cy,2,2,(k+j)%5===0?'#ff8aa8':j&1?'#c83a6a':'#e8507a'); }
    if(n>8) rect(R-6+j*5+12-j*2-cx,CHASE.water+4-n*0.9-1-cy,2,2,'#7affe8'); }
  // creeping along the ledge after him
  for(let x=1489;x<=fx;x++){ const g=CHASE.ledge, h=Math.min(7,2+(fx-x)*0.12)+Math.sin(x*0.3)*1.5;
    for(let y=0;y<h;y++) rect(x-cx,g-1-y-cy,1,1,(x*7+y*3)%11===0?'#ff8aa8':(y>h-2?'#e8507a':(x+y)&1?'#a8285a':'#c83a6a'));
    if(x%7===3&&Math.sin(frame*0.08+x)>0) rect(x-cx,g-h-cy,2,2,'#7affe8'); }
  // the front: tendrils reaching up into the light, after him
  for(let j=0;j<5;j++){ const a=-1.1+j*0.28+Math.sin(frame*0.09+j)*0.25, len=8+(j%3)*4;
    for(let k=1;k<=len;k++) rect(fx+Math.cos(a)*k-cx,CHASE.ledge-6+Math.sin(a)*k+Math.sin(k*0.6+frame*0.12)-cy,1,1,k===len?'#ffd0e0':'#ff8aa8'); }
}
