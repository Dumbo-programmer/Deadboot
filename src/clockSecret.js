// Real-clock 02:13 / 02:14 secret helpers (deterministic & testable)

let clockProvider = null;

export function setClockProviderForTest(fn) {
  clockProvider = typeof fn === 'function' ? fn : null;
}

export function getCurrentClock() {
  if (clockProvider) {
    const res = clockProvider();
    if (res instanceof Date) {
      return res;
    }
    if (res && typeof res === 'object') {
      const d = new Date(0);
      d.setHours(Number(res.hours) || 0, Number(res.minutes) || 0, Number(res.seconds) || 0, 0);
      return d;
    }
  }
  return new Date();
}

export function isSecretClockMinute(now = getCurrentClock()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    return false;
  }
  const h = now.getHours();
  const m = now.getMinutes();
  return h === 2 && (m === 13 || m === 14);
}

export function getSecretClockMinuteString(now = getCurrentClock()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    return '00:00';
  }
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function getSecondsUntilNextCronRun(now = getCurrentClock(), targetHour = 3, targetMinute = 0) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    return 0;
  }
  const curSecs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const targetSecs = targetHour * 3600 + targetMinute * 60;
  let diff = targetSecs - curSecs;
  if (diff <= 0) {
    diff += 86400;
  }
  return diff;
}

export function formatCountdownHhMmSs(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}
