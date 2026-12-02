export const ROOM_08 = {
  id: 8,
  name: 'RECURSION',
  par: 2,
  breakAfter: 4,
  dualLayer: true,
  splitY: 86,
  ghostMode: 'solid',
  file: {id: 'dae_last_session'},
  plates: [{id: 'p_rec', col: 8, row: 9, doorIds: ['d_rec', 'd_rec_b']}],
  doors: [
    {id: 'd_rec', col: 17, row: 6, plateIds: ['p_rec']},
    {id: 'd_rec_b', col: 2, row: 6, plateIds: ['p_rec']},
  ],
  solution: [{dieAt: [8, 4]}],
  curatedCombosStatus: 'validated',
  curatedCombos: [
    ['half_gravity'],
    ['half_gravity', 'dash_free'], // NO WEIGHT
    ['ice_friction', 'dash_free'], // ZERO DRAG
    ['mirrored_controls'],
    ['ice_friction'],
    ['half_jump_double_dash'],
  ],
  mutationOrder: [
    'half_gravity',
    'mirrored_controls',
    'ice_friction',
    'dash_free',
  ],
  grid: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#.P.....^...f......#',
    '##############..####',
    '#................DE#',
    '#...............####',
    '#..................#',
    '#.......O..........#',
    '#..................#',
    '####################',
  ],
  variantB: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#.P.....^...f......#',
    '##########.........#',
    '#ED................#',
    '####...............#',
    '#..................#',
    '#.......O..........#',
    '#..................#',
    '####################',
  ],
  daeMarks: [
    {
      col: 10,
      row: 4,
      count: 2,
    },
  ],
  daeGhost: {
    endType: 'exit',
    waypoints: [
      {x: 36, y: 66, t: 0},
      {x: 132, y: 66, t: 0.9},
      {x: 230, y: 66, t: 1.8},
      {x: 234, y: 90, t: 2.2},
      {x: 290, y: 90, t: 2.9},
    ],
  },
  onEnter() {
    return {
      speaker: 'OPERATOR',
      text: "Top half is normal. Bottom isn't. Don't ask.",
    };
  },
  onGhostVisible() {
    return {
      speaker: 'OPERATOR',
      text: "It's a recording. Don't wave at it.",
    };
  },
};
