// @ts-nocheck
import {
  clearMemoryStorageFallback,
  safeGetItem,
  safeRemoveItem,
  safeSetItem,
} from '../src/storage.js';
import {
  loadParkourSave,
  loadSaveData,
  resetAllSaveData,
  saveParkourData,
  saveProgress,
  updateSettings,
} from '../src/save.js';
import {collectFileId, loadCollectedFileIds} from '../src/files.js';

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

// 1. Direct unit test: throwing localStorage getter and throwing methods
{
  const brokenWindow = {};
  Object.defineProperty(brokenWindow, 'localStorage', {
    configurable: true,
    get() {
      throw new Error('SecurityError: storage disabled');
    },
  });
  globalThis.window = brokenWindow;
  clearMemoryStorageFallback();

  assertEqual(safeSetItem('deadboot.testKey', 'ok'), false, 'safeSetItem falls back when getter throws');
  assertEqual(safeGetItem('deadboot.testKey'), 'ok', 'safeGetItem reads in-memory fallback when getter throws');
  safeRemoveItem('deadboot.testKey');
  assertEqual(safeGetItem('deadboot.testKey'), null, 'safeRemoveItem hides key in fallback');

  // Install throwing Storage interface
  const throwingStorage = {
    getItem() {
      throw new Error('SecurityError: getItem blocked');
    },
    setItem() {
      throw new Error('QuotaExceededError: setItem blocked');
    },
    removeItem() {
      throw new Error('SecurityError: removeItem blocked');
    },
    clear() {
      throw new Error('SecurityError: clear blocked');
    },
  };
  globalThis.window = {localStorage: throwingStorage};
  globalThis.localStorage = throwingStorage;
  clearMemoryStorageFallback();

  saveProgress(3, true);
  assertEqual(loadSaveData().progress.roomIndex, 3, 'Progress saved via in-memory fallback');
  assertEqual(loadSaveData().progress.ngPlus, true, 'NG+ flag saved via in-memory fallback');

  updateSettings({shakeLevel: 'low', flashReduced: true, touchControls: 'on'});
  const settingsSnap = loadSaveData().settings;
  assertEqual(settingsSnap.shakeLevel, 'low', 'Settings shakeLevel persists in memory');
  assertEqual(settingsSnap.flashReduced, true, 'Settings flashReduced persists in memory');
  assertEqual(settingsSnap.touchControls, 'on', 'Settings touchControls persists in memory');

  collectFileId('readme');
  assertEqual(loadCollectedFileIds().join(','), 'readme', 'Files persist via in-memory fallback');

  saveParkourData({stages: [], activeStageIndex: 0, poolMode: 'custom', bestStreak: 2, totalClears: 4});
  assertEqual(loadParkourSave(() => []).bestStreak, 2, 'Parkour save persists in memory');

  resetAllSaveData();
  assertEqual(loadSaveData().progress.roomIndex, 0, 'resetAllSaveData resets memory fallback cleanly');
  assertEqual(loadCollectedFileIds().length, 0, 'resetAllSaveData clears files in memory fallback');
}

// 2. Full main.js simulation under throwing localStorage + focus/preventDefault/audio checks
clearMemoryStorageFallback();

const throwingStorage = {
  getItem() {
    throw new Error('SecurityError: localStorage.getItem denied');
  },
  setItem() {
    throw new Error('QuotaExceededError: localStorage.setItem denied');
  },
  removeItem() {
    throw new Error('SecurityError: localStorage.removeItem denied');
  },
};

const listeners = new Map();
const canvasListeners = new Map();
const docListeners = new Map();

let audioResumeCalls = 0;
let audioState = 'suspended';
let audioNodesCreated = 0;
let lastAudioCtx = null;

class FakeAudioContext {
  constructor() {
    this.state = audioState;
    this.sampleRate = 44100;
    this.currentTime = 0;
    this.destination = {};
    lastAudioCtx = this;
  }
  resume() {
    audioResumeCalls += 1;
    this.state = 'running';
    audioState = 'running';
    return Promise.resolve();
  }
  createGain() {
    audioNodesCreated += 1;
    return {
      gain: {value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {}},
      connect() {},
    };
  }
  createWaveShaper() {
    return {curve: null, oversample: 'none', connect() {}};
  }
  createBiquadFilter() {
    return {type: 'lowpass', frequency: {value: 1000, setValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {}}, Q: {value: 1, setValueAtTime() {}}, connect() {}};
  }
  createBuffer(ch, len) {
    return {getChannelData: () => new Float32Array(len)};
  }
  createOscillator() {
    audioNodesCreated += 1;
    return {type: 'square', frequency: {value: 440, setValueAtTime() {}, exponentialRampToValueAtTime() {}}, detune: {setValueAtTime() {}}, connect() {}, start() {}, stop() {}};
  }
  createBufferSource() {
    audioNodesCreated += 1;
    return {buffer: null, connect() {}, start() {}, stop() {}};
  }
}

globalThis.localStorage = throwingStorage;
globalThis.window = {
  localStorage: throwingStorage,
  AudioContext: FakeAudioContext,
  location: {hash: ''},
  innerWidth: 960,
  innerHeight: 540,
  devicePixelRatio: 1,
  matchMedia: () => ({matches: false}),
  setInterval: () => 1,
  clearInterval: () => {},
  addEventListener: (type, fn) => {
    if (!listeners.has(type)) listeners.set(type, []);
    listeners.get(type).push(fn);
  },
};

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

let canvasFocusCount = 0;
let canvasLastFocusOpts = null;
function makeCanvas(w = 320, h = 180, isDisplay = false) {
  const ctx = makeCtx();
  const c = {
    width: w,
    height: h,
    tabIndex: isDisplay ? 0 : -1,
    style: {},
    parentElement: {clientWidth: 960, clientHeight: 540},
    getContext: () => ctx,
    getBoundingClientRect() {
      return {left: 0, top: 0, width: this.width, height: this.height};
    },
    addEventListener(type, fn) {
      if (!canvasListeners.has(type)) canvasListeners.set(type, []);
      canvasListeners.get(type).push(fn);
    },
    focus(opts) {
      canvasFocusCount += 1;
      canvasLastFocusOpts = opts;
      globalThis.document.activeElement = c;
    },
    toDataURL: () => 'data:image/png;base64,',
  };
  return c;
}

const displayCanvas = makeCanvas(960, 540, true);
let rafCb = null;
let fakeNow = 0;
globalThis.performance = {now: () => fakeNow};
globalThis.requestAnimationFrame = (cb) => {
  rafCb = cb;
  return 1;
};
globalThis.document = {
  title: 'DEADBOOT',
  activeElement: null,
  body: {classList: {toggle: () => {}}},
  documentElement: {style: {setProperty: () => {}}},
  head: {appendChild() {}},
  hidden: false,
  getElementById: (id) => (id === 'display' ? displayCanvas : null),
  createElement: () => makeCanvas(320, 180, false),
  addEventListener: (type, fn) => {
    if (!docListeners.has(type)) docListeners.set(type, []);
    docListeners.get(type).push(fn);
  },
  querySelector: () => null,
};
globalThis.document.activeElement = globalThis.document.body;

await import('../src/main.js');
assert(typeof rafCb === 'function', 'main.js initialized cleanly under throwing localStorage');

function stepMs(ms) {
  const frames = Math.ceil(ms / (1000 / 60));
  for (let i = 0; i < frames; i++) {
    drawnTexts.length = 0;
    fakeNow += 1000 / 60;
    rafCb(fakeNow);
  }
}

function keyDown(code, extra = {}) {
  let prevented = false;
  const ev = {
    code,
    repeat: false,
    preventDefault() {
      prevented = true;
    },
    ...extra,
  };
  for (const fn of canvasListeners.get('keydown') || []) {
    fn(ev);
  }
  for (const fn of listeners.get('keydown') || []) {
    fn(ev);
  }
  return prevented;
}

function keyUp(code) {
  for (const fn of listeners.get('keyup') || []) {
    fn({code});
  }
}

function press(code) {
  keyDown(code);
  keyUp(code);
  stepMs(50);
}

function clickLogical(lx, ly) {
  const ev = {
    clientX: lx * 3,
    clientY: ly * 3,
    pointerType: 'mouse',
    target: displayCanvas,
  };
  for (const fn of listeners.get('mousedown') || []) fn(ev);
  for (const fn of listeners.get('pointerdown') || []) fn(ev);
  for (const fn of listeners.get('pointerup') || []) fn(ev);
  for (const fn of listeners.get('click') || []) fn(ev);
  stepMs(50);
}

// Verify title screen appears after opening (< 4s) even with throwing localStorage
stepMs(3850);
assert(
  drawnTexts.includes('DEADBOOT') &&
    drawnTexts.includes('Bounce Back') &&
    drawnTexts.some((t) => t.includes('NEW RUN')),
  `Title screen must load with throwing localStorage, saw ${JSON.stringify(drawnTexts)}`
);

// Verify first click focuses canvas (with preventScroll) and unlocks desktop AudioContext
clickLogical(40, 20);
assert(canvasFocusCount >= 1, 'First click on canvas should focus displayCanvas');
assertEqual(
  globalThis.document.activeElement,
  displayCanvas,
  'document.activeElement should be displayCanvas after click'
);
assertEqual(
  Boolean(canvasLastFocusOpts && canvasLastFocusOpts.preventScroll),
  true,
  'Canvas focus should pass preventScroll: true'
);
assert(audioResumeCalls >= 1 && audioNodesCreated >= 1, 'First click unlocks WebAudio on desktop');

// Verify preventDefault fires on Arrow keys and Tab while canvas has focus on Title
for (const code of ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Tab']) {
  const prevented = keyDown(code);
  keyUp(code);
  stepMs(35);
  assertEqual(prevented, true, `${code} must call preventDefault() while canvas has focus`);
}

// Also verify audio unlock works on first key press when suspended
audioResumeCalls = 0;
if (lastAudioCtx) {
  lastAudioCtx.state = 'suspended';
}
press('ArrowRight');
assert(audioResumeCalls >= 1, 'First key press also unlocks/resumes AudioContext');

// Enter NEW RUN -> dismiss one-time notice -> skip C0 -> enter Room 1 (01 BOOT)
press('Enter');
assert(
  drawnTexts.includes('PHOTOSENSITIVITY NOTICE'),
  `NEW RUN shows photosensitivity notice under throwing storage, saw ${JSON.stringify(drawnTexts)}`
);
press('Enter');
assert(
  drawnTexts.some((t) => t.includes('02:13') || t.includes('02:14')),
  `Dismissing notice starts C0 under throwing storage, saw ${JSON.stringify(drawnTexts)}`
);
press('Enter');
stepMs(150);
assert(
  drawnTexts.some((t) => t.includes('01 BOOT')),
  `Skipping C0 enters 01 BOOT under throwing storage, saw ${JSON.stringify(drawnTexts)}`
);

// Verify Space preventDefault while canvas has focus during gameplay
{
  const spacePrevented = keyDown('Space');
  keyUp('Space');
  stepMs(35);
  assertEqual(spacePrevented, true, 'Space must call preventDefault() while canvas has focus');
}

// Play Room 1 to a full clear under throwing localStorage:
// Step 1: die once at col 8 spike to spawn solid ghost and unlock bounce_key gate
stepMs(150);
keyDown('ArrowRight');
stepMs(350);
keyDown('Space');
stepMs(240);
keyUp('Space');
stepMs(1200);
keyUp('ArrowRight');
assertEqual(loadSaveData().totalBounces, 1, 'Death count increments via in-memory fallback');

// Step 2: climb Room 1 platforms after respawn to clear into Room 2
stepMs(300);
keyDown('ArrowRight');
stepMs(350);
keyDown('Space');
stepMs(200);
keyUp('Space');
stepMs(200);
keyDown('Space');
stepMs(240);
keyUp('Space');
stepMs(200);
keyDown('Space');
stepMs(240);
keyUp('Space');

let clearedToRoom2 = false;
for (let i = 0; i < 55; i++) {
  stepMs(100);
  if (drawnTexts.includes('[ENTER] CLOSE')) {
    press('Enter');
  }
  if (drawnTexts.some((t) => t.includes('02 STATIC FIELD'))) {
    clearedToRoom2 = true;
    break;
  }
}
keyUp('ArrowRight');

assert(
  clearedToRoom2,
  `Full Room 1 clear should advance to 02 STATIC FIELD under throwing storage, saw ${JSON.stringify(drawnTexts)}`
);
const afterClearSave = loadSaveData();
assertEqual(afterClearSave.progress.roomIndex, 1, 'In-memory save records Room 2 progress after Room 1 clear');
assertEqual(
  afterClearSave.runStats.clearedRoomIds.includes(1),
  true,
  'In-memory save records Room 1 in clearedRoomIds'
);

// Open Pause -> OPTIONS -> adjust SHAKE, FLASH REDUCED, TOUCH CONTROLS under throwing storage
press('Escape');
stepMs(40);
// Pause items: RESUME (0), MUTE (1), VOLUME (2), FILES (3), CUTSCENES (4), HELP (5), OPTIONS (6)
press('ArrowDown');
press('ArrowDown');
press('ArrowDown');
press('ArrowDown');
press('ArrowDown');
press('ArrowDown');
press('Enter');
assert(
  drawnTexts.includes('OPTIONS') &&
    drawnTexts.some((t) => t.includes('SHAKE: FULL')),
  `Options menu opened under throwing storage, saw ${JSON.stringify(drawnTexts)}`
);
// Row 0: CRT SHADER, Row 1: REDUCE EFFECTS, Row 2: SHAKE, Row 3: FLASH REDUCED, Row 4: FAST RESPAWN, Row 5: TOUCH CONTROLS
press('ArrowDown');
press('ArrowDown');
press('Enter'); // SHAKE: FULL -> LOW
press('ArrowDown');
press('Enter'); // FLASH REDUCED: OFF -> ON
press('ArrowDown');
press('ArrowDown');
press('Enter'); // TOUCH CONTROLS: AUTO -> ON

assert(
  drawnTexts.some((t) => t.includes('SHAKE: LOW')) &&
    drawnTexts.some((t) => t.includes('FLASH REDUCED: ON')) &&
    drawnTexts.some((t) => t.includes('TOUCH CONTROLS: ON')),
  `Options UI updated under throwing storage, saw ${JSON.stringify(drawnTexts)}`
);

const afterOpts = loadSaveData().settings;
assertEqual(afterOpts.shakeLevel, 'low', 'Options shakeLevel persists via fallback');
assertEqual(afterOpts.flashReduced, true, 'Options flashReduced persists via fallback');
assertEqual(afterOpts.touchControls, 'on', 'Options touchControls persists via fallback');

// Resume back into Room 2 cleanly
press('Escape');
press('Escape');
assert(
  drawnTexts.some((t) => t.includes('02 STATIC FIELD')),
  'Resumed cleanly into Room 2 after changing options under throwing storage'
);

console.log('ALL THROWING STORAGE, FOCUS & AUDIO TESTS PASSED');
