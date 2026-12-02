import {playCutsceneCue, playTextBlip} from './audio/sfx.js';
import {getDaeSlot2Deaths, markCutsceneSeen} from './save.js';

const LOGICAL_WIDTH = 320;
const LOGICAL_HEIGHT = 180;
const FONT_FAMILY = '"Silkscreen", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

export const CUTSCENE_LABELS = [
  {id: 'INTRO', title: 'DEADBOOT OPENING'},
  {id: 'C0', title: 'PROLOGUE (02:14)'},
  {id: 'C1', title: 'COMMIT 41 (BUILD 0.9)'},
  {id: 'C2', title: 'HOSTING NOTICE'},
  {id: 'C3', title: 'THE DESK'},
  {id: 'C4', title: '02:14 CHAT'},
  {id: 'E1', title: 'ENDING 1: DELETE'},
  {id: 'E2', title: 'ENDING 2: KEEP RUNNING'},
  {id: 'E3', title: 'ENDING 3: SEND'},
];

function buildC1Steps() {
  return [
    {t: 0.0, type: 'cut', fade: 0.35},
    {t: 0.4, type: 'glyph', role: 'cursor', x: 34, y: 120},
    {t: 0.4, type: 'glyph', role: 'dae', x: 256, y: 120},
    {t: 0.9, type: 'text', speaker: 'CODE', text: 'fix: dying no longer resets the room', y: 26},
    {t: 2.2, type: 'glyph', role: 'dae', x: 162, y: 102},
    {t: 3.1, type: 'glyph', role: 'dae_shatter', x: 162, y: 120},
    {t: 3.2, type: 'glyph', role: 'ghost_block', x: 156, y: 114},
    {t: 3.6, type: 'text', speaker: 'CODE', text: 'it leaves a block where you died', y: 40},
    {t: 4.5, type: 'glyph', role: 'dae', x: 256, y: 120},
    {t: 5.5, type: 'glyph', role: 'dae', x: 160, y: 104},
    {t: 6.4, type: 'glyph', role: 'dae', x: 76, y: 120},
    {t: 7.2, type: 'text', speaker: 'CODE', text: '(he kept getting stuck)', y: 54},
    {t: 9.8, type: 'text', speaker: 'COMMENT', text: '// dying should build something', y: 150},
    {t: 14.5, type: 'cut', end: true},
  ];
}

function buildC2Steps() {
  return [
    {t: 0.0, type: 'cut', fade: 0.3},
    {
      t: 0.3,
      type: 'window',
      id: 'email',
      title: 'mail - server_notice.eml',
      x: 42,
      y: 28,
      w: 236,
      h: 92,
      lines: [
        'Your hosting plan ends today, 23:59 UTC.',
        'All project data will be deleted.',
      ],
    },
    {t: 2.0, type: 'clock', value: '2h 19m', x: 160, y: 106},
    {t: 5.2, type: 'shake', duration: 0.9},
    {t: 6.4, type: 'text', speaker: 'SYSTEM', text: 'deadboot: process exited (code 1)', y: 142},
    {t: 8.6, type: 'text', speaker: 'SYSTEM', text: 'RESTORING', y: 156},
    {t: 11.8, type: 'cut', end: true},
  ];
}

function buildC3Steps(context = {}) {
  const collectedNames = Array.isArray(context.collectedFileNames)
    ? context.collectedFileNames
    : [];
  return [
    {t: 0.0, type: 'cut', fade: 0.3},
    {
      t: 0.4,
      type: 'window',
      id: 'term',
      title: 'bash - /deadboot',
      x: 16,
      y: 16,
      w: 136,
      h: 64,
      lines: ['$ ls -la /deadboot', `files: ${collectedNames.length}/9`],
    },
    {
      t: 1.8,
      type: 'window',
      id: 'explorer',
      title: '/deadboot',
      x: 164,
      y: 16,
      w: 140,
      h: 64,
      lines: collectedNames.length > 0
        ? collectedNames.slice(0, 3).map((n) => `[x] ${n}`)
        : ['[ ] empty'],
    },
    {
      t: 3.4,
      type: 'window',
      id: 'chat',
      title: 'chat',
      x: 16,
      y: 86,
      w: 136,
      h: 48,
      lines: ['dae   last seen 2 years ago'],
      dim: true,
    },
    {
      t: 5.0,
      type: 'window',
      id: 'editor',
      title: 'respawn.js',
      x: 164,
      y: 86,
      w: 140,
      h: 56,
      lines: ['function respawn(player) {', '  player.x = spawn.x', '  // 14 lines', '}'],
    },
    {t: 6.5, type: 'glyph', role: 'echo_pulse', x: 288, y: 108},
    {t: 7.4, type: 'glyph', role: 'trash', x: 26, y: 148, label: 'deadboot_final/'},
    {t: 8.2, type: 'text', speaker: 'OPERATOR', text: 'okay. listen.', blocking: true},
    {t: 8.3, type: 'text', speaker: 'OPERATOR', text: 'I built this for my brother Dae.', blocking: true},
    {t: 8.4, type: 'text', speaker: 'OPERATOR', text: 'He kept quitting at room 3.', blocking: true},
    {t: 8.5, type: 'text', speaker: 'OPERATOR', text: 'So I made dying build something.', blocking: true},
    {t: 8.6, type: 'text', speaker: 'OPERATOR', text: "You're respawn(). Fourteen lines.", blocking: true},
    {t: 8.7, type: 'text', speaker: 'OPERATOR', text: 'I wrote it in an afternoon.', blocking: true},
    {t: 8.8, type: 'text', speaker: 'SYSTEM', text: 'BUILD RESTORED 212 TIMES.', blocking: true},
    {t: 8.9, type: 'text', speaker: 'OPERATOR', text: 'Server shuts down tonight.', blocking: true},
    {t: 9.0, type: 'text', speaker: 'OPERATOR', text: "I can't delete his save. Sorry. Go on.", blocking: true},
    {t: 9.5, type: 'cut', end: true},
  ];
}

function buildC4Steps() {
  return [
    {t: 0.0, type: 'cut', fade: 0.25},
    {t: 0.2, type: 'clock', value: '02:13', x: 274, y: 24},
    {
      t: 0.4,
      type: 'window',
      id: 'chatlog',
      title: 'direct message - 02:13',
      x: 34,
      y: 26,
      w: 252,
      h: 96,
      lines: [],
    },
    {t: 0.8, type: 'text', speaker: 'CHAT', text: 'dae: room 9 is unfair'},
    {t: 2.6, type: 'text', speaker: 'CHAT', text: "me: it's the same room as last night"},
    {t: 4.5, type: 'text', speaker: 'CHAT', text: 'dae: then last night was unfair'},
    {t: 6.4, type: 'text', speaker: 'CHAT', text: 'me: then quit'},
    {t: 9.4, type: 'text', speaker: 'CHAT', text: 'dae: ok'},
    {t: 11.2, type: 'clock', value: '02:14', x: 274, y: 24},
    {t: 11.4, type: 'glyph', role: 'dae_fade', x: 160, y: 132},
    {t: 12.6, type: 'text', speaker: 'OPERATOR', text: 'I said that.', y: 146},
    {t: 15.2, type: 'text', speaker: 'OPERATOR', text: "Nobody's been past here.", y: 160},
    {t: 18.8, type: 'cut', end: true},
  ];
}

function buildE1Steps() {
  return [
    {t: 0.0, type: 'cut', fade: 0.2},
    {t: 0.4, type: 'text', speaker: 'SYSTEM', text: 'RESPAWN() NOT CALLED.', y: 50},
    {t: 1.0, type: 'glyph', role: 'folder_dissolve', x: 152, y: 74, label: 'deadboot_final/'},
    {t: 4.6, type: 'text', speaker: 'OPERATOR', text: 'Okay.', y: 112},
    {t: 6.6, type: 'text', speaker: 'OPERATOR', text: 'Thanks for playing. Seriously.', y: 126},
    {t: 8.8, type: 'text', speaker: 'SYSTEM', text: 'DELETING 214 FILES.', y: 144},
    {t: 11.2, type: 'glyph', role: 'cursor_blink_stop', x: 156, y: 78},
    {t: 13.6, type: 'text', speaker: 'ENDCARD', text: 'BUILD 0.9. PLAYERS: 0.', y: 92},
    {t: 17.0, type: 'cut', end: true},
  ];
}

function buildE2Steps() {
  return [
    {t: 0.0, type: 'cut', fade: 0.2},
    {
      t: 0.3,
      type: 'window',
      id: 'cron',
      title: 'crontab -e',
      x: 34,
      y: 34,
      w: 252,
      h: 76,
      lines: ['restore_deadboot.sh   DAILY 03:00'],
    },
    {t: 1.0, type: 'text', speaker: 'SYSTEM', text: 'CRON JOB ADDED.', y: 124},
    {t: 2.6, type: 'text', speaker: 'SYSTEM', text: 'restore_deadboot.sh   DAILY 03:00', y: 138},
    {t: 4.6, type: 'text', speaker: 'OPERATOR', text: "Now I don't have to remember.", y: 154},
    {t: 8.2, type: 'cut', end: true},
  ];
}

function buildE3Steps(context = {}) {
  const filesFound = Number.isFinite(context.filesFound) ? context.filesFound : 0;
  const lifetimeDeaths = Number.isFinite(context.lifetimeDeaths)
    ? context.lifetimeDeaths
    : 0;
  const room3Deaths = Number.isFinite(context.room3Deaths) ? context.room3Deaths : 0;

  let tierLines = [
    'dae: wren?',
    "dae: it's 3am here",
    "dae: i know you didn't",
    'dae: which room did you get to',
  ];
  if (filesFound >= 9) {
    tierLines = [
      "dae: wait it's still up??",
      "dae: i know you didn't",
      'dae: how many times did you die',
    ];
  } else if (filesFound >= 4) {
    tierLines = [
      'dae: you kept it running?',
      "dae: i know you didn't",
    ];
  }

  const room3Line =
    room3Deaths > 61
      ? `dae: you died ${room3Deaths} times in room 3. i did 61. i win.`
      : 'dae: ok fine you beat my room 3.';

  return [
    {t: 0.0, type: 'cut', fade: 0.2},
    {
      t: 0.3,
      type: 'window',
      id: 'draft',
      title: 'draft - unsent.txt [SENT]',
      x: 24,
      y: 16,
      w: 272,
      h: 52,
      lines: ['hey', 'the game is still up / same link', "i didn't mean quit"],
    },
    {t: 1.4, type: 'glyph', role: 'send_fly', x: 40, y: 54},
    {
      t: 2.6,
      type: 'window',
      id: 'reply',
      title: 'dae - active now',
      x: 24,
      y: 74,
      w: 272,
      h: 92,
      lines: [],
    },
    {t: 4.8, type: 'glyph', role: 'typing_dot', x: 36, y: 94},
    ...tierLines.map((line, i) => ({
      t: 5.8 + i * 1.4,
      type: 'text',
      speaker: 'REPLY',
      text: line,
    })),
    {
      t: 12.0,
      type: 'text',
      speaker: 'CARD',
      text: `DAE   ROOM 9    DEATHS ${getDaeSlot2Deaths() - (context.alreadySent ? 0 : 1)}`,
    },
    {
      t: 12.5,
      type: 'text',
      speaker: 'CARD',
      text: `YOU   ROOM 10   DEATHS ${lifetimeDeaths}`,
    },
    {t: 14.0, type: 'text', speaker: 'REPLY', text: room3Line},
    ...(filesFound >= 4
      ? [{t: 16.0, type: 'text', speaker: 'REPLY', text: 'dae: send me the link'}]
      : []),
    {t: 21.0, type: 'cut', end: true},
  ];
}

export class CutscenePlayer {
  constructor() {
    this.active = false;
    this.id = null;
    this.steps = [];
    this.cursor = 0;
    this.time = 0;
    this.windows = [];
    this.texts = [];
    this.chatLines = [];
    this.replyLines = [];
    this.cardLines = [];
    this.glyphs = {};
    this.clock = null;
    this.shakeTimer = 0;
    this.fadeAlpha = 0;
    this.waitingForAdvance = false;
    this.blockingLine = null;
    this.onComplete = null;
  }

  start(id, context = {}, onComplete = null) {
    this.id = id;
    this.active = true;
    this.cursor = 0;
    this.time = 0;
    this.windows = [];
    this.texts = [];
    this.chatLines = [];
    this.replyLines = [];
    this.cardLines = [];
    this.glyphs = {};
    this.clock = null;
    this.shakeTimer = 0;
    this.fadeAlpha = 1;
    this.waitingForAdvance = false;
    this.blockingLine = null;
    this.onComplete = onComplete;

    if (id === 'C1') {
      this.steps = buildC1Steps();
    } else if (id === 'C2') {
      this.steps = buildC2Steps();
    } else if (id === 'C3') {
      this.steps = buildC3Steps(context);
    } else if (id === 'C4') {
      this.steps = buildC4Steps();
    } else if (id === 'E1') {
      this.steps = buildE1Steps();
    } else if (id === 'E2') {
      this.steps = buildE2Steps();
    } else if (id === 'E3') {
      this.steps = buildE3Steps(context);
    } else {
      this.steps = [{t: 0, type: 'cut', end: true}];
    }

    markCutsceneSeen(id);
  }

  skipOrAdvance() {
    if (!this.active) {
      return;
    }
    if (this.waitingForAdvance) {
      this.waitingForAdvance = false;
      this.blockingLine = null;
      return;
    }
    this.finish();
  }

  finish() {
    const doneId = this.id;
    const cb = this.onComplete;
    this.active = false;
    this.waitingForAdvance = false;
    this.blockingLine = null;
    this.onComplete = null;
    if (typeof cb === 'function') {
      cb(doneId);
    }
  }

  update(dt) {
    if (!this.active) {
      return;
    }
    if (this.fadeAlpha > 0) {
      this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * 2.5);
    }
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
    if (this.waitingForAdvance) {
      return;
    }

    this.time += dt;
    while (this.cursor < this.steps.length) {
      const step = this.steps[this.cursor];
      if (step.t > this.time) {
        break;
      }
      this.cursor += 1;

      if (step.type === 'cut') {
        if (step.end) {
          this.finish();
          return;
        }
        this.fadeAlpha = Math.max(this.fadeAlpha, step.fade || 0.35);
      } else if (step.type === 'window') {
        const existing = this.windows.findIndex((w) => w.id === step.id);
        const entry = {...step};
        if (existing >= 0) {
          this.windows[existing] = entry;
        } else {
          this.windows.push(entry);
        }
        playCutsceneCue('window');
      } else if (step.type === 'clock') {
        this.clock = step;
        playCutsceneCue('clock');
      } else if (step.type === 'shake') {
        this.shakeTimer = step.duration || 0.5;
        playCutsceneCue('shake');
      } else if (step.type === 'glyph') {
        this.glyphs[step.role] = {...step, startedAt: this.time};
        if (step.role === 'dae_shatter') {
          playCutsceneCue('shatter');
        } else if (step.role === 'send_fly') {
          playCutsceneCue('send');
        } else if (step.role === 'folder_dissolve') {
          playCutsceneCue('dissolve');
        }
      } else if (step.type === 'text') {
        if (step.blocking) {
          this.waitingForAdvance = true;
          this.blockingLine = step;
          playTextBlip(step.speaker);
          break;
        }
        if (step.speaker === 'CHAT') {
          this.chatLines.push(step.text);
          playCutsceneCue('chat');
        } else if (step.speaker === 'REPLY') {
          this.replyLines.push(step.text);
          playCutsceneCue('chat');
        } else if (step.speaker === 'CARD') {
          this.cardLines.push(step.text);
          playCutsceneCue('clock');
        } else {
          this.texts.push(step);
          playTextBlip(step.speaker === 'OPERATOR' ? 'OPERATOR' : 'SYSTEM');
        }
      }
    }
  }

  draw(bufferCtx, uiCtx, palette, reduceEffects = false, shakeLevel = 'full') {
    if (!this.active) {
      return;
    }
    bufferCtx.fillStyle = '#05070a';
    bufferCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    // Subtle tear or shake on buffer
    const allowShake = !reduceEffects && shakeLevel !== 'off';
    const amp = shakeLevel === 'low' ? 1 : 2.5;
    const ox =
      allowShake && this.shakeTimer > 0
        ? Math.round(Math.sin(this.time * 58) * amp)
        : 0;

    // Visual glyphs on buffer canvas
    for (const [role, g] of Object.entries(this.glyphs)) {
      if (role === 'cursor') {
        bufferCtx.fillStyle = '#33ff88';
        if (Math.floor(this.time * 3) % 2 === 0) {
          bufferCtx.fillRect(g.x + ox, g.y, 6, 9);
        }
      } else if (role === 'cursor_blink_stop') {
        const age = this.time - g.startedAt;
        if (age < 2.2 && Math.floor(age * 2.8) % 2 === 0) {
          bufferCtx.fillStyle = '#33ff88';
          bufferCtx.fillRect(g.x, g.y, 7, 10);
        }
      } else if (role === 'dae') {
        bufferCtx.strokeStyle = '#ffbe55';
        bufferCtx.strokeRect(g.x + ox + 0.5, g.y + 0.5, 7, 7);
      } else if (role === 'dae_fade') {
        const a = Math.max(0, 1 - (this.time - g.startedAt) * 0.7);
        if (a > 0) {
          bufferCtx.save();
          bufferCtx.globalAlpha = a;
          bufferCtx.strokeStyle = '#ffbe55';
          bufferCtx.strokeRect(g.x + 0.5, g.y + 0.5, 7, 7);
          bufferCtx.restore();
        }
      } else if (role === 'ghost_block') {
        bufferCtx.fillStyle = '#13241c';
        bufferCtx.fillRect(g.x + ox, g.y, 16, 16);
        bufferCtx.strokeStyle = '#33ff88';
        bufferCtx.strokeRect(g.x + ox + 0.5, g.y + 0.5, 15, 15);
      } else if (role === 'echo_pulse') {
        const s = Math.floor(this.time * 4) % 2 === 0 ? 8 : 6;
        bufferCtx.fillStyle = '#33ff88';
        bufferCtx.fillRect(g.x - s * 0.5, g.y - s * 0.5, s, s);
      }
    }

    if (this.id === 'C1') {
      bufferCtx.fillStyle = '#13241c';
      bufferCtx.fillRect(24, 128, 272, 6);
      bufferCtx.fillStyle = '#ff3355';
      bufferCtx.fillRect(156, 122, 16, 6);
    }

    // Sharp UI windows & typography
    uiCtx.save();
    uiCtx.translate(ox, 0);

    for (let i = 0; i < this.windows.length; i++) {
      const w = this.windows[i];
      uiCtx.fillStyle = '#070b10';
      uiCtx.fillRect(w.x, w.y, w.w, w.h);
      uiCtx.fillStyle = w.dim ? '#1a202c' : '#13241c';
      uiCtx.fillRect(w.x, w.y, w.w, 10);
      uiCtx.strokeStyle = w.dim ? '#6b7280' : palette.edge;
      uiCtx.lineWidth = 0.75;
      uiCtx.strokeRect(w.x, w.y, w.w, w.h);

      uiCtx.font = `700 5.5px ${FONT_FAMILY}`;
      uiCtx.fillStyle = w.dim ? '#9ca3af' : '#ffbe55';
      uiCtx.textAlign = 'left';
      uiCtx.fillText(w.title, w.x + 5, w.y + 7.5);

      uiCtx.font = `500 5.5px ${FONT_FAMILY}`;
      uiCtx.fillStyle = w.dim ? '#6b7280' : '#d9ffea';
      for (let l = 0; l < w.lines.length; l++) {
        uiCtx.fillText(w.lines[l], w.x + 6, w.y + 20 + l * 10);
      }

      if (w.id === 'chatlog') {
        for (let c = 0; c < this.chatLines.length; c++) {
          const line = this.chatLines[c];
          uiCtx.fillStyle = line.startsWith('dae:') ? '#ffbe55' : '#33ff88';
          uiCtx.fillText(line, w.x + 6, w.y + 21 + c * 13);
        }
      }

      if (w.id === 'reply') {
        let ry = w.y + 20;
        if (this.replyLines.length === 0 && this.glyphs.typing_dot) {
          const dots = '.'.repeat(1 + (Math.floor(this.time * 3) % 3));
          uiCtx.fillStyle = '#ffbe55';
          uiCtx.fillText(`dae: ${dots}`, w.x + 6, ry);
        }
        for (let r = 0; r < this.replyLines.length; r++) {
          uiCtx.fillStyle = '#ffbe55';
          uiCtx.fillText(this.replyLines[r], w.x + 6, ry);
          ry += 10;
        }
        for (let c = 0; c < this.cardLines.length; c++) {
          uiCtx.fillStyle = '#33ff88';
          uiCtx.fillText(this.cardLines[c], w.x + 6, ry);
          ry += 9;
        }
      }
    }

    if (this.glyphs.trash) {
      const g = this.glyphs.trash;
      uiCtx.strokeStyle = '#ff5577';
      uiCtx.strokeRect(g.x, g.y, 12, 12);
      uiCtx.font = `600 5.5px ${FONT_FAMILY}`;
      uiCtx.fillStyle = '#ff5577';
      uiCtx.fillText(g.label, g.x + 16, g.y + 9);
    }

    if (this.glyphs.folder_dissolve) {
      const g = this.glyphs.folder_dissolve;
      const a = Math.max(0, 1 - (this.time - g.startedAt) * 0.45);
      if (a > 0) {
        uiCtx.save();
        uiCtx.globalAlpha = a;
        uiCtx.strokeStyle = '#ffbe55';
        uiCtx.strokeRect(g.x, g.y, 16, 12);
        uiCtx.font = `600 5.5px ${FONT_FAMILY}`;
        uiCtx.fillStyle = '#ffbe55';
        uiCtx.fillText(g.label, g.x + 20, g.y + 9);
        uiCtx.restore();
      }
    }

    if (this.glyphs.send_fly) {
      const g = this.glyphs.send_fly;
      const flyX = g.x + Math.max(0, this.time - g.startedAt) * 260;
      if (flyX < 310) {
        uiCtx.font = `600 6px ${FONT_FAMILY}`;
        uiCtx.fillStyle = '#33ff88';
        uiCtx.fillText("i didn't mean quit ->", flyX, g.y);
      }
    }

    if (this.clock) {
      uiCtx.font = `700 7px ${FONT_FAMILY}`;
      uiCtx.fillStyle = '#ff5577';
      uiCtx.textAlign = 'center';
      uiCtx.fillText(this.clock.value, this.clock.x, this.clock.y);
    }

    for (let i = 0; i < this.texts.length; i++) {
      const item = this.texts[i];
      uiCtx.font =
        item.speaker === 'ENDCARD'
          ? `700 8px ${FONT_FAMILY}`
          : `500 6.5px ${FONT_FAMILY}`;
      uiCtx.textAlign =
        item.speaker === 'ENDCARD' || item.speaker === 'COMMENT' ? 'center' : 'left';
      uiCtx.fillStyle =
        item.speaker === 'OPERATOR'
          ? '#ffbe55'
          : item.speaker === 'COMMENT'
            ? '#33ff88'
            : item.speaker === 'ENDCARD'
              ? '#ffffff'
              : '#d9ffea';
      const tx =
        item.speaker === 'ENDCARD' || item.speaker === 'COMMENT'
          ? LOGICAL_WIDTH * 0.5
          : 28;
      const prefix =
        item.speaker === 'OPERATOR'
          ? 'OPERATOR: '
          : item.speaker === 'SYSTEM'
            ? 'SYSTEM: '
            : '';
      uiCtx.fillText(`${prefix}${item.text}`, tx, item.y || 90);
    }

    if (this.blockingLine) {
      uiCtx.fillStyle = 'rgba(5, 7, 10, 0.94)';
      uiCtx.fillRect(10, 142, 300, 32);
      uiCtx.strokeStyle =
        this.blockingLine.speaker === 'OPERATOR' ? '#ffbe55' : palette.edge;
      uiCtx.lineWidth = 0.75;
      uiCtx.strokeRect(10, 142, 300, 32);

      uiCtx.font = `700 6px ${FONT_FAMILY}`;
      uiCtx.fillStyle =
        this.blockingLine.speaker === 'OPERATOR' ? '#ffbe55' : palette.edge;
      uiCtx.textAlign = 'left';
      uiCtx.fillText(`${this.blockingLine.speaker}>`, 16, 152);

      uiCtx.font = `500 6.5px ${FONT_FAMILY}`;
      uiCtx.fillStyle = '#ffffff';
      uiCtx.fillText(this.blockingLine.text, 16, 164);

      uiCtx.fillStyle = '#0d1a14';
      uiCtx.fillRect(244, 160, 62, 11);
      uiCtx.strokeStyle =
        this.blockingLine.speaker === 'OPERATOR' ? '#ffbe55' : palette.edge;
      uiCtx.lineWidth = 0.6;
      uiCtx.strokeRect(244, 160, 62, 11);
      uiCtx.font = `700 4.6px ${FONT_FAMILY}`;
      uiCtx.fillStyle = '#ffffff';
      uiCtx.textAlign = 'center';
      uiCtx.fillText('[ENTER] NEXT', 275, 167.2);
    }

    // Skip hint button
    if (!this.blockingLine) {
      uiCtx.fillStyle = '#091018';
      uiCtx.fillRect(252, 164, 62, 12);
      uiCtx.strokeStyle = palette.edge;
      uiCtx.lineWidth = 0.6;
      uiCtx.strokeRect(252, 164, 62, 12);
      uiCtx.font = `700 4.6px ${FONT_FAMILY}`;
      uiCtx.fillStyle = '#d9ffea';
      uiCtx.textAlign = 'center';
      uiCtx.fillText('[ENTER] SKIP', 283, 171.6);
    }
    uiCtx.textAlign = 'left';

    if (this.fadeAlpha > 0.01) {
      uiCtx.fillStyle = `rgba(5, 7, 10, ${Math.min(1, this.fadeAlpha)})`;
      uiCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
    }

    uiCtx.restore();
  }
}
