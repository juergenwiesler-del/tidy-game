const KEY = 'tidy-game:flip7';

export function defaultPlayers() {
  return [
    { name: 'Spieler 1', score: 0 },
    { name: 'Spieler 2', score: 0 },
  ];
}

export function addPlayer(players) {
  return [...players, { name: `Spieler ${players.length + 1}`, score: 0 }];
}

export function removePlayer(players, index) {
  if (players.length <= 1 || !Number.isInteger(index) || index < 0 || index >= players.length) {
    return players;
  }
  return players.filter((_, at) => at !== index);
}

export function renamePlayer(players, index, name) {
  if (!Number.isInteger(index) || index < 0 || index >= players.length) return players;
  return players.map((player, at) => (
    at === index ? { ...player, name: name.slice(0, 40) } : player
  ));
}

export function addRoundPoints(players, index, points) {
  if (!Number.isInteger(index) || index < 0 || index >= players.length) return players;
  if (!Number.isSafeInteger(points)) return players;
  const score = players[index].score + points;
  if (!Number.isSafeInteger(score)) return players;
  return players.map((player, at) => (at === index ? { ...player, score } : player));
}

export function resetScores(players) {
  return players.map((player) => ({ ...player, score: 0 }));
}

export function loadPlayers(storage) {
  if (!storage) return defaultPlayers();
  try {
    const raw = storage.getItem(KEY);
    if (!raw) return defaultPlayers();
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.players)) return defaultPlayers();
    const players = data.players
      .filter((player) => (
        player
        && typeof player === 'object'
        && typeof player.name === 'string'
        && Number.isSafeInteger(player.score)
      ))
      .map((player) => ({ name: player.name.slice(0, 40), score: player.score }));
    return players.length > 0 ? players : defaultPlayers();
  } catch {
    return defaultPlayers();
  }
}

export function savePlayers(storage, players) {
  if (!storage) return;
  try {
    storage.setItem(KEY, JSON.stringify({ players }));
  } catch {
    return;
  }
}

export function initFlip7(storage) {
  const playersEl = document.querySelector('#flip7-players');
  const addEl = document.querySelector('#flip7-add');
  const resetEl = document.querySelector('#flip7-reset');
  const statusEl = document.querySelector('#flip7-status');
  let players = loadPlayers(storage);

  function say(text) {
    statusEl.textContent = text;
  }

  function displayName(index) {
    return players[index]?.name.trim() || `Spieler ${index + 1}`;
  }

  function makeButton(action, text, label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.action = action;
    button.textContent = text;
    button.setAttribute('aria-label', label);
    return button;
  }

  function draw() {
    playersEl.textContent = '';
    players.forEach((player, index) => {
      const name = displayName(index);
      const item = document.createElement('li');
      item.classList.add('flip7-player');
      item.dataset.index = String(index);

      const head = document.createElement('div');
      head.classList.add('flip7-player-head');
      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.maxLength = 40;
      nameInput.value = player.name;
      nameInput.dataset.action = 'name';
      nameInput.classList.add('flip7-name');
      nameInput.setAttribute('aria-label', `Name für Spieler ${index + 1}`);
      const score = document.createElement('output');
      score.classList.add('flip7-score');
      score.textContent = String(player.score);
      score.setAttribute('aria-label', `Gesamtpunktzahl für ${name}`);
      score.setAttribute('aria-live', 'polite');
      head.append(nameInput, score);

      const entry = document.createElement('div');
      entry.classList.add('flip7-entry');
      const minus = makeButton('decrease', '−', `Rundenpunkte für ${name} verringern`);
      minus.classList.add('flip7-adjust');
      const round = document.createElement('input');
      round.type = 'number';
      round.step = '1';
      round.value = '0';
      round.dataset.action = 'round';
      round.classList.add('flip7-round');
      round.setAttribute('aria-label', `Rundenpunkte für ${name}`);
      const plus = makeButton('increase', '+', `Rundenpunkte für ${name} erhöhen`);
      plus.classList.add('flip7-adjust');
      const apply = makeButton('apply', 'Addieren', `Rundenpunkte für ${name} addieren`);
      apply.classList.add('flip7-apply');
      const remove = makeButton('remove', 'Entfernen', `${name} entfernen`);
      remove.classList.add('flip7-remove');
      entry.append(minus, round, plus, apply, remove);
      item.append(head, entry);
      playersEl.append(item);
    });
  }

  function updateNameLabels(row, index) {
    const name = displayName(index);
    const entry = row.querySelector('.flip7-entry');
    const [minus, round, plus, apply, remove] = entry.children;
    row.querySelector('.flip7-score').setAttribute('aria-label', `Gesamtpunktzahl für ${name}`);
    minus.setAttribute('aria-label', `Rundenpunkte für ${name} verringern`);
    round.setAttribute('aria-label', `Rundenpunkte für ${name}`);
    plus.setAttribute('aria-label', `Rundenpunkte für ${name} erhöhen`);
    apply.setAttribute('aria-label', `Rundenpunkte für ${name} addieren`);
    remove.setAttribute('aria-label', `${name} entfernen`);
  }

  function storeAndDraw() {
    savePlayers(storage, players);
    draw();
  }

  playersEl.addEventListener('input', (event) => {
    const input = event.target.closest('[data-action="name"]');
    if (!input) return;
    const row = input.closest('.flip7-player');
    const index = Number(row.dataset.index);
    players = renamePlayer(players, index, input.value);
    updateNameLabels(row, index);
    savePlayers(storage, players);
  });

  playersEl.addEventListener('click', (event) => {
    const control = event.target.closest('[data-action]');
    if (!control) return;
    const row = control.closest('.flip7-player');
    if (!row) return;
    const index = Number(row.dataset.index);
    const action = control.dataset.action;

    if (action === 'decrease' || action === 'increase') {
      const input = row.querySelector('.flip7-round');
      const current = Number(input.value);
      const base = Number.isSafeInteger(current) ? current : 0;
      const next = base + (action === 'increase' ? 1 : -1);
      if (Number.isSafeInteger(next)) input.value = String(next);
      return;
    }

    if (action === 'apply') {
      const input = row.querySelector('.flip7-round');
      const points = Number(input.value);
      if (input.value.trim() === '' || !Number.isSafeInteger(points)) {
        say('Bitte eine ganze Zahl für die Rundenpunkte eingeben.');
        return;
      }
      const next = addRoundPoints(players, index, points);
      if (next === players) {
        say('Diese Punktzahl ist zu groß.');
        return;
      }
      const name = displayName(index);
      players = next;
      savePlayers(storage, players);
      const score = row.querySelector('.flip7-score');
      score.textContent = String(players[index].score);
      score.setAttribute('aria-label', `Gesamtpunktzahl für ${name}`);
      input.value = '0';
      say(`${points} Punkte für ${name} addiert.`);
      return;
    }

    if (action === 'remove') {
      const name = displayName(index);
      const next = removePlayer(players, index);
      if (next === players) {
        say('Mindestens ein Spieler muss bleiben.');
        return;
      }
      players = next;
      storeAndDraw();
      say(`${name} entfernt.`);
    }
  });

  addEl.addEventListener('click', () => {
    players = addPlayer(players);
    storeAndDraw();
    say(`${displayName(players.length - 1)} hinzugefügt.`);
  });

  resetEl.addEventListener('click', () => {
    if (typeof globalThis.confirm === 'function'
      && !globalThis.confirm('Alle Flip-7-Punktzahlen auf 0 setzen?')) return;
    players = resetScores(players);
    storeAndDraw();
    say('Alle Punktzahlen zurückgesetzt.');
  });

  draw();
}
