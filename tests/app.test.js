// Smoke Test: die Seite laden und das erste Level zeichnen lassen.
// Aufruf: node --test tests/app.test.js
//
// Es gibt kein DOM in Node. Der Stub unten deckt genau die Teile ab, die
// src/view.js und src/main.js beim Laden benutzen. Er ersetzt keinen Browser.

import assert from 'node:assert/strict';
import test from 'node:test';

/** Ein Element mit den Teilen, die die Module ansprechen. */
function makeElement(tag = 'div') {
  const el = {
    tagName: tag,
    parent: null,
    children: [],
    dataset: {},
    style: {},
    textContent: '',
    hidden: false,
    offsetWidth: 1,
    classList: {
      names: new Set(),
      add(name) {
        this.names.add(name);
      },
      remove(name) {
        this.names.delete(name);
      },
      toggle(name, on = !this.names.has(name)) {
        if (on) this.names.add(name);
        else this.names.delete(name);
      },
      contains(name) {
        return this.names.has(name);
      },
    },
    setAttribute() {},
    addEventListener() {},
    append(...nodes) {
      for (const node of nodes) {
        node.parent = el;
        el.children.push(node);
      }
    },
    insertBefore(node, ref) {
      const at = ref === null ? -1 : el.children.indexOf(ref);
      node.parent = el;
      if (at < 0) el.children.push(node);
      else el.children.splice(at, 0, node);
    },
    remove() {
      const at = el.parent ? el.parent.children.indexOf(el) : -1;
      if (at >= 0) el.parent.children.splice(at, 1);
    },
    get lastElementChild() {
      return el.children.at(-1) ?? null;
    },
    closest() {
      return null;
    },
  };
  return el;
}

/** Baut das kleinste Dokument, das die Module brauchen. */
function makeDocument() {
  const nodes = new Map();
  return {
    title: '',
    querySelector(selector) {
      if (!nodes.has(selector)) nodes.set(selector, makeElement());
      return nodes.get(selector);
    },
    createElement(tag) {
      return makeElement(tag);
    },
    addEventListener() {},
    elementFromPoint() {
      return null;
    },
  };
}

test('die Seite lädt und zeichnet das erste Level', async () => {
  globalThis.document = makeDocument();
  await import('../src/main.js');

  const doc = globalThis.document;
  const bins = doc.querySelector('#shelf').children;

  assert.equal(bins.length, 6, 'sechs Fächer');
  assert.ok(
    bins.every((bin) => bin.classList.contains('bin')),
    'jedes Fach trägt die Klasse bin',
  );
  assert.equal(
    bins.flatMap((bin) => bin.children[0].children).length,
    9,
    'neun Items in Level 1',
  );
  assert.equal(doc.querySelector('#level-name').textContent, 'Level 1 von 13: Kleiner Vorrat');
  assert.equal(doc.querySelector('#status').textContent, 'Level 1 von 13: Kleiner Vorrat.');
  assert.equal(doc.querySelector('#done').hidden, true);
  assert.equal(doc.title, 'Level 1 – Tidy Game');
});
