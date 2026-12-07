// play log hook: TL('hit','hoarder'), TL('reset','pit'), TL('ev','queen',{...}). Does nothing if the log is off or missing.
const TL=(f,...a)=>{ try{ if(typeof TELE!=='undefined'&&TELE[f]) TELE[f](...a); }catch(e){} };
// Level geometry + pre-rendered terrain art.
// WW/WH/LEVEL always describe the level being played; loadLevel() in the main script swaps them.
let WW = 2400, WH = 480, LEVEL;
const newLevel=(w,h,exit)=>({w,h,solids:[],plats:[],walls:[],orbs:[],exit});
const L1 = LEVEL = newLevel(2400,480,{x:2336,y:400});
const solid=(x,y,w,h)=>LEVEL.solids.push({x,y,w,h,t:'g'});
const plat =(x,y,w)=>LEVEL.plats.push({x,y,w,h:6,t:'p'});
const wall =(x,y,w,h)=>LEVEL.walls.push({x,y,w,h});
const orbRow=(x,top,n,step)=>{ for(let i=0;i<n;i+=2) LEVEL.orbs.push({x:x+i*step, y:top-11}); };

// ── 1. Jungle floor + raised shelf ──
solid(0,440,520,40);
solid(260,392,260,48);
plat(80,404,48); plat(150,370,44); plat(212,336,44);
orbRow(290,392,5,44);

// ── 2. Cliff with a cave tunnel underneath ──
solid(520,440,380,40);
solid(560,250,340,130);
wall(560,380,340,60);
plat(500,350,44); plat(440,306,44); plat(506,262,44);
plat(620,206,48); plat(720,174,48); plat(820,206,48);
orbRow(590,440,14,21);
orbRow(600,250,6,52);

// ── 3. Chasm: rope-bridge route above, climbable shaft below ──
solid(900,466,400,14);
plat(926,258,36); plat(990,246,36); plat(1054,258,36);
plat(1118,246,36); plat(1182,258,36); plat(1246,250,36);
plat(1250,426,44); plat(1190,384,44); plat(1250,342,44); plat(1190,300,44);
orbRow(924,466,9,22);

// ── 4. Far cliff + ruined temple tower ──
solid(1300,240,120,240);
solid(1420,360,500,120);
wall(1560,110,200,250);
plat(1580,322,60); plat(1690,286,60); plat(1580,250,60);
plat(1690,214,60); plat(1580,178,60); plat(1690,142,60);
orbRow(1320,240,4,24);
orbRow(1446,360,5,22);

// ── 5. High overhang + descent to the exit ──
plat(1780,150,44);
solid(1850,170,170,20);
plat(2040,214,44); plat(2100,262,44); plat(2040,310,44); plat(2110,356,44);
solid(1920,400,480,80);
orbRow(1870,170,6,24);
orbRow(1960,400,6,44);

for(const p of LEVEL.plats){
  const n=Math.max(1,Math.floor((p.w-6)/28)), sp=p.w/n;
  for(let i=0;i<n;i++) LEVEL.orbs.push({x:Math.round(p.x+sp*(i+0.5)-3), y:p.y-11});
}
LEVEL.colliders=[...LEVEL.solids, ...LEVEL.plats];
L1.spawn={x:30,y:418};

// ── Terrain renderer ─────────────────────────
function hash2(a,b){ let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)|0; h=Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967296; }

const T_GR=['#0e3a1c','#145224','#1a6a2e','#228a3a','#2ea848'];
const T_SOIL=['#120a16','#1a1020','#24162a','#30203a'];
const T_ST=['#0c0a18','#141024','#1c1830','#24203c','#2e2a4a','#3a3658'];
const T_WL=['#06050c','#0a0814','#0e0c1a','#141124','#1c1830'];
const OUT='#07060c';

function solidColor(x,y,dt,db,ds){
  if(ds===0||db===0) return OUT;
  if(dt===0) return hash2(x,7)<0.5?T_GR[4]:T_GR[3];
  if(dt===1) return T_GR[hash2(x,y)<0.3?3:2];
  if(dt===2) return T_GR[1];
  if(dt<=3+Math.floor(hash2(x,3)*4)) return T_GR[0];
  if(ds<=1 && dt<5+hash2(x>>1,y>>3)*12) return T_GR[1];
  const soilDepth=14+hash2(x>>2,1)*6;
  if(dt<soilDepth){
    if(Math.sin(x*0.31+y*0.7+hash2(x>>3,y>>3)*6)>0.93) return T_SOIL[3];
    return ramp(T_SOIL,0.75-dt/24+hash2(x,y)*0.15,x,y);
  }
  const by=y>>3, off=(by&1)*8, lx=(x+off)&15, ly=y&7, bx=(x+off)>>4;
  if(lx===0||ly===0) return T_ST[0];
  let t=0.42+hash2(bx,by)*0.3;
  if(ly===1) t+=0.25; if(ly===7) t-=0.2; if(lx===1) t+=0.1; if(lx===15) t-=0.12;
  t-=Math.min(0.32,(dt-soilDepth)/150);
  if(ds===1||db===1) t-=0.2;
  if(hash2(x,y)<0.03) t-=0.25;
  return ramp(T_ST,t,x,y);
}

function wallColor(x,y){
  const col=x%64;
  if(col<10){ // carved pillar
    if(col===0||col===9) return T_WL[0];
    const t=0.55+(col<3?0.25:col>7?-0.2:0)+((y%24)<2?-0.3:0);
    return ramp(T_WL,t,x,y);
  }
  const by=Math.floor(y/12), off=(by&1)*10, lx=(x+off)%20, ly=y%12, bx=Math.floor((x+off)/20);
  if(lx===0||ly===0) return T_WL[0];
  const h=hash2(bx,by);
  if(h<0.06 && lx>7&&lx<13&&ly>3&&ly<9 && ((lx+ly)&1)) return '#1a6878';
  let t=0.3+h*0.3; if(ly===1) t+=0.25; if(ly===11) t-=0.2;
  return ramp(T_WL,t,x,y);
}

function buildTerrain(L){
  L=L||L1; const WW=L.w, WH=L.h, LEVEL=L;
  const p=new Pix(WW,WH), N=WW*WH, M=new Uint8Array(N);
  const fill=(r,v)=>{ for(let y=r.y;y<r.y+r.h;y++) for(let x=r.x;x<r.x+r.w;x++) if(x>=0&&y>=0&&x<WW&&y<WH) M[y*WW+x]=v; };
  LEVEL.walls.forEach(r=>fill(r,2));
  LEVEL.solids.forEach(r=>fill(r,1));
  const dT=new Uint16Array(N), dB=new Uint8Array(N), dS=new Uint8Array(N);
  for(let x=0;x<WW;x++){
    let c=0; for(let y=0;y<WH;y++){ const i=y*WW+x; if(M[i]===1){ dT[i]=c; c++; } else c=0; }
    c=40; for(let y=WH-1;y>=0;y--){ const i=y*WW+x; if(M[i]===1){ dB[i]=Math.min(c,255); c++; } else c=0; }
  }
  for(let y=0;y<WH;y++){
    let c=40; for(let x=0;x<WW;x++){ const i=y*WW+x; if(M[i]===1){ dS[i]=Math.min(c,255); c++; } else c=0; }
    c=40; for(let x=WW-1;x>=0;x--){ const i=y*WW+x; if(M[i]===1){ dS[i]=Math.min(dS[i],c); c++; } else c=0; }
  }
  for(let y=0;y<WH;y++) for(let x=0;x<WW;x++){
    const i=y*WW+x;
    if(M[i]===1) p.set(x,y,solidColor(x,y,dT[i],dB[i],dS[i]));
    else if(M[i]===2) p.set(x,y,wallColor(x,y));
  }
  const air=(x,y)=>x>=0&&y>=0&&x<WW&&y<WH&&M[y*WW+x]!==1;
  // surface growth: grass, ferns, glowing mushrooms
  for(let x=0;x<WW;x++) for(let y=1;y<WH;y++){
    const i=y*WW+x;
    if(M[i]===1 && dT[i]===0 && air(x,y-1)){
      const h=hash2(x,y+1);
      if(h<0.012){ p.set(x,y-1,'#a8a0c0'); p.set(x,y-2,'#a8a0c0'); for(let k=-1;k<=1;k++) p.set(x+k,y-3,'#2ab8d0'); p.set(x,y-4,'#8af4ff'); }
      else if(h<0.05){ for(let k=1;k<=5;k++){ p.set(x-Math.round(k*0.6),y-k,T_GR[k<3?2:3]); p.set(x+Math.round(k*0.6),y-k,T_GR[k<3?2:3]); } p.set(x,y-3,T_GR[2]); }
      else { const g=Math.floor(hash2(x*3,y)*3.4); for(let k=1;k<=g;k++) p.set(x,y-k,k===g?T_GR[4]:T_GR[3]); }
    }
    // undersides: hanging roots
    if(M[i]===1 && dB[i]===0 && air(x,y+1)){
      const h=hash2(x,y*7);
      if(h<0.22){ const L=1+Math.floor(hash2(y,x)*10);
        for(let k=1;k<=L;k++){ const sx=x+Math.round(Math.sin(k*0.6+x)*0.6); if(!air(sx,y+k)) break; p.set(sx,y+k,k===L&&h<0.03?'#ff6ad0':(k&1?'#3a2440':'#2a1830')); } }
    }
  }
  // one-way stone slabs
  for(const q of LEVEL.plats){
    for(let j=0;j<6;j++) for(let x=q.x;x<q.x+q.w;x++){
      const lx=x-q.x, edge=lx===0||lx===q.w-1;
      let c;
      if(j===5||edge) c=OUT;
      else if(j===0) c=hash2(x,q.y)<0.5?T_GR[4]:T_GR[3];
      else if(j===1) c=T_GR[1];
      else if(((lx+(j>=3?6:0))%12)===0) c=T_ST[0];
      else c=[0,0,T_ST[5],T_ST[4],T_ST[2]][j];
      p.set(x,q.y+j,c);
    }
    for(let x=q.x+1;x<q.x+q.w-1;x++){
      const g=Math.floor(hash2(x*5,q.y)*3); for(let k=1;k<=g;k++) p.set(x,q.y-k,k===g?T_GR[4]:T_GR[3]);
      if(hash2(x,q.y*3)<0.12){ const L=2+Math.floor(hash2(q.y,x)*9); for(let k=0;k<L;k++) p.set(x,q.y+6+k,k&1?'#145224':'#0e3a1c'); }
    }
  }
  return p.done();
}
