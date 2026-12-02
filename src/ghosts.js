import {getMutilationPixelGrid} from './mutilation.js';

const TILE_SIZE = 16;
const GRID_ROWS = 12;
const GRID_COLS = 20;
const GRID_OFFSET_Y = -6;

export const DEFAULT_MAX_GHOSTS = 3;

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function isTileWall(world, tx, ty) {
  if (tx < 0 || tx >= GRID_COLS || ty < 0 || ty >= GRID_ROWS) {
    return true;
  }
  return Boolean(world.tiles && world.tiles[ty] && world.tiles[ty][tx] === 1);
}

export function snapDeathToTile(player, world = null) {
  if (world && Array.isArray(world.plates) && world.plates.length > 0) {
    let bestPlate = null;
    let bestOverlap = 0;
    let bestDistSq = Infinity;
    const pcx = player.x + player.w * 0.5;
    const pcy = player.y + player.h * 0.5;

    for (let i = 0; i < world.plates.length; i++) {
      const p = world.plates[i];
      const px = p.tx * TILE_SIZE;
      const py = GRID_OFFSET_Y + p.ty * TILE_SIZE;
      if (
        rectsOverlap(
          player.x,
          player.y,
          player.w,
          player.h,
          px,
          py,
          TILE_SIZE,
          TILE_SIZE
        )
      ) {
        const ox =
          Math.min(player.x + player.w, px + TILE_SIZE) - Math.max(player.x, px);
        const oy =
          Math.min(player.y + player.h, py + TILE_SIZE) - Math.max(player.y, py);
        const area = ox * oy;
        const dx = pcx - (px + TILE_SIZE * 0.5);
        const dy = pcy - (py + TILE_SIZE * 0.5);
        const distSq = dx * dx + dy * dy;
        if (area > bestOverlap || (area === bestOverlap && distSq < bestDistSq)) {
          bestPlate = {
            tx: p.tx,
            ty: p.ty,
            x: px,
            y: py,
            w: TILE_SIZE,
            h: TILE_SIZE,
          };
          bestOverlap = area;
          bestDistSq = distSq;
        }
      }
    }
    if (bestPlate) {
      return bestPlate;
    }
  }

  const cx = player.x + player.w * 0.5;
  const cy = player.y + player.h * 0.5;
  const tx = Math.floor(cx / TILE_SIZE);
  const ty = Math.floor((cy - GRID_OFFSET_Y) / TILE_SIZE);
  return {
    tx,
    ty,
    x: tx * TILE_SIZE,
    y: GRID_OFFSET_Y + ty * TILE_SIZE,
    w: TILE_SIZE,
    h: TILE_SIZE,
  };
}

export function canPlaceGhostAtTile(world, box) {
  if (isTileWall(world, box.tx, box.ty)) {
    return false;
  }
  if (
    world.spawn &&
    rectsOverlap(
      box.x,
      box.y,
      box.w,
      box.h,
      world.spawn.x,
      world.spawn.y,
      8,
      8
    )
  ) {
    return false;
  }
  if (
    world.exit &&
    rectsOverlap(
      box.x,
      box.y,
      box.w,
      box.h,
      world.exit.x,
      world.exit.y,
      world.exit.w,
      world.exit.h
    )
  ) {
    return false;
  }
  return true;
}

export function addDeathGhost(
  world,
  player,
  maxGhosts = world?.ghostMax ?? DEFAULT_MAX_GHOSTS
) {
  if (!world || !world.ghosts || world.ghostMode === 'off') {
    return null;
  }
  const box = snapDeathToTile(player, world);
  if (!canPlaceGhostAtTile(world, box)) {
    return null;
  }

  const existingIdx = world.ghosts.findIndex(
    (g) => g.tx === box.tx && g.ty === box.ty
  );
  if (existingIdx !== -1) {
    world.ghosts.splice(existingIdx, 1);
  }

  const ghostMutilation = Math.max(0, Math.floor(player?.mutilation || 0));
  const ghostCause = player?.lastCause || null;

  let twin = null;
  if (world.dualLayer) {
    const mirrorTy = box.ty <= 5 ? box.ty + 5 : box.ty - 5;
    if (mirrorTy >= 1 && mirrorTy <= 10) {
      const twinBox = {
        tx: box.tx,
        ty: mirrorTy,
        x: box.tx * TILE_SIZE,
        y: GRID_OFFSET_Y + mirrorTy * TILE_SIZE,
        w: TILE_SIZE,
        h: TILE_SIZE,
      };
      if (canPlaceGhostAtTile(world, twinBox)) {
        twin = {
          ...twinBox,
          echoX: Math.round(twinBox.x + (twinBox.w - 8) * 0.5),
          echoY: Math.round(twinBox.y + (twinBox.h - 8) * 0.5),
          mutilation: ghostMutilation,
          lastCause: ghostCause,
        };
      }
    }
  }

  const ghost = {
    ...box,
    echoX: Math.round(box.x + (box.w - 8) * 0.5),
    echoY: Math.round(box.y + (box.h - 8) * 0.5),
    mutilation: ghostMutilation,
    lastCause: ghostCause,
    twin,
  };
  world.ghosts.push(ghost);
  while (world.ghosts.length > maxGhosts) {
    world.ghosts.shift();
  }
  return ghost;
}

export function clearDeathGhosts(world) {
  if (world && Array.isArray(world.ghosts)) {
    world.ghosts.length = 0;
  }
}

export function isSpikeMaskedByGhost(world, spike) {
  if (!world || world.ghostMode !== 'solid' || !Array.isArray(world.ghosts)) {
    return false;
  }
  for (let i = 0; i < world.ghosts.length; i++) {
    const g = world.ghosts[i];
    if (g.tx === spike.tx && g.ty === spike.ty) {
      return true;
    }
    if (g.twin && g.twin.tx === spike.tx && g.twin.ty === spike.ty) {
      return true;
    }
  }
  return false;
}

export function overlapsAnyGhost(world, x, y, w, h) {
  if (!world || world.ghostMode !== 'solid' || !Array.isArray(world.ghosts)) {
    return false;
  }
  for (let i = 0; i < world.ghosts.length; i++) {
    const g = world.ghosts[i];
    if (rectsOverlap(x, y, w, h, g.x, g.y, g.w, g.h)) {
      return true;
    }
    if (g.twin && rectsOverlap(x, y, w, h, g.twin.x, g.twin.y, g.twin.w, g.twin.h)) {
      return true;
    }
  }
  return false;
}

function drawSingleGhost(ctx, g, isSolid, recency, palette, showHitboxes, isTwin = false) {
  ctx.save();

  if (isSolid) {
    ctx.globalAlpha = (isTwin ? 0.16 : 0.22) + recency * 0.14;
    ctx.fillStyle = palette.wall;
    ctx.fillRect(g.x, g.y, g.w, g.h);

    ctx.globalAlpha = (isTwin ? 0.38 : 0.45) + recency * 0.25;
    ctx.strokeStyle = isTwin ? '#40e0ff' : palette.edge;
    ctx.lineWidth = 1;
    ctx.strokeRect(g.x + 0.5, g.y + 0.5, g.w - 1, g.h - 1);

    ctx.fillStyle = isTwin ? '#40e0ff' : palette.edge;
    ctx.fillRect(g.x, g.y, 2, 2);
    ctx.fillRect(g.x + g.w - 2, g.y, 2, 2);
    ctx.fillRect(g.x, g.y + g.h - 2, 2, 2);
    ctx.fillRect(g.x + g.w - 2, g.y + g.h - 2, 2, 2);
  }

  ctx.globalAlpha = isSolid ? 0.5 + recency * 0.3 : 0.35 + recency * 0.25;
  const mut = g.mutilation || 0;
  if (mut <= 0) {
    ctx.strokeStyle = isTwin ? '#40e0ff' : palette.player;
    ctx.lineWidth = 1;
    ctx.strokeRect(g.echoX + 0.5, g.echoY + 0.5, 7, 7);
    ctx.fillStyle = isTwin ? '#40e0ff' : palette.player;
    ctx.fillRect(g.echoX + 3, g.echoY + 3, 2, 2);
  } else {
    const {pixels} = getMutilationPixelGrid(mut, g.lastCause || null);
    for (let i = 0; i < pixels.length; i++) {
      const px = pixels[i];
      if (px.role === 'core' || px.role === 'crack') {
        continue;
      }
      ctx.fillStyle =
        px.role === 'wound'
          ? palette.spike
          : isTwin
            ? '#40e0ff'
            : palette.player;
      ctx.fillRect(g.echoX + px.x, g.echoY + px.y, 1, 1);
    }
  }

  if (showHitboxes && isSolid) {
    ctx.globalAlpha = 0.95;
    ctx.strokeStyle = '#40e0ff';
    ctx.lineWidth = 1;
    ctx.strokeRect(g.x + 0.5, g.y + 0.5, g.w - 1, g.h - 1);
    ctx.beginPath();
    ctx.moveTo(g.x + 1, g.y + 1);
    ctx.lineTo(g.x + g.w - 1, g.y + g.h - 1);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawDeathGhosts(ctx, world, palette, showHitboxes = false) {
  if (!world || world.ghostMode === 'off' || !Array.isArray(world.ghosts)) {
    return;
  }
  const isSolid = world.ghostMode === 'solid';
  const count = world.ghosts.length;
  for (let i = 0; i < count; i++) {
    const g = world.ghosts[i];
    const recency = count <= 1 ? 1 : (i + 1) / count;
    drawSingleGhost(ctx, g, isSolid, recency, palette, showHitboxes, false);
    if (g.twin) {
      drawSingleGhost(ctx, g.twin, isSolid, recency, palette, showHitboxes, true);
    }
  }
}
