import assert from 'node:assert/strict';
import test from 'node:test';

import {
  LEVELS,
  REGULAR_LEVELS,
  BONUS_LEVELS,
  levelLabel,
  levelTitle,
} from '../src/levels.js';

test('Level-Kategorien und Erweiterung haben den vereinbarten Umfang', () => {
  assert.equal(LEVELS.length, 23);
  assert.equal(REGULAR_LEVELS.length, 20);
  assert.equal(BONUS_LEVELS.length, 3);

  const expanded = LEVELS.filter((level) => level.expanded);
  assert.equal(expanded.length, 10);
  for (const level of expanded) {
    assert.equal(level.capacity, 3);
    assert.ok(level.bins.length <= 10);
    assert.ok(level.bins.flat().every((entry) => typeof entry === 'string'));
    assert.equal(level.locked, undefined);
  }
});

test('Anzeige-Reihenfolge nutzt order ohne Speicher-Indizes zu ändern', () => {
  assert.deepEqual(
    REGULAR_LEVELS.map((level) => level.order),
    Array.from({ length: 20 }, (_, index) => index + 1),
  );
  assert.deepEqual(BONUS_LEVELS.map((level) => level.order), [1, 2, 3]);
  assert.equal(levelTitle(REGULAR_LEVELS[3]), 'Level 4');
  assert.equal(levelTitle(REGULAR_LEVELS[13]), 'Level 14');
  assert.equal(levelTitle(BONUS_LEVELS[0]), 'Bonus 1');
  assert.equal(levelLabel(REGULAR_LEVELS[0]), 'Level 1 von 20');
  assert.equal(LEVELS[10].name, 'Verschlossen');
  assert.equal(LEVELS[13].name, 'Frischer Mix');
  assert.deepEqual(LEVELS.slice(10, 13).map((level) => level.category), ['bonus', 'bonus', 'bonus']);
});
