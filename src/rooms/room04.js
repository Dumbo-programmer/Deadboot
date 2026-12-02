export const ROOM_04 = {
  id: 4,
  name: 'LOW BATTERY',
  par: 2,
  darkRadius: 42,
  ghostMode: 'solid',
  file: {id: 'chat_log'},
  plates: [
    {id: 'p1', col: 8, row: 10, doorIds: ['d1']},
    {id: 'p1b', col: 7, row: 10, doorIds: ['d1']},
  ],
  doors: [{id: 'd1', col: 17, row: 10, plateIds: ['p1', 'p1b']}],
  switches: [
    {id: 'r4_light', kind: 'light', col: 1, row: 9, wall: 'left'},
    {id: 'r4_grav_ceil', kind: 'gravity', col: 10, row: 1, wall: 'top'},
  ],
  solution: [{dieAt: [8, 10]}],
  solutionB: [{dieAt: [7, 10]}],
  curatedCombosStatus: 'validated',
  curatedCombos: [
    ['half_gravity'],
    ['half_gravity', 'hazards_half'], // MOON LOAN
    ['ice_friction', 'dash_free'], // ZERO DRAG
    ['half_gravity', 'dash_free'], // NO WEIGHT
    ['hazards_2x', 'mirrored_controls'], // PANIC PATCH
    ['ice_friction', 'sweeper_reverse'],
  ],
  mutationOrder: [
    'half_gravity',
    'hazards_half',
    'sweeper_reverse',
    'ice_friction',
    'hazards_2x',
  ],
  grid: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#........f.........#',
    '#.......###........#',
    '#................###',
    '#.....#..........###',
    '#.P.....O..S.....DE#',
    '####################',
  ],
  variantB: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#.......###........#',
    '#................###',
    '#................###',
    '#.P....O..S......DE#',
    '####################',
  ],
  daeMarks: [
    {
      col: 8,
      row: 9,
      count: 14,
    },
  ],
  daeGhost: {
    endType: 'exit',
    waypoints: [
      {x: 36, y: 162, t: 0},
      {x: 96, y: 130, t: 0.7},
      {x: 132, y: 162, t: 1.3},
      {x: 274, y: 162, t: 2.6},
      {x: 290, y: 162, t: 3.0},
    ],
  },
  onEnter() {
    return {
      speaker: 'OPERATOR',
      text: 'Power saving. I never turned it off.',
    };
  },
  onPlateSeen() {
    return {
      speaker: 'OPERATOR',
      text: 'something has to stay on the plate.',
    };
  },
};
