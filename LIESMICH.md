# Mordsdinner – Pages-Version mit Live-Raum (Firebase)

Läuft wie die Clocktower-App: reine Browser-App auf GitHub Pages, die Handys verbinden sich über Firebase (kostenlos, keine Konten, Rollen Ende-zu-Ende verschlüsselt).

## Einrichten (einmalig)
1. Neues GitHub-Repo anlegen (z. B. `mordsdinner`), den Inhalt dieses Ordners hineinlegen und pushen.
2. Repo → Settings → Pages → Source: **GitHub Actions**. Die Adresse ist dann `https://DEIN-NAME.github.io/mordsdinner/`.
3. **Firebase-Regeln erweitern:** Firebase-Konsole → Realtime Database → Regeln → den Inhalt von `database.rules.json` einfügen und veröffentlichen. Die Datei enthält die bisherigen Clocktower-Regeln (`rooms`) und den neuen Bereich `krimi`, deine Clocktower-App läuft also weiter.
   Neu in den Regeln: Ein Gast kann eine Figur nur für sich selbst belegen (`claims` = eigene uid), und nur der Spielleiter selbst kann als `host` im Raum stehen.
4. `js/firebase-config.js` enthält die Zugangsdaten deines bestehenden Firebase-Projekts (nicht geheim). **Für den Verkauf empfohlen: ein eigenes Projekt.** Der Projektname steht öffentlich im Quelltext, und Kunden-Räume sollten nicht im Clocktower-Projekt liegen:
   1. https://console.firebase.google.com → Projekt hinzufügen (z. B. `mordsdinner`), Google Analytics aus.
   2. Build → Authentication → Anmeldemethode **Anonym** aktivieren.
   3. Build → Realtime Database → Datenbank erstellen, Standort **europe-west1**, dann die Regeln aus `database.rules.json` einfügen (den Block `rooms` kannst du dort weglassen).
   4. Projekteinstellungen → Web-App hinzufügen → die angezeigten Werte in `js/firebase-config.js` eintragen.
   5. Authentication → Einstellungen → Autorisierte Domains: `DEIN-NAME.github.io` ergänzen.
   6. Testen mit zwei Geräten: Raum eröffnen, als Gast beitreten, Runde wechseln, abstimmen, aufdecken, Raum schließen.
5. Schriften einmalig holen (danach lädt die Seite nichts mehr von Google):
   `powershell -ExecutionPolicy Bypass -File fonts-holen.ps1 fonts`

## Benutzen
- Spielleitung: Fall laden (Datei „Fall als Datei speichern“ aus der claude.ai-Version) oder Beispielfall, dann in der Vorbereitung **Live-Raum eröffnen**. Der Code (5 Zeichen) und der Link erscheinen.
- Gäste: Link öffnen (oder „Ich bin Gast“ und Code eingeben), eigene Figur wählen. Sie sehen nur ihr Heft, ihre Hinweise und die der Spielleitung. Die Spielleitungs-Seite muss offen bleiben, weil sie die Rollen für jeden Gast verschlüsselt.
- **Vorab-Link:** In der Live-Raum-Karte gibt es pro Figur „Vorab-Link kopieren“. Der Gast liest damit schon Tage vorher sein Grundheft und plant sein Kostüm, ohne dass deine Seite online sein muss (der Schlüssel steckt im Link hinter dem `#` und geht nie an einen Server). Am Abend tippt er dort auf „Am Abend mitspielen“. Die Regeln müssen dafür nicht geändert werden.
- Abstimmung: geheim auf dem Gast-Handy, die Zählung erscheint bei der Spielleitung.
- Fall neu erzeugen mit KI: auf der claude.ai-Version (Fall dort erstellen, als Datei speichern, hier laden). Eine KI-Erzeugung direkt auf Pages bräuchte einen Proxy mit API-Schlüssel (siehe Eigener Server in der Server-Version).

## Neue App-Version einspielen
`python3 build.py ../app.html` baut `index.html` neu (Firebase-Skripte und Manifest-Tags rein, Google Fonts raus), danach committen und pushen. Mit `--server -o ../server/public/index.html` baut dasselbe Skript die Server-Version.

## Datenschutz
Raumdaten liegen in Firebase unter `krimi/CODE`. Rollen, Hinweise der Gäste und Stimmen sind verschlüsselt, die Lösung steht erst nach dem Aufdecken im Raum. Der Spielleiter kann den Raum mit „Raum schließen“ löschen.
