import assert from 'node:assert/strict';
import test from 'node:test';

import { LEVELS, BONUS_LEVELS } from '../src/levels.js';
import { countTypes } from '../src/types.js';

function makeElement() {
  return {
    children: [],
    dataset: {},
    _textContent: '',
    get textContent() {
      return this._textContent;
    },
    set textContent(value) {
      this._textContent = value;
      if (value === '') this.children = [];
    },
    classList: { add() {} },
    setAttribute() {},
    append(node) {
      this.children.push(node);
    },
  };
}

test('countTypes zählt Sonderobjekte als ihre Sorte', () => {
  for (const level of BONUS_LEVELS) assert.equal(countTypes(level), 5);
});

test('paintResults trennt Kategorien und zeigt fehlende Zeit ohne NaN', async () => {
  const nodes = new Map();
  globalThis.document = {
    querySelector(selector) {
      if (!nodes.has(selector)) nodes.set(selector, makeElement());
      return nodes.get(selector);
    },
    createElement() {
      return makeElement();
    },
  };

  const { paintResults } = await import('../src/view.js');
  paintResults([{ name: 'Test' }], { done: [0], times: {} });

  const entry = nodes.get('#results-list').children[0];
  assert.match(entry.textContent, /gelöst, Zeit nicht verfügbar/);
  assert.doesNotMatch(entry.textContent, /NaN/);

  paintResults(LEVELS, { done: [10], times: { 10: 42 } });
  const regular = nodes.get('#results-list').children;
  const bonus = nodes.get('#bonus-list').children;
  assert.equal(regular.length, 20);
  assert.equal(bonus.length, 3);
  assert.match(bonus[0].textContent, /Bonus 1 – Verschlossen: gelöst in 0:42/);
  assert.equal(bonus[0].dataset.index, '10');
});
