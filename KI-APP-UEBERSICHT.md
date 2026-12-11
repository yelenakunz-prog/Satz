# Satz: Die App im Überblick (für KIs, ohne Code)

Stand 11.12.2026, Version 179

Hallo. Ich bin Yelena und baue „Satz“, eine kostenlose Fitness- und Gesundheits-App fürs iPhone. Dieses Dokument beschreibt, **was die App kann und wie sie aufgebaut ist**. Code ist nicht dabei. Unten steht ein Fragebogen. Bitte beantworte ihn aus Sicht einer Person, die die App täglich benutzt.

## Ziel und Grundsätze

- **All inclusive:** Krafttraining, Sport, Erholung, Essen und Gesundheit in einer App. Für jede Person soll etwas dabei sein: Einsteigerinnen, Fortgeschrittene, Vereinssport, Ausdauer, Frauen mit Zyklus, ältere Menschen, Schwangerschaft und nach einer Verletzung.
- **Schlicht und pragmatisch:** wenig Text, wenige Knöpfe, nichts doppelt. Erklärungen liefert der KI-Coach, nicht die Oberfläche.
- **Alles, was beim Einrichten gefragt wird, lässt sich später in den Einstellungen ändern.**
- **Bereiche ohne Daten werden ausgeblendet**, damit nichts leer wirkt.
- **Kostenlos und lokal:** keine Anmeldung, kein Server. Alle Daten bleiben auf dem Handy. Der Coach läuft mit einem eigenen, kostenlosen Gemini-Schlüssel.
- **Sprache:** Deutsch, Schweizer Schreibweise (ss statt ß).

## Technik in einem Satz

Eine Web-App (PWA), die man im Safari öffnet und auf den Home-Bildschirm legt. Sie funktioniert offline, Updates kommen automatisch mit dem Hinweis „Neue Version da“.

## Aufbau

Unten gibt es eine Leiste mit sechs Tabs, jeweils mit Icon. Beim Tab „Mehr“ zeigt eine Zahl, wie viele Einrichtungsschritte noch offen sind. Rechts unten schwebt immer der Coach-Knopf 💬.

| Tab | Inhalt |
|---|---|
| 🏠 **Übersicht** | Umschalter **Tag** und **Woche** |
| 🏃 **Bewegung** | Tabs **Kraft**, **Skills**, **Dehnen**, **Sport** |
| 🌿 **Erholung** | Tagesform, Empfehlungen, Erholung abhaken |
| 🍽 **Essen** | Tabs **Tagebuch** und **Kochen** |
| 📈 **Verlauf** | Kacheln, Rückblick, Fitness, Gesundheit |
| ⚙️ **Mehr** | Einstellungen |

Die Kopfzeilen sind überall gleich: Titel links, Pfeile ‹ › rechts. Auf Unterseiten gibt es einen Zurück-Knopf im gleichen Stil.

## Einrichten

- **Erster Start:** Wahl zwischen **Schnellstart** (nur Training, Rest später) und **alles einrichten**.
- **Abgefragt wird:**
  - Name, Geschlecht, Alter, Grösse, Gewicht
  - Ziel (abnehmen, Körper formen, halten, aufbauen)
  - Erfahrung, Trainingstage, Dauer
  - Material zuhause und im Gym
  - Sportarten und Vereinstrainings (Tag und Dauer)
  - Geräte (Apple Watch, Oura, Garmin, Waage …)
  - Ernährungsform und Allergene
  - Wohnort fürs Wetter
- **Unter Mehr** zeigt eine Karte „Einrichtung X %, noch N Schritte“, was noch fehlt, jeweils mit Sprung zur richtigen Stelle:
  - Profil, Modus, Erfahrung, Trainingsplan, Sportarten, Ernährung, Geräte
  - Apple Health, Coach, Backup

## 🏠 Übersicht

### Tag

- **Datum:** Mit ‹ › blätterst du zu anderen Tagen.
- **Kacheln, frei wählbar:** Tagesform, Gewicht, Schritte, Training, Essen, Protein, Trinken, Schlaf. Ein Tipp führt zum Eintragen oder zur Detailseite.
- **„Heute dran“:** die Routine des Tages, „Training starten“ und Tauschen („Push statt“).
- **Skills des Tages** mit „Üben“.
- **Kurze Hinweiskarten:**
  - Profil unvollständig
  - Vereinstraining bestätigen (Dauer eintragen)
  - Wochenrückblick am Sonntag oder Montag
  - Packliste
  - Wetter für Outdoor-Sport
- **Gewohnheiten, Wohlbefinden** (Stimmung, Energie, Gefühle, Markierungen), **Körper** (wiegen) und **Zyklus** (Periode, Symptome, Stimmung).

### Woche

- **Navigation:** Agenda Montag bis Sonntag, mit ‹ › durch die Wochen (8 zurück, 4 vor). Erledigtes ist grün mit ✓.
- **Pro Tag:** Krafttraining, Skills, Dehnen, Sport, Vereinstraining, Ruhetag.
- **Oben nur, wenn noch offen:**
  - „Noch X Min. bis zum Wochenziel“ (aktive Minuten, Ziel einstellbar)
  - „Noch X Min. Ausdauer“ (WHO-Ziel 150 Min., harte Minuten zählen doppelt)
- **Nur in der aktuellen Woche:** Wetter für 3 Tage, Sport-Woche und „Erholung diese Woche“.

## 🏃 Bewegung

### Kraft

- **Routinen:** Standard Push, Pull, Legs, eigene Routinen möglich. Jede Übung hat Sätze, Wiederholungsbereich und Steigerung.
- **9 Programme:**
  - Ganzkörper Einstieg
  - Kurz und knackig
  - Oberkörper und Unterkörper
  - Push Pull Legs
  - Po und Beine
  - Kraft 5×5
  - Zuhause ohne Geräte
  - Calisthenics Einstieg
  - Calisthenics Push, Pull, Beine
- **Laufendes Training:**
  - Pro Satz kg, Wiederholungen, ✓, optional RPE oder RIR
  - Satztypen: Aufwärmen, Dropsatz, bis Versagen
  - „Wie letztes Mal“, „Wie Satz davor“, Pausen-Timer
  - Hinweis „Mehr Gewicht“, wenn alle Wiederholungen geschafft sind
  - Aufwärmsätze, Supersätze, Übung ersetzen passend zum Material
  - Handbuch pro Übung (Sitzstufe, Griff, Notiz), Scheiben-Rechner
  - Markierung „🩹 Zwickt heute“: Beim nächsten Mal steht ein Hinweis, der Coach schlägt Alternativen vor.
  - Das Training lässt sich zu einem kleinen Kästchen unten minimieren, wie bei Spotify. Es läuft auch nach einem Neustart weiter.
  - Abschluss mit Zusammenfassung und Rekorden.
- **Übungsbibliothek:** 53 Übungen mit Muskelgruppen und Verlauf pro Übung (Bestwerte, geschätztes Maximum). Bei 17 Übungen gibt es Technik-Tipps.
- **Weitere Hilfen:** Deload-Hinweis, Beschwerden („vorsichtig“-Hinweis bei betroffenen Übungen), „💬 Prüfen lassen“ (der Coach analysiert den Plan).

### Skills

15 Skills mit Levels: Spagat, Kopfstand, Handstand, Klimmzug, Dips, Liegestütz, L-Sit, Pistol Squat, Krähe, Brücke, Muscle-up, Front Lever, Handstand-Liegestütz, Planche, Human Flag.

- „Heute empfohlen“ und „Bald frei“, mit Voraussetzungen zwischen den Skills.
- Fotos für den Fortschritt.

### Dehnen

18 geführte Einheiten mit Timer:
- Ganzkörper-Mobility; nach Push, Pull oder Beinen; nach dem Skifahren; Spagat
- Sonnengruss, Abend-Yoga, Yoga für Läufer, Pilates Core
- Tabata, HIIT 15, EMOM 10
- Gleichgewicht, Mobilität und Kraft im Sitzen, Beckenboden, Sanft bewegen

### Sport

- **29 Sportarten:** Laufen, Velo, Schwimmen, Wandern, Ski, Snowboard, Langlauf, Klettern, Bouldern, Yoga, Pilates, Tanzen, Kampfsport, Rudern, Hyrox, HIIT, Stairmaster, Crosstrainer, Ergometer, Fussball, Volleyball, Unihockey, Tennis, Basketball, Handball, Padel, Badminton, Squash, Andere.
- **Eintragen:**
  - Dauer, Distanz, Gefühl (locker, mittel, hart)
  - „Mehr Daten“: Ort, Steigung, Stufe, Watt, Trittfrequenz, Puls, Notiz
  - „Wie letztes Mal“
- **Werkzeuge je Sportart:**
  - Schwimmen mit Schwimmarten
  - Teamsport: Sätze oder Spielstand
  - Racket: Sätze
  - Bouldern: Grade
  - Kampfsport: Runden
  - Hyrox: Stationen
  - Ski und Snowboard: Höhenmeter
  - Intervall-Timer
- **Pläne:** Laufplan (zum Beispiel 0 auf 5 km), Schwimmplan, eigene Sportpläne, feste Vereinstage.
- **GPS-Touren:**
  - Import aus Apple Health und GPX
  - Karte, Kilometer-Zeiten, Tempo-Kurve, Höhenprofil
  - Kartenteile offline speichern
- **Detailseite:** Jede Einheit öffnet überall dieselbe Seite mit Karte, Werten, Kilometern, Löschen.

## 🌿 Erholung

- **Tagesform:** geschätzt aus Schlaf, Ruhepuls, HRV, Belastung und Stimmung, mit kurzer Begründung.
- **Muskel-Erholung** pro Muskelgruppe.
- **Empfehlungen in 4 Kategorien:** Wärme (Sauna mit Timer), Kälte, Lockern (Rolle, Massage), Ruhe. Abhaken, Rituale.
- **Schlaf:** Ziel und Schlafqualität.

## 🍽 Essen

### Tagebuch

- **Mahlzeiten:** Frühstück, Mittag, Abend, Snack, Getränke.
- **Suche** in 124 Grund-Lebensmitteln (Schweizer Namen, englische und deutsche Synonyme), eigene Lebensmittel, Open Food Facts mit Barcode.
- **Schneller eintragen:** Vorlagen, „Von gestern übernehmen“ pro Mahlzeit, 20 Getränke mit einem Tipp.
- **„Essen schätzen“:** Foto oder Text, der Coach schätzt, der Eintrag ist als Schätzung markiert.
- **Auswertung:**
  - kcal-Ziel, Makros, Zucker, Ballaststoffe, Salz, Protein über den Tag verteilt
  - Vorschläge, was noch fehlt
- **Weiteres:** Wasser, Fasten-Timer, Supplements.
- **Optionen:**
  - „Essen ohne Kalorien“: nur Mahlzeiten und Protein
  - „Locker bleiben“: ohne Kalorien, Gewicht und Scores
- **Ernährungsformen:** Alles, Wenig Fleisch, Pescetarisch, Vegetarisch, Vegan.
- **12 Allergene mit Warnung:** Laktose, Gluten, Nüsse, Ei, Fisch, Schwein, Soja, Erdnüsse, Sesam, Krebstiere, Sellerie, Senf.

### Kochen

- **Essensplan:** Woche planen; Vorkochen, das heisst ein Rezept auf mehrere Tage verteilen; „Zutaten auf die Einkaufsliste“.
- **Einkaufsliste:** nach Abteilungen sortiert, abhaken, teilen oder exportieren.
- **Meine Rezepte:**
  - Foto, Portionen, Zutaten mit Gramm und kcal, Makro-Ring
  - Eintragen mit Mahlzeit und Portionen (auch 1,5), Vorrat im Kühlschrank
- **Rezept anlegen:**
  - Zutaten als Text einfügen, die App erkennt sie
  - Link auslesen (TikTok-Beschreibung)
  - „💬 Coach macht daraus ein Rezept“: übersetzt, rechnet Cups und EL in Gramm um
- **Kochmodus:**
  - zuerst Zutaten abhaken, dann ein Schritt pro Bildschirm
  - Mengen im Schritt, mehrere Timer gleichzeitig, Bildschirm bleibt an
- **Rezeptideen:** Bibliothek mit 28 Rezepten und Filtern (Viel Protein, Unter 15 Min., Vegetarisch, Frühstück, Snack, Vorkochen) oder „Coach fragen“.
- **Was habe ich da?** Zutaten eingeben, passende Rezepte erscheinen.

## 📈 Verlauf

- **6 Kacheln oben**, nur mit Daten: Gym, Ausdauer, Schlaf, Ruhepuls, Gewicht, Sport.
- **📅 Rückblick** mit Tabs:
  - **Woche:** Wochengeschichte, aktive Minuten mit 8-Wochen-Diagramm, Wochenrückblick mit ‹ ›
  - **Monat:** Kacheln mit Vergleich zum Vormonat, Sportarten, Rekorde, Kalender
  - **Jahr:** Kacheln mit Vergleich zum Vorjahr, Krafttraining im Detail, Monat für Monat
  - **Erfolge:** 30 Stück. Dazu gehören Trainings (1 bis 250), Laufen (5 km bis 100 km), Essen, Trinken, Sauna, Skills, Schlafroutine, Schritte, Dehnen, Erholung, Ruhetage, Check-ins und Zielgewicht.
- **Fitness:**
  - **Alle Einheiten:** Gym und Sport, jede mit Detailseite
  - **Sport:** Auswertung pro Sportart, Rekorde, Laufauswertung, Skisaison
  - **Ausdauer:** WHO-Ziel, 12 Wochen, Trend und Bestwerte pro Sportart
  - **Kraft:** Sätze pro Muskel und Woche, Fortschritt pro Übung
  - **Fitness-Test:** 12 Tests, darunter Liegestütze, Klimmzüge, Plank, Kniebeugen, Rumpfbeuge, Cooper-Test, Burpees, Wandsitz, Dips, Einbeinstand, 5 km und Hängen. Dazu ein Netzdiagramm.
- **Gesundheit** (wie Apple Health): 6 Kategorien mit 37 Werten.
  - **Herz:** Ruhepuls, HRV, Gehpuls, Puls-Erholung, VO2max, Blutdruck, dazu Pulszonen
  - **Atmung:** Atemfrequenz, Blutsauerstoff
  - **Körper:** Gewicht, Körperfett, BMI, fettfreie Masse, 6 Körpermasse, Fotos
  - **Aktivität:** Schritte, Distanz, Aktivenergie, Trainingsminuten, Stockwerke, Tageslicht. Dazu Schrittziel-Tage, Serie und Wochenbalken.
  - **Schlaf:** Dauer, Tiefschlaf, REM, Handgelenk-Temperatur
  - **Weitere:** Gehtempo, Gehstabilität, Blutzucker, Körpertemperatur, Achtsamkeit, Lärm, Kopfhörer, Wasser, Koffein

  Jede Kategorie hat oben eine Zusammenfassung (Ø 7 und 30 Tage, Trendpfeil). Ein Wert öffnet ein Diagramm mit W, M, 6M, J und Normalbereich.
- **Zusätzliche Seiten:**
  - **Wohlbefinden:** Stimmung, Energie, Schlafqualität, Gefühle, Markierungen
  - **Zyklus:**
    - Zyklustag mit Phasenbalken, nächste Periode und fruchtbare Tage, als Schätzung gekennzeichnet
    - Zykluslängen, letzte Perioden, Symptome nach Phase
    - Training nach Phase, persönliche Muster
  - **Essen:** Wochenschnitt, Ziel-Tage, häufigste Lebensmittel
  - **Satz-Labor:** Blutwerte
  - **Zusammenhänge:** zum Beispiel Schlaf und Training

## ⚙️ Mehr (Einstellungen)

Oben steht die Karte „Einrichtung X %“. Darunter folgen die Gruppen:

- **Du:**
  - Profil
  - Meine Situation: Modus, Gleichgewicht, im Sitzen, Schwangerschaft, nach der Geburt, Tagesbeginn für Schichtarbeit, grosse Schrift, Essen ohne Kalorien, Locker bleiben
  - Meine Ziele und Termine (Wettkämpfe), Ziele für den Tag, Körpermasse und Fotos, Beschwerden
- **Training:** Erfahrung, Zeit und Material; Plan und Training (Rhythmus, Pausen, RPE oder RIR); Programme; Scheiben-Rechner; Packliste.
- **Sport:** Sportarten, Tage und Verein; Sportpläne; Pulszonen; Ausrüstung (zum Beispiel Laufschuh-Kilometer).
- **Essen:** Ernährungsform, Supplements.
- **Gesundheit und Erholung:** Schlaf, Erholung, Wiegen und Sauna, Skincare, Fasten, Zyklus, Satz-Labor, Alltag und Gewohnheiten.
- **Geräte und Daten:**
  - Geräte
  - Importieren: Apple Health (export.zip) mit Vorschau, Hevy, Strong, Withings, Health-Sync
  - Backup: Datei mit Vorschau beim Wiederherstellen, rückgängig machbar
  - Daten und Datenschutz
- **App:** Bereiche ein- und ausschalten, Startseite und Leiste, KI-Coach, Musik (Playlist-Link), Erklärungen, App teilen.

### Modi für Lebenssituationen

Ein Tipp auf einen Modus stellt passende Optionen ein. Einzelnes lässt sich danach ändern.

| Modus | Was er einstellt |
|---|---|
| ⚖️ Standard | nichts Besonderes |
| 🌱 Einsteigerin | Technik-Tipps im Training, ohne RPE, Coach erklärt einfach |
| 💪 Fortgeschritten | RIR pro Satz, Coach plant mit Volumen und Steigerung |
| 🏐 Vereinssport | Sport eingeschaltet, Coach plant um Training und Spiele |
| 🧓 Aktiv älter werden | Gleichgewicht, grosse Schrift |
| 🤰 Schwanger oder nach der Geburt | sanfte Einheiten, ohne Kalorien und Gewicht |
| 🩹 Nach einer Verletzung | öffnet Beschwerden, Coach geht behutsam vor |

## 💬 KI-Coach

- **Modell:** Gemini mit eigenem kostenlosem Schlüssel. In der Claude-App läuft er über Claude.
- **Welche Daten er sieht:**
  - nur das, was die Frage braucht: Training, Essen, Schlaf, Sport, Ziele, Modus
  - sensible Daten (Blutwerte, Zyklus, Stimmung, Fasten, Fitness-Test) nur, wenn man sie pro Nachricht einschaltet
  - Vor dem Senden zeigt die App, was mitgeht.
- **Kennt die App:** Er erklärt Funktionen und Begriffe und führt mit einem Knopf an jede Stelle.
- **Schlägt Aktionen vor, die man mit einem Tipp übernimmt:**
  - Essen eintragen
  - Routine speichern oder bestehende ersetzen (mit Rückfrage und Umfang)
  - Einstellung ändern
  - Rezept speichern
  - Sport, Gewicht, Schlaf oder Wasser eintragen (Werte und Datum werden geprüft)
- **Trainingsanalyse:** Sätze pro Muskel, Häufigkeit, Fortschritt pro Übung, Sport, Übungen mit „zwickt“. Ergebnis: Stärken, Lücken, verbesserte Routinen zum Ersetzen.
- **Fotos:** Essen schätzen, Screenshot eines Rezepts.
- **Grenzen:** kann keine Links öffnen, stellt keine Diagnosen.

## Daten und Sicherheit

- **Speicher:**
  - Alles liegt lokal auf dem Handy, Fotos und GPS-Strecken getrennt.
  - Der Gemini-Schlüssel ist zusätzlich separat gesichert und steht nie im Backup.
- **Backup:**
  - enthält alle Bereiche und Fotos mit Zuordnung
  - Vorschau vor dem Übernehmen; ungültige Einträge werden mit Grund übersprungen
  - Vor jedem grossen Schritt (Import, Routine ersetzen) sichert die App den alten Stand, er lässt sich zurückholen.
- **Speicher voll:** Eine rote Leiste führt zum Backup. Es gibt keine falsche Meldung „gespeichert“.
- **Schutz:** Test gegen eingeschleusten Code über alle Ansichten.

## Bekannte Grenzen

- Der Import über „Teilen“ direkt aus TikTok oder Instagram geht nicht. iPhone-Web-Apps erscheinen nicht im Teilen-Menü.
- Timer und Alarme laufen nicht zuverlässig, wenn das iPhone gesperrt ist.
- Keine Synchronisation zwischen Geräten. Der Speicher in Safari und in der Home-Bildschirm-App ist getrennt.
- Apple Health nur per Export-Datei, nicht live.

---

## Fragebogen

Bitte geh die App Bereich für Bereich durch und beantworte zu jedem Bereich diese 8 Fragen. Wenn nichts auffällt, schreib einfach „nichts“.

1. **Doppelt:** Was steht an zwei Orten oder zeigt dasselbe mit anderem Namen?
2. **Verstreut:** Was gehört zusammen, ist aber verteilt? Was steht am falschen Ort?
3. **Zu spärlich:** Welche Seite oder Karte zeigt zu wenig und wirkt halbfertig?
4. **Zu überladen:** Wo ist zu viel Text, zu viele Knöpfe, zu viel auf einer Seite?
5. **Zu mühsam:** Was braucht zu viele Tipps? Was sollte mit einem Tipp gehen oder automatisch passieren?
6. **Zu kompliziert:** Was versteht man ohne Erklärung nicht? Welche Namen, Symbole oder Abläufe sind unklar?
7. **Uneinheitlich:** Wo sehen gleiche Dinge verschieden aus, zum Beispiel Kopfzeilen, Knöpfe, Umschalter, Kacheln, Listen, leere Zustände, Farben, Schreibweise, Einheiten?
8. **Fehlt oder erneuern:** Was fehlt im Vergleich zu guten Apps (Apple Health und Fitness, Hevy, Strava, MyFitnessPal, Flo, Pestle)? Was ist veraltet und sollte neu gedacht werden?

### Bereiche

- **Einrichten und Schnellstart**
- **Übersicht › Tag**
- **Übersicht › Woche**
- **Bewegung › Kraft** (Routinen, laufendes Training, Programme, Bibliothek)
- **Bewegung › Skills, Dehnen, Sport** (inklusive GPS-Touren und Vereinstraining)
- **Erholung**
- **Essen › Tagebuch**
- **Essen › Kochen** (Essensplan, Einkaufsliste, Rezepte, Kochmodus)
- **Verlauf** (Kacheln, Rückblick, Fitness, Gesundheit, Zyklus)
- **Mehr** (Einstellungen, Modi, Import, Backup)
- **KI-Coach**
- **Ganze App** (Leiste, Navigation, Zurück-Logik, Schrift, Abstände, dunkles Design, Barrierefreiheit)

### Zum Schluss

- Die **10 wichtigsten Verbesserungen**, sortiert nach Nutzen für die Person, die die App braucht.
- **3 Dinge zum Streichen oder Zusammenlegen**, damit die App schlichter wird.
- **3 Ideen**, die die App von anderen abheben, damit wirklich alle etwas davon haben: Anfänger, Fortgeschrittene, Vereinssport, Ausdauer, Frauen mit Zyklus, ältere Menschen, Schwangerschaft, Verletzung.

## So bitte antworten

- Als **Markdown-Datei an Claude**, Dateiname `ANTWORT-<KI-Name>-<Datum>.md`. Claude setzt sie um.
- Auf Deutsch, Schweizer Schreibweise, keine Gedankenstriche.
- **Teil 1, nach Priorität:**
  - **Muss** (Fehler, Datenverlust, Sicherheit)
  - **Sollte** (Bedienung, Logik)
  - **Kann** (Ideen)
- **Teil 2:** Fragebogen, nach Bereichen gegliedert.
- **Pro Punkt:** wo in der App, was das Problem ist, was die konkrete Änderung ist.
- Schreib dazu, wenn du etwas nur vermutest.
- Bitte nichts vorschlagen, was den Grundsätzen oben widerspricht, ausser du begründest es: wenig Text, nichts doppelt, leere Bereiche ausblenden.
- Nur kostenlose Werkzeuge und Dienste.
