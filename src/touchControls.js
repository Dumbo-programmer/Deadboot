import {startMusic} from './audio/music.js';
import {resumeAudio} from './audio/synth.js';
import {
  isTouchDeviceDetected,
  onTouchDetected,
  setVirtualDash,
  setVirtualInteract,
  setVirtualJoystick,
  setVirtualJump,
  triggerVirtualPause,
  triggerVirtualRestart,
} from './input.js';

let initialized = false;
let portraitDismissed = false;
let currentMode = 'auto';
let lastScreenState = 'intro';

function bindMultiTouchButton(el, onDown, onUp) {
  if (!el || typeof el.addEventListener !== 'function') {
    return;
  }
  const activeIds = new Set();

  const updatePressed = (pressed) => {
    el.classList.toggle('active', pressed);
    if (pressed) {
      onDown();
    } else if (onUp) {
      onUp();
    }
  };

  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    resumeAudio();
    startMusic();
    if (el.setPointerCapture && Number.isFinite(e.pointerId)) {
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    const wasEmpty = activeIds.size === 0;
    activeIds.add(e.pointerId ?? 0);
    if (wasEmpty) {
      updatePressed(true);
    }
  });

  const release = (e) => {
    e.preventDefault();
    e.stopPropagation();
    activeIds.delete(e.pointerId ?? 0);
    if (activeIds.size === 0) {
      updatePressed(false);
    }
  };

  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('lostpointercapture', release);
}

export function initTouchControls() {
  if (initialized || typeof document === 'undefined') {
    return;
  }
  initialized = true;

  const touchUi = document.getElementById('touch-ui');
  const joyZone = document.getElementById('touch-joy-zone');
  const joyKnob = document.getElementById('touch-joy-knob');
  const jumpBtn = document.getElementById('touch-btn-jump');
  const dashBtn = document.getElementById('touch-btn-dash');
  const okBtn = document.getElementById('touch-btn-ok');
  const pauseBtn = document.getElementById('touch-btn-pause');
  const restartBtn = document.getElementById('touch-btn-restart');
  const rotateOverlay = document.getElementById('rotate-overlay');
  const rotateDismiss = document.getElementById('rotate-dismiss-btn');

  if (
    !touchUi ||
    !joyZone ||
    !joyKnob ||
    typeof joyZone.addEventListener !== 'function'
  ) {
    return;
  }

  let joyPointerId = null;

  const updateJoystickFromPointer = (e) => {
    const rect = joyZone.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) {
      return;
    }
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxR = rect.width * 0.36;
    const rawX = e.clientX - cx;
    const rawY = e.clientY - cy;
    const dist = Math.hypot(rawX, rawY);
    const scale = dist > maxR && dist > 0 ? maxR / dist : 1;
    const clampedX = rawX * scale;
    const clampedY = rawY * scale;

    joyKnob.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;
    setVirtualJoystick(clampedX / Math.max(1, maxR), clampedY / Math.max(1, maxR));
  };

  const resetJoystick = () => {
    joyPointerId = null;
    joyZone.classList.remove('active');
    joyKnob.style.transform = 'translate3d(0, 0, 0)';
    setVirtualJoystick(0, 0);
  };

  joyZone.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    resumeAudio();
    startMusic();
    if (joyPointerId !== null) {
      return;
    }
    joyPointerId = e.pointerId ?? 0;
    joyZone.classList.add('active');
    if (joyZone.setPointerCapture && Number.isFinite(e.pointerId)) {
      try {
        joyZone.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
    updateJoystickFromPointer(e);
  });

  joyZone.addEventListener('pointermove', (e) => {
    if (joyPointerId === null || (e.pointerId ?? 0) !== joyPointerId) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    updateJoystickFromPointer(e);
  });

  const endJoy = (e) => {
    if (joyPointerId === null || (e.pointerId ?? 0) !== joyPointerId) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    resetJoystick();
  };

  joyZone.addEventListener('pointerup', endJoy);
  joyZone.addEventListener('pointercancel', endJoy);
  joyZone.addEventListener('lostpointercapture', endJoy);

  bindMultiTouchButton(
    jumpBtn,
    () => setVirtualJump(true),
    () => setVirtualJump(false)
  );
  bindMultiTouchButton(
    dashBtn,
    () => setVirtualDash(true),
    () => setVirtualDash(false)
  );
  bindMultiTouchButton(
    okBtn,
    () => setVirtualInteract(true),
    () => setVirtualInteract(false)
  );
  bindMultiTouchButton(pauseBtn, () => triggerVirtualPause(), null);
  bindMultiTouchButton(restartBtn, () => triggerVirtualRestart(), null);

  if (rotateDismiss && rotateOverlay) {
    rotateDismiss.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      resumeAudio();
      startMusic();
      portraitDismissed = true;
      rotateOverlay.classList.remove('visible');
    });
  }

  onTouchDetected(() => {
    syncTouchControlsUi(currentMode);
  });

  if (typeof window !== 'undefined') {
    window.addEventListener('resize', () => syncTouchControlsUi(currentMode));
    window.addEventListener('orientationchange', () => {
      portraitDismissed = false;
      syncTouchControlsUi(currentMode);
    });
  }
}

export function syncTouchControlsUi(mode = 'auto', options = {}) {
  currentMode = mode;
  if (options.screenState) {
    lastScreenState = options.screenState;
  }
  const activeScreen = lastScreenState;
  if (typeof document === 'undefined') {
    return;
  }
  const touchUi = document.getElementById('touch-ui');
  const rotateOverlay = document.getElementById('rotate-overlay');
  const restartBtn = document.getElementById('touch-btn-restart');
  const dashBtn = document.getElementById('touch-btn-dash');
  const jumpBtn = document.getElementById('touch-btn-jump');
  const okBtn = document.getElementById('touch-btn-ok');
  if (!touchUi || !touchUi.classList || typeof touchUi.setAttribute !== 'function') {
    return;
  }

  const enabled =
    mode === 'on' || (mode === 'auto' && isTouchDeviceDetected());
  const inPlay = activeScreen === 'play' || activeScreen === 'prologue';
  const showUi =
    enabled &&
    activeScreen !== 'intro' &&
    activeScreen !== 'builder' &&
    activeScreen !== 'notice';

  touchUi.classList.toggle('visible', showUi);
  touchUi.setAttribute('aria-hidden', showUi ? 'false' : 'true');

  if (restartBtn && restartBtn.style) {
    restartBtn.style.display = activeScreen === 'play' ? 'flex' : 'none';
  }
  if (dashBtn && dashBtn.style) {
    dashBtn.style.display = inPlay ? 'flex' : 'none';
  }
  if (jumpBtn && typeof jumpBtn.querySelector === 'function') {
    const labelSpan = jumpBtn.querySelector('span');
    if (labelSpan) {
      labelSpan.textContent = inPlay ? 'JUMP' : 'OK';
    }
  }
  if (okBtn && typeof okBtn.querySelectorAll === 'function') {
    const spans = okBtn.querySelectorAll('span');
    if (spans.length >= 2) {
      spans[0].textContent = inPlay ? 'E' : 'ENTER';
      spans[1].textContent = inPlay ? 'USE' : 'NEXT';
    }
  }

  if (
    rotateOverlay &&
    rotateOverlay.classList &&
    typeof rotateOverlay.setAttribute === 'function' &&
    typeof window !== 'undefined'
  ) {
    const isPortrait = window.innerHeight > window.innerWidth * 1.05;
    const showRotate = enabled && isPortrait && !portraitDismissed;
    rotateOverlay.classList.toggle('visible', showRotate);
    rotateOverlay.setAttribute('aria-hidden', showRotate ? 'false' : 'true');
  }
}
