// Tidy Game — Level 1: Vorratsregal sortieren.
// Reines JavaScript als ES-Modul: kein Build, keine Abhängigkeiten.
// Der Spieler zieht die oberste Sache eines Fachs in ein anderes Fach.

/** Wie viele Sachen in ein Fach passen. */
const CAPACITY = 3;

/** Ab dieser Strecke in Pixeln gilt ein Zeigerdruck als Ziehen. */
const DRAG_THRESHOLD = 6;

const shelfEl = document.querySelector('#shelf');
const progressEl = document.querySelector('#progress');
const doneEl = document.querySelector('#done');
const resetEl = document.querySelector('#reset');

/** Der Startzustand des Levels. "Neu mischen" stellt ihn wieder her. */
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
 * entweder nichts oder die gleiche Sorte.
 * @param {HTMLElement} bin
 * @param {HTMLElement} piece
 */
function accepts(bin, piece) {
  const inside = pieces(bin);
  const top = inside[inside.length - 1];
  return (
    !bin.classList.contains('complete') &&
    inside.length < CAPACITY &&
    (!top || top.dataset.type === piece.dataset.type)
  );
}

/**
 * Schreibt den Inhalt eines Fachs in das aria-label, damit die Vorlesehilfe ihn nennt.
 * @param {HTMLElement} bin
 * @param {number} index
 */
function nameBin(bin, index) {
  const names = pieces(bin).map((p) => p.dataset.name);
  const content = names.length > 0 ? names.join(', ') : 'leer';
  bin.setAttribute('aria-label', `Fach ${index + 1}: ${content}`);
  bin.setAttribute('aria-pressed', bin === selected ? 'true' : 'false');
}

/** Zeichnet die oberste Sache, die Auswahl, die fertigen Fächer und den Fortschritt. */
function paint() {
  const all = bins();

  all.forEach((bin, index) => {
    const complete = isComplete(bin);
    const inside = pieces(bin);
    inside.forEach((piece, i) => piece.classList.toggle('top', !complete && i === inside.length - 1));
    bin.classList.toggle('selected', bin === selected);
    bin.classList.toggle('complete', complete);
    nameBin(bin, index);
  });

  const complete = all.filter(isComplete).length;
  progressEl.textContent = `${complete} / ${typeCount} Sorten sortiert`;
  doneEl.hidden = complete < typeCount;
}

/**
 * Zeigt am Fach kurz eine Abweisung.
 * @param {HTMLElement} bin
 */
function refuse(bin) {
  bin.classList.remove('nope');
  // Ein Neustart der Animation braucht einen Layout-Schritt dazwischen.
  void bin.offsetWidth;
  bin.classList.add('nope');
  setTimeout(() => bin.classList.remove('nope'), 320);
}

/**
 * Legt die Sache in das Fach.
 * @param {HTMLElement} piece
 * @param {HTMLElement} bin
 */
function move(piece, bin) {
  bin.querySelector('.bin-items').append(piece);
  selected = null;
  paint();
}

/** Das Fach unter einem Punkt, oder null. */
function binUnder(point) {
  const el = document.elementFromPoint(point.x, point.y);
  return el ? el.closest('.bin') : null;
}

/**
 * Ein Tipp auf ein Fach mit der Tastatur: auswählen, abwählen oder umlegen.
 * @param {HTMLElement} bin
 */
function tap(bin) {
  if (!selected) {
    if (bin.classList.contains('complete') || pieces(bin).length === 0) return;
    selected = bin;
    paint();
    return;
  }

  if (selected === bin) {
    selected = null;
    paint();
    return;
  }

  const source = pieces(selected);
  const piece = source[source.length - 1];
  if (!accepts(bin, piece)) {
    refuse(bin);
    selected = null;
    paint();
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
  const fits = target !== null && target !== drag.from && accepts(target, drag.piece);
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

  if (selected) {
    selected = null;
    paint();
  }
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

  if (!target || target === from) return;
  if (accepts(target, piece)) move(piece, target);
  else refuse(target);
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

// Das Ziehen übernimmt der Zeiger. Das eingebaute Ziehen des Browsers stört nur.
shelfEl.addEventListener('dragstart', (event) => event.preventDefault());

resetEl.addEventListener('click', () => {
  shelfEl.innerHTML = startState;
  selected = null;
  drag = null;
  paint();
});

paint();
