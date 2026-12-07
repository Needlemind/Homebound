// ═══ Level 5: THE SHORE ═══
// Dawn. The Bloom (a living coral-vine that hungers for metal) has followed him up out of the
// sea cave, and it wants the landing gear too. A flat-out race along the beach towards the
// sunrise: hop the tide pools, keep to the hard wet sand, pull the three lantern levers as
// you pass to burn it back, and reach the gear's cradle first.
const L5 = LEVEL = newLevel(3120, 320, {x:3000, y:280});
L5.spawn = {x:60, y:258};
L5.shore = true; L5.bloom = true;
{
  const S=(x,y,w,h,k)=>L5.solids.push({x,y,w,h,t:'g',k:k||0});
  const W=(x,y,w,h)=>L5.walls.push({x,y,w,h});
  const O=(x,top)=>L5.orbs.push({x,y:top-11});
  const LOG=x=>S(x,268,26,12,2), ROCK=(x,w,h)=>S(x,280-h,w,h,1);

  // the sea cave he climbed out of, and the long beach
  S(0,130,20,150,1); S(20,190,44,26,1); W(20,216,44,64);
  S(0,280,3120,40);
  S(3070,150,50,130,1);                           // the giant's buried hand closes the beach

  L5.wet=[[360,580],[980,1220],[1690,1960],[2420,2660]];          // hard wet sand: run faster
  L5.pools=[[520,26],[1080,28],[1160,28],[1760,26],[1840,26],[1920,26],[2700,30]];   // tide pools: wade slowly, or hop
  LOG(300); LOG(950); LOG(2050); LOG(2780);
  ROCK(1300,30,18); ROCK(2350,28,16);

  // scrap along the running line, and in the arcs of the hops
  for(const x of [140,200,260,400,450,560,610,700,760,820,880,1000,1040,1250,1350,1420,1480,1540,1600,1700,
                  1980,2100,2160,2220,2280,2440,2500,2560,2620,2840,2900]) O(x,280);
  for(const [x,top] of [[311,250],[531,252],[962,250],[1092,252],[1172,252],[1313,240],[1771,252],[1851,252],[1931,252],[2061,250],[2362,242],[2713,252],[2791,250]]) O(x,top);

  L5.colliders=[...L5.solids, ...L5.plats];
  L5.hoarders=[[800,280,720,880,4],[1470,280,1380,1560,5],[2190,280,2100,2290,6],[2540,280,2450,2640,4]];
  L5.sentinels=[]; L5.cover=[];
  L5.switches=[{x:640,y:280},{x:1640,y:280},{x:2400,y:280}];
  L5.ghosts=[180,620,1270,1620,2010,2330,2880];
  L5.cradle={x:3000,y:280};
}
LEVEL = L1;

function shoreMask(L){
  if(L.mask) return L.mask;
  const W=L.w, H=L.h, M=new Uint8Array(W*H);
  const fill=(r,v)=>{ for(let y=Math.max(0,r.y);y<Math.min(H,r.y+r.h);y++) for(let x=Math.max(0,r.x);x<Math.min(W,r.x+r.w);x++) M[y*W+x]=v; };
  L.walls.forEach(r=>fill(r,9)); L.solids.forEach(r=>fill(r,1+r.k));     // 1 sand, 2 rock, 3 log, 9 cave
  const surf=new Int16Array(W);
  for(let x=0;x<W;x++){ let y=H-1; while(y>0&&M[y*W+x]&&M[y*W+x]!==9) y--; surf[x]=y+1; }
  L.surf=surf; L.kind=M;
  const B=new Uint8Array(W*H); for(let i=0;i<W*H;i++) B[i]=M[i]&&M[i]!==9?1:0;
  return L.mask=B;
}
const inZone=(x,zs)=>zs.some(([a,b])=>x>=a&&x<b);
const inPool=(x,L=LEVEL)=>L.pools.some(([a,w])=>x>=a&&x<a+w);

// ── Terrain, in dawn light: cool shadowed sand, glossy wet sand, pools full of sky ──
const DSAND=['#2e2236','#463042','#5e404e','#7a5458','#966a62','#b2846e','#cca07c','#e2bc90'];
const DWET=['#22182e','#2e2038','#3c2a44','#4c3650'];
const DROCK=['#1a1424','#261c30','#34263c','#44324a','#584258','#6e5668'];
const RUST=['#2a140e','#4a2216','#6a321c','#8a4422','#a85a2a','#c4743a','#dc9658'];
const POOLC=['#5a4a7a','#8a6a90','#c88a96','#f0b49a'];
function buildShoreTerrain(L){
  shoreMask(L);
  const W=L.w, H=L.h, M=L.kind, p=new Pix(W,H), N=W*H;
  const dT=new Uint16Array(N), dS=new Uint8Array(N);
  const sol=i=>M[i]>0&&M[i]<9;
  for(let x=0;x<W;x++){ let c=0; for(let y=0;y<H;y++){ const i=y*W+x; if(sol(i)){ dT[i]=c; c++; } else c=0; } }
  for(let y=0;y<H;y++){
    let c=40; for(let x=0;x<W;x++){ const i=y*W+x; if(sol(i)){ dS[i]=Math.min(c,255); c++; } else c=0; }
    c=40; for(let x=W-1;x>=0;x--){ const i=y*W+x; if(sol(i)){ dS[i]=Math.min(dS[i],c); c++; } else c=0; }
  }
  const N1=noise2(55,W), N2=noise2(56,W);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    const i=y*W+x, k=M[i], d=dT[i];
    if(k===1){
      const wet=inZone(x,L.wet), pool=inPool(x,L)&&d<5;
      if(pool){ p.set(x,y,d===0?'#ffe0c0':ramp(POOLC,0.9-d/5+(N1(x/3,y)-0.5)*0.3,x,y)); continue; }
      if(wet&&d<10){                                  // packed wet sand, mirroring the sky in streaks
        let c=ramp(DWET,0.85-d/12+(N1(x/12,y/2)-0.5)*0.4,x,y);
        if(d===0) c=hash2(x,3)<0.5?'#f0b8a8':'#d898a0';
        else if(d<3) c=Math.sin(x*0.13+d*2)>0.3?'#b07890':'#8a5a7a';
        p.set(x,y,c); continue; }
      if(d===0){ p.set(x,y,hash2(x,5)<0.6?DSAND[7]:'#f0cca0'); continue; }
      let t=0.88-d/30+(N1(x/9,y/5)-0.5)*0.25;
      const rip=Math.sin(x*0.35+Math.sin(y*0.4+x*0.02)*2+y*1.3);
      if(rip>0.8) t+=0.1; else if(rip<-0.85) t-=0.1;
      if(hash2(x,y)<0.01) t+=0.3;
      p.set(x,y,ramp(DSAND,t,x,y));
    } else if(k===2){                                 // rock: sun from the east lights the right faces
      if(dS[i]===0||d===0){ p.set(x,y,'#0c0812'); continue; }
      if(d<6&&dS[i]<6&&d+dS[i]<6){ continue; }
      const n=N1(x/7,y/6)*0.6+N2(x/3,y/3)*0.4, n2=N1(x/4+40,y/4);
      let t=0.25+n*0.5; if(Math.abs(n2-0.5)<0.03) t-=0.3;
      const right=(x+1<W&&!sol(i+1))||(x+2<W&&!sol(i+2))||(x+3<W&&!sol(i+3));
      if(right) t+=0.45; if(d<2) t+=0.25;
      let c=ramp(DROCK,t,x,y); if(right&&d>1&&hash2(x,y)<0.5) c='#c87a6a';
      p.set(x,y,c);
    } else if(k===3){                                 // driftwood log, end grain on the right
      if(dS[i]===0||d===0||y===279){ p.set(x,y,'#140c10'); continue; }
      let c=['#a8908a','#8a7270','#6a5458','#4a3a42'][Math.min(3,Math.floor(d/3))];
      if((x*3+d*7)%11===0) c='#4a3a42';
      if(dS[i]<3&&!sol(i+1)) c=d%3===1?'#e0b098':'#c89880';
      p.set(x,y,c);
    } else if(k===9){                                 // the cave mouth, black inside
      const f=(x-20)/44, n=N2(x/6,y/6);
      p.set(x,y,ramp(['#04030a','#0a0812','#120e1c','#1a1426'],f*0.8+n*0.25-0.15,x,y));
    }
  }
  const air=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&M[y*W+x]===0;
  for(let x=0;x<W;x++) for(let y=1;y<H;y++){            // beach grass, shells, weed at the tideline
    const i=y*W+x; if(!(sol(i)&&dT[i]===0&&air(x,y-1))) continue;
    const h=hash2(x,y+11);
    if(M[i]===1&&!inZone(x,L.wet)&&!inPool(x,L)){
      if(h<0.03){ const g=3+Math.floor(hash2(x,y)*5); for(let k=1;k<=g;k++) p.set(x+Math.round(Math.sin(k*0.5)*(k/3)),y-k,k>g-2?'#c89a7a':k&1?'#5a5a4a':'#4a4a40'); }
      else if(h<0.037){ p.set(x,y-1,'#f8e0d8'); p.set(x+1,y-1,'#e8a0b0'); }
      else if(h<0.045){ for(let k=0;k<4;k++) p.set(x+k,y-1-(k&1),k&1?'#2a2a3a':'#3a3442'); }
    } else if(M[i]===2&&h<0.1) p.set(x,y-1,'#4a5a4a');
  }
  return p.done();
}

// a level-1 tree, as a silhouette against the dawn
function dawnTree(set,bx,baseY,crownY,seed){
  const r=rng(seed), wid=6+Math.floor(r()*3), curve=(r()-0.5)*0.05;
  const BARK=['#1a1028','#22142e','#2c1a38','#3a2242','#e08a70'], LEAF=['#140c22','#1c1230','#281a3c','#3a2650'];
  for(let y=Math.floor(crownY);y<baseY;y++){
    const cx=bx+Math.sin((y-crownY)*curve*2)*6, flare=y>baseY-14?(y-baseY+14)*0.5:0, w=wid+flare;
    for(let dx=-w/2;dx<=w/2;dx++){ const u=(dx+w/2)/w; set(cx+dx,y,u>0.88&&(y&1)?BARK[4]:ramp(BARK.slice(0,4),0.3+u*0.5,Math.round(cx+dx),y)); }
  }
  const frond=(ang,len)=>{ let x=bx, y=crownY, vx=Math.sin(ang), vy=-Math.cos(ang);
    for(let i=0;i<len;i++){ vy+=0.045; const m=Math.hypot(vx,vy); x+=vx/m; y+=vy/m; const t=i/len;
      set(x,y,LEAF[2]); if(i%2===0&&i>2){ const ll=Math.round(2+Math.sin(t*Math.PI)*3);
        for(let k=1;k<=ll;k++){ set(x+(vy/m)*k*0.7,y+k*0.9,ang>0&&k===ll?'#a85a5a':LEAF[1]); set(x-(vy/m)*k*0.7,y+k*0.9,LEAF[0]); } } } };
  const n=9+Math.floor(r()*3);
  for(let f=0;f<n;f++) frond(-1.5+f*(3/(n-1))+(r()-0.5)*0.2,24+r()*14);
}

// ── Background: dawn sky, the sea, giant Sentinel wreckage half-buried far out on the sands ──
function buildShoreBackground(){
  const sky=new Pix(320,200);
  const SKY=['#120e30','#1c1440','#2a1a52','#3e2260','#582a6a','#783470','#9a4274','#bc5476','#d86a76','#ec8a7a','#f8ac80','#ffcc90'];
  const NC=noise2(91,80);
  for(let y=0;y<200;y++) for(let x=0;x<320;x++){
    let c=ramp(SKY,Math.pow(y/116,1.25),x,y);
    const cl=NC(x/22,y/5)*0.7+NC(x/7,y/2.5)*0.3, band=Math.exp(-((y-70-Math.sin(x/50)*6)**2)/60)+Math.exp(-((y-92)**2)/30)*0.7;
    const d=(cl-0.45)*3*band; if(d>bay(x,y)) c=d>0.55?(y>80?'#ffc49a':'#f08a8a'):d>0.3?'#c86a82':'#8a4a78';   // thin clouds lit from below
    sky.set(x,y,c);
  }
  const SW=320, sea=new Pix(SW,200), SEA=['#2a1e4a','#3a2858','#523468','#6e4074','#94527a','#bc6a7e'];
  for(let y=113;y<200;y++) for(let x=0;x<SW;x++){
    const d=(y-113)/40; let c=ramp(SEA,1-d*0.9,x,y);
    if(((x*3+y*17)%23===0)&&hash2(x,y)<0.5) c='#c88a96';
    sea.wset(x,y,c);
  }
  // wreckage: never a whole Sentinel, only pieces sticking out of the sand far away
  const GW=720, gi=new Pix(GW,200), gr=rng(505), HAZE=[150,96,140];
  const mix=(c,f)=>{ const a=typeof c==='string'?hex(c):c; return [0,1,2].map(k=>Math.round(a[k]+(HAZE[k]-a[k])*f)); };
  const BODY=['#22142a','#2e1a32','#3a2238','#4a2c40'], RIM='#f0a070', RIM2='#c8705a';
  const gset=(x,y,c,f)=>gi.wset(x,y,mix(c,f));
  const sandTop=x=>120+Math.round(Math.sin(x/37)*2+Math.sin(x/11));
  const metal=(x,y,u,f,band)=>{ gset(x,y,u>0.85?RIM:u>0.7?RIM2:band?BODY[0]:ramp(BODY,0.2+u*0.7,x,y),f); };
  // the hand, reaching up out of the sand
  for(const [fx,h,lean] of [[64,30,-0.25],[76,40,-0.12],[88,42,0],[100,36,0.1]]){
    for(let k=0;k<h;k++){ const cx=fx+Math.sin(lean)*k-(k>h-8?(k-h+8)*0.6:0), cy=sandTop(fx)-k;
      for(let dx=-4;dx<=4;dx++){ if(cy>=sandTop(Math.round(cx+dx))) continue; metal(Math.round(cx+dx),Math.round(cy),(dx+4)/8,0.22,k%12<2); } } }
  for(let k=0;k<20;k++){ const cx=50-k*0.5, cy=sandTop(50)-k*0.8; for(let dx=-3;dx<=3;dx++) metal(Math.round(cx+dx),Math.round(cy),(dx+3)/6,0.22,k%10<2); }   // thumb
  // the head: a lantern housing buried to the chin, tilted, its great eye shut
  { const hx=300, hy=104, R=22, a=0.32, ca=Math.cos(a), sa=Math.sin(a);
    for(let y=hy-R-12;y<sandTop(hx)+2;y++) for(let x=hx-R-14;x<=hx+R+14;x++){
      if(y>=sandTop(x)) continue;
      const rx=(x-hx)*ca+(y-hy)*sa, ry=-(x-hx)*sa+(y-hy)*ca, d=Math.max(Math.abs(rx),Math.abs(ry));
      if(d>R){ if(Math.abs(rx)<4&&ry<-R&&ry>-R-8) metal(x,y,(rx+4)/8,0.18,false); continue; }        // the handle on top
      let c=d>R-4?null:ramp(['#2a1830','#3a2236','#4a2c3c'],0.4-ry/R*0.3,x,y);
      if(c===null){ metal(x,y,(rx/R+1)/2,0.18,false); continue; }
      // its eye: the same brass-rimmed lantern as our giant's, but this one is long dead,
      // lids shut for good, tarnished green, and cracked right across
      const ed=Math.hypot(rx,ry+1)+0.4, ER=10;
      const vg=ry>0&&hash2(Math.round(rx)+40,Math.round(ry*0.5)+40)<0.18+ry*0.03;            // verdigris dripping down the lower half
      const cu=rx-4, crack=cu>0&&cu<9&&Math.abs((ry+1)-(-cu*1.1+Math.round(Math.sin(cu*2.1))))<0.6;   // a short split from the rim into the upper lid
      if(ed<=ER+4){
        if(ed>ER+3) c='#0a0806';                                                       // outline
        else if(ed>ER+1) c=vg?'#4a7a62':'#9a8048';                                     // the brass rim, verdigris creeping over it
        else if(ed>ER) c='#140c08';
        else c=Math.abs(ry+1)<0.7?'#b89a58':(vg?'#2e5a4a':'#3e2c16');                 // the lids, sealed along their seam
        if(crack) c='#0a0806'; }
      gset(x,y,c,0.18); } }
  // a great arm arching out of the sand and back in
  for(let k=0;k<=120;k++){ const t=k/120, cx=430+t*120, cy=sandTop(430)+4-Math.sin(t*Math.PI)*46;
    for(let dy=-7;dy<=7;dy++){ const y=Math.round(cy+dy), x=Math.round(cx); if(y>=sandTop(x)) continue; metal(x,y,(-dy+7)/14*0.8+(t>0.5?0.2:0),0.26,k%14<2); } }
  // a foot, toe up, and a broken lantern frame lying on its side
  for(let y=78;y<130;y++) for(let x=632;x<662;x++){ if(y>=sandTop(x)) continue; const toe=y<92&&x<640; if(toe) continue; metal(x,y,(x-632)/30,0.3,(y%10)<2); }
  for(let y=104;y<124;y++) for(let x=180;x<210;x++){ if(y>=sandTop(x)) continue; const e=x<183||x>206||y<107; if(e) metal(x,y,(x-180)/30,0.32,false); }
  // creepers and flowers taking them over, gulls perched
  for(let v=0;v<30;v++){ const vx=[64,100,290,310,330,470,500,540,645][v%9]+gr()*16-8, L=4+gr()*12, top=60+gr()*50;
    for(let y=0;y<L;y++){ const x=Math.round(vx+Math.sin(y/3+v)), yy=Math.round(top+y); if(gi.get(((x%GW)+GW)%GW,yy)) gset(x,yy,y%3?'#3a4a3a':'#4a5a40',0.2); }
    if(gr()<0.7) gset(vx,top+L,gr()<0.5?'#ff9ab8':'#ffd890',0.1); }
  for(const [x,y] of [[88,77],[99,83],[548,87]]){ gset(x,y,'#f0e0e8',0.1); gset(x+1,y,'#f0e0e8',0.1); gset(x,y-1,'#d8c0d0',0.1); }
  for(let x=0;x<GW;x++) for(let y=sandTop(x);y<200;y++) gset(x,y,y===sandTop(x)?'#e8a888':ramp(DSAND,0.75-(y-120)/60,x,y),0.3);
  // the treeline on the dunes behind the beach
  const TW=480, tr=new Pix(TW,200), tset=(x,y,c)=>tr.wset(Math.round(x),Math.round(y),c);
  for(let x=0;x<TW;x++){ const top=146+Math.round(Math.sin(x/40)*5+Math.sin(x/13)*2);
    for(let y=top;y<200;y++) tset(x,y,y===top?'#d89884':ramp(DSAND,0.55-(y-top)/40,x,y));
    if(hash2(x,9)<0.12) for(let k=1;k<4+hash2(x,3)*5;k++) tset(x,top-k,'#2a1e34'); }
  for(const [bx,cy] of [[60,70],[200,58],[330,78],[420,64]]) dawnTree(tset,bx,152+Math.round(Math.sin(bx/40)*5),cy,bx*7);
  return { sky:sky.done(), layers:[ {img:sea.done(),f:0.04}, {img:gi.done(),f:0.12}, {img:tr.done(),f:0.3} ] };
}
const shoreProg=()=>Math.max(0,Math.min(1,camX/(WW-VW)));
function drawShoreBackground(bg,camX,camY){
  ctx.drawImage(bg.sky,0,0);
  const pr=shoreProg(), sx=250, sy=Math.round(124-pr*30), R=10;
  for(let r=34;r>R;r-=3){ ctx.fillStyle=`rgba(255,${170+(34-r)*2},120,${(0.05+(34-r)/34*0.12).toFixed(2)})`; ctx.beginPath(); ctx.arc(sx,sy,r,0,Math.PI*2); ctx.fill(); }
  for(let dy=-R;dy<=R;dy++){ const dx=Math.sqrt(R*R-dy*dy)|0; ctx.fillStyle=dy<-5?'#fff8e0':dy<3?'#ffe8a8':'#ffc878'; ctx.fillRect(sx-dx,sy+dy,dx*2,1); }
  drawShoreMountain(pr);                       // the mountain, rising ahead as the race nears its end
  bg.layers.forEach((L,i)=>{
    const w=L.img.width, off=Math.floor(camX*L.f)%w;
    for(let x=-off;x<VW;x+=w) ctx.drawImage(L.img,x,0);
    if(i===0){       // the sun's road on the water
      for(let y=114;y<150;y++){ const half=2+(y-114)*0.5; if(((y+(frame>>3))%3)===0) continue;
        for(let k=0;k<3;k++){ const xx=sx+Math.round((hash2(y,k+(frame>>4))-0.5)*half*2);
          ctx.fillStyle=y<124?'#fff0c0':(k&1?'#ffc890':'#f0a080'); ctx.fillRect(xx,y,2+(k&1),1); } }
    }
  });
  for(let k=0;k<3;k++){ const gx=((k*130+frame*(0.25+k*0.08)-camX*0.2)%420+420)%420-50, gy=40+k*12+Math.sin(frame*0.02+k*2)*5, f=((frame>>3)+k)&1;
    ctx.fillStyle='#2a1a34'; ctx.fillRect(gx|0,gy|0,1,1); ctx.fillRect((gx-1)|0,(gy-1+f)|0,1,1); ctx.fillRect((gx+1)|0,(gy-1+f)|0,1,1); ctx.fillRect((gx-2)|0,(gy-f)|0,1,1); ctx.fillRect((gx+2)|0,(gy-f)|0,1,1); }
}
// the light warms as you run towards the sunrise
function drawShoreTint(){
  const f=1-shoreProg();
  ctx.fillStyle=`rgba(30,18,80,${(0.04+f*0.16).toFixed(3)})`; ctx.fillRect(0,0,VW,VH);
}

// ── The race ──
const BLOOM_V=0.98, INTRO_LEN=230, COUNT_AT=130;
const WET_SPD=1.4, POOL_SPD=0.42;
let shoreRetry=false;
function makeShore(L){
  shoreMask(L);
  return {
    bx:-30, surge:0, started:false,
    intro:shoreRetry?INTRO_LEN-COUNT_AT:INTRO_LEN, skipReq:false, keyFree:false, banner:shoreRetry?999:0,
    lost:0, recoilT:0, flareT:0, flareX:0, aheadTold:false,
    spd:1, splashT:0,
    switches:L.switches.map((s,i)=>({...s,i,on:false})), locks:[false,false,false],
    crabs:L.ghosts.map((x,i)=>({x,hx:x,state:'out',t:0,dir:i&1?1:-1,anim:0})),
    nagAt:-999,
  };
}
const shoreLocksOpen=S=>S.locks.every(Boolean);
const jumpKey=()=>K['Space']||K['ArrowUp']||K['KeyW'];
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
function shoreCam(){ return Math.max(0,Math.min(WW-VW,P.x-190)); }   // he runs on the right third: you see what's chasing you
// ground speed: faster on wet sand, slow in a pool; kept through the air, so a hop keeps your pace
function shoreSpeed(){
  const S=S5; if(!S) return 1;
  if(P.grnd){ const x=P.x+5; S.spd=inPool(x)?POOL_SPD:inZone(x,LEVEL.wet)?WET_SPD:1; }
  return S.spd;
}
function shoreHold(S){
  camY=CAM_MAXY;
  if(S.intro>0){
    const t=INTRO_LEN-S.intro; S.intro--; S.banner++;
    if(!jumpKey()) S.keyFree=true;
    if(t>30&&t<COUNT_AT&&((S.keyFree&&jumpKey())||S.skipReq)){ S.intro=INTRO_LEN-COUNT_AT; S.banner=999; }
    S.skipReq=false;
    camX=shoreCam();
    if(t===40){ SND.sfx('rumble'); burst(40,262,'#ff8ac0',18); burst(40,262,'#7affe8',8); }
    if(t>40&&t<100) S.bx=-30+ease((t-40)/60)*50;          // it bursts out of the cave mouth
    if(t===COUNT_AT||t===COUNT_AT+33||t===COUNT_AT+66) SND.sfx('step');
    if(S.intro===0){ S.started=true; S.bx=Math.max(S.bx,20); SND.sfx('orb'); showToast('RUN! PULL ALL THREE LEVERS AS YOU PASS',200); }
    return true;
  }
  if(S.lost>0){
    S.lost++;
    const gx=Math.max(0,Math.min(WW-VW,LEVEL.cradle.x-200)); camX+=(gx-camX)*0.06;
    if(S.lost===30) SND.sfx('crash');
    if(S.lost>=230){ TL('reset','bloom'); shoreRetry=true; reset(); shoreRetry=false; showToast('~IT GOT THERE FIRST',150); }
    return true;
  }
  return false;
}
function updateShore(S){
  const L=LEVEL, CR=L.cradle;
  camY=CAM_MAXY;
  if(S.recoilT>0) S.recoilT--; if(S.flareT>0) S.flareT--;
  // the Bloom surges along the beach, a touch slower than you can run
  S.surge+=0.035;
  if(S.recoilT===0) S.bx+=BLOOM_V*(1+0.35*Math.sin(S.surge));
  if(S.bx>=CR.x-30&&!gameover){ S.lost=1; SND.sfx('rumble'); return; }
  // it eats the scrap it passes over: metal is what it wants
  for(const o of orbs){ if(!o.got&&o.x<S.bx-4&&!o.eaten){ o.eaten=true; o.got=false; o.y=-999; o.loose=false; burst(o.x+3,L.surf[Math.max(0,Math.round(o.x))]-6,'#ff8ac0',5); } }
  if(!S.aheadTold&&S.bx>P.x+30){ S.aheadTold=true; showToast('IT IS AHEAD OF YOU! FASTER!',180); }
  // levers on the old lantern posts
  for(const s of S.switches){
    if(!s.on&&ov(P.x,P.y,P.w,P.h,s.x-8,s.y-44,16,44)){
      s.on=true; S.locks[s.i]=true; S.flareT=40; S.flareX=s.x;
      SND.sfx('lever'); SND.sfx('orb'); burst(s.x,s.y-40,'#ffe8a0',14);
      const n=S.locks.filter(Boolean).length;
      showToast(n===3?'ALL THREE! THE GEAR IS FREE. NOW BEAT IT THERE':`LEVER ${n} OF 3. ONE CLAMP OPEN`,150);
    }
  }
  // splashing through pools
  if(P.grnd&&P.vx!==0&&inPool(P.x+5)&&(frame&7)===0){ burst(P.x+5,L.surf[Math.round(P.x+5)]-1,'#f0b49a',3); if((frame&15)===0) SND.sfx('splash'); }
  // ghost crabs
  for(const c of S.crabs){
    const d=Math.abs(P.x+5-c.x);
    if(c.state==='out'){ c.anim+=0.25; c.t++;
      if(c.t%90===0) c.dir=Math.random()<0.5?-1:1;
      if((c.t%90)<40){ c.x+=c.dir*0.7; if(Math.abs(c.x-c.hx)>24) c.dir=-Math.sign(c.x-c.hx); }
      if(d<40||c.x<S.bx+10){ c.state='dig'; c.t=0; burst(c.x,L.surf[Math.round(c.x)]-1,'#e2bc90',4); } }
    else if(c.state==='dig'){ if(++c.t>16){ c.state='hid'; c.t=200+Math.floor(Math.random()*120); } }
    else if(c.state==='hid'){ if(--c.t<=0&&d>70&&c.x>S.bx+40){ c.state='out'; c.t=1; } }
  }
}
function shoreBlocked(S){ return !shoreLocksOpen(S); }

// ── Drawing ──
function coralStem(x,y,r,t){
  rect(x-r-1,y-r-1,2*r+3,2*r+3,'#3a0a1e');
  rect(x-r,y-r,2*r+1,2*r+1,t>0.6?'#e8507a':'#c83a6a');
  rect(x-r,y-r,r+1,1,'#ff8aa8');
}
function drawBloom(S){
  const L=LEVEL, fx=Math.round(S.bx), x0=Math.max(Math.floor(camX)-8,-30), x1=Math.min(fx,Math.ceil(camX)+VW+8);
  // the mat it leaves behind: stems knotted over the sand, polyps glowing in the half light
  for(let x=x0;x<=x1;x++){ if(x<0) continue;
    const g=L.surf[x], back=fx-x, h=Math.min(10,3+back*0.15)+Math.sin(x*0.3)*2+Math.sin(x*0.11+S.surge)*1.5;
    for(let y=0;y<h;y++){ const c=(x*7+y*3)%11===0?'#ff8aa8':(y>h-2?'#e8507a':(x+y)&1?'#a8285a':'#c83a6a'); rect(x,g-1-y,1,1,c); }
    rect(x,g,1,1,'#3a0a1e');
    if(x%9===0){ const ty=g-h-4-Math.round(Math.abs(Math.sin(x*0.7+S.surge*0.5))*8); for(let y=g-h;y>ty;y--) rect(x+Math.round(Math.sin(y*0.4+x)),y,1,1,'#c83a6a'); rect(x-1,ty,3,2,(x>>3)&1?'#ff9ab8':'#ffd0e0'); }
    if(x%7===3&&Math.sin(frame*0.08+x)>0) rect(x,g-h+1,2,2,'#7affe8');
  }
  // the front: a heaving head of tendrils groping forward
  if(fx<camX-30||fx>camX+VW+40) return;
  const g=L.surf[Math.max(0,Math.min(L.w-1,fx))], recoil=S.recoilT>0;
  for(let k=0;k<7;k++) coralStem(fx-6+k*1.5,g-4-Math.round(Math.sin(k*0.9+S.surge*2)*3)-k%3*3,k<4?3:2,0.8);
  for(let j=0;j<6;j++){ const a=-0.9+j*0.32+Math.sin(frame*0.09+j)*0.25, len=recoil?4:10+(j%3)*5+Math.round(Math.sin(S.surge+j)*3);
    for(let k=1;k<=len;k++) rect(fx+Math.cos(a)*k,g-8+Math.sin(a)*k+Math.sin(k*0.6+frame*0.12)*1.2,1,1,k===len?'#ffd0e0':k<4?'#e8507a':'#ff8aa8'); }
  if(recoil&&(frame&2)) for(let k=0;k<5;k++) rect(fx-6+k*3,g-14+((frame+k*3)%10),1,1,'#ffb0c8');
}
function drawShoreWorld(S){
  const L=LEVEL, CR=L.cradle, x0=camX-8, x1=camX+VW+8;
  // shimmer on the pools
  for(const [a,w] of L.pools){ if(a+w<x0||a>x1) continue; const g=L.surf[a];
    for(let k=0;k<3;k++){ const xx=a+2+((k*11+(frame>>3))%(w-4)); rect(xx,g+1+(k&1),3,1,'#ffe8d0'); } }
  // the wet sand glistens: the fast ground
  for(const [a,b] of L.wet){ if(b<x0||a>x1) continue;
    for(let k=0;k<(b-a)/14;k++){ const xx=a+((k*37+(frame>>2))%(b-a)); if(((frame>>3)+k)%3) continue; rect(xx,L.surf[xx],3,1,'#fff0e0'); } }
  // lantern posts with their levers
  for(const s of S.switches){ if(s.x<x0-30||s.x>x1+30) continue;
    const x=s.x, y=s.y;
    rect(x-1,y-38,3,38,'#3a1a1a'); rect(x+1,y-38,1,38,'#c8705a');
    rect(x-5,y-48,11,10,'#140a0c'); rect(x-4,y-47,9,8,s.on?'#ffd27a':'#3a2a30');
    if(s.on) rect(x-2,y-45,5,4,'#ffffff'); else { rect(x-2,y-45,2,1,'#5a4a50'); rect(x+1,y-43,2,1,'#5a4a50'); }
    rect(x-6,y-50,13,2,'#6a321c'); rect(x,y-52,1,2,'#6a321c');
    rect(x+3,y-6,6,6,'#2a1810'); rect(x+3,y-6,6,1,'#8a6a40');
    const a=s.on?0.8:-0.6; for(let k=0;k<9;k++) rect(x+6+Math.sin(a)*k,y-6-Math.cos(a)*k,1,1,'#b8a8b8');
    rect(x+5+Math.sin(a)*9,y-7-Math.cos(a)*9,3,3,s.on?'#3ac84a':((frame>>3)&1?'#ff4a3a':'#a8281e'));
    if(!s.on&&P.x<x&&x-P.x<170){ const by=y-64+Math.round(Math.sin(frame*0.12)*2);
      ctx.fillStyle=(frame>>3)&1?'#ffd27a':'#ff8a3a'; for(let k=0;k<3;k++) ctx.fillRect(x-k,by-k,1+k*2,1); ctx.fillRect(x-1,by-6,3,4); }
  }
  // the cradle
  if(CR.x>x0-60&&CR.x<x1+60){
    const x=CR.x, y=CR.y, open=shoreLocksOpen(S);
    for(const px of [x-42,x+38]){ rect(px,y-40,4,40,'#3a1a14'); rect(px+3,y-40,1,40,'#c8705a'); }
    rect(x-44,y-44,88,5,'#4a2216'); rect(x-44,y-44,88,1,'#e08a70'); rect(x-44,y-40,88,1,'#1a0a08');
    const jaw=open?6:0;
    for(const sd of [-1,1]){ const jx=x+sd*29;
      rect(jx-3-jaw,y-39,2,12,'#6a321c'); rect(jx+2+jaw,y-39,2,12,'#6a321c'); if(!open) rect(jx-3,y-28,7,2,'#c4743a'); }
    for(let i=0;i<3;i++){ const lx=x-16+i*16, on=S.locks[i];
      rect(lx-2,y-50,5,6,'#140a0c'); rect(lx-1,y-49,3,4,on?'#3ae84a':((frame>>4)&1?'#e83a3a':'#8a2018')); }
  }
  drawBloom(S);
  if(S.lost>0){ const g=Math.min(1,S.lost/110);                  // it pours over the cradle
    for(let j=0;j<16;j++){ const sx=CR.x-30+j*4, len=Math.round(g*(16+(j*7)%20));
      for(let k=0;k<len;k++) coralStem(Math.round(sx+Math.sin(k*0.4+j)*4),Math.round(CR.y-2-k*1.4),1,0.8); } }
  for(const c of S.crabs){ if(c.state==='hid'||c.x<x0||c.x>x1) continue;
    const y=L.surf[Math.round(c.x)], sink=c.state==='dig'?Math.floor(c.t/4):0, f=Math.floor(c.anim)&1;
    if(sink>=4) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(c.x-6,y-10,12,10); ctx.clip();
    rect(c.x-3,y-3+sink,7,2,'#d8c0c0'); rect(c.x-2,y-4+sink,5,1,'#f0e0e0');
    rect(c.x-4,y-1+sink+f,1,1,'#b8a0a8'); rect(c.x+4,y-1+sink+(1-f),1,1,'#b8a0a8');
    rect(c.x-2,y-6+sink,1,2,'#b8a0a8'); rect(c.x+2,y-6+sink,1,2,'#b8a0a8'); rect(c.x-2,y-6+sink,1,1,'#1a1a1a'); rect(c.x+2,y-6+sink,1,1,'#1a1a1a');
    ctx.restore(); }
  // a lantern flaring as its lever is pulled
  if(S.flareT>0){ const r=(40-S.flareT)*4, a=S.flareT/40; ctx.strokeStyle=`rgba(255,220,140,${a.toFixed(2)})`; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(S.flareX,L.cradle.y-43,r,0,Math.PI*2); ctx.stroke(); ctx.lineWidth=1; }
}
function drawDayBeams(){}
function drawShoreOverlay(S){
  const box=(t,y,col)=>{ const w=textW(t)+8; ctx.fillStyle='rgba(4,8,18,0.82)'; ctx.fillRect((VW-w)>>1,y-3,w,11); pxc(t,y,col); };
  if(S.intro>0){ const t=INTRO_LEN-S.intro;
    if(t>60&&t<COUNT_AT){ box('SOMETHING WANTS THE LANDING GEAR TOO',112,'#ff8ac0'); if(t>85) box('RACE IT THERE',124,'#ffffff'); }
    if(t>=COUNT_AT){ const n=3-Math.floor((t-COUNT_AT)/33), s=4, w=(textW(String(n))+1)*s;
      if(n>0) pxs(String(n),(VW-w)>>1,72,s,['#ffffff','#ffe0a0','#f8b050','#d87028','#9a3c18']); }
    if(t>30&&t<COUNT_AT&&(frame>>4)&1) px(TOUCH?'JUMP TO SKIP':'SPACE TO SKIP',VW-60,186,'#8a7aa8');
  }
  if(S.lost>40) box('IT TOOK THE LANDING GEAR...',40,'#ff8ac0');
  if(S.lost>150){ ctx.fillStyle=`rgba(0,1,4,${Math.min(1,(S.lost-150)/60).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
  // where is it? an arrow at the edge when it's out of sight behind you
  if(!S.lost&&S.intro===0){ const sx=S.bx-camX;
    if(sx<-6){ const d=Math.round((P.x-S.bx)/10), y=150+Math.round(Math.sin(frame*0.15));
      ctx.fillStyle=(frame>>3)&1?'#ff8ac0':'#c83a6a'; for(let k=0;k<4;k++) ctx.fillRect(3+k,y-k,1,k*2+1);
      px(`${d}M`,10,y-2,'#ff8ac0'); } }
}
// the race on one track: you and the Bloom, both running at the gear on the right
function drawShoreHUD(S){
  const CR=LEVEL.cradle, y=12, x0=40, x1=268, X=v=>x0+Math.round((x1-x0)*Math.max(0,Math.min(1,v/CR.x)));
  ctx.fillStyle='rgba(4,8,18,0.75)'; ctx.fillRect(34,y,270,9);
  ctx.fillStyle='#2a3458'; ctx.fillRect(x0,y+4,x1-x0,1);
  const bt=X(S.bx); for(let x=x0;x<bt;x++){ rect(x,y+4,1,1,'#e8507a'); if((x*7)%5===0) rect(x,y+3-((x>>2)&1),1,1,'#ff8aa8'); }
  rect(bt-1,y+2,3,5,'#ff8ac0');
  const hx=X(P.x); rect(hx-1,y+2,3,3,'#e8eef8'); rect(hx,y+3,2,1,'#44ccff'); rect(hx,y+5,1,2,'#e8eef8');
  const gx=x1+6, gy=y+4; rect(gx-3,gy-3,7,7,'#c4743a'); rect(gx-1,gy-1,3,3,'#2a140e'); rect(gx-4,gy,9,1,'#c4743a'); rect(gx,gy-4,1,9,'#c4743a');
  for(let i=0;i<3;i++) rect(285+i*5,y+3,3,3,S.locks[i]?'#3ae84a':'#a8281e');
  if(S.bx>P.x&&(frame>>4)&1){ ctx.fillStyle='rgba(255,60,90,0.25)'; ctx.fillRect(34,y,270,9); }
}
function drawRockCovers(){}
