# Gegenprüfung Satz, Version 187 und 188 (14.12.2026)

Hallo ChatGPT, bitte prüfe nur diese Änderungen an der Fitness-App „Satz“ (eine index.html, Vanilla JS, Daten in localStorage). Gesucht: Logikfehler, Randfälle, Datenverlust, Bedienung.

## Version 187: Plausibilität
1. Kurzhantel-Übungen (Name enthält „Dumbbell“ oder „Kurzhantel“): Die Spalte heisst „KG pro Hantel“.
2. Beim Abhaken eines Satzes: Ist das Gewicht über 50 % höher als das schwerste Gewicht der letzten Einheit dieser Übung, fragt die App nach. Bei Abbrechen bleibt der Satz offen. Die Frage kommt pro Übung und Training nur einmal.
3. Verlauf › Körper: Karte „Auffällige Messungen“ (nur die letzten 12 Monate):
   - Gewicht weicht um mehr als 3 kg vom Median der Messungen ±30 Tage ab (mindestens 2 Nachbarn).
   - Körperfett weicht um mehr als 8 Punkte vom Median aller anderen ab (mindestens 3 Werte).
   - Knöpfe „löschen“ (mit Rückfrage) oder „Stimmt so“ (Markierung ok).
4. Trainingsdetail: Kurzhantel-Übungen mit Top-Gewicht 1,7× bis 2,4× der Einheit davor bekommen den Hinweis „doppelt so hoch“ und den Knopf „Gewichte halbieren“ (auf 0,25 kg gerundet) oder „Stimmt so“.
5. Gewichtskarte: „Seit Start“ heisst „Seit 1 Jahr“, wenn ältere Daten existieren, und rechnet ab der ersten Messung im letzten Jahr.

## Version 188
1. Übungsdetail › „Zusammenführen“:
   - Ähnliche Namen mit Wortüberlappung ≥ 60 % werden vorgeschlagen, dazu eine Auswahl aller Übungen.
   - Alles wird auf den Namen der offenen Übung umbenannt: Trainings, aktives Training, Plan, Notizen, Pausen, alte Rekorde.
2. Übersicht, Wochenziel: Liegt der Schnitt der letzten 21 bis 28 Tage mindestens 1,5 Trainings neben dem Ziel, schlägt die App ein passendes Ziel vor. Bei „behalten“ fragt sie 30 Tage nicht mehr.
3. Übersicht, „Seit 14 Tagen nicht genutzt“:
   - Gewohnheiten ohne Haken in 14 Tagen.
   - Rituale ohne Nutzung, frühestens 14 Tage nach dem Update, weil die Nutzung erst jetzt gespeichert wird.
   - „Entfernen“ (Rückfrage, alte Einträge bleiben) oder „Behalten“ (30 Tage Ruhe).
4. Essen: Ab 16 Uhr und bei mindestens 20 g fehlendem Protein öffnet sich „Was noch essen?“ automatisch als „Noch X g Protein offen“. Schliesst man es, bleibt es für heute zu.
5. „Noch eintragen“: Ab 18 Uhr eine Frage nach den Abend-Supplements (zum Beispiel Creatin), mit einem Tipp abgehakt.
6. Verlauf › Schlaf, „Schlaf und Training“:
   - Kraftindex pro Training = Mittel aus (Top-1RM ÷ Median-Top-1RM der Übung).
   - Verglichen werden Nächte unter 6 Std. und Nächte ab 6 Std.
   - Die Karte erscheint erst ab 3 Trainings pro Gruppe.

## Fragen
- Sind die Schwellen sinnvoll (50 %, 3 kg, 8 Punkte, 1,7× bis 2,4×, 60 %)?
- Gibt es Fälle, in denen „Zusammenführen“ Daten zerstört?
- Ist der Schlaf-Vergleich mit so wenigen Trainings irreführend?
- Ist die Übersicht durch die neuen Karten zu voll?
