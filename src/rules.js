// Die Regeln des Spiels: reine Funktionen, kein DOM, kein Zustand im Modul.
// Ein Zug nimmt ein Item aus einem Fach und legt es rechts an ein anderes.

/**
 * Ein Item. `id` bindet das Item an sein Bildelement, damit ein Umlegen die
 * Animation nicht verliert. `type` ist der Schlüssel aus types.js. `fx` ist
 * eine Sonderregel (zum Beispiel `ice` oder `bomb`), `frozen` zählt bei
 * Eis die Züge bis zum Auftauen.
 * @typedef {{ id: string, type: string, fx?: string, frozen?: number }} Item
 */

/**
 * Baut den Startzustand eines Levels. Die Nummern sind fest, damit ein Neustart
 * dieselben Elemente behält. Ein Fach Eintrag ist entweder eine Sorte als
 * Text oder ein Objekt mit Sorte und Sonderregel.
 * @param {{ bins: (string | { type: string, fx?: string, frozen?: number })[][] }} level
 * @returns {Item[][]}
 */
export function createBins(level) {
  let count = 0;
  return level.bins.map((bin) =>
    bin.map((entry) => {
      const item = typeof entry === 'string' ? { type: entry } : { ...entry };
      return { id: `i${count++}`, ...item };
    }),
  );
}

/**
 * Ist das Item noch gefroren? Gefrorene Items sind nicht greifbar.
 * @param {Item} item
 */
export function isFrozen(item) {
  return item.fx === 'ice' && (item.frozen ?? 0) > 0;
}

/**
 * Explodiert die Bombe, wenn das Item in dieses Fach gelegt wird? Eine Bombe
 * verträgt nur leere Fächer oder Fächer mit derselben Sorte.
 * @param {Item[]} bin
 * @param {Item} item
 */
export function wouldExplode(bin, item) {
  return item.fx === 'bomb' && bin.some((other) => other.type !== item.type);
}

/**
 * Nimmt ein Fach dieses Item auf? Jedes Fach nimmt jede Sorte auf, solange
 * Platz frei ist.
 * @param {Item[]} bin
 * @param {number} capacity
 */
export function hasSpace(bin, capacity) {
  return bin.length < capacity;
}

/**
 * Ein Fach ist fertig, wenn es voll ist und nur eine Sorte enthält.
 * @param {Item[]} bin
 * @param {number} capacity
 */
export function isComplete(bin, capacity) {
  return bin.length === capacity && bin.every((item) => item.type === bin[0].type);
}

/**
 * Sind alle Sorten in eigenen Fächern? Ein leeres Fach zählt nicht als Fehler.
 * @param {Item[][]} bins
 * @param {number} capacity
 */
export function isWon(bins, capacity) {
  return bins.every((bin) => bin.length === 0 || isComplete(bin, capacity));
}

/**
 * Ein fertiges Fach gibt nichts mehr her. Jedes andere Fach gibt jedes Item her.
 * @param {Item[]} bin
 * @param {number} capacity
 */
export function isGrabbable(bin, capacity) {
  return bin.length > 0 && !isComplete(bin, capacity);
}

export function getMoveBlocker(bins, from, index, to, capacity, locks = new Set()) {
  if (!Number.isInteger(to) || to < 0 || to >= bins.length) return 'invalid';
  const item = bins[from]?.[index];
  if (from === to || !item) return 'invalid';
  if (!isGrabbable(bins[from], capacity) || isFrozen(item)) return 'invalid';
  if (!hasSpace(bins[to], capacity)) return 'full';
  if (locks.has(to) && item.fx !== 'key') return 'locked';
  if (wouldExplode(bins[to], item)) return 'bomb';
  return null;
}

export function openLock(locks, item, to) {
  if (!locks.has(to) || item?.fx !== 'key') return locks;
  const next = new Set(locks);
  next.delete(to);
  return next;
}

/**
 * Legt ein Item um und gibt einen neuen Zustand zurück. Der alte Zustand
 * bleibt unberührt. Jeder Zug taut gefrorene Items um einen Zähler auf.
 * @param {Item[][]} bins
 * @param {number} from
 * @param {number} index
 * @param {number} to
 * @returns {Item[][]}
 */
export function moveItem(bins, from, index, to) {
  // Eis-Items werden kopiert, damit der alte Zustand unberührt bleibt.
  const next = bins.map((bin) =>
    bin.map((item) => (item.fx === 'ice' ? { ...item } : item)),
  );
  const [item] = next[from].splice(index, 1);
  next[to].push(item);
  for (const bin of next) {
    for (const entry of bin) {
      if (entry.fx === 'ice' && entry.frozen > 0) entry.frozen -= 1;
    }
  }
  return next;
}
