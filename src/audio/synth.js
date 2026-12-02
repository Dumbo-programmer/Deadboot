import {loadMutedSetting, saveMutedSetting} from '../save.js';

let audioCtx = null;
let busGain = null;
let waveShaper = null;
let lowpassFilter = null;
let masterGain = null;
let noiseBuffer = null;

let muted = loadMutedSetting();
let masterVolume = 0.7;
let distortionAmount = 0;

function makeDistortionCurve(amount) {
  const samples = 256;
  const curve = new Float32Array(samples);
  const k = amount * 60;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    if (k <= 0.01) {
      curve[i] = x;
    } else {
      curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
  }
  return curve;
}

function createNoiseBuffer(ctx) {
  const length = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export function ensureAudioContext() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) {
      return null;
    }
    audioCtx = new Ctx();

    busGain = audioCtx.createGain();
    busGain.gain.value = 0.65;

    waveShaper = audioCtx.createWaveShaper();
    waveShaper.curve = makeDistortionCurve(distortionAmount);
    waveShaper.oversample = '2x';

    lowpassFilter = audioCtx.createBiquadFilter();
    lowpassFilter.type = 'lowpass';
    lowpassFilter.frequency.value = 14000;
    lowpassFilter.Q.value = 0.7;

    masterGain = audioCtx.createGain();
    masterGain.gain.value = muted ? 0 : masterVolume;

    busGain.connect(waveShaper);
    waveShaper.connect(lowpassFilter);
    lowpassFilter.connect(masterGain);
    masterGain.connect(audioCtx.destination);

    noiseBuffer = createNoiseBuffer(audioCtx);
  }
  return audioCtx;
}

export function resumeAudio(onResumed = null) {
  const ctx = ensureAudioContext();
  if (!ctx) {
    return null;
  }
  if (ctx.state === 'suspended') {
    ctx.resume()
      .then(() => {
        if (ctx.state === 'running' && typeof onResumed === 'function') {
          onResumed(ctx);
        }
      })
      .catch(() => {});
  } else if (ctx.state === 'running' && typeof onResumed === 'function') {
    onResumed(ctx);
  }
  return ctx;
}

export function getAudioContext() {
  return audioCtx;
}

export function getBusNode() {
  return busGain;
}

export function isMuted() {
  return muted;
}

export function setMuted(nextMuted) {
  muted = Boolean(nextMuted);
  saveMutedSetting(muted);
  if (audioCtx && masterGain) {
    masterGain.gain.setTargetAtTime(
      muted ? 0 : masterVolume,
      audioCtx.currentTime,
      0.015
    );
  }
}

export function toggleMute() {
  setMuted(!muted);
  return muted;
}

export function setMasterVolume(vol) {
  masterVolume = Math.max(0, Math.min(1, vol));
  if (audioCtx && masterGain && !muted) {
    masterGain.gain.setTargetAtTime(masterVolume, audioCtx.currentTime, 0.015);
  }
}

export function getMasterVolume() {
  return masterVolume;
}

export function setBusDistortion(amount) {
  distortionAmount = Math.max(0, Math.min(1, amount));
  if (waveShaper) {
    waveShaper.curve = makeDistortionCurve(distortionAmount);
  }
}

export function setBusLowpass(freqHz) {
  if (audioCtx && lowpassFilter) {
    const clamped = Math.max(350, Math.min(18000, freqHz));
    lowpassFilter.frequency.setTargetAtTime(clamped, audioCtx.currentTime, 0.03);
  }
}

export function playVoice(opts = {}) {
  const ctx = audioCtx;
  if (!ctx || ctx.state !== 'running') {
    return;
  }

  const now = opts.time ?? ctx.currentTime;
  const type = opts.type || 'square';
  const freq = Math.max(20, opts.freq ?? 440);
  const endFreq = opts.endFreq !== undefined ? Math.max(20, opts.endFreq) : null;
  const attack = opts.attack ?? 0.005;
  const decay = opts.decay ?? 0.05;
  const sustain = opts.sustain ?? 0.4;
  const release = opts.release ?? 0.05;
  const duration = opts.duration ?? attack + decay + release;
  const peakGain = opts.gain ?? 0.2;

  const osc = ctx.createOscillator();
  const env = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (opts.detune) {
    osc.detune.setValueAtTime(opts.detune, now);
  }
  if (endFreq !== null) {
    if (opts.steps && opts.steps > 1) {
      const nSteps = Math.floor(opts.steps);
      for (let s = 1; s <= nSteps; s++) {
        const frac = s / nSteps;
        const stepFreq = freq * Math.pow(endFreq / freq, frac);
        osc.frequency.setValueAtTime(Math.max(20, stepFreq), now + duration * frac);
      }
    } else {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }
  }

  const sustainLevel = Math.max(0.0001, peakGain * sustain);
  const releaseStart = Math.max(now + attack + decay, now + duration - release);

  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(peakGain, now + attack);
  env.gain.linearRampToValueAtTime(sustainLevel, now + attack + decay);
  env.gain.setValueAtTime(sustainLevel, releaseStart);
  env.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.01);

  osc.connect(env);
  env.connect(opts.target || busGain);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playNoise(opts = {}) {
  const ctx = audioCtx;
  if (!ctx || ctx.state !== 'running' || !noiseBuffer) {
    return;
  }

  const now = opts.time ?? ctx.currentTime;
  const duration = opts.duration ?? 0.12;
  const attack = opts.attack ?? 0.004;
  const peakGain = opts.gain ?? 0.18;

  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = opts.filterType || 'bandpass';
  filter.frequency.setValueAtTime(opts.filterFreq ?? 1200, now);
  if (opts.endFilterFreq !== undefined) {
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(40, opts.endFilterFreq),
      now + duration
    );
  }
  filter.Q.setValueAtTime(opts.filterQ ?? 1.5, now);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(peakGain, now + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(env);
  env.connect(opts.target || busGain);

  src.start(now);
  src.stop(now + duration + 0.02);
}
