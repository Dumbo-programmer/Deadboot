import {
  clearDeathMotif,
  getDeathMotif,
  pushDeathMotifNote,
  setDeathMotif,
} from './audio/music.js';
import {
  generateMutationSet,
  isValidTraitCombo,
  loadValidCombos,
  sameTraitCombo,
} from './mutationGen.js';
import {PALETTES} from './render/draw.js';
import {
  loadSaveData,
  saveDeathMotifToSave,
  saveLifetimeBounces,
  saveParMark,
  saveRunSeed,
  saveTotalBounces,
  updateRunStats,
} from './save.js';
import {
  TRAITS,
  TRAIT_IDS,
  computeState,
  getNamedCombo,
  getTrait,
  hasTraitTag,
  traitMeetsRoomFeatures,
} from './traits.js';
import {computeRoomFeatures} from './world.js';

export const MUTATION_LIST = TRAIT_IDS;

export const MUTATION_TAGS = Object.fromEntries(
  Object.values(TRAITS).map((trait) => [trait.id, trait.tags])
);

const METER_GAIN_PER_DEATH = 15;
const METER_DECAY_ON_CLEAR = 25;
const DEFAULT_RUN_SEED = 0x5f3759df;

let totalBounces = 0;
let lifetimeBounces = 0;
let bounceMeter = 0;
let paletteIndex = 0;
let runSeed = DEFAULT_RUN_SEED;
let seedNonce = 0;

let currentRoomId = 1;
let currentRoomData = null;
let currentGate = null;
let currentBreakAfter = 3;
let exitUnlocked = true;
let roomDeaths = 0;
let room3RunDeaths = 0;
let deleteQueuePct = 0;
let variantBActive = false;
let activeMutations = [];
let customTraitOverrides = {};
let activeState = computeState([], customTraitOverrides);
let ngPlusActive = false;
let parkourMode = false;
let parkourDeaths = 0;

const roomDeathHistory = new Map();
const roomTotalDeaths = new Map();
const roomScars = new Map();
const clearedRoomsInRun = new Set();

function nextGeneratedRunSeed() {
  seedNonce = (seedNonce + 1) >>> 0;
  const now = typeof Date !== 'undefined' ? Date.now() : 0;
  const mixed =
    (Math.imul((now ^ seedNonce) >>> 0, 0x9e3779b1) ^
      Math.imul((lifetimeBounces + 1) >>> 0, 0x85ebca6b)) >>>
    0;
  return mixed || DEFAULT_RUN_SEED;
}

function getFallbackOrder(roomData) {
  if (Array.isArray(roomData?.safeFallback) && roomData.safeFallback.length > 0) {
    return roomData.safeFallback;
  }
  if (
    Array.isArray(roomData?.mutationOrder) &&
    roomData.mutationOrder.length > 0
  ) {
    return roomData.mutationOrder;
  }
  return TRAIT_IDS;
}

function getRecentTraitsForRoom(roomId) {
  const history = roomDeathHistory.get(roomId);
  if (!history || history.length === 0) {
    return [];
  }
  const recent = [];
  const start = Math.max(0, history.length - 2);
  for (let i = start; i < history.length; i++) {
    const batch = history[i];
    for (let j = 0; j < batch.length; j++) {
      if (!recent.includes(batch[j])) {
        recent.push(batch[j]);
      }
    }
  }
  return recent;
}

function recordRoomDeathTraits(roomId, traitIds) {
  let history = roomDeathHistory.get(roomId);
  if (!history) {
    history = [];
    roomDeathHistory.set(roomId, history);
  }
  history.push([...traitIds]);
}

export function hydrateBounceFromSave() {
  const saved = loadSaveData();
  totalBounces = saved.totalBounces;
  lifetimeBounces = saved.lifetimeBounces;
  ngPlusActive = saved.progress.ngPlus;
  deleteQueuePct = saved.runStats?.deleteQueuePct || 0;
  room3RunDeaths = saved.runStats?.room3Deaths || 0;
  customTraitOverrides = {...(saved.settings?.editableCards || {})};
  setDeathMotif(saved.runStats?.deathMotif || []);
  if (saved.runSeed > 0) {
    runSeed = saved.runSeed >>> 0;
  } else {
    runSeed = nextGeneratedRunSeed();
    saveRunSeed(runSeed);
  }
}

export function getRunSeed() {
  return runSeed >>> 0;
}

export function setRunSeed(seed) {
  runSeed = (Number(seed) >>> 0) || 1;
  saveRunSeed(runSeed);
  return runSeed;
}

export function setNgPlusActive(enabled) {
  ngPlusActive = Boolean(enabled);
}

export function isNgPlusActive() {
  return ngPlusActive;
}

export function getDeleteQueuePct() {
  return deleteQueuePct;
}

export function setDeleteQueuePct(pct) {
  deleteQueuePct = Math.max(0, Math.min(100, Math.round(pct)));
  updateRunStats({deleteQueuePct});
  return deleteQueuePct;
}

export function getRoom3RunDeaths() {
  return room3RunDeaths;
}

export function getCustomTraitOverrides() {
  return {...customTraitOverrides};
}

export function setCustomTraitOverride(traitId, val) {
  if (val === undefined || val === null) {
    delete customTraitOverrides[traitId];
  } else {
    customTraitOverrides[traitId] = val;
  }
  recomputeActiveState();
}

export function initRoomBounce(roomData) {
  currentRoomId = roomData.id;
  currentRoomData = roomData;
  currentGate = roomData.gate || null;
  currentBreakAfter =
    Number.isFinite(roomData.breakAfter) && roomData.breakAfter >= 1
      ? Math.floor(roomData.breakAfter)
      : 3;
  roomDeaths = 0;
  variantBActive = false;
  parkourMode = Boolean(roomData?.isParkour);

  if (parkourMode) {
    exitUnlocked = true;
    activeMutations = Array.isArray(roomData.fixedTraits)
      ? [...roomData.fixedTraits]
      : [];
    recomputeActiveState();
    return;
  }

  const fallbackOrder = getFallbackOrder(roomData);
  const gatedThisSession =
    Boolean(currentGate) && !clearedRoomsInRun.has(roomData.id);
  exitUnlocked = !(gatedThisSession && currentGate.type === 'bounce_key');

  const initial = [];
  if (roomScars.has(roomData.id)) {
    const savedScar = roomScars.get(roomData.id);
    if (Array.isArray(savedScar)) {
      initial.push(...savedScar);
    } else if (savedScar) {
      initial.push(savedScar);
    }
  }
  if (ngPlusActive && roomData.id !== 10) {
    const ngMut = fallbackOrder[0];
    if (
      ngMut &&
      !initial.includes(ngMut) &&
      (initial.length === 0 || isValidTraitCombo([...initial, ngMut], {budget: 99}))
    ) {
      initial.push(ngMut);
    }
  }
  activeMutations = initial;
  recomputeActiveState();
}

function getGateRequiredTag(gate) {
  if (!gate || gate.type !== 'needs_tag') {
    return null;
  }
  return gate.requires || gate.tag || null;
}

function mutationHasTag(mutation, tag) {
  return hasTraitTag(mutation, tag);
}

function chooseRoomScarCombo(roomId, gate, deathIndex, recentTraits) {
  const reqTag = getGateRequiredTag(gate);
  const gen = generateMutationSet({
    room: currentRoomData,
    runSeed,
    roomId,
    deathIndex,
    tier: 3,
    bounceMeter,
    recentTraits,
    currentCombo: activeMutations,
    requiredTag: reqTag,
    variantB: variantBActive,
  });
  if (Array.isArray(gen.traits) && gen.traits.length > 0) {
    return [...gen.traits];
  }
  const fallbackOrder = getFallbackOrder(currentRoomData);
  if (reqTag) {
    for (let i = 0; i < fallbackOrder.length; i++) {
      if (mutationHasTag(fallbackOrder[i], reqTag)) {
        return [fallbackOrder[i]];
      }
    }
  }
  return fallbackOrder[0] ? [fallbackOrder[0]] : [];
}

export function getPatchCardChoices(roomData = currentRoomData) {
  if (!roomData) {
    return [];
  }
  const reqTag = getGateRequiredTag(roomData.gate);
  const roomFeatures = computeRoomFeatures(roomData, variantBActive);
  const validMap = loadValidCombos();
  const roomKey = String(roomData.id);
  const variantKey = variantBActive && roomData.variantB ? 'variantB' : 'variantA';
  let candidates = [];
  if (validMap && validMap[roomKey] && Array.isArray(validMap[roomKey][variantKey])) {
    candidates = validMap[roomKey][variantKey].filter(
      (c) =>
        Array.isArray(c) &&
        c.length >= 1 &&
        (!reqTag || c.some((id) => hasTraitTag(id, reqTag))) &&
        c.every((id) => traitMeetsRoomFeatures(id, roomFeatures))
    );
  }
  if (candidates.length === 0) {
    const order = getFallbackOrder(roomData);
    for (let i = 0; i < order.length; i++) {
      const id = order[i];
      if (
        getTrait(id) &&
        traitMeetsRoomFeatures(id, roomFeatures) &&
        (!reqTag || hasTraitTag(id, reqTag))
      ) {
        candidates.push([id]);
      }
    }
  }
  if (candidates.length === 0) {
    const gen1 = generateMutationSet({
      room: roomData,
      runSeed,
      roomId: roomData.id,
      deathIndex: (roomTotalDeaths.get(roomData.id) || 0) + 11,
      tier: 2,
      bounceMeter,
      recentTraits: getRecentTraitsForRoom(roomData.id),
      currentCombo: activeMutations,
      requiredTag: reqTag,
      variantB: variantBActive,
    });
    if (gen1.traits.length > 0) {
      candidates.push(gen1.traits);
    }
  }

  const isHelpfulCombo = (c) => c.some((id) => Boolean(getTrait(id)?.helpful));
  const helpful = candidates.filter(
    (c) => isHelpfulCombo(c) && !sameTraitCombo(c, activeMutations)
  );
  const hurtful = candidates.filter(
    (c) => !isHelpfulCombo(c) && !sameTraitCombo(c, activeMutations)
  );

  const picked = [];
  if (helpful.length > 0) {
    picked.push(helpful[(runSeed + roomData.id + roomDeaths) % helpful.length]);
  }
  if (hurtful.length > 0) {
    picked.push(hurtful[(runSeed + roomData.id * 7 + roomDeaths) % hurtful.length]);
  }
  for (let i = 0; i < candidates.length && picked.length < 2; i++) {
    const cand = candidates[i];
    if (!picked.some((p) => sameTraitCombo(p, cand))) {
      picked.push(cand);
    }
  }
  return picked.slice(0, 2);
}

export function applyPatchSelection(traitIds = []) {
  if (!Array.isArray(traitIds) || traitIds.length === 0) {
    return {mutations: [...activeMutations], namedCombo: getNamedCombo(activeMutations)};
  }
  activeMutations = [...traitIds];
  recomputeActiveState();
  recordRoomDeathTraits(currentRoomId, activeMutations);
  return {
    mutations: [...activeMutations],
    namedCombo: getNamedCombo(activeMutations),
  };
}

export function registerBounceDeath() {
  if (parkourMode) {
    parkourDeaths += 1;
    roomDeaths += 1;
    const pDeathIdx = (roomTotalDeaths.get(currentRoomId) || 0) + 1;
    roomTotalDeaths.set(currentRoomId, pDeathIdx);
    bounceMeter = Math.min(100, bounceMeter + METER_GAIN_PER_DEATH);
    if (roomDeaths % 3 === 1) {
      paletteIndex = (paletteIndex + 1) % PALETTES.length;
    }
    activeMutations = Array.isArray(currentRoomData?.fixedTraits)
      ? [...currentRoomData.fixedTraits]
      : [];
    recomputeActiveState();
    return {
      tier: 1,
      mutation: null,
      mutations: [...activeMutations],
      breakRoom: false,
      unlockedExit: false,
      namedCombo: null,
    };
  }

  totalBounces += 1;
  lifetimeBounces += 1;
  roomDeaths += 1;
  if (currentRoomId === 3) {
    room3RunDeaths += 1;
    updateRunStats({room3Deaths: room3RunDeaths});
  }
  const deathIndex = (roomTotalDeaths.get(currentRoomId) || 0) + 1;
  roomTotalDeaths.set(currentRoomId, deathIndex);
  bounceMeter = Math.min(100, bounceMeter + METER_GAIN_PER_DEATH);

  pushDeathMotifNote({
    roomId: currentRoomId,
    deathIndex,
    seed: runSeed,
    totalBounces,
  });
  saveDeathMotifToSave(getDeathMotif());
  saveTotalBounces(totalBounces);
  saveLifetimeBounces(lifetimeBounces);

  const gatedThisSession =
    Boolean(currentGate) && !clearedRoomsInRun.has(currentRoomId);
  const reqTag = getGateRequiredTag(currentGate);
  const recentTraits = getRecentTraitsForRoom(currentRoomId);

  if (roomDeaths === 1) {
    paletteIndex = (paletteIndex + 1) % PALETTES.length;
    if (gatedThisSession && currentGate.type === 'bounce_key') {
      exitUnlocked = true;
      recordRoomDeathTraits(currentRoomId, []);
      return {
        tier: 1,
        mutation: null,
        mutations: [],
        breakRoom: false,
        unlockedExit: true,
        namedCombo: null,
      };
    }
    if (reqTag) {
      const alreadyHasTag = activeMutations.some((m) =>
        mutationHasTag(m, reqTag)
      );
      if (!alreadyHasTag) {
        const gen = generateMutationSet({
          room: currentRoomData,
          runSeed,
          roomId: currentRoomId,
          deathIndex,
          tier: 1,
          bounceMeter,
          recentTraits,
          currentCombo: activeMutations,
          requiredTag: reqTag,
          variantB: variantBActive,
        });
        activeMutations = [...gen.traits];
        recomputeActiveState();
        recordRoomDeathTraits(currentRoomId, activeMutations);
        return {
          tier: 1,
          mutation: activeMutations[0] || null,
          mutations: [...activeMutations],
          usedFallback: gen.usedFallback,
          breakRoom: false,
          namedCombo: getNamedCombo(activeMutations),
        };
      }
    }
    recordRoomDeathTraits(currentRoomId, []);
    return {
      tier: 1,
      mutation: null,
      mutations: [],
      breakRoom: false,
      namedCombo: null,
    };
  }

  if (roomDeaths < currentBreakAfter) {
    const previousCombo = [...activeMutations];
    const gen = generateMutationSet({
      room: currentRoomData,
      runSeed,
      roomId: currentRoomId,
      deathIndex,
      tier: 2,
      bounceMeter,
      recentTraits,
      currentCombo: previousCombo,
      requiredTag: reqTag,
      variantB: variantBActive,
    });
    const nextCombo = Array.isArray(gen.traits) ? [...gen.traits] : [];
    const changed =
      nextCombo.length > 0 && !sameTraitCombo(nextCombo, previousCombo);
    activeMutations = nextCombo;
    recomputeActiveState();
    recordRoomDeathTraits(currentRoomId, activeMutations);

    let paletteChanged = false;
    if (!changed || gen.keptSameCombo) {
      paletteIndex = (paletteIndex + 1) % PALETTES.length;
      paletteChanged = true;
    }
    return {
      tier: 2,
      mutation: activeMutations[0] || null,
      mutations: [...activeMutations],
      usedFallback: gen.usedFallback,
      keptSameCombo: Boolean(gen.keptSameCombo),
      paletteChanged,
      breakRoom: false,
      namedCombo: getNamedCombo(activeMutations),
    };
  }

  // Tier 3 BREAK: swap variantB and replace activeMutations with a scar combo from the NEW variant's pool
  roomDeaths = 0;
  variantBActive = !variantBActive;
  const scarCombo = chooseRoomScarCombo(
    currentRoomId,
    currentGate,
    deathIndex,
    recentTraits
  );
  if (scarCombo.length > 0) {
    roomScars.set(currentRoomId, [...scarCombo]);
    activeMutations = [...scarCombo];
  } else {
    activeMutations = [];
  }
  if (ngPlusActive && currentRoomId !== 10) {
    const ngMut = getFallbackOrder(currentRoomData)[0];
    if (
      ngMut &&
      !activeMutations.includes(ngMut) &&
      (activeMutations.length === 0 ||
        isValidTraitCombo([...activeMutations, ngMut], {
          budget: 99,
          forbidTags: currentRoomData?.forbidTags,
          requireTags: reqTag ? [reqTag] : [],
        }))
    ) {
      activeMutations = [...activeMutations, ngMut];
    }
  }
  recordRoomDeathTraits(currentRoomId, activeMutations);
  recomputeActiveState();
  paletteIndex = (paletteIndex + 1) % PALETTES.length;
  return {
    tier: 3,
    mutation: activeMutations[0] || null,
    mutations: [...activeMutations],
    scar: activeMutations[0] || null,
    scarCombo: [...activeMutations],
    paletteChanged: true,
    breakRoom: true,
    variantB: variantBActive,
    namedCombo: getNamedCombo(activeMutations),
  };
}

export function onRoomClear() {
  if (parkourMode) {
    bounceMeter = Math.max(0, bounceMeter - METER_DECAY_ON_CLEAR);
    return {
      deaths: roomDeaths,
      par: null,
      earnedMark: false,
      deleteQueuePct,
    };
  }
  const wasClearedBefore = clearedRoomsInRun.has(currentRoomId);
  clearedRoomsInRun.add(currentRoomId);
  exitUnlocked = true;
  bounceMeter = Math.max(0, bounceMeter - METER_DECAY_ON_CLEAR);
  if (currentRoomId >= 1 && currentRoomId <= 9 && !wasClearedBefore) {
    deleteQueuePct = Math.min(100, deleteQueuePct + 10);
    updateRunStats({
      deleteQueuePct,
      clearedRoomIds: [...clearedRoomsInRun],
    });
  }
  const par = currentRoomData?.par;
  const earnedMark = Number.isFinite(par) ? saveParMark(currentRoomId, roomDeaths, par) : false;
  return {
    deaths: roomDeaths,
    par: Number.isFinite(par) ? par : null,
    earnedMark,
    deleteQueuePct,
  };
}

export function isExitUnlocked() {
  return exitUnlocked;
}

export function isRoomClearedInRun(roomId = currentRoomId) {
  return clearedRoomsInRun.has(roomId);
}

export function getRoomScar(roomId = currentRoomId) {
  const scar = roomScars.get(roomId);
  if (Array.isArray(scar)) {
    return scar[0] || null;
  }
  return scar || null;
}

export function getRoomTier() {
  return Math.min(2, Math.max(0, roomDeaths));
}

export function getRoomBreakAfter() {
  return currentBreakAfter;
}

export function getGateHudState() {
  if (!currentGate) {
    return null;
  }
  const clearedInSession = clearedRoomsInRun.has(currentRoomId);
  if (currentGate.type === 'bounce_key') {
    return {
      type: 'bounce_key',
      unlocked: exitUnlocked,
      clearedInSession,
    };
  }
  if (currentGate.type === 'needs_tag') {
    const reqTag = getGateRequiredTag(currentGate);
    const hasTag = reqTag
      ? activeMutations.some((m) => mutationHasTag(m, reqTag))
      : false;
    return {
      type: 'needs_tag',
      requires: reqTag,
      satisfied: hasTag,
      clearedInSession,
    };
  }
  return null;
}

export function decayBounceMeter(amount) {
  bounceMeter = Math.max(0, bounceMeter - amount);
}

export function getBounceMeter() {
  return bounceMeter;
}

export function getTotalBounces() {
  return totalBounces;
}

export function getLifetimeBounces() {
  return lifetimeBounces;
}

export function getRoomDeaths() {
  return roomDeaths;
}

export function getRoomTotalDeaths(roomId = currentRoomId) {
  return roomTotalDeaths.get(roomId) || 0;
}

export function isVariantBActive() {
  return variantBActive;
}

export function getActiveMutations() {
  return [...activeMutations];
}

export function hasMutation(name) {
  return activeMutations.includes(name);
}

export function getPalette() {
  return PALETTES[paletteIndex];
}

export function recomputeActiveState() {
  activeState = computeState(activeMutations, customTraitOverrides);
  return activeState;
}

export function setActiveSimulationTraits(traitIds = [], {exitOpen = true} = {}) {
  activeMutations = Array.isArray(traitIds) ? [...traitIds] : [];
  exitUnlocked = Boolean(exitOpen);
  return recomputeActiveState();
}

export function recomputeActivePhysicsState() {
  return recomputeActiveState().physics;
}

export function getActiveState() {
  return activeState;
}

export function getPhysicsModifiers() {
  return activeState.physics;
}

export function getHazardSpeedMultiplier() {
  return activeState.hazards.speedMultiplier;
}

export function getParkourDeaths() {
  return parkourDeaths;
}

export function resetParkourDeaths() {
  parkourDeaths = 0;
  bounceMeter = 0;
  roomDeaths = 0;
}

export function resetRunBounceState() {
  totalBounces = 0;
  bounceMeter = 0;
  paletteIndex = 0;
  currentGate = null;
  exitUnlocked = true;
  roomDeaths = 0;
  room3RunDeaths = 0;
  deleteQueuePct = 0;
  variantBActive = false;
  activeMutations = [];
  activeState = computeState([], customTraitOverrides);
  ngPlusActive = false;
  parkourMode = false;
  parkourDeaths = 0;
  runSeed = nextGeneratedRunSeed();
  saveRunSeed(runSeed);
  clearDeathMotif();
  roomDeathHistory.clear();
  roomTotalDeaths.clear();
  roomScars.clear();
  clearedRoomsInRun.clear();
}

export function resetBounceState() {
  resetRunBounceState();
  lifetimeBounces = 0;
}
