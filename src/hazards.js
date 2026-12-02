import {getActiveState, getHazardSpeedMultiplier} from './bounce.js';

const DEFAULT_BPM = 120;
let beatTime = 0;
let beatClockProvider = null;

export function setBeatClockProvider(providerFn) {
  beatClockProvider = typeof providerFn === 'function' ? providerFn : null;
}

export function advanceBeatClock(dt) {
  beatTime += dt;
}

export function setBeatTime(seconds) {
  beatTime = seconds;
}

export function getBeatTime() {
  return beatTime;
}

export function resetBeatClock() {
  beatTime = 0;
}

export function getBeatState() {
  if (beatClockProvider) {
    return beatClockProvider();
  }
  const beatsPerSecond = DEFAULT_BPM / 60;
  const totalBeats = beatTime * beatsPerSecond;
  const beatIndex = Math.floor(totalBeats);
  const beatPhase = totalBeats - beatIndex;
  return {
    bpm: DEFAULT_BPM,
    totalBeats,
    beatIndex,
    beatPhase,
  };
}

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export class Sweeper {
  constructor(x, y, options = {}) {
    this.startX = x;
    this.x = x;
    this.y = y - 6;
    this.w = 4;
    this.h = 28;
    this.speed = options.speed ?? 72;
    this.startDir = options.dir ?? 1;
    const reversed = Boolean(getActiveState().hazards.reverseSweepers);
    this.dir = reversed ? -this.startDir : this.startDir;
    this.minX = options.minX ?? 16;
    this.maxX = options.maxX ?? 304 - this.w;
    this.pulse = 0;
  }

  reset() {
    const reversed = Boolean(getActiveState().hazards.reverseSweepers);
    this.x = this.startX;
    this.dir = reversed ? -this.startDir : this.startDir;
    this.pulse = 0;
  }

  update(dt, world) {
    this.pulse += dt;
    this.bouncedThisStep = false;
    const step = this.speed * getHazardSpeedMultiplier() * this.dir * dt;
    const nextX = this.x + step;

    if (nextX <= this.minX) {
      this.x = this.minX;
      this.dir = 1;
      this.bouncedThisStep = true;
    } else if (nextX >= this.maxX) {
      this.x = this.maxX;
      this.dir = -1;
      this.bouncedThisStep = true;
    } else if (world && world.isSolidAtPoint) {
      const checkX = this.dir > 0 ? nextX + this.w : nextX;
      if (world.isSolidAtPoint(checkX, this.y + this.h * 0.5)) {
        this.dir *= -1;
        this.bouncedThisStep = true;
      } else {
        this.x = nextX;
      }
    } else {
      this.x = nextX;
    }
  }

  collides(player) {
    return rectsOverlap(
      this.x,
      this.y,
      this.w,
      this.h,
      player.x,
      player.y,
      player.w,
      player.h
    );
  }

  draw(ctx, palette) {
    const px = Math.round(this.x);
    const py = Math.round(this.y);

    // High-contrast outer laser glow + bright core line
    ctx.fillStyle = palette.spike;
    ctx.fillRect(px, py, this.w, this.h);

    ctx.fillStyle = palette.spikeTip;
    ctx.fillRect(px + 1, py + 1, 2, this.h - 2);

    // Emitter caps
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px - 1, py, this.w + 2, 2);
    ctx.fillRect(px - 1, py + this.h - 2, this.w + 2, 2);
  }
}

export class Flicker {
  constructor(x, y, phase = 0) {
    this.x = x;
    this.y = y;
    this.w = 16;
    this.h = 6;
    this.phase = phase;
    this.active = true;
    this.suppressed = false;
    this.warning = false;
  }

  update(_dt, player) {
    const {beatIndex, beatPhase} = getBeatState();
    const nextActive = beatIndex % 2 === this.phase;
    this.warning = nextActive && beatPhase > 0.72;

    if (nextActive && !this.active && player && this.overlaps(player)) {
      this.suppressed = true;
    }

    this.active = nextActive;

    if (this.suppressed && (!player || !this.overlaps(player))) {
      this.suppressed = false;
    }
  }

  overlaps(player) {
    return rectsOverlap(
      this.x,
      this.y,
      this.w,
      this.h,
      player.x,
      player.y,
      player.w,
      player.h
    );
  }

  isSolid() {
    return this.active && !this.suppressed;
  }

  collides(player) {
    return this.isSolid() && this.overlaps(player);
  }

  draw(ctx, palette) {
    if (this.active) {
      const flashOff = this.warning && Math.floor(beatTime * 24) % 2 === 0;
      ctx.fillStyle = flashOff ? palette.wall : palette.edge;
      ctx.fillRect(this.x, this.y, this.w, this.h);

      ctx.fillStyle = palette.bg;
      ctx.fillRect(this.x + 2, this.y + 2, this.w - 4, 2);
    } else {
      ctx.strokeStyle = palette.edge;
      ctx.globalAlpha = 0.35;
      ctx.strokeRect(this.x + 0.5, this.y + 0.5, this.w - 1, this.h - 1);
      ctx.globalAlpha = 1;
    }
  }
}

export class Pad {
  static LAUNCH_VELOCITY = 375;
  static DOWN_BOOST_VELOCITY = 550;

  constructor(x, y, options = {}) {
    this.downward = Boolean(options.downward);
    this.x = this.downward ? x + 1 : x + 2;
    this.y = this.downward ? y : y + 10;
    this.w = this.downward ? 14 : 12;
    this.h = this.downward ? 7 : 6;
    this.cooldown = 0;
    this.flashTimer = 0;
  }

  update(dt) {
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - dt);
    }
    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
    }
  }

  collides(player) {
    if (this.cooldown > 0) {
      return false;
    }
    return rectsOverlap(
      this.x,
      this.y,
      this.w,
      this.h,
      player.x,
      player.y,
      player.w,
      player.h
    );
  }

  launch(player, gravitySign, maxDashes) {
    if (this.downward) {
      player.vy = Pad.DOWN_BOOST_VELOCITY;
    } else {
      const dirSign = getActiveState().world.reversePads ? -1 : 1;
      player.vy = -Pad.LAUNCH_VELOCITY * gravitySign * dirSign;
    }
    player.grounded = false;
    player.coyoteTimer = 0;
    player.dashTimer = 0;
    player.dashesLeft = maxDashes;
    this.cooldown = 0.12;
    this.flashTimer = 0.18;
  }

  draw(ctx, palette) {
    const compressed = this.flashTimer > 0.08 ? 2 : 0;
    if (this.downward) {
      // Ceiling-mounted downward gravity booster / trampoline
      ctx.fillStyle = palette.wall;
      ctx.fillRect(this.x, this.y, this.w, 3);

      ctx.fillStyle = this.flashTimer > 0 ? '#ffffff' : palette.edge;
      ctx.fillRect(this.x, this.y + 4 - compressed, this.w, 2);

      // Animated downward chevron indicator
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(this.x + 5, this.y + 7 - compressed, 4, 1);
      ctx.fillRect(this.x + 6, this.y + 8 - compressed, 2, 1);
      ctx.fillStyle = palette.edge;
      ctx.fillRect(this.x + 6, this.y + 10 - compressed, 2, 1);
      return;
    }

    const reversed = Boolean(getActiveState().world.reversePads);
    ctx.fillStyle = palette.wall;
    ctx.fillRect(this.x, this.y + 3, this.w, 3);

    ctx.fillStyle = this.flashTimer > 0 ? '#ffffff' : palette.edge;
    ctx.fillRect(this.x, this.y + compressed, this.w, 2);

    // Directional chevron indicator (inverted when pads_reverse is active)
    ctx.fillStyle = '#ffffff';
    if (reversed) {
      ctx.fillRect(this.x + 4, this.y - 3 + compressed, 4, 1);
      ctx.fillRect(this.x + 5, this.y - 2 + compressed, 2, 1);
    } else {
      ctx.fillRect(this.x + 5, this.y - 3 + compressed, 2, 1);
      ctx.fillRect(this.x + 4, this.y - 2 + compressed, 4, 1);
    }
  }
}

export function getGhostChaserDelay(world) {
  if (!world || world.ghostMode !== 'solid' || !Array.isArray(world.ghosts)) {
    return 0;
  }
  return world.ghosts.length * 1.0;
}

export class ChaserWall {
  constructor(startX = -12, speed = 32) {
    this.startX = startX;
    this.x = startX;
    this.speed = speed;
    this.time = 0;
    this.delayRemaining = 0;
    this.manualFreeze = 0;
  }

  reset(ghostDelay = 0) {
    this.x = this.startX;
    this.time = 0;
    this.delayRemaining = Math.max(0, ghostDelay);
    this.manualFreeze = 0;
  }

  pause(seconds) {
    this.manualFreeze = Math.max(this.manualFreeze, seconds);
  }

  update(dt) {
    this.time += dt;
    if (this.manualFreeze > 0) {
      this.manualFreeze = Math.max(0, this.manualFreeze - dt);
      return;
    }
    if (this.delayRemaining > 0) {
      this.delayRemaining = Math.max(0, this.delayRemaining - dt);
      return;
    }
    this.x += this.speed * getHazardSpeedMultiplier() * dt;
  }

  collides(player) {
    return player.x < this.x;
  }

  draw(ctx, palette) {
    const delayed = this.delayRemaining > 0 || this.manualFreeze > 0;
    if (this.x <= 0 && !delayed) {
      return;
    }
    const edgeX = Math.max(1, Math.round(this.x));

    // Deletion zone behind the wall
    if (edgeX > 2) {
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, Math.max(0, edgeX - 2), 180);
    }

    // Glitchy deletion front stripes
    for (let y = 0; y < 180; y += 6) {
      const jitter = delayed
        ? 0
        : Math.round(Math.sin(y * 0.9 + this.time * 28) * 2);
      ctx.fillStyle = delayed
        ? '#ffbe55'
        : (y / 6) % 2 === 0
          ? palette.spike
          : palette.spikeTip;
      ctx.fillRect(Math.max(0, edgeX - 3 + jitter), y, 3, 4);
    }

    ctx.fillStyle = delayed ? '#ffbe55' : '#ffffff';
    ctx.fillRect(edgeX, 0, 1, 180);
  }
}

export function stepHazards(world, player, dt, options = {}) {
  if (options.advanceBeat) {
    advanceBeatClock(dt);
  }
  for (let i = 0; i < world.sweepers.length; i++) {
    world.sweepers[i].update(dt, world);
  }
  for (let i = 0; i < world.flickers.length; i++) {
    world.flickers[i].update(dt, player);
  }
  for (let i = 0; i < world.pads.length; i++) {
    world.pads[i].update(dt);
  }
  if (world.chaser) {
    world.chaser.update(dt);
  }
}

export function resetHazardEntities(world) {
  for (let i = 0; i < world.sweepers.length; i++) {
    world.sweepers[i].reset();
  }
  if (world.chaser) {
    world.chaser.reset(getGhostChaserDelay(world));
  }
}
