// ═══ Bridges: short scenes between levels, so one place leads into the next ═══
// After the drowned city: the palace of the old kings, half sunk, its dome broken open. He crosses a fallen tower
// to its roof and drops in (and the palace level opens with him floating down through that hole).
// After the shore: the mountain. The camera climbs from the beach to the summit, where something vast is waiting.
// Both are moments to stop and look. Fire skips.
// After the jungle: the storm. He gets in out of the rain, and in the dark his helmet lamp comes on: told in
// sound and lamplight rather than a view. A drowned lobby, a mural of the city as it was, a stairwell up to the roof.

let BR=null;
const BRIDGES={ 0:'city', 1:'palace', 4:'mountain' };       // after level index n
function startBridge(kind,next){ BR={kind, next, t:0, out:0, skip:false}; mode='bridge'; }
function updateBridge(){
  const B=BR; if(!B) return;
  if(B.skip&&!B.out&&B.t>20) B.out=1;
  if(B.out){ if(++B.out>20){ const n=B.next; BR=null; beginLevel(n); } return; }
  B.t++;
  const len=brLen(B.kind);
  if(B.kind==='city') cityBridgeSound(B.t);
  if(B.kind==='palace'){ if(B.t===290) SND.sfx('jump',0.9); if(B.t===300) SND.setSong('palace'); }
  if(B.kind==='mountain'){ if(B.t===1) SND.setSong('mountain'); if(B.t===330) SND.sfx('rumble',0.4); }
  if(B.t>=len){ const n=B.next; BR=null; beginLevel(n); }
}
function drawBridge(){
  const B=BR; if(!B) return;
  if(B.kind==='palace') drawPalaceBridge(B.t); else if(B.kind==='city') drawCityBridge(B.t); else drawMountainBridge(B.t);
  const len=brLen(B.kind);
  const fade=Math.max(B.t<30?1-B.t/30:0, B.t>len-30?(B.t-(len-30))/30:0, B.out?B.out/20:0);
  if(fade>0){ ctx.fillStyle=`rgba(0,0,0,${Math.min(1,fade).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
  if(B.t>40&&!B.out&&(frame>>5)&1){ const s=TOUCH?'TAP TO SKIP':'FIRE TO SKIP'; px(s,VW-textW(s)-4,4,'#4a5478'); }
}
// a caption in the story's warm colour, fading in and out
function brCaption(text,t,a,b,y){
  if(t<a||t>=b) return; const k=Math.min(1,(t-a)/20,(b-t)/20), w=textW(text)+8;
  ctx.globalAlpha=k; ctx.fillStyle='rgba(4,6,14,0.75)'; ctx.fillRect((VW-w)>>1,y-3,w,11); pxc(text,y,'#ffd8a8'); ctx.globalAlpha=1;
}
const brLen=k=>k==='palace'?BR_PAL_LEN:k==='city'?BR_CITY_LEN:BR_MT_LEN;
const brRain=B=>B.kind==='palace'?[0.6,false]:B.kind==='city'?cityRain(B.t):[0,false];
const brHero=(f,x,y,dir)=>ctx.drawImage(HERO[f+(dir>0?'R':'L')],Math.round(x)-(dir>0?7:8),Math.round(y)-22-8);

// ── The palace ──
const BR_PAL_LEN=440;
const PAL={ roof:112, beam0:[56,112], beam1:[192,86], hole:{x:214,y:70} };
let BR_PAL=null;
function buildPalaceBridge(){
  const p=new Pix(320,200), N=noise2(311,320), R=rng(312);
  const SKY=['#03040e','#060a1c','#0c1230','#141a42','#1c2250'];
  for(let y=0;y<200;y++) for(let x=0;x<320;x++){
    let c=ramp(SKY,y/150,x,y);
    if(y<120&&hash2(x,y*3)<0.004) c=hash2(y,x)<0.5?'#ffffff':'#8899cc';
    p.set(x,y,c); }
  // the moon and its halo
  for(let y=0;y<80;y++) for(let x=230;x<300;x++){ const d=Math.hypot(x-262,y-36); if(d<11) p.set(x,y,d<9?(N(x/3,y/3)<0.4?'#c8d0e0':'#eef2f8'):'#a8b4cc'); else if(d<26&&hash2(x,y)<(26-d)/60) p.set(x,y,'#3a4470'); }
  // drowned towers far off, a few windows still lit
  for(let k=0;k<14;k++){ const tx=Math.round(R()*320), tw=10+Math.round(R()*20), th=30+Math.round(R()*60);
    for(let y=150-th;y<150;y++) for(let x=tx;x<tx+tw;x++){ if(x<0||x>=320) continue;
      let c=(x===tx||y===150-th)?'#141a32':'#0a0e22';
      if(((x-tx)%4===1)&&((y-(150-th))%6===3)&&hash2(x,y)<0.12) c=hash2(x,k)<0.5?'#ff4aa8':'#4ae0f0';
      p.set(x,y,c); } }
  // the palace: columns and lit windows, a cornice, and the great dome, broken open
  const GOLD=['#2a1c0e','#4a3218','#7a5428','#a8803c','#d8b060'];
  for(let y=100;y<152;y++) for(let x=168;x<304;x++){
    let c=ramp(['#141428','#1e1e36','#2a2a44','#3a3a56'],0.3+N(x/8,y/8)*0.4-(y-100)/200,x,y);
    if((x-168)%12<3) c=ramp(['#22223a','#34344e','#4a4a66','#62627e'],0.5+((x-168)%12===0?0.3:0),x,y);    // columns
    if(y<104) c=y<102?'#4a4a66':'#2a2a44';                                                                    // the cornice
    if((x-168)%12>=5&&(x-168)%12<=9&&y>=112&&y<128&&((x>>3)+7)%3!==0) c=y<114?'#ffe8a0':ramp(GOLD,0.95-(y-112)/24,x,y);   // windows, candlelit
    p.set(x,y,c); }
  for(let y=56;y<101;y++) for(let x=180;x<292;x++){ const dx=(x-236)/56, dy=(100-y)/44; if(dx*dx+dy*dy>1) continue;
    const lit=0.75-dx*0.35-dy*0.25+(N(x/6,y/6)-0.5)*0.25; let c=ramp(['#1a1a30','#2a2a46','#3e3e5e','#5a5a7a','#8a8aa8'],lit,x,y);
    if(Math.abs(((Math.atan2(100-y,x-236)/Math.PI)*12)%1)<0.06) c='#14142a';                                 // ribs
    const hd=Math.hypot(x-PAL.hole.x,(y-PAL.hole.y)*1.3)+(hash2(x,y)-0.5)*4; if(hd<10) c=hd<8?'#040408':'#0c0a12';   // the hole
    p.set(x,y,c); }
  for(let y=46;y<57;y++){ p.set(236,y,'#8a8aa8'); if(y<50) p.set(237,y,'#4a4a66'); }                           // its spire
  // the ruined building he starts on, and the fallen tower that leans from it to the dome
  for(let y=PAL.roof;y<152;y++) for(let x=0;x<62;x++){ let c=ramp(['#0a0c1c','#121630','#1a2040'],0.4+N(x/5,y/5)*0.4,x,y); if(y<PAL.roof+2) c='#2a3054'; p.set(x,y,c); }
  { const [x0,y0]=PAL.beam0, [x1,y1]=PAL.beam1, n=Math.ceil(Math.hypot(x1-x0,y1-y0));
    for(let i=0;i<=n;i++){ const f=i/n, x=Math.round(x0+(x1-x0)*f), y=Math.round(y0+(y1-y0)*f);
      for(let k=0;k<8;k++){ const c=k===0?'#5a6488':k<3?'#2a3054':((x>>2)+k)%5===0?'#ff4aa8':'#141a32'; p.set(x,y+k,c); } } }
  // the flood, with the moon on it
  for(let y=150;y<200;y++) for(let x=0;x<320;x++){ let c=ramp(['#02030a','#050816','#0a1024'],0.8-(y-150)/80,x,y);
    if(Math.abs(x-262+Math.sin(y*0.7)*3)<(y-150)*0.18+1&&(y+x)%3) c=y<165?'#c8d0e0':'#5a6488';
    if(x>=168&&x<304&&y<168&&hash2(x,y)<0.05) c='#7a5428';                                                    // the palace's windows on the water
    p.set(x,y,c); }
  return p.done();
}
// where he is: across the roof, up the fallen tower, a hop to the hole, and down into it
function palHero(t){
  const [x0,y0]=PAL.beam0, [x1,y1]=PAL.beam1;
  if(t<70) return {x:22, y:PAL.roof, f:'idle'};
  if(t<110){ const x=22+(t-70)*0.85; return {x, y:PAL.roof, f:'run'+((t>>2)&7)}; }
  if(t<250){ const f=(t-110)/140; return {x:x0+(x1-x0)*f, y:y0+(y1-y0)*f, f:'run'+((t>>2)&7)}; }
  if(t<290) return {x:x1, y:y1, f:'idle'};
  if(t<310){ const k=(t-290)/20; return {x:x1+(PAL.hole.x-x1)*k, y:y1-16*Math.sin(k*Math.PI)+(PAL.hole.y-4-y1)*k, f:'jump'}; }
  if(t<350){ const k=(t-310)/40; return {x:PAL.hole.x, y:PAL.hole.y-4+k*30, f:'fall', clip:true}; }
  return null;
}
function drawPalaceBridge(t){
  if(!BR_PAL) BR_PAL=buildPalaceBridge();
  ctx.drawImage(BR_PAL,0,0);
  // the warm light from inside, through the hole
  const g=0.18+Math.sin(frame*0.05)*0.04; ctx.fillStyle=`rgba(255,200,120,${g.toFixed(2)})`; ctx.beginPath(); ctx.arc(PAL.hole.x,PAL.hole.y,6,0,Math.PI*2); ctx.fill();
  // rain
  ctx.fillStyle='rgba(140,160,210,0.35)'; for(let k=0;k<70;k++){ const x=(k*53+frame*1.5)%340-10, y=(k*97+frame*5)%200; ctx.fillRect(Math.round(x),Math.round(y),1,3); }
  const h=palHero(t);
  if(h){ if(h.clip){ ctx.save(); ctx.beginPath(); ctx.rect(0,0,VW,PAL.hole.y); ctx.clip(); } brHero(h.f,h.x,h.y,1); if(h.clip) ctx.restore(); }
  brCaption('THE PALACE OF THE OLD KINGS, HALF DROWNED',t,50,210,176);
  brCaption('ITS DOME IS BROKEN OPEN. A WAY IN',t,240,390,176);
}

// ── The mountain ──
const BR_MT_LEN=560, MTB={ peak:[150,34], slope:0.58, horizon:212, beach:236, head:{x:194,y:66,s:0.3}, shoulder:[236,104] };
let BR_MT=null;
// the whole scene, built once: a dawn sky, the sea, the mountain with the giant's head peering from behind its shoulder
function buildMountainScene(){
  if(!QMBG) QMBG=buildMountainBackground();
  const W=320, Hh=300, p=new Pix(W,Hh), N=noise2(421,320);
  const SKY=['#1a1240','#2a1a52','#582a6a','#9a4274','#d86a76','#f8ac80','#ffcc90'];
  for(let y=0;y<Hh;y++) for(let x=0;x<W;x++){
    let c=ramp(SKY,Math.pow(Math.min(1,y/MTB.horizon),1.3),x,y);
    if(y>=MTB.horizon) c=ramp(['#2a1e4a','#523468','#94527a','#bc6a7e'],1-(y-MTB.horizon)/30,x,y);   // the sea
    if(y>=MTB.horizon&&Math.abs(x-60)<(y-MTB.horizon)*0.6+2&&(x+y)%3) c='#ffd8a0';                     // the low sun on it
    if(y>=MTB.beach) c=ramp(['#b88a70','#d8a888','#e8bc98'],0.6+(N(x/6,y/4)-0.5)*0.4,x,y);
    p.set(x,y,c); }
  for(let y=MTB.horizon-14;y<MTB.horizon;y++) for(let x=40;x<80;x++){ const d=Math.hypot(x-60,y-MTB.horizon); if(d<12) p.set(x,y,y<MTB.horizon-6?'#fff4d8':'#ffd8a0'); }   // the sun, just risen
  const cv=p.done(), g=cv.getContext('2d');
  // the giant's head behind the shoulder, then the mountain over it
  const H=MTB.head; g.imageSmoothingEnabled=false; g.drawImage(QMBG.giant,0,0,280,274,H.x,H.y,Math.round(280*H.s),Math.round(274*H.s));
  const m=new Pix(W,Hh), [px0,py0]=MTB.peak;
  for(let y=py0;y<MTB.horizon+2;y++) for(let x=0;x<W;x++){
    const half=(y-py0)*MTB.slope+(N(y/18,x/60)-0.5)*14+(x>px0?Math.max(0,24-(y-py0)*0.5):0)*0;
    const [sx0,sy0]=MTB.shoulder, sh=y>=sy0&&Math.abs(x-sx0)<=(y-sy0)*1.1+(N(x/9,y/9)-0.5)*4;   // the shoulder the head peers over
    if(Math.abs(x-px0)>half&&!sh) continue;
    const side=(x-px0)/Math.max(1,half), snow=y<py0+70+(N(x/14,y/30)-0.5)*30, lit=0.6-side*0.4+(N(x/8,y/8)-0.5)*0.3;
    m.set(x,y,snow?ramp(['#6a6a9a','#a89ac8','#e8d0e8','#fff4f4'],lit+0.15,x,y):ramp(['#2a1a32','#3e2640','#5a3650','#7a4a60'],lit,x,y)); }
  g.drawImage(m.done(),0,0);
  return cv;
}
function drawMountainBridge(t){
  if(!BR_MT) BR_MT=buildMountainScene();
  const cy=Math.round(100-qEase(qSpan(t,170,380))*100);                   // from the beach up to the summit
  ctx.drawImage(BR_MT,0,-cy);
  // its eye, shut; then, as the camera reaches it, opening a crack
  const H=MTB.head, open=qSpan(t,400,460)*0.45;
  drawSentinelEye(H.x+Math.round(105*H.s),H.y+Math.round(84*H.s)-cy,9,{dx:-3,dy:4,lid:1-open});
  // gulls
  for(let k=0;k<3;k++){ const gx=((k*110+frame*(0.3+k*0.1))%380)-30, gy=120+k*14+Math.sin(frame*0.03+k)*4-cy, f=((frame>>3)+k)&1; rect(Math.round(gx),Math.round(gy),2,1,'#2a1a32'); rect(Math.round(gx)+2,Math.round(gy)+(f?-1:1),2,1,'#2a1a32'); rect(Math.round(gx)-2,Math.round(gy)+(f?-1:1),2,1,'#2a1a32'); }
  // him, walking up the beach towards the mountain's foot, then stopping to look up
  const feet=MTB.beach+20-cy; if(feet<VH+30){ const hx=t<150?290-t*0.9:155, f=t<150?'run'+((t>>2)&7):'idle'; brHero(f,hx,feet,-1); }
  brCaption('BEYOND THE SHORE, THE MOUNTAIN',t,60,190,176);
  brCaption('AND HIGH ON ITS SLOPES, SOMETHING VAST... WAITING',t,400,540,176);
}
// the same mountain, far off, rising behind the shore as you near the end of the race
let SHORE_MT=null;
function drawShoreMountain(pr){
  if(pr<0.45) return;
  if(!SHORE_MT){ const p=new Pix(180,110), N=noise2(77,180);
    for(let y=0;y<110;y++) for(let x=0;x<180;x++){ const half=y*0.85+(N(y/10,x/30)-0.5)*8; if(Math.abs(x-90)>half) continue;
      const snow=y<38+(N(x/8,1)-0.5)*14; p.set(x,y,snow?(x<90?'#e8b8c8':'#b88aa8'):(x<90?'#6a3a5a':'#4a2a48')); }
    SHORE_MT=p.done(); }
  const k=Math.min(1,(pr-0.45)/0.5), x=Math.round(330-k*170), y=113-98+Math.round((1-k)*30);
  ctx.globalAlpha=0.85; ctx.drawImage(SHORE_MT,x,y); ctx.globalAlpha=1;
  // the giant's head, a dark shape at the shoulder, its eye shut
  ctx.fillStyle='#3a2238'; ctx.fillRect(x+104,y+16,20,22); ctx.fillStyle='#2a1a2e'; ctx.fillRect(x+104,y+30,20,3);
}

// ── The city: in out of the rain ──
// a cutaway of the first building: the lobby (a mural on its wall, ankle-deep water), a stairwell up to a
// mezzanine and the roof door. All dark but for his lamp, a window on the stairs, and a doorway when it's open.
const BR_CITY_LEN=840;
const CB={ floor:176, land1:120, land2:64, door1:{x:6,w:16,h:26}, door2:{x:122,w:18,h:26}, win:{x:292,y:80,w:16,h:30},
           mural:{x:62,y:88,w:104,h:58} };
let BR_CITY=null;
function buildCityBridge(){
  const p=new Pix(320,200), N=noise2(521,320), R=rng(522);
  const set=(x,y,c)=>p.set(x,y,c), box=(x,y,w,h,c)=>{ for(let j=0;j<h;j++) for(let i=0;i<w;i++) set(x+i,y+j,typeof c==='function'?c(x+i,y+j):c); };
  // walls: old tiles gone green-grey with damp, a tide line
  box(0,0,320,200,(x,y)=>{ const n=N(x/6,y/6); let c=ramp(['#141a1e','#1c2428','#26302e','#2e3a36'],0.35+n*0.5,x,y);
    if((x%10===0||y%10===0)&&y>72) c='#121618'; if(y>140&&y<146&&hash2(x,1)<0.8) c='#1a2420'; if(hash2(x,y>>2)<0.012) c='#0c1012'; return c; });
  // slabs: the roof, the mezzanine (the lobby's ceiling), the stair landing, the ground
  const slab=(x,y,w,h)=>box(x,y,w,h,(X,Y)=>Y===y?'#4a5460':Y===y+1?'#343c48':ramp(['#0e1014','#16191e','#1e2228'],N(X/5,Y/3),X,Y));
  slab(0,0,320,30); slab(0,CB.land2,200,8); slab(244,CB.land1,76,8); slab(0,CB.floor,320,24);
  box(0,30,320,1,'#0a0c10');
  // the stairs: flight one up to the right, flight two back up to the left, with a rail
  const steps=(x0,y0,dir,n)=>{ for(let k=0;k<n;k++){ const sx=x0+dir*k*4, sy=y0-k*4; box(dir>0?sx:sx-4,sy-4,4,4,'#3e4652'); box(dir>0?sx:sx-4,sy-4,4,1,'#5a6472');
      for(let y=sy;y<sy+6;y++) box(dir>0?sx:sx-4,y,4,1,'#1a1e24'); } };
  steps(190,CB.floor,1,14); steps(240,CB.land1,-1,14);
  for(let k=0;k<56;k++){ set(190+k,CB.floor-12-k,'#6a7280'); if(k%8===0) box(190+k,CB.floor-12-k,1,10,'#4a5260'); }
  for(let k=0;k<56;k++){ set(240-k,CB.land1-12-k,'#6a7280'); if(k%8===0) box(240-k,CB.land1-12-k,1,10,'#4a5260'); }
  // the mural: the city as it was. Blue sky, towers lit up, boats on the water. Peeling now.
  const M=CB.mural;
  box(M.x-2,M.y-2,M.w+4,M.h+4,'#3a3020');
  box(M.x,M.y,M.w,M.h,(x,y)=>{ const u=(x-M.x)/M.w, v=(y-M.y)/M.h;
    let c=ramp(['#e8b080','#e8c8a0','#a8c8e0','#78a8d8'],1-v*1.4,x,y);
    const sd=Math.hypot(x-(M.x+78),y-(M.y+16)); if(sd<7) c=sd<5?'#fff0c0':'#ffd890';
    const tw=[[6,10,30],[18,8,22],[28,12,38],[42,9,26],[52,14,44],[68,10,30],[80,8,20],[90,11,34]];
    for(const [tx,w,h] of tw) if(x>=M.x+tx&&x<M.x+tx+w&&y>=M.y+M.h-14-h&&y<M.y+M.h-14){ c=(x-M.x-tx)<2?'#5a6a88':'#7a8aa8';
      if((x-M.x-tx)%3===1&&(y%4===1)) c='#ffe8a0'; }
    if(y>=M.y+M.h-14){ c=ramp(['#3a6aa8','#4a7ab8','#6a9ac8'],0.5+Math.sin(x*0.7+y)*0.3,x,y);
      for(const bx of [20,58,84]) if(x>=M.x+bx&&x<M.x+bx+8&&y>=M.y+M.h-11&&y<M.y+M.h-8) c=y===M.y+M.h-11?'#f4f4f4':'#c84a3a'; }
    if(N(x/4,y/4)<0.17||((x+y*3)%37===0&&v>0.5)) c=ramp(['#1c2428','#26302e'],0.5,x,y);        // flaking away
    return c; });
  // a reception desk, chairs along the wall, a fallen ceiling panel
  box(30,158,32,18,'#2a2a30'); box(30,158,32,2,'#4a4a54'); box(36,164,20,1,'#1a1a20');
  for(let k=0;k<3;k++){ box(148+k*12,166,8,2,'#3a3440'); box(148+k*12,168,1,8,'#2a2430'); box(155+k*12,168,1,8,'#2a2430'); box(148+k*12,158,1,8,'#3a3440'); }
  for(let k=0;k<20;k++) box(96+k,150+Math.round(k*0.9),2,2,'#3a404a');
  // the doors: the street door in the left wall, the roof door at the back of the mezzanine, a window on the stairs
  const D1=CB.door1, D2=CB.door2, W=CB.win;
  box(D1.x-2,CB.floor-D1.h-2,D1.w+4,D1.h+2,'#4a5260'); box(D2.x-2,CB.land2-D2.h-2,D2.w+4,D2.h+2,'#4a5260');
  box(W.x-2,W.y-2,W.w+4,W.h+4,'#4a5260');
  return BR_CITY=p.done();
}
// where he is, which way he faces, and where his lamp points (radians: 0 = ahead, negative = up)
function cityHero(t){
  const F=CB.floor, L1y=CB.land1, L2y=CB.land2, run=t=>'run'+((t>>2)&7);
  if(t<56) return null;
  if(t<92) return {x:-4+(t-56)*0.85, y:F, dir:1, f:run(t), a:0.15};
  if(t<120) return {x:26.6, y:F, dir:1, f:'idle', a:0.15};
  if(t<176) return {x:26.6+(t-120)*0.25, y:F, dir:1, f:run(t), a:0.12};
  if(t<420){ const k=(t-176)/244, up=Math.min(1,k*5), sweep=Math.max(0,(k-0.2)/0.8);
    return {x:40.6, y:F, dir:1, f:'idle', a:0.12-up*1.07+sweep*0.75}; }                          // he stops, lifts the lamp to the mural, and lets it travel across
  if(t<520) return {x:40.6+(t-420)*1.494, y:F, dir:1, f:run(t), a:0.1};
  if(t<600){ const k=(t-520)/80; return {x:190+k*56, y:F-k*56, dir:1, f:run(t), a:-0.6}; }      // up the first flight
  if(t<616) return {x:246-(t-600)*0.4, y:L1y, dir:-1, f:run(t), a:0};
  if(t<696){ const k=(t-616)/80; return {x:240-k*56, y:L1y-k*56, dir:-1, f:run(t), a:-0.6}; }   // and the second
  if(t<736) return {x:184-(t-696)*0.95, y:L2y, dir:-1, f:run(t), a:0.05};
  if(t<770) return {x:146, y:L2y, dir:-1, f:'idle', a:0};
  if(t<800) return {x:146-(t-770)*0.4, y:L2y, dir:-1, f:run(t), a:0, fade:(t-770)/30};          // out through the roof door
  return null;
}
function cityRain(t){ if(t<92) return [0.85,false]; if(t<736) return [0.5,true]; return [0.9,false]; }
function cityBridgeSound(t){
  if(t===50) SND.sfx('lever',0.6);                // the street door
  if(t===98) SND.sfx('crash',0.25);               // shut behind him
  if(t===116) SND.sfx('flick',1.4);               // the lamp
  if(t===340) SND.sfx('crash',0.25); if(t===358) SND.sfx('rumble',0.5);
  if(t===736) SND.sfx('lever',0.8);               // the roof door
  if(t===780) SND.setSong('city');
}
let CB_DARK=null;
function drawCityBridge(t){
  if(!BR_CITY) buildCityBridge();
  ctx.drawImage(BR_CITY,0,0);
  const F=CB.floor, D1=CB.door1, D2=CB.door2, W=CB.win, open1=t>=50&&t<100, open2=t>=736;
  // outside: the rain, seen through the street door, the window, the roof door
  const outside=(x,y,w,h,col,k)=>{ ctx.fillStyle=col; ctx.fillRect(x,y,w,h);
    ctx.fillStyle='#8a9ac8'; for(let i=0;i<w*h/40;i++){ const rx=x+((i*37+frame*2)%w), ry=y+((i*53+frame*5)%h); ctx.fillRect(rx,ry,1,2); } };
  if(open1) outside(D1.x,F-D1.h,D1.w,D1.h,'#1a2a48'); else { ctx.fillStyle='#14181e'; ctx.fillRect(D1.x,F-D1.h,D1.w,D1.h); ctx.fillStyle='#262c36'; ctx.fillRect(D1.x+D1.w-4,F-14,2,2); }
  outside(W.x,W.y,W.w,W.h,'#141e36'); ctx.fillStyle='#4a5260'; ctx.fillRect(W.x+W.w/2,W.y,1,W.h); ctx.fillRect(W.x,W.y+W.h/2,W.w,1);
  if(open2){ outside(D2.x,CB.land2-D2.h,D2.w,D2.h,'#3a1438'); ctx.fillStyle='#ff4aa8'; ctx.fillRect(D2.x+3,CB.land2-D2.h+4,D2.w-6,2); }
  else { ctx.fillStyle='#1a1e26'; ctx.fillRect(D2.x,CB.land2-D2.h,D2.w,D2.h); ctx.fillStyle='#2a303a'; ctx.fillRect(D2.x+2,CB.land2-14,2,2); }
  px('ROOF',256,96,'#c8b060'); ctx.fillStyle='#c8b060'; ctx.fillRect(259,90,1,4); ctx.fillRect(258,91,3,1);
  // ankle-deep water in the lobby, catching what light there is
  ctx.fillStyle='rgba(40,70,90,0.55)'; ctx.fillRect(0,F-3,190,3);
  for(let x=0;x<190;x+=3) if(((x*7+frame)>>3)%5===0){ ctx.fillStyle='#4a7a90'; ctx.fillRect(x,F-3+((x>>2)&1),2,1); }
  // two crabs by the chairs: they scuttle off when the lamp comes their way
  const ck=Math.max(0,Math.min(1,(t-400)/60));
  for(let k=0;k<2;k++){ const x=Math.round(160+k*10+ck*ck*(90+k*30)), y=F-3; if(x>320) continue;
    ctx.fillStyle='#8a2a1a'; ctx.fillRect(x,y,5,2); ctx.fillStyle='#c84a2a'; ctx.fillRect(x+1,y-1,3,1); ctx.fillRect(x-1,y-1+((t>>2)&1),1,1); ctx.fillRect(x+5,y-1+((t>>2)&1),1,1); }
  const h=cityHero(t);
  if(h){ if(h.fade) ctx.globalAlpha=Math.max(0,1-h.fade); brHero(h.f,h.x,h.y,h.dir); ctx.globalAlpha=1; }
  // the dark, and what cuts through it
  if(!CB_DARK){ CB_DARK=document.createElement('canvas'); CB_DARK.width=VW; CB_DARK.height=VH; }
  const g=CB_DARK.getContext('2d'), flash=t>=340&&t<352?(352-t)/12:0;
  g.globalCompositeOperation='source-over'; g.clearRect(0,0,VW,VH);
  g.fillStyle=`rgba(1,2,5,${(0.975*(1-flash*0.8)).toFixed(3)})`; g.fillRect(0,0,VW,VH);
  g.globalCompositeOperation='destination-out';
  const hole=(x,y,w,h,a)=>{ g.fillStyle=`rgba(0,0,0,${a})`; g.fillRect(x,y,w,h); };
  hole(W.x-1,W.y-1,W.w+2,W.h+2,0.75);
  { const gr=g.createLinearGradient(W.x,0,W.x-60,0); gr.addColorStop(0,'rgba(0,0,0,0.25)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(W.x-60,W.y,60,W.h+30); }
  if(open1){ hole(D1.x,F-D1.h,D1.w,D1.h,1); const gr=g.createLinearGradient(D1.x+D1.w,0,D1.x+80,0); gr.addColorStop(0,'rgba(0,0,0,0.6)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(D1.x+D1.w,F-D1.h-4,70,D1.h+4); }
  if(open2){ const k=Math.min(1,(t-736)/14); hole(D2.x,CB.land2-D2.h,D2.w,D2.h,k); const gr=g.createRadialGradient(D2.x+9,CB.land2-10,2,D2.x+9,CB.land2-10,70); gr.addColorStop(0,`rgba(0,0,0,${0.7*k})`); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(D2.x-70,CB.land2-80,160,100); }
  const lamp=h&&t>=116?Math.min(1,(t-116)/8)*(h.fade?1-h.fade:1):0;
  let L=null;
  if(lamp>0){ const lx=h.x+5+h.dir*4, ly=h.y-17, A=h.dir>0?h.a:Math.PI-h.a, sp=0.34, len=140; L={lx,ly,A,sp,len};
    const gr=g.createRadialGradient(lx,ly,2,lx,ly,len); gr.addColorStop(0,`rgba(0,0,0,${lamp})`); gr.addColorStop(0.55,`rgba(0,0,0,${0.85*lamp})`); gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr; g.beginPath(); g.moveTo(lx,ly); g.lineTo(lx+Math.cos(A-sp)*len,ly+Math.sin(A-sp)*len); g.lineTo(lx+Math.cos(A+sp)*len,ly+Math.sin(A+sp)*len); g.closePath(); g.fill();
    const gl=g.createRadialGradient(lx,ly,1,lx,ly,22); gl.addColorStop(0,`rgba(0,0,0,${0.6*lamp})`); gl.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gl; g.fillRect(lx-22,ly-22,44,44); }
  ctx.drawImage(CB_DARK,0,0);
  if(L){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=`rgba(255,226,160,${(0.07*lamp).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(L.lx,L.ly);
    ctx.lineTo(L.lx+Math.cos(L.A-L.sp)*L.len*0.8,L.ly+Math.sin(L.A-L.sp)*L.len*0.8); ctx.lineTo(L.lx+Math.cos(L.A+L.sp)*L.len*0.8,L.ly+Math.sin(L.A+L.sp)*L.len*0.8); ctx.closePath(); ctx.fill(); ctx.restore(); }
  if(flash>0){ ctx.fillStyle=`rgba(200,215,255,${(flash*0.25).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
}
// ── and in the city: the little stair hut on the first roof, its door open, where he came out ──
function paintRoofHut(cv){
  const g=cv.getContext('2d'), r=(x,y,w,h,c)=>{ g.fillStyle=c; g.fillRect(x,y,w,h); }, roof=380, x0=2, w=26, top=roof-38;
  for(let y=top;y<roof;y++) for(let x=x0;x<x0+w;x++){ const n=hash2(x>>1,y>>1); r(x,y,1,1,n<0.4?'#1a1e2a':n<0.85?'#222736':'#2a3042'); }
  r(x0-2,top-3,w+4,3,'#3a4256'); r(x0-2,top,w+4,1,'#10131c');
  r(x0+6,roof-26,14,26,'#4a5260'); r(x0+7,roof-25,12,25,'#05070c');                       // the doorway
  r(x0+19,roof-25,3,25,'#2a303c'); r(x0+20,roof-24,1,23,'#3a4252');                        // the door, swung open
}
