// ── Lighting: darkness with holes cut in it ──
// LIGHT_SCRATCH is a screen-sized layer to paint darkness into and cut light out of (destination-out), then
// lay over the scene. LAMP is the soft round glow around his helmet; torchBeam() is the cone of his head torch.
const LIGHT_SCRATCH=document.createElement('canvas'); LIGHT_SCRATCH.width=VW; LIGHT_SCRATCH.height=VH;
const LAMP=(()=>{ const R=38, cv=document.createElement('canvas'); cv.width=cv.height=R*2; const g=cv.getContext('2d');
  for(let y=0;y<R*2;y++) for(let x=0;x<R*2;x++){ const d=Math.hypot(x-R+0.5,y-R+0.5)/R;
    if(d<1){ const a=d<0.45?0.6:(1-d)/0.55*0.6; if(a*1.4>BAYER[(y&3)*4+(x&3)]){ g.fillStyle=`rgba(0,0,0,${Math.max(0.25,a).toFixed(2)})`; g.fillRect(x,y,1,1); } } }
  return cv; })();
// ── Head torch: a cone from the helmet, raycast against walls so it never shines through them ──
const TORCH_LEN=122, TORCH_HALF=0.5, TORCH_RAYS=50;
let torchA=0;
function torchBeam(cx,cy){
  const M=LEVEL.mask, W=LEVEL.w, H=LEVEL.h;
  // tilt with the jump: up when rising, down when falling or wading
  const want=Math.max(-0.45,Math.min(0.5,P.vy*0.06))+(P.grnd?0.22:0.08);
  torchA+=(want-torchA)*0.15;
  const ox=P.x+5+P.dir*4, oy=P.y+5, sx=ox-cx, sy=oy-cy;
  const path=new Path2D(); path.moveTo(sx,sy);
  for(let i=0;i<=TORCH_RAYS;i++){
    const a=torchA+(-TORCH_HALF+i/TORCH_RAYS*TORCH_HALF*2), dx=Math.cos(a)*P.dir, dy=Math.sin(a);
    let d=TORCH_LEN;
    for(let t=4;t<TORCH_LEN;t+=2){ const x=Math.round(ox+dx*t), y=Math.round(oy+dy*t);
      if(x<0||y<0||x>=W||y>=H){ break; }
      if(M[y*W+x]===1){ d=t+3; break; } }                     // light the face it hits, not beyond
    path.lineTo(sx+dx*d, sy+dy*d);
  }
  path.closePath();
  // hard-banded falloff: stepped like an old palette, not a smooth airbrush
  const cut=LIGHT_SCRATCH.getContext('2d').createRadialGradient(sx,sy,0,sx,sy,TORCH_LEN);
  cut.addColorStop(0,'rgba(0,0,0,0.85)'); cut.addColorStop(0.5,'rgba(0,0,0,0.85)');
  cut.addColorStop(0.5,'rgba(0,0,0,0.6)'); cut.addColorStop(0.78,'rgba(0,0,0,0.6)');
  cut.addColorStop(0.78,'rgba(0,0,0,0.32)'); cut.addColorStop(1,'rgba(0,0,0,0)');
  const tint=ctx.createRadialGradient(sx,sy,0,sx,sy,TORCH_LEN);
  tint.addColorStop(0,'rgba(255,226,160,0.11)'); tint.addColorStop(0.5,'rgba(255,226,160,0.11)');
  tint.addColorStop(0.5,'rgba(255,226,160,0.06)'); tint.addColorStop(0.78,'rgba(255,226,160,0.06)');
  tint.addColorStop(0.78,'rgba(255,226,160,0.025)'); tint.addColorStop(1,'rgba(255,226,160,0)');
  return {path,cut,tint};
}
