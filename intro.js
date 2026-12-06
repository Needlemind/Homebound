// ═══ The opening: the Kestrel comes down ═══
// Space: the Kestrel cruising, an alarm, a dive into the planet. Then night over the whole world, a full moon:
// the fireball crosses the sky and its seven parts break away, one towards each place he'll go. Under the
// mountain a great eye opens to watch. The ship hits the jungle, and the game begins where it fell.

let INT=null;
const I_END=660;
function startIntro(){ INT={t:0, out:0, skip:false, smoke:[]}; mode='intro'; SND.setSong('foot'); }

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

function updateIntro(){
  const I=INT, t=++I.t;
  if(I.skip&&!I.out) I.out=1;
  if(I.out){ if(++I.out>22){ INT=null; beginLevel(0); } return; }
  if(t===110||t===140||t===170) SND.sfx('alarm',0.9);
  if(t===190) SND.sfx('chute',0.5);
  if(t===236) SND.sfx('crash',0.4);
  if(t===250) SND.sfx('rumble',0.5);
  for(const p of I_PARTS){ if(t===p.at) SND.sfx('pinch',1.5);
    if(t===p.at+50){ if(p.k==='sea') SND.sfx('splash',0.35); else SND.sfx('stomp',0.25); } }
  if(t===292) SND.sfx('heart',0.6);
  if(t===420){ SND.sfx('crash',0.9); SND.sfx('rumble',1); }
  if(t>=420&&t<640&&t%3===0) I.smoke.push({x:120+Math.random()*6-3, y:158, v:0.3+Math.random()*0.25, d:Math.random()*0.3, a:0});
  for(const s of I.smoke){ s.a++; s.y-=s.v; s.x+=0.15+s.d+Math.sin((s.a+s.x)*0.05)*0.1; }
  I.smoke=I.smoke.filter(s=>s.a<200);
  if(t>=I_END){ INT=null; beginLevel(0); }
}

// ── Drawing ──
function drawIntro(){
  const I=INT; if(!I) return; const t=I.t;
  ctx.save();
  if(t>=420&&t<450){ const k=(450-t)/30*3; ctx.translate(Math.round((Math.random()-0.5)*k*2),Math.round((Math.random()-0.5)*k*2)); }
  if(t<240) drawIntroSpace(t); else drawIntroWorld(t);
  ctx.restore();
  // words
  const line=(s,y,a0,a1,col)=>{ if(t<a0||t>a1) return; const a=Math.min(1,(t-a0)/16,(a1-t)/16); ctx.globalAlpha=Math.max(0,a); const w=textW(s)+8; ctx.fillStyle='rgba(4,8,18,0.75)'; ctx.fillRect((VW-w)>>1,y-3,w,11); pxc(s,y,col); ctx.globalAlpha=1; };
  line('THE KESTREL IS DOWN',168,470,640,'#ffc060');
  line('ITS SEVEN PARTS ARE SCATTERED ACROSS THIS WORLD',182,500,640,'#8affff');
  if(t>40&&t<I_END-30&&!I.out&&(frame>>5)&1) px(TOUCH?'TAP TO SKIP':'FIRE TO SKIP',VW-textW(TOUCH?'TAP TO SKIP':'FIRE TO SKIP')-4,4,'#4a5478');
  if(t<30){ ctx.fillStyle=`rgba(0,0,0,${(1-t/30).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
  if(t>=236&&t<256){ ctx.fillStyle=`rgba(255,236,200,${((256-t)/20).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
  if(t>=420&&t<446){ ctx.fillStyle=`rgba(255,244,220,${((446-t)/26*0.9).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
  const fo=Math.max(I.out?I.out/22:0, t>I_END-30?(t-(I_END-30))/30:0);
  if(fo>0){ ctx.fillStyle=`rgba(0,0,0,${Math.min(1,fo).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
}

// the whole ship: hull and all seven parts
function iKestrel(x,y,sc,ang){
  ctx.save(); ctx.translate(Math.round(x),Math.round(y)); if(ang) ctx.rotate(ang); ctx.scale(sc,sc); ctx.translate(-SHIP_W/2,-36);
  ctx.drawImage(SHIP_HULL,0,0); for(const P2 of SHIP_PARTS) ctx.drawImage(P2.found,0,0); ctx.restore();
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
  if(t<180){ x=-90+Math.min(1,t/100)*200; y=62+Math.sin(t*0.05)*2; if(t>100) x=110+(t-100)*0.12; }
  else { const k=(t-180)/56; x=119.6+k*k*120; y=62+k*k*110; sc=0.5-k*0.36; ang=k*0.7; }
  const fail=t>=104, burn=t>=190;
  // the thruster: steady, then coughing
  const on=!fail||((t>>2)%3!==0&&t<180);
  if(on&&!burn){ const fx=x-SHIP_W/2*sc+30*sc, n=Math.round((t<104?10:6+((t>>1)&3))*sc*2);
    for(let i=0;i<n;i++){ ctx.fillStyle=i<2?'#ffffff':i<5?'#ffe08a':'#f0842a'; ctx.fillRect(Math.round(fx-i),Math.round(y)-1,1,3); } }
  if(burn){ const a=Math.min(1,(t-190)/20); for(let r=16;r>3;r-=3){ ctx.fillStyle=`rgba(255,${120+r*6},60,${(a*0.12).toFixed(2)})`; ctx.beginPath(); ctx.arc(x+3,y+2,r*sc*2.4,0,Math.PI*2); ctx.fill(); } }
  iKestrel(x,y,sc,ang);
  if(fail&&t<190){ if((t>>3)&1){ ctx.fillStyle='#ff3a3a'; ctx.fillRect(Math.round(x+(92-SHIP_W/2)*sc)-1,Math.round(y)-1,3,3); }       // the reactor, failing
    if(t%7<2){ ctx.fillStyle='#ffe08a'; ctx.fillRect(Math.round(x-4+Math.random()*8),Math.round(y+Math.random()*6),1,1); }
    if((t>>4)&1) pxc('WARNING',Math.round(y)-26,'#ff5a4a'); }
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
