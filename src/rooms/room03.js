export const ROOM_03 = {
  id: 3,
  name: 'MIRROR HALL',
  par: 2,
  gate: {type: 'needs_tag', requires: 'reach'},
  ghostMode: 'solid',
  file: {id: 'commit_41'},
  mutationOrder: [
    'gravity_flip',
    'mirrored_controls',
    'half_gravity',
    'ice_friction',
    'hazards_2x',
    'half_jump_double_dash',
  ],
  grid: [
    '####################',
    '#.....#.....#...E..#',
    '#.............f....#',
    '#..................#',
    '#..................#',
    '#............###...#',
    '#........###.......#',
    '#.....##...........#',
    '#..###.............#',
    '#..................#',
    '#.P....^^^^^^^^^^^.#',
    '####################',
  ],
  variantB: [
    '####################',
    '#.E.....#..........#',
    '#....f.............#',
    '#..................#',
    '#..................#',
    '#...###............#',
    '#.......###........#',
    '#...........###....#',
    '#.............###..#',
    '#..................#',
    '#.^^^^^^^......P...#',
    '####################',
  ],
  daeMarks: [
    {
      col: 13,
      row: 4,
      count: 61,
      range: 28,
      dialogue: {
        speaker: 'OPERATOR',
        text: 'Sixty-one tries at one jump.',
      },
    },
  ],
  daeGhost: {
    endType: 'exit',
    waypoints: [
      {x: 36, y: 162, t: 0},
      {x: 58, y: 114, t: 0.7},
      {x: 96, y: 98, t: 1.3},
      {x: 148, y: 82, t: 1.9},
      {x: 214, y: 66, t: 2.6},
      {x: 256, y: 18, t: 3.4},
    ],
  },
  onEnter() {
    return {
      speaker: 'OPERATOR',
      text: 'Left is right in here. Read the patch.',
    };
  },
  onDeath({deaths}) {
    if (deaths === 3) {
      return [
        {
          speaker: 'SYSTEM',
          text: 'ROOM RECOMPILED.',
        },
        {
          speaker: 'OPERATOR',
          text: 'He always cleared it right after this.',
        },
      ];
    }
    return null;
  },
};
