// @ts-nocheck
import fs from 'node:fs';
import path from 'node:path';
import {ALL_ROOMS, ROOMS} from '../src/rooms/index.js';
import {ROOM_01} from '../src/rooms/room01.js';
import {ROOM_02} from '../src/rooms/room02.js';
import {ROOM_03} from '../src/rooms/room03.js';
import {ROOM_04} from '../src/rooms/room04.js';
import {ROOM_05} from '../src/rooms/room05.js';
import {ROOM_06} from '../src/rooms/room06.js';
import {ROOM_07} from '../src/rooms/room07.js';
import {ROOM_08} from '../src/rooms/room08.js';
import {ROOM_09} from '../src/rooms/room09.js';
import {ROOM_10_SOURCE} from '../src/rooms/room10.js';
import {
  clearCollectedFiles,
  collectFileId,
  getFileManagerEntries,
  hasCollectedFile,
  loadCollectedFileIds,
  LOCKED_SAVE_ENTRY,
  SECRET_CLOCK_FILE,
  STORY_FILES,
} from '../src/files.js';
import {
  getDeathMotif,
  getMotifActiveCount,
  getMusicEndingMode,
  getStepMotifNote,
  setMusicEndingMode,
  stepE1DropoutUnit,
} from '../src/audio/music.js';
import {getLifetimeBounces, initRoomBounce, registerBounceDeath, setActiveSimulationTraits} from '../src/bounce.js';
import {setClockProviderForTest} from '../src/clockSecret.js';
import {CutscenePlayer, CUTSCENE_LABELS} from '../src/cutscenes.js';
import {addDeathGhost} from '../src/ghosts.js';
import {GUIDE_ENTRIES, getGuideEntry} from '../src/guide.js';
import {
  consumeDashBuffer,
  consumeEnterPressed,
  consumeInteractPressed,
  consumeJumpBuffer,
  consumeMenuInputs,
  consumePauseToggle,
  consumeQuickRestart,
  getInputState,
  resetVirtualControls,
  setVirtualDash,
  setVirtualInteract,
  setVirtualJoystick,
  setVirtualJump,
  tickInput,
  triggerVirtualPause,
  triggerVirtualRestart,
} from '../src/input.js';
import {
  BUILDER_TOOLS,
  CHASER_MODES,
  ENDLESS_POOLS,
  PARKOUR_MODS,
  PROC_NAMES,
  validateParkourGrid,
} from '../src/parkour.js';
import {createPlayer, resetPlayer} from '../src/player.js';
import {
  loadParkourSave,
  loadSaveData,
  migrateLegacySaves,
  resetAllSaveData,
  resetRunSaveData,
  updateStoryFlags,
} from '../src/save.js';
import {
  DIALOGUE,
  getDeathDialogue,
  getMilestoneDialogue,
  getRoomClearDialogue,
  getRoomEnterDelayedDialogue,
  getRoomEnterDialogue,
  hydrateDialogueFromSave,
  resetDialogueState,
} from '../src/story/dialogue.js';
import {TRAIT_LIST} from '../src/traits.js';
import {
  checkHazardDeath,
  loadRoom,
  moveDeskWindow,
  resetWorldHazards,
  toggleDeskWindowClosed,
  updatePlateDoorStates,
} from '../src/world.js';
import {replaySolutionRoom, runSolver, validateAllPlatesAndDoors} from '../tools/validate.js';

function assertEqual(actual, expected, msg) {
  if (actual !== expected) {
    throw new Error(`${msg}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

function assert(cond, msg) {
  if (!cond) {
    throw new Error(msg);
  }
}

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};

const listeners = new Map();
const docListeners = new Map();
globalThis.window = {
  localStorage: globalThis.localStorage,
  location: {hash: '#debug'},
  innerWidth: 960,
  innerHeight: 540,
  devicePixelRatio: 1,
  setInterval: () => 0,
  clearInterval: () => {},
  addEventListener: (type, fn) => {
    if (!listeners.has(type)) listeners.set(type, []);
    listeners.get(type).push(fn);
  },
};

const STORY_CASES = [
  // --- ROOM 1: BOOT ---
  {
    room: 1,
    trigger: 'enter + 2s (first run only)',
    speaker: 'OPERATOR',
    text: 'Arrows and space. Avoid the spikes.',
    run: () => {
      assertEqual(
        getRoomEnterDelayedDialogue(
          1,
          2.1,
          {totalBounces: 0, lifetimeBounces: 1, deaths: 0},
          ROOM_01
        ).length,
        0,
        'enter+2s must not fire for returning player'
      );
      assertEqual(
        getRoomEnterDelayedDialogue(
          1,
          2.1,
          {totalBounces: 1, lifetimeBounces: 1, deaths: 1},
          ROOM_01
        ).length,
        0,
        'enter+2s must not fire after death'
      );
      return getRoomEnterDelayedDialogue(
        1,
        2.1,
        {totalBounces: 0, lifetimeBounces: 0, deaths: 0},
        ROOM_01
      );
    },
  },
  {
    room: 1,
    trigger: 'first death (system)',
    speaker: 'SYSTEM',
    text: 'RESPAWN() CALLED. COUNT: 1.',
    run: () => [getDeathDialogue(1, 1, {deaths: 1}, ROOM_01)[0]],
  },
  {
    room: 1,
    trigger: 'first death (operator)',
    speaker: 'OPERATOR',
    text: 'What you leave behind stays. Use it.',
    run: () => [getDeathDialogue(1, 1, {deaths: 1}, ROOM_01)[1]],
  },
  {
    room: 1,
    trigger: 'returning player',
    speaker: 'OPERATOR',
    text: 'Same spikes as last time.',
    run: () => getRoomEnterDialogue(1, {totalBounces: 0, lifetimeBounces: 3}, ROOM_01),
  },
  {
    room: 1,
    trigger: 'clear',
    speaker: 'OPERATOR',
    text: 'Okay. Next room.',
    run: () => getRoomClearDialogue(1, {}, ROOM_01),
  },

  // --- ROOM 2: STATIC FIELD ---
  {
    room: 2,
    trigger: 'enter',
    speaker: 'OPERATOR',
    text: 'the bar is a scanline. took all night.',
    run: () => getRoomEnterDialogue(2, {}, ROOM_02),
  },
  {
    room: 2,
    trigger: 'death 2',
    speaker: 'OPERATOR',
    text: "Gravity changed. That's a feature.",
    run: () => {
      assertEqual(getDeathDialogue(2, 1, {deaths: 1}, ROOM_02).length, 0, 'Room 2 death 1 must be silent');
      return getDeathDialogue(2, 2, {deaths: 2}, ROOM_02);
    },
  },
  {
    room: 2,
    trigger: 'clear',
    speaker: 'OPERATOR',
    text: "Someone's been here before you.",
    run: () => getRoomClearDialogue(2, {}, ROOM_02),
  },

  // --- ROOM 3: MIRROR HALL ---
  {
    room: 3,
    trigger: 'enter',
    speaker: 'OPERATOR',
    text: 'Left is right in here. Read the patch.',
    run: () => getRoomEnterDialogue(3, {}, ROOM_03),
  },
  {
    room: 3,
    trigger: 'death 3 (system)',
    speaker: 'SYSTEM',
    text: 'ROOM RECOMPILED.',
    run: () => {
      assertEqual(getDeathDialogue(3, 1, {deaths: 1}, ROOM_03).length, 0);
      assertEqual(getDeathDialogue(3, 2, {deaths: 2}, ROOM_03).length, 0);
      return [getDeathDialogue(3, 3, {deaths: 3}, ROOM_03)[0]];
    },
  },
  {
    room: 3,
    trigger: 'death 3 (operator)',
    speaker: 'OPERATOR',
    text: 'He always cleared it right after this.',
    run: () => [getDeathDialogue(3, 3, {deaths: 3}, ROOM_03)[1]],
  },
  {
    room: 3,
    trigger: 'clear',
    speaker: 'OPERATOR',
    text: 'Forget I said "he."',
    run: () => getRoomClearDialogue(3, {}, ROOM_03),
  },

  {
    room: 1,
    trigger: 'NG+ enter',
    speaker: 'SYSTEM',
    text: 'NO OPERATOR CONNECTED.',
    run: () => getRoomEnterDialogue(1, {totalBounces: 0, lifetimeBounces: 12, ngPlus: true}, ROOM_01),
  },
  // --- ROOMS 4-9 ---
  {
    room: 4,
    trigger: 'enter',
    speaker: 'OPERATOR',
    text: 'Power saving. I never turned it off.',
    run: () => getRoomEnterDialogue(4, {}, ROOM_04),
  },
  {
    room: 4,
    trigger: 'plate seen',
    speaker: 'OPERATOR',
    text: 'something has to stay on the plate.',
    run: () => [ROOM_04.onPlateSeen()],
  },
  {
    room: 4,
    trigger: 'clear',
    speaker: 'OPERATOR',
    text: "Dae said that room was unfair. It wasn't.",
    run: () => getRoomClearDialogue(4, {}, ROOM_04),
  },
  {
    room: 5,
    trigger: 'enter',
    speaker: 'OPERATOR',
    text: 'dae kept bouncing on these pads for five minutes.',
    run: () => getRoomEnterDialogue(5, {}, ROOM_05),
  },
  {
    room: 5,
    trigger: 'first ghost step (system)',
    speaker: 'SYSTEM',
    text: 'GHOSTS ARE SOLID.',
    run: () => [ROOM_05.onFirstGhostStep()[0]],
  },
  {
    room: 5,
    trigger: 'first ghost step (operator)',
    speaker: 'OPERATOR',
    text: 'Never documented that. Sorry.',
    run: () => [ROOM_05.onFirstGhostStep()[1]],
  },
  {
    room: 5,
    trigger: 'clear',
    speaker: 'OPERATOR',
    text: "He'd have found a shortcut here.",
    run: () => getRoomClearDialogue(5, {}, ROOM_05),
  },
  {
    room: 6,
    trigger: 'enter (system)',
    speaker: 'SYSTEM',
    text: 'SECTOR 6 CORRUPT. TILES ON BEAT.',
    run: () => [getRoomEnterDialogue(6, {}, ROOM_06)[0]],
  },
  {
    room: 6,
    trigger: 'enter (operator)',
    speaker: 'OPERATOR',
    text: 'Ghosts ignore the beat. Use that.',
    run: () => [getRoomEnterDialogue(6, {}, ROOM_06)[1]],
  },
  {
    room: 6,
    trigger: 'file',
    speaker: 'OPERATOR',
    text: "That's why the queue is moving.",
    run: () => [ROOM_06.onFileCollect()],
  },
  {
    room: 6,
    trigger: 'clear',
    speaker: 'SYSTEM',
    text: 'DELETE QUEUE: 60%.',
    run: () => getRoomClearDialogue(6, {}, ROOM_06),
  },
  {
    room: 8,
    trigger: 'enter',
    speaker: 'OPERATOR',
    text: "Top half is normal. Bottom isn't. Don't ask.",
    run: () => getRoomEnterDialogue(8, {}, ROOM_08),
  },
  {
    room: 8,
    trigger: 'ghost visible',
    speaker: 'OPERATOR',
    text: "It's a recording. Don't wave at it.",
    run: () => [ROOM_08.onGhostVisible()],
  },
  {
    room: 8,
    trigger: 'clear',
    speaker: 'OPERATOR',
    text: 'He was getting good at this room.',
    run: () => getRoomClearDialogue(8, {}, ROOM_08),
  },
  {
    room: 9,
    trigger: 'enter (system)',
    speaker: 'SYSTEM',
    text: 'DELETING /DEADBOOT. 71%.',
    run: () => [getRoomEnterDialogue(9, {}, ROOM_09)[0]],
  },
  {
    room: 9,
    trigger: 'enter (operator)',
    speaker: 'OPERATOR',
    text: 'Run.',
    run: () => [getRoomEnterDialogue(9, {}, ROOM_09)[1]],
  },
  {
    room: 9,
    trigger: 'file',
    speaker: 'OPERATOR',
    text: 'I never sent that.',
    run: () => [ROOM_09.onFileCollect()],
  },

  // --- ROOM 10: SOURCE ---
  {
    room: 10,
    trigger: 'enter (no unsent.txt)',
    speaker: 'OPERATOR',
    text: "That's the whole game. Two exits.",
    run: () => {
      clearCollectedFiles();
      return getRoomEnterDialogue(10, {}, ROOM_10_SOURCE);
    },
  },
  {
    room: 10,
    trigger: 'enter (with unsent.txt)',
    speaker: 'OPERATOR',
    text: "That's the whole game. Three exits.",
    run: () => {
      collectFileId('unsent');
      const out = getRoomEnterDialogue(10, {}, ROOM_10_SOURCE);
      clearCollectedFiles();
      return out;
    },
  },

  // --- MILESTONES ---
  {
    room: 'milestone',
    trigger: 'bounces >= 10',
    speaker: 'SYSTEM',
    text: 'RESPAWN() COUNT: 10.',
    run: () => {
      resetDialogueState();
      return getMilestoneDialogue(10, {});
    },
  },
  {
    room: 'milestone',
    trigger: 'bounces >= 25',
    speaker: 'OPERATOR',
    text: 'Twenty-five. The function is holding up.',
    run: () => getMilestoneDialogue(25, {}),
  },
  {
    room: 'milestone',
    trigger: 'bounces >= 50 (system)',
    speaker: 'SYSTEM',
    text: 'RESPAWN() COUNT: 50.',
    run: () => [getMilestoneDialogue(50, {})[0]],
  },
  {
    room: 'milestone',
    trigger: 'bounces >= 50 (operator)',
    speaker: 'OPERATOR',
    text: 'I wrote it to handle more than this.',
    run: () => {
      resetDialogueState();
      return [getMilestoneDialogue(50, {})[1]];
    },
  },
  {
    room: 'milestone',
    trigger: 'bounces >= 100',
    speaker: 'OPERATOR',
    text: 'A hundred. I only tested it to fifty.',
    run: () => getMilestoneDialogue(100, {}),
  },
];

for (const item of STORY_CASES) {
  const out = item.run();
  assert(out && out.length >= 1, `Missing output for Room ${item.room} [${item.trigger}]`);
  assertEqual(out[0].speaker, item.speaker, `Speaker mismatch Room ${item.room} [${item.trigger}]`);
  assertEqual(out[0].text, item.text, `Text mismatch Room ${item.room} [${item.trigger}]`);
}
assertEqual(
  getRoomEnterDialogue(1, {totalBounces: 0, lifetimeBounces: 0}, ROOM_01).length,
  0,
  'Room 1 fresh enter must not emit removed BUILD 0.9 line'
);
assertEqual(
  getRoomClearDialogue(7, {}, ROOM_07).length + getRoomClearDialogue(9, {}, ROOM_09).length,
  0,
  'Rooms 7 and 9 must not emit unlisted clear lines'
);

assertEqual(
  getDeathDialogue(1, 1, {deaths: 1, firstDeathHintSeen: true}, ROOM_01).length,
  1,
  'Room 1 death 1 omits What you leave behind hint once firstDeathHintSeen is true'
);

// --- Milestones: multi-threshold crossing + NEW RUN persistence vs RESET ALL ---
{
  resetAllSaveData();
  resetDialogueState();
  const jumped = getMilestoneDialogue(60, {});
  assertEqual(jumped.length, 2, 'Crossing 10/25/50 together emits only 50 (2 lines)');
  assertEqual(jumped[0].text, 'RESPAWN() COUNT: 50.', 'Highest crossed milestone (50) shown');
  assertEqual(getMilestoneDialogue(60, {}).length, 0, 'Lower milestones 10 and 25 marked silently');
  assertEqual(loadSaveData().milestones.join(','), '10,25,50', 'All crossed milestones persisted');

  const top = getMilestoneDialogue(120, {});
  assertEqual(top.length, 1, 'Crossing 100 emits only milestone 100');
  assertEqual(top[0].text, 'A hundred. I only tested it to fifty.');

  resetRunSaveData();
  hydrateDialogueFromSave();
  assertEqual(loadSaveData().milestones.join(','), '10,25,50,100', 'NEW RUN keeps triggered milestones');
  assertEqual(getMilestoneDialogue(120, {}).length, 0, 'After NEW RUN, lifetime 120 emits no milestone');

  resetAllSaveData();
  resetDialogueState();
  assertEqual(loadSaveData().milestones.length, 0, 'RESET ALL clears triggered milestones');
}

// --- Verify Rooms 1-10 registry + Files + Operator silence ---
assertEqual(ROOMS.length, 10, 'ROOMS exports all 10 rooms');
assertEqual(STORY_FILES.length, 9, 'STORY_FILES contains all 9 files');
assertEqual(LOCKED_SAVE_ENTRY.name, 'dae_best.sav', 'Locked save entry matches dae_best.sav');
assertEqual(LOCKED_SAVE_ENTRY.status, 'IN USE', 'Locked save status is IN USE');
collectFileId('readme');
collectFileId('unsent');
const entries = getFileManagerEntries();
assertEqual(entries.length, 3, 'Collected files + locked dae_best.sav');
assertEqual(entries[entries.length - 1].locked, true, 'Last file entry is locked dae_best.sav');
clearCollectedFiles();

updateStoryFlags({operatorSilent: true});
const silentDeathLines = getDeathDialogue(1, 1, {deaths: 1}, ROOM_01);
assertEqual(silentDeathLines.length, 1, 'operatorSilent strips OPERATOR line');
assertEqual(silentDeathLines[0].speaker, 'SYSTEM', 'operatorSilent retains SYSTEM lines');
resetAllSaveData();

// --- Verify Ghost Mechanics, Room 7 Desk Windows, and Cutscenes C1-C4 / E1-E3 ---
{
  // Spike masking by ghost
  const w1 = loadRoom(ROOM_01, false);
  const p1 = createPlayer(w1.spawn);
  resetPlayer(p1, {x: 8 * 16 + 4, y: -6 + 10 * 16 + 8});
  assertEqual(checkHazardDeath(w1, p1), true, 'Standing on spike without ghost is lethal');
  addDeathGhost(w1, {x: 8 * 16 + 4, y: -6 + 10 * 16 + 8, w: 8, h: 8});
  assertEqual(checkHazardDeath(w1, p1), false, 'Ghost on spike makes tile safe');

  // Dual layer mirroring (Room 8)
  const w8 = loadRoom(ROOM_08, false);
  addDeathGhost(w8, {x: 8 * 16 + 4, y: -6 + 4 * 16 + 8, w: 8, h: 8});
  assertEqual(w8.ghosts.length, 1);
  assertEqual(w8.ghosts[0].ty, 4);

  // ChaserWall 1s delay per ghost (Room 9)
  const w9 = loadRoom(ROOM_09, false);
  addDeathGhost(w9, {x: 64, y: 162, w: 8, h: 8});
  addDeathGhost(w9, {x: 96, y: 162, w: 8, h: 8});
  resetWorldHazards(w9);
  w9.chaser.update(1.5);
  assertEqual(w9.chaser.x, -16, 'Chaser delays 1s per ghost (2 ghosts = 2s delay)');
  w9.chaser.update(0.6);
  w9.chaser.update(0.5);
  assert(w9.chaser.x > -16, 'Chaser advances once 2s ghost delay expires');

  // Room 7 desk window drag, close, window-weight press, and upper-spike ghost press
  const w7 = loadRoom(ROOM_07, false);
  const termIdx = w7.windows.findIndex((win) => win.id === 'terminal');
  const notesIdx = w7.windows.findIndex((win) => win.id === 'notes');
  const term = w7.windows[termIdx];
  const startX = term.x;
  moveDeskWindow(w7, termIdx, startX + 16, term.y);
  assertEqual(term.x, startX + 16, 'Room 7 desk window moves');
  assertEqual(w7.plates[0].x, term.x + 28, 'Plate mounted on terminal moves with window');
  const blockerIdx = w7.windows.findIndex((win) => win.id === 'blocker');
  assertEqual(toggleDeskWindowClosed(w7, blockerIdx), true, 'Blocker window toggles closed');

  updatePlateDoorStates(w7, null);
  assertEqual(w7.doors[0].open, false, 'Door starts closed when plate is unpressed');
  moveDeskWindow(w7, notesIdx, w7.plates[0].x - 10, w7.plates[0].y - 10);
  updatePlateDoorStates(w7, null);
  assertEqual(w7.plates[0].pressed, true, 'Overlapping another open window presses p_desk');
  assertEqual(w7.doors[0].open, true, 'Window on p_desk keeps door permanently open');

  const w7Ghost = loadRoom(ROOM_07, false);
  const p7 = createPlayer({x: 13 * 16 + 4, y: -6 + 4 * 16 + 8});
  assertEqual(checkHazardDeath(w7Ghost, p7), true, 'Room 7 upper platform spike is lethal');
  addDeathGhost(w7Ghost, p7);
  const gTermIdx = w7Ghost.windows.findIndex((win) => win.id === 'terminal');
  moveDeskWindow(w7Ghost, gTermIdx, 180, 74);
  updatePlateDoorStates(w7Ghost, null);
  assertEqual(w7Ghost.plates[0].pressed, true, 'Upper spike ghost presses p_desk when bash is dragged under it');
  assertEqual(w7Ghost.doors[0].open, true, 'Upper spike ghost opens Room 7 exit door');

  // Room 7: closing bash leaves p_desk active/usable, and window never moves/reopens onto Echo
  {
    const w7Bash = loadRoom(ROOM_07, false);
    const bashIdx = w7Bash.windows.findIndex((win) => win.id === 'terminal');
    const nIdx = w7Bash.windows.findIndex((win) => win.id === 'notes');
    assertEqual(toggleDeskWindowClosed(w7Bash, bashIdx), true, 'bash closes');
    moveDeskWindow(w7Bash, nIdx, w7Bash.plates[0].x - 10, w7Bash.plates[0].y - 10);
    updatePlateDoorStates(w7Bash, null);
    assertEqual(w7Bash.plates[0].pressed, true, 'Closing bash does not disable p_desk when another open window presses it');
    assertEqual(w7Bash.doors[0].open, true, 'Closing bash still opens d_desk when p_desk is pressed');

    const w7Guard = loadRoom(ROOM_07, false);
    const nGuardIdx = w7Guard.windows.findIndex((win) => win.id === 'notes');
    const nGuard = w7Guard.windows[nGuardIdx]; // x:64..130, y:122..152
    const echoInFront = createPlayer({x: 138, y: 130}); // 8px right of notes.txt
    moveDeskWindow(w7Guard, nGuardIdx, 180, 122, echoInFront);
    assert(nGuard.x + nGuard.w <= echoInFront.x, 'Window cannot move horizontally onto Echo');
    moveDeskWindow(w7Guard, nGuardIdx, 138, 122, echoInFront);
    assert(
      !(echoInFront.x < nGuard.x + nGuard.w &&
        echoInFront.x + echoInFront.w > nGuard.x &&
        echoInFront.y < nGuard.y + nGuard.h &&
        echoInFront.y + echoInFront.h > nGuard.y),
      'Window rect never overlaps Echo'
    );
    assertEqual(toggleDeskWindowClosed(w7Guard, nGuardIdx, echoInFront), true, 'Close window');
    const echoInsideClosed = createPlayer({x: nGuard.x + 8, y: nGuard.y + 8});
    assertEqual(toggleDeskWindowClosed(w7Guard, nGuardIdx, echoInsideClosed), false, 'Closed window cannot reopen onto Echo');

    // Diagonal drag toward Echo must never overlap Echo
    const w7Diag = loadRoom(ROOM_07, false);
    const dIdx = w7Diag.windows.findIndex((win) => win.id === 'notes'); // x:64..130, y:122..152
    const dWin = w7Diag.windows[dIdx];
    const echoDiag = createPlayer({x: 138, y: 112});
    moveDeskWindow(w7Diag, dIdx, 142, 104, echoDiag);
    assert(
      !(echoDiag.x < dWin.x + dWin.w &&
        echoDiag.x + echoDiag.w > dWin.x &&
        echoDiag.y < dWin.y + dWin.h &&
        echoDiag.y + echoDiag.h > dWin.y),
      'Diagonal window move cannot overlap Echo'
    );

    // Reopening closed bash still allows p_desk to activate
    assertEqual(toggleDeskWindowClosed(w7Bash, bashIdx), true, 'Closed bash can reopen cleanly');
    updatePlateDoorStates(w7Bash, null);
    assertEqual(w7Bash.plates[0].pressed, true, 'p_desk stays usable after closing and reopening bash');
  }

  // Room 4 Var B plate link + Static plate/door integrity across ALL_ROOMS
  {
    const plateCheck = validateAllPlatesAndDoors(ALL_ROOMS);
    assert(plateCheck.passed, `Plate/Door check failed: ${plateCheck.errors.join('; ')}`);
    const w4B = loadRoom(ROOM_04, true);
    const p4B = createPlayer({x: 7 * 16 + 4, y: -6 + 10 * 16 + 8});
    updatePlateDoorStates(w4B, p4B);
    assertEqual(w4B.plates[0].pressed, true, 'Room 4 Var B plate p1b presses cleanly');
    assertEqual(w4B.doors[0].open, true, 'Room 4 Var B plate opens d1');
  }

  // Rooms 7, 8, 9 structural variantB checks (moved exit + removed platform + solvability)
  {
    const countWalls = (grid) =>
      grid.reduce((acc, row) => acc + [...row].filter((c) => c === '#').length, 0);
    for (const r of [ROOM_07, ROOM_08, ROOM_09]) {
      const wA = loadRoom(r, false);
      const wB = loadRoom(r, true);
      assert(
        wA.exit.tx !== wB.exit.tx || wA.exit.ty !== wB.exit.ty,
        `Room ${r.id} variantB must move exit (${wA.exit.tx},${wA.exit.ty} vs ${wB.exit.tx},${wB.exit.ty})`
      );
      assert(
        countWalls(r.variantB) < countWalls(r.grid),
        `Room ${r.id} variantB must remove platform tiles`
      );
    }
    const w8B = loadRoom(ROOM_08, true);
    addDeathGhost(w8B, {x: 8 * 16 + 4, y: -6 + 4 * 16 + 8, w: 8, h: 8});
    updatePlateDoorStates(w8B, null);
    assertEqual(w8B.plates[0].pressed, true, 'Room 8 Var B spike ghost mirrors onto plate');
    assertEqual(w8B.doors[0].open, true, 'Room 8 Var B mirrored ghost opens d_rec_b');
    const r9BRes = runSolver({room: ROOM_09, useVariantB: true, combo: [], exitOpen: true});
    assertEqual(r9BRes.status, 'SOLVABLE', 'Room 9 Var B is solvable under base physics');
  }

  // CutscenePlayer timeline & C3 blocking / E3 reactive checks
  assertEqual(CUTSCENE_LABELS.length, 9, 'INTRO, C0-C4 and E1-E3 labels present');
  assertEqual(CUTSCENE_LABELS[0].id, 'INTRO', 'INTRO opening entry present in CUTSCENE_LABELS');
  const cp = new CutscenePlayer();
  let completed = null;
  cp.start('C3', {collectedFileNames: ['README.txt']}, (id) => {
    completed = id;
  });
  for (let i = 0; i < 90; i++) cp.update(0.1);
  assertEqual(cp.waitingForAdvance, true, 'C3 pauses on blocking Operator lines');
  while (cp.active) {
    if (cp.waitingForAdvance) cp.skipOrAdvance();
    cp.update(0.2);
  }
  assertEqual(completed, 'C3', 'C3 finishes cleanly after advancing blocking lines');

  cp.start('E3', {filesFound: 2, lifetimeDeaths: 18, room3Deaths: 12});
  const e3LowTexts = cp.steps.filter((s) => s.type === 'text').map((s) => s.text);
  assertEqual(
    e3LowTexts.includes('dae: send me the link'),
    false,
    'E3 0-3 files tier must NOT append "dae: send me the link"'
  );
  assert(
    e3LowTexts.includes('dae: which room did you get to'),
    'E3 0-3 files tier retains tier lines'
  );

  cp.start('E3', {filesFound: 5, lifetimeDeaths: 18, room3Deaths: 12});
  const e3MidTexts = cp.steps.filter((s) => s.type === 'text').map((s) => s.text);
  assertEqual(
    e3MidTexts.filter((t) => t === 'dae: send me the link').length,
    1,
    'E3 4-8 files tier must append "dae: send me the link" exactly once'
  );

  cp.start('E3', {filesFound: 9, lifetimeDeaths: 18, room3Deaths: 70});
  const e3Texts = cp.steps.filter((s) => s.type === 'text').map((s) => s.text);
  assert(e3Texts.some((t) => t.includes("wait it's still up??")), 'E3 9/9 files reply branch');
  assert(e3Texts.some((t) => t.includes('70 times in room 3')), 'E3 >61 room 3 deaths branch');
  assertEqual(
    e3Texts.filter((t) => t === 'dae: send me the link').length,
    1,
    'E3 9 files tier must append "dae: send me the link" exactly once'
  );

  cp.start('E1', {});
  const e1Texts = cp.steps.filter((s) => s.type === 'text').map((s) => s.text);
  assert(e1Texts.includes('BUILD 0.9. PLAYERS: 0.'), 'E1 end card renders BUILD 0.9. PLAYERS: 0.');

  // Rooms 4-10 designed solution headless replay checks
  {
    const r4 = replaySolutionRoom(ROOM_04);
    assertEqual(r4.status, 'PASS', `Room 4 solution replay should PASS (${r4.reason})`);

    const r5 = replaySolutionRoom(ROOM_05);
    assertEqual(
      r5.status,
      'PASS',
      `Room 5 base solution replay should PASS (${r5.reason})`
    );
    const r5NoGhost = runSolver({room: ROOM_05, combo: []});
    assert(
      r5NoGhost.status !== 'SOLVABLE',
      `Room 5 must still require ghost step under base physics, got ${r5NoGhost.status}`
    );
    const r5B = replaySolutionRoom(ROOM_05, {useVariantB: true});
    assertEqual(r5B.status, 'PASS', `Room 5 Var B should PASS (${r5B.reason})`);

    const r6 = replaySolutionRoom(ROOM_06);
    assertEqual(r6.status, 'PASS', `Room 6 solution replay should PASS (${r6.reason})`);

    const r7 = replaySolutionRoom(ROOM_07);
    assertEqual(r7.status, 'PASS', `Room 7 solution replay should PASS (${r7.reason})`);

    const r8 = replaySolutionRoom(ROOM_08);
    assertEqual(r8.status, 'PASS', `Room 8 solution replay should PASS (${r8.reason})`);

    const r9 = replaySolutionRoom(ROOM_09);
    assertEqual(r9.status, 'PASS', `Room 9 solution replay should PASS (${r9.reason})`);

    clearCollectedFiles();
    const r10 = replaySolutionRoom(ROOM_10_SOURCE);
    assertEqual(r10.status, 'PASS', `Room 10 SEND door solution replay should PASS (${r10.reason})`);
    assertEqual(hasCollectedFile('unsent'), true, 'Room 10 replay verifies unsent.txt is held');
    assert(
      r10.stepLogs.some((l) => l.includes('without ghosts=UNSOLVABLE')),
      'Room 10 replay proves SEND door is unreachable without ghost stairs'
    );
    clearCollectedFiles();
  }

  // Room 3 file pickup reachability (both variants, under gravity_flip and half_gravity)
  for (const useVariantB of [false, true]) {
    for (const combo of [['gravity_flip'], ['half_gravity']]) {
      const w = loadRoom(ROOM_03, useVariantB);
      assert(w.filePickup, `Room 3 variantB=${useVariantB} must contain file pickup`);
      w.exit = {...w.filePickup};
      const res = runSolver({room: ROOM_03, useVariantB, combo, existingWorld: w});
      assertEqual(
        res.status,
        'SOLVABLE',
        `Room 3 file pickup must be SOLVABLE under ${JSON.stringify(combo)} (variantB=${useVariantB})`
      );
    }
  }

  // Room 5 pads must have clear overhead headroom (no solid platform blocking launch column)
  for (const useVariantB of [false, true]) {
    const grid = useVariantB ? ROOM_05.variantB : ROOM_05.grid;
    for (let c = 1; c < 19; c++) {
      if (grid[10][c] === 'B') {
        for (let r = 5; r <= 9; r++) {
          assert(
            grid[r][c] !== '#',
            `Room 5 variantB=${useVariantB} pad at col ${c} blocked overhead at row ${r}`
          );
        }
      }
    }
  }

  // Room 9 unsent.txt file pickup reachability (both variants under [] and dash_free)
  for (const useVariantB of [false, true]) {
    for (const combo of [[], ['dash_free']]) {
      const w = loadRoom(ROOM_09, useVariantB);
      assert(w.filePickup, `Room 9 variantB=${useVariantB} must contain unsent file pickup`);
      w.exit = {...w.filePickup};
      const res = runSolver({room: ROOM_09, useVariantB, combo, existingWorld: w});
      assertEqual(
        res.status,
        'SOLVABLE',
        `Room 9 unsent.txt pickup must be SOLVABLE under ${JSON.stringify(combo)} (variantB=${useVariantB})`
      );
    }
  }
}

// --- Copy-Lint check across Dialogue, Files, Cutscenes, and Trait comments ---
{
  const BANNED_RE = /\b(whisper|whispers|void|digital|soul|eternal|tapestry|journey|collapsing|determination|immersive|unforgettable|delve|testament|ever-evolving|seamless|unleash|embrace|let's)\b|\b(sad|lonely|loneliness|regret|grief|hope|fear|proud|loved)\b|trapped in|step into|dive into|dive in|—|\.\.\.|!/i;
  const wordCount = (str) => String(str).trim().split(/\s+/).filter(Boolean).length;
  const checkCopy = (str, ctx, {checkWordLimit = false} = {}) => {
    const m = String(str).match(BANNED_RE);
    if (m) {
      throw new Error(`Banned copy token ${JSON.stringify(m[0])} in ${ctx}: ${JSON.stringify(str)}`);
    }
    if (checkWordLimit && wordCount(str) > 10) {
      throw new Error(`Line exceeds 10 words (${wordCount(str)}) in ${ctx}: ${JSON.stringify(str)}`);
    }
  };
  for (const f of STORY_FILES) {
    for (const line of f.lines) checkCopy(line, `file:${f.id}`);
  }
  for (const trait of TRAIT_LIST) {
    checkCopy(trait.comment, `trait:${trait.id}`, {checkWordLimit: true});
  }
  for (const [k, v] of Object.entries(DIALOGUE.roomEnter)) {
    const list = Array.isArray(v) ? v : [v];
    list.forEach((item) => checkCopy(item.text, `enter:${k}`, {checkWordLimit: true}));
  }
  for (const [k, v] of Object.entries(DIALOGUE.roomDeath)) {
    for (const [d, itemOrList] of Object.entries(v)) {
      const list = Array.isArray(itemOrList) ? itemOrList : [itemOrList];
      list.forEach((item) => checkCopy(item.text, `death:${k}:${d}`, {checkWordLimit: true}));
    }
  }
  for (const [k, v] of Object.entries(DIALOGUE.milestones)) {
    const list = Array.isArray(v) ? v : [v];
    list.forEach((item) => checkCopy(item.text, `milestone:${k}`, {checkWordLimit: true}));
  }
  for (const [k, v] of Object.entries(DIALOGUE.roomClear)) {
    const list = Array.isArray(v) ? v : [v];
    list.forEach((item) => checkCopy(item.text, `clear:${k}`, {checkWordLimit: true}));
  }
  for (const room of ALL_ROOMS) {
    if (typeof room.onEnter === 'function') {
      const out = room.onEnter({totalBounces: 0, lifetimeBounces: 0, hasUnsentFile: true});
      const list = Array.isArray(out) ? out : out ? [out] : [];
      list.forEach((item) => checkCopy(item.text, `room${room.id}:onEnter`, {checkWordLimit: true}));
    }
    if (typeof room.onPlateSeen === 'function') {
      const item = room.onPlateSeen({});
      if (item?.text) checkCopy(item.text, `room${room.id}:onPlateSeen`, {checkWordLimit: true});
    }
    if (typeof room.onFirstGhostStep === 'function') {
      const out = room.onFirstGhostStep({});
      const list = Array.isArray(out) ? out : out ? [out] : [];
      list.forEach((item) => checkCopy(item.text, `room${room.id}:onFirstGhostStep`, {checkWordLimit: true}));
    }
    if (typeof room.onGhostVisible === 'function') {
      const item = room.onGhostVisible({});
      if (item?.text) checkCopy(item.text, `room${room.id}:onGhostVisible`, {checkWordLimit: true});
    }
    if (typeof room.onFileCollect === 'function') {
      const item = room.onFileCollect({});
      if (item?.text) checkCopy(item.text, `room${room.id}:onFileCollect`, {checkWordLimit: true});
    }
  }
  const cp = new CutscenePlayer();
  for (const label of CUTSCENE_LABELS) {
    checkCopy(label.title, `cutsceneLabel:${label.id}`);
    cp.start(label.id, {collectedFileNames: [], filesFound: 9, lifetimeDeaths: 12, room3Deaths: 12});
    for (const s of cp.steps) {
      const checkWords = ['C1', 'C2', 'C3'].includes(label.id) && s.speaker !== 'CODE';
      if (s.text) checkCopy(s.text, `cutscene:${label.id}`, {checkWordLimit: checkWords});
      if (s.title) checkCopy(s.title, `cutsceneWindow:${label.id}`);
      if (Array.isArray(s.lines)) s.lines.forEach((l) => checkCopy(l, `cutsceneLines:${label.id}`));
    }
  }

  // Extended Copy-Lint: all new strings (Room 4 rescue, reactions, builder UI, touch UI, opening, notice, farewell, guide)
  const room4AndReactiveLines = [
    'BACKUP LAMP ON. GRAVITY RESET.',
    'BACKUP LAMP ACTIVE. 4 SECONDS.',
    'Bulb flickers faster each time.',
    'Battery is dead. Four seconds max.',
    'GRAVITY RELAY TOGGLED.',
    'Stop flipping that switch.',
    'Ceiling is not a floor. Fixing gravity.',
    'CEILING STALL. GRAVITY RESET.',
    'Stay down this time.',
    'Knocking will not open it.',
    'Still bolted to the plate.',
    'Five bounces. Dae got to forty.',
    'PAD LOOP DETECTED.',
    'Ceiling is still solid.',
    'Told you not to wave.',
    'It cannot wave back.',
    'Still empty. Room 9 had a file.',
    'Need unsent.txt from room 9.',
    'PLATE HELD BY 1 GHOST.',
    'GRAV RESET',
    '[E] LAMP',
    '[E] GRAV',
    'Welcome back.',
    'Still there?',
    'Playing past 2am. Bad habit.',
    'LOADING DAE_BEST.SAV',
    'ROOM 9. DEATHS: 23. SAVED 02:14.',
    'SESSION ENDED BY USER.',
    'SAVE CORRUPT.',
    'Not that save.',
    'RESTORING BUILD 0.9.',
    'Start from the beginning. Arrows and space.',
  ];
  room4AndReactiveLines.forEach((line, i) =>
    checkCopy(line, `reactiveLine:${i}`, {checkWordLimit: true})
  );

  const openingNoticeFarewellLines = [
    "TAWHID'S GAMES",
    'PRESENTS',
    'DEADBOOT',
    'Bounce Back',
    'WHAT YOU LEAVE BEHIND STAYS.',
    '[ENTER / TAP] SKIP',
    'PHOTOSENSITIVITY NOTICE',
    'FLASHING LIGHTS AND SCREEN SHAKE MAY OCCUR.',
    'LIGHT PATTERNS CAN AFFECT SENSITIVE PLAYERS.',
    'ADJUST MOTION IN OPTIONS AT ANY TIME.',
    '[R] REDUCE FLASH & SHAKE: ON',
    '[R] REDUCE FLASH & SHAKE: OFF',
    '[ENTER / TAP] CONTINUE',
    'FILE DELETED',
    'HOSTING RENEWED',
    'MESSAGE SENT',
    'Thanks for playing. Seriously.',
    "Now I don't have to remember.",
    'dae: send me the link',
    'THANK YOU FOR PLAYING',
    "DEADBOOT // TAWHID'S GAMES",
    'PRESS ENTER FOR NEW GAME+',
    'PRESS ENTER FOR TITLE',
    'SHAKE: FULL',
    'SHAKE: LOW',
    'SHAKE: OFF',
    'FLASH REDUCED: ON',
    'FLASH REDUCED: OFF',
    'TOUCH CONTROLS: AUTO',
    '02:13. Same minute. Stay still.',
    '02:14. Left the cursor open.',
    "wait it's still up",
    'which room did you get to',
    'SLOT 2 // DELETED',
    'DAE_BEST.SAV WIPED',
    '[NO FILES]',
    ...SECRET_CLOCK_FILE.lines,
  ];
  openingNoticeFarewellLines.forEach((line, i) =>
    checkCopy(line, `uiLine:${i}`, {checkWordLimit: true})
  );

  // Builder UI strings & parkour.js exports
  for (const t of BUILDER_TOOLS) {
    checkCopy(t.label, `builderToolLabel:${t.id}`, {checkWordLimit: true});
    checkCopy(t.hint, `builderToolHint:${t.id}`, {checkWordLimit: true});
  }
  for (const m of PARKOUR_MODS) {
    checkCopy(m.label, `parkourMod:${m.id}`, {checkWordLimit: true});
    checkCopy(m.short, `parkourModShort:${m.id}`, {checkWordLimit: true});
  }
  for (const c of CHASER_MODES) {
    checkCopy(c.label, `chaserMode:${c.id}`, {checkWordLimit: true});
    checkCopy(c.short, `chaserModeShort:${c.id}`, {checkWordLimit: true});
  }
  for (const p of ENDLESS_POOLS) {
    checkCopy(p.label, `endlessPool:${p.id}`, {checkWordLimit: true});
    checkCopy(p.short, `endlessPoolShort:${p.id}`, {checkWordLimit: true});
  }
  for (const pn of PROC_NAMES) {
    checkCopy(pn, `procName:${pn}`, {checkWordLimit: true});
  }
  const builderUiLines = [
    'CUSTOM LEVEL BUILDER',
    'MAX 16 CUSTOM STAGES',
    'NEW STAGE SLOT',
    'RESET SINGLE SLOT',
    'SLOT REMOVED',
    'GENERATED LAYOUT',
    'CLONED TO SLOTS',
    'TAP CLR AGAIN TO WIPE',
    'GRID CLEARED',
    'TEST CLEARED',
    'RETURNING TO BUILDER',
    'NO BASIC PATH',
    'NO BASIC PATH TO EXIT',
    'MISSING SPAWN OR EXIT',
    'TESTED: OK',
    'BASIC PATH',
    'GHOST: ON',
    'GHOST: OFF',
    'BACK TO BUILDER',
    'OPEN IN BUILDER',
    'RETRY STAGE',
    'EXIT TO TITLE',
  ];
  builderUiLines.forEach((line, i) =>
    checkCopy(line, `builderUi:${i}`, {checkWordLimit: true})
  );

  // Touch UI strings from index.html & src/touchControls.js
  const htmlSrc = fs.readFileSync(path.resolve('index.html'), 'utf8');
  assertEqual(
    /\brebound\b/i.test(htmlSrc),
    false,
    'index.html must contain zero references to old game name'
  );
  const touchHtmlLabels = ['DASH', 'JUMP', 'ROTATE TO LANDSCAPE', 'TURN YOUR PHONE SIDEWAYS TO PLAY', 'CONTINUE ANYWAY', 'USE', 'NEXT', 'OK'];
  touchHtmlLabels.forEach((line, i) => {
    checkCopy(line, `touchUi:${i}`, {checkWordLimit: true});
  });

  // Guide entries: verify zero banned copy tokens across titles and descriptions
  for (const entry of GUIDE_ENTRIES) {
    checkCopy(entry.name, `guide:${entry.id}:name`, {checkWordLimit: true});
    checkCopy(entry.clear, `guide:${entry.id}:clear`);
    checkCopy(entry.actions, `guide:${entry.id}:actions`);
    checkCopy(entry.story, `guide:${entry.id}:story`);
  }
}

// --- Legacy Save Migration Check (rebound.* -> deadboot.*) ---
{
  store.clear();
  store.set('rebound.totalBounces', '7');
  store.set('rebound.lifetimeBounces', '14');
  store.set('rebound.milestones', '[10]');
  store.set('rebound.progress', '{"roomIndex":4,"ngPlus":false}');
  store.set('rebound.seenCutscenes', '["C0","C1"]');
  store.set('rebound.files', '["readme","todo"]');
  store.set('rebound.parkour', '{"stages":[],"activeStageIndex":0,"poolMode":"custom","bestStreak":5,"totalClears":9}');

  assertEqual(migrateLegacySaves(), true, 'migrateLegacySaves detects and migrates rebound.* keys');
  const migrated = loadSaveData();
  assertEqual(migrated.totalBounces, 7, 'Migrated totalBounces');
  assertEqual(migrated.lifetimeBounces, 14, 'Migrated lifetimeBounces');
  assertEqual(migrated.progress.roomIndex, 4, 'Migrated roomIndex');
  assertEqual(migrated.seenCutscenes.includes('C1'), true, 'Migrated seenCutscenes');
  assertEqual(loadCollectedFileIds().join(','), 'readme,todo', 'Migrated collected files from rebound.files');
  const migratedParkour = loadParkourSave();
  assertEqual(migratedParkour.bestStreak, 5, 'Migrated parkour bestStreak');
  assertEqual(store.get('rebound.totalBounces'), undefined, 'Legacy rebound.* key cleaned after migration');
  assertEqual(store.get('rebound.files'), undefined, 'Legacy rebound.files key cleaned after migration');
  store.clear();
}

// --- Full loop check in main.js for C0 prologue -> Room 1 -> Room 10 ---
const drawnTexts = [];
const drawnTextBoxes = [];
const drawnRects = [];
const drawnFonts = [];
function makeCtx() {
  return {
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    globalAlpha: 1,
    font: '',
    textAlign: 'left',
    imageSmoothingEnabled: false,
    save() {},
    restore() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    rect() {},
    clip() {},
    translate() {},
    scale() {},
    clearRect() {},
    fillRect(x, y, w, h) {
      drawnRects.push({op: 'fill', x, y, w, h, color: this.fillStyle});
    },
    strokeRect(x, y, w, h) {
      drawnRects.push({op: 'stroke', x, y, w, h, color: this.strokeStyle});
    },
    stroke() {},
    fill() {},
    drawImage() {},
    createRadialGradient: () => ({addColorStop() {}}),
    fillText(str, x = 0, y = 0) {
      drawnTexts.push(str);
      drawnFonts.push(this.font);
      const w = this.measureText(str).width;
      const x0 =
        this.textAlign === 'right'
          ? x - w
          : this.textAlign === 'center'
            ? x - w * 0.5
            : x;
      drawnTextBoxes.push({str, x0, x1: x0 + w, y});
    },
    measureText(str) {
      return {width: String(str).length * 4};
    },
  };
}
function makeCanvas(w = 320, h = 180) {
  const ctx = makeCtx();
  return {
    width: w,
    height: h,
    style: {},
    getContext: () => ctx,
    getBoundingClientRect: () => ({left: 0, top: 0, width: w, height: h}),
    toDataURL: () => 'data:image/png;base64,',
  };
}
globalThis.document = {
  title: 'DEADBOOT',
  head: {appendChild() {}},
  querySelector: () => null,
  getElementById: () => makeCanvas(960, 540),
  createElement: () => makeCanvas(320, 180),
  addEventListener: (type, fn) => {
    if (!docListeners.has(type)) docListeners.set(type, []);
    docListeners.get(type).push(fn);
  },
};
let rafCb = null;
globalThis.requestAnimationFrame = (cb) => {
  rafCb = cb;
  return 1;
};

store.clear();
await import('../src/main.js');
let now = performance.now() + 20;
function stepMs(ms) {
  const target = now + ms;
  while (now < target) {
    now += 16.7;
    drawnTexts.length = 0;
    drawnRects.length = 0;
    drawnFonts.length = 0;
    rafCb(now);
  }
}
function keyDown(code, repeat = false) {
  for (const fn of listeners.get('keydown') || []) {
    fn({code, repeat, preventDefault() {}});
  }
}
function keyUp(code) {
  for (const fn of listeners.get('keyup') || []) {
    fn({code});
  }
}
function press(code) {
  keyDown(code, false);
  keyUp(code);
}
function tapLogical(lx, ly) {
  const evt = {
    clientX: lx * 3,
    clientY: ly * 3,
    pointerType: 'touch',
    target: null,
  };
  for (const fn of listeners.get('pointerdown') || []) {
    fn(evt);
  }
  for (const fn of listeners.get('pointerup') || []) {
    fn(evt);
  }
  stepMs(40);
}

// Input repeat guard for enterPressed
consumeEnterPressed();
keyDown('Enter', true);
assertEqual(consumeEnterPressed(), false, 'keydown with e.repeat: true must not set enterPressed');
keyUp('Enter');
keyDown('Enter', false);
assertEqual(consumeEnterPressed(), true, 'keydown with e.repeat: false sets enterPressed');
keyUp('Enter');
tickInput(0.016);

// Virtual touch joystick & button checks
setVirtualJoystick(-0.85, 0);
setVirtualJump(true);
setVirtualDash(true);
setVirtualInteract(true);
let touchSnap = getInputState();
assertEqual(touchSnap.left, true, 'Virtual joystick left activates left input');
assertEqual(touchSnap.right, false, 'Virtual joystick left keeps right false');
assertEqual(touchSnap.jumpBuffered, true, 'Virtual jump buffers jump');
assertEqual(touchSnap.dashBuffered, true, 'Virtual dash buffers dash');
assertEqual(touchSnap.interactHeld, true, 'Virtual interact sets interactHeld');
assertEqual(consumeInteractPressed(), true, 'Virtual interact sets interactPressed');
triggerVirtualPause();
triggerVirtualRestart();
assertEqual(consumePauseToggle(), true, 'triggerVirtualPause sets pause toggle');
assertEqual(consumeQuickRestart(), true, 'triggerVirtualRestart sets quick restart');
consumeEnterPressed();
consumeJumpBuffer();
consumeDashBuffer();
consumeMenuInputs();
resetVirtualControls();
tickInput(0.016);
touchSnap = getInputState();
assertEqual(touchSnap.left, false, 'resetVirtualControls clears joystick');
assertEqual(touchSnap.jumpHeld, false, 'resetVirtualControls clears jump');
assertEqual(touchSnap.interactHeld, false, 'resetVirtualControls clears interact');

// Animated opening screen (< 4s): "Tawhid's Games" -> "Presents" -> "DEADBOOT" + "Bounce Back" -> Title
stepMs(1250);
assert(
  drawnTexts.includes("TAWHID'S GAMES"),
  `Opening screen phase 1 should draw TAWHID'S GAMES, saw ${JSON.stringify(drawnTexts)}`
);
stepMs(750);
assert(
  drawnTexts.includes('PRESENTS'),
  `Opening screen phase 2 should draw PRESENTS, saw ${JSON.stringify(drawnTexts)}`
);
stepMs(650);
assert(
  drawnTexts.includes('DEADBOOT') && drawnTexts.includes('Bounce Back'),
  `Opening screen phase 3 should draw DEADBOOT and Bounce Back, saw ${JSON.stringify(drawnTexts)}`
);
stepMs(1200);
assert(
  drawnTexts.includes('DEADBOOT') &&
    drawnTexts.includes('Bounce Back') &&
    drawnTexts.includes('GUIDE'),
  `Opening screen should auto-advance to Title screen under 4s with Bounce Back visible, saw ${JSON.stringify(drawnTexts)}`
);
assertEqual(
  loadSaveData().seenCutscenes.includes('INTRO'),
  true,
  'Opening screen marks INTRO seen once shown'
);
assert(
  drawnFonts.some((f) => f.includes('Press Start 2P')),
  `Title logo should use Press Start 2P retro font, saw ${JSON.stringify(drawnFonts)}`
);
assert(
  drawnFonts.some((f) => f.includes('Silkscreen')),
  `Title UI should use Silkscreen retro font, saw ${JSON.stringify(drawnFonts)}`
);
assert(
  drawnRects.some((r) => r.op === 'stroke' && r.x === 1 && r.y === 1 && r.w === 958 && r.h === 538),
  'Title screen should render CRT overlay bezel frame over menu UI'
);
press('KeyC');
stepMs(40);
assert(
  !drawnRects.some((r) => r.op === 'stroke' && r.x === 1 && r.y === 1 && r.w === 958 && r.h === 538),
  'Toggling CRT off with C disables menu CRT overlay bezel'
);
press('KeyC');
stepMs(40);

// Title screen Guide data completeness + interactive modal checks
assertEqual(GUIDE_ENTRIES.length, 10, 'Field guide covers all 10 rooms');
for (let i = 0; i < ROOMS.length; i++) {
  const g = getGuideEntry(i);
  assertEqual(g.id, ROOMS[i].id, `Guide entry ${i + 1} id matches room`);
  assertEqual(g.name, ROOMS[i].name, `Guide entry ${i + 1} name matches room`);
  assert(g.clear.length > 20, `Guide entry ${i + 1} has clear guide`);
  assert(g.actions.length > 20, `Guide entry ${i + 1} has actions guide`);
  assert(g.story.length > 20, `Guide entry ${i + 1} has story guide`);
}
assert(
  drawnTexts.includes('GUIDE'),
  `Title screen should include GUIDE option, saw ${JSON.stringify(drawnTexts)}`
);
press('ArrowDown'); // Move to GUIDE on fresh save ['NEW RUN', 'GUIDE', 'RESET ALL']
stepMs(40);
press('Enter'); // Open FIELD GUIDE
drawnTextBoxes.length = 0;
stepMs(40);
assert(
  drawnTexts.includes('FIELD GUIDE') &&
    drawnTexts.includes('01 // BOOT') &&
    drawnTexts.includes('HOW TO CLEAR') &&
    drawnTexts.includes('WHAT YOU CAN DO') &&
    drawnTexts.includes('STORY'),
  `FIELD GUIDE should render Room 1 sections, saw ${JSON.stringify(drawnTexts)}`
);
for (const box of drawnTextBoxes) {
  assert(
    box.x0 >= 10 && box.x1 <= 310,
    `Guide text box must stay inside modal bounds: ${JSON.stringify(box)}`
  );
}
press('ArrowRight'); // Room 02
stepMs(40);
assert(
  drawnTexts.includes('02 // STATIC FIELD') && drawnTexts.includes('ROOM 2/10'),
  `ArrowRight in Guide should advance to Room 2, saw ${JSON.stringify(drawnTexts)}`
);
press('ArrowLeft');
stepMs(40);
press('ArrowLeft'); // Wrap to Room 10
stepMs(40);
assert(
  drawnTexts.includes('10 // SOURCE') && drawnTexts.includes('ROOM 10/10'),
  `ArrowLeft from Room 1 in Guide should wrap to Room 10, saw ${JSON.stringify(drawnTexts)}`
);
press('ArrowRight'); // Back to Room 01
stepMs(40);
press('Escape'); // Close Guide back to Title
stepMs(40);
assert(
  drawnTexts.includes('DEADBOOT') && !drawnTexts.includes('FIELD GUIDE'),
  'Escape closes FIELD GUIDE back to Title menu'
);
// Touch-button checks on Title + Field Guide
tapLogical(160, 79); // Tap GUIDE button on Title
assert(
  drawnTexts.includes('FIELD GUIDE') && drawnTexts.includes('01 // BOOT'),
  `Tapping GUIDE on Title opens FIELD GUIDE, saw ${JSON.stringify(drawnTexts)}`
);
tapLogical(72, 163); // Tap NEXT > button
assert(
  drawnTexts.includes('02 // STATIC FIELD') && drawnTexts.includes('ROOM 2/10'),
  `Tapping NEXT > in Guide advances to Room 2, saw ${JSON.stringify(drawnTexts)}`
);
tapLogical(35, 163); // Tap < PREV button
assert(
  drawnTexts.includes('01 // BOOT') && drawnTexts.includes('ROOM 1/10'),
  `Tapping < PREV in Guide returns to Room 1, saw ${JSON.stringify(drawnTexts)}`
);
tapLogical(264, 16); // Tap [ESC / ENTER] BACK button
assert(
  drawnTexts.includes('DEADBOOT') && !drawnTexts.includes('FIELD GUIDE'),
  'Tapping [ESC / ENTER] BACK closes FIELD GUIDE back to Title'
);
press('ArrowUp'); // Return cursor to NEW RUN
stepMs(40);

press('Enter'); // NEW RUN on fresh save -> One-time photosensitivity notice
stepMs(60);
assert(
  drawnTexts.includes('PHOTOSENSITIVITY NOTICE') &&
    drawnTexts.includes('[R] REDUCE FLASH & SHAKE: OFF'),
  `First play shows one-time photosensitivity notice, saw ${JSON.stringify(drawnTexts)}`
);
press('KeyR'); // Toggle reduce preset ON
stepMs(40);
assert(
  drawnTexts.includes('[R] REDUCE FLASH & SHAKE: ON') &&
    loadSaveData().settings.shakeLevel === 'off' &&
    loadSaveData().settings.flashReduced === true,
  `Pressing R on notice toggles reduce flash & shake ON, saw ${JSON.stringify(drawnTexts)}`
);
press('KeyR'); // Toggle back OFF so gameplay tests run standard visuals
stepMs(40);
tapLogical(160, 133); // Dismiss notice via touch tap -> enters C0 Playable Prologue
stepMs(60);
assertEqual(
  loadSaveData().settings.photosensitivitySeen,
  true,
  'Dismissing notice persists photosensitivitySeen=true'
);
assert(
  drawnTexts.some((t) => t.includes('02:13') || t.includes('02:14')),
  `Dismissing notice should enter C0 prologue on fresh save, saw ${JSON.stringify(drawnTexts)}`
);
press('Space'); // Space must jump during C0 play, NOT skip/exit C0
stepMs(80);
assert(
  drawnTexts.some((t) => t.includes('02:13') || t.includes('02:14')),
  `Space during C0 play must jump instead of skipping C0, saw ${JSON.stringify(drawnTexts)}`
);
assert(
  !drawnTexts.some((t) => t.includes('01 BOOT')),
  'Space during C0 play must not advance into Room 1'
);
press('Enter'); // Only Enter skips/advances C0 into Room 1
stepMs(2200);
assert(
  drawnTexts.some((t) => t.includes('01 BOOT')),
  `Enter should advance C0 into Room 1, saw ${JSON.stringify(drawnTexts)}`
);
assert(
  !drawnTexts.some((t) => t.includes('BUILD 0.9. PLAYERS: 1.')),
  'Room 1 fresh enter must not draw BUILD 0.9. PLAYERS: 1.'
);
stepMs(1500);
assert(
  drawnTexts.some((t) => t.includes('Arrows and space. Avoid the spikes.')),
  `Fresh save after 2s should render controls tip, saw ${JSON.stringify(drawnTexts)}`
);

// Room 6 top HUD non-overlap check
press('Digit6');
stepMs(50);
drawnTextBoxes.length = 0;
stepMs(16);
const r6HudBoxes = drawnTextBoxes
  .filter((b) => Math.abs(b.y - 7.5) < 0.2)
  .sort((a, b) => a.x0 - b.x0);
assert(
  r6HudBoxes.some((b) => b.str.includes('06 CORRUPTED')),
  `Room 6 HUD should render room label, saw ${JSON.stringify(r6HudBoxes)}`
);
for (let i = 1; i < r6HudBoxes.length; i++) {
  const prev = r6HudBoxes[i - 1];
  const curr = r6HudBoxes[i];
  assert(
    prev.x1 <= curr.x0 + 0.01,
    `Room 6 top HUD overlap between ${JSON.stringify(prev)} and ${JSON.stringify(curr)}`
  );
}

// Room 7: R resets all windows + Pause HELP displays dynamic breakAfter (4th death)
press('Digit7');
stepMs(40);
for (let i = 0; i < 20; i++) {
  stepMs(600);
  if (drawnTexts.some((t) => t.includes('07 THE DESK'))) break;
  press('Enter');
}
assert(drawnTexts.some((t) => t.includes('07 THE DESK')), 'Entered Room 7 after C3');
stepMs(250);
assert(
  drawnRects.some((r) => r.op === 'fill' && r.x === 64 && r.y === 122 && r.w === 66 && r.h === 30),
  'Room 7 draws notes.txt window at initial position'
);
press('KeyU'); // Close notes.txt
stepMs(40);
assert(
  !drawnRects.some((r) => r.op === 'fill' && r.x === 64 && r.y === 122 && r.w === 66 && r.h === 30),
  'Closing notes.txt removes open window box'
);
press('Tab'); // Focus bash (x:146, y:108, w:72, h:34)
stepMs(40);
keyDown('KeyL');
stepMs(160);
keyUp('KeyL');
stepMs(40);
assert(
  !drawnRects.some((r) => r.op === 'fill' && r.x === 146 && r.y === 108 && r.w === 72 && r.h === 34),
  'Moving bash window shifts it away from initial (146,108)'
);
press('KeyR'); // Quick Restart must reset all windows
stepMs(250);
assert(
  drawnRects.some((r) => r.op === 'fill' && r.x === 64 && r.y === 122 && r.w === 66 && r.h === 30) &&
    drawnRects.some((r) => r.op === 'fill' && r.x === 146 && r.y === 108 && r.w === 72 && r.h === 34),
  'KeyR must reset all Room 7 windows to initial open positions'
);
press('Escape'); // Open Pause menu in Room 7 (breakAfter: 4)
stepMs(40);
for (let i = 0; i < 5; i++) {
  press('ArrowDown');
  stepMs(40);
} // Select HELP
press('Enter');
stepMs(40);
assert(
  drawnTexts.some((t) => t.includes('4th death breaks room.')),
  `Pause HELP should use room breakAfter (4th), saw ${JSON.stringify(drawnTexts)}`
);
tapLogical(256, 28); // Tap [ESC] BACK in HELP
assert(
  drawnTexts.includes('PAUSED'),
  `Tapping [ESC] BACK in HELP returns to PAUSED, saw ${JSON.stringify(drawnTexts)}`
);
tapLogical(160, 89); // Tap CUTSCENES row in PAUSED -> verify INTRO replayable & skippable at any moment
assert(
  drawnTexts.includes('CUTSCENES') && drawnTexts.some((t) => t.includes('INTRO  DEADBOOT OPENING')),
  `CUTSCENES submenu shows unlocked INTRO, saw ${JSON.stringify(drawnTexts)}`
);
tapLogical(160, 47); // Tap INTRO row to replay opening
assert(
  drawnTexts.includes("TAWHID'S GAMES") || drawnTexts.includes('[ENTER / TAP] SKIP'),
  `Tapping INTRO replays opening, saw ${JSON.stringify(drawnTexts)}`
);
tapLogical(160, 90); // Tap immediately at ~40ms (< 0.15s) to confirm skippable at ANY moment
assert(
  drawnTexts.includes('CUTSCENES'),
  `Tapping during intro skips at any moment back to CUTSCENES, saw ${JSON.stringify(drawnTexts)}`
);
tapLogical(236, 28); // Tap [ESC] BACK in CUTSCENES -> back to PAUSED
assert(drawnTexts.includes('PAUSED'), `Back from CUTSCENES returns to PAUSED, saw ${JSON.stringify(drawnTexts)}`);

tapLogical(160, 111); // Tap OPTIONS row
assert(
  drawnTexts.includes('OPTIONS') && drawnTexts.includes('[ESC] BACK'),
  `Tapping OPTIONS opens Options submenu, saw ${JSON.stringify(drawnTexts)}`
);
tapLogical(160, 82); // Tap SHAKE: FULL -> LOW
assert(
  drawnTexts.includes('  SHAKE: LOW') || drawnTexts.includes('> SHAKE: LOW'),
  `Tapping SHAKE cycles FULL -> LOW, saw ${JSON.stringify(drawnTexts)}`
);
assertEqual(loadSaveData().settings.shakeLevel, 'low', 'SHAKE: LOW persisted to settings');
tapLogical(160, 82); // LOW -> OFF
assertEqual(loadSaveData().settings.shakeLevel, 'off', 'SHAKE: OFF persisted to settings');
tapLogical(160, 82); // OFF -> FULL
assertEqual(loadSaveData().settings.shakeLevel, 'full', 'SHAKE: FULL persisted to settings');

tapLogical(160, 98); // Tap FLASH REDUCED: OFF -> ON
assert(
  drawnTexts.includes('  FLASH REDUCED: ON') || drawnTexts.includes('> FLASH REDUCED: ON'),
  `Tapping FLASH REDUCED toggles ON, saw ${JSON.stringify(drawnTexts)}`
);
assertEqual(loadSaveData().settings.flashReduced, true, 'FLASH REDUCED persisted to settings');
tapLogical(160, 98); // ON -> OFF

tapLogical(160, 130); // Tap TOUCH CONTROLS: AUTO -> ON
assert(
  drawnTexts.includes('  TOUCH CONTROLS: ON') || drawnTexts.includes('> TOUCH CONTROLS: ON'),
  `Tapping TOUCH CONTROLS toggles to ON, saw ${JSON.stringify(drawnTexts)}`
);
tapLogical(160, 130); // ON -> OFF
tapLogical(160, 130); // OFF -> AUTO
tapLogical(234, 26); // Tap [ESC] BACK in OPTIONS
assert(
  drawnTexts.includes('PAUSED'),
  `Tapping [ESC] BACK in OPTIONS returns to PAUSED, saw ${JSON.stringify(drawnTexts)}`
);
tapLogical(209, 25); // Tap [ESC] PLAY in PAUSED
assert(
  !drawnTexts.includes('PAUSED'),
  `Tapping [ESC] PLAY resumes gameplay, saw ${JSON.stringify(drawnTexts)}`
);

// Room 8 [ghost visible] integration check via Digit8
press('Digit8');
let sawRoom8GhostLine = false;
for (let i = 0; i < 30; i++) {
  stepMs(200);
  if (drawnTexts.some((t) => t.includes("It's a recording. Don't wave at it."))) {
    sawRoom8GhostLine = true;
    break;
  }
}
assert(sawRoom8GhostLine, 'Room 8 should emit ghost visible line');

// Case B: Switch to Room 10 via Digit0 and verify DELETE / KEEP RUNNING / EMPTY DRAFT
press('Digit0');
stepMs(120);
assert(drawnTexts.includes('DELETE'), 'Room 10 renders DELETE prompt');
assert(drawnTexts.includes('KEEP RUNNING'), 'Room 10 renders KEEP RUNNING prompt');
assert(drawnTexts.includes('EMPTY DRAFT'), 'Room 10 renders EMPTY DRAFT when unsent.txt is missing');

// Case C: Returning save simulation -> returning line in Room 1
store.set('deadboot.lifetimeBounces', '12');
const returningEnter = getRoomEnterDialogue(1, {totalBounces: 0, lifetimeBounces: 12}, ROOM_01);
assertEqual(returningEnter[0].text, 'Same spikes as last time.', 'Returning save NEW RUN gets returning line');

// Case D: lifetime 120 -> NEW RUN -> enter Room 1 => no milestone line; RESET ALL clears milestones
{
  initRoomBounce(ROOM_02);
  while (getLifetimeBounces() < 120) {
    registerBounceDeath();
  }
  getMilestoneDialogue(getLifetimeBounces(), {}); // trigger 10,25,50,100
  assertEqual(loadSaveData().milestones.join(','), '10,25,50,100', 'All milestones recorded before NEW RUN');

  // Trigger E1 in Room 10 to return to Title without wiping milestones
  press('Digit0');
  stepMs(250);
  keyDown('ArrowLeft');
  stepMs(760);
  keyUp('ArrowLeft');
  keyDown('KeyE');
  stepMs(2150);
  keyUp('KeyE');
  keyDown('ArrowLeft');
  stepMs(600);
  keyUp('ArrowLeft');
  // While E1 cutscene is still playing, THANK YOU FOR PLAYING must NEVER interrupt or appear
  for (let i = 0; i < 6; i++) {
    stepMs(200);
    assert(
      !drawnTexts.includes('THANK YOU FOR PLAYING'),
      `THANK YOU screen must never interrupt E1 cutscene before ending cards finish, saw ${JSON.stringify(drawnTexts)}`
    );
  }
  assertEqual(document.title, 'DEADBOOT - E1', 'E1 cutscene stays active until finished/advanced');
  press('Enter'); // advance/finish E1 cutscene -> ending scene ("THANK YOU FOR PLAYING")
  stepMs(120);
  assert(
    drawnTexts.includes('THANK YOU FOR PLAYING'),
    `Ending scene should draw THANK YOU FOR PLAYING after E1 finishes, saw ${JSON.stringify(drawnTexts)}`
  );
  // Also confirm CutscenePlayer E2 & E3 timelines never emit THANK YOU FOR PLAYING
  for (const endId of ['E2', 'E3']) {
    const endCp = new CutscenePlayer();
    let endDone = false;
    endCp.start(endId, {filesFound: 9, lifetimeDeaths: 12, room3Deaths: 5}, () => {
      endDone = true;
    });
    assertEqual(endDone, false, `${endId} starts active without firing callback early`);
    const hasThankYouStep = endCp.steps.some((s) => String(s.text || '').includes('THANK YOU FOR PLAYING'));
    assertEqual(hasThankYouStep, false, `${endId} ending cards never contain THANK YOU FOR PLAYING`);
    while (endCp.active) {
      if (endCp.waitingForAdvance) endCp.skipOrAdvance();
      endCp.update(0.25);
    }
    assertEqual(endDone, true, `${endId} invokes THANK YOU ending callback only after cards finish`);
  }
  press('Enter'); // ending -> endscreen
  stepMs(100);
  assert(
    drawnTexts.includes('THANK YOU FOR PLAYING'),
    `Endscreen should also display THANK YOU FOR PLAYING, saw ${JSON.stringify(drawnTexts)}`
  );
  press('Enter'); // endscreen -> title
  stepMs(100);

  // Post-DELETE Title must omit CONTINUE, wipe file list, and place NEW RUN at index 0
  assert(
    !drawnTexts.includes('CONTINUE') && drawnTexts.includes('SLOT 2 // DELETED'),
    `Post-DELETE Title must omit CONTINUE and show deleted Slot 2, saw ${JSON.stringify(drawnTexts)}`
  );
  assertEqual(
    getFileManagerEntries({excludeClockSecret: true}).length,
    0,
    'Post-DELETE file list must be empty'
  );
  press('Enter'); // NEW RUN is index 0 after DELETE (notice already seen -> no notice)
  stepMs(100);
  assert(
    !drawnTexts.includes('PHOTOSENSITIVITY NOTICE'),
    'One-time photosensitivity notice must NOT show on second play'
  );
  if (drawnTexts.some((t) => t.includes('02:13') || t.includes('02:14'))) {
    press('Enter'); // exit C0 if shown
  }
  const milestoneHits = [];
  for (let i = 0; i < 20; i++) {
    stepMs(200);
    for (const t of drawnTexts) {
      if (
        t.includes('RESPAWN() COUNT: 10') ||
        t.includes('RESPAWN() COUNT: 50') ||
        t.includes('Twenty-five.') ||
        t.includes('A hundred.')
      ) {
        milestoneHits.push(t);
      }
    }
  }
  assertEqual(
    milestoneHits.length,
    0,
    `lifetime 120 + NEW RUN -> enter Room 1 must emit NO milestone line, saw ${JSON.stringify(milestoneHits)}`
  );
  assertEqual(loadSaveData().milestones.join(','), '10,25,50,100', 'NEW RUN preserves triggered milestones');
}

// Case E: "What you leave behind stays. Use it." plays ONCE on first death in any room (and not again after R or another room)
{
  const collectDrawnOver = (ms) => {
    const seen = [];
    const steps = Math.ceil(ms / 150);
    for (let i = 0; i < steps; i++) {
      stepMs(150);
      seen.push(...drawnTexts);
    }
    return seen;
  };
  // Reset all via Pause -> RESET SAVE
  press('Escape');
  stepMs(40);
  press('ArrowUp');
  stepMs(40);
  press('Enter');
  stepMs(60);
  // Start NEW RUN -> pass C0
  press('Enter');
  stepMs(100);
  press('Enter');
  stepMs(250);

  // Die first in Room 3 (floor spikes at cols 7..17)
  press('Digit3');
  stepMs(250);
  keyDown('ArrowRight');
  const r3Texts = collectDrawnOver(1800);
  keyUp('ArrowRight');
  r3Texts.push(...collectDrawnOver(3500));
  assert(
    r3Texts.some((t) => t.includes('What you leave behind stays. Use it.')),
    `First death in Room 3 should play hint once, saw ${JSON.stringify(r3Texts)}`
  );
  collectDrawnOver(3200); // wait for Room 3 typewriter toast to auto-dismiss

  // Switch to Room 1 and jump once onto step (cols 6..7) then walk off onto spikes (cols 8..9) -> must NOT replay "What you leave behind stays. Use it."
  press('Digit1');
  stepMs(250);
  keyDown('ArrowRight');
  const r1Texts = [];
  r1Texts.push(...collectDrawnOver(200));
  keyDown('Space');
  r1Texts.push(...collectDrawnOver(250));
  keyUp('Space');
  r1Texts.push(...collectDrawnOver(1600));
  keyUp('ArrowRight');
  r1Texts.push(...collectDrawnOver(8000));
  assert(
    r1Texts.some((t) => t.includes('RESPAWN() CALLED. COUNT: 1.')),
    `Room 1 death 1 should still emit RESPAWN() CALLED. COUNT: 1., saw ${JSON.stringify(r1Texts)}`
  );
  assert(
    !r1Texts.some((t) => t.includes('What you leave behind stays. Use it.')),
    `Hint must not play a second time on Room 1 death after already playing in Room 3`
  );
}

// Case F: Death-built motif soundtrack (growth on death, E3 consonance resolution, E1 1-by-1 dropout)
{
  press('Escape');
  stepMs(40);
  press('ArrowUp'); // RESET SAVE
  stepMs(40);
  press('Enter');
  stepMs(60);

  setMusicEndingMode('normal');
  assertEqual(getDeathMotif().length, 0, 'Fresh reset starts with empty death motif');
  assertEqual(getMotifActiveCount(), 0, 'Fresh motif active count is 0');

  press('Enter'); // NEW RUN
  stepMs(100);
  press('Enter'); // Skip C0
  stepMs(250);

  // Register 4 deaths in bounce engine and verify motif grows + schedules notes
  initRoomBounce(ROOM_09);
  for (let i = 1; i <= 4; i++) {
    registerBounceDeath();
    assertEqual(getDeathMotif().length, i, `Motif grows to ${i} note(s) on death ${i}`);
  }
  assertEqual(getMotifActiveCount(), 4, 'Motif active count tracks 4 deaths');
  assert(
    getStepMotifNote(0) !== null && getStepMotifNote(0).resolved === false,
    'Active motif schedules unresolved note at slot 0'
  );

  // E3 resolution: every active motif note snaps cleanly onto resolved tonic/triad consonance
  setMusicEndingMode('e3_resolve');
  assertEqual(getMusicEndingMode(), 'e3_resolve', 'Music switches to e3_resolve mode');
  const resolvedNote = getStepMotifNote(0);
  assert(
    resolvedNote !== null && resolvedNote.resolved === true,
    'E3 mode resolves motif notes cleanly'
  );

  // E1 dropout: drops 1 motif note per quarter step down to 0, then drops base layers
  setMusicEndingMode('e1_drop');
  assertEqual(getMotifActiveCount(), 4, 'E1 dropout initially keeps all 4 motif notes');
  for (let drop = 3; drop >= 0; drop--) {
    stepE1DropoutUnit();
    assertEqual(getMotifActiveCount(), drop, `E1 dropout step leaves ${drop} motif notes`);
  }
  for (let b = 0; b < 4; b++) {
    stepE1DropoutUnit();
  }
  setMusicEndingMode('normal');
}

// Case G: Ending-reactive Title Screen (KEEP RUNNING state & SEND reply)
{
  // Reset back to Title cleanly
  press('Escape');
  stepMs(40);
  press('ArrowUp');
  stepMs(40);
  press('Enter');
  stepMs(60);

  // Trigger KEEP RUNNING (E2) from Room 10 right exit (jump cleanly over col 12 spike)
  press('Enter'); // NEW RUN
  stepMs(100);
  press('Enter'); // pass C0
  stepMs(350);
  setClockProviderForTest(() => ({hours: 2, minutes: 58, seconds: 50}));
  press('Digit0');
  stepMs(350); // wait for reform
  keyDown('ArrowRight');
  stepMs(180);
  keyDown('Space');
  stepMs(360);
  keyUp('Space');
  stepMs(900);
  keyUp('ArrowRight');
  assertEqual(document.title, 'DEADBOOT - E2', 'Room 10 right exit triggers E2');
  while (document.title === 'DEADBOOT - E2') {
    press('Enter');
    stepMs(120);
  }
  press('Enter'); // ending -> endscreen
  stepMs(100);
  assertEqual(loadSaveData().endingState.lastEnding, 'keep_bouncing', 'E2 saves keep_bouncing endingState');
  press('Enter'); // endscreen -> NG+ play
  stepMs(350);
  assertEqual(document.title, 'DEADBOOT - 01 BOOT', 'E2 endscreen launches NG+ 01 BOOT');

  // Collect readme & unsent, then switch cleanly to Room 10
  collectFileId('readme');
  collectFileId('unsent');
  press('Digit0');
  stepMs(350);

  // Step 1: Death 1 on LEFT floor spike [2, 10] -> places ghost 1; set half_gravity deterministically for climb
  keyDown('ArrowLeft');
  stepMs(1050);
  keyUp('ArrowLeft');
  stepMs(950);
  setActiveSimulationTraits(['half_gravity'], {exitOpen: true});

  // Step 2: climb row 10 -> row 8 -> row 6 -> row 3 (sendDoor) under half_gravity
  const runInputFrames = (n, inp = {}) => {
    if (inp.left) keyDown('ArrowLeft'); else keyUp('ArrowLeft');
    if (inp.right) keyDown('ArrowRight'); else keyUp('ArrowRight');
    if (inp.jump) keyDown('Space'); else keyUp('Space');
    if (inp.dash) keyDown('ShiftLeft'); else keyUp('ShiftLeft');
    for (let i = 0; i < n && document.title !== 'DEADBOOT - E3'; i++) {
      now += 1000 / 60;
      drawnTexts.length = 0;
      drawnRects.length = 0;
      drawnFonts.length = 0;
      rafCb(now);
    }
  };
  // Jump 1: spawn -> row 8 (227, 114)
  runInputFrames(12, {right: true});
  runInputFrames(25, {right: true, jump: true});
  runInputFrames(28, {});
  // Jump 2: row 8 -> row 6 (258.8, 82)
  runInputFrames(11, {jump: true});
  runInputFrames(14, {right: true, jump: true});
  runInputFrames(24, {});
  // Jump 3: coyote walk past row 3 overhang (x=243) -> up clear -> right into sendDoor
  runInputFrames(9, {left: true});
  runInputFrames(11, {left: true, jump: true});
  runInputFrames(14, {jump: true});
  runInputFrames(36, {right: true, jump: true});
  keyUp('ArrowLeft');
  keyUp('ArrowRight');
  keyUp('Space');
  keyUp('ShiftLeft');
  assertEqual(document.title, 'DEADBOOT - E3', 'Room 10 SEND door with unsent.txt triggers E3');
  while (document.title === 'DEADBOOT - E3') {
    press('Enter');
    stepMs(120);
  }
  assert(
    drawnTexts.includes('MESSAGE SENT'),
    `E3 ending card displays MESSAGE SENT, saw ${JSON.stringify(drawnTexts)}`
  );
  press('Enter'); // ending -> endscreen
  stepMs(100);
  press('Enter'); // endscreen -> Title!
  stepMs(100);
  assert(
    drawnTexts.some((t) => t.startsWith('DAE: ')) &&
      drawnTexts.includes('SENT') &&
      !drawnTexts.includes('RECEIVE'),
    `Post-SEND Title displays Dae reply and SENT badge without RECEIVE clutter, saw ${JSON.stringify(drawnTexts)}`
  );
}

// Case I: Real-clock 02:13 / 02:14 secret (Wren cursor + ephemeral wren_0214.tmp file + line + vanishing at 02:15)
{
  setClockProviderForTest(() => ({hours: 2, minutes: 13, seconds: 25}));
  press('Enter'); // Start CONTINUE / play from Title
  stepMs(450);
  if (drawnTexts.some((t) => t.includes('LOADING DAE_BEST'))) {
    press('Enter');
    stepMs(300);
  }
  const secretTexts = [];
  for (let i = 0; i < 6; i++) {
    stepMs(250);
    secretTexts.push(...drawnTexts);
  }
  assert(
    secretTexts.some((t) => t.includes('WREN 02:13')) &&
      secretTexts.some((t) => t.toUpperCase().includes('02:13. SAME MINUTE. STAY STILL.')),
    `At 02:13 in play mode, Wren cursor and secret line appear, saw ${JSON.stringify(secretTexts)}`
  );
  assert(
    getFileManagerEntries().some((e) => e.id === 'wren_0214'),
    'At 02:13, ephemeral file wren_0214.tmp appears in Pause -> FILES'
  );

  // Advance clock to 02:15 -> ephemeral file & cursor vanish immediately
  setClockProviderForTest(() => ({hours: 2, minutes: 15, seconds: 1}));
  stepMs(200);
  assert(
    !drawnTexts.some((t) => t.startsWith('WREN 02:')),
    `At 02:15, Wren cursor disappears, saw ${JSON.stringify(drawnTexts)}`
  );
  assert(
    !getFileManagerEntries().some((e) => e.id === 'wren_0214'),
    'At 02:15, wren_0214.tmp vanishes from Pause -> FILES'
  );
  setClockProviderForTest(null);
}

console.log(`ALL STORY TESTS PASSED (${STORY_CASES.length} cases + files/cutscenes/ghosts/copy-lint)`);
