import {getAudioContext, playNoise, playVoice} from './synth.js';

export function playJump(mutilation = 0) {
  const mut = Math.max(0, Math.min(1, mutilation / 20));
  playVoice({
    type: 'square',
    freq: 230 - mut * 18,
    endFreq: 540 - mut * 40,
    attack: 0.004,
    decay: 0.04,
    sustain: 0.35,
    release: 0.04,
    duration: 0.09,
    gain: 0.12,
  });
  if (mut > 0.15) {
    playNoise({
      filterType: 'highpass',
      filterFreq: 2400 - mut * 800,
      duration: 0.035,
      gain: 0.035 * mut,
    });
  }
}

export function playLand(impactSpeed = 140, mutilation = 0) {
  const speedNorm = Math.max(0.3, Math.min(1.4, impactSpeed / 220));
  const mut = Math.max(0, Math.min(1, mutilation / 20));
  playVoice({
    type: 'triangle',
    freq: 135 * speedNorm,
    endFreq: 52,
    attack: 0.002,
    decay: 0.035,
    sustain: 0.15,
    release: 0.025,
    duration: 0.065,
    gain: Math.min(0.22, 0.14 * speedNorm),
  });
  playNoise({
    filterType: 'lowpass',
    filterFreq: 420 + speedNorm * 220,
    duration: 0.045,
    gain: Math.min(0.14, 0.08 * speedNorm),
  });
  if (mut > 0.1) {
    playVoice({
      type: 'square',
      freq: 780 + mut * 320,
      endFreq: 240,
      attack: 0.001,
      decay: 0.015,
      sustain: 0.1,
      release: 0.01,
      duration: 0.028,
      gain: 0.035 * mut,
    });
  }
}

export function playStep(mutilation = 0) {
  const mut = Math.max(0, Math.min(1, mutilation / 20));
  const jitter = (Math.random() - 0.5) * (35 + mut * 90);
  playNoise({
    filterType: 'bandpass',
    filterFreq: 950 + jitter,
    filterQ: 2.2,
    attack: 0.001,
    duration: 0.022,
    gain: 0.032 + mut * 0.014,
  });
  if (mut > 0.28) {
    playVoice({
      type: 'square',
      freq: 520 + jitter,
      endFreq: 190,
      attack: 0.001,
      decay: 0.012,
      sustain: 0.1,
      release: 0.008,
      duration: 0.022,
      gain: 0.022 * mut,
    });
  }
}

export function playWallBump(mutilation = 0) {
  const mut = Math.max(0, Math.min(1, mutilation / 20));
  playVoice({
    type: 'triangle',
    freq: 105,
    endFreq: 42,
    attack: 0.002,
    decay: 0.03,
    sustain: 0.1,
    release: 0.02,
    duration: 0.055,
    gain: 0.09,
  });
  if (mut > 0.2) {
    playNoise({
      filterType: 'bandpass',
      filterFreq: 1300,
      duration: 0.03,
      gain: 0.035 * mut,
    });
  }
}

export function playDash(mutilation = 0) {
  const mut = Math.max(0, Math.min(1, mutilation / 20));
  playNoise({
    filterType: 'bandpass',
    filterFreq: 1900,
    endFilterFreq: 420,
    filterQ: 1.8,
    duration: 0.13,
    gain: 0.22,
  });
  playVoice({
    type: 'sawtooth',
    freq: 300,
    endFreq: 120,
    detune: mut > 0.2 ? (Math.random() - 0.5) * mut * 120 : 0,
    attack: 0.003,
    decay: 0.05,
    sustain: 0.2,
    release: 0.04,
    duration: 0.1,
    gain: 0.11,
  });
  if (mut > 0.25) {
    playVoice({
      type: 'square',
      freq: 920,
      endFreq: 210,
      steps: 5,
      attack: 0.002,
      decay: 0.03,
      sustain: 0.15,
      release: 0.02,
      duration: 0.065,
      gain: 0.045 * mut,
    });
  }
}

export function playNoDash() {
  playVoice({
    type: 'square',
    freq: 210,
    endFreq: 145,
    attack: 0.002,
    decay: 0.02,
    sustain: 0.1,
    release: 0.015,
    duration: 0.04,
    gain: 0.065,
  });
}

export function playDeath(cause = 'spike', mutilation = 0) {
  const mut = Math.max(0, Math.min(1, mutilation / 20));

  if (cause === 'sweeper') {
    playVoice({
      type: 'sawtooth',
      freq: 1420,
      endFreq: 135,
      steps: 9,
      attack: 0.003,
      decay: 0.09,
      sustain: 0.25,
      release: 0.08,
      duration: 0.2,
      gain: 0.2,
    });
    playNoise({
      filterType: 'bandpass',
      filterFreq: 2400,
      endFilterFreq: 420,
      filterQ: 3.2,
      duration: 0.18,
      gain: 0.19,
    });
  } else if (cause === 'chaser') {
    playVoice({
      type: 'sawtooth',
      freq: 195,
      endFreq: 38,
      steps: 7,
      attack: 0.004,
      decay: 0.12,
      sustain: 0.35,
      release: 0.1,
      duration: 0.25,
      gain: 0.24,
    });
    playNoise({
      filterType: 'lowpass',
      filterFreq: 1100,
      endFilterFreq: 180,
      filterQ: 1.5,
      duration: 0.22,
      gain: 0.22,
    });
  } else {
    playVoice({
      type: 'sawtooth',
      freq: 410,
      endFreq: 68,
      attack: 0.005,
      decay: 0.1,
      sustain: 0.3,
      release: 0.09,
      duration: 0.22,
      gain: 0.22,
    });
    playNoise({
      filterType: 'highpass',
      filterFreq: 900,
      endFilterFreq: 260,
      filterQ: 1.0,
      duration: 0.18,
      gain: 0.2,
    });
  }

  if (mut > 0.1) {
    playVoice({
      type: 'square',
      freq: 680 + mut * 380,
      endFreq: 95,
      steps: 6,
      attack: 0.002,
      decay: 0.06,
      sustain: 0.2,
      release: 0.05,
      duration: 0.14,
      gain: 0.09 * mut,
    });
  }
}

export function playShatter(mutilation = 0, cause = 'spike') {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') {
    return;
  }
  const mut = Math.max(0, Math.min(1, mutilation / 20));
  const now = ctx.currentTime;
  const grains = 3 + Math.round(mut * 3);
  for (let i = 0; i < grains; i++) {
    const base = cause === 'sweeper' ? 1150 : 720;
    playVoice({
      type: i % 2 === 0 ? 'square' : 'triangle',
      freq: base - i * 110 + (Math.random() - 0.5) * 140,
      endFreq: 110,
      time: now + i * 0.018,
      attack: 0.001,
      decay: 0.025,
      sustain: 0.1,
      release: 0.02,
      duration: 0.048,
      gain: 0.065 + mut * 0.03,
    });
  }
  playNoise({
    filterType: 'highpass',
    filterFreq: 1600,
    endFilterFreq: 420,
    duration: 0.11 + mut * 0.05,
    gain: 0.14 + mut * 0.05,
  });
}

export function playGhostStamp(mutilation = 0) {
  const mut = Math.max(0, Math.min(1, mutilation / 20));
  playVoice({
    type: 'triangle',
    freq: 165,
    endFreq: 68,
    attack: 0.003,
    decay: 0.06,
    sustain: 0.25,
    release: 0.04,
    duration: 0.11,
    gain: 0.13,
  });
  playVoice({
    type: 'sine',
    freq: 520 - mut * 90,
    endFreq: 390 - mut * 80,
    attack: 0.002,
    decay: 0.04,
    sustain: 0.15,
    release: 0.04,
    duration: 0.085,
    gain: 0.055,
  });
}

export function playRespawn(mutilation = 0) {
  const mut = Math.max(0, Math.min(1, mutilation / 20));
  playVoice({
    type: 'triangle',
    freq: 130,
    endFreq: 660 - mut * 110,
    steps: mut > 0.35 ? 6 : 0,
    attack: 0.02,
    decay: 0.08,
    sustain: 0.4,
    release: 0.06,
    duration: 0.18,
    gain: 0.18,
  });
  playNoise({
    filterType: 'bandpass',
    filterFreq: 320,
    endFilterFreq: 2100 - mut * 500,
    filterQ: 2.2,
    duration: 0.16,
    gain: 0.1,
  });
}

export function playPad(mutilation = 0, downward = false, comboCount = 0) {
  const pitchMul = Math.pow(1.06, Math.min(10, Math.max(0, comboCount)));
  if (downward) {
    playVoice({
      type: 'square',
      freq: 540 * pitchMul,
      endFreq: 135 * pitchMul,
      steps: 6,
      attack: 0.003,
      decay: 0.09,
      sustain: 0.35,
      release: 0.07,
      duration: 0.19,
      gain: 0.17,
    });
    playVoice({
      type: 'triangle',
      freq: 280 * pitchMul,
      endFreq: 85 * pitchMul,
      attack: 0.003,
      decay: 0.09,
      sustain: 0.4,
      release: 0.08,
      duration: 0.2,
      gain: 0.18,
    });
    return;
  }
  playVoice({
    type: 'sine',
    freq: 240 * pitchMul,
    endFreq: 860 * pitchMul,
    attack: 0.004,
    decay: 0.08,
    sustain: 0.45,
    release: 0.08,
    duration: 0.19,
    gain: 0.22,
  });
  playVoice({
    type: 'triangle',
    freq: 480 * pitchMul,
    endFreq: 1120 * pitchMul,
    attack: 0.004,
    decay: 0.07,
    sustain: 0.25,
    release: 0.06,
    duration: 0.14,
    gain: 0.1,
  });
}

export function playGravityFlip(toNormal = true) {
  playVoice({
    type: 'square',
    freq: toNormal ? 780 : 240,
    endFreq: toNormal ? 210 : 760,
    steps: 6,
    attack: 0.002,
    decay: 0.07,
    sustain: 0.28,
    release: 0.06,
    duration: 0.16,
    gain: 0.14,
  });
  playVoice({
    type: 'triangle',
    freq: toNormal ? 520 : 190,
    endFreq: toNormal ? 140 : 540,
    attack: 0.003,
    decay: 0.08,
    sustain: 0.25,
    release: 0.06,
    duration: 0.17,
    gain: 0.13,
  });
}

export function playBreakerSwitch(on = true) {
  playVoice({
    type: 'square',
    freq: on ? 320 : 480,
    endFreq: on ? 960 : 180,
    steps: 4,
    attack: 0.002,
    decay: 0.04,
    sustain: 0.25,
    release: 0.04,
    duration: 0.1,
    gain: 0.13,
  });
  playNoise({
    filterType: 'bandpass',
    filterFreq: 1800,
    endFilterFreq: on ? 3200 : 700,
    duration: 0.055,
    gain: 0.08,
  });
}

export function playDoorRattle(hard = false) {
  playVoice({
    type: 'sawtooth',
    freq: hard ? 135 : 110,
    endFreq: 48,
    attack: 0.001,
    decay: 0.035,
    sustain: 0.12,
    release: 0.025,
    duration: hard ? 0.08 : 0.055,
    gain: hard ? 0.14 : 0.085,
  });
  playNoise({
    filterType: 'bandpass',
    filterFreq: hard ? 1450 : 980,
    filterQ: 2.0,
    duration: hard ? 0.06 : 0.035,
    gain: hard ? 0.09 : 0.05,
  });
}

export function playCeilingBonk() {
  playVoice({
    type: 'triangle',
    freq: 195,
    endFreq: 72,
    attack: 0.001,
    decay: 0.03,
    sustain: 0.12,
    release: 0.02,
    duration: 0.055,
    gain: 0.11,
  });
}

export function playPlatePress() {
  playVoice({
    type: 'square',
    freq: 480,
    endFreq: 760,
    attack: 0.002,
    decay: 0.025,
    sustain: 0.2,
    release: 0.02,
    duration: 0.055,
    gain: 0.09,
  });
}

export function playPlateRelease() {
  playVoice({
    type: 'triangle',
    freq: 420,
    endFreq: 240,
    attack: 0.002,
    decay: 0.025,
    sustain: 0.15,
    release: 0.02,
    duration: 0.05,
    gain: 0.07,
  });
}

export function playDoorOpen() {
  playVoice({
    type: 'triangle',
    freq: 260,
    endFreq: 680,
    attack: 0.004,
    decay: 0.06,
    sustain: 0.3,
    release: 0.05,
    duration: 0.13,
    gain: 0.12,
  });
  playNoise({
    filterType: 'bandpass',
    filterFreq: 1400,
    endFilterFreq: 2800,
    duration: 0.09,
    gain: 0.06,
  });
}

export function playDoorClose() {
  playVoice({
    type: 'sawtooth',
    freq: 190,
    endFreq: 64,
    attack: 0.003,
    decay: 0.05,
    sustain: 0.2,
    release: 0.04,
    duration: 0.1,
    gain: 0.1,
  });
}

export function playExitUnlock() {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') {
    return;
  }
  const notes = [392.0, 523.25, 783.99];
  const now = ctx.currentTime;
  for (let i = 0; i < notes.length; i++) {
    playVoice({
      type: 'triangle',
      freq: notes[i],
      time: now + i * 0.05,
      attack: 0.003,
      decay: 0.05,
      sustain: 0.3,
      release: 0.06,
      duration: 0.12,
      gain: 0.12,
    });
  }
}

export function playRoomBreak() {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') {
    return;
  }
  const now = ctx.currentTime;
  playVoice({
    type: 'sawtooth',
    freq: 260,
    endFreq: 34,
    steps: 10,
    time: now,
    attack: 0.005,
    decay: 0.25,
    sustain: 0.4,
    release: 0.22,
    duration: 0.55,
    gain: 0.24,
  });
  playVoice({
    type: 'square',
    freq: 740,
    endFreq: 110,
    steps: 8,
    time: now + 0.04,
    attack: 0.004,
    decay: 0.14,
    sustain: 0.25,
    release: 0.14,
    duration: 0.34,
    gain: 0.12,
  });
  playNoise({
    time: now,
    filterType: 'bandpass',
    filterFreq: 1800,
    endFilterFreq: 180,
    filterQ: 1.4,
    duration: 0.42,
    gain: 0.2,
  });
}

export function playPatchCardsOpen() {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') {
    return;
  }
  const now = ctx.currentTime;
  playVoice({
    type: 'square',
    freq: 587.33,
    time: now,
    attack: 0.002,
    decay: 0.03,
    sustain: 0.2,
    release: 0.02,
    duration: 0.055,
    gain: 0.085,
  });
  playVoice({
    type: 'square',
    freq: 880.0,
    time: now + 0.05,
    attack: 0.002,
    decay: 0.04,
    sustain: 0.2,
    release: 0.03,
    duration: 0.08,
    gain: 0.09,
  });
}

export function playFilePickup() {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') {
    return;
  }
  const now = ctx.currentTime;
  playNoise({
    time: now,
    filterType: 'highpass',
    filterFreq: 2600,
    duration: 0.025,
    gain: 0.05,
  });
  const notes = [659.25, 880.0, 1174.66];
  for (let i = 0; i < notes.length; i++) {
    playVoice({
      type: 'square',
      freq: notes[i],
      time: now + i * 0.045,
      attack: 0.002,
      decay: 0.04,
      sustain: 0.25,
      release: 0.04,
      duration: 0.095,
      gain: 0.09,
    });
  }
}

export function playWindowGrab() {
  playVoice({
    type: 'sine',
    freq: 540,
    endFreq: 690,
    attack: 0.002,
    decay: 0.018,
    sustain: 0.15,
    release: 0.015,
    duration: 0.038,
    gain: 0.07,
  });
}

export function playWindowClose(closed = true) {
  playVoice({
    type: 'triangle',
    freq: closed ? 520 : 320,
    endFreq: closed ? 220 : 620,
    attack: 0.002,
    decay: 0.028,
    sustain: 0.2,
    release: 0.02,
    duration: 0.055,
    gain: 0.09,
  });
}

export function playTerminalTick(progress = 0) {
  const freq = 340 + Math.max(0, Math.min(1, progress)) * 520;
  playVoice({
    type: 'square',
    freq,
    attack: 0.001,
    decay: 0.015,
    sustain: 0.1,
    release: 0.012,
    duration: 0.03,
    gain: 0.055,
  });
}

export function playTerminalDisable() {
  playVoice({
    type: 'sawtooth',
    freq: 760,
    endFreq: 55,
    steps: 8,
    attack: 0.004,
    decay: 0.18,
    sustain: 0.3,
    release: 0.18,
    duration: 0.42,
    gain: 0.18,
  });
  playNoise({
    filterType: 'lowpass',
    filterFreq: 1400,
    endFilterFreq: 180,
    duration: 0.32,
    gain: 0.12,
  });
}

export function playTextBlip(speaker = 'SYSTEM') {
  const isOperator = speaker === 'OPERATOR';
  const baseFreq = isOperator ? 430 : 780;
  const jitter = (Math.random() - 0.5) * (isOperator ? 55 : 35);

  playVoice({
    type: isOperator ? 'triangle' : 'square',
    freq: baseFreq + jitter,
    attack: 0.002,
    decay: 0.015,
    sustain: 0.15,
    release: 0.015,
    duration: 0.032,
    gain: isOperator ? 0.075 : 0.055,
  });
}

export function playRoomClear() {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') {
    return;
  }
  const notes = [440, 523.25, 659.25, 880]; // A4, C5, E5, A5
  const now = ctx.currentTime;
  for (let i = 0; i < notes.length; i++) {
    playVoice({
      type: 'triangle',
      freq: notes[i],
      time: now + i * 0.06,
      attack: 0.005,
      decay: 0.06,
      sustain: 0.35,
      release: 0.09,
      duration: 0.16,
      gain: 0.16,
    });
  }
}

export function playUiSelect() {
  playVoice({
    type: 'square',
    freq: 660,
    endFreq: 880,
    attack: 0.002,
    decay: 0.02,
    sustain: 0.2,
    release: 0.02,
    duration: 0.045,
    gain: 0.1,
  });
}

export function playUiMove() {
  playVoice({
    type: 'square',
    freq: 460,
    endFreq: 520,
    attack: 0.001,
    decay: 0.014,
    sustain: 0.15,
    release: 0.012,
    duration: 0.03,
    gain: 0.06,
  });
}

export function playUiBack() {
  playVoice({
    type: 'triangle',
    freq: 520,
    endFreq: 310,
    attack: 0.002,
    decay: 0.022,
    sustain: 0.15,
    release: 0.02,
    duration: 0.048,
    gain: 0.08,
  });
}

export function playUiError() {
  playVoice({
    type: 'sawtooth',
    freq: 155,
    endFreq: 110,
    attack: 0.002,
    decay: 0.04,
    sustain: 0.2,
    release: 0.03,
    duration: 0.08,
    gain: 0.09,
  });
}

export function playComboSting() {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') {
    return;
  }
  const notes = [523.25, 659.25, 783.99];
  const now = ctx.currentTime;
  for (let i = 0; i < notes.length; i++) {
    playVoice({
      type: 'triangle',
      freq: notes[i],
      time: now + i * 0.045,
      attack: 0.003,
      decay: 0.05,
      sustain: 0.3,
      release: 0.08,
      duration: 0.14,
      gain: 0.14,
    });
  }
}

export function playCutsceneCue(kind) {
  if (kind === 'window') {
    playWindowClose(false);
  } else if (kind === 'clock') {
    playVoice({
      type: 'square',
      freq: 980,
      endFreq: 660,
      attack: 0.001,
      decay: 0.02,
      sustain: 0.15,
      release: 0.02,
      duration: 0.045,
      gain: 0.07,
    });
  } else if (kind === 'chat') {
    playVoice({
      type: 'sine',
      freq: 620,
      endFreq: 840,
      attack: 0.002,
      decay: 0.025,
      sustain: 0.2,
      release: 0.02,
      duration: 0.05,
      gain: 0.075,
    });
  } else if (kind === 'error' || kind === 'shake') {
    playVoice({
      type: 'sawtooth',
      freq: 170,
      endFreq: 62,
      steps: 6,
      attack: 0.003,
      decay: 0.08,
      sustain: 0.25,
      release: 0.06,
      duration: 0.18,
      gain: 0.13,
    });
    playNoise({
      filterType: 'bandpass',
      filterFreq: 1200,
      duration: 0.14,
      gain: 0.09,
    });
  } else if (kind === 'send') {
    playVoice({
      type: 'triangle',
      freq: 440,
      endFreq: 1046.5,
      attack: 0.004,
      decay: 0.06,
      sustain: 0.3,
      release: 0.08,
      duration: 0.16,
      gain: 0.11,
    });
  } else if (kind === 'dissolve') {
    playNoise({
      filterType: 'highpass',
      filterFreq: 1500,
      endFilterFreq: 400,
      duration: 0.25,
      gain: 0.09,
    });
  } else if (kind === 'shatter') {
    playDeath('spike', 2);
  }
}
