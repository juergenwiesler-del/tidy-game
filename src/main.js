// Einstieg: verbindet Eingabe, Regeln und Anzeige. Der Zustand liegt hier,
// die Regeln stehen in rules.js, das Zeichnen in view.js.
// Bedienung des Sortier-Spiels: Ziehen mit Maus oder Finger.

import { TYPES } from './types.js';
import { LEVELS, REGULAR_LEVELS, BONUS_LEVELS, levelLabel, levelTitle } from './levels.js';
import { createBins, getMoveBlocker, isComplete, isFrozen, isGrabbable, isWon, moveItem, openLock } from './rules.js';
import { mount, paint, paintTimer, paintResults, markOver, shake, binAt } from './view.js';
import { loadResults, saveResults, clearResults, markSolved } from './progress.js';
import { initFlip7 } from './flip7.js';

/** Ab dieser Strecke in Pixeln gilt ein Zeigerdruck als Ziehen. */
const DRAG_THRESHOLD = 6;

const shelfEl = document.querySelector('#shelf');
const statusEl = document.querySelector('#status');
const doneEl = document.querySelector('#done');
const resetEl = document.querySelector('#reset');
const prevEl = document.querySelector('#prev');
const nextEl = document.querySelector('#next');
const nameEl = document.querySelector('#level-name');
const resultsEl = document.querySelector('#results');
const dialogEl = document.querySelector('#results-dialog');
const resultsListEl = document.querySelector('#results-list');
const bonusListEl = document.querySelector('#bonus-list');
const resultsResetEl = document.querySelector('#results-reset');
const resultsCloseEl = document.querySelector('#results-close');
const boomDialogEl = document.querySelector('#boom-dialog');
const boomOkEl = document.querySelector('#boom-ok');
const pickerEl = document.querySelector('#game-picker');
const tabsEl = document.querySelector('#game-tabs');
const tidyPanelEl = document.querySelector('#tidy-panel');
const flipPanelEl = document.querySelector('#flip7-panel');
const tidyTabEl = document.querySelector('#tidy-tab');
const flipTabEl = document.querySelector('#flip7-tab');
const appTitleEl = document.querySelector('#app-title');
const appPitchEl = document.querySelector('#app-pitch');

/**
 * Der lokale Speicher. In manchen Umgebungen (zum Beispiel privates Fenster)
 * wirft schon der Zugriff. Dann läuft das Spiel ohne Speicherung.
 */
function getStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

const storage = getStorage();

/** Die gespeicherten Ergebnisse: gelöste Level und beste Zeiten. */
let results = loadResults(storage, LEVELS.length);

/** Das laufende Level. Seine Nummer ist sein Platz in LEVELS. */
let current = LEVELS[0];

/** Der Spielzustand: ein Array je Fach, von links nach rechts. */
let bins = [];

/** Die verschlossenen Fächer des laufenden Levels. */
let locks = new Set();

/** Das laufende Ziehen mit Zeiger, oder null. */
let drag = null;

/** Startzeitpunkt des laufenden Levels in Millisekunden. */
let startedAt = 0;

/** Die laufende Timer-Uhr, oder null. */
let timerId = null;

let activeGame = null;
let tidyStarted = false;
let pausedSeconds = 0;

/** Schreibt eine Meldung in die Live-Zeile. Die Vorlesehilfe liest sie vor. */
function say(text) {
  statusEl.textContent = text;
}

/** Zeichnet den Zustand. */
function draw() {
  paint({ level: current, bins, locks });
}

/** Sekunden seit Start des laufenden Levels. */
function elapsedSeconds() {
  return Math.max(0, Math.floor((Date.now() - startedAt) / 1000));
}

/** Startet die Level-Uhr neu. Es gibt kein Zeitlimit, sie zeigt nur die Zeit. */
function startTimer(initialSeconds = 0) {
  if (timerId !== null) clearInterval(timerId);
  startedAt = Date.now() - initialSeconds * 1000;
  paintTimer(initialSeconds);
  timerId = setInterval(() => paintTimer(elapsedSeconds()), 1000);
  // In Node (Test) hält die Uhr den Prozess sonst offen.
  timerId.unref?.();
}

/** Hält die Level-Uhr an. */
function stopTimer() {
  if (timerId !== null) clearInterval(timerId);
  timerId = null;
}

function pauseTimer() {
  if (timerId === null) return;
  pausedSeconds = elapsedSeconds();
  stopTimer();
}

function resumeTimer() {
  if (timerId !== null || isWon(bins, current.capacity)) return;
  startTimer(pausedSeconds);
}

/** Schreibt die Zahl der gelösten Level in die Ergebnisse-Schaltfläche. */
function updateResultsButton() {
  resultsEl.textContent = `Ergebnisse (${results.done.length} / ${LEVELS.length})`;
}

/**
 * Der Index des ersten nicht gelösten regulären Levels.
 * Nach der Auswahl von Tidy Game startet das Spiel dort.
 */
function firstUnsolved() {
  for (const level of REGULAR_LEVELS) {
    const index = LEVELS.indexOf(level);
    if (!results.done.includes(index)) return index;
  }
  return LEVELS.indexOf(REGULAR_LEVELS[0]);
}

/**
 * Wechselt aus dem Ergebnis-Dialog zu einem Level.
 * @param {number} index
 */
function jumpToLevel(index) {
  dialogEl.close();
  start(index);
}

/** Setzt das laufende Level auf seinen Startzustand zurück. */
function reset() {
  bins = createBins(current);
  locks = new Set(current.locked ?? []);
  drag = null;
  pausedSeconds = 0;
  startTimer();
  draw();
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
 * Startet ein Level. Die Pfeile laufen innerhalb der Kategorie im Kreis.
 * @param {number} at
 */
function start(at) {
  stopTimer();
  pausedSeconds = 0;
  current = LEVELS[(at + LEVELS.length) % LEVELS.length];
  mount(current);
  reset();
  const index = LEVELS.indexOf(current);
  const label = `${levelLabel(current)}: ${current.name}`;
  const doneMark = results.done.includes(index) ? ' ✓' : '';
  nameEl.textContent = `${label}${doneMark}`;
  document.title = `${levelTitle(current)} – Tidy Game`;
  prevEl.setAttribute('aria-label', current.category === 'bonus' ? 'Voriges Bonus-Level' : 'Voriges Level');
  nextEl.setAttribute('aria-label', current.category === 'bonus' ? 'Nächstes Bonus-Level' : 'Nächstes Level');
  updateResultsButton();
  say(`${label}.`);
}

function selectGame(game) {
  if (activeGame === game) return;
  if (activeGame === 'tidy') pauseTimer();
  const tidy = game === 'tidy';
  activeGame = game;
  pickerEl.hidden = true;
  tabsEl.hidden = false;
  tidyPanelEl.hidden = !tidy;
  flipPanelEl.hidden = tidy;
  tidyTabEl.setAttribute('aria-pressed', String(tidy));
  flipTabEl.setAttribute('aria-pressed', String(!tidy));
  appTitleEl.textContent = tidy ? 'Tidy Game' : 'Flip 7';
  appPitchEl.textContent = tidy
    ? 'Gleiche Items in ein Fach. Ein kleines Sortier-Spiel für Desktop und Handy.'
    : 'Haltet die Punkte eurer Flip-7-Runde fest.';

  if (!tidy) {
    document.title = 'Flip 7 – Punktezähler';
    return;
  }

  if (!tidyStarted) {
    tidyStarted = true;
    start(firstUnsolved());
    return;
  }

  document.title = `${levelTitle(current)} – Tidy Game`;
  resumeTimer();
}

/** Beendet das Ziehen und setzt das Item an seinen Platz zurück. */
function endDrag() {
  drag.el.classList.remove('dragging');
  // Erst der Layout-Schritt, dann die Rückfahrt: so gleitet das Item zurück.
  void drag.el.offsetWidth;
  drag.el.style.transform = '';
  markOver(-1);
  drag = null;
}

/**
 * Das Fach unter einem Punkt, wenn es nicht das eigene ist. Sonst -1.
 * @param {{ x: number, y: number }} point
 * @param {number} from
 */
function otherBin(point, from) {
  const target = binAt(point);
  return target === from ? -1 : target;
}

/**
 * Hebt das Fach unter dem Zeiger hervor, wenn es das Item aufnimmt.
 * @param {{ x: number, y: number }} point
 * @param {number} from
 */
function markTarget(point, from, itemIndex) {
  const target = otherBin(point, from);
  const allowed = target !== -1
    && getMoveBlocker(bins, from, itemIndex, target, current.capacity, locks) === null;
  markOver(allowed ? target : -1);
}

shelfEl.addEventListener('pointerdown', (event) => {
  if (drag) return;
  if (event.pointerType === 'mouse' && event.button !== 0) return;

  const el = event.target.closest('.item-wrap');
  if (!el) return;

  const bin = el.closest('.bin');
  if (!bin) return;

  const from = Number(bin.dataset.index);
  // Ein fertiges Fach gibt nichts her.
  if (!isGrabbable(bins[from], current.capacity)) return;

  const itemIndex = bins[from].findIndex((item) => item.id === el.dataset.id);
  if (itemIndex < 0) return;

  // Gefrorene Items sind nicht greifbar.
  if (isFrozen(bins[from][itemIndex])) {
    shake(from);
    say('Noch gefroren.');
    return;
  }

  drag = {
    id: event.pointerId,
    el,
    from,
    itemIndex,
    type: bins[from][itemIndex].type,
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
  markTarget({ x: event.clientX, y: event.clientY }, drag.from, drag.itemIndex);
});

document.addEventListener('pointerup', (event) => {
  if (!drag || event.pointerId !== drag.id) return;

  const { from, itemIndex, type, moved } = drag;
  const target = moved ? otherBin({ x: event.clientX, y: event.clientY }, from) : -1;
  endDrag();

  if (target === -1) return;

  const item = bins[from][itemIndex];
  const blocker = getMoveBlocker(bins, from, itemIndex, target, current.capacity, locks);

  if (blocker === 'full') {
    shake(target);
    say(`Fach ${target + 1} ist voll.`);
    return;
  }

  if (blocker === 'locked') {
    shake(target);
    say(`Fach ${target + 1} ist verschlossen.`);
    return;
  }

  if (blocker === 'bomb') {
    say('Die Bombe ist explodiert!');
    boomDialogEl.showModal();
    return;
  }

  if (blocker !== null) return;

  bins = moveItem(bins, from, itemIndex, target);
  locks = openLock(locks, item, target);
  draw();

  if (isWon(bins, current.capacity)) {
    stopTimer();
    markSolved(results, LEVELS.indexOf(current), elapsedSeconds());
    saveResults(storage, results);
    updateResultsButton();
    nameEl.textContent += ' ✓';
  }

  announce(`${TYPES[type].name} liegt in Fach ${target + 1}.`, target);
});

document.addEventListener('pointercancel', () => {
  if (drag) endDrag();
});

function changeLevel(direction) {
  const levels = current.category === 'bonus' ? BONUS_LEVELS : REGULAR_LEVELS;
  const index = levels.indexOf(current);
  const next = levels[(index + direction + levels.length) % levels.length];
  start(LEVELS.indexOf(next));
}

prevEl.addEventListener('click', () => changeLevel(-1));
nextEl.addEventListener('click', () => changeLevel(1));

resetEl.addEventListener('click', () => {
  reset();
  say('Neu gestartet.');
});

resultsEl.addEventListener('click', () => {
  paintResults(LEVELS, results);
  dialogEl.showModal();
});

resultsCloseEl.addEventListener('click', () => dialogEl.close());

function resultIndex(event) {
  const li = event.target.closest('li');
  const index = li ? Number(li.dataset.index) : -1;
  return Number.isInteger(index) && index >= 0 ? index : -1;
}

function selectResult(event) {
  const index = resultIndex(event);
  if (index >= 0) jumpToLevel(index);
}

function keySelectResult(event) {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const index = resultIndex(event);
  if (index < 0) return;
  event.preventDefault();
  jumpToLevel(index);
}

for (const listEl of [resultsListEl, bonusListEl]) {
  listEl.addEventListener('click', selectResult);
  listEl.addEventListener('keydown', keySelectResult);
}

// Ein Klick auf den dunklen Rand schließt den Dialog.
dialogEl.addEventListener('click', (event) => {
  if (event.target === dialogEl) dialogEl.close();
});

resultsResetEl.addEventListener('click', () => {
  clearResults(storage);
  results = loadResults(storage, LEVELS.length);
  paintResults(LEVELS, results);
  updateResultsButton();
  start(LEVELS.indexOf(current));
  say('Ergebnisse zurückgesetzt.');
});

boomOkEl.addEventListener('click', () => boomDialogEl.close());

// Nach dem Bomben-Dialog startet das Level neu.
boomDialogEl.addEventListener('close', () => {
  reset();
  say('Neu gestartet.');
});

initFlip7(storage);

document.querySelector('#pick-tidy').addEventListener('click', () => selectGame('tidy'));
document.querySelector('#pick-flip7').addEventListener('click', () => selectGame('flip7'));
tidyTabEl.addEventListener('click', () => selectGame('tidy'));
flipTabEl.addEventListener('click', () => selectGame('flip7'));
