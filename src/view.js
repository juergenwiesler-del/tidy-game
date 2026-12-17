// Zeichnet den Zustand ins DOM. Dieses Modul kennt keine Regel. Es liest den
// Zustand und die Level-Daten und schreibt Klassen und Elemente.

import { TYPES, countTypes } from './types.js';
import { levelsInCategory, levelTitle } from './levels.js';
import { isComplete, isFrozen, isWon } from './rules.js';

/** Wie lange ein abweisendes Fach schüttelt. Länger als die Animation in styles.css. */
const REFUSE_MS = 320;

const shelfEl = document.querySelector('#shelf');
const progressEl = document.querySelector('#progress');
const doneEl = document.querySelector('#done');
const timerEl = document.querySelector('#timer');
const resultsListEl = document.querySelector('#results-list');
const bonusListEl = document.querySelector('#bonus-list');

/** Die Fächer als Elemente, in der Reihenfolge des Levels. */
let binEls = [];

/** Die Zahl der Sorten im laufenden Level. Sie ändert sich nur beim Wechsel. */
let typeCount = 0;

/** Die Bildelemente der Items, nach ihrer Nummer. */
const itemEls = new Map();

/**
 * Baut das Regal für ein Level. Ein Wechsel des Levels ruft diese Funktion.
 * @param {{ capacity: number, bins: string[][] }} level
 */
export function mount(level) {
  itemEls.clear();
  binEls = [];
  shelfEl.textContent = '';
  shelfEl.dataset.slots = String(level.capacity);
  shelfEl.dataset.bins = String(level.bins.length);
  shelfEl.setAttribute('aria-label', `Regal mit ${level.bins.length} Fächern`);
  typeCount = countTypes(level);

  level.bins.forEach((_, index) => {
    const bin = document.createElement('div');
    bin.classList.add('bin');
    bin.dataset.index = String(index);
    bin.setAttribute('role', 'listitem');
    const itemsEl = document.createElement('span');
    itemsEl.classList.add('bin-items');
    bin.append(itemsEl);
    shelfEl.append(bin);
    binEls.push({ bin, itemsEl });
  });
}

/**
 * Holt das Bildelement eines Items. Ein Item behält sein Element über alle
 * Züge, damit die Bewegung weich bleibt.
 * @param {{ id: string, type: string }} item
 */
function itemElement(item) {
  const known = itemEls.get(item.id);
  if (known) return known;

  const wrap = document.createElement('span');
  wrap.classList.add('item-wrap');
  wrap.dataset.id = item.id;
  if (item.fx === 'key') wrap.classList.add('fx-key');
  if (item.fx === 'ice') wrap.classList.add('fx-ice');
  if (item.fx === 'bomb') wrap.classList.add('fx-bomb');

  const img = document.createElement('img');
  img.classList.add('item');
  img.dataset.id = item.id;
  img.src = TYPES[item.type].img;
  img.alt = '';
  img.draggable = false;
  wrap.append(img);
  itemEls.set(item.id, wrap);
  return wrap;
}

/**
 * Bringt die Items eines Fachs in die Reihenfolge des Zustands.
 * @param {HTMLElement} itemsEl
 * @param {{ id: string, type: string }[]} items
 */
function fillItems(itemsEl, items) {
  items.forEach((item, index) => {
    const el = itemElement(item);
    // Das Eis-Abzeichen verschwindet, sobald das Item aufgetaut ist.
    el.classList.toggle('fx-ice', isFrozen(item));
    if (itemsEl.children[index] !== el) itemsEl.insertBefore(el, itemsEl.children[index] ?? null);
  });
  while (itemsEl.children.length > items.length) itemsEl.lastElementChild.remove();
}

/**
 * Schreibt den Zustand ins DOM: Items, Markierungen, Fortschritt, Meldung.
 * @param {{ level: { capacity: number, bins: unknown[][] }, bins: { id: string, type: string }[][], locks: Set<number> }} state
 */
export function paint(state) {
  const { level, bins, locks } = state;
  let complete = 0;

  bins.forEach((items, index) => {
    const { bin, itemsEl } = binEls[index];
    const finished = isComplete(items, level.capacity);
    const locked = locks.has(index);
    const names = items.map((item) => TYPES[item.type].name);

    if (finished) complete += 1;
    fillItems(itemsEl, items);
    bin.classList.toggle('complete', finished);
    bin.classList.toggle('locked', locked);
    const stateText = locked ? 'verschlossen, ' : '';
    bin.setAttribute(
      'aria-label',
      `Fach ${index + 1}: ${stateText}${names.length > 0 ? names.join(', ') : 'leer'}`,
    );
  });

  progressEl.textContent = `${complete} / ${typeCount} Sorten sortiert`;
  doneEl.hidden = !isWon(bins, level.capacity);
}

/**
 * Formatiert Sekunden als m:ss.
 * @param {number} totalSeconds
 */
export function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Schreibt die laufende Zeit des Levels in die Anzeige.
 * @param {number} totalSeconds
 */
export function paintTimer(totalSeconds) {
  timerEl.textContent = formatTime(totalSeconds);
}

/**
 * Füllt die Ergebnisliste im Dialog: jedes Level mit Status und bester Zeit.
 * @param {{ name: string }[]} levels
 * @param {{ done: number[], times: Record<string, number> }} results
 */
function paintResultGroup(listEl, levels, results, category) {
  listEl.textContent = '';
  for (const level of levelsInCategory(levels, category)) {
    const index = levels.indexOf(level);
    const solved = results.done.includes(index);
    const li = document.createElement('li');
    li.classList.add('result');
    if (solved) li.classList.add('solved');
    li.dataset.index = String(index);
    li.setAttribute('role', 'button');
    li.setAttribute('tabindex', '0');
    const time = results.times?.[String(index)];
    let status = 'nicht gelöst';
    if (solved) {
      status = Number.isSafeInteger(time) && time >= 0
        ? `gelöst in ${formatTime(time)}`
        : 'gelöst, Zeit nicht verfügbar';
    }
    const title = levelTitle(level, levels);
    li.textContent = `${title} – ${level.name}: ${status}`;
    li.setAttribute('aria-label', `${title}, ${level.name}, ${status}. Auswählen zum Level wechseln.`);
    listEl.append(li);
  }
}

export function paintResults(levels, results) {
  paintResultGroup(resultsListEl, levels, results, 'regular');
  paintResultGroup(bonusListEl, levels, results, 'bonus');
}

/**
 * Hebt genau ein Fach als Ziel hervor, oder keines bei -1.
 * @param {number} index
 */
export function markOver(index) {
  binEls.forEach(({ bin }, at) => bin.classList.toggle('over', at === index));
}

/**
 * Zeigt an einem Fach kurz eine Abweisung.
 * @param {number} index
 */
export function shake(index) {
  const { bin } = binEls[index];
  bin.classList.remove('nope');
  // Ein Neustart der Animation braucht einen Layout-Schritt dazwischen.
  void bin.offsetWidth;
  bin.classList.add('nope');
  setTimeout(() => bin.classList.remove('nope'), REFUSE_MS);
}

/**
 * Das Fach unter einem Punkt, oder -1.
 * @param {{ x: number, y: number }} point
 */
export function binAt(point) {
  const hit = document.elementFromPoint(point.x, point.y);
  const bin = hit ? hit.closest('.bin') : null;
  return bin ? Number(bin.dataset.index) : -1;
}
