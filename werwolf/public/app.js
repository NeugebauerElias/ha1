/* Werwolf – Client */
(() => {
  'use strict';

  // Standard: erst HTTP-Polling, dann Upgrade auf WebSocket – funktioniert auch in WLANs, die WebSockets blocken
  const socket = io();
  const $app = document.getElementById('app');
  const $toast = document.getElementById('toast');

  // ---------- Speicher (robust, falls localStorage nicht geht) ----------
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* egal */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* egal */ } },
  };

  let session = store.get('ww_session'); // { code, token }
  let state = null;
  let connected = false;
  const params = new URLSearchParams(location.search);
  const ui = {
    sel: [],
    selKey: null,
    heal: false,
    poison: null,
    peek: false,
    peekTimer: null,
    menu: false,
    error: null,
    busy: false,
    lastNarrationId: null,
    freshNarration: false,
    homeName: store.get('ww_name') || '',
    homeCode: (params.get('code') || '').toUpperCase().slice(0, 4),
  };

  // ---------- Erzähler-Stimme ----------
  const speech = {
    voice: null,
    unlocked: false,
    pickVoice() {
      if (!('speechSynthesis' in window)) return;
      const voices = speechSynthesis.getVoices().filter((v) => /^de(-|_|$)/i.test(v.lang));
      const pref = ['Google Deutsch', 'Anna', 'Petra', 'Helena', 'Katja', 'Markus', 'Yannick'];
      this.voice = voices.find((v) => pref.some((p) => v.name.includes(p))) || voices[0] || null;
    },
    unlock() {
      if (this.unlocked || !('speechSynthesis' in window)) return;
      this.unlocked = true;
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      speechSynthesis.speak(u);
    },
    seq: 0,
    // Langsam und mit Kunstpausen: jeder Satz einzeln, danach kurz Stille
    speak(text) {
      if (!speakerOn() || !('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      const token = ++this.seq;
      const parts = (text.match(/[^.!?…]+[.!?…]*/g) || [text]).map((x) => x.trim()).filter(Boolean);
      const next = (i) => {
        if (token !== this.seq || i >= parts.length) return;
        const u = new SpeechSynthesisUtterance(parts[i]);
        u.lang = 'de-DE';
        if (this.voice) u.voice = this.voice;
        u.rate = 0.82;
        u.pitch = 0.85;
        let done = false;
        const go = () => {
          if (done) return;
          done = true;
          setTimeout(() => next(i + 1), /[!?]$/.test(parts[i]) ? 650 : 450);
        };
        u.onend = go;
        u.onerror = go;
        speechSynthesis.speak(u);
      };
      next(0);
    },
  };
  if ('speechSynthesis' in window) {
    speech.pickVoice();
    speechSynthesis.onvoiceschanged = () => speech.pickVoice();
  }

  function speakerOn() {
    const v = store.get('ww_speaker');
    if (v === null || v === undefined) return !!(state && state.you.isHost);
    return !!v;
  }
  function sfxOn() {
    const v = store.get('ww_sfx');
    if (v === null || v === undefined) return !!(state && state.you.isHost);
    return !!v;
  }

  function playSfx(name) {
    if (!name || !sfxOn() || !window.WerwolfSFX) return;
    unlockAudio();
    window.WerwolfSFX.play(audioCtx, name);
  }

  function chimeOn() {
    const v = store.get('ww_chime');
    return v === null || v === undefined ? true : !!v;
  }

  // Kurzer Weckton bei Sonnenaufgang (wichtig für iPhones, die nicht vibrieren können)
  let audioCtx = null;
  function unlockAudio() {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch { /* kein Audio */ }
  }
  function chime() {
    if (!chimeOn() || !audioCtx) return;
    const t = audioCtx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t + i * 0.18);
      g.gain.linearRampToValueAtTime(0.25, t + i * 0.18 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.18 + 0.9);
      o.connect(g).connect(audioCtx.destination);
      o.start(t + i * 0.18);
      o.stop(t + i * 0.18 + 1);
    });
  }

  function vibrateOn() {
    const v = store.get('ww_vibrate');
    return v === null || v === undefined ? true : !!v;
  }

  // ---------- Bildschirm wach halten ----------
  let wakeLock = null;
  async function keepAwake() {
    const want = state && state.phase !== 'lobby' && document.visibilityState === 'visible';
    if (!('wakeLock' in navigator)) return;
    try {
      if (want && !wakeLock) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      } else if (!want && wakeLock) {
        await wakeLock.release();
        wakeLock = null;
      }
    } catch { /* nicht unterstützt */ }
  }
  document.addEventListener('visibilitychange', () => {
    keepAwake();
    if (document.visibilityState === 'visible' && !socket.connected) socket.connect();
  });

  // ---------- Hilfen ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const P = (id) => (state ? state.players.find((p) => p.id === id) : null);
  const pname = (id) => (P(id) ? P(id).name : '?');
  const role = (key) => (state && key ? state.roles[key] : null);
  const roleLabel = (key) => (role(key) ? `${role(key).icon} ${role(key).name}` : '');

  function toast(msg) {
    $toast.textContent = msg;
    $toast.classList.add('show');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => $toast.classList.remove('show'), 3200);
  }

  function emit(ev, data) {
    return new Promise((resolve) => socket.emit(ev, data, (res) => resolve(res || {})));
  }

  async function host(cmd, args) {
    const res = await emit('host', { cmd, args });
    if (res.error) toast(res.error);
    return res;
  }

  function act(data) {
    if (!state || !state.prompt) return;
    socket.emit('action', { step: state.prompt.step, ...data });
  }

  function saveSession(code, token) {
    session = { code, token };
    store.set('ww_session', session);
    history.replaceState(null, '', location.pathname);
  }

  function clearSession() {
    session = null;
    store.del('ww_session');
    state = null;
  }

  // ---------- Socket ----------
  socket.on('connect', async () => {
    connected = true;
    if (session) {
      const res = await emit('resume', session);
      if (res.error) {
        clearSession();
        render();
      }
    } else {
      render();
    }
  });
  socket.on('disconnect', () => { connected = false; render(); });

  socket.on('state', (s) => {
    const prevKey = state && state.prompt ? state.prompt.key : null;
    const prevPhase = state ? state.phase : null;
    state = s;
    if (prevPhase !== s.phase) ui.peek = false; // Rollenkarte nie offen in die nächste Phase mitnehmen
    if (prevPhase === 'night' && s.phase === 'day') {
      // Morgen: alle dürfen die Augen öffnen
      if (vibrateOn() && navigator.vibrate) navigator.vibrate([400, 150, 400]);
      chime();
    }
    const key = s.prompt ? s.prompt.key : null;
    if (key !== ui.selKey) {
      ui.sel = [];
      ui.selKey = key;
      ui.heal = false;
      ui.poison = null;
    }
    if (key && key !== prevKey && !s.prompt.acted && s.prompt.kind !== 'ready' && s.prompt.kind !== 'discuss' && vibrateOn() && navigator.vibrate) {
      navigator.vibrate([120, 80, 120]);
    }
    if (s.narration && s.narration.id !== ui.lastNarrationId) {
      ui.freshNarration = ui.lastNarrationId !== null;
      ui.lastNarrationId = s.narration.id;
    }
    render();
    keepAwake();
  });

  socket.on('narrate', (n) => {
    if (n.id !== ui.lastNarrationId) {
      ui.lastNarrationId = n.id;
      ui.freshNarration = true;
      if (state) state.narration = n;
      render();
    }
    playSfx(n.sfx);
    const delay = n.sfx && window.WerwolfSFX ? window.WerwolfSFX.DURATION[n.sfx] || 0 : 0;
    clearTimeout(speech.delayTimer);
    speech.delayTimer = setTimeout(() => speech.speak(n.text), delay);
  });

  socket.on('kicked', () => {
    clearSession();
    render();
    toast('Du wurdest vom Host entfernt.');
  });

  socket.on('replaced', () => {
    clearSession();
    render();
    toast('Du hast dich auf einem anderen Gerät angemeldet.');
  });

  // ---------- Rendering ----------
  function render() {
    const phase = state ? state.phase : 'home';
    document.body.className = phase === 'day' ? 'day' : phase === 'end' ? 'end' : phase === 'night' ? 'night' : 'lobby';
    let html;
    if (!state) html = viewHome();
    else if (phase === 'lobby') html = viewLobby();
    else if (phase === 'reveal') html = viewReveal();
    else if (phase === 'end') html = viewEnd();
    else html = viewGame();
    if (ui.menu && state) html += viewMenu();
    // Eingaben auf der Startseite behalten
    const focus = document.activeElement && document.activeElement.id;
    $app.innerHTML = html;
    if (focus) {
      const el = document.getElementById(focus);
      if (el && el.tagName === 'INPUT') {
        el.focus();
        const v = el.value;
        el.setSelectionRange(v.length, v.length);
      }
    }
    ui.freshNarration = false;
  }

  function topbar(title) {
    const sp = speakerOn();
    return `
      <div class="topbar">
        <div class="title">${title}</div>
        ${connected ? '' : '<span class="badge pulse">⚠️ Verbinde…</span>'}
        ${state && (state.phase === 'night' || state.phase === 'day') ? `<button class="ghost icon ${ui.peek ? 'on' : ''}" data-act="peek" title="Meine Rolle">👁</button>` : ''}
        <button class="ghost icon" data-act="speaker" title="Erzähler-Stimme">${sp ? '🔊' : '🔇'}</button>
        <button class="ghost icon" data-act="menu" title="Menü">☰</button>
      </div>`;
  }

  // ----- Start -----
  function viewHome() {
    return `
      <div class="hero">
        <div class="moon"></div>
        <h1>Werwolf</h1>
        <p>Das Partyspiel für eure Runde – ich bin euer Erzähler.</p>
      </div>
      <div class="card stack">
        <div>
          <label for="name">Dein Name</label>
          <input type="text" id="name" maxlength="20" autocomplete="nickname" placeholder="z. B. Lena" value="${esc(ui.homeName)}">
        </div>
        <div>
          <label for="code">Spiel-Code</label>
          <input type="text" id="code" class="code-input" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ABCD" value="${esc(ui.homeCode)}">
        </div>
        <button class="block" data-act="join" ${ui.busy ? 'disabled' : ''}>Spiel beitreten</button>
        <div class="or">— oder —</div>
        <button class="block ghost" data-act="create" ${ui.busy ? 'disabled' : ''}>🌙 Neues Spiel erstellen</button>
        ${ui.error ? `<div class="error">${esc(ui.error)}</div>` : ''}
        ${connected ? '' : '<p class="muted small center pulse">Verbinde mit dem Server…</p>'}
      </div>
      <p class="muted small center">Alle Spieler öffnen diese Seite auf ihrem Handy und treten mit dem Code bei.</p>`;
  }

  // ----- Lobby -----
  function viewLobby() {
    const s = state;
    const me = s.you;
    const n = s.players.length;
    const link = `${location.origin}/?code=${s.code}`;
    const special = s.roleOrder.filter((k) => k !== 'dorfbewohner').reduce((a, k) => a + (s.settings.roles[k] || 0), 0);
    const villagers = Math.max(0, n - special);

    const players = s.players.map((p) => `
      <li>
        <span class="dot ${p.connected ? '' : 'off'}"></span>
        <span class="name">${esc(p.name)}</span>
        ${p.isHost ? '<span class="tag">👑 Host</span>' : ''}
        ${p.isYou ? '<span class="tag">Du</span>' : ''}
        ${me.isHost && !p.isYou ? `<button class="ghost small" data-act="kick" data-id="${p.id}" title="Entfernen">✕</button>` : ''}
      </li>`).join('');

    const roleRows = s.roleOrder.map((k) => {
      const r = s.roles[k];
      const count = k === 'dorfbewohner' ? villagers : s.settings.roles[k] || 0;
      const max = r.unique ? 1 : Math.max(1, n - 1);
      const ctrl = me.isHost && k !== 'dorfbewohner'
        ? `<div class="counter">
             <button class="ghost" data-act="role" data-role="${k}" data-d="-1" ${count <= 0 ? 'disabled' : ''}>−</button>
             <b>${count}</b>
             <button class="ghost" data-act="role" data-role="${k}" data-d="1" ${count >= max ? 'disabled' : ''}>+</button>
           </div>`
        : `<div class="counter"><b>${count}</b></div>`;
      return `
        <div class="role-row">
          <div class="ri">${r.icon}</div>
          <div class="rn" data-act="roleinfo" data-role="${k}">${esc(k === 'werwolf' ? r.plural : r.name)} <span class="muted small">ⓘ</span>${ui.roleInfo === k ? `<small>${esc(r.desc)}</small>` : ''}</div>
          ${ctrl}
        </div>`;
    }).join('');

    const toggle = (key, title, sub) => `
      <div class="toggle ${me.isHost ? '' : 'disabled'}" ${me.isHost ? `data-act="setting" data-key="${key}"` : ''}>
        <div class="txt">${title}<small>${sub}</small></div>
        <div class="switch ${s.settings[key] ? 'on' : ''}"></div>
      </div>`;

    return `
      ${topbar('🐺 Lobby')}
      <div class="card code-card">
        <div class="muted small">Spiel-Code</div>
        <div class="code-big">${s.code}</div>
        <img class="qr" alt="QR-Code zum Beitreten" src="/qr.svg?d=${encodeURIComponent(link)}">
        <button class="ghost small" data-act="share" data-link="${esc(link)}">🔗 Einladungslink teilen</button>
      </div>

      <div class="card">
        <h2>Spieler (${n})</h2>
        <ul class="plist">${players}</ul>
      </div>

      <div class="card">
        <div class="row" style="margin-bottom:10px">
          <h2 class="grow" style="margin:0">Rollen</h2>
          ${me.isHost
            ? `<button class="small ${s.settings.autoRoles ? '' : 'ghost'}" data-act="autoroles">${s.settings.autoRoles ? '✨ Automatisch' : '✨ Vorschlag'}</button>`
            : (s.settings.autoRoles ? '<span class="tag">Automatisch</span>' : '')}
        </div>
        <div class="roles">${roleRows}</div>
        <p class="muted small" style="margin-top:10px">Tippe auf eine Rolle für die Beschreibung. Freie Plätze werden mit Dorfbewohnern aufgefüllt.</p>
      </div>

      <div class="card">
        <h2>Regeln</h2>
        ${toggle('revealRoles', 'Rollen der Toten aufdecken', 'Wer stirbt, dessen Rolle wird verkündet.')}
        ${toggle('deadSeeAll', 'Tote sehen alle Rollen', 'Tote Spieler sehen als Geist, wer was ist – Psst!')}
        ${toggle('harlotDiesAtWolf', 'Dorfnutte stirbt beim Werwolf', 'Schläft sie bei einem Werwolf, wird sie gefressen.')}
        <div class="setting-block">
          <div class="txt">🗳️ Abstimmung<small>${{
            anonymous: 'Während der Abstimmung sieht niemand etwas. Danach wird aufgedeckt, wer wen gewählt hat.',
            count: 'Während der Abstimmung sieht man nur die Stimmenzahl. Danach wird aufgedeckt, wer wen gewählt hat.',
            open: 'Alle sehen live, wer wen wählt.',
          }[s.settings.voteMode] || ''}</small></div>
          <div class="seg ${me.isHost ? '' : 'disabled'}">
            ${[['anonymous', '🕶️ Anonym'], ['count', '🔢 Nur Anzahl'], ['open', '👀 Offen']].map(([k, label]) => `
              <button class="${s.settings.voteMode === k ? 'on' : ''}" ${me.isHost ? `data-act="voteMode" data-mode="${k}"` : 'disabled'}>${label}</button>`).join('')}
          </div>
        </div>
      </div>

      ${me.isHost
        ? `<button class="block" data-act="start" ${s.startError ? 'disabled' : ''}>🌙 Spiel starten</button>
           ${s.startError ? `<p class="error center">${esc(s.startError)}</p>` : ''}`
        : '<p class="center muted pulse">Warte, bis der Host das Spiel startet…</p>'}
      <p class="muted small center" style="margin-top:14px">
        Niemand muss Erzähler sein: Alle Ansagen und Todesfälle erscheinen auf jedem Handy, wer dran ist, dessen Handy vibriert,
        und bei Sonnenaufgang vibrieren alle. Optional liest ein Gerät mit 🔊 die Ansagen laut vor.
      </p>`;
  }

  // ----- Rolle ansehen -----
  function roleCard(open) {
    const r = state.you.role;
    const wolf = r && r.key === 'werwolf';
    const pack = state.you.pack && state.you.pack.length
      ? `<p><b>Dein Rudel:</b> ${state.you.pack.map(esc).join(', ')}</p>` : '';
    return `
      <div class="rolecard ${open ? 'open' : ''}" data-act="flip">
        <div class="inner">
          <div class="face front">
            <div class="sigil">🌕</div>
            <h2>Deine Rolle</h2>
            <p class="muted">Tippe, um sie anzusehen.<br>Lass niemanden mitgucken!</p>
          </div>
          <div class="face back ${wolf ? 'wolf' : ''}">
            <div class="big">${r ? r.icon : '?'}</div>
            <h2>${r ? esc(r.name) : ''}</h2>
            <p>${r ? esc(r.desc) : ''}</p>
            ${pack}
          </div>
        </div>
      </div>`;
  }

  function viewReveal() {
    const pr = state.prompt;
    const ready = pr && pr.acted;
    return `
      ${topbar('🐺 Deine Rolle')}
      ${roleCard(ui.peek)}
      ${pr && !ready
        ? '<button class="block" data-act="ready">✅ Ich habe meine Rolle gesehen</button>'
        : `<p class="center muted pulse">Warte auf die anderen… (${state.readyCount ?? 0}/${state.players.length})</p>`}
      ${state.you.isHost ? '<p class="center"><button class="ghost small" data-act="skip">Nicht warten – jetzt starten</button></p>' : ''}`;
  }

  // ----- Spiel -----
  function viewGame() {
    const s = state;
    const me = s.you;
    const night = s.phase === 'night';
    const title = night ? `🌙 Nacht ${s.nightNum}` : `☀️ Tag ${s.dayNum}`;
    let main = '';

    if (s.prompt) main = viewPrompt(s.prompt);
    else if (!me.alive) {
      main = `<div class="card sleep">
        <div class="zz">👻</div>
        <h2>Du bist tot</h2>
        <p class="muted">Du darfst nicht mehr mitreden oder Hinweise geben.${s.settings.deadSeeAll ? ' Als Geist siehst du jetzt alle Rollen.' : ''}</p>
      </div>`;
    } else if (night) {
      main = `<div class="card sleep">
        <div class="zz">😴</div>
        <h2>Augen zu!</h2>
        <p class="muted">Du schläfst. Wenn du dran bist, vibriert dein Handy kurz. Bei Sonnenaufgang vibriert es lang und spielt einen Ton – dann dürfen alle die Augen öffnen.</p>
      </div>`;
    } else if (s.step === 'discussion') {
      main = `<div class="card">
        <h2>🗣️ Diskussion</h2>
        <p>Die Lebenden diskutieren. Die Abstimmung startet, sobald die Mehrheit bereit ist.</p>
      </div>`;
    } else if (s.vote) {
      main = `<div class="card"><h2>⚖️ Abstimmung läuft</h2><p class="muted">Die Lebenden stimmen ab.</p></div>`;
    }

    // Direkt nach der Abstimmung: Ergebnis prominent oben zeigen
    const votesFirst = !night && !s.vote && (s.voteHistory || []).some((r) => r.day === s.dayNum);
    // Auch ein toter Host muss das Spiel weiterleiten können
    if (s.step === 'discussion' && !s.prompt && me.isHost && !me.alive) {
      main += '<button class="block" data-act="startVote">⚖️ Abstimmung starten</button>';
    }
    if (s.vote && me.isHost) {
      main += `<p class="center"><button class="ghost small" data-act="endVote">Abstimmung jetzt beenden</button></p>`;
    }

    return `
      ${topbar(title)}
      ${ui.peek ? secretPanel() : ''}
      ${narrator()}
      ${s.stepLabel && night ? `<div class="stepline">${esc(s.stepLabel)}…</div>` : ''}
      ${!night ? viewNews() : ''}
      ${main}
      ${votesFirst ? viewVotes() : ''}
      ${viewPlayers()}
      ${votesFirst ? '' : viewVotes()}
      ${viewLog()}`;
  }

  function viewNews() {
    const n = state.news;
    if (!n) return '';
    const rows = n.items.map((it) => {
      if (!it.id) return `<li class="news-info">ℹ️ ${esc(it.text)}</li>`;
      return `<li class="${it.isYou ? 'news-you' : ''}">
        <span class="nk">💀</span>
        <span class="nt"><b>${esc(it.name)}</b>${it.isYou ? ' (du)' : ''} ${esc(it.how)}${it.role ? `<small>${esc(roleLabel(it.role))}</small>` : ''}</span>
      </li>`;
    }).join('');
    return `<div class="card news">
      <h2>☀️ Was seit gestern Nacht geschah</h2>
      <ul>
        ${n.quiet ? '<li class="news-info">🌅 In der Nacht ist niemand gestorben.</li>' : ''}
        ${rows || (n.quiet ? '' : '<li class="news-info pulse">Wird gleich verkündet…</li>')}
      </ul>
    </div>`;
  }

  // Alles, was nur DU wissen darfst – erscheint nur, wenn du aktiv auf 👁 tippst
  function secretPanel() {
    const me = state.you;
    const r = me.role;
    if (!r) return '';
    const li = [];
    if (me.origRole) li.push(`Früher warst du ${esc(me.origRole.icon)} ${esc(me.origRole.name)}.`);
    for (const n of me.notices || []) li.push(`<b>${esc(n)}</b>`);
    if (me.pack && me.pack.length) li.push(`🐺 Dein Rudel: ${me.pack.map(esc).join(', ')}`);
    if (me.pack && !me.pack.length && r.key === 'werwolf') li.push('🐺 Du bist der einzige Werwolf.');
    if (me.lover) li.push(`💞 Du bist verliebt in ${esc(me.lover.name)}.`);
    if (me.lovers) li.push(`💘 Du hast ${me.lovers.map(esc).join(' und ')} verliebt.`);
    if (me.potions) li.push(`🧪 Heiltrank: ${me.potions.heal ? 'noch da' : 'verbraucht'} · Gifttrank: ${me.potions.poison ? 'noch da' : 'verbraucht'}`);
    if (me.model) li.push(`🧒 Dein Vorbild: ${esc(me.model.name)}${me.model.alive ? '' : ' (tot)'}`);
    if (me.lives !== null && me.lives !== undefined) li.push(`👴 Extraleben gegen Wölfe: ${me.lives ? 'noch da' : 'verbraucht'}`);
    if (me.known && me.known.length) li.push(`🔮 Deine Visionen: ${me.known.map((k) => `${esc(k.name)} = ${esc(roleLabel(k.role))}`).join(', ')}`);
    return `<div class="card secret ${r.key === 'werwolf' ? 'wolf' : ''}" data-act="peek">
      <div class="row"><div class="secret-icon">${r.icon}</div>
        <div class="grow"><div class="muted small">Deine Rolle</div><h2 style="margin:0">${esc(r.name)}</h2></div>
        <span class="muted small">tippen zum Verbergen</span></div>
      <p class="small" style="margin-top:10px">${esc(r.desc)}</p>
      ${li.length ? `<ul class="secret-list">${li.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}
    </div>`;
  }

  function narrator() {
    const n = state.narration;
    if (!n) return '';
    return `<div class="narrator ${ui.freshNarration ? 'fresh' : ''}">${esc(n.text)}</div>`;
  }

  function choiceGrid(choices, { selected = [], markers = {}, counts = {} } = {}) {
    return `<div class="choices">${choices.map((id) => {
      const p = P(id);
      const sel = selected.includes(id);
      const m = markers[id] || [];
      const c = counts[id] || 0;
      return `<button class="choice ${sel ? 'sel' : ''} ${m.length ? 'wolfpick' : ''}" data-act="choose" data-id="${id}">
        <span>${esc(p ? p.name : '?')}${p && p.isYou ? ' (du)' : ''}</span>
        ${m.length ? `<span class="meta">🐺 ${m.map(esc).join(', ')}</span>` : ''}
        ${c ? `<span class="count">${c}</span>` : ''}
      </button>`;
    }).join('')}</div>`;
  }

  function secondsLeft(ts) {
    return ts ? Math.max(0, Math.ceil((ts - Date.now()) / 1000)) : 0;
  }

  function viewPrompt(pr) {
    if (pr.kind === 'info') {
      return `<div class="card prompt">
        <h2>${esc(pr.title)}</h2>
        <p style="font-size:1.1rem">${esc(pr.text)}</p>
        ${pr.acted
          ? '<p class="muted pulse">Warte auf deinen Partner…</p>'
          : `<button class="block" data-act="confirm">${esc(pr.confirmLabel || 'OK')}</button>`}
      </div>`;
    }

    if (pr.kind === 'select') {
      const ok = ui.sel.length >= pr.min;
      return `<div class="card prompt">
        <h2>${esc(pr.title)}</h2>
        <p class="muted">${esc(pr.text)}</p>
        ${choiceGrid(pr.choices, { selected: ui.sel })}
        <button class="block" data-act="submitSelect" ${ok ? '' : 'disabled'}>${esc(pr.confirmLabel)}${pr.max > 1 ? ` (${ui.sel.length}/${pr.max})` : ''}</button>
        ${pr.allowNone ? `<button class="block ghost" style="margin-top:10px" data-act="selectNone">${esc(pr.noneLabel)}</button>` : ''}
      </div>`;
    }

    if (pr.kind === 'live') {
      const markers = {};
      for (const v of pr.votes) if (!v.you) (markers[v.target] = markers[v.target] || []).push(v.voter);
      const voted = pr.votes.length;
      let status;
      if (pr.agreed) status = `<p class="center" style="color:var(--good)"><b>Ihr seid euch einig: ${esc(pname(pr.selected))}</b></p>`;
      else if (pr.deadline) status = `<p class="center" style="color:var(--danger)">Ihr seid uneinig! Noch ${secondsLeft(pr.deadline)} s, dann entscheidet die Mehrheit.</p>`;
      else status = `<p class="center muted">${voted}/${pr.packSize} Wölfe haben gewählt.</p>`;
      return `<div class="card prompt">
        <h2>${esc(pr.title)}</h2>
        <p class="muted">${esc(pr.text)}</p>
        ${choiceGrid(pr.choices, { selected: pr.selected ? [pr.selected] : [], markers })}
        ${status}
      </div>`;
    }

    if (pr.kind === 'witch') {
      const victim = pr.victim
        ? `<div class="victim">🐺 Die Werwölfe haben <b>${esc(pr.victim.name)}</b> ausgewählt.</div>`
        : '<div class="victim">Heute Nacht haben die Werwölfe niemanden angegriffen.</div>';
      const heal = pr.canHeal
        ? `<div class="toggle" data-act="heal">
             <div class="txt">💚 Heiltrank benutzen<small>${esc(pr.victim.name)} wird gerettet.</small></div>
             <div class="switch ${ui.heal ? 'on' : ''}"></div>
           </div>`
        : `<p class="muted small">💚 Heiltrank: ${pr.hasHeal ? 'nicht nötig' : 'schon verbraucht'}</p>`;
      const poison = pr.canPoison
        ? `<p class="small muted">Tippe einen Spieler an, um ihn zu vergiften (nochmal tippen zum Abwählen).</p>
           ${choiceGrid(pr.choices, { selected: ui.poison ? [ui.poison] : [] })}`
        : '<p class="muted small">Gifttrank: schon verbraucht</p>';
      let summary = [];
      if (ui.heal) summary.push(`${pr.victim.name} heilen`);
      if (ui.poison) summary.push(`${pname(ui.poison)} vergiften`);
      return `<div class="card prompt">
        <h2>${esc(pr.title)}</h2>
        ${victim}
        <div class="witch-opt">${heal}</div>
        <div class="witch-opt"><h3>☠️ Gifttrank</h3>${poison}</div>
        <button class="block" style="margin-top:14px" data-act="witchDone">${summary.length ? esc(summary.join(' & ')) : 'Nichts tun – weiterschlafen'}</button>
      </div>`;
    }

    if (pr.kind === 'discuss') {
      const d = state.discussion || { ready: 0, total: 0, need: 0 };
      return `<div class="card">
        <h2>🗣️ Diskussion</h2>
        <p>Wer ist verdächtig? Besprecht euch. Wenn du abstimmen willst, tippe auf „Bereit“ – sobald die Mehrheit bereit ist, startet die Abstimmung.</p>
        <button class="block ${pr.acted ? 'ghost' : ''}" data-act="discussReady">${pr.acted ? '↩️ Doch noch nicht bereit' : '✋ Bereit zur Abstimmung'}</button>
        <p class="center muted small" style="margin-top:10px">${d.ready}/${d.total} bereit – ab ${d.need} geht es los</p>
        ${state.you.isHost ? '<p class="center"><button class="ghost small" data-act="startVote">Abstimmung sofort starten</button></p>' : ''}
      </div>`;
    }

    if (pr.kind === 'vote') {
      const v = state.vote;
      const counts = v ? v.counts : {};
      const done = v ? v.done : 0;
      const total = v ? v.voters.length : 0;
      const modeHint = v && v.mode === 'anonymous'
        ? '🕶️ Geheime Abstimmung: niemand sieht, wer wen wählt – erst danach wird aufgedeckt.'
        : v && v.mode === 'count' ? '🔢 Man sieht nur, wie viele Stimmen jemand hat – wer wen gewählt hat, kommt danach raus.' : '👀 Offene Abstimmung: alle sehen live, wer wen wählt.';
      return `<div class="card prompt">
        <h2>${esc(pr.title)}</h2>
        <p class="muted">Tippe auf den Spieler, den du hängen willst. Du kannst deine Stimme ändern, bis alle abgestimmt haben.</p>
        <p class="small">${modeHint}</p>
        ${v && v.bonus ? `<p class="small">🐦‍⬛ Der Rabe gibt ${esc(v.bonus.name)} 2 Stimmen extra.</p>` : ''}
        ${choiceGrid(pr.choices, { selected: pr.selected ? [pr.selected] : [], counts })}
        <button class="block ${pr.selected === 'none' ? '' : 'ghost'}" data-act="abstain">🤐 Enthalten</button>
        <p class="center muted small" style="margin-top:10px">
          ${done}/${total} haben abgestimmt${v && v.closing ? ` – Ergebnis in ${secondsLeft(v.closing)} s` : ''}
        </p>
      </div>`;
    }
    return '';
  }

  function viewPlayers() {
    const s = state;
    const v = s.vote;
    const votesFor = {};
    if (v) for (const [voter, t] of Object.entries(v.votes)) if (t !== 'none') (votesFor[t] = votesFor[t] || []).push(pname(voter));
    const voteCounts = v ? v.counts : {};
    // Private Infos (Rudel, Verliebte, Visionen) nur beim aktiven Nachschauen,
    // als Toter oder am Spielende – sonst verrät ein Blick aufs Handy die Rolle.
    const showSecret = ui.peek || !s.you.alive || s.phase === 'end';
    const cards = s.players.map((p) => {
      const shownRole = showSecret ? p.role : p.publicRole;
      const r = shownRole ? roleLabel(shownRole) : '';
      const vf = votesFor[p.id] || [];
      const vc = voteCounts[p.id] || 0;
      return `<div class="pcard ${p.alive ? '' : 'dead'} ${p.isYou ? 'you' : ''} ${p.winner ? 'win' : ''}">
        <span class="dot ${p.connected ? '' : 'off'}" title="${p.connected ? 'online' : 'offline'}"></span>
        <div class="pn">${p.alive ? '' : '💀 '}${esc(p.name)}${p.lover && showSecret ? ' 💞' : ''}</div>
        <div class="pr">${p.isYou && !ui.peek && s.phase !== 'end' ? '<span class="youchip" data-act="peek">👁 Rolle zeigen</span>' : esc(r) || (p.isHost ? '👑 Host' : '&nbsp;')}</div>
        ${vc ? `<div class="votes"><span class="vcount">${vc}×</span> ${vf.map(esc).join(', ')}</div>` : ''}
      </div>`;
    }).join('');
    return `<div class="card"><h3>Dorfbewohner</h3><div class="grid">${cards}</div></div>`;
  }

  // Wer hat wen gewählt? Alle Abstimmungen, die neueste oben
  function viewVotes() {
    const hist = state.voteHistory || [];
    if (!hist.length) return '';
    const latestOpen = state.phase === 'day' && !state.vote;
    const items = hist.map((r, i) => ({ r, i })).reverse().map(({ r, i }) => {
      const cnt = r.result.count ? ` (${r.result.count} ${r.result.count === 1 ? 'Stimme' : 'Stimmen'})` : '';
      const res = r.result.kind === 'lynch'
        ? `⚰️ ${esc(r.result.name)} gehängt${cnt}`
        : r.result.kind === 'runoff' ? '⚖️ Gleichstand → Stichwahl'
          : r.result.kind === 'tie' ? '⚖️ Erneuter Gleichstand – niemand gehängt'
            : '🤷 Niemand gehängt';
      const rows = r.targets.map((t) => {
        const who = [...t.voters.map(esc), ...(t.raven ? ['🐦‍⬛ Rabe (+2)'] : [])];
        return `<li><b>${esc(t.name)}</b> <span class="vcount">${t.count}×</span>
          ${who.length ? `<br><span class="muted small">← ${who.join(', ')}</span>` : ''}</li>`;
      }).join('');
      const extra = [
        r.abstain.length ? `<li class="muted small">🤐 Enthalten: ${r.abstain.map(esc).join(', ')}</li>` : '',
        r.missing.length ? `<li class="muted small">⏳ Nicht abgestimmt: ${r.missing.map(esc).join(', ')}</li>` : '',
      ].join('');
      const open = latestOpen && i === hist.length - 1 && r.day === state.dayNum;
      return `<details class="vote-rec" ${open ? 'open' : ''}>
        <summary>Tag ${r.day}${r.round > 1 ? ' · Stichwahl' : ''}: ${res}</summary>
        <ul class="vote-list">${rows}${extra}</ul>
      </details>`;
    }).join('');
    return `<div class="card"><h3>🗳️ Wer hat wen gewählt?</h3>${items}</div>`;
  }

  function viewLog() {
    const items = state.log.slice().reverse();
    if (!items.length) return '';
    return `<div class="card"><details ${state.phase === 'end' ? 'open' : ''}>
      <summary>📖 Chronik</summary>
      <ul class="log" style="margin-top:8px">${items.map((l) => `<li class="${l.kind}">${esc(l.text)}</li>`).join('')}</ul>
    </details></div>`;
  }

  function viewEnd() {
    const w = state.winner || {};
    const icon = { village: '🏡', wolf: '🐺', lovers: '💞', narr: '🃏', none: '🪦' }[w.team] || '🏁';
    const won = state.players.find((p) => p.isYou && p.winner);
    return `
      ${topbar('🏁 Spielende')}
      <div class="end-hero">
        <div class="big">${icon}</div>
        <h1>${esc(w.title || 'Spielende')}</h1>
        <p>${esc(w.text || '')}</p>
        <p><span class="badge">${won ? '🎉 Du hast gewonnen!' : '😢 Du hast verloren'}</span></p>
      </div>
      ${viewNews()}
      ${viewPlayers()}
      ${viewVotes()}
      ${viewLog()}
      ${state.you.isHost
        ? '<button class="block" data-act="toLobby">🔁 Neue Runde (zurück zur Lobby)</button>'
        : '<p class="center muted">Der Host kann eine neue Runde starten.</p>'}`;
  }

  function viewMenu() {
    const s = state;
    const me = s.you;
    const inGame = s.phase !== 'lobby';
    return `<div class="sheet-back" data-act="closeMenu">
      <div class="sheet stack" data-stop="1">
        <h2>Menü</h2>
        <div class="toggle" data-act="speaker">
          <div class="txt">🔊 Erzähler-Stimme auf diesem Gerät<small>Liest alle Ansagen laut vor. Am besten nur auf einem Gerät einschalten.</small></div>
          <div class="switch ${speakerOn() ? 'on' : ''}"></div>
        </div>
        <button class="ghost block small" data-act="testVoice">Stimme testen</button>
        <div class="toggle" data-act="sfx">
          <div class="txt">🎵 Geräusche auf diesem Gerät<small>Wolfsheulen, Hexenkessel, quietschendes Bett … Am besten auf demselben Gerät wie die Stimme.</small></div>
          <div class="switch ${sfxOn() ? 'on' : ''}"></div>
        </div>
        <button class="ghost block small" data-act="testSfx">Geräusche testen</button>
        <div class="toggle" data-act="vibrate">
          <div class="txt">📳 Vibrieren, wenn ich dran bin</div>
          <div class="switch ${vibrateOn() ? 'on' : ''}"></div>
        </div>
        <div class="toggle" data-act="chime">
          <div class="txt">🔔 Ton bei Sonnenaufgang<small>Damit alle wissen, dass sie die Augen öffnen dürfen (iPhones können nicht vibrieren).</small></div>
          <div class="switch ${chimeOn() ? 'on' : ''}"></div>
        </div>
        ${me.isHost && s.canSkip ? '<button class="ghost block" data-act="skip">⏭️ Aktuellen Schritt überspringen<br><small class="muted">falls jemand nicht reagiert</small></button>' : ''}
        ${me.isHost && inGame ? '<button class="ghost block" data-act="toLobby">🔁 Spiel abbrechen → Lobby</button>' : ''}
        <button class="danger block" data-act="leave">Spiel verlassen</button>
        <button class="block" data-act="closeMenu">Schließen</button>
      </div>
    </div>`;
  }

  // ---------- Klicks ----------
  document.addEventListener('click', async (e) => {
    speech.unlock();
    unlockAudio();
    const el = e.target.closest('[data-act]');
    if (!el) return;
    if (el.classList.contains('sheet-back') && e.target.closest('[data-stop]')) return;
    const a = el.dataset.act;
    const pr = state && state.prompt;

    switch (a) {
      case 'create':
      case 'join': {
        const name = document.getElementById('name').value.trim();
        const code = document.getElementById('code').value.trim().toUpperCase();
        ui.homeName = name;
        ui.homeCode = code;
        if (!name) { ui.error = 'Bitte gib deinen Namen ein.'; return render(); }
        if (a === 'join' && code.length !== 4) { ui.error = 'Bitte gib den 4-stelligen Code ein.'; return render(); }
        store.set('ww_name', name);
        ui.busy = true; ui.error = null; render();
        const res = await emit(a, { name, code });
        ui.busy = false;
        if (res.error) { ui.error = res.error; return render(); }
        saveSession(res.code, res.token);
        break;
      }
      case 'speaker': {
        store.set('ww_speaker', !speakerOn());
        if (speakerOn()) { speech.unlocked = false; speech.unlock(); toast('Dieses Gerät liest jetzt die Ansagen vor.'); }
        else if ('speechSynthesis' in window) speechSynthesis.cancel();
        render();
        break;
      }
      case 'testVoice':
        if (!speakerOn()) store.set('ww_speaker', true);
        speech.speak('Willkommen in unserem kleinen Dorf. Ich bin euer Erzähler. Und ich fürchte, nicht alle von euch werden diese Geschichte überleben.');
        render();
        break;
      case 'vibrate':
        store.set('ww_vibrate', !vibrateOn());
        if (vibrateOn() && navigator.vibrate) navigator.vibrate(100);
        render();
        break;
      case 'sfx':
        store.set('ww_sfx', !sfxOn());
        if (sfxOn()) playSfx('howl');
        render();
        break;
      case 'testSfx': {
        if (!sfxOn()) store.set('ww_sfx', true);
        const demo = ['howl', 'witch', 'bed', 'seer', 'raven', 'shield', 'bell'];
        demo.reduce((t, name) => {
          setTimeout(() => playSfx(name), t);
          return t + window.WerwolfSFX.DURATION[name] + 300;
        }, 0);
        toast('🐺 Werwolf · 🧪 Hexe · 💋 Bett · 🔮 Seherin · 🐦‍⬛ Rabe · 🛡️ Schild · 🔔 Totenglocke');
        render();
        break;
      }
      case 'chime':
        store.set('ww_chime', !chimeOn());
        chime();
        render();
        break;
      case 'menu': ui.menu = true; render(); break;
      case 'closeMenu': ui.menu = false; render(); break;
      case 'leave':
        if (!confirm('Willst du das Spiel wirklich verlassen?')) return;
        await emit('leave', {});
        ui.menu = false;
        clearSession();
        render();
        break;
      case 'share': {
        const link = el.dataset.link;
        if (navigator.share) {
          try { await navigator.share({ title: 'Werwolf', text: `Spiel mit! Code: ${state.code}`, url: link }); } catch { /* abgebrochen */ }
        } else {
          try { await navigator.clipboard.writeText(link); toast('Link kopiert!'); } catch { toast(link); }
        }
        break;
      }
      case 'kick':
        if (confirm(`${pname(el.dataset.id)} entfernen?`)) host('kick', { id: el.dataset.id });
        break;
      case 'role': {
        const k = el.dataset.role;
        const val = (state.settings.roles[k] || 0) + Number(el.dataset.d);
        host('settings', { roles: { [k]: val } });
        break;
      }
      case 'roleinfo': ui.roleInfo = ui.roleInfo === el.dataset.role ? null : el.dataset.role; render(); break;
      case 'autoroles': host('settings', { autoRoles: true }); break;
      case 'setting': host('settings', { [el.dataset.key]: !state.settings[el.dataset.key] }); break;
      case 'voteMode': host('settings', { voteMode: el.dataset.mode }); break;
      case 'start': host('start'); break;
      case 'skip':
        if (confirm('Aktuellen Schritt wirklich überspringen?')) { ui.menu = false; host('skip'); }
        break;
      case 'startVote': host('startVote'); break;
      case 'endVote': if (confirm('Abstimmung jetzt beenden?')) host('endVote'); break;
      case 'toLobby':
        if (state.phase === 'end' || confirm('Spiel wirklich abbrechen und zurück zur Lobby?')) { ui.menu = false; host('lobby'); }
        break;
      case 'flip': ui.peek = !ui.peek; render(); break;
      case 'peek':
        ui.peek = !ui.peek;
        render();
        clearTimeout(ui.peekTimer);
        if (ui.peek) ui.peekTimer = setTimeout(() => { ui.peek = false; render(); }, 8000);
        break;
      case 'ready':
        act({ ready: true });
        ui.peek = false;
        break;
      case 'confirm': act({ confirm: true }); break;
      case 'discussReady': act({ ready: !(pr && pr.acted) }); break;
      case 'choose': {
        if (!pr) return;
        const id = el.dataset.id;
        if (pr.kind === 'live' || pr.kind === 'vote') { act({ target: id }); return; }
        if (pr.kind === 'witch') { ui.poison = ui.poison === id ? null : id; return render(); }
        if (pr.kind === 'select') {
          if (ui.sel.includes(id)) ui.sel = ui.sel.filter((x) => x !== id);
          else if (pr.max === 1) ui.sel = [id];
          else if (ui.sel.length < pr.max) ui.sel = [...ui.sel, id];
          render();
        }
        break;
      }
      case 'submitSelect':
        if (!pr) return;
        if (pr.max > 1) act({ targets: ui.sel });
        else act({ target: ui.sel[0] });
        break;
      case 'selectNone': act({ target: null }); break;
      case 'abstain': act({ target: null }); break;
      case 'heal': ui.heal = !ui.heal; render(); break;
      case 'witchDone': {
        const parts = [];
        if (ui.heal) parts.push('heilen');
        if (ui.poison) parts.push(`${pname(ui.poison)} vergiften`);
        if (parts.length && !confirm(`Sicher? (${parts.join(' & ')}) – jeder Trank geht nur einmal.`)) return;
        act({ heal: ui.heal, poison: ui.poison });
        break;
      }
      default:
        break;
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'name') ui.homeName = e.target.value;
    if (e.target.id === 'code') { e.target.value = e.target.value.toUpperCase(); ui.homeCode = e.target.value; }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !state && (e.target.id === 'name' || e.target.id === 'code')) {
      const btn = document.querySelector(ui.homeCode.length === 4 ? '[data-act=join]' : '[data-act=create]');
      if (btn) btn.click();
    }
  });

  // Countdown-Anzeigen aktualisieren
  setInterval(() => {
    if (!state) return;
    const pr = state.prompt;
    if ((pr && pr.deadline) || (state.vote && state.vote.closing)) render();
  }, 1000);

  render();
})();
