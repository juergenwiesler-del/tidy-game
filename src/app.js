// Tidy Game — Grundgerüst.
// Reines JavaScript als ES-Modul: kein Build, keine Abhängigkeiten.
// Die Demo prüft die Eingabe (Pointer Events = Maus, Stift und Finger).

const tray = document.querySelector('#tray');
const box = document.querySelector('#box');
const countEl = document.querySelector('#count');
const doneEl = document.querySelector('#done');

const items = Array.from(document.querySelectorAll('.item'));
const total = items.length;

/** Wie viele Gegenstände schon in der Kiste liegen. */
let sorted = 0;

/** Ein Ziehen beginnt erst nach ein paar Pixeln — ein Tippen soll nichts auslösen. */
const DRAG_THRESHOLD = 6;

/**
 * Hängt das Ziehen an einen Gegenstand.
 * @param {HTMLButtonElement} item
 */
function makeDraggable(item) {
  /** @type {{id: number, x: number, y: number, dx: number, dy: number, moved: boolean} | null} */
  let drag = null;

  item.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0, moved: false };

    // Der Gegenstand bekommt alle weiteren Pointer-Events, auch außerhalb seiner Fläche.
    item.setPointerCapture(event.pointerId);
  });

  item.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;

    drag.dx = event.clientX - drag.x;
    drag.dy = event.clientY - drag.y;

    if (!drag.moved) {
      if (Math.hypot(drag.dx, drag.dy) < DRAG_THRESHOLD) return;
      drag.moved = true;
      item.classList.add('dragging');
    }

    item.style.transform = `translate(${drag.dx}px, ${drag.dy}px) scale(1.12) rotate(-2deg)`;
    box.classList.toggle('hot', isOverBox(item));
  });

  item.addEventListener('pointerup', (event) => {
    if (!drag || event.pointerId !== drag.id) return;

    const { moved } = drag;
    const hit = isOverBox(item);
    resetDrag(item);
    drag = null;

    if (moved && hit) sortItem(item);
  });

  item.addEventListener('pointercancel', () => {
    resetDrag(item);
    drag = null;
  });

  // Tastatur: Enter oder Leertaste räumt den Gegenstand weg.
  // Bei Maus und Finger ist event.detail > 0 — dort entscheidet das Ziehen.
  item.addEventListener('click', (event) => {
    if (event.detail === 0) sortItem(item);
  });
}

/**
 * Setzt den Gegenstand nach einem Zug wieder an seinen Platz.
 * @param {HTMLButtonElement} item
 */
function resetDrag(item) {
  item.classList.remove('dragging');
  item.style.transform = '';
  box.classList.remove('hot');
}

/**
 * Mitte des Gegenstands — die aktuelle Position enthält bereits die Verschiebung,
 * weil `getBoundingClientRect()` Transformationen mitrechnet.
 * @param {HTMLElement} item
 */
function centerOf(item) {
  const rect = item.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

/**
 * Liegt der Gegenstand über der Kiste?
 * @param {HTMLElement} item
 */
function isOverBox(item) {
  const { x, y } = centerOf(item);
  const rect = box.getBoundingClientRect();
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

/**
 * Gegenstand landet in der Kiste.
 * @param {HTMLButtonElement} item
 */
function sortItem(item) {
  if (item.dataset.sorted === 'true') return;
  item.dataset.sorted = 'true';
  item.remove();

  sorted += 1;
  countEl.textContent = `${sorted} / ${total}`;

  if (sorted === total) {
    doneEl.hidden = false;
    tray.hidden = true;
  }
}

items.forEach(makeDraggable);
countEl.textContent = `${sorted} / ${total}`;
