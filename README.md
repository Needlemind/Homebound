# HOMEBOUND

An Amiga-style browser platformer. A stranded spaceman crosses an alien world to recover the seven
parts of his ship, the Kestrel, watched over by a giant sentinel.

Open `index.html` in a browser. No build step, no libraries: every sprite, background and note of
music is generated in code.

**Controls:** arrows or WASD to move, Space/Up to jump, Down to drop through ledges and to use things.
On a phone, play in landscape with the on-screen controls.

## Levels
1. The Jungle
2. The Drowned City
3. The Sunken Palace
4. The Deep
5. The Shore
6. The Mountain
7. The Belly of the Beast: the descent, the heart, the chase, the Queen's court, and the flight home

## Files
- `ARCHITECTURE.md`: how the code is put together (start here); `tests/`: automated checks
- `index.html`: the page; it loads the engine, then the game
- `engine/`: the reusable engine: the frame, physics, input, menus, saving, abilities, water, lighting
- `game/`: HOMEBOUND itself
  - `homebound.js`: the level list and how each level plugs into the engine; scrap, parts, HUD, end screens
  - `audio.js`: the music and sound effects, synthesised with Web Audio
  - `intro.js`: the opening scene, the Kestrel coming down
  - `parachute.js`: the jelly parachute, the game's one power
  - `ship.js`, `title.js`, `bg.js`, `bg2.js`: the Kestrel, the title screen, backgrounds
  - `level1.js`, `level1s.js`: Level 1, and its first encounters: the jelly that becomes his parachute, and the Bloom glimpsed in the cave
  - `level*.js`: one file per level; Level 7 is split into the tower (`level7.js`), the heart (`level7h.js`),
    the chase (`level7c.js`), the Queen's court (`levelq.js`) and the finale (`levelf.js`)

## Before release
Remove the testing passwords CHASE and QUEEN from `GAME.password` in `game/homebound.js`.
