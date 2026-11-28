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
