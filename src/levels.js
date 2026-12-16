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
  {
    name: 'Ohne leeres Fach',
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
];
