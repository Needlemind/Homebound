# Tests

Playwright scripts that load the real game (`../index.html`) in headless Chromium and drive it. They
call the game's own functions (`startAt`, `enterCourt`, `update`, `draw`…), so they run far faster than
real time. Screenshots go to `tests/out/`, which git ignores.

Run any of them from anywhere with `node tests/<name>.js`. They need Playwright with Chromium
(`npm i playwright`, then `npx playwright install chromium`, unless your environment already has it).

They all add `?nolog`, so no test ever writes to the real play-log sheet. The two log tests leave it off
but replace the network calls, so nothing leaves the machine.

## The core set: run before and after any change

| Script | What it checks | Passing looks like |
|---|---|---|
| `queen-bots.js` | Three scripted players fight the Crab Queen through all three rounds | Every line shows `"won":true`; last line `[]` (no page errors) |
| `queen-ending.js` | A bot wins the fight, then the finale and flight home play to the end | First line has `"phase":"grab"`; later `"win":true`, then `title`; last line `[]`. Screenshots `fin_*.png` |
| `bridges.js` | The city-to-palace and shore-to-mountain scenes play and drop him in the right place | Lines `l3 [ 206, 218, false, true ]` and `after mountain [ 'play', 5 ]`; last line `[]`. Screenshots `br_*.png` |
| `text-width.js` | Every Queen-fight hint and line fits on screen | `too wide: []` |
| `queen-music.js` | The court music starts and changes round by round without audio errors | `ok []` |
| `log-queen.js` | Play log in the court: hurt causes, Queen events, resets | `hurt by:` shows causes (for example `claw`), `queen events:` lists `round`, `bounce`…; last line `[]` |
| `log-general.js` | Play log elsewhere: idle and back, pit reset, heart rooms, no false falls in the belly | Rows `idle`, `back`, `reset` with `why:"pit"`, `room` rows; no `reset` rows from the belly |
| `phone-guards.js` | On emulated iPhone and Android: the pads move and jump, a tap starts the game, and zoom, text selection and the press-and-hold menu are all blocked | Two lines, each with `"moved":66`, `"jumped":true`, every `...Blocked` `true`, `"oneFingerAllowed":true`, `"selectedText":""`, and `[]` |

## Proving a refactor changed nothing

`parity.js` plays 54 scenarios (every level and stage with random and steady input, every level's win and
end screen, falls, the intro, the bridges, the menus, restarts, the whole Queen fight and ending) with the
game's randomness seeded and no real-time loop, and records the state and a hash of the screen every few
frames.

```
node tests/parity.js tests/out/before.json      # on the old code (e.g. a git worktree of the last commit)
node tests/parity.js tests/out/after.json       # on the new code
node tests/parity.js --compare tests/out/before.json tests/out/after.json
```

Passing looks like `ALL SCENARIOS IDENTICAL`. Two runs of the same code always match, so any difference
is a real change; the first differing sample is printed. It only proves sameness: after a deliberate
change to the game, the traces are meant to differ.

Note that `log-queen.js` and `queen-bots.js` use the game's real randomness, so `log-queen.js`'s counts
(hits, bounces, throws) vary a little from run to run even on unchanged code.

## Helpers for looking at things

| Script | What it does |
|---|---|
| `shot-at.js '[[level,x,y],…]'` | Drops him at a spot in a level (0-based level number) and screenshots it |
| `mobile-shot.js` | Level 1 on an emulated iPhone, landscape and portrait, to check the touch controls |
| `promo-shots.js` | The promotional screenshots, HUD hidden, into `out/shots/` |
| `mirror-smash.js` | The mirror being smashed at the end of round two |

`queen-bot-body.txt` is the bot's brain for `queen-ending.js`, kept separate so it can be tuned
without touching the script.
