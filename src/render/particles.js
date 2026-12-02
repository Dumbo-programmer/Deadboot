import {getMutilationPixelGrid} from '../mutilation.js';

const MAX_PARTICLES = 260;
const particles = [];

function pushParticle(p) {
  if (particles.length >= MAX_PARTICLES) {
    particles.shift();
  }
  particles.push(p);
}

export function clearParticles() {
  particles.length = 0;
}

export function spawnShockwaveRing(
  cx,
  cy,
  color = '#33ff88',
  maxRadius = 18,
  duration = 0.24
) {
  pushParticle({
    mode: 'ring',
    x: cx,
    y: cy,
    startR: 2,
    maxR: maxRadius,
    elapsed: 0,
    life: duration,
    maxLife: duration,
    color,
  });
}

export function spawnJumpDust(x, y, gravitySign = 1, color = '#d9ffea', mutilation = 0) {
  const count = 4 + Math.min(3, Math.floor(mutilation / 6));
  const dirY = gravitySign >= 0 ? -1 : 1;
  for (let i = 0; i < count; i++) {
    const spread = (i / Math.max(1, count - 1) - 0.5) * 46;
    pushParticle({
      mode: 'burst',
      x: x + (Math.random() - 0.5) * 4,
      y,
      vx: spread + (Math.random() - 0.5) * 14,
      vy: dirY * (14 + Math.random() * 24),
      gravity: 70 * gravitySign,
      drag: 0.9,
      size: 1,
      life: 0.16 + Math.random() * 0.1,
      maxLife: 0.26,
      color: i === 0 && mutilation >= 4 ? '#ff3355' : color,
    });
  }
}

export function spawnLandDust(
  x,
  y,
  impactSpeed = 140,
  gravitySign = 1,
  palette = null,
  mutilation = 0
) {
  const speedNorm = Math.max(0.5, Math.min(1.5, impactSpeed / 220));
  const count = Math.round(4 * speedNorm) + Math.min(4, Math.floor(mutilation / 4));
  const edgeCol = palette?.edge || '#33ff88';
  const spikeCol = palette?.spike || '#ff3355';
  const dirY = gravitySign >= 0 ? -1 : 1;

  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const isWoundChip = mutilation >= 2 && i >= Math.round(4 * speedNorm);
    pushParticle({
      mode: isWoundChip ? 'debris' : 'burst',
      x: x + side * (1 + Math.random() * 3),
      y,
      vx: side * (24 + Math.random() * 42 * speedNorm),
      vy: dirY * (12 + Math.random() * 28 * speedNorm),
      gravity: 160 * gravitySign,
      drag: 0.92,
      size: isWoundChip && mutilation >= 10 ? 2 : 1,
      life: 0.18 + Math.random() * 0.14,
      maxLife: 0.32,
      color: isWoundChip ? (i % 3 === 0 ? '#ffffff' : spikeCol) : edgeCol,
    });
  }
}

export function spawnDashTrail(player, palette, mutilation = 0, lastCause = null) {
  const color = palette?.playerDash || '#d9ffea';
  const spikeCol = palette?.spike || '#ff3355';
  const {pixels} = getMutilationPixelGrid(mutilation, lastCause);

  pushParticle({
    mode: 'afterimage',
    x: Math.round(player.x),
    y: Math.round(player.y),
    pixels,
    color,
    woundColor: spikeCol,
    elapsed: 0,
    life: 0.16,
    maxLife: 0.16,
  });

  if (Math.random() < 0.75) {
    pushParticle({
      mode: 'float',
      x: player.x + Math.random() * player.w,
      y: player.y + Math.random() * player.h,
      vx: -player.facing * (18 + Math.random() * 28),
      vy: (Math.random() - 0.5) * 18,
      size: 1,
      life: 0.14 + Math.random() * 0.1,
      maxLife: 0.24,
      color: mutilation >= 5 && Math.random() < 0.35 ? spikeCol : color,
    });
  }
}

export function spawnPadBurst(
  x,
  y,
  gravitySign = 1,
  reversed = false,
  color = '#33ff88',
  downward = false
) {
  const launchDir = downward
    ? 1
    : (reversed ? -1 : 1) * (gravitySign >= 0 ? -1 : 1);
  spawnShockwaveRing(x, y, '#ffffff', 14, 0.2);
  for (let i = 0; i < 10; i++) {
    pushParticle({
      mode: 'burst',
      x: x + (Math.random() - 0.5) * 8,
      y,
      vx: (Math.random() - 0.5) * 75,
      vy: launchDir * (55 + Math.random() * 75),
      gravity: downward ? 120 : 110 * gravitySign,
      drag: 0.95,
      size: i % 3 === 0 ? 2 : 1,
      life: 0.22 + Math.random() * 0.14,
      maxLife: 0.36,
      color: i % 2 === 0 ? '#ffffff' : color,
    });
  }
}

export function spawnWallBumpSparks(x, y, dirX = 1, color = '#33ff88', mutilation = 0) {
  const count = 3 + (mutilation >= 4 ? 2 : 0);
  for (let i = 0; i < count; i++) {
    pushParticle({
      mode: 'burst',
      x,
      y: y + (Math.random() - 0.5) * 5,
      vx: -dirX * (18 + Math.random() * 34),
      vy: (Math.random() - 0.5) * 44,
      gravity: 140,
      drag: 0.9,
      size: 1,
      life: 0.14 + Math.random() * 0.08,
      maxLife: 0.22,
      color: i === 0 && mutilation >= 6 ? '#ff3355' : color,
    });
  }
}

export function spawnGravityFlipFx(cx, cy, toNormal = true, color = '#40e0ff') {
  spawnShockwaveRing(cx, cy, '#ffffff', 16, 0.24);
  const dirY = toNormal ? 1 : -1;
  for (let i = 0; i < 12; i++) {
    pushParticle({
      mode: 'burst',
      x: cx + (Math.random() - 0.5) * 6,
      y: cy + (Math.random() - 0.5) * 4,
      vx: (Math.random() - 0.5) * 80,
      vy: dirY * (28 + Math.random() * 68),
      gravity: dirY * 95,
      drag: 0.94,
      size: i % 3 === 0 ? 2 : 1,
      life: 0.2 + Math.random() * 0.14,
      maxLife: 0.34,
      color: i % 2 === 0 ? '#ffffff' : color,
    });
  }
}

export function spawnBreakerSparks(cx, cy, color = '#ffbe55') {
  spawnShockwaveRing(cx, cy, color, 15, 0.22);
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.3;
    const speed = 26 + Math.random() * 48;
    pushParticle({
      mode: 'burst',
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      gravity: 120,
      drag: 0.93,
      size: i % 2 === 0 ? 2 : 1,
      life: 0.18 + Math.random() * 0.12,
      maxLife: 0.3,
      color: i % 3 === 0 ? '#ffffff' : color,
    });
  }
}

export function spawnMutilationDrip(player, palette, mutilation = 0) {
  if (mutilation < 3) {
    return;
  }
  const spikeCol = palette?.spike || '#ff3355';
  const playerCol = palette?.player || '#33ff88';
  const useSpike = Math.random() < 0.65;
  pushParticle({
    mode: 'burst',
    x: player.x + 1 + Math.random() * (player.w - 2),
    y: player.y + 2 + Math.random() * (player.h - 3),
    vx: (Math.random() - 0.5) * 14,
    vy: (player.gravitySign || 1) * (8 + Math.random() * 14),
    gravity: 140 * (player.gravitySign || 1),
    drag: 0.96,
    size: 1,
    life: 0.24 + Math.random() * 0.18,
    maxLife: 0.42,
    color: useSpike ? spikeCol : playerCol,
  });
}

export function spawnDeathShatter(cx, cy, color = '#33ff88', options = {}) {
  const mutilation = Math.max(0, options.mutilation || 0);
  const cause = options.cause || 'spike';
  const spikeColor = options.spikeColor || '#ff3355';

  spawnShockwaveRing(
    cx,
    cy,
    cause === 'sweeper' ? '#ffffff' : spikeColor,
    14 + Math.min(12, mutilation),
    0.22
  );

  const count = 16 + Math.min(18, mutilation);
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const speed = 55 + Math.random() * (95 + Math.min(45, mutilation * 3));
    const isHeavyChunk = i % 3 === 0 || (mutilation >= 8 && i % 2 === 0);
    const size = isHeavyChunk ? 2 : 1;
    const isWound = i % 5 === 1 || (mutilation >= 5 && i % 3 === 1);
    pushParticle({
      mode: isHeavyChunk ? 'debris' : 'burst',
      x: cx + (Math.random() - 0.5) * 5,
      y: cy + (Math.random() - 0.5) * 5,
      vx:
        cause === 'sweeper'
          ? Math.cos(angle) * speed * 1.25
          : Math.cos(angle) * speed,
      vy:
        cause === 'spike'
          ? Math.sin(angle) * speed - 28
          : Math.sin(angle) * speed - 16,
      gravity: 190,
      drag: 0.94,
      size,
      life: 0.28 + Math.random() * 0.18,
      maxLife: 0.46,
      color: i % 4 === 0 ? '#ffffff' : isWound ? spikeColor : color,
    });
  }
}

export function spawnGhostStampFx(box, color = '#33ff88') {
  const cx = box.x + box.w * 0.5;
  const cy = box.y + box.h * 0.5;
  spawnShockwaveRing(cx, cy, color, 15, 0.22);
  const corners = [
    [box.x, box.y],
    [box.x + box.w - 1, box.y],
    [box.x, box.y + box.h - 1],
    [box.x + box.w - 1, box.y + box.h - 1],
  ];
  for (let i = 0; i < corners.length; i++) {
    const [kx, ky] = corners[i];
    const dx = kx - cx;
    const dy = ky - cy;
    pushParticle({
      mode: 'float',
      x: kx,
      y: ky,
      vx: dx * 3.5,
      vy: dy * 3.5,
      size: 2,
      life: 0.18,
      maxLife: 0.18,
      color: '#ffffff',
    });
  }
}

export function spawnPlateFx(plate, pressed) {
  const cx = plate.x + plate.w * 0.5;
  const baseY = plate.y + plate.h - 2;
  const col = pressed ? '#33ff88' : '#ff5577';
  for (let i = 0; i < 6; i++) {
    pushParticle({
      mode: 'burst',
      x: cx + (Math.random() - 0.5) * 8,
      y: baseY,
      vx: (Math.random() - 0.5) * 44,
      vy: pressed ? -(20 + Math.random() * 28) : -(10 + Math.random() * 16),
      gravity: 120,
      drag: 0.92,
      size: 1,
      life: 0.18 + Math.random() * 0.08,
      maxLife: 0.26,
      color: i % 2 === 0 ? '#ffffff' : col,
    });
  }
}

export function spawnDoorFx(door, open) {
  const cx = door.x + door.w * 0.5;
  const cy = door.y + door.h * 0.5;
  const col = open ? '#33ff88' : '#ff5577';
  if (open) {
    spawnShockwaveRing(cx, cy, col, 13, 0.2);
  }
  for (let i = 0; i < 8; i++) {
    pushParticle({
      mode: 'float',
      x: cx + (Math.random() - 0.5) * 6,
      y: door.y + 2 + Math.random() * (door.h - 4),
      vx: (Math.random() - 0.5) * (open ? 60 : 28),
      vy: (Math.random() - 0.5) * 32,
      size: i % 3 === 0 ? 2 : 1,
      life: 0.2 + Math.random() * 0.1,
      maxLife: 0.3,
      color: i % 2 === 0 ? '#ffffff' : col,
    });
  }
}

export function spawnFilePickupFx(cx, cy) {
  spawnShockwaveRing(cx, cy, '#ffbe55', 18, 0.3);
  for (let i = 0; i < 14; i++) {
    const angle = (Math.PI * 2 * i) / 14;
    const speed = 28 + Math.random() * 48;
    pushParticle({
      mode: 'float',
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 12,
      size: i % 3 === 0 ? 2 : 1,
      life: 0.28 + Math.random() * 0.16,
      maxLife: 0.44,
      color: i % 2 === 0 ? '#ffffff' : '#ffbe55',
    });
  }
}

export function spawnTerminalSiphonFx(player, terminal) {
  const sx = player.x + player.w * 0.5 + (Math.random() - 0.5) * 4;
  const sy = player.y + player.h * 0.5 + (Math.random() - 0.5) * 4;
  const tx = terminal.x + terminal.w * 0.5;
  const ty = terminal.y + terminal.h * 0.5;
  pushParticle({
    mode: 'converge',
    x: sx,
    y: sy,
    startX: sx,
    startY: sy,
    targetX: tx,
    targetY: ty,
    size: 1,
    elapsed: 0,
    life: 0.22,
    maxLife: 0.22,
    color: Math.random() < 0.5 ? '#ff5577' : '#33ff88',
  });
}

export function spawnChaserAsh(chaserX, palette) {
  if (chaserX <= 2 || Math.random() > 0.45) {
    return;
  }
  pushParticle({
    mode: 'float',
    x: Math.max(1, chaserX + (Math.random() - 0.5) * 4),
    y: 12 + Math.random() * 156,
    vx: 10 + Math.random() * 24,
    vy: (Math.random() - 0.5) * 18,
    size: Math.random() < 0.25 ? 2 : 1,
    life: 0.25 + Math.random() * 0.2,
    maxLife: 0.45,
    color: Math.random() < 0.55 ? palette.spike : '#ffbe55',
  });
}

export function spawnAmbientMote(width, height, color, chaos = 0) {
  const highChaos = chaos >= 50;
  pushParticle({
    mode: 'float',
    x: 16 + Math.random() * (width - 32),
    y: 14 + Math.random() * (height - 28),
    vx: (Math.random() - 0.5) * (highChaos ? 14 : 6),
    vy: -(4 + Math.random() * (highChaos ? 12 : 6)),
    size: 1,
    life: 0.8 + Math.random() * 0.9,
    maxLife: 1.7,
    color,
  });
}

export function spawnExitResolveBurst(cx, cy, color = '#33ff88') {
  spawnShockwaveRing(cx, cy, '#ffffff', 20, 0.28);
  const count = 18;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
    const speed = 40 + Math.random() * 85;
    pushParticle({
      mode: 'burst',
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      gravity: 180,
      drag: 0.94,
      size: i % 2 === 0 ? 2 : 1,
      life: 0.35 + Math.random() * 0.15,
      maxLife: 0.5,
      color: i % 3 === 0 ? '#ffffff' : color,
    });
  }
}

export function spawnReformParticles(
  targetX,
  targetY,
  duration,
  color = '#33ff88',
  mutilation = 0
) {
  const count = 16 + Math.min(8, Math.floor(mutilation / 2));
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
    const radius = 18 + Math.random() * 14;
    const startX = targetX + Math.cos(angle) * radius;
    const startY = targetY + Math.sin(angle) * radius;
    const isScar = mutilation >= 3 && i % 4 === 1;
    pushParticle({
      mode: 'converge',
      x: startX,
      y: startY,
      startX,
      startY,
      targetX,
      targetY,
      size: i % 3 === 0 ? 2 : 1,
      elapsed: 0,
      life: duration,
      maxLife: duration,
      color: isScar ? '#ff3355' : i % 4 === 0 ? '#d9ffea' : color,
    });
  }
}

export function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    if (p.mode === 'converge') {
      p.elapsed = Math.min(p.maxLife, p.elapsed + dt);
      const t = p.elapsed / p.maxLife;
      const ease = t * t;
      p.x = p.startX + (p.targetX - p.startX) * ease;
      p.y = p.startY + (p.targetY - p.startY) * ease;
      if (p.elapsed >= p.maxLife) {
        particles.splice(i, 1);
      }
    } else if (p.mode === 'ring' || p.mode === 'afterimage') {
      p.elapsed += dt;
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
      }
    } else if (p.mode === 'float') {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
      }
    } else {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= p.drag ?? 0.94;
      p.vy += (p.gravity ?? 180) * dt;
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
      }
    }
  }
}

export function drawParticles(ctx) {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (p.mode === 'ring') {
      const t = Math.min(1, p.elapsed / Math.max(0.01, p.maxLife));
      const r = Math.round(p.startR + (p.maxR - p.startR) * (1 - (1 - t) * (1 - t)));
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 1;
      ctx.strokeRect(
        Math.round(p.x - r) + 0.5,
        Math.round(p.y - r) + 0.5,
        r * 2 - 1,
        r * 2 - 1
      );
      ctx.restore();
    } else if (p.mode === 'afterimage') {
      const t = Math.max(0, p.life / Math.max(0.01, p.maxLife));
      ctx.save();
      ctx.globalAlpha = t * 0.45;
      for (let j = 0; j < p.pixels.length; j++) {
        const px = p.pixels[j];
        if (px.role === 'core' || px.role === 'crack') {
          continue;
        }
        ctx.fillStyle = px.role === 'wound' ? p.woundColor : p.color;
        ctx.fillRect(p.x + px.x, p.y + px.y, 1, 1);
      }
      ctx.restore();
    } else {
      const alpha =
        p.mode === 'float'
          ? Math.max(0, Math.min(1, p.life / Math.max(0.01, p.maxLife))) * 0.8
          : 1;
      if (alpha < 0.99) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        ctx.restore();
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
    }
  }
}
