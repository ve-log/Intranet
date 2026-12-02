# Intranet veröffentlichen – ohne eigenen Webserver

Alles läuft in **einem Projekt**: Webseite, Anmeldung, Datenbank und E-Mail-Funktionen liegen in Firebase.
Du brauchst keinen IIS und keinen eigenen Server.

## Einmalig einrichten (auf einem beliebigen Windows-PC)
1. **Node.js (LTS)** installieren: https://nodejs.org
2. PowerShell öffnen:
   ```powershell
   npm install -g firebase-tools
   firebase login
   ```
3. In den Projektordner wechseln (der Ordner mit `firebase.json`):
   ```powershell
   cd C:\Pfad\zu\Intranet-main
   firebase use ve-log
   ```

## Alles veröffentlichen (Regeln, Funktionen und Webseite in einem Schritt)
```powershell
firebase deploy
```
Nur einzelne Teile:
```powershell
firebase deploy --only database    # Datenbank-Regeln
firebase deploy --only functions   # E-Mail-/Genehmigungs-Funktionen
firebase deploy --only hosting     # Webseite
```
Die Webseite ist danach erreichbar unter **https://ve-log.web.app** (HTTPS ist automatisch dabei,
die Domain ist in Firebase Authentication bereits freigegeben).

## Eigene Adresse (optional), z. B. intranet.ve-log.de
Firebase-Konsole → Hosting → **Domain hinzufügen** und die angezeigten DNS-Einträge beim
Domain-Anbieter setzen. Danach die neue Adresse unter Authentication → Einstellungen →
Autorisierte Domains eintragen und bei den Functions `PORTAL_BASE_URL` anpassen
(`firebase deploy --only functions`).

## Wichtig
* Bei `PORTAL_BASE_URL` (Functions) die Adresse eintragen, unter der das Intranet erreichbar ist,
  z. B. `https://ve-log.web.app` (ohne `/` am Ende). Sie steht in den E-Mail-Links.
* Updates später: Dateien im Projekt ändern, dann `firebase deploy --only hosting`.
* Die Daten bleiben unabhängig von der Webseite in der Realtime Database erhalten.
