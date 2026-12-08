# How HOMEBOUND is built

A handover note for whoever works on the code next, written as the game reached v1.0.5. It covers
what each file does, how a frame runs, where engine and story are tangled together, and how changes
are tested and published. The aim of the next piece of work is to separate the reusable engine from
this game's content, so a sequel can be built on the engine.

## The shape of it

- **No build step and no libraries.** `index.html` loads about 25 plain `<script>` files in a fixed
  order (they share globals, so order matters), and the game runs on one canvas.
- **No asset files.** Every sprite, background, piece of music and sound effect is generated in code
  at start-up or on the fly. Backgrounds and terrain are painted once into offscreen canvases per
  level (`build()` in the `LEVELS` table), then blitted.
- **Low resolution.** The game draws at Amiga resolution, 320×200, into a small canvas that `fitScreen()`
  scales up with crisp pixels. Text uses a built-in pixel font (`px`, `pxc`, `textW` in `index.html`).
- **60 frames a second, one global loop.** `loop()` → `update()` → `draw()`. Game time is counted
  in frames (`frame`), not seconds.
- **Size at v1.0.5:** about 7,800 lines and 500 KB. Lines are dense, so it reads like 20,000+.

## Files

### Engine (mostly reusable)
| File | What it does |
|---|---|
| `index.html` | The main loop, player physics and collisions (`step`), camera, input (keys and touch pads), modes (title, password, level select, intro, bridge, play), pause menu and passwords list, saving and checkpoints, HUD, toasts (`showToast`), guide arrow (`drawGuideArrow`, `guideTarget`), lighting, the `LEVELS` table |
| `hero.js` | The spaceman's sprite sheet (26×31 frames) and animation; constants `HW HH BODY_X BODY_Y SOLE` |
| `level.js` | `newLevel()` (a level's solids, platforms, orbs, exit), terrain painting helpers, and `TL()`, the safe hook into the play log |
| `audio.js` | A Web Audio synthesiser: instruments, the sound effects (`SND.sfx`), rain, ducking, and every song. The synth is engine; the songs are content |
| `title.js` | Title screen |
| `bg.js`, `bg2.js` | Background painters (parallax skies, jungle, city) |
| `telemetry.js` | Anonymous play log to a Google Sheet (see below) |
| `vistas.js` | Stand-still viewpoints: letterbox, camera drift, music duck, lines of thought. Spots are listed per level in `VISTAS` |
| `bridges.js` | Scenes between levels (`startBridge(kind,next)`), plus the jungle-to-city, city-to-palace and shore-to-mountain scenes themselves |

### Content (this game's story)
| File | What it is |
|---|---|
| `intro.js`, `ship.js` | The opening crash, and the Kestrel |
| `level1s.js` | Level 1 extras: the jelly that becomes his parachute, the storm, the city building at the end |
| `level2.js` … `level6.js` | Levels 2–6: layout, art and each level's own mechanics (`level3.js` also holds the hoarder crabs and `hurtPlayer`, which later levels reuse) |
| `level7.js` | The belly: a level whose left and right edges join, drawn wrapped onto a turning cylinder |
| `level7h.js` | The heart: four prism-and-light puzzle rooms |
| `level7c.js` | The chase down the giant's leg |
| `levelq.js` | The foot and the Crab Queen's court: three rounds, mirror, hull plate, the King |
| `levelf.js` | The finale and flight home |
| `sentinels.js`, `bloom7.js` | The giant sentinels seen across levels; the Bloom vines in Level 7 |

## How a frame runs

`update()` (in `index.html`) does, in order:
1. `TELE.tick()`, then rain audio.
2. Non-play modes (intro, bridge, title, menus) update and return early.
3. Particles, toasts, then **per-level special updates** (see the tangle below).
4. Player input and physics: `step()` moves him against `LEVEL.colliders`; water, swimming,
   parachute, ladders and so on are flags on `P`.
5. Orbs (scrap), exit and win/lose, camera, vistas.

`draw()` paints the background, terrain, level extras, player, foreground, lighting, HUD and overlays.

Key globals: `P` (the player), `K` (keys held, also written by the touch pads), `LEVEL` (current
level data), `CUR` (its `LEVELS` entry), `lv` (index 0–6), `mode`, `paused`, `gameover`, `win`,
`frame`, `camX`/`camY`, `orbs`, `partsFound`.

## The tangle: where the engine knows about the story

The game grew a level at a time, so the main loop checks for particular levels and moments. These are
the seams to cut when separating engine from content.

- **Per-level state objects** created when a level starts and checked all over `update()`/`draw()`:
  `J1` jungle (17 references in `index.html`), `S5` shore (29), `M6` mountain (22), `D` deep,
  `T7` belly and chase (38), `H7` heart (20), `Q8` foot and court (32).
- **Level flags** tested in the loop: `LEVEL.water`, `.chase`, `.tower`, `.abyss`, `.dawn`, `.court`,
  `.heart`, `.foot`, `.mountain`, `.shore`, `.bloom`, `.underwater`, `.indoor`, `.lights`, `.hoarders`.
- **Hard-coded timings and outcomes**, for example the delay after a level ends:
  `LEVEL.abyss?GRAB_END:LEVEL.dawn?250:(J1&&J1.late)?JELLY_LATE_END:J1?150:50`.
- **Level 7's stages** (`L7H` heart, `L7C` chase, `L7F` foot, `L7Q` court) are swapped in by
  `enterHeart()`, `enterChase()`, `enterFoot()`, `enterCourt()` rather than through `LEVELS`.
- **Bridges** are looked up by level in `BRIDGES={0:'city',1:'palace',4:'mountain'}`.
- **HUDs**: each special level has its own (`drawMountainHUD`, `drawHeartHUD`, `drawCourtHUD`…), called by name.

A suggested direction: give every level (and Level 7 stage) one interface, for example
`{ build, start, update, draw, drawHUD, onWin, endDelay, bridge }`, have the loop call those hooks,
and move each `J1`/`S5`/… branch out of `index.html` into its level's file. Then move the engine files
into their own folder, so a sequel gets a clean copy. Keep HOMEBOUND playing identically throughout,
and prove it with the tests.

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

## Saving, passwords, checkpoints

- `localStorage['homebound-best']` (via `saveBest`/`bestLevel`): the furthest level reached.
- `localStorage['homebound-checkpoints']`: Level 7 checkpoints (chase, court), set in `stageCheckpoint`.
- Passwords live in the `LEVELS` table (`password:`) and `STAGES` (Level 7 checkpoints). The pause
  menu's PASSWORDS page lists the ones unlocked.

## The play log

`telemetry.js` posts anonymous, game-only rows in batches to a Google Apps Script web app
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
- The game reports causes through `TL()` (defined in `level.js`): `TL('hit','claw')`,
  `TL('reset','pit')`, `TL('ev','queen',{what:'stamp'})`. `TL` does nothing if the log is off.

## Testing

The `tests/` folder holds Playwright scripts that drive the real game in a headless browser. See
`tests/README.md`. Run the core set before and after any structural change: if the Queen bots still
win, the ending still plays, the bridges still arrive in the right place and the log rows still come
out right, nothing important broke.

## Publishing

- **The live game** is GitHub Pages, served from `main`. A merge to `main` goes live within minutes.
- **Releases** (v1.0, v1.0.1 … v1.0.5) are made by hand in the GitHub web UI. Cloud Claude sessions
  can't create tags or releases. Bump `HB_VERSION` in `telemetry.js` first.
- Work happens on a branch and is merged when the owner asks.
- A copy is also published as a claude.ai artifact (public link) for quick sharing. Updates go through
  the artifacts tools, changed files only.
