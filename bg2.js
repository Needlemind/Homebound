// ═══ Drowned city backdrop: overcast night, dead towers, rare neon, black water ═══
function buildCitySky(){
  const p=new Pix(320,200);
  const SKY=['#020206','#04040e','#070818','#0a0c22','#0e122c','#141a38','#1a2244'];
  const N=noise2(19,40);
  for(let y=0;y<200;y++) for(let x=0;x<320;x++){
    let c=ramp(SKY,y/170,x,y);
    const n=N(x/22,y/7)*0.7+N(x/7,y/3)*0.3;               // low cloud bands lit from below
    const band=Math.exp(-((y-70-Math.sin(x/50)*8)**2)/500);
    if((n-0.5)*2.4*band>bay(x,y)) c=y>80?'#1c1a34':'#14142a';
    p.set(x,y,c);
  }
  return p.done();
}

// one skyline strip: tower silhouettes with sparse dead windows, a few neon flecks, water + reflections
function buildSkyline(W,seed,horizon,minH,maxH,body,rim,winP,neonN,mist){
  const p=new Pix(W,200), r=rng(seed), M=new Uint8Array(W*200);
  const cols=[];
  let x=0;
  while(x<W){ const w=10+Math.floor(r()*26), h=minH+Math.floor(r()*(maxH-minH)), lean=r()<0.25?(r()-0.5)*0.5:0, spire=r()<0.3;
    cols.push({x,w,h,lean,spire}); x+=w+Math.floor(r()*8)-2; }
  for(const b of cols){
    for(let y=horizon-b.h;y<horizon;y++){ const off=Math.round(b.lean*(horizon-y)); const k=horizon-y;
      const inset=k>b.h-3?2:0;
      for(let i=inset;i<b.w-inset;i++){ const xx=((b.x+i+off)%W+W)%W; M[y*W+xx]=1; } }
    if(b.spire) for(let y=horizon-b.h-12;y<horizon-b.h;y++){ const xx=((b.x+(b.w>>1)+Math.round(b.lean*b.h))%W+W)%W; M[y*W+xx]=1; }
  }
  for(let y=0;y<horizon;y++) for(let x=0;x<W;x++){ const i=y*W+x; if(!M[i]) continue;
    let c=ramp(body,0.7-(y/horizon)*0.5,x,y);
    if(x>0&&!M[i-1]) c=rim;
    if(y>0&&!M[i-W]) c=rim;
    if((x%5===2)&&(y%6===3)&&hash2(x*seed,y)<winP) c=hash2(y,x*seed)<0.5?'#3a3020':'#18303a';
    p.set(x,y,c); }
  // neon flecks: tiny signs with a dithered halo
  const NEON=[[255,74,176],[58,240,255],[255,176,64],[176,106,255]];
  const flecks=[];
  for(let k=0;k<neonN;k++){
    let tries=0, nx, ny; do{ nx=Math.floor(r()*W); ny=Math.floor(horizon-minH*0.4-r()*(maxH-minH)*0.7); tries++; } while(!M[ny*W+nx]&&tries<40);
    const col=NEON[Math.floor(r()*NEON.length)], w=3+Math.floor(r()*4);
    flecks.push([nx,ny,col,w]);
    for(let dy=-5;dy<=5;dy++) for(let dx=-6;dx<=w+6;dx++){ const d=Math.hypot(Math.max(0,Math.abs(dx-w/2)-w/2),dy)/6;
      if(d<1&&(1-d)*0.45>bay(nx+dx,ny+dy)) p.wset(nx+dx,ny+dy,`rgb(${col[0]*0.35|0},${col[1]*0.35|0},${col[2]*0.35|0})`); }
    for(let dx=0;dx<w;dx++) p.wset(nx+dx,ny,`rgb(${col[0]},${col[1]},${col[2]})`);
  }
  // mist at the waterline
  for(let y=horizon-mist;y<horizon;y++) for(let x=0;x<W;x++){ const t=(y-(horizon-mist))/mist;
    if(t*0.5>bay(x,y)) p.set(x,y,(x+y)&1?'#141a30':'#10152a'); }
  // black water with long neon reflections
  for(let y=horizon;y<200;y++) for(let x=0;x<W;x++){
    let c=(y===horizon)?'#202a48':ramp(['#020308','#04060e','#070a16'],0.9-(y-horizon)/40,x,y);
    const sy=horizon-1-(y-horizon), wob=Math.round(Math.sin(y*1.3)*1);
    if(sy>0&&M[sy*W+((x+wob)%W+W)%W]&&((y&1)||y-horizon<4)) c='#070912';
    p.set(x,y,c); }
  for(const [nx,ny,col,w] of flecks) for(let y=horizon+1;y<Math.min(200,horizon+(horizon-ny)*1.3);y++){
    if(((y*7+nx)%3)===0) continue; const f=1-(y-horizon)/((horizon-ny)*1.3);
    if(f*0.9>bay(nx,y)) for(let dx=0;dx<w;dx++){ const xx=nx+dx+Math.round(Math.sin(y*0.9)*1.5); p.wset(xx,y,`rgb(${col[0]*f*0.7|0},${col[1]*f*0.7|0},${col[2]*f*0.7|0})`); } }
  return p.done();
}

function buildCityBackground(){
  return {
    sky: buildCitySky(),
    layers: [
      {img:buildSkyline(640,31,150,30,80,['#0a0d1c','#0e1226','#121830'],'#222c4a',0.05,3,10), f:0.08},
      {img:buildSkyline(560,47,160,40,105,['#05060e','#080a16','#0b0e1e'],'#1a2038',0.025,3,6), f:0.2},
      {img:buildSkyline(480,63,172,60,140,['#020308','#04050c','#060810'],'#10142a',0.0,1,0), f:0.38},
    ],
  };
}

// light rain, drawn in screen space before the darkness so shadows swallow it
function drawRain(ctx){
  ctx.fillStyle='#2a3656';
  for(let k=0;k<70;k++){
    const sp=3+(k%3), x=((k*97+frame*1.2*sp*0.4)%340)-10, y=((k*53+frame*sp)%220)-10;
    ctx.fillRect(Math.round(x),Math.round(y),1,2+(k%3));
  }
}
