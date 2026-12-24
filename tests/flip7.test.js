import assert from 'node:assert/strict';
import test from 'node:test';

import {
  addPlayer,
  addRoundPoints,
  defaultPlayers,
  loadPlayers,
  removePlayer,
  renamePlayer,
  resetScores,
  savePlayers,
} from '../src/flip7.js';

function makeStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
  };
}

test('der Zähler startet mit zwei Spielern', () => {
  assert.deepEqual(defaultPlayers(), [
    { name: 'Spieler 1', score: 0 },
    { name: 'Spieler 2', score: 0 },
  ]);
  assert.deepEqual(loadPlayers(null), defaultPlayers());
  assert.deepEqual(loadPlayers(makeStorage()), defaultPlayers());
});

test('Spieler lassen sich hinzufügen, umbenennen und entfernen', () => {
  const original = defaultPlayers();
  const added = addPlayer(original);
  assert.equal(added.length, 3);
  assert.equal(original.length, 2);
  assert.deepEqual(added[2], { name: 'Spieler 3', score: 0 });

  const renamed = renamePlayer(added, 1, 'Maya');
  assert.equal(renamed[1].name, 'Maya');
  assert.equal(added[1].name, 'Spieler 2');

  const removed = removePlayer(renamed, 0);
  assert.deepEqual(removed.map((player) => player.name), ['Maya', 'Spieler 3']);
  assert.equal(removePlayer([{ name: 'Allein', score: 0 }], 0).length, 1);
});

test('Rundenpunkte ändern nur die Gesamtpunktzahl des gewählten Spielers', () => {
  const original = defaultPlayers();
  const added = addRoundPoints(original, 0, 25);
  assert.equal(added[0].score, 25);
  assert.equal(added[1].score, 0);
  assert.equal(original[0].score, 0);

  const corrected = addRoundPoints(added, 0, -5);
  assert.equal(corrected[0].score, 20);
  assert.equal(addRoundPoints(corrected, 0, 1.5), corrected);
  assert.equal(addRoundPoints(corrected, 4, 10), corrected);
  assert.equal(addRoundPoints(corrected, 0, Number.MAX_SAFE_INTEGER), corrected);
});

test('Zurücksetzen behält die Namen und löscht nur die Punktzahlen', () => {
  const players = [
    { name: 'Maya', score: 200 },
    { name: 'Leo', score: 150 },
  ];
  assert.deepEqual(resetScores(players), [
    { name: 'Maya', score: 0 },
    { name: 'Leo', score: 0 },
  ]);
  assert.equal(players[0].score, 200);
});

test('Speicher-Roundtrip erhält Namen und Punktzahlen', () => {
  const storage = makeStorage();
  const players = [{ name: 'Maya', score: 42 }, { name: 'Leo', score: 35 }];
  savePlayers(storage, players);
  assert.deepEqual(loadPlayers(storage), players);
  savePlayers(null, players);
});

test('kaputte und ungültige Speichereinträge werden verworfen', () => {
  const storage = makeStorage();
  storage.setItem('tidy-game:flip7', '{kaputt');
  assert.deepEqual(loadPlayers(storage), defaultPlayers());

  storage.setItem('tidy-game:flip7', JSON.stringify({ players: 'nein' }));
  assert.deepEqual(loadPlayers(storage), defaultPlayers());

  storage.setItem('tidy-game:flip7', JSON.stringify({
    players: [
      { name: 'Maya', score: 20 },
      null,
      { name: 'Leo', score: 1.5 },
      { name: 7, score: 10 },
    ],
  }));
  assert.deepEqual(loadPlayers(storage), [{ name: 'Maya', score: 20 }]);
});
