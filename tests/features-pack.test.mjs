// @ts-nocheck
import {getDeathMotif} from '../src/audio/music.js';
import {initRoomBounce, registerBounceDeath} from '../src/bounce.js';
import {setClockProviderForTest} from '../src/clockSecret.js';
import {getFileManagerEntries} from '../src/files.js';
import {updateEndingState} from '../src/save.js';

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

const drawnTexts = [];
const mockCtx = () => ({
  imageSmoothingEnabled: false,
  font: '',
  fillStyle: '',
  strokeStyle: '',
  lineWidth: 1,
  textAlign: 'left',
  globalAlpha: 1,
  shadowColor: '',
  shadowBlur: 0,
  save() {},
  restore() {},
  translate() {},
  scale() {},
  beginPath() {},
  closePath() {},
  moveTo() {},
  lineTo() {},
  arc() {},
  stroke() {},
  fill() {},
  rect() {},
  clip() {},
  clearRect() {},
  fillRect() {},
  strokeRect() {},
  drawImage() {},
  createLinearGradient() {
    return {addColorStop() {}};
  },
  createRadialGradient() {
    return {addColorStop() {}};
  },
  createImageData(w, h) {
    return {width: w, height: h, data: new Uint8ClampedArray(w * h * 4)};
  },
  putImageData() {},
  setLineDash() {},
  measureText(text) {
    return {width: String(text || '').length * 4};
  },
  fillText(text) {
    drawnTexts.push(String(text));
  },
});

const displayCanvas = {
  width: 960,
  height: 540,
  style: {},
  className: '',
  focus() {},
  setAttribute() {},
  getContext: () => mockCtx(),
  getBoundingClientRect: () => ({left: 0, top: 0, width: 960, height: 540}),
  addEventListener() {},
};

globalThis.document = {
  title: '',
  hidden: false,
  head: {appendChild() {}},
  body: {appendChild() {}},
  activeElement: displayCanvas,
  querySelector: () => null,
  createElement: (tag) => {
    if (tag === 'canvas') {
      return {
        width: 320,
        height: 180,
        style: {},
        getContext: () => mockCtx(),
        toDataURL: () => '',
      };
    }
    return {style: {}, rel: '', href: '', addEventListener() {}, appendChild() {}, classList: {toggle() {}}};
  },
  getElementById: (id) => (id === 'display' ? displayCanvas : null),
  addEventListener() {},
};

globalThis.matchMedia = () => ({matches: false, addEventListener() {}});
globalThis.performance = {now: () => 0};
let rafCb = null;
globalThis.requestAnimationFrame = (cb) => {
  rafCb = cb;
  return 1;
};

// Seed localStorage as a returning player right after E2 (KEEP RUNNING) + seen INTRO
store.set(
  'deadboot.seenCutscenes',
  JSON.stringify(['INTRO', 'C0'])
);
store.set(
  'deadboot.progress',
  JSON.stringify({roomIndex: 0, ngPlus: true})
);
store.set('deadboot.totalBounces', '12');
store.set('deadboot.lifetimeBounces', '12');
store.set('deadboot.settings', JSON.stringify({photosensitivitySeen: true}));
updateEndingState({
  lastEnding: 'keep_bouncing',
  deletedFiles: false,
  keepRunningStartedAt: 1700000000000,
});

// Verify clock is 02:58:50 -> 00:01:10 until 03:00 cron
let mockSecs = 50;
setClockProviderForTest(() => ({hours: 2, minutes: 58, seconds: mockSecs}));

await import('../src/main.js');
let now = 20;
function stepMs(ms) {
  const target = now + ms;
  while (now < target) {
    now += 16.7;
    drawnTexts.length = 0;
    rafCb(now);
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
}

// 1) Reloaded Title screen after E2 (KEEP RUNNING) displays live ticking CRON 03:00 countdown
stepMs(40);
assert(
  drawnTexts.includes('HOSTING RENEWED') &&
    drawnTexts.includes('CRON 03:00  NEXT 00:01:10') &&
    drawnTexts.includes('restore_deadboot.sh'),
  `Post-E2 Title screen shows cron renewal & 00:01:10 countdown, saw ${JSON.stringify(drawnTexts)}`
);

mockSecs = 53;
stepMs(40);
assert(
  drawnTexts.includes('CRON 03:00  NEXT 00:01:07'),
  `Post-E2 Title countdown ticks live on clock advance, saw ${JSON.stringify(drawnTexts)}`
);

// 2) Title screen at 02:14 displays blinking WREN 02:14 cursor even on Title
setClockProviderForTest(() => ({hours: 2, minutes: 14, seconds: 12}));
stepMs(40);
assert(
  drawnTexts.includes('WREN // 02:14'),
  `Title screen at 02:14 shows WREN // 02:14 cursor, saw ${JSON.stringify(drawnTexts)}`
);

// 3) Switching to post-DELETE (E1) ending state hides CONTINUE & empties Pause -> FILES
setClockProviderForTest(null);
updateEndingState({lastEnding: 'let_go', deletedFiles: true});
press('Enter'); // CONTINUE -> NG+
stepMs(60);
press('Escape'); // Pause
stepMs(40);
// Navigate Pause -> FILES (index 3)
press('ArrowDown'); stepMs(30);
press('ArrowDown'); stepMs(30);
press('ArrowDown'); stepMs(30);
press('Enter');
stepMs(40);
assertEqual(getFileManagerEntries({excludeClockSecret: true}).length, 0, 'Post-DELETE file list is empty');
assert(
  drawnTexts.includes('FILES (0/9)') && drawnTexts.includes('[NO FILES]'),
  `Post-DELETE Pause -> FILES renders empty state cleanly, saw ${JSON.stringify(drawnTexts)}`
);
press('ArrowDown'); stepMs(30);
press('Enter'); stepMs(30);
assert(drawnTexts.includes('[NO FILES]'), 'Empty FILES navigation remains stable');

// 4) Parkour / Custom Level Builder deaths must NEVER add notes to deathMotif
const motifBefore = getDeathMotif().length;
initRoomBounce({
  id: 901,
  name: 'CUSTOM TEST',
  par: 3,
  isParkour: true,
  fixedTraits: [],
  grid: ['####################', '#.P..............E.#', '####################'],
});
registerBounceDeath();
registerBounceDeath();
assertEqual(
  getDeathMotif().length,
  motifBefore,
  'Parkour / Custom Builder deaths must not pollute deathMotif'
);

console.log('ALL FEATURE PACK RELOAD & ISOLATION TESTS PASSED');
