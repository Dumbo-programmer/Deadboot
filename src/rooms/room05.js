export const ROOM_05 = {
  id: 5,
  name: 'PAD CITY',
  par: 3,
  breakAfter: 4,
  ghostMode: 'solid',
  file: {id: 'playtest_notes'},
  switches: [
    {id: 'r5_grav_ceil', kind: 'gravity', col: 10, row: 1, wall: 'top'},
  ],
  solution: [{dieAt: [14, 6]}],
  solutionB: [],
  curatedCombosStatus: 'validated',
  curatedCombos: [
    ['half_gravity'],
    ['dash_free'],
    ['half_gravity', 'dash_free'], // NO WEIGHT
    ['ice_friction', 'dash_free'], // ZERO DRAG
    ['gravity_flip', 'mirrored_controls'], // DOUBLE NEGATIVE
    ['mirrored_controls'],
  ],
  mutationOrder: [
    'half_gravity',
    'dash_free',
    'pads_reverse',
    'ice_friction',
    'half_jump_double_dash',
  ],
  grid: [
    '####################',
    '#..................#',
    '#..................#',
    '#..f..............E#',
    '#..###...........###',
    '#......###.........#',
    '#.............^^^..#',
    '#...........####...#',
    '#..................#',
    '#........#.........#',
    '#.P..B.....B.......#',
    '####################',
  ],
  variantB: [
    '####################',
    '#..................#',
    '#.E................#',
    '#.####.............#',
    '#...........###....#',
    '#......###.........#',
    '#..................#',
    '#....####..........#',
    '#..................#',
    '#..........#.......#',
    '#...B........B...P.#',
    '####################',
  ],
  daeMarks: [
    {
      col: 14,
      row: 5,
      count: 17,
    },
  ],
  daeGhost: {
    endType: 'exit',
    waypoints: [
      {x: 36, y: 162, t: 0},
      {x: 84, y: 162, t: 0.5},
      {x: 84, y: 98, t: 1.0},
      {x: 132, y: 82, t: 1.6},
      {x: 180, y: 100, t: 2.1},
      {x: 180, y: 162, t: 2.6},
      {x: 180, y: 98, t: 3.1},
      {x: 204, y: 98, t: 3.5},
      {x: 228, y: 90, t: 3.8},
      {x: 288, y: 50, t: 4.3},
    ],
  },
  onEnter() {
    return {
      speaker: 'OPERATOR',
      text: 'dae kept bouncing on these pads for five minutes.',
    };
  },
  onFirstGhostStep() {
    return [
      {
        speaker: 'SYSTEM',
        text: 'GHOSTS ARE SOLID.',
      },
      {
        speaker: 'OPERATOR',
        text: 'Never documented that. Sorry.',
      },
    ];
  },
};
