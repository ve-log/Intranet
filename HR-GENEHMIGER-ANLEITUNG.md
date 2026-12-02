# Genehmigungsablauf, Abteilungen, HR und Buchhaltung

## Ablauf (für alle Formulare und Urlaub)

1. **Mitarbeiter oder Gast** füllt ein Formular aus (alle 9 Formulare haben das Feld **„Senden an“**)
   und wählt den **Genehmiger**. Danach **„Speichern und zur Genehmigung senden“**.
2. Der Genehmiger bekommt den Antrag **in sein Konto** (Menü „Genehmigungen“ mit rotem Zähler und
   Hinweis „N Anträge warten auf deine Entscheidung“) **und per E-Mail**.
3. Er klickt **Genehmigen** oder **Ablehnen**. Bei einer Ablehnung ist eine **Begründung Pflicht**.
4. Der Antragsteller bekommt das Ergebnis **per E-Mail** und **im Portal** (Hinweis beim nächsten
   Öffnen, bei Ablehnung mit der Begründung). Zu sehen auch unter „Genehmigungen“ → „Meine Anträge“.
5. Sobald **genehmigt** ist, gehen **HR und Buchhaltung** automatisch eine **E-Mail** (Formulare mit
   **PDF im Anhang**). Alle genehmigten Vorgänge stehen außerdem in der **HR-Übersicht**.

## Abteilungen
* Beim Konto anlegen sind **Abteilung** und **Funktion** (Mitarbeiter / Genehmiger) Pflicht.
* Ein Genehmiger entscheidet nur Anträge von Mitarbeitern **seiner Abteilung**
  (oder Anträge, die direkt an ihn gesendet wurden). Beim **Urlaub** werden dem Mitarbeiter nur
  Genehmiger der eigenen Abteilung angeboten.
* Bei **Formularen** legt der Administrator je Vorlage fest, wer genehmigt
  (*Personal → Genehmiger je Vorlage*). Das darf abteilungsübergreifend sein.

## Gäste
Gäste können jetzt ebenfalls Formulare an einen Genehmiger senden und sehen den Status unter
**Meine Genehmigungen**. Sie sehen dafür die **Namen** der Genehmiger (keine E-Mail-Adressen).

## HR und Buchhaltung
* **Konto anlegen:** Haken **Personalabteilung (HR)** und/oder **Buchhaltung**.
* **Bestehende Person:** als Administrator *HR-Übersicht* öffnen → unten „Berechtigte“ →
  Person und Gruppe wählen → **Zugriff geben**.
* **HR** sieht Urlaub, Formulare **und Krankmeldungen**. **Buchhaltung** sieht Urlaub und Formulare
  (keine Krankmeldungen). Beide nur lesend.
* **Sammel-Postfächer (optional):** `HR_NOTIFY_EMAILS` und `ACCOUNTING_NOTIFY_EMAILS`
  (z. B. `hr@ve-log.de`, `buchhaltung@ve-log.de`) werden beim Deploy der Functions abgefragt. Sie erhalten
  die E-Mails zusätzlich oder statt der Einzelkonten. Leer lassen = nur die eingetragenen Konten.

## Einspielen (Reihenfolge einhalten)

1. **Sicherung:** Realtime Database als JSON exportieren.
2. **Firebase-Regeln** aus `database.rules.json` in der Konsole veröffentlichen
   (oder `firebase deploy --only database`).
3. **Cloud Functions** deployen: `firebase deploy --only functions`
   (neue Funktion `antragGenehmigtInfo`; die Fragen nach `HR_NOTIFY_EMAILS` und
   `ACCOUNTING_NOTIFY_EMAILS` darfst du mit Enter leer lassen). Blaze-Tarif nötig,
   siehe `docs/GENEHMIGUNG-EMAIL-SETUP.md`.
4. **Webseite veröffentlichen:** `firebase deploy --only hosting` (siehe `docs/VEROEFFENTLICHEN.md`,
   kein eigener Webserver nötig). Danach im Browser **Strg + F5**.
5. Als Administrator: *Genehmigungen* → **Empfängerliste aktualisieren**.
6. Bestehende Mitarbeiter und Genehmiger: *Benutzerverwaltung* → **Team-ID** und **Abteilung** mit
   gleicher Schreibweise setzen (z. B. `Tiefbau`).
7. HR- und Buchhaltungs-Konten festlegen (siehe oben).

## Testen (5 Minuten)
1. Test-Mitarbeiter (Abteilung A) und Test-Genehmiger (Abteilung A) anlegen.
2. Als Mitarbeiter ein Formular senden → Genehmiger sieht Zähler, Hinweis und E-Mail.
3. Als Genehmiger **ablehnen ohne Begründung** (muss blockiert werden), dann mit Begründung.
4. Mitarbeiter sieht Hinweis „Abgelehnt“ mit Begründung. Erneut senden → **genehmigen**.
5. HR/Buchhaltung: E-Mail mit PDF kommt an, Eintrag in der HR-Übersicht.

## Wichtig zu wissen
* Der Hinweis im Portal erscheint auf Dashboard, Urlaub, Formulare und Genehmigungen.
  Die E-Mail ist der zuverlässige Hinweis, wenn jemand das Portal nicht geöffnet hat.
* Ein Genehmiger ohne E-Mail-Adresse im Konto bekommt nur den Hinweis im Portal.
* HR und Buchhaltung dürfen technisch alle Formulare lesen, auch Entwürfe
  (die Oberfläche zeigt standardmäßig nur genehmigte).
* Krankmeldungen enthalten keine Diagnosen und keine Abteilung.
