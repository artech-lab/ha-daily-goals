/*
 * Daily Goals Card for Home Assistant
 * https://github.com/artech-lab/ha-daily-goals
 *
 * Dashboard card bundled with the Daily Goals integration, which serves and
 * loads it automatically (no dashboard resource needed). It only displays what
 * the integration computes, in one of two layouts:
 * - roll (default): the month as a song. Every day is half a bar, every goal is a
 *   part that plays only on the days it was achieved (Web Audio, no samples);
 * - rings: one progress ring per goal with its value, a badge when the goal is
 *   achieved, the reward and the completion of the day.
 * Both show the goals achieved today, the perfect-day streak and the points.
 * Goals are read from the "goals achieved" sensor; streak and points are
 * discovered from the same device; the past days come from the WebSocket command
 * daily_goals/month.
 *
 * One dependency-free file, no build step. Localized: see STRINGS.
 *
 * Copyright (C) 2026 The ha-daily-goals contributors
 *
 * This program is free software: you can redistribute it and/or modify it
 * under the terms of the GNU General Public License as published by the Free
 * Software Foundation, either version 3 of the License, or (at your option)
 * any later version. This program is distributed in the hope that it will be
 * useful, but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General
 * Public License for more details: <https://www.gnu.org/licenses/>.
 *
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// The integration appends its manifest version to the URL of this module.
const CARD_VERSION = new URL(import.meta.url).searchParams.get("v") || "dev";
const CARD_TAG = "daily-goals-card";
const EDITOR_TAG = "daily-goals-card-editor";
const INTEGRATION = "daily_goals";

/* One block per language: to add one, copy "en" and translate the values (see "Translations" in the README). */
const STRINGS = {
  en: {
    card_name: "Daily Goals",
    card_description: "Gamified daily goals: your month as a song, or progress rings; rewards, streak and points.",
    default_title: "Today's goals",
    completed: "Completed!",
    waiting: "Waiting for today's value",
    unavailable: "not available",
    of: "{p}% · of {t}",
    max: "{p}% · max {t}",
    day: "Day completion: {p}%",
    perfect: "Perfect day, all goals achieved!",
    streak: "{n} d",
    streak_title: "Perfect days in a row (best: {b})",
    points: "{n} pts",
    points_title: "Points today (total: {t})",
    reward: "Reward: {r}",
    no_goals: "No goals yet: add them in Settings → Devices & services → Daily Goals → Add goal.",
    no_entity: "Select the \"Goals achieved\" sensor of a Daily Goals device.",
    achieved_of: "{n} of {t} achieved",
    song_at: "The song is at day {d} of {t}",
    song_full: "Complete song",
    song_empty: "No data for this month",
    song_loading: "Loading…",
    song_error: "History not available, trying again…",
    prev_month: "Previous month",
    next_month: "Next month",
    play: "Play {m}",
    play_so_far: "Play {m} so far",
    stop: "Stop",
    style: "Music style",
    so_far: "So far",
    whole_month: "The whole month",
    perfect_one: "1 perfect day",
    perfect_many: "{n} perfect days",
    perfect_day: "Perfect day",
    today: "{d}, today",
    day_plays: "The achieved goals are playing",
    silence: "Silence",
    no_data: "No data",
    of_total: "of {t}",
    limit: "max {t}",
    achieved: "Achieved",
    missing: "{n} to go",
    over: "{n} over the limit",
    linked: "Waiting for its linked goal",
    plays: "plays {s}",
    voice: "(voice {n})",
    snd_kick: "the kick",
    snd_hat: "the hi-hat",
    snd_clap: "the clap",
    snd_pad: "the pad",
    snd_pluck: "the pluck",
    snd_shaker: "the shaker",
    snd_bass: "the bass",
    snd_sub: "the sub",
    snd_toms: "the toms",
    snd_chords: "the chords",
    snd_arp: "the arpeggio",
    snd_cowbell: "the cowbell",
    snd_robot: "the robot voice",
    snd_strings: "the strings",
    // editor
    e_entity: "Goals achieved sensor",
    e_layout: "Layout",
    e_layout_roll: "Roll: the month as a song",
    e_layout_rings: "Rings: the values of today",
    e_title: "Title",
    e_icon: "Icon",
    e_columns: "Columns (2-4)",
    e_show_rewards: "Show rewards",
    e_show_stats: "Show streak and points"
  },
  it: {
    card_name: "Daily Goals",
    card_description: "Obiettivi giornalieri gamificati: il tuo mese come una canzone, o anelli di avanzamento; premi, serie e punti.",
    default_title: "Obiettivi di oggi",
    completed: "Completato!",
    waiting: "In attesa del valore di oggi",
    unavailable: "non disponibile",
    of: "{p}% · su {t}",
    max: "{p}% · max {t}",
    day: "Completamento della giornata: {p}%",
    perfect: "Giornata perfetta, tutti gli obiettivi raggiunti!",
    streak: "{n} g",
    streak_title: "Giornate perfette di fila (record: {b})",
    points: "{n} punti",
    points_title: "Punti di oggi (totale: {t})",
    reward: "Premio: {r}",
    no_goals: "Nessun obiettivo: aggiungili da Impostazioni → Dispositivi e servizi → Daily Goals → Aggiungi obiettivo.",
    no_entity: "Seleziona il sensore \"Obiettivi raggiunti\" di un dispositivo Daily Goals.",
    achieved_of: "{n} di {t} raggiunti",
    song_at: "La canzone è al giorno {d} di {t}",
    song_full: "Canzone completa",
    song_empty: "Nessun dato per questo mese",
    song_loading: "Caricamento…",
    song_error: "Storico non disponibile, nuovo tentativo…",
    prev_month: "Mese precedente",
    next_month: "Mese successivo",
    play: "Ascolta {m}",
    play_so_far: "Ascolta {m} fin qui",
    stop: "Ferma",
    style: "Stile musicale",
    so_far: "Finora",
    whole_month: "Tutto il mese",
    perfect_one: "1 giornata perfetta",
    perfect_many: "{n} giornate perfette",
    perfect_day: "Giornata perfetta",
    today: "{d}, oggi",
    day_plays: "Suonano gli obiettivi raggiunti",
    silence: "Silenzio",
    no_data: "Nessun dato",
    of_total: "su {t}",
    limit: "max {t}",
    achieved: "Raggiunto",
    missing: "Mancano {n}",
    over: "{n} sopra il massimo",
    linked: "In attesa dell'obiettivo collegato",
    plays: "suona {s}",
    voice: "({n}ª voce)",
    snd_kick: "la cassa",
    snd_hat: "il charleston",
    snd_clap: "il clap",
    snd_pad: "il pad",
    snd_pluck: "il pluck",
    snd_shaker: "lo shaker",
    snd_bass: "il basso",
    snd_sub: "il sub",
    snd_toms: "i tom",
    snd_chords: "gli accordi",
    snd_arp: "l'arpeggio",
    snd_cowbell: "il cowbell",
    snd_robot: "la voce robot",
    snd_strings: "gli archi",
    e_entity: "Sensore obiettivi raggiunti",
    e_layout: "Aspetto",
    e_layout_roll: "Rullo: il mese come una canzone",
    e_layout_rings: "Anelli: i valori di oggi",
    e_title: "Titolo",
    e_icon: "Icona",
    e_columns: "Colonne (2-4)",
    e_show_rewards: "Mostra i premi",
    e_show_stats: "Mostra serie e punti"
  }
};

/* The key of STRINGS for the user's language ("pt-BR", then "pt"); the bare code when it is not translated. */
function langOf(hass) {
  const l = (hass && ((hass.locale && hass.locale.language) || hass.language)) ||
    (typeof navigator !== "undefined" ? navigator.language : "en");
  const full = String(l || "en").replace(/_/g, "-").toLowerCase(), base = full.split("-")[0];
  const find = (code) => Object.keys(STRINGS).find((k) => k.toLowerCase() === code);
  return find(full) || find(base) || base;
}

function t(hass, key, vars) {
  const table = STRINGS[langOf(hass)] || STRINGS.en;
  let s = table[key] != null ? table[key] : (STRINGS.en[key] != null ? STRINGS.en[key] : key);
  if (vars) for (const k of Object.keys(vars)) s = s.split("{" + k + "}").join(vars[k]);
  return s;
}

/* Maps the integration's translation keys to the card's internal roles. */
const SIBLINGS = {
  completion: "completion",
  streak: "streak",
  best_streak: "best",
  points_today: "points",
  total_points: "total"
};

/* Ring colors of goals without their own color. */
const PALETTE = [
  "#29b6f6", "#ff7043", "#66bb6a", "#7e57c2", "#26c6da", "#9ccc65", "#ef5350", "#f06292",
  "#8d6e63", "#ec407a", "#ab47bc", "#ffa726", "#ffca28", "#26a69a", "#5c6bc0", "#d4e157"
];
const DASH = "--";
const R = 30;
const CIRC = 2 * Math.PI * R;

function findAchievedEntity(hass) {
  const reg = (hass && hass.entities) || {};
  for (const id of Object.keys(reg)) {
    const e = reg[id];
    if (e && e.platform === INTEGRATION && e.translation_key === "achieved" && id.startsWith("sensor.")) return id;
  }
  return null;
}

function discoverSiblings(hass, entity) {
  const out = {};
  const reg = (hass && hass.entities) || {};
  const me = reg[entity];
  if (!me || !me.device_id) return out;
  for (const id of Object.keys(reg)) {
    const e = reg[id];
    if (!e || e.device_id !== me.device_id || e.platform !== INTEGRATION || !id.startsWith("sensor.")) continue;
    const role = SIBLINGS[e.translation_key];
    if (role) out[role] = id;
  }
  return out;
}

async function ensureHaForm() {
  if (customElements.get("ha-form")) return;
  try {
    const helpers = await window.loadCardHelpers();
    const card = await helpers.createCardElement({ type: "entities", entities: [] });
    if (card && card.constructor && card.constructor.getConfigElement) await card.constructor.getConfigElement();
  } catch (e) {
    /* ha-form will be loaded by the edit dialog */
  }
}

function esc(v) {
  return String(v == null ? "" : v).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" })[c]);
}

function colorOf(goal, index) {
  const c = goal.color;
  if (Array.isArray(c) && c.length >= 3) return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
  return PALETTE[index % PALETTE.length];
}

const DEFAULTS = { layout: "roll", icon: "mdi:trophy", columns: 3, show_rewards: true, show_stats: true };

const STYLE = `
:host{display:block}
ha-card{padding:12px 16px 14px;box-sizing:border-box;height:100%}
.head{display:flex;align-items:center;gap:10px;padding:2px 0 8px}
.hic{width:38px;height:38px;min-width:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  color:var(--amber-color,#ffc107);background:color-mix(in srgb,var(--amber-color,#ffc107) 20%,transparent)}
.hic ha-icon{--mdc-icon-size:21px}
.htitle{flex:1;min-width:0;font-size:16px;font-weight:600;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chip{font-size:12px;font-weight:600;border-radius:12px;padding:4px 9px;white-space:nowrap;display:flex;align-items:center;gap:3px;
  color:var(--primary-text-color);background:color-mix(in srgb,var(--primary-text-color) 8%,transparent);cursor:pointer}
.chip ha-icon{--mdc-icon-size:14px}
.chip.streak ha-icon{color:var(--deep-orange-color,#ff5722)}
.chip.points ha-icon{color:var(--amber-color,#ffc107)}
.count{font-size:13px;font-weight:700;padding:4px 12px}
.count.alldone{color:#fff;background:linear-gradient(135deg,var(--amber-color,#ffc107),var(--orange-color,#ff9800))}
.totbar{height:8px;border-radius:4px;background:color-mix(in srgb,var(--primary-text-color) 10%,transparent);overflow:hidden;margin:2px 0 4px}
.totfill{height:100%;border-radius:4px;transition:width .5s ease}
.totcap{font-size:11px;color:var(--secondary-text-color);text-align:right;margin-bottom:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.totcap.perfect{color:var(--amber-color,#ffb300);font-weight:700}
.grid{display:grid;gap:10px 6px}
.goal{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 2px 6px;border-radius:14px;cursor:pointer;min-width:0}
.goal:hover{background:color-mix(in srgb,var(--primary-text-color) 6%,transparent)}
.goal.done{background:color-mix(in srgb,var(--success-color,#4caf50) 9%,transparent)}
.ringwrap{position:relative;width:68px;height:68px}
.ringwrap svg{width:68px;height:68px;display:block}
.track{fill:none;stroke:color-mix(in srgb,var(--primary-text-color) 12%,transparent);stroke-width:6}
.prog{fill:none;stroke-width:6;stroke-linecap:round;transition:stroke-dasharray .6s ease}
.goal.done .prog{filter:drop-shadow(0 0 4px color-mix(in srgb,var(--success-color,#4caf50) 70%,transparent))}
.rv{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
.rval{font-size:14px;font-weight:700;color:var(--primary-text-color);line-height:1.1;font-variant-numeric:tabular-nums}
.runit{font-size:9px;color:var(--secondary-text-color);line-height:1.2;max-width:52px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.badge{position:absolute;top:-3px;right:-3px;width:20px;height:20px;border-radius:50%;background:var(--success-color,#4caf50);
  display:flex;align-items:center;justify-content:center;border:2px solid var(--card-background-color,#1c1c1c);animation:dgpop .35s ease}
.badge ha-icon{--mdc-icon-size:11px;color:#fff;display:flex}
@keyframes dgpop{0%{transform:scale(0)}70%{transform:scale(1.25)}100%{transform:scale(1)}}
.gname{display:flex;align-items:center;gap:4px;max-width:100%;min-width:0}
.gname ha-icon{--mdc-icon-size:14px;flex:none}
.gname span{font-size:12px;font-weight:500;color:var(--primary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gcap{font-size:10.5px;color:var(--secondary-text-color);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.gcap.done{color:var(--success-color,#4caf50);font-weight:700}
.gcap.waiting{color:var(--warning-color,#ff9800);font-weight:600}
.empty{font-size:13px;color:var(--secondary-text-color);padding:4px 0 8px}
[hidden]{display:none!important}
`;

/* ===================================================== BEGIN ROLL ===================================================== */
/* A "song" is one month:
 *   { days: 31, upTo: 28, today: 28 (0 = not the current month),
 *     rows: [ per day: null (no data) | [ per goal: true (achieved) | false | null (goal did not exist yet) ] ],
 *     slots: [ per goal: stable sound slot, 0..n ] }
 * One day = half a bar (2 beats, 8 sixteenths). A goal plays its part only on the days it was achieved. */

/* 14 sounds; the slot of a goal picks the sound, in this order, so that a few goals already make a balanced band. */
const ROLL_SOUNDS = ["kick", "hat", "clap", "pad", "pluck", "shaker", "bass", "sub", "toms", "chords", "arp", "cowbell", "robot", "strings"];
const ROLL_ORDER = [0, 6, 9, 2, 1, 4, 12, 3, 5, 10, 7, 13, 8, 11];
const ROLL_EXTRA = [10, 4, 8, 12, 11, 9, 5, 13]; /* from the 15th slot: second voices, interlocked with the first */
/* Steps on a 16-step bar. Every pattern has steps in both halves: any single day always sounds. */
const ROLL_PATTERNS = [
  [0, 4, 8, 12], [2, 6, 10, 14], [4, 12], [0, 8], [0, 3, 6, 8, 11, 14], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  [0, 3, 6, 7, 10, 12, 14], [2, 6, 10, 14], [5, 13, 15], [0, 3, 6, 10, 13], [0, 2, 4, 6, 8, 10, 12, 14], [3, 6, 11, 14], [0, 3, 6, 8, 12], [0, 8]
];
const rollPatterns = (changes) => ROLL_PATTERNS.map((p, i) => changes[i] || p);
const ROLL_STYLES = {
  house: { bpm: 121, swing: 0.08, duck: 0.18, top: 17000, patterns: ROLL_PATTERNS,
    chords: [[50, 53, 57, 60], [46, 50, 53, 57], [43, 46, 50, 53], [45, 48, 52, 55]] },
  synthwave: { bpm: 104, swing: 0, duck: 0.4, top: 14000, gate: true,
    patterns: rollPatterns({ 0: [0, 6, 8, 14], 6: [0, 2, 4, 6, 8, 10, 12], 9: [2, 6, 10, 14] }),
    chords: [[45, 48, 52, 57], [41, 45, 48, 53], [48, 52, 55, 59], [43, 47, 50, 55]] },
  lofi: { bpm: 84, swing: 0.34, duck: 0.65, top: 5200, soft: true,
    patterns: rollPatterns({ 0: [0, 7, 10], 5: [0, 2, 3, 4, 6, 8, 10, 11, 12, 14], 6: [0, 3, 7, 8, 10, 14], 9: [0, 5, 8, 13] }),
    chords: [[41, 45, 48, 52], [40, 43, 47, 50], [38, 41, 45, 48], [43, 47, 50, 53]] }
};
const ROLL_GAIN = [1.2, 1.9, 3, 0.85, 1, 1.9, 0.85, 0.55, 1, 1.1, 1, 2, 1.45, 1.25];

/* slot -> { sound, voice } (voice 0 = first voice) */
function rollRole(slot) {
  if (slot < 14) return { sound: ROLL_ORDER[slot], voice: 0 };
  return { sound: ROLL_EXTRA[(slot - 14) % 8], voice: 1 + Math.floor((slot - 14) / 8) };
}

function rollPattern(style, slot) {
  const { sound, voice } = rollRole(slot);
  const p = ROLL_STYLES[style].patterns[sound];
  if (!voice) return p;
  return [...new Set(p.map((s) => (s & 8) | ((s + 2 * voice - 1) & 7)))].sort((a, b) => a - b);
}

const rollDaySeconds = (style) => 120 / ROLL_STYLES[style].bpm;

/* Notes of day d (0-based): [{ at: position in days, goal, slot, step (0-15) }] */
function rollDayEvents(song, style, d, onlyGoal) {
  const out = [], row = song.rows[d], swing = ROLL_STYLES[style].swing;
  song.slots.forEach((slot, goal) => {
    if (onlyGoal === undefined ? !(row && row[goal] === true) : goal !== onlyGoal) return;
    for (const step of rollPattern(style, slot)) {
      if ((step >= 8) !== (d % 2 === 1)) continue;
      out.push({ at: d + ((step % 8) + (step % 2 ? swing : 0)) / 8, goal, slot, step });
    }
  });
  return out;
}

/* { achieved, existing, perfect } of one day */
function rollDayStats(row) {
  if (!row) return { achieved: 0, existing: 0, perfect: false };
  const existing = row.filter((x) => x !== null).length, achieved = row.filter((x) => x === true).length;
  return { achieved, existing, perfect: existing > 0 && achieved === existing };
}

class RollPlayer {
  /* on.note(event), on.end(). open() must run inside a user gesture. */
  constructor(on) { this.on = on; this.playing = false; }

  open() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      this.attach(new Ctx());
    }
    if (this.ctx.resume) this.ctx.resume();
    return true;
  }

  attach(ctx) {
    this.ctx = ctx;
    this.master = ctx.createDynamicsCompressor();
    this.master.connect(ctx.destination);
    const n = this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), q = n.getChannelData(0);
    for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1;
  }

  close() { this.stop(); if (this.ctx) this.ctx.close(); this.ctx = null; }

  /* from: first day to play (0-based). */
  play(song, style, from = 0) {
    this.stop();
    if (!this.open()) return false;
    Object.assign(this, { song, style, playing: true, from, t0: this.ctx.currentTime + 0.1 - from * rollDaySeconds(style), done: from, queue: [], bus: this._bus(style) });
    return true;
  }

  /* Call it on every animation frame while playing. Returns the position in days. */
  tick() {
    if (!this.playing) return -1;
    const now = this.ctx.currentTime, len = rollDaySeconds(this.style), to = Math.min(this.song.upTo, (now + 0.14 - this.t0) / len);
    if (to > this.done) { this.schedule(this.song, this.style, this.bus, this.done, to, this.t0).forEach((e) => this.queue.push(e)); this.done = to; }
    this.queue = this.queue.filter((e) => (e.time > now ? true : (this.on.note(e), false)));
    const pos = Math.max(this.from, (now - this.t0) / len);
    if (pos > this.song.upTo + 1.5) { this.stop(); this.on.end(); return -1; }
    return Math.min(pos, this.song.upTo);
  }

  /* Schedules the notes in [a, b) days; t0 = time of day 0. */
  schedule(song, style, bus, a, b, t0) {
    const out = [], len = rollDaySeconds(style), now = this.ctx.currentTime;
    for (let d = Math.max(0, Math.floor(a) - 1); d < Math.min(b, song.upTo); d++) {
      if (d >= a && d < b) this._automate(bus, song, style, d, Math.max(now, t0 + d * len));
      for (const e of rollDayEvents(song, style, d)) {
        if (e.at < a || e.at >= b) continue;
        e.day = d;
        e.time = Math.max(now, t0 + e.at * len);
        this._part(bus, style, e.slot, d, e.step, e.time, song.slots.length);
        out.push(e);
      }
    }
    return out;
  }

  stop() { this.playing = false; this.queue = []; if (this.bus) { this._dispose(this.bus); this.bus = null; } this._endPreview(); }

  /* One day, or the part of one goal alone (one full bar). */
  preview(song, style, d, goal) {
    if (!this.open()) return;
    this._endPreview();
    const bus = this.previewBus = this._bus(style), len = rollDaySeconds(style), t = this.ctx.currentTime + 0.02;
    if (goal === undefined) this._automate(bus, song, style, d, t); else bus.filter.frequency.value = 9000;
    for (const k of goal === undefined ? [d] : [0, 1]) {
      for (const e of rollDayEvents(song, style, k, goal)) {
        this._part(bus, style, e.slot, k, e.step, t + (e.at - (goal === undefined ? d : 0)) * len, song.slots.length);
      }
    }
  }

  _endPreview() { if (this.previewBus) { this._dispose(this.previewBus); this.previewBus = null; } }

  _dispose(bus) { bus.out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03); setTimeout(() => { bus.out.disconnect(); bus.wet.disconnect(); }, 400); }

  /* music -> filter -> out; drums go straight to out; send feeds a dotted-eighth echo. */
  _bus(style) {
    const c = this.ctx, filter = c.createBiquadFilter(), music = c.createGain(), out = c.createGain(), echo = c.createDelay(1), wet = c.createGain(), send = c.createGain();
    filter.type = "lowpass"; filter.frequency.value = 2000; filter.Q.value = 1.1;
    out.gain.value = 0.8; echo.delayTime.value = rollDaySeconds(style) * 3 / 8; wet.gain.value = 0.32; send.gain.value = 0.3;
    music.connect(filter); filter.connect(out); out.connect(this.master);
    send.connect(echo); echo.connect(wet); wet.connect(echo); echo.connect(music);
    return { filter, music, out, wet, send };
  }

  /* The filter opens with the share of goals achieved; the kick ducks the music. */
  _automate(bus, song, style, d, t) {
    const S = ROLL_STYLES[style], len = rollDaySeconds(style), st = rollDayStats(song.rows[d]);
    bus.filter.frequency.setTargetAtTime(Math.min(S.top, 380 * Math.pow(2, 5.6 * st.achieved / Math.max(1, st.existing))), t, 0.1);
    const kick = song.slots.indexOf(0);
    if (kick < 0 || !song.rows[d] || song.rows[d][kick] !== true) return;
    for (const step of S.patterns[0]) {
      if ((step >= 8) !== (d % 2 === 1)) continue;
      const u = t + (step % 8) * len / 8;
      bus.music.gain.setTargetAtTime(S.duck, u, 0.006);
      bus.music.gain.setTargetAtTime(1, u + 0.05, len * 0.09);
    }
  }

  _tone(out, f, t, d, type, v, f2) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * 0.6);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.05);
  }

  _hiss(out, t, d, f, v, type) {
    const s = this.ctx.createBufferSource(), b = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noise; b.type = type || "highpass"; b.frequency.value = f;
    g.gain.setValueAtTime(Math.max(0.0002, v), t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(b); b.connect(g); g.connect(out); s.start(t); s.stop(t + d + 0.02);
  }

  _synth(bus, f, t, d, v, o) {
    const l = this.ctx.createBiquadFilter(), g = this.ctx.createGain(), fc = o.fc, a = o.a || 0.006;
    l.type = "lowpass"; l.Q.value = o.q == null ? 2 : o.q;
    l.frequency.setValueAtTime(fc * (o.fe || 2.5), t); l.frequency.exponentialRampToValueAtTime(fc, t + (o.fd || 0.12));
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + Math.max(a, d * 0.6)); g.gain.linearRampToValueAtTime(0.0001, t + d);
    for (const cents of o.det || [-6, 6]) {
      const x = this.ctx.createOscillator();
      x.type = o.type || "sawtooth"; x.frequency.setValueAtTime(o.glide || f, t); if (o.glide) x.frequency.exponentialRampToValueAtTime(f, t + 0.05);
      x.detune.value = cents; x.connect(l); x.start(t); x.stop(t + d + 0.03);
    }
    l.connect(g); g.connect(bus.music); if (o.echo) g.connect(bus.send);
  }

  /* Two saws through three formants: ah, ee, oh, eh. */
  _robot(bus, f, t, d, v, vowel) {
    const c = this.ctx, g = c.createGain(), saws = [0, 9].map((cents) => { const x = c.createOscillator(); x.type = "sawtooth"; x.frequency.value = f; x.detune.value = cents; return x; });
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.setValueAtTime(v, t + d * 0.75); g.gain.linearRampToValueAtTime(0.0001, t + d);
    [[730, 1090, 2440], [300, 2200, 2950], [450, 800, 2600], [530, 1840, 2480]][vowel % 4].forEach((hz, i) => {
      const p = c.createBiquadFilter(), z = c.createGain();
      p.type = "bandpass"; p.frequency.value = hz; p.Q.value = 9; z.gain.value = [1.6, 1.1, 0.5][i];
      saws.forEach((x) => x.connect(p)); p.connect(z); z.connect(g);
    });
    g.connect(bus.music); g.connect(bus.send); saws.forEach((x) => { x.start(t); x.stop(t + d + 0.03); });
  }

  _part(bus, style, slot, d, step, t, goals) {
    const S = ROLL_STYLES[style], len = rollDaySeconds(style) / 8, { sound, voice } = rollRole(slot), out = bus.out, soft = S.soft;
    const c = S.chords[Math.floor(d / 2) % 4], r = c[0], k = rollPattern(style, slot).indexOf(step) + voice * 2;
    const hz = (n) => 440 * Math.pow(2, (n + (voice && sound !== 12 ? 12 : 0) - 69) / 12);
    const v = ROLL_GAIN[sound] * (voice ? 0.62 : 1) * Math.min(1.15, Math.sqrt(14 / Math.max(1, goals))), wave = soft ? "triangle" : "sawtooth";
    switch (sound) {
      case 0: this._tone(out, soft ? 120 : 165, t, soft ? 0.3 : 0.26, "sine", 0.62 * v, soft ? 42 : 47); this._hiss(out, t, 0.012, 3000, 0.07 * v); break;
      case 1: this._hiss(out, t, soft ? 0.07 : 0.13, 8200, (soft ? 0.05 : 0.1) * v); break;
      case 2:
        [0, 0.011, 0.022].forEach((z) => this._hiss(out, t + z, 0.05, 1500, 0.13 * v, "bandpass"));
        this._hiss(out, t + 0.03, S.gate ? 0.28 : 0.14, 1700, 0.17 * v, "bandpass");
        if (soft || S.gate) this._tone(out, 200, t, 0.1, "triangle", 0.16 * v, 130);
        break;
      case 3: c.concat(c[1] + 12).forEach((n) => this._synth(bus, hz(n + 12), t, len * 8.1, 0.03 * v, { fc: soft ? 900 : 1500, fe: 1, a: 0.09, q: 0.6, det: [-11, 0, 10], type: wave })); break;
      case 4: this._synth(bus, hz([c[0], c[2], c[1] + 12, c[3], c[2], c[1] + 12][k % 6] + 24), t, len * 1.3, 0.055 * v, { fc: 1100, fe: 4, fd: 0.09, q: 5, type: soft ? "triangle" : "square", echo: true }); break;
      case 5: this._hiss(out, t, 0.032, 9800, (step % 4 === 2 ? 0.07 : step % 2 ? 0.028 : 0.045) * v); break;
      case 6: this._synth(bus, hz(r + [0, 0, 12, 0, 7, 12, 10][k % 7] - (r > 47 ? 24 : 12)), t, len * (k % 3 === 2 ? 0.8 : 1.5), 0.21 * v, { fc: soft ? 300 : 420, fe: soft ? 2 : 5, fd: 0.13, q: soft ? 1 : 6, det: [0] }); break;
      case 7: this._synth(bus, hz(r - (r > 47 ? 24 : 12)), t, len * 1.6, 0.2 * v, { type: "sine", fc: 600, fe: 1, det: [0] }); break;
      case 8: this._tone(out, [150, 118, 96, 132][k % 4], t, 0.22, "sine", 0.26 * v, 70); break;
      case 9: c.slice(1).concat(r + 12).forEach((n) => this._synth(bus, hz(n + 12), t, len * (k % 2 ? 0.7 : 1.2), 0.042 * v, { fc: soft ? 1100 : 1700, fe: 3, fd: 0.1, q: 2.5, type: wave })); break;
      case 10: {
        const a = [c[0], c[1], c[2], c[3], c[0] + 12, c[3], c[2], c[1]];
        this._synth(bus, hz(a[k % 8] + 24), t, len * 1.7, 0.034 * v, { fc: 2600, fe: 1.6, q: 3, type: "square", det: [0, 7], glide: hz(a[(k + 7) % 8] + 24), echo: true });
        break;
      }
      case 11: this._tone(out, hz((r % 12) + 84), t, 0.05, "square", 0.03 * v); this._tone(out, 1720, t, 0.035, "triangle", 0.07 * v); break;
      case 12: {
        const n = [c[2], c[3], c[2], c[1] + 12, c[0] + 12, c[3]][k % 6] + 12;
        if (soft) this._synth(bus, hz(n + 12), t, len * 2, 0.06 * v, { type: "sine", fc: 3000, fe: 1, det: [0], echo: true });
        else this._robot(bus, hz(n), t, len * (k === 4 ? 3.2 : 1.8), 0.075 * v, k + Math.floor(d / 2));
        break;
      }
      default:
        this._synth(bus, hz(c[2] + 24), t, len * 8.2, 0.022 * v, { fc: 3200, fe: 0.5, fd: len * 6, a: 0.2, q: 1, det: [-9, 9] });
        this._synth(bus, hz(c[1] + 36), t, len * 8.2, 0.012 * v, { fc: 3600, fe: 0.5, fd: len * 6, a: 0.3, q: 1, det: [-9, 9] });
    }
  }
}

const ROLL_AXIS = 28;
const rollHeight = (goals) => Math.max(332, goals * 17) + ROLL_AXIS;

/* look: { song, colors, progress (0-1 of today per goal), pos (-1 = stopped), sel (day or -1), flash [per day 0-1], css {surface, track, text, text2, amber, red} } */
function drawRoll(g, W, H, look) {
  const { song, colors, progress, pos, sel, flash, css } = look, n = song.slots.length, P = H - ROLL_AXIS, w = W / song.days, h = (P - 4) / Math.max(1, n), X = (d) => Math.round(d * w); /* whole pixels: no seams inside a bar */
  const box = (x, y, bw, bh, r) => { g.beginPath(); g.roundRect(x, y, Math.max(0.5, bw), bh, r); };
  const playing = pos >= 0;
  g.clearRect(0, 0, W, H); g.globalAlpha = 1;
  g.fillStyle = css.surface; box(0, 0, W, P, 10); g.fill();
  g.save(); box(0, 0, W, P, 10); g.clip();
  for (let d = 0; d < song.days; d++) {
    if (rollDayStats(song.rows[d]).perfect) { g.fillStyle = css.amber; g.globalAlpha = 0.16 + flash[d] * 0.4; g.fillRect(X(d), 0, X(d + 1) - X(d), P); }
    if (d === sel) { g.fillStyle = css.text; g.globalAlpha = 0.12; g.fillRect(X(d), 0, w, P); }
  }
  for (let i = 0; i < n; i++) {
    const y = 2 + i * h + h / 2;
    for (let d = 0; d < song.days; d++) {
      const row = song.rows[d], v = row ? row[i] : null, f = flash[d];
      if (v === null) { if (!row && d >= song.upTo) { g.globalAlpha = 1; g.fillStyle = css.track; g.beginPath(); g.arc(X(d) + w / 2, y, 0.9, 0, 7); g.fill(); } continue; }
      if (!v) {
        if (d + 1 === song.today && progress[i] > 0) { /* today, on the way: the cell fills from the bottom */
          const bh = Math.min(26, h * 0.68), fh = bh * Math.min(1, progress[i]);
          g.save(); box(X(d) + 1, y - bh / 2, w - 2, bh, Math.min(5, bh / 2)); g.clip(); g.globalAlpha = 0.45; g.fillStyle = colors[i]; g.fillRect(X(d), y + bh / 2 - fh, w, fh); g.restore();
        } else { g.globalAlpha = 1; g.fillStyle = css.track; g.beginPath(); g.arc(X(d) + w / 2, y, 1.3, 0, 7); g.fill(); }
        continue;
      }
      /* Consecutive days join into one bar; the first one is taller and brighter. */
      const L = d > 0 && song.rows[d - 1] && song.rows[d - 1][i] === true, R = d + 1 < song.days && song.rows[d + 1] && song.rows[d + 1][i] === true;
      const bh = Math.min(h - 1, Math.min(26, h * (L ? 0.47 : 0.68)) + f * 4), r = Math.min(5, bh / 2);
      g.globalAlpha = playing && pos < d ? 0.4 : L ? 0.72 : 1; g.fillStyle = colors[i];
      box(X(d) + (L ? 0 : 1), y - bh / 2, X(d + 1) - X(d) - (L ? 0 : 1) - (R ? 0 : 1), bh, [L ? 0 : r, R ? 0 : r, R ? 0 : r, L ? 0 : r]); g.fill();
      if (f > 0) { g.globalAlpha = f * 0.4; g.fillStyle = "#fff"; box(X(d) + 1, y - bh / 2, w - 2, bh, 4); g.fill(); }
    }
  }
  g.restore(); g.globalAlpha = 1;
  if (song.today) { g.strokeStyle = css.amber; g.lineWidth = 1.5; box(X(song.today - 1) - 0.5, 1, w + 1, P - 2, 4); g.stroke(); }
  if (playing) { g.fillStyle = css.red; g.fillRect(Math.min(W - 2.5, pos * w), 0, 2.5, P); g.beginPath(); g.arc(Math.max(5, Math.min(W - 5, pos * w + 1.2)), P + 2, 5, 0, 7); g.fill(); }
  g.fillStyle = css.text2; g.font = "400 12px Roboto, system-ui, sans-serif";
  for (let d = 0; d < song.days; d++) {
    const last = d + 1 === song.days;
    if (last) { g.textAlign = "right"; g.fillText(String(d + 1), W - 1, P + 18); }
    else if (d % 7 === 0 && song.days - d > 3) { g.textAlign = "left"; g.fillText(String(d + 1), X(d) + 1, P + 18); }
  }
}
/* ====================================================== END ROLL ====================================================== */

/* ---------------------------------------------------------------- roll layout */
const ROLL_STYLE_NAMES = { house: "House", synthwave: "Synthwave", lofi: "Lo-fi" };
const ROLL_STYLE_KEY = "daily-goals-card-style"; // the style picked on the card, remembered by the browser
const ROLL_RETRY_MS = 5000;

const ROLL_CSS = `
.wrap{container-type:inline-size;display:flex;flex-direction:column;gap:14px;padding:4px 0 2px;color:var(--primary-text-color);
  --dg-surface:var(--ha-card-background-secondary,color-mix(in srgb,var(--primary-text-color) 6%,transparent));
  --dg-accent:var(--primary-color,#03a9f4);--dg-accent-bg:color-mix(in srgb,var(--dg-accent) 14%,transparent);
  --dg-track:color-mix(in srgb,var(--primary-text-color) 24%,var(--card-background-color,#fff));
  --dg-amber:var(--amber-color,#ffc107)}
.wrap button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer}
.wrap button:focus-visible,.wrap canvas:focus-visible{outline:2px solid var(--dg-amber);outline-offset:2px}
.wrap button:disabled{opacity:.3;cursor:default}
.rhead{display:flex;align-items:center;gap:8px 12px}
.rhead .hic{width:40px;height:40px;min-width:40px}
.rtitle{flex:1;min-width:0;cursor:pointer}
.rtitle b,.rtitle span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rtitle b{font-size:15px;font-weight:500;line-height:20px}
.rtitle span,.month span,.det span{font-size:13px;line-height:18px;color:var(--secondary-text-color)}
.rhead .chip{height:28px;box-sizing:border-box;border-radius:14px;padding:0 10px 0 7px;font-size:13px;font-weight:500;background:var(--dg-surface)}
.rhead .chip ha-icon{--mdc-icon-size:18px}
.month{display:flex;align-items:center;gap:8px}
.month div{flex:1;min-width:0;text-align:center}
.month b{display:block;font-size:18px;font-weight:500;line-height:24px}
.month button{width:44px;height:44px;border-radius:50%;display:grid;place-items:center}
.roll{display:grid;grid-template-columns:32px minmax(0,1fr)}
.icons{display:flex;flex-direction:column;padding-top:2px}
.icons button{flex:1;min-height:0;width:30px;display:grid;place-items:center;border-radius:10px}
.icons button.on{background:color-mix(in srgb,currentColor 25%,transparent)}
.icons ha-icon{display:flex}
.wrap canvas{display:block;width:100%;touch-action:pan-y;cursor:pointer;border-radius:10px}
.wrap .play{min-height:48px;padding:4px 14px;border-radius:24px;background:var(--dg-accent-bg);color:var(--dg-accent);font-size:15px;font-weight:500;
  display:flex;align-items:center;justify-content:center;gap:8px}
.seg{display:flex;border-radius:20px;background:var(--dg-surface)}
.seg button{flex:1;height:40px;border-radius:20px;font-size:14px;font-weight:500}
.seg button[aria-pressed=true]{background:var(--dg-accent-bg);color:var(--dg-accent)}
.wrap .det{display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 12px;border-radius:12px;background:var(--dg-surface);
  text-align:left;width:100%;box-sizing:border-box}
.det .ci{width:40px;height:40px;border-radius:50%;flex:none;display:grid;place-items:center;background:color-mix(in srgb,currentColor 20%,transparent)}
.det .ci ha-icon{--mdc-icon-size:22px;display:flex}
.det .m{flex:1;min-width:0;overflow-wrap:anywhere}
.det b,.det span{display:block}
.det b{font-size:14px;font-weight:500;line-height:20px}
.det .r{text-align:right;white-space:nowrap}
.det .r b{font-size:20px;line-height:24px;font-variant-numeric:tabular-nums}
.probe{display:none}
@container (max-width:330px){
  .rhead{flex-wrap:wrap}
  .rtitle{flex:1 0 calc(100% - 52px)}
  .month b{font-size:16px}
  .seg button{font-size:13px}
}
`;

/* The month as a song. It lives in the shadow root of the card and reads the goals from it. */
class RollView {
  constructor(card) {
    this.card = card;
    this.root = card.shadowRoot;
    this.month = null; // "YYYY-MM", null = the current one
    this.months = {}; // answers of the integration, by month
    this.day = null; // selected day (0-based)
    this.goal = null; // selected goal (index)
    this.lastDay = -1;
    this.flash = new Array(31).fill(0);
    this.glow = [];
    this.still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let saved = null;
    try { saved = localStorage.getItem(ROLL_STYLE_KEY); } catch (e) { /* storage blocked */ }
    this.style = Object.hasOwn(ROLL_STYLES, saved || "") ? saved : "house";
    this.player = new RollPlayer({
      note: (e) => {
        this.glow[e.goal] = 1;
        if (e.step % 4 === 0 || this.flash[e.day] < 0.2) this.flash[e.day] = 0.9;
        if (e.day !== this.lastDay) { this.lastDay = e.day; this._detail(); }
      },
      end: () => { this.lastDay = -1; this.day = null; this.render(); }
    });
    this._onHidden = () => { if (document.hidden && this.player.playing) { this.halt(); this.render(); } };
    this.resizer = new ResizeObserver(() => { if (!this.player.playing) this._paint(-1); });
  }

  connect() {
    document.addEventListener("visibilitychange", this._onHidden);
    const canvas = this.root.getElementById("cv");
    if (canvas) this.resizer.observe(canvas);
  }

  disconnect() {
    document.removeEventListener("visibilitychange", this._onHidden);
    this.resizer.disconnect();
    clearTimeout(this.retry);
    cancelAnimationFrame(this.raf);
    this.lastDay = -1;
    this.player.close();
  }

  _t(key, vars) { return this.card._t(key, vars); }

  _date(month, day, options) {
    const [y, m] = month.split("-").map(Number), lang = langOf(this.card._hass);
    return new Date(y, m - 1, day).toLocaleDateString(STRINGS[lang] ? lang : "en", options);
  }

  /* The skeleton depends only on the goals and their look. */
  build(goals) {
    this.halt();
    this.day = this.goal = null;
    this.glow = goals.map(() => 0);
    const size = Math.round(Math.min(26, ((rollHeight(goals.length) - ROLL_AXIS - 4) / Math.max(1, goals.length)) * 0.86));
    const icons = goals.map((g, i) => `<button data-i="${i}" aria-label="${esc(g.name)}" title="${esc(g.name)}" style="color:${colorOf(g, i)}">
      <ha-icon icon="${esc(g.icon || "mdi:target")}" style="--mdc-icon-size:${size}px"></ha-icon></button>`).join("");
    const styles = Object.keys(ROLL_STYLE_NAMES).map((k) => `<button data-k="${k}">${ROLL_STYLE_NAMES[k]}</button>`).join("");
    this.root.innerHTML = `<style>${STYLE}${ROLL_CSS}</style>
      <ha-card><div class="wrap">
        <div class="rhead">
          <div class="hic"><ha-icon id="icon"></ha-icon></div>
          <div class="rtitle" id="head"><b id="title"></b><span id="sub"></span></div>
          <div class="chip streak" id="streak" hidden><ha-icon icon="mdi:fire"></ha-icon><span></span></div>
          <div class="chip points" id="points" hidden><ha-icon icon="mdi:star-circle"></ha-icon><span></span></div>
        </div>
        <div class="empty" id="empty" ${goals.length ? "hidden" : ""}>${esc(this._t("no_goals"))}</div>
        <div class="month" ${goals.length ? "" : "hidden"}>
          <button id="prev" aria-label="${esc(this._t("prev_month"))}"><ha-icon icon="mdi:chevron-left"></ha-icon></button>
          <div><b id="mname"></b><span id="mcap"></span></div>
          <button id="next" aria-label="${esc(this._t("next_month"))}"><ha-icon icon="mdi:chevron-right"></ha-icon></button>
        </div>
        <div class="roll" ${goals.length ? "" : "hidden"}>
          <div class="icons" id="icons" style="height:${rollHeight(goals.length) - ROLL_AXIS - 4}px">${icons}</div>
          <canvas id="cv" role="slider" tabindex="0" aria-valuemin="1"></canvas>
        </div>
        <button class="play" id="play" ${goals.length ? "" : "hidden"}><ha-icon></ha-icon><span></span></button>
        <div class="seg" id="seg" role="group" aria-label="${esc(this._t("style"))}" ${goals.length ? "" : "hidden"}>${styles}</div>
        <button class="det" id="det" ${goals.length ? "" : "hidden"}>
          <div class="ci"><ha-icon></ha-icon></div><div class="m"><b></b><span></span></div><div class="r"><b></b><span></span></div>
        </button>
        <i class="probe" data-c="surface" style="color:var(--dg-surface)"></i><i class="probe" data-c="track" style="color:var(--dg-track)"></i>
        <i class="probe" data-c="text" style="color:var(--primary-text-color)"></i><i class="probe" data-c="text2" style="color:var(--secondary-text-color)"></i>
        <i class="probe" data-c="amber" style="color:var(--dg-amber)"></i><i class="probe" data-c="red" style="color:var(--red-color,#ef5350)"></i>
      </div></ha-card>`;
    const $ = (id) => this.root.getElementById(id), card = this.card;
    $("head").addEventListener("click", () => card._moreInfo(card._cfg.entity));
    $("streak").addEventListener("click", () => card._moreInfo(card._siblings.streak));
    $("points").addEventListener("click", () => card._moreInfo(card._siblings.points));
    $("prev").addEventListener("click", () => this._move(-1));
    $("next").addEventListener("click", () => this._move(1));
    $("play").addEventListener("click", () => this.toggle());
    $("det").addEventListener("click", () => {
      card._moreInfo(this.goal !== null && !this.player.playing ? card._goals[this.goal].source : card._cfg.entity);
    });
    $("seg").addEventListener("click", (e) => { if (e.target.dataset.k) this._pickStyle(e.target.dataset.k); });
    $("icons").addEventListener("click", (e) => {
      const button = e.target.closest("button");
      if (button) this._pickGoal(Number(button.dataset.i));
    });
    this._bindCanvas($("cv"));
    this.resizer.disconnect();
    if (card.isConnected) this.resizer.observe($("cv"));
  }

  _bindCanvas(canvas) {
    let drag = -1;
    const at = (e) => {
      const box = canvas.getBoundingClientRect(), d = Math.floor(((e.clientX - box.left) / box.width) * this.song.days);
      return d >= 0 && d < this.song.upTo ? d : -1;
    };
    canvas.addEventListener("pointerdown", (e) => {
      const d = at(e);
      if (d < 0) return;
      canvas.setPointerCapture(e.pointerId);
      drag = d;
      this._pickDay(d);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (drag < 0) return;
      const d = at(e);
      if (d >= 0 && d !== drag) { drag = d; this._pickDay(d); }
    });
    for (const type of ["pointerup", "pointercancel"]) canvas.addEventListener(type, () => { drag = -1; });
    canvas.addEventListener("keydown", (e) => {
      const last = this.song.upTo - 1, from = this.day === null ? last : this.day;
      const to = { ArrowLeft: this.day === null ? last : from - 1, ArrowRight: this.day === null ? last : from + 1, Home: 0, End: last }[e.key];
      if (to === undefined || last < 0) return;
      e.preventDefault();
      this._pickDay(Math.max(0, Math.min(last, to)));
    });
  }

  /* Called when the goals or the figures change. */
  update(achievedBefore) {
    const { _goals: goals, _cfg: cfg, _attrs: attrs } = this.card;
    const key = JSON.stringify([cfg.entity, attrs.day, goals.map((g) => g.id)]);
    if (key !== this.key) {
      this.key = key;
      this.months = {};
      this.info = null;
    }
    if (goals.length && !this.months[this.month || "current"]) this._load();
    this.render();
    /* A goal achieved while the card is on screen lights up its row (silently). */
    const today = this.song.today;
    goals.forEach((g, i) => {
      if (!g.achieved || !achievedBefore || achievedBefore[g.id] !== false) return;
      this.glow[i] = 1;
      if (today) this.flash[today - 1] = 1;
      this._loop();
    });
  }

  async _load() {
    const key = this.key, month = this.month, slot = month || "current", request = key + slot;
    if (this.loading === request) return;
    this.loading = request;
    clearTimeout(this.retry);
    let answer = null;
    try {
      const message = { type: `${INTEGRATION}/month`, entity_id: this.card._cfg.entity };
      if (month) message.month = month;
      answer = await this.card._hass.callWS(message);
    } catch (e) {
      /* integration still starting: try again below */
    }
    if (this.loading === request) this.loading = null;
    if (this.key !== key || this.card._view !== this) return;
    if (answer) {
      this.months[slot] = this.info = answer;
    } else if (this.card.isConnected) {
      this.failed = true;
      this.retry = setTimeout(() => { if (!this.months[this.month || "current"]) this._load(); }, ROLL_RETRY_MS);
    }
    if (answer) this.failed = false;
    this.render();
  }

  /* The month on screen; the row of today is live. */
  _makeSong() {
    const goals = this.card._goals, data = this.months[this.month || "current"];
    const day = this.card._attrs.day || "", current = this.info ? this.info.current_month : day.slice(0, 7) || new Date().toISOString().slice(0, 7);
    const month = (data && data.month) || this.month || current, [y, m] = month.split("-").map(Number);
    const days = new Date(y, m, 0).getDate();
    const song = { month, days, today: 0, upTo: 0, rows: new Array(days).fill(null), slots: goals.map((_, i) => i), loaded: !!data };
    if (data) {
      const at = goals.map((g) => data.goals.indexOf(g.id));
      let free = Math.max(-1, ...data.slots);
      song.today = data.today;
      song.upTo = data.up_to;
      song.slots = at.map((k) => (k < 0 ? ++free : data.slots[k]));
      song.rows = data.rows.map((row) => row && at.map((k) => (k < 0 ? null : row[k])));
      if (data.today && day === `${month}-${String(data.today).padStart(2, "0")}`) song.rows[data.today - 1] = goals.map((g) => !!g.achieved);
    }
    song.from = song.rows.findIndex((row) => row !== null); // the days before the first data are not played
    return song;
  }

  halt() {
    this.player.stop();
    this.lastDay = -1;
  }

  toggle() {
    const playing = this.player.playing;
    this.halt();
    this.day = null;
    if (!playing) {
      this.goal = null;
      if (this.player.play(this.song, this.style, this.song.from)) this._loop();
    }
    this.render();
  }

  _pickDay(d) {
    if (this.player.playing) this.halt();
    this.day = d;
    this.goal = null;
    this.player.preview(this.song, this.style, d);
    this.flash[d] = 1;
    this.render();
    this._loop();
  }

  _pickGoal(i) {
    this.halt();
    this.goal = i;
    this.day = null;
    this.render();
    this.player.preview(this.song, this.style, 0, i);
    this.glow[i] = 1;
    this._loop();
  }

  _pickStyle(style) {
    const playing = this.player.playing;
    this.halt();
    this.style = style;
    try { localStorage.setItem(ROLL_STYLE_KEY, style); } catch (e) { /* storage blocked */ }
    if (playing) this.toggle();
    else if (this.goal !== null) this._pickGoal(this.goal);
    else if (this.song.from >= 0) this._pickDay(this.day !== null ? this.day : Math.max(this.song.from, this.song.upTo - 2));
    else this.render();
  }

  _move(step) {
    const [y, m] = this.song.month.split("-").map(Number), to = new Date(Date.UTC(y, m - 1 + step, 1)).toISOString().slice(0, 7);
    this.halt();
    this.month = to === this.info.current_month ? null : to;
    this.day = this.goal = null;
    if (!this.months[this.month || "current"]) this._load();
    this.render();
  }

  render() {
    const { _goals: goals, _cfg: cfg } = this.card, $ = (id) => this.root.getElementById(id);
    const song = this.song = this._makeSong(), playing = this.player.playing;
    if (playing) this.player.song = song;
    $("title").textContent = cfg.title || this._t("default_title");
    $("icon").setAttribute("icon", cfg.icon || DEFAULTS.icon);
    $("sub").textContent = this._t("achieved_of", { n: goals.filter((g) => g.achieved).length, t: goals.length });
    this.card._stats();
    if (!goals.length) return;

    const name = this._date(song.month, 1, { month: "long" }), partial = song.upTo < song.days;
    const title = `${name} ${song.month.slice(0, 4)}`;
    $("mname").textContent = title.charAt(0).toUpperCase() + title.slice(1);
    $("mcap").textContent = !song.loaded ? this._t(this.failed ? "song_error" : "song_loading")
      : song.from < 0 ? this._t("song_empty") : partial ? this._t("song_at", { d: song.upTo, t: song.days }) : this._t("song_full");
    $("prev").disabled = !this.info || song.month <= this.info.first_month;
    $("next").disabled = !this.info || song.month >= this.info.current_month;
    const play = $("play");
    play.disabled = !playing && (song.from < 0 || !(window.AudioContext || window.webkitAudioContext));
    play.querySelector("ha-icon").setAttribute("icon", playing ? "mdi:stop" : "mdi:play");
    play.querySelector("span").textContent = playing ? this._t("stop") : this._t(partial ? "play_so_far" : "play", { m: name });
    this.root.querySelectorAll("#seg button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === this.style)));
    const canvas = $("cv");
    canvas.setAttribute("aria-label", $("mname").textContent);
    canvas.setAttribute("aria-valuemax", String(Math.max(1, song.upTo)));
    this._detail();
    if (!playing) this._paint(-1);
  }

  /* The box at the bottom: the selected goal, the day (selected or playing) or the month. */
  _detail() {
    const { _goals: goals, _cfg: cfg, _attrs: attrs } = this.card, song = this.song, playing = this.player.playing;
    const fmt = (n, d) => this.card._fmt(n, d), day = playing ? (this.lastDay < 0 ? null : this.lastDay) : this.day;
    const prize = (text) => (cfg.show_rewards && text ? " 🎁 " + text : "");
    let icon = "mdi:star-circle", color = "#26a69a", head, text, value, of;
    if (this.goal !== null && !playing) {
      const i = this.goal, g = goals[i], role = rollRole(song.slots[i]), has = g.value !== null && g.value !== undefined;
      const below = g.direction === "below", gap = has ? (below ? g.value - g.target : g.target - g.value) : 0;
      if (g.achieved) text = this._t("achieved") + prize(g.reward);
      else if (!has) text = g.waiting ? g.waiting_text || this._t("waiting") : this._t("unavailable");
      else if (gap <= 0) text = this._t("linked");
      else text = this._t(below ? "over" : "missing", { n: `${fmt(gap, g.decimals)} ${g.unit || ""}`.trim() });
      text += " · " + this._t("plays", { s: this._t("snd_" + ROLL_SOUNDS[role.sound]) }) + (role.voice ? " " + this._t("voice", { n: role.voice + 1 }) : "");
      icon = g.icon || "mdi:target";
      color = colorOf(g, i);
      head = g.name;
      value = has ? fmt(g.value, g.decimals) : DASH;
      of = this._t(below ? "limit" : "of_total", { t: fmt(g.target, g.decimals) });
    } else if (day !== null) {
      const s = rollDayStats(song.rows[day]), today = day + 1 === song.today;
      if (s.perfect) { icon = "mdi:trophy"; color = "var(--dg-amber)"; }
      head = this._date(song.month, day + 1, { day: "numeric", month: "long" });
      if (today) head = this._t("today", { d: head });
      text = !song.rows[day] ? this._t("no_data") : s.perfect ? this._t("perfect_day") + (today ? prize(attrs.perfect_day_reward) : "")
        : this._t(s.achieved ? "day_plays" : "silence");
      value = fmt(s.achieved, 0);
      of = this._t("of_total", { t: fmt(s.existing, 0) });
    } else {
      const all = song.rows.map(rollDayStats), perfect = all.filter((s) => s.perfect).length, sum = (k) => all.reduce((n, s) => n + s[k], 0);
      head = this._t(song.upTo < song.days ? "so_far" : "whole_month");
      text = this._t(perfect === 1 ? "perfect_one" : "perfect_many", { n: perfect });
      if (song.today && attrs.perfect_day) text += prize(attrs.perfect_day_reward);
      value = fmt(sum("achieved"), 0);
      of = this._t("of_total", { t: fmt(sum("existing"), 0) });
    }
    const box = this.root.getElementById("det"), [b1, b2] = box.querySelectorAll("b"), [s1, s2] = box.querySelectorAll("span");
    box.querySelector(".ci").style.color = color;
    box.querySelector("ha-icon").setAttribute("icon", icon);
    b1.textContent = head; s1.textContent = text; b2.textContent = value; s2.textContent = of;
    if (!playing) {
      const canvas = this.root.getElementById("cv");
      canvas.setAttribute("aria-valuenow", String(day === null ? Math.max(1, song.upTo) : day + 1));
      canvas.setAttribute("aria-valuetext", `${head}: ${value} ${of}, ${text}`);
    }
  }

  /* Colors of the theme, resolved for the canvas. */
  _css() {
    const css = {};
    this.root.querySelectorAll(".probe").forEach((e) => { css[e.dataset.c] = getComputedStyle(e).color; });
    return css;
  }

  _paint(pos) {
    const canvas = this.root.getElementById("cv"), goals = this.card._goals;
    if (!canvas || !this.song || !goals.length || !canvas.clientWidth) return;
    const W = canvas.clientWidth, H = rollHeight(goals.length), ratio = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(W * ratio) || canvas.height !== Math.round(H * ratio)) {
      canvas.style.height = H + "px";
      canvas.width = Math.round(W * ratio);
      canvas.height = Math.round(H * ratio);
    }
    if (pos < 0 || !this.css) this.css = this._css();
    const g = canvas.getContext("2d");
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawRoll(g, W, H, {
      song: this.song,
      colors: goals.map(colorOf),
      progress: goals.map((x) => (x.achieved ? 1 : Math.max(0, (Number(x.progress) || 0) / 100))),
      pos,
      sel: this.player.playing || this.day === null ? -1 : this.day,
      flash: this.still.matches ? this.flash.map(() => 0) : this.flash,
      css: this.css
    });
    [...this.root.getElementById("icons").children].forEach((b, i) => b.classList.toggle("on", this.glow[i] > 0.15 || this.goal === i));
  }

  /* Runs while something plays or fades. */
  _loop() {
    cancelAnimationFrame(this.raf);
    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000), pos = this.player.tick();
      let busy = this.player.playing;
      last = now;
      for (const levels of [this.flash, this.glow]) {
        levels.forEach((v, i) => { if (v > 0) { levels[i] = Math.max(0, v - dt * 1.8); busy = true; } });
      }
      this._paint(pos);
      if (busy) this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }
}

class DailyGoalsCard extends HTMLElement {
  static getStubConfig(hass) {
    return { entity: findAchievedEntity(hass) || "" };
  }

  static async getConfigElement() {
    await ensureHaForm();
    return document.createElement(EDITOR_TAG);
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    this._cfg = Object.assign({}, DEFAULTS, config, { entity: config.entity || "" });
    if (this._cfg.layout !== "rings") this._cfg.layout = "roll";
    this._layout = null;
    this._lastSig = null;
    if (this._hass) this._refresh();
  }

  connectedCallback() {
    if (this._view) {
      this._view.connect();
      if (this._layout) this._view.update();
    }
  }

  disconnectedCallback() {
    if (this._view) this._view.disconnect();
  }

  set hass(hass) {
    const themes = this._hass && this._hass.themes;
    this._hass = hass;
    if (this._cfg) this._refresh();
    // The canvas does not follow the theme by itself.
    if (this._view && this._layout && themes !== hass.themes) requestAnimationFrame(() => this._view && this._view.render());
  }

  getCardSize() {
    const st = this._hass && this._cfg && this._hass.states[this._cfg.entity];
    const n = st && Array.isArray(st.attributes.goals) ? st.attributes.goals.length : 3;
    if (this._cfg && this._cfg.layout === "roll") return Math.ceil((rollHeight(n) + 300) / 50);
    return 2 + 2 * Math.ceil(n / this._columns());
  }

  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }

  _t(key, vars) {
    return t(this._hass, key, vars);
  }

  _columns() {
    return Math.min(4, Math.max(2, Number(this._cfg && this._cfg.columns) || 3));
  }

  _fmt(n, decimals) {
    const d = Math.max(0, Math.min(2, Math.round(Number(decimals) || 0)));
    return Number(n).toLocaleString(langOf(this._hass), { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  _moreInfo(entityId) {
    if (!entityId) return;
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }

  _num(id) {
    const st = id && this._hass.states[id];
    if (!st) return null;
    const n = Number(st.state);
    return st.state === "" || isNaN(n) ? null : n;
  }

  _dropView() {
    if (this._view) this._view.disconnect();
    this._view = null;
  }

  /* The skeleton of the rings depends only on the goals and their look: rebuilt when they change. */
  _build(goals, layout) {
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const cells = goals.map((g, i) => `
      <div class="goal" data-i="${i}">
        <div class="ringwrap">
          <svg viewBox="0 0 68 68"><circle class="track" cx="34" cy="34" r="${R}"/>
            <circle class="prog" cx="34" cy="34" r="${R}" stroke-dasharray="0 ${CIRC.toFixed(2)}" transform="rotate(-90 34 34)"/></svg>
          <div class="rv"><div class="rval">${DASH}</div><div class="runit">${esc(g.unit)}</div></div>
          <div class="badge" hidden><ha-icon icon="mdi:check-bold"></ha-icon></div>
        </div>
        <div class="gname"><ha-icon icon="${esc(g.icon || "mdi:target")}" style="color:${colorOf(g, i)}"></ha-icon><span>${esc(g.name)}</span></div>
        <div class="gcap">${DASH}</div>
      </div>`).join("");
    const gradient = goals.length > 1 ? goals.map((g, i) => colorOf(g, i)).join(",") : "var(--primary-color),var(--primary-color)";
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <ha-card>
        <div class="head">
          <div class="hic"><ha-icon id="icon"></ha-icon></div>
          <div class="htitle" id="title"></div>
          <div class="chip streak" id="streak" hidden><ha-icon icon="mdi:fire"></ha-icon><span></span></div>
          <div class="chip points" id="points" hidden><ha-icon icon="mdi:star-circle"></ha-icon><span></span></div>
          <div class="chip count" id="count">${DASH}</div>
        </div>
        <div class="totbar"><div class="totfill" id="totfill" style="width:0%;background:linear-gradient(90deg,${gradient})"></div></div>
        <div class="totcap" id="totcap"></div>
        <div class="empty" id="empty" hidden></div>
        <div class="grid" style="grid-template-columns:repeat(${this._columns()},minmax(0,1fr))">${cells}</div>
      </ha-card>`;
    const r = this.shadowRoot;
    r.querySelectorAll(".goal").forEach((el) => {
      el.addEventListener("click", () => this._moreInfo(this._goals[Number(el.dataset.i)].source));
    });
    r.getElementById("count").addEventListener("click", () => this._moreInfo(this._cfg.entity));
    r.getElementById("totcap").addEventListener("click", () => this._moreInfo(this._siblings.completion));
    r.getElementById("streak").addEventListener("click", () => this._moreInfo(this._siblings.streak));
    r.getElementById("points").addEventListener("click", () => this._moreInfo(this._siblings.points));
    this._layout = layout;
  }

  _refresh() {
    const c = this._cfg;
    const st = c.entity && this._hass.states[c.entity];
    if (!st) {
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      this._dropView();
      this._lastSig = null;
      this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card><div class="empty">${esc(this._t("no_entity"))}</div></ha-card>`;
      this._layout = null;
      return;
    }
    const a = st.attributes || {};
    const goals = Array.isArray(a.goals) ? a.goals : [];
    const achievedBefore = this._goals && Object.fromEntries(this._goals.map((g) => [g.id, !!g.achieved]));
    this._goals = goals;
    this._attrs = a;
    this._siblings = discoverSiblings(this._hass, c.entity);
    const s = this._siblings;
    const lang = langOf(this._hass);
    const layout = JSON.stringify([goals.map((g) => [g.id, g.name, g.icon, g.color, g.unit]), c.layout, this._columns(), lang]);
    const stats = [s.streak, s.best, s.points, s.total, s.completion].map((id) => (id && this._hass.states[id] ? this._hass.states[id].state : ""));
    const sig = [layout, JSON.stringify(goals), stats.join("|"), c.title, c.icon, c.show_rewards, c.show_stats, a.perfect_day,
      a.perfect_day_reward, a.day].join("§");
    if (sig === this._lastSig) return;
    this._lastSig = sig;
    if (c.layout === "roll") {
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      const fresh = !this._view;
      if (fresh) this._view = new RollView(this);
      if (layout !== this._layout) this._view.build(goals);
      if (fresh && this.isConnected) this._view.connect();
      this._layout = layout;
      this._view.update(achievedBefore);
      return;
    }
    this._dropView();
    if (layout !== this._layout) this._build(goals, layout);

    const r = this.shadowRoot;
    r.getElementById("title").textContent = c.title || this._t("default_title");
    r.getElementById("icon").setAttribute("icon", c.icon || DEFAULTS.icon);

    let done = 0;
    r.querySelectorAll(".goal").forEach((cell) => {
      const i = Number(cell.dataset.i);
      const g = goals[i];
      const achieved = !!g.achieved;
      if (achieved) done += 1;
      const has = g.value !== null && g.value !== undefined;
      const pct = achieved ? 1 : Math.max(0, Math.min(1, (Number(g.progress) || 0) / 100));
      const prog = cell.querySelector(".prog");
      prog.setAttribute("stroke-dasharray", `${(CIRC * pct).toFixed(2)} ${CIRC.toFixed(2)}`);
      prog.setAttribute("stroke", achieved ? "var(--success-color, #4caf50)" : colorOf(g, i));
      prog.style.opacity = pct > 0 ? "1" : "0"; // a round cap of length 0 would still draw a dot
      cell.querySelector(".rval").textContent = has ? this._fmt(g.value, g.decimals) : DASH;
      cell.querySelector(".badge").hidden = !achieved;
      cell.classList.toggle("done", achieved);
      const cap = cell.querySelector(".gcap");
      let text, cls = "gcap";
      if (achieved) {
        text = c.show_rewards && g.reward ? "🎁 " + g.reward : this._t("completed");
        cls += " done";
      } else if (!has) {
        text = g.waiting ? (g.waiting_text || this._t("waiting")) : this._t("unavailable");
        if (g.waiting) cls += " waiting";
      } else {
        const p = Math.round(Number(g.progress) || 0);
        text = this._t(g.direction === "below" ? "max" : "of", { p, t: this._fmt(g.target, g.decimals) });
      }
      cap.textContent = text;
      cap.className = cls;
      cell.title = g.reward ? this._t("reward", { r: g.reward }) : "";
    });

    const total = goals.length;
    const count = r.getElementById("count");
    count.textContent = `${done}/${total}`;
    count.classList.toggle("alldone", total > 0 && done === total);
    const completion = this._num(s.completion);
    const pct = completion === null ? 0 : Math.round(completion);
    r.getElementById("totfill").style.width = pct + "%";
    const cap = r.getElementById("totcap");
    const perfect = !!a.perfect_day;
    cap.classList.toggle("perfect", perfect);
    cap.textContent = perfect
      ? this._t("perfect") + (c.show_rewards && a.perfect_day_reward ? " 🎁 " + a.perfect_day_reward : "")
      : this._t("day", { p: pct });
    const empty = r.getElementById("empty");
    empty.hidden = total > 0;
    empty.textContent = this._t("no_goals");
    this._stats();
  }

  /* The streak and points chips, the same in both layouts. */
  _stats() {
    const c = this._cfg, s = this._siblings, r = this.shadowRoot;
    const streak = this._num(s.streak), best = this._num(s.best), points = this._num(s.points), tot = this._num(s.total);
    const sc = r.getElementById("streak"), pc = r.getElementById("points");
    sc.hidden = !(c.show_stats && streak !== null);
    pc.hidden = !(c.show_stats && points !== null);
    if (streak !== null) {
      sc.querySelector("span").textContent = this._t("streak", { n: this._fmt(streak, 0) });
      sc.title = this._t("streak_title", { b: best === null ? DASH : this._fmt(best, 0) });
    }
    if (points !== null) {
      pc.querySelector("span").textContent = this._t("points", { n: this._fmt(points, 0) });
      pc.title = this._t("points_title", { t: tot === null ? DASH : this._fmt(tot, 0) });
    }
  }
}

class DailyGoalsCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = Object.assign({}, config);
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    else this._render();
  }

  connectedCallback() {
    this._render();
  }

  _schema() {
    const flag = (name) => ({ name, selector: { boolean: {} } });
    return [
      { name: "entity", required: true, selector: { entity: { integration: INTEGRATION, domain: "sensor" } } },
      {
        name: "layout",
        selector: {
          select: { mode: "dropdown", options: ["roll", "rings"].map((value) => ({ value, label: t(this._hass, "e_layout_" + value) })) }
        }
      },
      {
        type: "grid",
        name: "",
        schema: [
          { name: "title", selector: { text: {} } },
          { name: "icon", selector: { icon: {} } },
          ...(this._config.layout === "rings" ? [{ name: "columns", selector: { number: { min: 2, max: 4, mode: "box" } } }] : [])
        ]
      },
      { type: "grid", name: "", schema: ["show_rewards", "show_stats"].map(flag) }
    ];
  }

  async _render() {
    if (!this._config || !this._hass) return;
    await ensureHaForm();
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (ev) => {
        const config = Object.assign({}, this._config, ev.detail.value);
        for (const k of Object.keys(config)) if (config[k] === "" || config[k] === undefined) delete config[k];
        this._config = config;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.data = Object.assign({}, DEFAULTS, this._config);
    this._form.schema = this._schema();
    this._form.computeLabel = (s) => t(this._hass, "e_" + s.name);
  }
}

if (!customElements.get(EDITOR_TAG)) customElements.define(EDITOR_TAG, DailyGoalsCardEditor);
if (!customElements.get(CARD_TAG)) {
  customElements.define(CARD_TAG, DailyGoalsCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: CARD_TAG,
    name: t(null, "card_name"),
    description: t(null, "card_description"),
    preview: true,
    documentationURL: "https://github.com/artech-lab/ha-daily-goals"
  });
  console.info(`%c DAILY-GOALS-CARD %c ${CARD_VERSION} `, "color:#000;background:#ffb300;font-weight:700", "color:#ffb300;background:#424242");
}
