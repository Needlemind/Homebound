// ── Water: the surface line, the dark below it, and the light on it ──
// A level has water if LEVEL.water is set (the surface's height). LEVEL.waterX=[left,right] limits it to a span;
// LEVEL.lights (neon signs and lamps) are reflected in it; LEVEL.waterBubbles sends bubbles up from the depths.
// Wading and swimming at the surface are in player.js (inLevelWater).
function waterSpan(cx){ const X=LEVEL.waterX; return X?[Math.max(0,X[0]-cx),Math.min(VW,X[1]-cx)]:[0,VW]; }
function drawWaterBack(cx,cy){
  const wy=LEVEL.water-cy; if(wy>=VH) return;
  const [x0,x1]=waterSpan(cx); if(x1<=x0) return;
  ctx.fillStyle='#03060c'; ctx.fillRect(x0,wy,x1-x0,VH-wy);
}
// drawn after the darkness: the surface catches neon, so it should read even in shadow
function drawWaterFront(cx,cy){
  const wy=LEVEL.water-cy; if(wy>=VH) return;
  const [x0,x1]=waterSpan(cx); if(x1<=x0) return;
  ctx.save(); ctx.beginPath(); ctx.rect(x0,0,x1-x0,VH); ctx.clip();
  ctx.fillStyle='rgba(6,20,34,0.6)'; ctx.fillRect(0,wy+1,VW,VH-wy);
  for(const Lt of LEVEL.lights){ const sx=Lt.x-cx; if(sx<-40||sx>VW+40) continue;
    const [r,g,b]=Lt.col, near=Math.max(0,1-Math.abs(LEVEL.water-Lt.y)/260);
    for(let y=1;y<VH-wy;y++){ if(((y+(frame>>3))%3)===0) continue;
      const f=(1-y/36)*near; if(f<=0) break;
      const w=Math.round(6+f*10), ox=Math.round(Math.sin(y*0.9+frame*0.07)*2.5);
      ctx.fillStyle=`rgba(${r},${g},${b},${(f*0.55).toFixed(2)})`; ctx.fillRect(Math.round(sx-w/2+ox),wy+y,w,1); } }
  for(let x=0;x<VW;x++){ const s=Math.sin((x+cx)*0.15+frame*0.05)+Math.sin((x+cx)*0.07-frame*0.03);
    ctx.fillStyle=s>1.2?'#7a9ac8':s>0.2?'#3a5478':'#1e2e48'; ctx.fillRect(x,wy+(s>1.4?-1:0),1,1); }
  if(LEVEL.waterBubbles) for(let k=0;k<10;k++){ const bx=LEVEL.waterX[0]+20+((k*53)%180)-cx, by=wy+VH-((frame*0.4+k*37)%(VH));   // bubbles rising from the deep
    if(by>wy+2){ ctx.fillStyle=k&1?'#8adfff':'#4a8ab8'; ctx.fillRect(Math.round(bx+Math.sin(frame*0.05+k)*2),Math.round(by),1,1); } }
  ctx.restore();
}
