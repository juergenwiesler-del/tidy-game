// Tests der Spielregeln. Aufruf: node --test tests/rules.test.js
// Die Regeln sind reine Funktionen. Deshalb braucht der Test keinen Browser.

import assert from 'node:assert/strict';
import test from 'node:test';

import { createBins, hasSpace, isComplete, isGrabbable, isWon, movePiece } from '../src/rules.js';

/** Baut eine Sache. */
const piece = (id, type) => ({ id, type });

test('createBins behält die Sorten und vergibt feste Nummern', () => {
  const level = { bins: [['milch', 'schoko'], []] };
  const bins = createBins(level);

  assert.deepEqual(bins.map((bin) => bin.map((p) => p.type)), level.bins);
  assert.deepEqual(bins.flat().map((p) => p.id), ['p0', 'p1']);
  assert.deepEqual(createBins(level), bins, 'ein Neustart behält dieselben Elemente');
});

test('hasSpace nimmt jede Sorte bis zur Kapazität auf', () => {
  const two = [piece('p0', 'milch'), piece('p1', 'kaese')];
  const three = [...two, piece('p2', 'milch')];

  assert.equal(hasSpace([], 3), true);
  assert.equal(hasSpace(two, 3), true);
  assert.equal(hasSpace(three, 3), false);
});

test('isComplete verlangt ein volles Fach mit einer Sorte', () => {
  const full = [piece('p0', 'milch'), piece('p1', 'milch'), piece('p2', 'milch')];
  const mixed = [piece('p0', 'milch'), piece('p1', 'milch'), piece('p2', 'kaese')];

  assert.equal(isComplete(full, 3), true);
  assert.equal(isComplete(mixed, 3), false);
  assert.equal(isComplete(full.slice(0, 2), 3), false);
  assert.equal(isComplete([], 3), false);
});

test('isGrabbable sperrt nur das fertige Fach', () => {
  const full = [piece('p0', 'milch'), piece('p1', 'milch'), piece('p2', 'milch')];

  assert.equal(isGrabbable([], 3), false);
  assert.equal(isGrabbable(full.slice(0, 1), 3), true);
  assert.equal(isGrabbable(full, 3), false);
});

test('isWon zählt leere und fertige Fächer als gut', () => {
  const done = [piece('p0', 'milch'), piece('p1', 'milch'), piece('p2', 'milch')];
  const mixed = [piece('p3', 'milch'), piece('p4', 'kaese'), piece('p5', 'kaese')];

  assert.equal(isWon([done, []], 3), true);
  assert.equal(isWon([done, mixed], 3), false);
  assert.equal(isWon([[], []], 3), true);
});

test('movePiece hängt die Sache rechts an', () => {
  const bins = [[piece('p0', 'milch'), piece('p1', 'schoko')], [piece('p2', 'apfel')]];
  const next = movePiece(bins, 0, 0, 1);

  assert.deepEqual(next[0].map((p) => p.id), ['p1']);
  assert.deepEqual(next[1].map((p) => p.id), ['p2', 'p0']);
});

test('movePiece lässt den alten Zustand stehen', () => {
  const bins = [[piece('p0', 'milch')], []];
  const next = movePiece(bins, 0, 0, 1);

  assert.deepEqual(bins, [[piece('p0', 'milch')], []]);
  assert.notEqual(next[0], bins[0]);
  assert.notEqual(next[1], bins[1]);
});
