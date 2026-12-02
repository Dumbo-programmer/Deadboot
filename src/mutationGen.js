import {
  TRAIT_IDS,
  TRAIT_LIST,
  getTrait,
  getTraitGroupTags,
  traitMeetsRoomFeatures,
} from './traits.js';
import {computeRoomFeatures} from './world.js';

const MAX_GENERATION_ATTEMPTS = 20;

let bundledValidCombos = null;
try {
  if (typeof import.meta.glob === 'function') {
    const mods = import.meta.glob('../validCombos.json', {eager: true});
    const first = Object.values(mods)[0];
    bundledValidCombos = first?.default ?? first ?? null;
  }
} catch {
  bundledValidCombos = null;
}

let validCombosOverride = undefined;

export function setValidCombosData(data) {
  validCombosOverride = data;
}

export function loadValidCombos() {
  if (validCombosOverride !== undefined) {
    return validCombosOverride;
  }
  if (bundledValidCombos) {
    return bundledValidCombos;
  }
  try {
    const proc = globalThis.process;
    const fs = proc?.getBuiltinModule?.('node:fs');
    const path = proc?.getBuiltinModule?.('node:path');
    const url = proc?.getBuiltinModule?.('node:url');
    if (fs && path && url) {
      const here = path.dirname(url.fileURLToPath(import.meta.url));
      const filePath = path.resolve(here, '..', 'validCombos.json');
      if (fs.existsSync(filePath)) {
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
      }
    }
  } catch {
    // Ignore missing or unreadable validCombos.json
  }
  return null;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(runSeed, roomId, deathIndex) {
  let h = 2166136261 >>> 0;
  const mix = (val) => {
    const v = Number(val) >>> 0;
    h ^= v & 0xff;
    h = Math.imul(h, 16777619);
    h ^= (v >>> 8) & 0xff;
    h = Math.imul(h, 16777619);
    h ^= (v >>> 16) & 0xff;
    h = Math.imul(h, 16777619);
    h ^= (v >>> 24) & 0xff;
    h = Math.imul(h, 16777619);
  };
  mix(runSeed);
  mix(roomId);
  mix(deathIndex);
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

export function computeSeverityBudget(tier, bounceMeter, room = null) {
  const raw = 1 + (tier || 0) + Math.floor((bounceMeter || 0) / 35);
  const clamped = Math.max(1, Math.min(5, raw));
  const cap =
    room && Number.isFinite(room.maxBudget)
      ? Math.max(1, Math.floor(room.maxBudget))
      : 3;
  return Math.min(clamped, cap);
}

function buildEffectiveForbidTags(room, requiredTag = null) {
  const forbid = new Set(Array.isArray(room?.forbidTags) ? room.forbidTags : []);
  const gateReq =
    requiredTag ||
    (room?.gate?.type === 'needs_tag' ? room.gate.requires || room.gate.tag : null);
  if (gateReq === 'float') {
    forbid.add('double_dash');
  }
  return forbid;
}

function buildEffectiveRequireTags(room, requiredTag = null) {
  const req = new Set(Array.isArray(room?.requireTags) ? room.requireTags : []);
  if (requiredTag) {
    req.add(requiredTag);
  }
  return req;
}

function resolveRoomFeatures(room, options = {}) {
  if (options.roomFeatures !== undefined) {
    if (!options.roomFeatures) {
      return null;
    }
    return options.roomFeatures instanceof Set
      ? options.roomFeatures
      : new Set(options.roomFeatures);
  }
  if (room && (Array.isArray(room.grid) || Array.isArray(room.variantB))) {
    return computeRoomFeatures(room, Boolean(options.variantB));
  }
  return null;
}

export function isValidTraitCombo(traitIds, options = {}) {
  if (!Array.isArray(traitIds) || traitIds.length < 1 || traitIds.length > 3) {
    return false;
  }

  const budget = Number.isFinite(options.budget) ? options.budget : 3;
  const forbidTags =
    options.forbidTags instanceof Set
      ? options.forbidTags
      : new Set(Array.isArray(options.forbidTags) ? options.forbidTags : []);
  const requireTags =
    options.requireTags instanceof Set
      ? options.requireTags
      : new Set(Array.isArray(options.requireTags) ? options.requireTags : []);
  const recentSet =
    options.recentSet instanceof Set
      ? options.recentSet
      : new Set(Array.isArray(options.recentSet) ? options.recentSet : []);
  const excludeSet =
    options.excludeSet instanceof Set
      ? options.excludeSet
      : new Set(Array.isArray(options.excludeSet) ? options.excludeSet : []);
  const roomFeatures =
    options.roomFeatures instanceof Set
      ? options.roomFeatures
      : Array.isArray(options.roomFeatures)
        ? new Set(options.roomFeatures)
        : null;

  let totalCost = 0;
  let helpfulCount = 0;
  const seenIds = new Set();
  const seenCategories = new Set();
  const seenGroups = new Set();
  const satisfiedReqTags = new Set();
  const resolvedTraits = [];

  for (let i = 0; i < traitIds.length; i++) {
    const id = traitIds[i];
    if (seenIds.has(id) || recentSet.has(id) || excludeSet.has(id)) {
      return false;
    }
    const trait = getTrait(id);
    if (!trait) {
      return false;
    }
    if (roomFeatures && !traitMeetsRoomFeatures(id, roomFeatures)) {
      return false;
    }
    seenIds.add(id);
    resolvedTraits.push(trait);

    totalCost += trait.cost || 0;
    if (totalCost > budget) {
      return false;
    }

    if (trait.category !== 'visual') {
      if (seenCategories.has(trait.category)) {
        return false;
      }
      seenCategories.add(trait.category);
    }

    if (trait.helpful) {
      helpfulCount += 1;
      if (helpfulCount > 1) {
        return false;
      }
    }

    const tags = Array.isArray(trait.tags) ? trait.tags : [];
    for (let t = 0; t < tags.length; t++) {
      const tag = tags[t];
      if (forbidTags.has(tag)) {
        return false;
      }
      if (requireTags.has(tag)) {
        satisfiedReqTags.add(tag);
      }
    }

    const groupTags = getTraitGroupTags(id);
    for (let g = 0; g < groupTags.length; g++) {
      if (seenGroups.has(groupTags[g])) {
        return false;
      }
      seenGroups.add(groupTags[g]);
    }
  }

  for (let i = 0; i < resolvedTraits.length; i++) {
    const a = resolvedTraits[i];
    const aConflicts = Array.isArray(a.conflicts) ? a.conflicts : [];
    for (let j = i + 1; j < resolvedTraits.length; j++) {
      const b = resolvedTraits[j];
      const bConflicts = Array.isArray(b.conflicts) ? b.conflicts : [];
      if (aConflicts.includes(b.id) || bConflicts.includes(a.id)) {
        return false;
      }
    }
  }

  for (const reqTag of requireTags) {
    if (!satisfiedReqTags.has(reqTag)) {
      return false;
    }
  }

  return true;
}

export function listAllCombos(room, options = {}) {
  const budget = Number.isFinite(options.budget)
    ? options.budget
    : room && Number.isFinite(room.maxBudget)
      ? Math.max(1, Math.min(5, Math.floor(room.maxBudget)))
      : 3;
  const forbidTags = buildEffectiveForbidTags(room, options.requiredTag || null);
  const requireTags = buildEffectiveRequireTags(room, options.requiredTag || null);
  const recentSet = new Set(options.recentTraits || []);
  const excludeSet = new Set(options.excludeTraits || []);
  const roomFeatures = resolveRoomFeatures(room, options);

  const valid = [];
  const n = TRAIT_LIST.length;

  // 1-trait combos
  for (let i = 0; i < n; i++) {
    const combo = [TRAIT_LIST[i].id];
    if (
      isValidTraitCombo(combo, {
        budget,
        forbidTags,
        requireTags,
        recentSet,
        excludeSet,
        roomFeatures,
      })
    ) {
      valid.push(combo);
    }
  }

  // 2-trait combos
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const combo = [TRAIT_LIST[i].id, TRAIT_LIST[j].id];
      if (
        isValidTraitCombo(combo, {
          budget,
          forbidTags,
          requireTags,
          recentSet,
          excludeSet,
          roomFeatures,
        })
      ) {
        valid.push(combo);
      }
    }
  }

  // 3-trait combos
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      for (let k = j + 1; k < n; k++) {
        const combo = [TRAIT_LIST[i].id, TRAIT_LIST[j].id, TRAIT_LIST[k].id];
        if (
          isValidTraitCombo(combo, {
            budget,
            forbidTags,
            requireTags,
            recentSet,
            excludeSet,
            roomFeatures,
          })
        ) {
          valid.push(combo);
        }
      }
    }
  }

  return valid;
}

export function hasGateCandidate(room, options = {}) {
  if (!room?.gate || room.gate.type !== 'needs_tag') {
    return true;
  }
  const req = room.gate.requires || room.gate.tag;
  if (!req) {
    return true;
  }
  const combos = listAllCombos(room, options);
  return combos.some((combo) =>
    combo.some((id) => {
      const trait = getTrait(id);
      return Boolean(trait && trait.tags.includes(req));
    })
  );
}

function getSafeFallbackList(room) {
  if (Array.isArray(room?.safeFallback) && room.safeFallback.length > 0) {
    return room.safeFallback;
  }
  if (Array.isArray(room?.mutationOrder) && room.mutationOrder.length > 0) {
    return room.mutationOrder;
  }
  return TRAIT_IDS;
}

export function sameTraitCombo(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
    return false;
  }
  const setA = new Set(a);
  if (setA.size !== b.length) {
    return false;
  }
  for (let i = 0; i < b.length; i++) {
    if (!setA.has(b[i])) {
      return false;
    }
  }
  return true;
}

function pickFromSafeFallback(
  room,
  {
    budget,
    forbidTags,
    requireTags,
    recentSet,
    excludeSet,
    roomFeatures = null,
    currentCombo = [],
  }
) {
  const list = getSafeFallbackList(room);
  const notCurrent = (combo) => !sameTraitCombo(combo, currentCombo);

  // Pass 1: Respect all constraints including recentSet, excludeSet, roomFeatures, and currentCombo
  for (let i = 0; i < list.length; i++) {
    const id = list[i];
    const combo = [id];
    if (
      notCurrent(combo) &&
      isValidTraitCombo(combo, {
        budget,
        forbidTags,
        requireTags,
        recentSet,
        excludeSet,
        roomFeatures,
      })
    ) {
      return {traits: combo, keptSameCombo: false};
    }
  }

  // Pass 2: Ignore recentSet while still respecting excludeSet, currentCombo, requireTags, forbidTags, roomFeatures, and budget
  for (let i = 0; i < list.length; i++) {
    const id = list[i];
    const combo = [id];
    if (
      notCurrent(combo) &&
      isValidTraitCombo(combo, {
        budget,
        forbidTags,
        requireTags,
        excludeSet,
        roomFeatures,
      })
    ) {
      return {traits: combo, keptSameCombo: false};
    }
  }

  // Pass 3: Ignore recentSet/excludeSet/currentCombo while respecting requireTags, forbidTags, roomFeatures, and budget
  for (let i = 0; i < list.length; i++) {
    const id = list[i];
    const combo = [id];
    if (isValidTraitCombo(combo, {budget, forbidTags, requireTags, roomFeatures})) {
      return {traits: combo, keptSameCombo: sameTraitCombo(combo, currentCombo)};
    }
  }

  // Pass 4: Ignore budget if needed to satisfy requireTags + forbidTags + roomFeatures
  for (let i = 0; i < list.length; i++) {
    const id = list[i];
    const combo = [id];
    if (
      isValidTraitCombo(combo, {
        budget: 99,
        forbidTags,
        requireTags,
        roomFeatures,
      })
    ) {
      return {traits: combo, keptSameCombo: sameTraitCombo(combo, currentCombo)};
    }
  }

  // Pass 5: Ignore forbid/require if an impossible constraint test explicitly forces fallback
  for (let i = 0; i < list.length; i++) {
    const id = list[i];
    if (
      !recentSet.has(id) &&
      !excludeSet.has(id) &&
      getTrait(id) &&
      traitMeetsRoomFeatures(id, roomFeatures)
    ) {
      return {traits: [id], keptSameCombo: sameTraitCombo([id], currentCombo)};
    }
  }

  for (let i = 0; i < list.length; i++) {
    if (getTrait(list[i])) {
      const combo = [list[i]];
      return {traits: combo, keptSameCombo: sameTraitCombo(combo, currentCombo)};
    }
  }

  return {traits: [], keptSameCombo: false};
}

function sampleDistinctTraits(pool, count, rng) {
  const copy = [...pool];
  const picked = [];
  const n = Math.min(count, copy.length);
  for (let i = 0; i < n; i++) {
    const idx = Math.floor(rng() * copy.length);
    picked.push(copy[idx]);
    copy.splice(idx, 1);
  }
  return picked;
}

export function generateMutationSet({
  room = null,
  runSeed = 1,
  roomId = room?.id ?? 1,
  deathIndex = 1,
  tier = 1,
  bounceMeter = 0,
  recentTraits = [],
  excludeTraits = [],
  currentCombo = [],
  requiredTag = null,
  variantB = false,
} = {}) {
  const seed = hashSeed(runSeed, roomId, deathIndex);
  const rng = mulberry32(seed);
  const budget = computeSeverityBudget(tier, bounceMeter, room);
  const forbidTags = buildEffectiveForbidTags(room, requiredTag);
  const requireTags = buildEffectiveRequireTags(room, requiredTag);
  const recentSet = new Set(recentTraits);
  const excludeSet = new Set(excludeTraits);
  const currentList = Array.isArray(currentCombo) ? currentCombo : [];

  const roomFeatures = resolveRoomFeatures(room, {variantB});

  const validOptions = {
    budget,
    forbidTags,
    requireTags,
    recentSet,
    excludeSet,
    roomFeatures,
  };

  const validCombosMap = loadValidCombos();
  const roomKey = String(roomId);
  const variantKey = variantB && room?.variantB ? 'variantB' : 'variantA';
  const roomValid = validCombosMap && validCombosMap[roomKey];
  const variantPool =
    roomValid && Array.isArray(roomValid[variantKey])
      ? roomValid[variantKey]
      : null;

  if (variantPool) {
    // Pass 1: Different combo from current, avoiding recentTraits
    let eligiblePool = variantPool.filter(
      (combo) =>
        Array.isArray(combo) &&
        combo.length >= 1 &&
        !sameTraitCombo(combo, currentList) &&
        isValidTraitCombo(combo, validOptions)
    );

    // Pass 2: Different combo from current, relaxing recentTraits if needed
    if (eligiblePool.length === 0) {
      eligiblePool = variantPool.filter(
        (combo) =>
          Array.isArray(combo) &&
          combo.length >= 1 &&
          !sameTraitCombo(combo, currentList) &&
          isValidTraitCombo(combo, {
            budget,
            forbidTags,
            requireTags,
            excludeSet,
            roomFeatures,
          })
      );
    }

    if (eligiblePool.length > 0) {
      const picked = eligiblePool[Math.floor(rng() * eligiblePool.length)];
      return {
        traits: [...picked],
        budget,
        seed,
        attempts: 1,
        usedFallback: false,
        fromValidCombos: true,
        keptSameCombo: false,
      };
    }

    // Pass 3: Only one eligible combo (matches currentCombo)
    const samePool = variantPool.filter(
      (combo) =>
        Array.isArray(combo) &&
        combo.length >= 1 &&
        isValidTraitCombo(combo, {
          budget,
          forbidTags,
          requireTags,
          excludeSet,
          roomFeatures,
        })
    );
    if (samePool.length > 0) {
      const picked = samePool[Math.floor(rng() * samePool.length)];
      return {
        traits: [...picked],
        budget,
        seed,
        attempts: 1,
        usedFallback: false,
        fromValidCombos: true,
        keptSameCombo: sameTraitCombo(picked, currentList),
      };
    }

    const fallback = pickFromSafeFallback(room, {
      ...validOptions,
      currentCombo: currentList,
    });
    return {
      traits: fallback.traits,
      budget,
      seed,
      attempts: 0,
      usedFallback: true,
      fromValidCombos: true,
      keptSameCombo: fallback.keptSameCombo,
    };
  }

  const eligibleTraitIds = roomFeatures
    ? TRAIT_IDS.filter((id) => traitMeetsRoomFeatures(id, roomFeatures))
    : TRAIT_IDS;
  let fallbackSame = null;
  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
    const count = 1 + Math.floor(rng() * 3);
    const candidate = sampleDistinctTraits(eligibleTraitIds, count, rng);
    if (isValidTraitCombo(candidate, validOptions)) {
      if (!sameTraitCombo(candidate, currentList)) {
        return {
          traits: candidate,
          budget,
          seed,
          attempts: attempt + 1,
          usedFallback: false,
          keptSameCombo: false,
        };
      }
      if (!fallbackSame) {
        fallbackSame = candidate;
      }
    }
  }

  if (fallbackSame) {
    return {
      traits: fallbackSame,
      budget,
      seed,
      attempts: MAX_GENERATION_ATTEMPTS,
      usedFallback: false,
      keptSameCombo: true,
    };
  }

  const fallback = pickFromSafeFallback(room, {
    ...validOptions,
    currentCombo: currentList,
  });
  return {
    traits: fallback.traits,
    budget,
    seed,
    attempts: MAX_GENERATION_ATTEMPTS,
    usedFallback: true,
    keptSameCombo: fallback.keptSameCombo,
  };
}
