# Gegenprüfung Satz, Stand 11.12.2026 (Version 175)

Hallo ChatGPT. Ich bin Yelena und baue die Fitness-App „Satz“: eine kostenlose Web-App fürs iPhone, eine einzige `index.html` in Vanilla JS, die Daten liegen in `localStorage` (`satz.v1`), Fotos und GPS-Strecken in IndexedDB. Code: https://github.com/yelenakunz-prog/Satz

Du hast schon das `KI-BRIEFING.md` gesehen und mir einen Plan in 5 Phasen gegeben. Claude hat diesen Plan umgesetzt und danach noch viel umgebaut. **Hier steht nur, was sich seither geändert hat.** Bitte prüf genau diese Änderungen.

## 1. Dein 5-Phasen-Plan (umgesetzt)

- **Phase 1:** Hinweis bei neuer Version, Playlist-Link abgesichert, Gemini-Schlüssel nie im Text-Backup, Test gegen Schadcode (XSS) über alle Ansichten.
- **Phase 2:** Schnellstart oder alles einrichten, einladende leere Karten.
- **Phase 3:** Übung tauschen passend zum Material zuhause, RIR statt RPE wählbar.
- **Phase 4:** „Meine Situation“ (Gleichgewicht, im Sitzen, Schwangerschaft, nach der Geburt), Tagesbeginn für Schichtarbeit, grosse Schrift, mehr Allergene mit Warnung, sanfte geführte Einheiten.
- **Phase 5:** Coach führt zu jeder Stelle der App, Jahresrückblick.

## 2. Neuer Aufbau der App

Untere Leiste jetzt mit Icons: **Übersicht, Bewegung, Erholung, Essen, Verlauf, Mehr**.

- **Übersicht** (vorher „Tag“): Umschalter Tag und Woche. Woche ist die Agenda mit Pfeilen durch die Wochen (8 zurück, 4 vor). Oben erscheinen nur Hinweise, wenn das Wochenziel (aktive Minuten) oder das Ausdauerziel (150 Min., harte Minuten doppelt) noch offen ist. Titel links, Pfeile rechts, gleich wie bei Essen.
- **Bewegung** (vorher „Training“): Kraft, Skills, Dehnen, Sport. Der Tab Woche ist weg, er ist jetzt in der Übersicht.
- **Erholung:** Karten Tagesform, Muskel-Erholung und Sauna nur noch hier, nicht mehr doppelt auf der Übersicht. Kategorie „Körper“ heisst jetzt „Lockern“.
- **Essen:** nur noch Tagebuch und Kochen (Rezepte und Planen zusammengelegt).
- **Verlauf:** keine Tabs mehr, sondern ein Menü. Oben 6 Kacheln (nur mit Daten), darunter „Rückblick“, dann Fitness (Alle Einheiten, Sport, Ausdauer, Kraft, Fitness-Test) und Gesundheit (Kategorien wie Apple Health).
  - Bereiche ohne Daten werden ausgeblendet.
  - Rückblick hat die Tabs Woche, Monat, Jahr. Monat und Jahr zeigen Kacheln mit Vergleich zum Vormonat oder Vorjahr, der Monat zusätzlich den Kalender. Unten stehen die Erfolge.
- **Mehr:** Einstellungen; Pulszonen, Labor, Körpermasse und Fotos sind hierher gewandert.

## 3. Neue oder umgebaute Funktionen

- **Detailseiten:** Eine einzige Detailseite für Sport-Einheiten (`spDetail`) mit Karte, Werten ohne leere „–“, Kilometer-Zeiten, Tempo-Kurve, Höhenprofil und Löschen. Sie ist von überall erreichbar. Die Trainings-Detailseite (`wDetail`) hat jetzt Bearbeiten und „Nochmal machen“. Alle Zurück-Knöpfe haben denselben Stil (`button.bk`).
- **Gesundheit:**
  - Kacheln pro Wert, Detail mit Linie, Achse, W/M/6M/J und Normalbereich.
  - Jede Kategorie hat eine Zusammenfassung mit Ø 7 und 30 Tagen und einem Trendpfeil.
  - Aktivität zeigt Schrittziel-Tage, Serie und Wochenbalken.
  - Wohlbefinden zeigt Energie, Gefühle und Markierungen.
- **Zyklus im Verlauf:**
  - Zyklustag mit Phasenbalken, nächste Periode, fruchtbare Tage.
  - Zahlen: Ø Zyklus- und Periodenlänge, Schwankung, Diagramm der Zykluslängen, letzte Perioden.
  - Symptome und Stimmung nach Phase.
- **Ausdauer:** „Wie letztes Mal“, Laufband mit Steigung, Stufe, Watt, Trittfrequenz, Puls, Notiz. Dazu 12-Wochen-Diagramm, Trend und Bestwerte pro Sportart.
- **Essen:**
  - Rezeptfotos (IndexedDB, `rz:1`), Makro-Ring, kcal pro Zutat.
  - Rezept mit Mahlzeit und Portionen eintragen.
  - Kochmodus: Zutaten abhaken, Mengen im Schritt, mehrere Timer, Wake Lock.
  - Rezeptideen als Bibliothek-Seite oder „Coach fragen“.
  - Vorkochen über mehrere Tage, Einkaufsliste nach Abteilungen mit Export.
  - Verlauf › Essen: Wochenschnitt, Ziel-Tage, häufigste Lebensmittel.
- **Apple Health:** viele weitere Werte (Blutdruck, Blutzucker, Temperatur, Gehtempo, Lärm und weitere).
- **Touren offline:** Kartenteile im Service Worker zwischenspeichern.
- **Training:** Zurück aus einer Übung führt in die Routine, deutlicher Hinweis „Mehr Gewicht“, laufendes Training lässt sich zu einem Kästchen unten minimieren.

## 4. KI-Coach (Gemini oder Claude)

- **Rezepte:** Neues Format `REZEPT: / ZUTAT: / SCHRITT:` mit dem Knopf „Als Rezept speichern“, zum Beispiel aus einer TikTok-Beschreibung oder einem Screenshot. Der Coach übersetzt und rechnet in Gramm um. Links kann er nicht öffnen.
- **Eintragen:** Neues Format `EINTRAG: sport | gewicht | schlaf | wasser` mit dem Knopf „Eintragen“.
- **Trainingsplan analysieren:**
  - Der Coach bekommt neu (`aiTrainStats`) die harten Sätze pro Muskel und Woche, die Trainingshäufigkeit, die e1RM-Entwicklung pro Übung über 12 Wochen und den Sport.
  - Er soll Stärken, Lücken und verbesserte Routinen mit gleichem Namen liefern.
  - Neuer Knopf „Ersetzen“ (`data-airrep`, vorher `snap()`). Einstieg über „💬 Prüfen lassen“ unter Bewegung › Kraft.
- **Navigation:** `ÖFFNE:` kennt jetzt alle Verlauf-Seiten. Der Systemtext beschreibt den neuen Aufbau der App.
- **Gemini-Schlüssel:**
  - Er wird zusätzlich in `localStorage` unter `satz.gem` gesichert und beim Start zurückgeholt, falls er fehlt.
  - Entfernen geht nur noch in den Einstellungen und mit Rückfrage.
  - Grund: Der Schlüssel war plötzlich weg, ohne dass ich etwas wiederhergestellt habe. Vermutet wird ein versehentlicher Tipp auf einen kleinen Entfernen-Knopf im Coach.
- **Backup:** Fotos behalten jetzt ihre Zuordnung (Skill-Foto `sk`, Rezeptfoto `rz` und `r`).

## 5. Bitte prüf besonders

1. **Datenverlust:**
   - `restoreFile`, `cleanBackup`, `save`
   - die neue `satz.gem`-Sicherung: Ist das sicher genug, oder gibt es einen besseren Weg?
   - Gibt es noch andere Stellen, wo Einstellungen oder Daten still verloren gehen können?
2. **XSS:** Neue Ausgaben von Nutzer- und KI-Text gibt es in `cycVerlaufHTML`, `essWeekHTML`, `catSumHTML`, `wellSumHTML`, `cookDraw`, im Coach-Rendering der Rezept- und Eintrag-Karten und in `aiParse`. Ist überall `esc()` dran?
3. **Coach-Formate:**
   - Kann ein Modell mit `EINTRAG:` oder `ROUTINE:` etwas Unerwünschtes auslösen? Zum Beispiel unsinnige Werte, falsche Daten oder einen ganzen Plan überschreiben.
   - Reicht die Bestätigung per Knopf?
4. **iPhone:**
   - Wake Lock, Vibration und Ton im Kochmodus
   - Timer im Hintergrund
   - Service Worker und Cache-Version
   - Höhe der unteren Leiste mit Icons (`main{min-height}` rechnet mit 84 px)
5. **Bedienung:**
   - Ist der neue Aufbau logisch?
   - Ist noch etwas doppelt oder verstreut?
   - Fehlt etwas Wichtiges für eine „all inclusive“ Health- und Sport-App, die für jeden etwas bietet?
6. **Leistung:** `index.html` ist sehr gross. Was würdest du zuerst aufteilen oder vereinfachen, ohne Build-Werkzeug?

## 6. Fragebogen zur ganzen App

Bitte geh die App Bereich für Bereich durch und beantworte zu jedem Bereich diese 8 Fragen. Wenn zu einer Frage nichts auffällt, schreib einfach „nichts“.

1. **Doppelt:** Was steht an zwei Orten oder zeigt dasselbe mit anderem Namen?
2. **Verstreut:** Was gehört zusammen, ist aber auf mehrere Orte verteilt? Was steht am falschen Ort?
3. **Zu spärlich:** Welche Seite oder Karte zeigt zu wenig und wirkt leer oder halbfertig?
4. **Zu überladen:** Wo ist zu viel Text, zu viele Knöpfe oder zu viel auf einer Seite?
5. **Zu mühsam:** Was braucht zu viele Tipps oder zu viel Tippen? Was sollte mit einem Tipp gehen oder automatisch passieren?
6. **Zu kompliziert:** Was versteht man ohne Erklärung nicht? Welche Namen, Symbole oder Abläufe sind unklar?
7. **Uneinheitlich:** Wo sehen gleiche Dinge verschieden aus? Zum Beispiel Kopfzeilen, Zurück-Knöpfe, Umschalter, Kacheln, Listen, leere Zustände, Farben, Schreibweise oder Einheiten.
8. **Fehlt oder erneuern:** Was fehlt im Vergleich zu guten Apps (Apple Health und Fitness, Hevy, Strava, MyFitnessPal, Flo, Pestle)? Was ist veraltet und sollte neu gedacht werden?

### Bereiche

- **Einrichten und Schnellstart:** Fragen, Reihenfolge, Länge, was später in den Einstellungen wieder zu finden sein muss.
- **Übersicht › Tag:** Kacheln, „Heute dran“, Skills, Gewohnheiten, Wohlbefinden, Körper, Hinweiskarten.
- **Übersicht › Woche:** Agenda, Hinweise zu offenen Zielen, Wetter, Sport-Woche, Erholung der Woche.
- **Bewegung › Kraft:** Routinen, Training starten, laufendes Training, Sätze, Pausen-Timer, Übungen tauschen, Minimieren, Abschluss.
- **Bewegung › Skills, Dehnen, Sport:** Eintragen, Pläne, Vereinstraining, Sport-Werkzeuge, GPS-Touren.
- **Erholung:** Tagesform, Muskel-Erholung, Empfehlungen, Rituale, Sauna, Schlaf.
- **Essen › Tagebuch:** Suchen, Eintragen, Mahlzeiten, Foto schätzen, Wasser, Fasten, Supplements.
- **Essen › Kochen:** Essensplan, Einkaufsliste, Meine Rezepte, Rezeptideen, Was habe ich da?, Rezept-Detail, Kochmodus.
- **Verlauf:** Kacheln oben, Rückblick (Woche, Monat, Jahr, Erfolge), Fitness-Seiten, Gesundheit-Seiten, Detail-Diagramme.
- **Mehr (Einstellungen):** Reihenfolge, Gruppen, Namen, Import und Backup, Bereiche ein- und ausschalten.
- **KI-Coach:** Wann taucht er auf, was kann er, sind die Vorschläge zum Übernehmen klar, fehlt eine Aktion?
- **Ganze App:** untere Leiste, Navigation, Zurück-Logik, Schriftgrössen, Abstände, dunkles Design, Barrierefreiheit (VoiceOver, Kontrast, grosse Schrift), Leistung auf dem iPhone.

### Zum Schluss

- Die **10 wichtigsten Verbesserungen**, sortiert nach Nutzen für die Person, die die App braucht.
- **3 Dinge, die man streichen oder zusammenlegen sollte**, damit die App schlichter wird.
- **3 Ideen**, die die App von anderen Apps abheben, damit sie wirklich für jeden etwas bietet: Anfänger, Fortgeschrittene, Vereinssport, Ausdauer, Frauen mit Zyklus, ältere Menschen, Schwangerschaft, Verletzung.

## So bitte antworten

Schreib deine Antwort als **Markdown-Datei an Claude** (Dateiname `ANTWORT-CHATGPT-2026-12-11.md`). Claude setzt sie direkt um.

- Auf Deutsch, Schweizer Schreibweise (ss statt ß), keine Gedankenstriche.
- Gliedere nach Priorität:
  - **Muss** (Fehler, Datenverlust, Sicherheit)
  - **Sollte** (Bedienung, Logik)
  - **Kann** (Ideen)
- Pro Punkt: wo (Bereich in der App, dazu Funktionsname oder Suchbegriff im Code), was das Problem ist und was die konkrete Änderung ist.
- Den Fragebogen (Abschnitt 6) bitte als eigenen Teil, nach Bereichen gegliedert.
- Schreib dazu, wenn du etwas nur vermutest und nicht im Code gesehen hast.
- Nur kostenlose Werkzeuge und Dienste vorschlagen.
