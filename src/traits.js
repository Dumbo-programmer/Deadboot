export const BASE_PHYSICS = {
  size: 8, // Echo glyph width & height in logical px
  moveSpeed: 120, // Max horizontal run speed (px/s)
  groundAccel: 2200, // Ground acceleration (px/s^2)
  groundDecel: 2400, // Ground stopping friction (px/s^2)
  iceAccel: 420, // Ground acceleration under ice_friction trait
  iceDecel: 160, // Ground stopping friction under ice_friction trait
  airAccel: 1400, // Air horizontal control (px/s^2)
  airDecel: 800, // Air horizontal drag when releasing keys (px/s^2)
  gravity: 1120, // Downward acceleration (px/s^2)
  maxFallSpeed: 260, // Terminal fall velocity (px/s)
  jumpVelocity: -285, // Full jump impulse (clears ~36px / >2 tiles)
  jumpCutMultiplier: 0.45, // Upward velocity multiplier on early jump release
  coyoteTime: 0.08, // Grace period after leaving a ledge (seconds)
  dashSpeed: 270, // Horizontal dash burst speed (px/s)
  dashDuration: 0.12, // Dash active time with gravity disabled (seconds)
  dashEndSpeed: 110, // Horizontal speed kept right after dash ends (px/s)
  gravitySign: 1,
  gravityScale: 1,
  mirroredControls: false,
  jumpScale: 1,
  maxDashes: 1,
  iceFriction: false,
};

export const BASE_HAZARDS = {
  speedMultiplier: 1,
  reverseSweepers: false,
};

export const BASE_WORLD = {
  reversePads: false,
  removeBreakableWalls: false,
};

export const BASE_RULES = {
  freeDash: false,
};

export const GROUP_TAGS = new Set([
  'gravity',
  'friction',
  'speed',
  'controls',
  'jump',
  'dash',
  'sweeper_dir',
  'pad_dir',
  'wall',
]);

/*
 * TAG_DOCS - Reachability guarantees for gate tags:
 * - 'float': Increases vertical/horizontal air hangtime via reduced gravity (0.5x)
 *            without halving jump impulse, allowing Echo to cross wide spike beds
 *            and reach ledges ~2x above normal single-jump height.
 * - 'reach': Extends vertical reach beyond base jump height, either by inverting
 *            gravity to traverse ceilings ('gravity_flip') or halving gravity to
 *            climb high shafts ('half_gravity').
 * - 'crossing': Guarantees traversal past Room 2's central barrier via one of
 *            three routes: climbing the high ledge ('half_gravity'), crossing the
 *            wide low-ceiling gap ('half_jump_double_dash' or 'dash_free'), or
 *            opening the weak-wall tunnel past the sweeper ('wall_gone').
 */

export const TRAIT_LIST = [
  {
    id: 'gravity_flip',
    label: 'GRAVITY FLIP',
    category: 'physics',
    cost: 2,
    helpful: false,
    requires: [],
    tags: ['gravity', 'gravity_flip', 'inverted', 'reach'],
    conflicts: ['half_gravity'],
    diff: ['- GRAVITY = +1.0', '+ GRAVITY = -1.0'],
    comment: '// built this at 3am. sorry',
    apply(state) {
      state.physics.gravitySign *= -1;
    },
  },
  {
    id: 'half_gravity',
    label: 'HALF GRAVITY',
    category: 'physics',
    cost: 1,
    helpful: true,
    requires: [],
    tags: ['gravity', 'half_gravity', 'float', 'reach', 'crossing'],
    conflicts: ['gravity_flip'],
    diff: ['- GRAVITY = 1.0', '+ GRAVITY = 0.5'],
    comment: '// dae liked this one',
    editable: {key: 'gravityScale', label: 'GRAV', min: 0.35, max: 0.75, step: 0.05},
    apply(state, overrides) {
      const val = overrides?.half_gravity ?? 0.5;
      state.physics.gravityScale *= val;
    },
  },
  {
    id: 'mirrored_controls',
    label: 'MIRRORED CONTROLS',
    category: 'physics',
    cost: 2,
    helpful: false,
    requires: [],
    tags: ['controls', 'mirrored_controls', 'inverted_input'],
    conflicts: [],
    diff: ['- INPUT = NORMAL', '+ INPUT = MIRROR'],
    comment: '// i thought it was funny',
    apply(state) {
      state.physics.mirroredControls = !state.physics.mirroredControls;
    },
  },
  {
    id: 'half_jump_double_dash',
    label: 'HALF JUMP / 2X DASH',
    category: 'physics',
    cost: 1,
    helpful: false,
    requires: [],
    tags: ['jump', 'dash', 'half_jump_double_dash', 'double_dash', 'crossing'],
    conflicts: ['dash_free'],
    diff: ['- JUMP=1.0 DASH=1', '+ JUMP=0.7 DASH=2'],
    comment: '// for missing jumps',
    apply(state) {
      state.physics.jumpScale *= Math.SQRT1_2;
      state.physics.maxDashes = 2;
    },
  },
  {
    id: 'ice_friction',
    label: 'ICE FRICTION',
    category: 'physics',
    cost: 1,
    helpful: false,
    requires: [],
    tags: ['friction', 'ice_friction', 'slide'],
    conflicts: [],
    diff: ['- FRICTION = 1.0', '+ FRICTION = ICE'],
    comment: '// the lag spike level',
    apply(state) {
      state.physics.iceFriction = true;
      state.physics.groundAccel = state.physics.iceAccel;
      state.physics.groundDecel = state.physics.iceDecel;
    },
  },
  {
    id: 'hazards_2x',
    label: '2X HAZARD SPEED',
    category: 'hazard',
    cost: 2,
    helpful: false,
    requires: ['moving_hazard'],
    tags: ['speed', 'hazards_2x', 'fast_hazards'],
    conflicts: ['hazards_half'],
    diff: ['- HAZARD = 1.0x', '+ HAZARD = 2.0x'],
    comment: "// room 9 only. don't use it here",
    editable: {key: 'speedMultiplier', label: 'SPD', min: 1.4, max: 2.5, step: 0.1},
    apply(state, overrides) {
      const val = overrides?.hazards_2x ?? 2;
      state.hazards.speedMultiplier *= val;
    },
  },
  {
    id: 'hazards_half',
    label: '0.5X HAZARD SPEED',
    category: 'hazard',
    cost: 1,
    helpful: true,
    requires: ['moving_hazard'],
    tags: ['speed', 'hazards_half', 'slow_hazards'],
    conflicts: ['hazards_2x'],
    diff: ['- HAZARD = 1.0x', '+ HAZARD = 0.5x'],
    comment: '// added after he stopped playing',
    editable: {key: 'speedMultiplier', label: 'SPD', min: 0.35, max: 0.75, step: 0.05},
    apply(state, overrides) {
      const val = overrides?.hazards_half ?? 0.5;
      state.hazards.speedMultiplier *= val;
    },
  },
  {
    id: 'sweeper_reverse',
    label: 'REVERSE SWEEPERS',
    category: 'hazard',
    cost: 1,
    helpful: false,
    requires: ['sweeper'],
    tags: ['sweeper_dir', 'sweeper_reverse'],
    conflicts: [],
    diff: ['- SWEEPERS = FWD', '+ SWEEPERS = REV'],
    comment: '// beam runs backwards',
    apply(state) {
      state.hazards.reverseSweepers = !state.hazards.reverseSweepers;
    },
  },
  {
    id: 'pads_reverse',
    label: 'REVERSE PADS',
    category: 'world',
    cost: 1,
    helpful: false,
    requires: ['pad'],
    tags: ['pad_dir', 'pads_reverse'],
    conflicts: [],
    diff: ['- PADS = NORMAL', '+ PADS = REVERSE'],
    comment: '// flipped the sign on launch',
    apply(state) {
      state.world.reversePads = !state.world.reversePads;
    },
  },
  {
    id: 'wall_gone',
    label: 'SOFT WALLS GONE',
    category: 'world',
    cost: 1,
    helpful: true,
    requires: ['breakable_wall'],
    tags: ['wall', 'wall_gone', 'crossing'],
    conflicts: [],
    diff: ['- SOFT WALLS = SOLID', '+ SOFT WALLS = GONE'],
    comment: '// forgot to re-enable collision',
    apply(state) {
      state.world.removeBreakableWalls = true;
    },
  },
  {
    id: 'dash_free',
    label: 'FREE DASH',
    category: 'rule',
    cost: 2,
    helpful: true,
    requires: [],
    tags: ['dash', 'dash_free', 'crossing'],
    conflicts: ['half_jump_double_dash'],
    diff: ['- DASH = LIMITED', '+ DASH = FREE'],
    comment: '// he asked for this twice',
    apply(state) {
      state.rules.freeDash = true;
    },
  },
];

export const NAMED_COMBOS = [
  {traits: ['half_gravity', 'dash_free'], name: 'NO WEIGHT'},
  {traits: ['half_gravity', 'hazards_half'], name: 'MOON LOAN'},
  {traits: ['gravity_flip', 'mirrored_controls'], name: 'DOUBLE NEGATIVE'},
  {traits: ['ice_friction', 'dash_free'], name: 'ZERO DRAG'},
  {traits: ['half_jump_double_dash', 'wall_gone'], name: 'SHORTCUT'},
  {traits: ['hazards_2x', 'mirrored_controls'], name: 'PANIC PATCH'},
];

export function getNamedCombo(traitIds = []) {
  if (!Array.isArray(traitIds) || traitIds.length < 2) {
    return null;
  }
  const set = new Set(traitIds);
  for (let i = 0; i < NAMED_COMBOS.length; i++) {
    const entry = NAMED_COMBOS[i];
    if (entry.traits.every((t) => set.has(t))) {
      return entry.name;
    }
  }
  return null;
}

export const TRAITS = Object.fromEntries(TRAIT_LIST.map((t) => [t.id, t]));
export const TRAIT_IDS = TRAIT_LIST.map((t) => t.id);

export function getTrait(id) {
  if (!id) {
    return null;
  }
  return TRAITS[id] || null;
}

export function hasTraitTag(id, tag) {
  const trait = getTrait(id);
  return Boolean(trait && Array.isArray(trait.tags) && trait.tags.includes(tag));
}

export function getTraitGroupTags(id) {
  const trait = getTrait(id);
  if (!trait || !Array.isArray(trait.tags)) {
    return [];
  }
  return trait.tags.filter((tag) => GROUP_TAGS.has(tag));
}

export function traitMeetsRoomFeatures(id, roomFeatures) {
  const trait = getTrait(id);
  if (!trait) {
    return false;
  }
  const reqs = Array.isArray(trait.requires) ? trait.requires : [];
  if (reqs.length === 0 || !roomFeatures) {
    return true;
  }
  const featureSet =
    roomFeatures instanceof Set ? roomFeatures : new Set(roomFeatures);
  for (let i = 0; i < reqs.length; i++) {
    if (!featureSet.has(reqs[i])) {
      return false;
    }
  }
  return true;
}

export function computeState(traitIds = [], customOverrides = null) {
  const state = {
    physics: {...BASE_PHYSICS},
    hazards: {...BASE_HAZARDS},
    world: {...BASE_WORLD},
    rules: {...BASE_RULES},
  };
  for (let i = 0; i < traitIds.length; i++) {
    const trait = getTrait(traitIds[i]);
    if (trait && typeof trait.apply === 'function') {
      trait.apply(state, customOverrides);
    }
  }
  return state;
}
