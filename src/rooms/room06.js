export const ROOM_06 = {
  id: 6,
  name: 'CORRUPTED SECTOR',
  par: 3,
  breakAfter: 4,
  ghostMode: 'solid',
  file: {id: 'server_notice'},
  switches: [
    {id: 'r6_grav_ceil', kind: 'gravity', col: 9, row: 1, wall: 'top'},
  ],
  solution: [{dieAt: [10, 10]}],
  curatedCombosStatus: 'validated',
  curatedCombos: [
    ['half_gravity'],
    ['half_gravity', 'dash_free'], // NO WEIGHT
    ['ice_friction', 'dash_free'], // ZERO DRAG
    ['gravity_flip'],
    ['gravity_flip', 'mirrored_controls'], // DOUBLE NEGATIVE
    ['half_jump_double_dash'],
  ],
  mutationOrder: [
    'hazards_half',
    'half_gravity',
    'half_jump_double_dash',
    'ice_friction',
    'dash_free',
    'gravity_flip',
  ],
  grid: [
    '####################',
    '#....#......v..#..v#',
    '#....#.........#...#',
    '#..............#...#',
    '#..................#',
    '#..................#',
    '#.........f........#',
    '#..................#',
    '#P...FF..FF..FF...E#',
    '####............####',
    '#...^^^^^^^^^^^^...#',
    '####################',
  ],
  variantB: [
    '####################',
    '#v..#..v.......#...#',
    '#...#..........#...#',
    '#...#..............#',
    '#..................#',
    '#..................#',
    '#.........f........#',
    '#..................#',
    '#E...FF..FF..FF...P#',
    '####............####',
    '#...^^^^^^^^^^^^...#',
    '####################',
  ],
  daeMarks: [
    {
      col: 8,
      row: 7,
      count: 11,
    },
  ],
  daeGhost: {
    endType: 'exit',
    waypoints: [
      {x: 20, y: 130, t: 0},
      {x: 84, y: 114, t: 0.7},
      {x: 148, y: 114, t: 1.4},
      {x: 212, y: 114, t: 2.1},
      {x: 288, y: 130, t: 2.9},
    ],
  },
  onEnter() {
    return [
      {
        speaker: 'SYSTEM',
        text: 'SECTOR 6 CORRUPT. TILES ON BEAT.',
      },
      {
        speaker: 'OPERATOR',
        text: 'Ghosts ignore the beat. Use that.',
      },
    ];
  },
  onFileCollect() {
    return {
      speaker: 'OPERATOR',
      text: "That's why the queue is moving.",
    };
  },
};
