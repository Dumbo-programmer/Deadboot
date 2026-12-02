// @ts-nocheck
import {
  initRoomBounce,
  resetBounceState,
  setActiveSimulationTraits,
} from '../src/bounce.js';
import {addDeathGhost, clearDeathGhosts} from '../src/ghosts.js';
import {ChaserWall, Sweeper} from '../src/hazards.js';
import {
  getMutilationPixelGrid,
  getMutilationProfile,
} from '../src/mutilation.js';
import {createPlayer, resetPlayer, updatePlayer} from '../src/player.js';
import {ROOM_01} from '../src/rooms/room01.js';
import {ROOM_04} from '../src/rooms/room04.js';
import {ROOM_06} from '../src/rooms/room06.js';
import {ROOM_08} from '../src/rooms/room08.js';
import {
  playCutsceneCue,
  playDash,
  playDeath,
  playDoorClose,
  playDoorOpen,
  playExitUnlock,
  playFilePickup,
  playGhostStamp,
  playJump,
  playLand,
  playNoDash,
  playPad,
  playPatchCardsOpen,
  playPlatePress,
  playPlateRelease,
  playRespawn,
  playRoomBreak,
  playShatter,
  playStep,
  playTerminalDisable,
  playTerminalTick,
  playUiBack,
  playUiError,
  playUiMove,
  playWallBump,
  playWindowClose,
  playWindowGrab,
} from '../src/audio/sfx.js';
import {
  clearParticles,
  spawnAmbientMote,
  spawnChaserAsh,
  spawnDashTrail,
  spawnDeathShatter,
  spawnDoorFx,
  spawnFilePickupFx,
  spawnGhostStampFx,
  spawnJumpDust,
  spawnLandDust,
  spawnMutilationDrip,
  spawnPadBurst,
  spawnPlateFx,
  spawnReformParticles,
  spawnShockwaveRing,
  spawnTerminalSiphonFx,
  spawnWallBumpSparks,
  updateParticles,
} from '../src/render/particles.js';
import {
  getHazardDeathCause,
  loadRoom,
  updatePlateDoorStates,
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

// LocalStorage stub for modules importing bounce/save in Node
if (typeof globalThis.localStorage === 'undefined') {
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
    clear: () => mem.clear(),
  };
}
if (typeof globalThis.window === 'undefined') {
  globalThis.window = {localStorage: globalThis.localStorage};
}

// 1. Progressive Mutilation Profile & Pixel Grid
{
  const p0 = getMutilationProfile(0, null);
  assertEqual(p0.level, 0, '0 deaths level');
  assertEqual(p0.cutSet.size, 0, '0 deaths has no cut pixels');
  assertEqual(p0.woundSet.size, 0, '0 deaths has no wounds');
  assertEqual(p0.crackSet.size, 0, '0 deaths has no cracks');
  assertEqual(p0.eyeSize, 2, '0 deaths retains 2x2 eye');
  assertEqual(p0.eyeDamaged, false, '0 deaths eye undamaged');
  assertEqual(p0.showCornerAnchors, false, '0 deaths no corner anchors');

  const g0 = getMutilationPixelGrid(0, null);
  assertEqual(g0.pixels.length, 64, '0 deaths renders full 8x8 = 64 pixels');

  let prevCut = p0.cutSet.size;
  let prevWound = p0.woundSet.size;
  for (let d = 1; d <= 30; d++) {
    const prof = getMutilationProfile(d, null);
    const grid = getMutilationPixelGrid(d, null);
    assert(prof.cutSet.size >= prevCut, `cut pixels must not shrink at death ${d}`);
    if (d <= 23) {
      assert(prof.cutSet.size > prevCut, `cut pixels must grow at death ${d}`);
    }
    assert(prof.woundSet.size >= prevWound || d > 23, `wound count progresses at death ${d}`);
    assertEqual(grid.pixels.length, 64 - prof.cutSet.size, `grid pixel count matches 64 - cuts at death ${d}`);
    assert(grid.pixels.length >= 10, `Echo retains skeletal pixels even at death ${d}`);
    prevCut = prof.cutSet.size;
    prevWound = prof.woundSet.size;
  }

  const p5 = getMutilationProfile(5, null);
  assertEqual(p5.eyeSize, 1, 'Eye shrinks to 1px by death 5');
  assertEqual(p5.showCornerAnchors, true, 'Corner anchors appear by death 4+');

  const p12 = getMutilationProfile(12, null);
  assertEqual(p12.eyeDamaged, true, 'Eye damaged by death 9+');
  assert(p12.shearStrength > 0, 'Shear activates by death 6+');
  assert(p12.detachedShardCount >= 1, 'Detached shards spawn by death 10+');

  // Cause-specific accents
  const pSpike = getMutilationProfile(1, 'spike');
  const pSweeper = getMutilationProfile(1, 'sweeper');
  const pChaser = getMutilationProfile(1, 'chaser');
  assert(pSpike.woundSet.has('3,6') && pSpike.cutSet.has('3,7'), 'Spike marks bottom wound/notch');
  assert(pSweeper.woundSet.has('4,1') && pSweeper.cutSet.has('4,0'), 'Sweeper marks upper slash');
  assert(pChaser.woundSet.has('1,3') && pChaser.cutSet.has('0,3'), 'Chaser marks left tear');
}

// 2. Death Ghosts store mutilation & lastCause (including dualLayer twin)
{
  resetBounceState();
  initRoomBounce(ROOM_08);
  const world = loadRoom(ROOM_08, false);
  clearDeathGhosts(world);
  const player = createPlayer(world.spawn);
  player.x = 64;
  player.y = 48;
  player.mutilation = 11;
  player.lastCause = 'sweeper';

  const ghost = addDeathGhost(world, player);
  assert(ghost, 'addDeathGhost creates primary ghost');
  assertEqual(ghost.mutilation, 11, 'Ghost stores player mutilation');
  assertEqual(ghost.lastCause, 'sweeper', 'Ghost stores player lastCause');
  assert(ghost.twin, 'DualLayer room spawns twin ghost');
  assertEqual(ghost.twin.mutilation, 11, 'Twin ghost stores player mutilation');
  assertEqual(ghost.twin.lastCause, 'sweeper', 'Twin ghost stores player lastCause');
  resetBounceState();
}

// 2b. Room 6 downward gravity boosters ('v') parse and launch downward under gravity_flip
{
  for (const variantB of [false, true]) {
    resetBounceState();
    initRoomBounce(ROOM_06);
    setActiveSimulationTraits(['gravity_flip']);
    const world = loadRoom(ROOM_06, variantB);
    const downPads = world.pads.filter((p) => p.downward);
    assertEqual(downPads.length, 2, `Room 6 variantB=${variantB} has 2 downward boosters`);
    const player = createPlayer(world.spawn);
    resetPlayer(player, world.spawn);
    player.x = downPads[0].x + 2;
    player.y = downPads[0].y + 1;
    player.dashesLeft = 0;
    const res = updatePlayer(player, world, 1 / 60, {left: false, right: false, jumpHeld: false});
    assertEqual(res.padLaunched, true, `Downward booster launches player in variantB=${variantB}`);
    assertEqual(res.padDownward, true, `Telemetry flags padDownward in variantB=${variantB}`);
    assert(player.vy > 400, `Downward booster drives strong positive vy (${player.vy})`);
    assertEqual(player.dashesLeft, 1, 'Downward booster refreshes dash');
  }
  resetBounceState();
}

// 3. Hazard Death Cause detection ('spike', 'sweeper', 'chaser', null)
{
  const world = loadRoom(ROOM_01, false);
  const player = createPlayer(world.spawn);
  assertEqual(getHazardDeathCause(world, player), null, 'Spawn is safe');

  // Place player onto a spike
  assert(world.spikes.length > 0, 'Room 1 has spikes');
  const sp = world.spikes[0];
  player.x = sp.x;
  player.y = sp.y;
  assertEqual(getHazardDeathCause(world, player), 'spike', 'Detects spike cause');

  // Place player away from spikes, overlapping a sweeper
  player.x = 16;
  player.y = 32;
  world.sweepers.push(new Sweeper(16, 32, 0, 1));
  assertEqual(getHazardDeathCause(world, player), 'sweeper', 'Detects sweeper cause');

  // Place chaser overlapping player with no sweepers
  world.sweepers = [];
  world.chaser = new ChaserWall(20);
  player.x = 16;
  assertEqual(getHazardDeathCause(world, player), 'chaser', 'Detects chaser cause');
}

// 4. Plate & Door transition events
{
  const world = loadRoom(ROOM_04, false);
  assert(world.plates.length > 0 && world.doors.length > 0, 'Room 4 has plate and door');
  const plate = world.plates[0];
  const player = createPlayer({x: plate.x, y: plate.y - 4});

  const evOpen = updatePlateDoorStates(world, player);
  assertEqual(evOpen.plateEvents.length, 1, 'Stepping on plate emits 1 plate event');
  assertEqual(evOpen.plateEvents[0].pressed, true, 'Plate event is pressed=true');
  assertEqual(evOpen.doorEvents.length, 1, 'Linked door emits 1 door event');
  assertEqual(evOpen.doorEvents[0].open, true, 'Door event is open=true');

  // Second tick while standing emits no duplicate transition
  const evSteady = updatePlateDoorStates(world, player);
  assertEqual(evSteady.plateEvents.length, 0, 'Steady press emits no plate event');
  assertEqual(evSteady.doorEvents.length, 0, 'Steady open emits no door event');

  // Step off plate
  player.x = 16;
  player.y = 32;
  const evClose = updatePlateDoorStates(world, player);
  assertEqual(evClose.plateEvents.length, 1, 'Leaving plate emits release event');
  assertEqual(evClose.plateEvents[0].pressed, false, 'Plate event is pressed=false');
  assertEqual(evClose.doorEvents.length, 1, 'Leaving plate emits door close event');
  assertEqual(evClose.doorEvents[0].open, false, 'Door event is open=false');
}

// 5. Player movement telemetry & headless SFX/Particles safety
{
  resetBounceState();
  initRoomBounce(ROOM_01);
  const world = loadRoom(ROOM_01, false);
  const player = createPlayer(world.spawn);
  resetPlayer(player, world.spawn);
  player.mutilation = 9;

  // Settle onto floor
  const idleInput = {left: false, right: false, jumpHeld: false, dash: false, jump: false};
  for (let i = 0; i < 30; i++) {
    updatePlayer(player, world, 1 / 60, idleInput);
  }
  assert(player.grounded, 'Player lands on floor in Room 1');

  // Jump -> verify jumped telemetry
  const jRes = updatePlayer(player, world, 1 / 60, {...idleInput, jump: true, jumpHeld: true});
  assertEqual(jRes.jumped, true, 'Jump emits jumped=true');

  // Dash then attempt second dash while empty -> verify dashFailed
  const d1 = updatePlayer(player, world, 1 / 60, {...idleInput, right: true, dash: true});
  assertEqual(d1.dashed, true, 'First dash emits dashed=true');
  // Advance past dash timer (0.12s) while still airborne
  for (let i = 0; i < 10; i++) {
    updatePlayer(player, world, 1 / 60, idleInput);
  }
  const d2 = updatePlayer(player, world, 1 / 60, {...idleInput, dash: true});
  assertEqual(d2.dashFailed, true, 'Air dash with 0 dashes emits dashFailed=true');

  // Walk into left solid wall to verify wallBumped telemetry
  player.x = 16.5;
  player.y = 120;
  player.vx = -60;
  player.vy = 0;
  player.grounded = true;
  const wRes = updatePlayer(player, world, 1 / 60, {...idleInput, left: true});
  assertEqual(wRes.wallBumped, true, 'Running into left wall emits wallBumped=true');
  assertEqual(wRes.wallBumpDir, -1, 'Left wall bump reports dir=-1');

  // Verify all SFX & particle helpers run cleanly headless
  playJump(9);
  playLand(180, 9);
  playDash(9);
  playPad(9);
  playStep(9);
  playWallBump(-1, 9);
  playNoDash();
  playDeath('spike', 9);
  playShatter(9, 'spike');
  playRespawn(9);
  playGhostStamp(9);
  playPlatePress();
  playPlateRelease();
  playDoorOpen();
  playDoorClose();
  playExitUnlock();
  playRoomBreak();
  playPatchCardsOpen();
  playFilePickup();
  playWindowGrab();
  playWindowClose(true);
  playTerminalTick(0.5);
  playTerminalDisable();
  playUiMove();
  playUiBack();
  playUiError();
  playCutsceneCue('window');

  clearParticles();
  spawnShockwaveRing(100, 100, '#fff', 18, 0.25);
  spawnJumpDust(100, 100, 1, '#fff', 9);
  spawnLandDust(100, 100, 1, 180, '#fff', 9);
  spawnDashTrail(player, {player: '#fff', spike: '#f55', edge: '#ccc'}, 9, 'spike');
  spawnPadBurst(100, 100, -1, '#fff');
  spawnWallBumpSparks(16, 100, -1, '#fff');
  spawnMutilationDrip(player, {player: '#fff', spike: '#f55'}, 9);
  spawnGhostStampFx({x: 64, y: 80, w: 16, h: 16}, '#ccc');
  spawnPlateFx({x: 64, y: 80, w: 16}, true, '#fff');
  spawnDoorFx({x: 80, y: 80, w: 8, h: 24}, true, '#ccc');
  spawnFilePickupFx(96, 80, '#fff');
  spawnTerminalSiphonFx(40, 80, 90, 80, '#f55');
  spawnChaserAsh(32, 90, '#f55');
  spawnAmbientMote(320, 180, '#fff');
  spawnDeathShatter(100, 100, '#fff', {cause: 'spike', mutilation: 9, spikeColor: '#f55'});
  spawnReformParticles(100, 100, 0.18, '#fff', 9);
  updateParticles(1 / 60);
  clearParticles();
  resetBounceState();
}

// 6. Death-Scaled Screen Shake & Level Instability
{
  const makeMockCtx = () => {
    const drawImageCalls = [];
    const ctx = {
      imageSmoothingEnabled: false,
      globalCompositeOperation: 'source-over',
      globalAlpha: 1,
      filter: 'none',
      fillStyle: '#000',
      strokeStyle: '#fff',
      lineWidth: 1,
      drawImageCalls,
      clearRect: () => {},
      fillRect: () => {},
      strokeRect: () => {},
      save: () => {},
      restore: () => {},
      beginPath: () => {},
      rect: () => {},
      clip: () => {},
      moveTo: () => {},
      lineTo: () => {},
      stroke: () => {},
      createRadialGradient: () => ({addColorStop: () => {}}),
      drawImage: (...args) => {
        drawImageCalls.push(args);
      },
    };
    return ctx;
  };
  if (typeof globalThis.document === 'undefined') {
    globalThis.document = {
      createElement: () => ({
        width: 320,
        height: 180,
        getContext: () => makeMockCtx(),
      }),
    };
  }

  const crt = await import('../src/render/crt.js');
  crt.setReduceEffects(false);
  crt.setCrtEnabled(true);
  crt.resetScreenShake();

  // Strictly increasing intensity across death counts
  const counts = [1, 2, 5, 10, 20, 30];
  let prevIntensity = 0;
  let prevDuration = 0;
  for (const c of counts) {
    const p = crt.computeDeathShake(c, {phase: 'impact', roomDeaths: c, instability: Math.min(100, c * 15)});
    assert(p.intensity > prevIntensity, `Death ${c} shake intensity (${p.intensity}) must exceed previous (${prevIntensity})`);
    assert(p.duration >= prevDuration, `Death ${c} shake duration (${p.duration}) must not shrink`);
    prevIntensity = p.intensity;
    prevDuration = p.duration;
  }

  // Room break escalates beyond normal impact
  const impact5 = crt.computeDeathShake(5, {phase: 'impact', roomDeaths: 3, instability: 75});
  const break5 = crt.computeDeathShake(5, {phase: 'break', roomDeaths: 3, instability: 75});
  assert(break5.intensity > impact5.intensity, 'Room break shake must exceed normal impact shake');
  assert(break5.duration > impact5.duration, 'Room break shake must last longer than normal impact');

  // Triggering death shake activates state and produces display offset even with CRT scanlines off
  crt.setCrtEnabled(false);
  const resLow = crt.triggerDeathScreenShake(1, {phase: 'impact', roomDeaths: 1, instability: 15});
  assertEqual(resLow.active, true, 'Death shake active when reduceEffects is false');
  const stLow = crt.getScreenShakeState();
  assertEqual(stLow.active, true, 'getScreenShakeState reports active after death');
  assertEqual(stLow.intensity, resLow.intensity, 'State intensity matches triggered death shake');

  const displayCtx = makeMockCtx();
  const displayCanvas = {width: 960, height: 540};
  const bufferCanvas = {width: 320, height: 180};
  crt.renderCrt(displayCtx, displayCanvas, bufferCanvas, {name: 'BOOT', edge: '#fff'});
  assert(displayCtx.drawImageCalls.length === 1, 'Non-CRT render draws buffer frame');
  const [, dx, dy] = displayCtx.drawImageCalls[0];
  assert(dx !== 0 || dy !== 0, 'Death shake displaces frame even when CRT scanlines are disabled');

  // Higher death count overrides with stronger shake and decays back to zero
  const resHigh = crt.triggerDeathScreenShake(18, {phase: 'impact', roomDeaths: 6, instability: 100});
  const stHigh = crt.getScreenShakeState();
  assert(stHigh.intensity > resLow.intensity, 'Higher death count yields stronger active screen shake');
  crt.updateCrt(1.0);
  const stAfter = crt.getScreenShakeState();
  assertEqual(stAfter.active, false, 'Screen shake expires cleanly after duration elapses');
  assertEqual(stAfter.intensity, 0, 'Shake intensity resets to 0 on expiry');

  // Reduce effects suppresses death screen shake
  crt.setReduceEffects(true);
  const resSuppressed = crt.triggerDeathScreenShake(12, {phase: 'impact', roomDeaths: 4, instability: 90});
  assertEqual(resSuppressed.active, false, 'reduceEffects suppresses death screen shake');
  assertEqual(crt.getScreenShakeState().active, false, 'State remains inactive under reduceEffects');
  crt.setReduceEffects(false);

  // Accessibility: MAX_SHAKE_AMPLITUDE cap, shakeLevel full/low/off, flashReduced, prefers-reduced-motion
  assertEqual(crt.MAX_SHAKE_AMPLITUDE, 4.5, 'MAX_SHAKE_AMPLITUDE capped at 4.5 logical px');
  const extremeBreak = crt.computeDeathShake(999, {phase: 'break', roomDeaths: 99, instability: 100, cause: 'chaser'});
  assert(extremeBreak.intensity <= crt.MAX_SHAKE_AMPLITUDE, `computeDeathShake must cap at ${crt.MAX_SHAKE_AMPLITUDE}, got ${extremeBreak.intensity}`);
  crt.resetScreenShake();
  crt.setShakeLevel('full');
  crt.triggerScreenShake(25, 0.2);
  assertEqual(crt.getScreenShakeState().intensity, crt.MAX_SHAKE_AMPLITUDE, 'triggerScreenShake caps raw intensity at MAX_SHAKE_AMPLITUDE');

  crt.resetScreenShake();
  crt.setShakeLevel('low');
  const resLowMode = crt.triggerDeathScreenShake(10, {phase: 'impact', roomDeaths: 3, instability: 50});
  assertEqual(resLowMode.active, true, 'shakeLevel=low still triggers scaled shake');
  const expectedFull = crt.computeDeathShake(10, {phase: 'impact', roomDeaths: 3, instability: 50}).intensity;
  assert(resLowMode.intensity > 0 && resLowMode.intensity < expectedFull, `shakeLevel=low (${resLowMode.intensity}) must be >0 and < full (${expectedFull})`);

  crt.setShakeLevel('off');
  const resOffMode = crt.triggerDeathScreenShake(10, {phase: 'impact', roomDeaths: 3, instability: 50});
  assertEqual(resOffMode.active, false, 'shakeLevel=off suppresses shake');
  assertEqual(crt.getScreenShakeState().active, false, 'shakeLevel=off keeps shake state inactive');

  crt.setShakeLevel('full');
  crt.setFlashReduced(true);
  assertEqual(crt.isFlashReduced(), true, 'setFlashReduced enables reduced flash');
  crt.triggerScreenFlash(0.45, '#ffffff');
  const flashBuf = makeMockCtx();
  crt.renderPreCrtOverlays(flashBuf, {edge: '#fff', player: '#fff'});
  assert(flashBuf.globalAlpha <= 0.081, `Flash reduced caps alpha <= 0.08, got ${flashBuf.globalAlpha}`);
  assertEqual(flashBuf.fillStyle, '#263830', 'Flash reduced dims #ffffff strobe color');
  crt.setFlashReduced(false);
  crt.setCrtEnabled(true);
  crt.resetScreenShake();

  const {loadSaveData, getPrefersReducedMotion} = await import('../src/save.js');
  const prevMatchMedia = globalThis.window.matchMedia;
  globalThis.localStorage.clear();
  globalThis.window.matchMedia = (q) => ({matches: q.includes('prefers-reduced-motion: reduce')});
  assertEqual(getPrefersReducedMotion(), true, 'getPrefersReducedMotion detects OS reduce motion');
  const prmSave = loadSaveData();
  assertEqual(prmSave.settings.reduceEffects, true, 'prefers-reduced-motion defaults reduceEffects=true');
  assertEqual(prmSave.settings.shakeLevel, 'off', 'prefers-reduced-motion defaults shakeLevel=off');
  assertEqual(prmSave.settings.flashReduced, true, 'prefers-reduced-motion defaults flashReduced=true');
  globalThis.window.matchMedia = prevMatchMedia;
  globalThis.localStorage.clear();
}

console.log('ALL MUTILATION / FX / SFX TESTS PASSED');

