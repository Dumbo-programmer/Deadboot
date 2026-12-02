import {startMusic} from './audio/music.js';
import {resumeAudio} from './audio/synth.js';

const JUMP_BUFFER_DURATION = 0.1;
const DASH_BUFFER_DURATION = 0.1;

const HELD_KEYS = new Set();
let jumpBufferTimer = 0;
let dashBufferTimer = 0;
let jumpReleasedThisFrame = false;
let debugTogglePressed = false;
let ghostDebugTogglePressed = false;
let quickRestartPressed = false;
let crtTogglePressed = false;
let muteTogglePressed = false;
let pauseTogglePressed = false;
let dialogueAdvancePressed = false;
let blockingAdvancePressed = false;
let enterPressed = false;
let anyKeyPressed = false;
let hadUserInputThisFrame = false;
let menuUpPressed = false;
let menuDownPressed = false;
let menuLeftPressed = false;
let menuRightPressed = false;
let menuConfirmPressed = false;
let interactPressed = false;
let windowCyclePressed = false;
let windowClosePressed = false;
let roomSelectIndex = null;
let roomStepDelta = 0;
let builderAction = null;
let builderHotkeysActive = false;

export function setBuilderHotkeysActive(active) {
  builderHotkeysActive = Boolean(active);
  if (!builderHotkeysActive) {
    builderAction = null;
  }
}

let virtualLeft = false;
let virtualRight = false;
let virtualJumpHeld = false;
let virtualInteractHeld = false;
let virtualMenuXDir = 0;
let virtualMenuYDir = 0;
let touchDeviceDetected = false;
let canvasTapPressed = false;
const touchListeners = new Set();

let pointerCoordMapper = null;
const pointerState = {
  down: false,
  justDown: false,
  justUp: false,
  moved: false,
  x: 0,
  y: 0,
};

let canvasFocusEl = null;

export function setPointerCoordMapper(fn) {
  pointerCoordMapper = typeof fn === 'function' ? fn : null;
}

export function focusGameCanvas() {
  if (!canvasFocusEl || typeof canvasFocusEl.focus !== 'function') {
    return false;
  }
  try {
    canvasFocusEl.focus({preventScroll: true});
    return true;
  } catch {
    try {
      canvasFocusEl.focus();
      return true;
    } catch {
      return false;
    }
  }
}

function isCanvasOrBodyFocused() {
  if (typeof document === 'undefined' || !document.activeElement) {
    return true;
  }
  if (canvasFocusEl && document.activeElement === canvasFocusEl) {
    return true;
  }
  return (
    document.activeElement === document.body ||
    document.activeElement === document.documentElement
  );
}

export function isDebugHashEnabled() {
  try {
    return (
      typeof window !== 'undefined' &&
      Boolean(window.location) &&
      typeof window.location.hash === 'string' &&
      window.location.hash.toLowerCase().includes('debug')
    );
  } catch {
    return false;
  }
}

const PREVENT_DEFAULT_CODES = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Space',
  'Tab',
]);

function isJumpCode(code) {
  return code === 'Space' || code === 'KeyW' || code === 'ArrowUp';
}

function isDashCode(code) {
  return code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX';
}

function updatePointerCoords(e) {
  if (!pointerCoordMapper || !e) {
    return;
  }
  const pt = pointerCoordMapper(e.clientX, e.clientY);
  if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y)) {
    pointerState.x = pt.x;
    pointerState.y = pt.y;
  }
}

function markTouchDetected() {
  if (!touchDeviceDetected) {
    touchDeviceDetected = true;
    for (const cb of touchListeners) {
      try {
        cb(true);
      } catch {
        // ignore listener error
      }
    }
  }
}

export function isTouchDeviceDetected() {
  if (touchDeviceDetected) {
    return true;
  }
  try {
    if (
      typeof window !== 'undefined' &&
      ((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
        (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
        'ontouchstart' in window)
    ) {
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

export function onTouchDetected(cb) {
  if (typeof cb === 'function') {
    touchListeners.add(cb);
  }
}

function isTouchUiTarget(e) {
  const target = e && e.target;
  return Boolean(
    target && typeof target.closest === 'function' && target.closest('[data-touch-ui]')
  );
}

function unlockAudio() {
  resumeAudio();
  startMusic();
}

export function initInput(focusTarget = null) {
  canvasFocusEl = focusTarget || canvasFocusEl;

  if (canvasFocusEl && typeof canvasFocusEl.addEventListener === 'function') {
    canvasFocusEl.addEventListener('keydown', (e) => {
      if (PREVENT_DEFAULT_CODES.has(e.code)) {
        e.preventDefault();
      }
    });
  }

  window.addEventListener(
    'touchstart',
    () => {
      markTouchDetected();
      focusGameCanvas();
      unlockAudio();
    },
    {passive: true}
  );

  window.addEventListener('mousedown', () => {
    focusGameCanvas();
    unlockAudio();
  });

  window.addEventListener('click', () => {
    focusGameCanvas();
    unlockAudio();
  });

  window.addEventListener('pointerdown', (e) => {
    if (e && e.pointerType === 'touch') {
      markTouchDetected();
    }
    focusGameCanvas();
    unlockAudio();
    if (isTouchUiTarget(e)) {
      return;
    }
    anyKeyPressed = true;
    hadUserInputThisFrame = true;
    canvasTapPressed = true;
    updatePointerCoords(e);
    pointerState.down = true;
    pointerState.justDown = true;
  });

  window.addEventListener('pointermove', (e) => {
    if (isTouchUiTarget(e)) {
      return;
    }
    updatePointerCoords(e);
    pointerState.moved = true;
  });

  window.addEventListener('pointerup', (e) => {
    if (isTouchUiTarget(e)) {
      return;
    }
    updatePointerCoords(e);
    pointerState.down = false;
    pointerState.justUp = true;
  });

  window.addEventListener('keydown', (e) => {
    unlockAudio();

    if (PREVENT_DEFAULT_CODES.has(e.code) && isCanvasOrBodyFocused()) {
      e.preventDefault();
    }
    hadUserInputThisFrame = true;
    if (!e.repeat) {
      anyKeyPressed = true;

      if (builderHotkeysActive) {
        if (e.code === 'KeyE' || e.code === 'BracketRight') {
          builderAction = {type: 'toolStep', delta: 1};
        } else if (e.code === 'KeyQ' || e.code === 'BracketLeft') {
          builderAction = {type: 'toolStep', delta: -1};
        } else if (e.code === 'Backspace' || e.code === 'KeyX') {
          builderAction = {type: 'erase'};
        } else if (e.code === 'KeyT') {
          builderAction = {type: 'test'};
        } else if (e.code === 'KeyP') {
          builderAction = {type: 'play'};
        } else if (e.code === 'KeyG') {
          builderAction = {type: 'gen'};
        } else if (e.code && e.code.startsWith('Digit')) {
          const d = Number(e.code.slice(5));
          if (d >= 1 && d <= 9) {
            builderAction = {type: 'tool', index: d - 1};
          } else if (d === 0) {
            builderAction = {type: 'tool', index: 9};
          }
        }
      } else {
        if (isJumpCode(e.code)) {
          jumpBufferTimer = JUMP_BUFFER_DURATION;
        }
        if (isDashCode(e.code)) {
          dashBufferTimer = DASH_BUFFER_DURATION;
        }
        if (e.code === 'KeyR') {
          quickRestartPressed = true;
        }
        if (e.code === 'KeyE') {
          interactPressed = true;
        }
        if (e.code === 'Tab') {
          windowCyclePressed = true;
        }
        if (e.code === 'KeyU' || e.code === 'Backspace') {
          windowClosePressed = true;
        }
      }
      if (e.code === 'KeyC') {
        crtTogglePressed = true;
      }
      if (e.code === 'KeyM') {
        muteTogglePressed = true;
      }
      if (e.code === 'Escape') {
        pauseTogglePressed = true;
      }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        menuUpPressed = true;
      }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        menuDownPressed = true;
      }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        menuLeftPressed = true;
      }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        menuRightPressed = true;
      }
      if (e.code === 'Enter') {
        enterPressed = true;
      }
      if (e.code === 'Enter' || e.code === 'KeyZ') {
        dialogueAdvancePressed = true;
        blockingAdvancePressed = true;
        menuConfirmPressed = true;
      } else if (e.code === 'Space') {
        blockingAdvancePressed = true;
        menuConfirmPressed = true;
      }
      if (!builderHotkeysActive && isDebugHashEnabled()) {
        if (e.code === 'Backquote') {
          debugTogglePressed = true;
        }
        if (e.code === 'KeyG') {
          ghostDebugTogglePressed = true;
        }
        if (e.code === 'BracketLeft') {
          roomStepDelta = -1;
        }
        if (e.code === 'BracketRight') {
          roomStepDelta = 1;
        }
        if (e.code.startsWith('Digit')) {
          const num = Number(e.code.slice(5));
          if (num >= 1 && num <= 9) {
            roomSelectIndex = num - 1;
          } else if (num === 0) {
            roomSelectIndex = 9;
          }
        }
      }
    }
    HELD_KEYS.add(e.code);
  });

  window.addEventListener('keyup', (e) => {
    HELD_KEYS.delete(e.code);
    if (isJumpCode(e.code)) {
      jumpReleasedThisFrame = true;
    }
  });

  window.addEventListener('blur', () => {
    HELD_KEYS.clear();
    jumpBufferTimer = 0;
    dashBufferTimer = 0;
    jumpReleasedThisFrame = false;
    debugTogglePressed = false;
    ghostDebugTogglePressed = false;
    quickRestartPressed = false;
    crtTogglePressed = false;
    muteTogglePressed = false;
    pauseTogglePressed = false;
    dialogueAdvancePressed = false;
    blockingAdvancePressed = false;
    enterPressed = false;
    anyKeyPressed = false;
    menuUpPressed = false;
    menuDownPressed = false;
    menuLeftPressed = false;
    menuRightPressed = false;
    menuConfirmPressed = false;
    interactPressed = false;
    windowCyclePressed = false;
    windowClosePressed = false;
    pointerState.down = false;
    pointerState.justDown = false;
    pointerState.justUp = false;
    roomSelectIndex = null;
    roomStepDelta = 0;
    builderAction = null;
    resetVirtualControls();
  });
}

export function setVirtualJoystick(dx, dy = 0) {
  markTouchDetected();
  const x = Number.isFinite(dx) ? dx : 0;
  const y = Number.isFinite(dy) ? dy : 0;
  virtualLeft = x < -0.25;
  virtualRight = x > 0.25;

  const nextMenuX = x < -0.55 ? -1 : x > 0.55 ? 1 : 0;
  if (nextMenuX !== virtualMenuXDir) {
    if (nextMenuX === -1) {
      menuLeftPressed = true;
    } else if (nextMenuX === 1) {
      menuRightPressed = true;
    }
    virtualMenuXDir = nextMenuX;
  }

  const nextMenuY = y < -0.55 ? -1 : y > 0.55 ? 1 : 0;
  if (nextMenuY !== virtualMenuYDir) {
    if (nextMenuY === -1) {
      menuUpPressed = true;
    } else if (nextMenuY === 1) {
      menuDownPressed = true;
    }
    virtualMenuYDir = nextMenuY;
  }

  if (Math.abs(x) > 0.25 || Math.abs(y) > 0.25) {
    hadUserInputThisFrame = true;
  }
}

export function setVirtualJump(pressed) {
  markTouchDetected();
  const next = Boolean(pressed);
  if (next && !virtualJumpHeld) {
    jumpBufferTimer = JUMP_BUFFER_DURATION;
    blockingAdvancePressed = true;
    menuConfirmPressed = true;
    anyKeyPressed = true;
    hadUserInputThisFrame = true;
  } else if (!next && virtualJumpHeld) {
    const kbHeld =
      HELD_KEYS.has('Space') || HELD_KEYS.has('KeyW') || HELD_KEYS.has('ArrowUp');
    if (!kbHeld) {
      jumpReleasedThisFrame = true;
    }
  }
  virtualJumpHeld = next;
}

export function setVirtualDash(pressed) {
  markTouchDetected();
  if (pressed) {
    dashBufferTimer = DASH_BUFFER_DURATION;
    anyKeyPressed = true;
    hadUserInputThisFrame = true;
  }
}

export function setVirtualInteract(pressed) {
  markTouchDetected();
  const next = Boolean(pressed);
  if (next && !virtualInteractHeld) {
    interactPressed = true;
    enterPressed = true;
    dialogueAdvancePressed = true;
    blockingAdvancePressed = true;
    menuConfirmPressed = true;
    anyKeyPressed = true;
    hadUserInputThisFrame = true;
  }
  virtualInteractHeld = next;
}

export function triggerVirtualPause() {
  markTouchDetected();
  pauseTogglePressed = true;
  anyKeyPressed = true;
  hadUserInputThisFrame = true;
}

export function triggerVirtualRestart() {
  markTouchDetected();
  quickRestartPressed = true;
  anyKeyPressed = true;
  hadUserInputThisFrame = true;
}

export function resetVirtualControls() {
  virtualLeft = false;
  virtualRight = false;
  virtualJumpHeld = false;
  virtualInteractHeld = false;
  virtualMenuXDir = 0;
  virtualMenuYDir = 0;
}

export function consumeCanvasTap() {
  if (canvasTapPressed) {
    canvasTapPressed = false;
    return true;
  }
  return false;
}

export function getInputState() {
  const left = HELD_KEYS.has('KeyA') || HELD_KEYS.has('ArrowLeft') || virtualLeft;
  const right = HELD_KEYS.has('KeyD') || HELD_KEYS.has('ArrowRight') || virtualRight;
  const jumpHeld =
    HELD_KEYS.has('Space') ||
    HELD_KEYS.has('KeyW') ||
    HELD_KEYS.has('ArrowUp') ||
    virtualJumpHeld;

  return {
    left,
    right,
    moveX: (right ? 1 : 0) - (left ? 1 : 0),
    jumpHeld,
    jumpBuffered: jumpBufferTimer > 0,
    jumpReleased: jumpReleasedThisFrame,
    dashBuffered: dashBufferTimer > 0,
    interactHeld: HELD_KEYS.has('KeyE') || virtualInteractHeld,
  };
}

export function getWindowKeyControls() {
  const nudgeLeft = HELD_KEYS.has('KeyJ');
  const nudgeRight = HELD_KEYS.has('KeyL');
  const nudgeUp = HELD_KEYS.has('KeyI');
  const nudgeDown = HELD_KEYS.has('KeyK');
  return {
    cycle: windowCyclePressed,
    closeToggle: windowClosePressed,
    nudgeX: (nudgeRight ? 1 : 0) - (nudgeLeft ? 1 : 0),
    nudgeY: (nudgeDown ? 1 : 0) - (nudgeUp ? 1 : 0),
  };
}

export function getPointerState() {
  return pointerState;
}

export function consumeInteractPressed() {
  if (interactPressed) {
    interactPressed = false;
    return true;
  }
  return false;
}

export function consumeHadUserInput() {
  if (hadUserInputThisFrame) {
    hadUserInputThisFrame = false;
    return true;
  }
  return false;
}

export function consumeAnyKey() {
  if (anyKeyPressed) {
    anyKeyPressed = false;
    return true;
  }
  return false;
}

export function consumePauseToggle() {
  if (pauseTogglePressed) {
    pauseTogglePressed = false;
    return true;
  }
  return false;
}

export function consumeMenuInputs() {
  const res = {
    up: menuUpPressed,
    down: menuDownPressed,
    left: menuLeftPressed,
    right: menuRightPressed,
    confirm: menuConfirmPressed,
  };
  menuUpPressed = false;
  menuDownPressed = false;
  menuLeftPressed = false;
  menuRightPressed = false;
  menuConfirmPressed = false;
  return res;
}

export function consumeDebugToggle() {
  if (!isDebugHashEnabled()) {
    debugTogglePressed = false;
    return false;
  }
  if (debugTogglePressed) {
    debugTogglePressed = false;
    return true;
  }
  return false;
}

export function consumeGhostDebugToggle() {
  if (!isDebugHashEnabled()) {
    ghostDebugTogglePressed = false;
    return false;
  }
  if (ghostDebugTogglePressed) {
    ghostDebugTogglePressed = false;
    return true;
  }
  return false;
}

export function consumeQuickRestart() {
  if (quickRestartPressed) {
    quickRestartPressed = false;
    return true;
  }
  return false;
}

export function consumeCrtToggle() {
  if (crtTogglePressed) {
    crtTogglePressed = false;
    return true;
  }
  return false;
}

export function consumeMuteToggle() {
  if (muteTogglePressed) {
    muteTogglePressed = false;
    return true;
  }
  return false;
}

export function consumeDialogueAdvance(isBlocking = false) {
  if (isBlocking && blockingAdvancePressed) {
    blockingAdvancePressed = false;
    dialogueAdvancePressed = false;
    return true;
  }
  if (dialogueAdvancePressed) {
    dialogueAdvancePressed = false;
    blockingAdvancePressed = false;
    return true;
  }
  blockingAdvancePressed = false;
  return false;
}

export function consumeEnterPressed() {
  if (enterPressed) {
    enterPressed = false;
    return true;
  }
  return false;
}

export function consumeRoomSwitch() {
  if (!isDebugHashEnabled()) {
    roomSelectIndex = null;
    roomStepDelta = 0;
    return null;
  }
  if (roomSelectIndex !== null) {
    const idx = roomSelectIndex;
    roomSelectIndex = null;
    return {type: 'index', value: idx};
  }
  if (roomStepDelta !== 0) {
    const delta = roomStepDelta;
    roomStepDelta = 0;
    return {type: 'delta', value: delta};
  }
  return null;
}

export function consumeBuilderAction() {
  if (!builderHotkeysActive) {
    builderAction = null;
    return null;
  }
  if (builderAction) {
    const act = builderAction;
    builderAction = null;
    return act;
  }
  return null;
}

export function clearTransientInputs() {
  jumpBufferTimer = 0;
  dashBufferTimer = 0;
  jumpReleasedThisFrame = false;
  debugTogglePressed = false;
  ghostDebugTogglePressed = false;
  quickRestartPressed = false;
  crtTogglePressed = false;
  muteTogglePressed = false;
  pauseTogglePressed = false;
  dialogueAdvancePressed = false;
  blockingAdvancePressed = false;
  enterPressed = false;
  anyKeyPressed = false;
  hadUserInputThisFrame = false;
  menuUpPressed = false;
  menuDownPressed = false;
  menuLeftPressed = false;
  menuRightPressed = false;
  menuConfirmPressed = false;
  interactPressed = false;
  windowCyclePressed = false;
  windowClosePressed = false;
  roomSelectIndex = null;
  roomStepDelta = 0;
  builderAction = null;
  canvasTapPressed = false;
  pointerState.justDown = false;
  pointerState.justUp = false;
  pointerState.moved = false;
  resetVirtualControls();
}

export function consumeJumpBuffer() {
  jumpBufferTimer = 0;
}

export function consumeDashBuffer() {
  dashBufferTimer = 0;
}

export function tickInput(dt) {
  if (jumpBufferTimer > 0) {
    jumpBufferTimer = Math.max(0, jumpBufferTimer - dt);
  }
  if (dashBufferTimer > 0) {
    dashBufferTimer = Math.max(0, dashBufferTimer - dt);
  }
  jumpReleasedThisFrame = false;
  dialogueAdvancePressed = false;
  blockingAdvancePressed = false;
  enterPressed = false;
  ghostDebugTogglePressed = false;
  quickRestartPressed = false;
  crtTogglePressed = false;
  muteTogglePressed = false;
  pauseTogglePressed = false;
  anyKeyPressed = false;
  hadUserInputThisFrame = false;
  menuUpPressed = false;
  menuDownPressed = false;
  menuLeftPressed = false;
  menuRightPressed = false;
  menuConfirmPressed = false;
  interactPressed = false;
  windowCyclePressed = false;
  windowClosePressed = false;
  canvasTapPressed = false;
  builderAction = null;
  pointerState.justDown = false;
  pointerState.justUp = false;
  pointerState.moved = false;
}
