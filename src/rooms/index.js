/**
 * Room Schema:
 * - id: number (unique room index)
 * - name: string (HUD display name)
 * - par?: number (target deaths for par mark)
 * - gate?: { type: 'bounce_key' | 'needs_tag', requires?: string }
 * - ghostMode?: 'off' | 'visual' | 'solid' (default 'solid')
 * - breakAfter?: number (default 3; room deaths before Tier 3 BREAK triggers)
 * - ghostMax?: number (default 3; max active death ghosts retained in room)
 * - darkRadius?: number (optional radial vision spotlight radius)
 * - dualLayer?: boolean (optional split top/bottom gravity mirror layer)
 * - splitY?: number (pixel Y split boundary for dualLayer)
 * - windows?: Array<{ id, title, x, y, w, h, closable?, draggable?, plateId? }>
 * - terminal?: { x, y, w, h }
 * - sendDoor?: { x, y, w, h }
 * - daeGhost?: { endType: 'exit' | 'die' | 'stop', dieGhostTile?, waypoints }
 * - daeMarks?: Array<{ col, row, count, range?, dialogue? }>
 * - mutationOrder?: string[] (deterministic priority list of mutation IDs for this room)
 * - grid: string[] (20x12 ASCII tile map: '#', 'W', 'P', 'E', '^', 'S', 'F', 'B', 'C', 'O', 'D', 'f', '.')
 * - variantB?: string[] (20x12 ASCII structural rewrite swapped on Tier 3 BREAK)
 * - plates?: Array<{ id?: string, col?, row?, windowId?, offsetX?, offsetY?, doorIds?: string[] }>
 * - doors?: Array<{ id?: string, col: number, row: number, plateIds?: string[] }>
 * - file?: { id: string, col?: number, row?: number }
 * - solution?: Array<{ dieAt?: [number, number] }>
 * - chaser?: { startX: number, speed: number }
 * - musicIntensity?: number (0..1)
 */
import {ROOM_01} from './room01.js';
import {ROOM_02} from './room02.js';
import {ROOM_03} from './room03.js';
import {ROOM_04} from './room04.js';
import {ROOM_05} from './room05.js';
import {ROOM_06} from './room06.js';
import {ROOM_07} from './room07.js';
import {ROOM_08} from './room08.js';
import {ROOM_09} from './room09.js';
import {ROOM_10_SOURCE} from './room10.js';
import {TEST_HAZARD_ROOMS} from './testHazards.js';

export const ROOMS = [
  ROOM_01,
  ROOM_02,
  ROOM_03,
  ROOM_04,
  ROOM_05,
  ROOM_06,
  ROOM_07,
  ROOM_08,
  ROOM_09,
  ROOM_10_SOURCE,
];
export const ALL_ROOMS = [...ROOMS, ...TEST_HAZARD_ROOMS];
