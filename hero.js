// Hero sprite generator: hand-drawn head/torso + posed limbs, auto-outlined.
const HERO_PAL = {
  k:'#0c0a14',
  1:'#0a1a30', 2:'#143656', 3:'#2a6a94', 4:'#6ac4e8', w:'#f4fcff', x:'#a8e4f6',
  5:'#8a5e50', 6:'#d0987e', e:'#120c18',
  a:'#687286', b:'#a8b2c4', c:'#e2e8f2',
  A:'#3c4456', B:'#5e687c', C:'#848ea4',
  o:'#b0481a', O:'#f0842a', y:'#ffc060',
  r:'#5e2a10', R:'#8e4418',
  q:'#262c3c', m:'#6a7890', n:'#b8c8d8',
  p:'#485266', P:'#7a86a0', l:'#5aff8a',
};
const HW = 26, HH = 31, BODY_X = 4, BODY_Y = 5, SOLE = 28;   // 3px of headroom: long-legged poses lift the body, and the helmet's crown used to be clipped off

// glass bowl helmet (reflection arc upper-left, moonlit rim right) + suit & backpack
const BODY = [
  '.....334433.....',
  '....3xw22223....',
  '...3wx2222224...',
  '...3x22156624...',
  '...3221566e64...',
  '...3221566664...',
  '...3221155624...',
  '....32211124....',
  '.....mnnnnm.....',
  '..pPPkbcccb.....',
  '..pPlkbbcccb....',
  '..pPPkabOOcb....',
  '..pPPkaboobb....',
  '..ppPkabbbcb....',
  '...pkqqqqqqq....',
  '.....aabbbbb....',
  '.....abbbbbb....',
];

const LIMB = {
  nearLeg: {lo:'a',mid:'b',hi:'c', blo:'q',bmid:'o',bhi:'O'},
  farLeg:  {lo:'A',mid:'B',hi:'C', blo:'q',bmid:'r',bhi:'R'},
  nearArm: {lo:'a',mid:'b',hi:'c', skin:'O',skinHi:'y'},
  farArm:  {lo:'A',mid:'B',hi:'C', skin:'r',skinHi:'R'},
};
const THIGH = 4.6, SHIN = 4.6, UPPER = 4.0, FORE = 3.6;

function mkLayer(){ return new Map(); }
function put(L,x,y,c){ x=Math.round(x); y=Math.round(y); if(x>=0&&y>=0&&x<HW&&y<HH) L.set(y*HW+x,c); }

function seg(L,x0,y0,ang,len,w,lo,mid,hi){
  const r=ang*Math.PI/180, dx=Math.sin(r), dy=Math.cos(r);
  const px=dy, py=-dx, h=(w-1)/2, n=Math.ceil(len*4);
  for(let i=0;i<=n;i++){
    const t=i/n, cx=x0+dx*len*t, cy=y0+dy*len*t;
    for(let o=-h;o<=h;o+=0.5) put(L,cx+px*o,cy+py*o,mid);
  }
  for(let i=0;i<=n;i++){
    const t=i/n, cx=x0+dx*len*t, cy=y0+dy*len*t;
    if(h>0){ put(L,cx+px*h,cy+py*h,hi); put(L,cx-px*h,cy-py*h,lo); }
  }
  return [x0+dx*len, y0+dy*len];
}

function legEnd(hx,hy,thigh,knee){
  const r1=thigh*Math.PI/180, r2=(thigh-knee)*Math.PI/180;
  return [hx+Math.sin(r1)*THIGH+Math.sin(r2)*SHIN, hy+Math.cos(r1)*THIGH+Math.cos(r2)*SHIN];
}

function drawLeg(L,hx,hy,thigh,knee,C){
  const [kx,ky]=seg(L,hx,hy,thigh,THIGH,3,C.lo,C.mid,C.hi);
  const sa=thigh-knee;
  seg(L,kx,ky,sa,SHIN*0.55,3,C.lo,C.mid,C.hi);
  const r=sa*Math.PI/180;
  const bx=kx+Math.sin(r)*SHIN*0.55, by=ky+Math.cos(r)*SHIN*0.55;
  const [ax,ay]=seg(L,bx,by,sa,SHIN*0.45,3,C.blo,C.bmid,C.bhi);
  const X=Math.round(ax), Y=Math.round(ay);
  for(let x=X-1;x<=X+2;x++) put(L,x,Y+1,C.bmid);
  put(L,X+1,Y,C.bmid); put(L,X+2,Y+1,C.bhi); put(L,X-1,Y+1,C.blo);
}

function drawArm(L,sx,sy,arm,elbow,C){
  const [ex,ey]=seg(L,sx,sy,arm,UPPER,3,C.lo,C.mid,C.hi);
  const fa=arm+elbow;
  const [wx,wy]=seg(L,ex,ey,fa,FORE,2,C.lo,C.mid,C.hi);
  const r=fa*Math.PI/180;
  put(L,wx,wy,C.skin); put(L,wx+Math.sin(r),wy+Math.cos(r),C.skin);
  put(L,wx+Math.sin(r)+Math.cos(r)*0.8,wy+Math.cos(r)-Math.sin(r)*0.8,C.skinHi);
}

function drawBody(L,ox,oy){
  BODY.forEach((row,y)=>{ for(let x=0;x<row.length;x++){ const ch=row[x]; if(ch!=='.') put(L,x+ox,y+oy,ch); } });
}

function composite(layers){
  const g=new Array(HW*HH).fill(null);
  for(const L of layers){
    for(const k of L.keys()){
      const x=k%HW, y=(k/HW)|0;
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const nx=x+dx, ny=y+dy;
        if(nx<0||ny<0||nx>=HW||ny>=HH) continue;
        if(!L.has(ny*HW+nx)) g[ny*HW+nx]='k';
      }
    }
    for(const [k,c] of L) g[k]=c;
  }
  return g;
}

// pose: n/f = [thigh,knee] (deg, + = forward), nArm/fArm = [shoulder,elbow]
function renderPose(p, fixedYOff){
  const lean=p.lean||0;
  const hipN=[BODY_X+8+lean, BODY_Y+16], hipF=[BODY_X+7+lean, BODY_Y+16];
  let yOff=fixedYOff;
  if(yOff===undefined){
    const a=legEnd(hipN[0],hipN[1],p.n[0],p.n[1]), b=legEnd(hipF[0],hipF[1],p.f[0],p.f[1]);
    yOff=SOLE-(Math.max(Math.round(a[1]),Math.round(b[1]))+1);
  }
  const fA=mkLayer(), fL=mkLayer(), body=mkLayer(), nL=mkLayer(), nA=mkLayer();
  drawArm(fA,BODY_X+7+lean,BODY_Y+10+yOff,p.fArm[0],p.fArm[1],LIMB.farArm);
  drawLeg(fL,hipF[0],hipF[1]+yOff,p.f[0],p.f[1],LIMB.farLeg);
  drawBody(body,BODY_X+lean,BODY_Y+yOff);
  drawLeg(nL,hipN[0],hipN[1]+yOff,p.n[0],p.n[1],LIMB.nearLeg);
  drawArm(nA,BODY_X+8+lean,BODY_Y+10+yOff,p.nArm[0],p.nArm[1],LIMB.nearArm);
  return {grid:composite([fA,fL,body,nL,nA]), yOff};
}

const RUN_THIGH=[38,20,0,-22,-38,-15,15,35];
const RUN_KNEE =[ 8,25,20,15, 30,85,100,45];
function runPose(i){
  const j=(i+4)%8, nt=RUN_THIGH[i], ft=RUN_THIGH[j];
  const arm=t=>{ const a=-t*1.15; return [a, a>0?45+a*0.6:25]; };
  return {lean:1, n:[nt,RUN_KNEE[i]], f:[ft,RUN_KNEE[j]], nArm:arm(nt), fArm:arm(ft)};
}

const HERO_POSES = {
  idle: {n:[4,3], f:[-4,3], nArm:[6,12], fArm:[-6,8]},
  jump: {n:[45,85], f:[-12,45], nArm:[140,25], fArm:[-40,50]},
  fall: {n:[18,25], f:[-25,40], nArm:[100,15], fArm:[-70,25]},
  hang: {n:[10,18], f:[-8,24], nArm:[140,25], fArm:[-145,-20]},
};
for(let i=0;i<8;i++) HERO_POSES['run'+i]=runPose(i);

function gridToCanvas(grid,flip){
  const cv=document.createElement('canvas'); cv.width=HW; cv.height=HH;
  const g=cv.getContext('2d');
  grid.forEach((c,k)=>{ if(!c) return; const x=k%HW, y=(k/HW)|0; g.fillStyle=HERO_PAL[c]; g.fillRect(flip?HW-1-x:x,y,1,1); });
  return cv;
}

function buildHeroSprites(){
  const idleY=renderPose(HERO_POSES.idle).yOff;
  const out={};
  for(const [name,p] of Object.entries(HERO_POSES)){
    const air=name==='jump'||name==='fall'||name==='hang';
    const {grid}=renderPose(p, air?idleY:undefined);
    out[name+'R']=gridToCanvas(grid,false);
    out[name+'L']=gridToCanvas(grid,true);
  }
  return out;
}
