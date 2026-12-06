// Pre-rendered parallax backdrop: fine pixel detail with ordered dithering.
const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+0.5)/16);
const bay = (x,y)=>BAYER[(y&3)*4+(x&3)];

function rng(seed){ return ()=>{ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function hex(h){ return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]; }

class Pix {
  constructor(w,h){ this.w=w; this.h=h; this.cv=document.createElement('canvas'); this.cv.width=w; this.cv.height=h;
    this.g=this.cv.getContext('2d'); this.img=this.g.createImageData(w,h); this.d=new Uint32Array(this.img.data.buffer); }
  set(x,y,c){ x=Math.round(x); y=Math.round(y); if(x<0||y<0||x>=this.w||y>=this.h) return;
    const [r,g,b]=typeof c==='string'?hex(c):c; this.d[y*this.w+x]=(255<<24)|(b<<16)|(g<<8)|r; }
  // tiling set: wraps horizontally so strips repeat seamlessly
  wset(x,y,c){ x=Math.round(x); this.set(((x%this.w)+this.w)%this.w,y,c); }
  get(x,y){ return this.d[y*this.w+x]>>>24; }
  done(){ this.g.putImageData(this.img,0,0); return this.cv; }
}

// periodic value noise along x (period P), free along y
function noise2(seed,P){
  const r=rng(seed), G=new Float32Array(P*64); for(let i=0;i<G.length;i++) G[i]=r();
  const s=t=>t*t*(3-2*t);
  return (x,y)=>{ const xi=Math.floor(x), yi=Math.floor(y), xf=s(x-xi), yf=s(y-yi);
    const a=(i,j)=>G[(((j%64)+64)%64)*P+(((i%P)+P)%P)];
    const top=a(xi,yi)+(a(xi+1,yi)-a(xi,yi))*xf, bot=a(xi,yi+1)+(a(xi+1,yi+1)-a(xi,yi+1))*xf;
    return top+(bot-top)*yf; };
}

// dithered pick between palette ramp by t in [0,1]
function ramp(pal,t,x,y){ const v=Math.max(0,Math.min(0.9999,t))*(pal.length-1); const i=Math.floor(v); return pal[Math.min(pal.length-1, i+(v-i>bay(x,y)?1:0))]; }

// ── Sky: smooth dithered copper gradient + nebula ──
function buildSky(){
  const p=new Pix(320,200);
  const SKY=['#020008','#05001a','#0a0430','#0e0c4a','#121c64','#16307e','#1a4896','#1e62ac','#247cc0','#2c96d0','#3aaedc'];
  const NEB=['#1a0838','#2c0c4a','#46145c','#62206a'];
  const N=noise2(7,40);
  for(let y=0;y<200;y++) for(let x=0;x<320;x++){
    let c=ramp(SKY,y/150,x,y);
    const n=N(x/14,y/9)*0.6+N(x/5,y/4)*0.4;
    const band=Math.exp(-((y-48-Math.sin(x/40)*10)**2)/300);
    const d=(n-0.45)*2.2*band;
    if(d>bay(x,y)) c=ramp(NEB,d*0.9,x,y);
    p.set(x,y,c);
  }
  return p.done();
}

// ── Far mesas (alien plateaus) ──
function buildMesas(){
  const W=640, p=new Pix(W,200), r=rng(11);
  const ridge=new Float32Array(W);
  for(let x=0;x<W;x++){ const a=x/W*Math.PI*2;
    ridge[x]=Math.sin(a*2+1)*14+Math.sin(a*5+3)*7+Math.sin(a*11)*3; }
  // flatten into mesas
  for(let x=0;x<W;x++) ridge[x]=Math.round(ridge[x]/6)*6;
  const BODY=['#0e1648','#121c54','#182660','#1e3270','#244282'];
  for(let x=0;x<W;x++){
    const top=Math.round(100-ridge[x]*1.3);
    for(let y=top;y<200;y++){
      const t=(y-top)/(200-top)*0.4+(y-110)/90*0.6;
      let c=ramp(BODY,t,x,y);
      if(y===top) c='#3a54a0';
      else if(y===top+1 && (x&1)) c='#24367c';
      p.set(x,y,c);
    }
  }
  // vertical erosion streaks on cliff faces
  for(let i=0;i<70;i++){ const x=Math.floor(r()*W), top=Math.round(100-ridge[x]*1.3); const len=6+r()*20;
    for(let y=top+3;y<top+len;y++) if(y&1) p.set(x,y,'#0a0e30'); }
  return p.done();
}

// ── Distant jungle canopy with mist ──
function buildCanopy(){
  const W=512, p=new Pix(W,200), r=rng(23);
  const crowns=[]; for(let i=0;i<46;i++) crowns.push([r()*W, 128+r()*14, 7+r()*11]);
  const LEAF=['#061a24','#08222e','#0c2e3a','#123e48'];
  const N=noise2(5,W);
  for(let x=0;x<W;x++) for(let y=100;y<200;y++){
    let inside=y>146, lit=0;
    for(const [cx,cy,cr] of crowns){
      for(const ox of [-W,0,W]){ const dx=x-cx-ox, dy=y-cy; const d=dx*dx+dy*dy;
        if(d<cr*cr){ inside=true; lit=Math.max(lit, (dx*0.6-dy)/cr*0.5+0.4); } }
    }
    if(!inside) continue;
    const n=N(x/3,y/3);
    p.set(x,y,ramp(LEAF,lit*0.7+n*0.35-(y-130)/120,x,y));
  }
  // moonlit rim on crown tops
  for(let x=0;x<W;x++) for(let y=101;y<200;y++) if(p.get(x,y)&&!p.get(x,y-1)){ p.set(x,y,(x&1)?'#1c5a60':'#164a52'); break; }
  // mist band
  const MIST=[45,110,170];
  for(let y=140;y<200;y++){ const dens=Math.min(1,(y-140)/34)*0.85;
    for(let x=0;x<W;x++) if(dens>bay(x,y)) p.set(x,y,(y>170)?'#1e4e86':'#183e74'); }
  return p.done();
}

// ── Giant alien trees ──
function frond(p,x0,y0,ang,len,r){
  let x=x0, y=y0, a=ang, vx=Math.sin(a), vy=-Math.cos(a);
  const SP=['#0c3a34','#14544a','#1e6e5c','#2e8c70'];
  for(let i=0;i<len;i++){
    vy+=0.045; const m=Math.hypot(vx,vy); x+=vx/m; y+=vy/m;
    const t=i/len, shade=1-t*0.3;
    p.wset(x,y,SP[Math.min(3,Math.floor(shade*2.4))]);
    if(i%2===0&&i>2){
      const ll=Math.round(2+Math.sin(t*Math.PI)*3);
      for(let k=1;k<=ll;k++){
        p.wset(x+(vy/m)*k*0.7, y+k*0.9, k===ll?SP[3]:SP[1]);
        p.wset(x-(vy/m)*k*0.7, y+k*0.9, SP[0]);
      }
    }
  }
}
function buildTrees(){
  const W=480, p=new Pix(W,200), r=rng(41);
  const BARK=['#120620','#1c0a2e','#2a1040','#3c1a54','#52286a'];
  for(let ti=0;ti<4;ti++){
    const bx=40+ti*120+r()*40, crownY=44+r()*24, wid=6+Math.floor(r()*3), curve=(r()-0.5)*0.05;
    for(let y=Math.floor(crownY);y<184;y++){
      const cx=bx+Math.sin((y-crownY)*curve*2)*6, flare=y>170?(y-170)*0.5:0, w=wid+flare;
      for(let dx=-w/2;dx<=w/2;dx++){
        const u=(dx+w/2)/w; // 0 left .. 1 right (moonlight from right)
        let t=0.15+u*0.75; if(((y+Math.floor(dx*0.3))%7)===0) t-=0.35;
        if(((y)%7)===1) t+=0.1;
        p.wset(cx+dx,y,ramp(BARK,t,Math.round(cx+dx),y));
      }
    }
    // hanging vines
    for(let v=0;v<5;v++){ const vx=bx+(r()-0.5)*40, len=20+r()*60;
      for(let y=0;y<len;y++) p.wset(vx+Math.sin(y/6+v)*1.2, crownY+4+y, y%3?'#0a2a22':'#123c30'); }
    // crown
    const n=9+Math.floor(r()*3);
    for(let f=0;f<n;f++) frond(p,bx,crownY,-1.5+f*(3/(n-1))+(r()-0.5)*0.2,24+r()*14,r);
    for(let dy=-3;dy<=2;dy++) for(let dx=-3;dx<=3;dx++) if(dx*dx+dy*dy<10) p.wset(bx+dx,crownY+dy,dy<0?'#2e8c70':'#14544a');
    // glowing pods
    for(let g=0;g<3;g++){ const gx=bx+(r()-0.5)*14, gy=crownY+4+r()*6;
      p.wset(gx,gy,'#7affe0'); p.wset(gx+1,gy,'#3ad8b8'); p.wset(gx,gy+1,'#3ad8b8'); p.wset(gx+1,gy+1,'#1a9880'); }
  }
  return p.done();
}

// ── Ancient ruins ──
function stoneBlock(p,x,y,w,h,r,glyph){
  const ST=['#141024','#1c182e','#242038','#2e2a46','#3a3656'];
  const tone=r()*0.25;
  for(let j=0;j<h;j++) for(let i=0;i<w;i++){
    let c;
    if(i===w-1||j===h-1) c='#0c0a16';
    else if(j===0) c=ST[4];
    else if(i===0) c=ST[3];
    else c=ramp(ST,0.25+tone+(1-j/h)*0.35+(r()<0.06?-0.3:0),x+i,y+j);
    p.wset(x+i,y+j,c);
  }
  if(glyph){ const gx=x+Math.floor(w/2)-1, gy=y+1;
    for(const [a,b] of [[0,0],[1,0],[2,0],[1,1],[0,2],[2,2]]) p.wset(gx+a,gy+b,'#2ab8c8'); }
}
function buildRuins(){
  const W=560, p=new Pix(W,200), r=rng(77);
  const structs=[[20,'tower'],[150,'arch'],[300,'pillars'],[420,'tower']];
  for(const [sx,type] of structs){
    if(type==='tower'){
      const h=7+Math.floor(r()*4), w=4;
      for(let row=0;row<h;row++) for(let col=0;col<w;col++){
        if(row===h-1&&(col===0||col===w-1)&&r()<0.6) continue;
        stoneBlock(p,sx+col*8+(row&1?4:0)-(row&1?4:0)*0, 184-(row+1)*6, 8,6,r, r()<0.08);
      }
      // window
      const wy=184-h*6+10; for(let j=0;j<8;j++) for(let i=0;i<5;i++) p.wset(sx+13+i,wy+j,j<1?'#0c0a16':'#06060e');
      p.wset(sx+15,wy+4,'#2a7aa0'); p.wset(sx+15,wy+5,'#1a4a70');
    } else if(type==='arch'){
      for(const ox of [0,40]) for(let row=0;row<8;row++) stoneBlock(p,sx+ox,184-(row+1)*6,8,6,r,false);
      for(let i=0;i<48;i+=8) stoneBlock(p,sx+i,184-54,8,6,r,i===24);
      for(let i=8;i<40;i++){ const yy=184-48+Math.round(((i-24)/16)**2*8);
        for(let y=184-48;y<yy;y++) p.wset(sx+i,y,'#1c182e'); p.wset(sx+i,yy,'#0c0a16'); }
    } else {
      for(let k=0;k<3;k++){ const ph=4+Math.floor(r()*5);
        for(let row=0;row<ph;row++) stoneBlock(p,sx+k*24,184-(row+1)*7,10,7,r,row===ph-2&&k===1);
        stoneBlock(p,sx+k*24-2,184-(ph+1)*7,14,5,r,false); }
    }
  }
  // moss drips over top edges
  for(let x=0;x<W;x++) for(let y=60;y<184;y++){
    if(p.get(x,y)&&!p.get(x,y-1)){
      p.set(x,y,'#1e6a34'); if(x%3===0) p.set(x,y-1,'#144a24');
      const drip=r()<0.3?Math.floor(r()*5):0; for(let k=1;k<=drip;k++) p.set(x,y+k,k===drip?'#0e3a1c':'#185a2a');
      break;
    }
  }
  return p.done();
}

// ── The drowned city: a flooded basin glimpsed from the end of the jungle ──
const VISTA_HZ=64;                          // horizon row inside the city canvas
function buildVista(){
  const CW=300, CH=100, H=VISTA_HZ, r=rng(77);
  const city=new Pix(CW,CH);
  const BODY=['#05071a','#080c26','#0c1232','#121a42'], RIM='#5a78c8', RIM2='#3a52a0';
  const M=new Uint8Array(CW*CH);            // 1 = structure
  const on=(x,y)=>x>=0&&y>=0&&x<CW&&y<H&&M[y*CW+x];
  const put=(x,y)=>{ x=Math.round(x); if(x>=0&&y>=0&&x<CW&&y<H) M[y*CW+x]=1; };
  const lit=[];                              // window pixels [x,y,colour]
  // back skyline: low, hazy blocks
  const back=new Uint8Array(CW*CH);
  for(let x=0;x<CW;x++){ const h=Math.round(6+8*Math.abs(Math.sin(x*0.07))+((x>>3)%3)*3);
    for(let y=H-h;y<H;y++) back[y*CW+x]=1; }
  // leaning towers [x, width, height, lean]
  const towers=[[22,9,30,0.10],[40,6,22,-0.05],[58,11,40,0.0],[78,7,26,0.22],[208,8,34,-0.18],[226,12,46,0.0],[246,6,24,0.08],[264,9,30,-0.3],[284,6,18,0]];
  for(const [tx,w,h,lean] of towers){
    for(let y=H-h;y<H;y++){ const off=lean*(H-y);
      // tapered crown + stepped setbacks
      const k=H-y, ww=k>h-4?Math.max(1,w-4):k>h*0.7?w-2:w;
      for(let i=0;i<ww;i++) put(tx+off+i+(w-ww)/2,y);
      if(k<h-5&&k>3&&(k%4===1)) for(let i=1;i<ww-1;i+=2) if(r()<0.22) lit.push([Math.round(tx+off+i+(w-ww)/2),y,r()<0.7?'#ffb050':'#6af0ff']); }
    for(let y=H-h-6;y<H-h;y++) put(tx+lean*(h+6)+w/2,y);        // antenna mast
  }
  // great half-sunken dome with a crown spire
  const DX=150, DY=H+8, DR=40;
  for(let y=DY-DR;y<H;y++) for(let x=DX-DR;x<=DX+DR;x++) if(Math.hypot(x-DX,(y-DY)*1.12)<=DR) put(x,y);
  for(let y=DY-DR-26;y<DY-DR+2;y++){ const k=DY-DR-y; const ww=k<6?5:k<20?3:1; for(let i=0;i<ww;i++) put(DX-(ww>>1)+i,y); }
  // broken arch/bridge fragment to the right of the dome
  for(let x=186;x<204;x++){ const yy=Math.round(H-14+((x-195)**2)*0.08); put(x,yy); put(x,yy+1); }
  for(let y=H-14;y<H;y++){ put(186,y); put(187,y); }
  // paint
  for(let y=0;y<H;y++) for(let x=0;x<CW;x++){
    const i=y*CW+x;
    if(M[i]){
      let c=ramp(BODY,0.75-(y/H)*0.6,x,y);
      const dd=Math.hypot(x-DX,(y-DY)*1.12);
      if(dd<=DR){ // dome: ribs, ring courses, a broken panel
        const ang=Math.atan2(y-DY,x-DX);
        if(Math.abs(((ang*9/Math.PI)%1+1)%1-0.5)<0.07) c=BODY[3];
        if(((Math.round(dd)%9)===0)) c=BODY[2];
        if(Math.hypot(x-(DX+16),y-(H-26))<5) c=(x+y)&1?'#020310':BODY[0];
        if(dd>DR-1.6&&x<DX+8) c=RIM; else if(dd>DR-2.6&&x<DX+8&&((x+y)&1)) c=RIM2; else if(dd>DR-1.6) c=BODY[3];
      }
      if(!on(x-1,y)&&!(dd<=DR)) c=RIM; else if(!on(x,y-1)&&((x+y)&1)) c=RIM2;
      city.set(x,y,c);
    } else if(back[i]) city.set(x,y,(y===H-1||!back[i-CW])?'#1c2860':ramp(['#0e1640','#121c4c'],0.5,x,y));
  }
  // dome windows: a ring of lit portholes
  for(const rr of [9,20]) for(let a=-2.8;a<-0.3;a+=0.15){ const x=Math.round(DX+Math.cos(a)*(DR-rr)), y=Math.round(DY+Math.sin(a)*(DR-rr)/1.12);
    if(y<H-1&&r()<(rr===9?0.75:0.4)) lit.push([x,y,r()<0.6?'#ffcc70':'#8af4ff']); }
  for(const [x,y,c] of lit) if(on(x,y)) city.set(x,y,c);
  city.set(DX,DY-DR-26,'#ff5050');
  // horizon mist band
  for(let y=H-10;y<H;y++) for(let x=0;x<CW;x++){ const t=(y-(H-10))/10;
    if(t*0.55>bay(x,y)) city.set(x,y,(x+y)&1?'#2a3c80':'#22346e'); }
  // reflection: a tinted, fading mirror image, rippled live in drawVista
  const RH=CH-H, refl=new Pix(CW,RH), WT=[14,30,72];
  for(let d=0;d<RH;d++){ const sy=H-1-Math.round(d*1.1); if(sy<0) break;
    const fade=1-d/RH;
    for(let x=0;x<CW;x++){ const src=city.d[sy*CW+x]; if(!(src>>>24)) continue;
      const R=src&255, G=(src>>8)&255, B=(src>>16)&255, isLit=R>150&&(G>150||B>200);
      if(isLit){ if(fade>0.15){ refl.set(x,d,[R,G,B]); refl.set(x,d+1,[R*0.7|0,G*0.7|0,B*0.7|0]); } continue; }
      if(fade*1.25<=bay(x,d)) continue;
      const k=0.35+0.3*fade;
      refl.set(x,d,[R*k+WT[0]*(1-k)|0, G*k+WT[1]*(1-k)|0, B*k+WT[2]*(1-k)|0]); } }
  for(let y=H;y<CH;y++) for(let x=0;x<CW;x++) city.d[y*CW+x]=0;
  // water body
  const WWD=320, WH2=140, water=new Pix(WWD,WH2);
  const WC=['#04081e','#070e2a','#0a1638','#0e1e48','#142a5c','#1c3a74'];
  for(let y=0;y<WH2;y++) for(let x=0;x<WWD;x++){
    let c=ramp(WC,0.62-Math.pow(y/WH2,0.6)*0.6,x,y);
    if(y===0) c='#3a5aa8';
    else if((y%3===1)&&Math.sin(x*0.13+y*1.9+Math.sin(x*0.04+y)*3)>0.993-y*0.0008) c=y<30?'#24407e':'#14245a';
    water.set(x,y,c);
  }
  return { city:city.done(), refl:refl.done(), rh:RH, water:water.done(), cw:CW };
}

function buildBackground(){
  return {
    sky: buildSky(),
    layers: [
      {img:buildMesas(),  f:0.08},
      {img:buildCanopy(), f:0.18},
      {img:buildTrees(),  f:0.34},
      {img:buildRuins(),  f:0.58},
    ],
    vista: buildVista(),
  };
}

// baseY: camera Y at which layers sit at their drawn height; climbing shifts them down
// vista 0..1: near the level's end the jungle sinks away and the drowned city rises into view
function drawBackground(ctx,bg,camX,camY,baseY,vista){
  const v=vista||0;
  ctx.drawImage(bg.sky,0,0);
  drawSkyObjects(ctx,camX);
  bg.layers.forEach((L,i)=>{
    const w=L.img.width, off=Math.floor(camX*L.f)%w;
    let y=Math.round((baseY-camY)*L.f);
    if(i>0) y+=Math.round(v*(70+i*30));
    for(let x=-off;x<320;x+=w) ctx.drawImage(L.img,x,y);
    if(i===0&&v>0) drawVista(ctx,bg.vista,camX,camY,baseY,v);
  });
}
function drawVista(ctx,V,camX,camY,baseY,v){
  const hY=Math.round(90+(baseY-camY)*0.1+(1-v)*80);
  ctx.drawImage(V.water,0,hY);
  const cx=Math.round(160-V.cw/2+(2080-camX)*0.1);
  ctx.drawImage(V.city,cx,hY-VISTA_HZ);
  // reflection, drawn row by row so the ripples move
  for(let d=0;d<V.rh;d++){
    if(((d+(frame>>2))%9)===0&&d>3) continue;               // drifting dark ripple lines
    const off=Math.round(Math.sin(d*0.8+frame*0.06)*(0.6+d*0.06));
    ctx.drawImage(V.refl,0,d,V.cw,1,cx+off,hY+1+d,V.cw,1);
  }
  // glints of moonlight drifting on the water
  for(let k=0;k<14;k++){ const yy=hY+3+((k*37)%40), xx=((k*71+Math.floor(frame*0.15*(1+(k&3))))%340)-10;
    if(((frame>>3)+k)%5<3){ ctx.fillStyle=k&1?'#6a8ad8':'#a8c4ff'; ctx.fillRect(xx,yy,2+(k&1),1); } }
}
