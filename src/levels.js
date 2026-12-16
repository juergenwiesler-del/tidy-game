// Die Level als Daten. `bins` beschreibt den Start: ein Array je Fach, von
// links nach rechts. Die letzte Sorte liegt rechts. Jede Sorte kommt genau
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
];
