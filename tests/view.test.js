import assert from 'node:assert/strict';
import test from 'node:test';

import { LEVELS } from '../src/levels.js';
import { countTypes } from '../src/types.js';

function makeElement() {
  return {
    children: [],
    dataset: {},
    textContent: '',
    classList: { add() {} },
    setAttribute() {},
    append(node) {
      this.children.push(node);
    },
  };
}

test('countTypes zählt Sonderobjekte als ihre Sorte', () => {
  assert.equal(countTypes(LEVELS[10]), 5);
  assert.equal(countTypes(LEVELS[11]), 5);
  assert.equal(countTypes(LEVELS[12]), 5);
});

test('paintResults zeigt fehlende Zeit ohne NaN', async () => {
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
});
