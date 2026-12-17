// Die Sorten des Spiels. Ein neuer Eintrag genügt, danach ist die Sorte in
// jedem Level benutzbar. `name` steht in der Vorlesehilfe, `img` ist der Pfad
// zum Bild in assets/types/.

export const TYPES = {
  milch: { name: 'Milch', img: 'assets/types/milch.png' },
  schoko: { name: 'Schokolade', img: 'assets/types/schokolade.png' },
  konserve: { name: 'Konserve', img: 'assets/types/konserve.png' },
  apfel: { name: 'Apfel', img: 'assets/types/apfel.png' },
  kaese: { name: 'Käse', img: 'assets/types/kaese.png' },
};

export function typeOf(entry) {
  return typeof entry === 'string' ? entry : entry.type;
}

export function countTypes(level) {
  return new Set(level.bins.flat().map(typeOf)).size;
}
