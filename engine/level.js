// ═══ Levels: geometry, and the hook into the play log ═══
// A level (or area) is plain data: its size, solid blocks (t:'g', stood on and walked into), one-way platforms
// (t:'p', stood on from above, dropped through with Down), walls (scenery only), pickups (orbs) and an exit.
// Build one with newLevel(), then solid()/plat()/wall()/orbRow() while it is the current LEVEL, and set
// L.colliders=[...L.solids,...L.plats] and L.spawn. Its behaviour (L.play) is attached by the game: see core.js.
// WW/WH/LEVEL always describe the level being played; loadLevel() swaps them.

// play log hook: TL('hit','hoarder'), TL('reset','pit'), TL('ev','queen',{...}). Does nothing if the log is off or missing.
const TL=(f,...a)=>{ try{ if(typeof TELE!=='undefined'&&TELE[f]) TELE[f](...a); }catch(e){} };
let WW = 2400, WH = 480, LEVEL;
const newLevel=(w,h,exit)=>({w,h,solids:[],plats:[],walls:[],orbs:[],exit});
const solid=(x,y,w,h)=>LEVEL.solids.push({x,y,w,h,t:'g'});
const plat =(x,y,w)=>LEVEL.plats.push({x,y,w,h:6,t:'p'});
const wall =(x,y,w,h)=>LEVEL.walls.push({x,y,w,h});
const orbRow=(x,top,n,step)=>{ for(let i=0;i<n;i+=2) LEVEL.orbs.push({x:x+i*step, y:top-11}); };
