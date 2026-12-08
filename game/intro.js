// ═══ The opening: the Kestrel comes down ═══
// The cockpit: a photo of his dog on the dashboard, the screen reading COURSE HOME, then a fault. Three years
// sitting idle at the mining rig have been hard on the ship. He finds the nearest planet and sets down for repairs.
// Space: the Kestrel turning towards the planet, and breaking up on the way in. Then night over the whole world, a full moon:
// the fireball crosses the sky and its seven parts break away, one towards each place he'll go. Under the
// mountain a great eye opens to watch. The ship hits the jungle, and the game begins where it fell.

let INT=null;
const I_END=660, I_C=190;          // I_C: frames in the cockpit before the story outside begins
function startIntro(){ INT={t:0, out:0, skip:false, smoke:[]}; mode='intro'; SND.setSong('intro'); SND.introMood(0); }
MODES.intro={ update:()=>updateIntro(), draw:()=>drawIntro(),          // a full-screen mode of its own; Fire or a tap skips it
  key(e){ if(!e.repeat&&['Space','Enter','Escape','ArrowUp','KeyW'].includes(e.code)) INT.skip=true; },
  tap(){ if(INT) INT.skip=true; } };

// where each part goes: its level, the part's id, where it lands, when it breaks away
const I_PARTS=[
  {id:3, x:300, y:62, at:262, k:'giant'},      // into the giant: found in its heart
  {id:4, x:252, y:46, at:272, k:'peak'},       // the mountain top
  {id:2, x:196, y:133, at:300, k:'land'},      // the shore at dawn
  {id:5, x:146, y:127, at:318, k:'sea'},       // under the sea: the deep
  {id:6, x:62,  y:123, at:336, k:'sea'},       // into the drowned city's water: the sunken palace
  {id:1, x:38,  y:94,  at:350, k:'land'},      // a tower of the drowned city
  {id:0, x:74,  y:168, at:384, k:'land'},      // the jungle, close by
];
const iShip=t=>{ const s=Math.max(0,Math.min(1,(t-240)/180)); return {x:340-220*s, y:-10+170*Math.pow(s,1.25)}; };
const iEase=k=>{ k=Math.max(0,Math.min(1,k)); return k*k*(3-2*k); };

// the opening runs slower than real time, so there's time to take it all in: the cockpit, the turn, the world
const iRate=T=>T<I_C?0.55:T<I_C+240?0.65:0.6;
function updateIntro(){
  const I=INT, prev=I.t; I.t+=iRate(I.t);
  const T=I.t, t=T-I_C, at=k=>prev<k&&T>=k, atl=k=>prev-I_C<k&&t>=k;
  if(I.skip&&!I.out) I.out=1;
  if(I.out){ if(++I.out>22){ INT=null; beginLevel(0); } return; }
  SND.introMood(T<60?0:T<I_C?1:t<236?2:3);
  if(at(64)||at(96)||at(128)) SND.sfx('alarm',0.9);
  if(at(150)) SND.sfx('lever',0.7);
  if(atl(150)) SND.sfx('chute',0.5);
  if(atl(236)) SND.sfx('crash',0.4);
  if(atl(250)) SND.sfx('rumble',0.5);
  for(const p of I_PARTS){ if(atl(p.at)) SND.sfx('pinch',1.5);
    if(atl(p.at+50)){ if(p.k==='sea') SND.sfx('splash',0.35); else SND.sfx('stomp',0.25); } }
  if(atl(292)) SND.sfx('heart',0.6);
  if(atl(420)){ SND.sfx('crash',0.9); SND.sfx('rumble',1); }
  if(t>=420&&t<640&&Math.random()<0.2) I.smoke.push({x:120+Math.random()*6-3, y:158, v:0.3+Math.random()*0.25, d:Math.random()*0.3, a:0});
  const r=iRate(T); for(const s of I.smoke){ s.a+=r; s.y-=s.v*r; s.x+=(0.15+s.d+Math.sin((s.a+s.x)*0.05)*0.1)*r; }
  I.smoke=I.smoke.filter(s=>s.a<200);
  if(t>=I_END){ INT=null; beginLevel(0); }
}

// ── Drawing ──
function drawIntro(){
  const I=INT; if(!I) return; const T=I.t, t=T-I_C;
  ctx.save();
  if(T<I_C){ drawCockpit(T); ctx.restore();
    if(T<30){ ctx.fillStyle=`rgba(0,0,0,${(1-T/30).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
    if(T>40&&!I.out&&(frame>>5)&1) px(TOUCH?'TAP TO SKIP':'FIRE TO SKIP',VW-textW(TOUCH?'TAP TO SKIP':'FIRE TO SKIP')-4,4,'#4a5478');
    if(I.out){ ctx.fillStyle=`rgba(0,0,0,${Math.min(1,I.out/22).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
    return; }
  if(t>=420&&t<450){ const k=(450-t)/30*3; ctx.translate(Math.round((Math.random()-0.5)*k*2),Math.round((Math.random()-0.5)*k*2)); }
  if(t<240) drawIntroSpace(t); else drawIntroWorld(t);
  ctx.restore();
  // words
  const line=(s,y,a0,a1,col)=>{ if(t<a0||t>a1) return; const a=Math.min(1,(t-a0)/16,(a1-t)/16); ctx.globalAlpha=Math.max(0,a); const w=textW(s)+8; ctx.fillStyle='rgba(4,8,18,0.75)'; ctx.fillRect((VW-w)>>1,y-3,w,11); pxc(s,y,col); ctx.globalAlpha=1; };
  line('THE KESTREL IS DOWN',168,470,640,'#ffc060');
  line('ITS SEVEN PARTS ARE SCATTERED ACROSS THIS WORLD',182,500,640,'#8affff');
  if(t<I_END-30&&!I.out&&(frame>>5)&1) px(TOUCH?'TAP TO SKIP':'FIRE TO SKIP',VW-textW(TOUCH?'TAP TO SKIP':'FIRE TO SKIP')-4,4,'#4a5478');
  if(t<8){ ctx.fillStyle=`rgba(0,0,0,${(1-t/8).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
  if(t>=236&&t<256){ ctx.fillStyle=`rgba(255,236,200,${((256-t)/20).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
  if(t>=420&&t<446){ ctx.fillStyle=`rgba(255,244,220,${((446-t)/26*0.9).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
  const fo=Math.max(I.out?I.out/22:0, t>I_END-30?(t-(I_END-30))/30:0);
  if(fo>0){ ctx.fillStyle=`rgba(0,0,0,${Math.min(1,fo).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
}

// the whole ship: hull and all seven parts
function iKestrel(x,y,sc,ang){
  ctx.save(); ctx.translate(Math.round(x),Math.round(y)); if(ang) ctx.rotate(ang); ctx.scale(sc,sc); ctx.translate(-SHIP_W/2,-36);
  ctx.drawImage(SHIP_BODY,0,0); for(const P2 of SHIP_PARTS) ctx.drawImage(P2.found,0,0); ctx.restore();
}
let I_STARS=null;
function drawIntroSpace(t){
  ctx.fillStyle='#02030a'; ctx.fillRect(0,0,VW,VH);
  if(!I_STARS){ I_STARS=[]; for(let k=0;k<150;k++) I_STARS.push({x:hash2(k,1)*320, y:hash2(k,2)*200, z:0.2+hash2(k,3)*0.8}); }
  for(const s of I_STARS){ const x=((s.x-t*0.25*s.z)%320+320)%320; ctx.fillStyle=s.z>0.8?'#ffffff':s.z>0.5?'#8899cc':'#4a5478'; ctx.fillRect(x|0,s.y|0,1,1); }
  // the planet: a great curve of green and teal, its air glowing at the edge
  const pcx=210, pcy=470, R=330;
  for(let r=R+10;r>R;r-=2){ ctx.fillStyle=`rgba(120,220,230,${(0.05+(R+10-r)*0.01).toFixed(3)})`; ctx.beginPath(); ctx.arc(pcx,pcy,r,0,Math.PI*2); ctx.fill(); }
  ctx.save(); ctx.beginPath(); ctx.arc(pcx,pcy,R,0,Math.PI*2); ctx.clip();
  const g=ctx.createLinearGradient(0,pcy-R,0,pcy-R+90); g.addColorStop(0,'#3a9a8a'); g.addColorStop(0.3,'#1e5a54'); g.addColorStop(1,'#0a1e24'); ctx.fillStyle=g; ctx.fillRect(0,0,VW,VH);
  for(let k=0;k<26;k++){ const y=pcy-R+6+k*4+Math.round(Math.sin(k*1.7)*2), x0=((k*53+t*0.12)%420)-60; ctx.fillStyle=k%3?'rgba(200,240,230,0.10)':'rgba(10,40,30,0.35)'; ctx.fillRect(x0|0,y,60+(k*37)%90,2); }   // cloud and land bands
  ctx.restore();
  // the Kestrel
  let x, y, sc=0.5, ang=0;
  // he brings her round, nose down towards the planet: controlled, until the air takes hold
  const turn=iEase((t-40)/90), dive=Math.max(0,(t-120)/116);
  x=-60+Math.min(1,t/60)*160+turn*40+dive*dive*80; y=60+turn*24+dive*dive*90; ang=turn*0.42+dive*0.3; sc=0.5-dive*0.34;
  const fail=true, burn=t>=150;
  // the thruster: burning, with the odd cough from a tired engine
  const on=(t>>2)%9!==0;
  if(on&&!burn){ const fx=x-SHIP_W/2*sc+30*sc, n=Math.round((7+((t>>1)&3))*sc*2);
    for(let i=0;i<n;i++){ ctx.fillStyle=i<2?'#ffffff':i<5?'#ffe08a':'#f0842a'; ctx.fillRect(Math.round(fx-i),Math.round(y)-1,1,3); } }
  if(burn){ const a=Math.min(1,(t-150)/30); for(let r=16;r>3;r-=3){ ctx.fillStyle=`rgba(255,${120+r*6},60,${(a*0.12).toFixed(2)})`; ctx.beginPath(); ctx.arc(x+3,y+2,r*sc*2.4,0,Math.PI*2); ctx.fill(); } }
  iKestrel(x,y,sc,ang);
  if(fail&&t<150){ if((t>>3)&1){ ctx.fillStyle='#ff3a3a'; ctx.fillRect(Math.round(x+(92-SHIP_W/2)*sc)-1,Math.round(y)-1,3,3); }       // the reactor, failing
    if(t%7<2){ ctx.fillStyle='#ffe08a'; ctx.fillRect(Math.round(x-4+Math.random()*8),Math.round(y+Math.random()*6),1,1); }
  }
}

let I_WORLD=null;
const I_GX=298, I_GY=72;          // the giant's eye
function buildIntroWorld(){
  const p=new Pix(320,200), N=noise2(303,320);
  for(let y=0;y<200;y++) for(let x=0;x<320;x++){
    // night sky
    let c=ramp(['#04061a','#080c28','#0e1638','#18244a','#24345a'],Math.pow(y/124,1.3),x,y);
    // the sea at the horizon
    if(y>=118) c=ramp(['#0a1a2a','#10283a','#18384a'],0.8-(y-118)/30+(N(x/9,y/2)-0.5)*0.3,x,y);
    // the drowned city: towers standing out of the water
    for(const [tx,tw,th] of [[8,10,26],[20,7,34],[30,12,22],[44,8,40],[55,11,28],[68,6,19],[76,10,31],[90,8,16]]){
      if(x>=tx&&x<tx+tw&&y>=118-th&&y<123){ c=(x===tx||y===118-th)?'#1e2a44':'#0e1428';
        if(((x-tx)%3===1)&&((y-(118-th))%5===2)&&hash2(x,y)<0.22) c=hash2(x,7)<0.5?'#ff4aa8':'#4ae0f0'; } }
    // the shore: a pale strip of sand at the foot of the mountain
    if(y>=130&&y<136&&x>=160&&x<240-((y-130)*2)) c=y===130?'#c8b090':'#8a7860';
    // the giant, standing behind the mountain: its head above the ridge, its edge caught by the moon
    if(x>=I_GX-14&&x<I_GX+15&&y>=I_GY-14&&y<118){ const lx=x-(I_GX-14), T=I_GY-14, top=T+(lx<2||lx>26?1:0)+(lx===0||lx===28?1:0);
      if(y>=top){ c=lx<2?'#3a3450':(y-top)<1?'#4a5068':((y-T)%8===7?'#121220':'#090a14'); } }
    // the mountain, and its snow
    const my=46+Math.abs(x-252)*0.95+(N(x/14,3)-0.5)*10+(x<252?(252-x)*0.25:0);
    if(x>=150&&y>=my&&y<138){ const sn=y<my+8+(N(x/6,9)*6); c=sn?(x<252?'#c8d4ec':'#8a96b4'):ramp(['#10142a','#1a2038','#262e48'],0.6-(y-my)/120+(x<252?0.15:0),x,y); }
    // the jungle, close: a black canopy along the bottom
    const cy=150+Math.round(N(x/11,1)*14+Math.sin(x*0.21)*2);
    if(y>=cy){ c=y<cy+2?'#1a3a3a':ramp(['#020606','#04100e','#081a16'],0.5-(y-cy)/60,x,y); }
    p.set(x,y,c);
  }
  // palms against the sky
  const palm=(bx,by,h)=>{ for(let k=0;k<h;k++){ const x=Math.round(bx+Math.sin(k*0.05)*3); p.set(x,by-k,'#030807'); p.set(x+1,by-k,'#030807'); }
    const tx=Math.round(bx+Math.sin(h*0.05)*3), ty=by-h;
    for(const [dx,dy] of [[-1,0.3],[1,0.25],[-0.8,-0.2],[0.9,-0.3],[0.2,-0.6],[-0.3,0.6],[0.5,0.55]]) for(let k=0;k<13;k++){ const x=Math.round(tx+dx*k), y=Math.round(ty+dy*k+k*k*0.05); p.set(x,y,'#030807'); p.set(x,y+1,'#030807'); } };
  palm(22,160,34); palm(96,158,26); palm(176,162,30); palm(232,160,38); palm(296,158,28);
  return p.done();
}
function drawIntroWorld(t){
  if(!I_WORLD) I_WORLD=buildIntroWorld();
  ctx.drawImage(I_WORLD,0,0);
  // stars, and a full moon with its ring
  for(let k=0;k<90;k++){ const x=(k*97+13)%320, y=(k*41+7)%104; if(x>150&&y>46+Math.abs(x-252)*0.95-10) continue; if(x>=I_GX-15&&x<I_GX+16&&y>=I_GY-15) continue; ctx.fillStyle=Math.sin(frame*0.05+k)>0.5?'#ffffff':'#7a88b8'; ctx.fillRect(x,y,1,1); }
  { const mx=112, my=34, R=11;
    ctx.strokeStyle='rgba(200,214,255,0.18)'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(mx,my,R+9,0,Math.PI*2); ctx.stroke();
    for(let r=R+6;r>R;r-=2){ ctx.fillStyle=`rgba(220,230,255,${(0.05+(R+6-r)*0.02).toFixed(3)})`; ctx.beginPath(); ctx.arc(mx,my,r,0,Math.PI*2); ctx.fill(); }
    for(let dy=-R;dy<=R;dy++){ const dx=Math.sqrt(R*R-dy*dy)|0; ctx.fillStyle=dy<-3?'#fbfcff':'#e4e8f4'; ctx.fillRect(mx-dx,my+dy,dx*2,1); }
    ctx.fillStyle='#c4cadc'; ctx.fillRect(mx-4,my-2,3,2); ctx.fillRect(mx+2,my+3,4,2); ctx.fillRect(mx-1,my+6,2,1);
    ctx.fillStyle='rgba(220,230,255,0.25)'; for(let k=0;k<5;k++) ctx.fillRect(mx-8+k*3+((frame>>4)+k)%2,121+k*2,6-k,1); }   // its path on the sea
  // the giant: a darker shape against the mountain's shoulder, and a lantern eye that opens to watch
  { const open=iEase((t-284)/16)-iEase((t-540)/40), s=t<420?iShip(t):{x:120,y:160};
    if(open>0.02) drawSentinelEye(I_GX,I_GY-2,7,{lid:1-open, dx:(s.x-I_GX)*0.05, dy:(s.y-I_GY)*0.05});
    else { ctx.fillStyle='#2a1c10'; ctx.fillRect(I_GX-7,I_GY-2,15,1); } }
  // the parts: torn off as it passes, each falling to its place
  for(const P2 of I_PARTS){ const k=(t-P2.at)/50; if(k<0) continue;
    const s=iShip(P2.at);
    if(k<1){ const x=s.x+(P2.x-s.x)*k, y=s.y+(P2.y-s.y)*k-Math.sin(k*Math.PI)*24;
      for(let j=1;j<8;j++){ const kk=Math.max(0,k-j*0.025), xx=s.x+(P2.x-s.x)*kk, yy=s.y+(P2.y-s.y)*kk-Math.sin(kk*Math.PI)*24; ctx.fillStyle=j<3?'rgba(255,224,138,0.8)':'rgba(240,132,42,0.4)'; ctx.fillRect(Math.round(xx),Math.round(yy),1,1); }
      ctx.fillStyle='#ffffff'; ctx.fillRect(Math.round(x),Math.round(y),2,2); ctx.fillStyle='#ffe08a'; ctx.fillRect(Math.round(x)-1,Math.round(y),1,1); }
    else { const d=t-P2.at-50;
      if(d<16){ if(P2.k==='sea'){ ctx.fillStyle='#c8e8ff'; for(let j=-2;j<=2;j++) ctx.fillRect(P2.x+j*2,P2.y-Math.round(Math.sin(d/16*Math.PI)*(5-Math.abs(j)*1.5)),1,2); }
        else { ctx.strokeStyle=d<8?'#ffffff':'#ffc060'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(P2.x,P2.y,2+d*0.6,0,Math.PI*2); ctx.stroke(); } }
      if(P2.k!=='sea'&&P2.k!=='giant'&&(((frame>>4)+P2.id)&3)) { ctx.fillStyle=d<200?'#ffc060':'#b06020'; ctx.fillRect(P2.x,P2.y,1,1); } } }   // where it lies, a spark still glowing
  // the Kestrel itself, a fireball across the sky
  if(t<420){ const s=iShip(t), sp=iShip(t-2), dx=s.x-sp.x, dy=s.y-sp.y, L=Math.hypot(dx,dy)||1;
    for(let j=1;j<40;j++){ const x=s.x-dx/L*j*2.2+Math.sin(j*1.3+t*0.4)*Math.min(3,j*0.1), y=s.y-dy/L*j*2.2; ctx.fillStyle=j<5?'#fff2c0':j<14?'rgba(255,160,60,0.8)':`rgba(160,150,150,${(0.5-j/80).toFixed(2)})`; ctx.fillRect(Math.round(x),Math.round(y),j<14?2:1,j<14?2:1); }
    for(let r=8;r>1;r-=2){ ctx.fillStyle=`rgba(255,${150+r*12},80,0.18)`; ctx.beginPath(); ctx.arc(s.x,s.y,r,0,Math.PI*2); ctx.fill(); }
    ctx.fillStyle='#ffffff'; ctx.fillRect(Math.round(s.x)-1,Math.round(s.y)-1,3,3); }
  // impact: a glow in the trees, then smoke against the moonlight
  if(t>=420){ const a=Math.max(0.25,1-(t-420)/90); for(let r=30;r>4;r-=4){ ctx.fillStyle=`rgba(255,${120+r*3},50,${(a*0.07).toFixed(3)})`; ctx.beginPath(); ctx.arc(120,160,r,0,Math.PI*2); ctx.fill(); }
    for(const s of INT.smoke){ const al=Math.min(1,s.a/20)*Math.max(0,1-s.a/200); ctx.fillStyle=`rgba(${s.a<20?'200,120,70':'120,124,140'},${(al*0.55).toFixed(2)})`; const w=2+Math.floor(s.a/40); ctx.fillRect(Math.round(s.x),Math.round(s.y),w,w); }
    if(t<480) for(let j=0;j<10;j++){ const k=(t-420)/60, an=j*0.62+0.3; ctx.fillStyle='#ffc060'; ctx.fillRect(Math.round(120+Math.cos(an)*k*40),Math.round(158-Math.sin(an)*k*30+k*k*30),1,1); } }
}

// ── The cockpit ──
// the window looks out on stars; below it the dashboard, its dials and its screen, and the photo of his dog
let I_COCK=null, I_PHOTO=null;
const I_WIN=(x,y)=>{ if(y<10||y>=112) return false; const cut=y<34?(34-y)*1.1:0; return x>=22+cut&&x<298-cut; };
function buildCockpit(){
  const p=new Pix(320,200), N=noise2(404,320);
  for(let y=0;y<200;y++) for(let x=0;x<320;x++){
    if(I_WIN(x,y)) continue;                                           // the window: space shows through
    let c;
    if(y<116){ const edge=I_WIN(x+2,y)||I_WIN(x-2,y)||I_WIN(x,y+2)||I_WIN(x,y-2); c=edge?'#4a5468':ramp(['#0c0f18','#141a26','#1c2332'],0.4+(N(x/9,y/9)-0.5)*0.3-y/400,x,y); }
    else { const d=y-116; c=d<2?'#5a6680':d<4?'#3a4458':ramp(['#10141e','#181e2c','#20283a'],0.75-d/120,x,y);
      if(d>8&&(x===104||x===216)) c='#0a0d14'; }
    p.set(x,y,c); }
  // the struts that hold the glass
  for(let y=10;y<112;y++){ for(const sx of [110,210]){ const xx=Math.round(sx+(y-60)*(sx<160?-0.08:0.08)); p.set(xx,y,'#1c2332'); p.set(xx+1,y,'#2a3244'); p.set(xx-1,y,'#0c0f18'); } }
  // the screen's bezel, and four dials
  for(let y=124;y<176;y++) for(let x=114;x<206;x++){ const e=x<116||x>203||y<126||y>173; if(e) p.set(x,y,x<116||y<126?'#4a5468':'#0a0d14'); else p.set(x,y,'#041008'); }
  for(const [cx,cy,R] of [[42,148,13],[76,162,9],[244,162,9],[278,148,13]])
    for(let y=-R-2;y<=R+2;y++) for(let x=-R-2;x<=R+2;x++){ const d=Math.hypot(x,y); if(d<=R) p.set(cx+x,cy+y,d>R-1.5?'#3a4458':'#081018'); else if(d<=R+2) p.set(cx+x,cy+y,y<0?'#5a6680':'#0a0d14'); }
  return p.done();
}
function buildDogPhoto(){                                             // a snapshot from home: a scruffy dog, tongue out, on a summer lawn
  const p=new Pix(22,26);
  for(let y=0;y<26;y++) for(let x=0;x<22;x++) p.set(x,y,(x===0||y===0||x===21||y===25)?'#b8b4a8':'#f0ece0');
  for(let y=2;y<20;y++) for(let x=2;x<20;x++) p.set(x,y,y<12?ramp(['#7ab0e0','#a8d0f0'],y/12,x,y):ramp(['#4a8a3a','#3a7a2c'],(y-12)/8,x,y));
  const D='#8a5a2a', L='#c89050', W='#f4ece0', K='#1a1010';
  for(let y=6;y<20;y++) for(let x=5;x<17;x++){ const dx=x-10.5, dy=y-12;
    if((dx*dx)/30+(dy*dy)/34<1) p.set(x,y,Math.abs(dx)<1.6&&dy>-3?W:L); }
  for(let y=6;y<15;y++){ p.set(4,y,D); p.set(5,y,D); p.set(16,y,D); p.set(17,y,D); } p.set(3,9,D); p.set(18,9,D); p.set(3,12,D); p.set(18,12,D);   // floppy ears
  p.set(8,10,K); p.set(13,10,K); p.set(8,9,'#ffffff');
  p.set(10,13,K); p.set(11,13,K); p.set(10,14,K);
  for(let y=15;y<19;y++){ p.set(10,y,'#ff7a8a'); p.set(11,y,'#ff7a8a'); } p.set(10,15,'#d04a5a');
  return p.done();
}
function drawCockpit(T,home){
  if(!I_COCK){ I_COCK=buildCockpit(); I_PHOTO=buildDogPhoto(); }
  const alarm=home==null&&T>=60, pitch=home==null?iEase((T-140)/50):-home*0.4;
  const sh=alarm&&T<76?Math.round((Math.random()-0.5)*2):0;
  ctx.save(); ctx.translate(sh,0);
  // out of the window: the stars, and the planet rising into view as he turns towards it
  ctx.fillStyle='#02030a'; ctx.fillRect(0,0,VW,120);
  if(!I_STARS){ I_STARS=[]; for(let k=0;k<150;k++) I_STARS.push({x:hash2(k,1)*320, y:hash2(k,2)*200, z:0.2+hash2(k,3)*0.8}); }
  for(const s of I_STARS){ const x=((s.x-T*0.06*s.z)%320+320)%320, y=((s.y-pitch*60*s.z)%120+120)%120; ctx.fillStyle=s.z>0.8?'#ffffff':s.z>0.5?'#8899cc':'#4a5478'; ctx.fillRect(x|0,y|0,1,1); }
  const py=home!=null?Math.round(30+iEase(home)*200):Math.round(150-iEase((T-104)/60)*80);
  ctx.save(); ctx.beginPath(); ctx.arc(230,py+140,150,0,Math.PI*2); ctx.clip(); const g=ctx.createLinearGradient(0,py-10,0,py+60); g.addColorStop(0,'#3a9a8a'); g.addColorStop(1,'#0a1e24'); ctx.fillStyle=g; ctx.fillRect(0,0,VW,120);
  for(let k=0;k<10;k++){ ctx.fillStyle=k%3?'rgba(200,240,230,0.10)':'rgba(10,40,30,0.35)'; ctx.fillRect(100+((k*53)%140),py-6+k*6,50+(k*37)%60,2); } ctx.restore();
  ctx.drawImage(I_COCK,0,0);
  // the dials: needles wavering, then swinging into the red
  const dial=(cx,cy,R,v)=>{ const a=-2.4+v*4.8; for(let k=0;k<R-2;k++) rect(Math.round(cx+Math.sin(a)*k),Math.round(cy-Math.cos(a)*k),1,1,k>R-5&&v>0.8?'#ff5a4a':'#c8e8ff'); rect(cx,cy,1,1,'#ffffff'); };
  const wob=k=>Math.sin(T*0.07+k)*0.05;
  dial(42,148,13,alarm?Math.min(1,0.4+(T-60)/40)+wob(1)*0.3:0.4+wob(1)); dial(76,162,9,0.55+wob(2)); dial(244,162,9,alarm?0.2+wob(3)*2:0.6+wob(3)); dial(278,148,13,alarm?0.92+wob(4)*0.4:0.5+wob(4));
  // a row of lamps: green, and then the red ones
  for(let k=0;k<12;k++){ const x=100+k*10, red=alarm&&(k%3===0); rect(x,184,4,3,red?((T>>3)&1?'#ff3a3a':'#4a0a0a'):((T+k*7)%50<40?'#3aff7a':'#0a3a1a')); }
  // the screen
  const scr=(a,b,col)=>{ pxc(a,136,col); if(b) pxc(b,148,col); };
  if(T<60) scr('COURSE','HOME','#5aff8a');
  else if(T<104){ if((T>>3)&1) scr('REACTOR','FAULT','#ff5a4a'); }
  else if(T<140){ scr('NEAREST','PLANET','#ffd060'); const rx=160+Math.round(Math.sin(T*0.2)*2); ctx.strokeStyle='#ffd060'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(rx,163,5,0,Math.PI*2); ctx.stroke(); rect(rx-8,163,4,1,'#ffd060'); rect(rx+5,163,4,1,'#ffd060'); }
  else scr('SETTING DOWN','FOR REPAIRS','#5aff8a');
  // his dog, taped to the dashboard
  ctx.save(); ctx.translate(222,92); ctx.rotate(0.12); ctx.drawImage(I_PHOTO,0,0); ctx.fillStyle='rgba(255,240,170,0.55)'; ctx.fillRect(6,-2,10,4); ctx.restore();
  // the alarm floods the cabin red
  if(alarm&&(T>>3)&1){ ctx.fillStyle='rgba(255,40,30,0.12)'; ctx.fillRect(0,0,VW,VH); }
  ctx.restore();
}
