import {loadSaveData, saveTriggeredMilestones} from '../save.js';

const triggeredMilestones = new Set();

export const DIALOGUE = {
  roomEnter: {
    2: {
      speaker: 'OPERATOR',
      text: 'the bar is a scanline. took all night.',
    },
    3: {
      speaker: 'OPERATOR',
      text: 'Left is right in here. Read the patch.',
    },
    4: {
      speaker: 'OPERATOR',
      text: 'Power saving. I never turned it off.',
    },
    5: {
      speaker: 'OPERATOR',
      text: 'dae kept bouncing on these pads for five minutes.',
    },
    6: [
      {
        speaker: 'SYSTEM',
        text: 'SECTOR 6 CORRUPT. TILES ON BEAT.',
      },
      {
        speaker: 'OPERATOR',
        text: 'Ghosts ignore the beat. Use that.',
      },
    ],
    8: {
      speaker: 'OPERATOR',
      text: "Top half is normal. Bottom isn't. Don't ask.",
    },
    9: [
      {
        speaker: 'SYSTEM',
        text: 'DELETING /DEADBOOT. 71%.',
      },
      {
        speaker: 'OPERATOR',
        text: 'Run.',
      },
    ],
  },
  roomDeath: {
    1: {
      1: [
        {
          speaker: 'SYSTEM',
          text: 'RESPAWN() CALLED. COUNT: 1.',
        },
        {
          speaker: 'OPERATOR',
          text: 'What you leave behind stays. Use it.',
        },
      ],
      3: {
        speaker: 'SYSTEM',
        text: 'ROOM RECOMPILED.',
      },
    },
    2: {
      2: {
        speaker: 'OPERATOR',
        text: "Gravity changed. That's a feature.",
      },
      3: {
        speaker: 'SYSTEM',
        text: 'ROOM RECOMPILED.',
      },
    },
    3: {
      3: [
        {
          speaker: 'SYSTEM',
          text: 'ROOM RECOMPILED.',
        },
        {
          speaker: 'OPERATOR',
          text: 'He always cleared it right after this.',
        },
      ],
    },
  },
  milestones: {
    10: {
      speaker: 'SYSTEM',
      text: 'RESPAWN() COUNT: 10.',
    },
    25: {
      speaker: 'OPERATOR',
      text: 'Twenty-five. The function is holding up.',
    },
    50: [
      {
        speaker: 'SYSTEM',
        text: 'RESPAWN() COUNT: 50.',
      },
      {
        speaker: 'OPERATOR',
        text: 'I wrote it to handle more than this.',
        blocking: true,
      },
    ],
    100: {
      speaker: 'OPERATOR',
      text: 'A hundred. I only tested it to fifty.',
      blocking: true,
    },
  },
  roomClear: {
    1: {
      speaker: 'OPERATOR',
      text: 'Okay. Next room.',
    },
    2: {
      speaker: 'OPERATOR',
      text: "Someone's been here before you.",
    },
    3: {
      speaker: 'OPERATOR',
      text: 'Forget I said "he."',
    },
    4: {
      speaker: 'OPERATOR',
      text: "Dae said that room was unfair. It wasn't.",
    },
    5: {
      speaker: 'OPERATOR',
      text: "He'd have found a shortcut here.",
    },
    6: {
      speaker: 'SYSTEM',
      text: 'DELETE QUEUE: 60%.',
    },
    8: {
      speaker: 'OPERATOR',
      text: 'He was getting good at this room.',
    },
  },
};

export function formatDialogueTokens(text, vars = {}) {
  return String(text)
    .replaceAll('{deaths}', String(vars.deaths ?? 0))
    .replaceAll('{room}', String(vars.room ?? ''))
    .replaceAll('{totalBounces}', String(vars.totalBounces ?? 0))
    .replaceAll(
      '{lifetimeBounces}',
      String(vars.lifetimeBounces ?? vars.totalBounces ?? 0)
    );
}

function isOperatorSilent() {
  try {
    return Boolean(loadSaveData().storyFlags?.operatorSilent);
  } catch {
    return false;
  }
}

export function normalizeDialogueEntries(entry, vars = {}) {
  if (!entry) {
    return [];
  }
  const silent = isOperatorSilent();
  const list = Array.isArray(entry) ? entry : [entry];
  return list
    .filter(Boolean)
    .map((item) => ({
      speaker: item.speaker === 'OPERATOR' ? 'OPERATOR' : 'SYSTEM',
      text: formatDialogueTokens(item.text, vars),
      blocking: Boolean(item.blocking),
    }))
    .filter((item) => !(silent && item.speaker === 'OPERATOR'));
}

function normalizeEntries(entry, vars) {
  return normalizeDialogueEntries(entry, vars);
}

const MILESTONE_THRESHOLDS = Object.keys(DIALOGUE.milestones)
  .map(Number)
  .sort((a, b) => a - b);

export function hydrateDialogueFromSave() {
  triggeredMilestones.clear();
  const saved = loadSaveData();
  for (let i = 0; i < saved.milestones.length; i++) {
    triggeredMilestones.add(saved.milestones[i]);
  }
}

export function getRoomEnterDialogue(roomId, vars, roomData = null) {
  if (roomData && typeof roomData.onEnter === 'function') {
    const custom = normalizeEntries(roomData.onEnter(vars), vars);
    if (custom.length > 0) {
      return custom;
    }
  }
  const entry = DIALOGUE.roomEnter[roomId];
  return normalizeEntries(entry, vars);
}

export function getDeathDialogue(roomId, n, vars, roomData = null) {
  if (roomData && typeof roomData.onDeath === 'function') {
    const custom = normalizeEntries(roomData.onDeath({...vars, deaths: n}), vars);
    if (custom.length > 0) {
      return custom;
    }
  }
  const byRoom = DIALOGUE.roomDeath[roomId];
  if (byRoom && byRoom[n]) {
    return normalizeEntries(byRoom[n], vars);
  }
  return [];
}

export function getMilestoneDialogue(totalBounces, vars) {
  let highestThreshold = null;
  let changed = false;

  for (let i = 0; i < MILESTONE_THRESHOLDS.length; i++) {
    const threshold = MILESTONE_THRESHOLDS[i];
    if (totalBounces >= threshold && !triggeredMilestones.has(threshold)) {
      triggeredMilestones.add(threshold);
      changed = true;
      highestThreshold = threshold;
    }
  }

  if (changed) {
    saveTriggeredMilestones([...triggeredMilestones]);
  }
  if (highestThreshold === null) {
    return [];
  }
  return normalizeEntries(DIALOGUE.milestones[highestThreshold], vars);
}

export function getRoomEnterDelayedDialogue(
  roomId,
  elapsed,
  vars,
  roomData = null
) {
  if (roomData && typeof roomData.onEnterDelayed === 'function') {
    const custom = normalizeEntries(
      roomData.onEnterDelayed(elapsed, vars),
      vars
    );
    if (custom.length > 0) {
      return custom;
    }
  }
  return [];
}

export function getRoomClearDialogue(roomId, vars, roomData = null) {
  if (roomData && typeof roomData.onClear === 'function') {
    const custom = normalizeEntries(roomData.onClear(vars), vars);
    if (custom.length > 0) {
      return custom;
    }
  }
  const entry = DIALOGUE.roomClear[roomId];
  return normalizeEntries(entry, vars);
}

export function resetDialogueState() {
  triggeredMilestones.clear();
  saveTriggeredMilestones([]);
}
