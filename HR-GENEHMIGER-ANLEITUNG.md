# Update: Abteilungen, Genehmiger je Abteilung und HR-Übersicht

## Was ist neu?

1. **Konto erstellen** (Personal → Mitarbeiter anlegen): Neue Pflichtfelder
   * **Abteilung** (Vorschlagsliste aus bestehenden Abteilungen oder neu eingeben)
   * **Funktion**: *Mitarbeiter* oder *Genehmiger (Manager / Bauleiter)*
   * Haken **Personalabteilung (HR)**: gibt Zugriff auf die HR-Übersicht
2. **Genehmiger nur für die eigene Abteilung**
   * Ein Genehmiger sieht und entscheidet nur Anträge von Mitarbeitern **seiner Abteilung**.
   * Im Urlaubsantrag werden dem Mitarbeiter nur Genehmiger **seiner Abteilung** angeboten.
   * Dieser Schutz wird in den Firebase-Regeln erzwungen, nicht nur auf der Seite angezeigt.
   * Administratoren und Superadministratoren sehen weiterhin alles.
3. **HR-Übersicht** (`Personal → HR-Übersicht`, nur lesen)
   * Reiter **Urlaub**, **Formulare** (mit PDF) und **Krankmeldungen**
   * Suche, Filter nach Status und Abteilung, Export als CSV (Excel)
   * Administratoren verwalten dort unter „HR-Berechtigte“, wer HR-Zugriff hat.
   * Der Link „HR-Übersicht“ erscheint im Menü nur für HR und Administratoren.

## So spielst du das Update ein (Reihenfolge einhalten)

### Schritt 1 – Firebase-Regeln veröffentlichen (wichtig, zuerst)
Firebase-Konsole → Realtime Database → **Regeln** → den kompletten Inhalt von
`firebase\database.rules.json` einfügen → **Veröffentlichen**.
(Alternativ per Konsole im Projektordner: `firebase deploy --only database`)

### Schritt 2 – Cloud Function aktualisieren
Die Datei `firebase\functions\index.js` ersetzt die Datei `functions\index.js` im Projekt.
Danach: `firebase deploy --only functions`
(Sie speichert zusätzlich die Abteilung eines Genehmigers in der Empfängerliste.)

### Schritt 3 – Webseite auf den IIS-Server kopieren
Inhalt von `intranet\` nach `C:\inetpub\intranet` kopieren und vorhandene Dateien überschreiben.
Kein Neustart nötig. Im Browser einmal **Strg + F5** drücken.

### Schritt 4 – Empfängerliste einmal neu aufbauen
Als Administrator: *Genehmigungen* → Knopf **Empfängerliste aktualisieren**.
Damit bekommen alle bestehenden Genehmiger ihre Abteilung in die Liste.

### Schritt 5 – Bestehende Konten zuordnen
Für alle **bereits vorhandenen** Mitarbeiter und Genehmiger:
*Personal → Benutzerverwaltung* → Person bearbeiten → Felder **Team-ID** und **Abteilung**
mit demselben Namen füllen, z. B. `Tiefbau`.
Wichtig: Die **Team-ID** entscheidet. Genehmiger und Mitarbeiter müssen **exakt dieselbe Team-ID** haben
(gleiche Schreibweise).
Ohne Team-ID kann ein Genehmiger nur Anträge sehen, die direkt an ihn gesendet wurden.

### Schritt 6 – HR festlegen
* Neues HR-Konto: beim Anlegen den Haken **Personalabteilung (HR)** setzen.
* Bestehende Person: als Administrator *HR-Übersicht* öffnen → unten **HR-Berechtigte** →
  Person auswählen → **HR-Zugriff geben**.

## Gut zu wissen

* **Formulare (Lieferschein, Arbeitsnachweis …):** Wer ein Formular genehmigt, legt weiterhin der
  Administrator je Vorlage fest (*Genehmiger je Vorlage*). Das kann bewusst abteilungsübergreifend sein
  und wurde nicht verändert.
* **HR sieht alle Formulare** aller Abteilungen (auch Entwürfe, wenn sie die Nachweise direkt öffnet).
  Die Oberfläche zeigt standardmäßig nur genehmigte Einträge, der Zugriff ist aber technisch nicht
  auf „genehmigt“ beschränkt.
* **Krankmeldungen:** Es werden nur Zeitraum, Status und Hinweis gespeichert, keine Diagnosen.
  Die Abteilungsfilterung gibt es dort nicht, weil die Meldungen keine Abteilung speichern.
* HR darf **nur ansehen**, nicht genehmigen oder ändern.
* Bitte vor dem Einspielen eine Sicherung der Realtime Database exportieren
  (Konsole → Realtime Database → ⋮ → JSON exportieren).
