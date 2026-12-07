// ── Level 7, the end of it: out through the giant's foot, and into the court of the Crab Queen.
// The foot: a pitch-black room, his helmet lamp, a hairline of moonlight that splits into a door.
// The court: the jungle he crashed in, flattened into a crater by the foot that's stood in it all along, the giant chained
// down by her, and her throne built from the wreck of the Kestrel. Three rounds, and the night turns to day as they go:
// moonlight off a mirror, then the first light of dawn (with the King meddling), then the sunrise off the Kestrel's own hull plate.
const QGY=172;                                            // the ground
const L7F=(()=>{ const L=newLevel(320,200,{x:-999,y:-999}); L.foot=true; L.spawn={x:44,y:20};
  L.solids.push({x:0,y:QGY,w:320,h:28,t:'g'},{x:0,y:0,w:12,h:200,t:'g'},{x:0,y:0,w:320,h:14,t:'g'});
  L.door={x:292,y:QGY-40,w:8,h:40}; L.doorBlock={x:292,y:0,w:28,h:QGY,t:'g'}; L.solids.push(L.doorBlock);
  L.orbs=[]; L.colliders=[...L.solids,...L.plats]; return L; })();
const L7Q=(()=>{ const L=newLevel(480,200,{x:-999,y:-999}); L.court=true; L.spawn={x:146,y:QGY-22};
  L.solids.push({x:0,y:QGY,w:480,h:28,t:'g'});
  L.solids.push({x:0,y:0,w:92,h:QGY,t:'g',kind:'ankle'},{x:92,y:136,w:46,h:36,t:'g',kind:'toe'});
  L.solids.push({x:436,y:128,w:44,h:44,t:'g',kind:'throne'});
  L.plats.push({x:398,y:146,w:36,h:6,t:'p',kind:'scrap'});
  L.qplat={x:-999,y:-999,w:72,h:6,t:'p',kind:'queen'}; L.plats.push(L.qplat);   // her back, when she's down
  L.orbs=[]; L.colliders=[...L.solids,...L.plats]; return L; })();

// ── Runtime ──
const QROUND=[null,{speed:0.7,dazzle:270,cool:[70,110],far:120},{speed:0.85,dazzle:230,cool:[55,90],far:160},{speed:0.95,dazzle:210,cool:[45,75],far:190}];
const QTOD=[0,0,0.5,1];
const QMINX=250;                                         // she never comes further left than this: her claw can't reach the giant's foot, so it's somewhere to breathe                                  // night, dawn, sunrise
let Q8=null;
function makeCourt(L){
  if(L.foot) return {stage:'foot', t:0, door:0, fade:0};
  return { stage:'court', t:0, round:1, phase:'intro', pt:0, tod:0, hp:3, fade:1, flash:0, shake:0, hints:{}, snapT:[0,0,0,0], held:false, wrig:0, shadow:0, hand:null, ft:0, blk:0,
    mirrors:[{x:200,y:126,s:0}],                 // one mirror, on the safe ground by the giant's foot: moonlight, then dawn
    queen:{x:452,y:128,dir:-1,st:'throne',t:0,cool:90,back:0,immune:0,hurt:0,waves:[],jump:null},
    king:{x:422,dir:-1,st:'cower',t:0,carry:true,say:null,blind:0,flashT:0,cool:240},
    plate:null, hasPlate:false, beamT:0, beamCool:0, stun:0, chains:[1,1,1,1], won:null };
}
const qHint=(Q,k,msg,d)=>{ if(!Q.hints[k]){ Q.hints[k]=true; showToast(msg,d||200); } };
const qSay=(who,text,d)=>{ who.say={text,t:0,d:d||90}; };

function enterFoot(){
  LEVEL=L7F; WW=LEVEL.w; WH=LEVEL.h; CAM_MAXY=0; SPAWN=LEVEL.spawn; CUR.terrain=CUR.fterrain||(CUR.fterrain=buildFootTerrain());
  T7=null; H7=null; orbs=[]; Q8=makeCourt(LEVEL); L7F.doorBlock.y=0;
  Object.assign(P,{x:SPAWN.x,y:SPAWN.y,vx:0,vy:0,grnd:false,apexY:SPAWN.y,push:0,inv:0,chute:false,fold:0});
  camX=0; camY=0; SND.setSong('foot'); SND.sfx('splash',0.5);
}
function enterCourt(){
  LEVEL=L7Q; WW=LEVEL.w; WH=LEVEL.h; CAM_MAXY=0; SPAWN=LEVEL.spawn; CUR.terrain=CUR.qterrain||(CUR.qterrain=buildCourtTerrain());
  T7=null; H7=null; orbs=[]; Q8=makeCourt(LEVEL);
  Object.assign(P,{x:SPAWN.x,y:SPAWN.y,vx:0,vy:0,grnd:true,dir:1,apexY:SPAWN.y,push:0,inv:0,chute:false,fold:0});
  camX=0; camY=0; SND.setSong('queen'); SND.queenMood(1,0);
  stageCheckpoint('court');
}
// a round lost, or a new one: everyone back to their places
function courtPlaces(Q){
  const q=Q.queen, k=Q.king; Object.assign(q,{x:380,y:QGY,dir:-1,st:'walk',t:0,back:0,cool:80,immune:60,waves:[],jump:null});
  Object.assign(k,{x:422,dir:-1,st:'cower',t:0,blind:0,flashT:0,cool:200});
  if(!Q.hasPlate&&!Q.plate) k.carry=true;
  for(const m of Q.mirrors) m.s=0;
  Object.assign(P,{x:150,y:QGY-22,vx:0,vy:0,grnd:true,dir:1,push:0,inv:60}); Q.hp=3; Q.stun=0; Q.beamT=0;
}

// held moments: the reveal, between rounds, thrown out, the end
function courtHold(Q){
  if(Q.stage==='foot'){ SND.footMood(Math.max(0,Math.min(1,P.x/280)));
    if(Q.fade>0){ Q.fade++; if(Q.fade===2) SND.sfx('splash',0.4); if(Q.fade>=46) enterCourt(); return true; } return false; }
  if(Q.fade>0) Q.fade=Math.max(0,Q.fade-0.025);
  if(Q.shake>0) Q.shake--; if(Q.flash>0) Q.flash--;
  Q.tod+=(QTOD[Q.won?3:Q.round]-Q.tod)*0.012;
  const q=Q.queen, k=Q.king;
  if(k.say&&++k.say.t>k.say.d) k.say=null;
  for(let i=0;i<4;i++) if(!Q.chains[i]) Q.snapT[i]++;
  if(Q.phase==='grab'){ qGrab(Q,++Q.pt); return true; }
  if(Q.phase==='finale'){ qFinale(Q,++Q.ft); return true; }
  if(Q.phase==='intro'){ const t=++Q.pt; P.vx=0;
    camX+=((t<70?0:t<250?160:Math.max(0,Math.min(160,P.x-150)))-camX)*0.05;
    if(t===40) showToast('~THE COURT OF THE CRAB QUEEN',200);
    if(t===110){ qSay(k,'MY QUEEN! I BRING YOU THE SHINY ONE\'S PRIZE!',110); k.st='bow'; }
    if(t===150){ q.st='wake'; q.t=0; SND.sfx('rumble',0.6); }
    if(t===200){ Q.shake=24; SND.sfx('crash',0.5); SND.sfx('pinch',0.4); }
    if(t===236){ qSay(k,'GET HIM, MY QUEEN!',90); k.st='cower'; }
    if(t===262){ q.st='leap'; q.jump={t:0,x0:q.x,x1:372}; SND.sfx('jump',0.5); }
    if(q.st==='leap') qLeap(Q);
    if(t>=330){ Q.phase='fight'; q.st='walk'; q.cool=90; Q.t=0; TL('ev','queen',{what:'round'}); }
    return true; }
  if(Q.phase==='between'){ const t=++Q.pt; P.vx=0;
    if(q.st==='leap') qLeap(Q);
    if(t===30){ q.st='leap'; q.jump={t:0,x0:q.x,x1:452,up:true}; }
    if(t===100) showToast(Q.round===2?'~THE MOON IS DOWN. DAWN IS COMING':'~THE MIRROR IS SMASHED. AND THE SUN IS RISING',220);
    if(t>=200){ Q.phase='fight'; courtPlaces(Q); TL('quiet'); TL('ev','queen',{what:'round'});
      if(Q.round===2) qHint(Q,'r2','THE DAWN LIGHT IS ON THE MIRROR. WATCH THE KING',220);
      if(Q.round===3) qHint(Q,'r3','THE KING HAS YOUR HULL PLATE. IT SHINES LIKE THE SUN',240); }
    return true; }
  if(Q.phase==='out'){ const t=++Q.pt; if(t===1){ SND.sfx('drop',0.6); showToast('~SHE THROWS YOU OUT OF HER COURT!',150); }
    if(t===70){ courtPlaces(Q); TL('quiet'); } if(t>=110){ Q.phase='fight'; } return true; }
  if(Q.phase==='won'){ const t=++Q.pt; P.vx=0; qWon(Q,t); return true; }
  return false;
}
function qLeap(Q){ const q=Q.queen, J=q.jump; J.t++; const f=Math.min(1,J.t/50);
  q.x=J.x0+(J.x1-J.x0)*f; q.y=(J.up?QGY+(128-QGY)*f:128+(QGY-128)*f)-Math.sin(f*Math.PI)*50;
  if(f>=1){ q.y=J.up?128:QGY; q.st=J.up?'throne':'walk'; q.jump=null; if(!J.up){ Q.shake=18; SND.sfx('crash',0.6); SND.sfx('stomp',0.5); } } }

function qHurtPlayer(Q,from,k,by){
  if(P.inv>0||Q.phase!=='fight') return;
  TL('hit',by||'queen');   // a short knock, then she backs off to gloat
  Q.hp--; P.inv=80; P.push=9; P.pushV=(P.x+5<from?-1:1)*(k||1.8); P.vy=-3.5; Q.queen.back=110; P.grnd=false; SND.sfx('pinch'); burst(P.x+5,P.y+8,'#ffffff',6);
  if(Q.hp<=0){ Q.phase='out'; Q.pt=0; TL('reset','thrown_out'); TL('ev','queen',{what:'thrown_out'}); }
}
// where a mirror sends its light, and what it hits
// round one: clouds drift over the moon, and the light comes and goes
const qMoonCloud=Q=>Q.round===1?Math.max(0,Math.min(1,Math.min((Q.t%480)-300,470-(Q.t%480))/30)):0;   // 1 = the moon is clear
const qLightOn=Q=>Q.round!==1||qMoonCloud(Q)>0.6;
function qBeam(Q){
  const src=Q.round<3?Q.mirrors[0]:null;
  if(!src||src.s===0||!qLightOn(Q)) return null;
  const dir=src.s===1?1:-1, y=src.y, q=Q.queen, k=Q.king;
  let end=dir>0?436:138, hit=null;
  if(k.st!=='dazed'&&Math.abs(k.x-src.x)>8&&(k.x-src.x)*dir>0){ const e=k.x-dir*10; if((e-end)*dir<0){ end=e; hit='king'; } }
  const qe=q.x-dir*30; if(q.st!=='throne'&&q.st!=='leap'&&(qe-src.x)*dir>0&&(qe-end)*dir<0){ end=qe; hit='queen'; }
  return {x0:src.x+dir*6,x1:end,y,dir,hit};
}
function qHeight(q){ return q.st==='dazzled'?35:q.st==='slam'&&q.t>38&&q.t<52?39:48; }
function updateCourt(Q){
  if(Q.stage==='foot'){ Q.t++;
    const near=P.x>200; Q.door=Math.max(0,Math.min(1,Q.door+(near?0.008:0)));
    if(near&&Q.door<0.02&&!Q.opening){ Q.opening=true; SND.sfx('rumble',0.5); }
    if(Q.door>0.6) L7F.doorBlock.y=-999;
    if(Q.door>0.6&&P.x>300&&Q.fade===0) Q.fade=1;
    if(Q.t===40) showToast('~THE INSIDE OF THE FOOT',160);
    return; }
  SND.queenMood(Q.round,0);
  if(Q.phase!=='fight') return;
  Q.t++;
  const q=Q.queen, k=Q.king, R=QROUND[Q.round], feet=P.y+P.h, px5=P.x+5;
  if(Q.stun>0){ Q.stun--; P.vx*=0.3; }
  // the mirrors: stand by one and press down to turn it
  const down=K['ArrowDown']||K['KeyS'];
  Q.eat=false;
  for(const m of Q.mirrors){ if(m.broken) continue; const nearM=Math.abs(px5-m.x)<12&&P.grnd&&feet>=QGY-1;
    if(nearM){ Q.eat=true; const want=Q.queen.x>m.x?1:2; if(down&&!Q.downHeld&&m.s!==want){ m.s=want; SND.sfx('lever',1.2); TL('ev','queen',{what:'mirror'}); } } }
  // the hull plate, once it's yours: raise it to catch the sun
  if(Q.hasPlate){ Q.eat=true; if(Q.beamCool>0) Q.beamCool--; if(Q.beamT>0) Q.beamT--;
    if(down&&!Q.downHeld&&Q.beamCool===0){ Q.beamT=46; Q.beamCool=110; SND.sfx('orb',0.7); } }
  Q.downHeld=down;
  // the plate on the ground: walk over it to take it
  if(Q.plate){ const pl=Q.plate; pl.vy+=0.3; pl.y=Math.min(QGY,pl.y+pl.vy); pl.x+=pl.vx; pl.vx*=0.96; pl.x=Math.max(150,Math.min(430,pl.x));
    if(pl.y>=QGY&&Math.abs(pl.vy)>1){ pl.vy*=-0.4; } if(Math.abs(px5-pl.x)<10&&feet>QGY-30){ Q.plate=null; Q.hasPlate=true; TL('ev','queen',{what:'plate'}); SND.sfx('orb'); score+=500;
      showToast('YOUR HULL PLATE! IT SHINES LIKE THE SUN',200); } }

  // the light: a mirror's beam, or the plate's
  let beam=qBeam(Q);
  if(Q.hasPlate&&Q.beamT>0){ const dir=P.dir, y=P.y+8; let end=dir>0?436:138, hit=null; const qe=q.x-dir*30;
    if((qe-px5)*dir>0&&(qe-end)*dir<0&&Math.abs(y-(q.y-34))<34){ end=qe; hit='queen'; }
    beam={x0:px5+dir*8,x1:end,y,dir,hit,sun:true}; }
  Q.beam=beam;
  if(beam&&beam.hit==='queen'&&q.st!=='dazzled'&&q.st!=='hurt'&&q.immune<=0){
    q.st='dazzled'; q.t=0; TL('ev','queen',{what:'dazzle',by:beam.sun?'plate':'mirror'}); SND.sfx('heart',1.4); SND.sfx('pinch',0.5); qSay(k,Q.round===1?'MY QUEEN?!':'NOT AGAIN!',60);
  }
  if(beam&&beam.hit==='king'&&k.st!=='blind'){ k.st='blind'; k.t=0; qSay(k,'MY EYES! MY BEAUTIFUL EYES!',70); }

  // the Queen
  q.t++; if(q.immune>0) q.immune--; if(q.cool>0) q.cool--;
  const dx=px5-q.x;
  const showOff=['meddle','strut','shine','gloat'].includes(k.st);   // the King is showing off: she steps back to let him
  if(q.st==='walk'&&showOff){ let want=k.x+100; if(want>372) want=k.x-100; want=Math.max(QMINX,Math.min(372,want));
    if(Math.abs(want-q.x)>2) q.x+=Math.sign(want-q.x)*1.2; q.dir=dx<0?-1:1; }
  else if(q.st==='walk'&&q.back>0){ q.back--; q.dir=dx<0?-1:1; const away=dx<0?1:-1;          // pleased with herself: she scuttles off and gives him room
    q.x=Math.max(QMINX,Math.min(372,q.x+away*1.1)); }
  else if(q.st==='walk'){ q.dir=dx<0?-1:1; if(Math.abs(dx)>58) q.x+=q.dir*R.speed; q.x=Math.max(QMINX,Math.min(372,q.x));
    if(q.cool<=0&&Math.abs(dx)<R.far){ q.st=(Math.random()<0.6&&Math.abs(dx)<80)?'snip':'slam'; q.t=0; } }
  else if(q.st==='snip'){ if(q.t===30) SND.sfx('pinch',0.7);
    if(q.t>=30&&q.t<44){ const a=q.x+q.dir*40, b=q.x+q.dir*(54+Math.min(1,(q.t-30)/6)*52); if(ov(P.x,P.y,P.w,P.h,Math.min(a,b),QGY-20,Math.abs(b-a),20)) qHurtPlayer(Q,q.x,0,'claw'); }
    if(q.t>=60){ q.st='walk'; q.cool=R.cool[0]+Math.random()*(R.cool[1]-R.cool[0]); } }
  else if(q.st==='slam'){ if(q.t===38){ Q.shake=14; SND.sfx('crash',0.6); q.waves.push({x:q.x-44,d:-1},{x:q.x+44,d:1}); }
    if(q.t>=70){ q.st='walk'; q.cool=R.cool[0]+Math.random()*(R.cool[1]-R.cool[0]); } }
  else if(q.st==='dazzled'){ if(q.t>=R.dazzle){ q.st='walk'; q.immune=150; q.cool=40; qSay(k,'SHE SEES YOU NOW!',60); } }
  else if(q.st==='hurt'){ if(q.t===1){ Q.shake=30; SND.sfx('crash',0.8); SND.sfx('rumble',0.7); }
    if(q.t===24){ for(const i of Q.round===1?[0]:Q.round===2?[1]:[2,3]) Q.chains[i]=0; Q.shake=16; SND.sfx('lever',0.6); SND.sfx('crash',0.5);
      showToast(Q.round<3?'~HER THRASHING TEARS AWAY ONE OF THE PINK VINES!':'~THE LAST VINE TEARS AWAY! THE GIANT IS FREE!',200); }
    if(Q.round===2&&q.t===44){ const m=Q.mirrors[0]; m.broken=1; m.s=0; Q.shake=12; SND.sfx('crash',0.7); SND.sfx('lever',0.5); burst(m.x,m.y,'#e8f0ff',12); burst(m.x,m.y,'#ffffff',8); }   // and her thrashing smashes the mirror
    if(q.t>=70){ if(Q.round<3){ Q.round++; Q.phase='between'; Q.pt=0; q.st='walk'; } else { Q.phase='grab'; Q.pt=0; } } }
  for(const w of q.waves){ w.x+=w.d*2.6; if(Math.abs(px5-w.x)<7&&feet>QGY-8) qHurtPlayer(Q,w.x,2.2,'wave'); }
  q.waves=q.waves.filter(w=>w.x>130&&w.x<440);
  // her back is solid when she's down; touching her otherwise hurts
  const h=qHeight(q), top=q.y-h;
  if(q.st==='dazzled'){ LEVEL.qplat.x=q.x-36; LEVEL.qplat.y=top; } else { LEVEL.qplat.x=-999; }
  if(q.st==='dazzled'&&P.grnd&&P.on==='p'&&Math.abs(feet-top)<0.6&&Math.abs(px5-q.x)<40){            // stamped on the crack
    q.st='hurt'; q.t=0; TL('ev','queen',{what:'stamp'}); P.vy=-7; P.grnd=false; score+=2000; burst(q.x,top,'#ffd040',14); burst(q.x,top,'#ffffff',10);
    qSay(k,['MY QUEEN!','NO NO NO!','MY POOR QUEEN!'][Q.round-1],80); }
  else if(q.st!=='dazzled'&&q.st!=='hurt'&&ov(P.x,P.y,P.w,P.h,q.x-38,top-2,76,h-2)&&Q.phase==='fight'){      // her shell, while she can see: it throws you off, but only her claws and her stamping hurt
    const onTop=P.vy>0&&feet-P.vy<=top+3, away=px5<q.x?-1:1;
    P.vy=onTop?-5:Math.min(P.vy,-2.5); if(onTop) P.y=top-P.h-1; P.grnd=false;
    if(P.push<=0){ SND.sfx('lever',0.7); burst(px5,onTop?top:P.y+10,'#ffffff',4); TL('ev','queen',{what:'bounce'}); }
    P.push=12; P.pushV=away*2.4; qHint(Q,'shell','HER SHELL IS TOO HARD. DAZZLE HER FIRST',200); }

  // the King: he gets in the way
  k.t++; if(k.cool>0) k.cool--;
  const kdx=px5-k.x;
  if(k.st==='dazed'){ if(k.t>=360){ k.st='cower'; k.t=0; } }
  else if(k.st==='blind'){ k.x+=(430-k.x)*0.03; if(k.t>=90){ k.st='cower'; k.t=0; } }
  else if(k.st==='flee'){ k.dir=1; k.x=Math.min(430,k.x+1.4); if(k.x>=430){ k.st='cower'; k.t=0; } }
  else if(k.st==='meddle'){ const m=Q.mirrors[0]; k.dir=Math.sign(m.x+12-k.x)||-1; k.x+=k.dir*0.9;
    if(Math.abs(k.x-(m.x+12))<2){ if(++k.flashT>24){ m.s=0; k.flashT=0; k.st='cower'; k.cool=160; qSay(k,'HER MAJESTY FORBIDS IT!',80); SND.sfx('lever',0.8); } } }
  else if(k.st==='strut'){ k.dir=kdx<0?-1:1; if(Math.abs(kdx)>64&&k.x>160) k.x+=k.dir*1.1; else if(k.t>50){ k.st='shine'; k.t=0; qSay(k,'BEHOLD! MY SHINY!',60); } if(k.t>300){ k.st='cower'; k.t=0; } }
  else if(k.st==='gloat'){ if(k.t===1) qSay(k,'HA! HA! HA!',60); if(k.t>=100){ k.st='cower'; k.t=0; k.cool=160+Math.random()*120; } }
  else if(k.st==='shine'){ k.dir=kdx<0?-1:1; if(k.t===30){ SND.sfx('orb',1.4); if(Math.abs(kdx)<170&&Math.abs(feet-QGY)<40){ Q.stun=50; Q.flash=24; qHint(Q,'shine','THE KING IS BLINDING YOU WITH YOUR OWN HULL PLATE! STAMP ON HIM',220); } }
    if(k.t>=60){ k.st='gloat'; k.t=0; } }
  else { // cower: hang back near the throne, and wander in front of the mirror's light now and then
    const home=Q.round===1&&(Math.floor(Q.t/400)%2)?300:420; k.dir=Math.sign(home-k.x)||k.dir; if(Math.abs(home-k.x)>2) k.x+=k.dir*0.6;
    if(Q.round===2&&Q.mirrors[0].s!==0&&k.cool<=0) { k.st='meddle'; k.t=0; k.flashT=0; }
    if(Q.round===3&&k.carry&&k.cool<=0){ k.st='strut'; k.t=0; qSay(k,'STAND BACK, MY QUEEN! WATCH THIS!',80); }
    if(Q.round===1&&k.cool<=0&&!k.say){ qSay(k,['GET HIM, MY QUEEN!','PINCH HIM! PINCH HIM!','THAT\'S MY QUEEN!'][Math.floor(Q.t/300)%3],80); k.cool=360; } }
  k.x=Math.max(150,Math.min(432,k.x));
  // stamp on the King: he's a coward, he goes down easy
  if(k.st!=='dazed'&&P.vy>0&&feet>QGY-24&&feet<QGY-8&&Math.abs(kdx)<14){
    P.vy=-6; P.grnd=false; k.st='dazed'; k.t=0; TL('ev','queen',{what:'king'}); SND.sfx('flick',0.8); burst(k.x,QGY-18,'#ffd040',6);
    if(k.carry&&Q.round===3){ k.carry=false; Q.plate={x:k.x,y:QGY-24,vx:-k.dir*1.6||1.6,vy:-3}; qSay(k,'MY SHINY! GIVE IT BACK!',90); }
    else qSay(k,'OOF... WHO TURNED OUT THE LIGHTS?',90); }
  qCoach(Q);
}
// the coach: one line that always says what to do next, and an arrow over the thing to use
function qCoach(Q){
  const q=Q.queen, k=Q.king, px5=P.x+5; let say='', at=null;
  if(q.st==='hurt'){ say='YES! THAT HURT HER!'; }
  else if(q.st==='dazzled'){ const top=q.y-qHeight(q); say='SHE CAN\'T SEE! JUMP ON THE GLOWING CRACK'; at={x:q.x-q.dir*13,y:top-14}; }
  else if(q.immune>0){ say='SHE CAN SEE AGAIN. DODGE HER FOR A MOMENT'; }
  else if(Q.round===3){
    if(Q.hasPlate){ say=Q.beamCool>0?'THE PLATE IS COOLING. KEEP AWAY FROM HER':'FACE HER AND PRESS DOWN TO FLASH THE SUN'; }
    else if(Q.plate){ say='GRAB YOUR HULL PLATE!'; at={x:Q.plate.x,y:Q.plate.y-6}; }
    else if(['strut','shine','gloat'].includes(k.st)){ say='JUMP ON THE KING! GET YOUR HULL PLATE BACK'; at={x:k.x,y:QGY-26}; }
    else say='DODGE HER. THE KING WILL COME OUT TO SHOW OFF'; }
  else { const m=Q.mirrors[0], want=q.x>m.x?1:2, near=Math.abs(px5-m.x)<12;
    if(Q.round===2&&k.st==='meddle'){ say='STOP THE KING! JUMP ON HIM'; at={x:k.x,y:QGY-26}; }
    else if(m.s!==want){ if(near){ say='PRESS DOWN TO TURN THE MIRROR TOWARDS HER'; } else { say='RUN TO THE MIRROR'; } at={x:m.x,y:m.y-10}; }
    else if(Q.beam&&Q.beam.hit==='king'){ say='THE KING IS IN THE WAY OF THE LIGHT!'; }
    else if(!qLightOn(Q)){ say='WAIT FOR THE MOON TO COME OUT. DODGE HER'; }
    else say='LURE HER INTO THE LIGHT'; }
  if(q.waves.length&&!Q.hints.jump){ Q.hints.jump=true; showToast('JUMP OVER HER SHOCKWAVES!',150); }
  Q.coach=say; Q.arrow=at;
}

// victory: she falls, and the chains that hold the giant snap one by one
function qWon(Q,t){
  const q=Q.queen, k=Q.king; SND.queenMood(3,Math.min(1,t/120));
  if(t===1){ q.st='down'; Q.shake=40; SND.sfx('crash',0.9); SND.sfx('rumble',0.8); showToast('~THE QUEEN IS BEATEN!',200); qSay(k,'MY QUEEN! I... I SURRENDER!',120); k.st='bow'; }
  for(let i=0;i<4;i++) if(t===90+i*40){ Q.chains[i]=0; Q.shake=16; SND.sfx('crash',0.7); SND.sfx('lever',0.6); }
  if(t===260){ showToast('~THE VINES LET GO! THE GIANT IS FREE',260); SND.sfx('heart',0.6); }
  if(t===300&&!partsFound.includes(3)) partsFound.push(3);
  if(t===420){ gameover=true; win=true; overAt=frame; score+=5000; SND.sfx('win'); }
  camX+=(Math.max(0,Math.min(160,P.x-150))-camX)*0.05;
}

// ── Art ──
// the foot from inside: steel floor plates, ribs and pipes, nearly black. His lamp shows a little of it.
function buildFootTerrain(){
  const p=new Pix(320,200), N=noise2(91,320);
  for(let y=0;y<200;y++) for(let x=0;x<320;x++){
    let c='#000000';
    if(y>=QGY){ const py=y-QGY; c=ramp(['#0c0d10','#16181c','#22262c','#30353d'],0.55-py*0.03+N(x/6,y/6)*0.3-(x%48<2?0.3:0),x,y); if(py===0) c='#4a525c'; }
    else if(y<14) c=ramp(['#06070a','#0e1014'],N(x/8,y/4),x,y);
    else if(x<12) c=ramp(['#06070a','#121418'],N(x/4,y/8),x,y);
    else { const rib=x%64<6, pipe=Math.abs(y-40)<3||Math.abs(y-48)<2;
      c=rib?ramp(['#08090c','#14171c','#1c2026'],0.4+(x%64<2?0.4:0)+N(x/4,y/9)*0.2,x,y):pipe?ramp(['#140e08','#2a1c10','#3a2814'],0.5+(y%2)*0.2,x,y):ramp(['#030304','#06070a','#0a0b0e'],N(x/12,y/12),x,y); }
    p.set(x,y,c); }
  return p.done();
}
// the court: crushed jungle, the giant's foot and its chains, her throne made of the Kestrel
function buildCourtTerrain(){
  const W=480, p=new Pix(W,200), N=noise2(93,W), N2=noise2(94,W);
  const STEEL=['#0e1014','#1c2026','#2c323a','#424a54','#5e6872','#8a949e'], BRASS=['#2a1a0c','#4a3016','#6e4a20','#97702e','#c49a48'];
  const MUD=['#0e0a0c','#1a1216','#261a1c','#342426'], GRASS=['#0e2a1a','#1a4426','#2a6a34','#3e8a3e'];
  for(let y=0;y<200;y++) for(let x=0;x<W;x++){
    let c=null; const n=N(x/7,y/7);
    if(y>=QGY){ const py=y-QGY; c=py<3?ramp(GRASS,0.15+n*0.5-(x>150&&x<430?0.25:0),x,y):ramp(MUD,0.7-py*0.03+n*0.3,x,y);
      if(py>=3&&((x*7+y*3)%23===0)) c='#4a3a2a'; }                                  // splinters in the mud
    // the giant's foot: the ankle rising out of sight, the toe cap, rivets, a door in the toe
    if(x<92&&y<QGY){ const cyl=1-Math.abs(x-46)/46; c=ramp(STEEL,0.15+cyl*0.6+n*0.12-(y%40<2?0.3:0),x,y); if(x%30===14&&y%40===6) c=STEEL[5];
      if(y>52&&y<70) c=ramp(BRASS,0.2+cyl*0.6+(y===53?0.3:0),x,y); }                  // the shackle round the ankle
    if(x>=92&&x<138&&y>=136&&y<QGY){ const r=(x-92)/46, top=136+Math.round(Math.pow(r,3)*14); if(y>=top) c=ramp(STEEL,0.25+(1-r)*0.4+n*0.15-(y-top<2?-0.2:0),x,y); if(x>=128&&y>=top&&x<138) c=ramp(STEEL,0.15+n*0.1,x,y); }
    if(x>=132&&x<137&&y>=142&&y<QGY) c=x===132||x===136?'#05060a':'#0a0c10';              // the door (open)
    // the throne: the Kestrel's fuselage on its side, a fin for a back, scrap and shells piled round it
    if(x>=436&&y>=128&&y<QGY){ const r=(y-128)/44; c=ramp(['#2a3040','#4a5468','#7a869a','#aab6c6'],0.2+Math.sin(r*Math.PI)*0.6+N2(x/5,y/5)*0.2-(x%16<1?0.3:0),x,y);
      if((y-128)%14===6&&x%8<4) c='#d07020'; }
    if(x>=446&&x<474&&y>=70&&y<128){ const e=(y-70)/58*28; if(x-446<e||x-446<4) c=ramp(['#2a3040','#4a5468','#7a869a','#aab6c6'],0.3+(x-446)/40+N2(x/5,y/5)*0.2,x,y); if(y===96&&x-446<e) c='#d07020'; }
    if(c) p.set(x,y,c); }
  const cv=p.done(), g=cv.getContext('2d');
  // fallen trees: trunks lying flat, pointing away from the foot
  const R=rng(95);
  for(const [x0,len,y0] of [[150,90,QGY-6],[300,70,QGY-5],[200,60,QGY-4]]){ for(let i=0;i<len;i++){ const x=x0+i, y=y0+Math.round(Math.sin(i*0.05)*1);
      g.fillStyle=i%9<1?'#1a0c14':'#2a1424'; g.fillRect(x,y,1,5); g.fillStyle='#3a1e32'; g.fillRect(x,y,1,1); }
    for(let k=0;k<5;k++){ const fx=x0+len-4+k*3; g.fillStyle='#1a4426'; g.fillRect(fx,y0-2-k%2*2,6,2); } }      // its crushed fronds
  // what the foot did to the jungle: palms snapped off at the stump, one lying full length with its crown in the mud
  for(const [x,h] of [[156,26],[232,18],[318,30],[410,22]]){
    for(let y=0;y<h;y++){ const w=7-Math.floor(y/10); g.fillStyle=y%5<1?'#1a0c14':'#2e1628'; g.fillRect(x-w/2|0,QGY-y,w,1); g.fillStyle='#46223c'; g.fillRect(x-(w/2|0),QGY-y,1,1); }
    for(let k=0;k<7;k++){ g.fillStyle=k%2?'#c8a888':'#8a6a5a'; g.fillRect(x-3+k,QGY-h-1-((k*5)%4),1,2+((k*3)%3)); } }          // the splintered top
  for(let i=0;i<120;i++){ const x=318+i*0.9, y=QGY-30+i*0.24; g.fillStyle=i%11<1?'#1a0c14':'#2e1628'; g.fillRect(Math.round(x),Math.round(y),2,4); }   // the snapped trunk, fallen across the scrap
  for(let k=0;k<9;k++){ const a=-0.8+k*0.2; for(let j=0;j<16;j++){ g.fillStyle=j%3?'#1e4a2a':'#2a6a34'; g.fillRect(Math.round(424+Math.cos(a)*j),Math.round(QGY-4+Math.sin(a)*j*0.4),2,1); } }
  // crab court: shells and hoarded scrap heaped round the edges
  for(let i=0;i<40;i++){ const x=140+R()*300, s=2+R()*3; g.fillStyle=R()<0.5?'#8a3a2a':'#c86a40'; g.fillRect(Math.round(x),QGY-Math.round(s),Math.round(s*2),Math.round(s)); }
  for(let i=0;i<26;i++){ const x=148+R()*290; g.fillStyle=['#9aa4b0','#c8a050','#6a7480'][i%3]; g.fillRect(Math.round(x),QGY-2-Math.round(R()*3),2,2); }
  // the scrap heap she's piled up: a platform
  g.fillStyle='#2a2e36'; g.fillRect(398,146,36,26); for(let i=0;i<24;i++){ g.fillStyle=['#5e6872','#8a949e','#c8a050','#3a404a'][i%4]; g.fillRect(398+Math.round(R()*34),146+Math.round(R()*24),3,2); }
  g.fillStyle='#aab6c6'; g.fillRect(398,146,36,1);
  return cv;
}
// the sky over the court: full of stars, the moon past full and going down, and then the dawn
const QSKY=[[[3,5,18],[16,20,56]],[[22,24,64],[200,92,80]],[[60,96,170],[255,200,120]]];
function qLerp(a,b,f){ return a.map((v,i)=>Math.round(v+(b[i]-v)*f)); }
let QSTARS=null;
function drawCourtBackground(Q,cx){
  if(Q.stage==='foot'){ ctx.fillStyle='#000'; ctx.fillRect(0,0,VW,VH); return; }
  const tod=Q.tod, i=tod<0.5?0:1, f=tod<0.5?tod/0.5:(tod-0.5)/0.5;
  const top=qLerp(QSKY[i][0],QSKY[i+1][0],f), hor=qLerp(QSKY[i][1],QSKY[i+1][1],f);
  for(let y=0;y<VH;y+=2){ const k=Math.min(1,y/150), c=qLerp(top,hor,k*k); ctx.fillStyle=`rgb(${c[0]},${c[1]},${c[2]})`; ctx.fillRect(0,y,VW,2); }
  // stars: a sky full of them, fading with the dawn
  if(!QSTARS){ const R=rng(96); QSTARS=[]; for(let s=0;s<170;s++) QSTARS.push([R()*360,11+Math.pow(R(),1.4)*130,R()]); }
  const sa=Math.max(0,1-tod*1.7);
  if(sa>0) for(const [sx,sy,b] of QSTARS){ const x=((sx-cx*0.05)%360+360)%360-20, tw=Math.sin(frame*0.05+sx*1.3+sy)>0.6;
    ctx.globalAlpha=sa*(b>0.85?1:0.4+b*0.5); ctx.fillStyle=b>0.9?'#ffffff':tw?'#c8d8ff':'#7888c0'; ctx.fillRect(Math.round(x),Math.round(sy),b>0.97?2:1,1); }
  ctx.globalAlpha=1;
  // the moon: past full now, its ring still round it, sinking as the night goes
  const my=Math.round(30+Math.max(0,tod)*240), mx=Math.round(250-cx*0.06);
  if(my<VH){ for(let dy=-9;dy<=9;dy++){ const dx=Math.sqrt(81-dy*dy)|0, term=Math.round(0.45*Math.sqrt(81-dy*dy));   // waning: the right edge has gone into shadow
      ctx.fillStyle=dy<-5?'#b0c8dd':'#d0eaf8'; ctx.fillRect(mx-dx,my+dy,dx+term,1); ctx.fillStyle='#1c2440'; ctx.fillRect(mx+term,my+dy,dx-term,1); }
    ctx.fillStyle='#8aaabb'; ctx.fillRect(mx-6,my-3,5,4); ctx.fillRect(mx-2,my+4,4,3);
    for(let rx=-16;rx<=16;rx++){ const ry=Math.round(4*Math.sqrt(1-rx*rx/256)); if(Math.abs(rx)>9){ ctx.fillStyle='rgba(180,220,240,0.22)'; ctx.fillRect(mx+rx,my-ry,1,ry*2); } } }
  // a cloud bank sliding over the moon, round one
  if(Q.stage==='court'&&Q.round===1&&Q.phase!=='intro'){ const c=1-qMoonCloud(Q), cxm=mx+Math.round((1-c)*60);
    if(c>0) for(const [ox,oy,w] of [[-26,-4,30],[-14,-10,26],[0,-2,34],[-34,4,40],[10,6,26]]){ ctx.fillStyle=`rgba(14,18,40,${(0.92*c).toFixed(2)})`; ctx.fillRect(cxm+ox,my+oy,w,9); ctx.fillStyle=`rgba(60,70,110,${(0.6*c).toFixed(2)})`; ctx.fillRect(cxm+ox+2,my+oy,w-4,1); } }
  // the sun, coming up behind the throne
  if(tod>0.6){ const sy=Math.round(VH-40-(tod-0.6)/0.4*110), sx=Math.round(330-cx*0.5);
    for(let r=26;r>0;r-=2){ ctx.fillStyle=`rgba(255,${180+r*2},${90+r*3},${(0.05+(26-r)*0.004).toFixed(3)})`; ctx.beginPath(); ctx.arc(sx,sy,r+10,0,Math.PI*2); ctx.fill(); }
    ctx.fillStyle='#fff2c0'; ctx.beginPath(); ctx.arc(sx,sy,11,0,Math.PI*2); ctx.fill(); }
  // the jungle he started in: the same hills and trees, from the bottom of the crater
  BG.layers.forEach(L=>{ const w=L.img.width, off=Math.floor((cx+600)*L.f)%w; for(let x=-off;x<VW;x+=w) ctx.drawImage(L.img,x,0); });
  const tint=tod<0.5?[`rgba(20,30,80,${(0.3-tod*0.2).toFixed(2)})`]:[`rgba(${Math.round(120+(tod-0.5)*200)},${Math.round(60+(tod-0.5)*160)},60,${(0.12+(tod-0.5)*0.1).toFixed(2)})`];
  ctx.fillStyle=tint[0]; ctx.fillRect(0,0,VW,VH);
}
// the Bloom, roped round the giant's ankle (drawn in bloom7.js): one to a stake behind it, one to a stake in front, two right across the court to her throne
const QCHAINS=[[[60,62],[20,QGY-2]],[[86,64],[178,QGY-2]],[[88,58],[446,90]],[[88,66],[440,130]]];
function drawChain(x0,y0,x1,y1,sag,broken,t){
  const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/4.5);
  for(let i=0;i<=n;i++){ const f=i/n; if(broken&&f>0.45&&f<0.55) continue;
    let x=x0+(x1-x0)*f, y=y0+(y1-y0)*f+Math.sin(f*Math.PI)*sag;
    if(broken){ const d=f<0.5?f/0.45:(1-f)/0.45; y+=Math.min(60,t*0.6)*(1-d)*1; }
    const odd=i&1, X=Math.round(x), Y=Math.round(y);
    if(odd){ ctx.fillStyle='#0a0b0e'; ctx.fillRect(X-2,Y-3,4,7); ctx.fillStyle='#5a6270'; ctx.fillRect(X-1,Y-2,2,5); ctx.fillStyle='#aab4c0'; ctx.fillRect(X-1,Y-2,1,2); }
    else { ctx.fillStyle='#0a0b0e'; ctx.fillRect(X-3,Y-2,7,4); ctx.fillStyle='#6a7480'; ctx.fillRect(X-2,Y-1,5,2); ctx.fillStyle='#c0c8d4'; ctx.fillRect(X-2,Y-1,2,1); ctx.fillStyle='#1a1c22'; ctx.fillRect(X,Y-1,1,2); } }
}
function drawCourtWorld(Q){
  const cx=Math.round(camX);
  if(Q.stage==='foot'){ drawFootWorld(Q); return; }
  const tod=Q.tod;
  ctx.fillStyle=tod<0.5?`rgba(10,16,50,${(0.32-tod*0.3).toFixed(2)})`:`rgba(255,160,80,${((tod-0.5)*0.12).toFixed(3)})`; ctx.fillRect(cx,0,VW,VH);
  for(let i=0;i<QCHAINS.length;i++){ const [[a,b],[c,d]]=QCHAINS[i]; drawChain(a,b,c,d,i>=2?18:6,!Q.chains[i],Q.snapT[i]); }
  // the light: the moon or the dawn coming down onto a mirror
  const src=Q.round<3?Q.mirrors[0]:null;
  if(src&&Q.phase!=='won'&&(Q.round!==1||qMoonCloud(Q)>0)){ const sx=Q.round===1?src.x-50:src.x-80, a=(0.16+0.04*Math.sin(frame*0.05))*(Q.round===1?qMoonCloud(Q):1), col=Q.round===1?'200,220,255':'255,190,140';
    for(let y=11;y<src.y;y++){ const f=(y-11)/(src.y-11), x=sx+(src.x-sx)*f, w=3+f*3; ctx.fillStyle=`rgba(${col},${a.toFixed(3)})`; ctx.fillRect(Math.round(x-w),y,Math.round(w*2),1); } }
  // the mirrors: polished shields on posts
  for(let i=0;i<Q.mirrors.length;i++){ const m=Q.mirrors[i];
    if(m.broken){ if(m.broken<24) m.broken++; const f=Math.min(1,m.broken/24), a=f*f*1.5, SN=QGY-20, L=SN-m.y;   // smashed: the post snaps, the top falls, the shield lies cracked against the stump
      rect(m.x-1,SN,3,QGY-SN,'#3a2a1a'); rect(m.x-1,SN,1,QGY-SN,'#6a4a2a'); rect(m.x-2,SN-1,1,2,'#6a4a2a'); rect(m.x+1,SN-2,1,2,'#3a2a1a');   // the jagged stump
      const tx=m.x+Math.sin(a)*L, ty=SN-Math.cos(a)*L; if(f<1){ qSeg(m.x,SN,tx,ty,3,'#3a2a1a'); rect(Math.round(tx)-6,Math.round(ty)-1,12,3,'#8a94a8'); }
      else { rect(m.x+4,QGY-3,26,2,'#3a2a1a'); rect(m.x+4,QGY-3,26,1,'#5a3a20');                                        // the broken top, lying in the dirt
        for(let k=0;k<12;k++){ const yy=QGY-1-k, xx=m.x-8+Math.round(k*0.35); rect(xx,yy,10,1,k>8?'#c8d0e0':k>4?'#8a94a8':'#5a6478'); }   // the shield, leaning on the stump
        rect(m.x-6,QGY-9,1,4,'#2a3040'); rect(m.x-5,QGY-6,2,1,'#2a3040'); rect(m.x-3,QGY-10,1,3,'#2a3040');               // its crack
        for(const [dx,c] of [[-14,'#a8b8d8'],[-11,'#8a94a8'],[6,'#c8d0e0'],[9,'#8a94a8']]) rect(m.x+dx,QGY-1,2,1,c);
        if((frame>>3)%7===0) rect(m.x-4,QGY-11,1,1,'#ffffff'); }
      continue; }
    rect(m.x-1,m.y+6,3,QGY-m.y-6,'#3a2a1a'); rect(m.x-1,m.y+6,1,QGY-m.y-6,'#6a4a2a');
    const lit=src===m, cols=lit?['#e8f0ff','#a8b8d8','#5a6888']:['#8a94a8','#5a6478','#2a3040'];
    if(m.s===0){ rect(m.x-6,m.y-1,12,3,cols[1]); rect(m.x-6,m.y-1,12,1,cols[0]); }                       // face up to the sky
    else { const d=m.s===1?1:-1; for(let k=-6;k<=6;k++){ rect(m.x+Math.round(k*0.5*d*-1),m.y+k,2,1,k<-3?cols[0]:cols[1]); } rect(m.x+d*2,m.y-6,1,12,cols[2]); }
    if(Math.abs(P.x+5-m.x)<12&&Q.phase==='fight'&&(frame>>4)&1) px('V',m.x-1,m.y-16,'#ffd040'); }
  // a beam across the court
  const B=Q.beam; if(B&&Q.phase==='fight'){ const x0=Math.min(B.x0,B.x1), w=Math.abs(B.x1-B.x0), sun=B.sun;
    ctx.fillStyle=sun?'rgba(255,230,150,0.35)':Q.round===1?'rgba(200,220,255,0.28)':'rgba(255,190,140,0.3)'; ctx.fillRect(x0,B.y-(sun?4:2),w,sun?9:5);
    ctx.fillStyle=sun?'#fff6d0':'#f0f6ff'; ctx.fillRect(x0,B.y,w,1);
    if(B.hit){ ctx.fillStyle='rgba(255,255,255,0.6)'; ctx.fillRect(B.x1-4,B.y-4,8,9); } }
  // the plate on the ground
  if(Q.plate){ ctx.save(); ctx.translate(Math.round(Q.plate.x),Math.round(Q.plate.y)); ctx.scale(0.6,0.6); drawPartPickup(3,0,0,false,0); ctx.restore(); }
  // her shockwaves
  for(const w of Q.queen.waves){ rect(Math.round(w.x)-4,QGY-6,8,6,'rgba(220,200,160,0.5)'); rect(Math.round(w.x)-2,QGY-9,4,3,'rgba(255,240,200,0.6)'); }
  // her court: little crabs on the scrap heap and the throne, watching. They cheer for her, and cower when she's hurt
  const cheer=Q.queen.st==='snip'||Q.queen.st==='slam'||(Q.phase==='grab'&&Q.pt>60&&Q.pt<280), fear=Q.queen.st==='dazzled'||Q.queen.st==='hurt'||Q.phase==='won'||(Q.phase==='grab'&&Q.pt>=280);
  const scat=Q.phase==='grab'&&Q.pt>430?(Q.pt-430)*1.8:0;          // when she runs, her court runs with her
  for(let [x,y,j] of [[404,146,0],[416,146,1],[428,146,2],[440,128,3],[452,128,4],[466,128,5],[475,128,6],[190,QGY,7],[420,QGY,8]]){
    if(scat){ x+=scat*(1+j%3*0.3); if(x>490) continue; }
    const hop=(cheer||scat)&&((frame>>3)+j)&1?2:0, sy=y-hop, e=fear&&(frame>>4)%3?'#3a1a10':'#fff6d0';
    rect(x-4,sy-4,8,3,'#8a2a1a'); rect(x-3,sy-5,6,1,'#c84a2a'); rect(x-5,sy-3,1,2,'#6a1a10'); rect(x+4,sy-3,1,2,'#6a1a10');
    rect(x-2,sy-7,1,2,'#6a1a10'); rect(x+1,sy-7,1,2,'#6a1a10'); rect(x-3,sy-8,2,1,e); rect(x+1,sy-8,2,1,e);
    if(cheer&&hop){ rect(x-6,sy-7,2,2,'#c84a2a'); rect(x+4,sy-7,2,2,'#c84a2a'); } }
  { const qa=Q.phase==='grab'?Math.max(0,Math.min(1,(486-Q.queen.x)/40)):1; if(qa>0){ ctx.globalAlpha=qa; drawQueen(Q); ctx.globalAlpha=1; } }
  const k=Q.king; if(Q.phase==='grab'&&k.x>484) return; drawKingCrab(k.x,QGY,0.9,frame,k.carry,k.dir,qKingPose(Q,k));
  if(k.st==='dazed') for(let j=0;j<3;j++){ const f=frame*0.15+j*2.1, x=Math.round(k.x+Math.cos(f)*9), y=Math.round(QGY-24+Math.sin(f)*2.5); rect(x,y-1,1,3,'#fff6d0'); rect(x-1,y,3,1,'#fff6d0'); }
  if(k.st==='shine'&&k.t>20&&k.t<40){ ctx.fillStyle='rgba(255,240,180,0.5)'; ctx.fillRect(Math.min(k.x,k.x+k.dir*170),QGY-34,170,10); }
  // the plate in his hands catching the sun
  if(Q.hasPlate){ const hx=P.x+5+P.dir*7, hy=P.y+6; ctx.save(); ctx.translate(Math.round(hx),Math.round(hy)); ctx.scale(0.45*P.dir,0.45); drawPartPickup(3,0,0,false,0); ctx.restore(); }
}
function qKingPose(Q,k){
  if(k.st==='dazed') return {crownDown:true};
  if(k.st==='bow') return {bow:0.7+0.3*Math.abs(Math.sin(frame*0.06)),still:true};
  if(k.st==='shine') return {raise:Math.min(1,k.t/16),lift:2,still:true};
  if(k.st==='gloat') return {lift:(frame>>3)&1?2:0,raise:0.6,still:true};
  if(k.st==='blind') return {crownHop:2,wide:true};
  if(k.st==='meddle') return {};
  return Q.queen.st==='dazzled'||Q.queen.st==='hurt'?{wide:true}:{};
}
// the Crab Queen: three times his size, a black-red shell mottled like old lacquer, those slit eyes from the shadow
const QPAL=['#120206','#2a060c','#4a0c14','#6e1620','#962a2c','#c04a3c','#e8806a'], QPAL_F=['#fff0f0','#ffd8d8','#ffc0c0','#ffa8a8','#ff9090','#ff7878','#ffffff'];
let QSHELL=null;
function buildQueenShell(pal){                         // the carapace, shaded from the top left, with its blotches and the crack
  const c=document.createElement('canvas'); c.width=90; c.height=40; const g=c.getContext('2d');
  for(let y=0;y<40;y++){ const yy=y-24; for(let x=0;x<90;x++){ const xx=x-45;
    const hw=Math.sqrt(Math.max(0,1-(yy<0?(yy/23)**2:(yy/14)**2)))*43; if(Math.abs(xx)>hw) continue;
    let k=0.5-(xx/43)*0.18-(yy/23)*0.32+(Math.abs(xx)>hw-2?-0.2:0)+(y<3?0.15:0);
    if(((x*7+y*13)%23)<3&&yy<6) k-=0.18;                                           // blotches
    if(yy>8) k-=0.25;                                                              // her underside
    const v=Math.max(0,Math.min(0.999,k))*(pal.length-1), i=Math.floor(v)+((v%1)>bay(x,y)?1:0);
    g.fillStyle=pal[Math.min(pal.length-1,i)]; g.fillRect(x,y,1,1); } }
  for(let k=-4;k<=4;k++){ const x=45+k*9, y=Math.round(24-Math.sqrt(Math.max(0,1-(k*9/43)**2))*23); g.fillStyle=pal[2]; g.fillRect(x-1,y-4-(k%2?0:2),3,5); g.fillStyle=pal[4]; g.fillRect(x,y-4-(k%2?0:2),1,2); }   // spikes along the crest
  return c;
}
function qSeg(x0,y0,x1,y1,w,col){ const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0))); ctx.fillStyle=col; for(let i=0;i<=n;i++){ const f=i/n; ctx.fillRect(Math.round(x0+(x1-x0)*f-w/2),Math.round(y0+(y1-y0)*f-w/2),w,w); } }
function qClaw(x,y,open,big,pal){                       // a pincer pointing forwards (+x): palm, the fixed finger below, the moving one above
  const s=big?1:0.8, P=(a,b,w,h,c)=>{ ctx.fillStyle=c; ctx.fillRect(Math.round(x+a*s),Math.round(y+b*s),Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s))); };
  P(-8,-8,16,14,pal[3]); P(-8,-8,16,3,pal[5]); P(-8,4,16,2,pal[1]); P(-4,-5,4,3,pal[6]);
  P(8,0,14,5,pal[3]); P(18,-2,6,4,pal[4]); P(20,-4,3,3,pal[5]);                            // fixed finger
  for(let k=0;k<3;k++) P(10+k*4,-1,2,1,pal[6]);                                           // its teeth
  const oy=Math.round(-open*10); P(8,-8+oy,13,5,pal[4]); P(18,-6+oy,6,5,pal[5]); P(20,-4+oy,3,4,pal[6]); P(8,-8+oy,13,1,pal[6]);
}
function drawQueen(Q){
  const q=Q.queen, st=q.st, t=q.t, d=q.dir;
  if(!QSHELL) QSHELL=[buildQueenShell(QPAL),buildQueenShell(QPAL_F)];
  const low=st==='dazzled'||st==='down'?14:st==='slam'&&t>38&&t<52?10:0, wob=st==='hurt'||st==='rise'?Math.round(Math.sin(t*0.8)*2):0, bob=st==='walk'||st==='flee'?((frame>>3)&1):0;
  const flash=(st==='hurt'&&(t>>2)&1)||(q.immune>0&&(q.immune>>3)&1&&st==='walk'), pal=flash?QPAL_F:QPAL, by=low-bob;
  ctx.save(); ctx.translate(Math.round(q.x)+wob,Math.round(q.y)); ctx.scale(d,1);
  // legs: four a side, jointed, pointed
  for(let k=0;k<4;k++){ const ph=st==='walk'||st==='flee'||st==='lunge'?Math.sin(frame*(st==='walk'?0.2:0.45)+k*1.7)*2:0, bx=-26+k*10, kneeY=-26+by+Math.abs(ph);
    const out=k<2?-1:1, kx=bx+out*(10+k%2*3), tx=kx+out*6+ph;
    qSeg(bx,-18+by,kx,kneeY,3,pal[2]); qSeg(kx,kneeY,tx,0,2,pal[3]); ctx.fillStyle=pal[5]; ctx.fillRect(Math.round(kx)-1,Math.round(kneeY)-1,2,2); }
  // the shell
  ctx.drawImage(QSHELL[flash?1:0],-45,-50+by);
  // the crack on her back, gold light leaking out
  const ck=st==='dazzled'?((frame>>2)&1?'#fff2a0':'#ffd040'):'#6a3010';
  ctx.fillStyle=ck; ctx.fillRect(-14,-48+by,3,2); ctx.fillRect(-12,-46+by,2,3); ctx.fillRect(-15,-44+by,3,2); ctx.fillRect(-11,-42+by,3,1); ctx.fillRect(-13,-40+by,2,2);
  if(st==='dazzled'){                                                               // dazzled: the crack splits open along her back and the light pours out of it
    const pu=0.5+0.5*Math.sin(frame*0.18), top=-50+by;
    ctx.globalAlpha=0.18+0.18*pu; ctx.fillStyle='#ffd040'; ctx.fillRect(-26,top-4,26,12); ctx.globalAlpha=1;
    for(let i=0;i<6;i++){ const x=-24+i*4, h=6+Math.round(((i*5+(frame>>2))%7)+pu*6);   // rays standing up off it
      ctx.globalAlpha=0.35+0.3*pu; ctx.fillStyle=i%2?'#fff2a0':'#ffd040'; ctx.fillRect(x,top+1-h,1,h); }
    ctx.globalAlpha=1;
    for(const [x,y] of [[-24,2],[-21,1],[-18,2],[-15,1],[-12,2],[-9,1],[-6,2],[-3,1]]){ ctx.fillStyle='#fff8d0'; ctx.fillRect(x,top+y,3,1); ctx.fillStyle='#ffb020'; ctx.fillRect(x,top+y+1,3,1); }
    for(let j=0;j<3;j++){ const ph=(frame*0.7+j*30)%60; ctx.fillStyle='#fff6d0'; ctx.fillRect(-20+j*7+Math.round(Math.sin((frame+j*40)*0.08)*2),Math.round(top-ph*0.4),1,1); } }
  // her face: mouthparts, eyestalks, eyes, and her crown sat between them
  ctx.fillStyle=pal[1]; ctx.fillRect(30,-24+by,8,6); ctx.fillStyle=pal[3]; ctx.fillRect(32,-22+by,2,3); ctx.fillRect(35,-22+by,2,3);
  qSeg(22,-44+by,20,-60+by,3,pal[2]); qSeg(32,-42+by,34,-58+by,3,pal[2]);
  const eyeOpen=st!=='dazzled'&&st!=='down';
  for(const ex of [20,34]){ if(eyeOpen){ ctx.fillStyle='#200404'; ctx.fillRect(ex-4,-66+by,9,8); ctx.fillStyle='#ff5a1a'; ctx.fillRect(ex-3,-65+by,7,6); ctx.fillStyle='#ffb040'; ctx.fillRect(ex-2,-64+by,5,4); ctx.fillStyle='#200404'; ctx.fillRect(ex,-65+by,1,6); }
    else { ctx.fillStyle='#200404'; ctx.fillRect(ex-4,-63+by,9,3); ctx.fillStyle='#ff5a1a'; ctx.fillRect(ex-3,-62+by,7,1); } }
  { const cx=4, cy=-52+by;                                                          // her crown, high on the crest of her shell
    ctx.fillStyle='#a07818'; ctx.fillRect(cx-9,cy+4,18,1); ctx.fillStyle='#ffd040'; ctx.fillRect(cx-9,cy,18,4);
    for(let k=0;k<4;k++){ ctx.fillRect(cx-9+k*5+(k===3?-1:0),cy-4-(k%3?2:0),2,4+(k%3?2:0)); } ctx.fillStyle='#fff2a0'; ctx.fillRect(cx-9,cy,18,1);
    ctx.fillStyle='#40e0ff'; ctx.fillRect(cx-1,cy+1,2,2); ctx.fillStyle='#ff3a6a'; ctx.fillRect(cx-6,cy+1,1,2); ctx.fillRect(cx+5,cy+1,1,2); }
  // claws: the big one forward does the work, the other guards
  const raise=st==='snip'?(t<30?Math.min(1,t/14):0):st==='slam'?(t<38?Math.min(1,t/20):0):0;
  const reach=st==='snip'&&t>=30&&t<44?Math.min(1,(t-30)/6)*52:0, open=st==='snip'?(t<30?Math.min(1,t/10):t<36?0:0.3):0.25+0.15*Math.sin(frame*0.05);
  if(st==='lunge'||st==='grab'){ const r=st==='grab'?1:Math.min(1,t/16), cl=st==='grab';
    qSeg(32,-26+by,44+r*6,-36-r*38+by,5,pal[2]); qClaw(50+r*8,-38-r*40+by,cl?0:1,true,pal);
    qSeg(-32,-26+by,-42,-34+by,4,pal[2]); ctx.save(); ctx.scale(-1,1); qClaw(46,-36+by,0.2,false,pal); ctx.restore(); }
  else if(reach>0){ qSeg(34,-24+by,40+reach,-10,5,pal[2]); qClaw(46+reach,-10,0,true,pal); }
  else if(st==='slam'&&t>=38&&t<56){ qSeg(34,-24+by,48,-8,5,pal[2]); qClaw(54,-6,0.1,true,pal); qSeg(-34,-24+by,-46,-8,4,pal[2]); ctx.save(); ctx.scale(-1,1); qClaw(52,-6,0.1,false,pal); ctx.restore(); }
  else { const ry=-Math.round(raise*30);
    qSeg(32,-26+by,44,-36+by+ry,5,pal[2]); qClaw(50,-38+by+ry,open,true,pal);
    const ry2=st==='slam'?ry:0; qSeg(-32,-26+by,-42,-34+by+ry2,4,pal[2]); ctx.save(); ctx.scale(-1,1); qClaw(46,-36+by+ry2,0.2,false,pal); ctx.restore(); }
  ctx.restore();
  if(st==='dazzled') for(let j=0;j<4;j++){ const f=frame*0.12+j*1.6, x=Math.round(q.x+d*24+Math.cos(f)*14), y=Math.round(q.y-72+Math.sin(f)*3); rect(x,y-1,1,3,'#fff6d0'); rect(x-1,y,3,1,'#fff6d0'); }
}
// in the dark of the foot: only his lamp, and the line of light that becomes a door
function drawFootWorld(Q){
  const dx=L7F.door.x, open=Q.door, h=40, half=Math.round(open*h/2+(open>0?1:0));
  // the light through the door
  if(open>0){ ctx.fillStyle=`rgba(200,220,255,${(0.08+open*0.2).toFixed(2)})`; ctx.beginPath(); ctx.moveTo(dx,QGY-20-half); ctx.lineTo(dx-90-open*60,QGY); ctx.lineTo(dx,QGY); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#e8f0ff'; ctx.fillRect(dx,QGY-20-half,8,half*2); }
  else if((frame>>5)%4!==0){ ctx.fillStyle='#c8d8ff'; ctx.fillRect(dx+3,QGY-h,1,h); }                         // a hairline of moonlight
  ctx.fillStyle='#1c2026'; ctx.fillRect(dx,QGY-h-60,8,60+(20-half)); ctx.fillRect(dx,QGY-20+half,8,20-half);       // the two leaves of the door
  ctx.fillStyle='#3a414a'; ctx.fillRect(dx,QGY-20-half-1,8,1); ctx.fillRect(dx,QGY-20+half,8,1);
}
function drawCourtFG(Q){
  if(Q.stage==='foot'){
    // his lamp: everything outside a small circle round him is lost in the dark
    const sx=Math.round(P.x+5-camX), sy=Math.round(P.y+6-camY);
    if(!drawCourtFG.c){ const c=document.createElement('canvas'); c.width=VW; c.height=VH; drawCourtFG.c=c; }
    const c=drawCourtFG.c, g=c.getContext('2d'); g.globalCompositeOperation='source-over'; g.fillStyle='rgba(0,0,0,0.94)'; g.fillRect(0,0,VW,VH);
    g.globalCompositeOperation='destination-out'; const gr=g.createRadialGradient(sx+P.dir*10,sy,4,sx+P.dir*10,sy,70); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr; g.fillRect(0,0,VW,VH);
    if(Q.door>0){ const dx=L7F.door.x-camX; const gr2=g.createRadialGradient(dx,QGY-20,4,dx,QGY-20,40+Q.door*120); gr2.addColorStop(0,'rgba(0,0,0,1)'); gr2.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr2; g.fillRect(0,0,VW,VH); }
    ctx.drawImage(c,0,0);
    { const dx=L7F.door.x-camX, half=Math.round(Q.door*20+(Q.door>0?1:0));               // the light itself, never in shadow
      if(Q.door>0){ ctx.fillStyle='#e8f0ff'; ctx.fillRect(dx,QGY-20-half,8,half*2); }
      else if((frame>>5)%5!==0){ ctx.fillStyle='#c8d8ff'; ctx.fillRect(dx+3,QGY-40,1,40); ctx.fillStyle='rgba(200,216,255,0.25)'; ctx.fillRect(dx+2,QGY-40,3,40); } }
    if(Q.fade>0){ ctx.fillStyle=`rgba(230,240,255,${Math.min(1,Q.fade/40).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
    return; }
  if(Q.phase==='fight'&&!gameover){
    if(Q.arrow) drawGuideArrow(Q.arrow.x,Q.arrow.y);
    if(Q.coach){ const w=textW(Q.coach)+8; ctx.fillStyle='rgba(4,8,18,0.82)'; ctx.fillRect((VW-w)>>1,24,w,11); pxc(Q.coach,27,(frame>>5)%2?'#ffe060':'#fff2b0'); } }
  if(Q.phase==='grab') drawGrabFG(Q);
  if(Q.phase==='finale'){ drawFinale(Q); return; }
  // speech
  const k=Q.king; if(k.say&&!gameover) drawBubble(k.x-camX,QGY-30,k.say.text,k.say.t);
  if(Q.flash>0){ ctx.fillStyle=`rgba(255,250,220,${(Q.flash/24*0.85).toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
  if(Q.fade>0){ ctx.fillStyle=`rgba(230,240,255,${Q.fade.toFixed(2)})`; ctx.fillRect(0,0,VW,VH); }
}
function drawCourtHUD(Q){
  if(Q.stage==='foot'||Q.phase==='finale') return;
  px('YOU',4,14,'#8affff'); for(let i=0;i<3;i++){ const x=22+i*8, on=i<Q.hp; rect(x,14,3,2,on?'#ff4a6a':'#3a1018'); rect(x+4,14,3,2,on?'#ff4a6a':'#3a1018'); rect(x,16,7,2,on?'#ff4a6a':'#3a1018'); rect(x+1,18,5,1,on?'#ff4a6a':'#3a1018'); rect(x+3,19,1,1,on?'#ff4a6a':'#3a1018'); }
  px('QUEEN',VW-58,14,'#ff9a6a'); for(let i=0;i<3;i++){ const on=i>=Q.round-1+(Q.queen.st==='hurt'||Q.phase==='won'?1:0); rect(VW-30+i*9,14,7,5,'#120608'); rect(VW-29+i*9,15,5,3,on?'#ff5a1a':'#3a1a10'); }
}
function drawCourtEnd(t){
  ctx.fillStyle='#02030a'; ctx.fillRect(0,0,VW,VH);
  for(let k=0;k<120;k++){ ctx.fillStyle=hash2(k,4)>0.8?'#ffffff':hash2(k,5)>0.5?'#8899cc':'#4a5478'; ctx.fillRect((k*97+31)%320,(k*61+13)%200,1,1); }
  ctx.fillStyle='#000000'; ctx.fillRect(0,0,VW,VH);
  thickText('THE END',100-3*2,2,'#ffffff');
}
