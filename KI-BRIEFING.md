# Satz: Briefing für andere KIs (ChatGPT, Codex, Gemini)

Dieses Dokument erklärt die App „Satz“ so, dass eine andere KI sie prüfen und Ideen liefern kann. Bitte zuerst ganz lesen, dann die Fragen im Abschnitt 7 beantworten.

## 1. Vision

Satz soll eine **All-inclusive-App für Gesundheit und Sport** sein. Für jeden Menschen soll etwas dabei sein: vom Gym über Vereinssport bis Schlaf, Essen und Erholung. Sie soll trotzdem **schlicht, pragmatisch und intuitiv** bleiben. Wer etwas nicht braucht, sieht es nicht.

Leitlinien der Entwicklerin (Yelena, Schweiz):

- Wenig Text, wenig Knöpfe. Erklärungen gehören nicht in die Oberfläche, sondern zum KI-Coach in der App.
- Nichts doppelt abfragen, nichts doppelt anzeigen. Jede Funktion hat genau einen Ort.
- Alles, was beim Einrichten gefragt wird, lässt sich später in den Einstellungen ändern.
- Nur kostenlose Dienste und Werkzeuge.
- Sprache: Deutsch in Schweizer Schreibweise (ss statt ß), keine Gedankenstriche in Texten.
- Ziel-Gerät: iPhone, Safari, als Web-App auf dem Home-Bildschirm.

## 2. Technik

- **Repository:** github.com/yelenakunz-prog/satz, ausgeliefert über GitHub Pages.
- **Aufbau:** eine einzige Datei `index.html` (rund 830 KB, rund 3500 Zeilen), Vanilla JavaScript, kein Build, kein Framework. Dazu `sw.js` (Service Worker), `manifest.webmanifest`, Icons.
- **Daten:** alles lokal im `localStorage` unter dem Schlüssel `satz.v1` (Objekt `S`). Fotos in IndexedDB. Kein Server, kein Konto. Backup als JSON-Datei von Hand.
- **Darstellung:** `render()` baut `#app.innerHTML` komplett neu aus Template-Strings. Ansichten: `vHeute`, `vTraining` (Unter-Tabs Kraft, Woche, Skills, Dehnen, Sport), `vErholung`, `vEssen`, `vFort` (Verlauf), `vDaten` (Einstellungen), `vSetup` (Einrichten über mehrere Seiten).
- **Ereignisse:** viele `app.addEventListener('click', …)` mit `data-*`-Attributen (Event Delegation), meist in `setTimeout(…,0)` registriert. Das Einrichten nutzt einen Capture-Listener, der andere Listener stoppt, solange `S.onb` falsch ist.
- **Release:** `const APPV` in `index.html` und den Cache-Namen `satz-vNN` in `sw.js` gemeinsam erhöhen.
- **Tests:** `audit-tests.py` (Playwright mit Chromium, 18 Prüfungen). WebKit konnte bisher nicht getestet werden.
- **Externe Dienste (alle gratis):** Open-Meteo (Wetter, Ortssuche), BRouter und optional OpenRouteService (Routen), OpenStreetMap und OpenTopoMap (Karten, Leaflet über cdnjs), Open Food Facts (Lebensmittel, Barcode), TheMealDB (Rezepte), Google Gemini mit eigenem Gratis-Schlüssel (KI-Coach), Spotify (optional).
- **Ordner `mobile/`:** ein angefangener Expo/React-Native-Ableger. Die Haupt-App ist die PWA.

## 3. Was die App heute kann

**Einrichten:** Wizard über viele Seiten. Fragt Profil, Körpermasse, Ziele, Erfahrung, Material, Geräte (Apple Watch, Oura usw.), Sportarten mit festen Tagen und Verein, Standort, Skills, Beschwerden, Schlaf, Erholung, Skincare, Fasten, Zyklus, Rituale, Gewohnheiten, Packliste. Nur Module mit „Ja“ erscheinen.

**Übersicht (Startseite), umschaltbar Tag und Woche:** Woche zeigt die Agenda, offene Wochenziele (aktive Minuten, Ausdauer), Wetter und Sport-Woche. Tag zeigt wichtige Karten des Tages, Trinken, Schritte, Supplements, Rituale (Morgen, Abend, mit Timer), Gewohnheiten, Zyklus, Schlaf-Score, Termine mit Countdown, Bestätigen von Vereinstrainings („✓ 90 Min.“, „Spiel ›“, „Ausgefallen“).

**Bewegung:**
- Kraft: Routinen, dynamische Rotation in eigener Reihenfolge oder feste Wochentage, aktives Training mit Sätzen, Pausentimer, Supersätzen, Dropsätzen, Scheiben-Rechner, Cardio dazu, Übungsbibliothek mit Anleitungen, Programme mit Steigerung, Deload, Import aus Hevy und Strong.
- Skills (Calisthenics) und Dehnen.
- Sport: Einheiten eintragen für rund 30 Sportarten, Pläne (Laufen, Schwimmen, Velo, Hyrox), Werkzeuge pro Sportart (Laufprognose und Intervalle, Schwimm-Pace pro Schwimmart, Kletterbuch mit Grad-Pyramide und Hangboard-Timer, Teamsport-Statistik, Tennis-Sätze und Bilanz pro Gegner, Kampfsport-Rundentimer und Gurt, Velo-Intervalle nach FTP, Hyrox-Stationen, Wettkämpfe), Touren wie bei Komoot (Route planen, Rundtour, GPX, Navigation), Rekorde.

**Erholung:** Vorschläge nach Belastung, Wärme, Kälte, Körper, Ruhe, Atemübungen, Muskel-Erholung.

**Essen:** Tagebuch mit Suche und Barcode, Kalorienziel nach DGE-PAL mit sichtbarer Rechnung, Makros mit Zucker, Ballaststoffen, gesättigten Fetten, Salz, Rezepte, „Was habe ich da?“, Essensplan, Einkaufsliste.

**Verlauf:** Erfolge, Kalender, Monat, Jahr, Kraft pro Übung, letzte Einheiten, Körper (Gewicht mit Trend, Masse, Fotos mit Geisterbild), Gesundheit (Schlaf, Puls, Pulszonen, HRV, Stimmung, VO2max, Laborwerte, Zusammenhänge, Experimente).

**Einstellungen:** gleiche Reihenfolge wie das Einrichten (Du, Training, Sport, Alltag und Erholung, App, Daten), Import aus Apple Health über einen Kurzbefehl, Backup, Datenschutz.

**KI-Coach:** Chat mit Gemini, bekommt die App-Daten als Kontext und die ausgeblendeten Erklärtexte der Oberfläche als Wissen.

## 4. Bekannte Grenzen

- Keine echten Push-Mitteilungen (nur Kalendereinträge als Erinnerung).
- Kein Abgleich zwischen Geräten, nur Backup von Hand.
- Apple Health nur über einen Kurzbefehl, nicht laufend.
- Karten der Touren brauchen Internet, keine Sprachansage beim Abbiegen.
- Der Coach braucht einen eigenen Google-Schlüssel.
- Nur Deutsch.
- Eine sehr grosse Datei, die bei jedem Tippen die ganze Ansicht neu baut.
- Nur mit Chromium getestet, nicht mit echtem Safari auf dem iPhone.

## 5. Zielgruppen: „für jeden etwas“

Bitte prüfen, ob diese Menschen in Satz finden, was sie brauchen, und was fehlt:

| Person | Was sie braucht |
|---|---|
| Anfängerin ohne Erfahrung | einfacher Einstieg, Plan, Erklärungen über den Coach |
| Gym-Fortgeschrittener | Progression, Rekorde, Import aus Hevy oder Strong |
| Calisthenics | Skills mit Stufen |
| Läuferin | Laufplan, Intervalle, Prognose, Touren |
| Schwimmer | Pace, Schwimmarten, Pläne |
| Vereinsspielerin (Volleyball, Fussball) | feste Trainingstage, Spiele, Statistik |
| Tänzerin, Yoga, Pilates | Einheiten erfassen, geführte Einheiten |
| Kampfsportler, Kletterin | Timer, Gurt, Kletterbuch |
| Wanderer, Velofahrerin | Touren, Wetter |
| Abnehmen oder Muskelaufbau | Kalorien, Protein, Gewichtstrend |
| Frauen mit Zyklus | Zyklus, Training nach Phase |
| Schlecht schlafende, gestresste Menschen | Schlaf, Atemübungen, Rituale, Erholung |
| Menschen mit Beschwerden oder Reha | Beschwerden, heikle Übungen markiert |
| Ältere Menschen | grosse Schrift, Sturzprävention, Gleichgewicht? |
| Schwangere oder nach der Geburt | angepasstes Training? |
| Menschen im Rollstuhl oder mit Behinderung | passende Übungen, Barrierefreiheit? |
| Schichtarbeitende | Schlaf und Essen zu ungewöhnlichen Zeiten? |
| Vegetarisch, vegan, Allergien | Ernährungsform, Rezepte |
| Freunde und Familie | Challenges, Teilen |

## 6. Was wir von dir wollen

Ideen und Prüfungen, die die App **besser, intuitiver und vollständiger** machen, ohne sie zu überladen.

## 7. Fragen

### A. Intuitiv und einfach

1. Wo würde eine neue Nutzerin in den ersten 5 Minuten hängen bleiben?
2. Welche Funktionen sind schwer zu finden? Wo würdest du sie hinlegen?
3. Welche Texte, Knöpfe oder Karten sind überflüssig?
4. Wie sollte die Startseite aussehen, damit sie pro Person passt und nicht überfüllt wirkt?
5. Ist die Navigation mit Übersicht, Bewegung, Erholung, Essen, Verlauf und Mehr richtig? Was würdest du ändern?
6. Wie kann man mehr Funktionen anbieten, ohne dass die App komplizierter wirkt (zum Beispiel ausblenden, schrittweise freischalten, Vorschläge zur richtigen Zeit)?
7. Wie können Leere-Zustände (noch keine Daten) einladender und hilfreicher werden?

### B. Fehlende Funktionen

8. Welche Funktionen haben die besten Gesundheits- und Sport-Apps (Apple Fitness, Strava, Komoot, Hevy, Strong, MyFitnessPal, Yazio, Oura, Whoop, Garmin, Headspace, Flo, Freeletics), die Satz fehlen?
9. Welche Zielgruppen aus Abschnitt 5 sind noch schlecht abgedeckt? Was bräuchten sie konkret?
10. Welche Sportarten fehlen oder sind nur oberflächlich unterstützt?
11. Welche Funktionen für mentale Gesundheit, Schlaf, Stress und Erholung fehlen?
12. Welche Funktionen rund um Essen fehlen (zum Beispiel Mahlzeiten aus Foto, Restaurant, Trinken, Alkohol, Koffein)?
13. Was würde Motivation und dranbleiben verbessern, ohne Druck zu machen?
14. Was könnte der KI-Coach zusätzlich tun (zum Beispiel Pläne anpassen, Wochenplanung, Fragen zur App)?
15. Wie liesse sich Push, Abgleich zwischen Geräten oder Strava-Anbindung **kostenlos** lösen?

### C. Code und Technik

16. Wie sollte `index.html` aufgeteilt werden (Module, Dateien), ohne Build-Schritt oder mit einem einfachen?
17. Wo gibt es Fehlerquellen: Event-Listener, die sich gegenseitig stören, Namenskonflikte, Zustand, der nicht gespeichert wird?
18. Ist das komplette Neu-Rendern bei jedem Tippen ein Problem auf dem iPhone? Was wäre ein einfacher Ersatz?
19. Was ist auf iOS Safari speziell zu beachten (localStorage-Grenzen, Service Worker, Geolocation, Wake Lock, Kamera, Datum)?
20. Sicherheit: XSS durch `innerHTML`, wird überall `esc()` verwendet? Wie wird der Gemini-Schlüssel geschützt?
21. Datenschutz: Was geht wohin, und ist das für Nutzerinnen klar?
22. Barrierefreiheit: VoiceOver, Kontraste, Grösse der Tippflächen, Dynamic Type.
23. Welche Tests fehlen? Wie testet man ohne Mac und ohne WebKit sinnvoll?
24. Wie kann die App schneller starten?

## 8. Gewünschtes Antwortformat

- Auf Deutsch, Schweizer Schreibweise, ohne Gedankenstriche.
- Pro Frage kurz und konkret, mit Beispiel.
- Am Ende eine **Top 10**, sortiert nach Nutzen für die Nutzerinnen, mit geschätztem Aufwand (klein, mittel, gross).
- Nur kostenlose Lösungen vorschlagen.
- Bei Code-Problemen: Funktionsname oder Suchbegriff in `index.html` nennen und den Fix beschreiben.
