// ═══ The Bloom, come back ═══
// He glimpsed it in the jungle cave and it pulled away underground. Down in the giant's leg it's back: pink tendrils
// creeping over the works, thicker the further down he goes. And at the bottom it's what holds the giant: the
// Queen's chains aren't metal, they're the Bloom, roped round his ankle. When they tear they shrivel and pull
// back into the ground.

const BLOOM_PAL={ deep:'#5a1430', stem:'#a8285a', mid:'#e8507a', hi:'#ff8aa8', tip:'#ffd0e0', spark:'#7affe8' };

// ── the leg: tendrils on the works ──
let LEG_BLOOM=null;
function legBloom(){
  if(LEG_BLOOM) return LEG_BLOOM;
  const R=rng(917), out=[];
  for(let i=0;i<26;i++){ const f=Math.pow(R(),0.6);                       // more of it, further down
    out.push({u:R()*TC, y:220+f*760, len:16+Math.round(R()*22+f*14), a:(R()-0.5)*2.4+(R()<0.5?0:Math.PI), n:2+Math.floor(R()*3), seed:R()*9, rec:0}); }
  return LEG_BLOOM=out;
}
function drawLegBloom(T){
  const cy=Math.round(camY), V=T.view;
  for(const b of legBloom()){
    const sy=b.y-cy; if(sy<-60||sy>VH+60) continue;
    const near=Math.abs(uDist(P.x+5,b.u))<40&&Math.abs(P.y+P.h-b.y)<40;   // like in the cave: it shrinks from him
    b.rec+=near?(1-b.rec)*0.12:(0-b.rec)*0.02;
    const L=b.len*(1-b.rec*0.6);
    for(let k=0;k<b.n;k++){ const a0=b.a+(k-(b.n-1)/2)*0.7;
      let u=b.u, y=b.y, prev=null;
      for(let s=0;s<=L;s++){ const sway=Math.sin(s*0.35+frame*0.05+b.seed+k)*0.5*(s/L), a=a0+sway;
        u+=Math.cos(a)*0.9; y+=Math.sin(a)*0.9;
        const ang=tAng(u); if(Math.cos(ang)<0.15){ prev=null; continue; }
        const X=Math.round(mx(u,0)), Y=Math.round(y-cy); if(prev&&prev[0]===X&&prev[1]===Y) continue; prev=[X,Y];
        const th=s<L*0.4?2:1, col=s>L-2?BLOOM_PAL.tip:s<L*0.3?BLOOM_PAL.stem:BLOOM_PAL.mid;
        rect(X,Y,th,th,col); if(th===2) rect(X,Y,1,1,BLOOM_PAL.hi); } }
    // the knot it grows from, and its specks of light
    if(Math.cos(tAng(b.u))>=0.15){ const X=Math.round(mx(b.u,0)), Y=Math.round(sy);
      rect(X-2,Y-2,5,5,BLOOM_PAL.deep); rect(X-1,Y-1,3,3,BLOOM_PAL.stem); rect(X-1,Y-1,1,1,BLOOM_PAL.hi);
      if(((frame>>3)+(b.seed*3|0))&1) rect(X+2,Y-3,1,1,BLOOM_PAL.spark); }
  }
  if(!T.bloomTold){ for(const b of LEG_BLOOM){ if(Math.abs(b.y-(P.y+P.h))<70&&Math.cos(tAng(b.u))>0.4){ T.bloomTold=true; showToast('~PINK TENDRILS... IT HAS GOT INSIDE THE GIANT',200); break; } } }
}
const _drawLegMachinery=drawLegMachinery;
drawLegMachinery=function(T){ _drawLegMachinery(T); drawLegBloom(T); };

// ── the court: the giant's bonds are Bloom ──
// two strands twisted round each other, knotted, with points of light along them. When one tears the two halves
// drop, wither, and draw back into the ground they grew from.
drawChain=function(x0,y0,x1,y1,sag,broken,t){
  const len=Math.hypot(x1-x0,y1-y0), n=Math.ceil(len/1.5);
  const wither=broken?Math.min(1,t/70):0, retreat=broken?Math.max(0,Math.min(1,(t-40)/110)):0;
  if(retreat>=1) return;
  const keep=0.45*(1-retreat);                                         // how much of each half is still above ground
  const C=wither<0.5?BLOOM_PAL:{deep:'#2a1414',stem:'#5a2a30',mid:'#7a3a40',hi:'#9a5a5a',tip:'#b08080',spark:null};
  for(let i=0;i<=n;i++){ const f=i/n;
    if(broken&&f>keep&&f<1-keep) continue;
    let x=x0+(x1-x0)*f, y=y0+(y1-y0)*f+Math.sin(f*Math.PI)*sag;
    if(broken){ const ax=f<0.5?x0:x1, ay=f<0.5?y0:y1, dist=Math.hypot(x-ax,y-ay), k=Math.min(1,t/24);   // the torn half swings down from where it's rooted
      const sw=Math.sin(t*0.15)*Math.max(0,1-t/60)*0.25*(f<0.5?1:-1);
      x=x+(ax+Math.sin(sw)*dist-x)*k; y=y+(ay+Math.cos(sw)*dist-y)*k; }
    y+=Math.sin(f*len*0.045+x0*0.1)*1.6+Math.sin(f*len*0.13+y1)*0.7;            // it grew; it isn't straight
    y=Math.min(y,QGY-2);
    const X=Math.round(x), Y=Math.round(y), w=(broken?1-wither*0.5:1), th=w>0.75?3:2;
    // the main stem, thick and knotted
    rect(X,Y-1,1,th+2,C.deep); rect(X,Y,1,th,C.stem); if((i*7)%11>2) rect(X,Y,1,1,C.hi);
    if(i%9===0) rect(X,Y-2,1,th+4,C.deep);
    // a thinner strand winding round it
    const tw=f*len*0.16+(broken?0:frame*0.03), o=Math.round(Math.sin(tw)*3*w);
    if(Math.cos(tw)>-0.2) rect(X,Y+1+o,1,1,Math.cos(tw)>0.5?C.mid:C.stem);
    // curling feelers
    if(i%17===5){ const up=(i/17|0)%2?-1:1, sw=broken?0:Math.sin(frame*0.06+i)*0.6;
      for(let k=1;k<6;k++){ const a=up*(1.2+k*0.35)+sw; rect(Math.round(X+Math.cos(a)*k*0.8),Math.round(Y+1+up*k*0.9+Math.sin(a)),1,1,k>3?C.tip:C.mid); } }
    if(C.spark&&i%23===7&&((frame>>3)+i)%3===0) rect(X,Y-2,1,1,C.spark);
  }
  // where it grows from the ground, a root knot that sinks with it
  for(const [ax,ay] of [[x0,y0],[x1,y1]]) if(ay>=QGY-4){ const s=Math.round(retreat*6);
    rect(Math.round(ax)-4,ay-4+s,9,6-s>0?6-s:0,C.deep); rect(Math.round(ax)-3,ay-3+s,7,Math.max(0,3-s),C.stem); rect(Math.round(ax)-1,ay-4+s,2,1,C.hi); }
};
