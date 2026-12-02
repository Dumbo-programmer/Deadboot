// Deterministic progressive mutilation model for Echo's 8x8 body.
// Every death chips, cracks, bleeds, or hollows out more of the object,
// while preserving enough corner/outline telemetry for fair platforming.

// Ordered list of 23+ progressive damage steps across the 8x8 sprite (x: 0..7, y: 0..7).
// Each step removes specific shell/core pixels and leaves adjacent wound/crack markers.
const DAMAGE_STEPS = [
  // 1: Top-right corner chip
  {cut: [[7, 0], [6, 0]], wound: [[6, 1]], crack: []},
  // 2: Bottom-left corner chip
  {cut: [[0, 7], [0, 6]], wound: [[1, 6]], crack: []},
  // 3: Right flank bite
  {cut: [[7, 3], [7, 4]], wound: [[6, 3], [6, 4]], crack: [[5, 3]]},
  // 4: Top-left corner gouge
  {cut: [[0, 0], [1, 0], [0, 1]], wound: [[1, 1]], crack: [[2, 2]]},
  // 5: Bottom-right shear
  {cut: [[7, 7], [7, 6], [6, 7]], wound: [[5, 6]], crack: [[5, 5]]},
  // 6: Left flank hollow
  {cut: [[0, 3], [0, 4]], wound: [[1, 3], [1, 4]], crack: [[2, 4]]},
  // 7: Top border snap
  {cut: [[3, 0], [4, 0]], wound: [[2, 1], [5, 0]], crack: [[3, 1]]},
  // 8: Bottom border notch
  {cut: [[3, 7], [4, 7]], wound: [[4, 6]], crack: [[3, 6]]},
  // 9: Core puncture
  {cut: [[3, 3], [4, 4]], wound: [[5, 2], [2, 5]], crack: [[3, 4], [4, 3]]},
  // 10: Right edge shatter
  {cut: [[7, 1], [6, 1]], wound: [[6, 2], [6, 5]], crack: [[5, 4]]},
  // 11: Left edge erosion
  {cut: [[1, 5], [1, 6]], wound: [[1, 2]], crack: [[2, 3]]},
  // 12: Upper-right collapse
  {cut: [[6, 2], [5, 1]], wound: [[4, 1]], crack: [[4, 2]]},
  // 13: Lower-left collapse
  {cut: [[1, 7], [2, 6]], wound: [[2, 5]], crack: [[3, 5]]},
  // 14: Diagonal shear upper
  {cut: [[1, 1], [2, 1]], wound: [[1, 2]], crack: [[4, 1]]},
  // 15: Diagonal shear lower
  {cut: [[6, 6], [5, 6]], wound: [[6, 5]], crack: [[4, 6]]},
  // 16: Inner core hollow (left)
  {cut: [[2, 3], [2, 4]], wound: [[1, 4]], crack: []},
  // 17: Inner core hollow (right)
  {cut: [[5, 3], [5, 4]], wound: [[6, 4]], crack: []},
  // 18: Upper shell gap
  {cut: [[3, 1], [4, 1]], wound: [[3, 2]], crack: []},
  // 19: Lower shell gap
  {cut: [[3, 6], [4, 6]], wound: [[3, 5]], crack: []},
  // 20: Mid-side thinning
  {cut: [[1, 3], [6, 4]], wound: [[2, 1], [5, 5]], crack: []},
  // 21: Core bridge break
  {cut: [[3, 2], [4, 5]], wound: [[3, 5], [4, 2]], crack: []},
  // 22: Top-bottom frame snap
  {cut: [[4, 2], [3, 5]], wound: [[2, 6], [5, 1]], crack: []},
  // 23: Near-hollow shell (echoing Dae's 23 deaths)
  {cut: [[3, 4], [4, 3]], wound: [[0, 2], [7, 5]], crack: []},
];

// Deterministic extra coordinates when deaths exceed 23 (keeps minimal skeletal pixels intact)
const EXTRA_WEAR_POOL = [
  [1, 2], [6, 3], [1, 4], [6, 5],
];

// Core anchor pixels kept visible (at least flickering) so Echo never vanishes completely
const ANCHOR_PIXELS = new Set([
  '0,2', '7,2', '2,0', '5,0', '0,5', '7,5', '2,7', '5,7', '2,2', '5,2', '2,5', '5,5',
]);

function keyOf(x, y) {
  return `${x},${y}`;
}

function addCauseAccent(cause, woundSet, extraCutSet) {
  if (cause === 'spike') {
    woundSet.add('3,6');
    woundSet.add('4,6');
    extraCutSet.add('3,7');
  } else if (cause === 'sweeper') {
    woundSet.add('4,1');
    woundSet.add('4,5');
    extraCutSet.add('4,0');
  } else if (cause === 'chaser') {
    woundSet.add('1,3');
    woundSet.add('1,4');
    extraCutSet.add('0,3');
  }
}

export function getMutilationProfile(deaths = 0, lastCause = null) {
  const level = Math.max(0, Math.floor(Number(deaths) || 0));
  const cutSet = new Set();
  const woundSet = new Set();
  const crackSet = new Set();

  const stepLimit = Math.min(level, DAMAGE_STEPS.length);
  for (let i = 0; i < stepLimit; i++) {
    const step = DAMAGE_STEPS[i];
    for (let j = 0; j < step.cut.length; j++) {
      const [x, y] = step.cut[j];
      const k = keyOf(x, y);
      if (!ANCHOR_PIXELS.has(k)) {
        cutSet.add(k);
      }
    }
    for (let j = 0; j < step.wound.length; j++) {
      const [x, y] = step.wound[j];
      woundSet.add(keyOf(x, y));
    }
    for (let j = 0; j < step.crack.length; j++) {
      const [x, y] = step.crack[j];
      crackSet.add(keyOf(x, y));
    }
  }

  if (level > DAMAGE_STEPS.length) {
    const extraCount = Math.min(
      EXTRA_WEAR_POOL.length,
      level - DAMAGE_STEPS.length
    );
    for (let i = 0; i < extraCount; i++) {
      const [x, y] = EXTRA_WEAR_POOL[i];
      const k = keyOf(x, y);
      if (!ANCHOR_PIXELS.has(k)) {
        cutSet.add(k);
      }
      woundSet.add(keyOf(7 - x, y));
    }
  }

  if (level >= 1 && lastCause) {
    addCauseAccent(lastCause, woundSet, cutSet);
  }

  // Remove wounds/cracks on pixels that were completely cut away, unless edge-bleed
  for (const k of crackSet) {
    if (cutSet.has(k)) {
      crackSet.delete(k);
    }
  }

  const eyeSize = level >= 5 ? 1 : 2;
  const eyeDamaged = level >= 9;
  const shearStrength = level >= 6 ? Math.min(1, (level - 5) / 14) : 0;
  const glitchIntensity = level >= 3 ? Math.min(1, level / 20) : 0;
  const detachedShardCount =
    level >= 10 ? Math.min(4, Math.floor((level - 8) / 3)) : 0;
  const dripChance = level >= 3 ? Math.min(0.32, 0.04 + (level - 3) * 0.014) : 0;

  return {
    level,
    lastCause,
    severity: Math.min(1, level / 23),
    cutSet,
    woundSet,
    crackSet,
    eyeSize,
    eyeDamaged,
    shearStrength,
    glitchIntensity,
    detachedShardCount,
    dripChance,
    showCornerAnchors: level >= 4,
  };
}

export function getMutilationPixelGrid(deaths = 0, lastCause = null) {
  const profile = getMutilationProfile(deaths, lastCause);
  const pixels = [];
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const k = keyOf(x, y);
      if (profile.cutSet.has(k)) {
        continue;
      }
      const inCore = x >= 2 && x <= 5 && y >= 2 && y <= 5;
      let role = inCore ? 'core' : 'shell';
      if (profile.woundSet.has(k)) {
        role = 'wound';
      } else if (profile.crackSet.has(k)) {
        role = 'crack';
      }
      pixels.push({x, y, role});
    }
  }
  return {profile, pixels};
}
