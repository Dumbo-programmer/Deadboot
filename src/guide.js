import {ROOMS} from './rooms/index.js';
import {getStoryFileById} from './files.js';

export const GUIDE_ENTRIES = [
  {
    id: 1,
    name: 'BOOT',
    par: 1,
    breakAfter: 3,
    fileName: 'README.txt',
    clear:
      'The exit stays locked until your first death. Jump onto the floor spikes to leave a solid ghost block, then climb the ledges and step across your ghost to the exit.',
    actions:
      'Arrows or A/D move, Space/W/Up jump, Shift/X dash, and R resets your ghosts. Grab README.txt on the top-right ledge before leaving.',
    story:
      'README.txt (Wren, 2024-10-03) explains build 0.9 and its rule: whatever you leave behind stays. If you died in past runs, Operator notes the spikes are unchanged.',
  },
  {
    id: 2,
    name: 'STATIC FIELD',
    par: 2,
    breakAfter: 3,
    fileName: 'todo.md',
    clear:
      'Base jumps cannot cross the wide spike pit behind the wall. Die to roll a crossing mutation (half_gravity, dash_free, wall_gone, or double dash), then cross past the laser sweeper.',
    actions:
      'Time the laser sweeper patrol or climb the upper platform to grab todo.md. Approach Dae\'s 8 death marks on the mid-upper ledge.',
    story:
      'todo.md lists Wren\'s unfinished fixes to stop Dae quitting at Room 3. Dae\'s marks trigger "Those aren\'t mine" - someone already played this build.',
  },
  {
    id: 3,
    name: 'MIRROR HALL',
    par: 2,
    breakAfter: 3,
    fileName: 'commit_41.log',
    clear:
      'The first ledge is too high for a normal jump. Die once on the floor spikes to roll gravity_flip (or half_gravity later), walk along the ceiling, and drop to the upper exit.',
    actions:
      'With gravity_flip or half_gravity active, collect commit_41.log along the ceiling route. Check Dae\'s mark of 61 tries near the top gap.',
    story:
      'commit_41.log and cutscene C1 (after clearing) show why Wren patched respawn(): Dae died 61 times here, so Wren made deaths leave solid blocks.',
  },
  {
    id: 4,
    name: 'LOW BATTERY',
    par: 2,
    breakAfter: 3,
    fileName: 'chat_log.txt',
    clear:
      'Darkness limits vision around Echo. Step on the floor plate to open the exit door, die ON the plate so your ghost holds it down, then pass the sweeper to exit.',
    actions:
      'Watch the sweeper inside your light radius and climb the middle platform for chat_log.txt. Flip the left-wall breaker (E or bump) for a brief floodlight surge; if gravity traps you on the ceiling, hit the ceiling relay or wait a few seconds for auto-reset.',
    story:
      'Operator admits power saving was never turned off. chat_log.txt logs Dae calling Room 4 unfair ("one more"), matching his 14 marks by the plate.',
  },
  {
    id: 5,
    name: 'PAD CITY',
    par: 3,
    breakAfter: 4,
    fileName: 'playtest_notes.txt',
    clear:
      'Bounce on Pad 1 to the mid ledge, or Pad 2 straight onto the right platform. Die on its spikes to place a ghost step, then climb to the upper-right exit. (Alt layout needs no ghost.)',
    actions:
      'Floor pads launch you upward and refresh your dash. Climb left from the mid ledge for playtest_notes.txt. Your first ghost step confirms ghosts are solid.',
    story:
      'playtest_notes.txt logs Dae\'s Run 14 (61 deaths in Room 3, cleared at 11:52pm). Operator remembers Dae bouncing on these pads for five minutes.',
  },
  {
    id: 6,
    name: 'CORRUPTED SECTOR',
    par: 3,
    breakAfter: 4,
    fileName: 'server_notice.eml',
    clear:
      'Flicker blocks blink with the music beat while ghosts stay solid. Cross by timing dashes, leaving a center spike ghost, or riding ceiling downward boosters (v) when gravity flips.',
    actions:
      'Watch blocks flash before disappearing, hit downward boosters (v) if flipped onto the ceiling, and grab server_notice.eml at center.',
    story:
      'server_notice.eml and cutscene C2 explain the corruption: hosting shuts down tonight at 23:59 UTC (2h 19m left), pushing the delete queue to 60%.',
  },
  {
    id: 7,
    name: 'THE DESK',
    par: 2,
    breakAfter: 4,
    fileName: 'respawn.js',
    clear:
      'OS windows act as solid walls and platforms. Close crash.log blocking the exit, drag bash and notes.txt to bridge the pit and weigh bash\'s plate, and leave a spike ghost if needed.',
    actions:
      'Drag windows with the mouse or press TAB (cycle), I/J/K/L (move), U (close/open), and R (reset windows). Grab respawn.js on the top spike ledge.',
    story:
      'Clearing plays cutscene C3: Wren built DEADBOOT in an afternoon for his brother Dae, Echo is a 14-line respawn() loop restored 212 times, and Dae\'s save stays locked.',
  },
  {
    id: 8,
    name: 'RECURSION',
    par: 2,
    breakAfter: 4,
    fileName: 'dae_last_session.log',
    clear:
      'Gravity flips below mid-screen and every death spawns a mirrored twin ghost across the split. Die on the top spike so your twin holds the bottom plate and opens the lower exit door.',
    actions:
      'Pick up dae_last_session.log on the top floor, then drop through the right gap into inverted gravity to reach the exit.',
    story:
      'dae_last_session.log records Dae\'s last session ending at Room 9 (23 deaths, 02:14). Entering Room 9 triggers C4: the 02:14 chat where Wren said "then quit."',
  },
  {
    id: 9,
    name: 'DELETE QUEUE',
    par: 3,
    breakAfter: 4,
    fileName: 'unsent.txt',
    clear:
      'A deletion wall sweeps from the left (delayed 1s per ghost). Use a start-spike death if you want lead time or speed traits, jump the middle ledges, and reach the right exit.',
    actions:
      'Jump onto the upper-right ledge above the exit to grab unsent.txt before leaving; holding unsent.txt unlocks the third ending in Room 10.',
    story:
      'unsent.txt (02:47, 33 minutes after Dae quit) is the draft Wren never sent: "hey / the game is still up / same link / i didn\'t mean quit."',
  },
  {
    id: 10,
    name: 'SOURCE',
    par: 3,
    breakAfter: 4,
    fileName: null,
    clear:
      'Three endings: (1) DELETE: hold E at the left terminal for 2s, then touch spikes. (2) KEEP RUNNING: enter the bottom-right exit. (3) SEND: climb 3 right-side spike ghosts to top-right SEND.',
    actions:
      'Hold E at the green terminal to disable respawn(). If top-right reads EMPTY DRAFT, collect unsent.txt in Room 9 first so the door activates as SEND.',
    story:
      'Three outcomes: wipe 214 files and shut down (E1), add a daily 03:00 cron restore (E2), or send unsent.txt to Dae, whose reply reflects your files and Room 3 deaths (E3).',
  },
];

export function getGuideEntry(index) {
  const idx = Math.max(0, Math.min(GUIDE_ENTRIES.length - 1, index | 0));
  const entry = GUIDE_ENTRIES[idx];
  const room = ROOMS[idx];
  const fileObj = room?.file?.id ? getStoryFileById(room.file.id) : null;
  return {
    ...entry,
    par: room?.par ?? entry.par,
    breakAfter: room?.breakAfter ?? entry.breakAfter,
    fileName: fileObj ? fileObj.name : entry.fileName,
  };
}
