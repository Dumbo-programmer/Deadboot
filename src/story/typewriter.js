const CHARS_PER_SECOND = 35;
const AUTO_DISMISS_DURATION = 2.6;
const BOX_X = 8;
const BOX_Y_TOP = 12;
const BOX_Y_BOTTOM = 140;
const BOX_W = 304;
const BOX_H = 34;
const BOX_EASE_SPEED = 14;
const FONT_FAMILY = '"Silkscreen", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const queue = [];
let activeLine = null;
let revealedCount = 0;
let charTimer = 0;
let holdTimer = 0;
let pulseTime = 0;
let boxY = BOX_Y_BOTTOM;
let boxPositioned = false;
let anchorTop = false;
let blipCallback = null;

export function setTypewriterBlipCallback(fn) {
  blipCallback = typeof fn === 'function' ? fn : null;
}

export function clearDialogue() {
  queue.length = 0;
  activeLine = null;
  revealedCount = 0;
  charTimer = 0;
  holdTimer = 0;
  boxPositioned = false;
  anchorTop = false;
}

export function enqueueDialogue(entries) {
  if (!entries) {
    return;
  }
  const list = Array.isArray(entries) ? entries : [entries];
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (!item || !item.text) {
      continue;
    }
    const speaker = item.speaker === 'OPERATOR' ? 'OPERATOR' : 'SYSTEM';
    const text =
      speaker === 'SYSTEM' ? String(item.text).toUpperCase() : String(item.text);

    queue.push({
      speaker,
      text,
      blocking: Boolean(item.blocking),
    });
  }

  if (!activeLine && queue.length > 0) {
    startNextLine();
  }
}

function startNextLine() {
  activeLine = queue.shift() || null;
  revealedCount = 0;
  charTimer = 0;
  holdTimer = AUTO_DISMISS_DURATION;
}

export function isDialogueActive() {
  return activeLine !== null;
}

export function isDialogueBlocking() {
  return Boolean(activeLine && activeLine.blocking);
}

export function isDialogueAtTop() {
  return Boolean(activeLine && boxY < 76);
}

export function skipOrAdvanceDialogue() {
  if (!activeLine) {
    return false;
  }
  if (revealedCount < activeLine.text.length) {
    revealedCount = activeLine.text.length;
    return true;
  }
  startNextLine();
  return true;
}

function getTargetBoxY(player) {
  if (!player) {
    return anchorTop ? BOX_Y_TOP : BOX_Y_BOTTOM;
  }
  if (!boxPositioned) {
    anchorTop = player.y > 100;
  } else if (anchorTop && player.y < 80) {
    anchorTop = false;
  } else if (!anchorTop && player.y > 100) {
    anchorTop = true;
  }
  return anchorTop ? BOX_Y_TOP : BOX_Y_BOTTOM;
}

export function updateTypewriter(dt, player = null) {
  pulseTime += dt;
  const targetY = getTargetBoxY(player);
  if (!activeLine) {
    boxY = targetY;
    boxPositioned = Boolean(player);
    return;
  }
  if (!boxPositioned && player) {
    boxY = targetY;
    boxPositioned = true;
  } else {
    boxY += (targetY - boxY) * Math.min(1, dt * BOX_EASE_SPEED);
  }

  if (revealedCount < activeLine.text.length) {
    charTimer += dt * CHARS_PER_SECOND;
    while (charTimer >= 1 && revealedCount < activeLine.text.length) {
      charTimer -= 1;
      const ch = activeLine.text[revealedCount];
      revealedCount += 1;
      if (blipCallback && ch !== ' ') {
        blipCallback({speaker: activeLine.speaker, char: ch});
      }
    }
    return;
  }

  if (!activeLine.blocking) {
    holdTimer -= dt;
    if (holdTimer <= 0) {
      startNextLine();
    }
  }
}

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const candidate = current ? `${current} ${words[i]}` : words[i];
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
      }
      current = words[i];
    }
  }
  if (current) {
    lines.push(current);
  }
  return lines;
}

export function getTypewriterBounds() {
  if (!activeLine) {
    return null;
  }
  return {
    x: BOX_X,
    y: Math.round(boxY),
    w: BOX_W,
    h: BOX_H,
  };
}

export function drawTypewriter(ctx, palette, player = null) {
  if (!activeLine) {
    return;
  }

  if (!boxPositioned && player) {
    boxY = getTargetBoxY(player);
    boxPositioned = true;
  }

  const y = Math.round(boxY);
  const isOperator = activeLine.speaker === 'OPERATOR';
  const borderColor = isOperator ? '#ffbe55' : palette.edge;
  const labelColor = isOperator ? '#ffbe55' : palette.edge;
  const textColor = isOperator ? '#ffe4ad' : '#d9ffea';

  ctx.fillStyle = 'rgba(5, 7, 10, 0.92)';
  ctx.fillRect(BOX_X, y, BOX_W, BOX_H);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 0.75;
  ctx.strokeRect(BOX_X, y, BOX_W, BOX_H);

  ctx.font = `700 6.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = labelColor;
  const prefix = isOperator ? 'OPERATOR>' : '[SYSTEM]';
  ctx.fillText(prefix, BOX_X + 6, y + 10);

  if (activeLine.blocking) {
    ctx.fillStyle = borderColor;
    ctx.fillText('LOCKED', BOX_X + BOX_W - 36, y + 10);
  }

  const visibleText = activeLine.text.slice(0, revealedCount);
  ctx.font = `500 6.5px ${FONT_FAMILY}`;
  ctx.fillStyle = textColor;
  const lines = wrapLines(ctx, visibleText, BOX_W - 24);
  for (let i = 0; i < Math.min(2, lines.length); i++) {
    ctx.fillText(lines[i], BOX_X + 6, y + 20 + i * 9);
  }

  if (activeLine.blocking) {
    const bx = BOX_X + BOX_W - 44;
    const by = y + BOX_H - 12;
    ctx.fillStyle = '#0d1a14';
    ctx.fillRect(bx, by, 38, 9);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 0.6;
    ctx.strokeRect(bx, by, 38, 9);
    ctx.font = `700 4.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('TAP/ENTER', bx + 19, by + 6.2);
    ctx.textAlign = 'left';
  } else if (revealedCount >= activeLine.text.length && Math.sin(pulseTime * 8) > 0) {
    ctx.fillStyle = labelColor;
    ctx.fillRect(BOX_X + BOX_W - 10, y + BOX_H - 8, 4, 3);
  }
}
