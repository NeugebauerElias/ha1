'use strict';

const path = require('path');
const http = require('http');
const os = require('os');
const crypto = require('crypto');
const express = require('express');
const { Server } = require('socket.io');
const QRCode = require('qrcode');
const { Game, MAX_PLAYERS } = require('./game');

const PORT = Number(process.env.PORT) || 3000;
// Nur für Tests: verkürzt alle Wartezeiten des Erzählers (z.B. 0.05)
const SPEED = Number(process.env.WERWOLF_SPEED) || 1;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { pingInterval: 10000, pingTimeout: 20000 });

app.use(express.static(path.join(__dirname, 'public')));

app.get('/qr.svg', async (req, res) => {
  const data = String(req.query.d || '').slice(0, 300);
  if (!data) return res.status(400).end();
  try {
    const svg = await QRCode.toString(data, { type: 'svg', margin: 1, color: { dark: '#000000', light: '#ffffff' } });
    res.type('image/svg+xml').set('Cache-Control', 'public, max-age=86400').send(svg);
  } catch {
    res.status(500).end();
  }
});

app.get('/healthz', (req, res) => res.json({ ok: true, games: games.size }));

/** @type {Map<string, Game>} */
const games = new Map();

function send(player, event, payload) {
  if (player.socketId) io.to(player.socketId).emit(event, payload);
}

function newCode() {
  for (;;) {
    let c = '';
    for (let i = 0; i < 4; i++) c += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)];
    if (!games.has(c)) return c;
  }
}

function cleanName(name) {
  return String(name || '').replace(/\s+/g, ' ').trim().slice(0, 20);
}

io.on('connection', (socket) => {
  let game = null;
  let player = null;

  function bind(g, p) {
    if (game && player && (game !== g || player !== p) && player.socketId === socket.id) {
      player.socketId = null;
      game.setConnected(player, false);
    }
    // Ein Spieler kann nur ein Gerät gleichzeitig nutzen
    if (p.socketId && p.socketId !== socket.id) {
      io.to(p.socketId).emit('replaced', {});
    }
    game = g;
    player = p;
    p.socketId = socket.id;
    g.setConnected(p, true);
    return { ok: true, code: g.code, token: p.token };
  }

  socket.on('create', (data, ack) => {
    if (typeof ack !== 'function') return;
    const name = cleanName(data && data.name);
    if (!name) return ack({ error: 'Bitte gib einen Namen ein.' });
    const code = newCode();
    const g = new Game(code, { send, speed: SPEED });
    games.set(code, g);
    const p = g.addPlayer(name);
    ack(bind(g, p));
  });

  socket.on('join', (data, ack) => {
    if (typeof ack !== 'function') return;
    const code = String((data && data.code) || '').toUpperCase().trim();
    const name = cleanName(data && data.name);
    const g = games.get(code);
    if (!g) return ack({ error: `Kein Spiel mit dem Code „${code}“ gefunden.` });
    if (!name) return ack({ error: 'Bitte gib einen Namen ein.' });
    const existing = g.players.find((p) => p.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      // Gleicher Name & nicht verbunden → als dieser Spieler wieder einsteigen (z.B. Handy gewechselt)
      if (!existing.connected) return ack(bind(g, existing));
      return ack({ error: 'Dieser Name ist schon vergeben.' });
    }
    if (g.phase !== 'lobby') return ack({ error: 'Das Spiel läuft bereits.' });
    if (g.players.length >= MAX_PLAYERS) return ack({ error: 'Das Spiel ist voll.' });
    const p = g.addPlayer(name);
    ack(bind(g, p));
  });

  socket.on('resume', (data, ack) => {
    if (typeof ack !== 'function') return;
    const g = games.get(String((data && data.code) || '').toUpperCase());
    const p = g && g.byToken(String((data && data.token) || ''));
    if (!g || !p) return ack({ error: 'gone' });
    ack(bind(g, p));
  });

  socket.on('host', (data, ack) => {
    const reply = typeof ack === 'function' ? ack : () => {};
    if (!game || !player) return reply({ error: 'Nicht verbunden.' });
    reply(game.hostCommand(player, data && data.cmd, (data && data.args) || {}));
  });

  socket.on('action', (data) => {
    if (game && player) game.handleAction(player, data || {});
  });

  socket.on('leave', (data, ack) => {
    if (game && player) {
      if (game.phase === 'lobby') {
        game.removePlayer(player.id);
      } else {
        player.socketId = null;
        game.setConnected(player, false);
      }
      if (!game.players.length) {
        game.resetState();
        games.delete(game.code);
      }
    }
    game = null;
    player = null;
    if (typeof ack === 'function') ack({ ok: true });
  });

  socket.on('disconnect', () => {
    if (game && player && player.socketId === socket.id) {
      player.socketId = null;
      game.setConnected(player, false);
    }
  });
});

// Verlassene Spiele aufräumen
setInterval(() => {
  const now = Date.now();
  for (const [code, g] of games) {
    const anyone = g.players.some((p) => p.connected);
    const idle = now - g.lastActivity;
    if ((!anyone && idle > 30 * 60 * 1000) || idle > 12 * 60 * 60 * 1000) {
      g.resetState();
      games.delete(code);
    }
  }
}, 5 * 60 * 1000).unref();

server.listen(PORT, '0.0.0.0', () => {
  console.log(`🐺 Werwolf läuft auf http://localhost:${PORT}`);
  for (const list of Object.values(os.networkInterfaces())) {
    for (const i of list || []) {
      if (i.family === 'IPv4' && !i.internal) console.log(`   Im WLAN: http://${i.address}:${PORT}`);
    }
  }
});
