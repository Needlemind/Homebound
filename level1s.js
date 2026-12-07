// ═══ Level 1: first encounters ═══
// A jelly drifts after him through the jungle, silent and curious. The first time he falls too far, it swoops
// down and catches him: from then on it rides with him, and it's his parachute.
// And in the cave under the cliff, something odd: pink tendrils that pulse in the dark, and pull back
// underground as he comes near. The Bloom. He'll meet it again.

function makeJungle(L){
  return { jx:L.spawn.x-30, jy:L.spawn.y-70, att:false, swoop:0, said:false,
           bloom:{x:790, g:440, r:0, seen:false, gone:false}, watch:makeWatcher() };
}
// the jelly: a soft, curious follower until it catches him
function updateJungle(J){
  if(!J.att){
    const fall=P.vy>0&&!P.grnd&&P.y-P.apexY>CHUTE_FALL;
    if(fall&&!J.swoop){ J.swoop=1; SND.sfx('chute',1.3); }
    if(J.swoop){ J.swoop++;
      const tx=P.x+5, ty=P.y-26; J.jx+=(tx-J.jx)*0.35; J.jy+=(ty-J.jy)*0.35;
      if(P.grnd) J.swoop=0;                                                  // landed first: it hangs back again
      else if(J.swoop>8||Math.hypot(tx-J.jx,ty-J.jy)<6){ J.att=true; P.chute=true; P.chuteT=0; SND.sfx('chute');
        showToast('~A JELLY CATCHES YOU... AND STAYS WITH YOU',220); } }
    else {                                                                    // drift after him, a little behind and above
      const tx=P.x+5-P.dir*34+Math.sin(frame*0.013)*14, ty=P.y-52+Math.sin(frame*0.021)*8;
      J.jx+=(tx-J.jx)*0.025; J.jy+=(ty-J.jy)*0.03; }
  }
  if(frame===300) showToast(`COLLECT ${CUR.need} SCRAP TO REPAIR THE ${SHIP_PARTS[CUR.part].name}`,240);   // after the controls: the goal
  updateWatcher(J.watch);
  // the Bloom, glimpsed: it waits in the dark of the cave until he's close, then pulls back underground
  const B=J.bloom;
  if(!B.gone){ const d=Math.abs(P.x+5-B.x);
    if(!B.seen&&d<200&&P.y>370) B.seen=true;
    if(B.seen&&d<96&&B.r===0){ B.r=0.001; SND.sfx('drop',0.5); }
    if(B.r>0){ B.r=Math.min(1,B.r+0.022); if(B.r>=1) B.gone=true; } }
}
// he reached the part without ever needing it: at the end it comes to him anyway, drifts down, and folds
// itself onto his back. From here on it's his parachute.
const JELLY_LATE_END=200;
function jungleWin(J,t){
  if(J.att&&!J.late) return;
  if(!J.late) J.late={x0:J.jx, y0:J.jy};
  const L=J.late, tx=P.x+5, ty=P.y-22;
  if(t<70){ const k=t/70, e=k*k*(3-2*k); J.jx=L.x0+(tx-L.x0)*e+Math.sin(t*0.09)*6*(1-e); J.jy=L.y0+(ty-L.y0)*e; }
  if(t===70){ J.att=true; P.fold=14; P.foldX=P.x; P.foldY=P.y; SND.sfx('chute',1.2); burst(P.x+5,P.y+4,'#7affe8',10); }
  if(t>70&&t%3===0&&P.fold>0) P.fold--;
  if(t===96) SND.sfx('orb',1.4);
}
function drawJellyCaption(t){
  if(t<40||t>JELLY_LATE_END-8) return;
  const a=Math.min(1,(t-40)/20,(JELLY_LATE_END-8-t)/16), s='THE JELLY SETTLES ON YOUR BACK. IT IS COMING TOO', w=textW(s)+8;
  ctx.globalAlpha=a; ctx.fillStyle='rgba(4,8,18,0.8)'; ctx.fillRect((VW-w)>>1,170,w,11); pxc(s,173,'#ffd8a8'); ctx.globalAlpha=1;
}
function drawJungleWorld(J){
  // the jelly, until it becomes his parachute
  if(!J.att){ const x=Math.round(J.jx), y=Math.round(J.jy+Math.sin(frame*0.08)*1.5);
    drawCanopy(x,y,22,9,5,null); }
  drawWatcher(J.watch);
  // the Bloom in the cave: a knot of stems and feeling tendrils, sinking into the ground
  const B=J.bloom; if(B.gone||B.x<camX-30||B.x>camX+VW+30) return;
  const sink=Math.round(Math.pow(B.r,1.6)*40), x=B.x, g=B.g, fade=1-B.r;
  // its glow, pink in the dark of the cave
  for(let r=26;r>4;r-=4){ ctx.fillStyle=`rgba(232,80,122,${(0.05*fade).toFixed(3)})`; ctx.beginPath(); ctx.arc(x,g-14+sink*0.5,r,0,Math.PI*2); ctx.fill(); }
  ctx.save(); ctx.beginPath(); ctx.rect(x-40,g-80,80,80); ctx.clip();
  for(let k=0;k<9;k++){ const sx=x-12+k*3, h=8+((k*5)%9)+Math.round(Math.sin(k*0.9+frame*0.05)*2);
    for(let y=0;y<h;y+=3) coralStem(sx+Math.round(Math.sin(y*0.3+k)),g-3-y+sink,k%3?2:3,0.8); }
  for(let j=0;j<9;j++){ const a=-2.8+j*0.35+Math.sin(frame*0.06+j)*0.3, len=Math.max(0,Math.round((14+(j%3)*7)*(1-B.r*1.3)));
    for(let k=1;k<=len;k++) rect(Math.round(x+Math.cos(a)*k),Math.round(g-16+sink+Math.sin(a)*k+Math.sin(k*0.6+frame*0.1)*1.4),1,1,k===len?'#ffd0e0':k<5?'#e8507a':'#ff8aa8'); }
  for(let k=0;k<4;k++) if(((frame>>3)+k)&1) rect(x-9+k*6,g-12-k%2*5+sink,2,2,'#7affe8');
  ctx.restore();
  // the soil it leaves disturbed, and a last glow
  if(B.r>0){ const a=Math.max(0,0.6-B.r*0.5); ctx.fillStyle=`rgba(232,80,122,${a.toFixed(2)})`; ctx.fillRect(x-8,g-1,16,1); }
}
