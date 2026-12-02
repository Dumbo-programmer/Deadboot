export const ROOM_09 = {
  id: 9,
  name: 'DELETE QUEUE',
  par: 3,
  breakAfter: 4,
  ghostMode: 'solid',
  chaser: {startX: -16, speed: 30},
  file: {id: 'unsent'},
  solution: [{dieAt: [5, 10]}],
  curatedCombosStatus: 'validated',
  curatedCombos: [
    ['dash_free'],
    ['half_gravity', 'hazards_half'], // MOON LOAN
    ['half_gravity', 'dash_free'], // NO WEIGHT
    ['ice_friction', 'dash_free'], // ZERO DRAG
    ['hazards_2x', 'mirrored_controls'], // PANIC PATCH
    ['ice_friction'],
  ],
  mutationOrder: [
    'dash_free',
    'half_gravity',
    'hazards_half',
    'half_jump_double_dash',
    'ice_friction',
  ],
  grid: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#................f.#',
    '#...............##.#',
    '#.................E#',
    '#...........########',
    '#.......###........#',
    '#.P..^......^^^^^^.#',
    '####################',
  ],
  variantB: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#................f.#',
    '#..................#',
    '#................E.#',
    '#..............#####',
    '#..................#',
    '#..........####....#',
    '#.P..^......^^^^^^.#',
    '####################',
  ],
  daeMarks: [
    {
      col: 13,
      row: 7,
      count: 23,
    },
  ],
  daeGhost: {
    endType: 'stop',
    waypoints: [
      {x: 36, y: 162, t: 0},
      {x: 84, y: 146, t: 0.65},
      {x: 136, y: 130, t: 1.3},
      {x: 212, y: 114, t: 2.1},
    ],
  },
  onEnter() {
    return [
      {
        speaker: 'SYSTEM',
        text: 'DELETING /DEADBOOT. 71%.',
      },
      {
        speaker: 'OPERATOR',
        text: 'Run.',
      },
    ];
  },
  onFileCollect() {
    return {
      speaker: 'OPERATOR',
      text: 'I never sent that.',
    };
  },
};
