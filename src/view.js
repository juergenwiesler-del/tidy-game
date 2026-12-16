// Zeichnet den Zustand ins DOM. Dieses Modul kennt keine Regel. Es liest den
// Zustand und die Level-Daten und schreibt Klassen und Elemente.

import { ITEMS } from './items.js';
import { isComplete, isWon, countComplete } from './rules.js';

/** Wie lange ein abweisendes Fach schüttelt. Länger als die Animation in styles.css. */
const REFUSE_MS = 320;

const shelfEl = document.querySelector('#shelf');
const progressEl = document.querySelector('#progress');
const doneEl = document.querySelector('#done');

/** Die Fächer als Elemente, in der Reihenfolge des Levels. */
let binEls = [];

/** Die Bildelemente der Sachen, nach ihrer Nummer. */
const pieceEls = new Map();

/**
 * Baut das Regal für ein Level. Ein Wechsel des Levels ruft diese Funktion.
 * @param {{ capacity: number, bins: string[][] }} level
 */
export function mount(level) {
  pieceEls.clear();
  binEls = [];
  shelfEl.textContent = '';
  shelfEl.dataset.slots = String(level.capacity);
  shelfEl.setAttribute('aria-label', `Regal mit ${level.bins.length} Fächern`);

  level.bins.forEach((_, index) => {
    const bin = document.createElement('div');
    bin.classList.add('bin');
    bin.dataset.index = String(index);
    // Die Fächer sind reine Behälter. Sie lassen sich nicht mit der Tastatur bedienen.
    bin.setAttribute('role', 'listitem');
    const items = document.createElement('span');
    items.classList.add('bin-items');
    bin.append(items);
    shelfEl.append(bin);
    binEls.push({ bin, items });
  });
}

/**
 * Holt das Bildelement einer Sache. Eine Sache behält ihr Element über alle
 * Züge, damit die Bewegung weich bleibt.
 * @param {{ id: string, type: string }} piece
 */
function pieceElement(piece) {
  const known = pieceEls.get(piece.id);
  if (known) return known;

  const img = document.createElement('img');
  img.classList.add('piece');
  img.dataset.id = piece.id;
  img.src = ITEMS[piece.type].img;
  img.alt = '';
  img.draggable = false;
  pieceEls.set(piece.id, img);
  return img;
}

/**
 * Bringt die Sachen eines Fachs in die Reihenfolge des Zustands.
 * @param {HTMLElement} items
 * @param {{ id: string, type: string }[]} pieces
 */
function fillItems(items, pieces) {
  pieces.forEach((piece, index) => {
    const el = pieceElement(piece);
    if (items.children[index] !== el) items.insertBefore(el, items.children[index] ?? null);
  });
  while (items.children.length > pieces.length) items.lastElementChild.remove();
}

/**
 * Schreibt den Zustand ins DOM: Sachen, Markierungen, Fortschritt, Meldung.
 * @param {{ level: { capacity: number, bins: string[][] }, bins: { id: string, type: string }[][] }} state
 */
export function paint(state) {
  const { level, bins } = state;

  bins.forEach((pieces, index) => {
    const { bin, items } = binEls[index];
    const finished = isComplete(pieces, level.capacity);
    const names = pieces.map((piece) => ITEMS[piece.type].name);

    fillItems(items, pieces);
    bin.classList.toggle('complete', finished);
    bin.setAttribute('aria-label', `Fach ${index + 1}: ${names.length > 0 ? names.join(', ') : 'leer'}`);
  });

  const complete = countComplete(bins, level.capacity);
  const types = new Set(level.bins.flat()).size;
  progressEl.textContent = `${complete} / ${types} Sorten sortiert`;
  doneEl.hidden = !isWon(bins, level.capacity);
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
