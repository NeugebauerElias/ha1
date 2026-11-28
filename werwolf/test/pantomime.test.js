'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { CATEGORIES, wordsOf } = require('../public/pantomime/words.js');

test('Pantomime: jede Kategorie hat Begriffe in beiden Sprachen und allen Stufen', () => {
  for (const c of CATEGORIES) {
    for (const lang of ['de', 'en']) {
      assert.ok(c[lang].name, `${c.id}/${lang}: Name fehlt`);
      for (const d of [1, 2, 3]) {
        const n = wordsOf(c, lang).filter((w) => w.d === d).length;
        assert.ok(n >= 10, `${c.id}/${lang}/Stufe ${d}: nur ${n} Begriffe`);
      }
    }
  }
});

test('Pantomime: keine doppelten Begriffe pro Sprache', () => {
  for (const lang of ['de', 'en']) {
    const seen = new Map();
    for (const c of CATEGORIES) {
      for (const { w } of wordsOf(c, lang)) {
        const k = w.toLowerCase();
        assert.ok(!seen.has(k), `"${w}" doppelt (${seen.get(k)} und ${c.id})`);
        seen.set(k, c.id);
      }
    }
    assert.ok(seen.size >= 600, `${lang}: nur ${seen.size} Begriffe`);
  }
});

test('Pantomime: genau eine 18+-Kategorie', () => {
  assert.equal(CATEGORIES.filter((c) => c.adult).length, 1);
});

test('Pantomime: Spezialmodi haben eigene Begriffe in beiden Sprachen', () => {
  const { MODES, modeWords } = require('../public/pantomime/words.js');
  assert.deepEqual(MODES.map((m) => m.id), ['classic', 'partner', 'puppet', 'sound']);
  for (const m of MODES.slice(1)) {
    for (const lang of ['de', 'en']) {
      assert.ok(m[lang].name && m[lang].desc, `${m.id}/${lang}: Name/Beschreibung fehlt`);
      const normal = modeWords(m, lang, false);
      const withAdult = modeWords(m, lang, true);
      for (const d of [1, 2, 3]) assert.ok(normal.filter((w) => w.d === d).length >= 10, `${m.id}/${lang}/Stufe ${d}`);
      assert.ok(withAdult.length > normal.length, `${m.id}/${lang}: 18+-Begriffe fehlen`);
      assert.ok(!normal.some((w) => w.adult), `${m.id}/${lang}: 18+ ohne Freigabe`);
      assert.equal(new Set(withAdult.map((w) => w.w.toLowerCase())).size, withAdult.length, `${m.id}/${lang}: doppelt`);
    }
  }
});
