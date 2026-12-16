// Prüft alle Level ohne Browser. Aufruf: node tools/levels.mjs
//
// Zwei Aussagen pro Level:
// 1. Das Level ist lösbar. Der Beweis nimmt nur die oberste Sache eines Fachs.
//    Diese Regel ist enger als das Spiel, das jede Sache erlaubt. Was so lösbar
//    ist, ist auch im Spiel lösbar.
// 2. Die Schwierigkeit steigt. Sie ist die Länge der kürzesten Lösung unter
//    dieser engen Regel. Der Wert ist klein zu rechnen und streng vergleichbar.

import { ITEMS } from '../src/items.js';
import { LEVELS } from '../src/levels.js';
import { accepts, createBins, isComplete, isWon } from '../src/rules.js';

/** Der Schlüssel eines Zustands. Die Reihenfolge der Fächer zählt nicht. */
function key(bins) {
  return bins
    .map((bin) => bin.map((piece) => piece.type).join(' '))
    .sort()
    .join('|');
}

/**
 * Die kürzeste Lösung, wenn nur die oberste Sache ziehbar ist, oder null.
 * @param {{ capacity: number, bins: string[][] }} level
 */
function shortest(level) {
  const { capacity } = level;
  const start = createBins(level);
  if (isWon(start, capacity)) return 0;

  const seen = new Set([key(start)]);
  let frontier = [start];
  let depth = 0;

  while (frontier.length > 0) {
    depth += 1;
    const next = [];

    for (const bins of frontier) {
      for (let from = 0; from < bins.length; from += 1) {
        const source = bins[from];
        if (source.length === 0 || isComplete(source, capacity)) continue;

        const at = source.length - 1;
        const piece = source[at];
        const uniform = source.every((other) => other.type === piece.type);

        for (let to = 0; to < bins.length; to += 1) {
          if (to === from) continue;
          const target = bins[to];
          if (!accepts(target, piece.type, capacity)) continue;
          // Eine reine Sorte in ein leeres Fach zu legen bringt keinen Gewinn.
          if (target.length === 0 && uniform) continue;

          const child = bins.map((bin) => bin.slice());
          child[from].pop();
          child[to].push(piece);

          const nextKey = key(child);
          if (seen.has(nextKey)) continue;
          seen.add(nextKey);
          if (isWon(child, capacity)) return depth;
          next.push(child);
        }
      }
    }

    frontier = next;
  }

  return null;
}

/**
 * Prüft die Daten eines Levels.
 * @param {{ name: string, capacity: number, bins: string[][] }} level
 * @param {number} index
 */
function checkLevel(level, index) {
  const label = `Level ${index + 1}`;
  const problems = [];

  if (!Number.isInteger(level.capacity) || level.capacity < 2) {
    problems.push(`${label}: "capacity" muss eine ganze Zahl ab 2 sein`);
  }

  const counts = new Map();
  level.bins.forEach((bin, at) => {
    if (bin.length > level.capacity) {
      problems.push(`${label}: Fach ${at + 1} hat mehr Sachen als Plätze`);
    }
    if (bin.length === level.capacity && bin.every((type) => type === bin[0])) {
      problems.push(`${label}: Fach ${at + 1} ist am Start schon fertig`);
    }
    for (const type of bin) counts.set(type, (counts.get(type) ?? 0) + 1);
  });

  for (const [type, count] of counts) {
    if (!ITEMS[type]) problems.push(`${label}: unbekannte Sorte "${type}"`);
    if (count !== level.capacity) {
      problems.push(`${label}: Sorte "${type}" kommt ${count}-mal vor, erwartet ${level.capacity}`);
    }
  }

  if (level.bins.length < counts.size) {
    problems.push(`${label}: weniger Fächer als Sorten`);
  }

  return problems;
}

/** Setzt Text rechtsbündig in eine feste Breite. */
function pad(value, width) {
  return String(value).padStart(width);
}

const problems = [];
LEVELS.forEach((level, index) => problems.push(...checkLevel(level, index)));

const results = LEVELS.map((level, index) => ({
  index,
  level,
  moves: problems.length === 0 ? shortest(level) : null,
}));

let last = 0;
for (const { index, level, moves } of results) {
  if (problems.length > 0) break;
  const types = new Set(level.bins.flat()).size;

  if (moves === null) {
    problems.push(`Level ${index + 1}: keine Lösung gefunden`);
    break;
  }
  if (moves <= last) {
    problems.push(
      `Level ${index + 1}: ${moves} Züge. Level ${index} braucht ${last}. Das ist nicht schwerer.`,
    );
    break;
  }
  last = moves;

  console.log(
    `OK  Level ${index + 1}  ${level.name.padEnd(16)}` +
      `${pad(types, 2)} Sorten  ${pad(level.capacity, 2)} Plätze  ` +
      `${pad(level.bins.length, 2)} Fächer  ${pad(moves, 3)} Züge`,
  );
}

if (problems.length > 0) {
  for (const problem of problems) console.log(`FEHLER  ${problem}`);
  process.exit(1);
}

console.log(`\nOK  ${LEVELS.length} Level lösbar, die Schwierigkeit steigt von Level zu Level.`);
