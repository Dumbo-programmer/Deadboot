// @ts-nocheck
/**
 * Offline deterministic level & combo validator for DEADBOOT.
 *
 * NOTE: SOLVABLE proves a kinematic route from P to E exists under the frame-stepped
 * simulation rules, NOT that the route is fun, readable, or fair to a human player.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

if (typeof globalThis.window === 'undefined') {
  const memStore = new Map();
  const ls = {
    getItem: (k) => (memStore.has(k) ? memStore.get(k) : null),
    setItem: (k, v) => memStore.set(k, String(v)),
    removeItem: (k) => memStore.delete(k),
    clear: () => memStore.clear(),
  };
  globalThis.localStorage = ls;
  globalThis.window = {localStorage: ls};
}

import {
  getActiveMutations,
  getRoomDeaths,
  initRoomBounce,
  isExitUnlocked,
  registerBounceDeath,
  resetBounceState,
  setActiveSimulationTraits,
} from '../src/bounce.js';
import {collectFileId, hasCollectedFile} from '../src/files.js';
import {addDeathGhost, snapDeathToTile} from '../src/ghosts.js';
import {resetBeatClock, setBeatTime} from '../src/hazards.js';
import {listAllCombos} from '../src/mutationGen.js';
import {createPlayer, resetPlayer, updatePlayer} from '../src/player.js';
import {ALL_ROOMS} from '../src/rooms/index.js';
import {ROOM_01} from '../src/rooms/room01.js';
import {ROOM_02} from '../src/rooms/room02.js';
import {ROOM_03} from '../src/rooms/room03.js';
import {ROOM_04} from '../src/rooms/room04.js';
import {ROOM_05} from '../src/rooms/room05.js';
import {ROOM_06} from '../src/rooms/room06.js';
import {ROOM_07} from '../src/rooms/room07.js';
import {ROOM_08} from '../src/rooms/room08.js';
import {ROOM_09} from '../src/rooms/room09.js';
import {ROOM_10_SOURCE} from '../src/rooms/room10.js';
import {TEST_ANCHOR} from '../src/rooms/testHazards.js';
import {
  TRAIT_LIST,
  getNamedCombo,
  getTrait,
  getTraitGroupTags,
  hasTraitTag,
  traitMeetsRoomFeatures,
} from '../src/traits.js';
import {
  GRID_OFFSET_Y,
  TILE_SIZE,
  checkExitHit,
  checkHazardDeath,
  computeRoomFeatures,
  isSolidTile,
  loadRoom,
  moveDeskWindow,
  resetWorldHazards,
  toggleDeskWindowClosed,
  updatePlateDoorStates,
  updateWorldHazards,
} from '../src/world.js';

const DT = 1 / 60;
const MAX_STATES = 200_000;
const MAX_TIGHTNESS = 50;
const MAX_SEARCH_FRAMES = 900; // 15s max simulated route length

const VALIDATED_ROOMS = [ROOM_01, ROOM_02, ROOM_03, TEST_ANCHOR];
const CURATED_ROOMS = [ROOM_04, ROOM_05, ROOM_06, ROOM_07, ROOM_08, ROOM_09];
const SOLUTION_ROOMS = [
  ROOM_01,
  ROOM_04,
  ROOM_05,
  ROOM_06,
  ROOM_07,
  ROOM_08,
  ROOM_09,
  ROOM_10_SOURCE,
  TEST_ANCHOR,
];

class MinHeap {
  constructor() {
    this.items = [];
  }

  get size() {
    return this.items.length;
  }

  push(node) {
    this.items.push(node);
    this._bubbleUp(this.items.length - 1);
  }

  pop() {
    if (this.items.length === 0) {
      return null;
    }
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0) {
      this.items[0] = last;
      this._sinkDown(0);
    }
    return top;
  }

  _bubbleUp(idx) {
    const item = this.items[idx];
    while (idx > 0) {
      const parentIdx = (idx - 1) >> 1;
      const parent = this.items[parentIdx];
      if (item.f >= parent.f) {
        break;
      }
      this.items[idx] = parent;
      this.items[parentIdx] = item;
      idx = parentIdx;
    }
  }

  _sinkDown(idx) {
    const len = this.items.length;
    const item = this.items[idx];
    while (true) {
      const leftIdx = idx * 2 + 1;
      const rightIdx = leftIdx + 1;
      let smallest = idx;
      if (leftIdx < len && this.items[leftIdx].f < this.items[smallest].f) {
        smallest = leftIdx;
      }
      if (rightIdx < len && this.items[rightIdx].f < this.items[smallest].f) {
        smallest = rightIdx;
      }
      if (smallest === idx) {
        break;
      }
      this.items[idx] = this.items[smallest];
      this.items[smallest] = item;
      idx = smallest;
    }
  }
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a, b) {
  if (!a || !b) {
    return a || b || 1;
  }
  return Math.min(2400, Math.round((a * b) / gcd(a, b)));
}

function computeSweeperBounds(world, sweeper) {
  let leftBound = sweeper.minX;
  let rightBound = sweeper.maxX;
  const cy = sweeper.y + sweeper.h * 0.5;
  if (world && world.isSolidAtPoint) {
    for (let x = Math.floor(sweeper.startX); x >= sweeper.minX; x--) {
      if (world.isSolidAtPoint(x, cy)) {
        leftBound = x + 1;
        break;
      }
    }
    for (let x = Math.floor(sweeper.startX + sweeper.w); x <= sweeper.maxX + sweeper.w; x++) {
      if (world.isSolidAtPoint(x, cy)) {
        rightBound = x - sweeper.w - 1;
        break;
      }
    }
  }
  return {
    leftBound,
    rightBound,
    span: Math.max(16, rightBound - leftBound),
  };
}

function computePeriodicHazardZones(world) {
  const zones = [];
  if (world.sweepers && world.sweepers.length > 0) {
    for (let i = 0; i < world.sweepers.length; i++) {
      const s = world.sweepers[i];
      const {leftBound, rightBound} = computeSweeperBounds(world, s);
      zones.push({
        minX: leftBound - 48,
        maxX: rightBound + s.w + 48,
        minY: s.y - 40,
        maxY: s.y + s.h + 40,
      });
    }
  }
  if (world.flickers && world.flickers.length > 0) {
    for (let i = 0; i < world.flickers.length; i++) {
      const f = world.flickers[i];
      zones.push({
        minX: f.x - 48,
        maxX: f.x + f.w + 48,
        minY: f.y - 40,
        maxY: f.y + f.h + 40,
      });
    }
  }
  return zones;
}

function isNearPeriodicHazard(player, zones) {
  if (!zones || zones.length === 0) {
    return false;
  }
  const px = player.x + player.w * 0.5;
  const py = player.y + player.h * 0.5;
  for (let i = 0; i < zones.length; i++) {
    const z = zones[i];
    if (px >= z.minX && px <= z.maxX && py >= z.minY && py <= z.maxY) {
      return true;
    }
  }
  return false;
}

function computeRoomHazardPeriod(world, speedMultiplier = 1) {
  let period = 1;
  if (world.flickers && world.flickers.length > 0) {
    // 120 BPM = 2 beats/sec -> 30 frames/beat -> 60 frames full phase cycle
    period = lcm(period, 60);
  }
  if (world.sweepers && world.sweepers.length > 0) {
    for (let i = 0; i < world.sweepers.length; i++) {
      const s = world.sweepers[i];
      const {span} = computeSweeperBounds(world, s);
      const stepPerFrame = Math.max(0.1, s.speed * speedMultiplier * DT);
      const cycleFrames = Math.max(1, Math.round((2 * span) / stepPerFrame));
      period = lcm(period, cycleFrames);
    }
  }
  return period;
}

function snapshotPlayer(player) {
  return {
    x: player.x,
    y: player.y,
    vx: player.vx,
    vy: player.vy,
    grounded: player.grounded,
    coyoteTimer: player.coyoteTimer,
    dashesLeft: player.dashesLeft,
    dashTimer: player.dashTimer,
    facing: player.facing,
    gravitySign: player.gravitySign,
    prevJumpHeld: player.prevJumpHeld,
  };
}

function restorePlayer(player, snap) {
  player.x = snap.x;
  player.y = snap.y;
  player.vx = snap.vx;
  player.vy = snap.vy;
  player.grounded = snap.grounded;
  player.coyoteTimer = snap.coyoteTimer;
  player.dashesLeft = snap.dashesLeft;
  player.dashTimer = snap.dashTimer;
  player.facing = snap.facing;
  player.gravitySign = snap.gravitySign;
  player.prevJumpHeld = snap.prevJumpHeld;
}

function snapshotDynamicWorld(world) {
  const snap = {};
  if (world.sweepers.length > 0) {
    snap.sweepers = world.sweepers.map((s) => ({
      x: s.x,
      dir: s.dir,
      pulse: s.pulse,
    }));
  }
  if (world.flickers.length > 0) {
    snap.flickers = world.flickers.map((f) => ({
      active: f.active,
      suppressed: f.suppressed,
      warning: f.warning,
    }));
  }
  if (world.pads.length > 0) {
    snap.pads = world.pads.map((p) => ({
      cooldown: p.cooldown,
      flashTimer: p.flashTimer,
    }));
  }
  if (world.doors && world.doors.length > 0) {
    snap.doors = world.doors.map((d) => d.open);
  }
  if (world.chaser) {
    snap.chaser = {x: world.chaser.x, time: world.chaser.time};
  }
  return snap;
}

function restoreDynamicWorld(world, snap) {
  if (snap.sweepers) {
    for (let i = 0; i < world.sweepers.length; i++) {
      world.sweepers[i].x = snap.sweepers[i].x;
      world.sweepers[i].dir = snap.sweepers[i].dir;
      world.sweepers[i].pulse = snap.sweepers[i].pulse;
    }
  }
  if (snap.flickers) {
    for (let i = 0; i < world.flickers.length; i++) {
      world.flickers[i].active = snap.flickers[i].active;
      world.flickers[i].suppressed = snap.flickers[i].suppressed;
      world.flickers[i].warning = snap.flickers[i].warning;
    }
  }
  if (snap.pads) {
    for (let i = 0; i < world.pads.length; i++) {
      world.pads[i].cooldown = snap.pads[i].cooldown;
      world.pads[i].flashTimer = snap.pads[i].flashTimer;
    }
  }
  if (snap.doors) {
    for (let i = 0; i < world.doors.length; i++) {
      world.doors[i].open = snap.doors[i];
    }
  }
  if (snap.chaser && world.chaser) {
    world.chaser.x = snap.chaser.x;
    world.chaser.time = snap.chaser.time;
  }
}

function quantizeVel(v, step = 60) {
  if (Math.abs(v) < 0.5) {
    return 0;
  }
  const mag = 1 + Math.floor(Math.abs(v) / step);
  return v > 0 ? mag : -mag;
}

function mixHashInt(h, val) {
  let x = (h ^ (val | 0)) >>> 0;
  return Math.imul(x, 16777619) >>> 0;
}

function hashSimNode(h, frame, playerSnap, worldSnap) {
  let next = mixHashInt(h, frame);
  next = mixHashInt(next, Math.round(playerSnap.x * 16));
  next = mixHashInt(next, Math.round(playerSnap.y * 16));
  next = mixHashInt(next, Math.round(playerSnap.vx * 8));
  next = mixHashInt(next, Math.round(playerSnap.vy * 8));
  next = mixHashInt(next, playerSnap.grounded ? 1 : 0);
  next = mixHashInt(next, playerSnap.dashesLeft);
  if (worldSnap.sweepers) {
    for (let i = 0; i < worldSnap.sweepers.length; i++) {
      next = mixHashInt(next, Math.round(worldSnap.sweepers[i].x * 16));
      next = mixHashInt(next, worldSnap.sweepers[i].dir);
    }
  }
  if (worldSnap.flickers) {
    for (let i = 0; i < worldSnap.flickers.length; i++) {
      next = mixHashInt(next, worldSnap.flickers[i].active ? 1 : 0);
    }
  }
  if (worldSnap.pads) {
    for (let i = 0; i < worldSnap.pads.length; i++) {
      next = mixHashInt(next, Math.round(worldSnap.pads[i].cooldown * 100));
    }
  }
  if (worldSnap.doors) {
    for (let i = 0; i < worldSnap.doors.length; i++) {
      next = mixHashInt(next, worldSnap.doors[i] ? 1 : 0);
    }
  }
  if (worldSnap.chaser) {
    next = mixHashInt(next, Math.round(worldSnap.chaser.x * 16));
  }
  return next;
}

function makeStateHash(
  player,
  frame,
  hazardPeriod,
  exactPhase = false,
  hazardZones = null
) {
  const rx = Math.round(player.x / 2);
  const ry = Math.round(player.y / 2);
  const rvx = quantizeVel(player.vx, 60);
  const rvy = quantizeVel(player.vy, 60);
  const grounded = player.grounded ? 1 : 0;
  const dashes = player.dashesLeft;
  const dashing = player.dashTimer > 0 ? 1 : 0;

  let phase = 0;
  if (
    hazardPeriod > 1 &&
    (exactPhase || !hazardZones || isNearPeriodicHazard(player, hazardZones))
  ) {
    const rawPhase = frame % hazardPeriod;
    if (exactPhase) {
      phase = rawPhase;
    } else {
      const bucketSize =
        hazardPeriod <= 60 ? 3 : Math.max(1, Math.ceil(hazardPeriod / 10));
      phase = Math.floor(rawPhase / bucketSize);
    }
  }

  return `${rx},${ry},${rvx},${rvy},${grounded},${dashes},${dashing},${phase}`;
}

const INPUT_DIRECTIONS = [
  {left: false, right: true},
  {left: true, right: false},
  {left: false, right: false},
];

function computeDistanceGrid(world, goalBox) {
  const cols = 20;
  const rows = 12;
  const dist = new Int16Array(cols * rows).fill(999);
  const goalTx = Math.max(
    0,
    Math.min(cols - 1, Math.floor((goalBox.x + goalBox.w * 0.5) / TILE_SIZE))
  );
  const goalTy = Math.max(
    0,
    Math.min(
      rows - 1,
      Math.floor((goalBox.y + goalBox.h * 0.5 - GRID_OFFSET_Y) / TILE_SIZE)
    )
  );

  const q = [];
  let head = 0;
  dist[goalTy * cols + goalTx] = 0;
  q.push(goalTx, goalTy);

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  while (head < q.length) {
    const cx = q[head++];
    const cy = q[head++];
    const cd = dist[cy * cols + cx];
    for (let i = 0; i < 4; i++) {
      const nx = cx + dirs[i][0];
      const ny = cy + dirs[i][1];
      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) {
        continue;
      }
      if (isSolidTile(world, nx, ny)) {
        continue;
      }
      // Doors block unless open
      let closedDoor = false;
      if (Array.isArray(world.doors)) {
        for (let d = 0; d < world.doors.length; d++) {
          const door = world.doors[d];
          if (!door.open && door.tx === nx && door.ty === ny) {
            closedDoor = true;
            break;
          }
        }
      }
      if (closedDoor) {
        continue;
      }
      const nIdx = ny * cols + nx;
      if (dist[nIdx] > cd + 1) {
        dist[nIdx] = cd + 1;
        q.push(nx, ny);
      }
    }
  }
  return dist;
}

function estimateSweeperEtaFrames(simWorld, goalBox, speedMult) {
  if (!simWorld || !Array.isArray(simWorld.sweepers) || simWorld.sweepers.length === 0) {
    return 0;
  }
  let bestEta = Infinity;
  for (let i = 0; i < simWorld.sweepers.length; i++) {
    const s = simWorld.sweepers[i];
    if (s.y >= goalBox.y + goalBox.h || s.y + s.h <= goalBox.y) {
      continue;
    }
    const overlapX = s.x < goalBox.x + goalBox.w && s.x + s.w > goalBox.x;
    if (overlapX) {
      return 0;
    }
    const stepPerFrame = Math.max(0.1, s.speed * speedMult * DT);
    let distPx = 0;
    if (goalBox.x + goalBox.w <= s.x) {
      if (s.dir < 0) {
        distPx = s.x - (goalBox.x + goalBox.w);
      } else {
        const toTurn = Math.max(0, s.maxX - s.x);
        const turnBack = Math.max(0, s.maxX - (goalBox.x + goalBox.w));
        distPx = toTurn + turnBack;
      }
    } else {
      if (s.dir > 0) {
        distPx = goalBox.x - (s.x + s.w);
      } else {
        const toTurn = Math.max(0, s.x - s.minX);
        const turnBack = Math.max(0, goalBox.x - (s.minX + s.w));
        distPx = toTurn + turnBack;
      }
    }
    const eta = distPx / stepPerFrame;
    if (eta < bestEta) {
      bestEta = eta;
    }
  }
  return Number.isFinite(bestEta) ? bestEta : 0;
}

function buildGoalHeuristic(world, goalBox, {goalMode = 'exit', speedMult = 1} = {}) {
  const distGrid = computeDistanceGrid(world, goalBox);
  const gx = goalBox.x + goalBox.w * 0.5;
  const gy = goalBox.y + goalBox.h * 0.5;
  return (player, simWorld = null) => {
    const px = player.x + player.w * 0.5;
    const py = player.y + player.h * 0.5;
    const tx = Math.max(0, Math.min(19, Math.floor(px / TILE_SIZE)));
    const ty = Math.max(0, Math.min(11, Math.floor((py - GRID_OFFSET_Y) / TILE_SIZE)));
    const tileDist = distGrid[ty * 20 + tx];
    const baseH =
      tileDist >= 999
        ? (Math.abs(gx - px) + Math.abs(gy - py)) / 4.0
        : tileDist * 4;
    if (goalMode === 'dieAtTile') {
      const sweeperEta = estimateSweeperEtaFrames(simWorld, goalBox, speedMult);
      return Math.max(baseH, sweeperEta);
    }
    return baseH;
  };
}

const SUBSTEPS = 2;

export function runSolver({
  room,
  useVariantB = false,
  combo = [],
  exitOpen = true,
  existingWorld = null,
  goalMode = 'exit', // 'exit' | 'dieAtTile' | 'sendDoor'
  targetTile = null, // [col, row] when goalMode === 'dieAtTile'
  maxRoutes = MAX_TIGHTNESS,
  recordTrace = false,
}) {
  const stateObj = setActiveSimulationTraits(combo, {exitOpen});
  const mods = stateObj.physics;
  const speedMult = stateObj.hazards.speedMultiplier;

  const world = existingWorld || loadRoom(room, useVariantB);
  resetBeatClock();
  resetWorldHazards(world);

  const player = createPlayer(world.spawn);
  resetPlayer(player, world.spawn);
  updatePlateDoorStates(world, player);

  let goalBox = world.exit;
  if (goalMode === 'dieAtTile' && targetTile) {
    goalBox = {
      x: targetTile[0] * TILE_SIZE,
      y: GRID_OFFSET_Y + targetTile[1] * TILE_SIZE,
      w: TILE_SIZE,
      h: TILE_SIZE,
    };
  } else if (goalMode === 'sendDoor') {
    goalBox = world.sendDoor
      ? {
          tx: Math.floor((world.sendDoor.x + world.sendDoor.w * 0.5) / TILE_SIZE),
          ty: Math.floor(
            (world.sendDoor.y + world.sendDoor.h * 0.5 - GRID_OFFSET_Y) / TILE_SIZE
          ),
          ...world.sendDoor,
        }
      : null;
  }
  if (!goalBox) {
    return {status: 'UNSOLVABLE', tightness: 0, statesVisited: 0, trace: null};
  }
  if ((goalMode === 'exit' || goalMode === 'sendDoor') && !isExitUnlocked()) {
    return {status: 'UNSOLVABLE', tightness: 0, statesVisited: 0, trace: null};
  }

  const hazardPeriod = computeRoomHazardPeriod(world, speedMult);
  const hazardZones = computePeriodicHazardZones(world);
  const exactPhase = goalMode === 'dieAtTile';
  const distGrid = computeDistanceGrid(world, goalBox);
  if (
    (goalMode === 'exit' || goalMode === 'sendDoor') &&
    Array.isArray(world.doors) &&
    world.doors.some((d) => !d.open)
  ) {
    const sTx = Math.max(0, Math.min(19, Math.floor((player.x + player.w * 0.5) / TILE_SIZE)));
    const sTy = Math.max(0, Math.min(11, Math.floor((player.y + player.h * 0.5 - GRID_OFFSET_Y) / TILE_SIZE)));
    const anyPlateCloseToDoor = world.doors.some(
      (d) =>
        !d.open &&
        world.plates.some(
          (p) => Math.hypot(p.x - d.x, p.y - d.y) <= TILE_SIZE + player.w + 4
        )
    );
    if (distGrid[sTy * 20 + sTx] >= 999 && !anyPlateCloseToDoor) {
      return {
        status: 'UNSOLVABLE',
        tightness: 0,
        statesVisited: 1,
        simSignature: 'UNSOLVABLE:0:1:sealed_door',
        trace: null,
      };
    }
  }
  const heuristic = buildGoalHeuristic(world, goalBox, {goalMode, speedMult});

  const visited = new Set();
  const heap = new MinHeap();
  const foundRouteKeys = new Set();
  let winningTrace = null;
  let statesVisited = 0;
  let hitCap = false;

  let simHash = 2166136261 >>> 0;
  const initSnap = snapshotPlayer(player);
  const initWorld = snapshotDynamicWorld(world);
  simHash = hashSimNode(simHash, 0, initSnap, initWorld);
  const initHash = makeStateHash(
    player,
    0,
    hazardPeriod,
    exactPhase,
    hazardZones
  );
  visited.add(initHash);
  heap.push({
    f: heuristic(player, world) * 1.4,
    g: 0,
    frame: 0,
    player: initSnap,
    world: initWorld,
    trace: recordTrace ? [] : null,
  });

  const simPlayer = createPlayer(world.spawn);

  while (heap.size > 0) {
    if (statesVisited >= MAX_STATES) {
      hitCap = true;
      break;
    }

    const node = heap.pop();
    statesVisited += 1;
    simHash = hashSimNode(simHash, node.frame, node.player, node.world);

    if (node.frame >= MAX_SEARCH_FRAMES) {
      continue;
    }

    const canDash =
      (Boolean(stateObj.rules.freeDash) || node.player.dashesLeft > 0) &&
      node.player.dashTimer <= 0;
    const canJumpAction =
      node.player.grounded ||
      node.player.coyoteTimer > 0 ||
      node.player.vy * mods.gravitySign < 0;

    const dirList = INPUT_DIRECTIONS;
    const jumpList = canJumpAction ? [false, true] : [false];
    const dashList = canDash ? [false, true] : [false];

    for (let d = 0; d < dirList.length; d++) {
      const dir = dirList[d];
      for (let j = 0; j < jumpList.length; j++) {
        const jump = jumpList[j];
        for (let k = 0; k < dashList.length; k++) {
          const dash = dashList[k];

          restorePlayer(simPlayer, node.player);
          restoreDynamicWorld(world, node.world);
          setBeatTime(node.frame * DT);

          let outcome = 'ok'; // 'ok' | 'dead' | 'goal'
          let stepFrame = node.frame;
          const subInputs = [];

          for (let sub = 0; sub < SUBSTEPS; sub++) {
            const subInput = {
              left: dir.left,
              right: dir.right,
              jump: sub === 0 ? jump : false,
              dash: sub === 0 ? dash : false,
              jumpHeld: jump,
            };
            if (recordTrace) {
              subInputs.push(subInput);
            }
            updateWorldHazards(world, simPlayer, DT, {advanceBeat: true});
            updatePlayer(simPlayer, world, DT, subInput);
            stepFrame += 1;

            const dead = checkHazardDeath(world, simPlayer);
            if (goalMode === 'dieAtTile') {
              const tileBox = snapDeathToTile(simPlayer, world);
              if (
                dead &&
                tileBox.tx === targetTile[0] &&
                tileBox.ty === targetTile[1]
              ) {
                return {
                  status: 'SOLVABLE',
                  tightness: 1,
                  statesVisited,
                  simSignature: `SOLVABLE:1:${statesVisited}:${simHash}`,
                  trace: recordTrace ? [...node.trace, ...subInputs] : null,
                  deathPlayer: snapshotPlayer(simPlayer),
                };
              }
              if (dead) {
                outcome = 'dead';
                break;
              }
            } else {
              if (dead) {
                outcome = 'dead';
                break;
              }
              const reachedGoal =
                goalMode === 'sendDoor'
                  ? Boolean(
                      world.sendDoor &&
                        simPlayer.x < world.sendDoor.x + world.sendDoor.w &&
                        simPlayer.x + simPlayer.w > world.sendDoor.x &&
                        simPlayer.y < world.sendDoor.y + world.sendDoor.h &&
                        simPlayer.y + simPlayer.h > world.sendDoor.y
                    )
                  : checkExitHit(world, simPlayer);
              if (reachedGoal) {
                outcome = 'goal';
                const routeKey = `${Math.round(simPlayer.x / 2)},${Math.round(simPlayer.y / 2)},${quantizeVel(simPlayer.vx, 60)},${quantizeVel(simPlayer.vy, 60)},${Math.floor(stepFrame / 4)}`;
                if (!foundRouteKeys.has(routeKey)) {
                  foundRouteKeys.add(routeKey);
                  simHash = mixHashInt(simHash, stepFrame);
                  simHash = mixHashInt(simHash, Math.round(simPlayer.x * 16));
                  simHash = mixHashInt(simHash, Math.round(simPlayer.y * 16));
                  if (!winningTrace && recordTrace) {
                    winningTrace = [...node.trace, ...subInputs];
                  }
                  if (foundRouteKeys.size >= maxRoutes) {
                    const tightness = Math.min(MAX_TIGHTNESS, foundRouteKeys.size);
                    return {
                      status: 'SOLVABLE',
                      tightness,
                      statesVisited,
                      simSignature: `SOLVABLE:${tightness}:${statesVisited}:${simHash}`,
                      trace: winningTrace,
                    };
                  }
                }
                break;
              }
            }
          }

          if (outcome !== 'ok') {
            continue;
          }

          const hash = makeStateHash(
            simPlayer,
            stepFrame,
            hazardPeriod,
            exactPhase,
            hazardZones
          );
          if (visited.has(hash)) {
            continue;
          }
          visited.add(hash);

          const nextG = node.g + SUBSTEPS;
          const h = heuristic(simPlayer, world);
          heap.push({
            f: nextG + h * 1.4,
            g: nextG,
            frame: stepFrame,
            player: snapshotPlayer(simPlayer),
            world: snapshotDynamicWorld(world),
            trace: recordTrace ? [...node.trace, ...subInputs] : null,
          });
        }
      }
    }
  }

  if (foundRouteKeys.size > 0) {
    const tightness = Math.min(MAX_TIGHTNESS, foundRouteKeys.size);
    return {
      status: 'SOLVABLE',
      tightness,
      statesVisited,
      simSignature: `SOLVABLE:${tightness}:${statesVisited}:${simHash}`,
      trace: winningTrace,
    };
  }

  const finalStatus = hitCap ? 'UNKNOWN' : 'UNSOLVABLE';
  return {
    status: finalStatus,
    tightness: 0,
    statesVisited,
    simSignature: `${finalStatus}:0:${statesVisited}:${simHash}`,
    trace: null,
  };
}

export function replaySolutionRoom(
  room,
  {useVariantB = false, combo = null} = {}
) {
  resetBounceState();
  initRoomBounce(room);
  const world = loadRoom(room, useVariantB);
  const player = createPlayer(world.spawn);
  resetBeatClock();
  resetWorldHazards(world);
  resetPlayer(player, world.spawn);
  updatePlateDoorStates(world, player);

  const steps =
    useVariantB && Array.isArray(room.solutionB)
      ? room.solutionB
      : Array.isArray(room.solution)
        ? room.solution
        : [];
  const stepLogs = [];
  let fixedCombo = Array.isArray(room.solutionCombo) ? [...room.solutionCombo] : [];
  const death2Combo = Array.isArray(combo) ? [...combo] : null;
  let deathCount = 0;
  let totalStatesVisited = 0;
  setActiveSimulationTraits(fixedCombo, {exitOpen: isExitUnlocked()});

  if (room.solutionGoal === 'sendDoor') {
    const withoutGhostsRes = runSolver({
      room,
      useVariantB,
      combo: fixedCombo,
      exitOpen: isExitUnlocked(),
      existingWorld: loadRoom(room, useVariantB),
      goalMode: 'sendDoor',
      maxRoutes: 1,
    });
    totalStatesVisited += withoutGhostsRes.statesVisited || 0;
    if (withoutGhostsRes.status === 'SOLVABLE') {
      return {
        passed: false,
        status: 'FAIL',
        reason: 'SEND door was reachable without ghost stairs',
        stepLogs,
        tightness: 0,
        statesVisited: totalStatesVisited,
      };
    }
    stepLogs.push(`sendDoor without ghosts=${withoutGhostsRes.status}`);
  }

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (step.closeWindow) {
      const idx = (world.windows || []).findIndex((w) => w.id === step.closeWindow);
      if (idx < 0) {
        return {
          passed: false,
          status: 'FAIL',
          reason: `Missing window '${step.closeWindow}' to close`,
          stepLogs,
        };
      }
      if (!world.windows[idx].closed) {
        const ok = toggleDeskWindowClosed(world, idx, player);
        if (!ok || !world.windows[idx].closed) {
          return {
            passed: false,
            status: 'FAIL',
            reason: `Failed to close window '${step.closeWindow}'`,
            stepLogs,
          };
        }
      }
      updatePlateDoorStates(world, player);
      stepLogs.push(`closeWindow=${step.closeWindow} -> closed=true`);
      continue;
    }

    if (step.moveWindow) {
      const {id, x, y} = step.moveWindow;
      const idx = (world.windows || []).findIndex((w) => w.id === id);
      if (idx < 0) {
        return {
          passed: false,
          status: 'FAIL',
          reason: `Missing window '${id}' to move`,
          stepLogs,
        };
      }
      moveDeskWindow(world, idx, x, y, player);
      updatePlateDoorStates(world, player);
      const win = world.windows[idx];
      const overlapsEcho =
        player.x < win.x + win.w &&
        player.x + player.w > win.x &&
        player.y < win.y + win.h &&
        player.y + player.h > win.y;
      if (overlapsEcho) {
        return {
          passed: false,
          status: 'FAIL',
          reason: `Moved window '${id}' overlapped Echo`,
          stepLogs,
        };
      }
      stepLogs.push(`moveWindow=${id} -> (${win.x},${win.y})`);
      continue;
    }

    if (!step.dieAt) {
      continue;
    }

    if (Array.isArray(step.combo)) {
      fixedCombo = [...step.combo];
    }
    setActiveSimulationTraits(fixedCombo, {exitOpen: isExitUnlocked()});
    const res = runSolver({
      room,
      useVariantB,
      combo: fixedCombo,
      exitOpen: isExitUnlocked(),
      existingWorld: world,
      goalMode: 'dieAtTile',
      targetTile: step.dieAt,
      maxRoutes: 1,
      recordTrace: true,
    });
    totalStatesVisited += res.statesVisited || 0;

    if (res.status !== 'SOLVABLE' || !res.trace) {
      return {
        passed: false,
        status: res.status === 'UNKNOWN' ? 'UNKNOWN' : 'FAIL',
        reason: `Could not reach & die at tile [${step.dieAt.join(',')}] (${res.status})`,
        stepLogs,
        tightness: 0,
        statesVisited: totalStatesVisited,
      };
    }

    // Replay the found input trace frame-by-frame through real game functions
    resetBeatClock();
    resetWorldHazards(world);
    resetPlayer(player, world.spawn);
    updatePlateDoorStates(world, player);

    let diedAtStep = false;
    for (let f = 0; f < res.trace.length; f++) {
      updateWorldHazards(world, player, DT, {advanceBeat: true});
      updatePlayer(player, world, DT, res.trace[f]);
      if (checkHazardDeath(world, player)) {
        const snapped = snapDeathToTile(player, world);
        if (snapped.tx === step.dieAt[0] && snapped.ty === step.dieAt[1]) {
          diedAtStep = true;
          break;
        }
      }
    }

    if (!diedAtStep) {
      return {
        passed: false,
        status: 'FAIL',
        reason: `Replay trace did not trigger death at [${step.dieAt.join(',')}]`,
        stepLogs,
        tightness: 0,
        statesVisited: totalStatesVisited,
      };
    }

    // Perform real game death side-effects: bounce death + ghost spawn + respawn
    const deathResult = registerBounceDeath();
    deathCount += 1;
    if (death2Combo !== null && deathCount === 2) {
      fixedCombo = [...death2Combo];
    }
    setActiveSimulationTraits(fixedCombo, {exitOpen: isExitUnlocked()});
    const ghost = addDeathGhost(world, player);
    if (!ghost) {
      return {
        passed: false,
        status: 'FAIL',
        reason: `Ghost placement failed at [${step.dieAt.join(',')}]`,
        stepLogs,
        tightness: 0,
        statesVisited: totalStatesVisited,
      };
    }
    resetWorldHazards(world);
    resetPlayer(player, world.spawn);
    updatePlateDoorStates(world, player);

    stepLogs.push(
      `dieAt=[${step.dieAt.join(',')}] -> ghost=(${ghost.tx},${ghost.ty}) frames=${res.trace.length} tier=${deathResult.tier}`
    );
  }

  if (death2Combo !== null && deathCount < 2) {
    fixedCombo = [...death2Combo];
  }
  setActiveSimulationTraits(fixedCombo, {exitOpen: isExitUnlocked()});

  const goalMode = room.solutionGoal === 'sendDoor' ? 'sendDoor' : 'exit';
  if (room.requiresFile || goalMode === 'sendDoor') {
    const fileId = room.requiresFile || 'unsent';
    collectFileId(fileId);
    if (!hasCollectedFile(fileId)) {
      return {
        passed: false,
        status: 'FAIL',
        reason: `Required file '${fileId}' is not held before entering ${goalMode}`,
        stepLogs,
        tightness: 0,
        statesVisited: totalStatesVisited,
      };
    }
    stepLogs.push(`fileHeld=${fileId}`);
  }

  // Confirm goal (exit or SEND door) is now reachable with spawned ghost(s) and updated plate/door/window state
  const exitRes = runSolver({
    room,
    useVariantB,
    combo: fixedCombo,
    exitOpen: isExitUnlocked(),
    existingWorld: world,
    goalMode,
    maxRoutes: 10,
    recordTrace: true,
  });
  totalStatesVisited += exitRes.statesVisited || 0;

  const status =
    exitRes.status === 'SOLVABLE'
      ? 'PASS'
      : exitRes.status === 'UNKNOWN'
        ? 'UNKNOWN'
        : 'FAIL';
  return {
    passed: status === 'PASS',
    status,
    reason:
      status === 'PASS'
        ? `${goalMode === 'sendDoor' ? 'SEND door' : 'Exit'} reachable after solution replay (tightness=${exitRes.tightness}, frames=${exitRes.trace?.length ?? '?'})`
        : `${goalMode === 'sendDoor' ? 'SEND door' : 'Exit'} ${exitRes.status} after solution replay`,
    stepLogs,
    tightness: exitRes.tightness || 0,
    statesVisited: totalStatesVisited,
  };
}

function formatCombo(combo) {
  return combo.length === 0 ? '[] (BASE)' : `[${combo.join(', ')}]`;
}

function printTable(rows) {
  const headers = ['Room', 'Var', 'Combo', 'Status', 'Tight', 'States'];
  const widths = [
    Math.max(headers[0].length, ...rows.map((r) => r.room.length)),
    Math.max(headers[1].length, ...rows.map((r) => r.variant.length)),
    Math.max(headers[2].length, ...rows.map((r) => r.combo.length)),
    Math.max(headers[3].length, ...rows.map((r) => r.status.length)),
    Math.max(headers[4].length, ...rows.map((r) => String(r.tightness).length)),
    Math.max(headers[5].length, ...rows.map((r) => String(r.states).length)),
  ];

  const fmtRow = (cols) =>
    cols.map((c, idx) => String(c).padEnd(widths[idx])).join(' | ');
  const sep = widths.map((w) => '-'.repeat(w)).join('-+-');

  console.log('\n=== VALIDATION MATRIX ===');
  console.log(fmtRow(headers));
  console.log(sep);
  for (const r of rows) {
    console.log(
      fmtRow([r.room, r.variant, r.combo, r.status, r.tightness, r.states])
    );
  }
}

export function validateAll() {
  const tableRows = [];
  const validCombosOut = {};
  const countsPerRoom = [];
  let hasFailures = false;

  for (const room of VALIDATED_ROOMS) {
    const variants = room.variantB
      ? [
          {label: 'A', key: 'variantA', useB: false},
          {label: 'B', key: 'variantB', useB: true},
        ]
      : [{label: 'A', key: 'variantA', useB: false}];

    validCombosOut[String(room.id)] = {};
    const roomCounts = [];

    for (const v of variants) {
      const combos = listAllCombos(room, {variantB: v.useB});
      const combosWithBase = [[], ...combos];
      const solvableCombos = [];
      let baseSignature = null;
      let noopCount = 0;

      for (const combo of combosWithBase) {
        const res = runSolver({
          room,
          useVariantB: v.useB,
          combo,
          exitOpen: true,
        });

        let status = res.status;
        if (combo.length === 0) {
          baseSignature = res.simSignature;
        } else if (baseSignature && res.simSignature === baseSignature) {
          status = 'NO-OP';
          noopCount += 1;
        }

        tableRows.push({
          room: `${String(room.id).padStart(2, '0')}:${room.name}`,
          variant: v.label,
          combo: formatCombo(combo),
          status,
          tightness: res.tightness,
          states: res.statesVisited,
        });

        if (status === 'UNKNOWN') {
          hasFailures = true;
        }
        if (combo.length > 0 && status === 'SOLVABLE') {
          solvableCombos.push(combo);
        }
      }

      validCombosOut[String(room.id)][v.key] = solvableCombos;
      const noopSuffix = noopCount > 0 ? ` (${noopCount} NO-OP)` : '';
      roomCounts.push(`${v.key}=${solvableCombos.length}/${combos.length}${noopSuffix}`);
    }

    countsPerRoom.push(
      `Room ${room.id} (${room.name}): ${roomCounts.join(', ')}`
    );
  }

  for (const room of CURATED_ROOMS) {
    const combos = Array.isArray(room.curatedCombos)
      ? room.curatedCombos.map((c) => [...c])
      : [];
    const variants = room.variantB
      ? [
          {label: 'A', key: 'variantA', useB: false},
          {label: 'B', key: 'variantB', useB: true},
        ]
      : [{label: 'A', key: 'variantA', useB: false}];

    validCombosOut[String(room.id)] = {status: 'validated'};
    const roomCounts = [];

    for (const v of variants) {
      const survivors = [];
      for (const combo of combos) {
        const res = replaySolutionRoom(room, {useVariantB: v.useB, combo});
        const status =
          res.status === 'PASS'
            ? 'SOLVABLE'
            : res.status === 'UNKNOWN'
              ? 'UNKNOWN'
              : 'UNSOLVABLE';

        tableRows.push({
          room: `${String(room.id).padStart(2, '0')}:${room.name}`,
          variant: v.label,
          combo: formatCombo(combo),
          status,
          tightness: res.tightness || 0,
          states: res.statesVisited || 0,
        });

        if (status === 'SOLVABLE') {
          survivors.push([...combo]);
        }
      }

      if (survivors.length < 4 || !survivors.some((c) => getNamedCombo(c) !== null)) {
        hasFailures = true;
      }
      validCombosOut[String(room.id)][v.key] = survivors;
      roomCounts.push(`${v.key}=${survivors.length}/${combos.length}`);
    }

    countsPerRoom.push(
      `Room ${room.id} (${room.name}): validated (${roomCounts.join(', ')})`
    );
  }

  // Room 10 SEND route pool validation
  if (Array.isArray(ROOM_10_SOURCE.curatedCombos)) {
    const r10Survivors = [];
    for (const combo of ROOM_10_SOURCE.curatedCombos) {
      const res = replaySolutionRoom(ROOM_10_SOURCE, {useVariantB: false, combo});
      const status =
        res.status === 'PASS'
          ? 'SOLVABLE'
          : res.status === 'UNKNOWN'
            ? 'UNKNOWN'
            : 'UNSOLVABLE';
      tableRows.push({
        room: `${String(ROOM_10_SOURCE.id).padStart(2, '0')}:${ROOM_10_SOURCE.name}`,
        variant: 'A',
        combo: formatCombo(combo),
        status,
        tightness: res.tightness || 0,
        states: res.statesVisited || 0,
      });
      if (status === 'SOLVABLE') {
        r10Survivors.push([...combo]);
      }
    }
    if (r10Survivors.length < 4) {
      hasFailures = true;
    }
    validCombosOut[String(ROOM_10_SOURCE.id)] = {
      status: 'validated',
      variantA: r10Survivors,
    };
    countsPerRoom.push(
      `Room ${ROOM_10_SOURCE.id} (${ROOM_10_SOURCE.name}): validated (variantA=${r10Survivors.length}/${ROOM_10_SOURCE.curatedCombos.length})`
    );
  }

  printTable(tableRows);

  // Gate Checks
  console.log('\n=== GATE CHECKS ===');
  for (const room of VALIDATED_ROOMS) {
    if (!room.gate) {
      continue;
    }
    const variants = room.variantB
      ? [
          {label: 'A', useB: false},
          {label: 'B', useB: true},
        ]
      : [{label: 'A', useB: false}];

    if (room.gate.type === 'needs_tag') {
      const reqTag = room.gate.requires || room.gate.tag;
      const allTaggedTraits = TRAIT_LIST.filter((t) => hasTraitTag(t.id, reqTag));

      for (const v of variants) {
        const variantFeatures = computeRoomFeatures(room, v.useB);
        const taggedTraits = allTaggedTraits.filter((t) =>
          traitMeetsRoomFeatures(t.id, variantFeatures)
        );
        const baseRes = runSolver({
          room,
          useVariantB: v.useB,
          combo: [],
          exitOpen: true,
        });
        if (baseRes.status !== 'UNSOLVABLE') {
          hasFailures = true;
          console.log(
            `FAIL [Room ${room.id} Var ${v.label}]: needs_tag('${reqTag}') base physics is ${baseRes.status} (expected UNSOLVABLE)`
          );
        } else {
          console.log(
            `PASS [Room ${room.id} Var ${v.label}]: base physics is UNSOLVABLE for needs_tag('${reqTag}')`
          );
        }

        for (const trait of taggedTraits) {
          const traitRes = runSolver({
            room,
            useVariantB: v.useB,
            combo: [trait.id],
            exitOpen: true,
          });
          if (traitRes.status !== 'SOLVABLE') {
            hasFailures = true;
            console.log(
              `FAIL [Room ${room.id} Var ${v.label}]: trait '${trait.id}' carries '${reqTag}' but room is ${traitRes.status}`
            );
          } else {
            console.log(
              `PASS [Room ${room.id} Var ${v.label}]: trait '${trait.id}' ('${reqTag}') -> SOLVABLE (tightness=${traitRes.tightness})`
            );
          }
        }
      }
    } else if (room.gate.type === 'bounce_key') {
      resetBounceState();
      initRoomBounce(room);
      const lockedBeforeDeath = !isExitUnlocked();
      const preDeathRes = runSolver({
        room,
        useVariantB: false,
        combo: [],
        exitOpen: isExitUnlocked(),
      });
      const postDeath = registerBounceDeath();
      const unlockedAfterDeath = isExitUnlocked();

      for (const v of variants) {
        const geoRes = runSolver({
          room,
          useVariantB: v.useB,
          combo: [],
          exitOpen: true,
        });
        console.log(
          `INFO [Room ${room.id} Var ${v.label}]: bounce_key geometry-only exit reachability=${geoRes.status} (tightness=${geoRes.tightness}). Enforced in state by bounce.js: exitUnlocked=${!lockedBeforeDeath} before death (pre-death solver=${preDeathRes.status}) -> exitUnlocked=${unlockedAfterDeath} after death ${getRoomDeaths() || 1} (tier=${postDeath.tier}).`
        );
      }
      if (!lockedBeforeDeath || preDeathRes.status !== 'UNSOLVABLE' || !unlockedAfterDeath) {
        hasFailures = true;
        console.log(`FAIL [Room ${room.id}]: bounce_key gate state check failed`);
      } else {
        console.log(
          `PASS [Room ${room.id}]: bounce_key gate blocks exit until first death occurs`
        );
      }
    }
  }

  // Solution Checks (Rooms 1, 4-10, Test Anchor)
  console.log('\n=== SOLUTION CHECKS ===');
  for (const room of SOLUTION_ROOMS) {
    if (!Array.isArray(room.solution) || room.solution.length === 0) {
      continue;
    }
    const solRes = replaySolutionRoom(room, {useVariantB: false});
    if (solRes.status !== 'PASS') {
      hasFailures = true;
    }
    console.log(`${solRes.status} [Room ${room.id} (${room.name}) Var A]: ${solRes.reason}`);
    for (const line of solRes.stepLogs) {
      console.log(`  step: ${line}`);
    }

    if (room.variantB && Array.isArray(room.solutionB)) {
      const solResB = replaySolutionRoom(room, {useVariantB: true});
      if (solResB.status !== 'PASS') {
        hasFailures = true;
      }
      console.log(`${solResB.status} [Room ${room.id} (${room.name}) Var B]: ${solResB.reason}`);
      for (const line of solResB.stepLogs) {
        console.log(`  step: ${line}`);
      }
    }
  }

  // Static Plate / Door Integrity Check across ALL_ROOMS and all variants
  console.log('\n=== PLATE / DOOR CHECKS ===');
  const plateDoorCheck = validateAllPlatesAndDoors();
  if (!plateDoorCheck.passed) {
    hasFailures = true;
    for (const err of plateDoorCheck.errors) {
      console.log(`FAIL [Plate/Door]: ${err}`);
    }
  } else {
    console.log(
      `PASS [Plate/Door]: Verified ${plateDoorCheck.variantsChecked} room variants (${plateDoorCheck.platesChecked} plates, ${plateDoorCheck.doorsChecked} doors) with zero orphans.`
    );
  }

  // Pool Integrity Check (no shared group tags, conflicts, or missing room features)
  console.log('\n=== POOL INTEGRITY CHECK ===');
  const poolCheck = validatePoolIntegrity(validCombosOut);
  if (!poolCheck.passed) {
    hasFailures = true;
    for (const err of poolCheck.errors) {
      console.log(`FAIL [Pool Integrity]: ${err}`);
    }
  } else {
    console.log(
      `PASS [Pool Integrity]: ${poolCheck.combosChecked} pool combos verified with zero group-tag or trait conflicts.`
    );
  }

  // Write validCombos.json
  const here = path.dirname(fileURLToPath(import.meta.url));
  const outPath = path.resolve(here, '..', 'validCombos.json');
  fs.writeFileSync(outPath, `${JSON.stringify(validCombosOut, null, 2)}\n`, 'utf8');

  console.log('\n=== VALID COMBOS COUNTS PER ROOM ===');
  for (const line of countsPerRoom) {
    console.log(line);
  }
  console.log(`Wrote ${path.basename(outPath)}`);

  return {tableRows, validCombosOut, hasFailures};
}

export function validatePoolIntegrity(validCombosMap) {
  const errors = [];
  let combosChecked = 0;
  const roomById = Object.fromEntries(
    [...ALL_ROOMS, TEST_ANCHOR].map((r) => [String(r.id), r])
  );

  for (const [roomKey, variants] of Object.entries(validCombosMap || {})) {
    const room = roomById[roomKey] || null;
    for (const [variantKey, combos] of Object.entries(variants || {})) {
      if (variantKey === 'status') {
        continue;
      }
      if (!Array.isArray(combos)) {
        errors.push(`Room ${roomKey} ${variantKey} is not an array`);
        continue;
      }
      const roomFeatures = room
        ? computeRoomFeatures(room, variantKey === 'variantB')
        : null;
      for (const combo of combos) {
        combosChecked += 1;
        if (!Array.isArray(combo) || combo.length < 1 || combo.length > 3) {
          errors.push(`Room ${roomKey} ${variantKey}: invalid combo length ${JSON.stringify(combo)}`);
          continue;
        }
        const seenGroups = new Set();
        const seenIds = new Set();
        const traits = [];
        for (const id of combo) {
          const trait = getTrait(id);
          if (!trait) {
            errors.push(`Room ${roomKey} ${variantKey}: unknown trait '${id}' in ${JSON.stringify(combo)}`);
            continue;
          }
          if (roomFeatures && !traitMeetsRoomFeatures(id, roomFeatures)) {
            errors.push(
              `Room ${roomKey} ${variantKey}: trait '${id}' missing required feature(s) ${JSON.stringify(trait.requires)} in ${JSON.stringify(combo)}`
            );
          }
          if (seenIds.has(id)) {
            errors.push(`Room ${roomKey} ${variantKey}: duplicate trait '${id}' in ${JSON.stringify(combo)}`);
          }
          seenIds.add(id);
          traits.push(trait);
          for (const g of getTraitGroupTags(id)) {
            if (seenGroups.has(g)) {
              errors.push(
                `Room ${roomKey} ${variantKey}: group-tag conflict '${g}' in ${JSON.stringify(combo)}`
              );
            }
            seenGroups.add(g);
          }
        }
        for (let i = 0; i < traits.length; i++) {
          for (let j = i + 1; j < traits.length; j++) {
            const a = traits[i];
            const b = traits[j];
            if (a.conflicts?.includes(b.id) || b.conflicts?.includes(a.id)) {
              errors.push(
                `Room ${roomKey} ${variantKey}: trait conflict ${a.id} vs ${b.id} in ${JSON.stringify(combo)}`
              );
            }
          }
        }
      }
    }
  }

  return {
    passed: errors.length === 0,
    combosChecked,
    errors,
  };
}

export function validateAllPlatesAndDoors(rooms = ALL_ROOMS) {
  const errors = [];
  let variantsChecked = 0;
  let platesChecked = 0;
  let doorsChecked = 0;

  for (const room of rooms) {
    const metaPlates = Array.isArray(room.plates) ? room.plates : [];
    const metaDoors = Array.isArray(room.doors) ? room.doors : [];
    const allDeclaredPlateIds = new Set(metaPlates.map((p) => p.id).filter(Boolean));
    const allDeclaredDoorIds = new Set(metaDoors.map((d) => d.id).filter(Boolean));
    const matchedMetaPlateIds = new Set();
    const matchedMetaDoorIds = new Set();

    const variants = room.variantB
      ? [
          {label: 'A', useB: false},
          {label: 'B', useB: true},
        ]
      : [{label: 'A', useB: false}];

    for (const v of variants) {
      variantsChecked += 1;
      const world = loadRoom(room, v.useB);
      const plateById = new Map(world.plates.map((p) => [p.id, p]));
      const doorById = new Map(world.doors.map((d) => [d.id, d]));
      world.plates.forEach((p) => matchedMetaPlateIds.add(p.id));
      world.doors.forEach((d) => matchedMetaDoorIds.add(d.id));

      for (const p of world.plates) {
        platesChecked += 1;
        if (!Array.isArray(p.doorIds) || p.doorIds.length === 0) {
          errors.push(
            `Room ${room.id} (${room.name}) Var ${v.label}: plate '${p.id}' at (${p.tx},${p.ty}) has no linked doorIds (orphaned plate)`
          );
          continue;
        }
        for (const did of p.doorIds) {
          if (!allDeclaredDoorIds.has(did)) {
            errors.push(
              `Room ${room.id} (${room.name}) Var ${v.label}: plate '${p.id}' references unknown door '${did}'`
            );
          }
        }
        const linkedDoorsInVariant = world.doors.filter(
          (d) =>
            p.doorIds.includes(d.id) &&
            (!Array.isArray(d.plateIds) || d.plateIds.includes(p.id))
        );
        if (linkedDoorsInVariant.length === 0) {
          errors.push(
            `Room ${room.id} (${room.name}) Var ${v.label}: plate '${p.id}' at (${p.tx},${p.ty}) has no matching door in this variant`
          );
        }
      }

      for (const d of world.doors) {
        doorsChecked += 1;
        if (!Array.isArray(d.plateIds) || d.plateIds.length === 0) {
          errors.push(
            `Room ${room.id} (${room.name}) Var ${v.label}: door '${d.id}' at (${d.tx},${d.ty}) has no linked plateIds (orphaned door)`
          );
          continue;
        }
        for (const pid of d.plateIds) {
          if (!allDeclaredPlateIds.has(pid)) {
            errors.push(
              `Room ${room.id} (${room.name}) Var ${v.label}: door '${d.id}' references unknown plate '${pid}'`
            );
          }
        }
        const linkedPlatesInVariant = world.plates.filter(
          (p) =>
            d.plateIds.includes(p.id) &&
            (!Array.isArray(p.doorIds) || p.doorIds.includes(d.id))
        );
        if (linkedPlatesInVariant.length === 0) {
          errors.push(
            `Room ${room.id} (${room.name}) Var ${v.label}: door '${d.id}' at (${d.tx},${d.ty}) has no matching plate in this variant`
          );
        }
        for (const pid of d.plateIds) {
          const matchedPlate = plateById.get(pid);
          if (
            matchedPlate &&
            Array.isArray(matchedPlate.doorIds) &&
            !matchedPlate.doorIds.includes(d.id)
          ) {
            errors.push(
              `Room ${room.id} (${room.name}) Var ${v.label}: door '${d.id}' links to plate '${pid}' which does not link back to '${d.id}'`
            );
          }
        }
      }

      for (const p of world.plates) {
        for (const did of p.doorIds || []) {
          const matchedDoor = doorById.get(did);
          if (
            matchedDoor &&
            Array.isArray(matchedDoor.plateIds) &&
            !matchedDoor.plateIds.includes(p.id)
          ) {
            errors.push(
              `Room ${room.id} (${room.name}) Var ${v.label}: plate '${p.id}' links to door '${did}' which does not link back to '${p.id}'`
            );
          }
        }
      }
    }

    for (const mp of metaPlates) {
      if (mp.id && !matchedMetaPlateIds.has(mp.id)) {
        errors.push(
          `Room ${room.id} (${room.name}): declared plate metadata '${mp.id}' never matched any grid/window plate in any variant`
        );
      }
    }
    for (const md of metaDoors) {
      if (md.id && !matchedMetaDoorIds.has(md.id)) {
        errors.push(
          `Room ${room.id} (${room.name}): declared door metadata '${md.id}' never matched any grid door in any variant`
        );
      }
    }
  }

  return {
    passed: errors.length === 0,
    variantsChecked,
    platesChecked,
    doorsChecked,
    errors,
  };
}

const invokedDirectly =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  const {hasFailures} = validateAll();
  if (hasFailures) {
    process.exitCode = 1;
  }
}
