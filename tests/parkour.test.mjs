// @ts-nocheck
import {
  getBounceMeter,
  getLifetimeBounces,
  getParkourDeaths,
  getTotalBounces,
  initRoomBounce,
  onRoomClear,
  registerBounceDeath,
  resetBounceState,
  resetParkourDeaths,
} from '../src/bounce.js';
import {
  BUILDER_TOOLS,
  createBlankGrid,
  createBlankStage,
  createDefaultCustomStages,
  generateEndlessParkourStage,
  getStageTile,
  normalizeParkourGrid,
  paintGridTile,
  toPlayableParkourRoom,
  validateParkourGrid,
} from '../src/parkour.js';
import {
  loadParkourSave,
  resetAllSaveData,
  resetRunSaveData,
  saveParkourData,
} from '../src/save.js';
import {loadRoom} from '../src/world.js';

function assert(cond, msg) {
  if (!cond) {
    throw new Error(msg);
  }
}

function assertEqual(actual, expected, msg) {
  if (actual !== expected) {
    throw new Error(`${msg}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

// LocalStorage stub for Node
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
  location: {hash: ''},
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

// --- 1. Parkour Grid, Painting & Validation Unit Tests ---
{
  const blank = createBlankGrid();
  assertEqual(blank.length, 12, 'Blank grid has 12 rows');
  assertEqual(blank[0].length, 20, 'Blank grid has 20 cols');
  assertEqual(getStageTile(blank, 0, 0), '#', 'Outer border top-left is #');
  assertEqual(getStageTile(blank, 2, 10), 'P', 'Blank grid places spawn P');
  assertEqual(getStageTile(blank, 17, 10), 'E', 'Blank grid places exit E');

  // Outer border cannot be overwritten
  const borderAttempt = paintGridTile(blank, 0, 5, '.');
  assertEqual(borderAttempt.changed, false, 'Outer border is protected from painting');

  // Cannot erase P or E directly with other tiles
  const eraseSpawn = paintGridTile(blank, 2, 10, '.');
  assertEqual(eraseSpawn.changed, false, 'Cannot erase spawn directly');

  // Moving Spawn (P) removes old P and places single unique P
  const movedSpawn = paintGridTile(blank, 4, 8, 'P');
  assertEqual(movedSpawn.changed, true, 'Moving spawn succeeds');
  assertEqual(getStageTile(movedSpawn.grid, 2, 10), '.', 'Old spawn cleared');
  assertEqual(getStageTile(movedSpawn.grid, 4, 8), 'P', 'New spawn set');

  // Moving Exit (E) onto Spawn is blocked
  const exitOnSpawn = paintGridTile(movedSpawn.grid, 4, 8, 'E');
  assertEqual(exitOnSpawn.changed, false, 'Cannot overwrite spawn with exit');

  // Painting blocks, pads, spikes, sweepers, flickers
  let custom = paintGridTile(blank, 6, 9, '#').grid;
  custom = paintGridTile(custom, 7, 10, 'B').grid;
  custom = paintGridTile(custom, 8, 8, 'F').grid;
  custom = paintGridTile(custom, 10, 5, 'S').grid;
  assertEqual(getStageTile(custom, 6, 9), '#', 'Wall tile painted');
  assertEqual(getStageTile(custom, 7, 10), 'B', 'Jump pad painted');
  assertEqual(getStageTile(custom, 8, 8), 'F', 'Flicker tile painted');
  assertEqual(getStageTile(custom, 10, 5), 'S', 'Sweeper tile painted');

  // Normalization restores missing spawn/exit
  const brokenRaw = Array.from({length: 12}, () => '....................');
  const repaired = normalizeParkourGrid(brokenRaw);
  assertEqual(getStageTile(repaired, 0, 0), '#', 'Normalized restores border');
  assert(
    repaired.join('').includes('P') && repaired.join('').includes('E'),
    'Normalized restores P and E'
  );

  // Reachability validation: defaults valid, sealed box invalid
  const defaults = createDefaultCustomStages();
  for (const st of defaults) {
    const check = validateParkourGrid(st.grid);
    assert(check.valid, `Default stage ${st.name} must pass validation`);
  }

  let sealed = createBlankGrid();
  for (let r = 1; r <= 10; r++) {
    sealed = paintGridTile(sealed, 10, r, '#').grid;
  }
  const sealedCheck = validateParkourGrid(sealed);
  assertEqual(sealedCheck.valid, false, 'Walled-off stage fails validation');
  assertEqual(sealedCheck.reason, 'NO BASIC PATH TO EXIT', 'BFS validation labels result as basic reachability');

  assertEqual(BUILDER_TOOLS.length, 10, 'Builder exposes 10 distinct tile tools');
}

// --- 2. Procedural Endless Parkour Generator Tests ---
{
  const seeds = [0x5f3759df, 0x12345678, 0xdeadbeef];
  for (const seed of seeds) {
    for (let stageNum = 1; stageNum <= 25; stageNum++) {
      const stage = generateEndlessParkourStage(stageNum, seed);
      const check = validateParkourGrid(stage.grid);
      assert(check.valid, `Generated stage ${stageNum} seed=${seed} must be reachable`);
      const room = toPlayableParkourRoom(stage, {stageNumber: stageNum, mode: 'endless'});
      assertEqual(room.isParkour, true, 'Room flagged as parkour');
      assertEqual(room.disableBreak, true, 'Parkour room disables story break');
      const world = loadRoom(room, false);
      assert(world.spawn && world.exit, `Generated stage ${stageNum} loads spawn & exit`);
    }
  }
}

// --- 3. Save & Bounce Isolation Tests ---
{
  store.clear();
  resetBounceState();
  const initialSave = loadParkourSave(createDefaultCustomStages);
  assertEqual(initialSave.stages.length, 2, 'Initial parkour save seeds 2 custom stages');

  const extra = createBlankStage(2);
  extra.name = 'ISOLATION TEST';
  initialSave.stages.push(extra);
  initialSave.bestStreak = 7;
  initialSave.poolMode = 'custom';
  saveParkourData(initialSave);

  // Resetting Story Run/All saves must NOT erase custom parkour levels
  resetRunSaveData();
  resetAllSaveData();
  const reloaded = loadParkourSave(createDefaultCustomStages);
  assertEqual(reloaded.stages.length, 3, 'Story save reset preserves custom parkour stages');
  assertEqual(reloaded.bestStreak, 7, 'Story save reset preserves endless bestStreak');

  // Parkour deaths/clears do not pollute Story totalBounces or lifetimeBounces
  resetBounceState();
  resetParkourDeaths();
  const room = toPlayableParkourRoom(extra, {stageNumber: 1, mode: 'endless'});
  initRoomBounce(room);
  const d1 = registerBounceDeath();
  const d2 = registerBounceDeath();
  const d3 = registerBounceDeath();
  const d4 = registerBounceDeath();
  assertEqual(d4.breakRoom, false, 'Parkour rooms never trigger story room-break');
  assertEqual(getParkourDeaths(), 4, 'Parkour deaths tracked separately');
  assertEqual(getTotalBounces(), 0, 'Story run deaths unaffected by parkour');
  assertEqual(getLifetimeBounces(), 0, 'Story lifetime deaths unaffected by parkour');
  assert(getBounceMeter() > 0, 'Chaos/instability meter still reacts in parkour');
  const clearInfo = onRoomClear();
  assertEqual(clearInfo.deaths, 4, 'Clear summary reports parkour stage clear');
}

// --- 4. Headless main.js Builder + Endless Parkour Flow ---
{
  store.clear();
  resetBounceState();
  resetParkourDeaths();

  // Seed story localStorage keys so we can prove Builder + TEST + PLAY never touch Story saves
  const STORY_KEYS = [
    'deadboot.totalBounces',
    'deadboot.lifetimeBounces',
    'deadboot.milestones',
    'deadboot.progress',
    'deadboot.endings',
    'deadboot.parMarks',
    'deadboot.seenCutscenes',
    'deadboot.storyFlags',
    'deadboot.sendMeta',
    'deadboot.runStats',
    'deadboot.leaveMeta',
    'deadboot.files',
  ];
  store.set('deadboot.totalBounces', '4');
  store.set('deadboot.lifetimeBounces', '19');
  store.set('deadboot.milestones', '[10]');
  store.set('deadboot.progress', '{"roomIndex":3,"ngPlus":false}');
  store.set('deadboot.endings', '["let_go"]');
  store.set('deadboot.parMarks', '{"1":1}');
  store.set('deadboot.seenCutscenes', '["INTRO","C0","C1"]');
  store.set('deadboot.storyFlags', '{"prologuePlayed":true,"firstDeathHintSeen":true,"roomBreakHintSeen":true,"operatorSilent":false}');
  store.set('deadboot.sendMeta', '{"sent":false,"sentDay":null}');
  store.set('deadboot.runStats', '{"deleteQueuePct":30,"room3Deaths":5,"clearedRoomIds":[1,2,3]}');
  store.set('deadboot.leaveMeta', '{"closedQueuePct":0,"pausedNoticeShown":false}');
  store.set('deadboot.files', '["readme","todo"]');
  const storyBefore = Object.fromEntries(STORY_KEYS.map((k) => [k, store.get(k) ?? null]));

  // Prepare deterministic flat walkable custom stage in slot 1 so we can play & clear it cleanly
  const flatGrid = normalizeParkourGrid([
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#.P..............E.#',
    '####################',
  ]);
  saveParkourData({
    stages: [
      {
        id: 'flat_test_1',
        name: 'SPRINT ONE',
        grid: flatGrid,
        mod: 'none',
        chaser: 'off',
        ghostMode: 'solid',
        tested: false,
      },
    ],
    activeStageIndex: 0,
    poolMode: 'custom',
    bestStreak: 0,
    totalClears: 0,
  });

  const drawnTexts = [];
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
      fillRect() {},
      strokeRect() {},
      stroke() {},
      fill() {},
      drawImage() {},
      createRadialGradient: () => ({addColorStop() {}}),
      fillText(str) {
        drawnTexts.push(String(str));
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
      parentElement: {clientWidth: 960, clientHeight: 540},
      getContext: () => ctx,
      getBoundingClientRect() {
        return {left: 0, top: 0, width: this.width, height: this.height};
      },
      addEventListener: () => {},
      toDataURL: () => 'data:image/png;base64,',
    };
  }

  const displayCanvas = makeCanvas(960, 540);
  let rafCb = null;
  let fakeNow = 0;
  globalThis.performance = {now: () => fakeNow};
  globalThis.requestAnimationFrame = (cb) => {
    rafCb = cb;
    return 1;
  };
  globalThis.document = {
    title: 'DEADBOOT',
    head: {appendChild() {}},
    hidden: false,
    documentElement: {style: {setProperty: () => {}}},
    body: {classList: {toggle: () => {}}},
    getElementById: () => displayCanvas,
    createElement: () => makeCanvas(320, 180),
    addEventListener: (type, fn) => {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    querySelector: () => null,
  };

  await import('../src/main.js');
  const {
    consumeBuilderAction,
    consumeInteractPressed,
    getInputState,
  } = await import('../src/input.js');
  assert(typeof rafCb === 'function', 'main.js registered rAF');

  function stepMs(ms) {
    const frames = Math.ceil(ms / (1000 / 60));
    for (let i = 0; i < frames; i++) {
      drawnTexts.length = 0;
      fakeNow += 1000 / 60;
      rafCb(fakeNow);
    }
  }
  function keyDown(code) {
    for (const fn of listeners.get('keydown') || []) {
      fn({code, repeat: false, preventDefault() {}});
    }
  }
  function keyUp(code) {
    for (const fn of listeners.get('keyup') || []) {
      fn({code});
    }
  }
  function press(code) {
    keyDown(code);
    keyUp(code);
    stepMs(60);
  }
  function pointerClick(lx, ly) {
    const scaleX = displayCanvas.width / 320;
    const scaleY = displayCanvas.height / 180;
    const ev = {
      clientX: lx * scaleX,
      clientY: ly * scaleY,
      pointerType: 'mouse',
    };
    for (const fn of listeners.get('pointerdown') || []) {
      fn(ev);
    }
    stepMs(35);
    for (const fn of listeners.get('pointerup') || []) {
      fn(ev);
    }
    stepMs(40);
  }

  // INTRO is in seenCutscenes above -> starts directly on Title
  stepMs(80);
  // Select CUSTOM LEVEL BUILDER (4th item on save with progress: CONTINUE, NEW RUN, GUIDE, CUSTOM LEVEL BUILDER, RESET ALL)
  press('ArrowDown');
  press('ArrowDown');
  press('ArrowDown');
  press('Enter');

  assertEqual(document.title, 'DEADBOOT - CUSTOM LEVEL BUILDER', 'Builder opened from Title menu');
  assert(
    drawnTexts.some((t) => t.includes('SPRINT ONE')) &&
      drawnTexts.some((t) => t.includes('PLAY ∞')) &&
      drawnTexts.some((t) => t === 'BASIC PATH'),
    `Builder HUD rendered expected slot, buttons & BASIC PATH label, got ${JSON.stringify(drawnTexts.slice(0, 15))}`
  );

  // Hotkey isolation in builder: KeyE / KeyX must NOT arm gameplay interactPressed or dashBuffer
  keyDown('KeyE');
  keyDown('KeyX');
  assertEqual(consumeInteractPressed(), false, 'Builder KeyE must not trigger gameplay interactPressed');
  assertEqual(getInputState().dashBuffered, false, 'Builder KeyX must not trigger gameplay dashBuffered');
  keyUp('KeyE');
  keyUp('KeyX');
  stepMs(40);

  // Paint a solid block at (col 8, row 9) via pointer click on preview viewport
  pointerClick(75 + 8 * 12 + 6, 21 + (9 * 16 - 6) * 0.75 + 6);
  const afterPaint = loadParkourSave(createDefaultCustomStages);
  assertEqual(
    getStageTile(afterPaint.stages[0].grid, 8, 9),
    '#',
    'Clicking preview viewport paints selected tile in active stage'
  );
  // Click same tile again to toggle-erase it so sprint path stays flat
  pointerClick(75 + 8 * 12 + 6, 21 + (9 * 16 - 6) * 0.75 + 6);
  const afterErase = loadParkourSave(createDefaultCustomStages);
  assertEqual(
    getStageTile(afterErase.stages[0].grid, 8, 9),
    '.',
    'Clicking painted tile with same tool toggles erase cleanly'
  );

  // Launch TEST via keyboard shortcut T -> one-time photosensitivity notice -> Enter dismisses -> TEST play
  press('KeyT');
  assert(
    drawnTexts.includes('PHOTOSENSITIVITY NOTICE'),
    `First launch of TEST should show photosensitivity notice, saw ${JSON.stringify(drawnTexts)}`
  );
  press('Enter');
  stepMs(100);
  assertEqual(document.title, 'DEADBOOT - TEST: SPRINT ONE', 'TEST mode launched cleanly after notice');
  assert(drawnTexts.some((t) => t.includes('[EDIT]')), 'TEST HUD renders [EDIT] button');

  // Hotkey isolation in gameplay: editor hotkeys must never emit builderAction or hijack play
  for (const edKey of ['KeyT', 'KeyP', 'KeyG', 'KeyQ', 'BracketLeft', 'BracketRight']) {
    keyDown(edKey);
    assertEqual(consumeBuilderAction(), null, `Gameplay ${edKey} must not emit builderAction`);
    keyUp(edKey);
    assertEqual(document.title, 'DEADBOOT - TEST: SPRINT ONE', `Gameplay ${edKey} must stay in play`);
  }

  pointerClick(240, 5);
  stepMs(60);
  assertEqual(document.title, 'DEADBOOT - CUSTOM LEVEL BUILDER', 'Clicking [EDIT] returns to builder');

  // Launch PLAY ∞ endless run -> notice already seen, enters ENDLESS #1 immediately
  press('KeyP');
  stepMs(250);
  assertEqual(document.title, 'DEADBOOT - ENDLESS #1', 'Endless Parkour Stage #1 started without re-showing notice');

  keyDown('ArrowRight');
  let reachedStage2 = false;
  for (let i = 0; i < 65; i++) {
    stepMs(100);
    if (document.title === 'DEADBOOT - ENDLESS #2') {
      reachedStage2 = true;
      break;
    }
  }
  keyUp('ArrowRight');

  assert(reachedStage2, `Running across stage 1 should clear and advance to ENDLESS #2 (title=${document.title})`);
  const afterRun = loadParkourSave(createDefaultCustomStages);
  assertEqual(afterRun.bestStreak, 1, 'Endless clear increments and persists bestStreak');
  assertEqual(afterRun.totalClears, 1, 'Endless clear increments totalClears');
  assertEqual(getTotalBounces(), 4, 'Story run deaths untouched after custom/endless parkour');

  const storyAfter = Object.fromEntries(STORY_KEYS.map((k) => [k, store.get(k) ?? null]));
  assertEqual(
    JSON.stringify(storyAfter),
    JSON.stringify(storyBefore),
    'Custom builder & endless runs must never modify any Story localStorage save key'
  );
}

console.log('ALL PARKOUR BUILDER & ENDLESS TESTS PASSED');
