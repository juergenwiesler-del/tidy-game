// Einstieg: verbindet Eingabe, Regeln und Anzeige. Der Zustand liegt hier,
// die Regeln stehen in rules.js, das Zeichnen in view.js.
// Bedienung: Ziehen mit Maus oder Finger. Es gibt keine Tastaturbedienung.

import { ITEMS } from './items.js';
import { LEVELS } from './levels.js';
import { createBins, hasSpace, isComplete, isGrabbable, isWon, movePiece } from './rules.js';
import { mount, paint, markOver, shake, binAt } from './view.js';

/** Ab dieser Strecke in Pixeln gilt ein Zeigerdruck als Ziehen. */
const DRAG_THRESHOLD = 6;

const shelfEl = document.querySelector('#shelf');
const statusEl = document.querySelector('#status');
const doneEl = document.querySelector('#done');
const resetEl = document.querySelector('#reset');
const prevEl = document.querySelector('#prev');
const nextEl = document.querySelector('#next');
const nameEl = document.querySelector('#level-name');

/** Das laufende Level. */
let current = LEVELS[0];

/** Seine Nummer in LEVELS. */
let index = 0;

/** Der Spielzustand: ein Array je Fach, von unten nach oben. */
let bins = [];

/** Das laufende Ziehen mit Zeiger, oder null. */
let drag = null;

/** Schreibt eine Meldung in die Live-Zeile. Die Vorlesehilfe liest sie vor. */
function say(text) {
  statusEl.textContent = text;
}

/** Zeichnet den Zustand. */
function draw() {
  paint({ level: current, bins });
}

/**
 * Meldet einen Zug. Ist das Fach danach fertig oder das Level gelöst, sagt das
 * die Meldung.
 * @param {string} text
 * @param {number} binIndex
 */
function announce(text, binIndex) {
  // Den Satz für den Sieg trägt die Seite. So steht er an einer Stelle.
  if (isWon(bins, current.capacity)) say(doneEl.textContent.trim());
  else if (isComplete(bins[binIndex], current.capacity)) say(`Fach ${binIndex + 1} ist fertig.`);
  else say(text);
}

/**
 * Startet ein Level. Die Nummer läuft im Kreis, damit die Pfeile immer wirken.
 * @param {number} at
 */
function start(at) {
  index = (at + LEVELS.length) % LEVELS.length;
  current = LEVELS[index];
  bins = createBins(current);
  drag = null;
  mount(current);
  nameEl.textContent = `Level ${index + 1} von ${LEVELS.length}: ${current.name}`;
  document.title = `Level ${index + 1} – Tidy Game`;
  draw();
  say(`Level ${index + 1} von ${LEVELS.length}: ${current.name}.`);
}

/** Beendet das Ziehen und setzt die Sache an ihren Platz zurück. */
function endDrag() {
  drag.el.classList.remove('dragging');
  // Erst der Layout-Schritt, dann die Rückfahrt: so gleitet die Sache zurück.
  void drag.el.offsetWidth;
  drag.el.style.transform = '';
  markOver(-1);
  drag = null;
}

/**
 * Hebt das Fach unter dem Zeiger hervor, wenn es die Sache aufnimmt.
 * @param {{ x: number, y: number }} point
 * @param {number} from
 */
function markTarget(point, from) {
  const target = binAt(point);
  const fits = target !== -1 && target !== from && hasSpace(bins[target], current.capacity);
  markOver(fits ? target : -1);
}

shelfEl.addEventListener('pointerdown', (event) => {
  if (drag) return;
  if (event.pointerType === 'mouse' && event.button !== 0) return;

  const el = event.target.closest('.piece');
  if (!el) return;

  const bin = el.closest('.bin');
  if (!bin) return;

  const from = Number(bin.dataset.index);
  // Ein fertiges Fach gibt nichts her.
  if (!isGrabbable(bins[from], current.capacity)) return;

  const pieceIndex = bins[from].findIndex((piece) => piece.id === el.dataset.id);
  if (pieceIndex < 0) return;

  drag = {
    id: event.pointerId,
    el,
    from,
    pieceIndex,
    type: bins[from][pieceIndex].type,
    x: event.clientX,
    y: event.clientY,
    moved: false,
  };

  try {
    el.setPointerCapture(event.pointerId);
  } catch {
    // Ohne Zeigerbindung folgen die Ereignisse trotzdem dem Dokument.
  }
});

document.addEventListener('pointermove', (event) => {
  if (!drag || event.pointerId !== drag.id) return;

  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;

  if (!drag.moved) {
    if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    drag.moved = true;
    drag.el.classList.add('dragging');
  }

  drag.el.style.transform = `translate(${dx}px, ${dy}px) scale(1.12) rotate(-2deg)`;
  markTarget({ x: event.clientX, y: event.clientY }, drag.from);
});

document.addEventListener('pointerup', (event) => {
  if (!drag || event.pointerId !== drag.id) return;

  const { from, pieceIndex, type, moved } = drag;
  const target = moved ? binAt({ x: event.clientX, y: event.clientY }) : -1;
  endDrag();

  if (target === -1 || target === from) return;

  if (!hasSpace(bins[target], current.capacity)) {
    shake(target);
    say(`Fach ${target + 1} ist voll.`);
    return;
  }

  bins = movePiece(bins, from, pieceIndex, target);
  draw();
  announce(`${ITEMS[type].name} liegt in Fach ${target + 1}.`, target);
});

document.addEventListener('pointercancel', () => {
  if (drag) endDrag();
});

prevEl.addEventListener('click', () => start(index - 1));
nextEl.addEventListener('click', () => start(index + 1));

resetEl.addEventListener('click', () => {
  bins = createBins(current);
  drag = null;
  draw();
  say('Neu gestartet.');
});

start(0);
