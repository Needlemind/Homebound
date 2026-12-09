# How HOMEBOUND is built

A handover note for whoever works on the code next. It was first written as the game reached v1.0.5;
since then the reusable engine has been separated from this game's content, and copied to start the
sequel (see "The sequel"). It covers what each file does, how a frame runs and where a game plugs into
it, what is still tangled, and how changes are tested and published.

**Status: finished.** v1.0.6 was the final feature release; v1.0.7 fixed zooming and text selection on phones. From here, only fixes for significant bugs that
players report; new work goes into the sequel's repository.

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
  purpose: none of the tests can hear the result, so a split couldn't be proved safe. HOMEBOUND doesn't
  need it split; the sequel will split its own copy.
- **Inside the game**, files still use each other's globals freely (`hurtPlayer` from Level 3 in later
  levels, `T7` and `S5` in `GAME.goal`, the play log's stage names). That's the game's business and
  doesn't affect the engine.
- **Scrap and score**: the engine still keeps `orbs`, `score`, `unlocked` and `nagAt`, because every
  level file uses them. Picking things up, and what they're for, is the game's (`GAME.goal`).

## The sequel

HOMEBOUND 2 lives in its own repository, `needlemind/homebound2` (private). It began with a copy of this
engine at v1.0.6 (commit `183eb24`), along with the sequel's brief and the status of each part of it.
**The two games don't share code**, so this engine only has to keep HOMEBOUND playing, and the sequel's
engine can change freely. A bug fixed in one may need fixing in the other: check the same file there.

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
