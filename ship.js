// The Kestrel: seven recoverable parts, blueprint schematic, in-world pickup.
const SHIP_W = 170, SHIP_H = 64;
const inEll=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
const inTri=(x,y,a,b,c)=>{ const s=(p,q,r)=>(p[0]-r[0])*(q[1]-r[1])-(q[0]-r[0])*(p[1]-r[1]);
  const d1=s([x,y],a,b), d2=s([x,y],b,c), d3=s([x,y],c,a); return !((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0)); };
const nearSeg=(x,y,x0,y0,x1,y1,w)=>{ const dx=x1-x0, dy=y1-y0, t=Math.max(0,Math.min(1,((x-x0)*dx+(y-y0)*dy)/(dx*dx+dy*dy)));
  return Math.hypot(x-(x0+dx*t),y-(y0+dy*t))<=w; };

const METAL=['#2a3244','#4a5468','#7a86a0','#b8c2d4','#eef2f8'];
const ORANGE=['#5e2a10','#b0481a','#f0842a','#ffc060'];
const GLASS=['#0a1a30','#143656','#2a6a94','#6ac4e8'];
const CYAN=['#0a3a4a','#1a8aa0','#4ae0f0','#c8ffff'];

// Retro-futurist runabout: teardrop hull, glass bubble cockpit, swept fin.
const hullH=x=> x<50||x>142 ? -1 : x>=100 ? 19*Math.sqrt(Math.max(0,1-((x-100)/42)**2)) : 19-8*Math.pow((100-x)/50,1.4);
const hullMask=(x,y)=>{ const h=hullH(x);
  if(h>=0){ const dy=y-36; if(dy<0?-dy<=h:dy<=h*0.8) return true; }
  if(y>=19&&y<=21&&x>=95&&x<=129) return true;                 // dome rim
  return inTri(x,y,[54,44],[72,46],[48,57]);                   // lower fin
};
const DOME=(x,y)=>inEll(x,y,112,20,17,15)&&y<=20;

const SHIP_PARTS = [
  { name:'THRUSTER',      m:(x,y)=>x>=31&&x<=51&&Math.abs(y-36)<=5+(51-x)*0.3,
    col:(x,y,v)=>(x>=45&&x<=47)?ramp(ORANGE,0.95-v,x,y):x<34?ramp(METAL,0.35-v*0.3,x,y):ramp(METAL,0.95-v*0.85,x,y) },
  { name:'FUEL CELL',     m:(x,y)=>inEll(x,y,90,54,15,4.5),
    col:(x,y,v)=>(((x-75)>>2)&1)&&x>79&&x<102?ramp(ORANGE,0.95-v*0.8,x,y):ramp(METAL,0.95-v,x,y) },
  { name:'LANDING STRUT', m:(x,y)=>nearSeg(x,y,74,49,66,59,1.2)||nearSeg(x,y,120,48,128,59,1.2)||inEll(x,y,65,61,2.6,2.6)||inEll(x,y,129,61,2.6,2.6),
    col:(x,y,v)=>y>=58?ramp(ORANGE,0.8-v*0.4,x,y):ramp(METAL,0.85-v*0.5,x,y) },
  { name:'HULL PLATE',    m:(x,y)=>inTri(x,y,[52,30],[78,27],[53,6])||(y>=5&&y<=7&&x>=49&&x<=57),
    col:(x,y,v)=>(y>=14&&y<=16)?ramp(ORANGE,0.9,x,y):ramp(METAL,1-v*0.65-(x>68?0.15:0),x,y) },
  { name:'COMMS ARRAY',   m:(x,y)=>(x>=84&&x<=85&&y>=8&&y<=19)||inEll(x,y,84.5,6,2.4,2.4)||(y===13&&x>=81&&x<=88),
    col:(x,y,v)=>y<=8?(inEll(x,y,84,5,1,1)?'#ffd0d0':'#e83a3a'):ramp(METAL,0.85-v*0.4,x,y) },
  { name:'COCKPIT DOME',  m:DOME,
    col:(x,y,v)=>{ const dx=x-112, dy=y-20, d=Math.hypot(dx/17,dy/15);
      if(d>0.7&&d<0.85&&dx<-2&&dy<-4) return '#f4fcff';
      if(d>0.52&&d<0.64&&dx<-4&&dy<-2) return '#a8e4f6';
      if(x===121&&y===10) return '#ffffff';
      if(d>0.88&&dx>2) return GLASS[3];
      return ramp(GLASS,0.7-v*0.75,x,y); } },
  { name:'REACTOR CORE',  m:(x,y)=>inEll(x,y,92,36,6,6),
    col:(x,y,v)=>{ const d=Math.hypot(x-92,y-36); return d>4.6?ramp(METAL,0.9-v*0.6,x,y):ramp(CYAN,1-d/4.6+0.1,x,y); } },
];

function buildShipArt(){
  const mk=()=>new Pix(SHIP_W,SHIP_H);
  const hull=mk();
  for(let y=0;y<SHIP_H;y++) for(let x=0;x<SHIP_W;x++){
    if(hullMask(x,y)){
      const edge=!hullMask(x-1,y)||!hullMask(x+1,y)||!hullMask(x,y-1)||!hullMask(x,y+1);
      hull.set(x,y, edge?'#4ab0e0':(y===36||y===37)?'#1e4a70':(x%12===0||(x+y)%40===0)?'#163a5c':'#0c2240');
    }
  }
  for(const P of SHIP_PARTS){
    const fnd=mk(), mis=mk();
    let x0=SHIP_W,x1=0,y0=SHIP_H,y1=0;
    for(let y=0;y<SHIP_H;y++) for(let x=0;x<SHIP_W;x++) if(P.m(x,y)){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
    for(let y=y0-1;y<=y1+1;y++) for(let x=x0-1;x<=x1+1;x++){
      const ins=P.m(x,y), edge=ins&&(!P.m(x-1,y)||!P.m(x+1,y)||!P.m(x,y-1)||!P.m(x,y+1));
      const out=!ins&&(P.m(x-1,y)||P.m(x+1,y)||P.m(x,y-1)||P.m(x,y+1));
      if(ins){ fnd.set(x,y,P.col(x,y,(y-y0)/Math.max(1,y1-y0))); if(edge&&((x+y)&1)) mis.set(x,y,'#3a8ab8'); }
      if(out) fnd.set(x,y,'#07060c');
    }
    P.found=fnd.done(); P.missing=mis.done(); P.box=[x0-1,y0-1,x1-x0+3,y1-y0+3];
    // world sprite: the part on its own, cropped
    const ws=document.createElement('canvas'); ws.width=P.box[2]; ws.height=P.box[3];
    ws.getContext('2d').drawImage(P.found,-P.box[0],-P.box[1]); P.sprite=ws;
    // broken variant: dimmed, with a glowing fracture across it
    const bs=document.createElement('canvas'); bs.width=ws.width; bs.height=ws.height;
    const bg=bs.getContext('2d'); bg.drawImage(ws,0,0);
    bg.globalCompositeOperation='source-atop'; bg.fillStyle='rgba(8,4,16,0.5)'; bg.fillRect(0,0,bs.width,bs.height);
    let cy=Math.floor(bs.height*0.35);
    for(let cx=1;cx<bs.width-1;cx++){
      if(hash2(cx,P.box[0])<0.45) cy+=hash2(cx,7)<0.5?-1:1;
      cy=Math.max(1,Math.min(bs.height-2,cy));
      bg.fillStyle='#07060c'; bg.fillRect(cx,cy,1,1);
      if(hash2(cx,cy)<0.5){ bg.fillStyle='#ff7a20'; bg.fillRect(cx,cy+1,1,1); }
    }
    bg.globalCompositeOperation='source-over'; P.broken=bs;
  }
  return hull.done();
}
const SHIP_HULL = buildShipArt();          // the blueprint version: only for the parts screen
// The real thing: the fuselage in polished chrome, the way the rest of the ship is drawn. Used whenever the Kestrel is
// seen in the world (the opening, the rebuild on the summit, the flight home).
function buildShipBody(){
  const p=new Pix(SHIP_W,SHIP_H);
  for(let y=0;y<SHIP_H;y++) for(let x=0;x<SHIP_W;x++){
    if(!hullMask(x,y)) continue;
    const edge=!hullMask(x-1,y)||!hullMask(x+1,y)||!hullMask(x,y-1)||!hullMask(x,y+1);
    if(edge){ p.set(x,y,y<36?'#4a5468':'#1a2030'); continue; }
    const h=Math.max(4,hullH(x)), dy=(y-36)/(y<36?h:h*0.8);              // -1 at the top of the hull, +1 at the keel
    let v;
    if(dy<-0.75) v=0.6+(dy+1)*0.9;                                        // the top edge rolling into the light
    else if(dy<-0.35) v=0.97;                                             // the bright band of sky on the chrome
    else if(dy<0.02) v=0.82-(dy+0.35)*0.9;
    else if(dy<0.14) v=0.18;                                              // the dark horizon line chrome always has
    else v=0.5-(dy-0.14)*0.45;                                            // the belly, in shadow
    if(x%14===0&&dy>-0.8&&dy<0.9) v-=0.18;                                // panel seams
    if(y>=44&&inTri(x,y,[54,44],[72,46],[48,57])) v=0.35+(57-y)/13*0.4;   // the lower fin
    p.set(x,y,ramp(METAL,Math.max(0,Math.min(0.999,v)),x,y));
    if(y===38&&x>58&&x<136) p.set(x,y,ramp(ORANGE,0.7,x,y));             // a pin-stripe down her side
  }
  return p.done();
}
const SHIP_BODY = buildShipBody();

// ── Scrap: cogs, springs, bolts and circuit chips from the crash ──
const SCRAP_S=11;
function buildScrapFrames(){
  const grids=[];
  // 0: brass cog (rotates)
  grids.push(f=>{ const g={}; const seg=Math.PI/3;
    for(let y=0;y<9;y++) for(let x=0;x<9;x++){ const dx=x-4, dy=y-4, r=Math.hypot(dx,dy);
      if(r<1.6) continue;
      const a=Math.atan2(dy,dx)+f*seg/8, m=((a%seg)+seg)%seg, tooth=Math.abs(m-seg/2)<0.38;
      if(r<=2.9||(tooth&&r<=4.6)) g[x+','+y]=(r<2.4?ORANGE[3]:ramp(ORANGE,0.6-(dx+dy)*0.1,x,y)); }
    return g; });
  // 1: steel coil spring
  grids.push(()=>{ const g={};
    for(const pass of [0,1]) for(let t=0;t<Math.PI*6;t+=0.05){
      const front=Math.sin(t)>0; if(front!==!!pass) continue;
      const x=Math.round(4+3.3*Math.cos(t)), y=Math.round(0.6+t/(Math.PI*6)*7.6);
      g[x+','+y]=front?ramp(METAL,0.7-Math.cos(t)*0.25,x,y):METAL[1]; }
    return g; });
  // 2: hex bolt
  grids.push(()=>{ const g={};
    for(let y=0;y<9;y++) for(let x=0;x<9;x++){
      if(y<=2&&x>=1&&x<=7) g[x+','+y]=ramp(METAL,[0.95,0.7,0.4][y]-(x===7?0.2:0)+(x===1?0.1:0),x,y);
      else if(y>2&&x>=3&&x<=5) g[x+','+y]=(y&1)?METAL[[3,2,1][x-3]]:METAL[[2,1,0][x-3]]; }
    return g; });
  // 3: circuit chip with a blinking status light
  grids.push(f=>{ const g={};
    for(let y=0;y<9;y++) for(let x=0;x<9;x++){
      if((y===0||y===8)&&(x===2||x===4||x===6)) g[x+','+y]='#e8c050';
      else if((x===0||x===8)&&(y===3||y===5)) g[x+','+y]='#e8c050';
      else if(y>=1&&y<=7&&x>=1&&x<=7){
        let c=(x===1||y===1)?'#3a7a50':(x===7||y===7)?'#123a24':'#1e5a36';
        if(y===4&&x>=2&&x<=6&&x!==3) c='#c8a040';
        if(x===3&&y===3) c=f<4?'#c8ffff':'#2a8aa0';
        if(x===5&&y===5) c='#0a0a12';
        g[x+','+y]=c; } }
    return g; });
  return grids.map((G,type)=>{ const frames=[];
    for(let f=0;f<8;f++){ const g=G(f), cv=document.createElement('canvas'); cv.width=cv.height=SCRAP_S;
      const c=cv.getContext('2d'), has=(x,y)=>!!g[x+','+y], glint=f*3-2;
      for(let y=-1;y<10;y++) for(let x=-1;x<10;x++){
        let col=g[x+','+y];
        if(col&&type!==3&&Math.abs(x+y-glint)<1&&has(x-1,y-1)) col='#ffffff';
        if(!col&&(has(x-1,y)||has(x+1,y)||has(x,y-1)||has(x,y+1))) col='#07060c';
        if(col){ c.fillStyle=col; c.fillRect(x+1,y+1,1,1); } }
      frames.push(cv); }
    return frames; });
}
const SCRAP=buildScrapFrames();

// ── In-world pickup: wreckage with marker beam, sparks and smoke ──
// locked: the part is damaged until enough scrap is gathered (need = pieces still missing)
let partUnlockAt=-999;
function drawPartPickup(id,x,groundY,locked,need){
  const P=SHIP_PARTS[id], S=locked?P.broken:P.sprite, sx=Math.round(x-S.width/2), sy=groundY-S.height+1;
  if(locked){
    // crackling arcs, smoke, and a scrap counter hovering above
    for(let k=0;k<8;k++){ const t=(frame*0.5+k*9)%70, wx=x+Math.sin(t*0.1+k)*4+(k-4)*0.7, wy=sy+2-t*0.45;
      if(t<65&&((frame+k)&1)){ ctx.fillStyle=t<30?'#4a4458':'#2a2638'; ctx.fillRect(Math.round(wx),Math.round(wy),1,1); } }
    ctx.drawImage(S,sx,sy);
    if((frame%11)<4){ let ax=sx+((frame*37)%S.width), ay=sy+((frame*13)%S.height);
      ctx.fillStyle=(frame&2)?'#c8ffff':'#4ae0f0';
      for(let k=0;k<4;k++){ ctx.fillRect(ax,ay,1,1); ax+=(frame+k)&1?1:-1; ay-=1; } }
    const label=String(need), w=SCRAP_S+1+textW(label), lx=Math.round(x-w/2), ly=sy-16+Math.round(Math.sin(frame*0.06));
    ctx.drawImage(SCRAP[0][(frame>>3)&7],lx,ly);
    px(label,lx+SCRAP_S+1,ly+3,'#ffc060');
    return;
  }
  const since=frame-partUnlockAt;
  if(since<45){ // repair flash
    ctx.strokeStyle=since&2?'#ffffff':'#ffc060'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.arc(x,sy+S.height/2,4+since*1.2,0,Math.PI*2); ctx.stroke();
  }
  for(let by=groundY-70;by<groundY-4;by++){
    const a=(0.22+0.15*Math.sin(frame*0.08+by*0.2))*(1-(groundY-by)/70);
    for(let bx=-4;bx<=4;bx++){ const d=1-Math.abs(bx)/5;
      if(d*a>BAYER[(by&3)*4+((bx+8)&3)]){ ctx.fillStyle=Math.abs(bx)<2?'#fff4d8':'#f0a040'; ctx.fillRect(x+bx,by,1,1); } }
  }
  for(let k=0;k<5;k++){ const t=(frame*0.6+k*14)%70, wx=x+Math.sin(t*0.12+k)*3+(k-2), wy=sy+2-t*0.5;
    if(t<60&&((frame+k)&1)){ ctx.fillStyle=t<25?'#6a6478':'#3a3648'; ctx.fillRect(Math.round(wx),Math.round(wy),1,1); } }
  ctx.drawImage(S,sx,sy);
  if((frame%23)<3){ const r=(frame*7919)%S.width; ctx.fillStyle=(frame&1)?'#ffffa0':'#ffb030';
    ctx.fillRect(sx+r,sy+((frame*31)%S.height),1,1); ctx.fillRect(sx+r+1,sy+((frame*31)%S.height)-1,1,1); }
}

// ── Blueprint schematic shown when a part is recovered ──
function drawShipScreen(found,newId,t){
  ctx.fillStyle='#050d1a'; ctx.fillRect(0,0,VW,VH);
  ctx.fillStyle='#0a1a2e';
  for(let x=4;x<VW;x+=12) ctx.fillRect(x,0,1,VH);
  for(let y=4;y<VH;y+=12) ctx.fillRect(0,y,VW,1);
  pxc('THE KESTREL',14,'#4ab0e0');
  const ox=(VW-SHIP_W)>>1, oy=34;
  ctx.drawImage(SHIP_HULL,ox,oy);
  SHIP_PARTS.forEach((P,i)=>{
    const isNew=i===newId, have=found.includes(i);
    const show=have&&!(isNew&&t<120&&((t>>3)&1));
    ctx.drawImage(show?P.found:P.missing,ox,oy);
  });
  if(newId>=0){
    const nm=SHIP_PARTS[newId].name+' RECOVERED';
    pxc(nm,108,(t>>4)&1?'#ffc060':'#f0842a');
  }
  pxc(`SHIP PARTS ${found.length}/7`,120,'#8affff');
}
