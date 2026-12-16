// Die Regeln des Spiels: reine Funktionen, kein DOM, kein Zustand im Modul.
// Ein Zug nimmt eine Sache aus einem Fach und legt sie oben auf ein anderes Fach.

/**
 * Eine Sache. `id` bindet die Sache an ihr Bildelement, damit ein Umlegen die
 * Animation nicht verliert. `type` ist der Schlüssel aus items.js.
 * @typedef {{ id: string, type: string }} Piece
 */

/**
 * Baut den Startzustand eines Levels. Die Nummern sind fest, damit ein Neustart
 * dieselben Elemente behält.
 * @param {{ bins: string[][] }} level
 * @returns {Piece[][]}
 */
export function createBins(level) {
  let count = 0;
  return level.bins.map((bin) => bin.map((type) => ({ id: `p${count++}`, type })));
}

/**
 * Nimmt ein Fach diese Sorte auf? Platz muss frei sein, und oben liegt entweder
 * nichts oder die gleiche Sorte.
 * @param {Piece[]} bin
 * @param {string} type
 * @param {number} capacity
 */
export function accepts(bin, type, capacity) {
  const last = bin[bin.length - 1];
  return bin.length < capacity && (!last || last.type === type);
}

/**
 * Ein Fach ist fertig, wenn es voll ist und nur eine Sorte enthält.
 * @param {Piece[]} bin
 * @param {number} capacity
 */
export function isComplete(bin, capacity) {
  return bin.length === capacity && bin.every((piece) => piece.type === bin[0].type);
}

/**
 * Sind alle Sorten in eigenen Fächern? Ein leeres Fach zählt nicht als Fehler.
 * @param {Piece[][]} bins
 * @param {number} capacity
 */
export function isWon(bins, capacity) {
  return bins.every((bin) => bin.length === 0 || isComplete(bin, capacity));
}

/**
 * Ein fertiges Fach gibt nichts mehr her. Jedes andere Fach gibt jede Sache her.
 * @param {Piece[]} bin
 * @param {number} capacity
 */
export function isGrabbable(bin, capacity) {
  return bin.length > 0 && !isComplete(bin, capacity);
}

/**
 * Legt eine Sache um und gibt einen neuen Zustand zurück. Der alte Zustand
 * bleibt unberührt.
 * @param {Piece[][]} bins
 * @param {number} from
 * @param {number} index
 * @param {number} to
 * @returns {Piece[][]}
 */
export function movePiece(bins, from, index, to) {
  const next = bins.map((bin) => bin.slice());
  const [piece] = next[from].splice(index, 1);
  next[to].push(piece);
  return next;
}

/**
 * Zählt die fertigen Fächer.
 * @param {Piece[][]} bins
 * @param {number} capacity
 */
export function countComplete(bins, capacity) {
  return bins.filter((bin) => isComplete(bin, capacity)).length;
}
