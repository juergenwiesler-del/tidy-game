// Prüft alle Level ohne Browser. Aufruf: node tools/levels.mjs
//
// Drei Aussagen pro Level:
// 1. Die Daten stimmen. Jede Sorte kommt genau `capacity`-mal vor, und kein
//    Fach ist am Start schon fertig.
// 2. Das Level ist lösbar. Das Werkzeug baut eine Zugfolge und spielt sie mit
//    den echten Regeln nach. Der letzte Zustand muss gewonnen sein.
// 3. Die Schwierigkeit steigt. Sie ist die Zahl der Züge in der Lösung. Bei
//    Gleichstand zählt die Zahl der wandernden Items: die kleinste Zahl an
//    Items, die das Fach wechseln müssen. Jedes Fach nimmt eine Sorte auf,
//    also gibt es eine günstigste Zuordnung von Sorten zu Fächern. Alle
//    anderen Items müssen wandern.

import { TYPES } from '../src/types.js';
import { LEVELS } from '../src/levels.js';
import { createBins, hasSpace, isComplete, isWon, moveItem } from '../src/rules.js';

/** Wie viele Züge die Suche höchstens baut. Ein Fehler im Aufbau fällt so auf. */
const MOVE_LIMIT = 1000;

/**
 * Sucht die günstigste Zuordnung Sorte → Fach. Jede Sorte bekommt genau ein
 * Fach. Die Kosten sind die Zahl der Items, die dafür wandern müssen.
 * @param {{ capacity: number, bins: string[][] }} level
 * @returns {{ cost: number, home: Map<string, number> }}
 */
function bestHome(level) {
  const types = [...new Set(level.bins.flat())];
  const perType = new Map(
    types.map((type) => [type, level.bins.map((bin) => bin.filter((value) => value === type).length)]),
  );

  let best = null;
  const used = new Set();
  const home = new Map();

  const walk = (index, cost) => {
    if (best !== null && cost >= best.cost) return;
    if (index === types.length) {
      best = { cost, home: new Map(home) };
      return;
    }
    const type = types[index];
    for (let bin = 0; bin < level.bins.length; bin += 1) {
      if (used.has(bin)) continue;
      used.add(bin);
      home.set(type, bin);
      walk(index + 1, cost + (level.capacity - perType.get(type)[bin]));
      home.delete(type);
      used.delete(bin);
    }
  };

  walk(0, 0);
  return best;
}

/**
 * Baut eine Zugfolge bis zum Sieg und gibt sie zurück. Zuerst wandert jedes
 * Item, das im falschen Fach liegt, direkt nach Hause. Stecken alle zu Hause
 * fest, dann bricht ein Zwischenzug den Kreislauf auf.
 * @param {{ capacity: number, bins: string[][] }} level
 * @param {Map<string, number>} home
 */
function buildSolution(level, home) {
  const capacity = level.capacity;
  let bins = createBins(level);
  const moves = [];

  while (!isWon(bins, capacity)) {
    if (moves.length > MOVE_LIMIT) throw new Error('kein Ende gefunden');

    // Ein Zug nach Hause bringt immer einen Schritt weiter.
    let moved = false;
    for (let from = 0; from < bins.length && !moved; from += 1) {
      const source = bins[from];
      if (isComplete(source, capacity)) continue;
      for (let at = 0; at < source.length; at += 1) {
        const to = home.get(source[at].type);
        if (to === from || !hasSpace(bins[to], capacity)) continue;
        bins = moveItem(bins, from, at, to);
        moves.push({ from, at, to });
        moved = true;
        break;
      }
    }
    if (moved) continue;

    // Kein Weg nach Hause frei: ein fremdes Item weicht ins nächste Fach aus.
    let broken = false;
    for (let from = 0; from < bins.length && !broken; from += 1) {
      const source = bins[from];
      if (isComplete(source, capacity) || source.length === 0) continue;
      const at = source.findIndex((item) => home.get(item.type) !== from);
      if (at < 0) continue;
      const to = bins.findIndex((bin, index) => index !== from && hasSpace(bin, capacity));
      if (to < 0) continue;
      bins = moveItem(bins, from, at, to);
      moves.push({ from, at, to });
      broken = true;
    }

    if (!broken) throw new Error(`Level ${level.name}: kein Zug möglich, aber nicht gewonnen`);
  }

  return moves;
}

/**
 * Prüft die Daten eines Levels.
 * @param {{ name: string, capacity: number, bins: string[][] }} level
 * @param {number} index
 */
function checkLevel(level, index) {
  const label = `Level ${index + 1}`;
  const problems = [];

  if (![3, 4].includes(level.capacity)) {
    problems.push(`${label}: "capacity" muss 3 oder 4 sein`);
  }

  const counts = new Map();
  level.bins.forEach((bin, at) => {
    if (bin.length > level.capacity) {
      problems.push(`${label}: Fach ${at + 1} hat mehr Items als Plätze`);
    }
    for (const type of bin) counts.set(type, (counts.get(type) ?? 0) + 1);
  });

  // "Voll und einfarbig" ist eine Regel. Sie kommt aus rules.js, nicht als Kopie.
  createBins(level).forEach((bin, at) => {
    if (isComplete(bin, level.capacity)) {
      problems.push(`${label}: Fach ${at + 1} ist am Start schon fertig`);
    }
  });

  for (const [type, count] of counts) {
    if (!TYPES[type]) problems.push(`${label}: unbekannte Sorte "${type}"`);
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

const results = [];
if (problems.length === 0) {
  LEVELS.forEach((level, index) => {
    try {
      const { cost, home } = bestHome(level);
      const moves = buildSolution(level, home);
      results.push({ index, level, cost, moves: moves.length });
    } catch (error) {
      problems.push(`Level ${index + 1}: ${error.message}`);
    }
  });
}

let lastMoves = 0;
let lastCost = 0;
for (const { index, level, cost, moves } of results) {
  const types = new Set(level.bins.flat()).size;
  if (moves < lastMoves || (moves === lastMoves && cost <= lastCost)) {
    problems.push(
      `Level ${index + 1}: ${moves} Züge, ${cost} Items wandern. ` +
        `Level ${index} verlangt ${lastMoves} Züge, ${lastCost} Items. Das ist nicht schwerer.`,
    );
    break;
  }
  lastMoves = moves;
  lastCost = cost;

  console.log(
    `OK  Level ${index + 1}  ${level.name.padEnd(16)}` +
      `${pad(types, 2)} Sorten  ${pad(level.capacity, 2)} Plätze  ` +
      `${pad(level.bins.length, 2)} Fächer  ` +
      `${pad(moves, 2)} Züge  ${pad(cost, 2)} wandern`,
  );
}

if (problems.length > 0) {
  for (const problem of problems) console.log(`FEHLER  ${problem}`);
  process.exit(1);
}

console.log(`\nOK  ${LEVELS.length} Level lösbar, die Schwierigkeit steigt von Level zu Level.`);
