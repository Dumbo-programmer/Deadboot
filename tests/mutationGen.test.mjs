// @ts-nocheck
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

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
  TRAITS,
  TRAIT_LIST,
  getTrait,
  getTraitGroupTags,
  hasTraitTag,
} = await import('../src/traits.js');
const {
  mulberry32,
  hashSeed,
  computeSeverityBudget,
  isValidTraitCombo,
  listAllCombos,
  hasGateCandidate,
  generateMutationSet,
} = await import('../src/mutationGen.js');
const {
  getActiveMutations,
  getGateHudState,
  getRunSeed,
  hydrateBounceFromSave,
  initRoomBounce,
  registerBounceDeath,
  resetBounceState,
  setRunSeed,
} = await import('../src/bounce.js');
const {ROOM_02} = await import('../src/rooms/room02.js');
const {ROOM_03} = await import('../src/rooms/room03.js');

// 1. Seeded PRNG & same seed -> identical output
{
  const a = mulberry32(123456);
  const b = mulberry32(123456);
  for (let i = 0; i < 20; i++) {
    assert.equal(a(), b(), 'mulberry32 produces identical sequences for identical seeds');
  }

  const s1 = hashSeed(0xdeadbeef, 3, 2);
  const s2 = hashSeed(0xdeadbeef, 3, 2);
  const s3 = hashSeed(0xdeadbeef, 3, 3);
  assert.equal(s1, s2);
  assert.notEqual(s1, s3);

  const g1 = generateMutationSet({
    room: {id: 5},
    runSeed: 0x12345678,
    roomId: 5,
    deathIndex: 2,
    tier: 2,
    bounceMeter: 40,
  });
  const g2 = generateMutationSet({
    room: {id: 5},
    runSeed: 0x12345678,
    roomId: 5,
    deathIndex: 2,
    tier: 2,
    bounceMeter: 40,
  });
  assert.deepEqual(g1, g2, 'Same seed/room/death produces identical mutation set');

  // Same seed via bounce runtime produces identical room death mutations
  const recordRun = (seed) => {
    resetBounceState();
    setRunSeed(seed);
    initRoomBounce({id: 5, breakAfter: 4, safeFallback: ['ice_friction']});
    const r1 = registerBounceDeath();
    const r2 = registerBounceDeath();
    const r3 = registerBounceDeath();
    return [r1.mutations, r2.mutations, r3.mutations];
  };
  assert.deepEqual(recordRun(0xabcdef01), recordRun(0xabcdef01));
}

// 2. Gate rooms ALWAYS get the required tag across many seeds + hasGateCandidate check
{
  assert.equal(hasGateCandidate(ROOM_02), true);
  assert.equal(hasGateCandidate(ROOM_03), true);
  assert.equal(
    hasGateCandidate({
      id: 99,
      gate: {type: 'needs_tag', requires: 'float'},
      forbidTags: ['float'],
    }),
    false
  );

  const r2Combos = listAllCombos(ROOM_02);
  assert.ok(
    r2Combos.some((c) => c.some((id) => hasTraitTag(id, 'crossing'))),
    'Room 2 has at least one candidate with crossing tag'
  );
  const r3Combos = listAllCombos(ROOM_03);
  assert.ok(
    r3Combos.some((c) => c.some((id) => hasTraitTag(id, 'reach'))),
    'Room 3 has at least one candidate with reach tag'
  );

  for (let i = 1; i <= 60; i++) {
    const seed = i * 977 + 13;
    resetBounceState();
    setRunSeed(seed);
    initRoomBounce(ROOM_02);
    const d1r2 = registerBounceDeath();
    assert.ok(
      d1r2.mutations.some((id) => hasTraitTag(id, 'crossing')),
      `Seed ${seed}: Room 2 death 1 must satisfy crossing gate`
    );
    assert.equal(getGateHudState().satisfied, true);

    resetBounceState();
    setRunSeed(seed);
    initRoomBounce(ROOM_03);
    const d1r3 = registerBounceDeath();
    assert.ok(
      d1r3.mutations.some((id) => hasTraitTag(id, 'reach')),
      `Seed ${seed}: Room 3 death 1 must satisfy reach gate`
    );
    assert.equal(getGateHudState().satisfied, true);
  }
}

// 3. Conflicts, group-tag duplicates, category duplicates, forbidTags, requireTags, helpful > 1
{
  // Direct conflict & shared group tag ('gravity')
  assert.equal(
    isValidTraitCombo(['gravity_flip', 'half_gravity'], {budget: 5}),
    false
  );
  // Same category ('physics') without explicit conflict: mirrored_controls + ice_friction
  assert.equal(
    isValidTraitCombo(['mirrored_controls', 'ice_friction'], {budget: 5}),
    false
  );
  // Different categories ('physics' + 'hazard') within budget 3
  assert.equal(
    isValidTraitCombo(['ice_friction', 'hazards_2x'], {budget: 3}),
    true
  );
  // Exceeds budget
  assert.equal(
    isValidTraitCombo(['ice_friction', 'hazards_2x'], {budget: 2}),
    false
  );
  // forbidTags & requireTags
  assert.equal(
    isValidTraitCombo(['gravity_flip'], {budget: 5, forbidTags: ['inverted']}),
    false
  );
  assert.equal(
    isValidTraitCombo(['ice_friction'], {budget: 5, requireTags: ['slide']}),
    true
  );
  assert.equal(
    isValidTraitCombo(['mirrored_controls'], {budget: 5, requireTags: ['slide']}),
    false
  );

  // Verify every combo returned by listAllCombos satisfies all invariants across varied rooms
  const sampleRooms = [
    {id: 1, maxBudget: 3},
    {id: 2, maxBudget: 5},
    {id: 3, maxBudget: 4, forbidTags: ['gravity_flip']},
    {id: 4, maxBudget: 5, requireTags: ['speed']},
  ];
  for (const room of sampleRooms) {
    const combos = listAllCombos(room);
    assert.ok(combos.length > 0);
    for (const combo of combos) {
      assert.ok(combo.length >= 1 && combo.length <= 3);
      let cost = 0;
      let helpfulCount = 0;
      const cats = new Set();
      const groups = new Set();
      for (const id of combo) {
        const trait = getTrait(id);
        cost += trait.cost;
        if (trait.helpful) {
          helpfulCount += 1;
        }
        if (trait.category !== 'visual') {
          assert.equal(cats.has(trait.category), false, 'No duplicate non-visual categories');
          cats.add(trait.category);
        }
        for (const g of getTraitGroupTags(id)) {
          assert.equal(groups.has(g), false, 'No shared group tags');
          groups.add(g);
        }
      }
      assert.ok(cost <= room.maxBudget);
      assert.ok(helpfulCount <= 1, 'At most 1 helpful trait');
      for (let i = 0; i < combo.length; i++) {
        for (let j = i + 1; j < combo.length; j++) {
          const a = TRAITS[combo[i]];
          const b = TRAITS[combo[j]];
          assert.equal(a.conflicts.includes(b.id), false);
          assert.equal(b.conflicts.includes(a.id), false);
        }
      }
    }
  }
}

// 4. Budget formula: clamp(1 + tier + floor(bounceMeter / 35), 1, 5) capped by room.maxBudget (default 3)
{
  assert.equal(computeSeverityBudget(0, 0), 1);
  assert.equal(computeSeverityBudget(1, 0), 2);
  assert.equal(computeSeverityBudget(1, 35), 3);
  assert.equal(computeSeverityBudget(2, 70), 3, 'Default maxBudget caps at 3');
  assert.equal(computeSeverityBudget(2, 70, {maxBudget: 5}), 5);
  assert.equal(computeSeverityBudget(3, 100, {maxBudget: 5}), 5, 'Clamped at 5');
  assert.equal(computeSeverityBudget(2, 50, {maxBudget: 1}), 1, 'Capped by room.maxBudget=1');

  for (let seed = 1; seed <= 40; seed++) {
    const res = generateMutationSet({
      room: {id: 6, maxBudget: 1},
      runSeed: seed,
      roomId: 6,
      deathIndex: seed,
      tier: 2,
      bounceMeter: 70,
    });
    const totalCost = res.traits.reduce((sum, id) => sum + getTrait(id).cost, 0);
    assert.equal(res.budget, 1);
    assert.ok(totalCost <= 1, `Cost ${totalCost} exceeds budget 1`);
  }
}

// 5. Avoids repeating traits used in the previous 2 deaths in the room
{
  const recentTraits = ['ice_friction', 'half_jump_double_dash'];
  for (let seed = 1; seed <= 30; seed++) {
    const res = generateMutationSet({
      room: {id: 7, maxBudget: 3},
      runSeed: seed,
      roomId: 7,
      deathIndex: 4,
      tier: 1,
      bounceMeter: 15,
      recentTraits,
    });
    for (const id of res.traits) {
      assert.equal(
        recentTraits.includes(id),
        false,
        `Trait ${id} should be avoided when non-recent alternatives exist`
      );
    }
  }

  // Through bounce.js room death sequence (breakAfter: 5 avoids consecutive repeats)
  resetBounceState();
  setRunSeed(0x42424242);
  initRoomBounce({
    id: 88,
    breakAfter: 5,
    safeFallback: ['ice_friction', 'half_gravity', 'mirrored_controls'],
  });
  registerBounceDeath(); // death 1: palette
  const d2 = registerBounceDeath(); // death 2: trait set A
  const d3 = registerBounceDeath(); // death 3: trait set B
  const d4 = registerBounceDeath(); // death 4: trait set C
  assert.ok(d2.mutations.length >= 1 && d3.mutations.length >= 1 && d4.mutations.length >= 1);
  for (const id of d3.mutations) {
    assert.equal(d2.mutations.includes(id), false, 'Death 3 avoids Death 2 trait');
  }
  for (const id of d4.mutations) {
    assert.equal(d2.mutations.includes(id), false, 'Death 4 avoids Death 2 trait');
    assert.equal(d3.mutations.includes(id), false, 'Death 4 avoids Death 3 trait');
  }
}

// 6. Fallback after 20 failed attempts + defaults to room.mutationOrder
{
  const impossibleRoom = {
    id: 91,
    maxBudget: 1,
    forbidTags: TRAIT_LIST.map((t) => t.id),
    safeFallback: ['ice_friction'],
  };
  const res1 = generateMutationSet({
    room: impossibleRoom,
    runSeed: 777,
    roomId: 91,
    deathIndex: 1,
    tier: 1,
    bounceMeter: 0,
  });
  assert.equal(res1.attempts, 20);
  assert.equal(res1.usedFallback, true);
  assert.deepEqual(res1.traits, ['ice_friction']);

  const defaultOrderRoom = {
    id: 92,
    maxBudget: 1,
    forbidTags: TRAIT_LIST.map((t) => t.id),
    mutationOrder: ['half_jump_double_dash', 'ice_friction'],
  };
  const res2 = generateMutationSet({
    room: defaultOrderRoom,
    runSeed: 777,
    roomId: 92,
    deathIndex: 1,
    tier: 1,
    bounceMeter: 0,
  });
  assert.equal(res2.attempts, 20);
  assert.equal(res2.usedFallback, true);
  assert.deepEqual(res2.traits, ['half_jump_double_dash']);
}

  // 7. Persistence of runSeed + Pause screen displays SEED
{
  resetBounceState();
  setRunSeed(0x0a1b2c3d);
  hydrateBounceFromSave();
  assert.equal(getRunSeed(), 0x0a1b2c3d);

  const mainSrc = fs.readFileSync(path.resolve('src/main.js'), 'utf8');
  assert.ok(mainSrc.includes('SEED: ${seedHex}'), 'Pause screen displays runSeed');
}

// 8. 300-seed invariant check across Rooms 1-3 for Deaths 1-3:
// active set is in validated pool for current variant (with [] allowed on Room 1 bounce_key death 1)
// and zero traits share a semantic group tag.
{
  const {ROOM_01} = await import('../src/rooms/room01.js');
  const {isVariantBActive} = await import('../src/bounce.js');
  const {sameTraitCombo} = await import('../src/mutationGen.js');
  const validCombos = JSON.parse(
    fs.readFileSync(path.resolve('validCombos.json'), 'utf8')
  );

  const assertNoGroupConflicts = (combo, context) => {
    const seenGroups = new Set();
    for (const id of combo) {
      for (const g of getTraitGroupTags(id)) {
        assert.equal(
          seenGroups.has(g),
          false,
          `${context}: shared group tag '${g}' in ${JSON.stringify(combo)}`
        );
        seenGroups.add(g);
      }
    }
  };

  const rooms = [ROOM_01, ROOM_02, ROOM_03];
  for (let i = 1; i <= 300; i++) {
    const seed = (i * 2654435761) >>> 0;
    for (const room of rooms) {
      resetBounceState();
      setRunSeed(seed);
      initRoomBounce(room);

      let prevActive = getActiveMutations();
      for (let death = 1; death <= 3; death++) {
        const res = registerBounceDeath();
        const active = getActiveMutations();
        const variantKey = isVariantBActive() ? 'variantB' : 'variantA';
        const pool = validCombos[String(room.id)][variantKey];

        assertNoGroupConflicts(active, `seed=${seed} room=${room.id} death=${death}`);

        if (room.gate?.type === 'needs_tag') {
          const reqTag = room.gate.requires || room.gate.tag;
          assert.ok(
            active.some((id) => hasTraitTag(id, reqTag)),
            `seed=${seed} room=${room.id} death=${death}: missing required tag ${reqTag} in ${JSON.stringify(active)}`
          );
        }

        if (room.id === 1 && death === 1) {
          assert.deepEqual(active, [], 'Room 1 death 1 stays empty (bounce_key recolor)');
        } else {
          assert.ok(
            pool.some((combo) => sameTraitCombo(combo, active)),
            `seed=${seed} room=${room.id} death=${death} (${variantKey}): active=${JSON.stringify(active)} not in validated pool ${JSON.stringify(pool)}`
          );
          if (death === 2 && room.id !== 1) {
            const eligibleDiff = pool.some(
              (c) =>
                !sameTraitCombo(c, prevActive) &&
                (!room.gate?.requires || c.some((id) => hasTraitTag(id, room.gate.requires)))
            );
            if (eligibleDiff) {
              assert.equal(
                sameTraitCombo(active, prevActive),
                false,
                `seed=${seed} room=${room.id} death=2 should switch combo when another eligible combo exists`
              );
            }
          }
          if (death === 3) {
            assert.equal(res.breakRoom, true);
            assert.equal(isVariantBActive(), true);
          }
        }
        prevActive = active;
      }
    }
  }
}

// 9. Trait requires filtering: Rooms 1 and 3 never include pads_reverse or wall_gone
{
  const {ROOM_01} = await import('../src/rooms/room01.js');
  const validCombos = JSON.parse(
    fs.readFileSync(path.resolve('validCombos.json'), 'utf8')
  );

  for (const room of [ROOM_01, ROOM_03]) {
    for (const variantB of [false, true]) {
      const combos = listAllCombos(room, {variantB});
      assert.equal(
        combos.some((c) => c.includes('pads_reverse') || c.includes('wall_gone')),
        false,
        `Room ${room.id} (${variantB ? 'B' : 'A'}) listAllCombos must exclude pads_reverse and wall_gone`
      );
      const variantKey = variantB ? 'variantB' : 'variantA';
      const pool = validCombos[String(room.id)][variantKey];
      assert.equal(
        pool.some((c) => c.includes('pads_reverse') || c.includes('wall_gone')),
        false,
        `Room ${room.id} (${variantKey}) validCombos pool must exclude pads_reverse and wall_gone`
      );
    }
  }

  assert.equal(
    isValidTraitCombo(['wall_gone'], {roomFeatures: new Set()}),
    false,
    'wall_gone rejected when breakable_wall feature is absent'
  );
  assert.equal(
    isValidTraitCombo(['wall_gone'], {roomFeatures: new Set(['breakable_wall'])}),
    true,
    'wall_gone allowed when breakable_wall feature is present'
  );
  assert.equal(
    isValidTraitCombo(['pads_reverse'], {roomFeatures: new Set(['sweeper'])}),
    false,
    'pads_reverse rejected when pad feature is absent'
  );

  // NO-OP detection: trait that produces identical simulated world & result matches BASE simSignature
  const {runSolver} = await import('../tools/validate.js');
  const noopTestRoom = {
    id: 998,
    name: 'NOOP_TEST',
    grid: [
      '####################',
      '#..................#',
      '#..................#',
      '#..................#',
      '#..................#',
      '#..................#',
      '#..................#',
      '#..................#',
      '#..................#',
      '#..................#',
      '#.P...............E#',
      '####################',
    ],
  };
  const baseSim = runSolver({room: noopTestRoom, combo: []});
  const padRevSim = runSolver({room: noopTestRoom, combo: ['pads_reverse']});
  const wallGoneSim = runSolver({room: noopTestRoom, combo: ['wall_gone']});
  assert.equal(padRevSim.simSignature, baseSim.simSignature, 'pads_reverse in padless room is NO-OP');
  assert.equal(wallGoneSim.simSignature, baseSim.simSignature, 'wall_gone in wall-less room is NO-OP');
}

// 10. Rooms 4-10 validated combo pools (4-6 combos, marked "validated", Patch Card choices & NAMED_COMBOS)
{
  const {ROOM_04} = await import('../src/rooms/room04.js');
  const {ROOM_05} = await import('../src/rooms/room05.js');
  const {ROOM_06} = await import('../src/rooms/room06.js');
  const {ROOM_07} = await import('../src/rooms/room07.js');
  const {ROOM_08} = await import('../src/rooms/room08.js');
  const {ROOM_09} = await import('../src/rooms/room09.js');
  const {ROOM_10_SOURCE} = await import('../src/rooms/room10.js');
  const {applyPatchSelection, getPatchCardChoices} = await import('../src/bounce.js');
  const {getNamedCombo} = await import('../src/traits.js');
  const {validatePoolIntegrity} = await import('../tools/validate.js');

  const validCombos = JSON.parse(
    fs.readFileSync(path.resolve('validCombos.json'), 'utf8')
  );
  const poolCheck = validatePoolIntegrity(validCombos);
  assert.equal(
    poolCheck.passed,
    true,
    `validatePoolIntegrity failed: ${poolCheck.errors.join('; ')}`
  );

  const curatedRooms = [ROOM_04, ROOM_05, ROOM_06, ROOM_07, ROOM_08, ROOM_09, ROOM_10_SOURCE];
  for (const room of curatedRooms) {
    assert.equal(
      room.curatedCombosStatus,
      'validated',
      `Room ${room.id} must be marked "validated"`
    );
    assert.ok(
      Array.isArray(room.curatedCombos) &&
        room.curatedCombos.length >= 4 &&
        room.curatedCombos.length <= 6,
      `Room ${room.id} curatedCombos must have 4-6 combos, got ${room.curatedCombos?.length}`
    );

    const entry = validCombos[String(room.id)];
    assert.ok(entry, `validCombos.json missing room ${room.id}`);
    assert.equal(
      entry.status,
      'validated',
      `validCombos.json[${room.id}].status must be "validated"`
    );
    assert.ok(
      entry.variantA.length >= 4 && entry.variantA.length <= 6,
      `validCombos.json[${room.id}].variantA must have 4-6 combos`
    );

    const namedInPool = room.curatedCombos.filter((c) => getNamedCombo(c) !== null);
    assert.ok(
      namedInPool.length >= 1,
      `Room ${room.id} validated pool must include >= 1 named combo`
    );

    // Patch Card choices split helpful vs hurtful across real choices and fire NAMED_COMBOS
    resetBounceState();
    setRunSeed(0x13572468);
    initRoomBounce(room);
    const choices = getPatchCardChoices(room);
    assert.equal(choices.length, 2, `Room ${room.id} getPatchCardChoices must return 2 choices`);
    assert.notDeepEqual(choices[0], choices[1], `Room ${room.id} choices must be distinct`);
    const firstHelpful = choices[0].some((id) => Boolean(getTrait(id)?.helpful));
    const secondHelpful = choices[1].some((id) => Boolean(getTrait(id)?.helpful));
    assert.equal(firstHelpful, true, `Room ${room.id} choice 1 should be helpful`);
    assert.equal(secondHelpful, false, `Room ${room.id} choice 2 should be hurtful`);

    // Verify NAMED_COMBO can fire via applyPatchSelection and Patch Card selection over seeds
    let firedNamed = null;
    for (const c of namedInPool) {
      const applied = applyPatchSelection(c);
      if (applied.namedCombo) {
        firedNamed = applied.namedCombo;
        break;
      }
    }
    assert.ok(firedNamed, `Room ${room.id} must be able to fire a NAMED_COMBO via applyPatchSelection`);

    if (room.id <= 9) {
      let firedFromCardChoice = false;
      for (let s = 1; s <= 12; s++) {
        resetBounceState();
        setRunSeed(s * 997);
        initRoomBounce(room);
        const cardChoices = getPatchCardChoices(room);
        for (const ch of cardChoices) {
          if (applyPatchSelection(ch).namedCombo) {
            firedFromCardChoice = true;
          }
        }
      }
      assert.equal(
        firedFromCardChoice,
        true,
        `Room ${room.id} getPatchCardChoices must surface NAMED_COMBOS across seeds`
      );
    }
  }
}

// 11. Regression guard: no solution replay may be UNKNOWN or FAIL, and no shipped pool combo may be UNSOLVABLE
{
  const {ROOM_01} = await import('../src/rooms/room01.js');
  const {ROOM_04} = await import('../src/rooms/room04.js');
  const {ROOM_05} = await import('../src/rooms/room05.js');
  const {ROOM_06} = await import('../src/rooms/room06.js');
  const {ROOM_07} = await import('../src/rooms/room07.js');
  const {ROOM_08} = await import('../src/rooms/room08.js');
  const {ROOM_09} = await import('../src/rooms/room09.js');
  const {ROOM_10_SOURCE} = await import('../src/rooms/room10.js');
  const {TEST_ANCHOR} = await import('../src/rooms/testHazards.js');
  const {replaySolutionRoom, runSolver} = await import('../tools/validate.js');

  const allById = {
    '1': ROOM_01,
    '2': ROOM_02,
    '3': ROOM_03,
    '4': ROOM_04,
    '5': ROOM_05,
    '6': ROOM_06,
    '7': ROOM_07,
    '8': ROOM_08,
    '9': ROOM_09,
    '10': ROOM_10_SOURCE,
    '105': TEST_ANCHOR,
  };

  for (const room of [ROOM_01, ROOM_04, ROOM_05, ROOM_06, ROOM_07, ROOM_08, ROOM_09, ROOM_10_SOURCE, TEST_ANCHOR]) {
    const resA = replaySolutionRoom(room, {useVariantB: false});
    assert.equal(resA.status, 'PASS', `Room ${room.id} Var A solution replay must PASS, got ${resA.status}: ${resA.reason}`);
    if (room.variantB && Array.isArray(room.solutionB)) {
      const resB = replaySolutionRoom(room, {useVariantB: true});
      assert.equal(resB.status, 'PASS', `Room ${room.id} Var B solution replay must PASS, got ${resB.status}: ${resB.reason}`);
    }
  }

  const validCombos = JSON.parse(fs.readFileSync(path.resolve('validCombos.json'), 'utf8'));
  for (const [roomKey, entry] of Object.entries(validCombos)) {
    const room = allById[roomKey];
    assert.ok(room, `Unexpected room key ${roomKey} in validCombos.json`);
    for (const [variantKey, combos] of Object.entries(entry)) {
      if (variantKey === 'status') continue;
      const useVariantB = variantKey === 'variantB';
      for (const combo of combos) {
        if (Number(roomKey) >= 4 && Number(roomKey) <= 10) {
          const res = replaySolutionRoom(room, {useVariantB, combo});
          assert.equal(
            res.status,
            'PASS',
            `Room ${roomKey} (${variantKey}) shipped combo ${JSON.stringify(combo)} failed: ${res.status} (${res.reason})`
          );
        } else {
          const res = runSolver({room, useVariantB, combo, exitOpen: true});
          assert.equal(
            res.status,
            'SOLVABLE',
            `Room ${roomKey} (${variantKey}) shipped combo ${JSON.stringify(combo)} was ${res.status}`
          );
        }
      }
    }
  }
}

console.log('ALL MUTATION GEN TESTS PASSED');
