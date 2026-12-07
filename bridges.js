// ═══ Bridges: short scenes between levels, so one place leads into the next ═══
// After the drowned city: the palace of the old kings, half sunk, its dome broken open. He crosses a fallen tower
// to its roof and drops in (and the palace level opens with him floating down through that hole).
// After the shore: the mountain. The camera climbs from the beach to the summit, where something vast is waiting.
// Both are moments to stop and look. Fire skips.

let BR=null;
const BRIDGES={ 1:'palace', 4:'mountain' };                 // after level index n
function startBridge(kind,next){ BR={kind, next, t:0, out:0, skip:false}; mode='bridge'; }
function updateBridge(){
  const B=BR; if(!B) return;
  if(B.skip&&!B.out&&B.t>20) B.out=1;
  if(B.out){ if(++B.out>20){ const n=B.next; BR=null; beginLevel(n); } return; }
  B.t++;
  const len=B.kind==='palace'?BR_PAL_LEN:BR_MT_LEN;
  if(B.kind==='palace'){ if(B.t===290) SND.sfx('jump',0.9); if(B.t===300) SND.setSong('palace'); }
  if(B.kind==='mountain'){ if(B.t===1) SND.setSong('mountain'); if(B.t===330) SND.sfx('rumble',0.4); }
  if(B.t>=len){ const n=B.next; BR=null; beginLevel(n); }
}
function drawBridge(){
  const B=BR; if(!B) return;
  if(B.kind==='palace') drawPalaceBridge(B.t); else drawMountainBridge(B.t);
  const len=B.kind==='palace'?BR_PAL_LEN:BR_MT_LEN;
  const fade=Math.max(B.t<30?1-B.t/30:0, B.t>len-30?(B.t-(len-30))/30:0, B.out?B.out/20:0);
  if(fade>0){ ctx.fillStyle=`rgba(0,0,0,${Math.min(1,fade).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
  if(B.t>40&&!B.out&&(frame>>5)&1){ const s=TOUCH?'TAP TO SKIP':'FIRE TO SKIP'; px(s,VW-textW(s)-4,4,'#4a5478'); }
}
// a caption in the story's warm colour, fading in and out
function brCaption(text,t,a,b,y){
  if(t<a||t>=b) return; const k=Math.min(1,(t-a)/20,(b-t)/20), w=textW(text)+8;
  ctx.globalAlpha=k; ctx.fillStyle='rgba(4,6,14,0.75)'; ctx.fillRect((VW-w)>>1,y-3,w,11); pxc(text,y,'#ffd8a8'); ctx.globalAlpha=1;
}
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
