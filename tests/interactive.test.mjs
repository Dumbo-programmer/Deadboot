// @ts-nocheck
import {
  initRoomBounce,
  resetBounceState,
  setActiveSimulationTraits,
  setCustomTraitOverride,
} from '../src/bounce.js';
import {
  createPlayer,
  flipPlayerGravity,
  resetPlayer,
  resetPlayerGravityOverride,
  updatePlayer,
} from '../src/player.js';
import {ROOM_04} from '../src/rooms/room04.js';
import {ROOM_05} from '../src/rooms/room05.js';
import {ROOM_06} from '../src/rooms/room06.js';
import {
  checkWorldSwitchTrigger,
  getNearbySwitch,
  loadRoom,
  updatePlateDoorStates,
  updateWorldHazards,
} from '../src/world.js';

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

// --- 1. Copy-lint on new interactive lines ---
{
  const BANNED_RE = /\b(whisper|whispers|void|digital|soul|eternal|tapestry|journey|collapsing|determination|immersive|unforgettable|delve|testament|ever-evolving|seamless|unleash|embrace|let's)\b|\b(sad|lonely|loneliness|regret|grief|hope|fear|proud|loved)\b|trapped in|step into|dive into|dive in|—|\.\.\.|!/i;
  const newLines = [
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
  ];
  for (const line of newLines) {
    const m = line.match(BANNED_RE);
    assert(!m, `New interactive line has banned token ${m?.[0]}: ${line}`);
    const words = line.trim().split(/\s+/).filter(Boolean).length;
    assert(words <= 10, `New interactive line exceeds 10 words (${words}): ${line}`);
  }
}

// --- 2. Unit tests: Room 4-6 switches, gravity override, door bump, ceiling bonk, pad combo ---
{
  resetBounceState();
  initRoomBounce(ROOM_04);
  const w4 = loadRoom(ROOM_04, false);
  assertEqual(w4.switches.length, 2, 'Room 4 should load 2 switches');
  assertEqual(w4.switches[0].kind, 'light', 'Room 4 switch 0 is light breaker');
  assertEqual(w4.switches[1].kind, 'gravity', 'Room 4 switch 1 is gravity relay');

  const p = createPlayer(w4.spawn);
  p.x = w4.switches[0].x + 2;
  p.y = w4.switches[0].y;
  assert(getNearbySwitch(w4, p)?.id === 'r4_light', 'getNearbySwitch detects r4_light');
  const triggeredLight = checkWorldSwitchTrigger(w4, p, {interactPressed: false});
  assertEqual(triggeredLight?.id, 'r4_light', 'Touching r4_light activates light surge');
  assert(w4.switches[0].activeTimer > 4.0, 'r4_light sets 4.5s activeTimer');

  resetPlayer(p, w4.spawn);
  setActiveSimulationTraits(['gravity_flip']);
  resetPlayer(p, w4.spawn);
  assertEqual(p.gravitySign, -1, 'gravity_flip starts player upside down');
  const flipped = flipPlayerGravity(p);
  assertEqual(flipped, 1, 'flipPlayerGravity flips upside-down player back to +1');
  assertEqual(p.gravityFlipOverride, true, 'flipPlayerGravity sets override');
  resetPlayerGravityOverride(p);
  assertEqual(p.gravityFlipOverride, false, 'resetPlayerGravityOverride clears override');
  setActiveSimulationTraits([]);

  // Closed door bump detection
  resetPlayer(p, w4.spawn);
  updatePlateDoorStates(w4, p);
  const door = w4.doors[0];
  assertEqual(door.open, false, 'Room 4 door starts closed');
  p.x = door.x - p.w - 6;
  p.y = door.y + 4;
  p.grounded = true;
  let bumpedDoorId = null;
  for (let i = 0; i < 12; i++) {
    const bumpRes = updatePlayer(p, w4, 1 / 60, {
      left: false,
      right: true,
      jump: false,
      dash: false,
      jumpHeld: false,
      jumpReleased: false,
    });
    if (bumpRes.doorBumped) {
      bumpedDoorId = bumpRes.doorBumped.id;
      break;
    }
  }
  assertEqual(bumpedDoorId, door.id, 'Walking into closed door detects doorBumped');

  // Ceiling bonk detection
  resetPlayer(p, {x: 80, y: 20});
  p.vy = -220;
  p.grounded = false;
  let bonked = false;
  for (let i = 0; i < 15; i++) {
    const r = updatePlayer(p, w4, 1 / 60, {
      left: false,
      right: false,
      jump: false,
      dash: false,
      jumpHeld: false,
      jumpReleased: false,
    });
    if (r.ceilingBonked) {
      bonked = true;
      break;
    }
  }
  assert(bonked, 'High upward velocity into ceiling detects ceilingBonked');

  // Room 5 & Room 6 have gravity relays & Room 5 padCombo increments
  initRoomBounce(ROOM_05);
  const w5 = loadRoom(ROOM_05, false);
  assertEqual(w5.switches[0]?.kind, 'gravity', 'Room 5 has gravity switch');
  initRoomBounce(ROOM_06);
  const w6 = loadRoom(ROOM_06, false);
  assertEqual(w6.switches[0]?.kind, 'gravity', 'Room 6 has gravity switch');

  initRoomBounce(ROOM_05);
  resetPlayer(p, w5.spawn);
  const pad = w5.pads[0];
  p.x = pad.x + 1;
  p.y = pad.y - p.h + 1;
  let padRes = null;
  for (let i = 0; i < 8; i++) {
    updateWorldHazards(w5, p, 1 / 60);
    const res = updatePlayer(p, w5, 1 / 60, {
      left: false,
      right: false,
      jump: false,
      dash: false,
      jumpHeld: false,
      jumpReleased: false,
    });
    if (res.padLaunched) {
      padRes = res;
      break;
    }
  }
  assert(padRes && padRes.padCombo === 1, 'First pad bounce increments padCombo to 1');
}

// --- 3. Headless main.js integration: Room 4 ceiling-stuck auto-gravity rescue + light breaker ---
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
      drawnTexts.push(str);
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
    getBoundingClientRect: () => ({left: 0, top: 0, width: w, height: h}),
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
assert(typeof rafCb === 'function', 'main.js must register rAF loop');

function stepMs(ms) {
  const frames = Math.ceil(ms / (1000 / 60));
  for (let i = 0; i < frames; i++) {
    drawnTexts.length = 0;
    fakeNow += 1000 / 60;
    rafCb(fakeNow);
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
  stepMs(80);
}

// Enter game from intro (must wait >= 0.15s) -> title -> NEW RUN -> notice -> C0 -> Room 4
stepMs(250);
press('Enter'); // skip intro -> title
press('Enter'); // NEW RUN -> photosensitivity notice
assert(
  drawnTexts.includes('PHOTOSENSITIVITY NOTICE'),
  `First play should show one-time photosensitivity notice, saw ${JSON.stringify(drawnTexts)}`
);
press('Enter'); // dismiss notice -> prologue C0
press('Enter'); // skip C0 -> Room 1
stepMs(300);

// Switch to Room 4 (LOW BATTERY)
press('Digit4');
stepMs(300);

// Jump left to hit Room 4's Emergency Light Breaker on left wall (col 1, row 9)
keyDown('ArrowLeft');
keyDown('Space');
stepMs(140);
keyUp('Space');
let sawLightLine = false;
for (let i = 0; i < 45; i++) {
  stepMs(100);
  if (drawnTexts.some((t) => t.includes('BACKUP LAMP ACTIVE. 4 SECONDS.'))) {
    sawLightLine = true;
    break;
  }
}
keyUp('ArrowLeft');
assert(
  sawLightLine,
  `Touching Room 4 left-wall breaker should emit light line, saw ${JSON.stringify(drawnTexts)}`
);

// Simulate gravity_flip activating in Room 4 -> Echo floats to ceiling and auto-resets
press('KeyR');
stepMs(300);
setActiveSimulationTraits(['gravity_flip']);

// Wait while stuck on ceiling -> should emit GRAV RESET bar and auto-flip back to normal gravity
let sawGravResetBar = false;
let sawCeilingFixLine = false;
for (let i = 0; i < 65; i++) {
  stepMs(120);
  if (drawnTexts.some((t) => t.includes('GRAV RESET'))) {
    sawGravResetBar = true;
  }
  if (drawnTexts.some((t) => t.includes('Ceiling is not a floor. Fixing gravity.'))) {
    sawCeilingFixLine = true;
    break;
  }
}
setActiveSimulationTraits([]);

assert(sawGravResetBar, 'Ceiling-stuck indicator GRAV RESET should appear before auto-flip');
assert(sawCeilingFixLine, 'Ceiling-stuck auto-gravity rescue should emit operator fix line in Room 4');

console.log('ALL INTERACTIVE & CEILING RESCUE TESTS PASSED');
