export const ROOM_01 = {
  id: 1,
  name: 'BOOT',
  par: 1,
  gate: {type: 'bounce_key'},
  ghostMode: 'solid',
  file: {id: 'readme'},
  mutationOrder: [
    'half_gravity',
    'mirrored_controls',
    'ice_friction',
    'half_jump_double_dash',
    'hazards_2x',
    'gravity_flip',
  ],
  grid: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#.............f.E..#',
    '#............#####.#',
    '#........###.......#',
    '#.....##...........#',
    '#.P..#..^^.........#',
    '####################',
  ],
  variantB: [
    '####################',
    '#..................#',
    '#..................#',
    '#.E................#',
    '#.####.............#',
    '#.......###........#',
    '#...........###....#',
    '#..............###.#',
    '#..........###.....#',
    '#.....###..........#',
    '#.P.^^....^^^^^^...#',
    '####################',
  ],
  solution: [{dieAt: [8, 10]}],
  daeGhost: {
    endType: 'exit',
    dieGhostTile: [8, 10],
    waypoints: [
      {x: 36, y: 162, t: 0},
      {x: 74, y: 162, t: 0.45},
      {x: 84, y: 138, t: 0.72},
      {x: 112, y: 146, t: 0.98},
      {x: 132, y: 160, t: 1.25, action: 'die'},
      {x: 36, y: 162, t: 1.65, action: 'respawn'},
      {x: 74, y: 162, t: 2.0},
      {x: 84, y: 138, t: 2.25},
      {x: 132, y: 130, t: 2.65},
      {x: 156, y: 114, t: 3.05},
      {x: 214, y: 98, t: 3.55},
      {x: 258, y: 98, t: 4.0},
    ],
  },
  onEnter({totalBounces, lifetimeBounces, ngPlus}) {
    if (ngPlus) {
      return {
        speaker: 'SYSTEM',
        text: 'NO OPERATOR CONNECTED.',
      };
    }
    if (totalBounces > 0 || lifetimeBounces > 0) {
      return {
        speaker: 'OPERATOR',
        text: 'Same spikes as last time.',
      };
    }
    return null;
  },
  onEnterDelayed(elapsed, {totalBounces, lifetimeBounces, deaths}) {
    if (
      elapsed >= 2 &&
      totalBounces === 0 &&
      lifetimeBounces === 0 &&
      deaths === 0
    ) {
      return {
        speaker: 'OPERATOR',
        text: 'Arrows and space. Avoid the spikes.',
      };
    }
    return null;
  },
  onDeath({deaths, firstDeathHintSeen = false}) {
    if (deaths === 1) {
      const lines = [
        {
          speaker: 'SYSTEM',
          text: 'RESPAWN() CALLED. COUNT: 1.',
        },
      ];
      if (!firstDeathHintSeen) {
        lines.push({
          speaker: 'OPERATOR',
          text: 'What you leave behind stays. Use it.',
        });
      }
      return lines;
    }
    if (deaths === 3) {
      return {
        speaker: 'SYSTEM',
        text: 'ROOM RECOMPILED.',
      };
    }
    return null;
  },
};
