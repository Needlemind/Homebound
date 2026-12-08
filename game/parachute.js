// ═══ The parachute: the jelly, riding on his back ═══
// HOMEBOUND's one power, built as an ability plug-in (engine/abilities.js). After a long enough fall the canopy
// opens and he floats down slowly; Down cuts loose; it folds away when he lands or goes into water.
// Its state lives on P: chute (open?), chuteT (frames open), fold (frames left of folding away) and foldX/foldY.
// It's held once the jelly has caught him in the jungle (or he finished it without), and some places forbid it
// (L.noChute: the belly's column, and the Queen's foot and court).
const CHUTE_FALL = 100;   // ≈4.5× hero height before the canopy deploys
const CHUTE_VY = 0.85;

// ── Drift canopy: bioluminescent membrane from the backpack ──
function drawCanopy(cx,top,w,h,tend,hands){
  cx=Math.round(cx); top=Math.round(top);
  const half=Math.floor(w/2), pulse=0.55+0.2*Math.sin(frame*0.12);
  if(hands) for(const a of [-half+1,-Math.round(half/3),Math.round(half/3),half-1])
    line(cx+a,top+h+1,hands.x+(a<0?-2:2),hands.y,'#5aa8a4');
  for(let dx=-half;dx<=half;dx++){
    const u=dx/(half+0.5), hh=Math.round(h*Math.sqrt(Math.max(0,1-u*u)));
    const x=cx+dx, y0=top+h-hh, bottom=top+h+(((dx+64)>>1)&1);
    plot(x,y0-1,'#07060c');
    plot(x,y0,'#a8fff0');
    for(let y=y0+1;y<bottom;y++){
      const d=pulse*(0.35+0.65*(1-(y-y0)/(h+1)));
      if(d>BAYER[(y&3)*4+(x&3)]) plot(x,y,(y-y0)<3?'#4ae0c4':'#1a8a80');
    }
    plot(x,bottom,'#5ae8c8');
    if(tend>0&&((dx+64)%5)===0)
      for(let k=1;k<=tend+((dx+64)%3);k++) plot(x+Math.sin(frame*0.1+k*0.7+dx)*0.8,bottom+k,k===tend?'#c0fff4':'#2ab8a0');
  }
  if(h>5) for(const s of [-0.5,0,0.5]) if(Math.sin(frame*0.15+s*4)>0) plot(cx+s*half,top+Math.round(h*0.55),'#e8fffa');
}
function drawChute(){                 // open overhead while he floats, or folding away after
  if(P.chute){
    const k=1-Math.pow(1-Math.min(1,P.chuteT/10),3);
    drawCanopy(P.x+5+Math.sin(frame*0.06)*1.5*k, P.y-14-12*k, 6+20*k, 3+8*k, Math.round(6*k), {x:P.x+5,y:P.y-1});
  } else if(P.fold>0){
    const f=P.fold/14;
    drawCanopy(P.foldX+5, P.foldY+21-(1+9*f), 26*(0.55+0.45*f), 1+9*f, 0, null);
  }
}

const PARACHUTE=defineAbility({
  id:'chute',
  fields:{chute:false,chuteT:0,fold:0,foldX:0,foldY:0},
  has:()=>!(J1&&!J1.att),
  reset(){ P.chute=false; P.chuteT=0; P.fold=0; },
  walk:spd=>P.chute?spd*0.75:spd,                                       // drifting: a little slower over the ground
  onEnterWater(){ if(P.chute){ P.chute=false; P.fold=12; P.foldX=P.x; P.foldY=P.y; } },
  onInput(down){
    if(P.chute&&down&&P.chuteT>12){ // cut loose: drop fast, canopy can redeploy after another long fall
      P.chute=false; P.fold=12; P.foldX=P.x; P.foldY=P.y; P.apexY=P.y; SND.sfx('drop');
    }
  },
  onGravity(){ if(!P.chute) return false; P.vy+=((LEVEL.chase?0.5:CHUTE_VY)-P.vy)*0.18; P.chuteT++; return true; },
  onLand(){ if(P.chute){ P.chute=false; P.fold=14; P.foldX=P.x; P.foldY=P.y; SND.sfx('land'); } },
  onAir(){
    if(!P.chute&&PARACHUTE.has()&&!LEVEL.noChute&&P.vy>0&&P.y-P.apexY>(LEVEL.chase?44:CHUTE_FALL)){ P.chute=true; P.chuteT=0; SND.sfx('chute'); }
  },
  onTick(){ if(P.fold>0) P.fold--; },
  pose:()=>P.chute?'hang':null,
  drawBack:()=>drawChute(),
});
