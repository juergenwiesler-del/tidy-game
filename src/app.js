// Tidy Game — Level 1: Vorratsregal sortieren.
// Reines JavaScript als ES-Modul: kein Build, keine Abhängigkeiten.
// Der Spieler tippt erst ein Fach an und dann ein zweites Fach als Ziel.

/** Wie viele Sachen in ein Fach passen. */
const CAPACITY = 3;

const shelfEl = document.querySelector('#shelf');
const progressEl = document.querySelector('#progress');
const doneEl = document.querySelector('#done');
const resetEl = document.querySelector('#reset');

/** Der Startzustand des Levels. "Neu mischen" stellt ihn wieder her. */
const startState = shelfEl.innerHTML;

/** Das gerade angetippte Fach, oder null. */
let selected = null;

/** Anzahl der Sorten im Level. */
const typeCount = new Set(Array.from(shelfEl.querySelectorAll('.piece')).map((p) => p.dataset.type)).size;

/** Alle Fächer in Reihenfolge. */
function bins() {
  return Array.from(shelfEl.querySelectorAll('.bin'));
}

/**
 * Die Sachen in einem Fach, von links nach rechts.
 * Die letzte Sache liegt oben und wird zuerst bewegt.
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

/** Zeichnet Auswahl, Markierungen und Fortschritt neu. */
function paint() {
  const all = bins();
  all.forEach((bin, index) => {
    bin.classList.toggle('selected', bin === selected);
    bin.classList.toggle('complete', isComplete(bin));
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
 * Ein Tipp auf ein Fach: auswählen, abwählen oder umlegen.
 * @param {HTMLElement} bin
 */
function tap(bin) {
  if (bin.classList.contains('complete')) {
    refuse(bin);
    return;
  }

  if (!selected) {
    if (pieces(bin).length === 0) return;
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
  const target = pieces(bin);
  const piece = source[source.length - 1];
  const targetTop = target[target.length - 1];
  const fits = target.length < CAPACITY && (!targetTop || targetTop.dataset.type === piece.dataset.type);

  if (!fits) {
    refuse(bin);
    selected = null;
    paint();
    return;
  }

  bin.querySelector('.bin-items').append(piece);
  selected = null;
  paint();
}

shelfEl.addEventListener('click', (event) => {
  const bin = event.target.closest('.bin');
  if (bin) tap(bin);
});

resetEl.addEventListener('click', () => {
  shelfEl.innerHTML = startState;
  selected = null;
  paint();
});

paint();
