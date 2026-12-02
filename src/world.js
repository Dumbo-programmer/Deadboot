import {getActiveState, isExitUnlocked} from './bounce.js';
import {
  getStoryFileById,
  getStoryFileForRoom,
  hasCollectedFile,
} from './files.js';
import {
  DEFAULT_MAX_GHOSTS,
  drawDeathGhosts,
  isSpikeMaskedByGhost,
  overlapsAnyGhost,
} from './ghosts.js';
import {
  ChaserWall,
  Flicker,
  Pad,
  Sweeper,
  resetHazardEntities,
  stepHazards,
} from './hazards.js';

export const TILE_SIZE = 16;
export const GRID_COLS = 20;
export const GRID_ROWS = 12;
export const GRID_OFFSET_Y = -6; // Symmetrical 10px top/bottom frame on 320x180

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export const ROOM_FEATURE_TILES = {
  S: ['sweeper', 'moving_hazard'],
  B: ['pad'],
  W: ['breakable_wall'],
  F: ['flicker'],
  C: ['chaser', 'moving_hazard'],
};

export function computeRoomFeatures(roomData, useVariantB = false) {
  const features = new Set();
  if (!roomData) {
    return features;
  }
  const sourceGrid =
    useVariantB && roomData.variantB ? roomData.variantB : roomData.grid;
  if (Array.isArray(sourceGrid)) {
    for (let row = 0; row < sourceGrid.length; row++) {
      const line = sourceGrid[row] || '';
      for (let col = 0; col < line.length; col++) {
        const mapped = ROOM_FEATURE_TILES[line[col]];
        if (mapped) {
          for (let i = 0; i < mapped.length; i++) {
            features.add(mapped[i]);
          }
        }
      }
    }
  }
  if (roomData.chaser) {
    features.add('chaser');
    features.add('moving_hazard');
  }
  return features;
}

export function loadRoom(roomData, useVariantB = false) {
  const sourceGrid =
    useVariantB && roomData.variantB ? roomData.variantB : roomData.grid;
  const features = computeRoomFeatures(roomData, useVariantB);
  const tiles = [];
  const spikes = [];
  const sweepers = [];
  const flickers = [];
  const pads = [];
  const plates = [];
  const doors = [];
  let filePickup = null;
  let chaser = null;
  let spawn = {x: TILE_SIZE * 2, y: GRID_OFFSET_Y + TILE_SIZE * 9};
  let exit = null;

  const metaPlates = Array.isArray(roomData.plates) ? roomData.plates : [];
  const metaDoors = Array.isArray(roomData.doors) ? roomData.doors : [];
  const metaFile = roomData.file || getStoryFileForRoom(roomData.id);

  for (let row = 0; row < GRID_ROWS; row++) {
    const line = sourceGrid[row] || '';
    const tileRow = [];
    for (let col = 0; col < GRID_COLS; col++) {
      const ch = line[col] || '.';
      const wx = col * TILE_SIZE;
      const wy = GRID_OFFSET_Y + row * TILE_SIZE;

      if (ch === 'P') {
        spawn = {
          x: wx + 4,
          y: wy + (TILE_SIZE - 8),
        };
      } else if (ch === 'E') {
        exit = {
          tx: col,
          ty: row,
          x: wx + 2,
          y: wy + 2,
          w: TILE_SIZE - 4,
          h: TILE_SIZE - 4,
        };
      } else if (ch === '^') {
        spikes.push({
          tx: col,
          ty: row,
          x: wx + 2,
          y: wy + 8,
          w: TILE_SIZE - 4,
          h: 8,
        });
      } else if (ch === 'S') {
        const dir = sweepers.length % 2 === 0 ? 1 : -1;
        sweepers.push(new Sweeper(wx, wy, {dir}));
      } else if (ch === 'F') {
        flickers.push(new Flicker(wx, wy, 0));
      } else if (ch === 'B') {
        pads.push(new Pad(wx, wy));
      } else if (ch === 'v') {
        pads.push(new Pad(wx, wy, {downward: true}));
      } else if (ch === 'C') {
        chaser = new ChaserWall(wx - 16);
      } else if (ch === 'O') {
        const meta = metaPlates.find((p) => p.col === col && p.row === row);
        plates.push({
          id: meta?.id || `plate_${col}_${row}`,
          tx: col,
          ty: row,
          x: wx + 1,
          y: wy + 6,
          w: TILE_SIZE - 2,
          h: 10,
          pressed: false,
          doorIds: Array.isArray(meta?.doorIds) ? [...meta.doorIds] : null,
        });
      } else if (ch === 'D') {
        const meta = metaDoors.find((d) => d.col === col && d.row === row);
        doors.push({
          id: meta?.id || `door_${col}_${row}`,
          tx: col,
          ty: row,
          x: wx,
          y: wy,
          w: TILE_SIZE,
          h: TILE_SIZE,
          open: false,
          rattleTimer: 0,
          plateIds: Array.isArray(meta?.plateIds) ? [...meta.plateIds] : null,
        });
      } else if (ch === 'f') {
        const fileId = metaFile?.id || null;
        const storyFile = fileId ? getStoryFileById(fileId) : null;
        if (storyFile) {
          filePickup = {
            id: storyFile.id,
            tx: col,
            ty: row,
            x: wx + 3,
            y: wy + 2,
            w: 10,
            h: 12,
            collected: hasCollectedFile(storyFile.id),
          };
        }
      }
      tileRow.push(ch === '#' ? 1 : ch === 'W' ? 2 : 0);
    }
    tiles.push(tileRow);
  }

  // Fallback file pickup via room metadata { id, col, row } if 'f' not in ASCII grid
  if (
    !filePickup &&
    roomData.file &&
    typeof roomData.file.col === 'number' &&
    typeof roomData.file.row === 'number'
  ) {
    const storyFile = getStoryFileById(roomData.file.id);
    if (storyFile) {
      filePickup = {
        id: storyFile.id,
        tx: roomData.file.col,
        ty: roomData.file.row,
        x: roomData.file.col * TILE_SIZE + 3,
        y: GRID_OFFSET_Y + roomData.file.row * TILE_SIZE + 2,
        w: 10,
        h: 12,
        collected: hasCollectedFile(storyFile.id),
      };
    }
  }

  if (!chaser && roomData.chaser) {
    chaser = new ChaserWall(roomData.chaser.startX, roomData.chaser.speed);
  }

  const ghostMode = roomData.ghostMode || 'visual';
  const ghostMax =
    Number.isFinite(roomData.ghostMax) && roomData.ghostMax >= 0
      ? Math.floor(roomData.ghostMax)
      : DEFAULT_MAX_GHOSTS;

  const windows = Array.isArray(roomData.windows)
    ? roomData.windows.map((w, idx) => ({
        id: w.id || `win_${idx}`,
        title: w.title || 'WINDOW',
        x: w.x,
        y: w.y,
        w: w.w,
        h: w.h,
        closed: Boolean(w.closed),
        closable: w.closable !== false,
        draggable: w.draggable !== false,
        plateId: w.plateId || null,
        plateOffsetX: w.plateOffsetX ?? 16,
        plateOffsetY: w.plateOffsetY ?? -10,
      }))
    : [];

  for (let i = 0; i < metaPlates.length; i++) {
    const mp = metaPlates[i];
    if (mp.windowId && !plates.some((p) => p.id === mp.id)) {
      const host = windows.find((w) => w.id === mp.windowId);
      if (host) {
        plates.push({
          id: mp.id || `plate_win_${i}`,
          windowId: mp.windowId,
          tx: Math.floor((host.x + (mp.offsetX ?? 16)) / TILE_SIZE),
          ty: Math.floor((host.y - 10 - GRID_OFFSET_Y) / TILE_SIZE),
          x: host.x + (mp.offsetX ?? 16),
          y: host.y - 10,
          w: TILE_SIZE - 2,
          h: 10,
          offsetX: mp.offsetX ?? 16,
          offsetY: mp.offsetY ?? -10,
          pressed: false,
          doorIds: Array.isArray(mp.doorIds) ? [...mp.doorIds] : null,
        });
      }
    }
  }

  const switches = Array.isArray(roomData.switches)
    ? roomData.switches.map((sw, idx) => {
        const col = sw.col ?? 1;
        const row = sw.row ?? 1;
        const wx = col * TILE_SIZE;
        const wy = GRID_OFFSET_Y + row * TILE_SIZE;
        const wall = sw.wall || 'top';
        let x = wx + 3;
        let y = wy + 1;
        let w = 10;
        let h = 6;
        if (wall === 'left') {
          x = wx;
          y = wy + 3;
          w = 6;
          h = 10;
        } else if (wall === 'right') {
          x = wx + TILE_SIZE - 6;
          y = wy + 3;
          w = 6;
          h = 10;
        } else if (wall === 'floor') {
          x = wx + 3;
          y = wy + TILE_SIZE - 6;
          w = 10;
          h = 6;
        }
        return {
          id: sw.id || `sw_${idx}`,
          kind: sw.kind || 'gravity',
          wall,
          tx: col,
          ty: row,
          x,
          y,
          w,
          h,
          cooldown: 0,
          flashTimer: 0,
          activeTimer: 0,
          toggleCount: 0,
        };
      })
    : [];

  const world = {
    id: roomData.id,
    name: roomData.name,
    isVariantB: useVariantB && Boolean(roomData.variantB),
    features,
    ghostMode,
    ghostMax,
    par: Number.isFinite(roomData.par) ? roomData.par : null,
    darkRadius: Number.isFinite(roomData.darkRadius) ? roomData.darkRadius : null,
    dualLayer: Boolean(roomData.dualLayer),
    splitY: Number.isFinite(roomData.splitY) ? roomData.splitY : 84,
    daeGhost: roomData.daeGhost || null,
    daeMarks: Array.isArray(roomData.daeMarks) ? roomData.daeMarks : [],
    terminal: roomData.terminal ? {...roomData.terminal} : null,
    sendDoor: roomData.sendDoor ? {...roomData.sendDoor} : null,
    windows,
    focusedWindowIdx: 0,
    grabbingWindow: false,
    tiles,
    spikes,
    sweepers,
    flickers,
    pads,
    plates,
    doors,
    switches,
    filePickup,
    ghosts: [],
    chaser,
    spawn,
    exit,
    isSolidAtPoint(px, py) {
      const tx = Math.floor(px / TILE_SIZE);
      const ty = Math.floor((py - GRID_OFFSET_Y) / TILE_SIZE);
      return isSolidTile(world, tx, ty);
    },
  };

  return world;
}

export function isSolidTile(world, tx, ty) {
  if (tx < 0 || tx >= GRID_COLS || ty < 0 || ty >= GRID_ROWS) {
    return true;
  }
  const cell = world.tiles[ty][tx];
  if (cell === 1) {
    return true;
  }
  if (cell === 2) {
    return !getActiveState().world.removeBreakableWalls;
  }
  return false;
}

export function overlapsWorldSolid(world, x, y, w, h) {
  const localTop = y - GRID_OFFSET_Y;
  const localBottom = y + h - 0.001 - GRID_OFFSET_Y;
  const left = Math.floor(x / TILE_SIZE);
  const right = Math.floor((x + w - 0.001) / TILE_SIZE);
  const top = Math.floor(localTop / TILE_SIZE);
  const bottom = Math.floor(localBottom / TILE_SIZE);

  for (let ty = top; ty <= bottom; ty++) {
    for (let tx = left; tx <= right; tx++) {
      if (isSolidTile(world, tx, ty)) {
        return true;
      }
    }
  }

  for (let i = 0; i < world.flickers.length; i++) {
    const f = world.flickers[i];
    if (f.isSolid() && rectsOverlap(x, y, w, h, f.x, f.y, f.w, f.h)) {
      return true;
    }
  }

  if (Array.isArray(world.doors)) {
    for (let i = 0; i < world.doors.length; i++) {
      const d = world.doors[i];
      if (!d.open && rectsOverlap(x, y, w, h, d.x, d.y, d.w, d.h)) {
        return true;
      }
    }
  }

  if (Array.isArray(world.windows)) {
    for (let i = 0; i < world.windows.length; i++) {
      const win = world.windows[i];
      if (!win.closed && rectsOverlap(x, y, w, h, win.x, win.y, win.w, win.h)) {
        return true;
      }
    }
  }

  if (overlapsAnyGhost(world, x, y, w, h)) {
    return true;
  }

  return false;
}

export function syncWindowPlatePositions(world) {
  if (!world || !Array.isArray(world.windows) || !Array.isArray(world.plates)) {
    return;
  }
  for (let i = 0; i < world.plates.length; i++) {
    const p = world.plates[i];
    if (!p.windowId) {
      continue;
    }
    const win = world.windows.find((w) => w.id === p.windowId);
    if (!win) {
      continue;
    }
    p.x = win.x + (p.offsetX ?? 16);
    p.y = win.y + (p.offsetY ?? -10);
    p.tx = Math.floor(p.x / TILE_SIZE);
    p.ty = Math.floor((p.y + p.h * 0.5 - GRID_OFFSET_Y) / TILE_SIZE);
  }
}

export function moveDeskWindow(world, index, newX, newY, player = null) {
  if (!world || !Array.isArray(world.windows) || !world.windows[index]) {
    return false;
  }
  const win = world.windows[index];
  if (!win.draggable || win.closed) {
    return false;
  }
  const targetX = Math.max(18, Math.min(302 - win.w, Math.round(newX)));
  const targetY = Math.max(14, Math.min(164 - win.h, Math.round(newY)));
  let nextX = targetX;
  let nextY = targetY;

  if (player) {
    const currentlyOverlaps = rectsOverlap(
      player.x,
      player.y,
      player.w,
      player.h,
      win.x,
      win.y,
      win.w,
      win.h
    );
    const yBandOverlapsAtStart =
      player.y < win.y + win.h && player.y + player.h > win.y;

    if (currentlyOverlaps) {
      if (
        rectsOverlap(
          player.x,
          player.y,
          player.w,
          player.h,
          nextX,
          win.y,
          win.w,
          win.h
        )
      ) {
        nextX = win.x;
      }
    } else if (yBandOverlapsAtStart) {
      if (targetX > win.x && win.x + win.w <= player.x && targetX + win.w > player.x) {
        nextX = Math.max(win.x, Math.min(targetX, Math.floor(player.x - win.w)));
      } else if (targetX < win.x && win.x >= player.x + player.w && targetX < player.x + player.w) {
        nextX = Math.min(win.x, Math.max(targetX, Math.ceil(player.x + player.w)));
      }
      if (
        rectsOverlap(
          player.x,
          player.y,
          player.w,
          player.h,
          nextX,
          win.y,
          win.w,
          win.h
        )
      ) {
        nextX = win.x;
      }
    }

    const xBandOverlapsAfterX =
      player.x < nextX + win.w && player.x + player.w > nextX;
    const overlapsAfterX = rectsOverlap(
      player.x,
      player.y,
      player.w,
      player.h,
      nextX,
      win.y,
      win.w,
      win.h
    );

    if (overlapsAfterX) {
      if (
        rectsOverlap(
          player.x,
          player.y,
          player.w,
          player.h,
          nextX,
          nextY,
          win.w,
          win.h
        )
      ) {
        nextY = win.y;
      }
    } else if (xBandOverlapsAfterX) {
      if (targetY > win.y && win.y + win.h <= player.y && targetY + win.h > player.y) {
        nextY = Math.max(win.y, Math.min(targetY, Math.floor(player.y - win.h)));
      } else if (targetY < win.y && win.y >= player.y + player.h && targetY < player.y + player.h) {
        nextY = Math.min(win.y, Math.max(targetY, Math.ceil(player.y + player.h)));
      }
      if (
        rectsOverlap(
          player.x,
          player.y,
          player.w,
          player.h,
          nextX,
          nextY,
          win.w,
          win.h
        )
      ) {
        nextY = win.y;
      }
    }

    nextX = Math.max(18, Math.min(302 - win.w, nextX));
    nextY = Math.max(14, Math.min(164 - win.h, nextY));
  }

  const moved = nextX !== win.x || nextY !== win.y;
  win.x = nextX;
  win.y = nextY;
  syncWindowPlatePositions(world);
  return moved;
}

export function toggleDeskWindowClosed(world, index, player = null) {
  if (!world || !Array.isArray(world.windows) || !world.windows[index]) {
    return false;
  }
  const win = world.windows[index];
  if (!win.closable) {
    return false;
  }
  if (
    win.closed &&
    player &&
    rectsOverlap(player.x, player.y, player.w, player.h, win.x, win.y, win.w, win.h)
  ) {
    return false;
  }
  win.closed = !win.closed;
  return true;
}

export function updatePlateDoorStates(world, player = null) {
  const plateEvents = [];
  const doorEvents = [];
  if (!world || !Array.isArray(world.plates) || !Array.isArray(world.doors)) {
    return {plateEvents, doorEvents};
  }

  for (let i = 0; i < world.plates.length; i++) {
    const p = world.plates[i];
    const wasPressed = Boolean(p.pressed);
    const playerPressed = player
      ? rectsOverlap(player.x, player.y, player.w, player.h, p.x, p.y, p.w, p.h)
      : false;
    const ghostPressed =
      world.ghostMode === 'solid' &&
      overlapsAnyGhost(world, p.x, p.y, p.w, p.h);
    const windowPressed = Array.isArray(world.windows)
      ? world.windows.some(
          (w) =>
            !w.closed &&
            w.id !== p.windowId &&
            rectsOverlap(w.x, w.y, w.w, w.h, p.x, p.y, p.w, p.h)
        )
      : false;
    p.pressed = playerPressed || ghostPressed || windowPressed;
    if (p.pressed !== wasPressed) {
      plateEvents.push({plate: p, pressed: p.pressed});
    }
  }

  for (let i = 0; i < world.doors.length; i++) {
    const d = world.doors[i];
    const wasOpen = Boolean(d.open);
    let linkedPressed = false;
    let hasExplicitLink = false;

    for (let j = 0; j < world.plates.length; j++) {
      const p = world.plates[j];
      const plateLinksDoor =
        Array.isArray(p.doorIds) && p.doorIds.includes(d.id);
      const doorLinksPlate =
        Array.isArray(d.plateIds) && d.plateIds.includes(p.id);
      if (plateLinksDoor || doorLinksPlate) {
        hasExplicitLink = true;
        if (p.pressed) {
          linkedPressed = true;
        }
      }
    }

    if (!hasExplicitLink && (!d.plateIds || d.plateIds.length === 0)) {
      linkedPressed = world.plates.some((p) => p.pressed);
    }

    const heldByOccupant =
      d.open &&
      ((player &&
        rectsOverlap(
          player.x,
          player.y,
          player.w,
          player.h,
          d.x,
          d.y,
          d.w,
          d.h
        )) ||
        overlapsAnyGhost(world, d.x, d.y, d.w, d.h));

    d.open = linkedPressed || heldByOccupant;
    if (d.open !== wasOpen) {
      doorEvents.push({door: d, open: d.open});
    }
  }
  return {plateEvents, doorEvents};
}

export function checkFilePickup(world, player) {
  if (
    !world ||
    !world.filePickup ||
    world.filePickup.collected ||
    !player
  ) {
    return null;
  }
  const f = world.filePickup;
  if (rectsOverlap(player.x, player.y, player.w, player.h, f.x, f.y, f.w, f.h)) {
    f.collected = true;
    return getStoryFileById(f.id);
  }
  return null;
}

export function getNearbySwitch(world, player, pad = 7) {
  if (!world || !Array.isArray(world.switches) || !player) {
    return null;
  }
  for (let i = 0; i < world.switches.length; i++) {
    const sw = world.switches[i];
    if (
      rectsOverlap(
        player.x - pad,
        player.y - pad,
        player.w + pad * 2,
        player.h + pad * 2,
        sw.x,
        sw.y,
        sw.w,
        sw.h
      )
    ) {
      return sw;
    }
  }
  return null;
}

export function checkWorldSwitchTrigger(world, player, {interactPressed = false} = {}) {
  if (!world || !Array.isArray(world.switches) || !player) {
    return null;
  }
  for (let i = 0; i < world.switches.length; i++) {
    const sw = world.switches[i];
    if (sw.cooldown > 0) {
      continue;
    }
    const directTouch = rectsOverlap(
      player.x,
      player.y,
      player.w,
      player.h,
      sw.x,
      sw.y,
      sw.w,
      sw.h
    );
    const interactNear =
      interactPressed &&
      rectsOverlap(
        player.x - 7,
        player.y - 7,
        player.w + 14,
        player.h + 14,
        sw.x,
        sw.y,
        sw.w,
        sw.h
      );
    if (directTouch || interactNear) {
      sw.cooldown = 0.65;
      sw.flashTimer = 0.28;
      sw.toggleCount += 1;
      if (sw.kind === 'light') {
        sw.activeTimer = 4.5;
      }
      return sw;
    }
  }
  return null;
}

export function updateWorldHazards(world, player, dt, options = {}) {
  const plateDoorEvents = updatePlateDoorStates(world, player);
  if (world && Array.isArray(world.doors)) {
    for (let i = 0; i < world.doors.length; i++) {
      if (world.doors[i].rattleTimer > 0) {
        world.doors[i].rattleTimer = Math.max(0, world.doors[i].rattleTimer - dt);
      }
    }
  }
  if (world && Array.isArray(world.switches)) {
    for (let i = 0; i < world.switches.length; i++) {
      const sw = world.switches[i];
      if (sw.cooldown > 0) {
        sw.cooldown = Math.max(0, sw.cooldown - dt);
      }
      if (sw.flashTimer > 0) {
        sw.flashTimer = Math.max(0, sw.flashTimer - dt);
      }
      if (sw.activeTimer > 0) {
        sw.activeTimer = Math.max(0, sw.activeTimer - dt);
      }
    }
  }
  stepHazards(world, player, dt, options);
  return plateDoorEvents;
}

export function resetWorldHazards(world) {
  if (world && Array.isArray(world.doors)) {
    for (let i = 0; i < world.doors.length; i++) {
      world.doors[i].rattleTimer = 0;
    }
  }
  if (world && Array.isArray(world.switches)) {
    for (let i = 0; i < world.switches.length; i++) {
      world.switches[i].cooldown = 0;
      world.switches[i].flashTimer = 0;
      world.switches[i].activeTimer = 0;
    }
  }
  resetHazardEntities(world);
}

export function getHazardDeathCause(world, player) {
  for (let i = 0; i < world.spikes.length; i++) {
    const s = world.spikes[i];
    if (isSpikeMaskedByGhost(world, s)) {
      continue;
    }
    if (rectsOverlap(player.x, player.y, player.w, player.h, s.x, s.y, s.w, s.h)) {
      return 'spike';
    }
  }
  for (let i = 0; i < world.sweepers.length; i++) {
    if (world.sweepers[i].collides(player)) {
      return 'sweeper';
    }
  }
  if (world.chaser && world.chaser.collides(player)) {
    return 'chaser';
  }
  return null;
}

export function checkHazardDeath(world, player) {
  return getHazardDeathCause(world, player) !== null;
}

export function checkExitHit(world, player) {
  if (!world.exit || !isExitUnlocked()) {
    return false;
  }
  const e = world.exit;
  return rectsOverlap(player.x, player.y, player.w, player.h, e.x, e.y, e.w, e.h);
}

export function drawWorld(
  ctx,
  world,
  palette,
  time = 0,
  showGhostHitboxes = false
) {
  const removeWalls = Boolean(getActiveState().world.removeBreakableWalls);
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const cell = world.tiles[row][col];
      const solidCell = cell === 1 || (cell === 2 && !removeWalls);
      if (solidCell) {
        const x = col * TILE_SIZE;
        const y = GRID_OFFSET_Y + row * TILE_SIZE;

        ctx.fillStyle = palette.wall;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

        if (cell === 2) {
          ctx.fillStyle = palette.bg;
          ctx.fillRect(x + 3, y + 3, 10, 2);
          ctx.fillRect(x + 5, y + 7, 6, 2);
          ctx.fillRect(x + 3, y + 11, 10, 2);
        }

        if (row > 0 && !isSolidTile(world, col, row - 1)) {
          ctx.fillStyle = palette.edge;
          ctx.fillRect(x, y, TILE_SIZE, 1);
        }
        if (row < GRID_ROWS - 1 && !isSolidTile(world, col, row + 1)) {
          ctx.fillStyle = palette.edge;
          ctx.fillRect(x, y + TILE_SIZE - 1, TILE_SIZE, 1);
        }
        if (col > 0 && !isSolidTile(world, col - 1, row)) {
          ctx.fillStyle = palette.edge;
          ctx.fillRect(x, y, 1, TILE_SIZE);
        }
        if (col < GRID_COLS - 1 && !isSolidTile(world, col + 1, row)) {
          ctx.fillStyle = palette.edge;
          ctx.fillRect(x + TILE_SIZE - 1, y, 1, TILE_SIZE);
        }
      } else if (cell === 2 && removeWalls) {
        const x = col * TILE_SIZE;
        const y = GRID_OFFSET_Y + row * TILE_SIZE;
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.strokeStyle = palette.edge;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 1.5, y + 1.5, TILE_SIZE - 3, TILE_SIZE - 3);
        ctx.restore();
      }
    }
  }

  // Room 8 dual-layer split line
  if (world.dualLayer) {
    const sy = Number.isFinite(world.splitY) ? world.splitY : 84;
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#40e0ff';
    for (let x = 16; x < 304; x += 6) {
      ctx.fillRect(x, sy, 3, 1);
    }
    ctx.restore();
  }

  // Room 7 interactive desktop windows (THE DESK)
  if (Array.isArray(world.windows)) {
    for (let i = 0; i < world.windows.length; i++) {
      const win = world.windows[i];
      const focused = i === world.focusedWindowIdx;
      if (win.closed) {
        ctx.save();
        ctx.globalAlpha = focused ? 0.45 : 0.2;
        ctx.strokeStyle = focused ? '#ffbe55' : palette.edge;
        ctx.lineWidth = 1;
        ctx.strokeRect(win.x + 0.5, win.y + 0.5, win.w - 1, 9);
        ctx.restore();
        continue;
      }

      ctx.fillStyle = '#070b10';
      ctx.fillRect(win.x, win.y, win.w, win.h);

      ctx.fillStyle = focused ? '#ffbe55' : palette.wall;
      ctx.fillRect(win.x, win.y, win.w, 8);

      ctx.strokeStyle = focused ? '#ffffff' : palette.edge;
      ctx.lineWidth = 1;
      ctx.strokeRect(win.x + 0.5, win.y + 0.5, win.w - 1, win.h - 1);

      if (win.closable) {
        const bx = win.x + win.w - 8;
        const by = win.y + 1;
        ctx.fillStyle = '#ff5577';
        ctx.fillRect(bx, by, 7, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx + 2, by + 2, 1, 1);
        ctx.fillRect(bx + 4, by + 2, 1, 1);
        ctx.fillRect(bx + 3, by + 3, 1, 1);
        ctx.fillRect(bx + 2, by + 4, 1, 1);
        ctx.fillRect(bx + 4, by + 4, 1, 1);
      }
    }
  }

  // Weight plates (O) - dark housing ensures high contrast in all palettes
  if (Array.isArray(world.plates)) {
    for (let i = 0; i < world.plates.length; i++) {
      const p = world.plates[i];
      const baseX = p.x + 1;
      const baseY = p.y + p.h;

      ctx.fillStyle = '#05070a';
      ctx.fillRect(baseX - 1, baseY - 4, 14, 4);

      if (p.pressed) {
        ctx.fillStyle = '#33ff88';
        ctx.fillRect(baseX, baseY - 2, 12, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(baseX + 4, baseY - 2, 4, 1);
      } else {
        ctx.fillStyle = '#ff5577';
        ctx.fillRect(baseX, baseY - 3, 12, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(baseX + 2, baseY - 3, 8, 1);
        ctx.fillStyle = '#1f2937';
        ctx.fillRect(baseX, baseY - 1, 12, 1);
      }
    }
  }

  // Doors (D) - closed solid shutter vs open top/bottom stubs
  if (Array.isArray(world.doors)) {
    for (let i = 0; i < world.doors.length; i++) {
      const d = world.doors[i];
      if (d.open) {
        ctx.fillStyle = '#05070a';
        ctx.fillRect(d.x + 2, d.y, 12, 3);
        ctx.fillRect(d.x + 2, d.y + d.h - 3, 12, 3);

        ctx.fillStyle = '#33ff88';
        ctx.fillRect(d.x + 3, d.y, 10, 2);
        ctx.fillRect(d.x + 3, d.y + d.h - 2, 10, 2);

        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = '#33ff88';
        ctx.fillRect(d.x + 7, d.y + 3, 2, d.h - 6);
        ctx.restore();
      } else {
        const shakeX =
          d.rattleTimer > 0 ? Math.round(Math.sin(time * 95) * 1.4) : 0;
        ctx.fillStyle = '#05070a';
        ctx.fillRect(d.x + 1 + shakeX, d.y, 14, d.h);

        ctx.fillStyle = d.rattleTimer > 0 ? '#ffbe55' : '#ff5577';
        ctx.fillRect(d.x + 2 + shakeX, d.y + 1, 12, d.h - 2);

        ctx.fillStyle = '#05070a';
        ctx.fillRect(d.x + 4 + shakeX, d.y + 3, 8, d.h - 6);

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(d.x + 5 + shakeX, d.y + 7, 6, 2);
      }
    }
  }

  // Interactive wall/ceiling switches (gravity relays & emergency breakers)
  if (Array.isArray(world.switches)) {
    for (let i = 0; i < world.switches.length; i++) {
      const sw = world.switches[i];
      const isLight = sw.kind === 'light';
      const accent = isLight ? '#ffbe55' : '#40e0ff';
      const pulse = Math.sin(time * (sw.activeTimer > 0 ? 14 : 5)) > 0;
      const fillCol =
        sw.flashTimer > 0 ? '#ffffff' : sw.activeTimer > 0 || pulse ? accent : palette.edge;

      ctx.fillStyle = '#05070a';
      ctx.fillRect(sw.x - 1, sw.y - 1, sw.w + 2, sw.h + 2);
      ctx.fillStyle = palette.wall;
      ctx.fillRect(sw.x, sw.y, sw.w, sw.h);
      ctx.strokeStyle = fillCol;
      ctx.lineWidth = 1;
      ctx.strokeRect(sw.x + 0.5, sw.y + 0.5, sw.w - 1, sw.h - 1);

      ctx.fillStyle = sw.flashTimer > 0 ? '#ffffff' : fillCol;
      if (sw.w >= sw.h) {
        ctx.fillRect(sw.x + 3, sw.y + 2, 4, 2);
      } else {
        ctx.fillRect(sw.x + 2, sw.y + 3, 2, 4);
      }
    }
  }

  drawDeathGhosts(ctx, world, palette, showGhostHitboxes);

  for (let i = 0; i < world.flickers.length; i++) {
    world.flickers[i].draw(ctx, palette);
  }

  for (let i = 0; i < world.pads.length; i++) {
    world.pads[i].draw(ctx, palette);
  }

  // File pickup (f)
  if (world.filePickup && !world.filePickup.collected) {
    const f = world.filePickup;
    const bob = Math.round(Math.sin(time * 4) * 1.5);
    const fx = f.x;
    const fy = f.y + bob;

    ctx.fillStyle = '#05070a';
    ctx.fillRect(fx - 1, fy - 1, 10, 12);

    ctx.fillStyle = '#ffbe55';
    ctx.fillRect(fx, fy, 8, 10);

    ctx.fillStyle = '#05070a';
    ctx.fillRect(fx + 5, fy, 3, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(fx + 5, fy + 2, 2, 1);

    ctx.fillStyle = '#05070a';
    ctx.fillRect(fx + 2, fy + 4, 4, 1);
    ctx.fillRect(fx + 2, fy + 6, 4, 1);
  }

  // Room 10 terminal (E1 DELETE switch)
  if (world.terminal) {
    const t = world.terminal;
    ctx.fillStyle = '#05070a';
    ctx.fillRect(t.x, t.y + 4, t.w, t.h - 4);
    ctx.strokeStyle = t.disabled ? '#ff5577' : palette.edge;
    ctx.lineWidth = 1;
    ctx.strokeRect(t.x + 0.5, t.y + 4.5, t.w - 1, t.h - 5);
    ctx.fillStyle = t.disabled ? '#ff5577' : '#33ff88';
    ctx.fillRect(t.x + 3, t.y + 7, t.w - 6, 6);
    ctx.fillStyle = '#05070a';
    ctx.fillRect(t.x + 4, t.y + 9, 4, 1);
    if (t.progress > 0 && !t.disabled) {
      ctx.fillStyle = '#ff5577';
      ctx.fillRect(t.x + 2, t.y + 1, Math.round((t.w - 4) * t.progress), 2);
    }
  }

  // Room 10 high-ledge SEND door (E3)
  if (world.sendDoor) {
    const sd = world.sendDoor;
    const ready = hasCollectedFile('unsent');
    const col = ready ? '#ffbe55' : '#6b7280';
    ctx.fillStyle = '#05070a';
    ctx.fillRect(sd.x + 1, sd.y + 1, sd.w - 2, sd.h - 1);
    ctx.strokeStyle = col;
    ctx.lineWidth = 1;
    ctx.strokeRect(sd.x + 1.5, sd.y + 1.5, sd.w - 3, sd.h - 2);
    if (ready) {
      const pulse = Math.sin(time * 5) > 0;
      ctx.fillStyle = pulse ? '#ffffff' : '#ffbe55';
      ctx.fillRect(sd.x + 5, sd.y + 5, sd.w - 10, sd.h - 10);
    } else {
      ctx.fillStyle = '#4b5563';
      ctx.fillRect(sd.x + 6, sd.y + 7, 4, 2);
    }
  }

  if (world.exit) {
    const ex = world.exit.tx * TILE_SIZE + 2;
    const ey = GRID_OFFSET_Y + world.exit.ty * TILE_SIZE + 2;
    const unlocked = isExitUnlocked();

    if (unlocked) {
      const pulse = Math.sin(time * 6) > 0;

      ctx.strokeStyle = palette.edge;
      ctx.lineWidth = 1;
      ctx.strokeRect(ex + 0.5, ey + 0.5, 11, 11);

      ctx.fillStyle = pulse ? '#ffffff' : palette.edge;
      ctx.fillRect(ex + 3, ey + 3, 6, 6);

      ctx.fillStyle = palette.bg;
      ctx.fillRect(ex + 5, ey + 5, 2, 2);
    } else {
      const jitterX =
        Math.sin(time * 43) > 0.65 ? Math.round(Math.cos(time * 67) * 2) : 0;
      const glitchPhase = Math.floor(time * 16) % 2 === 0;

      ctx.strokeStyle = glitchPhase ? palette.spike : palette.spikeTip;
      ctx.lineWidth = 1;
      ctx.strokeRect(ex + 0.5 + jitterX, ey + 0.5, 11, 11);

      ctx.fillStyle = palette.wall;
      ctx.fillRect(ex + 2, ey + 2, 8, 8);

      ctx.fillStyle = palette.spike;
      ctx.fillRect(ex + 2 + jitterX, ey + 5, 8, 2);
      ctx.fillRect(ex + 5, ey + 2, 2, 8);

      // Horizontal static tear across closed exit
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ex + 1 - jitterX, ey + (glitchPhase ? 3 : 8), 10, 1);
    }
  }

  for (let i = 0; i < world.spikes.length; i++) {
    const s = world.spikes[i];
    const baseX = s.tx * TILE_SIZE;
    const baseY = GRID_OFFSET_Y + (s.ty + 1) * TILE_SIZE;

    for (let k = 0; k < 2; k++) {
      const sx = baseX + k * 8;
      ctx.fillStyle = palette.spike;
      ctx.beginPath();
      ctx.moveTo(sx + 1, baseY);
      ctx.lineTo(sx + 4, baseY - 10);
      ctx.lineTo(sx + 7, baseY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = palette.spikeTip;
      ctx.fillRect(sx + 4, baseY - 10, 1, 2);
    }
  }

  for (let i = 0; i < world.sweepers.length; i++) {
    world.sweepers[i].draw(ctx, palette);
  }

  if (world.chaser) {
    world.chaser.draw(ctx, palette);
  }
}
