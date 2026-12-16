// Der gespeicherte Fortschritt: welche Level gelöst sind und in welcher Zeit.
// Reine Funktionen ohne DOM. Das Storage-Objekt kommt als Parameter, damit
// der Test einen Stub benutzen kann. Der Schlüssel hat keine Versionsnummer:
// Neue Versionen löschen die Ergebnisse nicht, nur der Nutzer setzt sie zurück.

const KEY = 'tidy-game:results';

/**
 * Leere Ergebnisse.
 * @returns {{ done: number[], times: Record<string, number> }}
 */
export function emptyResults() {
  return { done: [], times: {} };
}

/**
 * Liest die Ergebnisse aus dem Storage. Fehlt der Eintrag oder ist er kaputt,
 * ist das Ergebnis leer.
 * @param {{ getItem: (key: string) => string | null } | null} storage
 * @returns {{ done: number[], times: Record<string, number> }}
 */
export function loadResults(storage) {
  if (!storage) return emptyResults();
  try {
    const raw = storage.getItem(KEY);
    if (!raw) return emptyResults();
    const data = JSON.parse(raw);
    const done = Array.isArray(data.done)
      ? data.done.filter((n) => Number.isInteger(n) && n >= 0)
      : [];
    const times = {};
    if (data.times && typeof data.times === 'object') {
      for (const [key, value] of Object.entries(data.times)) {
        if (Number.isFinite(value) && value >= 0) times[key] = value;
      }
    }
    return { done, times };
  } catch {
    return emptyResults();
  }
}

/**
 * Schreibt die Ergebnisse in den Storage. Ein Fehler (zum Beispiel voller oder
 * gesperrter Speicher) bricht das Spiel nicht ab.
 * @param {{ setItem: (key: string, value: string) => void } | null} storage
 * @param {{ done: number[], times: Record<string, number> }} results
 */
export function saveResults(storage, results) {
  if (!storage) return;
  try {
    storage.setItem(KEY, JSON.stringify(results));
  } catch {
    // Ohne Speicher läuft das Spiel normal weiter.
  }
}

/**
 * Löscht die gespeicherten Ergebnisse.
 * @param {{ removeItem: (key: string) => void } | null} storage
 */
export function clearResults(storage) {
  if (!storage) return;
  try {
    storage.removeItem(KEY);
  } catch {
    // Ignorieren: ohne Speicher gibt es nichts zu löschen.
  }
}

/**
 * Merkt ein gelöstes Level mit seiner Zeit. Die beste Zeit gewinnt.
 * @param {{ done: number[], times: Record<string, number> }} results
 * @param {number} index
 * @param {number} seconds
 * @returns {{ done: number[], times: Record<string, number> }}
 */
export function markSolved(results, index, seconds) {
  if (!results.done.includes(index)) results.done.push(index);
  const best = results.times[String(index)];
  if (best === undefined || seconds < best) results.times[String(index)] = seconds;
  return results;
}
