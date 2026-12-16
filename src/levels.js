// Die Level als Daten. `bins` beschreibt den Start: ein Array je Fach, von
// unten nach oben. Die letzte Sorte liegt oben. Jede Sorte kommt genau
// `capacity`-mal vor, damit ein Fach genau eine Sorte aufnehmen kann.

export const LEVELS = [
  {
    name: 'Kleiner Vorrat',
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
    capacity: 4,
    bins: [
      ['apfel', 'schoko', 'apfel', 'konserve'],
      ['schoko', 'milch', 'kaese', 'konserve'],
      ['kaese', 'kaese', 'apfel', 'milch'],
      ['konserve', 'milch', 'schoko', 'konserve'],
      ['milch', 'schoko', 'apfel', 'kaese'],
      [],
    ],
  },
  {
    name: 'Voller Schrank',
    capacity: 4,
    bins: [
      ['kaese', 'schoko', 'milch', 'schoko'],
      ['konserve', 'apfel', 'milch', 'apfel'],
      ['kaese', 'schoko', 'milch', 'apfel'],
      ['konserve', 'kaese', 'konserve', 'milch'],
      ['schoko', 'apfel', 'kaese', 'konserve'],
      [],
    ],
  },
];
