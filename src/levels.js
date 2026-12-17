// Die Level als Daten. `bins` beschreibt den Start: ein Array je Fach, von
// links nach rechts. Die letzte Sorte liegt rechts. Jede Sorte kommt genau
// `capacity`-mal vor, damit ein Fach genau eine Sorte aufnehmen kann.

export const LEVELS = [
  {
    name: 'Kleiner Vorrat',
    order: 1,
    capacity: 3,
    bins: [
      ['milch', 'schoko', 'milch'],
      ['konserve', 'milch', 'schoko'],
      ['konserve', 'schoko', 'konserve'],
      [],
      [],
      [],
    ],
  },
  {
    name: 'Vier Sorten',
    order: 2,
    capacity: 3,
    bins: [
      ['schoko', 'milch', 'apfel'],
      ['schoko', 'konserve', 'apfel'],
      ['schoko', 'milch', 'konserve'],
      ['konserve', 'apfel', 'milch'],
      [],
      [],
    ],
  },
  {
    name: 'Fünf Sorten',
    order: 3,
    capacity: 3,
    bins: [
      ['kaese', 'schoko', 'konserve'],
      ['kaese', 'apfel', 'konserve'],
      ['milch', 'apfel', 'schoko'],
      ['apfel', 'konserve', 'milch'],
      ['schoko', 'milch', 'kaese'],
      [],
    ],
  },
  {
    name: 'Große Fächer',
    order: 14,
    capacity: 4,
    bins: [
      ['schoko', 'kaese', 'milch', 'konserve'],
      ['schoko', 'schoko', 'milch', 'kaese'],
      ['milch', 'konserve', 'konserve', 'apfel'],
      ['konserve', 'kaese', 'apfel', 'kaese'],
      ['apfel', 'apfel', 'schoko', 'milch'],
      [],
    ],
  },
  {
    name: 'Voller Schrank',
    order: 15,
    capacity: 4,
    bins: [
      ['kaese', 'schoko', 'apfel', 'konserve'],
      ['milch', 'konserve', 'kaese', 'apfel'],
      ['konserve', 'milch', 'konserve', 'schoko'],
      ['milch', 'apfel', 'kaese', 'schoko'],
      ['kaese', 'apfel', 'schoko', 'milch'],
      [],
    ],
  },
  {
    name: 'Ohne leeres Fach',
    order: 16,
    capacity: 4,
    bins: [
      ['apfel', 'konserve', 'kaese', 'schoko'],
      ['milch', 'apfel', 'kaese', 'schoko'],
      ['kaese', 'schoko', 'apfel', 'milch'],
      ['konserve', 'kaese'],
      ['milch', 'schoko', 'konserve'],
      ['milch', 'apfel', 'konserve'],
    ],
  },
  {
    name: 'Eng gefüllt',
    order: 17,
    capacity: 4,
    bins: [
      ['milch', 'schoko', 'milch', 'schoko'],
      ['konserve', 'kaese', 'kaese'],
      ['kaese', 'apfel', 'milch'],
      ['konserve', 'milch', 'schoko'],
      ['konserve', 'apfel', 'apfel'],
      ['apfel', 'schoko', 'konserve', 'kaese'],
    ],
  },
  {
    name: 'Viele halbe Fächer',
    order: 18,
    capacity: 4,
    bins: [
      ['kaese', 'schoko', 'konserve', 'konserve'],
      ['kaese', 'konserve', 'milch', 'schoko'],
      ['apfel', 'milch', 'apfel'],
      ['konserve', 'kaese', 'apfel'],
      ['schoko', 'milch', 'kaese'],
      ['apfel', 'schoko', 'milch'],
    ],
  },
  {
    name: 'Letzter freier Platz',
    order: 19,
    capacity: 4,
    bins: [
      ['schoko', 'konserve', 'milch', 'apfel'],
      ['apfel', 'schoko', 'schoko', 'kaese'],
      ['schoko', 'milch', 'konserve', 'kaese'],
      ['konserve', 'kaese', 'milch', 'apfel'],
      ['milch', 'kaese', 'konserve', 'apfel'],
      [],
    ],
  },
  {
    name: 'Voll und bunt',
    order: 20,
    capacity: 4,
    bins: [
      ['milch', 'kaese', 'schoko', 'konserve'],
      ['milch', 'konserve', 'schoko', 'kaese'],
      ['kaese', 'milch', 'apfel'],
      ['apfel', 'konserve', 'schoko'],
      ['kaese', 'apfel'],
      ['milch', 'konserve', 'schoko', 'apfel'],
    ],
  },
  {
    name: 'Verschlossen',
    order: 1,
    category: 'bonus',
    capacity: 4,
    locked: [5],
    bins: [
      ['schoko', 'kaese', 'milch', 'schoko'],
      ['apfel', 'konserve', 'apfel', 'milch'],
      ['milch', { type: 'konserve', fx: 'key' }, 'apfel', 'milch'],
      ['konserve', 'schoko', 'kaese', 'konserve'],
      ['kaese', 'apfel', 'schoko', 'kaese'],
      [],
    ],
  },
  {
    name: 'Eiszeit',
    order: 2,
    category: 'bonus',
    capacity: 4,
    bins: [
      ['konserve', { type: 'milch', fx: 'ice', frozen: 2 }, 'kaese', { type: 'schoko', fx: 'ice', frozen: 2 }],
      ['kaese', 'apfel', { type: 'schoko', fx: 'ice', frozen: 3 }, 'milch'],
      [{ type: 'milch', fx: 'ice', frozen: 2 }, 'konserve', 'konserve', 'apfel'],
      ['kaese', 'apfel', 'kaese', 'schoko'],
      [{ type: 'milch', fx: 'ice', frozen: 3 }, 'schoko', { type: 'konserve', fx: 'ice', frozen: 3 }, 'apfel'],
      [],
    ],
  },
  {
    name: 'Vorsicht, Bombe!',
    order: 3,
    category: 'bonus',
    capacity: 4,
    bins: [
      ['milch', 'schoko', 'kaese', 'apfel'],
      ['apfel', 'schoko', 'schoko', 'milch'],
      ['milch', 'schoko', 'kaese', 'apfel'],
      ['milch', 'apfel', { type: 'konserve', fx: 'bomb' }, { type: 'konserve', fx: 'bomb' }],
      ['konserve', { type: 'konserve', fx: 'bomb' }, 'kaese', 'kaese'],
      [],
    ],
  },
  {
    name: 'Frischer Mix',
    order: 4,
    expanded: true,
    capacity: 3,
    bins: [
      [],
      ['konserve', 'apfel', 'konserve'],
      ['milch', 'schoko', 'schoko'],
      ['kaese', 'schoko', 'milch'],
      ['konserve', 'kaese', 'apfel'],
      ['kaese', 'apfel', 'milch'],
    ],
  },
  {
    name: 'Bunter Vorrat',
    order: 5,
    expanded: true,
    capacity: 3,
    bins: [
      ['milch', 'apfel', 'konserve'],
      ['milch', 'apfel', 'milch'],
      ['kaese', 'kaese', 'schoko'],
      [],
      ['schoko', 'konserve', 'apfel'],
      ['schoko', 'konserve', 'kaese'],
    ],
  },
  {
    name: 'Weites Regal',
    order: 6,
    expanded: true,
    capacity: 3,
    bins: [
      [],
      ['milch', 'apfel', 'schoko'],
      ['milch', 'schoko', 'kaese'],
      [],
      ['kaese', 'milch', 'apfel'],
      ['schoko', 'konserve', 'konserve'],
      ['konserve', 'apfel', 'kaese'],
    ],
  },
  {
    name: 'Acht Fächer',
    order: 7,
    expanded: true,
    capacity: 3,
    bins: [
      ['kaese', 'kaese', 'apfel'],
      ['konserve', 'schoko'],
      [],
      ['kaese', 'apfel', 'milch'],
      [],
      ['milch', 'apfel', 'schoko'],
      ['konserve'],
      ['milch', 'schoko', 'konserve'],
    ],
  },
  {
    name: 'Neun Fächer',
    order: 8,
    expanded: true,
    capacity: 3,
    bins: [
      [],
      ['kaese', 'apfel', 'konserve'],
      [],
      ['milch', 'schoko', 'schoko'],
      ['schoko'],
      ['konserve', 'kaese', 'apfel'],
      ['kaese', 'milch'],
      [],
      ['milch', 'apfel', 'konserve'],
    ],
  },
  {
    name: 'Dichter Mix',
    order: 9,
    expanded: true,
    capacity: 3,
    bins: [
      [],
      ['apfel', 'konserve', 'schoko'],
      ['konserve', 'schoko', 'milch'],
      ['kaese', 'apfel', 'kaese'],
      ['apfel', 'kaese', 'milch'],
      ['schoko', 'milch', 'konserve'],
    ],
  },
  {
    name: 'Sieben Fächer',
    order: 10,
    expanded: true,
    capacity: 3,
    bins: [
      ['apfel', 'schoko', 'kaese'],
      [],
      [],
      ['milch', 'kaese', 'schoko'],
      ['milch', 'konserve', 'konserve'],
      ['schoko', 'milch', 'apfel'],
      ['konserve', 'apfel', 'kaese'],
    ],
  },
  {
    name: 'Breites Regal',
    order: 11,
    expanded: true,
    capacity: 3,
    bins: [
      ['kaese', 'konserve', 'kaese'],
      ['milch', 'konserve'],
      ['schoko', 'apfel'],
      ['schoko'],
      ['milch', 'apfel', 'konserve'],
      [],
      ['kaese'],
      ['milch', 'apfel', 'schoko'],
    ],
  },
  {
    name: 'Voller Mix',
    order: 12,
    expanded: true,
    capacity: 3,
    bins: [
      ['apfel', 'schoko'],
      ['kaese', 'konserve', 'milch'],
      ['milch', 'apfel', 'konserve'],
      ['kaese'],
      ['apfel', 'konserve', 'schoko'],
      ['schoko', 'milch', 'kaese'],
    ],
  },
  {
    name: 'Zehn Fächer',
    order: 13,
    expanded: true,
    capacity: 3,
    bins: [
      ['kaese'],
      ['kaese', 'konserve', 'apfel'],
      ['schoko', 'milch', 'konserve'],
      [],
      ['konserve'],
      ['schoko', 'milch', 'apfel'],
      ['kaese'],
      [],
      ['apfel', 'milch', 'schoko'],
      [],
    ],
  },
];

export function levelsInCategory(levels, category) {
  return levels
    .map((level, index) => ({ level, index }))
    .filter(({ level }) => (level.category === 'bonus' ? 'bonus' : 'regular') === category)
    .sort((a, b) =>
      (a.level.order ?? a.index) - (b.level.order ?? b.index) || a.index - b.index)
    .map(({ level }) => level);
}

export const REGULAR_LEVELS = levelsInCategory(LEVELS, 'regular');
export const BONUS_LEVELS = levelsInCategory(LEVELS, 'bonus');

export function levelInfo(level, levels = LEVELS) {
  const category = level.category === 'bonus' ? 'bonus' : 'regular';
  const group = levelsInCategory(levels, category);
  return { category, number: group.indexOf(level) + 1, total: group.length };
}

export function levelTitle(level, levels = LEVELS) {
  const info = levelInfo(level, levels);
  return `${info.category === 'bonus' ? 'Bonus' : 'Level'} ${info.number}`;
}

export function levelLabel(level, levels = LEVELS) {
  const info = levelInfo(level, levels);
  const title = `${info.category === 'bonus' ? 'Bonus' : 'Level'} ${info.number}`;
  return `${title} von ${info.total}`;
}
