import assert from 'node:assert/strict';
import test from 'node:test';

function matches(el, selector) {
  if (selector.startsWith('.')) return el.classList.contains(selector.slice(1));
  if (selector === '[data-action]') return el.dataset.action !== undefined;
  if (selector === '[data-action="name"]') return el.dataset.action === 'name';
  return false;
}

function makeElement(tag = 'div') {
  const el = {
    tagName: tag,
    parent: null,
    children: [],
    dataset: {},
    style: {},
    attributes: {},
    listeners: {},
    _textContent: '',
    hidden: false,
    offsetWidth: 1,
    get textContent() {
      return this._textContent;
    },
    set textContent(value) {
      this._textContent = value;
      this.children = [];
    },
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
    setAttribute(name, value) {
      this.attributes[name] = String(value);
    },
    addEventListener(type, listener) {
      this.listeners[type] ??= [];
      this.listeners[type].push(listener);
    },
    emit(type) {
      let current = el;
      while (current) {
        for (const listener of current.listeners[type] ?? []) listener({ target: el });
        current = current.parent;
      }
    },
    click() {
      this.emit('click');
    },
    input(value) {
      this.value = value;
      this.emit('input');
    },
    querySelector(selector) {
      for (const child of this.children) {
        if (matches(child, selector)) return child;
        const found = child.querySelector(selector);
        if (found) return found;
      }
      return null;
    },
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
    closest(selector) {
      let current = el;
      while (current) {
        if (matches(current, selector)) return current;
        current = current.parent;
      }
      return null;
    },
  };
  return el;
}

function makeDocument() {
  const nodes = new Map();
  const initiallyHidden = new Set(['#game-tabs', '#tidy-panel', '#flip7-panel', '#done']);
  return {
    title: '',
    querySelector(selector) {
      if (!nodes.has(selector)) {
        const el = makeElement();
        el.hidden = initiallyHidden.has(selector);
        nodes.set(selector, el);
      }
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

test('Spielauswahl und Reiter laden die gewählten Bereiche', async () => {
  globalThis.document = makeDocument();
  await import('../src/main.js');

  const doc = globalThis.document;
  assert.equal(doc.querySelector('#game-picker').hidden, false);
  assert.equal(doc.querySelector('#game-tabs').hidden, true);
  assert.equal(doc.querySelector('#tidy-panel').hidden, true);
  assert.equal(doc.querySelector('#flip7-panel').hidden, true);
  assert.equal(doc.querySelector('#shelf').children.length, 0);
  assert.equal(doc.querySelector('#flip7-players').children.length, 2);

  doc.querySelector('#pick-flip7').click();
  assert.equal(doc.querySelector('#game-picker').hidden, true);
  assert.equal(doc.querySelector('#game-tabs').hidden, false);
  assert.equal(doc.querySelector('#flip7-panel').hidden, false);
  assert.equal(doc.querySelector('#tidy-panel').hidden, true);
  assert.equal(doc.querySelector('#flip7-tab').attributes['aria-pressed'], 'true');
  assert.equal(doc.title, 'Flip 7 – Punktezähler');

  let row = doc.querySelector('#flip7-players').children[0];
  row.children[0].children[0].input('Maya');
  const entry = row.children[1];
  assert.equal(entry.children[2].attributes['aria-label'], 'Rundenpunkte für Maya erhöhen');
  entry.children[2].click();
  entry.children[2].click();
  assert.equal(entry.children[1].value, '2');
  const otherRow = doc.querySelector('#flip7-players').children[1];
  otherRow.children[1].children[1].input('7');
  entry.children[3].click();

  assert.equal(otherRow.children[1].children[1].value, '7');
  row = doc.querySelector('#flip7-players').children[0];
  assert.equal(row.children[0].children[0].value, 'Maya');
  assert.equal(row.children[0].children[1].textContent, '2');
  assert.equal(row.children[1].children[1].value, '0');
  assert.equal(doc.querySelector('#flip7-status').textContent, '2 Punkte für Maya addiert.');

  doc.querySelector('#flip7-add').click();
  assert.equal(doc.querySelector('#flip7-players').children.length, 3);
  const addedRow = doc.querySelector('#flip7-players').children[2];
  addedRow.children[1].children[4].click();
  assert.equal(doc.querySelector('#flip7-players').children.length, 2);

  doc.querySelector('#tidy-tab').click();
  const bins = doc.querySelector('#shelf').children;
  assert.equal(doc.querySelector('#tidy-panel').hidden, false);
  assert.equal(doc.querySelector('#flip7-panel').hidden, true);
  assert.equal(bins.length, 6);
  assert.ok(bins.every((bin) => bin.classList.contains('bin')));
  assert.equal(bins.flatMap((bin) => bin.children[0].children).length, 9);
  assert.equal(doc.querySelector('#level-name').textContent, 'Level 1 von 20: Kleiner Vorrat');
  assert.equal(doc.querySelector('#status').textContent, 'Level 1 von 20: Kleiner Vorrat.');
  assert.equal(doc.querySelector('#done').hidden, true);
  assert.equal(doc.title, 'Level 1 – Tidy Game');

  doc.querySelector('#flip7-tab').click();
  assert.equal(doc.querySelector('#tidy-panel').hidden, true);
  assert.equal(doc.querySelector('#flip7-panel').hidden, false);
  assert.equal(doc.title, 'Flip 7 – Punktezähler');
});
