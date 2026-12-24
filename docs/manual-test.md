# Manueller Testplan

Die Node-Tests prüfen Regeln und Anzeige. Diese Schritte prüfen die Interaktion im Browser.

## Spielauswahl und Reiter

- Beim Öffnen ist nur die Auswahl zwischen Tidy Game und Flip 7 sichtbar.
- Wähle beide Spiele nacheinander. Der gewählte Bereich und der aktive Reiter
  passen zusammen.
- Wechsle nach einem Zug und nach einer Punkteingabe den Reiter. Der Stand in
  beiden Spielen bleibt erhalten.
- Lade die Seite neu. Die Start-Auswahl erscheint wieder. Gespeicherte Level,
  Namen und Punktzahlen bleiben erhalten.

## Flip 7

- Der Zähler startet mit zwei Spielern und 0 Punkten.
- Ändere einen Namen. Füge einen Spieler hinzu und entferne ihn wieder.
- Entferne Spieler bis nur einer bleibt. Weitere Entfernung wird abgelehnt.
- Ändere Rundenpunkte mit Plus und Minus. Prüfe auch eine direkte Eingabe.
- Addiere positive und negative Rundenpunkte. Nur die gewählte Gesamtpunktzahl
  ändert sich. Das Zahlfeld steht danach auf 0.
- Lade die Seite neu. Namen und Gesamtpunktzahlen bleiben erhalten.
- Setze die Partie zurück. Nach der Rückfrage sind alle Punktzahlen 0 und die
  Namen bleiben bestehen.

## Grundbetrieb

- Wähle Tidy Game.
- Ziehe ein Item in ein anderes Fach. Das Ziel bekommt einen grünen Rand.
- Ziehe ein Item über kein Fach. Es gleitet zurück.
- Ziehe ein Item in ein volles Fach. Das Fach schüttelt sich und meldet `voll`.
- Teste Maus und Finger auf einem Handy.

## Reguläre und Bonus-Navigation

- Die neuen regulären Level haben Kapazität 3 und höchstens 10 Fächer.
- Die Pfeile wechseln nur innerhalb der aktuellen Kategorie.
- Der Ergebnis-Dialog zeigt reguläre Level und Bonus getrennt.
- Bonus-Level öffnen sich über `#bonus-list`. Deren Pfeile wechseln nur unter
  den Bonus-Leveln.

## Bonus-Mechaniken

- Bonus 1: Ein Item ohne Schlüssel wird im geschlossenen Fach nicht grün
  markiert. Der Schlüssel öffnet das Fach dauerhaft.
- Bonus 2: Ein gefrorenes Item ist nicht greifbar. Nach genügend Zügen
  verschwindet das ❄️-Abzeichen.
- Bonus 3: Eine Bombe auf einer fremden Sorte öffnet den Dialog. Nach dem
  Schließen startet das Level neu.

## Ergebnisse

- Löse ein Level. Der Timer stoppt und die beste Zeit wird gespeichert.
- Öffne den Ergebnis-Dialog und wechsle per Klick oder Enter zum Level.
- Setze die Ergebnisse zurück. Der Speicher wird geleert.
- Ein gelöster Level ohne gespeicherte Zeit zeigt `Zeit nicht verfügbar`, nicht
  `NaN`.
