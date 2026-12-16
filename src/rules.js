// Die Regeln des Spiels: reine Funktionen, kein DOM, kein Zustand im Modul.
// Ein Zug nimmt ein Item aus einem Fach und legt es rechts an ein anderes.

/**
 * Ein Item. `id` bindet das Item an sein Bildelement, damit ein Umlegen die
 * Animation nicht verliert. `type` ist der Schlüssel aus types.js.
 * @typedef {{ id: string, type: string }} Item
 */

/**
 * Baut den Startzustand eines Levels. Die Nummern sind fest, damit ein Neustart
 * dieselben Elemente behält.
 * @param {{ bins: string[][] }} level
 * @returns {Item[][]}
 */
export function createBins(level) {
  let count = 0;
  return level.bins.map((bin) => bin.map((type) => ({ id: `i${count++}`, type })));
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

/**
 * Legt ein Item um und gibt einen neuen Zustand zurück. Der alte Zustand
 * bleibt unberührt.
 * @param {Item[][]} bins
 * @param {number} from
 * @param {number} index
 * @param {number} to
 * @returns {Item[][]}
 */
export function moveItem(bins, from, index, to) {
  const next = bins.map((bin) => bin.slice());
  const [item] = next[from].splice(index, 1);
  next[to].push(item);
  return next;
}
