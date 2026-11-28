/* Pantomime – ein Handy, reihum. Alles läuft lokal im Browser. */
(() => {
  'use strict';

  const { CATEGORIES, wordsOf } = window.PANTO_WORDS;
  const $app = document.getElementById('app');
  const $toast = document.getElementById('toast');
  const STORE_KEY = 'pantomime_v1';
  const SKIP_PENALTY = 5000;
  const TEAM_COLORS = ['#ff5fa2', '#ffd166', '#4cc9f0', '#2fd17a', '#b388ff', '#ff8a5c', '#7ae7c7', '#f15bb5'];

  // ---------------------------------------------------------------- Texte
  const T = {
    de: {
      title: 'Pantomime',
      teams: 'Teams', addTeam: '+ Team hinzufügen', teamPh: 'Teamname',
      time: 'Zeit pro Runde', sec: 's',
      cats: 'Kategorien', all: 'Alle', words: 'Begriffe',
      adultConfirm: 'Die Kategorie „18+ Pikant“ enthält Begriffe für Erwachsene. Sind alle Mitspieler mindestens 18?',
      adultHint: '„Alle“ wählt alles außer 18+. Die 18+-Kategorie schaltet ihr extra dazu.',
      diff: 'Schwierigkeit', d1: 'Leicht', d2: 'Mittel', d3: 'Schwer', pt: 'Punkt', pts: 'Punkte',
      end: 'Spielende', byPoints: 'Nach Punkten', byRounds: 'Nach Runden',
      target: 'Zielpunktzahl', rounds: 'Runden pro Team',
      sound: 'Sounds', soundSub: 'Ticken in den letzten 10 Sekunden, Ding bei richtig, Buzzer am Ende',
      start: '🎭 Spiel starten', available: (n) => `${n} Begriffe verfügbar`,
      needTeams: 'Mindestens 2 Teams nötig.', needWords: 'Wähle mindestens eine Kategorie und Schwierigkeit.',
      rules: 'So geht’s: Ein Handy wandert reihum. Wer dran ist, spielt so viele Begriffe wie möglich ohne Worte vor. Leicht = 1, Mittel = 2, Schwer = 3 Punkte. Einmal pro Runde darfst du überspringen – das kostet 5 Sekunden.',
      turnOf: 'ist dran', roundOf: (r, n) => `Runde ${r} von ${n}`, goal: (n) => `Ziel: ${n} Punkte`,
      lastRound: 'Letzte Runde! Ein Team hat das Ziel erreicht – alle anderen bekommen noch ihren Zug.',
      handOver: 'Gib das Handy der Person, die vorspielt. Nur sie darf auf den Bildschirm schauen!',
      go: '▶ Los geht’s', menuEnd: 'Spiel beenden', confirmEnd: 'Spiel wirklich beenden? Der Punktestand geht verloren.',
      got: (p) => `✓ Erraten  +${p}`, skip: '⏭ Überspringen (−5 s)', skipUsed: 'Überspringen schon verbraucht',
      paused: 'Pause', resume: '▶ Weiter', pause: '⏸️',
      timeUp: 'Zeit um!', review: 'Auswertung', reviewHint: 'Tippe einen Begriff an, um ihn zu korrigieren.',
      st: { ok: 'erraten', skip: 'übersprungen', miss: 'nicht erraten' },
      roundPts: (n) => `${n} ${n === 1 ? 'Punkt' : 'Punkte'} in dieser Runde`,
      confirm: 'Punkte übernehmen', standings: 'Punktestand',
      winner: 'gewinnt!', tie: 'Unentschieden!', again: '🔁 Nochmal mit denselben Teams', newGame: '⚙️ Neues Spiel',
      reshuffled: 'Alle Begriffe wurden gespielt – die Karten werden neu gemischt.',
      teamNames: ['Die Fuchtler', 'Wilde Hände', 'Team Grimasse', 'Die Stummfilmstars', 'Zappelphilipps', 'Die Gestenkönige', 'Luftgitarren', 'Die Pantomöwen'],
    },
    en: {
      title: 'Charades',
      teams: 'Teams', addTeam: '+ Add team', teamPh: 'Team name',
      time: 'Time per round', sec: 's',
      cats: 'Categories', all: 'All', words: 'words',
      adultConfirm: 'The “18+ Spicy” category contains adult terms. Is everyone playing at least 18?',
      adultHint: '“All” selects everything except 18+. Switch on the 18+ category separately.',
      diff: 'Difficulty', d1: 'Easy', d2: 'Medium', d3: 'Hard', pt: 'point', pts: 'points',
      end: 'Game end', byPoints: 'By points', byRounds: 'By rounds',
      target: 'Target score', rounds: 'Rounds per team',
      sound: 'Sounds', soundSub: 'Ticking in the last 10 seconds, ding when correct, buzzer at the end',
      start: '🎭 Start game', available: (n) => `${n} words available`,
      needTeams: 'You need at least 2 teams.', needWords: 'Pick at least one category and difficulty.',
      rules: 'How to play: one phone goes round. Whoever’s turn it is acts out as many words as possible without speaking. Easy = 1, Medium = 2, Hard = 3 points. You may skip once per round – it costs 5 seconds.',
      turnOf: 'is up', roundOf: (r, n) => `Round ${r} of ${n}`, goal: (n) => `Goal: ${n} points`,
      lastRound: 'Final round! A team reached the goal – everyone else still gets their turn.',
      handOver: 'Hand the phone to the person acting. Only they may look at the screen!',
      go: '▶ Let’s go', menuEnd: 'End game', confirmEnd: 'Really end the game? The scores will be lost.',
      got: (p) => `✓ Got it  +${p}`, skip: '⏭ Skip (−5 s)', skipUsed: 'Skip already used',
      paused: 'Paused', resume: '▶ Resume', pause: '⏸️',
      timeUp: 'Time’s up!', review: 'Review', reviewHint: 'Tap a word to correct it.',
      st: { ok: 'guessed', skip: 'skipped', miss: 'not guessed' },
      roundPts: (n) => `${n} ${n === 1 ? 'point' : 'points'} this round`,
      confirm: 'Add points', standings: 'Scores',
      winner: 'wins!', tie: 'It’s a tie!', again: '🔁 Play again with the same teams', newGame: '⚙️ New game',
      reshuffled: 'All words have been played – reshuffling the deck.',
      teamNames: ['The Flailers', 'Wild Hands', 'Team Grimace', 'Silent Movie Stars', 'The Wigglers', 'Gesture Kings', 'Air Guitars', 'Mime Time'],
    },
  };

  // ---------------------------------------------------------------- Zustand
  const store = {
    load() { try { return JSON.parse(localStorage.getItem(STORE_KEY)); } catch { return null; } },
    save(v) { try { localStorage.setItem(STORE_KEY, JSON.stringify(v)); } catch { /* egal */ } },
  };

  function defaultState() {
    const lang = (navigator.language || 'de').toLowerCase().startsWith('de') ? 'de' : 'en';
    const names = shuffle([...T[lang].teamNames]);
    return {
      lang,
      screen: 'setup',
      settings: {
        teams: [names[0], names[1]],
        seconds: 60,
        cats: CATEGORIES.filter((c) => !c.adult).map((c) => c.id),
        diffs: [1, 2, 3],
        endMode: 'points',
        target: 30,
        rounds: 5,
        sound: true,
      },
      game: null,
    };
  }

  let S = store.load() || defaultState();
  if (S.screen === 'countdown') S.screen = 'ready'; // nach Neuladen nicht im Countdown hängen bleiben
  const save = () => store.save(S);
  const t = () => T[S.lang];

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pool(settings = S.settings, lang = S.lang) {
    const out = [];
    for (const c of CATEGORIES) {
      if (!settings.cats.includes(c.id)) continue;
      for (const w of wordsOf(c, lang)) if (settings.diffs.includes(w.d)) out.push({ c: c.id, w: w.w, d: w.d });
    }
    return out;
  }

  const catById = (id) => CATEGORIES.find((c) => c.id === id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const color = (i) => TEAM_COLORS[i % TEAM_COLORS.length];

  function toast(msg) {
    $toast.textContent = msg;
    $toast.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => $toast.classList.remove('show'), 3500);
  }

  // ---------------------------------------------------------------- Sound
  let ctx = null;
  function audio() {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
    } catch { ctx = null; }
    return ctx;
  }
  function beep(freq, dur = 0.12, type = 'sine', vol = 0.25, when = 0, glide = null) {
    if (!S.settings.sound || !ctx) return;
    const t0 = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (glide) o.frequency.exponentialRampToValueAtTime(glide, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }
  const sfx = {
    tick: () => beep(1000, 0.05, 'square', 0.08),
    count: () => beep(660, 0.15, 'sine', 0.3),
    go: () => beep(990, 0.35, 'sine', 0.3),
    ding: () => { beep(880, 0.15, 'sine', 0.3); beep(1320, 0.3, 'sine', 0.25, 0.1); },
    skip: () => beep(500, 0.25, 'triangle', 0.25, 0, 180),
    buzzer: () => { beep(160, 0.9, 'sawtooth', 0.3); beep(120, 0.9, 'square', 0.12); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, i === 3 ? 0.6 : 0.18, 'triangle', 0.3, i * 0.16)),
  };

  // ---------------------------------------------------------------- Bildschirm wach halten
  let wakeLock = null;
  async function keepAwake(on) {
    if (!('wakeLock' in navigator)) return;
    try {
      if (on && !wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      } else if (!on && wakeLock) {
        await wakeLock.release();
        wakeLock = null;
      }
    } catch { /* nicht unterstützt */ }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && S.game) keepAwake(true);
  });

  // ---------------------------------------------------------------- Spielablauf
  function startGame(sameTeams = false) {
    const names = sameTeams && S.game ? S.game.teams.map((x) => x.name) : S.settings.teams.map((n, i) => n.trim() || `Team ${i + 1}`);
    S.game = {
      lang: S.lang,
      settings: JSON.parse(JSON.stringify(S.settings)),
      teams: names.map((name) => ({ name, score: 0 })),
      turn: 0,
      cycle: 0,
      deck: shuffle(pool()),
      pos: 0,
      current: null,
    };
    S.screen = 'ready';
    save();
    keepAwake(true);
    render();
  }

  function drawWord() {
    const g = S.game;
    if (g.pos >= g.deck.length) {
      g.deck = shuffle(pool(g.settings, g.lang));
      g.pos = 0;
      toast(t().reshuffled);
    }
    return g.deck[g.pos++];
  }

  function beginTurn() {
    audio();
    S.screen = 'countdown';
    let n = 3;
    const step = () => {
      if (S.screen !== 'countdown') return;
      if (n > 0) {
        sfx.count();
        $app.innerHTML = `<div class="countdown">${n}</div>`;
        n--;
        setTimeout(step, 800);
      } else {
        sfx.go();
        const g = S.game;
        g.current = {
          words: [{ ...drawWord(), s: 'pending' }],
          skipped: false,
          endsAt: Date.now() + g.settings.seconds * 1000,
          remaining: null,
        };
        S.screen = 'play';
        save();
        render();
      }
    };
    step();
  }

  const cur = () => S.game.current;
  const curWord = () => cur().words[cur().words.length - 1];

  function remainingMs() {
    const c = cur();
    if (!c) return 0;
    return c.remaining !== null ? c.remaining : Math.max(0, c.endsAt - Date.now());
  }

  function gotIt() {
    const c = cur();
    if (!c || c.remaining !== null) return;
    curWord().s = 'ok';
    sfx.ding();
    if (navigator.vibrate) navigator.vibrate(40);
    c.words.push({ ...drawWord(), s: 'pending' });
    save();
    render();
  }

  function skipWord() {
    const c = cur();
    if (!c || c.skipped || c.remaining !== null) return;
    curWord().s = 'skip';
    c.skipped = true;
    c.endsAt -= SKIP_PENALTY;
    sfx.skip();
    if (remainingMs() <= 0) return timeUp();
    c.words.push({ ...drawWord(), s: 'pending' });
    save();
    render();
  }

  function togglePause() {
    const c = cur();
    if (!c) return;
    if (c.remaining === null) {
      c.remaining = Math.max(0, c.endsAt - Date.now());
    } else {
      c.endsAt = Date.now() + c.remaining;
      c.remaining = null;
    }
    save();
    render();
  }

  function timeUp() {
    const c = cur();
    if (!c || S.screen !== 'play') return;
    for (const w of c.words) if (w.s === 'pending') w.s = 'miss';
    for (const w of c.words) w.o = w.s; // ursprünglicher Status für die Korrektur
    sfx.buzzer();
    if (navigator.vibrate) navigator.vibrate([300, 100, 300]);
    S.screen = 'review';
    save();
    render();
  }

  const roundPoints = () => cur().words.filter((w) => w.s === 'ok').reduce((a, w) => a + w.d, 0);

  function reachedGoal() {
    const g = S.game;
    return g.settings.endMode === 'points' && g.teams.some((x) => x.score >= g.settings.target);
  }

  function confirmRound() {
    const g = S.game;
    g.teams[g.turn].score += roundPoints();
    g.current = null;
    g.turn = (g.turn + 1) % g.teams.length;
    if (g.turn === 0) g.cycle++;
    // Erst am Ende eines kompletten Durchgangs auswerten – so hatte jedes Team gleich viele Züge
    const done = g.turn === 0 && (g.settings.endMode === 'points' ? reachedGoal() : g.cycle >= g.settings.rounds);
    S.screen = done ? 'end' : 'ready';
    if (done) { sfx.win(); keepAwake(false); }
    save();
    render();
  }

  // Timer-Schleife: aktualisiert nur die Anzeige, nicht die ganze Seite
  let lastTick = null;
  setInterval(() => {
    if (S.screen !== 'play' || !cur()) return;
    const ms = remainingMs();
    const total = S.game.settings.seconds * 1000;
    const secs = Math.ceil(ms / 1000);
    const el = document.getElementById('timer');
    const bar = document.getElementById('timebar');
    if (el) {
      el.textContent = secs;
      el.classList.toggle('low', secs <= 10);
    }
    if (bar) {
      bar.firstElementChild.style.width = `${Math.max(0, Math.min(100, (ms / total) * 100))}%`;
      bar.classList.toggle('low', secs <= 10);
    }
    if (cur().remaining === null && secs <= 10 && secs > 0 && secs !== lastTick) {
      lastTick = secs;
      sfx.tick();
    }
    if (ms <= 0 && cur().remaining === null) timeUp();
  }, 100);

  // ---------------------------------------------------------------- Ansichten
  function render() {
    document.documentElement.lang = S.lang;
    document.title = t().title;
    const views = { setup: viewSetup, ready: viewReady, play: viewPlay, review: viewReview, end: viewEnd, countdown: () => '' };
    if (!S.game && S.screen !== 'setup') S.screen = 'setup';
    $app.innerHTML = (views[S.screen] || viewSetup)();
  }

  function langSwitch() {
    return `<div class="lang">
      <button class="${S.lang === 'de' ? 'on' : ''}" data-act="lang" data-v="de">DE</button>
      <button class="${S.lang === 'en' ? 'on' : ''}" data-act="lang" data-v="en">EN</button>
    </div>`;
  }

  function seg(act, options, current) {
    return `<div class="seg">${options.map(([v, label]) => `<button class="${String(v) === String(current) ? 'on' : ''}" data-act="${act}" data-v="${v}">${label}</button>`).join('')}</div>`;
  }

  function viewSetup() {
    const s = S.settings;
    const L = t();
    const teams = s.teams.map((name, i) => `
      <div class="team-row">
        <span class="team-dot" style="background:${color(i)}"></span>
        <input type="text" maxlength="24" value="${esc(name)}" placeholder="${esc(L.teamPh)}" data-team="${i}">
        <button class="ghost icon" data-act="delTeam" data-i="${i}" ${s.teams.length <= 2 ? 'disabled' : ''} aria-label="✕">✕</button>
      </div>`).join('');
    const normal = CATEGORIES.filter((c) => !c.adult);
    const allOn = normal.every((c) => s.cats.includes(c.id));
    const chips = CATEGORIES.map((c) => {
      const n = wordsOf(c, S.lang).filter((w) => s.diffs.includes(w.d)).length;
      return `<button class="chip ${c.adult ? 'adult' : ''} ${s.cats.includes(c.id) ? 'on' : ''}" data-act="cat" data-id="${c.id}">${c.icon} ${esc(c[S.lang].name)}<span class="n">${n}</span></button>`;
    }).join('');
    const n = pool().length;
    const err = s.teams.length < 2 ? L.needTeams : !n ? L.needWords : '';
    return `
      <div class="top"><div class="title">🎭 ${esc(L.title)}</div>${langSwitch()}</div>

      <div class="card">
        <h2>${L.teams}</h2>
        ${teams}
        ${s.teams.length < 8 ? `<button class="ghost block small" data-act="addTeam">${L.addTeam}</button>` : ''}
      </div>

      <div class="card">
        <div class="label">${L.time}</div>
        ${seg('seconds', [30, 45, 60, 90, 120].map((v) => [v, `${v} ${L.sec}`]), s.seconds)}
      </div>

      <div class="card">
        <div class="label">${L.cats} <button class="chip ${allOn ? 'on' : ''}" data-act="allCats">✨ ${L.all}</button></div>
        <div class="chips">${chips}</div>
        <p class="muted small" style="margin:10px 0 0">${L.adultHint}</p>
      </div>

      <div class="card">
        <div class="label">${L.diff}</div>
        <div class="chips">
          ${[1, 2, 3].map((d) => `<button class="chip ${s.diffs.includes(d) ? 'on' : ''}" data-act="diff" data-v="${d}">${'●'.repeat(d)} ${L['d' + d]} · ${d} ${d === 1 ? L.pt : L.pts}</button>`).join('')}
        </div>
      </div>

      <div class="card">
        <div class="label">${L.end}</div>
        ${seg('endMode', [['points', `🏆 ${L.byPoints}`], ['rounds', `🔁 ${L.byRounds}`]], s.endMode)}
        <div class="label" style="margin-top:12px">${s.endMode === 'points' ? L.target : L.rounds}</div>
        ${s.endMode === 'points'
          ? seg('target', [15, 20, 30, 50, 75].map((v) => [v, v]), s.target)
          : seg('rounds', [2, 3, 5, 8, 10].map((v) => [v, v]), s.rounds)}
      </div>

      <div class="card toggle" data-act="sound">
        <div class="grow"><b>🔊 ${L.sound}</b><small>${L.soundSub}</small></div>
        <div class="switch ${s.sound ? 'on' : ''}"></div>
      </div>

      <p class="center muted small">${L.available(n)}</p>
      <button class="block" data-act="start" ${err ? 'disabled' : ''}>${L.start}</button>
      ${err ? `<p class="center small" style="color:var(--red);margin-top:8px">${err}</p>` : ''}
      <p class="muted small" style="margin-top:16px">${L.rules}</p>`;
  }

  function scoreboard(highlight = true) {
    const g = S.game;
    const L = t();
    const max = Math.max(...g.teams.map((x) => x.score), 1);
    const goal = g.settings.endMode === 'points' ? g.settings.target : max;
    return `<div class="card"><h2>${L.standings}</h2>${g.teams.map((x, i) => `
      <div class="score ${highlight && i === g.turn ? 'active' : ''}">
        <span class="team-dot" style="background:${color(i)}"></span>
        <div class="grow"><b>${esc(x.name)}</b>
          <div class="bar"><i style="width:${Math.min(100, (x.score / goal) * 100)}%"></i></div></div>
        <div class="pts">${x.score}</div>
      </div>`).join('')}</div>`;
  }

  function viewReady() {
    const g = S.game;
    const L = t();
    const team = g.teams[g.turn];
    const info = g.settings.endMode === 'points' ? L.goal(g.settings.target) : L.roundOf(g.cycle + 1, g.settings.rounds);
    return `
      <div class="top"><div class="title">🎭 ${esc(L.title)}</div>
        <button class="ghost small" data-act="quit">${L.menuEnd}</button></div>
      <div class="hero">
        <div class="big">🎭</div>
        <h1 style="color:${color(g.turn)}">${esc(team.name)}</h1>
        <p class="display" style="font-size:1.3rem">${L.turnOf}</p>
        <p class="muted">${info} · ⏱ ${g.settings.seconds} ${L.sec}</p>
      </div>
      ${reachedGoal() ? `<div class="card center" style="border-color:var(--yellow)">🏁 ${L.lastRound}</div>` : ''}
      <div class="card center"><p style="margin:0">🙈 ${L.handOver}</p></div>
      <button class="block" style="min-height:70px;font-size:1.3rem" data-act="go">${L.go}</button>
      <div style="height:14px"></div>
      ${scoreboard()}`;
  }

  function viewPlay() {
    const g = S.game;
    const L = t();
    const c = cur();
    const w = curWord();
    const cat = catById(w.c);
    const ms = remainingMs();
    const secs = Math.ceil(ms / 1000);
    const pct = (ms / (g.settings.seconds * 1000)) * 100;
    const paused = c.remaining !== null;
    return `
      <div class="play-head">
        <div class="grow">
          <div style="color:${color(g.turn)};font-weight:800">${esc(g.teams[g.turn].name)}</div>
          <div class="muted small">${L.roundPts(roundPoints())}</div>
        </div>
        <button class="ghost icon" data-act="pause">${L.pause}</button>
        <div id="timer" class="timer ${secs <= 10 ? 'low' : ''}">${secs}</div>
      </div>
      <div id="timebar" class="timebar ${secs <= 10 ? 'low' : ''}"><i style="width:${pct}%"></i></div>
      <div class="wordcard" data-key="${c.words.length}">
        <div class="cat">${cat.icon} ${esc(cat[g.lang].name)}</div>
        <div class="word">${esc(w.w)}</div>
        <div class="diff d${w.d}">${[1, 2, 3].map((i) => `<i class="${i <= w.d ? 'on' : ''}"></i>`).join('')} +${w.d}</div>
      </div>
      <button class="block btn-ok" data-act="got">${L.got(w.d)}</button>
      <button class="block ghost btn-skip" data-act="skip" ${c.skipped ? 'disabled' : ''}>${c.skipped ? L.skipUsed : L.skip}</button>
      ${paused ? `<div class="overlay"><h1>⏸️ ${L.paused}</h1><button data-act="pause" style="min-width:220px">${L.resume}</button></div>` : ''}`;
  }

  function viewReview() {
    const g = S.game;
    const L = t();
    const c = cur();
    const icon = { ok: '✅', skip: '⏭️', miss: '❌' };
    const rows = c.words.map((w, i) => `
      <div class="rev ${w.s === 'ok' ? 'ok' : ''}" data-act="flip" data-i="${i}">
        <div class="st">${icon[w.s]}</div>
        <div class="grow"><div class="w">${esc(w.w)}</div><div class="muted small">${catById(w.c).icon} ${L.st[w.s]}</div></div>
        <div class="p">${w.s === 'ok' ? `+${w.d}` : ''}</div>
      </div>`).join('');
    return `
      <div class="hero"><div class="big">⏰</div><h1>${L.timeUp}</h1>
        <p class="display" style="font-size:1.4rem;color:${color(g.turn)}">${esc(g.teams[g.turn].name)}: ${L.roundPts(roundPoints())}</p></div>
      <div class="card"><h2>${L.review}</h2><p class="muted small">${L.reviewHint}</p>${rows}</div>
      <button class="block" data-act="confirm">${L.confirm} (+${roundPoints()})</button>`;
  }

  function viewEnd() {
    const g = S.game;
    const L = t();
    const best = Math.max(...g.teams.map((x) => x.score));
    const winners = g.teams.filter((x) => x.score === best);
    const ranked = g.teams.map((x, i) => ({ ...x, i })).sort((a, b) => b.score - a.score);
    return `
      <div class="hero"><div class="big">🏆</div>
        <h1>${winners.length > 1 ? L.tie : `${esc(winners[0].name)} ${L.winner}`}</h1>
        <p class="muted">${winners.length > 1 ? winners.map((x) => esc(x.name)).join(' & ') + ' · ' : ''}${best} ${L.pts}</p></div>
      <div class="card">${ranked.map((x, r) => `
        <div class="score ${x.score === best ? 'active' : ''}">
          <b style="width:26px">${['🥇', '🥈', '🥉'][r] || r + 1}</b>
          <span class="team-dot" style="background:${color(x.i)}"></span>
          <div class="grow"><b>${esc(x.name)}</b></div><div class="pts">${x.score}</div>
        </div>`).join('')}</div>
      <button class="block" data-act="again">${L.again}</button>
      <div style="height:10px"></div>
      <button class="block ghost" data-act="newGame">${L.newGame}</button>`;
  }

  // ---------------------------------------------------------------- Eingaben
  document.addEventListener('click', (e) => {
    audio();
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const s = S.settings;
    const L = t();
    switch (el.dataset.act) {
      case 'lang': {
        const old = S.lang;
        S.lang = el.dataset.v;
        // Standard-Teamnamen mitübersetzen
        s.teams = s.teams.map((n) => {
          const i = T[old].teamNames.indexOf(n);
          return i >= 0 ? T[S.lang].teamNames[i] : n;
        });
        break;
      }
      case 'addTeam': {
        const unused = T[S.lang].teamNames.filter((n) => !s.teams.includes(n));
        s.teams.push(unused[0] || `Team ${s.teams.length + 1}`);
        break;
      }
      case 'delTeam': s.teams.splice(Number(el.dataset.i), 1); break;
      case 'seconds': s.seconds = Number(el.dataset.v); break;
      case 'target': s.target = Number(el.dataset.v); break;
      case 'rounds': s.rounds = Number(el.dataset.v); break;
      case 'endMode': s.endMode = el.dataset.v; break;
      case 'sound': s.sound = !s.sound; break;
      case 'allCats': {
        const normal = CATEGORIES.filter((c) => !c.adult).map((c) => c.id);
        const allOn = normal.every((id) => s.cats.includes(id));
        s.cats = allOn ? s.cats.filter((id) => !normal.includes(id)) : [...new Set([...s.cats, ...normal])];
        break;
      }
      case 'cat': {
        const id = el.dataset.id;
        if (s.cats.includes(id)) s.cats = s.cats.filter((x) => x !== id);
        else {
          if (catById(id).adult && !confirm(L.adultConfirm)) return;
          s.cats.push(id);
        }
        break;
      }
      case 'diff': {
        const d = Number(el.dataset.v);
        s.diffs = s.diffs.includes(d) ? s.diffs.filter((x) => x !== d) : [...s.diffs, d].sort();
        break;
      }
      case 'start': startGame(false); return;
      case 'go': beginTurn(); return;
      case 'got': gotIt(); return;
      case 'skip': skipWord(); return;
      case 'pause': togglePause(); return;
      case 'flip': {
        const w = cur().words[Number(el.dataset.i)];
        w.s = w.s === 'ok' ? (w.o === 'ok' ? 'miss' : w.o) : 'ok';
        break;
      }
      case 'confirm': confirmRound(); return;
      case 'quit':
        if (!confirm(L.confirmEnd)) return;
        S.game = null;
        S.screen = 'setup';
        keepAwake(false);
        break;
      case 'again': startGame(true); return;
      case 'newGame':
        S.game = null;
        S.screen = 'setup';
        break;
      default: return;
    }
    save();
    render();
  });

  // Teamnamen: erst beim Verlassen des Feldes neu zeichnen (sonst springt der Cursor)
  document.addEventListener('input', (e) => {
    const i = e.target.dataset.team;
    if (i !== undefined) {
      S.settings.teams[Number(i)] = e.target.value;
      save();
    }
  });
  document.addEventListener('change', (e) => {
    if (e.target.dataset.team !== undefined) render();
  });

  if (S.screen === 'play' && S.game && S.game.current && remainingMs() <= 0) timeUp();
  if (S.game) keepAwake(true);
  render();
})();
