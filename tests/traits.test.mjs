// @ts-nocheck
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};
globalThis.window = {
  localStorage: globalThis.localStorage,
  location: {hash: ''},
  setInterval: () => 0,
  clearInterval: () => {},
  addEventListener: () => {},
};

const {
  BASE_PHYSICS,
  BASE_HAZARDS,
  GROUP_TAGS,
  TRAIT_LIST,
  TRAITS,
  getTrait,
  getTraitGroupTags,
  hasTraitTag,
  traitMeetsRoomFeatures,
  computeState,
} = await import('../src/traits.js');
const {computeRoomFeatures} = await import('../src/world.js');
const {
  MUTATION_LIST,
  getActiveMutations,
  getHazardSpeedMultiplier,
  getPhysicsModifiers,
  getGateHudState,
  initRoomBounce,
  registerBounceDeath,
  resetBounceState,
  setNgPlusActive,
} = await import('../src/bounce.js');
const {createPlayer, resetPlayer} = await import('../src/player.js');
const {ROOM_02} = await import('../src/rooms/room02.js');
const {ROOM_03} = await import('../src/rooms/room03.js');

// 1. Validate trait schema for all 6 ported mutations
const VALID_CATEGORIES = new Set([
  'physics',
  'hazard',
  'world',
  'visual',
  'rule',
]);
assert.equal(TRAIT_LIST.length, 11, '11 traits present (6 base + 5 S6 P0)');
assert.deepEqual(
  MUTATION_LIST,
  [
    'gravity_flip',
    'half_gravity',
    'mirrored_controls',
    'half_jump_double_dash',
    'ice_friction',
    'hazards_2x',
    'hazards_half',
    'sweeper_reverse',
    'pads_reverse',
    'wall_gone',
    'dash_free',
  ],
  'MUTATION_LIST matches trait list order'
);

for (const trait of TRAIT_LIST) {
  assert.equal(typeof trait.id, 'string');
  assert.equal(typeof trait.label, 'string');
  assert.ok(VALID_CATEGORIES.has(trait.category), `Invalid category: ${trait.category}`);
  assert.equal(typeof trait.cost, 'number');
  assert.equal(typeof trait.helpful, 'boolean');
  assert.ok(Array.isArray(trait.tags) && trait.tags.length > 0);
  const groupTags = getTraitGroupTags(trait.id);
  assert.ok(groupTags.length >= 1 && groupTags.every((t) => GROUP_TAGS.has(t)));
  assert.ok(Array.isArray(trait.requires), `${trait.id} requires must be an array`);
  assert.ok(Array.isArray(trait.conflicts));
  assert.ok(Array.isArray(trait.diff) && trait.diff.length === 2);
  assert.equal(typeof trait.apply, 'function');
}

// 2. Forcing each old mutation produces exact pre-refactor physics values
const EXPECTED_BY_MUTATION = {
  gravity_flip: {
    gravitySign: -1,
    gravityScale: 1,
    mirroredControls: false,
    jumpScale: 1,
    maxDashes: 1,
    iceFriction: false,
    groundAccel: 2200,
    groundDecel: 2400,
    hazardSpeedMultiplier: 1,
  },
  half_gravity: {
    gravitySign: 1,
    gravityScale: 0.5,
    mirroredControls: false,
    jumpScale: 1,
    maxDashes: 1,
    iceFriction: false,
    groundAccel: 2200,
    groundDecel: 2400,
    hazardSpeedMultiplier: 1,
  },
  mirrored_controls: {
    gravitySign: 1,
    gravityScale: 1,
    mirroredControls: true,
    jumpScale: 1,
    maxDashes: 1,
    iceFriction: false,
    groundAccel: 2200,
    groundDecel: 2400,
    hazardSpeedMultiplier: 1,
  },
  half_jump_double_dash: {
    gravitySign: 1,
    gravityScale: 1,
    mirroredControls: false,
    jumpScale: Math.SQRT1_2,
    maxDashes: 2,
    iceFriction: false,
    groundAccel: 2200,
    groundDecel: 2400,
    hazardSpeedMultiplier: 1,
  },
  ice_friction: {
    gravitySign: 1,
    gravityScale: 1,
    mirroredControls: false,
    jumpScale: 1,
    maxDashes: 1,
    iceFriction: true,
    groundAccel: 420,
    groundDecel: 160,
    hazardSpeedMultiplier: 1,
  },
  hazards_2x: {
    gravitySign: 1,
    gravityScale: 1,
    mirroredControls: false,
    jumpScale: 1,
    maxDashes: 1,
    iceFriction: false,
    groundAccel: 2200,
    groundDecel: 2400,
    hazardSpeedMultiplier: 2,
  },
};

for (const [mutId, expected] of Object.entries(EXPECTED_BY_MUTATION)) {
  // Direct BASE_PHYSICS + BASE_HAZARDS trait computation via computeState
  const state = computeState([mutId]);
  assert.equal(typeof state.physics, 'object');
  assert.equal(typeof state.hazards, 'object');
  assert.equal(typeof state.world, 'object');
  assert.equal(typeof state.rules, 'object');

  const {hazardSpeedMultiplier, ...physicsExpected} = expected;
  for (const [key, val] of Object.entries(physicsExpected)) {
    assert.equal(state.physics[key], val, `computeState([${mutId}]).physics.${key}`);
  }
  assert.equal(
    state.hazards.speedMultiplier,
    hazardSpeedMultiplier,
    `computeState([${mutId}]).hazards.speedMultiplier`
  );

  // Forced through bounce.js room runtime + resetPlayer respawn
  resetBounceState();
  setNgPlusActive(true);
  initRoomBounce({
    id: 900 + MUTATION_LIST.indexOf(mutId),
    name: `FORCE_${mutId}`,
    mutationOrder: [mutId],
  });
  assert.deepEqual(getActiveMutations(), [mutId]);

  const player = createPlayer({x: 32, y: 154});
  resetPlayer(player, {x: 32, y: 154});
  const mods = getPhysicsModifiers();

  for (const [key, val] of Object.entries(physicsExpected)) {
    assert.equal(mods[key], val, `forced runtime ${mutId}.${key}`);
  }
  assert.equal(getHazardSpeedMultiplier(), hazardSpeedMultiplier);
  assert.equal(player.gravitySign, expected.gravitySign);
  assert.equal(player.dashesLeft, expected.maxDashes);
}

// 3. No accumulated state across respawns / trait resets
{
  resetBounceState();
  const s1 = computeState(['half_gravity', 'ice_friction']);
  assert.equal(s1.physics.gravityScale, 0.5);
  assert.equal(s1.physics.iceFriction, true);
  assert.equal(s1.hazards.speedMultiplier, BASE_HAZARDS.speedMultiplier);
  // Repeated calls never multiply gravityScale to 0.25
  const s2 = computeState(['half_gravity', 'ice_friction']);
  assert.equal(s2.physics.gravityScale, 0.5);

  const player = createPlayer({x: 32, y: 154});
  initRoomBounce({id: 950, mutationOrder: ['half_gravity'], safeFallback: ['half_gravity']});
  resetPlayer(player, {x: 32, y: 154});
  assert.equal(getPhysicsModifiers().gravityScale, BASE_PHYSICS.gravityScale);

  registerBounceDeath(); // death 1: recolor
  registerBounceDeath(); // death 2: trait mutation
  resetPlayer(player, {x: 32, y: 154});
  const scaleAfterDeath2 = getPhysicsModifiers().gravityScale;
  // Respawning again does NOT accumulate gravityScale
  resetPlayer(player, {x: 32, y: 154});
  assert.equal(getPhysicsModifiers().gravityScale, scaleAfterDeath2);
}

// 4. Gate tags & Rooms 2 (REQ:CROSSING) and 3 (REQ:REACH), plus gravity_half removal
assert.ok(hasTraitTag('half_gravity', 'float'));
assert.ok(hasTraitTag('half_gravity', 'reach'));
assert.ok(hasTraitTag('gravity_flip', 'reach'));
assert.ok(hasTraitTag('half_gravity', 'crossing'));
assert.ok(hasTraitTag('half_jump_double_dash', 'crossing'));
assert.ok(hasTraitTag('dash_free', 'crossing'));
assert.ok(hasTraitTag('wall_gone', 'crossing'));
assert.equal(getTrait('gravity_half'), null, 'gravity_half alias removed');
assert.equal(getTrait('half_gravity'), TRAITS.half_gravity);

{
  resetBounceState();
  initRoomBounce(ROOM_02);
  assert.equal(getGateHudState().requires, 'crossing');
  assert.equal(getGateHudState().satisfied, false);
  const d1 = registerBounceDeath();
  assert.ok(d1.mutations.some((id) => hasTraitTag(id, 'crossing')));
  assert.equal(getGateHudState().satisfied, true);

  resetBounceState();
  initRoomBounce(ROOM_03);
  assert.equal(getGateHudState().requires, 'reach');
  assert.equal(getGateHudState().satisfied, false);
  const d1r3 = registerBounceDeath();
  assert.ok(d1r3.mutations.some((id) => hasTraitTag(id, 'reach')));
  assert.equal(getGateHudState().satisfied, true);
}

// 4b. Trait requires & room feature extraction from tile grid (S, B, W, F, C)
{
  const featureGrid = [
    '####################',
    '#..S...B...W...F..C#',
    '#.P..............E.#',
    '####################',
  ];
  const feats = computeRoomFeatures({grid: featureGrid});
  assert.ok(feats.has('sweeper'));
  assert.ok(feats.has('moving_hazard'));
  assert.ok(feats.has('pad'));
  assert.ok(feats.has('breakable_wall'));
  assert.ok(feats.has('flicker'));
  assert.ok(feats.has('chaser'));

  assert.equal(traitMeetsRoomFeatures('sweeper_reverse', feats), true);
  assert.equal(traitMeetsRoomFeatures('pads_reverse', feats), true);
  assert.equal(traitMeetsRoomFeatures('wall_gone', feats), true);
  assert.equal(traitMeetsRoomFeatures('hazards_2x', feats), true);
  assert.equal(traitMeetsRoomFeatures('sweeper_reverse', new Set()), false);
  assert.equal(traitMeetsRoomFeatures('pads_reverse', new Set(['sweeper'])), false);
  assert.equal(traitMeetsRoomFeatures('wall_gone', new Set(['pad'])), false);
  assert.equal(traitMeetsRoomFeatures('half_gravity', new Set()), true);
}

// 5. S6 Batch 1 P0 traits state & runtime hook verification
{
  const {setActiveSimulationTraits, getActiveState} = await import('../src/bounce.js');
  const {Sweeper, Pad} = await import('../src/hazards.js');
  const {loadRoom, isSolidTile} = await import('../src/world.js');
  const {updatePlayer} = await import('../src/player.js');

  // hazards_half
  setActiveSimulationTraits(['hazards_half']);
  assert.equal(getHazardSpeedMultiplier(), 0.5);

  // sweeper_reverse
  setActiveSimulationTraits(['sweeper_reverse']);
  const sw = new Sweeper(100, 100, {dir: 1});
  assert.equal(sw.dir, -1);
  sw.dir = 1;
  sw.reset();
  assert.equal(sw.dir, -1);

  // pads_reverse
  setActiveSimulationTraits(['pads_reverse']);
  const pad = new Pad(64, 128);
  const padPlayer = createPlayer({x: 64, y: 128});
  pad.launch(padPlayer, 1, 1);
  assert.equal(padPlayer.vy, Pad.LAUNCH_VELOCITY);

  // wall_gone ('W' tile)
  const testWallRoom = {
    id: 999,
    name: 'WALL_TEST',
    grid: Array.from({length: 12}, (_, r) =>
      r === 0 || r === 11
        ? '####################'
        : r === 5
          ? '#...W..............#'
          : '#..................#'
    ),
  };
  setActiveSimulationTraits([]);
  const wallWorld = loadRoom(testWallRoom);
  assert.equal(isSolidTile(wallWorld, 4, 5), true);
  assert.equal(isSolidTile(wallWorld, 0, 5), true);
  setActiveSimulationTraits(['wall_gone']);
  assert.equal(isSolidTile(wallWorld, 4, 5), false);
  assert.equal(isSolidTile(wallWorld, 0, 5), true);

  // dash_free
  setActiveSimulationTraits(['dash_free']);
  assert.equal(getActiveState().rules.freeDash, true);
  const dashPlayer = createPlayer({x: 48, y: 96});
  dashPlayer.dashesLeft = 0;
  const res = updatePlayer(dashPlayer, wallWorld, 1 / 60, {right: true, dash: true});
  assert.equal(res.dashed, true);
  assert.equal(dashPlayer.dashesLeft, 0);
}

console.log('ALL TRAITS TESTS PASSED');
