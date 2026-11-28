'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { Game, suggestRoles } = require('../game');

async function until(fn, label = 'condition', ms = 3000) {
  const t0 = Date.now();
  while (!fn()) {
    if (Date.now() - t0 > ms) throw new Error(`Timeout: ${label}`);
    await new Promise((r) => setTimeout(r, 1));
  }
}

/** Erstellt ein Spiel und verteilt die Rollen fest: { Name: 'rolle' } */
async function setup(roles, settings = {}) {
  const g = new Game('TEST', { speed: 0 });
  const names = Object.keys(roles);
  for (const n of names) g.addPlayer(n);
  const counts = {};
  for (const r of Object.values(roles)) counts[r] = (counts[r] || 0) + 1;
  Object.assign(g.settings, settings);
  g.hostCommand(g.players[0], 'settings', {
    roles: { werwolf: counts.werwolf || 1, seherin: 0, hexe: 0, amor: 0, jaeger: 0, narr: 0, dorfnutte: 0 },
  });
  g.hostCommand(g.players[0], 'start');
  for (const p of g.players) {
    p.role = roles[p.name];
    p.lives = p.role === 'dorfaeltester' ? 1 : 0;
  }
  g.roleSetup = counts;
  const P = (n) => g.players.find((p) => p.name === n);
  const step = () => g.current && g.current.step;
  const act = async (name, stepName, data) => {
    await until(() => step() === stepName && g.current.actors.includes(P(name).id), `${name}@${stepName} (ist: ${step()})`);
    g.handleAction(P(name), { step: stepName, ...data });
  };
  const id = (n) => P(n).id;
  // alle bereit
  for (const n of names) await act(n, 'ready', { ready: true });
  const startVote = async () => {
    await until(() => step() === 'discussion' || g.phase === 'end', 'discussion');
    if (g.phase !== 'end') g.hostCommand(g.players.find((p) => p.id === g.hostId), 'startVote');
  };
  const voteAll = async (votes) => {
    await until(() => step() === 'vote', 'vote');
    for (const [voter, target] of Object.entries(votes)) g.handleAction(P(voter), { step: 'vote', target: target ? id(target) : null });
  };
  return { g, P, act, id, step, startVote, voteAll };
}

test('Rollenvorschlag passt zur Spielerzahl', () => {
  for (let n = 3; n <= 30; n++) {
    const r = suggestRoles(n);
    const special = Object.values(r).reduce((a, b) => a + b, 0);
    assert.ok(special <= n, `zu viele Rollen bei ${n}`);
    assert.ok(r.werwolf >= 1 && r.werwolf < n - r.werwolf);
  }
});

test('Start wird mit ungültigen Rollen verweigert', () => {
  const g = new Game('X', { speed: 0 });
  g.addPlayer('A');
  g.addPlayer('B');
  assert.match(g.hostCommand(g.players[0], 'start').error, /Mindestens/);
  g.addPlayer('C');
  g.hostCommand(g.players[0], 'settings', { roles: { werwolf: 2 } });
  assert.match(g.hostCommand(g.players[0], 'start').error, /Werwölfe/);
});

test('Werwölfe fressen, Dorf hängt den Wolf → Dorf gewinnt', async () => {
  const { g, P, act, id, startVote, voteAll } = await setup({ Anna: 'werwolf', Ben: 'dorfbewohner', Cleo: 'dorfbewohner', Dan: 'dorfbewohner' });
  await act('Anna', 'werwolf', { target: id('Ben') });
  await startVote();
  assert.equal(P('Ben').alive, false);
  await voteAll({ Anna: 'Cleo', Cleo: 'Anna', Dan: 'Anna' });
  await until(() => g.phase === 'end', 'end');
  assert.equal(g.winner.team, 'village');
  assert.equal(P('Anna').alive, false);
});

test('Wölfe müssen sich einigen; Uneinigkeit → Mehrheit entscheidet', async () => {
  const { g, P, act, id, startVote } = await setup({
    W1: 'werwolf', W2: 'werwolf', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner', D: 'dorfbewohner',
  });
  await act('W1', 'werwolf', { target: id('A') });
  await act('W2', 'werwolf', { target: id('B') });
  assert.ok(g.current.data.deadline, 'Countdown läuft');
  await act('W2', 'werwolf', { target: id('A') });
  assert.equal(g.current.data.agreed, true);
  await startVote();
  assert.equal(P('A').alive, false);
  assert.equal(P('B').alive, true);
});

test('Dorfnutte: nicht zuhause → überlebt den Angriff', async () => {
  const { P, act, id, startVote } = await setup({ W: 'werwolf', N: 'dorfnutte', A: 'dorfbewohner', B: 'dorfbewohner' });
  await act('N', 'dorfnutte', { target: id('A') });
  await act('W', 'werwolf', { target: id('N') });
  await startVote();
  assert.equal(P('N').alive, true);
  assert.equal(P('A').alive, true);
});

test('Dorfnutte: schläft beim Opfer → stirbt mit', async () => {
  const { P, act, id, startVote } = await setup({ W: 'werwolf', N: 'dorfnutte', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner' });
  await act('N', 'dorfnutte', { target: id('A') });
  await act('W', 'werwolf', { target: id('A') });
  await startVote();
  assert.equal(P('A').alive, false);
  assert.equal(P('N').alive, false);
});

test('Dorfnutte: schläft beim Werwolf → stirbt (abschaltbar)', async () => {
  let s = await setup({ W: 'werwolf', N: 'dorfnutte', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner' });
  await s.act('N', 'dorfnutte', { target: s.id('W') });
  await s.act('W', 'werwolf', { target: s.id('B') });
  await s.startVote();
  assert.equal(s.P('N').alive, false);

  s = await setup({ W: 'werwolf', N: 'dorfnutte', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner' }, { harlotDiesAtWolf: false });
  await s.act('N', 'dorfnutte', { target: s.id('W') });
  await s.act('W', 'werwolf', { target: s.id('B') });
  await s.startVote();
  assert.equal(s.P('N').alive, true);
});

test('Dorfnutte zuhause wird gefressen', async () => {
  const { P, act, id, startVote } = await setup({ W: 'werwolf', N: 'dorfnutte', A: 'dorfbewohner', B: 'dorfbewohner' });
  await act('N', 'dorfnutte', { target: id('N') });
  await act('W', 'werwolf', { target: id('N') });
  await startVote();
  assert.equal(P('N').alive, false);
});

test('Hexe heilt und vergiftet – jeder Trank nur einmal', async () => {
  const { g, P, act, id, startVote, voteAll } = await setup({
    W1: 'werwolf', W2: 'werwolf', H: 'hexe', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner', D: 'dorfbewohner',
  });
  await act('W1', 'werwolf', { target: id('A') });
  await act('W2', 'werwolf', { target: id('A') });
  await act('H', 'hexe', { heal: true, poison: id('W1') });
  await startVote();
  assert.equal(P('A').alive, true);
  assert.equal(P('W1').alive, false);
  assert.deepEqual(g.potions, { heal: false, poison: false });
  await voteAll({ W2: null, H: null, A: null, B: null, C: null, D: null });
  await act('W2', 'werwolf', { target: id('B') });
  await act('H', 'hexe', { heal: true, poison: id('W2') }); // wirkungslos
  await startVote();
  assert.equal(P('B').alive, false);
  assert.equal(P('W2').alive, true);
});

test('Amor: Verliebte sterben gemeinsam vor Kummer', async () => {
  const { g, P, act, id, startVote } = await setup({ W: 'werwolf', Am: 'amor', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner' });
  await act('Am', 'amor', { targets: [id('A'), id('B')] });
  await act('A', 'lovers', { confirm: true });
  await act('B', 'lovers', { confirm: true });
  await act('W', 'werwolf', { target: id('A') });
  await startVote();
  assert.equal(P('A').alive, false);
  assert.equal(P('B').alive, false);
  assert.ok(g.log.some((l) => l.text.includes('Kummer')));
});

test('Gemischtes Liebespaar gewinnt als letzte Überlebende', async () => {
  const { g, act, id, startVote, voteAll } = await setup({ W: 'werwolf', Am: 'amor', A: 'dorfbewohner', B: 'dorfbewohner' });
  await act('Am', 'amor', { targets: [id('W'), id('A')] });
  await act('W', 'lovers', { confirm: true });
  await act('A', 'lovers', { confirm: true });
  await act('W', 'werwolf', { target: id('Am') });
  await startVote();
  await voteAll({ W: 'B', A: 'B', B: 'W' });
  await until(() => g.phase === 'end', 'end');
  assert.equal(g.winner.team, 'lovers');
});

test('Jäger nimmt beim Hängen jemanden mit', async () => {
  const { g, P, act, id, startVote, voteAll } = await setup({
    W: 'werwolf', J: 'jaeger', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner',
  });
  await act('W', 'werwolf', { target: id('A') });
  await startVote();
  await voteAll({ W: 'J', J: 'W', B: 'J', C: 'J' });
  await act('J', 'jaeger', { target: id('W') });
  await until(() => g.phase === 'end', 'end');
  assert.equal(P('J').alive, false);
  assert.equal(P('W').alive, false);
  assert.equal(g.winner.team, 'village');
});

test('Narr gewinnt, wenn er gehängt wird', async () => {
  const { g, act, id, startVote, voteAll } = await setup({ W: 'werwolf', N: 'narr', A: 'dorfbewohner', B: 'dorfbewohner' });
  await act('W', 'werwolf', { target: id('A') });
  await startVote();
  await voteAll({ W: 'N', N: 'B', B: 'N' });
  await until(() => g.phase === 'end', 'end');
  assert.equal(g.winner.team, 'narr');
});

test('Gleichstand → Stichwahl → erneuter Gleichstand: niemand stirbt', async () => {
  const { g, act, id, step, startVote, voteAll } = await setup({
    W: 'werwolf', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner', D: 'dorfbewohner',
  });
  await act('W', 'werwolf', { target: id('A') });
  await startVote();
  await voteAll({ W: 'B', B: 'C', C: 'B', D: 'C' });
  await until(() => step() === 'vote' && g.current.data.round === 2, 'stichwahl');
  assert.deepEqual([...g.current.data.candidates].sort(), [id('B'), id('C')].sort());
  await voteAll({ W: 'B', B: 'C', C: 'B', D: 'C' });
  await until(() => g.phase === 'night' && g.nightNum === 2, 'nacht 2');
  assert.equal(g.alive().length, 4);
});

test('Tote Seherin: Schritt wird trotzdem simuliert (kein Timing-Leak)', async () => {
  const { g, P, act, id, startVote, voteAll } = await setup({
    W: 'werwolf', S: 'seherin', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner',
  });
  await act('S', 'seherin', { target: id('W') });
  assert.equal(g.current.data.result.role, 'werwolf');
  assert.equal(P('S').known[id('W')], 'werwolf');
  await act('S', 'seherin', { confirm: true });
  await act('W', 'werwolf', { target: id('S') });
  await startVote();
  await voteAll({ W: 'A', A: null, B: null, C: null });
  await until(() => g.phase === 'night' && g.nightNum === 2 && g.step === 'seherin', 'fake seer');
  assert.equal(g.current, null, 'niemand muss handeln');
});

test('Sichtbarkeit: Wölfe kennen sich, Dorfbewohner nicht', async () => {
  const { g, P } = await setup({ W1: 'werwolf', W2: 'werwolf', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner' });
  const wolfView = g.viewFor(P('W1'));
  assert.equal(wolfView.players.find((p) => p.name === 'W2').role, 'werwolf');
  assert.equal(wolfView.players.find((p) => p.name === 'A').role, null);
  const vView = g.viewFor(P('A'));
  assert.equal(vView.players.find((p) => p.name === 'W1').role, null);
  assert.equal(vView.you.role.key, 'dorfbewohner');
  assert.ok(!JSON.stringify(vView).includes('"token"'), 'keine Tokens in der Ansicht');
});

test('Zurück zur Lobby bricht das laufende Spiel ab', async () => {
  const { g } = await setup({ W: 'werwolf', A: 'dorfbewohner', B: 'dorfbewohner' });
  await until(() => g.phase === 'night', 'night');
  g.hostCommand(g.players[0], 'lobby');
  assert.equal(g.phase, 'lobby');
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(g.phase, 'lobby');
  assert.ok(g.players.every((p) => p.role === null));
});

test('Abstimmung startet, sobald die Mehrheit bereit ist; Neuigkeiten zeigen Tote', async () => {
  const { g, P, act, id, step } = await setup({
    W: 'werwolf', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner', D: 'dorfbewohner',
  });
  await act('W', 'werwolf', { target: id('A') });
  await until(() => step() === 'discussion', 'discussion');
  const news = g.viewFor(P('B')).news;
  assert.equal(news.items[0].name, 'A');
  assert.equal(news.items[0].role, 'dorfbewohner');
  assert.equal(g.viewFor(P('A')).news.items[0].isYou, true);
  // 4 Lebende: 2 reichen nicht, der dritte startet die Abstimmung
  await act('B', 'discussion', { ready: true });
  await act('C', 'discussion', { ready: true });
  assert.equal(step(), 'discussion');
  assert.equal(g.viewFor(P('B')).discussion.need, 3);
  await act('D', 'discussion', { ready: true });
  await until(() => step() === 'vote', 'vote');
  assert.equal(g.viewFor(P('B')).prompt.kind, 'vote');
});

test('Hexe sieht kein Opfer, wenn die Wölfe die abwesende Dorfnutte angreifen', async () => {
  const { g, P, act, id, startVote } = await setup({
    W: 'werwolf', N: 'dorfnutte', H: 'hexe', A: 'dorfbewohner', B: 'dorfbewohner',
  });
  await act('N', 'dorfnutte', { target: id('A') });
  await act('W', 'werwolf', { target: id('N') });
  await until(() => g.current && g.current.step === 'hexe', 'hexe');
  const pr = g.viewFor(P('H')).prompt;
  assert.equal(pr.victim, null);
  assert.equal(pr.canHeal, false);
  await act('H', 'hexe', { heal: true });
  await startVote();
  assert.equal(P('N').alive, true);
  assert.equal(g.potions.heal, true, 'Heiltrank nicht verbraucht');
});

test('Hexe heilt das Opfer, bei dem die Dorfnutte schläft → beide überleben', async () => {
  const { P, act, id, startVote } = await setup({
    W: 'werwolf', N: 'dorfnutte', H: 'hexe', A: 'dorfbewohner', B: 'dorfbewohner',
  });
  await act('N', 'dorfnutte', { target: id('A') });
  await act('W', 'werwolf', { target: id('A') });
  await act('H', 'hexe', { heal: true });
  await startVote();
  assert.equal(P('A').alive, true);
  assert.equal(P('N').alive, true);
});

test('Nach der Abstimmung sieht jeder, wer wen gewählt hat', async () => {
  const { g, P, act, id, startVote, voteAll } = await setup({
    W: 'werwolf', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner', D: 'dorfbewohner',
  });
  await act('W', 'werwolf', { target: id('A') });
  await startVote();
  await voteAll({ W: 'B', B: 'W', C: 'W', D: null });
  await until(() => g.phase === 'end', 'spielende');
  const h = g.viewFor(P('C')).voteHistory;
  assert.equal(h.length, 1);
  assert.equal(h[0].result.kind, 'lynch');
  assert.equal(h[0].result.name, 'W');
  assert.deepEqual(h[0].targets.find((t) => t.name === 'W').voters.sort(), ['B', 'C']);
  assert.deepEqual(h[0].targets.find((t) => t.name === 'B').voters, ['W']);
  assert.deepEqual(h[0].abstain, ['D']);
});

test('Abstimmungsmodus: live anonym/Anzahl/offen, danach immer aufgedeckt', async () => {
  for (const mode of ['anonymous', 'count', 'open']) {
    const { g, P, act, id, startVote } = await setup({
      W: 'werwolf', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner', D: 'dorfbewohner',
    }, { voteMode: mode });
    await act('W', 'werwolf', { target: id('A') });
    await startVote();
    await until(() => g.current && g.current.step === 'vote', 'vote');
    g.handleAction(P('B'), { step: 'vote', target: id('W') });
    g.handleAction(P('C'), { step: 'vote', target: id('W') });
    const live = g.viewFor(P('D')).vote;
    if (mode === 'open') assert.equal(live.votes[id('B')], id('W'));
    else assert.deepEqual(live.votes, {}, `${mode}: keine Einzelstimmen`);
    if (mode === 'anonymous') assert.deepEqual(live.counts, {});
    else assert.equal(live.counts[id('W')], 2);
    assert.equal(live.done, 2);
    // eigene Stimme sieht man immer
    assert.equal(g.viewFor(P('B')).prompt.selected, id('W'));
    g.handleAction(P('D'), { step: 'vote', target: id('W') });
    g.handleAction(P('W'), { step: 'vote', target: null });
    await until(() => g.phase === 'end', 'end');
    const view = g.viewFor(P('D'));
    const h = view.voteHistory[0];
    assert.equal(h.result.name, 'W');
    // Nach der Abstimmung wird in jedem Modus aufgedeckt, wer wen gewählt hat
    assert.equal(h.targets[0].count, 3);
    assert.deepEqual(h.targets[0].voters.sort(), ['B', 'C', 'D']);
    assert.deepEqual(h.abstain, ['W']);
  }
});

test('Abstimmungsmodus lässt sich nur mit gültigen Werten setzen', () => {
  const g = new Game('X', { speed: 0 });
  g.addPlayer('A');
  assert.equal(g.settings.voteMode, 'open');
  g.hostCommand(g.players[0], 'settings', { voteMode: 'anonymous' });
  assert.equal(g.settings.voteMode, 'anonymous');
  g.hostCommand(g.players[0], 'settings', { voteMode: 'quatsch' });
  assert.equal(g.settings.voteMode, 'anonymous');
});

test('Beschützer rettet vor den Wölfen; Hexe sieht dann kein Opfer', async () => {
  const { g, P, act, id, startVote } = await setup({
    W: 'werwolf', S: 'beschuetzer', H: 'hexe', A: 'dorfbewohner', B: 'dorfbewohner',
  });
  await act('S', 'beschuetzer', { target: id('A') });
  await act('W', 'werwolf', { target: id('A') });
  await until(() => g.current && g.current.step === 'hexe', 'hexe');
  assert.equal(g.viewFor(P('H')).prompt.victim, null);
  await act('H', 'hexe', {});
  await startVote();
  assert.equal(P('A').alive, true);
});

test('Beschützer darf nicht zweimal hintereinander denselben schützen', async () => {
  const { g, P, act, id, startVote, voteAll } = await setup({
    W: 'werwolf', S: 'beschuetzer', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner',
  });
  await act('S', 'beschuetzer', { target: id('A') });
  await act('W', 'werwolf', { target: id('B') });
  await startVote();
  await voteAll({ W: null, S: null, A: null, C: null });
  await until(() => g.current && g.current.step === 'beschuetzer', 'nacht 2');
  assert.ok(!g.viewFor(P('S')).prompt.choices.includes(id('A')));
});

test('Dorfältester überlebt den ersten Wolfsangriff, nicht den zweiten', async () => {
  const { g, P, act, id, startVote, voteAll } = await setup({
    W: 'werwolf', E: 'dorfaeltester', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner',
  });
  await act('W', 'werwolf', { target: id('E') });
  await startVote();
  assert.equal(P('E').alive, true);
  await voteAll({ W: null, E: null, A: null, B: null, C: null });
  await act('W', 'werwolf', { target: id('E') });
  await startVote();
  assert.equal(P('E').alive, false);
});

test('Verfluchter wird beim Wolfsangriff zum Werwolf und jagt dann mit', async () => {
  const { g, P, act, id, startVote, voteAll } = await setup({
    W: 'werwolf', V: 'verfluchter', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner', D: 'dorfbewohner',
  });
  await act('W', 'werwolf', { target: id('V') });
  await startVote();
  assert.equal(P('V').alive, true);
  assert.equal(P('V').role, 'werwolf');
  assert.equal(P('V').origRole, 'verfluchter');
  assert.equal(g.viewFor(P('V')).you.notices.length, 1);
  assert.equal(g.viewFor(P('W')).players.find((x) => x.name === 'V').role, 'werwolf', 'Rudel kennt ihn');
  assert.equal(g.viewFor(P('A')).players.find((x) => x.name === 'V').role, null);
  await voteAll({ W: null, V: null, A: null, B: null, C: null, D: null });
  await until(() => g.current && g.current.step === 'werwolf', 'nacht 2 wölfe');
  assert.deepEqual([...g.current.actors].sort(), [id('V'), id('W')].sort());
});

test('Wildes Kind wird zum Werwolf, wenn sein Vorbild stirbt', async () => {
  const { g, P, act, id, startVote } = await setup({
    W1: 'werwolf', W2: 'werwolf', K: 'wildeskind', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner', D: 'dorfbewohner',
  });
  await act('K', 'wildeskind', { target: id('A') });
  await act('W1', 'werwolf', { target: id('A') });
  await act('W2', 'werwolf', { target: id('A') });
  await startVote();
  assert.equal(P('A').alive, false);
  assert.equal(P('K').role, 'werwolf');
  assert.equal(P('K').origRole, 'wildeskind');
});

test('Rabe: 2 Zusatzstimmen gegen den markierten Spieler', async () => {
  const { g, P, act, id, startVote, voteAll } = await setup({
    W: 'werwolf', R: 'rabe', A: 'dorfbewohner', B: 'dorfbewohner', C: 'dorfbewohner',
  });
  await act('R', 'rabe', { target: id('B') });
  await act('W', 'werwolf', { target: id('A') });
  await startVote();
  assert.ok(g.viewFor(P('C')).news.items.some((i) => i.text && i.text.includes('Rabe')));
  await until(() => g.current && g.current.step === 'vote', 'vote');
  assert.equal(g.viewFor(P('C')).vote.counts[id('B')], 2);
  // 2 Stimmen für W, 0 echte für B + 2 vom Raben -> Gleichstand -> Stichwahl
  await voteAll({ W: null, R: 'W', B: 'W', C: null });
  await until(() => g.current && g.current.step === 'vote' && g.current.data.round === 2, 'stichwahl');
  // in der Stichwahl zählt der Rabe nicht mehr
  await voteAll({ W: 'B', R: 'W', B: 'W', C: 'W' });
  await until(() => g.phase === 'end', 'ende');
  assert.equal(g.winner.team, 'village');
  const h = g.viewFor(P('C')).voteHistory[0];
  assert.equal(h.bonus, 'B');
  assert.equal(h.targets.find((t) => t.name === 'B').count, 2);
});
