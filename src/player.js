import {
  playDash,
  playJump,
  playLand,
  playNoDash,
  playPad,
  playStep,
  playWallBump,
} from './audio/sfx.js';
import {
  getActiveState,
  getPhysicsModifiers,
  recomputeActivePhysicsState,
} from './bounce.js';
import {getMutilationPixelGrid} from './mutilation.js';
import {BASE_PHYSICS} from './traits.js';
import {
  GRID_OFFSET_Y,
  TILE_SIZE,
  overlapsWorldSolid,
} from './world.js';

export const PHYSICS = BASE_PHYSICS;

export function createPlayer(spawn) {
  return {
    x: spawn.x,
    y: spawn.y,
    w: PHYSICS.size,
    h: PHYSICS.size,
    vx: 0,
    vy: 0,
    grounded: false,
    coyoteTimer: 0,
    dashesLeft: 1,
    dashTimer: 0,
    facing: 1,
    gravitySign: 1,
    gravityFlipOverride: false,
    prevJumpHeld: false,
    mutilation: 0,
    lastCause: null,
    shudderTimer: 0,
    stepTimer: 0,
    padCombo: 0,
  };
}

export function resetPlayer(player, spawn) {
  const mods = recomputeActivePhysicsState();
  player.x = spawn.x;
  player.y = spawn.y;
  player.vx = 0;
  player.vy = 0;
  player.grounded = false;
  player.coyoteTimer = 0;
  player.dashesLeft = mods.maxDashes;
  player.dashTimer = 0;
  player.facing = 1;
  player.gravityFlipOverride = false;
  player.gravitySign = mods.gravitySign;
  player.prevJumpHeld = false;
  player.shudderTimer = 0;
  player.stepTimer = 0;
  player.padCombo = 0;
}

export function flipPlayerGravity(player) {
  if (!player) {
    return 1;
  }
  player.gravityFlipOverride = !player.gravityFlipOverride;
  player.gravitySign = -(player.gravitySign || 1);
  player.grounded = false;
  player.coyoteTimer = 0;
  player.vy = player.gravitySign * 42;
  return player.gravitySign;
}

export function resetPlayerGravityOverride(player) {
  if (!player) {
    return;
  }
  player.gravityFlipOverride = false;
}

function approach(current, target, maxDelta) {
  if (current < target) {
    return Math.min(current + maxDelta, target);
  }
  if (current > target) {
    return Math.max(current - maxDelta, target);
  }
  return target;
}

function getEffectiveGravitySign(player, world, mods) {
  const baseSign = player.gravityFlipOverride ? -mods.gravitySign : mods.gravitySign;
  if (world && world.dualLayer) {
    const splitY = Number.isFinite(world.splitY) ? world.splitY : 84;
    const py = player.y + player.h * 0.5;
    if (py >= splitY) {
      return -baseSign;
    }
  }
  return baseSign;
}

function resolveAxisY(player, world, mods, gravitySign) {
  const stepDir = player.vy > 0 ? 1 : -1;

  if (overlapsWorldSolid(world, player.x, player.y, player.w, player.h)) {
    let snapped = false;
    for (let i = 0; i < world.flickers.length; i++) {
      const f = world.flickers[i];
      if (
        f.isSolid() &&
        player.x < f.x + f.w &&
        player.x + player.w > f.x &&
        player.y < f.y + f.h &&
        player.y + player.h > f.y
      ) {
        if (stepDir > 0) {
          player.y = f.y - player.h;
          if (gravitySign > 0) {
            player.grounded = true;
            player.dashesLeft = mods.maxDashes;
          }
        } else {
          player.y = f.y + f.h;
          if (gravitySign < 0) {
            player.grounded = true;
            player.dashesLeft = mods.maxDashes;
          }
        }
        snapped = true;
        break;
      }
    }

    if (!snapped && Array.isArray(world.windows)) {
      for (let i = 0; i < world.windows.length; i++) {
        const win = world.windows[i];
        if (
          !win.closed &&
          player.x < win.x + win.w &&
          player.x + player.w > win.x &&
          player.y < win.y + win.h &&
          player.y + player.h > win.y
        ) {
          if (stepDir > 0) {
            player.y = win.y - player.h;
            if (gravitySign > 0) {
              player.grounded = true;
              player.dashesLeft = mods.maxDashes;
            }
          } else {
            player.y = win.y + win.h;
            if (gravitySign < 0) {
              player.grounded = true;
              player.dashesLeft = mods.maxDashes;
            }
          }
          snapped = true;
          break;
        }
      }
    }

    if (!snapped) {
      if (stepDir > 0) {
        const bottomTile = Math.floor(
          (player.y + player.h - 0.001 - GRID_OFFSET_Y) / TILE_SIZE
        );
        player.y = GRID_OFFSET_Y + bottomTile * TILE_SIZE - player.h;
        if (gravitySign > 0) {
          player.grounded = true;
          player.dashesLeft = mods.maxDashes;
        }
      } else {
        const topTile = Math.floor((player.y - GRID_OFFSET_Y) / TILE_SIZE);
        player.y = GRID_OFFSET_Y + (topTile + 1) * TILE_SIZE;
        if (gravitySign < 0) {
          player.grounded = true;
          player.dashesLeft = mods.maxDashes;
        }
      }
    }
    player.vy = 0;
  }
}

export function updatePlayer(player, world, dt, input = {}) {
  const mods = getPhysicsModifiers();
  const wasGrounded = player.grounded;
  const mut = player.mutilation || 0;
  const gravitySign = getEffectiveGravitySign(player, world, mods);
  player.gravitySign = gravitySign;
  if (player.shudderTimer > 0) {
    player.shudderTimer = Math.max(0, player.shudderTimer - dt);
  }

  const rawMoveX =
    typeof input.moveX === 'number'
      ? input.moveX
      : (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const moveX = mods.mirroredControls ? -rawMoveX : rawMoveX;
  const jumpPressed = Boolean(input.jump ?? input.jumpBuffered);
  const dashPressed = Boolean(input.dash ?? input.dashBuffered);
  const jumpHeld = Boolean(input.jumpHeld);
  const jumpReleased =
    input.jumpReleased !== undefined
      ? Boolean(input.jumpReleased)
      : Boolean(player.prevJumpHeld && !jumpHeld);

  let jumped = false;
  let dashed = false;
  let dashFailed = false;
  let landed = false;
  let impactVy = 0;
  let padLaunched = false;
  let padReversed = false;
  let padDownward = false;
  let wallBumped = false;
  let wallBumpDir = 0;
  let doorBumped = null;
  let doorBumpDash = false;
  let ceilingBonked = false;
  let stepped = false;

  if (moveX !== 0 && player.dashTimer <= 0) {
    player.facing = moveX;
  }

  const canUseDash = Boolean(getActiveState().rules.freeDash) || player.dashesLeft > 0;
  if (dashPressed && player.dashTimer <= 0) {
    if (canUseDash) {
      if (!getActiveState().rules.freeDash) {
        player.dashesLeft -= 1;
      }
      player.dashTimer = mods.dashDuration;
      player.vx = player.facing * mods.dashSpeed;
      player.vy = 0;
      dashed = true;
      if (mut >= 4) {
        player.shudderTimer = Math.max(player.shudderTimer, 0.14);
      }
      playDash(mut);
    } else {
      dashFailed = true;
      playNoDash();
    }
  }

  if (player.dashTimer > 0) {
    player.dashTimer = Math.max(0, player.dashTimer - dt);
    if (player.dashTimer === 0) {
      player.vx = player.facing * mods.dashEndSpeed;
    }
  } else {
    const targetVx = moveX * mods.moveSpeed;
    const gAccel = mods.groundAccel;
    const gDecel = mods.groundDecel;
    const accel = player.grounded
      ? moveX !== 0
        ? gAccel
        : gDecel
      : moveX !== 0
        ? mods.airAccel
        : mods.airDecel;
    player.vx = approach(player.vx, targetVx, accel * dt);

    if (player.grounded) {
      player.coyoteTimer = mods.coyoteTime;
    } else if (player.coyoteTimer > 0) {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }

    if (jumpPressed && player.coyoteTimer > 0) {
      player.vy = mods.jumpVelocity * mods.jumpScale * gravitySign;
      player.grounded = false;
      player.coyoteTimer = 0;
      jumped = true;
      playJump(mut);
    }

    if (jumpReleased && player.vy * gravitySign < 0) {
      player.vy *= mods.jumpCutMultiplier;
    }

    const grav = mods.gravity * mods.gravityScale * gravitySign;
    player.vy += grav * dt;
    if (gravitySign > 0) {
      player.vy = Math.min(player.vy, mods.maxFallSpeed);
    } else {
      player.vy = Math.max(player.vy, -mods.maxFallSpeed);
    }
  }

  const prevVx = player.vx;
  player.x += player.vx * dt;
  if (overlapsWorldSolid(world, player.x, player.y, player.w, player.h)) {
    if (Math.abs(prevVx) >= 40 && Array.isArray(world.doors)) {
      for (let i = 0; i < world.doors.length; i++) {
        const d = world.doors[i];
        if (
          !d.open &&
          player.x < d.x + d.w &&
          player.x + player.w > d.x &&
          player.y < d.y + d.h &&
          player.y + player.h > d.y
        ) {
          doorBumped = d;
          doorBumpDash = player.dashTimer > 0;
          break;
        }
      }
    }
    let xResolved = false;
    if (Array.isArray(world.windows)) {
      for (let i = 0; i < world.windows.length; i++) {
        const win = world.windows[i];
        if (
          !win.closed &&
          player.x < win.x + win.w &&
          player.x + player.w > win.x &&
          player.y < win.y + win.h &&
          player.y + player.h > win.y
        ) {
          if (player.vx > 0) {
            player.x = win.x - player.w;
          } else if (player.vx < 0) {
            player.x = win.x + win.w;
          }
          xResolved = true;
          break;
        }
      }
    }
    if (!xResolved) {
      if (player.vx > 0) {
        const rightTile = Math.floor((player.x + player.w - 0.001) / TILE_SIZE);
        player.x = rightTile * TILE_SIZE - player.w;
      } else if (player.vx < 0) {
        const leftTile = Math.floor(player.x / TILE_SIZE);
        player.x = (leftTile + 1) * TILE_SIZE;
      }
    }
    if (Math.abs(prevVx) >= 90) {
      wallBumped = true;
      wallBumpDir = prevVx > 0 ? 1 : -1;
      if (mut >= 4) {
        player.shudderTimer = Math.max(player.shudderTimer, 0.12);
      }
      if (!doorBumped) {
        playWallBump(mut);
      }
    }
    player.vx = 0;
  }

  const prevVy = player.vy;
  player.y += player.vy * dt;
  player.grounded = false;
  if (player.vy !== 0) {
    resolveAxisY(player, world, mods, gravitySign);
  }

  if (gravitySign > 0 && prevVy <= -140 && player.vy === 0 && !player.grounded) {
    ceilingBonked = true;
  }

  if (!wasGrounded && player.grounded) {
    landed = true;
    player.padCombo = 0;
    impactVy = Math.abs(prevVy);
    if (impactVy >= 160 && mut >= 3) {
      player.shudderTimer = Math.max(player.shudderTimer, 0.16);
    }
    playLand(impactVy, mut);
  }

  if (player.grounded && Math.abs(player.vx) > 42) {
    player.stepTimer -= dt;
    if (player.stepTimer <= 0) {
      player.stepTimer = 0.16;
      stepped = true;
      playStep(mut);
    }
  } else {
    player.stepTimer = 0.04;
  }

  for (let i = 0; i < world.pads.length; i++) {
    const pad = world.pads[i];
    if (pad.collides(player)) {
      pad.launch(player, gravitySign, mods.maxDashes);
      padLaunched = true;
      padDownward = padDownward || Boolean(pad.downward);
      padReversed = !pad.downward && Boolean(getActiveState().world.reversePads);
      playPad(mut, Boolean(pad.downward), player.padCombo || 0);
      player.padCombo = (player.padCombo || 0) + 1;
    }
  }

  player.prevJumpHeld = jumpHeld;
  return {
    jumped,
    dashed,
    dashFailed,
    landed,
    impactVy,
    padLaunched,
    padReversed,
    padDownward,
    padCombo: player.padCombo || 0,
    wallBumped,
    wallBumpDir,
    doorBumped,
    doorBumpDash,
    ceilingBonked,
    stepped,
  };
}

export function drawPlayer(ctx, player, palette, flash = false, options = {}) {
  const px = Math.round(player.x);
  const py = Math.round(player.y);
  const mut = options.mutilation ?? player.mutilation ?? 0;
  const lastCause = options.lastCause ?? player.lastCause ?? null;
  const time = options.time ?? 0;
  const reduceEffects = Boolean(options.reduceEffects);

  if (flash) {
    const jitterX =
      reduceEffects ? 0 : Math.round(Math.sin(time * 95) * (1 + Math.min(2, mut * 0.15)));
    if (mut <= 0) {
      ctx.fillStyle = palette.spike;
      ctx.fillRect(px + jitterX, py, player.w, player.h);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + jitterX + 2, py + 2, 4, 4);
      return;
    }
    const {pixels} = getMutilationPixelGrid(mut, lastCause);
    for (let i = 0; i < pixels.length; i++) {
      const cell = pixels[i];
      const rowJit =
        !reduceEffects && cell.y % 2 === 0 ? jitterX : -jitterX;
      ctx.fillStyle = cell.role === 'core' ? '#ffffff' : palette.spike;
      ctx.fillRect(px + cell.x + rowJit, py + cell.y, 1, 1);
    }
    return;
  }

  const bodyColor = player.dashTimer > 0 ? palette.playerDash : palette.player;
  const freeDash = Boolean(getActiveState().rules.freeDash);
  const hasDashEye = freeDash || player.dashesLeft > 0 || player.dashTimer > 0;

  if (mut <= 0) {
    ctx.fillStyle = bodyColor;
    ctx.fillRect(px, py, player.w, player.h);

    ctx.fillStyle = palette.playerCore;
    ctx.fillRect(px + 2, py + 2, 4, 4);

    if (hasDashEye) {
      ctx.fillStyle =
        freeDash || player.dashesLeft >= 2 ? '#ffffff' : palette.playerEye;
      const eyeX = player.facing >= 0 ? px + 4 : px + 2;
      const eyeY = player.gravitySign < 0 ? py + 2 : py + 3;
      ctx.fillRect(eyeX, eyeY, 2, 2);
    }
    return;
  }

  const {profile, pixels} = getMutilationPixelGrid(mut, lastCause);
  const shudderBoost = player.shudderTimer > 0 ? 1 : 0;
  const glitchTick =
    !reduceEffects &&
    (shudderBoost > 0 ||
      (profile.shearStrength > 0 &&
        Math.sin(time * (23 + mut * 1.4)) > 0.88 - profile.shearStrength * 0.25));
  const splitRow = Math.floor(time * 17) % 8;

  // Faint 1px hitbox corner anchors once Echo loses corners so precision jumps stay fair
  if (profile.showCornerAnchors) {
    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = palette.edge;
    ctx.fillRect(px, py, 1, 1);
    ctx.fillRect(px + 7, py, 1, 1);
    ctx.fillRect(px, py + 7, 1, 1);
    ctx.fillRect(px + 7, py + 7, 1, 1);
    ctx.restore();
  }

  for (let i = 0; i < pixels.length; i++) {
    const cell = pixels[i];
    let ox = 0;
    if (glitchTick && (cell.y === splitRow || cell.y === (splitRow + 3) % 8)) {
      ox = cell.y % 2 === 0 ? 1 : -1;
    }

    if (cell.role === 'wound') {
      const flickerWhite =
        !reduceEffects &&
        profile.glitchIntensity > 0.35 &&
        Math.sin(time * 41 + cell.x * 3 + cell.y * 5) > 0.86;
      ctx.fillStyle = flickerWhite ? '#ffffff' : palette.spike;
    } else if (cell.role === 'crack') {
      ctx.fillStyle = palette.bg;
    } else if (cell.role === 'core') {
      ctx.fillStyle = palette.playerCore;
    } else {
      ctx.fillStyle = bodyColor;
    }
    ctx.fillRect(px + cell.x + ox, py + cell.y, 1, 1);
  }

  // Detached floating pixel shards around heavily mutilated Echo
  if (profile.detachedShardCount > 0 && !reduceEffects) {
    const shardOffsets = [
      [-1, 1],
      [8, 5],
      [2, -1],
      [6, 8],
    ];
    for (let s = 0; s < profile.detachedShardCount; s++) {
      const [bx, by] = shardOffsets[s];
      const bob = Math.round(Math.sin(time * 9 + s * 2.3) * 0.8);
      ctx.fillStyle = s % 2 === 0 ? palette.spike : bodyColor;
      ctx.fillRect(px + bx, py + by + bob, 1, 1);
    }
  }

  if (hasDashEye) {
    const eyeBlinkOut =
      !reduceEffects &&
      profile.eyeDamaged &&
      Math.sin(time * 31) > 0.84;
    if (!eyeBlinkOut) {
      const eyeRed = profile.eyeDamaged && Math.sin(time * 13) > 0.55;
      ctx.fillStyle = eyeRed
        ? palette.spike
        : freeDash || player.dashesLeft >= 2
          ? '#ffffff'
          : palette.playerEye;
      const eyeX = player.facing >= 0 ? px + 4 : px + 2;
      const eyeY = player.gravitySign < 0 ? py + 2 : py + 3;
      ctx.fillRect(eyeX, eyeY, profile.eyeSize, profile.eyeSize);
    }
  }
}
