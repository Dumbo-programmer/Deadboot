# DEADBOOT

[![MIT License](https://img.shields.io/badge/license-MIT-green.svg)](./LICENSE)
[![Built with Vite](https://img.shields.io/badge/built%20with-Vite-646CFF.svg)](https://vitejs.dev)
[![Vanilla JS](https://img.shields.io/badge/stack-Vanilla%20JS%20%2B%20Canvas-yellow.svg)]
[![Play free in browser](https://img.shields.io/badge/play-free%20in%20browser-33ff88.svg)]


A free browser platformer where **every death leaves a solid ghost block and rewrites the level**. No install, no account, no ads.

Explore 10 handcrafted rooms, death-triggered mutations and patch cards, a custom level builder, endless procedurally generated parkour, three story endings (DELETE / KEEP RUNNING / SEND), unlockable cutscenes, 9 collectible files, mobile touch controls, and accessibility options (CRT filter, reduced effects, shake and flash reduction).


## How to play

Reach the exit door in each room. Every death leaves behind a solid ghost block and triggers a room mutation after enough deaths. Press `R` at any time to restart the current room and clear active ghosts without adding a death.

### Keyboard Controls

- **Move**: `Arrow Left` / `Arrow Right` or `A` / `D`
- **Jump**: `Space`, `Arrow Up`, or `W` (hold for full jump, release early to cut height)
- **Dash**: `Shift` or `X`
- **Interact**: `E` (hold at Room 10 terminal, flip switches)
- **Restart Room**: `R` (restarts the current room and clears ghosts, no death added)
- **Advance / Skip Dialogue & Cutscenes**: `Enter` (or `Z` in dialogue; `Enter` only in the `C0` prologue)
- **Room 7 (`THE DESK`) Windows**: Drag windows with mouse and click `[x]` to close/reopen, or use `Tab` (cycle), `I`/`J`/`K`/`L` (move), and `U`/`Backspace` (close/open)
- **Pause Menu**: `Esc` (`M` mute, `C` CRT)

### Touch Controls

- **Move / Menu Cursor**: Left on-screen thumbstick
- **Jump / OK**: Bottom-right `JUMP` button (switches to `OK` on menus)
- **Dash**: `DASH` button beside Jump during play
- **Interact / Next**: `E` (`USE`) button during play (`ENTER` / `NEXT` in dialogue)
- **Restart / Pause**: Top-right `R` (restarts current room) and `II` (opens Pause menu)
- **Menus & Windows**: Tap buttons, Field Guide tabs, Patch Cards, Builder tools, and Room 7 windows directly

## Gameplay & Mechanics

- **Ghost Blocks**: Up to 3 active blocks per room. They hold plates, cover spikes, ignore beat tiles, and stall the wall in room 9.
- **Death Sequence**:
  - **Death 1**: Leaves a ghost + palette shift (unlocks `bounce_key` gates / initial `needs_tag` trait).
  - **Death 2 .. `breakAfter - 1`**: Rule mutation (Rooms 4–9 offer a 2-choice **Patch Card** selector).
  - **Death `breakAfter` (3, or 4 on stair/puzzle rooms)**: Clears ghosts and breaks the room into `variantB` with a scar trait.
- **Par & Delete Queue**: Clearing at or under a room's `par` saves a par mark. Each unique room cleared in Rooms 1–9 advances `DELETE QUEUE` by `10%`.
- **Files, Cutscenes & Endings**: Collect 9 files (`README.txt` through `unsent.txt`), unlock `C0`–`C4`, and reach `E1` (`DELETE`), `E2` (`KEEP RUNNING` -> NG+), or `E3` (`SEND` -> unlocks tiered replies and updates Slot 2).

## Running, Testing & Validation

Requires Node.js (v20+).

```bash
npm install
npm run dev       # Start local dev server on port 3000
npm run build     # Build production bundle into dist/
npm run preview   # Preview production build
npm run lint      # Type-check with TypeScript (tsc --noEmit)
npm run validate  # Run offline solver, gate/solution checks, plate/door checks & regenerate validCombos.json
```

Test suites:

```bash
node tests/interactive.test.mjs
node tests/mutilation.test.mjs
node tests/story-lines.test.mjs
node tests/traits.test.mjs
node tests/mutationGen.test.mjs
node tests/parkour.test.mjs
node tests/storage.test.mjs
```

## Architecture Notes

- **Engine**: Vanilla ES modules + HTML5 Canvas (`320x180` logical canvas scaled cleanly with crisp HiDPI text overlay) and zero runtime framework dependencies.
- **Deterministic Simulation**: `updatePlayer` (`src/player.js`), `stepHazards` (`src/hazards.js`), and `updatePlateDoorStates` (`src/world.js`) are DOM-free so `tools/validate.js` verifies room solvability, trait gating, no-op filtering, and plate/door linking offline under exact game physics.
- **Audio**: Procedural Web Audio synthesizer (`src/audio/`), zero external audio files.

## Deployment & SEO

DEADBOOT is a static single-page game. Build and deploy the `dist/` folder to any static host (Vercel, Netlify, GitHub Pages, Cloudflare Pages, Firebase Hosting):

```bash
npm install
npm run build     # output: dist/
npm run preview   # preview production build locally
```

SEO is handled in `index.html`:

- Page title, meta description, keywords, robots, author, publisher
- Open Graph + Twitter Card tags with `/og-image.svg` social card
- Canonical URL and hreflang alternate
- JSON-LD `VideoGame` structured data with feature list
- `<noscript>` keyword-rich fallback and an indexable About widget
- `public/robots.txt` and `public/sitemap.xml` (copied to dist by Vite)

Replace the canonical URL, `og:url`, Twitter site handle, and author email in `index.html` with your live domain before launch.

## Credits

- **Design & Programming**: Tawhid Bin Omar (`nokkhotropoth@gmail.com`)
- **License**: [MIT](./LICENSE)

