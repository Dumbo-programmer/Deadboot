import {GRID_COLS, GRID_ROWS, loadRoom} from './world.js';

export const BUILDER_TOOLS = [
  {id: 'solid', ch: '#', label: 'WALL', hint: 'Solid block'},
  {id: 'break', ch: 'W', label: 'BREAK', hint: 'Cracked block'},
  {id: 'erase', ch: '.', label: 'ERASE', hint: 'Clear tile'},
  {id: 'spike', ch: '^', label: 'SPIKE', hint: 'Floor spikes'},
  {id: 'pad_up', ch: 'B', label: 'PAD ^', hint: 'Jump booster'},
  {id: 'pad_dn', ch: 'v', label: 'PAD v', hint: 'Drop booster'},
  {id: 'flicker', ch: 'F', label: 'FLICK', hint: 'Beat platform'},
  {id: 'sweeper', ch: 'S', label: 'SWEEP', hint: 'Moving laser'},
  {id: 'spawn', ch: 'P', label: 'SPAWN', hint: 'Player start'},
  {id: 'exit', ch: 'E', label: 'EXIT', hint: 'Stage goal'},
];

export const PARKOUR_MODS = [
  {id: 'none', label: 'NORMAL', short: 'MOD: NORM', traits: []},
  {id: 'half_gravity', label: 'LOW GRAV', short: 'MOD: LOW-G', traits: ['half_gravity']},
  {
    id: 'half_jump_double_dash',
    label: '2X DASH',
    short: 'MOD: 2X-D',
    traits: ['half_jump_double_dash'],
  },
  {id: 'dash_free', label: 'FREE DASH', short: 'MOD: FREE-D', traits: ['dash_free']},
  {id: 'ice_friction', label: 'ICE FLOOR', short: 'MOD: ICE', traits: ['ice_friction']},
  {id: 'gravity_flip', label: 'GRAV FLIP', short: 'MOD: FLIP', traits: ['gravity_flip']},
];

export const CHASER_MODES = [
  {id: 'off', label: 'OFF', short: 'CHS: OFF', config: null},
  {id: 'slow', label: 'SLOW', short: 'CHS: SLOW', config: {startX: -12, speed: 24}},
  {id: 'fast', label: 'FAST', short: 'CHS: FAST', config: {startX: -10, speed: 36}},
];

export const ENDLESS_POOLS = [
  {id: 'mix', label: 'MIX', short: 'POOL: MIX'},
  {id: 'custom', label: 'CUSTOM', short: 'POOL: CUST'},
  {id: 'procedural', label: 'ENDLESS', short: 'POOL: PROC'},
];

const VALID_TILES = new Set(['#', 'W', '.', '^', 'B', 'v', 'F', 'S', 'P', 'E']);

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getModMeta(modId) {
  return PARKOUR_MODS.find((m) => m.id === modId) || PARKOUR_MODS[0];
}

export function getChaserMeta(chaserId) {
  return CHASER_MODES.find((c) => c.id === chaserId) || CHASER_MODES[0];
}

export function getPoolMeta(poolId) {
  return ENDLESS_POOLS.find((p) => p.id === poolId) || ENDLESS_POOLS[0];
}

export function createBlankGrid() {
  const rows = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    let row = '';
    for (let c = 0; c < GRID_COLS; c++) {
      if (r === 0 || r === GRID_ROWS - 1 || c === 0 || c === GRID_COLS - 1) {
        row += '#';
      } else if (r === 10 && c === 2) {
        row += 'P';
      } else if (r === 10 && c === 17) {
        row += 'E';
      } else {
        row += '.';
      }
    }
    rows.push(row);
  }
  return rows;
}

export function normalizeParkourGrid(rawGrid) {
  const fallback = createBlankGrid();
  const matrix = [];
  let spawnPos = null;
  let exitPos = null;

  for (let r = 0; r < GRID_ROWS; r++) {
    const srcLine = Array.isArray(rawGrid) && typeof rawGrid[r] === 'string' ? rawGrid[r] : fallback[r];
    const row = [];
    for (let c = 0; c < GRID_COLS; c++) {
      if (r === 0 || r === GRID_ROWS - 1 || c === 0 || c === GRID_COLS - 1) {
        row.push('#');
        continue;
      }
      let ch = srcLine[c] || '.';
      if (!VALID_TILES.has(ch)) {
        ch = '.';
      }
      if (ch === 'P') {
        if (!spawnPos) {
          spawnPos = {c, r};
        } else {
          ch = '.';
        }
      } else if (ch === 'E') {
        if (!exitPos) {
          exitPos = {c, r};
        } else {
          ch = '.';
        }
      }
      row.push(ch);
    }
    matrix.push(row);
  }

  if (!spawnPos) {
    const sc = matrix[10][2] === 'E' ? 1 : 2;
    matrix[10][sc] = 'P';
  }
  if (!exitPos) {
    const ec = matrix[10][17] === 'P' ? 18 : 17;
    matrix[10][ec] = 'E';
  }

  return matrix.map((row) => row.join(''));
}

export function createDefaultCustomStages() {
  return [
    {
      id: 'custom_1',
      name: 'NEON HOP',
      grid: normalizeParkourGrid([
        '####################',
        '#..................#',
        '#..................#',
        '#...............E..#',
        '#.............####.#',
        '#..........FF......#',
        '#......###.........#',
        '#..................#',
        '#....#.............#',
        '#...##..B..........#',
        '#.P.#.^^^^^..^^^^..#',
        '####################',
      ]),
      mod: 'none',
      chaser: 'off',
      ghostMode: 'solid',
      tested: true,
      updatedAt: 0,
    },
    {
      id: 'custom_2',
      name: 'LASER VAULT',
      grid: normalizeParkourGrid([
        '####################',
        '#..................#',
        '#........S.........#',
        '#............###.E.#',
        '#.......###......#.#',
        '#...B..............#',
        '#..##..............#',
        '#..........FF......#',
        '#..................#',
        '#..................#',
        '#.P..^^^^^....^^^^.#',
        '####################',
      ]),
      mod: 'half_jump_double_dash',
      chaser: 'off',
      ghostMode: 'solid',
      tested: true,
      updatedAt: 0,
    },
  ];
}

export function normalizeStageRecord(stage, index = 0) {
  const safeMod = getModMeta(stage?.mod).id;
  const safeChaser = getChaserMeta(stage?.chaser).id;
  const nameRaw = typeof stage?.name === 'string' ? stage.name.trim() : '';
  const name = (nameRaw || `STAGE ${String(index + 1).padStart(2, '0')}`)
    .toUpperCase()
    .slice(0, 16);
  return {
    id:
      typeof stage?.id === 'string' && stage.id.length > 0
        ? stage.id
        : `custom_${index + 1}_${Date.now()}`,
    name,
    grid: normalizeParkourGrid(stage?.grid),
    mod: safeMod,
    chaser: safeChaser,
    ghostMode: stage?.ghostMode === 'off' ? 'off' : 'solid',
    tested: Boolean(stage?.tested),
    updatedAt: Number.isFinite(stage?.updatedAt) ? stage.updatedAt : 0,
  };
}

export function createBlankStage(index = 0) {
  return normalizeStageRecord(
    {
      id: `custom_${Date.now()}_${index + 1}`,
      name: `CUSTOM ${String(index + 1).padStart(2, '0')}`,
      grid: createBlankGrid(),
      mod: 'none',
      chaser: 'off',
      ghostMode: 'solid',
      tested: false,
      updatedAt: Date.now(),
    },
    index
  );
}

export function paintGridTile(grid, col, row, ch) {
  if (col < 1 || col >= GRID_COLS - 1 || row < 1 || row >= GRID_ROWS - 1) {
    return {grid: normalizeParkourGrid(grid), changed: false};
  }
  if (!VALID_TILES.has(ch)) {
    return {grid: normalizeParkourGrid(grid), changed: false};
  }
  const normalized = normalizeParkourGrid(grid);
  const matrix = normalized.map((line) => line.split(''));
  const existing = matrix[row][col];

  if (existing === ch) {
    return {grid: normalized, changed: false};
  }

  // Keep unique Spawn (P) and Exit (E) intact when painting other tiles
  if (ch !== 'P' && ch !== 'E' && (existing === 'P' || existing === 'E')) {
    return {grid: normalized, changed: false};
  }

  if (ch === 'P' || ch === 'E') {
    const other = ch === 'P' ? 'E' : 'P';
    if (existing === other) {
      return {grid: normalized, changed: false};
    }
    for (let r = 1; r < GRID_ROWS - 1; r++) {
      for (let c = 1; c < GRID_COLS - 1; c++) {
        if (matrix[r][c] === ch) {
          matrix[r][c] = '.';
        }
      }
    }
    matrix[row][col] = ch;
    return {grid: matrix.map((r) => r.join('')), changed: true};
  }

  matrix[row][col] = ch;
  return {grid: matrix.map((r) => r.join('')), changed: true};
}

export function getStageTile(grid, col, row) {
  if (
    !Array.isArray(grid) ||
    row < 0 ||
    row >= GRID_ROWS ||
    col < 0 ||
    col >= GRID_COLS
  ) {
    return '#';
  }
  return grid[row]?.[col] || '.';
}

export function validateParkourGrid(rawGrid) {
  const grid = normalizeParkourGrid(rawGrid);
  let spawn = null;
  let exit = null;
  for (let r = 1; r < GRID_ROWS - 1; r++) {
    for (let c = 1; c < GRID_COLS - 1; c++) {
      const ch = grid[r][c];
      if (ch === 'P') spawn = {c, r};
      if (ch === 'E') exit = {c, r};
    }
  }
  if (!spawn || !exit) {
    return {valid: false, reason: 'MISSING SPAWN OR EXIT'};
  }

  // BFS reachability through non-solid/non-spike tiles with generous jump/dash envelope
  const solid = (ch) => ch === '#';
  const lethal = (ch) => ch === '^';
  const visited = new Set();
  const queue = [{c: spawn.c, r: spawn.r}];
  visited.add(`${spawn.c},${spawn.r}`);

  const canStandOrPass = (c, r) => {
    if (c < 1 || c >= GRID_COLS - 1 || r < 1 || r >= GRID_ROWS - 1) return false;
    const ch = grid[r][c];
    return !solid(ch) && !lethal(ch);
  };

  while (queue.length > 0) {
    const cur = queue.shift();
    if (cur.c === exit.c && cur.r === exit.r) {
      return {valid: true, spawn, exit};
    }

    // Standard neighbor steps + jump/dash arcs up to 4 horizontal and 3 vertical
    const hasPad =
      grid[cur.r][cur.c] === 'B' ||
      (cur.r + 1 < GRID_ROWS && grid[cur.r + 1][cur.c] === 'B');
    const maxUp = hasPad ? 6 : 3;
    const maxHoriz = 4;

    for (let dc = -maxHoriz; dc <= maxHoriz; dc++) {
      for (let dr = -maxUp; dr <= 4; dr++) {
        if (dc === 0 && dr === 0) continue;
        // Require tighter horizontal span on big climbs unless pad-assisted
        if (dr <= -2 && Math.abs(dc) > 3 && !hasPad) continue;
        if (Math.abs(dc) > 2 && Math.abs(dr) > 3 && !hasPad) continue;
        const nc = cur.c + dc;
        const nr = cur.r + dr;
        if (!canStandOrPass(nc, nr)) continue;

        // Ensure no solid barrier column spans the vertical envelope between cur and target
        const minC = Math.min(cur.c, nc);
        const maxC = Math.max(cur.c, nc);
        const minR = Math.min(cur.r, nr);
        const maxR = Math.max(cur.r, nr);
        let wallBlocked = false;
        for (let checkC = minC; checkC <= maxC; checkC++) {
          let columnHasGap = false;
          for (let checkR = minR; checkR <= maxR; checkR++) {
            if (!solid(grid[checkR]?.[checkC])) {
              columnHasGap = true;
              break;
            }
          }
          if (!columnHasGap) {
            wallBlocked = true;
            break;
          }
        }
        if (wallBlocked) {
          continue;
        }

        const key = `${nc},${nr}`;
        if (!visited.has(key)) {
          visited.add(key);
          queue.push({c: nc, r: nr});
        }
      }
    }
  }

  return {valid: false, reason: 'NO BASIC PATH TO EXIT'};
}

export const PROC_NAMES = [
  'STACK DRIFT',
  'EDGE RUNNER',
  'SECTOR JUMP',
  'PULSE RIDGE',
  'NULL STEP',
  'VECTOR CLIMB',
  'CACHE LEAP',
  'CLOCKWORK',
  'BYTE BRIDGE',
  'LOOP BACK',
];

export function generateEndlessParkourStage(stageNumber = 1, seed = 0x5f3759df) {
  const safeNum = Math.max(1, Math.floor(stageNumber));
  const difficulty = Math.min(1, (safeNum - 1) / 14);

  for (let attempt = 0; attempt < 12; attempt++) {
    const rng = mulberry32(
      (Math.imul(seed >>> 0, 0x9e3779b1) ^
        Math.imul(safeNum + attempt * 31, 0x85ebca6b)) >>>
        0
    );

    const matrix = Array.from({length: GRID_ROWS}, (_, r) =>
      Array.from({length: GRID_COLS}, (_, c) =>
        r === 0 || r === GRID_ROWS - 1 || c === 0 || c === GRID_COLS - 1 ? '#' : '.'
      )
    );

    const setTile = (c, r, ch) => {
      if (c >= 1 && c <= 18 && r >= 1 && r <= 10) {
        matrix[r][c] = ch;
      }
    };

    const startRow = 7 + Math.floor(rng() * 4); // 7..10
    setTile(1, startRow, 'P');
    if (startRow < 10) {
      setTile(1, startRow + 1, '#');
      setTile(2, startRow + 1, '#');
    }

    // Floor spike hazard bed beneath gaps (encourages clean parkour!)
    const spikeFloor = rng() < 0.55 + difficulty * 0.35;
    if (spikeFloor) {
      for (let c = 3; c <= 16; c++) {
        if (rng() < 0.72) {
          setTile(c, 10, '^');
        }
      }
    }

    let curCol = 2;
    let curRow = startRow;
    let placedPad = false;
    let placedFlicker = false;

    while (curCol < 15) {
      const gap = 1 + Math.floor(rng() * (difficulty > 0.35 ? 3 : 2)); // 1..3
      const nextCol = Math.min(16, curCol + gap);
      let nextRow = curRow;

      const roll = rng();
      if (roll < 0.28 && curRow >= 5) {
        // Place a jump pad climb on current platform before jumping up
        if (curRow < 10 && curCol >= 3) {
          setTile(curCol, curRow, 'B');
          placedPad = true;
          nextRow = Math.max(3, curRow - (2 + Math.floor(rng() * 3)));
        } else {
          nextRow = Math.max(3, curRow - 1);
        }
      } else if (roll < 0.6) {
        // Gentle climb (-1..-2)
        nextRow = Math.max(3, curRow - (1 + (rng() < 0.45 ? 1 : 0)));
      } else {
        // Drop or level step (0..+2)
        nextRow = Math.min(9, curRow + Math.floor(rng() * 3));
      }

      const platLen = nextCol >= 15 ? 2 : 2 + Math.floor(rng() * 2); // 2..3
      const useFlicker =
        !placedFlicker &&
        safeNum >= 2 &&
        platLen === 2 &&
        rng() < 0.32 + difficulty * 0.25;
      const useBreakable = !useFlicker && safeNum >= 3 && rng() < 0.22;

      for (let i = 0; i < platLen && nextCol + i <= 16; i++) {
        const pc = nextCol + i;
        if (useFlicker) {
          setTile(pc, nextRow, 'F');
          placedFlicker = true;
        } else {
          setTile(pc, nextRow + 1, useBreakable ? 'W' : '#');
          // Keep headroom clear above platform
          setTile(pc, nextRow, '.');
          setTile(pc, nextRow - 1, '.');
        }
      }

      // Optional mid-platform spike on longer safe ledges
      if (!useFlicker && platLen >= 3 && nextCol + 1 <= 15 && rng() < 0.28 + difficulty * 0.25) {
        setTile(nextCol + 1, nextRow, '^');
      }

      curCol = Math.min(16, nextCol + platLen - 1);
      curRow = nextRow;
    }

    // Build Exit platform at col 17..18 reachable from (curCol, curRow)
    const exitRow = Math.max(3, Math.min(9, curRow + (rng() < 0.5 ? -1 : 1)));
    setTile(17, exitRow, '.');
    setTile(18, exitRow, 'E');
    setTile(17, exitRow - 1, '.');
    setTile(18, exitRow - 1, '.');
    if (exitRow < 10) {
      setTile(17, exitRow + 1, '#');
      setTile(18, exitRow + 1, '#');
    }

    // Ensure spawn spot is clean
    setTile(1, startRow, 'P');
    setTile(1, startRow - 1, '.');
    setTile(2, startRow - 1, '.');

    // Add Sweeper laser on mid+ stages in open air space
    if (safeNum >= 3 && rng() < 0.4 + difficulty * 0.4) {
      const sc = 7 + Math.floor(rng() * 6);
      const sr = 3 + Math.floor(rng() * 4);
      if (
        matrix[sr][sc] === '.' &&
        matrix[sr - 1][sc] === '.' &&
        matrix[sr + 1][sc] === '.'
      ) {
        setTile(sc, sr, 'S');
      }
    }

    const grid = normalizeParkourGrid(matrix.map((r) => r.join('')));
    const check = validateParkourGrid(grid);
    if (check.valid) {
      let mod = 'none';
      if (safeNum >= 4) {
        const modPool = ['none', 'none', 'half_gravity', 'dash_free', 'half_jump_double_dash'];
        if (safeNum >= 7) {
          modPool.push('ice_friction');
        }
        mod = modPool[Math.floor(rng() * modPool.length)];
      }
      const chaser =
        safeNum >= 6 && rng() < 0.25 + difficulty * 0.2
          ? safeNum >= 11
            ? 'fast'
            : 'slow'
          : 'off';

      const baseName = PROC_NAMES[(safeNum - 1 + Math.floor(rng() * 3)) % PROC_NAMES.length];
      return normalizeStageRecord(
        {
          id: `proc_${safeNum}`,
          name: `${baseName} ${String(safeNum).padStart(2, '0')}`.slice(0, 16),
          grid,
          mod,
          chaser,
          ghostMode: 'solid',
          tested: true,
        },
        safeNum - 1
      );
    }
  }

  // Deterministic guaranteed-valid fallback parkour course
  return normalizeStageRecord(
    {
      id: `proc_${safeNum}`,
      name: `ENDLESS ${String(safeNum).padStart(2, '0')}`,
      grid: [
        '####################',
        '#..................#',
        '#..................#',
        '#..................#',
        '#...............E..#',
        '#.............####.#',
        '#........###.......#',
        '#..................#',
        '#....##............#',
        '#........B.........#',
        '#.P..^^^^^...^^^^^.#',
        '####################',
      ],
      mod: 'none',
      chaser: 'off',
      ghostMode: 'solid',
      tested: true,
    },
    safeNum - 1
  );
}

export function toPlayableParkourRoom(stage, {stageNumber = 1, mode = 'endless'} = {}) {
  const normalized = normalizeStageRecord(stage, stageNumber - 1);
  const modMeta = getModMeta(normalized.mod);
  const chaserMeta = getChaserMeta(normalized.chaser);
  const roomData = {
    id: 1000 + stageNumber,
    name: normalized.name,
    grid: normalized.grid,
    ghostMode: normalized.ghostMode === 'off' ? 'off' : 'solid',
    ghostMax: 3,
    breakAfter: 999,
    disableBreak: true,
    fixedTraits: [...modMeta.traits],
    isParkour: true,
    parkourMode: mode,
    parkourStageId: normalized.id,
    musicIntensity: Math.min(1, 0.45 + (stageNumber - 1) * 0.05),
  };
  if (chaserMeta.config) {
    roomData.chaser = {...chaserMeta.config};
  }
  return roomData;
}

export function previewParkourWorld(stage) {
  return loadRoom(toPlayableParkourRoom(stage, {stageNumber: 1, mode: 'preview'}), false);
}
