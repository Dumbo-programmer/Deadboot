export const ROOM_02 = {
  id: 2,
  name: 'STATIC FIELD',
  par: 2,
  gate: {type: 'needs_tag', requires: 'crossing'},
  ghostMode: 'solid',
  file: {id: 'todo'},
  mutationOrder: [
    'half_gravity',
    'half_jump_double_dash',
    'wall_gone',
    'dash_free',
    'mirrored_controls',
    'ice_friction',
    'hazards_2x',
    'gravity_flip',
  ],
  grid: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#...........f......#',
    '#.....############.#',
    '#..................#',
    '#..................#',
    '#...##^^^^^^^#.S#E.#',
    '#..##############..#',
    '##P..W............##',
    '####################',
  ],
  variantB: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#.############.....#',
    '#..................#',
    '#..................#',
    '#.E#S.#^^^^^^^##...#',
    '#..##############..#',
    '##............W..P##',
    '####################',
  ],
  daeMarks: [
    {
      col: 6,
      row: 7,
      count: 8,
      range: 26,
      dialogue: [
        {speaker: 'SYSTEM', text: 'UNKNOWN MARKS IN LEVEL DATA.'},
        {speaker: 'OPERATOR', text: "Those aren't mine."},
      ],
    },
  ],
  daeGhost: {
    endType: 'exit',
    waypoints: [
      {x: 36, y: 162, t: 0},
      {x: 68, y: 162, t: 0.4},
      {x: 52, y: 130, t: 0.9},
      {x: 68, y: 114, t: 1.3},
      {x: 112, y: 66, t: 2.0},
      {x: 244, y: 66, t: 3.1},
      {x: 274, y: 130, t: 3.9},
    ],
  },
  onEnter() {
    return {
      speaker: 'OPERATOR',
      text: 'the bar is a scanline. took all night.',
    };
  },
  onDeath({deaths}) {
    if (deaths === 2) {
      return {
        speaker: 'OPERATOR',
        text: "Gravity changed. That's a feature.",
      };
    }
    return null;
  },
};
