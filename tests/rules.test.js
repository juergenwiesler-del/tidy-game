// Tests der Spielregeln. Aufruf: node --test tests/rules.test.js
// Die Regeln sind reine Funktionen. Deshalb braucht der Test keinen Browser.

import assert from 'node:assert/strict';
import test from 'node:test';

import { createBins, getMoveBlocker, hasSpace, isComplete, isFrozen, isGrabbable, isWon, moveItem, openLock, wouldExplode } from '../src/rules.js';

/** Baut ein Item. */
const item = (id, type) => ({ id, type });

test('createBins behält die Sorten und vergibt feste Nummern', () => {
  const level = { bins: [['milch', 'schoko'], []] };
  const bins = createBins(level);

  assert.deepEqual(bins.map((bin) => bin.map((p) => p.type)), level.bins);
  assert.deepEqual(bins.flat().map((p) => p.id), ['i0', 'i1']);
  assert.deepEqual(createBins(level), bins, 'ein Neustart behält dieselben Elemente');
});

test('hasSpace nimmt jede Sorte bis zur Kapazität auf', () => {
  const two = [item('i0', 'milch'), item('i1', 'kaese')];
  const three = [...two, item('i2', 'milch')];

  assert.equal(hasSpace([], 3), true);
  assert.equal(hasSpace(two, 3), true);
  assert.equal(hasSpace(three, 3), false);
});

test('isComplete verlangt ein volles Fach mit einer Sorte', () => {
  const full = [item('i0', 'milch'), item('i1', 'milch'), item('i2', 'milch')];
  const mixed = [item('i0', 'milch'), item('i1', 'milch'), item('i2', 'kaese')];

  assert.equal(isComplete(full, 3), true);
  assert.equal(isComplete(mixed, 3), false);
  assert.equal(isComplete(full.slice(0, 2), 3), false);
  assert.equal(isComplete([], 3), false);
});

test('isGrabbable sperrt nur das fertige Fach', () => {
  const full = [item('i0', 'milch'), item('i1', 'milch'), item('i2', 'milch')];

  assert.equal(isGrabbable([], 3), false);
  assert.equal(isGrabbable(full.slice(0, 1), 3), true);
  assert.equal(isGrabbable(full, 3), false);
});

test('isWon zählt leere und fertige Fächer als gut', () => {
  const done = [item('i0', 'milch'), item('i1', 'milch'), item('i2', 'milch')];
  const mixed = [item('i3', 'milch'), item('i4', 'kaese'), item('i5', 'kaese')];

  assert.equal(isWon([done, []], 3), true);
  assert.equal(isWon([done, mixed], 3), false);
  assert.equal(isWon([[], []], 3), true);
});

test('moveItem hängt das Item rechts an', () => {
  const bins = [[item('i0', 'milch'), item('i1', 'schoko')], [item('i2', 'apfel')]];
  const next = moveItem(bins, 0, 0, 1);

  assert.deepEqual(next[0].map(({ id }) => id), ['i1']);
  assert.deepEqual(next[1].map(({ id }) => id), ['i2', 'i0']);
});

test('moveItem lässt den alten Zustand stehen', () => {
  const bins = [[item('i0', 'milch')], []];
  const next = moveItem(bins, 0, 0, 1);

  assert.deepEqual(bins, [[item('i0', 'milch')], []]);
  assert.notEqual(next[0], bins[0]);
  assert.notEqual(next[1], bins[1]);
});

test('createBins behält Sonderregeln aus Objekt-Einträgen', () => {
  const level = { bins: [[{ type: 'milch', fx: 'ice', frozen: 2 }, 'schoko']] };
  const bins = createBins(level);

  assert.deepEqual(bins[0][0], { id: 'i0', type: 'milch', fx: 'ice', frozen: 2 });
  assert.deepEqual(bins[0][1], { id: 'i1', type: 'schoko' });
});

test('isFrozen sperrt nur gefrorene Eis-Items', () => {
  assert.equal(isFrozen({ id: 'i0', type: 'milch', fx: 'ice', frozen: 2 }), true);
  assert.equal(isFrozen({ id: 'i0', type: 'milch', fx: 'ice', frozen: 0 }), false);
  assert.equal(isFrozen({ id: 'i0', type: 'milch' }), false);
});

test('moveItem taut Eis bei jedem Zug auf und bleibt immutable', () => {
  const bins = [[{ id: 'i0', type: 'milch', fx: 'ice', frozen: 2 }], []];
  const next = moveItem(bins, 0, 0, 1);

  assert.equal(next[1][0].frozen, 1);
  assert.equal(bins[0][0].frozen, 2, 'der alte Zustand bleibt stehen');
});

test('wouldExplode nur bei Bombe auf fremder Sorte', () => {
  const bomb = { id: 'i0', type: 'konserve', fx: 'bomb' };

  assert.equal(wouldExplode([], bomb), false);
  assert.equal(wouldExplode([{ id: 'i1', type: 'konserve' }], bomb), false);
  assert.equal(wouldExplode([{ id: 'i1', type: 'milch' }], bomb), true);
  assert.equal(wouldExplode([{ id: 'i1', type: 'milch' }], { id: 'i2', type: 'milch' }), false);
});

test('getMoveBlocker prüft Ziel, Schloss, Bombe und Eis', () => {
  const bins = [
    [item('i0', 'milch')],
    [item('i1', 'kaese'), item('i2', 'apfel')],
    [],
  ];
  const locks = new Set([2]);

  assert.equal(getMoveBlocker(bins, 0, 0, 1, 3, locks), null);
  assert.equal(getMoveBlocker(bins, 0, 0, 1, 2, locks), 'full');
  assert.equal(getMoveBlocker(bins, 0, 0, 2, 3, locks), 'locked');
  assert.equal(getMoveBlocker(bins, 0, 0, 99, 3, locks), 'invalid');

  const bombBins = [
    [{ id: 'i3', type: 'konserve', fx: 'bomb' }],
    [item('i4', 'milch')],
    [],
  ];
  assert.equal(getMoveBlocker(bombBins, 0, 0, 1, 3), 'bomb');
  assert.equal(getMoveBlocker(bombBins, 0, 0, 2, 3), null);

  const frozenBins = [[{ ...item('i5', 'milch'), fx: 'ice', frozen: 1 }], []];
  assert.equal(getMoveBlocker(frozenBins, 0, 0, 1, 3), 'invalid');
});

test('openLock öffnet nur mit Schlüssel und ohne Mutation', () => {
  const locks = new Set([2]);
  const key = { id: 'i0', type: 'konserve', fx: 'key' };
  const next = openLock(locks, key, 2);

  assert.notEqual(next, locks);
  assert.deepEqual([...next], []);
  assert.deepEqual([...locks], [2]);
  assert.equal(openLock(locks, item('i1', 'milch'), 2), locks);
});
