// Tidy Game — Level 1: Vorratsregal sortieren.
// Reines JavaScript als ES-Modul: kein Build, keine Abhängigkeiten.
// Der Spieler zieht die oberste Sache eines Fachs in ein anderes Fach.

/** Wie viele Sachen in ein Fach passen. */
const CAPACITY = 3;

/** Ab dieser Strecke in Pixeln gilt ein Zeigerdruck als Ziehen. */
const DRAG_THRESHOLD = 6;

/** Wartezeit nach dem Schütteln. Sie ist länger als die Animation in styles.css. */
const REFUSE_MS = 320;

/** Der Name einer Sorte. Die Vorlesehilfe nennt ihn. */
const NAMES = { milch: 'Milch', schoko: 'Schokolade', konserve: 'Konserve' };

const shelfEl = document.querySelector('#shelf');
const progressEl = document.querySelector('#progress');
const statusEl = document.querySelector('#status');
const doneEl = document.querySelector('#done');
const resetEl = document.querySelector('#reset');

/** Der Startzustand des Levels. "Neu starten" stellt ihn wieder her. */
const startState = shelfEl.innerHTML;

/** Das für die Tastatur gewählte Fach, oder null. */
let selected = null;

/** Das laufende Ziehen mit Zeiger, oder null. */
let drag = null;

/** Anzahl der Sorten im Level. */
const typeCount = new Set(Array.from(shelfEl.querySelectorAll('.piece')).map((p) => p.dataset.type)).size;

/** Alle Fächer in Reihenfolge. */
function bins() {
  return Array.from(shelfEl.querySelectorAll('.bin'));
}

/**
 * Die Sachen in einem Fach, von links nach rechts.
 * Die letzte Sache liegt oben und ist als einzige greifbar.
 * @param {HTMLElement} bin
 */
function pieces(bin) {
  return Array.from(bin.querySelectorAll('.piece'));
}

/**
 * Ein Fach ist fertig, wenn es voll ist und nur eine Sorte enthält.
 * @param {HTMLElement} bin
 */
function isComplete(bin) {
  const inside = pieces(bin);
  return inside.length === CAPACITY && inside.every((p) => p.dataset.type === inside[0].dataset.type);
}

/**
 * Nimmt ein Fach diese Sache auf? Platz muss frei sein, und oben liegt
 * entweder nichts oder die gleiche Sorte. Ein volles Fach nimmt nichts an.
 * @param {HTMLElement} bin
 * @param {HTMLElement} piece
 */
function accepts(bin, piece) {
  const inside = pieces(bin);
  const top = inside[inside.length - 1];
  return inside.length < CAPACITY && (!top || top.dataset.type === piece.dataset.type);
}

/**
 * Nimmt das Zielfach die Sache auf? Das eigene Fach zählt nicht.
 * @param {HTMLElement | null} from
 * @param {HTMLElement | null} target
 * @param {HTMLElement} piece
 */
function canAccept(from, target, piece) {
  return target !== null && target !== from && accepts(target, piece);
}

/**
 * Schreibt eine Meldung in die Live-Zeile. Die Vorlesehilfe liest sie vor.
 * @param {string} text
 */
function say(text) {
  statusEl.textContent = text;
}

/**
 * Schreibt den Inhalt eines Fachs in das aria-label.
 * @param {HTMLElement} bin
 * @param {number} index
 * @param {boolean} isSelected
 */
function nameBin(bin, index, isSelected) {
  const names = pieces(bin).map((p) => NAMES[p.dataset.type]);
  const content = names.length > 0 ? names.join(', ') : 'leer';
  bin.setAttribute('aria-label', `Fach ${index + 1}: ${content}`);
  bin.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
}

/** Zeichnet die oberste Sache, die Auswahl, die fertigen Fächer und den Fortschritt. */
function paint() {
  const all = bins();
  let complete = 0;

  all.forEach((bin, index) => {
    const finished = isComplete(bin);
    const inside = pieces(bin);
    const isSelected = bin === selected;

    inside.forEach((piece, i) => piece.classList.toggle('top', !finished && i === inside.length - 1));
    bin.classList.toggle('complete', finished);
    bin.classList.toggle('selected', isSelected);
    nameBin(bin, index, isSelected);
    if (finished) complete += 1;
  });

  progressEl.textContent = `${complete} / ${typeCount} Sorten sortiert`;
  doneEl.hidden = complete < typeCount;
}

/** Hebt die Tastatur-Auswahl auf und zeichnet neu. */
function clearSelection() {
  selected = null;
  paint();
}

/**
 * Zeigt am Fach kurz eine Abweisung und meldet sie.
 * @param {HTMLElement} bin
 * @param {HTMLElement} piece
 */
function refuse(bin, piece) {
  const number = bins().indexOf(bin) + 1;
  bin.classList.remove('nope');
  // Ein Neustart der Animation braucht einen Layout-Schritt dazwischen.
  void bin.offsetWidth;
  bin.classList.add('nope');
  setTimeout(() => bin.classList.remove('nope'), REFUSE_MS);
  say(`Fach ${number} nimmt ${NAMES[piece.dataset.type]} nicht auf.`);
}

/**
 * Legt die Sache in das Fach und meldet das Ergebnis.
 * @param {HTMLElement} piece
 * @param {HTMLElement} bin
 */
function move(piece, bin) {
  const name = NAMES[piece.dataset.type];
  const number = bins().indexOf(bin) + 1;

  bin.querySelector('.bin-items').append(piece);
  clearSelection();
  say(isComplete(bin) ? `Fach ${number} ist fertig.` : `${name} liegt in Fach ${number}.`);
}

/** Das Fach unter einem Punkt, oder null. */
function binUnder(point) {
  const el = document.elementFromPoint(point.x, point.y);
  return el ? el.closest('.bin') : null;
}

/**
 * Ein Klick der Tastatur auf ein Fach: wählen, abwählen oder umlegen.
 * @param {HTMLElement} bin
 */
function tap(bin) {
  const number = bins().indexOf(bin) + 1;

  if (!selected) {
    if (isComplete(bin) || pieces(bin).length === 0) return;
    selected = bin;
    paint();
    say(`Fach ${number} gewählt.`);
    return;
  }

  if (selected === bin) {
    clearSelection();
    say('Auswahl aufgehoben.');
    return;
  }

  const piece = pieces(selected).pop();
  if (!canAccept(selected, bin, piece)) {
    // Die Auswahl bleibt stehen, damit der Spieler ein anderes Fach wählen kann.
    refuse(bin, piece);
    return;
  }

  move(piece, bin);
}

/** Beendet das Ziehen und setzt die Sache an ihren Platz zurück. */
function endDrag() {
  const { piece } = drag;
  piece.classList.remove('dragging');
  // Erst der Layout-Schritt, dann die Rückfahrt: so gleitet die Sache zurück.
  void piece.offsetWidth;
  piece.style.transform = '';
  bins().forEach((bin) => bin.classList.remove('over'));
  drag = null;
}

/**
 * Hebt das Fach unter dem Zeiger hervor, wenn es die Sache aufnimmt.
 * @param {{x: number, y: number}} point
 */
function markTarget(point) {
  const target = binUnder(point);
  const fits = canAccept(drag.from, target, drag.piece);
  bins().forEach((bin) => bin.classList.toggle('over', fits && bin === target));
}

shelfEl.addEventListener('pointerdown', (event) => {
  if (drag) return;
  if (event.pointerType === 'mouse' && event.button !== 0) return;

  const piece = event.target.closest('.piece');
  // Nur die oberste Sache eines offenen Fachs ist greifbar.
  if (!piece || !piece.classList.contains('top')) return;

  drag = {
    id: event.pointerId,
    piece,
    from: piece.closest('.bin'),
    x: event.clientX,
    y: event.clientY,
    moved: false,
  };

  try {
    piece.setPointerCapture(event.pointerId);
  } catch {
    // Ohne Zeigerbindung folgen die Ereignisse trotzdem dem Dokument.
  }

  if (selected) clearSelection();
});

document.addEventListener('pointermove', (event) => {
  if (!drag || event.pointerId !== drag.id) return;

  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;

  if (!drag.moved) {
    if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    drag.moved = true;
    drag.piece.classList.add('dragging');
  }

  drag.piece.style.transform = `translate(${dx}px, ${dy}px) scale(1.12) rotate(-2deg)`;
  markTarget({ x: event.clientX, y: event.clientY });
});

document.addEventListener('pointerup', (event) => {
  if (!drag || event.pointerId !== drag.id) return;

  const { piece, from, moved } = drag;
  const target = moved ? binUnder({ x: event.clientX, y: event.clientY }) : null;
  endDrag();

  if (canAccept(from, target, piece)) move(piece, target);
  else if (target && target !== from) refuse(target, piece);
});

document.addEventListener('pointercancel', () => {
  if (drag) endDrag();
});

shelfEl.addEventListener('click', (event) => {
  // Maus und Finger ziehen. Nur die Tastatur erzeugt einen Klick ohne Zählung.
  if (event.detail !== 0) return;
  const bin = event.target.closest('.bin');
  if (bin) tap(bin);
});

resetEl.addEventListener('click', () => {
  shelfEl.innerHTML = startState;
  drag = null;
  clearSelection();
  say('Neu gestartet.');
});

paint();
