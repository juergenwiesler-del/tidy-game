# Manueller Testplan

Die Node-Tests prüfen Regeln und Anzeige. Diese Schritte prüfen die Interaktion im Browser.

## Grundbetrieb

- Ziehe ein Item in ein anderes Fach. Das Ziel bekommt einen grünen Rand.
- Ziehe ein Item über kein Fach. Es gleitet zurück.
- Ziehe ein Item in ein volles Fach. Das Fach schüttelt sich und meldet `voll`.
- Teste Maus und Finger auf einem Handy.

## Showcase-Level

- Level 11: Ein Item ohne Schlüssel wird im geschlossenen Fach nicht grün
  markiert. Der Schlüssel öffnet das Fach dauerhaft.
- Level 12: Ein gefrorenes Item ist nicht greifbar. Nach genügend Zügen
  verschwindet das ❄️-Abzeichen.
- Level 13: Eine Bombe auf einer fremden Sorte öffnet den Dialog. Nach dem
  Schließen startet das Level neu.

## Ergebnisse

- Löse ein Level. Der Timer stoppt und die beste Zeit wird gespeichert.
- Öffne den Ergebnis-Dialog und wechsle per Klick oder Enter zum Level.
- Setze die Ergebnisse zurück. Der Speicher wird geleert.
- Ein gelöster Level ohne gespeicherte Zeit zeigt `Zeit nicht verfügbar`, nicht
  `NaN`.
