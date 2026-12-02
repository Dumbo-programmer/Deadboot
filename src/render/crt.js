import {getBounceMeter} from '../bounce.js';

export const MAX_SHAKE_AMPLITUDE = 4.5;

export const crtSettings = {
  enabled: true,
  reduceEffects: false,
  shakeLevel: 'full', // 'full' | 'low' | 'off'
  flashReduced: false,
};

const LOGICAL_WIDTH = 320;
const LOGICAL_HEIGHT = 180;
const SCANLINE_THICKNESS = 1; // Thickness of each scanline stripe in logical px

let transientGlitch = 0;
let crtTime = 0;
let shakeTimer = 0;
let shakeDuration = 0.001;
let shakeIntensity = 0;
let flashAlpha = 0;
let flashColor = '#ffffff';
const deathEchoes = [];

// Cached offscreen buffers (zero per-frame allocations)
const bloomCanvas = document.createElement('canvas');
bloomCanvas.width = LOGICAL_WIDTH;
bloomCanvas.height = LOGICAL_HEIGHT;
const bloomCtx = bloomCanvas.getContext('2d');

const rgbCanvas = document.createElement('canvas');
rgbCanvas.width = LOGICAL_WIDTH;
rgbCanvas.height = LOGICAL_HEIGHT;
const rgbCtx = rgbCanvas.getContext('2d');

const vignetteCanvas = document.createElement('canvas');
const vignetteCtx = vignetteCanvas.getContext('2d');

const scanlineCanvas = document.createElement('canvas');
scanlineCanvas.width = LOGICAL_WIDTH;
scanlineCanvas.height = LOGICAL_HEIGHT;
const scanlineCtx = scanlineCanvas.getContext('2d');

function buildScanlines() {
  scanlineCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  scanlineCtx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  const stride = SCANLINE_THICKNESS * 2;
  for (let y = SCANLINE_THICKNESS; y < LOGICAL_HEIGHT; y += stride) {
    scanlineCtx.fillRect(0, y, LOGICAL_WIDTH, SCANLINE_THICKNESS);
  }
}

buildScanlines();

export function getDisplayRect(displayWidth, displayHeight) {
  const targetAspect = LOGICAL_WIDTH / LOGICAL_HEIGHT;
  const canvasAspect = displayWidth / Math.max(1, displayHeight);
  let w = displayWidth;
  let h = displayHeight;
  let x = 0;
  let y = 0;

  if (canvasAspect > targetAspect) {
    w = Math.round(displayHeight * targetAspect);
    x = Math.floor((displayWidth - w) * 0.5);
  } else if (canvasAspect < targetAspect) {
    h = Math.round(displayWidth / targetAspect);
    y = Math.floor((displayHeight - h) * 0.5);
  }

  return {x, y, w, h};
}

export function setCrtEnabled(enabled) {
  crtSettings.enabled = Boolean(enabled);
}

export function isCrtEnabled() {
  return crtSettings.enabled;
}

export function toggleCrtEnabled() {
  crtSettings.enabled = !crtSettings.enabled;
  return crtSettings.enabled;
}

export function setReduceEffects(enabled) {
  crtSettings.reduceEffects = Boolean(enabled);
  if (crtSettings.reduceEffects) {
    resetScreenShake();
  }
}

export function isReduceEffects() {
  return crtSettings.reduceEffects;
}

export function toggleReduceEffects() {
  crtSettings.reduceEffects = !crtSettings.reduceEffects;
  if (crtSettings.reduceEffects) {
    resetScreenShake();
  }
  return crtSettings.reduceEffects;
}

export function setShakeLevel(level) {
  crtSettings.shakeLevel =
    level === 'off' || level === 'low' ? level : 'full';
  if (crtSettings.shakeLevel === 'off') {
    resetScreenShake();
  }
}

export function getShakeLevel() {
  return crtSettings.shakeLevel;
}

export function cycleShakeLevel() {
  const next =
    crtSettings.shakeLevel === 'full'
      ? 'low'
      : crtSettings.shakeLevel === 'low'
        ? 'off'
        : 'full';
  setShakeLevel(next);
  return next;
}

export function setFlashReduced(enabled) {
  crtSettings.flashReduced = Boolean(enabled);
  if (crtSettings.flashReduced) {
    flashAlpha = Math.min(flashAlpha, 0.08);
  }
}

export function isFlashReduced() {
  return Boolean(crtSettings.flashReduced || crtSettings.reduceEffects);
}

export function toggleFlashReduced() {
  setFlashReduced(!crtSettings.flashReduced);
  return crtSettings.flashReduced;
}

function getEffectiveShakeScale() {
  if (crtSettings.reduceEffects || crtSettings.shakeLevel === 'off') {
    return 0;
  }
  return crtSettings.shakeLevel === 'low' ? 0.35 : 1;
}

export function triggerTransientGlitch(amount = 0.8) {
  if (crtSettings.reduceEffects) {
    transientGlitch = Math.min(0.25, Math.max(transientGlitch, amount * 0.25));
    return;
  }
  transientGlitch = Math.min(1.5, Math.max(transientGlitch, amount));
}

export function resetScreenShake() {
  shakeTimer = 0;
  shakeDuration = 0.001;
  shakeIntensity = 0;
}

export function getScreenShakeState() {
  const scale = getEffectiveShakeScale();
  const active = scale > 0 && shakeTimer > 0 && shakeIntensity > 0;
  const decay = active ? shakeTimer / Math.max(0.01, shakeDuration) : 0;
  return {
    active,
    timer: shakeTimer,
    duration: shakeDuration,
    intensity: shakeIntensity,
    currentAmplitude: active ? shakeIntensity * decay : 0,
  };
}

export function getScreenShakeOffset(scale = 1) {
  if (
    getEffectiveShakeScale() <= 0 ||
    shakeTimer <= 0 ||
    shakeIntensity <= 0
  ) {
    return {x: 0, y: 0};
  }
  const decay = shakeTimer / Math.max(0.01, shakeDuration);
  const amp = Math.min(MAX_SHAKE_AMPLITUDE, shakeIntensity * decay) * scale;
  const phase = crtTime + 0.17;
  return {
    x: Math.round(Math.sin(phase * 97) * amp),
    y: Math.round(Math.cos(phase * 83) * amp),
  };
}

export function computeDeathShake(
  deathCount = 1,
  {
    phase = 'impact',
    roomDeaths = 0,
    instability = 0,
    cause = 'spike',
  } = {}
) {
  const safeDeaths = Math.max(
    1,
    Number.isFinite(deathCount) ? Math.floor(deathCount) : 1
  );
  const safeRoomDeaths = Math.max(
    0,
    Number.isFinite(roomDeaths) ? Math.floor(roomDeaths) : 0
  );
  const safeInstability = Math.max(
    0,
    Math.min(100, Number.isFinite(instability) ? instability : 0)
  );

  const deathScale =
    Math.sqrt(safeDeaths - 1) * 0.28 + Math.min(0.95, (safeDeaths - 1) * 0.015);
  const roomScale = Math.min(0.45, Math.max(0, safeRoomDeaths - 1) * 0.06);
  const instabilityScale = (safeInstability / 100) * 0.35;
  const causeBoost =
    cause === 'chaser' ? 0.22 : cause === 'sweeper' ? 0.12 : 0;

  let intensity = 1.0 + deathScale + roomScale + instabilityScale + causeBoost;
  let duration =
    0.14 +
    Math.min(0.14, Math.sqrt(safeDeaths - 1) * 0.028) +
    (safeInstability / 100) * 0.04;

  if (phase === 'shatter') {
    intensity = intensity * 0.8 + 0.2;
    duration = Math.max(0.11, duration * 0.82);
  } else if (phase === 'break') {
    intensity = intensity * 1.18 + 0.45;
    duration = Math.max(0.28, duration + 0.12);
  }

  return {
    intensity: Number(
      Math.min(MAX_SHAKE_AMPLITUDE, Math.max(0.4, intensity)).toFixed(3)
    ),
    duration: Number(Math.min(0.45, Math.max(0.1, duration)).toFixed(3)),
  };
}

export function triggerScreenShake(intensity = 2, duration = 0.16) {
  const shakeScale = getEffectiveShakeScale();
  if (shakeScale <= 0) {
    return false;
  }
  const clampedIntensity = Number(
    Math.min(
      MAX_SHAKE_AMPLITUDE,
      Math.max(0, (Number(intensity) || 0) * shakeScale)
    ).toFixed(3)
  );
  if (clampedIntensity <= 0) {
    return false;
  }
  const clampedDuration = Math.max(0.01, Math.min(0.45, Number(duration) || 0.01));
  if (shakeTimer <= 0) {
    shakeIntensity = clampedIntensity;
    shakeDuration = clampedDuration;
    shakeTimer = clampedDuration;
  } else {
    if (clampedIntensity >= shakeIntensity) {
      shakeIntensity = clampedIntensity;
    }
    if (clampedDuration > shakeTimer) {
      shakeDuration = Math.max(shakeDuration, clampedDuration);
      shakeTimer = clampedDuration;
    }
  }
  return true;
}

export function triggerDeathScreenShake(deathCount = 1, options = {}) {
  const params = computeDeathShake(deathCount, options);
  const active = triggerScreenShake(params.intensity, params.duration);
  const scale = getEffectiveShakeScale();
  return {
    intensity: active ? Number((params.intensity * scale).toFixed(3)) : 0,
    duration: params.duration,
    active,
  };
}

export function triggerScreenFlash(alpha = 0.25, color = '#ffffff') {
  if (isFlashReduced()) {
    flashAlpha = Math.max(flashAlpha, Math.min(0.08, alpha * 0.2));
    flashColor = color === '#ffffff' ? '#263830' : color;
  } else {
    flashAlpha = Math.max(flashAlpha, Math.min(0.45, alpha));
    flashColor = color;
  }
}

export function recordDeathEcho(x, y) {
  deathEchoes.push({x, y});
  if (deathEchoes.length > 3) {
    deathEchoes.shift();
  }
}

export function clearDeathEchoes() {
  deathEchoes.length = 0;
}

export function updateCrt(dt) {
  crtTime += dt;
  if (transientGlitch > 0) {
    transientGlitch = Math.max(0, transientGlitch - dt * 3.4);
  }
  if (shakeTimer > 0) {
    shakeTimer = Math.max(0, shakeTimer - dt);
    if (shakeTimer === 0) {
      shakeIntensity = 0;
      shakeDuration = 0.001;
    }
  }
  if (flashAlpha > 0) {
    flashAlpha = Math.max(0, flashAlpha - dt * 2.8);
  }
}

export function resizeCrt(displayWidth, displayHeight) {
  if (
    vignetteCanvas.width === displayWidth &&
    vignetteCanvas.height === displayHeight
  ) {
    return;
  }
  vignetteCanvas.width = Math.max(1, displayWidth);
  vignetteCanvas.height = Math.max(1, displayHeight);

  const cx = vignetteCanvas.width * 0.5;
  const cy = vignetteCanvas.height * 0.5;
  const innerR = Math.min(cx, cy) * 0.55;
  const outerR = Math.hypot(cx, cy);

  const grad = vignetteCtx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(0.72, 'rgba(0, 0, 0, 0.18)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.58)');

  vignetteCtx.clearRect(0, 0, vignetteCanvas.width, vignetteCanvas.height);
  vignetteCtx.fillStyle = grad;
  vignetteCtx.fillRect(0, 0, vignetteCanvas.width, vignetteCanvas.height);
}

function drawTintedChannel(sourceCanvas, tintColor) {
  rgbCtx.globalCompositeOperation = 'source-over';
  rgbCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  rgbCtx.drawImage(sourceCanvas, 0, 0);
  rgbCtx.globalCompositeOperation = 'multiply';
  rgbCtx.fillStyle = tintColor;
  rgbCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  rgbCtx.globalCompositeOperation = 'source-over';
}

function drawScreenCracks(ctx, meterNorm, palette) {
  const crackCount = meterNorm > 0.85 ? 2 : 1;
  ctx.save();
  ctx.strokeStyle = palette.edge;
  ctx.globalAlpha = 0.25 + (meterNorm - 0.75) * 0.8;
  ctx.lineWidth = 1;

  for (let c = 0; c < crackCount; c++) {
    const startX = c === 0 ? 0 : LOGICAL_WIDTH;
    const dir = c === 0 ? 1 : -1;
    let x = startX;
    let y = c === 0 ? 22 : 148;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 1; s <= 4; s++) {
      x += dir * (10 + ((s * 7) % 11));
      y += c === 0 ? (s % 2 === 0 ? 8 : 3) : s % 2 === 0 ? -7 : -2;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function renderDarknessMask(
  bufferCtx,
  cx,
  cy,
  radius = 42,
  ghosts = [],
  switches = []
) {
  if (!Number.isFinite(radius) || radius <= 0) {
    return;
  }
  bufferCtx.save();
  const grad = bufferCtx.createRadialGradient(
    cx,
    cy,
    radius * 0.35,
    cx,
    cy,
    radius * 1.45
  );
  grad.addColorStop(0, 'rgba(5, 7, 10, 0)');
  grad.addColorStop(0.7, 'rgba(5, 7, 10, 0.78)');
  grad.addColorStop(1, 'rgba(5, 7, 10, 0.96)');
  bufferCtx.fillStyle = grad;
  bufferCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Solid ghosts emit a faint ember glow in Low Battery darkness
  if (Array.isArray(ghosts)) {
    for (let i = 0; i < ghosts.length; i++) {
      const g = ghosts[i];
      bufferCtx.strokeStyle = 'rgba(51, 255, 136, 0.32)';
      bufferCtx.strokeRect(g.x + 0.5, g.y + 0.5, g.w - 1, g.h - 1);
    }
  }

  // Interactive breakers/relays emit a tiny blinking LED glint in darkness
  if (Array.isArray(switches)) {
    const blink = Math.sin(crtTime * 5) > -0.2;
    for (let i = 0; i < switches.length; i++) {
      const sw = switches[i];
      if (!blink && sw.activeTimer <= 0) {
        continue;
      }
      bufferCtx.fillStyle =
        sw.kind === 'light'
          ? 'rgba(255, 190, 85, 0.58)'
          : 'rgba(64, 224, 255, 0.52)';
      bufferCtx.fillRect(
        Math.round(sw.x + sw.w * 0.5 - 1),
        Math.round(sw.y + sw.h * 0.5 - 1),
        2,
        2
      );
    }
  }
  bufferCtx.restore();
}

export function renderPreCrtOverlays(bufferCtx, palette) {
  if (flashAlpha > 0.01) {
    bufferCtx.save();
    bufferCtx.globalAlpha = flashAlpha;
    bufferCtx.fillStyle = flashColor;
    bufferCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    bufferCtx.restore();
  }
  if (!crtSettings.enabled) {
    return;
  }
  const meter = getBounceMeter();
  if (meter >= 75) {
    // Echo trails of last 3 death positions
    for (let i = 0; i < deathEchoes.length; i++) {
      const e = deathEchoes[i];
      bufferCtx.fillStyle = palette.player;
      bufferCtx.globalAlpha = 0.14 + i * 0.06;
      bufferCtx.fillRect(Math.round(e.x), Math.round(e.y), 8, 8);
    }
    bufferCtx.globalAlpha = 1;
    drawScreenCracks(bufferCtx, meter / 100, palette);
  }
}

export function renderCrt(
  displayCtx,
  displayCanvas,
  bufferCanvas,
  palette,
  {menuBoost = false} = {}
) {
  const dw = displayCanvas.width;
  const dh = displayCanvas.height;
  const rect = getDisplayRect(dw, dh);

  displayCtx.imageSmoothingEnabled = false;
  displayCtx.globalCompositeOperation = 'source-over';
  displayCtx.globalAlpha = 1;
  displayCtx.filter = 'none';
  displayCtx.clearRect(0, 0, dw, dh);

  const shakeOffset = getScreenShakeOffset(rect.w / LOGICAL_WIDTH);

  if (!crtSettings.enabled) {
    if (shakeOffset.x !== 0 || shakeOffset.y !== 0) {
      displayCtx.save();
      displayCtx.beginPath();
      displayCtx.rect(rect.x, rect.y, rect.w, rect.h);
      displayCtx.clip();
      displayCtx.drawImage(
        bufferCanvas,
        rect.x + shakeOffset.x,
        rect.y + shakeOffset.y,
        rect.w,
        rect.h
      );
      displayCtx.restore();
    } else {
      displayCtx.drawImage(bufferCanvas, rect.x, rect.y, rect.w, rect.h);
    }
    return;
  }

  resizeCrt(rect.w, rect.h);

  const meter = getBounceMeter();
  const effectiveMeter = menuBoost ? Math.max(meter, 42) : meter;
  const isInverted = palette.name === 'INVERTED';
  const glitch = crtSettings.reduceEffects ? 0 : Math.min(1, transientGlitch);

  // Screen wobble above 50 meter or during strong transient glitch + decaying impact shake
  let wobbleX = 0;
  let wobbleY = 0;
  if (
    !crtSettings.reduceEffects &&
    crtSettings.shakeLevel === 'full' &&
    (meter >= 50 || glitch > 0.25)
  ) {
    const wobbleAmp = Math.min(
      2.0,
      (meter >= 50 ? ((meter - 50) / 50) * 1.1 : 0) + glitch * 1.2
    );
    wobbleX = Math.round(Math.sin(crtTime * 42) * wobbleAmp);
    wobbleY = Math.round(Math.cos(crtTime * 35) * wobbleAmp * 0.5);
  }
  wobbleX += shakeOffset.x;
  wobbleY += shakeOffset.y;

  displayCtx.save();
  displayCtx.beginPath();
  displayCtx.rect(rect.x, rect.y, rect.w, rect.h);
  displayCtx.clip();

  // 1. Base crisp nearest-neighbor frame
  displayCtx.drawImage(
    bufferCanvas,
    rect.x + wobbleX,
    rect.y + wobbleY,
    rect.w,
    rect.h
  );

  // 2. Horizontal tear slices (disabled in reduceEffects)
  const tearStrength = crtSettings.reduceEffects
    ? 0
    : (meter >= 25 ? (meter - 25) / 75 : menuBoost ? 0.16 : 0) + glitch * 0.85;
  if (tearStrength > 0.05) {
    const sliceCount = meter >= 50 || glitch > 0.3 ? 4 : 2;
    const maxOffset = Math.min(18, Math.round(tearStrength * 14));
    const scaleY = rect.h / LOGICAL_HEIGHT;
    const scaleX = rect.w / LOGICAL_WIDTH;

    for (let i = 0; i < sliceCount; i++) {
      const trigger = Math.sin(crtTime * (19 + i * 7) + i * 2.1);
      const threshold = meter >= 50 ? 0.25 : menuBoost ? 0.86 : 0.68;
      if (glitch > 0.15 || trigger > threshold) {
        const sy = Math.floor(
          (Math.sin(crtTime * 11 + i * 3.7) * 0.5 + 0.5) *
            (LOGICAL_HEIGHT - 16)
        );
        const sh = 4 + (i % 3) * 3;
        const dx = Math.round(
          Math.sin(crtTime * 53 + i * 4.3) * maxOffset * scaleX
        );
        displayCtx.drawImage(
          bufferCanvas,
          0,
          sy,
          LOGICAL_WIDTH,
          sh,
          rect.x + dx + wobbleX,
          rect.y + Math.round(sy * scaleY) + wobbleY,
          rect.w,
          Math.round(sh * scaleY)
        );
      }
    }
  }

  // 3. RGB split offset (meter >= 25, menuBoost, or transient glitch, capped for readability)
  const rgbAmount = crtSettings.reduceEffects
    ? 0
    : Math.min(
        3,
        (effectiveMeter >= 25 ? ((effectiveMeter - 25) / 75) * 1.8 : 0) +
          glitch * 2.2
      );
  if (rgbAmount >= 0.35 && !isInverted) {
    const shiftPx = (rgbAmount * rect.w) / LOGICAL_WIDTH;
    displayCtx.save();
    displayCtx.globalCompositeOperation = 'lighter';
    displayCtx.globalAlpha = Math.min(0.42, 0.14 + rgbAmount * 0.1);

    drawTintedChannel(bufferCanvas, '#ff3030');
    displayCtx.drawImage(
      rgbCanvas,
      rect.x + wobbleX - shiftPx,
      rect.y + wobbleY,
      rect.w,
      rect.h
    );

    drawTintedChannel(bufferCanvas, '#3080ff');
    displayCtx.drawImage(
      rgbCanvas,
      rect.x + wobbleX + shiftPx,
      rect.y + wobbleY,
      rect.w,
      rect.h
    );
    displayCtx.restore();
  }

  // 4. Phosphor bloom: draw twice with 'lighter' and a blur filter (on 320x180 offscreen for 60fps)
  if (!isInverted) {
    const bloomStrength =
      0.16 +
      (effectiveMeter / 100) * 0.14 +
      glitch * 0.1 +
      (menuBoost ? 0.06 : 0);

    // Pass 1: tight inner phosphor glow
    bloomCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    bloomCtx.filter = 'blur(2px)';
    bloomCtx.drawImage(bufferCanvas, 0, 0);
    bloomCtx.filter = 'none';

    displayCtx.save();
    displayCtx.imageSmoothingEnabled = true;
    displayCtx.globalCompositeOperation = 'lighter';
    displayCtx.globalAlpha = Math.min(0.32, bloomStrength);
    displayCtx.drawImage(
      bloomCanvas,
      rect.x + wobbleX,
      rect.y + wobbleY,
      rect.w,
      rect.h
    );

    // Pass 2: wide ambient phosphor bloom
    bloomCtx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    bloomCtx.filter = 'blur(4px)';
    bloomCtx.drawImage(bufferCanvas, 0, 0);
    bloomCtx.filter = 'none';

    displayCtx.globalAlpha = Math.min(0.22, bloomStrength * 0.65);
    displayCtx.drawImage(
      bloomCanvas,
      rect.x + wobbleX,
      rect.y + wobbleY,
      rect.w,
      rect.h
    );
    displayCtx.restore();
  }

  // 5. Palette flicker above 50 meter
  if (!isFlashReduced() && meter >= 50 && Math.sin(crtTime * 37) > 0.94) {
    displayCtx.save();
    displayCtx.fillStyle = palette.edge;
    displayCtx.globalAlpha = 0.05;
    displayCtx.fillRect(rect.x, rect.y, rect.w, rect.h);
    displayCtx.restore();
  }

  // 6. Scanlines (drawn into the same destination rect as the game image)
  const scanAlpha = 0.22 + (effectiveMeter / 100) * 0.18 + glitch * 0.1;
  displayCtx.save();
  displayCtx.imageSmoothingEnabled = false;
  displayCtx.globalAlpha = Math.min(0.48, scanAlpha);
  displayCtx.drawImage(scanlineCanvas, rect.x, rect.y, rect.w, rect.h);
  displayCtx.restore();

  // 7. Vignette
  displayCtx.save();
  displayCtx.globalAlpha = Math.min(0.95, 0.55 + (effectiveMeter / 100) * 0.35);
  displayCtx.drawImage(vignetteCanvas, rect.x, rect.y, rect.w, rect.h);
  displayCtx.restore();

  displayCtx.restore();
}

export function renderMenuCrtOverlay(displayCtx, displayCanvas, palette) {
  if (!crtSettings.enabled) {
    return;
  }

  const dw = displayCanvas.width;
  const dh = displayCanvas.height;
  const rect = getDisplayRect(dw, dh);
  resizeCrt(rect.w, rect.h);

  const scaleX = rect.w / LOGICAL_WIDTH;
  const scaleY = rect.h / LOGICAL_HEIGHT;
  const reduce = crtSettings.reduceEffects;
  const glitch = reduce ? 0 : Math.min(1, transientGlitch);

  displayCtx.save();
  displayCtx.beginPath();
  displayCtx.rect(rect.x, rect.y, rect.w, rect.h);
  displayCtx.clip();

  // 1. Scanlines across the crisp menu typography and UI cards
  displayCtx.save();
  displayCtx.imageSmoothingEnabled = false;
  displayCtx.globalAlpha = reduce ? 0.16 : 0.28 + glitch * 0.08;
  displayCtx.drawImage(scanlineCanvas, rect.x, rect.y, rect.w, rect.h);
  displayCtx.restore();

  // 2. Rolling CRT raster refresh beam & subtle tube flicker (skipped when Reduce effects is on)
  if (!reduce) {
    const beamNorm = (crtTime * 0.18) % 1;
    const beamY = rect.y + Math.round(beamNorm * rect.h);
    const beamH = Math.max(3, Math.round(12 * scaleY));
    const coreH = Math.max(1, Math.round(1 * scaleY));

    displayCtx.save();
    displayCtx.globalCompositeOperation = 'lighter';
    displayCtx.fillStyle = palette.edge;
    displayCtx.globalAlpha = 0.055;
    displayCtx.fillRect(rect.x, beamY - beamH, rect.w, beamH);
    displayCtx.globalAlpha = 0.09;
    displayCtx.fillRect(rect.x, beamY - coreH, rect.w, coreH);

    if (Math.sin(crtTime * 57) > 0.92) {
      displayCtx.globalAlpha = 0.025;
      displayCtx.fillRect(rect.x, rect.y, rect.w, rect.h);
    }
    displayCtx.restore();
  }

  // 3. Tube corner vignette over menu edges
  displayCtx.save();
  displayCtx.globalAlpha = reduce ? 0.36 : 0.5;
  displayCtx.drawImage(vignetteCanvas, rect.x, rect.y, rect.w, rect.h);
  displayCtx.restore();

  // 4. Inner CRT glass bezel edge + faint top-left tube glint
  displayCtx.save();
  displayCtx.strokeStyle = palette.edge;
  displayCtx.globalAlpha = 0.2;
  displayCtx.lineWidth = Math.max(1, scaleX * 0.7);
  displayCtx.strokeRect(rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2);

  displayCtx.fillStyle = '#d9ffea';
  displayCtx.globalAlpha = 0.035;
  displayCtx.fillRect(
    rect.x + Math.round(4 * scaleX),
    rect.y + Math.round(3 * scaleY),
    Math.round(52 * scaleX),
    Math.max(1, Math.round(1.5 * scaleY))
  );
  displayCtx.fillRect(
    rect.x + Math.round(4 * scaleX),
    rect.y + Math.round(3 * scaleY),
    Math.max(1, Math.round(1.5 * scaleX)),
    Math.round(24 * scaleY)
  );
  displayCtx.restore();

  displayCtx.restore();
}

