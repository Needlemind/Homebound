// Amiga-style title screen (chrome logo, raster bars, sine scroller).
const GAME_TITLE = 'HOMEBOUND';
const GAME_SUB = 'STRANDED ON AN ALIEN WORLD';

// ── Chrome logo ──
let FONT_OK=false, LOGO=null;
function buildLogo(text){
  const S=4; let mask, mw, mh;
  if(FONT_OK){
    const t=document.createElement('canvas'); t.width=text.length*8+4; t.height=10;
    const g=t.getContext('2d'); g.font='8px "Press Start 2P"'; g.textBaseline='top'; g.fillStyle='#fff'; g.fillText(text,0,1);
    const d=g.getImageData(0,0,t.width,t.height).data; mw=t.width; mh=t.height;
    mask=(x,y)=>x>=0&&y>=0&&x<mw&&y<mh&&d[(y*mw+x)*4+3]>127;
  } else {
    const rows=[]; let x0=0; const grid={};
    for(const ch of text){ const r=(F[ch]||F[' ']).split(','); r.forEach((row,ry)=>{ for(let rx=0;rx<row.length;rx++) if(row[rx]==='1'){ for(let a=0;a<2;a++)for(let b=0;b<2;b++) grid[(x0+rx)*2+a+','+(ry*2+b)]=1; } }); x0+=r[0].length+1; }
    mw=x0*2; mh=10; mask=(x,y)=>!!grid[x+','+y];
  }
  let minx=1e9,maxx=-1,miny=1e9,maxy=-1;
  for(let y=0;y<mh;y++) for(let x=0;x<mw;x++) if(mask(x,y)){minx=Math.min(minx,x);maxx=Math.max(maxx,x);miny=Math.min(miny,y);maxy=Math.max(maxy,y);}
  const LW=(maxx-minx+1)*S, LH=(maxy-miny+1)*S, W=LW+7, H=LH+7;
  const M=(X,Y)=>X>=0&&Y>=0&&X<LW&&Y<LH&&mask(minx+Math.floor(X/S),miny+Math.floor(Y/S));
  const SKY=['#1a1050','#2a3a9a','#4a7ad8','#8ac4f8','#d8f4ff','#ffffff'];
  const EARTH=['#2a0c14','#5a1c18','#9a3c18','#d87028','#f8b050','#fff0b0'];
  const p=new Pix(W,H);
  for(let Y=0;Y<H;Y++) for(let X=0;X<W;X++){
    const lx=X-2, ly=Y-2;
    if(M(lx,ly)){
      const v=ly/LH;
      let pal, t;
      if(v<0.52){ pal=SKY; t=0.95-v*1.5; } else { pal=EARTH; t=0.15+(v-0.52)*1.6; }
      if(!M(lx,ly-1)) t=1; else if(!M(lx-1,ly)) t+=0.2;
      if(!M(lx,ly+1)) t=Math.min(t,0.2); else if(!M(lx+1,ly)) t-=0.2;
      p.set(X,Y,ramp(pal,t,X,Y));
    } else if(M(lx-1,ly)||M(lx+1,ly)||M(lx,ly-1)||M(lx,ly+1)||M(lx-1,ly-1)||M(lx+1,ly+1)) p.set(X,Y,'#06040c');
    else if(M(lx-3,ly-3)||M(lx-2,ly-3)) p.set(X,Y,'#14061c');
  }
  return p.done();
}
LOGO=buildLogo(GAME_TITLE);
if(document.fonts&&document.fonts.load){
  document.fonts.load('8px "Press Start 2P"').then(f=>{ if(f&&f.length){ FONT_OK=true; LOGO=buildLogo(GAME_TITLE); LOGO_OUTLINE=null; } }).catch(()=>{});
}

// scaled pixel text with a per-row colour gradient
function pxs(text,x,y,s,cols){
  for(const ch of text.toUpperCase()){
    const rows=(F[ch]||F[' ']).split(',');
    rows.forEach((r,ry)=>{ ctx.fillStyle=cols[ry]; for(let rx=0;rx<r.length;rx++) if(r[rx]==='1') ctx.fillRect(x+rx*s,y+ry*s,s,s); });
    x+=(rows[0].length+1)*s;
  }
}

const SCROLL_TEXT='          YOUR SHIP, THE KESTREL, CAME DOWN HARD.  HER PARTS LIE SCATTERED ACROSS THE JUNGLE AND THE DROWNED CITY BEYOND.  '+
  'GATHER THEM, PATCH HER UP AND FIND YOUR WAY HOME...          ARROWS OR WASD TO MOVE.  SPACE TO JUMP.  DOWN TO DROP THROUGH LEDGES.  '+
  'SALVAGE COGS, SPRINGS, BOLTS AND CHIPS TO REPAIR EACH PART.  M TOGGLES THE MUSIC.          ';
const SCROLL_COLS=['#ffe0a0','#f8b050','#d87028','#9a3c18','#5a1c18'];
const scrollW=[...SCROLL_TEXT].reduce((w,ch)=>w+((F[ch]||F[' ']).split(',')[0].length+1)*2,0);

function drawTitle(t){
  const pan=900+Math.sin(t*0.0012)*700;
  drawBackground(ctx,BG,pan,CAM_MAXY-50,CAM_MAXY);
  ctx.fillStyle='rgba(2,4,18,0.35)'; ctx.fillRect(0,0,VW,VH);

  // stranded spaceman drifting down under his canopy, behind the logo
  const cyc=(t*0.35)%300, hy=cyc-60, hx=268+Math.sin(t*0.02)*6;
  drawCanopy(hx+5+Math.sin(t*0.06)*1.5, hy-26, 26, 11, 6, {x:hx+5,y:hy-1});
  ctx.drawImage(HERO.hangL, Math.round(hx)-8, Math.round(hy)-5);

  // raster bars
  const BARS=[['#ffffff','#ff90ff','#c040c0','#601070','#200830'],
              ['#ffffff','#80e0ff','#2090d0','#104880','#081830'],
              ['#ffffff','#ffb060','#d06020','#803010','#301008']];
  BARS.forEach((b,i)=>{ const y=Math.round(50+Math.sin(t*0.03+i*2.1)*22);
    for(let k=-4;k<=4;k++){ ctx.fillStyle=b[Math.abs(k)]; ctx.fillRect(0,y+k,VW,1); } });

  // logo with sweeping glint
  const lx=(VW-LOGO.width)>>1, ly=30+Math.round(Math.sin(t*0.04)*2);
  ctx.drawImage(LOGO,lx,ly);
  const gx=(t*3)%520-100;
  if(gx<LOGO.width+20){
    TITLE_SCRATCH.width=LOGO.width; TITLE_SCRATCH.height=LOGO.height;
    const g=TITLE_SCRATCH.getContext('2d');
    g.drawImage(LOGO,0,0); g.globalCompositeOperation='source-atop'; g.fillStyle='#ffffff';
    for(let y=0;y<LOGO.height;y++) g.fillRect(gx-y*0.5,y,3,1);
    g.globalCompositeOperation='source-over';
    // keep outline pixels dark: only glint the letter faces
    ctx.globalAlpha=0.85; ctx.drawImage(TITLE_SCRATCH,lx,ly); ctx.globalAlpha=1;
    ctx.drawImage(LOGO_OUTLINE||(LOGO_OUTLINE=outlineOnly(LOGO)),lx,ly);
  }
  pxc(GAME_SUB,ly+LOGO.height+6,'#8ad0ff');

  const sv=loadSave();
  if(sv){
    if((t>>5)&1) pxc(TOUCH?'TAP TO CHOOSE A LEVEL':'PRESS FIRE TO CHOOSE A LEVEL',116,'#ffffff');
    pxc(`${sv.best+1} OF 7 LEVELS UNLOCKED`,128,'#ff6ae0');
  } else if((t>>5)&1) pxc(TOUCH?'TAP TO START':'PRESS FIRE TO START',118,'#ffffff');
  // clickable PASSWORD button (hit-tested in the main script via PASS_BTN)
  { const b=PASS_BTN, hover=((t>>4)&1); ctx.fillStyle='rgba(6,10,28,0.85)'; ctx.fillRect(b.x,b.y,b.w,b.h);
    ctx.fillStyle=hover?'#ff6ae0':'#4a5a9a'; ctx.fillRect(b.x,b.y,b.w,1); ctx.fillRect(b.x,b.y+b.h-1,b.w,1); ctx.fillRect(b.x,b.y,1,b.h); ctx.fillRect(b.x+b.w-1,b.y,1,b.h);
    px('PASSWORD',b.x+((b.w-textW('PASSWORD'))>>1),b.y+3,'#c8d0ff'); }
  if(!SND.running&&!TOUCH&&!sv) pxc('PRESS ANY KEY FOR SOUND',130,'#8a94c8');

  // sine scroller
  let x=VW-(t*1.1)%(scrollW+VW);
  for(const ch of SCROLL_TEXT){
    const w=((F[ch]||F[' ']).split(',')[0].length+1)*2;
    if(x>-10&&x<VW) pxs(ch,Math.round(x),Math.round(170+Math.sin((x+t*2)*0.045)*6),2,SCROLL_COLS);
    x+=w;
  }
}
const TITLE_SCRATCH=document.createElement('canvas');
let LOGO_OUTLINE=null;
function outlineOnly(src){
  const cv=document.createElement('canvas'); cv.width=src.width; cv.height=src.height;
  const g=cv.getContext('2d'); g.drawImage(src,0,0);
  const im=g.getImageData(0,0,cv.width,cv.height), d=im.data;
  for(let i=0;i<d.length;i+=4){ if(!(d[i]===6&&d[i+1]===4&&d[i+2]===12)) d[i+3]=0; }
  g.putImageData(im,0,0); return cv;
}

