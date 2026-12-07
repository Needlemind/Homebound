// ═══ The finale ═══
// The Queen is hurt, the giant's chains are broken, but she isn't finished: she seizes him in her claw.
// A shadow falls across the court. The giant's hand comes down: HELP IS HERE. She runs, and hides.
// The hand carries him up to the summit where he first went into its mouth; the Kestrel is rebuilt;
// the giant says THANK YOU, and he flies home.

const qEase=k=>{ k=Math.max(0,Math.min(1,k)); return k*k*(3-2*k); };
const qSpan=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
let QMBG=null;                                     // the mountain sky and the giant's head, borrowed from the climb

// where her claw holds him
function qClawHold(Q){ const q=Q.queen; return {x:q.x+q.dir*70, y:q.y-80}; }

// ── The grab, the hand, the escape ──
function qGrab(Q,t){
  const q=Q.queen, k=Q.king, px5=P.x+5;
  P.vx=0; P.inv=0; P.chute=false;
  if(t===1){ q.st='rise'; q.t=0; Q.shake=26; SND.sfx('crash',0.7); SND.setSong('grab'); SND.grabMood(0); qSay(k,'SHE\'S UP! MY QUEEN IS UP!',80); k.st='cower'; }
  q.t++;
  if(t===34){ q.st='lunge'; q.t=0; q.dir=px5<q.x?-1:1; SND.sfx('pinch',0.6); }
  if(q.st==='lunge'){ const want=px5-q.dir*70; q.x+=Math.max(-3,Math.min(3,want-q.x)); }
  if(t===54){ q.st='grab'; q.t=0; Q.held=true; Q.shake=12; SND.sfx('pinch',1); SND.sfx('stomp',0.5); }
  // in her claw: lifted off the ground, squeezed, struggling
  if(Q.held){ const h=qClawHold(Q), f=qEase(qSpan(t,54,74));
    const tx=h.x-5, ty=h.y-11;
    P.x+=(tx-P.x)*Math.max(f,0.2); P.y+=(ty-P.y)*Math.max(f,0.2); P.grnd=false; P.vy=0; P.dir=q.dir<0?1:-1;
    const press=K['ArrowLeft']||K['ArrowRight']||K['ArrowUp']||K['Space']||K['KeyA']||K['KeyD']||K['KeyW'];
    if(press&&!Q.pressHeld&&t>80&&t<400){ Q.wrig=6; SND.sfx('step',1.3); } Q.pressHeld=press;
    if(Q.wrig>0){ Q.wrig--; P.x+=(Q.wrig&2)?1:-1; } }
  if(t===76) qSay(k,'SQUEEZE HIM, MY QUEEN! SQUEEZE!',110);
  for(const at of [150,210,270]) if(t===at&&Q.hp>0){ Q.hp--; Q.flash=10; SND.sfx('pinch',0.8); SND.sfx('drop',0.4); }
  // a shadow falls over the court
  if(t>=280&&t<400) Q.shadow=Math.min(0.8,Q.shadow+0.014);
  if(t===290){ SND.sfx('rumble',0.9); Q.shake=60; }
  if(t===300) qSay(k,'WH-WHAT IS THAT?!',80);
  if(t>=290&&t<400&&t%40===10) SND.sfx('heart',0.7);
  // the hand: down from the sky, open, then closing round him
  if(t===330){ Q.hand={x:px5, y:-150, open:1}; SND.grabMood(1); }
  const H=Q.hand;
  if(H){
    if(t<400){ H.x=px5; H.y=-150+(P.y-8+150)*qEase(qSpan(t,330,396)); }
    if(t>=396&&t<412) H.open=1-(t-396)/16;
    if(t===400){ SND.sfx('crash',0.6); Q.shake=18; }
    if(t===412){ Q.held=false; H.open=0; q.st='rise'; q.t=0; SND.sfx('pinch',0.5); SND.sfx('crash',0.8); }
    if(t>=420){ H.y-=Math.min(3.5,(t-420)*0.06); P.y=H.y+8; P.x=H.x-5; }
  }
  if(t>=412) Q.shadow=Math.max(0.15,Q.shadow-0.004);
  // she runs, and hides; the King runs after her
  if(t===430){ q.st='flee'; q.t=0; q.dir=1; }
  if(q.st==='flee') q.x+=1.7;
  if(t===450) qSay(k,'WAIT FOR ME, MY QUEEN!',90);
  if(t>=462){ k.dir=1; k.x+=1.5; }
  // camera: on him, then across to watch her go
  const cxT=t<470?Math.max(0,Math.min(160,P.x-150)):160;
  camX+=(cxT-camX)*0.05;
  // her eyes in the dark beyond the throne, then gone
  if(t===600) SND.sfx('pinch',0.4);
  if(t>=660) Q.blk=Math.min(1,(t-660)/40);
  if(t===702){ Q.phase='finale'; Q.ft=0; Q.hand=null; Q.shadow=0; }
}

function drawGrabFG(Q){
  const t=Q.pt, cx=Math.round(camX), cy=Math.round(camY);
  // her claw closes over him: drawn again, in front of him
  if(Q.held){ const q=Q.queen; ctx.save(); ctx.translate(Math.round(q.x)-cx,Math.round(q.y)-cy); ctx.scale(q.dir,1); qClaw(58,-78,0,true,QPAL); ctx.restore(); }
  // her eyes, watching from the dark: she's still out there
  if(t>=560&&t<670){ const a=Math.min(1,(t-560)/20)*Math.min(1,(670-t)/20), x0=VW-70; const g=ctx.createLinearGradient(x0,0,VW,0); g.addColorStop(0,'rgba(2,2,8,0)'); g.addColorStop(1,`rgba(2,2,8,${(0.92*a).toFixed(2)})`); ctx.fillStyle=g; ctx.fillRect(x0,0,70,VH); }
  if(t>=590&&t<650){ const on=t<644&&!(t>=614&&t<620), x=VW-12, y=146-cy;
    if(on){ for(const ex of [x-6,x+3]){ ctx.fillStyle='#ff5a1a'; ctx.fillRect(ex,y,4,2); ctx.fillStyle='#200404'; ctx.fillRect(ex+1,y,1,2); } } }
  if(Q.shadow>0){ const g=ctx.createLinearGradient(0,0,0,VH); g.addColorStop(0,`rgba(2,2,8,${Q.shadow.toFixed(3)})`); g.addColorStop(1,`rgba(2,2,8,${(Q.shadow*0.55).toFixed(3)})`); ctx.fillStyle=g; ctx.fillRect(0,0,VW,VH); }
  // the hand, upside down: reaching down from the sky
  const H=Q.hand; if(H){ ctx.save(); ctx.translate(Math.round(H.x)-cx,Math.round(H.y)-cy); ctx.scale(1,-1); drawHand(0,0,H.open,false); ctx.restore(); }
  if(t>=344&&t<470){ const a=Math.min(1,(t-344)/12)*Math.min(1,(470-t)/14); ctx.globalAlpha=a; qBig('HELP IS HERE',178,'#ffe08a'); ctx.globalAlpha=1; }
  if(t>90&&t<280&&Q.held&&(frame>>3)&1){ const s='STRUGGLE!', w=textW(s)+8; ctx.fillStyle='rgba(30,4,4,0.85)'; ctx.fillRect((VW-w)>>1,24,w,11); pxc(s,27,'#ff8a7a'); }
  if(Q.blk>0){ ctx.fillStyle=`rgba(0,0,0,${Q.blk.toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
}

// big letters: the pixel font at double size
function qBig(text,y,col){
  const w=textW(text)*2+16; ctx.fillStyle='rgba(4,6,14,0.7)'; ctx.fillRect((VW-w)>>1,y-5,w,20);
  ctx.save(); ctx.scale(2,2); px(text,Math.round((VW/2-textW(text))/2),Math.round(y/2),col); ctx.restore();
}

// ── The summit ──
const QF={ ledge:150, sx:46, sy:102, heroX:22, sc:0.75 };   // the ship at three-quarter size: big enough to climb into
const QF_ORDER=[0,1,2,4,6,5,3];                  // the hull plate goes in last: the part he fought her for
function qFinale(Q,F){
  if(F===1){ if(!QMBG) QMBG=buildMountainBackground(); SND.setSong('finale'); SND.finaleMood(0); if(!partsFound.includes(3)) partsFound.push(3); }
  if(F===400) SND.finaleMood(1);
  if(F===1080) SND.finaleMood(2);
  if(F===1300) SND.finaleMood(1);
  if(F===1680) SND.finaleMood(3);
  if(F===30) SND.sfx('rumble',0.4);
  QF_ORDER.forEach((id,i)=>{ if(F===430+i*24+30){ SND.sfx('lever',1.1+i*0.05); SND.sfx('orb',0.9+i*0.06); } });
  if(F===905) SND.sfx('jump',1.1);
  if(F===972) SND.sfx('orb',1.3);
  if(F===1080){ SND.sfx('rumble',0.8); SND.sfx('crash',0.4); }
  if(F===1130) SND.sfx('chute',0.6);
  if(F===QF_END){ gameover=true; win=true; overAt=frame; score+=5000; }
}
// his walk across the summit: where he is, which way he faces, which frame
function qfHero(F){
  if(F<120) return null;                                              // on the palm (drawn with the hand)
  if(F<210){ const x=145-(F-120)*1.37; return {x, dir:-1, f:'run'+((F>>2)&7)}; }
  if(F<230) return {x:QF.heroX, dir:1, f:'idle'};
  if(F<620){ const i=Math.floor((F-430)/24), hop=F>=430&&F<430+QF_ORDER.length*24&&(F-430)%24<6; return {x:QF.heroX, dir:1, f:hop?'jump':'idle', hop}; }
  if(F<905) return {x:QF.heroX, dir:1, f:'idle'};                    // he stands and looks at her; then up at the giant
  if(F<918) return {x:QF.heroX, dir:1, f:'jump', hop:true};           // a hop of joy
  if(F<920) return {x:QF.heroX, dir:1, f:'idle'};
  if(F<970){ const x=QF.heroX+(F-920)*2.1; return {x, dir:1, f:'run'+((F>>2)&7)}; }
  return null;                                                        // in the cockpit
}
function drawFinale(Q){
  const F=Q.ft, bg=QMBG; if(!bg){ ctx.fillStyle='#000'; ctx.fillRect(0,0,VW,VH); return; }
  // the camera climbs with the ship as it leaves
  const oy=Math.round(qEase(qSpan(F,1140,1290))*240), dark=qSpan(F,1140,1290);
  ctx.drawImage(bg.skies[0],0,0); if(dark>0){ ctx.globalAlpha=dark; ctx.drawImage(bg.skies[6],0,0); ctx.globalAlpha=1; }
  if(dark>0.2) for(let k=0;k<70;k++){ if(hash2(k,9)>dark) continue; ctx.fillStyle=Math.sin(frame*0.05+k)>0.4?'#ffffff':'#8899cc'; ctx.fillRect((k*83+11)%320,(k*47+7)%200,1,1); }
  // the sun, low and warm
  { const sx=118, sy=64+oy, R=11; for(let r=R+22;r>R;r-=3){ ctx.fillStyle=`rgba(255,210,150,${(0.03+(R+22-r)/22*0.12).toFixed(3)})`; ctx.beginPath(); ctx.arc(sx,sy,r,0,Math.PI*2); ctx.fill(); }
    for(let dy=-R;dy<=R;dy++){ const dx=Math.sqrt(R*R-dy*dy)|0; ctx.fillStyle=dy<0?'#fffbe8':'#ffe8b0'; ctx.fillRect(sx-dx,sy+dy,dx*2,1); } }
  // far ranges, and the cloud deck far below
  ctx.drawImage(bg.range,-40,96+oy); ctx.drawImage(bg.range,-40+640,96+oy);
  ctx.drawImage(bg.clouds[1],-((frame*0.15)%640),150+oy); ctx.drawImage(bg.clouds[1],640-((frame*0.15)%640),150+oy);
  ctx.fillStyle='#e8eef8'; ctx.fillRect(0,201+oy,VW,VH);
  // the giant's head beside the summit, its mouth level with the ledge
  const gx=190, gy=-50+oy;
  ctx.drawImage(bg.giant,gx,gy);
  for(let k=0;k<4;k++){ const ty=gy+150+k*12.5; rect(gx+4,ty,18,12,BRASS.OL); rect(gx+5,ty+1,16,10,BRASS.BR); rect(gx+5,ty+1,16,2,BRASS.HI); rect(gx+5,ty+9,16,2,BRASS.DK); }   // its teeth, closed
  { const blink=qSpan(F,730,760)-qSpan(F,790,830), lid=0.08+Math.max(0,blink)*0.82;          // a slow, grateful blink
    const look=F<970?{dx:-6,dy:4}:{dx:-4+qSpan(F,1100,1250)*8,dy:4-qSpan(F,1100,1250)*8};
    drawSentinelEye(gx+105,gy+84,30,{dx:look.dx,dy:look.dy,lid}); }
  // the summit: rock and snow
  qfLedge(oy);
  // the Kestrel: the fuselage set down by the giant, then the parts going in one by one
  const hull=qfHull(F), sx=QF.sx, sy=QF.sy+oy;
  if(hull){ const lift=F>=1120?Math.pow(F-1120,2)*0.012:0, drift=F>=1120?(F-1120)*0.55:0, shake=F>=1080&&F<1130?((frame>>1)&1):0;
    const hx=Math.round(hull.x+drift)+shake, hy=Math.round(hull.y+oy-lift);
    if(F>=1080) qfFlame(hx,hy,F);
    ctx.save(); ctx.translate(hx,hy); ctx.scale(QF.sc,QF.sc); ctx.drawImage(SHIP_BODY,0,0);
    QF_ORDER.forEach((id,i)=>{ const P2=SHIP_PARTS[id], land=430+i*24+30; if(F>=land) ctx.drawImage(P2.found,0,0); });
    ctx.restore();
    if(F>=600&&F<660){ const k=(F-600)/60, gx2=hx+Math.round(k*130)-8; ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.fillRect(gx2,hy,4,48); }   // a gleam along the hull
    if(F>=968&&F<984){ ctx.fillStyle=`rgba(255,255,255,${((984-F)/16).toFixed(2)})`; ctx.beginPath(); ctx.arc(hx+84,hy+14,14,0,Math.PI*2); ctx.fill(); }   // he climbs in
  }
  // the parts, out of his pack and into their places
  QF_ORDER.forEach((id,i)=>{ const P2=SHIP_PARTS[id], t0=430+i*24, k=(F-t0)/30; if(k<0||k>=1) return;
    const b=P2.box, tx=sx+b[0]*QF.sc, ty=sy+b[1]*QF.sc, fx=QF.heroX+4, fy=QF.ledge+oy-18, e=qEase(k);
    const x=fx+(tx-fx)*e, y=fy+(ty-fy)*e-Math.sin(k*Math.PI)*26;
    ctx.save(); ctx.translate(Math.round(x),Math.round(y)); ctx.scale(QF.sc,QF.sc); ctx.drawImage(P2.sprite,0,0); ctx.restore();
    if((frame&1)) rect(Math.round(x)-1,Math.round(y)+2,1,1,'#ffe08a'); });
  QF_ORDER.forEach((id,i)=>{ const land=430+i*24+30, d=F-land; if(d<0||d>=14) return; const b=SHIP_PARTS[id].box, cx=sx+(b[0]+b[2]/2)*QF.sc, cy=sy+(b[1]+b[3]/2)*QF.sc;
    for(let j=0;j<8;j++){ const a=j*Math.PI/4, r=3+d*1.1; rect(Math.round(cx+Math.cos(a)*r),Math.round(cy+Math.sin(a)*r),1,1,d<7?'#ffffff':'#ffc060'); } });
  // him
  const h=qfHero(F); if(h){ const yy=QF.ledge+oy-22-(h.hop?2:0); ctx.drawImage(HERO[h.f+(h.dir>0?'R':'L')],Math.round(h.x)-(h.dir>0?7:8),Math.round(yy)-5); }
  // the giant's hands: carrying him up, bringing the fuselage, and at the last, waving
  qfHands(F,oy);
  // words
  if(F>=440&&F<600){ const i=Math.min(QF_ORDER.length-1,Math.floor((F-430-30)/24)); if(F>=460){ const nm=SHIP_PARTS[QF_ORDER[Math.max(0,i)]].name; const w=textW(nm)+8; ctx.fillStyle='rgba(4,8,18,0.75)'; ctx.fillRect((VW-w)>>1,176,w,11); pxc(nm,179,'#ffc060'); } }
  if(F>=600&&F<700){ const s='THE KESTREL IS WHOLE AGAIN', w=textW(s)+8; ctx.fillStyle='rgba(4,8,18,0.75)'; ctx.fillRect((VW-w)>>1,176,w,11); pxc(s,179,'#8affff'); }
  if(F>=760&&F<900){ const a=Math.min(1,(F-760)/14)*Math.min(1,(900-F)/16); ctx.globalAlpha=a; qBig('THANK YOU',70,'#ffe08a'); ctx.globalAlpha=1; }
  // into space
  if(F>=1280&&F<1600){ ctx.fillStyle=`rgba(0,0,0,${qSpan(F,1280,1320).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
  if(F>=1320&&F<1600) drawHomeCockpit(F);
  if(F>=1580){ const a=qSpan(F,1580,1610); ctx.fillStyle=`rgba(2,3,10,${a.toFixed(2)})`; ctx.fillRect(0,0,VW,VH);
    if(a>=1){ for(let k=0;k<120;k++){ const x=(k*97+31)%320, y=(k*61+13)%200; ctx.fillStyle=hash2(k,4)>0.8?'#ffffff':hash2(k,5)>0.5?'#8899cc':'#4a5478'; ctx.fillRect(x,y,1,1); }
      const k=(F-1640)/240, x=Math.round(40+k*260), y=Math.round(150-k*110); for(let j=1;j<20;j++){ ctx.fillStyle=j<4?'#ffe08a':'rgba(240,132,42,0.5)'; ctx.fillRect(x-j*2,y+j,1,1); }
      ctx.fillStyle='#ffffff'; ctx.fillRect(x,y,2,1); ctx.fillStyle='#8affff'; ctx.fillRect(x+1,y-1,1,1); }
    drawReturnCard(F); }
  if(F<40){ ctx.fillStyle=`rgba(0,0,0,${(1-F/40).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
}
// ── The last card, the old way: thick white letters over space. Space goes to black; then the letters go too.
// Then, on its own, THE END.
const QF_END=2120, QF_C=620;                 // QF_C: how much later the card comes than it used to
function thickText(text,y,sc,col){                                    // big pixel letters, a pixel heavier than the font
  const w=textW(text)*sc+1, x0=Math.round((VW-w)/2);
  ctx.save(); ctx.scale(sc,sc); for(const [dx,dy] of [[0,0],[1/sc,0],[0,1/sc],[1/sc,1/sc]]) px(text,x0/sc+dx,y/sc+dy,col); ctx.restore();
}
function drawReturnCard(F){
  F-=QF_C; if(F<1060) return;
  const sc=Math.min(4,Math.floor(300/Math.max(textW('THE SPACEMAN'),textW('WILL RETURN'))));
  const black=qSpan(F,1200,1260);
  if(black>0){ ctx.fillStyle=`rgba(0,0,0,${black.toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
  const a=qSpan(F,1060,1090)*(1-qSpan(F,1300,1360));
  if(a>0){ ctx.globalAlpha=a; thickText('THE SPACEMAN',100-6*sc-3,sc,'#ffffff'); thickText('WILL RETURN',100+3,sc,'#ffffff'); ctx.globalAlpha=1; }
  if(F>=1400){ ctx.globalAlpha=qSpan(F,1400,1440); thickText('THE END',100-3*2,2,'#ffffff'); ctx.globalAlpha=1; }
}
// ── Going home: the cockpit again, the way the story began. COURSE HOME on the screen, all the lamps green,
// the planet sinking away under the window; and his hand reaches out and rests on the photo of his dog.
function drawHomeCockpit(F){
  const k=(F-1320)/260;
  drawCockpit(40,k);
  // his glove: from the bottom right, up to the photo, resting there, then away
  const reach=qEase(qSpan(k,0.3,0.48))*(1-qEase(qSpan(k,0.82,0.97)));
  if(reach>0){ const gx=Math.round(330+(236-330)*reach), gy=Math.round(220+(108-220)*reach);
    ctx.fillStyle='#2a3244'; ctx.fillRect(gx+4,gy+8,60,12);                                   // his arm
    ctx.fillStyle='#b8c2d4'; ctx.fillRect(gx+5,gy+9,58,9); ctx.fillStyle='#eef2f8'; ctx.fillRect(gx+5,gy+9,58,3);
    ctx.fillStyle='#b0481a'; ctx.fillRect(gx+10,gy+8,4,12); ctx.fillStyle='#f0842a'; ctx.fillRect(gx+11,gy+9,2,9);   // the cuff
    ctx.fillStyle='#2a3244'; ctx.fillRect(gx-7,gy+1,13,14);                                    // the glove, fingers spread on the photo
    for(let f=0;f<4;f++){ ctx.fillRect(gx-12,gy+1+f*3+(f>1?1:0),6,3); }
    ctx.fillStyle='#eef2f8'; ctx.fillRect(gx-6,gy+2,11,12); for(let f=0;f<4;f++) ctx.fillRect(gx-11,gy+2+f*3+(f>1?1:0),6,2);
    ctx.fillStyle='#b8c2d4'; ctx.fillRect(gx-6,gy+11,11,3); ctx.fillRect(gx-1,gy+15,6,2); }
  if(F<1340){ ctx.fillStyle=`rgba(0,0,0,${(1-(F-1320)/20).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
  if(F>1560){ ctx.fillStyle=`rgba(0,0,0,${Math.min(1,(F-1560)/20).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
}
// where the fuselage is: on the giant's palm, then set down on the ledge
function qfHull(F){
  if(F<250) return null;
  if(F<350){ const hy=qfHandY(F,250,340); return {x:QF.sx, y:hy-48}; }
  return {x:QF.sx, y:QF.sy};
}
const qfHandY=(F,a,b)=>260-(260-QF.ledge)*qEase(qSpan(F,a,b));
function qfHands(F,oy){
  // first trip: him, standing on the palm
  if(F<260){ const up=F<120?qfHandY(F,20,110):F<200?QF.ledge:QF.ledge+(F-200)*2.2, hx=150;
    ctx.save(); ctx.beginPath(); ctx.rect(0,0,VW,201+oy); ctx.clip(); drawHand(hx,Math.round(up)+oy,0.85,false); ctx.restore();
    if(F<120){ ctx.drawImage(HERO['idleR'],hx-5-7,Math.round(up)+oy-22-5); } }
  // second trip: the fuselage, her throne, given back
  if(F>=250&&F<420){ const up=F<350?qfHandY(F,250,340):QF.ledge+(F-350)*2.2, hx=QF.sx+64;
    ctx.save(); ctx.beginPath(); ctx.rect(0,0,VW,201+oy); ctx.clip(); drawHand(hx,Math.round(up)+oy,0.85,false); ctx.restore(); }
  // the farewell: an open hand raised beside its face, waving as he goes
  if(F>=700&&F<1300){ const up=260-(260-108)*qEase(qSpan(F,700,770)), wave=F>=770?Math.round(Math.sin((F-770)*0.08)*6):0;
    ctx.save(); ctx.beginPath(); ctx.rect(0,0,VW,201+oy); ctx.clip(); drawHand(262+wave,Math.round(up)+oy,1,false); ctx.restore(); }
}
function qfFlame(hx,hy,F){                         // the thruster lights: it points back, to the left
  const n=F<1120?8:14+((frame>>1)&3)*3, y=hy+27;
  for(let i=0;i<n;i++){ const w=Math.max(1,4-Math.floor(i/3)); ctx.fillStyle=i<2?'#ffffff':i<5?'#ffe08a':'#f0842a'; ctx.fillRect(hx+22-i,y-(w>>1),1,w); }
  if(F>=1120) for(let j=0;j<6;j++){ const t=(frame*2+j*9)%40; ctx.fillStyle=`rgba(220,220,230,${(0.5-t/80).toFixed(2)})`; ctx.fillRect(hx+12-t*0.6+Math.sin(j)*3,y+t*0.5,3,3); }
}
let QF_LEDGE=null;
function qfLedge(oy){
  if(!QF_LEDGE){ const p=new Pix(200,70), N=noise2(55,200);
    for(let x=0;x<200;x++){ const top=x<186?0:Math.round((x-186)*0.9), bot=70;
      for(let y=top;y<bot;y++){ const d=y-top, e=x>=184&&(x-184)*0.9>=y-1;
        let c=ramp(MT_ROCK,0.55-y/90+(N(x/7,y/5)-0.5)*0.4,x,y);
        if(d<3) c=MT_SNOW[4-(d>>1)]; else if(d<6&&N(x/4,1)<0.6) c=MT_SNOW[2];
        if(x>=184&&e) c=MT_ROCK[1];
        p.wset(x,y,c); } }
    QF_LEDGE=p.done(); }
  ctx.drawImage(QF_LEDGE,-4,QF.ledge+oy);
}
