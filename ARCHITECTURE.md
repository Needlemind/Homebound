# How HOMEBOUND is built

A handover note for whoever works on the code next. It was first written as the game reached v1.0.5;
since then the reusable engine has been separated from this game's content, so a sequel can be built
on the engine. It covers what each file does, how a frame runs and where a game plugs into it, what is
ready for the sequel and what is still to do, and how changes are tested and published.

## The shape of it

- **No build step and no libraries.** `index.html` loads plain `<script>` files in a fixed order: the
  engine (`engine/`) first, then the game (`game/`). They share globals, so order matters. The game runs
  on one canvas.
- **No asset files.** Every sprite, background, piece of music and sound effect is generated in code
  at start-up or on the fly. Backgrounds and terrain are painted once into offscreen canvases per
  level (`build()` in the `LEVELS` table), then blitted.
- **Low resolution.** The game draws at Amiga resolution, 320×200, into a small canvas that `fitScreen()`
  scales up with crisp pixels. Text uses a built-in pixel font (`px`, `pxc`, `pxs`, `textW` in `engine/core.js`).
- **60 frames a second, one global loop.** `loop()` → `update()` → `draw()`. Game time is counted
  in frames (`frame`), not seconds.
- **Size at v1.0.5:** about 7,800 lines and 500 KB. Lines are dense, so it reads like 20,000+. The engine
  is about 1,000 of those lines (not counting the synthesiser, still inside `game/audio.js`); the rest is HOMEBOUND.

## Files

### The engine: `engine/` (reusable; names nothing from HOMEBOUND)
| File | What it does |
|---|---|
| `paint.js` | Painting helpers: ordered dithering (`BAYER`, `ramp`), seeded randomness (`rng`, `hash2`, `noise2`), the `Pix` pixel buffer |
| `level.js` | `newLevel()` and the builders `solid`/`plat`/`wall`/`orbRow`; `WW`/`WH`/`LEVEL`; `TL()`, the safe hook into the play log |
| `hero.js` | The spaceman's sprite sheet (26×31 frames) and animation; constants `HW HH BODY_X BODY_Y SOLE` |
| `core.js` | Screen and pixel font, `plot`/`line`, the state (`P`, `frame`, `camX`…), `LEVELS`/`GAME`/`MODES` (what the game fills in), `loadLevel`, `reset`, `beginLevel`, `startAt`, `advance`, toasts, particles, rain, **`update()` and `draw()`**, the main loop |
| `abilities.js` | The ability plug-in system: `defineAbility()`, and the list of hooks an ability can have |
| `save.js` | `SAVE` (localStorage under the game's id), the furthest level reached, and `PROGRESS`: powers held and per-area state |
| `player.js` | Collisions (`step`), walking, jumping, falling, wading and surface swimming (`movePlayer`), `drawPlayer` |
| `input.js` | Keys (`K`) and the touch pads |
| `water.js` | Drawing a level's water: the dark below the surface, the surface line, reflections, bubbles |
| `lighting.js` | The darkness layer (`LIGHT_SCRATCH`), the helmet glow (`LAMP`), the head torch cone (`torchBeam`) |
| `menus.js` | The guide arrow, banners, the password screen, the level select, the pause menu and its passwords page |
| `vistas.js` | Stand-still viewpoints: letterbox, camera drift, music duck, lines of thought (spots come from each level's `vistas`) |
| `bridges.js` | Plays the scenes between levels: fades, skipping, the rain; the scenes themselves are the game's (`BRIDGE_SCENES`) |

### The game: `game/` (HOMEBOUND's story, levels, art and music)
| File | What it is |
|---|---|
| `homebound.js` | **The game's wiring.** The `LEVELS` list, one behaviour per kind of level (`PLAY_JUNGLE`, `PLAY_CITY`, `PLAY_DEEP`, `PLAY_SHORE`, `PLAY_MOUNTAIN`, `PLAY_TOWER`, `PLAY_HEART`, `PLAY_COURT`), and `GAME`: scrap and ship parts, the HUD, the end screens, Level 7's checkpoints and their passwords, the vistas' words. Starts the engine |
| `parachute.js` | The jelly parachute, built as an ability; also the canopy drawing that the jelly, the sky rafts and the title use |
| `bg.js`, `bg2.js` | Background painters (parallax skies, jungle, city), the moon and stars |
| `level1.js` | Level 1's layout and the jungle terrain painter |
| `intro.js`, `ship.js`, `title.js` | The opening crash (a mode of its own), the Kestrel and its parts, the title screen |
| `level1s.js` | Level 1 extras: the jelly that becomes his parachute, the storm, the city building at the end |
| `level2.js` … `level6.js` | Levels 2–6: layout, art and each level's own mechanics (`level2.js` also holds the city's lighting, `drawLighting`; `level3.js` the hoarder crabs and `hurtPlayer`, which later levels reuse) |
| `level7.js` | The belly: a level whose left and right edges join (`L.wrapX`), drawn wrapped onto a turning cylinder |
| `level7h.js`, `level7c.js` | The heart's four prism-and-light rooms; the chase down the giant's leg |
| `levelq.js`, `levelf.js` | The foot and the Crab Queen's court; the finale and flight home |
| `sentinels.js`, `bloom7.js` | The giant sentinels seen across levels; the Bloom vines in Level 7 |
| `bridges.js` | The jungle-to-city, city-to-palace and shore-to-mountain scenes, registered in `BRIDGE_SCENES` |
| `audio.js` | The Web Audio synthesiser **and** every song and sound. Still one file: see "Still tangled" below |
| `telemetry.js` | Anonymous play log to a Google Sheet (see below) |

## How a frame runs, and where a game plugs in

The engine never checks which level it is in. Each level's data carries a **behaviour**, `L.play`: an
object of hooks, all optional, that the frame calls at fixed points. Game-wide hooks live on `GAME`.
`levelPlay()` returns the current level's behaviour (an empty one if it has none). Level 7's stages
(`L7H`, `L7C`, `L7F`, `L7Q`) are levels with behaviours of their own, swapped in by `enterHeart()` and the
rest; the frame simply follows whatever `LEVEL` is.

`update()` (in `engine/core.js`), in order:
1. The play log ticks; the rain is set (`MODES[mode].rain` in a scene, else the level's `rain`).
2. Full-screen modes: anything in `MODES` (the intro, the bridges), then title, password and level select.
   They update and return early.
3. Particles and toasts, then **`tick()`**: runs even after the level is over, so endings play out here.
4. If the level is over, stop. **`hold()`** returning true also stops the frame (scenes, respawns, the
   pause between rounds).
5. The player moves: the level's **`move()`** if it has its own (swimming in the Deep), otherwise the
   engine's `movePlayer()`, which asks the level for **`speed`**, **`onIce`**, **`wind`**, **`downTaken`**
   (Down is in use, for a lever or a beam) and **`beforeStep`**, and asks every ability in turn (see
   below). Water is handled here for any level with `L.water`.
6. The camera follows him (the level can set the target with **`camX()`**/**`camY()`**; vistas pull it
   out to a view), then **`camera()`** has the last word (turning columns, flip-screen rooms, shake).
7. **`update()`**: the level's own world. Returning true stops the frame here.
8. **`GAME.goal()`**: in HOMEBOUND, picking up scrap, reaching the part at the exit, winning.

`draw()`, in order: **`preDraw`** (screen shake) → **`drawBackground`** → water (back) → terrain (or
**`drawTerrain`**) → in world space: **`GAME.drawPickups`**, particles, **`drawWorld`**, the abilities'
`drawBack`, the player, their `drawFront` (all skipped if **`hidePlayer()`**), vista marks,
**`drawWorldFront`** → in screen space: **`drawFG`** (things nearer than he is), **`drawLight`**
(darkness, tints), **`drawGlow`**, water (front), **`drawWeather`**, **`GAME.drawBanners`**, the guide arrow
at **`GAME.guide()`**, **`GAME.drawHUD`** (unless **`hideHUD()`**), the level's **`drawHUD`**, the toast
(unless **`hideToast()`**), **`drawCaption`**, the vista overlay, the pause button (unless
**`hidePauseBtn()`**), **`drawOverlay`**, the pause menu, **`drawTop`**, and after the level ends and its
**`endDelay()`** has passed (50 frames if not set), **`GAME.drawEnd(t)`**.

Other behaviour hooks: **`start(L)`** (make the level's state when it begins or restarts), **`key(e)`**
(a key pressed in play), **`restart()`** (Restart Level from the pause menu; return true if it went
somewhere special, like a checkpoint), **`final`** (true for the game's last scene: no replaying it).

Game hooks on `GAME`: `id` (the save prefix), `titleSong`, `plannedLevels`, `opening()` (a scene before
level 1), `newRun(n)`, `onBeginLevel(n)`, `onReset()` (clear the last level's state), `onPlayerReset()`,
`goal()`, `drawPickups()`, `drawHUD()`, `drawBanners()`, `guide()`, `drawEnd(t)`, `drawTitle(t)`,
`menuBackdrop(t)`, `password(word)` (extra passwords; return true if handled), `morePasswords(i,rows)`,
`vistaHint`.

A level's `LEVELS` entry: `L` (its data), `num`, `name`, `hint`, `password`, `song`, `bridge` (the scene
after it), `vistas`, `build()` (paints its background and terrain the first time), plus anything the game
wants (HOMEBOUND adds `part` and `need`).

Key globals: `P` (the player), `K` (keys held, also written by the touch pads), `LEVEL` (current
level data), `CUR` (its `LEVELS` entry), `lv` (index 0–6), `mode`, `paused`, `gameover`, `win`,
`frame`, `camX`/`camY`, `orbs`, `score`. HOMEBOUND's own: `partsFound`, and each level's state object,
made by its behaviour's `start`: `J1` jungle, `E` hoarders (city, palace, shore), `D` deep, `S5` shore,
`M6` mountain, `T7` belly and chase, `H7` heart, `Q8` foot and court.

### Abilities

The parachute is now a plug-in (`game/parachute.js`), and the proof that the shape works. An ability is
one object passed to `defineAbility()`; `movePlayer()` and `draw()` ask every ability in turn:
`walk(spd)`, `onEnterWater()`, `onInput(down)`, `onGravity(inWater)` (return true if it set the vertical
speed itself), `onLand()`, `onAir(inWater)`, `onTick()`, `pose()` (a hero frame to show instead),
`drawBack()`/`drawFront()`; plus `id`, `fields` (its state, added to `P`), `reset()` and `has()`. The full
list with notes is at the top of `engine/abilities.js`. A new power (tendrils, gills, door-opening,
wings) is a new file in the game's folder, loaded before the game's wiring; nothing in `engine/` changes.
For the parachute, `has()` is the story's say (the jelly has caught him); places can forbid it with
`L.noChute`.

### How the tangle was cut

The v1.0.5 loop checked for particular levels all over `update()` and `draw()`. Each check became a hook:

| Was in the loop | Now |
|---|---|
| `J1`/`E`/`D`/`S5`/`M6`/`T7`/`H7`/`Q8` branches | The `PLAY_…` behaviours in `game/homebound.js`, one per kind of level |
| Level flags (`.chase`, `.tower`, `.court`…) tested by the engine | Read only by the game now. The engine reads `L.water`, `L.waterX`, `L.lights`, `L.waterBubbles` and `L.wrapX` (edges join) |
| `endDelay` chain of special cases | Each behaviour's `endDelay()` |
| Level 7's stages swapped in by `enterHeart()` etc. | Unchanged, but each stage is a level with its own behaviour, so the loop doesn't need to know |
| `BRIDGES={0:'city',…}` | `bridge:` on the level's `LEVELS` entry; scenes registered in `BRIDGE_SCENES` |
| `VISTAS` by level number, in the engine | `vistas:` on the `LEVELS` entry |
| HUDs called by name | Each behaviour's `drawHUD()` |
| Passwords QUEEN and CHASE, Level 7 checkpoint rows | `GAME.password()` and `GAME.morePasswords()` |
| Song names by level number | `song:` on the `LEVELS` entry |
| The intro as a hard-coded mode | `MODES.intro`, registered by `intro.js` |
| The parachute in `step()`, jumping and `drawPlayer` | An ability |

### Still tangled
- **`game/audio.js`** is the synthesiser (engine) and all the songs, sound effects and ambiences (game)
  in one closure. Splitting it means giving the songs a shared object to reach the synth through
  (`play`, `panner`, the sample bank, the buses) instead of closure variables. It was left whole on
  purpose: none of the tests can hear the result, so a split couldn't be proved safe. Do it when the
  sequel's first song is written, and listen to every song before and after.
- **Inside the game**, files still use each other's globals freely (`hurtPlayer` from Level 3 in later
  levels, `T7` and `S5` in `GAME.goal`, the play log's stage names). That's the game's business and
  doesn't affect the engine, but the sequel shouldn't copy `game/`: start a new folder and borrow pieces.
- **Scrap and score**: the engine still keeps `orbs`, `score`, `unlocked` and `nagAt`, because every
  level file uses them. Picking things up, and what they're for, is the game's (`GAME.goal`).

## What the engine must allow for: the sequel

The owner's brief for the sequel, as far as it affects the engine (the story is still being written):

> The same spaceman and the same Amiga look. The story is about his relationship with the jellyfish.
> He lands on purpose on a water world, because the jelly is sick, and sets out to save it. Along the
> way he gains new powers, among them glowing tendrils on his arms, breathing underwater, opening
> alien doors, perhaps wings, and more not yet decided. Levels are longer and built mostly from logic
> puzzles, with a few dexterity and speed challenges. New aliens, a different tone, the same
> sensibilities.

So, beyond separating engine from content, the refactor should leave room for these:

1. **Abilities as plug-ins.** The parachute is the only ability today, and it's wired straight into
   `step()`, the jump handling, `drawPlayer`/`drawChute` and the jelly code. Give abilities one shape,
   for example `{ id, has(), onInput, onStep (may change velocity, gravity, collisions), draw, drawHUD,
   save }`, and have the player code ask each ability in turn. Rebuild the parachute on that shape as
   the proof. A new power (tendrils, underwater breathing, door-opening, wings) should then be a new
   file, not an edit to the core.
2. **Abilities gained over time and saved.** The save currently holds the furthest level and the
   Level 7 checkpoints. The sequel needs the set of powers held, and probably per-level puzzle state.
3. **Water as a first-class part of the engine.** Today water is a special case: the flooded streets
   of Level 2, the swimming and air meter of Level 4 (`level4.js`), the tide of Level 5. On a water
   world, swimming, currents, depth, air and the surface line belong in the core physics, set per area
   rather than per level. Underwater breathing then becomes an ability that switches the air meter off.
4. **Reusable puzzle pieces.** HOMEBOUND already has the parts, each built by hand for one place:
   levers (Level 5), the turning mirror (court), prisms and light beams (heart), doors that open
   (foot), switches. A small common kit (things that can be used, things that change state, things
   that react to state, beams that can be redirected) will make puzzle-heavy levels much cheaper.
   Alien doors that only some powers open fit the same kit.
5. **The jellyfish as a character.** Today the jelly exists in pieces (`J1` in Level 1, the parachute
   flags on `P`). In the sequel it's the heart of the story: it needs its own state, moods, animation
   and colour (the brief has it changing colour rapidly when sick), and the means to follow, react and
   be cared for.
6. **Longer levels.** Terrain is painted into one offscreen canvas per level. Much longer levels can
   go over the size and memory limits of phone browsers, so terrain may need painting in chunks as
   the camera moves. Longer levels also need checkpoints within a level, not only between levels.
7. **A connected world, not a list of levels.** The sequel is one water world the player moves through
   with some freedom: **areas linked by doorways**, some locked until he has the power they need.
   HOMEBOUND's `LEVELS` table and its fixed order (`advance()`, `BRIDGES`, the level-select screen)
   become a world graph: areas, the doorways between them, and what each doorway needs.
   The intended structure is **choice within an order**: several areas open at once, each region
   gated by a power, and the big story moments played back at the Kestrel (the hub) between regions,
   so the story still arrives in sequence.
8. **Saving the state of the world.** Per area: doors opened, puzzles solved, pickups taken, sonar
   buoys dropped, places charted. Plus the powers held (point 2) and where the jelly is and how it is.
9. **A map drawn from the level data.** The map is the Kestrel's sonar: a **side-on cross-section**
   of the ocean (surface at the top, trenches at the bottom), dithered green or amber with scanlines,
   unexplored water as dark static, charted places resolving into outlines, a ping as it opens. It
   should be **generated from each area's geometry** (`solids`, `plats`) at low resolution, not drawn
   by hand, so it stays right as levels change. It needs to mark: doors not yet openable (with the
   symbol of the power each needs), unsolved puzzles and missed pickups, the jelly, and currents.
   Possible mechanics still being designed: sonar buoys the player drops to chart an area, and ocean
   currents as fast travel between places already found. The jelly's condition may show on the map
   as a colour or pulse, but must never hide information.

### Where each of these stands after the separation

| | Status |
|---|---|
| 1. Abilities as plug-ins | **Done.** `engine/abilities.js`; the parachute rebuilt on it (`game/parachute.js`) |
| 2. Abilities gained and saved | **Ready to use.** `gainPower(id)`, `hasPower(id)` in `engine/save.js`, kept under `<id>-progress`. HOMEBOUND doesn't use them (its parachute comes from the story each run) |
| 3. Water first-class | **Started.** Wading, the surface, splashes and water drawing are in the engine for any level with `L.water`. Full swimming, air and currents are still Level 4's own (`updateDeep`, used as that level's `move()` hook): lift them into `engine/player.js` and make them per area |
| 4. Puzzle kit | **Not started.** Levers, mirror, prisms, doors are still each level's own. The behaviour hooks give a kit a place to run (`update`, `drawWorld`, `downTaken`) |
| 5. The jelly as a character | **Not started.** The parachute's state is on `P`; Level 1's jelly is `J1`. A sequel jelly would be its own object, updated and drawn from the area behaviours, with the parachute (if any) as one of its abilities |
| 6. Longer levels | **Not started.** Terrain is still one canvas per level. Behaviours can already replace terrain drawing (`drawTerrain`, as the belly does), which is where chunked painting would go. In-level checkpoints: `restart()` shows the pattern |
| 7. A connected world | **Not started.** `LEVELS` is still a list and `advance()` goes to the next. The pieces a world graph needs are now in data (`bridge`, `song`, `vistas` per entry), so doorways can be added the same way |
| 8. Saving the world's state | **Ready to use.** `areaState(id)` gives each area `doors`, `solved`, `taken`, `charted`, `marks`; `saveProgress()` writes it |
| 9. The sonar map | **Not started.** Level geometry (`solids`, `plats`) is plain data, ready to be drawn small |

## Saving, passwords, checkpoints

- Keys are `GAME.id` + a name (`engine/save.js`), so HOMEBOUND's saves are unchanged:
  `homebound-best` (the furthest level reached, via `saveBest`/`bestLevel`) and
  `homebound-checkpoints` (Level 7's checkpoints, chase and court, set in `stageCheckpoint` in
  `game/homebound.js`). `homebound-progress` is reserved for powers and world state, unused by HOMEBOUND.
- Passwords live on the `LEVELS` entries (`password:`) and in `STAGES` (Level 7's checkpoints, checked by
  `GAME.password`). The pause menu's PASSWORDS page lists the ones unlocked.

## The play log

`game/telemetry.js` posts anonymous, game-only rows in batches to a Google Apps Script web app
(`LOG_URL`), which appends them to a sheet. The receiving script is `tools/sheet-logger.gs`.

- **No personal data, by design.** A random player code kept in the browser, a session code, the
  version (`HB_VERSION`; bump it with each release), and game events only. Keep it that way.
- Add `?nolog` to the URL to switch logging off. The tests always do, except the two log tests, which
  intercept the network instead.
- Events: `session`, `intro`, `bridge`, `level`, `clear`/`over` (with `secs` and `active` seconds),
  `quit`, `replay`, `pause`, `hidden`, `trail` (position every 4 s), `hurt` (with `by`: claw, wave,
  hoarder, king, crab, antibody, bile), `reset` (with `why`: pit, bloom, blackout, squeezed,
  thrown_out, other), `idle`/`back`, `vista`/`vista_seen`, `queen` (with `what`: round, mirror,
  dazzle, stamp, bounce, king, plate, thrown_out; court rows carry `r`, the round), heart `room`,
  `prism`, `mended`.
- The game reports causes through `TL()` (defined in `engine/level.js`): `TL('hit','claw')`,
  `TL('reset','pit')`, `TL('ev','queen',{what:'stamp'})`. `TL` does nothing if the log is off.

## Testing

The `tests/` folder holds Playwright scripts that drive the real game in a headless browser. See
`tests/README.md`. Run the core set before and after any structural change: if the Queen bots still
win, the ending still plays, the bridges still arrive in the right place and the log rows still come
out right, nothing important broke.

For a refactor that should change nothing, also run **`tests/parity.js`** on the old code and the new:
it plays 54 scenarios (every level, stage, bridge, menu, the intro and the whole Queen fight and ending)
with the randomness seeded and scripted input, and records the game's state and a hash of the screen
every few frames. Identical traces mean the game plays and looks the same, frame for frame. The engine
separation was checked this way: all 54 identical.

## Publishing

- **The live game** is GitHub Pages, served from `main`. A merge to `main` goes live within minutes.
- **Releases** (v1.0, v1.0.1 … v1.0.5) are made by hand in the GitHub web UI. Cloud Claude sessions
  can't create tags or releases. Bump `HB_VERSION` in `game/telemetry.js` first.
- Work happens on a branch and is merged when the owner asks.
- A copy is also published as a claude.ai artifact (public link) for quick sharing. Updates go through
  the artifacts tools, changed files only. Since the engine separation the files live in `engine/` and
  `game/`, so the next update must send the new paths and remove the old top-level ones.
