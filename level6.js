// ═══ Level 6: THE MOUNTAIN ═══
// From the beach to the snows, eye to eye with the Giant Sentinel. Gentle at the foot, cruel at the
// top: narrower ledges, taller steps, wind, ice, sky jellies that drift, air too thin to breathe.
// At the top the Giant Sentinel, which has climbed beside him all the way, blinks and opens its mouth to let him in.
const L6 = LEVEL = newLevel(720, 2400, {x:570, y:200});
L6.spawn = {x:40, y:2338};
L6.mountain = true;
const MT_A=y=>Math.max(0,Math.min(1,(2360-y)/2160));                     // 0 at the beach, 1 at the summit
const MT_C=y=>360-MT_A(y)*62, MT_H=y=>125-MT_A(y)*50;                   // the mountain's centre line and half-width
{
  const S=(x,y,w,h)=>L6.solids.push({x,y,w,h,t:'g'});
  const Pl=(x,y,w,o)=>{ const q={x,y,w,h:6,t:'p',...(o||{})}; L6.plats.push(q); return q; };
  const O=(x,top)=>L6.orbs.push({x,y:top-11});
  S(0,2360,720,40);                                                     // the beach at the foot
  // the route: a walker zig-zags up the face, steps taller and ledges narrower as it climbs
  const R=rng(616), route=[], RESTS=[2090,1810,1530,1250,970,750,530,330];
  let px=30, pw=150, py=2360, dir=1, ri=0, lastCr=false;
  for(let x=60;x<180;x+=40) O(x,2360);
  while(py>250){
    const a=MT_A(py);
    const rise=Math.min(50,Math.round(22+a*28+(R()-0.5)*8)), y=py-rise;
    const rest=ri<RESTS.length&&y<=RESTS[ri];
    const w=rest?72:Math.round(Math.max(30,84-a*52+(R()-0.5)*10));
    const gap=Math.round(Math.min(-16+a*36,27-rise*0.28)+(R()-0.5)*4);
    const lo=MT_C(y)-MT_H(y)+10, hi=MT_C(y)+MT_H(y)-10;
    let x=dir>0?px+pw+gap:px-gap-w;
    if(x<lo||x+w>hi){ dir=-dir; x=dir>0?px+pw+gap:px-gap-w; x=Math.max(lo,Math.min(hi-w,x)); }
    const snow=y<1150, drift=!rest&&!lastCr&&a>0.3&&R()<0.12+a*0.2, ice=!rest&&!drift&&snow&&R()<0.25+a*0.35;
    const q=Pl(x,y,w,{rest,ice,drift,a}); route.push(q); lastCr=drift;
    if(drift){ q.hx=x; q.amp=14+Math.round(R()*10); q.spd=0.016+R()*0.008; q.ph=R()*6.28; }
    if(rest){ ri++; for(let k=0;k<3;k++) O(x+12+k*20,y); }
    else if(R()<0.75) O(x+(w>>1)-3,y);
    px=x; pw=w; py=y;
  }
  // the summit: a snowy shelf running out to the giant's chin
  // the last step sits beside the summit shelf, not under it, so the way up is plain to see
  const last=route[route.length-1], lo=L6.orbs.findIndex(o=>o.y===last.y-11);
  if(lo>=0) L6.orbs.splice(lo,1);
  Object.assign(last,{x:200,y:248,w:42,ice:false,drift:false}); O(218,248);
  const top=Pl(242,200,206,{summit:true}); route.push(top);
  O(266,200); O(290,200); O(424,200);
  // the giant's head: brow and eye above, the jaw below; the mouth between is barred by its teeth
  S(440,14,280,136); S(440,200,280,74);
  L6.jaw={x:448,y:150,w:12,h:50,t:'g',home:150};
  L6.colliders=[...L6.solids, ...L6.plats, L6.jaw];
  L6.route=route;
  const rests=route.filter(q=>q.rest);
  L6.vents=rests.filter(q=>q.y<1000).map(q=>({x:q.x,y:q.y,w:q.w}));    // sheltered alcoves with warm vents: breathe here
  L6.eye={x:545,y:84};
}
LEVEL = L1;

// ── Terrain: the mountain face behind the ledges, the ledges, the giant's head ──
const MT_ROCK=['#2a2228','#3a3036','#4c4046','#605258','#76686c','#8e8084','#a89a9a'];
const MT_SNOW=['#7a88a8','#9aa8c4','#bcc8dc','#dce4f0','#f4f8ff'];
const MT_GRASS=['#1e4a2a','#2a6034','#3a7a3c','#5a9a48'];
const MT_ICE=['#4a7aa8','#6a9ac8','#9ac4e8','#d0ecff'];
const BRASS={BR:'#9a7438',HI:'#d8b060',DK:'#4a3216',OL:'#0a0806'};
function mtFace(x,y){         // is (x,y) on the mountain behind the route? ragged edges
  const h=MT_H(y)+Math.sin(y*0.045)*8+Math.sin(y*0.013+1)*12+Math.sin(x*0.3+y*0.2)*2+(y>2200?(y-2200)*1.6:0);
  if(y<240) return Math.abs(x-250)<(y-120)*1.2;                          // the peak above the summit shelf
  return Math.abs(x-MT_C(y))<h+20;
}
function buildMountainTerrain(L){
  const W=L.w, H=L.h, p=new Pix(W,H), N1=noise2(66,W), N2=noise2(67,W);
  const M=new Uint8Array(W*H); for(const r of L.solids) for(let y=r.y;y<r.y+r.h;y++) for(let x=r.x;x<r.x+r.w;x++) M[y*W+x]=1;
  // the face: grassy foothills, bare rock, then snow and ice; sunlight from the right
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){
    if(M[y*W+x]||x>=440&&y<280||!mtFace(x,y)) continue;
    const c=MT_C(y), sh=(x-c)/MT_H(y)*0.25, n=N1(x/9,y/7)*0.6+N2(x/4,y/4)*0.4, strata=Math.sin(y*0.21+N1(x/30,y/40)*6)>0.85;
    const snowLine=1150+N1(x/60,3)*50+Math.sin(x*0.05)*8, grassLine=1900+N1(x/20,9)*80;
    let col;
    if(y>grassLine) col=ramp(MT_GRASS,0.3+n*0.5+sh,x,y);
    else if(y>snowLine){ col=ramp(MT_ROCK,0.25+n*0.45+sh-(strata?0.2:0),x,y); if(hash2(x,y)<0.02) col=MT_ROCK[0]; }
    else { const rock=n<0.24-MT_A(y)*0.08||(y>snowLine-28&&bay(x,y)<(y-snowLine+28)/28); col=rock?ramp(MT_ROCK,0.3+n*0.5+sh,x,y):ramp(y<600?MT_ICE.concat(MT_SNOW.slice(3)):MT_SNOW,0.45+n*0.4+sh,x,y); }
    p.set(x,y,col);
  }
  // (the palms at the foot are their own layers now, nearer than the rock: see mtDepth)
  // the beach
  for(let y=2360;y<H;y++) for(let x=0;x<W;x++){ const d=y-2360; p.set(x,y,d===0?'#f6dca0':ramp(['#7a5634','#9a7044','#b88c56','#d4a868','#e8c47e'],0.9-d/40+(hash2(x,y)-0.5)*0.2,x,y)); }
  // ledges: a lip of rock under each one, capped with grass, rock, snow or ice
  for(const q of L.plats){ if(q.drift) continue; drawLedge(p,q,false); }
  return p.done();
}
function drawLedge(p,q,dyn){
  const set=dyn?(x,y,c)=>rect(x,y,1,1,c):(x,y,c)=>p.set(x,y,c);
  const depth=q.summit?20:10+Math.round((q.w%7)*0.6);
  for(let j=0;j<depth;j++){ const inset=q.summit?Math.max(0,j-8)*2:Math.round(j*j/depth*0.9);
    for(let x=q.x+inset;x<q.x+q.w-inset;x++){
      const lx=x-q.x, edge=x===q.x+inset||x===q.x+q.w-inset-1||j===depth-1;
      let c=edge?'#0a080c':ramp(MT_ROCK,0.65-j/depth*0.4+(lx/q.w)*0.2+(hash2(x,j+q.y)-0.5)*0.2,x,q.y+j);
      if(j<2){ c=q.ice?MT_ICE[3-j*2]:q.y<1150||q.summit?MT_SNOW[4-j]:q.y>1900?MT_GRASS[3-j]:MT_ROCK[6-j]; }
      else if(j<4&&q.ice) c=MT_ICE[1];
      set(x,q.y+j,c);
    } }
  if(q.ice) for(let x=q.x+3;x<q.x+q.w-3;x+=5) for(let k=0;k<3+((x*3)%4);k++) set(x,q.y+depth-2+k,k>1?'#9ac4e8':'#d0ecff');   // icicles
}
function mtTree(p,bx,baseY,crownY,seed){
  const r=rng(seed||bx*13), set=(x,y,c)=>p.set(Math.round(x),Math.round(y),c);
  for(let y=crownY;y<baseY;y++) for(let dx=-3;dx<=3;dx++) set(bx+dx+Math.sin((y-crownY)*0.05)*3,y,ramp(['#3a2418','#5a3820','#7a4e2a','#9a6a3a'],0.2+(dx+3)/7*0.7,bx+dx,y));
  for(let f=0;f<10;f++){ let x=bx, y=crownY, a=-1.5+f*0.33+(r()-0.5)*0.2, vx=Math.sin(a), vy=-Math.cos(a), len=22+r()*12;
    for(let i=0;i<len;i++){ vy+=0.045; const m=Math.hypot(vx,vy); x+=vx/m; y+=vy/m; set(x,y,MT_GRASS[2]);
      if(i%2===0&&i>2) for(let k=1;k<=3;k++){ set(x+(vy/m)*k*0.7,y+k*0.9,MT_GRASS[3]); set(x-(vy/m)*k*0.7,y+k*0.9,MT_GRASS[1]); } } }
}

// ── The sky: the higher he climbs, the deeper the blue, the whiter the sun, the lower the clouds ──
// the Giant Sentinel: drawn behind the mountain, it rises with him and settles at the summit
function buildGiant(){
  const p=new Pix(280,1700), N1=noise2(66,720), N2=noise2(67,720), set=(x,y,c)=>{ if(y>=0&&y<1700&&x>=440&&x<720) p.set(x-440,y,c); };
  // the giant's head: a colossal lantern housing, weathered brass, snow on its crown, icicles under the brow
  for(let y=4;y<274;y++) for(let x=440;x<720;x++){
    if(y>=150&&y<200){ if(x>=460){ const d=(x-460)/260; set(x,y,ramp(['#030204','#0a0608','#140c10','#1e1418'],0.5-d*0.4+(y-150)/120,x,y)); } continue; }   // the mouth
    const lx=x-440, edge=lx===0||y===4||y===273;
    let col=edge?BRASS.OL:(lx<14?BRASS.DK:(N1(x/6,y/6)<0.3?'#6a5030':BRASS.BR));
    if(!edge&&(y-4)%26<2) col=BRASS.HI;
    if(!edge&&lx%40===20&&(y%13)===6) col=BRASS.HI;                     // rivets
    if(!edge&&N2(x/3,y/8)<0.18) col='#3a6a5a';                          // verdigris streaks
    if(y<4+8+Math.round(Math.sin(x*0.2)*2)) col=y<6?BRASS.OL:MT_SNOW[4-(y&1)];   // snow on the crown
    if(y>=200&&y<274&&(lx%18<2)) col=BRASS.DK;                          // the jaw's grille
    set(x,y,col);
  }
  for(let x=462;x<720;x+=7){ const len=3+Math.floor(hash2(x,1)*9); for(let k=0;k<len;k++) set(x+(k>len-3?0:0),150+k,k<len-2?'#d0ecff':'#9ac4e8'); }   // icicles
  // its neck and collar, reaching down into the clouds
  for(let y=274;y<1700;y++) for(let x=500;x<690;x++){ const f=(y-1150)/550; if(f>0&&f>bay(x,y)) continue;
    const lx=x-500; set(x,y,lx<3||lx>186?BRASS.OL:(y%30<3?BRASS.HI:lx<26?BRASS.DK:(N1(x/6,y/9)<0.3?'#6a5030':BRASS.BR))); }
  return p.done();
}
const MT_BANDS=[1780,1220,700];                                          // cloud layers, by altitude
function buildMountainBackground(){
  const lerpC=(a,b,t)=>{ const A=hex(a), B=hex(b); return '#'+[0,1,2].map(k=>Math.round(A[k]+(B[k]-A[k])*t).toString(16).padStart(2,'0')).join(''); };
  const KEYS=[[0,'#4a8ad8','#ffd6a4'],[0.45,'#2a66cc','#b4dcf8'],[0.75,'#142c86','#7eb2ec'],[1,'#040724','#4670c0']];
  const at=t=>{ let i=0; while(i<KEYS.length-2&&t>KEYS[i+1][0]) i++; const [t0,a0,b0]=KEYS[i], [t1,a1,b1]=KEYS[i+1], u=(t-t0)/(t1-t0); return [lerpC(a0,a1,u),lerpC(b0,b1,u)]; };
  const skies=[];
  for(let k=0;k<=6;k++){ const [top,hor]=at(k/6), pal=[0,1,2,3,4,5,6,7].map(i=>lerpC(top,hor,i/7)), p=new Pix(320,200);
    for(let y=0;y<200;y++) for(let x=0;x<320;x++) p.set(x,y,ramp(pal,Math.pow(y/200,0.8),x,y));
    skies.push(p.done()); }
  const strip=seed=>{ const W=640, p=new Pix(W,52), N=noise2(seed,W);
    for(let x=0;x<W;x++){ const top=Math.round(14+N(x/26,0)*18+N(x/8,3)*6);
      for(let y=top;y<52;y++){ const d=y-top; p.wset(x,y,d<1?'#ffffff':d<4?'#f0f4fc':ramp(['#9aaccb','#b4c4de','#d0dcee','#e8eef8'],0.95-d/30+(N(x/5,y/4)-0.5)*0.3,x,y)); } }
    return p.done(); };
  const range=(()=>{ const W=640, p=new Pix(W,60), N=noise2(77,W);
    for(let x=0;x<W;x++){ const top=Math.round(18+N(x/40,0)*30+N(x/9,2)*8);
      for(let y=top;y<60;y++) p.wset(x,y,y-top<4?'#e8f0fa':ramp(['#3a4a78','#4a5c8a','#5a6e9c'],0.6-(y-top)/60,x,y)); }
    return p.done(); })();
  return { skies, clouds:[strip(81),strip(82),strip(83)], range, giant:buildGiant() };
}
const mtAlt=()=>1-Math.max(0,Math.min(1,camY/CAM_MAXY));
function drawMountainBackground(bg,camX,camY){
  const alt=mtAlt(), f=alt*6, i=Math.min(5,Math.floor(f));
  ctx.drawImage(bg.skies[i],0,0); ctx.globalAlpha=f-i; ctx.drawImage(bg.skies[i+1],0,0); ctx.globalAlpha=1;
  const st=Math.max(0,(alt-0.62)/0.38);                                  // stars in the thin air
  if(st>0) for(let k=0;k<40;k++){ const sx=(k*83+11)%320, sy=(k*47+7)%110; if(hash2(k,3)>st) continue;
    ctx.fillStyle=Math.sin(frame*0.06+k)>0.5?'#ffffff':'#8899cc'; ctx.fillRect(sx,sy,1,1); }
  // the sun: climbing, shrinking, whitening
  const sx=244, sy=Math.round(84-alt*58), R=Math.round(12-alt*4);
  for(let r=R+22;r>R;r-=3){ ctx.fillStyle=`rgba(255,${200+alt*50|0},${130+alt*110|0},${(0.04+(R+22-r)/22*(0.14-alt*0.06)).toFixed(3)})`; ctx.beginPath(); ctx.arc(sx,sy,r,0,Math.PI*2); ctx.fill(); }
  for(let dy=-R;dy<=R;dy++){ const dx=Math.sqrt(R*R-dy*dy)|0; ctx.fillStyle=alt>0.6?'#ffffff':dy<0?'#fffbe8':'#ffe8b0'; ctx.fillRect(sx-dx,sy+dy,dx*2,1); }
  // the horizon sinks as he climbs: far ranges, then the sea
  const hy=Math.round(118+alt*58);
  const off=Math.floor(camX*0.05)%640; for(let x=-off;x<VW;x+=640) ctx.drawImage(bg.range,x,hy-50+Math.round(alt*12));
  const g=ctx.createLinearGradient(0,hy,0,VH); g.addColorStop(0,alt>0.5?'#6a94cc':'#9ad0e8'); g.addColorStop(1,alt>0.5?'#1a3468':'#2a78b0');
  ctx.fillStyle=g; ctx.fillRect(0,hy+10,VW,VH-hy-10);
  drawMountainFar();
  if(M6) drawGiant(bg,M6);
  // cloud layers: above him at first, then level with him, then a deck far below
  const cy=camY+100;
  for(let b=0;b<MT_BANDS.length;b++){ const d=cy-MT_BANDS[b], y=Math.round(hy-d*0.32-30); if(y>VH||y<-52) continue;
    const img=bg.clouds[b], ox=Math.floor(frame*0.08*(b+1)+camX*0.12*(b+1))%640;
    for(let x=-ox;x<VW;x+=640) ctx.drawImage(img,x,y);
    const fa=Math.max(0,Math.min(1,-d/90)); if(fa>0&&y+51<VH){ ctx.globalAlpha=fa; ctx.fillStyle='#e8eef8'; ctx.fillRect(0,y+51,VW,VH-y-51); ctx.globalAlpha=1; } }
}
const mtEase=k=>k*k*(3-2*k);
function mtGiantPose(S){               // beside him, just off the ridge's shoulder; at the very end it settles into its place
  const e=S.gk, feet=2300-1970*e, lead=e<0.3?230*Math.pow(1-e/0.3,2)-10:-10;
  const eyeY=feet-40+lead, eyeX=MT_C(eyeY)+MT_H(eyeY)+22;
  const sxFree=eyeX-0.3*camX-119, syFree=eyeY-camY;                    // a little parallax: it is further away than the rock
  const w=mtEase(Math.max(0,Math.min(1,(e-0.86)/0.14)));
  const sx=sxFree+(545-camX-sxFree)*w, sy=syFree+(84-camY-syFree)*w;
  return {tx:Math.round(sx-545), ty:Math.round(sy-84)};
}
function drawGiant(bg,S){
  const {tx,ty}=mtGiantPose(S); if(ty+4>VH) return;
  ctx.save(); ctx.translate(tx,ty); ctx.drawImage(bg.giant,440,0); drawGiantFace(S,tx,ty); ctx.restore();
}
// ── Depth at the foot: like the jungle, the palms stand at their own distances ──
// far: low green foothills with little palms, behind the mountain, sliding slowly
// near: tall palms in front of the rock face (but behind him), sliding faster than the rock
// fore: dark ferns along the bottom of the screen, in front of everything, fastest of all
let MT_DEPTH=null;
function mtDepth(){
  if(MT_DEPTH) return MT_DEPTH;
  const palm=(seed,h,shade)=>{ const p=new Pix(96,h+40); mtTree(p,48,h+40,40,seed); const cv=p.done();
    if(shade){ const g=cv.getContext('2d'); g.globalCompositeOperation='source-atop'; g.fillStyle=shade; g.fillRect(0,0,cv.width,cv.height); }
    return cv; };
  // the far foothills: a rolling green strip, tiled, with small palms on its crest
  const W=640, fh=new Pix(W,70), N=noise2(91,W);
  const top=x=>Math.round(22+N(x/40,1)*18+Math.sin(x/W*Math.PI*4)*6);
  for(let x=0;x<W;x++){ const t=top(x); for(let y=t;y<70;y++) fh.set(x,y,ramp(['#2a5a3a','#3a6e44','#4a8250','#5a9058'],0.75-(y-t)/50+(hash2(x,y)-0.5)*0.25,x,y)); }
  const farPalms=[40,150,230,380,470,590].map((x,i)=>({x, y:top(x)+4, img:palm(300+i,46+(i*13)%20,'rgba(90,150,170,0.45)')}));
  const near=[[30,118],[300,104],[505,124],[700,110]].map(([x,h],i)=>({x, h, img:palm(200+i,h,'rgba(8,28,24,0.28)')}));
  // the ferns: clumps of arching dark fronds with leaflets, tiled, with sand showing between
  const FW=900, fe=new Pix(FW,46), R=rng(95);
  for(let c=10;c<FW;c+=26+Math.floor(R()*30)){ const n=4+Math.floor(R()*3), hgt=20+R()*16;
    for(let f=0;f<n;f++){ const a=-1.15+f*(2.3/(n-1))+(R()-0.5)*0.2; let x=c, y=46, vx=Math.sin(a), vy=-Math.cos(a)*1.4; const len=hgt*(1-Math.abs(a)*0.3);
      for(let i=0;i<len;i++){ vy+=0.035; const m=Math.hypot(vx,vy), ux=vx/m, uy=vy/m; x+=ux; y+=uy;
        fe.wset(x,y,'#0a2012');
        const leaf=Math.min(4,1+i*0.25)*(1-i/len*0.6);
        if(i>2&&i%2===0) for(let k=1;k<=leaf;k++){ fe.wset(x-uy*k,y+ux*k+k*0.6,'#123018'); fe.wset(x+uy*k,y-ux*k+k*0.6,k===1?'#1e4a26':'#163a1e'); } } } }
  for(let y=42;y<46;y++) for(let x=0;x<FW;x++) if(hash2(x,y)<0.3+(y-42)*0.2) fe.wset(x,y,'#0a2012');
  return MT_DEPTH={fh:fh.done(), farPalms, near, fern:fe.done()};
}
const mtRefX=()=>Math.max(0,Math.min(WW-VW,SPAWN.x-VW/2));          // where the camera starts: every layer lines up there
const mtPX=(wx,f)=>Math.round(wx-camX+(camX-mtRefX())*(1-f));
const mtPY=(wy,f)=>Math.round(wy-camY+(camY-CAM_MAXY)*(1-f));
function drawMountainFar(){                            // in the background, behind the rock
  const D=mtDepth(), f=0.55, y=mtPY(2318,f); if(y>VH) return;
  const ox=((Math.round(camX*f*0.6))%640+640)%640;
  for(let x=-ox;x<VW;x+=640){ ctx.drawImage(D.fh,x,y);
    for(const q of D.farPalms){ const sx=x+q.x-48; if(sx>-96&&sx<VW) ctx.drawImage(q.img,sx,y+q.y-q.img.height+2); } }
  ctx.fillStyle='#5a9058'; ctx.fillRect(0,y+70,VW,Math.max(0,VH-y-70));
}
function drawMountainNear(){                           // in front of the rock, and of him: he walks behind the palms
  const D=mtDepth(), f=1.3;
  for(const q of D.near){ const sx=mtPX(q.x,f)-48, sy=mtPY(2362,f)-q.img.height;
    if(sx>VW||sx<-96||sy>VH) continue; ctx.drawImage(q.img,sx,sy); }
}
function drawMountainFore(){                           // in front of everything
  const D=mtDepth(), f=1.7, y=mtPY(2398,f)-46; if(y>VH) return;
  const ox=((Math.round(camX*f))%900+900)%900;
  for(let x=-ox;x<VW;x+=900) ctx.drawImage(D.fern,x,y);
}
// warm light at the foot, hard cold light at the top
function drawMountainTint(){
  const a=mtAlt();
  ctx.fillStyle=`rgba(255,190,120,${(0.07*(1-a)).toFixed(3)})`; ctx.fillRect(0,0,VW,VH);
  ctx.fillStyle=`rgba(120,150,255,${(0.11*a).toFixed(3)})`; ctx.fillRect(0,0,VW,VH);
}

// ── Runtime ──
const MT_COLS=[{n:'RED',c:'#ff4a4a',d:'#7a1818',r:1},{n:'BLUE',c:'#4aa0ff',d:'#183a7a',r:1.26},{n:'GREEN',c:'#5aff7a',d:'#1a6a2a',r:1.5},{n:'YELLOW',c:'#ffe04a',d:'#7a6018',r:1.68}];
const GUST_P=280, THIN_Y=900;
function makeMountain(L){
  L.jaw.y=L.jaw.home;
  for(const q of L.plats) if(q.drift) q.x=q.hx;
  return { open:0, opening:false, greet:0, eye:0,
    breath:1, out:0, shelter:null, gt:Math.floor(Math.random()*GUST_P), gdir:1, hints:{}, gk:0, ptop:L.spawn.y+22, blink:0, met:false };
}
const mtHint=(S,k,msg,d)=>{ if(!S.hints[k]){ S.hints[k]=true; showToast(msg,d||170); } };
const inVent=S=>LEVEL.vents.find(v=>P.x+5>=v.x-4&&P.x+5<=v.x+v.w+4&&P.y+P.h<=v.y+1&&P.y+P.h>v.y-40);
function mtOnIce(){ return P.grnd&&LEVEL.plats.some(q=>q.ice&&P.x+P.w>q.x&&P.x<q.x+q.w&&Math.abs(P.y+P.h-q.y)<1); }
function mtGust(S){ const ph=S.gt%GUST_P; return {warn:ph<60, s:ph>=60&&ph<150?Math.sin((ph-60)/90*Math.PI):0}; }
const mtWindAlt=()=>Math.max(0,Math.min(1,(1500-P.y)/1100))*Math.max(0,Math.min(1,(P.y+P.h-300)/80));   // calm from the last vent to the summit
function mountainWind(){
  const S=M6; if(!S||S.out||inVent(S)) return 0;
  const a=mtWindAlt(); if(a<=0) return 0;
  if(P.chute) return S.gdir*a*(mtGust(S).s*1.6+0.25);                     // an open canopy is a sail
  return S.gdir*mtGust(S).s*a*(P.grnd?(mtOnIce()?0.75:0.4):0.8);
}
function mountainHold(S){
  if(S.out>0){ S.out++;
    if(S.out===60){ const v=S.shelter||LEVEL.vents[0]; Object.assign(P,{x:v.x+v.w/2-5,y:v.y-P.h,vx:0,vy:0,chute:false,fold:0,push:0}); S.breath=1; }
    if(S.out>=110) S.out=0;
    camX+=(P.x-VW/2-camX)*0.2; camY+=(P.y-VH*0.55-camY)*0.2; camX=Math.max(0,Math.min(WW-VW,camX)); camY=Math.max(0,Math.min(CAM_MAXY,camY));
    return true; }
  return false;
}
function updateMountain(S){
  const L=LEVEL;
  S.gt++; if(S.gt%GUST_P===0) S.gdir=Math.random()<0.5?-1:1;
  if(mtWindAlt()>0&&mtGust(S).warn) mtHint(S,'wind','WIND! WATCH THE BLOWING SNOW');
  if(mtOnIce()) mtHint(S,'ice','ICE! YOU WILL SLIDE');
  if(P.chute&&mtWindAlt()>0.25&&mtGust(S).s>0.5) mtHint(S,'sail','THE WIND HAS YOUR CHUTE! PRESS DOWN TO CUT LOOSE',200);
  if(frame%20===0) SND.mountainAir(Math.max(0,Math.min(1,(2360-P.y-P.h)/2160)),S.breath);
  // sky jellies: flat drifting jellyfish that carry him across the gaps
  for(const q of L.plats){ if(!q.drift) continue;
    const nx=q.hx+Math.sin(S.gt*q.spd+q.ph)*q.amp, dx=nx-q.x;
    if(P.grnd&&Math.abs(P.y+P.h-q.y)<1&&P.x+P.w>q.x&&P.x<q.x+q.w){ P.x=Math.max(0,Math.min(WW-P.w,P.x+dx)); mtHint(S,'drift','A SKY JELLY. IT WILL CARRY YOU'); }
    q.x=nx; }
  // the giant rises behind the mountain as he climbs, and settles at the top to meet him
  S.ptop=Math.min(S.ptop,P.y+P.h);
  const gk=Math.max(0,Math.min(1,(2300-S.ptop)/(2300-330)));
  S.gk+=(gk-S.gk)*0.015; if(gk>=1&&S.gk>0.998) S.gk=1;
  if(S.gk>0.3&&S.eye===0){ SND.sfx('rumble'); mtHint(S,'giant','~THE GIANT IS CLIMBING WITH YOU',200); }
  if(S.gk>0.3) S.eye=Math.min(1,S.eye+0.01);
  if(!S.met&&P.grnd&&Math.abs(P.y+P.h-200)<1&&S.gk>=1){ S.met=true; S.blink=16; S.greet=150; SND.sfx('rumble'); showToast('~THE GIANT LOOKS AT YOU FOR A LONG MOMENT...',140); }
  if(S.greet>0&&--S.greet===0){ S.opening=true; SND.sfx('rumble'); showToast('~THE GIANT OPENS ITS MOUTH',180); }   // a blink, a pause, then it lets him in
  if(S.blink>0) S.blink--;
  // thin air: breathe at the warm vents
  const v=inVent(S);
  if(v){ S.breath=Math.min(1,S.breath+0.012); if(v.y<THIN_Y+80) S.shelter=v; }
  else if(P.y<THIN_Y){ mtHint(S,'air','THE AIR IS THIN. BREATHE AT THE WARM VENTS',200);
    S.breath-=(THIN_Y-P.y)/700/(16*60);
    if(S.breath<0.3&&frame%40===0) SND.sfx('o2');
    if(S.breath<=0){ S.breath=0; S.out=1; SND.sfx('drop'); showToast('~THE AIR IS TOO THIN... YOU PASS OUT',150); } }
  else S.breath=Math.min(1,S.breath+0.004);
  if(S.opening&&S.open<1){ S.open=Math.min(1,S.open+1/90); if(frame%10===0) SND.sfx('step'); if(S.open>=1){ L.jaw.y=-9999; SND.sfx('crash'); } }
}

// ── Drawing ──
function drawJelly(x,y,C,t){
  const pu=Math.sin(t*0.15)*1;
  for(let dy=-4;dy<=0;dy++){ const w=Math.round(Math.sqrt(16-dy*dy)*1.2+pu); rect(x-w,y+dy,w*2+1,1,dy<-2?'#ffffff':C.c); }
  for(let k=-3;k<=3;k+=2) for(let j=1;j<5;j++) rect(x+k+Math.round(Math.sin(t*0.2+j+k)*0.8),y+j,1,1,j<3?C.c:C.d);
  ctx.fillStyle=C.c; ctx.globalAlpha=0.18; ctx.beginPath(); ctx.arc(x,y-2,8,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
}
function drawSkyJelly(q){             // a wild cousin of his parachute: the same glowing membrane and tendrils, flattened into a raft
  drawCanopy(q.x+q.w/2, q.y, q.w-1, 5, 7, null);
}
function drawMountainWorld(S){
  const L=LEVEL, y0=camY-30, y1=camY+VH+30;
  for(const q of L.plats) if(q.drift&&q.y>y0&&q.y<y1) drawSkyJelly(q);
  for(const v of L.vents){ if(v.y<y0||v.y>y1) continue;                  // warm vents in rock alcoves
    for(let x=v.x-4;x<v.x+v.w+4;x++){ const u=(x-v.x+4)/(v.w+8), h=Math.round(Math.sqrt(Math.max(0,1-(2*u-1)**2))*40); if(h<2) continue; ctx.globalAlpha=0.55; rect(x,v.y-h,1,h,'#1a1216'); ctx.globalAlpha=1; rect(x,v.y-h-2,1,2,'#2a2228'); rect(x,v.y-h,1,1,'#ff9a4a'); }
    for(let k=0;k<3;k++) rect(v.x+v.w/2-6+k*5,v.y-1,3,1,'#ff9a4a');
    for(let k=0;k<8;k++){ const t=(frame*0.5+k*13)%60, sx=v.x+v.w/2+Math.sin(t*0.1+k)*5, sy=v.y-2-t*0.7; ctx.globalAlpha=1-t/60; rect(sx,sy,2,2,'#f0f0f8'); }
    ctx.globalAlpha=1; }
}
function drawGiantFace(S,tx,ty){
  const L=LEVEL;
  // the teeth, grinding up into the head
  const o=Math.round(S.open*50);
  ctx.save(); ctx.beginPath(); ctx.rect(440,150,30,50); ctx.clip();
  for(let k=0;k<4;k++){ const ty=150+k*12.5-o; rect(444,ty,18,12,BRASS.OL); rect(445,ty+1,16,10,BRASS.BR); rect(445,ty+1,16,2,BRASS.HI); rect(445,ty+9,16,2,BRASS.DK); }
  ctx.restore();
  // the eye: a great lantern waking, its slit pupil following him
  const ex=L.eye.x, ey=L.eye.y, R=30, lid=1-S.eye*(S.blink>0?Math.abs(S.blink-8)/8:1);
  drawSentinelEye(ex,ey,R,{dx:(P.x-camX-ex-tx)*0.06, dy:(P.y-camY-ey-ty)*0.05, lid});
}
// snow, wind, the fog inside the cloud layers, and blacking out
function drawMountainOverlay(S){
  const a=mtAlt(), wa=mtWindAlt(), gs=mtGust(S);
  if(a>0.45) for(let k=0;k<Math.round((a-0.45)*70);k++){ const sx=((k*53+frame*(0.3+(k&3)*0.15)+S.gdir*gs.s*frame*0)%340+340)%340-10, sy=(k*97+frame*(0.6+(k&1)*0.4))%200;
    rect(sx,sy,1,1,k&1?'#ffffff':'#dce4f0'); }
  if(wa>0&&(gs.warn||gs.s>0)){ const n=Math.round(wa*(gs.warn?10:28));
    for(let k=0;k<n;k++){ const len=6+(k%5)*4, sy=(k*37+((frame*3)>>2))%190, sx=((S.gdir>0?frame*6:-frame*6)+k*71)%(VW+60);
      ctx.fillStyle=gs.warn?'rgba(255,255,255,0.35)':'rgba(255,255,255,0.6)'; ctx.fillRect(((sx%(VW+60))+VW+60)%(VW+60)-30,sy,len,1); } }
  for(const b of MT_BANDS){ const d=Math.abs(P.y-b+40); if(d>80) continue; const f=1-d/80;
    ctx.fillStyle=`rgba(232,238,248,${(f*0.3).toFixed(2)})`; ctx.fillRect(0,0,VW,VH);
    for(let k=0;k<6;k++){ const yy=(k*41+(frame>>1))%200, xx=((frame*0.4*(k+1)+k*90)%(VW+80))-40; ctx.fillStyle=`rgba(255,255,255,${(f*0.25).toFixed(2)})`; ctx.fillRect(xx,yy,60,6); } }
  if(S.out>0){ const t=S.out, al=t<60?t/60:Math.max(0,(110-t)/50); ctx.fillStyle=`rgba(0,0,0,${al.toFixed(2)})`; ctx.fillRect(0,0,VW,VH);
    if(t>20&&t<80) pxc('YOU WAKE BY THE LAST VENT...',96,'#8adfff'); }
}
function drawMountainHUD(S){
  // breath
  if(P.y<THIN_Y+60||S.breath<1){ const x=120, y=13, w=80, lo=S.breath<0.3, fl=lo&&(frame>>3)&1;
    ctx.fillStyle='rgba(4,8,18,0.75)'; ctx.fillRect(x-30,y-1,w+34,8);
    px('BREATH',x-28,y,lo?(fl?'#ff5a4a':'#ffb0a0'):'#dce4f0');
    ctx.fillStyle='#1a2030'; ctx.fillRect(x+2,y,w,5); ctx.fillStyle=lo?(fl?'#ff3a2a':'#c84a3a'):'#e8f0ff'; ctx.fillRect(x+2,y,Math.round(w*S.breath),5); }
  // altitude
  const m=Math.round((2360-Math.min(2360,P.y+P.h))*1.85); px(`${m}M`,4,14,'#dce4f0');
}
