import {
  clearDeathMotif,
  getDeathMotif,
  getMusicBeatState,
  setDeathMotif,
  setMusicEndingMode,
  setMusicIntensity,
  startMusic,
  stopMusic,
  triggerCleanMusicMoment,
  updateMusic,
} from './audio/music.js';
import {
  formatCountdownHhMmSs,
  getCurrentClock,
  getSecretClockMinuteString,
  getSecondsUntilNextCronRun,
  isSecretClockMinute,
} from './clockSecret.js';
import {
  playBreakerSwitch,
  playCeilingBonk,
  playComboSting,
  playDeath,
  playDoorClose,
  playDoorOpen,
  playDoorRattle,
  playExitUnlock,
  playFilePickup,
  playGhostStamp,
  playGravityFlip,
  playPatchCardsOpen,
  playPlatePress,
  playPlateRelease,
  playRespawn,
  playRoomBreak,
  playRoomClear,
  playShatter,
  playTerminalDisable,
  playTerminalTick,
  playTextBlip,
  playUiBack,
  playUiError,
  playUiMove,
  playUiSelect,
  playWindowClose,
  playWindowGrab,
} from './audio/sfx.js';
import {
  getMasterVolume,
  isMuted,
  setMasterVolume,
  toggleMute,
} from './audio/synth.js';
import {
  applyPatchSelection,
  getActiveMutations,
  getBounceMeter,
  getCustomTraitOverrides,
  getDeleteQueuePct,
  getGateHudState,
  getLifetimeBounces,
  getPalette,
  getParkourDeaths,
  getPatchCardChoices,
  getRoom3RunDeaths,
  getRoomBreakAfter,
  getRoomDeaths,
  getRoomTier,
  getRoomTotalDeaths,
  getRunSeed,
  getTotalBounces,
  hydrateBounceFromSave,
  initRoomBounce,
  isExitUnlocked,
  isNgPlusActive,
  isVariantBActive,
  onRoomClear,
  registerBounceDeath,
  resetBounceState,
  resetParkourDeaths,
  resetRunBounceState,
  setCustomTraitOverride,
  setNgPlusActive,
} from './bounce.js';
import {CUTSCENE_LABELS, CutscenePlayer} from './cutscenes.js';
import {
  drawDaeMarksAndGhost,
  drawDaeMarksCrisp,
  getDaeStoppedPosition,
  hideDaeTrace,
  initRoomDaeTrace,
  updateDaeTrace,
} from './daeTrace.js';
import {
  clearCollectedFiles,
  collectFileId,
  getCollectedCount,
  getFileManagerEntries,
  hasCollectedFile,
  loadCollectedFileIds,
} from './files.js';
import {addDeathGhost, clearDeathGhosts} from './ghosts.js';
import {GUIDE_ENTRIES, getGuideEntry} from './guide.js';
import {advanceBeatClock, setBeatClockProvider} from './hazards.js';
import {
  clearTransientInputs,
  consumeBuilderAction,
  consumeCanvasTap,
  consumeCrtToggle,
  consumeDashBuffer,
  consumeDebugToggle,
  consumeDialogueAdvance,
  consumeEnterPressed,
  consumeGhostDebugToggle,
  consumeHadUserInput,
  consumeInteractPressed,
  consumeJumpBuffer,
  consumeMenuInputs,
  consumeMuteToggle,
  consumePauseToggle,
  consumeQuickRestart,
  consumeRoomSwitch,
  getInputState,
  getPointerState,
  getWindowKeyControls,
  initInput,
  setBuilderHotkeysActive,
  setPointerCoordMapper,
  tickInput,
} from './input.js';
import {initTouchControls, syncTouchControlsUi} from './touchControls.js';
import {
  createPlayer,
  drawPlayer,
  flipPlayerGravity,
  resetPlayer,
  updatePlayer,
} from './player.js';
import {
  clearDeathEchoes,
  cycleShakeLevel,
  getDisplayRect,
  getShakeLevel,
  isCrtEnabled,
  isFlashReduced,
  isReduceEffects,
  recordDeathEcho,
  renderCrt,
  renderDarknessMask,
  renderMenuCrtOverlay,
  renderPreCrtOverlays,
  resetScreenShake,
  setCrtEnabled,
  setFlashReduced,
  setReduceEffects,
  setShakeLevel,
  toggleCrtEnabled,
  toggleFlashReduced,
  toggleReduceEffects,
  triggerDeathScreenShake,
  triggerScreenFlash,
  triggerScreenShake,
  triggerTransientGlitch,
  updateCrt,
} from './render/crt.js';
import {
  clearParticles,
  drawParticles,
  spawnAmbientMote,
  spawnBreakerSparks,
  spawnChaserAsh,
  spawnDashTrail,
  spawnDeathShatter,
  spawnDoorFx,
  spawnExitResolveBurst,
  spawnFilePickupFx,
  spawnGhostStampFx,
  spawnGravityFlipFx,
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
} from './render/particles.js';
import {
  BUILDER_TOOLS,
  CHASER_MODES,
  ENDLESS_POOLS,
  PARKOUR_MODS,
  createBlankGrid,
  createBlankStage,
  createDefaultCustomStages,
  generateEndlessParkourStage,
  getChaserMeta,
  getModMeta,
  getPoolMeta,
  getStageTile,
  normalizeStageRecord,
  paintGridTile,
  previewParkourWorld,
  toPlayableParkourRoom,
  validateParkourGrid,
} from './parkour.js';
import {ALL_ROOMS, ROOMS} from './rooms/index.js';
import {ROOM_09} from './rooms/room09.js';
import {
  getDaeSlot2Deaths,
  loadParkourSave,
  loadSaveData,
  markCutsceneSeen,
  markSendEndingCompleted,
  resetAllSaveData,
  resetRunSaveData,
  saveParkourData,
  saveProgress,
  unlockEndingInSave,
  updateEndingState,
  updateLeaveMeta,
  updateSettings,
  updateStoryFlags,
} from './save.js';
import {
  getDeathDialogue,
  getMilestoneDialogue,
  getRoomClearDialogue,
  getRoomEnterDelayedDialogue,
  getRoomEnterDialogue,
  hydrateDialogueFromSave,
  normalizeDialogueEntries,
  resetDialogueState,
} from './story/dialogue.js';
import {
  clearDialogue,
  drawTypewriter,
  enqueueDialogue,
  getTypewriterBounds,
  isDialogueAtTop,
  isDialogueBlocking,
  setTypewriterBlipCallback,
  skipOrAdvanceDialogue,
  updateTypewriter,
} from './story/typewriter.js';
import {TRAIT_LIST, getNamedCombo, getTrait} from './traits.js';
import {
  GRID_COLS,
  GRID_OFFSET_Y,
  GRID_ROWS,
  TILE_SIZE,
  checkExitHit,
  checkFilePickup,
  checkHazardDeath,
  checkWorldSwitchTrigger,
  drawWorld,
  getHazardDeathCause,
  getNearbySwitch,
  loadRoom,
  moveDeskWindow,
  resetWorldHazards,
  toggleDeskWindowClosed,
  updatePlateDoorStates,
  updateWorldHazards,
} from './world.js';

const LOGICAL_WIDTH = 320;
const LOGICAL_HEIGHT = 180;
const FIXED_DT = 1 / 60;
const FONT_FAMILY = '"Silkscreen", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const TITLE_FONT_FAMILY = '"Press Start 2P", "Silkscreen", ui-monospace, monospace';

const DEATH_FREEZE_TIME = 0.15;
const DEATH_SHATTER_TIME = 0.12;
const DEATH_REFORM_TIME = 0.18;
const BREAK_TRANSITION_TIME = 1.5;
const ROOM_CLEAR_TIME = 1.35;
const PATCH_CARD_TIME = 2.5;
const INTRO_DURATION = 3.6;
const ENDING_ANIM_TIME = 4.8;
const RESET_CONFIRM_TIMEOUT = 3.0;

const EDITABLE_TRAITS = TRAIT_LIST.filter((t) => Boolean(t.editable));

const displayCanvas = document.getElementById('display');
const displayCtx = displayCanvas.getContext('2d');

const bufferCanvas = document.createElement('canvas');
bufferCanvas.width = LOGICAL_WIDTH;
bufferCanvas.height = LOGICAL_HEIGHT;
const bufferCtx = bufferCanvas.getContext('2d');

const tearCanvas = document.createElement('canvas');
tearCanvas.width = LOGICAL_WIDTH;
tearCanvas.height = LOGICAL_HEIGHT;
const tearCtx = tearCanvas.getContext('2d');

const builderWorldCanvas = document.createElement('canvas');
builderWorldCanvas.width = LOGICAL_WIDTH;
builderWorldCanvas.height = LOGICAL_HEIGHT;
const builderWorldCtx = builderWorldCanvas.getContext('2d');

const faviconCanvas = document.createElement('canvas');
faviconCanvas.width = 16;
faviconCanvas.height = 16;
const faviconCtx = faviconCanvas.getContext('2d');
let faviconLink = null;
let lastFaviconKey = '';
let lastPageTitle = '';

function updateDynamicBrowserMeta(palette) {
  if (typeof document === 'undefined') {
    return;
  }
  let nextTitle = 'DEADBOOT';
  if (screenState === 'prologue') {
    nextTitle = 'DEADBOOT - 09 DELETE QUEUE (02:14)';
  } else if (screenState === 'builder') {
    nextTitle = 'DEADBOOT - CUSTOM LEVEL BUILDER';
  } else if (screenState === 'play' || screenState === 'pause') {
    if (parkourSession) {
      nextTitle =
        parkourSession.mode === 'test'
          ? `DEADBOOT - TEST: ${currentRoomData.name}`
          : `DEADBOOT - ENDLESS #${parkourSession.stageNumber}`;
    } else if (currentRoomData.id === 10 && hasCollectedFile('unsent')) {
      nextTitle = 'DEADBOOT - unsent.txt';
    } else {
      nextTitle = `DEADBOOT - ${String(currentRoomData.id).padStart(2, '0')} ${currentRoomData.name}`;
    }
  } else if (screenState === 'cutscene' && cutscenePlayer.id) {
    nextTitle = `DEADBOOT - ${cutscenePlayer.id}`;
  }
  if (nextTitle !== lastPageTitle) {
    lastPageTitle = nextTitle;
    document.title = nextTitle;
  }

  const favKey = `${palette.bg}:${palette.player}:${palette.edge}`;
  if (
    favKey !== lastFaviconKey &&
    document.head &&
    typeof faviconCanvas.toDataURL === 'function'
  ) {
    lastFaviconKey = favKey;
    faviconCtx.fillStyle = palette.bg;
    faviconCtx.fillRect(0, 0, 16, 16);
    faviconCtx.strokeStyle = palette.edge;
    faviconCtx.lineWidth = 1;
    faviconCtx.strokeRect(0.5, 0.5, 15, 15);
    faviconCtx.fillStyle = palette.player;
    faviconCtx.fillRect(4, 4, 8, 8);
    faviconCtx.fillStyle = palette.playerCore || '#05070a';
    faviconCtx.fillRect(6, 6, 4, 4);

    if (!faviconLink && typeof document.querySelector === 'function') {
      faviconLink = document.querySelector('link[rel="icon"]');
      if (!faviconLink) {
        faviconLink = document.createElement('link');
        faviconLink.rel = 'icon';
        document.head.appendChild(faviconLink);
      }
    }
    if (faviconLink) {
      faviconLink.href = faviconCanvas.toDataURL('image/png');
    }
  }
}

function resizeDisplay() {
  const aspect = LOGICAL_WIDTH / LOGICAL_HEIGHT;
  let cssWidth = window.innerWidth;
  let cssHeight = Math.round(cssWidth / aspect);

  if (cssHeight > window.innerHeight) {
    cssHeight = window.innerHeight;
    cssWidth = Math.round(cssHeight * aspect);
  }

  displayCanvas.style.width = `${cssWidth}px`;
  displayCanvas.style.height = `${cssHeight}px`;

  const dpr = Math.min(3, window.devicePixelRatio || 1);
  displayCanvas.width = Math.max(LOGICAL_WIDTH, Math.round(cssWidth * dpr));
  displayCanvas.height = Math.max(LOGICAL_HEIGHT, Math.round(cssHeight * dpr));
  displayCtx.imageSmoothingEnabled = false;
}

setPointerCoordMapper((clientX, clientY) => {
  if (!displayCanvas || typeof displayCanvas.getBoundingClientRect !== 'function') {
    return {x: 0, y: 0};
  }
  const rect = displayCanvas.getBoundingClientRect();
  if (!rect || rect.width <= 0 || rect.height <= 0) {
    return {x: 0, y: 0};
  }
  const dprX = displayCanvas.width / rect.width;
  const dprY = displayCanvas.height / rect.height;
  const canvasPx = (clientX - rect.left) * dprX;
  const canvasPy = (clientY - rect.top) * dprY;
  const drawRect = getDisplayRect(displayCanvas.width, displayCanvas.height);
  return {
    x: ((canvasPx - drawRect.x) / Math.max(1, drawRect.w)) * LOGICAL_WIDTH,
    y: ((canvasPy - drawRect.y) / Math.max(1, drawRect.h)) * LOGICAL_HEIGHT,
  };
});

initInput(displayCanvas);
initTouchControls();
resizeDisplay();
window.addEventListener('resize', resizeDisplay);
setTypewriterBlipCallback(({speaker}) => playTextBlip(speaker));
setBeatClockProvider(getMusicBeatState);
hydrateBounceFromSave();
hydrateDialogueFromSave();

let savedData = loadSaveData();
setCrtEnabled(savedData.settings.crtEnabled);
setReduceEffects(savedData.settings.reduceEffects);
setShakeLevel(savedData.settings.shakeLevel);
setFlashReduced(savedData.settings.flashReduced);

const cutscenePlayer = new CutscenePlayer();

let screenState = savedData.seenCutscenes.includes('INTRO') ? 'title' : 'intro'; // 'intro' | 'title' | 'notice' | 'builder' | 'prologue' | 'play' | 'pause' | 'cutscene' | 'ending' | 'endscreen'
let introTimer = 0;
let introReturnTarget = null;
let pendingAfterNotice = null;
let noticeCursor = 0;
let titleCursor = 0;
let titleGuideOpen = false;
let guideRoomIndex = 0;
let guideScroll = 0;
let guideMaxScroll = 0;
let pauseCursor = 0;
let pauseView = 'main'; // 'main' | 'files' | 'cutscenes' | 'help' | 'options' | 'cards'
let filesCursor = 0;
let cutsceneCursor = 0;
let optionsCursor = 0;
let cardsCursor = 0;
let activeFileViewer = null; // { file, returnToPauseFiles }
let activeFileToast = null; // { text, timer }
let resetConfirmTimer = 0;
let secretClockLineFired = false;

let parkourSave = loadParkourSave(createDefaultCustomStages);
parkourSave.stages = parkourSave.stages.map((st, idx) => normalizeStageRecord(st, idx));
if (parkourSave.stages.length === 0) {
  parkourSave.stages = createDefaultCustomStages();
}
let parkourSession = null; // { mode: 'test'|'endless', pool, stageNumber, stagesCleared, runSeed, currentStage, stageIndex }
let builderToolIndex = 0;
let builderCursor = {col: 2, row: 10};
let builderPreviewWorld = null;
let builderNotice = null; // { text, color, timer }
let builderClearConfirm = 0;
let builderPaintMode = 'paint'; // 'paint' | 'erase'

let roomIndex = Math.min(savedData.progress.roomIndex, ROOMS.length - 1);
let currentRoomData = ALL_ROOMS[roomIndex];
initRoomBounce(currentRoomData);
let world = loadRoom(currentRoomData, false);
const player = createPlayer(world.spawn);
player.mutilation = getTotalBounces();

let lifeState = 'playing'; // 'playing' | 'freeze' | 'shatter' | 'patchcards' | 'break' | 'reform' | 'clear'
let stateTimer = 0;
let elapsedTime = 0;
let roomElapsedTime = 0;
let roomEnterDelayedFired = false;
let runTimeSeconds = 0;
let pendingBreakSwap = false;
let debugVisible = false;
let ghostDebugVisible = false;
let roomBreakCaptionTimer = 0;
let lastClearSummary = null; // { deaths, par, earnedMark, daeCount }
let patchCardState = null; // { choices, selected, timer, maxTime }
let deskDragState = null; // { idx, offX, offY }
let lastDeathCause = 'spike';
let ambientMoteTimer = 0;
let terminalTickTimer = 0;
let room4PlateNoticeShown = false;
let room4PlateSeenShown = false;
let room5GhostStepShown = false;
let room8GhostVisibleShown = false;
let room9C4Triggered = false;
let idleTimer = 0;
let idleLineFiredInRoom = false;
let lateNightLineFired = false;
let tabReturnWelcomeFired = false;
let tabAwayStart = 0;
let ceilingStuckTimer = 0;
let ceilingSparkTimer = 0;
let ceilingAutoResetCount = 0;
let lightSurgeTimer = 0;
let lightDeadLineFired = false;
let doorKnockCount = 0;
let ceilingBonkCount = 0;
let ceilingBonkLineFired = false;
let padLoopLineLevel = 0;
let ghostWaveCount = 0;
let emptyDraftPokeCount = 0;

function resetPlayInteractiveState({resetRoomCounters = false} = {}) {
  ceilingStuckTimer = 0;
  ceilingSparkTimer = 0;
  lightSurgeTimer = 0;
  if (resetRoomCounters) {
    ceilingAutoResetCount = 0;
    lightDeadLineFired = false;
    doorKnockCount = 0;
    ceilingBonkCount = 0;
    ceilingBonkLineFired = false;
    padLoopLineLevel = 0;
    ghostWaveCount = 0;
    emptyDraftPokeCount = 0;
  }
}

const visitedRoomsInRun = new Set();

// Playable C0 Prologue state
const C0_SEQUENCE = [
  {speaker: 'SYSTEM', text: 'LOADING DAE_BEST.SAV'},
  {speaker: 'SYSTEM', text: 'ROOM 9. DEATHS: 23. SAVED 02:14.'},
  {speaker: 'SYSTEM', text: 'SESSION ENDED BY USER.'},
  {speaker: 'SYSTEM', text: 'SAVE CORRUPT.'},
  {speaker: 'OPERATOR', text: 'Not that save.'},
  {speaker: 'SYSTEM', text: 'RESTORING BUILD 0.9.'},
  {speaker: 'OPERATOR', text: 'Start from the beginning. Arrows and space.'},
];

let prologuePhase = 'play'; // 'play' | 'sequence'
let prologueTimer = 0;
let prologueStepIdx = 0;
let prologueWorld = null;
let prologuePlayer = null;

let activeEnding = null; // { id, number, title, line, speaker }
let endingTimer = 0;

function queueStoryDialogue(entries) {
  const normalized = normalizeDialogueEntries(entries, dialogueVars());
  if (normalized.length > 0) {
    enqueueDialogue(normalized);
  }
}

function dialogueVars(extra = {}) {
  return {
    room: currentRoomData.name,
    deaths: getRoomDeaths(),
    totalBounces: getTotalBounces(),
    lifetimeBounces: getLifetimeBounces(),
    hasUnsentFile: hasCollectedFile('unsent'),
    ngPlus: isNgPlusActive(),
    ...extra,
  };
}

function getRoomMusicIntensity(roomData) {
  if (typeof roomData.musicIntensity === 'number') {
    return roomData.musicIntensity;
  }
  if (roomData.id === 9 || roomData.id === 104) {
    return 1.0;
  }
  if (roomData.id >= 7) {
    return 0.75;
  }
  if (roomData.id >= 4) {
    return 0.55;
  }
  return 0.35;
}

if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      tabAwayStart = Date.now();
      if (screenState === 'play' && getDeleteQueuePct() >= 30) {
        updateLeaveMeta({
          closedQueuePct: getDeleteQueuePct(),
          pausedNoticeShown: false,
        });
      }
    } else if (tabAwayStart > 0) {
      const awaySec = (Date.now() - tabAwayStart) / 1000;
      tabAwayStart = 0;
      if (awaySec >= 8 && screenState === 'play' && !tabReturnWelcomeFired) {
        tabReturnWelcomeFired = true;
        queueStoryDialogue({speaker: 'OPERATOR', text: 'Welcome back.'});
      }
    }
  });
}

function enterRoom(index, saveRoomProgress = true, {isRestart = false} = {}) {
  roomIndex = ((index % ALL_ROOMS.length) + ALL_ROOMS.length) % ALL_ROOMS.length;
  currentRoomData = ALL_ROOMS[roomIndex];
  if (saveRoomProgress && currentRoomData.id <= 10) {
    saveProgress(roomIndex, isNgPlusActive());
  }
  initRoomBounce(currentRoomData);
  setMusicIntensity(getRoomMusicIntensity(currentRoomData));
  clearDeathGhosts(world);
  world = loadRoom(currentRoomData, false);
  clearParticles();
  resetPlayer(player, world.spawn);
  player.mutilation = getTotalBounces();
  updatePlateDoorStates(world, player);
  activeFileToast = null;
  lastClearSummary = null;
  patchCardState = null;
  deskDragState = null;
  terminalTickTimer = 0;
  room4PlateNoticeShown = false;
  room4PlateSeenShown = false;
  room5GhostStepShown = false;
  room8GhostVisibleShown = false;
  room9C4Triggered = false;
  idleTimer = 0;
  idleLineFiredInRoom = false;
  resetPlayInteractiveState({resetRoomCounters: true});

  const isFirstAttempt = !visitedRoomsInRun.has(currentRoomData.id);
  visitedRoomsInRun.add(currentRoomData.id);
  initRoomDaeTrace(currentRoomData, isFirstAttempt);

  spawnReformParticles(
    world.spawn.x + player.w * 0.5,
    world.spawn.y + player.h * 0.5,
    DEATH_REFORM_TIME,
    getPalette().player,
    player.mutilation
  );
  playRespawn(player.mutilation);
  triggerTransientGlitch(0.45);
  lifeState = 'reform';
  stateTimer = DEATH_REFORM_TIME;
  roomElapsedTime = 0;
  roomEnterDelayedFired = false;

  if (
    currentRoomData.id === 7 &&
    !isRestart &&
    !loadSaveData().seenCutscenes.includes('C3')
  ) {
    startCutscene('C3', () => {
      screenState = 'play';
      updateDynamicBrowserMeta(getPalette());
    });
    return;
  }

  if (!isRestart) {
    const vars = dialogueVars();
    enqueueDialogue(
      getRoomEnterDialogue(currentRoomData.id, vars, currentRoomData)
    );
    enqueueDialogue(getMilestoneDialogue(getLifetimeBounces(), vars));
  }
  updateDynamicBrowserMeta(getPalette());
}

function startCutscene(id, onDone = null) {
  clearDialogue();
  const collected = loadCollectedFileIds().map((fid) => {
    const entry = getFileManagerEntries({excludeClockSecret: true}).find(
      (e) => e.id === fid
    );
    return entry ? entry.name : fid;
  });
  screenState = 'cutscene';
  cutscenePlayer.start(
    id,
    {
      collectedFileNames: collected,
      filesFound: getCollectedCount(),
      lifetimeDeaths: getLifetimeBounces(),
      room3Deaths: getRoom3RunDeaths(),
      alreadySent: loadSaveData().sendMeta.sent,
    },
    () => {
      if (typeof onDone === 'function') {
        onDone();
      } else {
        screenState = 'play';
      }
      updateDynamicBrowserMeta(getPalette());
    }
  );
  updateDynamicBrowserMeta(getPalette());
}

function startPrologue() {
  clearDialogue();
  prologuePhase = 'play';
  prologueTimer = 0;
  prologueStepIdx = 0;
  prologueWorld = loadRoom(ROOM_09, false);
  prologueWorld.chaser = loadRoom(
    {...ROOM_09, chaser: {startX: 12, speed: 68}},
    false
  ).chaser;
  prologuePlayer = createPlayer(prologueWorld.spawn);
  resetPlayer(prologuePlayer, prologueWorld.spawn);
  setMusicIntensity(1.0);
  screenState = 'prologue';
  updateDynamicBrowserMeta(getPalette());
}

function finishPrologue() {
  updateStoryFlags({prologuePlayed: true});
  markCutsceneSeen('C0');
  savedData = loadSaveData();
  visitedRoomsInRun.clear();
  enterRoom(0, true);
  screenState = 'play';
  updateDynamicBrowserMeta(getPalette());
}

function startNewRun(startIdx = 0, ngPlus = false, {isContinue = false} = {}) {
  parkourSession = null;
  setMusicEndingMode('normal');
  setNgPlusActive(ngPlus);
  runTimeSeconds = 0;
  clearDialogue();
  visitedRoomsInRun.clear();
  if (!isContinue) {
    updateEndingState({deletedFiles: false});
    if (!ngPlus) {
      updateStoryFlags({operatorSilent: false});
    }
  }
  savedData = loadSaveData();

  if (!isContinue && !ngPlus && startIdx === 0 && !savedData.storyFlags.prologuePlayed) {
    startPrologue();
    return;
  }

  enterRoom(startIdx, true);
  screenState = 'play';
  updateDynamicBrowserMeta(getPalette());

  if (isContinue && savedData.leaveMeta.closedQueuePct >= 30 && !savedData.leaveMeta.pausedNoticeShown) {
    const pct = savedData.leaveMeta.closedQueuePct;
    updateLeaveMeta({pausedNoticeShown: true});
    queueStoryDialogue({
      speaker: 'OPERATOR',
      text: `you closed at ${pct}%. paused the queue.`,
    });
  }
}

function maybeShowPhotosensitivityNotice(proceedFn) {
  savedData = loadSaveData();
  if (savedData.settings.photosensitivitySeen) {
    proceedFn();
    return;
  }
  pendingAfterNotice = proceedFn;
  noticeCursor = 0;
  setBuilderHotkeysActive(false);
  clearTransientInputs();
  screenState = 'notice';
  updateDynamicBrowserMeta(getPalette());
}

function getActiveBuilderStage() {
  if (!Array.isArray(parkourSave.stages) || parkourSave.stages.length === 0) {
    parkourSave.stages = createDefaultCustomStages();
  }
  parkourSave.activeStageIndex = Math.max(
    0,
    Math.min(parkourSave.stages.length - 1, parkourSave.activeStageIndex || 0)
  );
  return parkourSave.stages[parkourSave.activeStageIndex];
}

function persistParkourSave() {
  saveParkourData(parkourSave);
}

function refreshBuilderPreview() {
  const stage = getActiveBuilderStage();
  builderPreviewWorld = previewParkourWorld(stage);
  const spawnTile = builderPreviewWorld.spawn
    ? {
        col: Math.max(1, Math.min(GRID_COLS - 2, Math.floor(builderPreviewWorld.spawn.x / TILE_SIZE))),
        row: Math.max(
          1,
          Math.min(GRID_ROWS - 2, Math.floor((builderPreviewWorld.spawn.y - GRID_OFFSET_Y) / TILE_SIZE))
        ),
      }
    : {col: 2, row: 10};
  if (
    builderCursor.col < 1 ||
    builderCursor.col >= GRID_COLS - 1 ||
    builderCursor.row < 1 ||
    builderCursor.row >= GRID_ROWS - 1
  ) {
    builderCursor = spawnTile;
  }
}

function setBuilderNotice(text, color = '#33ff88', duration = 1.6) {
  builderNotice = {text, color, timer: duration};
}

function openParkourBuilder(noticeText = null) {
  parkourSession = null;
  clearDialogue();
  clearParticles();
  resetScreenShake();
  clearTransientInputs();
  builderClearConfirm = 0;
  refreshBuilderPreview();
  if (noticeText) {
    setBuilderNotice(noticeText, '#33ff88', 1.8);
  }
  screenState = 'builder';
  setBuilderHotkeysActive(true);
  updateDynamicBrowserMeta(getPalette());
}

function pickEndlessStageForNumber(stageNumber, pool, runSeedVal) {
  const stages = parkourSave.stages;
  const customCount = stages.length;
  if (pool === 'custom' && customCount > 0) {
    const idx = (stageNumber - 1) % customCount;
    return {stage: stages[idx], source: 'custom', customIndex: idx};
  }
  if (pool === 'mix' && customCount > 0) {
    // Alternate custom stages and fresh procedural courses endlessly
    if (stageNumber % 2 === 1) {
      const idx = Math.floor((stageNumber - 1) / 2) % customCount;
      return {stage: stages[idx], source: 'custom', customIndex: idx};
    }
  }
  return {
    stage: generateEndlessParkourStage(stageNumber, runSeedVal),
    source: 'procedural',
    customIndex: -1,
  };
}

function enterParkourRoom(stage, {mode = 'endless', stageNumber = 1, isRestart = false} = {}) {
  setBuilderHotkeysActive(false);
  clearTransientInputs();
  clearDialogue();
  const roomData = toPlayableParkourRoom(stage, {stageNumber, mode});
  currentRoomData = roomData;
  initRoomBounce(currentRoomData);
  setMusicIntensity(getRoomMusicIntensity(currentRoomData));
  clearDeathGhosts(world);
  world = loadRoom(currentRoomData, false);
  clearParticles();
  resetPlayer(player, world.spawn);
  player.mutilation = getParkourDeaths();
  updatePlateDoorStates(world, player);
  activeFileToast = null;
  lastClearSummary = null;
  patchCardState = null;
  deskDragState = null;
  terminalTickTimer = 0;
  idleTimer = 0;
  idleLineFiredInRoom = false;
  resetPlayInteractiveState({resetRoomCounters: true});
  hideDaeTrace();

  spawnReformParticles(
    world.spawn.x + player.w * 0.5,
    world.spawn.y + player.h * 0.5,
    isRestart ? 0.1 : DEATH_REFORM_TIME,
    getPalette().player,
    player.mutilation
  );
  playRespawn(player.mutilation);
  triggerTransientGlitch(0.32);
  lifeState = 'reform';
  stateTimer = isRestart ? 0.08 : DEATH_REFORM_TIME;
  roomElapsedTime = 0;
  roomEnterDelayedFired = true;
  screenState = 'play';
  updateDynamicBrowserMeta(getPalette());
}

function startParkourTest(stageIndex = parkourSave.activeStageIndex) {
  parkourSave.activeStageIndex = Math.max(0, Math.min(parkourSave.stages.length - 1, stageIndex));
  const stage = getActiveBuilderStage();
  const check = validateParkourGrid(stage.grid);
  if (!check.valid) {
    playUiError();
    setBuilderNotice(check.reason, '#ff5577', 2.2);
    return;
  }
  const beginTest = () => {
    resetParkourDeaths();
    resetScreenShake();
    runTimeSeconds = 0;
    parkourSession = {
      mode: 'test',
      pool: parkourSave.poolMode,
      stageNumber: 1,
      stagesCleared: 0,
      runSeed: Date.now() >>> 0 || 0x5f3759df,
      currentStage: stage,
      stageIndex: parkourSave.activeStageIndex,
    };
    enterParkourRoom(stage, {mode: 'test', stageNumber: 1});
  };
  maybeShowPhotosensitivityNotice(beginTest);
}

function startEndlessParkourRun(pool = parkourSave.poolMode) {
  const beginEndless = () => {
    resetParkourDeaths();
    resetScreenShake();
    runTimeSeconds = 0;
    const runSeedVal = (Date.now() ^ 0x9e3779b1) >>> 0 || 0x5f3759df;
    const firstPick = pickEndlessStageForNumber(1, pool, runSeedVal);
    parkourSession = {
      mode: 'endless',
      pool,
      stageNumber: 1,
      stagesCleared: 0,
      runSeed: runSeedVal,
      currentStage: firstPick.stage,
      stageIndex: firstPick.customIndex,
    };
    enterParkourRoom(firstPick.stage, {mode: 'endless', stageNumber: 1});
  };
  maybeShowPhotosensitivityNotice(beginEndless);
}

function openCurrentParkourStageInBuilder() {
  if (parkourSession?.currentStage) {
    if (parkourSession.mode === 'test' && parkourSession.stageIndex >= 0) {
      parkourSave.activeStageIndex = Math.min(
        parkourSave.stages.length - 1,
        parkourSession.stageIndex
      );
      openParkourBuilder();
      return;
    }
    const existingIdx = parkourSave.stages.findIndex(
      (s) => s.id === parkourSession.currentStage.id
    );
    if (existingIdx >= 0) {
      parkourSave.activeStageIndex = existingIdx;
      openParkourBuilder();
      return;
    }
    const cloned = normalizeStageRecord(
      {
        ...parkourSession.currentStage,
        id: `custom_${Date.now()}`,
        updatedAt: Date.now(),
      },
      parkourSave.stages.length
    );
    parkourSave.stages.push(cloned);
    parkourSave.activeStageIndex = parkourSave.stages.length - 1;
    persistParkourSave();
    openParkourBuilder('CLONED TO SLOTS');
    return;
  }
  openParkourBuilder();
}

function triggerEnding(id) {
  clearDialogue();
  hideDaeTrace();
  const normalizedId =
    id === 'let_go' || id === 'delete'
      ? 'let_go'
      : id === 'keep_bouncing' || id === 'keep_running'
        ? 'keep_bouncing'
        : 'send';

  const unlocked = unlockEndingInSave(normalizedId);
  savedData = loadSaveData();
  savedData.endings = unlocked;

  if (normalizedId === 'let_go') {
    const motifSnapshot = getDeathMotif();
    clearCollectedFiles();
    resetRunSaveData();
    resetRunBounceState();
    setDeathMotif(motifSnapshot);
    updateEndingState({
      lastEnding: 'let_go',
      deletedFiles: true,
    });
    savedData = loadSaveData();
    setMusicEndingMode('e1_drop');
    activeEnding = {
      id: 'let_go',
      number: 1,
      title: 'DELETE',
      speaker: 'OPERATOR',
      line: 'Thanks for playing. Seriously.',
    };
    startCutscene('E1', () => {
      clearDeathMotif();
      stopMusic();
      setMusicEndingMode('normal');
      endingTimer = ENDING_ANIM_TIME;
      screenState = 'ending';
    });
    return;
  }

  if (normalizedId === 'keep_bouncing') {
    setMusicEndingMode('normal');
    triggerCleanMusicMoment(3.0);
    triggerTransientGlitch(0.7);
    updateStoryFlags({operatorSilent: true});
    updateEndingState({
      lastEnding: 'keep_bouncing',
      deletedFiles: false,
      keepRunningStartedAt: Date.now(),
    });
    savedData = loadSaveData();
    activeEnding = {
      id: 'keep_bouncing',
      number: 2,
      title: 'KEEP RUNNING',
      speaker: 'OPERATOR',
      line: "Now I don't have to remember.",
    };
    startCutscene('E2', () => {
      endingTimer = ENDING_ANIM_TIME;
      screenState = 'ending';
    });
    return;
  }

  // E3: SEND
  const collectedIds = loadCollectedFileIds();
  const deathsForSend = getLifetimeBounces();
  const replyText =
    collectedIds.length >= 9
      ? "wait it's still up"
      : collectedIds.length >= 4
        ? 'send me the link'
        : 'which room did you get to';

  setMusicEndingMode('e3_resolve');
  triggerCleanMusicMoment(4.0);
  markSendEndingCompleted();
  updateEndingState({
    lastEnding: 'send',
    deletedFiles: false,
    sendReply: replyText,
    sendDeaths: deathsForSend,
  });
  savedData = loadSaveData();
  activeEnding = {
    id: 'send',
    number: 3,
    title: 'SEND',
    speaker: 'DAE',
    line: `dae: ${replyText}`,
  };
  startCutscene('E3', () => {
    endingTimer = ENDING_ANIM_TIME;
    screenState = 'ending';
  });
}

function triggerDeath(cause = 'spike') {
  if (!parkourSession && currentRoomData.id === 10) {
    if (world.terminal && world.terminal.disabled) {
      triggerEnding('let_go');
      return;
    }
  }
  lastDeathCause = cause || 'spike';
  player.lastCause = lastDeathCause;
  recordDeathEcho(player.x, player.y);
  const currentRunDeaths = parkourSession ? getParkourDeaths() : getTotalBounces();
  const incomingRunDeaths = Math.max(currentRunDeaths, player.mutilation || 0) + 1;
  const incomingRoomDeaths = Math.max(getRoomTotalDeaths(), getRoomDeaths()) + 1;
  const incomingInstability = Math.min(100, getBounceMeter() + 15);
  triggerTransientGlitch(0.85 + Math.min(0.65, incomingRunDeaths * 0.03));
  triggerDeathScreenShake(incomingRunDeaths, {
    phase: 'impact',
    roomDeaths: incomingRoomDeaths,
    instability: incomingInstability,
    cause: lastDeathCause,
  });
  triggerScreenFlash(
    0.3,
    lastDeathCause === 'sweeper' ? '#ffffff' : getPalette().spike
  );
  playDeath(lastDeathCause, player.mutilation || 0);
  lifeState = 'freeze';
  stateTimer = DEATH_FREEZE_TIME;
}

function triggerRoomClear() {
  if (!parkourSession && currentRoomData.id === 10) {
    triggerEnding('keep_bouncing');
    return;
  }
  clearDeathGhosts(world);
  hideDaeTrace();
  const clearInfo = onRoomClear();

  if (parkourSession) {
    if (parkourSession.mode === 'test') {
      const targetStage = parkourSave.stages[parkourSession.stageIndex];
      if (targetStage) {
        targetStage.tested = true;
        persistParkourSave();
      }
      lastClearSummary = {
        deaths: clearInfo.deaths,
        par: null,
        earnedMark: true,
        parkourLabel: 'TEST CLEARED',
      };
    } else {
      parkourSession.stagesCleared += 1;
      parkourSave.totalClears = (parkourSave.totalClears || 0) + 1;
      if (parkourSession.stagesCleared > (parkourSave.bestStreak || 0)) {
        parkourSave.bestStreak = parkourSession.stagesCleared;
      }
      persistParkourSave();
      lastClearSummary = {
        deaths: clearInfo.deaths,
        par: null,
        earnedMark: parkourSession.stagesCleared >= parkourSave.bestStreak,
        parkourLabel: `STAGE ${parkourSession.stageNumber} CLEAR`,
      };
    }
    triggerCleanMusicMoment(1.1);
    playRoomClear();
    spawnExitResolveBurst(
      player.x + player.w * 0.5,
      player.y + player.h * 0.5,
      getPalette().edge
    );
    triggerScreenFlash(0.22, getPalette().edge);
    triggerTransientGlitch(0.4);
    lifeState = 'clear';
    stateTimer = 0.78;
    return;
  }

  const markMatch = currentRoomData.daeMarks?.[0]?.count ?? null;
  lastClearSummary = {
    deaths: clearInfo.deaths,
    par: clearInfo.par,
    earnedMark: clearInfo.earnedMark,
    daeCount: markMatch,
  };
  triggerCleanMusicMoment(1.6);
  playRoomClear();
  spawnExitResolveBurst(
    player.x + player.w * 0.5,
    player.y + player.h * 0.5,
    getPalette().edge
  );
  triggerScreenFlash(0.22, getPalette().edge);
  triggerTransientGlitch(0.5);
  enqueueDialogue(
    getRoomClearDialogue(currentRoomData.id, dialogueVars(), currentRoomData)
  );
  lifeState = 'clear';
  stateTimer = ROOM_CLEAR_TIME;
}

function checkTerminalHold(dt, inputState) {
  if (!world.terminal || world.terminal.disabled) {
    return;
  }
  const t = world.terminal;
  const near =
    player.x + player.w > t.x - 6 &&
    player.x < t.x + t.w + 6 &&
    player.y + player.h > t.y - 6 &&
    player.y < t.y + t.h + 8;
  if (near && inputState.interactHeld) {
    t.progress = Math.min(1, (t.progress || 0) + dt / 2.0);
    terminalTickTimer -= dt;
    if (terminalTickTimer <= 0) {
      terminalTickTimer = 0.18;
      playTerminalTick(t.progress);
      spawnTerminalSiphonFx(player, t);
    }
    if (t.progress >= 1) {
      t.disabled = true;
      playTerminalDisable();
      spawnExitResolveBurst(t.x + t.w * 0.5, t.y + t.h * 0.5, '#ff5577');
      triggerScreenShake(3.2, 0.25);
      triggerScreenFlash(0.32, '#ff5577');
      enqueueDialogue({speaker: 'SYSTEM', text: 'RESPAWN() DISABLED.'});
    }
  } else {
    t.progress = Math.max(0, (t.progress || 0) - dt * 1.8);
    terminalTickTimer = 0;
  }
}

function checkSendDoorHit() {
  if (currentRoomData.id !== 10 || !world.sendDoor) {
    return false;
  }
  const sd = world.sendDoor;
  return (
    player.x < sd.x + sd.w &&
    player.x + player.w > sd.x &&
    player.y < sd.y + sd.h &&
    player.y + player.h > sd.y
  );
}

function updateDeskWindowsInput(dt) {
  if (!world.windows || world.windows.length === 0) {
    return;
  }
  const ptr = getPointerState();
  if (ptr.justDown) {
    let hitAny = false;
    for (let i = world.windows.length - 1; i >= 0; i--) {
      const win = world.windows[i];
      if (win.closed) {
        if (
          ptr.x >= win.x &&
          ptr.x <= win.x + win.w &&
          ptr.y >= win.y &&
          ptr.y <= win.y + 10
        ) {
          world.focusedWindowIdx = i;
          toggleDeskWindowClosed(world, i, player);
          playWindowClose(win.closed);
          hitAny = true;
          break;
        }
        continue;
      }
      if (
        ptr.x >= win.x &&
        ptr.x <= win.x + win.w &&
        ptr.y >= win.y &&
        ptr.y <= win.y + win.h
      ) {
        world.focusedWindowIdx = i;
        hitAny = true;
        const bx = win.x + win.w - 9;
        const by = win.y;
        if (win.closable && ptr.x >= bx && ptr.y <= by + 9) {
          toggleDeskWindowClosed(world, i, player);
          playWindowClose(win.closed);
        } else if (win.draggable) {
          playWindowGrab();
          deskDragState = {
            idx: i,
            offX: ptr.x - win.x,
            offY: ptr.y - win.y,
          };
        }
        break;
      }
    }
    if (hitAny) {
      const ev = updatePlateDoorStates(world, player);
      emitPlateDoorFx(ev);
    }
  }
  if (ptr.down && deskDragState) {
    moveDeskWindow(
      world,
      deskDragState.idx,
      ptr.x - deskDragState.offX,
      ptr.y - deskDragState.offY,
      player
    );
    const ev = updatePlateDoorStates(world, player);
    emitPlateDoorFx(ev);
  }
  if (!ptr.down || ptr.justUp) {
    deskDragState = null;
  }

  const winKeys = getWindowKeyControls();
  if (winKeys.cycle) {
    world.focusedWindowIdx = (world.focusedWindowIdx + 1) % world.windows.length;
    playUiMove();
  }
  if (winKeys.closeToggle) {
    if (toggleDeskWindowClosed(world, world.focusedWindowIdx, player)) {
      const win = world.windows[world.focusedWindowIdx];
      playWindowClose(Boolean(win?.closed));
      const ev = updatePlateDoorStates(world, player);
      emitPlateDoorFx(ev);
    } else {
      playUiError();
    }
  }
  if (winKeys.nudgeX !== 0 || winKeys.nudgeY !== 0) {
    const win = world.windows[world.focusedWindowIdx];
    if (win && !win.closed) {
      moveDeskWindow(
        world,
        world.focusedWindowIdx,
        win.x + winKeys.nudgeX * 110 * dt,
        win.y + winKeys.nudgeY * 110 * dt,
        player
      );
      const ev = updatePlateDoorStates(world, player);
      emitPlateDoorFx(ev);
    }
  }
}

function pointInRect(ptr, x, y, w, h) {
  return ptr.x >= x && ptr.x <= x + w && ptr.y >= y && ptr.y <= y + h;
}

function drawUiButton(ctx, x, y, w, h, label, palette, opts = {}) {
  const {
    active = false,
    fill = active ? '#13241c' : '#091018',
    border = active ? '#ffffff' : palette?.edge || '#33ff88',
    textColor = active ? '#ffffff' : '#d9ffea',
    fontSize = 4.8,
  } = opts;
  ctx.save();
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = border;
  ctx.lineWidth = active ? 0.9 : 0.65;
  ctx.strokeRect(x, y, w, h);
  ctx.font = `700 ${fontSize}px ${FONT_FAMILY}`;
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w * 0.5, y + h * 0.5 + fontSize * 0.36);
  ctx.restore();
}

function activatePauseMainItem(idx) {
  pauseCursor = idx;
  if (parkourSession) {
    if (pauseCursor === 0) {
      playUiSelect();
      screenState = 'play';
    } else if (pauseCursor === 1) {
      const mutedNow = toggleMute();
      if (!mutedNow) {
        playUiSelect();
      }
    } else if (pauseCursor === 2) {
      setMasterVolume(getMasterVolume() >= 0.95 ? 0.2 : getMasterVolume() + 0.2);
      playUiSelect();
    } else if (pauseCursor === 3) {
      playUiSelect();
      clearDeathGhosts(world);
      enterParkourRoom(parkourSession.currentStage, {
        mode: parkourSession.mode,
        stageNumber: parkourSession.stageNumber,
        isRestart: true,
      });
    } else if (pauseCursor === 4) {
      playUiSelect();
      pauseView = 'main';
      openCurrentParkourStageInBuilder();
    } else if (pauseCursor === 5) {
      playUiSelect();
      pauseView = 'options';
      optionsCursor = 0;
    } else if (pauseCursor === 6) {
      playUiBack();
      parkourSession = null;
      pauseView = 'main';
      titleCursor = 0;
      screenState = 'title';
      updateDynamicBrowserMeta(getPalette());
    }
    return;
  }

  if (pauseCursor === 0) {
    playUiSelect();
    screenState = 'play';
  } else if (pauseCursor === 1) {
    const mutedNow = toggleMute();
    if (!mutedNow) {
      playUiSelect();
    }
  } else if (pauseCursor === 2) {
    setMasterVolume(getMasterVolume() >= 0.95 ? 0.2 : getMasterVolume() + 0.2);
    playUiSelect();
  } else if (pauseCursor === 3) {
    playUiSelect();
    pauseView = 'files';
    filesCursor = 0;
  } else if (pauseCursor === 4) {
    playUiSelect();
    pauseView = 'cutscenes';
    cutsceneCursor = 0;
  } else if (pauseCursor === 5) {
    playUiSelect();
    pauseView = 'help';
  } else if (pauseCursor === 6) {
    playUiSelect();
    pauseView = 'options';
    optionsCursor = 0;
  } else if (pauseCursor === 7) {
    playUiSelect();
    clearDeathGhosts(world);
    enterRoom(roomIndex, false, {isRestart: true});
    screenState = 'play';
  } else if (pauseCursor === 8) {
    resetAllSaveData();
    resetBounceState();
    setMusicEndingMode('normal');
    resetDialogueState();
    clearCollectedFiles();
    clearDialogue();
    clearDeathGhosts(world);
    clearDeathEchoes();
    resetScreenShake();
    player.mutilation = 0;
    player.lastCause = null;
    secretClockLineFired = false;
    savedData = loadSaveData();
    roomIndex = 0;
    titleCursor = 0;
    pauseView = 'main';
    activeFileViewer = null;
    resetConfirmTimer = 0;
    playUiError();
    screenState = 'title';
  }
}

function activatePauseOptionItem(idx) {
  optionsCursor = idx;
  const canEditCards =
    !parkourSession &&
    (isNgPlusActive() || (loadSaveData().runStats?.clearedRoomIds?.length || 0) > 0);
  playUiSelect();
  if (optionsCursor === 0) {
    const nextCrt = toggleCrtEnabled();
    savedData = {...savedData, settings: updateSettings({crtEnabled: nextCrt})};
  } else if (optionsCursor === 1) {
    const nextRed = toggleReduceEffects();
    savedData = {...savedData, settings: updateSettings({reduceEffects: nextRed})};
  } else if (optionsCursor === 2) {
    const nextShake = cycleShakeLevel();
    savedData = {...savedData, settings: updateSettings({shakeLevel: nextShake})};
  } else if (optionsCursor === 3) {
    const nextFlash = toggleFlashReduced();
    savedData = {...savedData, settings: updateSettings({flashReduced: nextFlash})};
  } else if (optionsCursor === 4) {
    const cur = loadSaveData().settings.fastRespawn;
    savedData = {...savedData, settings: updateSettings({fastRespawn: !cur})};
  } else if (optionsCursor === 5) {
    const curTouch = savedData.settings.touchControls || 'auto';
    const nextTouch =
      curTouch === 'auto' ? 'on' : curTouch === 'on' ? 'off' : 'auto';
    savedData = {...savedData, settings: updateSettings({touchControls: nextTouch})};
    syncTouchControlsUi(nextTouch, {screenState});
  } else if (optionsCursor === 6 && canEditCards) {
    pauseView = 'cards';
    cardsCursor = 0;
  }
}

function adjustCardTraitValue(idx, dir) {
  cardsCursor = idx;
  const trait = EDITABLE_TRAITS[cardsCursor];
  if (!trait || !trait.editable) {
    return;
  }
  const overrides = getCustomTraitOverrides();
  const defVal = trait.id === 'hazards_2x' ? 2 : 0.5;
  const curVal = overrides[trait.id] ?? defVal;
  const delta = dir > 0 ? trait.editable.step : -trait.editable.step;
  const nextVal = Math.max(
    trait.editable.min,
    Math.min(
      trait.editable.max,
      Math.round((curVal + delta) * 100) / 100
    )
  );
  setCustomTraitOverride(trait.id, nextVal);
  updateSettings({editableCards: getCustomTraitOverrides()});
  playUiMove();
}

function updatePauseMenu() {
  const ptr = getPointerState();

  if (activeFileViewer) {
    if (consumeDialogueAdvance(true) || consumePauseToggle() || consumeCanvasTap()) {
      playUiBack();
      activeFileViewer = null;
      consumeJumpBuffer();
    }
    return;
  }

  if (pauseView === 'files') {
    const entries = getFileManagerEntries();
    if (filesCursor >= entries.length) {
      filesCursor = Math.max(0, entries.length - 1);
    }
    const openFile = (idx) => {
      filesCursor = idx;
      const selected = entries[filesCursor];
      if (selected && !selected.locked) {
        playUiSelect();
        activeFileViewer = {file: selected, returnToPauseFiles: true};
      } else {
        playUiError();
      }
    };
    if (ptr.justDown) {
      if (
        pointInRect(ptr, 222, 21, 60, 11) ||
        !pointInRect(ptr, 28, 18, 264, 144)
      ) {
        playUiBack();
        pauseView = 'main';
        return;
      }
      if (pointInRect(ptr, 158, 21, 60, 11)) {
        openFile(filesCursor);
        return;
      }
      for (let i = 0; i < entries.length; i++) {
        if (pointInRect(ptr, 34, 40 + i * 11, 252, 10.8)) {
          openFile(i);
          return;
        }
      }
    }
    if (consumePauseToggle()) {
      playUiBack();
      pauseView = 'main';
      return;
    }
    const menu = consumeMenuInputs();
    if (entries.length === 0) {
      if (menu.confirm) {
        playUiError();
      }
      return;
    }
    if (menu.up) {
      filesCursor = (filesCursor - 1 + entries.length) % entries.length;
      playUiMove();
    } else if (menu.down) {
      filesCursor = (filesCursor + 1) % entries.length;
      playUiMove();
    } else if (menu.confirm) {
      openFile(filesCursor);
    }
    return;
  }

  if (pauseView === 'cutscenes') {
    const seen = loadSaveData().seenCutscenes;
    const playCutsceneIdx = (idx) => {
      cutsceneCursor = idx;
      const target = CUTSCENE_LABELS[cutsceneCursor];
      if (target && seen.includes(target.id)) {
        playUiSelect();
        if (target.id === 'INTRO') {
          introTimer = 0;
          introReturnTarget = 'pause';
          clearTransientInputs();
          screenState = 'intro';
          updateDynamicBrowserMeta(getPalette());
        } else if (target.id === 'C0') {
          startPrologue();
        } else {
          startCutscene(target.id, () => {
            screenState = 'pause';
            pauseView = 'cutscenes';
          });
        }
      } else {
        playUiError();
      }
    };
    if (ptr.justDown) {
      if (
        pointInRect(ptr, 206, 23, 60, 11) ||
        !pointInRect(ptr, 44, 20, 232, 140)
      ) {
        playUiBack();
        pauseView = 'main';
        return;
      }
      if (pointInRect(ptr, 144, 23, 58, 11)) {
        playCutsceneIdx(cutsceneCursor);
        return;
      }
      for (let i = 0; i < CUTSCENE_LABELS.length; i++) {
        if (pointInRect(ptr, 50, 42 + i * 11.4, 220, 11)) {
          playCutsceneIdx(i);
          return;
        }
      }
    }
    if (consumePauseToggle()) {
      playUiBack();
      pauseView = 'main';
      return;
    }
    const menu = consumeMenuInputs();
    if (menu.up) {
      cutsceneCursor = (cutsceneCursor - 1 + CUTSCENE_LABELS.length) % CUTSCENE_LABELS.length;
      playUiMove();
    } else if (menu.down) {
      cutsceneCursor = (cutsceneCursor + 1) % CUTSCENE_LABELS.length;
      playUiMove();
    } else if (menu.confirm) {
      playCutsceneIdx(cutsceneCursor);
    }
    return;
  }

  if (pauseView === 'help') {
    if (consumePauseToggle() || consumeDialogueAdvance(true) || consumeCanvasTap()) {
      playUiBack();
      pauseView = 'main';
    }
    return;
  }

  if (pauseView === 'options') {
    const canEditCards =
      !parkourSession &&
      (isNgPlusActive() || (loadSaveData().runStats?.clearedRoomIds?.length || 0) > 0);
    const totalOpts = canEditCards ? 7 : 6;
    if (optionsCursor >= totalOpts) {
      optionsCursor = 0;
    }
    if (ptr.justDown) {
      if (
        pointInRect(ptr, 204, 21, 60, 11) ||
        !pointInRect(ptr, 48, 18, 224, 144)
      ) {
        playUiBack();
        pauseView = 'main';
        return;
      }
      for (let i = 0; i < totalOpts; i++) {
        if (pointInRect(ptr, 56, 43 + i * 16, 208, 14)) {
          activatePauseOptionItem(i);
          return;
        }
      }
    }
    if (consumePauseToggle()) {
      playUiBack();
      pauseView = 'main';
      return;
    }
    const menu = consumeMenuInputs();
    if (menu.up) {
      optionsCursor = (optionsCursor - 1 + totalOpts) % totalOpts;
      playUiMove();
    } else if (menu.down) {
      optionsCursor = (optionsCursor + 1) % totalOpts;
      playUiMove();
    } else if (menu.confirm || menu.left || menu.right) {
      activatePauseOptionItem(optionsCursor);
    }
    return;
  }

  if (pauseView === 'cards') {
    if (ptr.justDown) {
      if (
        pointInRect(ptr, 202, 33, 60, 11) ||
        !pointInRect(ptr, 48, 30, 224, 120)
      ) {
        playUiBack();
        pauseView = 'options';
        return;
      }
      for (let i = 0; i < EDITABLE_TRAITS.length; i++) {
        const ry = 61 + i * 18;
        if (pointInRect(ptr, 195, ry, 15, 13)) {
          adjustCardTraitValue(i, -1);
          return;
        }
        if (pointInRect(ptr, 247, ry, 15, 13)) {
          adjustCardTraitValue(i, 1);
          return;
        }
        if (pointInRect(ptr, 54, ry, 140, 14)) {
          cardsCursor = i;
          playUiMove();
          return;
        }
      }
    }
    if (consumePauseToggle()) {
      playUiBack();
      pauseView = 'options';
      return;
    }
    const menu = consumeMenuInputs();
    if (menu.up) {
      cardsCursor = (cardsCursor - 1 + EDITABLE_TRAITS.length) % EDITABLE_TRAITS.length;
      playUiMove();
    } else if (menu.down) {
      cardsCursor = (cardsCursor + 1) % EDITABLE_TRAITS.length;
      playUiMove();
    } else if (menu.left || menu.right) {
      adjustCardTraitValue(cardsCursor, menu.right ? 1 : -1);
    }
    return;
  }

  const totalItems = parkourSession ? 7 : 9;
  if (pauseCursor >= totalItems) {
    pauseCursor = 0;
  }
  if (ptr.justDown) {
    if (
      pointInRect(ptr, 180, 20, 58, 11) ||
      !pointInRect(ptr, 72, 16, 176, 148)
    ) {
      playUiBack();
      screenState = 'play';
      return;
    }
    if (pointInRect(ptr, 208, 60, 14, 11)) {
      pauseCursor = 2;
      setMasterVolume(getMasterVolume() - 0.1);
      playUiMove();
      return;
    }
    if (pointInRect(ptr, 224, 60, 14, 11)) {
      pauseCursor = 2;
      setMasterVolume(getMasterVolume() + 0.1);
      playUiMove();
      return;
    }
    for (let i = 0; i < totalItems; i++) {
      if (pointInRect(ptr, 78, 37.5 + i * 11.5, 164, 11)) {
        activatePauseMainItem(i);
        return;
      }
    }
  }

  if (consumePauseToggle()) {
    playUiBack();
    screenState = 'play';
    return;
  }

  const menu = consumeMenuInputs();

  if (menu.up) {
    pauseCursor = (pauseCursor - 1 + totalItems) % totalItems;
    playUiMove();
  } else if (menu.down) {
    pauseCursor = (pauseCursor + 1) % totalItems;
    playUiMove();
  }

  if (pauseCursor === 2) {
    if (menu.left) {
      setMasterVolume(getMasterVolume() - 0.1);
      playUiMove();
    } else if (menu.right) {
      setMasterVolume(getMasterVolume() + 0.1);
      playUiMove();
    }
  }

  if (!menu.confirm) {
    return;
  }

  activatePauseMainItem(pauseCursor);
}

function emitPlateDoorFx(ev) {
  if (!ev) {
    return;
  }
  for (let i = 0; i < ev.plateEvents.length; i++) {
    const item = ev.plateEvents[i];
    if (item.pressed) {
      playPlatePress();
    } else {
      playPlateRelease();
    }
    spawnPlateFx(item.plate, item.pressed);
  }
  for (let i = 0; i < ev.doorEvents.length; i++) {
    const item = ev.doorEvents[i];
    if (item.open) {
      playDoorOpen();
      triggerScreenShake(1.2, 0.08);
    } else {
      playDoorClose();
      triggerScreenShake(1.5, 0.08);
    }
    spawnDoorFx(item.door, item.open);
  }
}

function getTitleOptions() {
  const deletedBlocked =
    savedData.endingState?.lastEnding === 'let_go' &&
    Boolean(savedData.endingState?.deletedFiles);
  const hasProgress =
    !deletedBlocked &&
    (savedData.progress.roomIndex > 0 ||
      savedData.totalBounces > 0 ||
      savedData.progress.ngPlus);
  return hasProgress
    ? ['CONTINUE', 'NEW RUN', 'GUIDE', 'CUSTOM LEVEL BUILDER', 'RESET ALL']
    : ['NEW RUN', 'GUIDE', 'CUSTOM LEVEL BUILDER', 'RESET ALL'];
}

function getTitleRowRect(index, totalCount) {
  const step = totalCount >= 5 ? 9.0 : 10.2;
  const h = totalCount >= 5 ? 8.0 : 9.0;
  const y0 = 61.5;
  return {
    x: 74,
    y: y0 + index * step,
    w: 172,
    h,
    step,
  };
}

const STAGE_PRESET_NAMES = [
  'NEON HOP',
  'LASER VAULT',
  'NULL STEP',
  'PULSE RIDGE',
  'SPIKE PIT',
  'SKY CLIMB',
  'BYTE BRIDGE',
  'ECHO RUN',
];

const BUILDER_PREVIEW_X = 75;
const BUILDER_PREVIEW_Y = 21;
const BUILDER_PREVIEW_W = 240;
const BUILDER_PREVIEW_H = 135;

function builderPointerToTile(px, py) {
  const col = Math.max(
    1,
    Math.min(GRID_COLS - 2, Math.floor((px - BUILDER_PREVIEW_X) / 12))
  );
  const worldY = (py - BUILDER_PREVIEW_Y) / 0.75;
  const row = Math.max(
    1,
    Math.min(GRID_ROWS - 2, Math.floor((worldY - GRID_OFFSET_Y) / TILE_SIZE))
  );
  return {col, row};
}

function applyBuilderTile(col, row, ch, silent = false) {
  const stage = getActiveBuilderStage();
  const res = paintGridTile(stage.grid, col, row, ch);
  if (res.changed) {
    stage.grid = res.grid;
    stage.tested = false;
    stage.updatedAt = Date.now();
    persistParkourSave();
    refreshBuilderPreview();
    if (!silent) {
      playUiMove();
    }
  }
  return res.changed;
}

function cycleBuilderSlot(delta) {
  const len = parkourSave.stages.length;
  if (len <= 0) {
    return;
  }
  parkourSave.activeStageIndex = (parkourSave.activeStageIndex + delta + len) % len;
  builderClearConfirm = 0;
  persistParkourSave();
  refreshBuilderPreview();
  playUiMove();
}

function addNewBuilderStage() {
  if (parkourSave.stages.length >= 16) {
    playUiError();
    setBuilderNotice('MAX 16 CUSTOM STAGES', '#ffbe55', 1.6);
    return;
  }
  const fresh = createBlankStage(parkourSave.stages.length);
  parkourSave.stages.push(fresh);
  parkourSave.activeStageIndex = parkourSave.stages.length - 1;
  builderClearConfirm = 0;
  persistParkourSave();
  refreshBuilderPreview();
  playUiSelect();
  setBuilderNotice('NEW STAGE SLOT', '#33ff88', 1.2);
}

function deleteCurrentBuilderStage() {
  if (parkourSave.stages.length <= 1) {
    const stage = getActiveBuilderStage();
    stage.grid = createBlankGrid();
    stage.tested = false;
    stage.updatedAt = Date.now();
    persistParkourSave();
    refreshBuilderPreview();
    playUiError();
    setBuilderNotice('RESET SINGLE SLOT', '#ffbe55', 1.4);
    return;
  }
  parkourSave.stages.splice(parkourSave.activeStageIndex, 1);
  parkourSave.activeStageIndex = Math.max(
    0,
    Math.min(parkourSave.stages.length - 1, parkourSave.activeStageIndex)
  );
  builderClearConfirm = 0;
  persistParkourSave();
  refreshBuilderPreview();
  playUiBack();
  setBuilderNotice('SLOT REMOVED', '#ffbe55', 1.3);
}

function generateTemplateIntoBuilderSlot() {
  const stage = getActiveBuilderStage();
  const seedVal = ((Date.now() ^ Math.imul(parkourSave.activeStageIndex + 1, 0x9e3779b1)) >>> 0) || 1;
  const generated = generateEndlessParkourStage(parkourSave.activeStageIndex + 2, seedVal);
  stage.grid = generated.grid;
  stage.mod = generated.mod;
  stage.chaser = generated.chaser;
  stage.tested = false;
  stage.updatedAt = Date.now();
  persistParkourSave();
  refreshBuilderPreview();
  playUiSelect();
  setBuilderNotice('GENERATED LAYOUT', '#40e0ff', 1.4);
}

function updateBuilder(dt) {
  advanceBeatClock(dt);
  if (builderNotice) {
    builderNotice.timer -= dt;
    if (builderNotice.timer <= 0) {
      builderNotice = null;
    }
  }
  if (builderClearConfirm > 0) {
    builderClearConfirm = Math.max(0, builderClearConfirm - dt);
  }

  const ptr = getPointerState();
  const stage = getActiveBuilderStage();

  if (ptr.justDown) {
    // Top bar
    if (pointInRect(ptr, 4, 3, 28, 13)) {
      playUiBack();
      setBuilderHotkeysActive(false);
      clearTransientInputs();
      parkourSession = null;
      screenState = 'title';
      updateDynamicBrowserMeta(getPalette());
      return;
    }
    if (pointInRect(ptr, 34, 3, 12, 13)) {
      cycleBuilderSlot(-1);
      return;
    }
    if (pointInRect(ptr, 48, 3, 88, 13)) {
      const idx = STAGE_PRESET_NAMES.indexOf(stage.name);
      stage.name = STAGE_PRESET_NAMES[(idx + 1) % STAGE_PRESET_NAMES.length];
      stage.updatedAt = Date.now();
      persistParkourSave();
      playUiMove();
      return;
    }
    if (pointInRect(ptr, 138, 3, 12, 13)) {
      cycleBuilderSlot(1);
      return;
    }
    if (pointInRect(ptr, 153, 3, 26, 13)) {
      addNewBuilderStage();
      return;
    }
    if (pointInRect(ptr, 181, 3, 23, 13)) {
      deleteCurrentBuilderStage();
      return;
    }
    if (pointInRect(ptr, 206, 3, 25, 13)) {
      generateTemplateIntoBuilderSlot();
      return;
    }
    if (pointInRect(ptr, 234, 3, 36, 13)) {
      playUiSelect();
      startParkourTest(parkourSave.activeStageIndex);
      return;
    }
    if (pointInRect(ptr, 273, 3, 43, 13)) {
      playUiSelect();
      startEndlessParkourRun(parkourSave.poolMode);
      return;
    }

    // Left tool dock (2 cols x 5 rows)
    for (let i = 0; i < BUILDER_TOOLS.length; i++) {
      const tc = i % 2;
      const tr = Math.floor(i / 2);
      const tx = 4 + tc * 34;
      const ty = 21 + tr * 27.5;
      if (pointInRect(ptr, tx, ty, 32, 24)) {
        builderToolIndex = i;
        playUiMove();
        return;
      }
    }

    // Bottom modifier & pool bar
    if (pointInRect(ptr, 4, 160, 62, 14)) {
      const mIdx = PARKOUR_MODS.findIndex((m) => m.id === stage.mod);
      stage.mod = PARKOUR_MODS[(mIdx + 1) % PARKOUR_MODS.length].id;
      stage.tested = false;
      stage.updatedAt = Date.now();
      persistParkourSave();
      refreshBuilderPreview();
      playUiMove();
      return;
    }
    if (pointInRect(ptr, 68, 160, 52, 14)) {
      const cIdx = CHASER_MODES.findIndex((c) => c.id === stage.chaser);
      stage.chaser = CHASER_MODES[(cIdx + 1) % CHASER_MODES.length].id;
      stage.tested = false;
      stage.updatedAt = Date.now();
      persistParkourSave();
      refreshBuilderPreview();
      playUiMove();
      return;
    }
    if (pointInRect(ptr, 122, 160, 52, 14)) {
      stage.ghostMode = stage.ghostMode === 'off' ? 'solid' : 'off';
      stage.updatedAt = Date.now();
      persistParkourSave();
      refreshBuilderPreview();
      playUiMove();
      return;
    }
    if (pointInRect(ptr, 176, 160, 54, 14)) {
      const pIdx = ENDLESS_POOLS.findIndex((p) => p.id === parkourSave.poolMode);
      parkourSave.poolMode = ENDLESS_POOLS[(pIdx + 1) % ENDLESS_POOLS.length].id;
      persistParkourSave();
      playUiMove();
      return;
    }
    if (pointInRect(ptr, 232, 160, 26, 14)) {
      if (builderClearConfirm <= 0) {
        builderClearConfirm = 2.6;
        playUiError();
        setBuilderNotice('TAP CLR AGAIN TO WIPE', '#ffbe55', 1.6);
      } else {
        builderClearConfirm = 0;
        stage.grid = createBlankGrid();
        stage.tested = false;
        stage.updatedAt = Date.now();
        persistParkourSave();
        refreshBuilderPreview();
        playUiError();
        setBuilderNotice('GRID CLEARED', '#ff5577', 1.4);
      }
      return;
    }

    // Canvas grid click/drag start
    if (pointInRect(ptr, BUILDER_PREVIEW_X, BUILDER_PREVIEW_Y, BUILDER_PREVIEW_W, BUILDER_PREVIEW_H)) {
      const {col, row} = builderPointerToTile(ptr.x, ptr.y);
      builderCursor = {col, row};
      const tool = BUILDER_TOOLS[builderToolIndex] || BUILDER_TOOLS[0];
      const existing = getStageTile(stage.grid, col, row);
      if (tool.ch === '.' || (tool.ch !== 'P' && tool.ch !== 'E' && existing === tool.ch)) {
        builderPaintMode = 'erase';
        applyBuilderTile(col, row, '.', false);
      } else {
        builderPaintMode = 'paint';
        applyBuilderTile(col, row, tool.ch, false);
      }
      return;
    }
  } else if (
    ptr.down &&
    pointInRect(ptr, BUILDER_PREVIEW_X, BUILDER_PREVIEW_Y, BUILDER_PREVIEW_W, BUILDER_PREVIEW_H)
  ) {
    const {col, row} = builderPointerToTile(ptr.x, ptr.y);
    builderCursor = {col, row};
    const tool = BUILDER_TOOLS[builderToolIndex] || BUILDER_TOOLS[0];
    const ch = builderPaintMode === 'erase' ? '.' : tool.ch;
    applyBuilderTile(col, row, ch, true);
    return;
  }

  if (consumePauseToggle()) {
    playUiBack();
    setBuilderHotkeysActive(false);
    clearTransientInputs();
    parkourSession = null;
    screenState = 'title';
    updateDynamicBrowserMeta(getPalette());
    return;
  }

  const action = consumeBuilderAction();
  if (action) {
    if (action.type === 'tool') {
      builderToolIndex = Math.max(0, Math.min(BUILDER_TOOLS.length - 1, action.index));
      playUiMove();
    } else if (action.type === 'toolStep') {
      builderToolIndex =
        (builderToolIndex + action.delta + BUILDER_TOOLS.length) % BUILDER_TOOLS.length;
      playUiMove();
    } else if (action.type === 'erase') {
      applyBuilderTile(builderCursor.col, builderCursor.row, '.', false);
    } else if (action.type === 'test') {
      playUiSelect();
      startParkourTest(parkourSave.activeStageIndex);
      return;
    } else if (action.type === 'play') {
      playUiSelect();
      startEndlessParkourRun(parkourSave.poolMode);
      return;
    } else if (action.type === 'gen') {
      generateTemplateIntoBuilderSlot();
      return;
    }
  }

  const menu = consumeMenuInputs();
  if (menu.left) {
    builderCursor.col = Math.max(1, builderCursor.col - 1);
    playUiMove();
  } else if (menu.right) {
    builderCursor.col = Math.min(GRID_COLS - 2, builderCursor.col + 1);
    playUiMove();
  } else if (menu.up) {
    builderCursor.row = Math.max(1, builderCursor.row - 1);
    playUiMove();
  } else if (menu.down) {
    builderCursor.row = Math.min(GRID_ROWS - 2, builderCursor.row + 1);
    playUiMove();
  } else if (menu.confirm) {
    const tool = BUILDER_TOOLS[builderToolIndex] || BUILDER_TOOLS[0];
    const existing = getStageTile(stage.grid, builderCursor.col, builderCursor.row);
    const ch =
      tool.ch !== 'P' && tool.ch !== 'E' && existing === tool.ch ? '.' : tool.ch;
    applyBuilderTile(builderCursor.col, builderCursor.row, ch, false);
  }
}

function updatePrologue(dt) {
  if (prologuePhase === 'play') {
    prologueTimer += dt;
    const palette = getPalette();
    updateWorldHazards(prologueWorld, prologuePlayer, dt);
    if (prologueWorld.chaser) {
      spawnChaserAsh(prologueWorld.chaser.x, palette);
    }
    const inputState = getInputState();
    const moveRes = updatePlayer(prologuePlayer, prologueWorld, dt, {
      left: inputState.left,
      right: inputState.right,
      jump: inputState.jumpBuffered,
      dash: inputState.dashBuffered,
      jumpHeld: inputState.jumpHeld,
      jumpReleased: inputState.jumpReleased,
    });
    if (moveRes.jumped) {
      consumeJumpBuffer();
      spawnJumpDust(
        prologuePlayer.x + prologuePlayer.w * 0.5,
        prologuePlayer.y + prologuePlayer.h,
        prologuePlayer.gravitySign,
        '#ffbe55',
        0
      );
    }
    if (moveRes.dashed) {
      consumeDashBuffer();
    }
    if (moveRes.landed) {
      spawnLandDust(
        prologuePlayer.x + prologuePlayer.w * 0.5,
        prologuePlayer.y + prologuePlayer.h,
        moveRes.impactVy,
        prologuePlayer.gravitySign,
        palette,
        0
      );
    }
    updateParticles(dt);
    if (
      prologueTimer >= 5.2 ||
      checkHazardDeath(prologueWorld, prologuePlayer) ||
      checkExitHit(prologueWorld, prologuePlayer)
    ) {
      triggerTransientGlitch(1.1);
      triggerScreenShake(3.2, 0.22);
      triggerScreenFlash(0.32, '#ff3355');
      playDeath('chaser', 2);
      prologuePhase = 'sequence';
      prologueStepIdx = 0;
      prologueTimer = 0;
    }
    const ptr = getPointerState();
    if (
      consumeEnterPressed() ||
      (ptr.justDown && pointInRect(ptr, 258, 11, 58, 14))
    ) {
      finishPrologue();
    }
    return;
  }

  prologueTimer += dt;
  if (consumeEnterPressed() || consumeCanvasTap()) {
    prologueStepIdx += 1;
    prologueTimer = 0;
    playUiSelect();
    if (prologueStepIdx >= C0_SEQUENCE.length) {
      finishPrologue();
    }
    return;
  }
  const waitSpan = prologueStepIdx === 0 ? 1.4 : 1.7;
  if (prologueTimer >= waitSpan) {
    prologueStepIdx += 1;
    prologueTimer = 0;
    if (prologueStepIdx >= C0_SEQUENCE.length) {
      finishPrologue();
    }
  }
}

function update(dt) {
  elapsedTime += dt;
  updateCrt(dt);
  updateMusic(dt);
  setBuilderHotkeysActive(screenState === 'builder');
  syncTouchControlsUi(savedData.settings.touchControls, {screenState});

  if (!isSecretClockMinute()) {
    secretClockLineFired = false;
    if (activeFileViewer?.file?.id === 'wren_0214') {
      activeFileViewer = null;
    }
  }

  if (consumeDebugToggle()) {
    debugVisible = !debugVisible;
  }

  if (consumeGhostDebugToggle()) {
    ghostDebugVisible = !ghostDebugVisible;
  }

  if (consumeCrtToggle()) {
    const nextCrt = toggleCrtEnabled();
    savedData = {...savedData, settings: updateSettings({crtEnabled: nextCrt})};
    playUiSelect();
  }

  if (consumeMuteToggle()) {
    const nowMuted = toggleMute();
    if (!nowMuted) {
      playUiSelect();
    }
  }

  if (screenState === 'intro') {
    introTimer += dt;
    const menu = consumeMenuInputs();
    const tapped = consumeCanvasTap();
    const skipped =
      menu.confirm ||
      consumeEnterPressed() ||
      consumeDialogueAdvance(true) ||
      consumePauseToggle() ||
      tapped;
    if (skipped || introTimer >= INTRO_DURATION) {
      if (skipped) {
        playUiSelect();
      }
      markCutsceneSeen('INTRO');
      savedData = loadSaveData();
      clearTransientInputs();
      if (introReturnTarget === 'pause') {
        introReturnTarget = null;
        screenState = 'pause';
        pauseView = 'cutscenes';
      } else {
        introReturnTarget = null;
        screenState = 'title';
        titleCursor = 0;
      }
      updateDynamicBrowserMeta(getPalette());
    }
    tickInput(dt);
    return;
  }

  if (screenState === 'notice') {
    const toggleReducePreset = () => {
      const next = !(isFlashReduced() && getShakeLevel() !== 'full');
      setReduceEffects(next);
      setShakeLevel(next ? 'off' : 'full');
      setFlashReduced(next);
      savedData = {
        ...savedData,
        settings: updateSettings({
          reduceEffects: next,
          shakeLevel: next ? 'off' : 'full',
          flashReduced: next,
        }),
      };
      playUiMove();
    };
    const dismissNotice = () => {
      playUiSelect();
      savedData = {
        ...savedData,
        settings: updateSettings({photosensitivitySeen: true}),
      };
      const nextFn = pendingAfterNotice;
      pendingAfterNotice = null;
      clearTransientInputs();
      if (typeof nextFn === 'function') {
        nextFn();
      } else {
        screenState = 'title';
      }
    };
    const ptr = getPointerState();
    if (ptr.justDown) {
      if (pointInRect(ptr, 64, 106, 192, 14)) {
        noticeCursor = 1;
        toggleReducePreset();
        tickInput(dt);
        return;
      }
      if (pointInRect(ptr, 86, 126, 148, 15)) {
        noticeCursor = 0;
        dismissNotice();
        tickInput(dt);
        return;
      }
    }
    if (consumeQuickRestart()) {
      noticeCursor = 1;
      toggleReducePreset();
      tickInput(dt);
      return;
    }
    if (consumeEnterPressed() || consumeDialogueAdvance(true)) {
      if (noticeCursor === 1) {
        toggleReducePreset();
      } else {
        dismissNotice();
      }
      tickInput(dt);
      return;
    }
    const menu = consumeMenuInputs();
    if (menu.up || menu.down) {
      noticeCursor = noticeCursor === 0 ? 1 : 0;
      playUiMove();
    } else if (menu.left || menu.right) {
      toggleReducePreset();
    } else if (menu.confirm) {
      if (noticeCursor === 1) {
        toggleReducePreset();
      } else {
        dismissNotice();
      }
    } else if (consumePauseToggle()) {
      pendingAfterNotice = null;
      playUiBack();
      screenState = 'title';
    }
    tickInput(dt);
    return;
  }

  if (screenState === 'title') {
    if (titleGuideOpen) {
      const menu = consumeMenuInputs();
      const backPressed = consumePauseToggle();
      const ptr = getPointerState();
      if (ptr.justDown) {
        if (
          pointInRect(ptr, 224, 10, 80, 14) ||
          !pointInRect(ptr, 10, 8, 300, 164)
        ) {
          titleGuideOpen = false;
          guideScroll = 0;
          playUiBack();
          tickInput(dt);
          return;
        }
        if (ptr.y >= 25 && ptr.y <= 38) {
          for (let i = 0; i < GUIDE_ENTRIES.length; i++) {
            const tx = 18 + i * 28.5;
            if (ptr.x >= tx && ptr.x <= tx + 27) {
              if (guideRoomIndex !== i) {
                guideRoomIndex = i;
                guideScroll = 0;
                playUiMove();
              }
              break;
            }
          }
          tickInput(dt);
          return;
        }
        if (pointInRect(ptr, 18, 156, 36, 13)) {
          guideRoomIndex =
            (guideRoomIndex - 1 + GUIDE_ENTRIES.length) % GUIDE_ENTRIES.length;
          guideScroll = 0;
          playUiMove();
          tickInput(dt);
          return;
        }
        if (pointInRect(ptr, 55, 156, 36, 13)) {
          guideRoomIndex = (guideRoomIndex + 1) % GUIDE_ENTRIES.length;
          guideScroll = 0;
          playUiMove();
          tickInput(dt);
          return;
        }
        if (guideMaxScroll > 0 && pointInRect(ptr, 94, 156, 20, 13)) {
          guideScroll = Math.max(0, guideScroll - 20);
          playUiMove();
          tickInput(dt);
          return;
        }
        if (guideMaxScroll > 0 && pointInRect(ptr, 115, 156, 20, 13)) {
          guideScroll = Math.min(guideMaxScroll, guideScroll + 20);
          playUiMove();
          tickInput(dt);
          return;
        }
        if (guideMaxScroll > 0 && pointInRect(ptr, 16, 55, 288, 100)) {
          if (ptr.y < 105) {
            guideScroll = Math.max(0, guideScroll - 20);
          } else {
            guideScroll = Math.min(guideMaxScroll, guideScroll + 20);
          }
          playUiMove();
          tickInput(dt);
          return;
        }
      }
      if (menu.left) {
        guideRoomIndex =
          (guideRoomIndex - 1 + GUIDE_ENTRIES.length) % GUIDE_ENTRIES.length;
        guideScroll = 0;
        playUiMove();
      } else if (menu.right) {
        guideRoomIndex = (guideRoomIndex + 1) % GUIDE_ENTRIES.length;
        guideScroll = 0;
        playUiMove();
      } else if (menu.up) {
        if (guideMaxScroll > 0 && guideScroll > 0) {
          guideScroll = Math.max(0, guideScroll - 16);
        } else if (guideMaxScroll === 0) {
          guideRoomIndex =
            (guideRoomIndex - 1 + GUIDE_ENTRIES.length) % GUIDE_ENTRIES.length;
          guideScroll = 0;
        }
        playUiMove();
      } else if (menu.down) {
        if (guideMaxScroll > 0 && guideScroll < guideMaxScroll) {
          guideScroll = Math.min(guideMaxScroll, guideScroll + 16);
        } else if (guideMaxScroll === 0) {
          guideRoomIndex = (guideRoomIndex + 1) % GUIDE_ENTRIES.length;
          guideScroll = 0;
        }
        playUiMove();
      } else if (backPressed || menu.confirm) {
        titleGuideOpen = false;
        guideScroll = 0;
        playUiBack();
      }
      tickInput(dt);
      return;
    }

    if (resetConfirmTimer > 0) {
      resetConfirmTimer = Math.max(0, resetConfirmTimer - dt);
    }
    const options = getTitleOptions();
    if (titleCursor >= options.length) {
      titleCursor = 0;
      resetConfirmTimer = 0;
    }

    const triggerTitleChoice = (idx) => {
      titleCursor = idx;
      const choice = options[titleCursor] || 'NEW RUN';
      if (choice === 'CONTINUE') {
        playUiSelect();
        resetConfirmTimer = 0;
        const resumeIdx = Math.min(savedData.progress.roomIndex, ROOMS.length - 1);
        maybeShowPhotosensitivityNotice(() =>
          startNewRun(resumeIdx, savedData.progress.ngPlus, {isContinue: true})
        );
      } else if (choice === 'NEW RUN') {
        playUiSelect();
        resetConfirmTimer = 0;
        maybeShowPhotosensitivityNotice(() => {
          resetRunSaveData();
          resetRunBounceState();
          setMusicEndingMode('normal');
          clearDeathEchoes();
          resetScreenShake();
          player.mutilation = 0;
          player.lastCause = null;
          clearDialogue();
          savedData = loadSaveData();
          titleCursor = 0;
          startNewRun(0, false, {isContinue: false});
        });
      } else if (choice === 'CUSTOM LEVEL BUILDER') {
        playUiSelect();
        resetConfirmTimer = 0;
        openParkourBuilder();
      } else if (choice === 'GUIDE') {
        playUiSelect();
        resetConfirmTimer = 0;
        titleGuideOpen = true;
        guideScroll = 0;
      } else if (choice === 'RESET ALL') {
        if (resetConfirmTimer <= 0) {
          resetConfirmTimer = RESET_CONFIRM_TIMEOUT;
          playUiError();
        } else {
          playUiError();
          resetConfirmTimer = 0;
          resetAllSaveData();
          resetBounceState();
          setMusicEndingMode('normal');
          resetDialogueState();
          clearCollectedFiles();
          clearDialogue();
          clearDeathEchoes();
          resetScreenShake();
          player.mutilation = 0;
          player.lastCause = null;
          secretClockLineFired = false;
          savedData = loadSaveData();
          roomIndex = 0;
          titleCursor = 0;
        }
      }
    };

    const ptr = getPointerState();
    if (ptr.justDown) {
      for (let i = 0; i < options.length; i++) {
        const rect = getTitleRowRect(i, options.length);
        if (pointInRect(ptr, rect.x - 4, rect.y - 0.5, rect.w + 8, rect.h + 1)) {
          triggerTitleChoice(i);
          tickInput(dt);
          return;
        }
      }
    }

    const menu = consumeMenuInputs();
    if (menu.up) {
      titleCursor = (titleCursor - 1 + options.length) % options.length;
      resetConfirmTimer = 0;
      playUiMove();
    } else if (menu.down) {
      titleCursor = (titleCursor + 1) % options.length;
      resetConfirmTimer = 0;
      playUiMove();
    } else if (menu.confirm) {
      triggerTitleChoice(titleCursor);
    }
    tickInput(dt);
    return;
  }

  if (screenState === 'builder') {
    updateBuilder(dt);
    tickInput(dt);
    return;
  }

  if (screenState === 'prologue') {
    updatePrologue(dt);
    tickInput(dt);
    return;
  }

  if (screenState === 'cutscene') {
    if (consumeDialogueAdvance(true) || consumeCanvasTap()) {
      playUiSelect();
      cutscenePlayer.skipOrAdvance();
    } else {
      cutscenePlayer.update(dt);
    }
    tickInput(dt);
    return;
  }

  if (screenState === 'pause') {
    updatePauseMenu();
    tickInput(dt);
    return;
  }

  if (screenState === 'ending') {
    endingTimer -= dt;
    if (
      endingTimer <= 0 ||
      consumeDialogueAdvance(true) ||
      consumeCanvasTap()
    ) {
      screenState = 'endscreen';
    }
    tickInput(dt);
    return;
  }

  if (screenState === 'endscreen') {
    const menu = consumeMenuInputs();
    if (menu.confirm || consumeCanvasTap()) {
      playUiSelect();
      setMusicEndingMode('normal');
      if (activeEnding && activeEnding.id === 'keep_bouncing') {
        startNewRun(0, true, {isContinue: false});
      } else {
        saveProgress(0, false);
        savedData = loadSaveData();
        titleCursor = 0;
        screenState = 'title';
      }
    }
    tickInput(dt);
    return;
  }

  if (activeFileViewer) {
    if (consumeDialogueAdvance(true) || consumePauseToggle() || consumeCanvasTap()) {
      playUiBack();
      activeFileViewer = null;
      consumeJumpBuffer();
      consumeDashBuffer();
    }
    updateParticles(dt);
    tickInput(dt);
    return;
  }

  if (parkourSession && parkourSession.mode === 'test' && screenState === 'play') {
    const hudPtr = getPointerState();
    if (hudPtr.justDown && pointInRect(hudPtr, 224, 0, 32, 11)) {
      playUiSelect();
      openParkourBuilder();
      tickInput(dt);
      return;
    }
  }

  if (consumePauseToggle()) {
    pauseCursor = 0;
    pauseView = 'main';
    filesCursor = 0;
    playUiSelect();
    screenState = 'pause';
    tickInput(dt);
    return;
  }

  const blocking = isDialogueBlocking();
  const dlgPtr = getPointerState();
  const dlgBounds = getTypewriterBounds();
  const tappedDialogue = blocking
    ? consumeCanvasTap()
    : dlgPtr.justDown &&
      (!world.windows || world.windows.length === 0) &&
      dlgBounds &&
      pointInRect(dlgPtr, dlgBounds.x, dlgBounds.y, dlgBounds.w, dlgBounds.h);
  if (consumeDialogueAdvance(blocking) || tappedDialogue) {
    skipOrAdvanceDialogue();
    playUiSelect();
    if (blocking) {
      consumeJumpBuffer();
    }
  }

  updateTypewriter(dt, player);

  if (isDialogueBlocking()) {
    updateParticles(dt);
    tickInput(dt);
    return;
  }

  runTimeSeconds += dt;
  roomElapsedTime += dt;
  if (roomBreakCaptionTimer > 0) {
    roomBreakCaptionTimer = Math.max(0, roomBreakCaptionTimer - dt);
  }
  if (activeFileToast) {
    activeFileToast.timer -= dt;
    if (activeFileToast.timer <= 0) {
      activeFileToast = null;
    }
  }

  if (!parkourSession) {
    // Late-night & idle reactive Operator lines
    if (consumeHadUserInput()) {
      idleTimer = 0;
    } else if (lifeState === 'playing') {
      idleTimer += dt;
      if (idleTimer >= 20 && !idleLineFiredInRoom) {
        idleLineFiredInRoom = true;
        queueStoryDialogue({speaker: 'OPERATOR', text: 'Still there?'});
      }
    }
    if (!lateNightLineFired && roomElapsedTime >= 5) {
      lateNightLineFired = true;
      const hr = getCurrentClock().getHours();
      if (hr === 2 || hr === 3) {
        queueStoryDialogue({
          speaker: 'OPERATOR',
          text: 'Playing past 2am. Bad habit.',
        });
      }
    }
    if (!secretClockLineFired && lifeState === 'playing' && isSecretClockMinute()) {
      secretClockLineFired = true;
      const minStr = getSecretClockMinuteString();
      queueStoryDialogue({
        speaker: 'WREN',
        text:
          minStr === '02:13'
            ? '02:13. Same minute. Stay still.'
            : '02:14. Left the cursor open.',
      });
    }

    if (!roomEnterDelayedFired && roomElapsedTime >= 2.0) {
      roomEnterDelayedFired = true;
      enqueueDialogue(
        getRoomEnterDelayedDialogue(
          currentRoomData.id,
          roomElapsedTime,
          dialogueVars(),
          currentRoomData
        )
      );
    }
  }
  advanceBeatClock(dt);

  if (consumeQuickRestart()) {
    playUiSelect();
    clearDeathGhosts(world);
    if (parkourSession) {
      enterParkourRoom(parkourSession.currentStage, {
        mode: parkourSession.mode,
        stageNumber: parkourSession.stageNumber,
        isRestart: true,
      });
    } else {
      enterRoom(roomIndex, false, {isRestart: true});
    }
    tickInput(dt);
    return;
  }

  const roomSwitch = !parkourSession ? consumeRoomSwitch() : null;
  if (roomSwitch) {
    playUiSelect();
    if (roomSwitch.type === 'index') {
      enterRoom(roomSwitch.value, false);
    } else {
      enterRoom(roomIndex + roomSwitch.value, false);
    }
    tickInput(dt);
    return;
  }

  if (lifeState === 'patchcards' && patchCardState) {
    const menu = consumeMenuInputs();
    const ptr = getPointerState();
    let touchConfirm = false;
    if (ptr.justDown) {
      const cardW = 128;
      const cardH = 104;
      const gap = 16;
      const startX =
        (LOGICAL_WIDTH -
          (patchCardState.choices.length * cardW +
            (patchCardState.choices.length - 1) * gap)) *
        0.5;
      for (let i = 0; i < patchCardState.choices.length; i++) {
        const cx = startX + i * (cardW + gap);
        if (pointInRect(ptr, cx, 44, cardW, cardH)) {
          if (patchCardState.selected === i) {
            touchConfirm = true;
          } else {
            patchCardState.selected = i;
            playUiMove();
          }
          break;
        }
      }
      if (pointInRect(ptr, 76, 154, 86, 12) && patchCardState.choices.length > 1) {
        patchCardState.selected = patchCardState.selected === 0 ? 1 : 0;
        playUiMove();
      } else if (pointInRect(ptr, 168, 154, 76, 12)) {
        touchConfirm = true;
      }
    }
    if (menu.left) {
      patchCardState.selected = 0;
      playUiMove();
    } else if (menu.right && patchCardState.choices.length > 1) {
      patchCardState.selected = 1;
      playUiMove();
    }
    patchCardState.timer -= dt;
    if (menu.confirm || touchConfirm || patchCardState.timer <= 0) {
      const pickedCombo =
        patchCardState.choices[patchCardState.selected] ||
        patchCardState.choices[0];
      const applied = applyPatchSelection(pickedCombo);
      if (applied.namedCombo) {
        playComboSting();
      } else {
        playUiSelect();
      }
      patchCardState = null;
      resetWorldHazards(world);
      resetPlayer(player, world.spawn);
      resetPlayInteractiveState({resetRoomCounters: false});
      updatePlateDoorStates(world, player);
      spawnReformParticles(
        world.spawn.x + player.w * 0.5,
        world.spawn.y + player.h * 0.5,
        DEATH_REFORM_TIME,
        getPalette().player,
        player.mutilation
      );
      playRespawn(player.mutilation);
      lifeState = 'reform';
      stateTimer = DEATH_REFORM_TIME;
    }
    updateParticles(dt);
    tickInput(dt);
    return;
  }

  if (lifeState === 'playing') {
    const palette = getPalette();
    updateDeskWindowsInput(dt);
    const pdEvents = updateWorldHazards(world, player, dt);
    emitPlateDoorFx(pdEvents);

    for (let i = 0; i < world.sweepers.length; i++) {
      const sw = world.sweepers[i];
      if (sw.bouncedThisStep) {
        spawnWallBumpSparks(
          sw.dir > 0 ? sw.x : sw.x + sw.w,
          sw.y + sw.h * 0.5,
          -sw.dir,
          palette.spike,
          0
        );
      }
    }
    if (world.chaser) {
      spawnChaserAsh(world.chaser.x, palette);
    }
    ambientMoteTimer -= dt;
    if (ambientMoteTimer <= 0) {
      ambientMoteTimer = getBounceMeter() >= 50 ? 0.16 : 0.28;
      if (!isReduceEffects()) {
        spawnAmbientMote(LOGICAL_WIDTH, LOGICAL_HEIGHT, palette.edge, getBounceMeter());
      }
    }

    const inputState = getInputState();
    const interactJustPressed = consumeInteractPressed();
    const moveRes = updatePlayer(player, world, dt, {
      left: inputState.left,
      right: inputState.right,
      jump: inputState.jumpBuffered,
      dash: inputState.dashBuffered,
      jumpHeld: inputState.jumpHeld,
      jumpReleased: inputState.jumpReleased,
    });
    if (moveRes.jumped) {
      consumeJumpBuffer();
      spawnJumpDust(
        player.x + player.w * 0.5,
        player.y + (player.gravitySign >= 0 ? player.h : 0),
        player.gravitySign,
        palette.playerDash,
        player.mutilation
      );
    }
    if (moveRes.dashed) {
      consumeDashBuffer();
      triggerScreenShake(1.4, 0.09);
      if (player.mutilation >= 8) {
        triggerTransientGlitch(0.24);
      }
    }
    if (player.dashTimer > 0) {
      spawnDashTrail(player, palette, player.mutilation, player.lastCause);
    }
    if (moveRes.landed) {
      spawnLandDust(
        player.x + player.w * 0.5,
        player.y + (player.gravitySign >= 0 ? player.h : 0),
        moveRes.impactVy,
        player.gravitySign,
        palette,
        player.mutilation
      );
      if (
        moveRes.impactVy >= 180 ||
        (player.mutilation >= 8 && moveRes.impactVy >= 120)
      ) {
        triggerScreenShake(1.1, 0.08);
      }
    }
    if (moveRes.padLaunched) {
      spawnPadBurst(
        player.x + player.w * 0.5,
        player.y + player.h * 0.5,
        player.gravitySign,
        moveRes.padReversed,
        palette.edge,
        moveRes.padDownward
      );
      if ((moveRes.padCombo || 0) >= 3) {
        spawnShockwaveRing(
          player.x + player.w * 0.5,
          player.y + player.h * 0.5,
          '#ffbe55',
          14 + Math.min(10, moveRes.padCombo),
          0.2
        );
      }
      if (!parkourSession) {
        if (moveRes.padCombo >= 5 && padLoopLineLevel < 1) {
          padLoopLineLevel = 1;
          queueStoryDialogue({
            speaker: 'OPERATOR',
            text: 'Five bounces. Dae got to forty.',
          });
        } else if (moveRes.padCombo >= 9 && padLoopLineLevel < 2) {
          padLoopLineLevel = 2;
          queueStoryDialogue({
            speaker: 'SYSTEM',
            text: 'PAD LOOP DETECTED.',
          });
        }
      }
      triggerScreenShake(1.6, 0.1);
    }
    if (moveRes.doorBumped) {
      moveRes.doorBumped.rattleTimer = 0.22;
      playDoorRattle(moveRes.doorBumpDash);
      spawnWallBumpSparks(
        moveRes.wallBumpDir > 0 ? player.x + player.w : player.x,
        player.y + player.h * 0.5,
        moveRes.wallBumpDir,
        '#ffbe55',
        player.mutilation
      );
      if (moveRes.doorBumpDash) {
        triggerScreenShake(1.5, 0.09);
      }
      doorKnockCount += 1;
      if (!parkourSession) {
        if (doorKnockCount === 3) {
          queueStoryDialogue({
            speaker: 'OPERATOR',
            text: 'Knocking will not open it.',
          });
        } else if (doorKnockCount === 6) {
          queueStoryDialogue({
            speaker: 'OPERATOR',
            text: 'Still bolted to the plate.',
          });
        }
      }
    } else if (moveRes.wallBumped) {
      spawnWallBumpSparks(
        moveRes.wallBumpDir > 0 ? player.x + player.w : player.x,
        player.y + player.h * 0.5,
        moveRes.wallBumpDir,
        palette.edge,
        player.mutilation
      );
    }
    if (moveRes.ceilingBonked) {
      playCeilingBonk();
      spawnWallBumpSparks(
        player.x + player.w * 0.5,
        player.y,
        0,
        palette.edge,
        player.mutilation
      );
      ceilingBonkCount += 1;
      if (!parkourSession && ceilingBonkCount >= 4 && !ceilingBonkLineFired) {
        ceilingBonkLineFired = true;
        queueStoryDialogue({
          speaker: 'OPERATOR',
          text: 'Ceiling is still solid.',
        });
      }
    }

    // Interactive room breakers / gravity relays
    const triggeredSwitch = checkWorldSwitchTrigger(world, player, {
      interactPressed: interactJustPressed,
    });
    if (triggeredSwitch) {
      if (triggeredSwitch.kind === 'light') {
        lightSurgeTimer = 4.5;
        playBreakerSwitch(true);
        spawnBreakerSparks(
          triggeredSwitch.x + triggeredSwitch.w * 0.5,
          triggeredSwitch.y + triggeredSwitch.h * 0.5,
          '#ffbe55'
        );
        triggerScreenShake(1.3, 0.08);
        if (player.gravitySign < 0) {
          flipPlayerGravity(player);
          ceilingStuckTimer = 0;
          ceilingSparkTimer = 0;
          playGravityFlip(true);
          spawnGravityFlipFx(
            player.x + player.w * 0.5,
            player.y + player.h * 0.5,
            true,
            palette.edge
          );
          queueStoryDialogue({
            speaker: 'SYSTEM',
            text: 'BACKUP LAMP ON. GRAVITY RESET.',
          });
        } else if (triggeredSwitch.toggleCount === 1) {
          queueStoryDialogue({
            speaker: 'SYSTEM',
            text: 'BACKUP LAMP ACTIVE. 4 SECONDS.',
          });
        } else if (triggeredSwitch.toggleCount === 3) {
          queueStoryDialogue({
            speaker: 'OPERATOR',
            text: 'Bulb flickers faster each time.',
          });
        }
      } else if (triggeredSwitch.kind === 'gravity') {
        const newSign = flipPlayerGravity(player);
        const toNormal = newSign > 0;
        ceilingStuckTimer = 0;
        ceilingSparkTimer = 0;
        playBreakerSwitch(toNormal);
        playGravityFlip(toNormal);
        spawnBreakerSparks(
          triggeredSwitch.x + triggeredSwitch.w * 0.5,
          triggeredSwitch.y + triggeredSwitch.h * 0.5,
          '#40e0ff'
        );
        spawnGravityFlipFx(
          player.x + player.w * 0.5,
          player.y + player.h * 0.5,
          toNormal,
          '#40e0ff'
        );
        triggerScreenShake(1.6, 0.1);
        triggerScreenFlash(0.14, '#40e0ff');
        if (triggeredSwitch.toggleCount === 1) {
          queueStoryDialogue({
            speaker: 'SYSTEM',
            text: 'GRAVITY RELAY TOGGLED.',
          });
        } else if (triggeredSwitch.toggleCount === 4) {
          queueStoryDialogue({
            speaker: 'OPERATOR',
            text: 'Stop flipping that switch.',
          });
        }
      }
    } else if (interactJustPressed && Array.isArray(world.ghosts) && world.ghosts.length > 0) {
      const nearTerminal =
        currentRoomData.id === 10 &&
        world.terminal &&
        !world.terminal.disabled &&
        player.x + player.w > world.terminal.x - 6 &&
        player.x < world.terminal.x + world.terminal.w + 6 &&
        player.y + player.h > world.terminal.y - 6 &&
        player.y < world.terminal.y + world.terminal.h + 8;
      if (!nearTerminal) {
        const pcx = player.x + player.w * 0.5;
        const pcy = player.y + player.h * 0.5;
        const nearGhost = world.ghosts.find(
          (g) => Math.hypot(pcx - (g.x + g.w * 0.5), pcy - (g.y + g.h * 0.5)) <= 16
        );
        if (nearGhost) {
          ghostWaveCount += 1;
          playUiMove();
          spawnGhostStampFx(nearGhost, palette.edge);
          if (ghostWaveCount === 1) {
            queueStoryDialogue({
              speaker: 'OPERATOR',
              text:
                currentRoomData.id === 8
                  ? 'Told you not to wave.'
                  : 'It cannot wave back.',
            });
          }
        }
      }
    }

    if (lightSurgeTimer > 0) {
      const prevLight = lightSurgeTimer;
      lightSurgeTimer = Math.max(0, lightSurgeTimer - dt);
      if (prevLight > 0 && lightSurgeTimer === 0 && !lightDeadLineFired) {
        lightDeadLineFired = true;
        queueStoryDialogue({
          speaker: 'OPERATOR',
          text: 'Battery is dead. Four seconds max.',
        });
      }
    }

    // Amusing ceiling-stuck auto-gravity rescue
    const splitY = Number.isFinite(world.splitY) ? world.splitY : 84;
    const inIntentionalDualFlip =
      Boolean(world.dualLayer) && player.y + player.h * 0.5 >= splitY;
    if (player.gravitySign < 0 && !inIntentionalDualFlip) {
      const onCeiling = player.y <= 38 || (player.grounded && player.y < 100);
      if (onCeiling) {
        const rate =
          currentRoomData.id === 4 || (Math.abs(player.vx) < 15 && player.grounded)
            ? 1.0
            : 0.55;
        ceilingStuckTimer += dt * rate;
        if (ceilingStuckTimer >= 2.1 && ceilingStuckTimer < 3.5) {
          ceilingSparkTimer -= dt;
          if (ceilingSparkTimer <= 0) {
            ceilingSparkTimer = 0.22;
            spawnWallBumpSparks(
              player.x + player.w * 0.5,
              player.y + player.h,
              0,
              '#40e0ff',
              0
            );
            triggerScreenShake(0.4, 0.05);
          }
        }
        if (ceilingStuckTimer >= 3.5) {
          ceilingStuckTimer = 0;
          ceilingSparkTimer = 0;
          ceilingAutoResetCount += 1;
          flipPlayerGravity(player);
          playGravityFlip(true);
          spawnGravityFlipFx(
            player.x + player.w * 0.5,
            player.y + player.h * 0.5,
            true,
            palette.edge
          );
          triggerScreenShake(2.1, 0.14);
          triggerScreenFlash(0.22, '#40e0ff');
          triggerTransientGlitch(0.35);
          if (!parkourSession) {
            if (ceilingAutoResetCount === 1) {
              queueStoryDialogue({
                speaker: 'OPERATOR',
                text: 'Ceiling is not a floor. Fixing gravity.',
              });
            } else if (ceilingAutoResetCount === 2) {
              queueStoryDialogue({
                speaker: 'SYSTEM',
                text: 'CEILING STALL. GRAVITY RESET.',
              });
            } else if (ceilingAutoResetCount === 3) {
              queueStoryDialogue({
                speaker: 'OPERATOR',
                text: 'Stay down this time.',
              });
            }
          }
        }
      } else {
        ceilingStuckTimer = Math.max(0, ceilingStuckTimer - dt * 1.5);
        ceilingSparkTimer = 0;
      }
    } else {
      ceilingStuckTimer = Math.max(0, ceilingStuckTimer - dt * 2.5);
      ceilingSparkTimer = 0;
    }

    if (
      player.mutilation >= 3 &&
      (Math.abs(player.vx) > 20 || !player.grounded) &&
      Math.random() < 0.04 + Math.min(0.18, (player.mutilation - 3) * 0.01)
    ) {
      spawnMutilationDrip(player, palette, player.mutilation);
    }

    if (!parkourSession) {
      checkTerminalHold(dt, inputState);

      const traceOut = updateDaeTrace(dt, currentRoomData, player);
      if (traceOut.dialogues.length > 0) {
        queueStoryDialogue(traceOut.dialogues);
      }

      // Room 4 [plate seen]
      if (
        currentRoomData.id === 4 &&
        !room4PlateSeenShown &&
        typeof currentRoomData.onPlateSeen === 'function' &&
        Array.isArray(world.plates) &&
        world.plates.length > 0
      ) {
        const pcx = player.x + player.w * 0.5;
        const pcy = player.y + player.h * 0.5;
        const sightRange = (Number.isFinite(world.darkRadius) ? world.darkRadius : 42) + 12;
        const seenPlate = world.plates.some(
          (pl) => Math.hypot(pcx - (pl.x + pl.w * 0.5), pcy - (pl.y + pl.h * 0.5)) <= sightRange
        );
        if (seenPlate) {
          room4PlateSeenShown = true;
          queueStoryDialogue(currentRoomData.onPlateSeen(dialogueVars()));
        }
      }

      // Room 5 [first ghost step]
      if (
        currentRoomData.id === 5 &&
        !room5GhostStepShown &&
        typeof currentRoomData.onFirstGhostStep === 'function' &&
        player.grounded &&
        Array.isArray(world.ghosts) &&
        world.ghosts.length > 0
      ) {
        const feetY = player.y + player.h;
        const steppedOnGhost = world.ghosts.some((g) => {
          const hitMain =
            Math.abs(feetY - g.y) <= 1.5 &&
            player.x + player.w > g.x &&
            player.x < g.x + g.w;
          const hitTwin =
            g.twin &&
            Math.abs(feetY - g.twin.y) <= 1.5 &&
            player.x + player.w > g.twin.x &&
            player.x < g.twin.x + g.twin.w;
          return hitMain || hitTwin;
        });
        if (steppedOnGhost) {
          room5GhostStepShown = true;
          queueStoryDialogue(currentRoomData.onFirstGhostStep(dialogueVars()));
        }
      }

      // Room 8 [ghost visible]
      if (
        currentRoomData.id === 8 &&
        !room8GhostVisibleShown &&
        typeof currentRoomData.onGhostVisible === 'function' &&
        traceOut.ghostPos
      ) {
        room8GhostVisibleShown = true;
        queueStoryDialogue(currentRoomData.onGhostVisible(dialogueVars()));
      }

      // Room 9 Dae stopped position triggers C4 & 3s Chaser freeze
      if (currentRoomData.id === 9 && !room9C4Triggered) {
        const stoppedPos = getDaeStoppedPosition();
        if (
          stoppedPos &&
          Math.hypot(player.x - stoppedPos.x, player.y - stoppedPos.y) <= 18
        ) {
          room9C4Triggered = true;
          if (world.chaser) {
            world.chaser.pause(3.0);
          }
          startCutscene('C4', () => {
            screenState = 'play';
          });
          tickInput(dt);
          return;
        }
      }
    }

    updateParticles(dt);
    const pickedFile = !parkourSession ? checkFilePickup(world, player) : null;
    if (pickedFile) {
      collectFileId(pickedFile.id);
      playFilePickup();
      spawnFilePickupFx(
        pickedFile.x + (pickedFile.w || 8) * 0.5,
        pickedFile.y + (pickedFile.h || 10) * 0.5
      );
      if (typeof currentRoomData.onFileCollect === 'function') {
        queueStoryDialogue(currentRoomData.onFileCollect(pickedFile));
      }
      const hasPressure = Boolean(
        world.chaser ||
          currentRoomData.chaser ||
          currentRoomData.timer ||
          currentRoomData.hasTimer
      );
      if (hasPressure) {
        activeFileToast = {text: `FILE: ${pickedFile.name}`, timer: 2.0};
      } else {
        activeFileViewer = {file: pickedFile, returnToPauseFiles: false};
        consumeJumpBuffer();
        consumeDashBuffer();
      }
      updateDynamicBrowserMeta(getPalette());
    } else if (!parkourSession && checkSendDoorHit()) {
      if (hasCollectedFile('unsent')) {
        triggerEnding('send');
      } else if (!activeFileToast) {
        playUiError();
        activeFileToast = {text: 'EMPTY DRAFT', timer: 1.8};
        emptyDraftPokeCount += 1;
        queueStoryDialogue({
          speaker: 'OPERATOR',
          text:
            emptyDraftPokeCount >= 2
              ? 'Still empty. Room 9 had a file.'
              : 'Need unsent.txt from room 9.',
        });
      }
    } else {
      const deathCause = getHazardDeathCause(world, player);
      if (deathCause) {
        triggerDeath(deathCause);
      } else if (checkExitHit(world, player)) {
        triggerRoomClear();
      }
    }
    tickInput(dt);
    return;
  }

  stateTimer -= dt;
  const palette = getPalette();

  if (lifeState === 'freeze') {
    if (stateTimer <= 0) {
      const result = registerBounceDeath();
      player.mutilation = parkourSession ? getParkourDeaths() : getTotalBounces();
      spawnDeathShatter(
        player.x + player.w * 0.5,
        player.y + player.h * 0.5,
        palette.player,
        {
          cause: lastDeathCause,
          mutilation: player.mutilation,
          spikeColor: palette.spike,
        }
      );
      playShatter(player.mutilation, lastDeathCause);
      if (!result.breakRoom) {
        triggerDeathScreenShake(player.mutilation, {
          phase: 'shatter',
          roomDeaths: getRoomTotalDeaths(),
          instability: getBounceMeter(),
          cause: lastDeathCause,
        });
      }

      if (!parkourSession) {
        const deathNumber = result.breakRoom ? getRoomBreakAfter() : getRoomDeaths();
        const flags = loadSaveData().storyFlags;
        const vars = dialogueVars({
          deaths: deathNumber,
          firstDeathHintSeen: flags.firstDeathHintSeen,
        });

        if (!flags.roomBreakHintSeen) {
          roomBreakCaptionTimer = 4.2;
          updateStoryFlags({roomBreakHintSeen: true});
        }
        if (!flags.firstDeathHintSeen) {
          updateStoryFlags({firstDeathHintSeen: true});
          if (currentRoomData.id !== 1 || deathNumber !== 1) {
            queueStoryDialogue({
              speaker: 'OPERATOR',
              text: 'What you leave behind stays. Use it.',
            });
          }
        }

        if (result.unlockedExit && world.exit) {
          playExitUnlock();
          spawnExitResolveBurst(
            world.exit.x + world.exit.w * 0.5,
            world.exit.y + world.exit.h * 0.5,
            palette.edge
          );
          enqueueDialogue({
            speaker: 'SYSTEM',
            text: 'EXIT OPEN.',
          });
        }

        enqueueDialogue(
          getDeathDialogue(currentRoomData.id, deathNumber, vars, currentRoomData)
        );
        enqueueDialogue(getMilestoneDialogue(getLifetimeBounces(), vars));

        if (result.namedCombo && currentRoomData.id < 4) {
          playComboSting();
        }
      }

      if (!parkourSession && result.breakRoom) {
        clearDeathGhosts(world);
        updatePlateDoorStates(world, player);
        playRoomBreak();
        triggerDeathScreenShake(player.mutilation, {
          phase: 'break',
          roomDeaths: getRoomTotalDeaths(),
          instability: getBounceMeter(),
          cause: lastDeathCause,
        });
        triggerScreenFlash(0.35, palette.edge);
        triggerTransientGlitch(1.2);
        pendingBreakSwap = true;
        lifeState = 'break';
        stateTimer = BREAK_TRANSITION_TIME;
      } else {
        const addedGhost = addDeathGhost(world, player);
        if (addedGhost) {
          playGhostStamp(player.mutilation);
          spawnGhostStampFx(addedGhost, palette.edge);
        }
        const pdEv = updatePlateDoorStates(world, player);
        emitPlateDoorFx(pdEv);
        if (
          !parkourSession &&
          currentRoomData.id === 4 &&
          !room4PlateNoticeShown &&
          world.plates.some((p) => p.pressed)
        ) {
          room4PlateNoticeShown = true;
          enqueueDialogue({
            speaker: 'SYSTEM',
            text: 'PLATE HELD BY 1 GHOST.',
          });
        }
        lifeState = 'shatter';
        stateTimer = DEATH_SHATTER_TIME;
      }
      updateDynamicBrowserMeta(getPalette());
    }
    tickInput(dt);
    return;
  }

  updateParticles(dt);

  if (lifeState === 'clear') {
    if (stateTimer <= 0) {
      if (parkourSession) {
        if (parkourSession.mode === 'test') {
          openParkourBuilder('TEST CLEARED');
        } else {
          parkourSession.stageNumber += 1;
          const nextPick = pickEndlessStageForNumber(
            parkourSession.stageNumber,
            parkourSession.pool,
            parkourSession.runSeed
          );
          parkourSession.currentStage = nextPick.stage;
          parkourSession.stageIndex = nextPick.customIndex;
          enterParkourRoom(nextPick.stage, {
            mode: 'endless',
            stageNumber: parkourSession.stageNumber,
          });
        }
        tickInput(dt);
        return;
      }

      const prevId = currentRoomData.id;
      const nextIdx = roomIndex < ROOMS.length - 1 ? roomIndex + 1 : 0;
      const seen = loadSaveData().seenCutscenes;
      if (prevId === 3 && !seen.includes('C1')) {
        startCutscene('C1', () => {
          enterRoom(nextIdx, true);
          screenState = 'play';
        });
      } else if (prevId === 6 && !seen.includes('C2')) {
        startCutscene('C2', () => {
          enterRoom(nextIdx, true);
          screenState = 'play';
        });
      } else {
        enterRoom(nextIdx, true);
      }
    }
  } else if (lifeState === 'break') {
    if (pendingBreakSwap && stateTimer <= BREAK_TRANSITION_TIME * 0.5) {
      world = loadRoom(currentRoomData, isVariantBActive());
      pendingBreakSwap = false;
    }
    if (stateTimer <= 0) {
      resetWorldHazards(world);
      resetPlayer(player, world.spawn);
      resetPlayInteractiveState({resetRoomCounters: false});
      updatePlateDoorStates(world, player);
      spawnReformParticles(
        world.spawn.x + player.w * 0.5,
        world.spawn.y + player.h * 0.5,
        DEATH_REFORM_TIME,
        getPalette().player,
        player.mutilation
      );
      playRespawn(player.mutilation);
      lifeState = 'reform';
      stateTimer = DEATH_REFORM_TIME;
    }
  } else if (lifeState === 'shatter' && stateTimer <= 0) {
    // Patch Cards on Death 2 in Rooms 4-9
    const showPatchCards =
      !parkourSession &&
      getRoomDeaths() === 2 &&
      currentRoomData.id >= 4 &&
      currentRoomData.id <= 9 &&
      !loadSaveData().settings.fastRespawn;
    if (showPatchCards) {
      const choices = getPatchCardChoices(currentRoomData);
      if (choices.length >= 1) {
        patchCardState = {
          choices,
          selected: 0,
          timer: PATCH_CARD_TIME,
          maxTime: PATCH_CARD_TIME,
        };
        playPatchCardsOpen();
        lifeState = 'patchcards';
        tickInput(dt);
        return;
      }
    }

    resetWorldHazards(world);
    resetPlayer(player, world.spawn);
    resetPlayInteractiveState({resetRoomCounters: false});
    updatePlateDoorStates(world, player);
    spawnReformParticles(
      world.spawn.x + player.w * 0.5,
      world.spawn.y + player.h * 0.5,
      DEATH_REFORM_TIME,
      getPalette().player,
      player.mutilation
    );
    playRespawn(player.mutilation);
    lifeState = 'reform';
    stateTimer = DEATH_REFORM_TIME;
  } else if (lifeState === 'reform' && stateTimer <= 0) {
    consumeJumpBuffer();
    consumeDashBuffer();
    lifeState = 'playing';
    stateTimer = 0;
  }

  tickInput(dt);
}

// --- Pixel-art background passes (rendered onto 320x180 buffer) ---

function drawIntroBackground() {
  const palette = getPalette();
  const t = introTimer;
  bufferCtx.fillStyle = '#05070a';
  bufferCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // CRT power-on horizontal phosphor beam (0.0s .. 0.32s)
  if (t < 0.32) {
    const p = Math.min(1, t / 0.32);
    const beamW = Math.round(LOGICAL_WIDTH * Math.pow(p, 0.65));
    const beamH = p < 0.65 ? 2 : Math.round(2 + ((p - 0.65) / 0.35) * 18);
    bufferCtx.fillStyle = '#33ff88';
    bufferCtx.fillRect(
      Math.round((LOGICAL_WIDTH - beamW) * 0.5),
      Math.round(LOGICAL_HEIGHT * 0.5 - beamH * 0.5),
      beamW,
      beamH
    );
    return;
  }

  // Subtle retro grid backdrop
  bufferCtx.fillStyle = '#091812';
  for (let y = 16; y < LOGICAL_HEIGHT; y += 18) {
    bufferCtx.fillRect(0, y, LOGICAL_WIDTH, 1);
  }
  for (let x = 20; x < LOGICAL_WIDTH; x += 24) {
    bufferCtx.fillRect(x, 0, 1, LOGICAL_HEIGHT);
  }

  // Animated phosphor scan beam
  const sweepY = Math.round(((t * 48) % (LOGICAL_HEIGHT + 20)) - 10);
  bufferCtx.save();
  bufferCtx.fillStyle = palette.edge;
  bufferCtx.globalAlpha = 0.09;
  bufferCtx.fillRect(0, sweepY, LOGICAL_WIDTH, 5);
  bufferCtx.globalAlpha = 0.22;
  bufferCtx.fillRect(0, sweepY + 2, LOGICAL_WIDTH, 1);

  // Rising pixel dust motes
  for (let i = 0; i < 14; i++) {
    const mx = Math.round(((i * 53 + t * (9 + (i % 4) * 3)) % (LOGICAL_WIDTH - 12)) + 6);
    const my = Math.round(
      LOGICAL_HEIGHT - (((i * 37 + t * (16 + (i % 5) * 4)) % (LOGICAL_HEIGHT - 16)) + 8)
    );
    bufferCtx.globalAlpha = 0.22 + (i % 3) * 0.1;
    bufferCtx.fillStyle = i % 3 === 0 ? '#ffbe55' : palette.edge;
    bufferCtx.fillRect(mx, my, 2, 2);
  }

  // Bouncing Echo & Dae pixel companions beneath credits (0.32s .. 2.25s)
  if (t < 2.25) {
    const railY = 128;
    const span = Math.min(1, (t - 0.32) / 0.32);
    const railW = Math.round(140 * span);
    bufferCtx.globalAlpha = 0.45;
    bufferCtx.fillStyle = palette.edge;
    bufferCtx.fillRect(Math.round(LOGICAL_WIDTH * 0.5 - railW * 0.5), railY, railW, 1);

    if (t >= 0.52) {
      const hopA = Math.abs(Math.sin((t - 0.52) * 4.8)) * 11;
      const hopB = Math.abs(Math.sin((t - 0.52) * 4.8 + 1.4)) * 9;
      const echoX = Math.round(LOGICAL_WIDTH * 0.5 - 22 + Math.sin(t * 1.4) * 14);
      const daeX = Math.round(LOGICAL_WIDTH * 0.5 + 14 - Math.sin(t * 1.4) * 14);
      bufferCtx.globalAlpha = 0.9;
      bufferCtx.fillStyle = '#33ff88';
      bufferCtx.fillRect(echoX, Math.round(railY - 6 - hopA), 6, 6);
      bufferCtx.strokeStyle = '#ffbe55';
      bufferCtx.lineWidth = 1;
      bufferCtx.strokeRect(daeX + 0.5, Math.round(railY - 6 - hopB) + 0.5, 5, 5);
    }
  } else {
    // Spotlight band behind "DEADBOOT" reveal
    const p = Math.min(1, (t - 2.25) / 0.3);
    bufferCtx.globalAlpha = 0.08 * p;
    bufferCtx.fillStyle = palette.edge;
    bufferCtx.fillRect(0, 62, LOGICAL_WIDTH, 48);
  }
  bufferCtx.restore();
}

function drawTitleBackground() {
  const palette = getPalette();
  bufferCtx.fillStyle = '#05070a';
  bufferCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Retro grid lines
  bufferCtx.fillStyle = '#091c14';
  for (let y = 16; y < LOGICAL_HEIGHT; y += 18) {
    bufferCtx.fillRect(0, y, LOGICAL_WIDTH, 1);
  }
  for (let x = 20; x < LOGICAL_WIDTH; x += 24) {
    bufferCtx.fillRect(x, 0, 1, LOGICAL_HEIGHT);
  }

  // Phosphor horizon bands
  bufferCtx.save();
  bufferCtx.fillStyle = palette.edge;
  bufferCtx.globalAlpha = 0.08;
  bufferCtx.fillRect(0, 152, LOGICAL_WIDTH, 10);
  bufferCtx.globalAlpha = 0.18;
  bufferCtx.fillRect(0, 160, LOGICAL_WIDTH, 1);

  // Subtle scanline sweep
  const sweepY = Math.round((elapsedTime * 22) % LOGICAL_HEIGHT);
  bufferCtx.globalAlpha = 0.07;
  bufferCtx.fillRect(0, sweepY, LOGICAL_WIDTH, 4);

  // Corner CRT calibration brackets
  bufferCtx.globalAlpha = 0.45;
  bufferCtx.fillRect(4, 4, 8, 1);
  bufferCtx.fillRect(4, 4, 1, 8);
  bufferCtx.fillRect(LOGICAL_WIDTH - 12, 4, 8, 1);
  bufferCtx.fillRect(LOGICAL_WIDTH - 5, 4, 1, 8);
  bufferCtx.fillRect(4, LOGICAL_HEIGHT - 5, 8, 1);
  bufferCtx.fillRect(4, LOGICAL_HEIGHT - 12, 1, 8);
  bufferCtx.fillRect(LOGICAL_WIDTH - 12, LOGICAL_HEIGHT - 5, 8, 1);
  bufferCtx.fillRect(LOGICAL_WIDTH - 5, LOGICAL_HEIGHT - 12, 1, 8);

  // Drifting Echo & Dae pixel silhouettes along the horizon
  const echoX = Math.round(18 + ((elapsedTime * 18) % (LOGICAL_WIDTH - 48)));
  const daeX = Math.round(LOGICAL_WIDTH - 24 - ((elapsedTime * 14) % (LOGICAL_WIDTH - 48)));
  bufferCtx.globalAlpha = 0.72;
  bufferCtx.fillStyle = '#33ff88';
  bufferCtx.fillRect(echoX, 154, 6, 6);
  bufferCtx.strokeStyle = '#ffbe55';
  bufferCtx.lineWidth = 1;
  bufferCtx.strokeRect(daeX + 0.5, 154.5, 5, 5);
  bufferCtx.restore();
}

function drawEndingBackground() {
  if (!activeEnding) {
    return;
  }
  const progress = 1 - Math.max(0, endingTimer) / ENDING_ANIM_TIME;

  bufferCtx.fillStyle =
    activeEnding.id === 'keep_bouncing' && progress < 0.14 && !isFlashReduced()
      ? '#ffffff'
      : '#05070a';
  bufferCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Quiet drifting phosphor stars
  bufferCtx.save();
  for (let i = 0; i < 18; i++) {
    const sx = Math.round((i * 47 + elapsedTime * (4 + (i % 3) * 2)) % LOGICAL_WIDTH);
    const sy = Math.round(14 + ((i * 29) % 126));
    bufferCtx.globalAlpha = 0.18 + 0.18 * Math.abs(Math.sin(elapsedTime * 2 + i));
    bufferCtx.fillStyle = i % 3 === 0 ? '#ffbe55' : '#33ff88';
    bufferCtx.fillRect(sx, sy, 1, 1);
  }

  // Horizon floor rail & Echo/Dae silhouettes
  bufferCtx.globalAlpha = 0.35;
  bufferCtx.fillStyle = '#33ff88';
  bufferCtx.fillRect(48, 146, LOGICAL_WIDTH - 96, 1);

  if (activeEnding.id === 'let_go') {
    const dotSize = Math.max(1, Math.round((1 - Math.min(1, progress * 1.15)) * 10));
    bufferCtx.globalAlpha = 0.9;
    bufferCtx.fillStyle = '#33ff88';
    bufferCtx.fillRect(
      Math.round(LOGICAL_WIDTH * 0.5 - dotSize * 0.5),
      Math.round(140 - dotSize * 0.5),
      dotSize,
      dotSize
    );
  } else if (activeEnding.id === 'send') {
    bufferCtx.globalAlpha = 0.95;
    bufferCtx.fillStyle = '#33ff88';
    bufferCtx.fillRect(LOGICAL_WIDTH * 0.5 - 12, 138, 8, 8);
    bufferCtx.strokeStyle = '#ffbe55';
    bufferCtx.lineWidth = 1;
    bufferCtx.strokeRect(LOGICAL_WIDTH * 0.5 + 4.5, 138.5, 7, 7);
  } else {
    bufferCtx.globalAlpha = 0.85;
    bufferCtx.fillStyle = '#33ff88';
    bufferCtx.fillRect(LOGICAL_WIDTH * 0.5 - 4, 138, 8, 8);
  }
  bufferCtx.restore();
}

function applyScreenTearTransition() {
  const progress = 1 - Math.max(0, stateTimer) / BREAK_TRANSITION_TIME;
  const intensity = Math.sin(progress * Math.PI);

  if (isReduceEffects()) {
    const palette = getPalette();
    bufferCtx.fillStyle = palette.bg;
    bufferCtx.save();
    bufferCtx.globalAlpha = Math.min(0.85, intensity * 0.85);
    bufferCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    bufferCtx.restore();
    return;
  }

  tearCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  tearCtx.drawImage(bufferCanvas, 0, 0);

  const palette = getPalette();
  bufferCtx.fillStyle = palette.bg;
  bufferCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const sliceHeight = 6;
  for (let y = 0; y < LOGICAL_HEIGHT; y += sliceHeight) {
    const noise =
      Math.sin(y * 1.7 + stateTimer * 48) * Math.cos(y * 0.6 - stateTimer * 33);
    const offsetX = Math.round(noise * 28 * intensity);
    bufferCtx.drawImage(
      tearCanvas,
      0,
      y,
      LOGICAL_WIDTH,
      sliceHeight,
      offsetX,
      y,
      LOGICAL_WIDTH,
      sliceHeight
    );
  }
}

function drawRoomClearWipe(palette) {
  const progress = 1 - Math.max(0, stateTimer) / ROOM_CLEAR_TIME;
  const wipeHeight = Math.round(LOGICAL_HEIGHT * progress);

  bufferCtx.fillStyle = palette.bg;
  bufferCtx.fillRect(0, 0, LOGICAL_WIDTH, wipeHeight * 0.5);
  bufferCtx.fillRect(
    0,
    LOGICAL_HEIGHT - wipeHeight * 0.5,
    LOGICAL_WIDTH,
    wipeHeight * 0.5
  );
}

// --- Native HiDPI Crisp Text & UI Overlay Pass (drawn onto displayCtx) ---

function drawIntroText(ctx, palette) {
  const t = introTimer;
  const crtOn = isCrtEnabled();
  const reduce = isReduceEffects();
  ctx.textAlign = 'center';

  if (t < 2.25) {
    if (t >= 0.3) {
      const studio = "TAWHID'S GAMES";
      const chars = Math.min(studio.length, Math.floor((t - 0.3) * 22) + 1);
      const visible = studio.slice(0, chars);
      const fadeOut = t > 1.95 ? Math.max(0, 1 - (t - 1.95) / 0.3) : 1;

      ctx.save();
      ctx.globalAlpha = fadeOut;
      ctx.font = `400 10px ${TITLE_FONT_FAMILY}`;
      if (crtOn && !reduce) {
        ctx.fillStyle = '#ff3355';
        ctx.fillText(visible, LOGICAL_WIDTH * 0.5 - 1, 74);
        ctx.fillStyle = '#40e0ff';
        ctx.fillText(visible, LOGICAL_WIDTH * 0.5 + 1, 74);
      }
      if (crtOn) {
        ctx.shadowColor = '#33ff88';
        ctx.shadowBlur = 7;
      }
      ctx.fillStyle = '#33ff88';
      ctx.fillText(visible, LOGICAL_WIDTH * 0.5, 74);
      ctx.restore();
    }

    if (t >= 1.15) {
      const pAlpha = Math.min(1, (t - 1.15) / 0.32) * (t > 1.95 ? Math.max(0, 1 - (t - 1.95) / 0.3) : 1);
      const slideY = Math.round((1 - Math.min(1, (t - 1.15) / 0.3)) * 6);
      ctx.save();
      ctx.globalAlpha = pAlpha;
      ctx.font = `700 7px ${FONT_FAMILY}`;
      ctx.fillStyle = '#ffbe55';
      ctx.fillText('PRESENTS', LOGICAL_WIDTH * 0.5, 96 + slideY);
      ctx.restore();
    }
  } else {
    const localT = t - 2.25;
    const bounce = Math.exp(-localT * 5.2) * Math.cos(localT * 18) * 6;
    const alpha = Math.min(1, localT / 0.22);
    const titleY = Math.round(80 - Math.abs(bounce));

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `400 18px ${TITLE_FONT_FAMILY}`;
    if (crtOn && !reduce) {
      const fringe = Math.max(0.8, Math.abs(bounce) * 0.35);
      ctx.fillStyle = '#ff3355';
      ctx.fillText('DEADBOOT', LOGICAL_WIDTH * 0.5 - fringe, titleY);
      ctx.fillStyle = '#40e0ff';
      ctx.fillText('DEADBOOT', LOGICAL_WIDTH * 0.5 + fringe, titleY);
    }
    if (crtOn) {
      ctx.shadowColor = palette.edge;
      ctx.shadowBlur = 10;
    }
    ctx.fillStyle = palette.edge;
    ctx.fillText('DEADBOOT', LOGICAL_WIDTH * 0.5, titleY);
    ctx.restore();

    if (localT >= 0.25) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (localT - 0.25) / 0.28);
      ctx.font = `700 6px ${FONT_FAMILY}`;
      ctx.fillStyle = '#ffbe55';
      ctx.fillText('Bounce Back', LOGICAL_WIDTH * 0.5, 95);
      ctx.restore();
    }

    if (localT >= 0.42) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (localT - 0.42) / 0.35);
      ctx.font = `400 5.2px ${FONT_FAMILY}`;
      ctx.fillStyle = '#8aa899';
      ctx.fillText('WHAT YOU LEAVE BEHIND STAYS.', LOGICAL_WIDTH * 0.5, 106);
      ctx.restore();
    }
  }

  drawUiButton(
    ctx,
    232,
    161,
    80,
    12,
    '[ENTER / TAP] SKIP',
    palette,
    {fontSize: 4.5, border: '#6b7280', textColor: '#d9ffea'}
  );
  ctx.textAlign = 'left';
}

function drawNoticeScreen(ctx, palette) {
  ctx.fillStyle = 'rgba(5, 7, 10, 0.94)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const boxX = 36;
  const boxY = 28;
  const boxW = 248;
  const boxH = 124;

  ctx.fillStyle = '#070b10';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#ffbe55';
  ctx.lineWidth = 0.85;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.textAlign = 'center';
  ctx.font = `700 7.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffbe55';
  ctx.fillText('PHOTOSENSITIVITY NOTICE', LOGICAL_WIDTH * 0.5, 45);

  ctx.fillStyle = '#243b31';
  ctx.fillRect(boxX + 14, 51, boxW - 28, 0.6);

  ctx.font = `500 5.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#d9ffea';
  ctx.fillText('FLASHING LIGHTS AND SCREEN SHAKE MAY OCCUR.', LOGICAL_WIDTH * 0.5, 65);
  ctx.fillText('LIGHT PATTERNS CAN AFFECT SENSITIVE PLAYERS.', LOGICAL_WIDTH * 0.5, 78);
  ctx.fillStyle = '#8aa899';
  ctx.fillText('ADJUST MOTION IN OPTIONS AT ANY TIME.', LOGICAL_WIDTH * 0.5, 92);

  const reduceOn = isFlashReduced() && getShakeLevel() !== 'full';
  drawUiButton(
    ctx,
    64,
    106,
    192,
    14,
    `[R] REDUCE FLASH & SHAKE: ${reduceOn ? 'ON' : 'OFF'}`,
    palette,
    {
      active: noticeCursor === 1 || reduceOn,
      border: noticeCursor === 1 ? '#ffffff' : reduceOn ? '#33ff88' : '#243b31',
      textColor: reduceOn ? '#33ff88' : '#d9ffea',
      fontSize: 4.5,
    }
  );

  drawUiButton(
    ctx,
    86,
    126,
    148,
    15,
    '[ENTER / TAP] CONTINUE',
    palette,
    {
      active: noticeCursor === 0,
      border: noticeCursor === 0 ? '#ffffff' : palette.edge,
      textColor: '#ffffff',
      fontSize: 4.8,
    }
  );
  ctx.textAlign = 'left';
}

function drawTitleText(ctx, palette) {
  const reduce = isReduceEffects();
  const crtOn = isCrtEnabled();
  const glitchTick = !reduce && Math.sin(elapsedTime * 19) > 0.86;
  const gx = glitchTick ? Math.round(Math.sin(elapsedTime * 97) * 3) : 0;

  ctx.font = `400 18px ${TITLE_FONT_FAMILY}`;
  ctx.textAlign = 'center';

  if (crtOn && !reduce) {
    const fringe = glitchTick ? 1.8 : 0.75;
    ctx.save();
    ctx.globalAlpha = glitchTick ? 0.85 : 0.42;
    ctx.fillStyle = '#ff3355';
    ctx.fillText('DEADBOOT', LOGICAL_WIDTH * 0.5 - fringe + gx, 31);
    ctx.fillStyle = '#40e0ff';
    ctx.fillText('DEADBOOT', LOGICAL_WIDTH * 0.5 + fringe - gx, 31);
    ctx.restore();
  }

  ctx.save();
  if (crtOn) {
    ctx.shadowColor = palette.edge;
    ctx.shadowBlur = reduce ? 4 : 9;
  }
  ctx.fillStyle = palette.edge;
  ctx.fillText('DEADBOOT', LOGICAL_WIDTH * 0.5 + gx, 31);
  ctx.restore();

  ctx.font = `700 5.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffbe55';
  ctx.fillText('Bounce Back', LOGICAL_WIDTH * 0.5, 40.5);

  ctx.font = `400 4.8px ${FONT_FAMILY}`;
  ctx.fillStyle = '#8aa899';
  ctx.fillText('WHAT YOU LEAVE BEHIND STAYS.', LOGICAL_WIDTH * 0.5, 48);

  // Slot 1 box
  ctx.fillStyle = 'rgba(7, 11, 16, 0.85)';
  ctx.fillRect(58, 51, 204, 59);
  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = 0.7;
  ctx.strokeRect(58, 51, 204, 59);

  ctx.font = `700 5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#8aa899';
  ctx.textAlign = 'left';
  ctx.fillText('SLOT 1 // ECHO', 65, 59);

  if (isSecretClockMinute()) {
    const blinkOn = Math.floor(elapsedTime * 3) % 2 === 0;
    ctx.font = `600 4.2px ${FONT_FAMILY}`;
    ctx.fillStyle = '#40e0ff';
    ctx.textAlign = 'right';
    ctx.fillText(`WREN // ${getSecretClockMinuteString()}`, 246, 59);
    if (blinkOn) {
      ctx.strokeStyle = '#40e0ff';
      ctx.lineWidth = 0.7;
      ctx.strokeRect(249, 54.5, 5, 5);
    }
  }

  const options = getTitleOptions();
  ctx.font = `700 ${options.length >= 6 ? 5.1 : options.length >= 5 ? 5.5 : 6}px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  for (let i = 0; i < options.length; i++) {
    const selected = i === titleCursor;
    const isConfirmingReset =
      options[i] === 'RESET ALL' && resetConfirmTimer > 0;
    const optionText = isConfirmingReset
      ? 'PRESS AGAIN TO CONFIRM'
      : options[i];
    const row = getTitleRowRect(i, options.length);
    ctx.fillStyle = selected ? '#0d1f17' : 'rgba(9, 16, 24, 0.72)';
    ctx.fillRect(row.x, row.y, row.w, row.h);
    ctx.strokeStyle = isConfirmingReset
      ? '#ff5577'
      : selected
        ? '#ffffff'
        : '#1e352b';
    ctx.lineWidth = selected ? 0.75 : 0.45;
    ctx.strokeRect(row.x, row.y, row.w, row.h);

    ctx.fillStyle = isConfirmingReset
      ? '#ff5577'
      : selected
        ? '#ffffff'
        : options[i] === 'CUSTOM LEVEL BUILDER'
          ? '#40e0ff'
          : palette.edge;
    const label = selected ? `> ${optionText} <` : optionText;
    const oy = row.y + row.h * 0.74;
    if (selected && crtOn) {
      ctx.save();
      ctx.shadowColor = isConfirmingReset ? '#ff5577' : palette.edge;
      ctx.shadowBlur = 6;
      ctx.fillText(label, LOGICAL_WIDTH * 0.5, oy);
      ctx.restore();
    } else {
      ctx.fillText(label, LOGICAL_WIDTH * 0.5, oy);
    }
  }

  // Slot 2 box (Ending-reactive persistent memory)
  const daeDeaths = getDaeSlot2Deaths();
  const endState = savedData.endingState || {};
  const lastEnd = endState.lastEnding;
  const sent = lastEnd === 'send' || Boolean(savedData.sendMeta?.sent);
  const deletedBox = lastEnd === 'let_go' && Boolean(endState.deletedFiles);
  const keepRunningBox = lastEnd === 'keep_bouncing';

  ctx.fillStyle = 'rgba(7, 11, 16, 0.78)';
  ctx.fillRect(58, 113, 204, 21);
  ctx.strokeStyle = deletedBox
    ? '#ff5577'
    : keepRunningBox
      ? '#ff3cac'
      : sent
        ? '#ffbe55'
        : '#4b5563';
  ctx.lineWidth = 0.65;
  ctx.strokeRect(58, 113, 204, 21);

  if (deletedBox) {
    ctx.font = `600 4.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ff5577';
    ctx.textAlign = 'left';
    ctx.fillText('SLOT 2 // DELETED', 64, 121.5);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#9ca3af';
    ctx.fillText('FILES: 0   NO CONTINUE', 256, 121.5);
    ctx.textAlign = 'left';
    ctx.font = `400 4.1px ${FONT_FAMILY}`;
    ctx.fillStyle = '#6b7280';
    ctx.fillText('DAE_BEST.SAV WIPED', 64, 129.5);
  } else if (keepRunningBox) {
    const cronSecs = getSecondsUntilNextCronRun(getCurrentClock(), 3, 0);
    const cronHhMmSs = formatCountdownHhMmSs(cronSecs);
    ctx.font = `400 4.4px ${FONT_FAMILY}`;
    ctx.fillStyle = '#d9ffea';
    ctx.textAlign = 'left';
    ctx.fillText(`SLOT 2 // DAE   ROOM 9   DEATHS ${daeDeaths}`, 64, 121.5);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff3cac';
    ctx.fillText('HOSTING RENEWED', 256, 121.5);
    ctx.textAlign = 'left';
    ctx.font = `500 4.1px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffbe55';
    ctx.fillText(`CRON 03:00  NEXT ${cronHhMmSs}`, 64, 129.5);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#8aa899';
    ctx.fillText('restore_deadboot.sh', 256, 129.5);
  } else if (sent) {
    const reply = endState.sendReply || 'send me the link';
    ctx.font = `500 4.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffbe55';
    ctx.textAlign = 'left';
    ctx.fillText(`DAE: ${reply}`, 64, 121.5);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#33ff88';
    ctx.fillText('SENT', 256, 121.5);
    ctx.textAlign = 'left';
    ctx.font = `400 4.1px ${FONT_FAMILY}`;
    ctx.fillStyle = '#d9ffea';
    ctx.fillText('LAST PLAYED: TODAY', 64, 129.5);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#8aa899';
    ctx.fillText(`ROOM 9   DEATHS ${daeDeaths}`, 256, 129.5);
  } else {
    ctx.font = `400 4.6px ${FONT_FAMILY}`;
    ctx.fillStyle = '#9ca3af';
    ctx.textAlign = 'left';
    ctx.fillText(`SLOT 2 // DAE   ROOM 9   DEATHS ${daeDeaths}`, 64, 123);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ff5577';
    ctx.fillText('LOCKED', 256, 123);
  }

  // Controls footer
  ctx.textAlign = 'center';
  ctx.font = `400 4.8px ${FONT_FAMILY}`;
  ctx.fillStyle = palette.edge;
  ctx.fillText(
    'MOVE: ARROWS/AD   JUMP: SPACE   DASH: SHIFT   RESTART: R',
    LOGICAL_WIDTH * 0.5,
    147
  );
  ctx.fillStyle = '#8aa899';
  ctx.fillText(
    'INTERACT: E   SKIP: ENTER   MUTE: M   PAUSE: ESC',
    LOGICAL_WIDTH * 0.5,
    157
  );

  ctx.textAlign = 'left';
  ctx.font = `400 5px ${FONT_FAMILY}`;
  const total = getTotalBounces();
  const lifetime = getLifetimeBounces();
  if (lifetime > 0 || total > 0) {
    ctx.fillStyle = palette.edge;
    const bounceLabel =
      total > 0
        ? `RUN DEATHS: ${total}   LIFETIME: ${lifetime}`
        : `LIFETIME DEATHS: ${lifetime}`;
    ctx.fillText(bounceLabel, 8, 172);
  }

  if (savedData.endings.length > 0) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffbe55';
    ctx.fillText(`ENDINGS: ${savedData.endings.length}/3`, LOGICAL_WIDTH - 8, 172);
    ctx.textAlign = 'left';
  }
}


function wrapGuideLines(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const candidate = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(candidate).width <= maxW) {
      line = candidate;
    } else {
      if (line) {
        lines.push(line);
      }
      line = words[i];
    }
  }
  if (line) {
    lines.push(line);
  }
  return lines;
}

function drawTitleGuideModal(ctx, palette) {
  ctx.fillStyle = 'rgba(5, 7, 10, 0.92)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const boxX = 10;
  const boxY = 8;
  const boxW = 300;
  const boxH = 164;

  ctx.fillStyle = '#070b10';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = 0.75;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.font = `700 6.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffbe55';
  ctx.textAlign = 'left';
  ctx.fillText('FIELD GUIDE', boxX + 8, boxY + 12);

  drawUiButton(
    ctx,
    226,
    11,
    76,
    11,
    '[ESC / ENTER] BACK',
    palette,
    {fontSize: 4.4, textColor: '#d9ffea'}
  );

  // Room tabs 01..10
  ctx.font = `700 5px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  for (let i = 0; i < GUIDE_ENTRIES.length; i++) {
    const tx = boxX + 8 + i * 28.5;
    const ty = boxY + 18;
    const tw = 27;
    const th = 11;
    const active = i === guideRoomIndex;
    ctx.fillStyle = active ? '#13241c' : '#0a1017';
    ctx.fillRect(tx, ty, tw, th);
    ctx.strokeStyle = active ? palette.edge : '#24342d';
    ctx.lineWidth = active ? 0.8 : 0.5;
    ctx.strokeRect(tx, ty, tw, th);
    ctx.fillStyle = active ? '#ffffff' : '#8aa899';
    ctx.fillText(String(GUIDE_ENTRIES[i].id).padStart(2, '0'), tx + tw * 0.5, ty + 7.8);
  }

  const entry = getGuideEntry(guideRoomIndex);
  const roomNum = String(entry.id).padStart(2, '0');

  ctx.font = `700 6px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(`${roomNum} // ${entry.name}`, boxX + 8, boxY + 40);

  const fileLabel = entry.fileName ? `FILE: ${entry.fileName}` : 'NO FILE';
  const metaText = `PAR ${entry.par}   BREAK ${entry.breakAfter}   ${fileLabel}`;
  ctx.font = `500 4.6px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffbe55';
  ctx.textAlign = 'right';
  ctx.fillText(metaText, boxX + boxW - 8, boxY + 40);

  ctx.fillStyle = palette.edge;
  ctx.fillRect(boxX + 8, boxY + 44, boxW - 16, 0.6);

  // Wrapped guide sections inside clipped scroll area
  const contentX = boxX + 8;
  const contentY = boxY + 47;
  const contentW = boxW - 20;
  const contentH = 100;

  ctx.font = `400 4.6px ${FONT_FAMILY}`;
  const sections = [
    {label: 'HOW TO CLEAR', color: '#33ff88', lines: wrapGuideLines(ctx, entry.clear, contentW)},
    {label: 'WHAT YOU CAN DO', color: '#ffbe55', lines: wrapGuideLines(ctx, entry.actions, contentW)},
    {label: 'STORY', color: '#40e0ff', lines: wrapGuideLines(ctx, entry.story, contentW)},
  ];

  let totalH = 0;
  for (let s = 0; s < sections.length; s++) {
    totalH += 8 + sections[s].lines.length * 7.2 + 3.5;
  }
  guideMaxScroll = Math.max(0, Math.ceil(totalH - contentH));
  if (guideScroll > guideMaxScroll) {
    guideScroll = guideMaxScroll;
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(boxX + 6, contentY, boxW - 12, contentH);
  ctx.clip();

  let cursorY = contentY + 6 - guideScroll;
  ctx.textAlign = 'left';
  for (let s = 0; s < sections.length; s++) {
    const sec = sections[s];
    ctx.font = `700 4.8px ${FONT_FAMILY}`;
    ctx.fillStyle = sec.color;
    ctx.fillText(sec.label, contentX, cursorY);
    cursorY += 7.5;

    ctx.font = `400 4.6px ${FONT_FAMILY}`;
    ctx.fillStyle = '#d9ffea';
    for (let l = 0; l < sec.lines.length; l++) {
      ctx.fillText(sec.lines[l], contentX, cursorY);
      cursorY += 7.2;
    }
    cursorY += 3.5;
  }
  ctx.restore();

  if (guideMaxScroll > 0) {
    const barX = boxX + boxW - 7;
    const thumbH = Math.max(12, Math.round((contentH / totalH) * contentH));
    const thumbY =
      contentY +
      Math.round((guideScroll / guideMaxScroll) * (contentH - thumbH));
    ctx.fillStyle = '#13241c';
    ctx.fillRect(barX, contentY, 2, contentH);
    ctx.fillStyle = palette.edge;
    ctx.fillRect(barX, thumbY, 2, thumbH);
  }

  ctx.fillStyle = '#24342d';
  ctx.fillRect(boxX + 8, boxY + 150, boxW - 16, 0.5);

  drawUiButton(ctx, 18, 158, 34, 10.5, '< PREV', palette, {fontSize: 4.4});
  drawUiButton(ctx, 55, 158, 34, 10.5, 'NEXT >', palette, {fontSize: 4.4});
  if (guideMaxScroll > 0) {
    drawUiButton(ctx, 94, 158, 18, 10.5, 'UP', palette, {
      fontSize: 4.4,
      active: guideScroll > 0,
    });
    drawUiButton(ctx, 115, 158, 18, 10.5, 'DN', palette, {
      fontSize: 4.4,
      active: guideScroll < guideMaxScroll,
    });
  }

  ctx.font = `500 4.6px ${FONT_FAMILY}`;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffbe55';
  ctx.fillText(`ROOM ${guideRoomIndex + 1}/${GUIDE_ENTRIES.length}`, boxX + boxW - 8, boxY + 159);
  ctx.textAlign = 'left';
}

function drawMutationDiffPanel(ctx, palette) {
  const mutations = getActiveMutations();
  if (mutations.length === 0 || debugVisible) {
    return;
  }

  const lines = [];
  const comments = [];
  for (let i = 0; i < mutations.length; i++) {
    const trait = getTrait(mutations[i]);
    const pair = trait && Array.isArray(trait.diff) ? trait.diff : null;
    if (pair && pair.length >= 2) {
      lines.push({kind: '-', text: pair[0]});
      lines.push({kind: '+', text: pair[1]});
    }
    if (trait && trait.comment) {
      comments.push(trait.comment);
    }
  }
  if (lines.length === 0) {
    return;
  }

  const comboName = getNamedCombo(mutations);
  const headerLines = comboName ? 1 : 0;
  const commentLines = comments.length > 0 ? 1 : 0;
  const boxW = 104;
  const boxH = 5 + (headerLines + lines.length + commentLines) * 8;
  const boxX = LOGICAL_WIDTH - boxW - 4;
  const boxY = isDialogueAtTop() ? 48 : 13;

  ctx.fillStyle = 'rgba(5, 7, 10, 0.86)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = comboName ? '#ffbe55' : palette.edge;
  ctx.lineWidth = 0.6;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.textAlign = 'left';
  let row = 0;
  if (comboName) {
    ctx.font = `700 5.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffbe55';
    ctx.fillText(comboName, boxX + 4, boxY + 9 + row * 8);
    row += 1;
  }
  ctx.font = `600 5.5px ${FONT_FAMILY}`;
  for (let i = 0; i < lines.length; i++) {
    const entry = lines[i];
    ctx.fillStyle = entry.kind === '-' ? '#ff5577' : '#33ff88';
    ctx.fillText(entry.text, boxX + 4, boxY + 9 + row * 8);
    row += 1;
  }
  if (comments.length > 0) {
    ctx.font = `500 5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#8aa899';
    ctx.fillText(comments[0], boxX + 4, boxY + 9 + row * 8);
  }
}

function drawDeathsHudIcon(ctx, x, tier, variantB, palette, breakAfter = 3) {
  const tierColor =
    tier === 0 ? palette.edge : tier === 1 ? '#ffbe55' : '#ff5577';
  const deaths = getRoomDeaths();

  ctx.font = `700 4.6px ${FONT_FAMILY}`;
  ctx.fillStyle = tierColor;
  ctx.textAlign = 'left';
  const label = 'DEATHS';
  ctx.fillText(label, x, 7.5);
  const labelW = Math.ceil(ctx.measureText(label).width);

  const pipCount = Math.min(6, Math.max(1, breakAfter));
  const pipW = pipCount >= 4 ? 3.5 : 5;
  const pipStep = pipCount >= 4 ? 5 : 6.5;
  const pipsStartX = x + labelW + 2.5;
  for (let i = 0; i < pipCount; i++) {
    const px = pipsStartX + i * pipStep;
    const isBreakPip = i === pipCount - 1;
    if (i < deaths) {
      ctx.fillStyle = tierColor;
      ctx.fillRect(px, 3, pipW, 4);
    } else {
      ctx.strokeStyle =
        isBreakPip && deaths >= pipCount - 1 ? '#ff5577' : palette.edge;
      ctx.lineWidth = 0.6;
      ctx.strokeRect(px, 3, pipW, 4);
    }
  }

  let endX = pipsStartX + pipCount * pipStep;
  if (variantB) {
    ctx.font = `700 4.6px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffbe55';
    ctx.fillText('B', endX + 1.5, 7.5);
    endX += Math.ceil(ctx.measureText('B').width) + 2;
  }
  return endX;
}

function drawGateHudIcon(ctx, x, gate, palette) {
  if (!gate) {
    return x;
  }

  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = palette.edge;
  ctx.fillRect(x - 3, 2, 0.7, 6);
  ctx.restore();

  if (gate.type === 'bounce_key') {
    const color = gate.unlocked ? '#33ff88' : '#ff5577';
    if (gate.unlocked) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 0.85;
      ctx.strokeRect(x + 0.5, 3, 3.5, 3.5);
      ctx.fillStyle = color;
      ctx.fillRect(x + 4, 4.2, 4.5, 1.2);
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = 0.85;
      ctx.strokeRect(x + 1.5, 1.6, 4, 2.8);
      ctx.fillStyle = color;
      ctx.fillRect(x + 0.5, 4, 6, 4.4);
    }
    const text = gate.unlocked ? 'KEY:OPEN' : 'KEY:LOCK';
    ctx.font = `700 4.6px ${FONT_FAMILY}`;
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.fillText(text, x + 9, 7.5);
    return x + 9 + Math.ceil(ctx.measureText(text).width);
  }

  if (gate.type === 'needs_tag') {
    const tag = (gate.requires || 'TAG').toUpperCase();
    const color = gate.satisfied
      ? '#33ff88'
      : gate.clearedInSession
        ? '#ffbe55'
        : '#ff5577';
    const text = gate.satisfied ? `${tag}:OK` : `REQ:${tag}`;
    ctx.font = `700 4.6px ${FONT_FAMILY}`;
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.fillText(text, x, 7.5);
    return x + Math.ceil(ctx.measureText(text).width);
  }
  return x;
}

function measureDeathsHudWidth(ctx, variantB, breakAfter = 3) {
  ctx.font = `700 4.6px ${FONT_FAMILY}`;
  const labelW = Math.ceil(ctx.measureText('DEATHS').width);
  const pipCount = Math.min(6, Math.max(1, breakAfter));
  const pipStep = pipCount >= 4 ? 5 : 6.5;
  let w = labelW + 2.5 + pipCount * pipStep;
  if (variantB) {
    w += Math.ceil(ctx.measureText('B').width) + 2;
  }
  return w;
}

function drawBuilderBackground() {
  const palette = getPalette();
  bufferCtx.fillStyle = '#05070a';
  bufferCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  bufferCtx.fillStyle = '#091812';
  for (let y = 16; y < LOGICAL_HEIGHT; y += 18) {
    bufferCtx.fillRect(0, y, LOGICAL_WIDTH, 1);
  }
  for (let x = 20; x < LOGICAL_WIDTH; x += 24) {
    bufferCtx.fillRect(x, 0, 1, LOGICAL_HEIGHT);
  }
  bufferCtx.save();
  bufferCtx.globalAlpha = 0.06;
  bufferCtx.fillStyle = palette.edge;
  const sweepY = Math.round((elapsedTime * 20) % LOGICAL_HEIGHT);
  bufferCtx.fillRect(0, sweepY, LOGICAL_WIDTH, 4);
  bufferCtx.restore();
}

function drawBuilderToolIcon(ctx, tool, cx, cy, palette) {
  ctx.save();
  if (tool.ch === '#') {
    ctx.fillStyle = palette.wall || '#1b2e26';
    ctx.fillRect(cx - 4, cy - 4, 8, 8);
    ctx.strokeStyle = palette.edge;
    ctx.lineWidth = 0.7;
    ctx.strokeRect(cx - 4, cy - 4, 8, 8);
  } else if (tool.ch === 'W') {
    ctx.fillStyle = palette.wall || '#1b2e26';
    ctx.fillRect(cx - 4, cy - 4, 8, 8);
    ctx.strokeStyle = '#ffbe55';
    ctx.lineWidth = 0.7;
    ctx.strokeRect(cx - 4, cy - 4, 8, 8);
    ctx.beginPath();
    ctx.moveTo(cx - 3, cy - 2);
    ctx.lineTo(cx, cy + 1);
    ctx.lineTo(cx + 3, cy - 1);
    ctx.stroke();
  } else if (tool.ch === '.') {
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(cx - 3.5, cy - 3.5);
    ctx.lineTo(cx + 3.5, cy + 3.5);
    ctx.moveTo(cx + 3.5, cy - 3.5);
    ctx.lineTo(cx - 3.5, cy + 3.5);
    ctx.stroke();
  } else if (tool.ch === '^') {
    ctx.fillStyle = palette.spike || '#ff3355';
    ctx.beginPath();
    ctx.moveTo(cx - 4.5, cy + 4);
    ctx.lineTo(cx - 2, cy - 3);
    ctx.lineTo(cx, cy + 4);
    ctx.lineTo(cx + 2, cy - 3);
    ctx.lineTo(cx + 4.5, cy + 4);
    ctx.closePath();
    ctx.fill();
  } else if (tool.ch === 'B') {
    ctx.fillStyle = '#33ff88';
    ctx.fillRect(cx - 4, cy + 2, 8, 2);
    ctx.fillStyle = '#ffbe55';
    ctx.fillRect(cx - 1, cy - 3, 2, 4);
    ctx.fillRect(cx - 3, cy - 1, 6, 1.5);
  } else if (tool.ch === 'v') {
    ctx.fillStyle = '#40e0ff';
    ctx.fillRect(cx - 4, cy - 4, 8, 2);
    ctx.fillStyle = '#ffbe55';
    ctx.fillRect(cx - 1, cy - 1, 2, 4);
    ctx.fillRect(cx - 3, cy + 1, 6, 1.5);
  } else if (tool.ch === 'F') {
    ctx.strokeStyle = '#40e0ff';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(cx - 4.5, cy - 2, 9, 4);
    ctx.fillStyle = '#40e0ff';
    ctx.fillRect(cx - 3, cy - 0.5, 2, 1);
    ctx.fillRect(cx + 1, cy - 0.5, 2, 1);
  } else if (tool.ch === 'S') {
    ctx.strokeStyle = '#ff3355';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy);
    ctx.lineTo(cx + 5, cy);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);
  } else if (tool.ch === 'P') {
    ctx.fillStyle = palette.player || '#33ff88';
    ctx.fillRect(cx - 3.5, cy - 3.5, 7, 7);
    ctx.fillStyle = '#05070a';
    ctx.fillRect(cx, cy - 1.5, 2, 2);
  } else if (tool.ch === 'E') {
    ctx.strokeStyle = palette.edge || '#33ff88';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 3.5, cy - 4, 7, 8);
    ctx.fillStyle = '#ffbe55';
    ctx.fillRect(cx - 1.5, cy - 2, 3, 4);
  }
  ctx.restore();
}

function drawBuilderUi(ctx, palette) {
  const stage = getActiveBuilderStage();
  if (!builderPreviewWorld) {
    refreshBuilderPreview();
  }

  // Top Bar
  drawUiButton(ctx, 4, 3, 28, 13, 'BACK', palette, {fontSize: 4.3});
  drawUiButton(ctx, 34, 3, 12, 13, '<', palette, {fontSize: 5});

  const slotLabel = `${parkourSave.activeStageIndex + 1}/${parkourSave.stages.length} ${stage.name}`;
  drawUiButton(ctx, 48, 3, 88, 13, slotLabel, palette, {
    fill: '#070b10',
    border: stage.tested ? '#33ff88' : '#ffbe55',
    textColor: '#d9ffea',
    fontSize: 4.1,
  });

  drawUiButton(ctx, 138, 3, 12, 13, '>', palette, {fontSize: 5});
  drawUiButton(ctx, 153, 3, 26, 13, '+NEW', palette, {fontSize: 4.2});
  drawUiButton(ctx, 181, 3, 23, 13, 'DEL', palette, {
    border: '#ff5577',
    textColor: '#ff99aa',
    fontSize: 4.2,
  });
  drawUiButton(ctx, 206, 3, 25, 13, 'GEN', palette, {
    border: '#40e0ff',
    textColor: '#a6f0ff',
    fontSize: 4.2,
  });
  drawUiButton(ctx, 234, 3, 36, 13, 'TEST', palette, {
    active: true,
    border: '#ffbe55',
    textColor: '#ffbe55',
    fontSize: 4.5,
  });
  drawUiButton(ctx, 273, 3, 43, 13, 'PLAY ∞', palette, {
    active: true,
    fill: '#132a1d',
    border: '#33ff88',
    textColor: '#ffffff',
    fontSize: 4.5,
  });

  // Left Tool Dock (2 x 5)
  for (let i = 0; i < BUILDER_TOOLS.length; i++) {
    const tool = BUILDER_TOOLS[i];
    const tc = i % 2;
    const tr = Math.floor(i / 2);
    const tx = 4 + tc * 34;
    const ty = 21 + tr * 27.5;
    const selected = i === builderToolIndex;

    ctx.fillStyle = selected ? '#13241c' : '#091018';
    ctx.fillRect(tx, ty, 32, 24);
    ctx.strokeStyle = selected ? '#ffffff' : '#243b31';
    ctx.lineWidth = selected ? 0.95 : 0.6;
    ctx.strokeRect(tx, ty, 32, 24);

    drawBuilderToolIcon(ctx, tool, tx + 16, ty + 9, palette);
    ctx.font = `700 4px ${FONT_FAMILY}`;
    ctx.fillStyle = selected ? '#ffffff' : '#9cc4b0';
    ctx.textAlign = 'center';
    ctx.fillText(tool.label, tx + 16, ty + 21.2);
  }
  ctx.textAlign = 'left';

  // Center Live Preview Viewport (0.75x scale of 320x180)
  builderWorldCtx.fillStyle = palette.bg;
  builderWorldCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  if (builderPreviewWorld) {
    drawWorld(builderWorldCtx, builderPreviewWorld, palette, elapsedTime, false);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(BUILDER_PREVIEW_X, BUILDER_PREVIEW_Y, BUILDER_PREVIEW_W, BUILDER_PREVIEW_H);
  ctx.clip();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    builderWorldCanvas,
    BUILDER_PREVIEW_X,
    BUILDER_PREVIEW_Y,
    BUILDER_PREVIEW_W,
    BUILDER_PREVIEW_H
  );

  // Subtle tile grid overlay on interior cells
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 0.45;
  for (let c = 1; c < GRID_COLS - 1; c++) {
    const gx = BUILDER_PREVIEW_X + c * 12;
    ctx.beginPath();
    ctx.moveTo(gx, BUILDER_PREVIEW_Y + 7.5);
    ctx.lineTo(gx, BUILDER_PREVIEW_Y + BUILDER_PREVIEW_H - 7.5);
    ctx.stroke();
  }
  for (let r = 1; r <= GRID_ROWS - 1; r++) {
    const gy = BUILDER_PREVIEW_Y + (r * TILE_SIZE + GRID_OFFSET_Y) * 0.75;
    ctx.beginPath();
    ctx.moveTo(BUILDER_PREVIEW_X + 12, gy);
    ctx.lineTo(BUILDER_PREVIEW_X + BUILDER_PREVIEW_W - 12, gy);
    ctx.stroke();
  }

  // Active tile cursor highlight
  const curX = BUILDER_PREVIEW_X + builderCursor.col * 12;
  const curY =
    BUILDER_PREVIEW_Y + (builderCursor.row * TILE_SIZE + GRID_OFFSET_Y) * 0.75;
  const pulse = 0.65 + 0.35 * Math.sin(elapsedTime * 7);
  ctx.strokeStyle = `rgba(255, 255, 255, ${pulse.toFixed(2)})`;
  ctx.lineWidth = 0.9;
  ctx.strokeRect(curX + 0.5, curY + 0.5, 11, 11);
  ctx.restore();

  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = 0.8;
  ctx.strokeRect(
    BUILDER_PREVIEW_X,
    BUILDER_PREVIEW_Y,
    BUILDER_PREVIEW_W,
    BUILDER_PREVIEW_H
  );

  // Builder inline notice / error banner
  if (builderNotice && builderNotice.timer > 0) {
    ctx.font = `700 4.8px ${FONT_FAMILY}`;
    const nw = Math.max(88, Math.ceil(ctx.measureText(builderNotice.text).width) + 14);
    const nx = Math.round(BUILDER_PREVIEW_X + (BUILDER_PREVIEW_W - nw) * 0.5);
    const ny = BUILDER_PREVIEW_Y + BUILDER_PREVIEW_H - 16;
    ctx.fillStyle = 'rgba(5, 7, 10, 0.92)';
    ctx.fillRect(nx, ny, nw, 12);
    ctx.strokeStyle = builderNotice.color || palette.edge;
    ctx.lineWidth = 0.7;
    ctx.strokeRect(nx, ny, nw, 12);
    ctx.fillStyle = builderNotice.color || '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(builderNotice.text, nx + nw * 0.5, ny + 8.3);
    ctx.textAlign = 'left';
  }

  // Bottom Modifier & Endless Pool Bar
  const modMeta = getModMeta(stage.mod);
  const chaserMeta = getChaserMeta(stage.chaser);
  const poolMeta = getPoolMeta(parkourSave.poolMode);

  drawUiButton(ctx, 4, 160, 62, 14, modMeta.short, palette, {
    border: stage.mod === 'none' ? '#243b31' : '#40e0ff',
    textColor: stage.mod === 'none' ? '#9cc4b0' : '#40e0ff',
    fontSize: 4.1,
  });
  drawUiButton(ctx, 68, 160, 52, 14, chaserMeta.short, palette, {
    border: stage.chaser === 'off' ? '#243b31' : '#ff5577',
    textColor: stage.chaser === 'off' ? '#9cc4b0' : '#ff8899',
    fontSize: 4.1,
  });
  drawUiButton(
    ctx,
    122,
    160,
    52,
    14,
    stage.ghostMode === 'off' ? 'GHOST: OFF' : 'GHOST: ON',
    palette,
    {
      border: stage.ghostMode === 'off' ? '#243b31' : palette.edge,
      fontSize: 4.1,
    }
  );
  drawUiButton(ctx, 176, 160, 54, 14, poolMeta.short, palette, {
    border: '#ffbe55',
    textColor: '#ffbe55',
    fontSize: 4.1,
  });
  drawUiButton(
    ctx,
    232,
    160,
    26,
    14,
    builderClearConfirm > 0 ? 'CLR?' : 'CLR',
    palette,
    {
      border: builderClearConfirm > 0 ? '#ff5577' : '#243b31',
      textColor: builderClearConfirm > 0 ? '#ff5577' : '#9cc4b0',
      fontSize: 4.1,
    }
  );

  // Best streak + basic reachability readout
  const validCheck = validateParkourGrid(stage.grid);
  ctx.textAlign = 'right';
  ctx.font = `700 3.7px ${FONT_FAMILY}`;
  ctx.fillStyle = !validCheck.valid
    ? '#ff5577'
    : stage.tested
      ? '#33ff88'
      : '#ffbe55';
  ctx.fillText(
    !validCheck.valid ? 'NO BASIC PATH' : stage.tested ? 'TESTED: OK' : 'BASIC PATH',
    316,
    165.5
  );
  ctx.fillStyle = '#8aa899';
  ctx.fillText(`BEST ∞: ${parkourSave.bestStreak || 0}`, 316, 172.8);
  ctx.textAlign = 'left';
}

function drawParkourHud(ctx, palette) {
  ctx.fillStyle = 'rgba(5, 7, 10, 0.78)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, 10);

  const stage = parkourSession.currentStage;
  const modMeta = getModMeta(stage?.mod);
  const deaths = getParkourDeaths();
  const meter = getBounceMeter();

  ctx.font = `700 4.6px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  const leftPrefix =
    parkourSession.mode === 'test'
      ? `TEST // ${currentRoomData.name}`
      : `#${String(parkourSession.stageNumber).padStart(2, '0')} // ${currentRoomData.name}`;
  ctx.fillStyle = parkourSession.mode === 'test' ? '#ffbe55' : palette.edge;
  ctx.fillText(leftPrefix.slice(0, 22), 4, 7.5);
  let lx = 4 + Math.ceil(ctx.measureText(leftPrefix.slice(0, 22)).width) + 6;

  if (modMeta.id !== 'none') {
    ctx.fillStyle = '#40e0ff';
    ctx.fillText(modMeta.label, lx, 7.5);
  }

  // Right side: optional [EDIT] in TEST, STREAK/BEST in ENDLESS, DEATHS, CHAOS bar
  const barW = 20;
  const barX = LOGICAL_WIDTH - 4 - barW;
  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = 0.6;
  ctx.strokeRect(barX, 2.5, barW, 5);
  const fillW = (meter / 100) * (barW - 2);
  ctx.fillStyle = meter >= 75 ? palette.spike : palette.edge;
  ctx.fillRect(barX + 1, 3.2, fillW, 3.6);

  ctx.textAlign = 'right';
  const deathsX = barX - 5;
  ctx.fillStyle = deaths > 0 ? '#ffbe55' : palette.edge;
  const deathStr = `DEATHS:${deaths}`;
  ctx.fillText(deathStr, deathsX, 7.5);
  const statsX = deathsX - Math.ceil(ctx.measureText(deathStr).width) - 6;

  if (parkourSession.mode === 'test') {
    drawUiButton(ctx, 224, 1, 32, 8, '[EDIT]', palette, {
      active: true,
      border: '#40e0ff',
      textColor: '#40e0ff',
      fontSize: 4.1,
    });
  } else {
    const streakStr = `STREAK:${parkourSession.stagesCleared} BEST:${parkourSave.bestStreak || 0}`;
    ctx.fillStyle = '#33ff88';
    ctx.fillText(streakStr, statsX, 7.5);
  }
  ctx.textAlign = 'left';
}

function drawMinimalHud(ctx, palette) {
  if (parkourSession) {
    drawParkourHud(ctx, palette);
    return;
  }

  ctx.fillStyle = 'rgba(5, 7, 10, 0.78)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, 10);

  const fileCount = getCollectedCount();
  const queuePct = getDeleteQueuePct();
  const meter = getBounceMeter();
  const gate = getGateHudState();
  const breakAfter = getRoomBreakAfter();
  const variantB = isVariantBActive();

  ctx.font = `700 4.6px ${FONT_FAMILY}`;
  const barW = 24;
  const chaosLabelW = Math.ceil(ctx.measureText('CHAOS').width);
  const chaosBlockW = chaosLabelW + 2 + barW;

  let queueLabel = `QUEUE ${queuePct}%`;
  let filesLabel = `FILES ${fileCount}/9`;
  let rightGap = 5;
  let filesBlockW = 6 + Math.ceil(ctx.measureText(filesLabel).width);
  let queueW = Math.ceil(ctx.measureText(queueLabel).width);
  let totalRightW = filesBlockW + rightGap + queueW + rightGap + chaosBlockW;

  // Measure left side items
  const fullRoomLabel = `${String(currentRoomData.id).padStart(2, '0')} ${currentRoomData.name}`;
  const roomW = Math.ceil(ctx.measureText(fullRoomLabel).width);
  const deathsW = measureDeathsHudWidth(ctx, variantB, breakAfter);
  const gateText = gate
    ? gate.type === 'bounce_key'
      ? gate.unlocked
        ? 'KEY:OPEN'
        : 'KEY:LOCK'
      : gate.satisfied
        ? `${(gate.requires || 'TAG').toUpperCase()}:OK`
        : `REQ:${(gate.requires || 'TAG').toUpperCase()}`
    : Number.isFinite(currentRoomData.par)
      ? `PAR ${currentRoomData.par}`
      : '';
  const gateW = gateText
    ? (gate?.type === 'bounce_key' ? 9 : 0) + Math.ceil(ctx.measureText(gateText).width)
    : 0;
  const totalLeftW = roomW + 5 + deathsW + (gateW > 0 ? 5 + gateW : 0);

  // Compact right-hand labels if font metrics push left & right close
  if (4 + totalLeftW + 6 > LOGICAL_WIDTH - 4 - totalRightW) {
    queueLabel = `Q:${queuePct}%`;
    filesLabel = `${fileCount}/9`;
    rightGap = 4;
    filesBlockW = 6 + Math.ceil(ctx.measureText(filesLabel).width);
    queueW = Math.ceil(ctx.measureText(queueLabel).width);
    totalRightW = filesBlockW + rightGap + queueW + rightGap + chaosBlockW;
  }

  const rightStartX = LOGICAL_WIDTH - 4 - totalRightW;
  const fixedLeftCost = 5 + deathsW + (gateW > 0 ? 5 + gateW : 0);
  const maxRoomW = Math.max(24, rightStartX - 6 - 4 - fixedLeftCost);
  let roomLabel = fullRoomLabel;
  if (Math.ceil(ctx.measureText(roomLabel).width) > maxRoomW) {
    while (
      roomLabel.length > 4 &&
      Math.ceil(ctx.measureText(`${roomLabel}..`).width) > maxRoomW
    ) {
      roomLabel = roomLabel.slice(0, -1);
    }
    roomLabel = `${roomLabel}..`;
  }

  // Left HUD items
  ctx.font = `700 4.6px ${FONT_FAMILY}`;
  ctx.fillStyle = palette.edge;
  ctx.textAlign = 'left';
  ctx.fillText(roomLabel, 4, 7.5);
  let cursorX = 4 + Math.ceil(ctx.measureText(roomLabel).width) + 5;

  cursorX = drawDeathsHudIcon(
    ctx,
    cursorX,
    getRoomTier(),
    variantB,
    palette,
    breakAfter
  );

  if (gate) {
    drawGateHudIcon(ctx, cursorX + 5, gate, palette);
  } else if (Number.isFinite(currentRoomData.par)) {
    const parEarned = typeof savedData.parMarks?.[String(currentRoomData.id)] === 'number';
    ctx.font = `700 4.6px ${FONT_FAMILY}`;
    ctx.fillStyle = parEarned ? '#ffbe55' : '#8aa899';
    ctx.fillText(`PAR ${currentRoomData.par}`, cursorX + 5, 7.5);
  }

  // Right HUD items (right-to-left)
  const barX = LOGICAL_WIDTH - 4 - barW;
  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = 0.6;
  ctx.strokeRect(barX, 2.5, barW, 5);
  const fillW = (meter / 100) * (barW - 2);
  ctx.fillStyle = meter >= 75 ? palette.spike : palette.edge;
  ctx.fillRect(barX + 1, 3.2, fillW, 3.6);

  ctx.font = `700 4.6px ${FONT_FAMILY}`;
  ctx.fillStyle = palette.edge;
  ctx.textAlign = 'right';
  const chaosX = barX - 2;
  ctx.fillText('CHAOS', chaosX, 7.5);

  const queueX = chaosX - chaosLabelW - rightGap;
  ctx.fillStyle = queuePct >= 60 ? '#ff5577' : '#8aa899';
  ctx.fillText(queueLabel, queueX, 7.5);

  const filesTextX = queueX - queueW - rightGap;
  const fileIconX = filesTextX - filesBlockW;
  ctx.fillStyle = fileCount > 0 ? '#ffbe55' : palette.edge;
  ctx.fillRect(fileIconX, 2.5, 4.5, 5.5);
  ctx.fillStyle = '#05070a';
  ctx.fillRect(fileIconX + 3, 2.5, 1.5, 1.5);
  ctx.fillStyle = fileCount > 0 ? '#ffbe55' : palette.edge;
  ctx.textAlign = 'right';
  ctx.fillText(filesLabel, filesTextX, 7.5);
  ctx.textAlign = 'left';

  drawMutationDiffPanel(ctx, palette);

  if (isNgPlusActive()) {
    ctx.font = `700 5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffbe55';
    ctx.textAlign = 'left';
    ctx.fillText('RESTORED BY: CRON', 4, 176);
  }

  if (roomBreakCaptionTimer > 0) {
    const breakAfter = getRoomBreakAfter();
    const deathWord = breakAfter === 1 ? 'death' : 'deaths';
    ctx.font = `600 5.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffbe55';
    ctx.textAlign = 'center';
    ctx.fillText(
      `${breakAfter} ${deathWord} breaks the room.`,
      LOGICAL_WIDTH * 0.5,
      169
    );
    ctx.textAlign = 'left';
  } else if (world.windows && world.windows.length > 0 && lifeState === 'playing') {
    ctx.font = `500 5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#8aa899';
    ctx.textAlign = 'center';
    ctx.fillText(
      'DRAG WINDOWS OR [TAB] SELECT [IJKL] MOVE [U] CLOSE',
      LOGICAL_WIDTH * 0.5,
      176
    );
    ctx.textAlign = 'left';
  }
}

function drawPatchCardsOverlay(ctx, palette) {
  if (lifeState !== 'patchcards' || !patchCardState) {
    return;
  }
  ctx.fillStyle = 'rgba(5, 7, 10, 0.86)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  ctx.font = `700 7.5px ${FONT_FAMILY}`;
  ctx.fillStyle = palette.edge;
  ctx.textAlign = 'center';
  ctx.fillText('PICK A PATCH', LOGICAL_WIDTH * 0.5, 26);

  const ratio = Math.max(0, patchCardState.timer / patchCardState.maxTime);
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(80, 32, 160, 2);
  ctx.fillStyle = '#ffbe55';
  ctx.fillRect(80, 32, Math.round(160 * ratio), 2);

  const cardW = 128;
  const cardH = 104;
  const gap = 16;
  const startX = (LOGICAL_WIDTH - (patchCardState.choices.length * cardW + (patchCardState.choices.length - 1) * gap)) * 0.5;

  for (let i = 0; i < patchCardState.choices.length; i++) {
    const combo = patchCardState.choices[i];
    const selected = i === patchCardState.selected;
    const cx = startX + i * (cardW + gap);
    const cy = 44;

    ctx.fillStyle = selected ? '#0d1a14' : '#070b10';
    ctx.fillRect(cx, cy, cardW, cardH);
    ctx.strokeStyle = selected ? '#ffffff' : palette.edge;
    ctx.lineWidth = selected ? 1.1 : 0.6;
    ctx.strokeRect(cx, cy, cardW, cardH);

    const comboName = getNamedCombo(combo);
    const mainTrait = getTrait(combo[0]);
    ctx.font = `700 6px ${FONT_FAMILY}`;
    ctx.fillStyle = selected ? '#ffbe55' : palette.edge;
    ctx.textAlign = 'left';
    ctx.fillText(comboName || (mainTrait ? mainTrait.label : combo[0]), cx + 7, cy + 14);

    let lineY = cy + 28;
    ctx.font = `600 5.5px ${FONT_FAMILY}`;
    for (let t = 0; t < combo.length; t++) {
      const tr = getTrait(combo[t]);
      if (!tr || !Array.isArray(tr.diff)) {
        continue;
      }
      ctx.fillStyle = '#ff5577';
      ctx.fillText(tr.diff[0], cx + 7, lineY);
      lineY += 9;
      ctx.fillStyle = '#33ff88';
      ctx.fillText(tr.diff[1], cx + 7, lineY);
      lineY += 11;
    }

    if (mainTrait && mainTrait.comment) {
      ctx.font = `500 5px ${FONT_FAMILY}`;
      ctx.fillStyle = '#d9ffea';
      ctx.fillText(mainTrait.comment, cx + 7, cy + cardH - 12);
    }
  }

  drawUiButton(ctx, 76, 154, 86, 12, '[LEFT/RIGHT] PICK', palette, {
    fontSize: 4.6,
  });
  drawUiButton(ctx, 168, 154, 76, 12, '[ENTER] APPLY', palette, {
    active: true,
    fontSize: 4.6,
  });
  ctx.textAlign = 'left';
}

function drawFileTerminalModal(ctx, file, palette) {
  ctx.fillStyle = 'rgba(5, 7, 10, 0.86)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const boxX = 34;
  const boxY = 26;
  const boxW = 252;
  const boxH = 128;

  ctx.fillStyle = '#05070a';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = 0.85;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.font = `700 6.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffbe55';
  ctx.textAlign = 'left';
  ctx.fillText(`FILE: ${file.name}`, boxX + 10, boxY + 13);

  ctx.font = `500 5.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#8aa899';
  ctx.textAlign = 'right';
  ctx.fillText(file.timestamp || '', boxX + boxW - 10, boxY + 13);

  ctx.fillStyle = palette.edge;
  ctx.fillRect(boxX + 10, boxY + 18, boxW - 20, 0.7);

  ctx.font = `500 6.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#d9ffea';
  ctx.textAlign = 'left';
  const lines = Array.isArray(file.lines) ? file.lines : [];
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], boxX + 10, boxY + 34 + i * 13);
  }

  drawUiButton(
    ctx,
    boxX + boxW - 68,
    boxY + boxH - 16,
    60,
    11,
    '[ENTER] CLOSE',
    palette,
    {active: true, fontSize: 4.6}
  );
  ctx.textAlign = 'left';
}

function drawFileToast(ctx, palette) {
  if (!activeFileToast) {
    return;
  }
  ctx.font = `700 6px ${FONT_FAMILY}`;
  const textW = Math.ceil(ctx.measureText(activeFileToast.text).width);
  const boxW = Math.max(76, textW + 14);
  const boxX = Math.round((LOGICAL_WIDTH - boxW) * 0.5);
  const boxY = isDialogueAtTop() ? 48 : 14;

  ctx.fillStyle = 'rgba(5, 7, 10, 0.9)';
  ctx.fillRect(boxX, boxY, boxW, 13);
  ctx.strokeStyle = '#ffbe55';
  ctx.lineWidth = 0.7;
  ctx.strokeRect(boxX, boxY, boxW, 13);

  ctx.fillStyle = palette.edge;
  ctx.fillRect(boxX, boxY, 2, 13);

  ctx.fillStyle = '#ffbe55';
  ctx.textAlign = 'center';
  ctx.fillText(activeFileToast.text, LOGICAL_WIDTH * 0.5, boxY + 9);
  ctx.textAlign = 'left';
}

function drawPauseFilesManager(ctx, palette) {
  ctx.fillStyle = 'rgba(5, 7, 10, 0.88)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const boxX = 28;
  const boxY = 18;
  const boxW = 264;
  const boxH = 144;

  ctx.fillStyle = '#070b10';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = 0.75;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.font = `700 7px ${FONT_FAMILY}`;
  ctx.fillStyle = palette.edge;
  ctx.textAlign = 'left';
  ctx.fillText(`FILES (${getCollectedCount()}/9)`, boxX + 10, boxY + 14);

  drawUiButton(ctx, 158, 21, 60, 11, '[ENTER] OPEN', palette, {
    active: true,
    fontSize: 4.4,
  });
  drawUiButton(ctx, 222, 21, 60, 11, '[ESC] BACK', palette, {fontSize: 4.4});

  ctx.fillStyle = palette.edge;
  ctx.fillRect(boxX + 10, boxY + 19, boxW - 20, 0.6);

  const entries = getFileManagerEntries();
  if (entries.length === 0) {
    ctx.font = `500 5.6px ${FONT_FAMILY}`;
    ctx.fillStyle = '#6b7280';
    ctx.textAlign = 'center';
    ctx.fillText('[NO FILES]', LOGICAL_WIDTH * 0.5, boxY + 72);
    ctx.textAlign = 'left';
    return;
  }

  ctx.font = `500 6px ${FONT_FAMILY}`;
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const selected = i === filesCursor;
    const rowY = boxY + 31 + i * 11;

    if (entry.locked) {
      ctx.fillStyle = '#6b7280';
      ctx.textAlign = 'left';
      const prefix = selected ? '> ' : '  ';
      ctx.fillText(`${prefix}${entry.name}   ${entry.status}`, boxX + 10, rowY);
      ctx.textAlign = 'right';
      ctx.fillText(entry.timestamp || '', boxX + boxW - 10, rowY);
    } else if (entry.ephemeral) {
      ctx.fillStyle = selected ? '#ffffff' : '#40e0ff';
      ctx.textAlign = 'left';
      const prefix = selected ? '> ' : '  ';
      ctx.fillText(`${prefix}${entry.name}`, boxX + 10, rowY);
      ctx.fillStyle = selected ? '#ffbe55' : '#40e0ff';
      ctx.textAlign = 'right';
      ctx.fillText(entry.timestamp || '', boxX + boxW - 10, rowY);
    } else {
      ctx.fillStyle = selected ? '#ffffff' : palette.edge;
      ctx.textAlign = 'left';
      const prefix = selected ? '> ' : '  ';
      ctx.fillText(`${prefix}${entry.name}`, boxX + 10, rowY);
      ctx.fillStyle = selected ? '#d9ffea' : '#8aa899';
      ctx.textAlign = 'right';
      ctx.fillText(entry.timestamp || '', boxX + boxW - 10, rowY);
    }
  }
  ctx.textAlign = 'left';
}

function drawPauseCutscenesSubmenu(ctx, palette) {
  ctx.fillStyle = 'rgba(5, 7, 10, 0.88)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const boxX = 44;
  const boxY = 20;
  const boxW = 232;
  const boxH = 140;

  ctx.fillStyle = '#070b10';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = 0.75;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.font = `700 7px ${FONT_FAMILY}`;
  ctx.fillStyle = palette.edge;
  ctx.textAlign = 'left';
  ctx.fillText('CUTSCENES', boxX + 10, boxY + 14);
  drawUiButton(ctx, 144, 23, 58, 11, '[ENTER] PLAY', palette, {
    active: true,
    fontSize: 4.4,
  });
  drawUiButton(ctx, 206, 23, 60, 11, '[ESC] BACK', palette, {fontSize: 4.4});
  ctx.fillStyle = palette.edge;
  ctx.fillRect(boxX + 10, boxY + 19, boxW - 20, 0.6);

  const seen = loadSaveData().seenCutscenes;
  ctx.font = `500 5.6px ${FONT_FAMILY}`;
  for (let i = 0; i < CUTSCENE_LABELS.length; i++) {
    const item = CUTSCENE_LABELS[i];
    const unlocked = seen.includes(item.id);
    const selected = i === cutsceneCursor;
    const rowY = boxY + 31 + i * 11.4;
    ctx.textAlign = 'left';
    ctx.fillStyle = unlocked ? (selected ? '#ffffff' : palette.edge) : '#4b5563';
    const prefix = selected ? '> ' : '  ';
    ctx.fillText(
      `${prefix}${item.id}  ${unlocked ? item.title : 'LOCKED'}`,
      boxX + 10,
      rowY
    );
  }
  ctx.textAlign = 'left';
}

function drawPauseHelpSubmenu(ctx, palette) {
  ctx.fillStyle = 'rgba(5, 7, 10, 0.88)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const boxX = 24;
  const boxY = 20;
  const boxW = 272;
  const boxH = 140;

  ctx.fillStyle = '#070b10';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = 0.75;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.font = `700 7px ${FONT_FAMILY}`;
  ctx.fillStyle = palette.edge;
  ctx.textAlign = 'left';
  ctx.fillText('HELP', boxX + 10, boxY + 14);
  drawUiButton(ctx, 226, 23, 60, 11, '[ESC] BACK', palette, {fontSize: 4.4});
  ctx.fillStyle = palette.edge;
  ctx.fillRect(boxX + 10, boxY + 19, boxW - 20, 0.6);

  const breakAfter = getRoomBreakAfter();
  const ordinal =
    breakAfter === 1
      ? '1st'
      : breakAfter === 2
        ? '2nd'
        : breakAfter === 3
          ? '3rd'
          : `${breakAfter}th`;
  const rows = [
    ['DEATHS', `Leaves a solid block. ${ordinal} death breaks room.`],
    ['CHAOS', 'Glitch level. Drops on room clear.'],
    ['FILES', 'Leftover build files. Nine total.'],
    ['QUEUE', 'Server wipe meter. +10% per room.'],
    ['R KEY', 'Resets room and ghosts.'],
    ['E KEY', 'Use terminal. Drag windows in room 7.'],
  ];
  ctx.textAlign = 'left';
  for (let i = 0; i < rows.length; i++) {
    const ry = boxY + 34 + i * 16;
    ctx.font = `700 5.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffbe55';
    ctx.fillText(rows[i][0], boxX + 10, ry);
    ctx.font = `500 5.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#d9ffea';
    ctx.fillText(rows[i][1], boxX + 52, ry);
  }
}

function drawPauseOptionsSubmenu(ctx, palette) {
  ctx.fillStyle = 'rgba(5, 7, 10, 0.88)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const boxX = 48;
  const boxY = 18;
  const boxW = 224;
  const boxH = 144;

  ctx.fillStyle = '#070b10';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = 0.75;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.font = `700 7px ${FONT_FAMILY}`;
  ctx.fillStyle = palette.edge;
  ctx.textAlign = 'left';
  ctx.fillText('OPTIONS', boxX + 10, boxY + 14);
  drawUiButton(ctx, 204, 21, 60, 11, '[ESC] BACK', palette, {fontSize: 4.4});
  ctx.fillStyle = palette.edge;
  ctx.fillRect(boxX + 10, boxY + 19, boxW - 20, 0.6);

  const settings = loadSaveData().settings;
  const canEditCards =
    !parkourSession &&
    (isNgPlusActive() || (loadSaveData().runStats?.clearedRoomIds?.length || 0) > 0);
  const touchMode = (settings.touchControls || 'auto').toUpperCase();
  const shakeMode = (getShakeLevel() || 'full').toUpperCase();
  const opts = [
    `CRT SHADER: ${isCrtEnabled() ? 'ON' : 'OFF'}`,
    `REDUCE EFFECTS: ${isReduceEffects() ? 'ON' : 'OFF'}`,
    `SHAKE: ${shakeMode}`,
    `FLASH REDUCED: ${isFlashReduced() ? 'ON' : 'OFF'}`,
    `FAST RESPAWN: ${settings.fastRespawn ? 'ON' : 'OFF'}`,
    `TOUCH CONTROLS: ${touchMode}`,
  ];
  if (canEditCards) {
    opts.push('EDIT CARD VALUES');
  }

  ctx.font = `500 5.6px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  for (let i = 0; i < opts.length; i++) {
    const selected = i === optionsCursor;
    const ry = boxY + 25 + i * 16;
    ctx.fillStyle = selected ? '#0d1f17' : 'rgba(9, 16, 24, 0.65)';
    ctx.fillRect(boxX + 8, ry, boxW - 16, 14);
    ctx.strokeStyle = selected ? '#ffffff' : '#1e352b';
    ctx.lineWidth = selected ? 0.7 : 0.45;
    ctx.strokeRect(boxX + 8, ry, boxW - 16, 14);
    ctx.fillStyle = selected ? '#ffffff' : palette.edge;
    ctx.fillText((selected ? '> ' : '  ') + opts[i], boxX + 12, ry + 9.5);
  }
}

function drawPauseCardsSubmenu(ctx, palette) {
  ctx.fillStyle = 'rgba(5, 7, 10, 0.88)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const boxX = 48;
  const boxY = 30;
  const boxW = 224;
  const boxH = 120;

  ctx.fillStyle = '#070b10';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = 0.75;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.font = `700 7px ${FONT_FAMILY}`;
  ctx.fillStyle = palette.edge;
  ctx.textAlign = 'left';
  ctx.fillText('EDIT CARD VALUES', boxX + 10, boxY + 14);
  drawUiButton(ctx, 202, 33, 60, 11, '[ESC] BACK', palette, {fontSize: 4.4});
  ctx.fillStyle = palette.edge;
  ctx.fillRect(boxX + 10, boxY + 19, boxW - 20, 0.6);

  const overrides = getCustomTraitOverrides();
  ctx.font = `500 6px ${FONT_FAMILY}`;
  for (let i = 0; i < EDITABLE_TRAITS.length; i++) {
    const t = EDITABLE_TRAITS[i];
    const selected = i === cardsCursor;
    const defVal = t.id === 'hazards_2x' ? 2 : 0.5;
    const val = overrides[t.id] ?? defVal;
    const ry = boxY + 31 + i * 18;
    ctx.textAlign = 'left';
    ctx.fillStyle = selected ? '#ffffff' : palette.edge;
    ctx.fillText((selected ? '> ' : '  ') + t.label, boxX + 10, ry + 9);
    drawUiButton(ctx, 196, ry, 13, 11, '-', palette, {
      active: selected,
      fontSize: 5.5,
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffbe55';
    ctx.fillText(`${val.toFixed(2)}x`, 228, ry + 8);
    drawUiButton(ctx, 248, ry, 13, 11, '+', palette, {
      active: selected,
      fontSize: 5.5,
    });
  }
  ctx.font = `500 4.6px ${FONT_FAMILY}`;
  ctx.fillStyle = '#8aa899';
  ctx.textAlign = 'center';
  ctx.fillText('[LEFT/RIGHT] OR [-/+] ADJUST', LOGICAL_WIDTH * 0.5, boxY + boxH - 8);
  ctx.textAlign = 'left';
}

function drawPauseMenu(ctx, palette) {
  if (activeFileViewer) {
    drawFileTerminalModal(ctx, activeFileViewer.file, palette);
    return;
  }

  if (pauseView === 'files') {
    drawPauseFilesManager(ctx, palette);
    return;
  }
  if (pauseView === 'cutscenes') {
    drawPauseCutscenesSubmenu(ctx, palette);
    return;
  }
  if (pauseView === 'help') {
    drawPauseHelpSubmenu(ctx, palette);
    return;
  }
  if (pauseView === 'options') {
    drawPauseOptionsSubmenu(ctx, palette);
    return;
  }
  if (pauseView === 'cards') {
    drawPauseCardsSubmenu(ctx, palette);
    return;
  }

  ctx.fillStyle = 'rgba(5, 7, 10, 0.86)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  ctx.fillStyle = '#070b10';
  ctx.fillRect(72, 16, 176, 148);
  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = 0.75;
  ctx.strokeRect(72, 16, 176, 148);

  ctx.font = `700 8px ${FONT_FAMILY}`;
  ctx.fillStyle = palette.edge;
  ctx.textAlign = 'left';
  ctx.fillText('PAUSED', 82, 28);
  drawUiButton(ctx, 180, 20, 58, 11, '[ESC] PLAY', palette, {
    active: true,
    fontSize: 4.4,
  });

  const volBars = Math.round(getMasterVolume() * 10);
  const volDisplay =
    '|'.repeat(volBars) + '-'.repeat(Math.max(0, 10 - volBars));
  const items = parkourSession
    ? [
        'RESUME',
        `MUTE: ${isMuted() ? 'ON' : 'OFF'}`,
        `VOLUME: [${volDisplay}]`,
        'RETRY STAGE',
        parkourSession.mode === 'test' ? 'BACK TO BUILDER' : 'OPEN IN BUILDER',
        'OPTIONS',
        'EXIT TO TITLE',
      ]
    : [
        'RESUME',
        `MUTE: ${isMuted() ? 'ON' : 'OFF'}`,
        `VOLUME: [${volDisplay}]`,
        `FILES (${getCollectedCount()}/9)`,
        'CUTSCENES',
        'HELP',
        'OPTIONS',
        'RESTART ROOM',
        'RESET SAVE',
      ];

  ctx.font = `500 5.8px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  for (let i = 0; i < items.length; i++) {
    const selected = i === pauseCursor;
    const ry = 37.5 + i * 11.5;
    ctx.fillStyle = selected ? '#0d1f17' : 'rgba(9, 16, 24, 0.55)';
    ctx.fillRect(78, ry, 164, 10.2);
    ctx.strokeStyle = selected ? '#ffffff' : '#1b2e26';
    ctx.lineWidth = selected ? 0.65 : 0.4;
    ctx.strokeRect(78, ry, 164, 10.2);
    ctx.fillStyle = selected ? '#ffffff' : palette.edge;
    const prefix = selected ? '> ' : '  ';
    ctx.fillText(prefix + items[i], 81, 45 + i * 11.5);
    if (i === 2) {
      drawUiButton(ctx, 208, ry + 0.4, 13, 9.4, '-', palette, {
        active: selected,
        fontSize: 5,
      });
      drawUiButton(ctx, 224, ry + 0.4, 13, 9.4, '+', palette, {
        active: selected,
        fontSize: 5,
      });
    }
  }

  const seedHex = (getRunSeed() >>> 0).toString(16).toUpperCase().padStart(8, '0');
  ctx.font = `500 5.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#8aa899';
  ctx.textAlign = 'center';
  const footerLabel = parkourSession
    ? `STAGE ${parkourSession.stageNumber} // ${currentRoomData.name}`
    : `SEED: ${seedHex}`;
  ctx.fillText(footerLabel.slice(0, 28), LOGICAL_WIDTH * 0.5, 157);
  ctx.textAlign = 'left';
}

function drawPrologueUi(ctx, palette) {
  ctx.fillStyle = 'rgba(5, 7, 10, 0.78)';
  ctx.fillRect(0, 0, LOGICAL_WIDTH, 10);
  ctx.font = `700 5.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffbe55';
  ctx.textAlign = 'left';
  ctx.fillText('09 DELETE QUEUE   [DAE_BEST.SAV]', 6, 7.5);
  ctx.textAlign = 'right';
  const clockStr = prologueTimer >= 4.2 ? '02:14' : '02:13';
  ctx.fillStyle = prologueTimer >= 4.2 ? '#ff5577' : '#d9ffea';
  ctx.fillText(clockStr, LOGICAL_WIDTH - 6, 7.5);
  ctx.textAlign = 'left';

  if (prologuePhase === 'play') {
    drawUiButton(ctx, 260, 12, 54, 11, '[ENTER] SKIP', palette, {fontSize: 4.3});
  } else if (prologuePhase === 'sequence') {
    ctx.fillStyle = 'rgba(5, 7, 10, 0.9)';
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    ctx.font = `600 6.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    const maxStep = Math.min(C0_SEQUENCE.length - 1, prologueStepIdx);
    for (let i = 0; i <= maxStep; i++) {
      const entry = C0_SEQUENCE[i];
      ctx.fillStyle = entry.speaker === 'OPERATOR' ? '#ffbe55' : palette.edge;
      const prefix = entry.speaker === 'OPERATOR' ? 'OPERATOR> ' : '';
      ctx.fillText(prefix + entry.text, LOGICAL_WIDTH * 0.5, 36 + i * 15);
    }
    drawUiButton(ctx, 112, 157, 96, 13, '[ENTER] CONTINUE', palette, {
      active: true,
      fontSize: 4.8,
    });
    ctx.textAlign = 'left';
  }
}

function drawEndingText(ctx, palette) {
  if (!activeEnding) {
    return;
  }
  const progress = 1 - Math.max(0, endingTimer) / ENDING_ANIM_TIME;
  const crtOn = isCrtEnabled();
  const accent = palette?.edge || '#33ff88';

  ctx.textAlign = 'center';

  let headline = 'FILE DELETED';
  let headlineColor = '#ff5577';
  if (activeEnding.id === 'keep_bouncing') {
    headline = 'HOSTING RENEWED';
    headlineColor = '#ff3cac';
  } else if (activeEnding.id === 'send') {
    headline = 'MESSAGE SENT';
    headlineColor = '#33ff88';
  }

  ctx.font = `700 7.5px ${FONT_FAMILY}`;
  ctx.fillStyle = headlineColor;
  ctx.fillText(headline, LOGICAL_WIDTH * 0.5, 36);

  ctx.font = `500 6.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffbe55';
  ctx.fillText(activeEnding.line, LOGICAL_WIDTH * 0.5, 52);

  // Animated "THANK YOU FOR PLAYING" farewell centerpiece
  const tyAlpha = Math.max(0.25, Math.min(1, progress / 0.35));
  const tyBob = Math.sin(elapsedTime * 2.6) * 1.5;
  ctx.save();
  ctx.globalAlpha = tyAlpha;
  ctx.font = `400 10px ${TITLE_FONT_FAMILY}`;
  if (crtOn) {
    ctx.shadowColor = accent;
    ctx.shadowBlur = 8;
  }
  ctx.fillStyle = accent;
  ctx.fillText('THANK YOU FOR PLAYING', LOGICAL_WIDTH * 0.5, Math.round(88 + tyBob));
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = Math.max(0.25, Math.min(1, progress / 0.5));
  ctx.font = `600 5.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#d9ffea';
  ctx.fillText("DEADBOOT // TAWHID'S GAMES", LOGICAL_WIDTH * 0.5, 106);
  ctx.restore();

  drawUiButton(
    ctx,
    102,
    156,
    116,
    13,
    '[ENTER / TAP] CONTINUE',
    palette,
    {active: true, fontSize: 4.8}
  );
  ctx.textAlign = 'left';
}

function drawEndScreenText(ctx, palette) {
  const mins = Math.floor(runTimeSeconds / 60);
  const secs = (runTimeSeconds % 60).toFixed(1).padStart(4, '0');
  const timeStr = `${String(mins).padStart(2, '0')}:${secs}`;

  ctx.textAlign = 'center';
  ctx.font = `600 5.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffbe55';
  ctx.fillText('THANK YOU FOR PLAYING', LOGICAL_WIDTH * 0.5, 22);

  ctx.font = `400 9px ${TITLE_FONT_FAMILY}`;
  ctx.fillStyle = palette.edge;
  ctx.fillText(
    `ENDING ${activeEnding.number}: ${activeEnding.title}`,
    LOGICAL_WIDTH * 0.5,
    42
  );

  ctx.font = `500 6.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#d9ffea';
  ctx.fillText(`TIME: ${timeStr}`, LOGICAL_WIDTH * 0.5, 65);
  ctx.fillText(
    `RUN DEATHS: ${getTotalBounces()}   LIFETIME: ${getLifetimeBounces()}`,
    LOGICAL_WIDTH * 0.5,
    78
  );

  ctx.fillStyle = '#ffbe55';
  ctx.fillText(
    `${savedData.endings.length}/3 ENDINGS UNLOCKED`,
    LOGICAL_WIDTH * 0.5,
    92
  );

  const endingNames = ['let_go', 'keep_bouncing', 'send'];
  const labels = ['1:DELETE', '2:KEEP RUNNING', '3:SEND'];
  let summary = '';
  for (let i = 0; i < 3; i++) {
    const has = savedData.endings.includes(endingNames[i]);
    summary += `[${has ? labels[i] : '---'}] `;
  }
  ctx.fillStyle = '#8aa899';
  ctx.fillText(summary.trim(), LOGICAL_WIDTH * 0.5, 106);

  const pulseOn = Math.sin(elapsedTime * 5) > -0.25;
  drawUiButton(
    ctx,
    76,
    136,
    168,
    15,
    activeEnding.id === 'keep_bouncing'
      ? 'PRESS ENTER FOR NEW GAME+'
      : 'PRESS ENTER FOR TITLE',
    palette,
    {
      active: pulseOn,
      textColor: pulseOn ? '#ffffff' : palette.edge,
      fontSize: 5.2,
    }
  );
  ctx.font = `400 4.8px ${FONT_FAMILY}`;
  ctx.fillStyle = '#6b7280';
  ctx.fillText("DEADBOOT // TAWHID'S GAMES", LOGICAL_WIDTH * 0.5, 166);
  ctx.textAlign = 'left';
}

function drawRoom10PromptText(ctx, palette) {
  if (currentRoomData.id === 10) {
    ctx.font = `700 5.8px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = palette.spike;
    ctx.fillText('DELETE', 24, 140);
    if (world.terminal && !world.terminal.disabled) {
      ctx.fillStyle = '#d9ffea';
      ctx.fillText('HOLD [E]', world.terminal.x + 8, world.terminal.y - 4);
    }

    ctx.fillStyle = palette.edge;
    ctx.fillText('KEEP RUNNING', 278, 140);

    if (world.sendDoor) {
      const hasUnsent = hasCollectedFile('unsent');
      ctx.fillStyle = hasUnsent ? '#ffbe55' : '#6b7280';
      ctx.fillText(
        hasUnsent ? 'SEND' : 'EMPTY DRAFT',
        world.sendDoor.x + 8,
        world.sendDoor.y - 4
      );
    }
    ctx.textAlign = 'left';
    return;
  }

  if (world.exit && !isExitUnlocked()) {
    ctx.font = `700 5.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillStyle =
      Math.floor(elapsedTime * 10) % 2 === 0 ? palette.spike : '#ffffff';
    const labelX = Math.max(36, Math.min(LOGICAL_WIDTH - 36, world.exit.x + 6));
    const labelY = Math.max(18, world.exit.y - 4);
    ctx.fillText('EXIT: UNSTABLE', labelX, labelY);
    ctx.textAlign = 'left';
  }

  const nearbySwitch = getNearbySwitch(world, player);
  if (nearbySwitch) {
    ctx.font = `700 5.2px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = nearbySwitch.kind === 'light' ? '#ffbe55' : '#40e0ff';
    const sx = Math.max(24, Math.min(LOGICAL_WIDTH - 24, nearbySwitch.x + nearbySwitch.w * 0.5));
    const sy = nearbySwitch.y < 32 ? nearbySwitch.y + nearbySwitch.h + 8 : nearbySwitch.y - 4;
    ctx.fillText(nearbySwitch.kind === 'light' ? '[E] LAMP' : '[E] GRAV', sx, sy);
    ctx.textAlign = 'left';
  }

  if (ceilingStuckTimer >= 2.0) {
    const pct = Math.max(0, Math.min(1, (ceilingStuckTimer - 2.0) / 1.5));
    const bx = Math.max(22, Math.min(LOGICAL_WIDTH - 22, player.x + player.w * 0.5));
    const by = Math.min(LOGICAL_HEIGHT - 16, player.y + player.h + 5);
    ctx.fillStyle = 'rgba(5, 7, 10, 0.85)';
    ctx.fillRect(bx - 11, by, 22, 4);
    ctx.fillStyle = '#40e0ff';
    ctx.fillRect(bx - 10, by + 1, Math.round(20 * pct), 2);
    ctx.font = `700 4.6px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#40e0ff';
    ctx.fillText('GRAV RESET', bx, by + 10);
    ctx.textAlign = 'left';
  }
}

function drawTransitionBannerText(ctx, palette) {
  if (lifeState === 'break') {
    const progress = 1 - Math.max(0, stateTimer) / BREAK_TRANSITION_TIME;
    const intensity = Math.sin(progress * Math.PI);
    if (intensity > 0.35) {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(90, 82, 140, 16);
      ctx.fillStyle = palette.edge;
      ctx.font = `700 7.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.fillText(
        isVariantBActive() ? 'BREAK // VARIANT B' : 'BREAK // VARIANT A',
        LOGICAL_WIDTH * 0.5,
        93
      );
      ctx.textAlign = 'left';
    }
  } else if (lifeState === 'clear') {
    const clearSpan = lastClearSummary?.parkourLabel ? 0.78 : ROOM_CLEAR_TIME;
    const progress = 1 - Math.max(0, stateTimer) / clearSpan;
    if (progress > 0.12) {
      ctx.fillStyle = 'rgba(5, 7, 10, 0.88)';
      ctx.fillRect(72, 66, 176, 48);
      ctx.strokeStyle = palette.edge;
      ctx.lineWidth = 0.7;
      ctx.strokeRect(72, 66, 176, 48);

      ctx.fillStyle = palette.edge;
      ctx.font = `700 7.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.fillText(
        lastClearSummary?.parkourLabel || `CLEAR // ${currentRoomData.name}`,
        LOGICAL_WIDTH * 0.5,
        81
      );

      if (lastClearSummary) {
        if (lastClearSummary.parkourLabel) {
          ctx.font = `600 5.6px ${FONT_FAMILY}`;
          ctx.fillStyle = '#d9ffea';
          ctx.fillText(
            `${currentRoomData.name}   DEATHS ${lastClearSummary.deaths}`,
            LOGICAL_WIDTH * 0.5,
            95
          );
          if (parkourSession && parkourSession.mode === 'endless') {
            ctx.fillStyle = lastClearSummary.earnedMark ? '#ffbe55' : '#33ff88';
            ctx.fillText(
              `STREAK ${parkourSession.stagesCleared}   BEST ${parkourSave.bestStreak || 0}`,
              LOGICAL_WIDTH * 0.5,
              107
            );
          } else {
            ctx.fillStyle = '#33ff88';
            ctx.fillText('RETURNING TO BUILDER', LOGICAL_WIDTH * 0.5, 107);
          }
        } else {
          const parStr = Number.isFinite(lastClearSummary.par)
            ? `   PAR ${lastClearSummary.par}`
            : '';
          ctx.font = `600 6px ${FONT_FAMILY}`;
          ctx.fillStyle = '#d9ffea';
          ctx.fillText(
            `DEATHS ${lastClearSummary.deaths}${parStr}`,
            LOGICAL_WIDTH * 0.5,
            95
          );
          if (lastClearSummary.earnedMark) {
            ctx.fillStyle = '#ffbe55';
            ctx.fillText('+ PAR MARK', LOGICAL_WIDTH * 0.5, 107);
          } else if (Number.isFinite(lastClearSummary.daeCount)) {
            ctx.fillStyle = '#8aa899';
            ctx.fillText(
              `DAE: ${lastClearSummary.daeCount}   YOU: ${lastClearSummary.deaths}`,
              LOGICAL_WIDTH * 0.5,
              107
            );
          }
        }
      }
      ctx.textAlign = 'left';
    }
  }
}

function drawDebugOverlay(ctx, palette) {
  const mutations = getActiveMutations();
  const mutLabel = mutations.length > 0 ? mutations.join(', ') : 'none';
  const lines = [
    `[${roomIndex + 1}/${ALL_ROOMS.length}] ${currentRoomData.name} (${isVariantBActive() ? 'B' : 'A'})  CRT(C):${isCrtEnabled() ? 'ON' : 'OFF'} RED:${isReduceEffects() ? 'ON' : 'OFF'} NG+:${isNgPlusActive() ? 'Y' : 'N'}`,
    `DEATHS: ${getRoomDeaths()}/${getRoomBreakAfter()}  GHOSTS(G):${world.ghosts.length}/${world.ghostMax}${ghostDebugVisible ? '*' : ''} (${world.ghostMode})  RUN: ${getTotalBounces()}  LIFE: ${getLifetimeBounces()}`,
    `PAL: ${palette.name}  MUT: ${mutLabel}`,
  ];

  ctx.fillStyle = 'rgba(5, 7, 10, 0.88)';
  ctx.fillRect(4, 12, 312, 34);
  ctx.strokeStyle = palette.edge;
  ctx.lineWidth = 0.6;
  ctx.strokeRect(4, 12, 312, 34);

  ctx.fillStyle = '#d9ffea';
  ctx.font = `500 6px ${FONT_FAMILY}`;
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], 8, 21 + i * 10);
  }
}

function renderCrispUi(palette) {
  const rect = getDisplayRect(displayCanvas.width, displayCanvas.height);
  const scaleX = rect.w / LOGICAL_WIDTH;
  const scaleY = rect.h / LOGICAL_HEIGHT;

  displayCtx.save();
  displayCtx.beginPath();
  displayCtx.rect(rect.x, rect.y, rect.w, rect.h);
  displayCtx.clip();
  displayCtx.translate(rect.x, rect.y);
  displayCtx.scale(scaleX, scaleY);
  displayCtx.imageSmoothingEnabled = true;

  if (screenState === 'intro') {
    drawIntroText(displayCtx, palette);
  } else if (screenState === 'notice') {
    drawNoticeScreen(displayCtx, palette);
  } else if (screenState === 'title') {
    if (titleGuideOpen) {
      drawTitleGuideModal(displayCtx, palette);
    } else {
      drawTitleText(displayCtx, palette);
    }
  } else if (screenState === 'builder') {
    drawBuilderUi(displayCtx, palette);
  } else if (screenState === 'prologue') {
    drawPrologueUi(displayCtx, palette);
  } else if (screenState === 'cutscene') {
    cutscenePlayer.draw(
      bufferCtx,
      displayCtx,
      palette,
      isReduceEffects(),
      getShakeLevel()
    );
  } else if (screenState === 'ending') {
    drawEndingText(displayCtx, palette);
  } else if (screenState === 'endscreen') {
    drawEndScreenText(displayCtx, palette);
  } else {
    if (!parkourSession) {
      drawDaeMarksCrisp(displayCtx, world, player);
      drawRoom10PromptText(displayCtx, palette);
      if (lifeState === 'playing' && isSecretClockMinute()) {
        const wx = Math.max(16, Math.min(LOGICAL_WIDTH - 16, Math.round(player.x - 10)));
        const wy = Math.max(16, Math.min(LOGICAL_HEIGHT - 12, Math.round(player.y - 8 + Math.sin(elapsedTime * 4) * 2)));
        displayCtx.font = `600 3.8px ${FONT_FAMILY}`;
        displayCtx.fillStyle = '#40e0ff';
        displayCtx.textAlign = 'center';
        displayCtx.fillText(`WREN ${getSecretClockMinuteString()}`, wx + 3, wy - 2);
        displayCtx.textAlign = 'left';
      }
    }
    drawTransitionBannerText(displayCtx, palette);
    drawMinimalHud(displayCtx, palette);
    drawFileToast(displayCtx, palette);
    drawTypewriter(displayCtx, palette, player);
    if (lifeState === 'patchcards') {
      drawPatchCardsOverlay(displayCtx, palette);
    }
    if (screenState === 'pause') {
      drawPauseMenu(displayCtx, palette);
    } else if (activeFileViewer) {
      drawFileTerminalModal(displayCtx, activeFileViewer.file, palette);
    }
  }

  if (debugVisible) {
    drawDebugOverlay(displayCtx, palette);
  }

  displayCtx.restore();
}

function render() {
  const palette = getPalette();

  if (screenState === 'intro') {
    drawIntroBackground();
    renderCrt(displayCtx, displayCanvas, bufferCanvas, palette, {
      menuBoost: true,
    });
    renderCrispUi(palette);
    renderMenuCrtOverlay(displayCtx, displayCanvas, palette);
    return;
  }

  if (screenState === 'title' || screenState === 'notice') {
    drawTitleBackground();
    renderCrt(displayCtx, displayCanvas, bufferCanvas, palette, {
      menuBoost: true,
    });
    renderCrispUi(palette);
    renderMenuCrtOverlay(displayCtx, displayCanvas, palette);
    return;
  }

  if (screenState === 'builder') {
    drawBuilderBackground();
    renderCrt(displayCtx, displayCanvas, bufferCanvas, palette, {
      menuBoost: true,
    });
    renderCrispUi(palette);
    renderMenuCrtOverlay(displayCtx, displayCanvas, palette);
    return;
  }

  if (screenState === 'prologue') {
    bufferCtx.fillStyle = palette.bg;
    bufferCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    if (prologueWorld && prologuePlayer) {
      drawWorld(bufferCtx, prologueWorld, palette, elapsedTime, false);
      drawParticles(bufferCtx);
      // Draw hollow square Dae instead of filled Echo
      bufferCtx.strokeStyle = '#ffbe55';
      bufferCtx.lineWidth = 1;
      bufferCtx.strokeRect(
        Math.round(prologuePlayer.x) + 0.5,
        Math.round(prologuePlayer.y) + 0.5,
        7,
        7
      );
    }
    renderCrt(displayCtx, displayCanvas, bufferCanvas, palette);
    renderCrispUi(palette);
    return;
  }

  if (screenState === 'cutscene') {
    bufferCtx.fillStyle = '#05070a';
    bufferCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    renderCrt(displayCtx, displayCanvas, bufferCanvas, palette);
    renderCrispUi(palette);
    return;
  }

  if (screenState === 'ending') {
    drawEndingBackground();
    renderCrt(displayCtx, displayCanvas, bufferCanvas, palette);
    renderCrispUi(palette);
    return;
  }

  if (screenState === 'endscreen') {
    bufferCtx.fillStyle = '#05070a';
    bufferCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    renderCrt(displayCtx, displayCanvas, bufferCanvas, palette);
    renderCrispUi(palette);
    return;
  }

  bufferCtx.fillStyle = palette.bg;
  bufferCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  drawWorld(bufferCtx, world, palette, elapsedTime, ghostDebugVisible);
  drawDaeMarksAndGhost(bufferCtx, world, palette, ghostDebugVisible);
  renderPreCrtOverlays(bufferCtx, palette);
  drawParticles(bufferCtx);

  const playerDrawOpts = {
    mutilation: player.mutilation,
    lastCause: player.lastCause,
    time: elapsedTime,
    reduceEffects: isReduceEffects(),
  };

  if (lifeState === 'playing') {
    drawPlayer(bufferCtx, player, palette, false, playerDrawOpts);
    if (!parkourSession && isSecretClockMinute()) {
      const wx = Math.max(12, Math.min(LOGICAL_WIDTH - 18, Math.round(player.x - 10)));
      const wy = Math.max(14, Math.min(LOGICAL_HEIGHT - 14, Math.round(player.y - 8 + Math.sin(elapsedTime * 4) * 2)));
      const blinkOn = Math.floor(elapsedTime * 4) % 2 === 0;
      bufferCtx.save();
      bufferCtx.strokeStyle = blinkOn ? '#40e0ff' : '#d9ffea';
      bufferCtx.lineWidth = 1;
      bufferCtx.strokeRect(wx + 0.5, wy + 0.5, 5, 5);
      bufferCtx.fillStyle = '#40e0ff';
      bufferCtx.fillRect(wx + 2, wy + 2, 2, 2);
      bufferCtx.restore();
    }
  } else if (lifeState === 'freeze') {
    drawPlayer(bufferCtx, player, palette, true, playerDrawOpts);
  } else if (lifeState === 'reform') {
    const progress = 1 - Math.max(0, stateTimer) / DEATH_REFORM_TIME;
    if (progress > 0.35 && Math.floor(progress * 12) % 2 === 0) {
      drawPlayer(bufferCtx, player, palette, false, playerDrawOpts);
    }
  }

  if (Number.isFinite(world.darkRadius) && world.darkRadius > 0) {
    const lightBoost =
      lightSurgeTimer > 0 ? 115 * Math.min(1, lightSurgeTimer / 0.55) : 0;
    const dashBoost = player.dashTimer > 0 ? 18 : 0;
    const effectiveDarkRadius = world.darkRadius + lightBoost + dashBoost;
    renderDarknessMask(
      bufferCtx,
      player.x + player.w * 0.5,
      player.y + player.h * 0.5,
      effectiveDarkRadius,
      world.ghosts,
      world.switches
    );
  }

  if (lifeState === 'break') {
    applyScreenTearTransition();
  } else if (lifeState === 'clear') {
    drawRoomClearWipe(palette);
  }

  renderCrt(displayCtx, displayCanvas, bufferCanvas, palette);
  renderCrispUi(palette);
}

let accumulator = 0;
let lastTime = performance.now();

function loop(now) {
  const frameDt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;
  accumulator += frameDt;

  while (accumulator >= FIXED_DT) {
    update(FIXED_DT);
    accumulator -= FIXED_DT;
  }

  render();
  requestAnimationFrame(loop);
}

updateDynamicBrowserMeta(getPalette());
requestAnimationFrame(loop);
