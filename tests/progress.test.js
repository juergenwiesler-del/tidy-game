// Tests für den gespeicherten Fortschritt. Aufruf: node --test tests/progress.test.js
// Der Storage ist ein Stub, damit der Test keinen Browser braucht.

import assert from 'node:assert/strict';
import test from 'node:test';

import { emptyResults, loadResults, saveResults, clearResults, markSolved } from '../src/progress.js';

/** Ein Storage wie localStorage, nur im Speicher. */
function makeStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
  };
}

test('loadResults ohne Storage oder ohne Eintrag ist leer', () => {
  assert.deepEqual(loadResults(null), emptyResults());
  assert.deepEqual(loadResults(makeStorage()), emptyResults());
});

test('saveResults und loadResults roundtrip', () => {
  const storage = makeStorage();
  const results = markSolved(emptyResults(), 2, 42);
  saveResults(storage, results);
  assert.deepEqual(loadResults(storage), { done: [2], times: { '2': 42 } });
});

test('kaputter oder falscher Eintrag wird als leer gelesen', () => {
  const storage = makeStorage();
  storage.setItem('tidy-game:results', '{kaputt');
  assert.deepEqual(loadResults(storage), emptyResults());
  storage.setItem('tidy-game:results', JSON.stringify({ done: 'nein', times: 5 }));
  assert.deepEqual(loadResults(storage), emptyResults());
});

test('clearResults löscht den Eintrag', () => {
  const storage = makeStorage();
  saveResults(storage, markSolved(emptyResults(), 0, 10));
  clearResults(storage);
  assert.deepEqual(loadResults(storage), emptyResults());
});

test('markSolved merkt das Level einmal und behält die beste Zeit', () => {
  const results = emptyResults();
  markSolved(results, 1, 30);
  markSolved(results, 1, 20);
  markSolved(results, 1, 25);
  assert.deepEqual(results, { done: [1], times: { '1': 20 } });
});

test('saveResults ohne Storage wirft nicht', () => {
  saveResults(null, emptyResults());
  clearResults(null);
});

test('loadResults entfernt ungültige und doppelte Einträge', () => {
  const storage = makeStorage();
  storage.setItem('tidy-game:results', JSON.stringify({
    done: [0, 0, -1, 1.5, 99],
    times: { 0: 42, 1: 1.5, 2: -1, 3: null, '04': 10, 99: 20 },
  }));

  assert.deepEqual(loadResults(storage, 13), { done: [0], times: { 0: 42 } });
});

test('loadResults behält einen gelösten Level ohne Zeit', () => {
  const storage = makeStorage();
  storage.setItem('tidy-game:results', JSON.stringify({ done: [0] }));

  assert.deepEqual(loadResults(storage, 13), { done: [0], times: {} });
});
