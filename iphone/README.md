# Satz als iPhone-App (Prototyp)

Hülle um die Web-App mit Capacitor. `build.mjs` nimmt `../index.html`, passt die nötigen Stellen an und legt alles in `www` ab. Die Web-App selbst bleibt unverändert.

## Einmal einrichten (Mac)

1. Xcode 27 oder neuer aus dem App Store installieren und einmal öffnen.
2. Node.js 24 oder neuer von nodejs.org installieren.
3. Im Terminal:

```
git clone https://github.com/yelenakunz-prog/Satz.git ~/Satz
cd ~/Satz/iphone
npm ci
npm run iphone
```

Meldet das Terminal „requires NodeJS >=24“, ist noch eine ältere Node-Version aktiv. Mit Homebrew hilft in diesem Fenster:

```
export PATH="$(brew --prefix node)/bin:$PATH"
```

Xcode geht auf. Danach:

1. iPhone mit Kabel verbinden und vertrauen.
2. Xcode, Settings, Accounts: mit dem Apple-Konto anmelden.
3. Links "App" wählen, Signing & Capabilities, bei Team den eigenen Namen (Personal Team) wählen.
4. Oben das iPhone wählen und auf den Startknopf drücken.
5. Auf dem iPhone: Settings, Privacy & Security, Developer Mode einschalten. Meldet das iPhone einen unbekannten Entwickler: Settings, General, VPN & Device Management, dem eigenen Konto vertrauen.

Mit einem Gratis-Konto läuft die App 7 Tage, danach nochmals auf den Startknopf drücken. App dabei nicht löschen, sonst sind die Daten weg.

## Neue Version holen

```
sh ~/Satz/iphone/neu.sh
```

Auf dem Mac trägt Xcode das eigene Team in die Projektdatei ein. Das bleibt nur dort, das Skript behält es beim Aktualisieren. Xcode vorher schliessen.

## Was die Hülle macht (`native.js`, `health.js`, `track.js`, `Health.swift`, `Track.swift`)

- Timer-Mitteilungen direkt vom iPhone statt über ntfy
- Backups und Dateien über das Teilen-Menü
- Sicherungskopie des Speichers als Datei in der App, ohne iCloud und ohne Gemini-Schlüssel. Fotos sind nicht dabei.
- Lebensmittel, Karten- und Scan-Bibliothek liegen in der App

- Apple Health lesen: einmal verbinden (400 Tage mit Vorschau), danach gleicht die App beim Öffnen ab, höchstens alle 5 Minuten. Eigene Einträge bleiben, Gelöschtes kommt nicht zurück. Geschrieben wird nichts. Dazu gehören auch Lauftechnik, Anstrengung (1 bis 10), Blutungsstärke und Symptome. Kommen später neue Werte dazu, `V` in `health.js` erhöhen, dann fragt Satz einmal nach der Freigabe.
- Aufzeichnen bei gesperrtem iPhone: `Track.swift` sammelt GPS-Punkte und schreibt jeden sofort in eine Datei, `native.js` ersetzt damit `navigator.geolocation`. Die App holt die Punkte beim Entsperren nach. Standort nur während einer Aufzeichnung.
- Dieselbe Einheit von Satz und Watch wird zusammengelegt, wenn sich die Zeiten zu über 60 % decken

Noch offen: Satz-App für die Watch (gemeinsam starten, Live-Puls), Trainings nach Apple Health schreiben, Coach, Aktionen und Spotify-Steuerung für die App-Store-Version ausblenden.
