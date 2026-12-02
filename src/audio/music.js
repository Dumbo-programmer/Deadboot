import {getBounceMeter} from '../bounce.js';
import {
  ensureAudioContext,
  getAudioContext,
  playNoise,
  playVoice,
  resumeAudio,
  setBusDistortion,
  setBusLowpass,
} from './synth.js';

const BASE_BPM = 120;
const LOOKAHEAD_SECONDS = 0.1; // Schedule 100ms ahead
const SCHEDULER_INTERVAL_MS = 25; // Check every 25ms
const STEPS_PER_BAR = 16;
const TOTAL_BARS = 8;
const TOTAL_STEPS = STEPS_PER_BAR * TOTAL_BARS; // 128 steps

// 8-bar A-minor progression: Am - F - C - G - Am - F - Dm - E
const BARS = [
  {bass: 110.0, arp: [220.0, 261.63, 329.63, 440.0]}, // Am
  {bass: 87.31, arp: [174.61, 220.0, 261.63, 349.23]}, // F
  {bass: 130.81, arp: [261.63, 329.63, 392.0, 523.25]}, // C
  {bass: 98.0, arp: [196.0, 246.94, 293.66, 392.0]}, // G
  {bass: 110.0, arp: [220.0, 261.63, 329.63, 440.0]}, // Am
  {bass: 87.31, arp: [174.61, 220.0, 261.63, 349.23]}, // F
  {bass: 146.83, arp: [293.66, 349.23, 440.0, 587.33]}, // Dm
  {bass: 82.41, arp: [164.81, 207.65, 246.94, 329.63]}, // E
];

// Sparse A-minor lead melody across 8 bars (16-step slots per bar, null = rest)
const LEAD_MELODY = [
  // Bar 0 (Am)
  440.0, null, null, null, 523.25, null, 493.88, null, 440.0, null, null, null, 329.63, null, null, null,
  // Bar 1 (F)
  349.23, null, null, null, 440.0, null, 392.0, null, 349.23, null, null, null, 329.63, null, null, null,
  // Bar 2 (C)
  523.25, null, null, null, 587.33, null, 659.25, null, 523.25, null, null, null, 392.0, null, null, null,
  // Bar 3 (G)
  392.0, null, null, null, 493.88, null, 440.0, null, 392.0, null, null, null, null, null, null, null,
  // Bar 4 (Am)
  659.25, null, null, null, 587.33, null, 523.25, null, 440.0, null, null, null, 329.63, null, null, null,
  // Bar 5 (F)
  440.0, null, null, null, 523.25, null, 440.0, null, 349.23, null, null, null, null, null, null, null,
  // Bar 6 (Dm)
  587.33, null, null, null, 659.25, null, 587.33, null, 440.0, null, 523.25, null, null, null, null, null,
  // Bar 7 (E)
  493.88, null, null, null, 415.3, null, 493.88, null, 659.25, null, null, null, null, null, null, null,
];

// 8-note A natural minor motif scale (harmonic across Am - F - C - G - Dm - E)
export const DEATH_MOTIF_SCALE = [
  220.0, // A3
  261.63, // C4
  293.66, // D4
  329.63, // E4
  392.0, // G4
  440.0, // A4
  523.25, // C5
  659.25, // E5
];

// Clean tonic/triad resolution mapping for SEND ending (E3)
const E3_RESOLVED_TONES = [
  220.0, // A3
  261.63, // C4
  329.63, // E4
  329.63, // E4
  440.0, // A4
  440.0, // A4
  523.25, // C5
  880.0, // A5
];

// Beat-balanced order across 16 steps so even 1-4 deaths form an immediate musical phrase
const MOTIF_SLOT_ORDER = [0, 8, 4, 12, 2, 10, 6, 14, 1, 9, 5, 13, 3, 11, 7, 15];
const MAX_MOTIF_NOTES = 16;

let schedulerId = null;
let isPlaying = false;
let currentStep = 0;
let totalStepsScheduled = 0;
let nextNoteTime = 0;
let roomIntensity = 0.35; // 0..1 (Room 9 = 1.0)
let cleanRestoreTimer = 0;
let fallbackBeatTime = 0;

let deathMotif = []; // Array of scale indices (0..7)
let musicEndingMode = 'normal'; // 'normal' | 'e3_resolve' | 'e1_drop'
let e1RemainingMotifCount = 0;
let e1RemainingBaseLayers = 4; // hats, arp, lead, bass

const scheduledBeats = [];

export function getDeathMotif() {
  return [...deathMotif];
}

export function setDeathMotif(list = []) {
  if (!Array.isArray(list)) {
    deathMotif = [];
    return getDeathMotif();
  }
  deathMotif = list
    .map((n) => Math.max(0, Math.min(DEATH_MOTIF_SCALE.length - 1, Math.floor(Number(n) || 0))))
    .slice(0, MAX_MOTIF_NOTES);
  if (musicEndingMode === 'e1_drop') {
    e1RemainingMotifCount = deathMotif.length;
  }
  return getDeathMotif();
}

export function clearDeathMotif() {
  deathMotif = [];
  if (musicEndingMode === 'e1_drop') {
    e1RemainingMotifCount = 0;
  }
}

export function pushDeathMotifNote({roomId = 1, deathIndex = 1, seed = 1, totalBounces = 0} = {}) {
  const mixed = Math.abs(
    Math.imul((roomId * 7 + deathIndex * 3 + totalBounces * 5) >>> 0, 2654435761) ^
      (seed >>> 0)
  );
  const noteIdx = mixed % DEATH_MOTIF_SCALE.length;
  if (deathMotif.length < MAX_MOTIF_NOTES) {
    deathMotif.push(noteIdx);
  } else {
    const slot = deathIndex % MAX_MOTIF_NOTES;
    deathMotif[slot] = (noteIdx + deathIndex) % DEATH_MOTIF_SCALE.length;
  }
  return noteIdx;
}

export function setMusicEndingMode(mode = 'normal') {
  if (mode === 'e3_resolve') {
    musicEndingMode = 'e3_resolve';
    setBusDistortion(0);
    setBusLowpass(16000);
  } else if (mode === 'e1_drop') {
    musicEndingMode = 'e1_drop';
    e1RemainingMotifCount = deathMotif.length;
    e1RemainingBaseLayers = 4;
  } else {
    musicEndingMode = 'normal';
    e1RemainingMotifCount = deathMotif.length;
    e1RemainingBaseLayers = 4;
  }
  return musicEndingMode;
}

export function getMusicEndingMode() {
  return musicEndingMode;
}

export function getMotifActiveCount() {
  if (musicEndingMode === 'e1_drop') {
    return Math.max(0, Math.min(deathMotif.length, e1RemainingMotifCount));
  }
  return deathMotif.length;
}

export function stepE1DropoutUnit() {
  if (musicEndingMode !== 'e1_drop') {
    return false;
  }
  if (e1RemainingMotifCount > 0) {
    e1RemainingMotifCount -= 1;
    return true;
  }
  if (e1RemainingBaseLayers > 0) {
    e1RemainingBaseLayers -= 1;
    return true;
  }
  return false;
}

export function getStepMotifNote(stepInBar) {
  const activeCount = getMotifActiveCount();
  if (activeCount <= 0) {
    return null;
  }
  for (let i = 0; i < activeCount; i++) {
    if (MOTIF_SLOT_ORDER[i] === stepInBar) {
      const scaleIdx = deathMotif[i] % DEATH_MOTIF_SCALE.length;
      const freq =
        musicEndingMode === 'e3_resolve'
          ? E3_RESOLVED_TONES[scaleIdx]
          : DEATH_MOTIF_SCALE[scaleIdx];
      return {
        index: i,
        scaleIdx,
        freq,
        resolved: musicEndingMode === 'e3_resolve',
      };
    }
  }
  return null;
}

function getChaosLevel() {
  if (musicEndingMode === 'e3_resolve' || musicEndingMode === 'e1_drop') {
    return 0;
  }
  if (cleanRestoreTimer > 0) {
    return 0;
  }
  return Math.max(0, Math.min(1, getBounceMeter() / 100));
}

function getEffectiveBpm(chaos) {
  if (musicEndingMode === 'e3_resolve') {
    return BASE_BPM;
  }
  if (musicEndingMode === 'e1_drop') {
    return Math.max(92, BASE_BPM - (4 - e1RemainingBaseLayers) * 6);
  }
  const intensityBoost = roomIntensity * 14; // 120 -> 134 BPM at max intensity
  const wobble = Math.sin(totalStepsScheduled * 0.31) * chaos * 13;
  return Math.max(85, BASE_BPM + intensityBoost + wobble);
}

function scheduleStep(stepIndex, time, stepDuration, chaos) {
  const barIndex = Math.floor(stepIndex / STEPS_PER_BAR);
  const stepInBar = stepIndex % STEPS_PER_BAR;
  const bar = BARS[barIndex];

  // In DELETE ending (E1), drop one motif note at a time every quarter beat, then fade remaining layers
  if (musicEndingMode === 'e1_drop' && stepInBar % 4 === 2) {
    stepE1DropoutUnit();
    if (e1RemainingMotifCount === 0 && e1RemainingBaseLayers === 0) {
      stopMusic();
      return;
    }
  }

  const detune =
    musicEndingMode === 'e3_resolve'
      ? 0
      : (Math.random() * 2 - 1) * chaos * 48;
  const dropoutChance = musicEndingMode === 'e3_resolve' ? 0 : chaos * 0.3;

  // Apply bus distortion & lowpass degradation
  if (musicEndingMode === 'e3_resolve') {
    setBusDistortion(0);
    setBusLowpass(16000);
  } else {
    setBusDistortion(chaos * 0.65);
    setBusLowpass(14000 - chaos * 10200);
  }

  const allowBass = musicEndingMode !== 'e1_drop' || e1RemainingBaseLayers >= 1;
  const allowLead = musicEndingMode !== 'e1_drop' || e1RemainingBaseLayers >= 2;
  const allowArp = musicEndingMode !== 'e1_drop' || e1RemainingBaseLayers >= 3;
  const allowHats = musicEndingMode !== 'e1_drop' || e1RemainingBaseLayers >= 4;

  // Layer 1: Bass (square) - stays active longest as anchor
  if (allowBass && stepInBar % 2 === 0 && Math.random() >= dropoutChance * 0.45) {
    const octaveUp = stepInBar % 8 === 6 ? 2 : 1;
    const bassFreq =
      musicEndingMode === 'e3_resolve' && barIndex === 7
        ? 110.0 // resolve final bar cleanly to tonic A
        : bar.bass * octaveUp;
    playVoice({
      type: musicEndingMode === 'e3_resolve' ? 'triangle' : 'square',
      freq: bassFreq,
      time,
      detune,
      attack: 0.004,
      decay: 0.09,
      sustain: 0.25,
      release: 0.05,
      duration: stepDuration * 1.4,
      gain: (0.075 + roomIntensity * 0.025) * (musicEndingMode === 'e1_drop' ? 0.7 : 1),
    });
  }

  // Layer 2: Arp (pulse/square) - drops out progressively above 45% chaos
  const arpDropped = !allowArp || chaos > 0.78 || (chaos > 0.45 && stepInBar % 4 === 2);
  if (!arpDropped && Math.random() >= dropoutChance) {
    const arpFreq = bar.arp[stepInBar % bar.arp.length];
    playVoice({
      type: musicEndingMode === 'e3_resolve' ? 'sine' : 'square',
      freq: arpFreq,
      time,
      detune: detune * 1.25,
      attack: 0.003,
      decay: 0.05,
      sustain: 0.15,
      release: 0.03,
      duration: stepDuration * 0.75,
      gain: 0.042 + roomIntensity * 0.018,
    });
  }

  // Layer 3: Lead (triangle) - drops out above 65% chaos
  const leadFreq = LEAD_MELODY[stepIndex];
  const leadDropped = !allowLead || chaos > 0.7;
  if (leadFreq !== null && !leadDropped && Math.random() >= dropoutChance * 0.8) {
    playVoice({
      type: 'triangle',
      freq: leadFreq,
      time,
      detune: detune * 0.9,
      attack: 0.012,
      decay: 0.12,
      sustain: 0.4,
      release: 0.12,
      duration: stepDuration * 3.2,
      gain: 0.085,
    });
  }

  // Layer 4: Hats (filtered noise) - double-time density at high room intensity
  const hatHit =
    roomIntensity >= 0.75
      ? stepInBar % 2 === 1 || stepInBar % 4 === 0
      : stepInBar % 4 === 2 || (roomIntensity > 0.45 && stepInBar % 4 === 0);
  const hatsDropped = !allowHats || chaos > 0.85 || musicEndingMode === 'e3_resolve';
  if (hatHit && !hatsDropped && Math.random() >= dropoutChance) {
    const isAccent = stepInBar % 4 === 2;
    playNoise({
      time,
      filterType: 'highpass',
      filterFreq: isAccent ? 6800 : 8800,
      filterQ: 1.2,
      attack: 0.002,
      duration: isAccent ? 0.055 : 0.03,
      gain: isAccent ? 0.05 + roomIntensity * 0.02 : 0.028,
    });
  }

  // Layer 5: Death-built motif (every death adds 1 note, never drops from room chaos; resolves in E3, drops 1-by-1 in E1)
  const motifNote = getStepMotifNote(stepInBar);
  if (motifNote) {
    const isResolved = motifNote.resolved;
    const densityBoost = roomIntensity >= 0.85 && !isResolved;
    playVoice({
      type: isResolved ? 'triangle' : roomIntensity >= 0.75 ? 'sawtooth' : 'triangle',
      freq: motifNote.freq,
      time,
      detune: isResolved ? 0 : detune * 0.55,
      attack: isResolved ? 0.01 : 0.004,
      decay: isResolved ? 0.14 : 0.08,
      sustain: isResolved ? 0.45 : 0.25,
      release: isResolved ? 0.16 : 0.06,
      duration: stepDuration * (isResolved ? 2.6 : 1.55),
      gain: isResolved ? 0.072 : 0.055 + Math.min(0.03, getMotifActiveCount() * 0.002),
    });
    if (densityBoost && motifNote.index % 2 === 0) {
      playVoice({
        type: 'sine',
        freq: motifNote.freq * 2,
        time,
        attack: 0.005,
        decay: 0.06,
        sustain: 0.15,
        release: 0.05,
        duration: stepDuration * 1.1,
        gain: 0.024,
      });
    }
  }
}

function schedulerTick() {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running' || !isPlaying) {
    return;
  }

  // Reset schedule pointer if audio context was suspended or fell far behind
  if (nextNoteTime < ctx.currentTime - 0.25) {
    nextNoteTime = ctx.currentTime + 0.02;
  }

  while (nextNoteTime < ctx.currentTime + LOOKAHEAD_SECONDS) {
    const chaos = getChaosLevel();
    const bpm = getEffectiveBpm(chaos);
    const stepDuration = 60 / bpm / 4; // 16th note

    scheduleStep(currentStep, nextNoteTime, stepDuration, chaos);
    if (!isPlaying) {
      break;
    }

    scheduledBeats.push({
      time: nextNoteTime,
      beat: totalStepsScheduled / 4,
      stepDuration,
    });
    if (scheduledBeats.length > 24) {
      scheduledBeats.shift();
    }

    nextNoteTime += stepDuration;
    currentStep = (currentStep + 1) % TOTAL_STEPS;
    totalStepsScheduled += 1;
  }
}

export function startMusic() {
  const ctx = resumeAudio(() => {
    if (isPlaying) {
      const activeCtx = getAudioContext();
      if (activeCtx && nextNoteTime < activeCtx.currentTime) {
        nextNoteTime = activeCtx.currentTime + 0.02;
      }
      schedulerTick();
    }
  }) || ensureAudioContext();
  if (!isPlaying) {
    isPlaying = true;
    if (ctx) {
      nextNoteTime = ctx.currentTime + 0.03;
    }
    if (schedulerId === null) {
      schedulerId = window.setInterval(schedulerTick, SCHEDULER_INTERVAL_MS);
    }
  }
  schedulerTick();
}

export function stopMusic() {
  isPlaying = false;
  if (schedulerId !== null) {
    window.clearInterval(schedulerId);
    schedulerId = null;
  }
}

export function updateMusic(dt) {
  fallbackBeatTime += dt;
  if (cleanRestoreTimer > 0) {
    cleanRestoreTimer = Math.max(0, cleanRestoreTimer - dt);
    if (cleanRestoreTimer === 0) {
      const chaos = getChaosLevel();
      setBusDistortion(chaos * 0.65);
      setBusLowpass(14000 - chaos * 10200);
    }
  }
}

export function triggerCleanMusicMoment(duration = 1.6) {
  cleanRestoreTimer = Math.max(cleanRestoreTimer, duration);
  setBusDistortion(0);
  setBusLowpass(14000);
}

export function setMusicIntensity(intensity) {
  roomIntensity = Math.max(0, Math.min(1, intensity));
}

export function getMusicIntensity() {
  return roomIntensity;
}

export function getMusicBeatState() {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'running' && scheduledBeats.length > 0) {
    const now = ctx.currentTime;
    let latest = scheduledBeats[0];
    for (let i = scheduledBeats.length - 1; i >= 0; i--) {
      if (scheduledBeats[i].time <= now) {
        latest = scheduledBeats[i];
        break;
      }
    }
    const beatDuration = latest.stepDuration * 4;
    const elapsedBeats = Math.max(0, (now - latest.time) / beatDuration);
    const totalBeats = latest.beat + elapsedBeats;
    const beatIndex = Math.floor(totalBeats);
    return {
      bpm: 60 / beatDuration,
      totalBeats,
      beatIndex,
      beatPhase: totalBeats - beatIndex,
    };
  }

  // Fallback clock before first user gesture unlocks AudioContext
  const bpm = BASE_BPM + roomIntensity * 14;
  const totalBeats = fallbackBeatTime * (bpm / 60);
  const beatIndex = Math.floor(totalBeats);
  return {
    bpm,
    totalBeats,
    beatIndex,
    beatPhase: totalBeats - beatIndex,
  };
}
