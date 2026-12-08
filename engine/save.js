// ═══ Saving ═══
// Everything is kept in the browser's localStorage, under keys that start with the game's id
// (GAME.id, e.g. 'homebound-best'), so two games on the same site never share a save.
const SAVE={
  key: k=>(GAME.id||'game')+'-'+k,
  get(k){ try{ return localStorage.getItem(SAVE.key(k)); }catch(e){ return null; } },
  set(k,v){ try{ localStorage.setItem(SAVE.key(k),String(v)); }catch(e){} },
  getJSON(k,dflt){ try{ const v=JSON.parse(SAVE.get(k)); return v==null?dflt:v; }catch(e){ return dflt; } },
  setJSON(k,v){ SAVE.set(k,JSON.stringify(v)); },
};

// the furthest level reached, so any level up to it can be picked from the title
function bestLevel(){ return Math.min(LEVELS.length-1,Math.max(0,parseInt(SAVE.get('best'))||0)); }
function saveBest(n){ if(n>bestLevel()) SAVE.set('best',n); }
function loadSave(){ return bestLevel()>0?{best:bestLevel()}:null; }

// ── Progress: powers held and the state of the world, kept between visits ──
// For a game where the player gains powers and changes places as he goes (doors opened, puzzles solved,
// pickups taken, places charted). Nothing here is read unless the game uses it.
//   gainPower('gills'); hasPower('gills')
//   areaState('reef').doors.push('north'); saveProgress()
const PROGRESS={ loaded:false, powers:{}, areas:{}, extra:{} };
function loadProgress(){ if(PROGRESS.loaded) return PROGRESS; const v=SAVE.getJSON('progress',{});
  PROGRESS.powers=v.powers||{}; PROGRESS.areas=v.areas||{}; PROGRESS.extra=v.extra||{}; PROGRESS.loaded=true; return PROGRESS; }
function saveProgress(){ loadProgress(); SAVE.setJSON('progress',{powers:PROGRESS.powers, areas:PROGRESS.areas, extra:PROGRESS.extra}); }
function gainPower(id){ loadProgress().powers[id]=true; saveProgress(); }
function hasPower(id){ return !!loadProgress().powers[id]; }
function areaState(id){ const A=loadProgress().areas; return A[id]||(A[id]={doors:[],solved:[],taken:[],charted:[],marks:[]}); }
function clearProgress(){ PROGRESS.powers={}; PROGRESS.areas={}; PROGRESS.extra={}; PROGRESS.loaded=true; saveProgress(); }
