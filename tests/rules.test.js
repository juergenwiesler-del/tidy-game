// Tests der Spielregeln. Aufruf: node --test tests/rules.test.js
// Die Regeln sind reine Funktionen. Deshalb braucht der Test keinen Browser.

import assert from 'node:assert/strict';
import test from 'node:test';

import { createBins, hasSpace, isComplete, isGrabbable, isWon, moveItem } from '../src/rules.js';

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
