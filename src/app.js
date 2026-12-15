// Tidy Game — Level 1: Kleiderschrank einräumen.
// Reines JavaScript als ES-Modul: kein Build, keine Abhängigkeiten.
// Der Spieler zieht Gegenstände aus den Kisten in das Fach der gleichen Sorte.

const progressEl = document.querySelector('#progress');
const doneEl = document.querySelector('#done');

const slots = Array.from(document.querySelectorAll('.slot'));
const items = Array.from(document.querySelectorAll('.item'));

/** Anzahl aller Gegenstände im Level. */
const total = items.length;

/** Wie viele Gegenstände schon im richtigen Fach liegen. */
let sorted = 0;

/** Ein Ziehen beginnt erst nach ein paar Pixeln — ein Tippen soll nichts auslösen. */
const DRAG_THRESHOLD = 6;

/**
 * Hängt das Ziehen an einen Gegenstand.
 * @param {HTMLButtonElement} item
 */
function makeDraggable(item) {
  /**
   * @type {{
   *   id: number,
   *   x: number,
   *   y: number,
   *   dx: number,
   *   dy: number,
   *   center: {x: number, y: number},
   *   moved: boolean
   * } | null}
   */
  let drag = null;

  item.addEventListener('pointerdown', (event) => {
    if (item.dataset.sorted === 'true') return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dx: 0,
      dy: 0,
      // Die Mitte beim Greifen. Sie wandert mit dem Zeiger, nicht mit der Optik.
      center: centerOf(item),
      moved: false,
    };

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
    markHotSlot(pointOf(drag), item.dataset.category);
  });

  item.addEventListener('pointerup', (event) => {
    if (!drag || event.pointerId !== drag.id) return;

    const { moved } = drag;
    const target = slotUnder(pointOf(drag));
    resetDrag(item);
    drag = null;

    if (!moved || !target) return;

    if (target.dataset.category === item.dataset.category) {
      place(item, target);
    } else {
      refuse(target);
    }
  });

  item.addEventListener('pointercancel', () => {
    resetDrag(item);
    drag = null;
  });

  // Tastatur: Enter oder Leertaste legt den Gegenstand ins richtige Fach.
  // Bei Maus und Finger ist event.detail > 0 — dort entscheidet das Ziehen.
  item.addEventListener('click', (event) => {
    if (event.detail !== 0) return;
    place(item, slotFor(item));
  });
}

/**
 * Setzt den Gegenstand nach einem Zug wieder an seinen Platz.
 * @param {HTMLButtonElement} item
 */
function resetDrag(item) {
  item.classList.remove('dragging');
  item.style.transform = '';
  slots.forEach((slot) => slot.classList.remove('hot'));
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
 * Geplante Mitte des Gegenstands während eines Zugs.
 * @param {{center: {x: number, y: number}, dx: number, dy: number}} drag
 */
function pointOf(drag) {
  return { x: drag.center.x + drag.dx, y: drag.center.y + drag.dy };
}

/**
 * Fach unter der geplanten Mitte, oder null.
 * @param {{x: number, y: number}} point
 * @returns {HTMLElement | null}
 */
function slotUnder(point) {
  return (
    slots.find((slot) => {
      const rect = slot.getBoundingClientRect();
      return point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom;
    }) ?? null
  );
}

/**
 * Fach, das zur Sorte des Gegenstands gehört.
 * @param {HTMLElement} item
 * @returns {HTMLElement | null}
 */
function slotFor(item) {
  return slots.find((slot) => slot.dataset.category === item.dataset.category) ?? null;
}

/**
 * Hebt das Fach hervor, das die gezogene Sache aufnimmt.
 * @param {{x: number, y: number}} point
 * @param {string | undefined} category
 */
function markHotSlot(point, category) {
  const target = slotUnder(point);
  const fits = target !== null && target.dataset.category === category;
  slots.forEach((slot) => slot.classList.toggle('hot', fits && slot === target));
}

/**
 * Zeigt am falschen Fach kurz eine Abweisung.
 * @param {HTMLElement} slot
 */
function refuse(slot) {
  slot.classList.remove('nope');
  // Ein Neustart der Animation braucht einen Layout-Schritt dazwischen.
  void slot.offsetWidth;
  slot.classList.add('nope');
  setTimeout(() => slot.classList.remove('nope'), 320);
}

/**
 * Legt den Gegenstand ins Fach und zählt den Fortschritt.
 * @param {HTMLButtonElement} item
 * @param {HTMLElement | null} slot
 */
function place(item, slot) {
  if (!slot || item.dataset.sorted === 'true') return;

  item.dataset.sorted = 'true';
  slot.querySelector('.slot-items').append(item);

  sorted += 1;
  progressEl.textContent = `${sorted} / ${total} einsortiert`;

  if (sorted === total) doneEl.hidden = false;
}

items.forEach(makeDraggable);
progressEl.textContent = `${sorted} / ${total} einsortiert`;
