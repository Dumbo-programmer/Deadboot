import {isSecretClockMinute} from './clockSecret.js';
import {safeGetItem, safeRemoveItem, safeSetItem} from './storage.js';

const FILES_STORAGE_KEY = 'deadboot.files';
const LEGACY_FILES_STORAGE_KEY = 'rebound.files';
const ENDING_STATE_KEY = 'deadboot.endingState';

export const STORY_FILES = [
  {
    id: 'readme',
    name: 'README.txt',
    room: 1,
    timestamp: '2024-10-03 21:08',
    lines: [
      'DEADBOOT build 0.9',
      'arrows move. space jumps. shift dashes.',
      'when you die, what you leave behind stays.',
      'use it.',
      '- W',
    ],
  },
  {
    id: 'todo',
    name: 'todo.md',
    room: 2,
    timestamp: '2024-10-07 23:41',
    lines: [
      '[x] jump',
      '[x] spikes',
      '[ ] make room 3 less mean',
      '[ ] dae quit at room 3 again. fix that',
    ],
  },
  {
    id: 'commit_41',
    name: 'commit_41.log',
    room: 3,
    timestamp: '2024-10-11 00:19',
    lines: [
      'fix: dying no longer resets the room',
      'it leaves a block where you died',
      '(he kept getting stuck)',
    ],
  },
  {
    id: 'chat_log',
    name: 'chat_log.txt',
    room: 4,
    timestamp: '2024-10-18 22:04',
    lines: [
      'dae: room 4 is unfair',
      "me: it's the same as last night",
      'dae: then last night was unfair',
      'me: fair',
      'dae: one more',
    ],
  },
  {
    id: 'playtest_notes',
    name: 'playtest_notes.txt',
    room: 5,
    timestamp: '2024-10-22 23:54',
    lines: [
      'dae run 14',
      'room 3: 61 deaths',
      'did not quit',
      'cleared 11:52pm, said "one more"',
    ],
  },
  {
    id: 'server_notice',
    name: 'server_notice.eml',
    room: 6,
    timestamp: '2026-11-18 09:00',
    lines: [
      'Your hosting plan ends today, 23:59 UTC.',
      'All project data will be deleted.',
    ],
  },
  {
    id: 'respawn',
    name: 'respawn.js',
    room: 7,
    timestamp: '2024-10-11 00:12',
    lines: [
      'function respawn(player) {',
      '  player.x = spawn.x',
      '  player.y = spawn.y',
      "  // he'll be fine",
      '  mutateRoom()',
      '}',
    ],
  },
  {
    id: 'dae_last_session',
    name: 'dae_last_session.log',
    room: 8,
    timestamp: '2024-11-02 02:14',
    lines: ['room 9', 'deaths: 23', '02:14', 'session ended by user'],
  },
  {
    id: 'unsent',
    name: 'unsent.txt',
    room: 9,
    timestamp: '2024-11-02 02:47',
    lines: ['hey', 'the game is still up', 'same link', "i didn't mean quit"],
  },
];

export const SECRET_CLOCK_FILE = {
  id: 'wren_0214',
  name: 'wren_0214.tmp',
  timestamp: '02:14 NOW',
  ephemeral: true,
  locked: false,
  lines: [
    '02:13 -> 02:14',
    'still checking the logs',
    'if you see this cursor',
    'you stayed up too late too',
    '- W',
  ],
};

export const LOCKED_SAVE_ENTRY = {
  id: 'dae_best_sav',
  name: 'dae_best.sav',
  status: 'IN USE',
  timestamp: '2024-11-02 02:14',
  locked: true,
};

const VALID_FILE_IDS = new Set(STORY_FILES.map((f) => f.id));

function isFilesDeletedState() {
  try {
    const raw = safeGetItem(ENDING_STATE_KEY);
    if (!raw) {
      return false;
    }
    const parsed = JSON.parse(raw);
    return Boolean(parsed && parsed.lastEnding === 'let_go' && parsed.deletedFiles);
  } catch {
    return false;
  }
}

export function getStoryFileById(id) {
  return STORY_FILES.find((f) => f.id === id) || null;
}

export function getStoryFileForRoom(roomId) {
  return STORY_FILES.find((f) => f.room === roomId) || null;
}

export function loadCollectedFileIds() {
  try {
    let raw = safeGetItem(FILES_STORAGE_KEY);
    if (raw === null) {
      const legacyRaw = safeGetItem(LEGACY_FILES_STORAGE_KEY);
      if (legacyRaw !== null) {
        safeSetItem(FILES_STORAGE_KEY, legacyRaw);
        safeRemoveItem(LEGACY_FILES_STORAGE_KEY);
        raw = legacyRaw;
      }
    }
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const seen = new Set();
    const valid = [];
    for (let i = 0; i < parsed.length; i++) {
      const id = parsed[i];
      if (typeof id === 'string' && VALID_FILE_IDS.has(id) && !seen.has(id)) {
        seen.add(id);
        valid.push(id);
      }
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveCollectedFileIds(ids) {
  try {
    safeSetItem(FILES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore serialization or storage errors
  }
}

export function hasCollectedFile(id) {
  return loadCollectedFileIds().includes(id);
}

export function collectFileId(id) {
  if (!VALID_FILE_IDS.has(id)) {
    return loadCollectedFileIds();
  }
  const current = loadCollectedFileIds();
  if (!current.includes(id)) {
    const next = [...current, id];
    saveCollectedFileIds(next);
    return next;
  }
  return current;
}

export function getCollectedCount() {
  return loadCollectedFileIds().length;
}

export function clearCollectedFiles() {
  try {
    safeRemoveItem(FILES_STORAGE_KEY);
    safeRemoveItem(LEGACY_FILES_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getFileManagerEntries(options = {}) {
  const showClockSecret = !options.excludeClockSecret && isSecretClockMinute();
  if (isFilesDeletedState()) {
    return showClockSecret ? [{...SECRET_CLOCK_FILE}] : [];
  }
  const collected = new Set(loadCollectedFileIds());
  const list = [];
  for (let i = 0; i < STORY_FILES.length; i++) {
    const f = STORY_FILES[i];
    if (collected.has(f.id)) {
      list.push({...f, locked: false});
    }
  }
  if (showClockSecret) {
    list.push({...SECRET_CLOCK_FILE});
  }
  list.push({...LOCKED_SAVE_ENTRY});
  return list;
}
