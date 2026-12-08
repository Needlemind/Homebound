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
// ── The end of the jungle: the first building of the city, at the water's edge, with a doorway ──
// painted onto the terrain so it sits in the world; the part waits just in front of its door.
const CITY_EDGE={x0:2290, x1:2400, floor:400, door:{x:2354, w:18, h:28}};
function paintCityEdge(cv){
  const g=cv.getContext('2d'), E=CITY_EDGE, R=rng(4242);
  const r=(x,y,w,h,c)=>{ g.fillStyle=c; g.fillRect(x,y,w,h); };
  const top=x=>Math.round(236+Math.abs(Math.sin(x*0.09))*18+(x>2370?-14:0)+(x<2310?20:0));   // broken off unevenly
  for(let x=E.x0;x<E.x1;x++){ const t=top(x);
    for(let y=t;y<E.floor;y++){ const n=hash2(x>>1,y>>1);
      let c=n<0.3?'#262c3a':n<0.8?'#2e3546':'#363e52'; if(y<t+2) c='#151a26'; if(x===E.x0) c='#151a26';
      if(y>E.floor-40&&n<0.5) c='#24302e';                                                        // tide stain
      if(y%22<2&&y>t+4) c='#1c2230';                                                              // floor lines
      r(x,y,1,1,c); } }
  // windows: dark, some with the glass gone
  for(let wy=top(E.x0+40)+14;wy<E.floor-46;wy+=22) for(let wx=E.x0+8;wx<E.x1-10;wx+=16){ if(wy<top(wx)+6) continue;
    r(wx,wy,9,12,'#0a0d16'); r(wx,wy,9,1,'#1a2030'); if(hash2(wx,wy)<0.35){ r(wx+2,wy+3,2,6,'#202838'); } }
  // the doorway: a concrete frame, an awning, the glass door long gone
  const D=E.door, dy=E.floor-D.h;
  r(D.x-3,dy-3,D.w+6,D.h+3,'#4a5468'); r(D.x-2,dy-2,D.w+4,D.h+2,'#3a4458'); r(D.x,dy,D.w,D.h,'#04060c');
  r(D.x-6,dy-8,D.w+12,4,'#5a6478'); r(D.x-6,dy-5,D.w+12,1,'#1a2030');
  for(let k=0;k<D.w;k+=3) r(D.x+k,dy+2,1,D.h-2,'#0a0e18');
  // vines from the jungle, already climbing it
  for(let v=0;v<7;v++){ let x=E.x0+4+Math.floor(R()*100), y=top(x)+2; const len=20+Math.floor(R()*70);
    for(let i=0;i<len;i++){ x+=Math.round(Math.sin(i*0.3+v)*0.6); r(x,y+i,1,1,i%5===0?'#3a8a3a':'#1e5a28'); if(i%6===2) r(x+1,y+i,2,1,'#2a7a34'); } }
  for(let x=E.x0;x<E.x1;x+=2) if(hash2(x,9)<0.5) r(x,E.floor-2-Math.floor(hash2(x,3)*5),2,2+Math.floor(hash2(x,3)*5),'#2a6a30');   // weeds at its foot
}
// the storm breaks as he takes the part: the sky closes, the rain comes, thunder
function drawJungleStorm(t){
  const k=Math.min(1,t/60);
  ctx.fillStyle=`rgba(6,10,24,${(0.38*k).toFixed(3)})`; ctx.fillRect(0,0,VW,VH);
  const n=Math.round(150*k);
  for(let i=0;i<n;i++){ const sp=4+(i%3), x=((i*89+frame*1.6*sp*0.3)%350)-15, y=((i*61+frame*sp*1.3)%230)-15;
    ctx.fillStyle=i%4?'#3a4a70':'#5a6a90'; ctx.fillRect(Math.round(x),Math.round(y),1,3+(i%3)); }
  if(t>=46&&t<58){ ctx.fillStyle=`rgba(220,230,255,${((58-t)/12*0.55).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
  if(t===46) SND.sfx('crash',0.3); if(t===62) SND.sfx('rumble',0.7);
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
