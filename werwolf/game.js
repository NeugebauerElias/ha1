'use strict';

const crypto = require('crypto');
const { say } = require('./narration');

// ---------------------------------------------------------------------------
// Rollen
// ---------------------------------------------------------------------------

const ROLES = {
  werwolf: {
    name: 'Werwolf', plural: 'Werwölfe', icon: '🐺', team: 'wolf', unique: false,
    desc: 'Jede Nacht wählt ihr Werwölfe gemeinsam ein Opfer. Ihr gewinnt, wenn alle anderen tot sind. Tagsüber tarnt ihr euch als harmlose Dorfbewohner.',
  },
  seherin: {
    name: 'Seherin', plural: 'Seherin', icon: '🔮', team: 'village', unique: true,
    desc: 'Jede Nacht darfst du die wahre Rolle eines Mitspielers sehen. Nutze dein Wissen weise – ohne dich zu verraten.',
  },
  hexe: {
    name: 'Hexe', plural: 'Hexe', icon: '🧪', team: 'village', unique: true,
    desc: 'Du erfährst nachts das Opfer der Werwölfe. Du hast einen Heiltrank (rettet das Opfer) und einen Gifttrank (tötet einen Spieler) – jeden nur einmal im ganzen Spiel.',
  },
  amor: {
    name: 'Amor', plural: 'Amor', icon: '💘', team: 'village', unique: true,
    desc: 'In der ersten Nacht verliebst du zwei Spieler ineinander (du darfst dich selbst wählen). Stirbt einer der Verliebten, stirbt der andere vor Kummer.',
  },
  jaeger: {
    name: 'Jäger', plural: 'Jäger', icon: '🏹', team: 'village', unique: true,
    desc: 'Wenn du stirbst – egal ob nachts oder am Tag – nimmst du mit deinem letzten Schuss einen Spieler deiner Wahl mit in den Tod.',
  },
  narr: {
    name: 'Narr', plural: 'Narr', icon: '🃏', team: 'narr', unique: true,
    desc: 'Du gewinnst ganz allein, wenn das Dorf dich am Tag hängt! Benimm dich also möglichst verdächtig – aber nicht zu offensichtlich.',
  },
  dorfnutte: {
    name: 'Dorfnutte', plural: 'Dorfnutte', icon: '💋', team: 'village', unique: true,
    desc: 'Jede Nacht schläfst du bei einem anderen Spieler (oder bleibst zuhause). Greifen die Werwölfe dein Haus an, während du weg bist, überlebst du. Schläfst du aber beim Opfer der Werwölfe – oder bei einem Werwolf – stirbst du.',
  },
  beschuetzer: {
    name: 'Beschützer', plural: 'Beschützer', icon: '🛡️', team: 'village', unique: true,
    desc: 'Jede Nacht beschützt du einen Spieler (auch dich selbst) vor den Werwölfen – aber nie zweimal hintereinander denselben. Gegen Gift hilft dein Schild nicht.',
  },
  rabe: {
    name: 'Rabe', plural: 'Rabe', icon: '🐦‍⬛', team: 'village', unique: true,
    desc: 'Jede Nacht setzt du dich auf das Dach eines Verdächtigen. Am nächsten Tag startet dieser Spieler mit 2 Stimmen gegen sich in die Abstimmung.',
  },
  dorfaeltester: {
    name: 'Dorfältester', plural: 'Dorfältester', icon: '👴', team: 'village', unique: true,
    desc: 'Zäh wie altes Leder: Den ersten Angriff der Werwölfe überlebst du einfach. Erst beim zweiten Mal erwischen sie dich.',
  },
  wildeskind: {
    name: 'Wildes Kind', plural: 'Wildes Kind', icon: '🧒', team: 'village', unique: true,
    desc: 'In der ersten Nacht wählst du heimlich ein Vorbild. Solange es lebt, gehörst du zum Dorf. Stirbt dein Vorbild, wirst du zum Werwolf! (Schau ab und zu auf deine Rolle.)',
  },
  verfluchter: {
    name: 'Verfluchter', plural: 'Verfluchter', icon: '😈', team: 'village', unique: true,
    desc: 'Du bist ein Dorfbewohner mit dunklem Blut. Greifen dich die Werwölfe an, stirbst du nicht – du wirst selbst zum Werwolf! (Schau ab und zu auf deine Rolle.)',
  },
  dorfbewohner: {
    name: 'Dorfbewohner', plural: 'Dorfbewohner', icon: '🧑‍🌾', team: 'village', unique: false,
    desc: 'Du hast keine besondere Fähigkeit, aber deine Stimme zählt! Finde am Tag heraus, wer die Werwölfe sind, und hänge sie.',
  },
};

const ROLE_ORDER = ['werwolf', 'seherin', 'hexe', 'amor', 'jaeger', 'narr', 'dorfnutte', 'beschuetzer', 'rabe', 'dorfaeltester', 'wildeskind', 'verfluchter', 'dorfbewohner'];
const SPECIAL_ROLES = ROLE_ORDER.filter((r) => r !== 'dorfbewohner');
const MIN_PLAYERS = 3;
const MAX_PLAYERS = 30;

const STEP_LABEL = {
  ready: 'Alle schauen sich ihre Rolle an',
  intro: 'Die Nacht bricht herein',
  amor: 'Amor ist wach',
  lovers: 'Die Verliebten sind wach',
  seherin: 'Die Seherin ist wach',
  dorfnutte: 'Die Dorfnutte ist wach',
  werwolf: 'Die Werwölfe sind wach',
  hexe: 'Die Hexe ist wach',
  wildeskind: 'Das wilde Kind ist wach',
  beschuetzer: 'Der Beschützer ist wach',
  rabe: 'Der Rabe ist wach',
  morning: 'Das Dorf erwacht',
  discussion: 'Diskussion',
  vote: 'Abstimmung',
  jaeger: 'Der Jäger zielt',
};

function suggestRoles(n) {
  return {
    werwolf: n <= 5 ? 1 : n <= 8 ? 2 : n <= 12 ? 3 : n <= 17 ? 4 : 5,
    seherin: n >= 3 ? 1 : 0,
    hexe: n >= 5 ? 1 : 0,
    amor: n >= 6 ? 1 : 0,
    jaeger: n >= 7 ? 1 : 0,
    dorfnutte: n >= 8 ? 1 : 0,
    narr: n >= 9 ? 1 : 0,
    beschuetzer: n >= 10 ? 1 : 0,
    rabe: n >= 12 ? 1 : 0,
    wildeskind: n >= 14 ? 1 : 0,
    verfluchter: n >= 15 ? 1 : 0,
    dorfaeltester: n >= 16 ? 1 : 0,
  };
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function randInt(min, max) {
  return min + crypto.randomInt(max - min + 1);
}

/** Meiste Stimmen; bei Gleichstand alle Spitzenreiter. */
function tally(values) {
  const counts = new Map();
  for (const v of values) if (v != null) counts.set(v, (counts.get(v) || 0) + 1);
  let max = 0;
  for (const c of counts.values()) max = Math.max(max, c);
  const top = [...counts].filter(([, c]) => c === max && max > 0).map(([v]) => v);
  return { counts, max, top };
}

/** Länge der Soundeffekte in ms (der Client spielt sie vor der Ansage). */
const SFX_MS = {
  night: 3000, morning: 2600, howl: 3200, witch: 2800, bed: 2600, seer: 2400, amor: 2400,
  heart: 2000, shield: 1800, raven: 2200, child: 2000, bell: 2400, shot: 1200, gallows: 2200,
  win: 2600, wolfwin: 3200,
};

function newId() {
  return crypto.randomBytes(6).toString('hex');
}

// ---------------------------------------------------------------------------
// Spiel
// ---------------------------------------------------------------------------

class Game {
  /**
   * @param {string} code Raumcode
   * @param {object} opts
   * @param {(player, event, payload) => void} opts.send  sendet an einen Spieler
   * @param {number} opts.speed  Faktor für alle Wartezeiten (Tests: 0)
   */
  constructor(code, opts = {}) {
    this.code = code;
    this.send = opts.send || (() => {});
    this.speed = opts.speed ?? 1;
    this.players = [];
    this.hostId = null;
    this.settings = {
      roles: suggestRoles(0),
      autoRoles: true,
      revealRoles: true,
      deadSeeAll: true,
      harlotDiesAtWolf: true,
      // open = wer wen gewählt hat · count = nur Stimmenzahl · anonymous = nur das Ergebnis
      voteMode: 'open',
    };
    this.narrationSeq = 0;
    this.stepSeq = 0;
    this.timers = new Set();
    this.runId = 0;
    this.lastActivity = Date.now();
    this.resetState();
  }

  resetState() {
    this.runId++;
    this.clearTimers();
    this.phase = 'lobby';
    this.step = null;
    this.nightNum = 0;
    this.dayNum = 0;
    this.narration = null;
    this.log = [];
    this.current = null;
    this.ns = null;
    this.potions = { heal: true, poison: true };
    this.winner = null;
    this.lovers = null;
    this.voteHistory = [];
    this.ravenMark = null;
    this.news = null;
  }

  // ----- Hilfsfunktionen ---------------------------------------------------

  player(id) {
    return this.players.find((p) => p.id === id) || null;
  }

  byToken(token) {
    return this.players.find((p) => p.token === token) || null;
  }

  alive() {
    return this.players.filter((p) => p.alive);
  }

  aliveWithRole(role) {
    return this.players.filter((p) => p.alive && p.role === role);
  }

  roleInGame(role) {
    // Zählt die Rollen vom Spielstart – auch wenn jemand inzwischen verwandelt wurde
    return this.roleSetup ? !!this.roleSetup[role] : this.players.some((p) => p.role === role);
  }

  roleName(p) {
    const r = ROLES[p.role].name;
    return p.origRole ? `${r} (früher ${ROLES[p.origRole].name})` : r;
  }

  /** Verwandelt einen Spieler heimlich in einen Werwolf. */
  convertToWolf(p, notice) {
    if (!p || !p.alive || p.role === 'werwolf') return;
    p.origRole = p.role;
    p.role = 'werwolf';
    p.notices.push(notice);
  }

  teamOf(p) {
    return ROLES[p.role] ? ROLES[p.role].team : 'village';
  }

  touch() {
    this.lastActivity = Date.now();
  }

  sleep(ms) {
    const run = this.runId;
    return new Promise((resolve) => {
      const t = setTimeout(() => {
        this.timers.delete(t);
        if (run === this.runId) resolve();
      }, ms * this.speed);
      this.timers.add(t);
    });
  }

  setTimer(fn, ms) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      fn();
    }, ms * this.speed);
    this.timers.add(t);
    return t;
  }

  clearTimer(t) {
    if (t) {
      clearTimeout(t);
      this.timers.delete(t);
    }
  }

  clearTimers() {
    for (const t of this.timers) clearTimeout(t);
    this.timers.clear();
  }

  broadcast() {
    if (this._bcPending) return;
    this._bcPending = true;
    setImmediate(() => {
      this._bcPending = false;
      for (const p of this.players) if (p.socketId) this.send(p, 'state', this.viewFor(p));
    });
  }

  addLog(text, kind = 'info') {
    this.log.push({ text, kind, day: this.dayNum, night: this.nightNum });
  }

  addNews(item) {
    if (this.news) this.news.items.push(item);
  }

  async narrate(text, pause = 1500, sfx = null) {
    this.narration = { id: ++this.narrationSeq, text, sfx };
    for (const p of this.players) if (p.socketId) this.send(p, 'narrate', this.narration);
    this.broadcast();
    // Grobe Schätzung, wie lange die (langsame) Sprachausgabe braucht:
    // ~10,5 Zeichen/s plus eine kleine Kunstpause nach jedem Satz
    const sentences = (text.match(/[.!?…]+/g) || []).length;
    await this.sleep((sfx ? SFX_MS[sfx] || 0 : 0) + text.length * 95 + sentences * 550 + pause);
  }

  /**
   * Wartet, bis ein Schritt abgeschlossen ist. Die Spieler in `actors`
   * bekommen eine Aufgabe angezeigt; Aktionen landen in `onAction`.
   */
  waitFor(step, actors, { data = {}, onAction, onSkip } = {}) {
    return new Promise((resolve) => {
      const cur = {
        step,
        key: `${step}-${this.nightNum}-${this.dayNum}-${++this.stepSeq}`,
        actors,
        data,
        done: new Set(),
        timer: null,
        onAction,
        onSkip: onSkip || ((c) => c.finish()),
        finish: (result) => {
          if (this.current !== cur) return;
          this.clearTimer(cur.timer);
          this.current = null;
          this.broadcast();
          resolve(result);
        },
      };
      this.current = cur;
      this.step = step;
      this.broadcast();
    });
  }

  /** Simuliert einen Schritt, dessen Rolle tot ist – damit niemand es am Timing merkt. */
  async fakeStep(step) {
    this.step = step;
    this.broadcast();
    await this.sleep(randInt(6000, 12000));
  }

  // ----- Lobby -------------------------------------------------------------

  addPlayer(name) {
    const p = {
      id: newId(),
      token: crypto.randomBytes(16).toString('hex'),
      name,
      socketId: null,
      connected: false,
      role: null,
      alive: true,
      lover: null,
      known: {},
    };
    this.players.push(p);
    if (!this.hostId) this.hostId = p.id;
    this.updateAutoRoles();
    this.touch();
    this.broadcast();
    return p;
  }

  removePlayer(id) {
    this.players = this.players.filter((p) => p.id !== id);
    if (this.hostId === id) this.pickNewHost();
    this.updateAutoRoles();
    this.broadcast();
  }

  pickNewHost() {
    const next = this.players.find((p) => p.connected) || this.players[0];
    this.hostId = next ? next.id : null;
  }

  setConnected(p, connected) {
    p.connected = connected;
    this.touch();
    if (!connected && p.id === this.hostId) {
      // Host weg? Nach kurzer Zeit übernimmt jemand anderes.
      setTimeout(() => {
        const host = this.player(this.hostId);
        if (host && !host.connected && this.players.some((x) => x.connected)) {
          this.hostId = this.players.find((x) => x.connected).id;
          this.broadcast();
        }
      }, 20000);
    }
    this.broadcast();
  }

  updateAutoRoles() {
    if (this.phase === 'lobby' && this.settings.autoRoles) {
      this.settings.roles = suggestRoles(this.players.length);
    }
  }

  nameTaken(name) {
    const n = name.toLowerCase();
    return this.players.some((p) => p.name.toLowerCase() === n);
  }

  validateStart() {
    const n = this.players.length;
    if (n < MIN_PLAYERS) return `Mindestens ${MIN_PLAYERS} Spieler nötig.`;
    const r = this.settings.roles;
    if (!r.werwolf || r.werwolf < 1) return 'Es braucht mindestens einen Werwolf.';
    const special = SPECIAL_ROLES.reduce((s, k) => s + (r[k] || 0), 0);
    if (special > n) return `Zu viele Rollen (${special}) für ${n} Spieler.`;
    if (r.werwolf >= n - r.werwolf) return 'Zu viele Werwölfe – sie müssen in der Unterzahl sein.';
    return null;
  }

  // ----- Host-Befehle ------------------------------------------------------

  hostCommand(player, cmd, args = {}) {
    if (player.id !== this.hostId) return { error: 'Nur der Host darf das.' };
    this.touch();
    switch (cmd) {
      case 'settings': {
        if (this.phase !== 'lobby') return { error: 'Spiel läuft bereits.' };
        const s = this.settings;
        if (args.roles) {
          for (const k of SPECIAL_ROLES) {
            if (args.roles[k] == null) continue;
            const max = ROLES[k].unique ? 1 : Math.max(1, this.players.length - 1);
            s.roles[k] = Math.max(0, Math.min(max, Math.floor(Number(args.roles[k]) || 0)));
          }
          s.autoRoles = false;
        }
        for (const k of ['revealRoles', 'deadSeeAll', 'harlotDiesAtWolf']) {
          if (typeof args[k] === 'boolean') s[k] = args[k];
        }
        if (['open', 'count', 'anonymous'].includes(args.voteMode)) s.voteMode = args.voteMode;
        if (args.autoRoles === true) {
          s.autoRoles = true;
          this.updateAutoRoles();
        }
        this.broadcast();
        return { ok: true };
      }
      case 'kick': {
        if (this.phase !== 'lobby') return { error: 'Nur in der Lobby möglich.' };
        const p = this.player(args.id);
        if (!p || p.id === player.id) return { error: 'Ungültig.' };
        if (p.socketId) this.send(p, 'kicked', {});
        this.removePlayer(p.id);
        return { ok: true };
      }
      case 'makeHost': {
        const p = this.player(args.id);
        if (!p) return { error: 'Ungültig.' };
        this.hostId = p.id;
        this.broadcast();
        return { ok: true };
      }
      case 'start': {
        if (this.phase !== 'lobby') return { error: 'Spiel läuft bereits.' };
        const err = this.validateStart();
        if (err) return { error: err };
        this.start();
        return { ok: true };
      }
      case 'skip': {
        if (!this.current) return { error: 'Gerade gibt es nichts zu überspringen.' };
        this.current.onSkip(this.current);
        return { ok: true };
      }
      case 'startVote': {
        if (this.current && this.current.step === 'discussion') this.current.finish();
        return { ok: true };
      }
      case 'endVote': {
        if (this.current && this.current.step === 'vote') this.current.onSkip(this.current);
        return { ok: true };
      }
      case 'lobby': {
        this.resetState();
        for (const p of this.players) {
          p.role = null;
          p.alive = true;
          p.lover = null;
          p.known = {};
        }
        this.updateAutoRoles();
        this.broadcast();
        return { ok: true };
      }
      default:
        return { error: 'Unbekannter Befehl.' };
    }
  }

  // ----- Spielablauf -------------------------------------------------------

  start() {
    this.resetState();
    const r = this.settings.roles;
    const deck = [];
    for (const k of SPECIAL_ROLES) for (let i = 0; i < (r[k] || 0); i++) deck.push(k);
    while (deck.length < this.players.length) deck.push('dorfbewohner');
    shuffle(deck);
    this.players.forEach((p, i) => {
      p.role = deck[i];
      p.alive = true;
      p.lover = null;
      p.known = {};
      p.origRole = null; // z.B. 'verfluchter', wenn er zum Werwolf wurde
      p.lives = p.role === 'dorfaeltester' ? 1 : 0; // Extraleben gegen Wölfe
      p.model = null; // Vorbild des wilden Kindes
      p.notices = []; // geheime Nachrichten nur für diesen Spieler
      p.lastProtected = null;
    });
    this.roleSetup = {};
    for (const p of this.players) this.roleSetup[p.role] = (this.roleSetup[p.role] || 0) + 1;
    this.phase = 'reveal';
    this.run().catch((e) => console.error('[werwolf] Spielfehler', e));
  }

  async run() {
    const run = this.runId;
    await this.waitFor('ready', this.players.map((p) => p.id), {
      onAction: (p, a, cur) => {
        if (!a.ready) return;
        cur.done.add(p.id);
        if (cur.done.size >= cur.actors.length) cur.finish();
        else this.broadcast();
      },
    });
    while (run === this.runId && !this.winner) {
      await this.night();
      if (run !== this.runId || this.winner) return;
      await this.day();
    }
  }

  async night() {
    this.nightNum++;
    this.phase = 'night';
    this.step = 'intro';
    this.news = null;
    this.ns = { harlotAt: null, wolfTarget: null, healed: false, poisoned: null, protected: null, raven: null };
    await this.narrate(this.nightNum === 1 ? say('nightFirst') : say('night', this.nightNum), 2500, 'night');

    if (this.nightNum === 1 && this.roleInGame('amor')) {
      await this.stepAmor();
      await this.stepLovers();
    }
    if (this.nightNum === 1 && this.roleInGame('wildeskind')) await this.stepWildChild();
    if (this.roleInGame('seherin')) await this.stepSeer();
    if (this.roleInGame('beschuetzer')) await this.stepProtector();
    if (this.roleInGame('dorfnutte')) await this.stepHarlot();
    if (this.roleInGame('rabe')) await this.stepRaven();
    await this.stepWolves();
    if (this.roleInGame('hexe')) await this.stepWitch();
  }

  /** Einfacher Nachtschritt: eine Rolle wählt einen Spieler. */
  async simpleStep(role, { wake, sleep, sfx, choices, onPick, onSkip }) {
    await this.narrate(say(wake), 1500, sfx);
    const actor = this.aliveWithRole(role)[0];
    const list = actor ? choices(actor) : [];
    if (!actor || !list.length) {
      await this.fakeStep(role);
    } else {
      await this.waitFor(role, [actor.id], {
        data: { choices: list },
        onAction: (p, a, cur) => {
          if (!list.includes(a.target)) return;
          onPick(p, this.player(a.target));
          cur.finish();
        },
        onSkip: (cur) => {
          if (onSkip) onSkip(actor);
          cur.finish();
        },
      });
    }
    await this.narrate(say(sleep));
  }

  async stepWildChild() {
    await this.simpleStep('wildeskind', {
      wake: 'childWake', sleep: 'childSleep', sfx: 'child',
      choices: (me) => this.alive().filter((x) => x.id !== me.id).map((x) => x.id),
      onPick: (me, t) => { me.model = t.id; },
    });
  }

  async stepProtector() {
    await this.simpleStep('beschuetzer', {
      wake: 'protectorWake', sleep: 'protectorSleep', sfx: 'shield',
      choices: (me) => this.alive().filter((x) => x.id !== me.lastProtected).map((x) => x.id),
      onPick: (me, t) => { this.ns.protected = t.id; me.lastProtected = t.id; },
      onSkip: (me) => { me.lastProtected = null; },
    });
  }

  async stepRaven() {
    await this.simpleStep('rabe', {
      wake: 'ravenWake', sleep: 'ravenSleep', sfx: 'raven',
      choices: (me) => this.alive().filter((x) => x.id !== me.id).map((x) => x.id),
      onPick: (me, t) => { this.ns.raven = t.id; },
    });
  }

  async stepAmor() {
    await this.narrate(say('amorWake'), 1500, 'amor');
    const amor = this.aliveWithRole('amor')[0];
    if (!amor || this.alive().length < 2) {
      await this.fakeStep('amor');
    } else {
      await this.waitFor('amor', [amor.id], {
        onAction: (p, a, cur) => {
          const t = Array.isArray(a.targets) ? [...new Set(a.targets)] : [];
          if (t.length !== 2) return;
          const [x, y] = t.map((id) => this.player(id));
          if (!x || !y || !x.alive || !y.alive) return;
          x.lover = y.id;
          y.lover = x.id;
          this.lovers = [x.id, y.id];
          cur.finish();
        },
      });
    }
    await this.narrate(say('amorSleep'));
  }

  async stepLovers() {
    await this.narrate(say('loversWake'), 1500, 'heart');
    const lovers = (this.lovers || []).map((id) => this.player(id)).filter((p) => p && p.alive);
    if (lovers.length !== 2) {
      await this.fakeStep('lovers');
    } else {
      await this.waitFor('lovers', lovers.map((p) => p.id), {
        onAction: (p, a, cur) => {
          if (!a.confirm) return;
          cur.done.add(p.id);
          if (cur.done.size >= cur.actors.length) cur.finish();
          else this.broadcast();
        },
      });
    }
    await this.narrate(say('loversSleep'));
  }

  async stepSeer() {
    await this.narrate(say('seerWake'), 1500, 'seer');
    const seer = this.aliveWithRole('seherin')[0];
    if (!seer) {
      await this.fakeStep('seherin');
    } else {
      await this.waitFor('seherin', [seer.id], {
        data: { result: null },
        onAction: (p, a, cur) => {
          if (cur.data.result) {
            if (a.confirm) cur.finish();
            return;
          }
          const t = this.player(a.target);
          if (!t || !t.alive || t.id === p.id) return;
          cur.data.result = { id: t.id, name: t.name, role: t.role };
          p.known[t.id] = t.role;
          this.broadcast();
        },
      });
    }
    await this.narrate(say('seerSleep'));
  }

  async stepHarlot() {
    await this.narrate(say('harlotWake'), 1500, 'bed');
    const harlot = this.aliveWithRole('dorfnutte')[0];
    if (!harlot) {
      await this.fakeStep('dorfnutte');
    } else {
      await this.waitFor('dorfnutte', [harlot.id], {
        onAction: (p, a, cur) => {
          const t = this.player(a.target);
          if (!t || !t.alive) return;
          this.ns.harlotAt = t.id;
          cur.finish();
        },
        onSkip: (cur) => {
          this.ns.harlotAt = harlot.id;
          cur.finish();
        },
      });
    }
    await this.narrate(say('harlotSleep'));
  }

  async stepWolves() {
    await this.narrate(say('wolvesWake'), 1500, 'howl');
    const wolves = this.aliveWithRole('werwolf');
    const targets = this.alive().filter((p) => p.role !== 'werwolf').map((p) => p.id);
    if (!wolves.length || !targets.length) {
      await this.fakeStep('werwolf');
    } else {
      const pick = (votes) => {
        const { top } = tally(Object.values(votes));
        return top.length ? top[crypto.randomInt(top.length)] : null;
      };
      const target = await this.waitFor('werwolf', wolves.map((p) => p.id), {
        data: { votes: {}, deadline: null },
        onAction: (p, a, cur) => {
          if (!targets.includes(a.target)) return;
          cur.data.votes[p.id] = a.target;
          const votes = cur.actors.map((id) => cur.data.votes[id]);
          this.clearTimer(cur.timer);
          cur.timer = null;
          cur.data.deadline = null;
          if (votes.some((v) => v == null)) {
            // noch nicht alle haben gewählt
          } else if (votes.every((v) => v === votes[0])) {
            cur.data.agreed = true;
            cur.timer = this.setTimer(() => cur.finish(votes[0]), 2000);
          } else {
            // Uneinig: nach 30 s entscheidet die Mehrheit (bei Gleichstand der Zufall)
            cur.data.agreed = false;
            cur.data.deadline = Date.now() + 30000 * this.speed;
            cur.timer = this.setTimer(() => cur.finish(pick(cur.data.votes)), 30000);
          }
          this.broadcast();
        },
        onSkip: (cur) => cur.finish(pick(cur.data.votes)),
      });
      this.ns.wolfTarget = target || null;
    }
    await this.narrate(say('wolvesSleep'));
  }

  async stepWitch() {
    await this.narrate(say('witchWake'), 1500, 'witch');
    const witch = this.aliveWithRole('hexe')[0];
    if (!witch) {
      await this.fakeStep('hexe');
    } else {
      // Greifen die Wölfe die Dorfnutte an, während sie woanders schläft, läuft der
      // Angriff ins Leere – die Hexe sieht dann kein Opfer und verschwendet keinen Trank.
      const out = this.wolfOutcome();
      const victim = out.shown ? this.player(out.shown) : null;
      await this.waitFor('hexe', [witch.id], {
        data: { victim: victim ? { id: victim.id, name: victim.name } : null },
        onAction: (p, a, cur) => {
          if (a.heal && this.potions.heal && victim) {
            this.potions.heal = false;
            this.ns.healed = true;
          }
          const t = a.poison ? this.player(a.poison) : null;
          if (t && t.alive && this.potions.poison) {
            this.potions.poison = false;
            this.ns.poisoned = t.id;
          }
          cur.finish();
        },
      });
    }
    await this.narrate(say('witchSleep'));
  }

  /**
   * Was bewirkt der Angriff der Wölfe? Die Hexe sieht nur ein Opfer, wenn der
   * Angriff wirklich jemanden töten würde – sonst würde sie Tränke verschwenden.
   */
  wolfOutcome() {
    const ns = this.ns;
    const none = { kills: [], shown: null, elder: null, convert: null };
    const t = ns.wolfTarget ? this.player(ns.wolfTarget) : null;
    if (!t || !t.alive) return none;
    const harlot = this.aliveWithRole('dorfnutte')[0] || null;
    const away = !!(harlot && ns.harlotAt && ns.harlotAt !== harlot.id);
    if (harlot && t.id === harlot.id && away) return none; // nicht zuhause
    if (ns.protected === t.id) return none; // Beschützer
    if (t.role === 'dorfaeltester' && t.lives > 0) return { ...none, elder: t.id };
    if (t.role === 'verfluchter') return { ...none, convert: t.id };
    const kills = [t.id];
    if (harlot && away && ns.harlotAt === t.id) kills.push(harlot.id); // Dorfnutte war zu Besuch
    return { ...none, kills, shown: t.id };
  }

  /** Wer stirbt in dieser Nacht? (verwandelt Verfluchte, verbraucht Extraleben) */
  resolveNight() {
    const ns = this.ns;
    const deaths = [];
    const harlot = this.aliveWithRole('dorfnutte')[0] || null;
    const away = harlot && ns.harlotAt && ns.harlotAt !== harlot.id;
    const out = this.wolfOutcome();
    if (!ns.healed) deaths.push(...out.kills);
    if (out.elder) this.player(out.elder).lives--;
    if (out.convert) {
      this.convertToWolf(this.player(out.convert),
        'Die Werwölfe haben dich in der Nacht angegriffen – doch statt zu sterben, hat dich der Fluch verwandelt. Du bist jetzt ein Werwolf! Ab der nächsten Nacht jagst du mit dem Rudel.');
    }
    if (harlot && away && this.settings.harlotDiesAtWolf) {
      const host = this.player(ns.harlotAt);
      if (host && host.role === 'werwolf') deaths.push(harlot.id);
    }
    if (ns.poisoned) deaths.push(ns.poisoned);
    return [...new Set(deaths)];
  }

  async day() {
    this.dayNum = this.nightNum;
    this.phase = 'day';
    this.step = 'morning';
    const deaths = this.resolveNight();
    // Neuigkeiten, die den ganzen Tag auf jedem Handy stehen bleiben
    this.news = { day: this.dayNum, items: [], quiet: !deaths.length };
    await this.narrate(say('morning'), 1500, 'morning');
    if (!deaths.length) {
      this.addLog(`Nacht ${this.nightNum}: Niemand ist gestorben.`);
      await this.narrate(say('noDeath'));
    } else {
      await this.killPlayers(deaths, 'night');
    }
    if (await this.checkWin()) return;

    const raven = this.ns.raven ? this.player(this.ns.raven) : null;
    this.ravenMark = raven && raven.alive ? raven.id : null;
    if (this.ravenMark) {
      this.addNews({ text: `🐦‍⬛ Der Rabe sitzt auf dem Dach von ${raven.name}: 2 Stimmen gegen ${raven.name} in der Abstimmung.` });
      await this.narrate(say('ravenMark', raven.name), 1500, 'raven');
    }

    this.step = 'discussion';
    await this.narrate(say('discussion'), 500);
    // Die Abstimmung startet, sobald mehr als die Hälfte der Lebenden bereit ist
    await this.waitFor('discussion', this.alive().map((p) => p.id), {
      onAction: (p, a, cur) => {
        if (a.ready) cur.done.add(p.id);
        else cur.done.delete(p.id);
        if (cur.done.size > cur.actors.length / 2) cur.finish();
        else this.broadcast();
      },
    });
    await this.voteRound(null, 1);
    if (this.winner) return;
    await this.checkWin();
  }

  ravenBonus(round) {
    const id = this.ravenMark;
    return round === 1 && id && this.player(id) && this.player(id).alive ? id : null;
  }

  async voteRound(candidates, round) {
    const voters = this.alive().map((p) => p.id);
    const allowed = candidates || voters;
    if (round === 1) {
      await this.narrate(say('voteStart'), 300);
    } else {
      const names = allowed.map((id) => this.player(id).name).join(' und ');
      await this.narrate(say('runoff', names), 300);
    }
    const votes = await this.waitFor('vote', voters, {
      data: { votes: {}, candidates: allowed, round },
      onAction: (p, a, cur) => {
        const target = a.target === null ? 'none' : a.target;
        if (target !== 'none' && !cur.data.candidates.includes(target)) return;
        if (target === p.id && round === 1) return; // in der ersten Runde nicht für sich selbst
        cur.data.votes[p.id] = target;
        this.clearTimer(cur.timer);
        cur.timer = null;
        cur.data.closing = null;
        if (cur.actors.every((id) => cur.data.votes[id] != null)) {
          // Alle haben abgestimmt – kurze Bedenkzeit, Stimmen können noch geändert werden
          cur.data.closing = Date.now() + 4000 * this.speed;
          cur.timer = this.setTimer(() => cur.finish(cur.data.votes), 4000);
        }
        this.broadcast();
      },
      onSkip: (cur) => cur.finish(cur.data.votes),
    });

    // Der Rabe: 2 Zusatzstimmen gegen den markierten Spieler (nur in der ersten Runde)
    const bonus = this.ravenBonus(round);
    const counted = Object.values(votes).filter((v) => v !== 'none');
    if (bonus) counted.push(bonus, bonus);
    const { top, max } = tally(counted);
    const record = {
      day: this.dayNum,
      round,
      votes: voters.map((v) => ({ voter: v, target: votes[v] || null })),
      bonus,
      result: !top.length ? { kind: 'none' } : top.length > 1 ? { kind: round === 1 ? 'runoff' : 'tie' } : { kind: 'lynch', id: top[0], count: max },
    };
    this.voteHistory.push(record);
    if (!top.length) {
      this.addLog(`Tag ${this.dayNum}: Niemand wurde gehängt.`);
      this.addNews({ text: 'Das Dorf hat heute niemanden gehängt.' });
      await this.narrate(say('noLynch'));
      return;
    }
    if (top.length > 1) {
      if (round === 1) return this.voteRound(top, 2);
      this.addLog(`Tag ${this.dayNum}: Erneuter Gleichstand – niemand wurde gehängt.`);
      this.addNews({ text: 'Erneuter Gleichstand – heute wurde niemand gehängt.' });
      await this.narrate(say('tieAgain'));
      return;
    }
    const victim = this.player(top[0]);
    await this.narrate(say('lynch', victim.name, max), 1500, 'gallows');
    if (victim.role === 'narr') {
      victim.alive = false;
      this.addNews({ id: victim.id, name: victim.name, how: 'wurde gehängt' });
      this.addLog(`Tag ${this.dayNum}: ${victim.name} wurde gehängt – und war der Narr!`, 'death');
      await this.endGame({
        team: 'narr',
        title: 'Der Narr gewinnt!',
        text: say('winNarr', victim.name),
        winners: [victim.id],
      });
      return;
    }
    await this.killPlayers([victim.id], 'lynch');
  }

  /** Tötet Spieler, inkl. Liebeskummer und Jäger-Schuss, und verkündet es. */
  async killPlayers(ids, cause) {
    const died = [];
    const queue = ids.map((id) => ({ id, grief: null }));
    while (queue.length) {
      const { id, grief } = queue.shift();
      const p = this.player(id);
      if (!p || !p.alive) continue;
      p.alive = false;
      died.push({ p, grief });
      if (p.lover) {
        const l = this.player(p.lover);
        if (l && l.alive && !queue.some((q) => q.id === l.id)) queue.push({ id: l.id, grief: p });
      }
    }

    const reveal = (p) => (this.settings.revealRoles ? ` ${say('reveal', p.name, this.roleName(p))}` : '');

    // Stirbt das Vorbild des wilden Kindes, wird das Kind zum Werwolf
    for (const d of died) {
      for (const kid of this.players.filter((k) => k.alive && k.role === 'wildeskind' && k.model === d.p.id)) {
        this.convertToWolf(kid, `Dein Vorbild ${d.p.name} ist gestorben. Die Wildnis in dir erwacht – du bist jetzt ein Werwolf! Ab der nächsten Nacht jagst du mit dem Rudel.`);
      }
    }
    if (cause === 'night') {
      const direct = died.filter((d) => !d.grief).length;
      await this.narrate(say('victims', direct), 800, 'bell');
    }
    for (const d of died) {
      let text;
      if (d.grief) text = `${say('grief', d.p.name, d.grief.name)}${reveal(d.p)}`;
      else if (cause === 'night') text = `${say('nightDeath', d.p.name)}${reveal(d.p)}`;
      else if (cause === 'hunter') text = `${say('shot', d.p.name)}${reveal(d.p)}`;
      else text = reveal(d.p).trim() || `${d.p.name} ist tot.`;
      const when = cause === 'night' ? `Nacht ${this.nightNum}` : `Tag ${this.dayNum}`;
      const how = d.grief ? 'starb vor Kummer' : cause === 'night' ? 'starb in der Nacht' : cause === 'hunter' ? 'wurde vom Jäger erschossen' : 'wurde gehängt';
      this.addLog(`${when}: ${d.p.name} ${how}.`, 'death');
      this.addNews({ id: d.p.id, name: d.p.name, how });
      await this.narrate(text);
    }

    for (const d of died) {
      if (d.p.role === 'jaeger') await this.stepHunter(d.p);
    }
  }

  async stepHunter(hunter) {
    const targets = this.alive().map((p) => p.id);
    if (!targets.length) return;
    const prev = this.step;
    await this.narrate(say('hunterWake', hunter.name));
    const target = await this.waitFor('jaeger', [hunter.id], {
      onAction: (p, a, cur) => {
        if (a.target === null) return cur.finish(null);
        if (targets.includes(a.target)) cur.finish(a.target);
      },
      onSkip: (cur) => cur.finish(null),
    });
    if (!target) {
      await this.narrate(say('hunterMiss'));
    } else {
      await this.narrate(say('hunterShot'), 800, 'shot');
      await this.killPlayers([target], 'hunter');
    }
    this.step = prev;
  }

  computeWinner() {
    const alive = this.alive();
    if (!alive.length) {
      return { team: 'none', title: 'Niemand gewinnt', text: say('winNone'), winners: [] };
    }
    const wolves = alive.filter((p) => p.role === 'werwolf');
    const lovers = (this.lovers || []).map((id) => this.player(id));
    if (
      lovers.length === 2 && alive.length === 2 && lovers.every((l) => l.alive)
      && (this.teamOf(lovers[0]) === 'wolf') !== (this.teamOf(lovers[1]) === 'wolf')
    ) {
      return {
        team: 'lovers', title: 'Das Liebespaar gewinnt!',
        text: say('winLovers', lovers[0].name, lovers[1].name),
        winners: lovers.map((l) => l.id),
      };
    }
    if (!wolves.length) {
      return {
        team: 'village', title: 'Das Dorf gewinnt!',
        text: say('winVillage'),
        winners: this.players.filter((p) => this.teamOf(p) === 'village').map((p) => p.id),
      };
    }
    if (wolves.length === alive.length) {
      return {
        team: 'wolf', title: 'Die Werwölfe gewinnen!',
        text: say('winWolves'),
        winners: this.players.filter((p) => p.role === 'werwolf').map((p) => p.id),
      };
    }
    return null;
  }

  async checkWin() {
    const w = this.computeWinner();
    if (!w) return false;
    await this.endGame(w);
    return true;
  }

  async endGame(winner) {
    this.winner = winner;
    this.phase = 'end';
    this.step = null;
    this.current = null;
    this.addLog(winner.title, 'win');
    await this.narrate(winner.text, 0, winner.team === 'wolf' ? 'wolfwin' : 'win');
  }

  handleAction(player, action) {
    const cur = this.current;
    if (!cur || !action || action.step !== cur.step) return;
    if (!cur.actors.includes(player.id)) return;
    this.touch();
    if (cur.onAction) cur.onAction(player, action, cur);
  }

  // ----- Sicht eines Spielers ----------------------------------------------

  canSeeRole(viewer, target) {
    if (this.phase === 'lobby') return false;
    if (this.phase === 'end') return true;
    if (viewer.id === target.id) return true;
    if (!target.alive && this.settings.revealRoles) return true;
    if (!viewer.alive && this.settings.deadSeeAll) return true;
    if (viewer.role === 'werwolf' && target.role === 'werwolf') return true;
    return false;
  }

  canSeeLover(viewer, target) {
    if (!target.lover) return false;
    if (this.phase === 'end') return true;
    if (viewer.id === target.id || viewer.lover === target.id) return true;
    if (viewer.role === 'amor') return true;
    if (!viewer.alive && this.settings.deadSeeAll) return true;
    return false;
  }

  promptFor(p) {
    const c = this.current;
    if (!c || !c.actors.includes(p.id)) return null;
    const others = (pred = () => true) => this.alive().filter((x) => pred(x)).map((x) => x.id);
    const base = { step: c.step, key: c.key, acted: c.done.has(p.id) };
    switch (c.step) {
      case 'ready':
        return { ...base, kind: 'ready' };
      case 'amor':
        return {
          ...base, kind: 'select', title: '💘 Wähle die Verliebten',
          text: 'Wähle zwei Spieler, die sich ineinander verlieben. Du darfst dich auch selbst wählen.',
          choices: others(), min: 2, max: 2, confirmLabel: 'Verlieben lassen',
        };
      case 'lovers': {
        const partner = this.player(p.lover);
        return {
          ...base, kind: 'info', title: '💞 Du bist verliebt!',
          text: `Amor hat dich und ${partner ? partner.name : '?'} ineinander verliebt. Stirbt einer von euch, stirbt der andere vor Kummer. Sind am Ende nur noch ihr beide übrig, gewinnt ihr gemeinsam.`,
          confirmLabel: 'Verstanden',
        };
      }
      case 'seherin': {
        const r = c.data.result;
        if (r) {
          return {
            ...base, kind: 'info', title: '🔮 Deine Vision',
            text: `${r.name} ist ${ROLES[r.role].name} ${ROLES[r.role].icon}`,
            confirmLabel: 'Wieder einschlafen',
          };
        }
        return {
          ...base, kind: 'select', title: '🔮 Wen willst du durchschauen?',
          text: 'Wähle einen Spieler – du siehst seine wahre Rolle.',
          choices: others((x) => x.id !== p.id), min: 1, max: 1, confirmLabel: 'Rolle ansehen',
        };
      }
      case 'dorfnutte':
        return {
          ...base, kind: 'select', title: '💋 Wo schläfst du heute Nacht?',
          text: 'Wähle, bei wem du übernachtest. Wählst du dich selbst, bleibst du zuhause.',
          choices: others(), min: 1, max: 1, confirmLabel: 'Hier schlafe ich',
        };
      case 'werwolf': {
        const votes = Object.entries(c.data.votes).map(([v, t]) => ({
          voter: this.player(v).name, target: t, you: v === p.id,
        }));
        return {
          ...base, kind: 'live', title: '🐺 Wen fresst ihr heute?',
          text: 'Alle Werwölfe müssen sich auf ein Opfer einigen. Ihr seht die Wahl der anderen Wölfe.',
          choices: others((x) => x.role !== 'werwolf'),
          selected: c.data.votes[p.id] || null,
          votes, agreed: !!c.data.agreed, deadline: c.data.deadline,
          packSize: c.actors.length,
        };
      }
      case 'hexe':
        return {
          ...base, kind: 'witch', title: '🧪 Deine Tränke',
          victim: c.data.victim,
          canHeal: this.potions.heal && !!c.data.victim,
          hasHeal: this.potions.heal,
          canPoison: this.potions.poison,
          choices: others((x) => x.id !== p.id),
        };
      case 'wildeskind':
        return {
          ...base, kind: 'select', title: '🧒 Wähle dein Vorbild',
          text: 'Solange dein Vorbild lebt, gehörst du zum Dorf. Stirbt es, wirst du zum Werwolf.',
          choices: c.data.choices, min: 1, max: 1, confirmLabel: 'Das ist mein Vorbild',
        };
      case 'beschuetzer':
        return {
          ...base, kind: 'select', title: '🛡️ Wen beschützt du heute?',
          text: p.lastProtected && this.player(p.lastProtected)
            ? `Diese Person überlebt einen Angriff der Werwölfe. ${this.player(p.lastProtected).name} hast du letzte Nacht beschützt – heute nicht nochmal.`
            : 'Diese Person überlebt heute Nacht einen Angriff der Werwölfe. Du darfst auch dich selbst wählen.',
          choices: c.data.choices, min: 1, max: 1, confirmLabel: 'Beschützen',
        };
      case 'rabe':
        return {
          ...base, kind: 'select', title: '🐦‍⬛ Auf wessen Dach landest du?',
          text: 'Dieser Spieler startet morgen mit 2 Stimmen gegen sich in die Abstimmung. Das ganze Dorf erfährt davon.',
          choices: c.data.choices, min: 1, max: 1, confirmLabel: 'Hier lande ich',
        };
      case 'jaeger':
        return {
          ...base, kind: 'select', title: '🏹 Dein letzter Schuss',
          text: 'Du stirbst – aber nicht allein! Wen nimmst du mit in den Tod?',
          choices: others(), min: 1, max: 1, confirmLabel: 'Schießen', allowNone: true, noneLabel: 'Niemanden erschießen',
        };
      case 'discussion':
        return { ...base, kind: 'discuss' };
      case 'vote':
        return {
          ...base, kind: 'vote', title: c.data.round === 1 ? '⚖️ Wer soll gehängt werden?' : '⚖️ Stichwahl',
          choices: c.data.candidates.filter((id) => id !== p.id || c.data.round > 1),
          selected: c.data.votes[p.id] || null,
        };
      default:
        return null;
    }
  }

  viewFor(p) {
    const c = this.current;
    const isHost = p.id === this.hostId;
    const roleInfo = p.role ? { key: p.role, ...ROLES[p.role] } : null;
    const view = {
      code: this.code,
      phase: this.phase,
      step: this.step,
      stepLabel: STEP_LABEL[this.step] || null,
      nightNum: this.nightNum,
      dayNum: this.dayNum,
      hostId: this.hostId,
      settings: this.settings,
      roleSetup: this.phase === 'lobby' ? null : this.roleSetup,
      roles: ROLES,
      roleOrder: ROLE_ORDER,
      minPlayers: MIN_PLAYERS,
      startError: this.phase === 'lobby' ? this.validateStart() : null,
      narration: this.narration,
      log: this.log.slice(-30),
      winner: this.winner,
      you: {
        id: p.id,
        name: p.name,
        isHost,
        alive: p.alive,
        role: roleInfo,
        lover: p.lover && this.player(p.lover) ? { id: p.lover, name: this.player(p.lover).name } : null,
        pack: p.role === 'werwolf' ? this.players.filter((x) => x.role === 'werwolf' && x.id !== p.id).map((x) => x.name) : null,
        potions: p.role === 'hexe' ? this.potions : null,
        origRole: p.origRole ? { key: p.origRole, ...ROLES[p.origRole] } : null,
        notices: p.notices || [],
        model: p.model && this.player(p.model) ? { name: this.player(p.model).name, alive: this.player(p.model).alive } : null,
        lives: p.role === 'dorfaeltester' ? p.lives : null,
        known: Object.entries(p.known || {}).map(([id, role]) => ({ name: this.player(id) ? this.player(id).name : '?', role })),
        lovers: p.role === 'amor' && this.lovers ? this.lovers.map((id) => this.player(id).name) : null,
      },
      players: this.players.map((x) => {
        const seeRole = this.canSeeRole(p, x);
        const knownRole = !seeRole && p.known[x.id];
        const role = seeRole ? x.role : knownRole || null;
        return {
          id: x.id,
          name: x.name,
          alive: x.alive,
          connected: x.connected,
          isHost: x.id === this.hostId,
          isYou: x.id === p.id,
          role, // was DU über diese Person weißt (privat)
          // was ALLE wissen (öffentlich): aufgedeckte Rolle eines Toten bzw. Spielende
          publicRole: this.phase === 'end' || (!x.alive && this.settings.revealRoles) ? x.role : null,
          lover: this.canSeeLover(p, x),
          winner: this.winner ? this.winner.winners.includes(x.id) : false,
        };
      }),
      prompt: this.promptFor(p),
      readyCount: c && c.step === 'ready' ? c.done.size : null,
      vote: null,
      voteHistory: [],
      canSkip: isHost && !!c && c.step !== 'discussion' && c.step !== 'vote',
    };
    if (c && c.step === 'vote') {
      // Je nach Einstellung nur so viel verraten, wie erlaubt ist
      const mode = this.settings.voteMode;
      const counts = {};
      for (const t of Object.values(c.data.votes)) if (t !== 'none') counts[t] = (counts[t] || 0) + 1;
      const bonus = this.ravenBonus(c.data.round);
      if (bonus) counts[bonus] = (counts[bonus] || 0) + 2;
      view.vote = {
        mode,
        bonus: bonus ? { id: bonus, name: this.player(bonus).name } : null,
        round: c.data.round,
        candidates: c.data.candidates,
        votes: mode === 'open' ? c.data.votes : {},
        counts: mode === 'anonymous' ? {} : counts,
        done: Object.keys(c.data.votes).length,
        voters: c.actors,
        closing: c.data.closing || null,
      };
    }
    if (this.phase !== 'lobby') {
      // Wer hat wen gewählt? (öffentlich, wie am echten Tisch)
      const name = (id) => (this.player(id) ? this.player(id).name : '?');
      view.voteHistory = this.voteHistory.map((r) => {
        const byTarget = new Map();
        const abstain = [];
        const missing = [];
        for (const { voter, target } of r.votes) {
          if (target === 'none') abstain.push(name(voter));
          else if (!target) missing.push(name(voter));
          else {
            if (!byTarget.has(target)) byTarget.set(target, []);
            byTarget.get(target).push(name(voter));
          }
        }
        // Nach der Abstimmung wird immer aufgedeckt, wer wen gewählt hat –
        // „anonym“ gilt nur, solange abgestimmt wird.
        if (r.bonus && !byTarget.has(r.bonus)) byTarget.set(r.bonus, []);
        const result = r.result.kind === 'lynch' ? { ...r.result, name: name(r.result.id) } : { ...r.result };
        return {
          day: r.day,
          round: r.round,
          result,
          bonus: r.bonus ? name(r.bonus) : null,
          targets: [...byTarget]
            .map(([id, voters]) => ({ id, name: name(id), count: voters.length + (id === r.bonus ? 2 : 0), voters, raven: id === r.bonus }))
            .sort((a, b) => b.count - a.count),
          abstain,
          missing,
        };
      });
    }
    if (this.news && (this.phase === 'day' || this.phase === 'end')) {
      view.news = {
        day: this.news.day,
        quiet: this.news.quiet,
        items: this.news.items.map((it) => {
          if (!it.id) return it;
          const t = this.player(it.id);
          return { ...it, role: t && this.canSeeRole(p, t) ? t.role : null, isYou: it.id === p.id };
        }),
      };
    }
    if (c && c.step === 'discussion') {
      view.discussion = { ready: c.done.size, total: c.actors.length, need: Math.floor(c.actors.length / 2) + 1 };
    }
    return view;
  }
}

module.exports = { Game, ROLES, ROLE_ORDER, SPECIAL_ROLES, suggestRoles, tally, MIN_PLAYERS, MAX_PLAYERS };
