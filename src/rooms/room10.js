import {hasCollectedFile} from '../files.js';

export const ROOM_10_SOURCE = {
  id: 10,
  name: 'SOURCE',
  par: 3,
  breakAfter: 4,
  musicIntensity: 0.12,
  ghostMode: 'solid',
  terminal: {x: 48, y: 150, w: 16, h: 20},
  sendDoor: {x: 256, y: 26, w: 16, h: 16},
  solutionGoal: 'sendDoor',
  requiresFile: 'unsent',
  solution: [
    {dieAt: [12, 10]},
    {dieAt: [15, 7]},
    {dieAt: [17, 5]},
  ],
  curatedCombosStatus: 'validated',
  curatedCombos: [
    ['half_gravity'],
    ['dash_free'],
    ['ice_friction', 'dash_free'], // ZERO DRAG
    ['mirrored_controls'],
    ['ice_friction'],
    ['gravity_flip'],
  ],
  mutationOrder: [
    'half_gravity',
    'dash_free',
    'mirrored_controls',
    'ice_friction',
    'half_jump_double_dash',
  ],
  grid: [
    '####################',
    '#..................#',
    '#..................#',
    '#..............###.#',
    '#..................#',
    '#................^.#',
    '#...............##.#',
    '#..............^...#',
    '#.............##...#',
    '#..................#',
    '#.^......P..^....E.#',
    '####################',
  ],
  onEnter(vars = {}) {
    const hasUnsent =
      typeof vars.hasUnsentFile === 'boolean'
        ? vars.hasUnsentFile
        : hasCollectedFile('unsent');
    return {
      speaker: 'OPERATOR',
      text: hasUnsent
        ? "That's the whole game. Three exits."
        : "That's the whole game. Two exits.",
    };
  },
};
