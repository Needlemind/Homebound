// ═══ Level 2: THE DROWNED CITY ═══
// Sunken towers, flooded streets, a handful of neon signs casting hard shadows.
const L2 = LEVEL = newLevel(2640, 520, {x:2572, y:400});
L2.water = 470;                                   // street flood level
L2.spawn = {x:34, y:358};
L2.need = 25;
{
  const S=(x,y,w,h)=>L2.solids.push({x,y,w,h,t:'g'});
  const Pl=(x,y,w)=>L2.plats.push({x,y,w,h:6,t:'p'});
  const W=(x,y,w,h)=>L2.walls.push({x,y,w,h});
  const O=(x,top)=>L2.orbs.push({x,y:top-11});

  S(0,488,2640,32);                               // drowned street (seabed)

  // ── A/B: rooftop islands ──
  S(0,380,250,108); S(150,356,30,24);             // start roof + water tank
  S(280,360,130,128);
  Pl(428,350,28);                                 // wreckage gantry over the gap
  Pl(252,452,26); Pl(252,414,26); Pl(436,446,24); Pl(436,404,24);   // fire escapes out of the flood
  O(60,380); O(158,356); O(330,360); O(392,360); O(434,350);

  // ── C: hollow tower — an easy climb inside, then out of a doorway onto a balcony ──
  S(470,400,180,88);
  W(470,180,180,220);
  S(458,168,204,14);                              // solid roof
  S(640,240,10,128);                              // east wall: door at the bottom, doorway at the top
  Pl(478,364,100); Pl(540,328,100); Pl(478,292,100); Pl(540,256,100);   // overlapping: jump straight up
  Pl(478,220,162); Pl(650,220,30);                // top floor runs straight out onto the balcony
  O(500,400); O(620,400); O(500,364); O(590,328); O(500,292); O(590,256); O(530,220); O(610,220);

  Pl(652,452,24); Pl(652,410,24);
  // ── Broken skybridge ──
  Pl(682,176,44); Pl(758,182,40); Pl(832,176,44);
  O(696,176); O(772,182); O(846,176);

  // ── D: tall tower with rooftop billboard, then down to the plaza ──
  S(904,190,120,298);
  O(950,190); O(1000,190);
  Pl(1046,250,40); Pl(1100,300,40); Pl(1046,350,40); Pl(1104,404,36); Pl(1050,456,36);
  O(1110,300); O(1060,477);                       // that one is underwater: you'll get wet
  S(1100,440,150,48);                             // half-sunk tram
  Pl(1280,446,36);
  O(1130,440); O(1220,440); O(1288,446);

  // ── E: flooded office block — solid floors, find the stairwells ──
  S(1340,440,400,48);
  W(1354,170,372,270);
  S(1340,160,400,14);                             // roof
  S(1340,174,14,226);                             // west wall, doorway at the bottom
  S(1726,230,14,210);                             // east wall, window at the top
  S(1354,384,332,8); S(1394,328,332,8); S(1354,272,332,8); S(1394,216,332,8);
  O(1370,440); O(1700,440); O(1380,384); O(1600,384); O(1450,328); O(1700,328);
  O(1370,272); O(1620,272); O(1460,216);
  O(1700,160); O(1560,160);                       // roof: a detour from the window ledge

  // ── Leaning spires ──
  Pl(1740,216,30);
  S(1790,232,26,218); S(1846,206,24,244); S(1902,240,24,210); S(1956,214,26,236);   // broken off above the street: wade beneath
  O(1797,232); O(1962,214);

  // ── The great dome ──
  Pl(2014,268,36); Pl(2066,322,36); Pl(2060,452,30); Pl(2090,420,26);
  S(2120,400,520,88);
  Pl(2300,350,40); Pl(2366,306,40); Pl(2460,350,40);
  O(2310,350); O(2376,306); O(2470,350);

  L2.colliders=[...L2.solids, ...L2.plats];

  // neon: the only real light in the city
  L2.lights=[
    {x:112,y:318,r:150,col:[255,74,176], sign:{x:84,y:308,w:56,h:16,kind:'board',seed:3}},
    {x:612,y:374,r:150,col:[58,240,255], sign:{x:600,y:362,w:24,h:24,kind:'tube',seed:9}},
    {x:964,y:152,r:140,col:[255,96,64],  sign:{x:934,y:140,w:60,h:18,kind:'board',seed:5,flicker:true}},
    {x:1186,y:396,r:120,col:[90,255,138],sign:{x:1178,y:388,w:16,h:16,kind:'lamp',seed:2}},
    {x:1398,y:300,r:160,col:[255,176,64],sign:{x:1384,y:290,w:28,h:18,kind:'tube',seed:7}},
    {x:1914,y:196,r:135,col:[176,106,255],sign:{x:1906,y:186,w:16,h:20,kind:'beacon',seed:4}},
    {x:2252,y:342,r:160,col:[255,64,224],sign:{x:2222,y:330,w:62,h:20,kind:'board',seed:11}},
    {x:2604,y:352,r:95,col:[255,52,40],  sign:{x:2596,y:344,w:16,h:16,kind:'beacon',seed:1}},   // emergency light over the prize
  ];
  L2.dome={cx:2400,cy:400,rx:250,ry:270};
}
LEVEL = L1;

// ── City terrain ─────────────────────────────
const C_CON=['#07080e','#0c0e18','#121522','#1a1e2e','#24283c','#2e3450'];
const C_WALL=['#040509','#07080e','#0a0c14','#0e111c'];

function buildCityTerrain(L){
  const W=L.w, H=L.h, N=W*H, p=new Pix(W,H), M=new Uint8Array(N);
  const fill=(r,v)=>{ for(let y=r.y;y<r.y+r.h;y++) for(let x=r.x;x<r.x+r.w;x++) if(x>=0&&y>=0&&x<W&&y<H) M[y*W+x]=v; };
  L.walls.forEach(r=>fill(r,2)); L.solids.forEach(r=>fill(r,1));
  const dT=new Uint16Array(N), dS=new Uint8Array(N);
  for(let x=0;x<W;x++){ let c=0; for(let y=0;y<H;y++){ const i=y*W+x; if(M[i]===1){ dT[i]=c; c++; } else c=0; } }
  for(let y=0;y<H;y++){
    let c=40; for(let x=0;x<W;x++){ const i=y*W+x; if(M[i]===1){ dS[i]=Math.min(c,255); c++; } else c=0; }
    c=40; for(let x=W-1;x>=0;x--){ const i=y*W+x; if(M[i]===1){ dS[i]=Math.min(dS[i],c); c++; } else c=0; }
  }
  const WY=L.water;
  // dome: glass ribs behind everything, drawn first
  const D=L.dome;
  for(let y=D.cy-D.ry;y<D.cy;y++) for(let x=D.cx-D.rx;x<Math.min(W,D.cx+D.rx);x++){
    const e=Math.hypot((x-D.cx)/D.rx,(y-D.cy)/D.ry); if(e>1) continue;
    const ang=Math.atan2(y-D.cy,x-D.cx);
    const rib=Math.abs(((ang*14/Math.PI)%1+1)%1-0.5)<0.012*D.rx/Math.max(20,Math.hypot(x-D.cx,y-D.cy))*6;
    const ring=Math.abs((e*7)%1-0.5)>0.47;
    const broken=hash2(Math.floor(ang*14/Math.PI*2),Math.floor(e*7))<0.3;
    if(e>0.985) p.set(x,y,'#2a3450');
    else if(rib||ring) p.set(x,y,e>0.9?'#1c2438':'#121a2a');
    else if(!broken&&((x+y)&3)===0) p.set(x,y,'#0a1422');
  }
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const i=y*W+x;
    if(M[i]===1){
      const dt=dT[i], ds=dS[i];
      let c;
      if(dt===0) c=hash2(x,1)<0.7?'#5a6078':'#464c64';           // parapet cap
      else if(dt===1) c='#2e3450';
      else if(dt<=3) c=C_CON[2];
      else if(ds===0) c='#05060a';
      else {
        // facade: concrete with a window grid, rain streaks, tide mark near the flood line
        const wx=x%14, wy=(dt-7)%18, bx=Math.floor(x/14), by=Math.floor((dt-7)/18);
        const win=dt>=7&&wx>=3&&wx<=10&&wy>=2&&wy<=12&&ds>3;
        if(win){
          const h=hash2(bx,by*13+y-dt);
          c=wy===2||wx===3?'#030407':(h<0.18?null:(h<0.24?'#0e2a34':'#05070c'));   // null = smashed
          if(c&&h>0.97) c='#1a4a52';
        } else {
          let t=0.5+hash2(x>>2,(y>>3))*0.15-(ds<3?0.25:0)+(wy===0?0.15:0);
          if(hash2(x,7)<0.08&&((y+x)%3)) t-=0.2;                     // grime streak
          c=ramp(C_CON,t,x,y);
        }
        if(c&&y>WY-16&&y<WY+2){ const k=y-(WY-16); c=k>12?((x+y)&1?'#163a2a':'#0e2a20'):(k>6&&hash2(x,y)<0.4?'#0e1a1c':c); }
      }
      if(c) p.set(x,y,c);
    } else if(M[i]===2){
      // office interior: panelled back wall with windows onto the drowned skyline
      const lx=(x-1354+1000)%48, ly=y%56;
      const window=lx>=10&&lx<=36&&ly>=14&&ly<=36;
      if(window){ if(lx===10||lx===36||ly===14||ly===36||lx===23) p.set(x,y,'#0a0c14'); continue; }
      let c=ramp(C_WALL,0.55+hash2(x>>3,y>>4)*0.2,x,y);
      if(lx===0||lx===47) c='#020306'; else if(ly===0) c='#10131e';
      if((x*7+y*3)%97===0) c='#1a1e2a';
      p.set(x,y,c);
    }
  }
  // fire-escape grating: open mesh so light falls through in slats
  for(const q of L.plats){
    for(let j=0;j<6;j++) for(let x=q.x;x<q.x+q.w;x++){
      const lx=x-q.x;
      let c=null;
      if(j===0) c=lx&1?'#6a7088':'#545a70';
      else if(j===5) c='#1a1e2a';
      else if(lx===0||lx===q.w-1||lx%8===0) c='#2a3040';
      else if(((lx+j)&1)===0) c='#202434';
      if(c) p.set(x,q.y+j,c);
    }
    for(let k=1;k<=2;k++) for(const ex of [q.x,q.x+q.w-1]) p.set(ex,q.y-k,'#454a5e');   // rail posts
    for(let x=q.x;x<q.x+q.w;x++) p.set(x,q.y-3,'#3a3f52');
  }
  // billboard frames and legs (the tubes themselves are drawn live)
  for(const Lt of L.lights){ const s=Lt.sign; if(s.kind!=='board') continue;
    for(let y=s.y-2;y<s.y+s.h+2;y++) for(let x=s.x-2;x<s.x+s.w+2;x++){
      const edge=y<s.y||y>=s.y+s.h||x<s.x||x>=s.x+s.w;
      p.set(x,y,edge?'#2a2e3c':'#05060a'); }
    let gy=s.y+s.h+2; while(gy<H&&M[gy*W+s.x+4]!==1){ for(const lx of [s.x+4,s.x+s.w-5]){ p.set(lx,gy,'#1e2230'); p.set(lx+1,gy,'#121520'); } if((gy-s.y)%8===0) for(let x=s.x+4;x<s.x+s.w-4;x++) p.set(x,gy,'#161a26'); gy++; }
  }
  // hanging lamp post wire / beacon mast
  for(const Lt of L.lights){ const s=Lt.sign;
    if(s.kind==='lamp'){ for(let y=s.y+s.h;y<WY+4;y++){ p.set(s.x+7,y,'#1a1e2a'); p.set(s.x+8,y,'#0e1018'); } }
    if(s.kind==='beacon'){ for(let y=s.y+s.h;y<s.y+s.h+34;y++){ p.set(s.x+7,y,'#22263a'); p.set(s.x+8,y,'#121520'); } }
  }
  L.mask=M;
  return p.done();
}

// ── Light map: raycast shadows from each neon, dithered into a few steps ──
function buildLightmap(L){
  const W=L.w, H=L.h, M=L.mask;
  const occ=new Uint8Array(W*H);
  for(let i=0;i<W*H;i++) occ[i]=M[i]===1?1:0;
  for(const q of L.plats) for(let x=q.x;x<q.x+q.w;x++) for(let j=0;j<6;j++){ const lx=x-q.x; if(j===0||lx%8===0) occ[(q.y+j)*W+x]=1; }
  const amb=new Float32Array(W*H), R=new Float32Array(W*H), G=new Float32Array(W*H), B=new Float32Array(W*H);
  // moonlight: open sky above = dim; under cover = near black
  for(let x=0;x<W;x++){ let open=1;
    for(let y=0;y<H;y++){ const i=y*W+x;
      if(occ[i]){ amb[i]=0.2+open*0.36+((y>0&&!occ[i-W]&&open>0.5)?0.3:0); open=Math.max(0,open-0.5); }
      else { if(M[i]===2) open=Math.min(open,0.15); amb[i]=0.17+open*0.3+(L.ambient||0); } } }
  for(const Lt of L.lights){
    const {x:lx,y:ly,r,col}=Lt;
    for(let y=Math.max(0,ly-r);y<Math.min(H,ly+r);y++) for(let x=Math.max(0,lx-r);x<Math.min(W,lx+r);x++){
      const dx=lx-x, dy=ly-y, d=Math.hypot(dx,dy); if(d>=r) continue;
      const n=Math.ceil(d), sx=dx/n, sy=dy/n; let seen=false, blocked=false, deep=0;
      for(let k=0;k<n-1;k++){ const px=Math.round(x+sx*k), py=Math.round(y+sy*k);
        if(occ[py*W+px]){ if(seen){ blocked=true; break; } if(++deep>3){ blocked=true; break; } }
        else seen=true; }
      if(blocked) continue;
      const f=Math.pow(1-d/r,1.5), i=y*W+x;
      R[i]+=col[0]/255*f; G[i]+=col[1]/255*f; B[i]+=col[2]/255*f;
    }
  }
  const dark=new Pix(W,H), glow=new Pix(W,H);
  const LV=[0,0.34,0.6,0.82,0.92];
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const i=y*W+x, lum=Math.max(R[i],G[i],B[i]), l=Math.min(1,amb[i]+lum*1.15);
    const air=!occ[i]&&M[i]!==2;
    // darkness: quantize into LV steps with ordered dithering; open air stays thinner so the skyline reads
    const a=Math.min(air?0.6:0.92,Math.max(0,0.92-l*1.05))*(L.darkScale||1), q=a/0.92*(LV.length-1), lo=Math.floor(q), fr=q-lo;
    const lvl=LV[Math.min(LV.length-1,lo+(fr>bay(x,y)?1:0))];
    if(lvl>0) dark.d[i]=(Math.round(lvl*255)<<24)|0x020103;     // near-black with a hint of blue
    const gl=lum*(air?0.3:1);
    if(gl>0.04){ const k=Math.min(1,gl), st=Math.floor(k*3+bay(x,y)*0.999)/3*0.55*(L.glowMul||1);
      if(st>0){ const s=st/Math.max(0.001,lum);
        glow.d[i]=(255<<24)|(Math.min(255,B[i]*s*255)<<16)|(Math.min(255,G[i]*s*255)<<8)|Math.min(255,R[i]*s*255); } }
  }
  return {dark:dark.done(), glow:glow.done()};
}

// ── Alien neon glyphs ──
const GLYPHS=['111,101,111','010,111,010','101,010,101','110,011,110','100,111,001','111,010,111','011,110,011','101,111,101','010,101,111','111,100,111','001,111,100','110,101,011'];
function drawSign(Lt,on){
  const s=Lt.sign, [r,g,b]=Lt.col, core=on?'#ffffff':'#3a3a48', mid=on?`rgb(${r},${g},${b})`:`rgb(${r*0.22|0},${g*0.22|0},${b*0.22|0})`;
  const halo=`rgba(${r},${g},${b},0.28)`;
  const tube=(x,y)=>{ if(on){ ctx.fillStyle=halo; ctx.fillRect(x-1,y-1,3,3); } ctx.fillStyle=mid; ctx.fillRect(x,y,1,1); };
  const glyphs=(x0,y0,n,sc,seed)=>{ for(let k=0;k<n;k++){ const G=GLYPHS[(seed*7+k*5)%GLYPHS.length].split(',');
    for(let gy=0;gy<3;gy++) for(let gx=0;gx<3;gx++) if(G[gy][gx]==='1')
      for(let a=0;a<sc;a++) for(let bb=0;bb<sc;bb++) tube(x0+k*(sc*3+2)+gx*sc+a, y0+gy*sc+bb); } };
  if(s.kind==='board'){
    const n=Math.floor((s.w-4)/8); glyphs(s.x+3,s.y+(s.h-6)/2|0,n,2,s.seed);
    if(on){ ctx.fillStyle=core; for(let x=s.x+1;x<s.x+s.w-1;x+=3) ctx.fillRect(x,s.y+1,1,1); }
  } else if(s.kind==='tube'){
    for(let x=s.x;x<s.x+s.w;x++){ tube(x,s.y); tube(x,s.y+s.h-1); }
    for(let y=s.y;y<s.y+s.h;y++){ tube(s.x,y); tube(s.x+s.w-1,y); }
    glyphs(s.x+4,s.y+4,Math.floor((s.w-6)/8),2,s.seed);
  } else if(s.kind==='lamp'){
    ctx.fillStyle='#1a1e2a'; ctx.fillRect(s.x+2,s.y,12,3);
    for(let x=s.x+3;x<s.x+13;x++) tube(x,s.y+4);
    ctx.fillStyle=on?core:'#2a2a36'; ctx.fillRect(s.x+6,s.y+4,4,1);
  } else if(s.kind==='beacon'){
    const pulse=on&&((frame>>4)&3)!==0;
    ctx.fillStyle='#22263a'; ctx.fillRect(s.x+5,s.y+10,6,10);
    for(let y=s.y+2;y<s.y+10;y++) for(let x=s.x+4;x<s.x+12;x++) if(Math.hypot(x-s.x-7.5,y-s.y-6)<4) tube(x,y);
    if(pulse){ ctx.fillStyle=core; ctx.fillRect(s.x+7,s.y+5,2,2); }
  }
}

// ── The city's darkness (Levels 2 and 3): neon, the helmet lamp and head torch, the sentinels' beams, marker lights ──
function drawLighting(cx,cy){
  if(!LEVEL.indoor) drawRain(ctx);
  const g=LIGHT_SCRATCH.getContext('2d');
  const vh=Math.min(VH,WH-cy);
  g.globalCompositeOperation='copy'; g.drawImage(CUR.dark,cx,cy,VW,vh,0,0,VW,vh);
  if(vh<VH){ g.globalCompositeOperation='source-over'; g.fillStyle='rgba(1,2,6,0.75)'; g.fillRect(0,vh,VW,VH-vh); }
  g.globalCompositeOperation='destination-out';
  g.drawImage(LAMP,Math.round(P.x+5-cx-38+P.dir*4),Math.round(P.y+6-cy-38));
  const beam=torchBeam(cx,cy);
  g.fillStyle=beam.cut; g.fill(beam.path);
  if(E) sentinelBeams(E,cx,cy,g);
  g.globalCompositeOperation='source-over';
  ctx.drawImage(LIGHT_SCRATCH,0,0);
  ctx.globalCompositeOperation='lighter'; ctx.fillStyle=beam.tint; ctx.fill(beam.path); ctx.globalCompositeOperation='source-over';
  if(E) sentinelTint(E);
  ctx.globalCompositeOperation='lighter'; ctx.drawImage(CUR.glow,cx,cy,VW,vh,0,0,VW,vh); ctx.globalCompositeOperation='source-over';
  ctx.save(); ctx.translate(-cx,-cy);
  for(const Lt of LEVEL.lights){ const s=Lt.sign; if(!s||s.x+s.w<cx-4||s.x>cx+VW+4||s.y+s.h<cy-4||s.y>cy+VH+4) continue;
    const on=!(s.flicker&&(frame%240)<20&&((frame>>1)%3===0)); if(s.kind==='algae') drawAlgae(s,on); else drawSign(Lt,on); }
  // fire-escape marker lights: every platform end shows a small amber lamp, so you never jump blind
  for(const q of LEVEL.plats){ if(q.x+q.w<cx-2||q.x>cx+VW+2||q.y<cy-4||q.y>cy+VH+4) continue;
    const on=((frame+q.x)>>5)%8!==0;
    for(const mx of [q.x+1,q.x+q.w-2]){ ctx.fillStyle=on?'#ffb040':'#7a4a18'; ctx.fillRect(mx,q.y-1,1,1);
      if(on){ ctx.fillStyle='rgba(255,176,64,0.35)'; ctx.fillRect(mx-1,q.y-2,3,3); } } }
  // scrap in the dark gives itself away with an occasional glint
  for(const o of orbs){ if(o.got) continue; const ph=(frame+o.x*13)%170; if(ph>8) continue;
    const gx=o.x+3, gy=o.y+3, k=ph<4?ph:8-ph;
    ctx.fillStyle='#ffffff'; ctx.fillRect(gx,gy,1,1);
    ctx.fillStyle='#ffe0a0'; for(let i=1;i<=k;i++){ ctx.fillRect(gx-i,gy,1,1); ctx.fillRect(gx+i,gy,1,1); ctx.fillRect(gx,gy-i,1,1); ctx.fillRect(gx,gy+i,1,1); } }
  ctx.restore();
}
