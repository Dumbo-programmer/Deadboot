import {safeGetItem, safeRemoveItem, safeSetItem} from './storage.js';

const KEYS = {
  totalBounces: 'deadboot.totalBounces',
  lifetimeBounces: 'deadboot.lifetimeBounces',
  milestones: 'deadboot.milestones',
  progress: 'deadboot.progress',
  endings: 'deadboot.endings',
  muted: 'deadboot.muted',
  runSeed: 'deadboot.runSeed',
  parMarks: 'deadboot.parMarks',
  seenCutscenes: 'deadboot.seenCutscenes',
  storyFlags: 'deadboot.storyFlags',
  settings: 'deadboot.settings',
  sendMeta: 'deadboot.sendMeta',
  runStats: 'deadboot.runStats',
  leaveMeta: 'deadboot.leaveMeta',
  endingState: 'deadboot.endingState',
  parkour: 'deadboot.parkour',
};

const LEGACY_KEYS = {
  totalBounces: 'rebound.totalBounces',
  lifetimeBounces: 'rebound.lifetimeBounces',
  milestones: 'rebound.milestones',
  progress: 'rebound.progress',
  endings: 'rebound.endings',
  muted: 'rebound.muted',
  runSeed: 'rebound.runSeed',
  parMarks: 'rebound.parMarks',
  seenCutscenes: 'rebound.seenCutscenes',
  storyFlags: 'rebound.storyFlags',
  settings: 'rebound.settings',
  sendMeta: 'rebound.sendMeta',
  runStats: 'rebound.runStats',
  leaveMeta: 'rebound.leaveMeta',
  endingState: 'rebound.endingState',
  parkour: 'rebound.parkour',
};

export function migrateLegacySaves() {
  try {
    let migrated = false;
    for (const [field, newKey] of Object.entries(KEYS)) {
      const oldKey = LEGACY_KEYS[field];
      if (!oldKey) {
        continue;
      }
      const oldVal = safeGetItem(oldKey);
      if (oldVal !== null) {
        if (safeGetItem(newKey) === null) {
          safeSetItem(newKey, oldVal);
        }
        safeRemoveItem(oldKey);
        migrated = true;
      }
    }
    const oldFiles = safeGetItem('rebound.files');
    if (oldFiles !== null) {
      if (safeGetItem('deadboot.files') === null) {
        safeSetItem('deadboot.files', oldFiles);
      }
      safeRemoveItem('rebound.files');
      migrated = true;
    }
    return migrated;
  } catch {
    return false;
  }
}

export function getPrefersReducedMotion() {
  try {
    return Boolean(
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return false;
  }
}

function readJson(key, fallback) {
  try {
    const raw = safeGetItem(key);
    if (raw === null) {
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    safeSetItem(key, JSON.stringify(value));
  } catch {
    // Ignore serialization or storage errors
  }
}

function readInt(key, fallback = 0) {
  try {
    const raw = safeGetItem(key);
    if (raw === null) {
      return fallback;
    }
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeRaw(key, value) {
  try {
    safeSetItem(key, String(value));
  } catch {
    // Ignore storage errors
  }
}

export function getDayIndexNow() {
  return Math.floor(Date.now() / 86400000);
}

export function loadMutedSetting() {
  migrateLegacySaves();
  try {
    return safeGetItem(KEYS.muted) === '1';
  } catch {
    return false;
  }
}

export function saveMutedSetting(muted) {
  writeRaw(KEYS.muted, muted ? '1' : '0');
}

export function loadSaveData() {
  migrateLegacySaves();
  const prefersReduced = getPrefersReducedMotion();
  const endings = readJson(KEYS.endings, []);
  const milestones = readJson(KEYS.milestones, []);
  const progress = readJson(KEYS.progress, {roomIndex: 0, ngPlus: false});
  const totalBounces = Math.max(0, readInt(KEYS.totalBounces, 0));
  const lifetimeBounces = Math.max(
    totalBounces,
    readInt(KEYS.lifetimeBounces, 0)
  );
  const runSeed = Math.max(0, readInt(KEYS.runSeed, 0));
  const parMarks = readJson(KEYS.parMarks, {});
  const seenCutscenes = readJson(KEYS.seenCutscenes, []);
  const storyFlags = readJson(KEYS.storyFlags, {
    prologuePlayed: false,
    firstDeathHintSeen: false,
    roomBreakHintSeen: false,
    operatorSilent: false,
  });
  const rawSettings = readJson(KEYS.settings, null);
  const settings = rawSettings && typeof rawSettings === 'object' ? rawSettings : {};
  const reduceEffects =
    typeof settings.reduceEffects === 'boolean'
      ? settings.reduceEffects
      : prefersReduced;
  const shakeLevel =
    settings.shakeLevel === 'full' ||
    settings.shakeLevel === 'low' ||
    settings.shakeLevel === 'off'
      ? settings.shakeLevel
      : reduceEffects
        ? 'off'
        : 'full';
  const flashReduced =
    typeof settings.flashReduced === 'boolean'
      ? settings.flashReduced
      : reduceEffects;
  const sendMeta = readJson(KEYS.sendMeta, {
    sent: false,
    sentDay: null,
  });
  const runStats = readJson(KEYS.runStats, {
    deleteQueuePct: 0,
    room3Deaths: 0,
    clearedRoomIds: [],
    deathMotif: [],
  });
  const leaveMeta = readJson(KEYS.leaveMeta, {
    closedQueuePct: 0,
    pausedNoticeShown: false,
  });
  const rawEndingState = readJson(KEYS.endingState, null);
  const endingStateObj =
    rawEndingState && typeof rawEndingState === 'object' ? rawEndingState : {};
  const validLastEnding =
    endingStateObj.lastEnding === 'let_go' ||
    endingStateObj.lastEnding === 'keep_bouncing' ||
    endingStateObj.lastEnding === 'send'
      ? endingStateObj.lastEnding
      : sendMeta?.sent
        ? 'send'
        : null;

  return {
    totalBounces,
    lifetimeBounces,
    runSeed,
    milestones: Array.isArray(milestones)
      ? milestones.filter((n) => Number.isFinite(n))
      : [],
    progress: {
      roomIndex:
        progress && typeof progress.roomIndex === 'number'
          ? Math.max(0, progress.roomIndex)
          : 0,
      ngPlus: Boolean(progress && progress.ngPlus),
    },
    endings: Array.isArray(endings) ? endings : [],
    muted: loadMutedSetting(),
    parMarks:
      parMarks && typeof parMarks === 'object' && !Array.isArray(parMarks)
        ? parMarks
        : {},
    seenCutscenes: Array.isArray(seenCutscenes) ? seenCutscenes : [],
    storyFlags: {
      prologuePlayed: Boolean(storyFlags?.prologuePlayed),
      firstDeathHintSeen: Boolean(storyFlags?.firstDeathHintSeen),
      roomBreakHintSeen: Boolean(storyFlags?.roomBreakHintSeen),
      operatorSilent: Boolean(storyFlags?.operatorSilent),
    },
    settings: {
      reduceEffects,
      shakeLevel,
      flashReduced,
      photosensitivitySeen: Boolean(settings.photosensitivitySeen),
      fastRespawn: Boolean(settings.fastRespawn),
      crtEnabled: settings.crtEnabled !== false,
      touchControls:
        settings.touchControls === 'on' || settings.touchControls === 'off'
          ? settings.touchControls
          : 'auto',
      editableCards:
        settings.editableCards && typeof settings.editableCards === 'object'
          ? settings.editableCards
          : {},
    },
    sendMeta: {
      sent: Boolean(sendMeta?.sent),
      sentDay: Number.isFinite(sendMeta?.sentDay) ? sendMeta.sentDay : null,
    },
    runStats: {
      deleteQueuePct: Math.max(
        0,
        Math.min(100, Number(runStats?.deleteQueuePct) || 0)
      ),
      room3Deaths: Math.max(0, Number(runStats?.room3Deaths) || 0),
      clearedRoomIds: Array.isArray(runStats?.clearedRoomIds)
        ? runStats.clearedRoomIds
        : [],
      deathMotif: Array.isArray(runStats?.deathMotif)
        ? runStats.deathMotif
            .filter((n) => Number.isInteger(n) && n >= 0)
            .slice(0, 24)
        : [],
    },
    leaveMeta: {
      closedQueuePct: Math.max(0, Number(leaveMeta?.closedQueuePct) || 0),
      pausedNoticeShown: Boolean(leaveMeta?.pausedNoticeShown),
    },
    endingState: {
      lastEnding: validLastEnding,
      deletedFiles: Boolean(endingStateObj.deletedFiles),
      keepRunningStartedAt: Number.isFinite(endingStateObj.keepRunningStartedAt)
        ? endingStateObj.keepRunningStartedAt
        : null,
      sendReply:
        typeof endingStateObj.sendReply === 'string' ? endingStateObj.sendReply : null,
      sendDeaths: Math.max(0, Number(endingStateObj.sendDeaths) || 0),
    },
  };
}

export function saveTotalBounces(totalBounces) {
  writeRaw(KEYS.totalBounces, Math.max(0, Math.floor(totalBounces)));
}

export function saveLifetimeBounces(lifetimeBounces) {
  writeRaw(KEYS.lifetimeBounces, Math.max(0, Math.floor(lifetimeBounces)));
}

export function saveRunSeed(runSeed) {
  writeRaw(KEYS.runSeed, (Number(runSeed) >>> 0) || 1);
}

export function saveTriggeredMilestones(milestones) {
  writeJson(KEYS.milestones, milestones);
}

export function saveProgress(roomIndex, ngPlus = false) {
  writeJson(KEYS.progress, {
    roomIndex: Math.max(0, Math.floor(roomIndex)),
    ngPlus: Boolean(ngPlus),
  });
}

export function unlockEndingInSave(endingId) {
  const current = loadSaveData().endings;
  if (!current.includes(endingId)) {
    const next = [...current, endingId];
    writeJson(KEYS.endings, next);
    return next;
  }
  return current;
}

export function saveParMark(roomId, deaths, par) {
  if (!Number.isFinite(par) || deaths > par) {
    return false;
  }
  const current = loadSaveData().parMarks;
  const key = String(roomId);
  const prev = current[key];
  if (typeof prev !== 'number' || deaths < prev) {
    current[key] = deaths;
    writeJson(KEYS.parMarks, current);
  }
  return true;
}

export function markCutsceneSeen(cutsceneId) {
  const seen = loadSaveData().seenCutscenes;
  if (!seen.includes(cutsceneId)) {
    const next = [...seen, cutsceneId];
    writeJson(KEYS.seenCutscenes, next);
    return next;
  }
  return seen;
}

export function updateStoryFlags(patch) {
  const current = loadSaveData().storyFlags;
  const next = {...current, ...patch};
  writeJson(KEYS.storyFlags, next);
  return next;
}

export function updateSettings(patch) {
  const current = loadSaveData().settings;
  const next = {...current, ...patch};
  writeJson(KEYS.settings, next);
  return next;
}

export function markSendEndingCompleted() {
  const cur = loadSaveData().sendMeta;
  const next = {
    sent: true,
    sentDay: Number.isFinite(cur.sentDay) ? cur.sentDay : getDayIndexNow(),
  };
  writeJson(KEYS.sendMeta, next);
  return next;
}

export function getDaeSlot2Deaths() {
  const meta = loadSaveData().sendMeta;
  if (!meta.sent) {
    return 23;
  }
  const elapsedDays = Math.max(0, getDayIndexNow() - (meta.sentDay ?? getDayIndexNow()));
  return 24 + 2 * elapsedDays;
}

export function updateRunStats(patch) {
  const cur = loadSaveData().runStats;
  const next = {...cur, ...patch};
  writeJson(KEYS.runStats, next);
  return next;
}

export function updateLeaveMeta(patch) {
  const cur = loadSaveData().leaveMeta;
  const next = {...cur, ...patch};
  writeJson(KEYS.leaveMeta, next);
  return next;
}

export function updateEndingState(patch) {
  const cur = loadSaveData().endingState;
  const next = {...cur, ...patch};
  writeJson(KEYS.endingState, next);
  return next;
}

export function saveDeathMotifToSave(motif) {
  const clean = Array.isArray(motif)
    ? motif.filter((n) => Number.isInteger(n) && n >= 0).slice(0, 24)
    : [];
  updateRunStats({deathMotif: clean});
  return clean;
}

export function loadParkourSave(defaultStagesFactory = null) {
  migrateLegacySaves();
  const raw = readJson(KEYS.parkour, null);
  const fallbackStages =
    typeof defaultStagesFactory === 'function' ? defaultStagesFactory() : [];
  if (!raw || typeof raw !== 'object') {
    return {
      stages: fallbackStages,
      activeStageIndex: 0,
      poolMode: 'mix',
      bestStreak: 0,
      totalClears: 0,
    };
  }
  const stages =
    Array.isArray(raw.stages) && raw.stages.length > 0 ? raw.stages : fallbackStages;
  const maxIdx = Math.max(0, stages.length - 1);
  return {
    stages,
    activeStageIndex: Math.max(
      0,
      Math.min(maxIdx, Number.isFinite(raw.activeStageIndex) ? Math.floor(raw.activeStageIndex) : 0)
    ),
    poolMode:
      raw.poolMode === 'custom' || raw.poolMode === 'procedural' ? raw.poolMode : 'mix',
    bestStreak: Math.max(0, Number.isFinite(raw.bestStreak) ? Math.floor(raw.bestStreak) : 0),
    totalClears: Math.max(0, Number.isFinite(raw.totalClears) ? Math.floor(raw.totalClears) : 0),
  };
}

export function saveParkourData(data) {
  writeJson(KEYS.parkour, {
    stages: Array.isArray(data?.stages) ? data.stages : [],
    activeStageIndex: Math.max(0, Math.floor(data?.activeStageIndex || 0)),
    poolMode:
      data?.poolMode === 'custom' || data?.poolMode === 'procedural'
        ? data.poolMode
        : 'mix',
    bestStreak: Math.max(0, Math.floor(data?.bestStreak || 0)),
    totalClears: Math.max(0, Math.floor(data?.totalClears || 0)),
  });
}

export function resetRunSaveData() {
  try {
    safeRemoveItem(KEYS.totalBounces);
    safeRemoveItem(KEYS.progress);
    safeRemoveItem(KEYS.runSeed);
    safeRemoveItem(KEYS.runStats);
    safeRemoveItem(LEGACY_KEYS.totalBounces);
    safeRemoveItem(LEGACY_KEYS.progress);
    safeRemoveItem(LEGACY_KEYS.runSeed);
    safeRemoveItem(LEGACY_KEYS.runStats);
  } catch {
    // Ignore storage errors
  }
}

export function resetAllSaveData() {
  try {
    safeRemoveItem(KEYS.totalBounces);
    safeRemoveItem(KEYS.lifetimeBounces);
    safeRemoveItem(KEYS.milestones);
    safeRemoveItem(KEYS.progress);
    safeRemoveItem(KEYS.endings);
    safeRemoveItem(KEYS.runSeed);
    safeRemoveItem(KEYS.parMarks);
    safeRemoveItem(KEYS.seenCutscenes);
    safeRemoveItem(KEYS.storyFlags);
    safeRemoveItem(KEYS.sendMeta);
    safeRemoveItem(KEYS.runStats);
    safeRemoveItem(KEYS.leaveMeta);
    safeRemoveItem(KEYS.endingState);
    safeRemoveItem('deadboot.files');
    for (const [field, oldKey] of Object.entries(LEGACY_KEYS)) {
      if (field !== 'settings' && field !== 'muted' && field !== 'parkour') {
        safeRemoveItem(oldKey);
      }
    }
    safeRemoveItem('rebound.files');
  } catch {
    // Ignore storage errors
  }
}
