// ═══ Abilities: powers the player can have, as plug-ins ═══
// Each ability is one object, registered with defineAbility(). The player code (player.js) asks every
// ability in turn at fixed points of a frame, so a new power is a new file, not an edit to the core.
// An ability keeps its own state in fields on P (declare them in `fields`, set them back in `reset`).
//
//   id               a short name ('chute', 'tendrils', 'gills'…)
//   fields           {name:value} added to P when it's registered
//   has()            is it held now? (the ability decides: a story moment, or hasPower(id) for saved powers)
//   reset()          a level (re)starts: put its fields on P back
//   walk(spd)        → the walking speed, changed or not
//   onEnterWater()   he has just gone into water
//   onInput(down)    after the jump and drop keys have been read (down: Down is held and the level isn't using it)
//   onGravity(inWater) → true if it has dealt with the vertical speed this frame (floating, swimming, gliding)
//   onLand()         he's on the ground this frame
//   onAir(inWater)   he's in the air this frame (after the highest point of the jump has been noted)
//   onTick()         every frame of movement, at the end
//   pose()           → a hero frame name to show instead of the usual one ('hang'), or nothing
//   drawBack()       drawn just behind him (world space)
//   drawFront()      drawn just in front of him (world space)
const ABILITIES=[];
function defineAbility(a){ ABILITIES.push(a); if(a.fields) Object.assign(P,a.fields); return a; }
function abilities(hook,a1,a2){ for(const a of ABILITIES) if(a[hook]) a[hook](a1,a2); }
// the first ability whose hook returns something truthy, and that value
function abilityFirst(hook,a1){ for(const a of ABILITIES) if(a[hook]){ const r=a[hook](a1); if(r) return r; } return null; }
