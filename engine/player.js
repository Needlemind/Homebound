// ── The player: collisions, movement, and drawing him ──

function ov(ax,ay,aw,ah,bx,by,bw,bh){return ax<bx+bw&&ax+aw>bx&&ay<by+bh&&ay+ah>by;}

// move a box by its speed against LEVEL.colliders: solid blocks stop it on every side, platforms only from above
function step(e){
  let{x,y,vx,vy,w,h}=e;
  let grnd=false, on='';
  const px0=x, py0=y;
  x+=vx;
  for(const p of LEVEL.colliders){
    if(p.t!=='g') continue;
    if(ov(x,y+1,w,h-2,p.x,p.y,p.w,p.h)){
      // only push back out the side we came in from; never snap across a big block
      if(vx>0&&px0+w<=p.x+0.01){ x=p.x-w; vx=0; }
      else if(vx<0&&px0>=p.x+p.w-0.01){ x=p.x+p.w; vx=0; }
    }
  }
  const prevBottom=y+h;
  y+=vy;
  for(const p of LEVEL.colliders){
    if(x+w<=p.x||x>=p.x+p.w) continue;
    if(p.t==='g'){
      if(ov(x,y,w,h,p.x,p.y,p.w,p.h)){
        if(prevBottom<=p.y+1){ y=p.y-h; vy=0; grnd=true; on='g'; }          // landed on top
        else if(py0>=p.y+p.h-1){ y=p.y+p.h; vy=Math.max(vy,0); }            // bumped a ceiling
        else {                                                             // already inside: out the nearest way
          const L=x+w-p.x, R=p.x+p.w-x, U=y+h-p.y, Dn=p.y+p.h-y, m=Math.min(L,R,U,Dn);
          if(m===U){ y=p.y-h; vy=0; grnd=true; on='g'; } else if(m===Dn){ y=p.y+p.h; } else if(m===L){ x=p.x-w; vx=0; } else { x=p.x+p.w; vx=0; }
        }
      }
    } else if(!e.drop && vy>=0 && prevBottom<=p.y && y+h>=p.y){
      y=p.y-h; vy=0; grnd=true; on='p';
    }
  }
  return{x,y,vx,vy,grnd,on};
}

// is he in the level's water? (LEVEL.water: the surface's height; LEVEL.waterX: [left,right] if it doesn't fill the width)
const inLevelWater=()=>!!LEVEL.water&&P.y+P.h>LEVEL.water+6&&(!LEVEL.waterX||(P.x+5>LEVEL.waterX[0]&&P.x+5<LEVEL.waterX[1]));

// one frame of walking, jumping, falling, wading and swimming. B is the level's behaviour, which can change
// the ground (onIce), the speed (speed), push him (wind), claim the Down key (downTaken) or prepare the
// colliders (beforeStep). Each ability gets its say along the way (see abilities.js).
function movePlayer(B){
  let moving=false;
  const inWater=inLevelWater();
  if(inWater&&!P.wet){ P.wet=true; burst(P.x+5,LEVEL.water,'#6a9ac8',12); burst(P.x+5,LEVEL.water,'#c8e8ff',6); SND.sfx('splash');
    abilities('onEnterWater'); }
  else if(!inWater&&P.y+P.h<LEVEL.water) P.wet=false;
  let spd=WALK; for(const a of ABILITIES) if(a.walk) spd=a.walk(spd);
  spd=spd*(inWater?0.5:1)*(B.speed?B.speed():1);
  const ice=B.onIce&&B.onIce();
  if(P.push>0){ P.push--; P.vx=P.pushV; }
  else if(K['ArrowLeft']||K['KeyA']){P.vx=ice?P.vx+(-spd-P.vx)*0.05:-spd;P.dir=-1;moving=true;}
  else if(K['ArrowRight']||K['KeyD']){P.vx=ice?P.vx+(spd-P.vx)*0.05:spd;P.dir=1;moving=true;}
  else{P.vx*=ice?0.985:FRIC;if(Math.abs(P.vx)<0.08)P.vx=0;}

  if(P.drop>0) P.drop--;
  const down=(K['ArrowDown']||K['KeyS'])&&!(B.downTaken&&B.downTaken());
  if(down&&P.grnd&&P.on==='p'){
    P.drop=10; P.grnd=false; P.y+=1; SND.sfx('drop');
  } else if((K['Space']||K['ArrowUp']||K['KeyW'])&&P.grnd){
    P.vy=inWater?-6.5:JUMP; P.grnd=false; SND.sfx('jump');
  }
  abilities('onInput',down);
  if(abilityFirst('onGravity',inWater)) ;
  else if(inWater) P.vy=Math.min(P.vy+(P.vy<0?G*0.6:G),1.6);   // water drags you down slowly
  else P.vy=Math.min(P.vy+G,MAXFALL);

  const wasGrnd=P.grnd, fallSpeed=P.vy;
  P.pb=P.y+P.h;
  if(B.beforeStep) B.beforeStep();
  const wind=B.wind?B.wind():0; P.vx+=wind;
  const r=step(P);
  P.x=r.x;P.y=r.y;P.vx=r.vx;P.vy=r.vy;P.grnd=r.grnd;P.on=r.on;
  if(wind&&P.vx!==0) P.vx-=wind;
  if(LEVEL.wrapX){ const ox=P.x; P.x=((P.x%WW)+WW)%WW; if(P.x>=WW) P.x=0; if(P.x!==ox){ const d=P.x-ox; parts.forEach(p=>p.x+=d); } }   // a level whose left and right edges join
  else P.x=Math.max(0,Math.min(WW-P.w,P.x));
  if(!wasGrnd&&P.grnd&&fallSpeed>2) SND.sfx('land');
  if(P.grnd){
    abilities('onLand');
    P.apexY=P.y;
  } else {
    P.apexY=Math.min(P.apexY,P.y);
    if(inWater) P.apexY=P.y;
    abilities('onAir',inWater);
  }
  abilities('onTick');
  if(P.y>WH+40){ TL('reset','pit'); Object.assign(P,{x:SPAWN.x,y:SPAWN.y,vx:0,vy:0,inv:90}); }

  if(P.grnd&&moving){
    if(++P.at>(inWater?5:2)){P.at=0;P.anim=(P.anim+1)%8; if(P.anim===0||P.anim===4) SND.sfx('step');}
  } else if(P.grnd){P.anim=0;P.at=0;}
  if(P.inv>0)P.inv--;
}

function drawPlayer(){
  if(P.inv>0&&(P.inv>>2)&1) return;
  let f=abilityFirst('pose');
  if(f) ;
  else if(!P.grnd) f=P.vy<0?'jump':'fall';
  else if(P.vx!==0) f='run'+P.anim;
  else f='idle';
  ctx.drawImage(HERO[f+(P.dir>0?'R':'L')], Math.round(P.x)-(P.dir>0?7:8), Math.round(P.y)-8);
}
