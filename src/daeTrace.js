import {GRID_OFFSET_Y, TILE_SIZE} from './world.js';

const FONT_FAMILY = '"Silkscreen", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const activeTrace = {
  waypoints: [],
  endType: 'exit',
  dieGhostTile: null,
  timer: 0,
  duration: 0,
  alpha: 0,
  x: 0,
  y: 0,
  visible: false,
  finished: false,
  spawnedDemoGhost: null,
};

const triggeredMarks = new Set();

export function initRoomDaeTrace(roomData, isFirstAttempt = true) {
  triggeredMarks.clear();
  activeTrace.timer = 0;
  activeTrace.alpha = 0;
  activeTrace.visible = false;
  activeTrace.finished = false;
  activeTrace.spawnedDemoGhost = null;

  const cfg = roomData?.daeGhost;
  if (!cfg || !Array.isArray(cfg.waypoints) || cfg.waypoints.length === 0) {
    activeTrace.waypoints = [];
    activeTrace.duration = 0;
    return;
  }

  // Only auto-play on first attempt in a room (or always if endType === 'stop' like Room 9)
  if (!isFirstAttempt && cfg.endType !== 'stop') {
    activeTrace.waypoints = [];
    activeTrace.duration = 0;
    return;
  }

  activeTrace.waypoints = cfg.waypoints.map((wp) => ({
    x: wp.x,
    y: wp.y,
    t: wp.t,
    action: wp.action || null,
  }));
  activeTrace.endType = cfg.endType || 'exit';
  activeTrace.dieGhostTile = Array.isArray(cfg.dieGhostTile)
    ? [...cfg.dieGhostTile]
    : null;
  activeTrace.duration = activeTrace.waypoints[activeTrace.waypoints.length - 1].t;
  activeTrace.x = activeTrace.waypoints[0].x;
  activeTrace.y = activeTrace.waypoints[0].y;
  activeTrace.visible = true;
  activeTrace.alpha = 0.85;
}

export function resetDaeTraceFlags() {
  triggeredMarks.clear();
}

export function updateDaeTrace(dt, roomData, player) {
  const newDialogues = [];

  // Check proximity to tally marks for story triggers
  if (roomData && Array.isArray(roomData.daeMarks) && player) {
    const px = player.x + player.w * 0.5;
    const py = player.y + player.h * 0.5;
    for (let i = 0; i < roomData.daeMarks.length; i++) {
      const m = roomData.daeMarks[i];
      if (!m.dialogue || triggeredMarks.has(i)) {
        continue;
      }
      const mx = m.col * TILE_SIZE + TILE_SIZE * 0.5;
      const my = GRID_OFFSET_Y + m.row * TILE_SIZE + TILE_SIZE * 0.5;
      const range = Number.isFinite(m.range) ? m.range : 26;
      if (Math.hypot(px - mx, py - my) <= range) {
        triggeredMarks.add(i);
        const list = Array.isArray(m.dialogue) ? m.dialogue : [m.dialogue];
        newDialogues.push(...list);
      }
    }
  }

  if (activeTrace.waypoints.length === 0) {
    return {dialogues: newDialogues, ghostPos: null};
  }

  activeTrace.timer += dt;
  const wps = activeTrace.waypoints;

  if (activeTrace.timer >= activeTrace.duration) {
    const last = wps[wps.length - 1];
    activeTrace.x = last.x;
    activeTrace.y = last.y;
    if (activeTrace.endType === 'stop') {
      activeTrace.visible = true;
      activeTrace.alpha = 0.85;
      activeTrace.finished = true;
    } else {
      const fadeElapsed = activeTrace.timer - activeTrace.duration;
      activeTrace.alpha = Math.max(0, 0.85 - fadeElapsed * 1.4);
      if (activeTrace.alpha <= 0) {
        activeTrace.visible = false;
        activeTrace.finished = true;
      }
    }
    return {
      dialogues: newDialogues,
      ghostPos: activeTrace.visible ? {x: activeTrace.x, y: activeTrace.y} : null,
    };
  }

  // Fixed-speed linear tween between waypoints
  let segIdx = 0;
  for (let i = 0; i < wps.length - 1; i++) {
    if (activeTrace.timer >= wps[i].t && activeTrace.timer <= wps[i + 1].t) {
      segIdx = i;
      break;
    }
  }
  const a = wps[segIdx];
  const b = wps[Math.min(wps.length - 1, segIdx + 1)];
  const span = Math.max(0.001, b.t - a.t);
  const u = Math.max(0, Math.min(1, (activeTrace.timer - a.t) / span));

  if (a.action === 'die' && activeTrace.dieGhostTile) {
    activeTrace.spawnedDemoGhost = activeTrace.dieGhostTile;
  }
  if (a.action === 'respawn') {
    activeTrace.x = b.x;
    activeTrace.y = b.y;
  } else {
    activeTrace.x = a.x + (b.x - a.x) * u;
    activeTrace.y = a.y + (b.y - a.y) * u;
  }

  return {
    dialogues: newDialogues,
    ghostPos: activeTrace.visible ? {x: activeTrace.x, y: activeTrace.y} : null,
  };
}

export function getDaeStoppedPosition() {
  if (
    activeTrace.waypoints.length === 0 ||
    activeTrace.endType !== 'stop' ||
    !activeTrace.visible
  ) {
    return null;
  }
  const last = activeTrace.waypoints[activeTrace.waypoints.length - 1];
  return {x: last.x, y: last.y};
}

export function hideDaeTrace() {
  activeTrace.visible = false;
  activeTrace.alpha = 0;
}

export function drawDaeMarksCrisp(ctx, world, player = null) {
  if (!world || !Array.isArray(world.daeMarks) || world.daeMarks.length === 0) {
    return;
  }
  const hasDarkness = Number.isFinite(world.darkRadius) && world.darkRadius > 0;
  ctx.save();
  ctx.font = `700 6px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  for (let i = 0; i < world.daeMarks.length; i++) {
    const m = world.daeMarks[i];
    const mx = m.col * TILE_SIZE + 3;
    const my = GRID_OFFSET_Y + m.row * TILE_SIZE + 8;

    let alpha = 0.88;
    if (hasDarkness && player) {
      const pcx = player.x + player.w * 0.5;
      const pcy = player.y + player.h * 0.5;
      let dist = Math.hypot(mx + 6 - pcx, my + 2 - pcy);
      if (Array.isArray(world.ghosts)) {
        for (let g = 0; g < world.ghosts.length; g++) {
          const gh = world.ghosts[g];
          const gd = Math.hypot(mx + 6 - (gh.x + 8), my + 2 - (gh.y + 8));
          if (gd < dist) {
            dist = gd;
          }
        }
      }
      if (dist > world.darkRadius) {
        continue;
      }
      alpha *= Math.max(0.25, 1 - (dist / world.darkRadius) * 0.6);
    }

    const label = String(m.count);

    // Subtle dark backing for readability over any background
    ctx.globalAlpha = alpha * 0.85;
    ctx.strokeStyle = '#05070a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(mx + 0.5, my + 0.5);
    ctx.lineTo(mx + 4.5, my + 4.5);
    ctx.moveTo(mx + 4.5, my + 0.5);
    ctx.lineTo(mx + 0.5, my + 4.5);
    ctx.stroke();
    ctx.fillStyle = '#05070a';
    ctx.fillText(label, mx + 6.6, my + 5.1);

    // Crisp amber tally cross + count
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#ffbe55';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + 4, my + 4);
    ctx.moveTo(mx + 4, my);
    ctx.lineTo(mx, my + 4);
    ctx.stroke();

    ctx.fillStyle = '#ffbe55';
    ctx.fillText(label, mx + 6, my + 4.5);
  }
  ctx.restore();
}

export function drawDaeMarksAndGhost(
  ctx,
  world,
  palette,
  showDebugPath = false
) {

  // Debug path polyline
  if (showDebugPath && activeTrace.waypoints.length > 1) {
    ctx.save();
    ctx.strokeStyle = '#40e0ff';
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(activeTrace.waypoints[0].x + 4, activeTrace.waypoints[0].y + 4);
    for (let i = 1; i < activeTrace.waypoints.length; i++) {
      ctx.lineTo(activeTrace.waypoints[i].x + 4, activeTrace.waypoints[i].y + 4);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Temporary demo ghost during Room 1 Dae playback
  if (activeTrace.visible && activeTrace.spawnedDemoGhost) {
    const [gx, gy] = activeTrace.spawnedDemoGhost;
    const bx = gx * TILE_SIZE;
    const by = GRID_OFFSET_Y + gy * TILE_SIZE;
    ctx.save();
    ctx.globalAlpha = activeTrace.alpha * 0.45;
    ctx.strokeStyle = '#ffbe55';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
    ctx.restore();
  }

  // Dae hollow square glyph
  if (activeTrace.visible && activeTrace.alpha > 0.02) {
    const dx = Math.round(activeTrace.x);
    const dy = Math.round(activeTrace.y);
    ctx.save();
    ctx.globalAlpha = activeTrace.alpha;
    ctx.strokeStyle = '#ffbe55';
    ctx.lineWidth = 1;
    ctx.strokeRect(dx + 0.5, dy + 0.5, 7, 7);
    ctx.restore();
  }
}
