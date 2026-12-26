---
name: website-rechtlich-pruefen
description: Prüft ein Webprojekt auf deutsche Rechtspflichten und setzt sie direkt im Code um - Impressum, Datenschutzerklärung, lokale Google Fonts, Cookie-Banner mit echtem Ablehnen, Barrierefreiheit, Bildlizenzen, Fake-Bewertungen, Widerrufsbelehrung, Widerrufs- und Kündigungsbutton. Am Ende steht eine kurze Liste nur mit den Punkten für den Anwalt. Nutzen bei „Website rechtlich prüfen“, „Seite rechtssicher machen“, „DSGVO“, „Abmahnung“, „Impressum/Datenschutz erstellen“, „Cookie-Banner einbauen“, „Seite barrierefrei machen“ oder „vor dem Livegang prüfen“, auch wenn nur einer dieser Punkte genannt wird.
---

# Website rechtlich prüfen

Ziel: Der Nutzer bekommt ein umgesetztes Projekt, keinen Bericht über Mängel. Alles, was sich aus Code, Recht und Betreiberdaten sicher ableiten lässt, wird erledigt. Nur echte Zweifelsfälle landen auf der Klärungsliste, denn für jeden davon bezahlt er womöglich einen Anwalt.

Wird nur ein Teil verlangt (etwa nur der Cookie-Banner), nur diesen umsetzen und Auffälliges aus den anderen Bereichen kurz nennen.

## Grundregeln

- **Nichts erfinden.** Falsche Angaben im Impressum oder ein behaupteter Vertrag sind schlimmer als eine sichtbare Lücke. Fehlendes wird zum Platzhalter `[[BITTE ERGÄNZEN: USt-IdNr.]]`. Die Schreibweise immer gleich halten, damit sich alle mit `grep -rn "BITTE ERGÄNZEN"` finden lassen. Angaben, die mehrfach vorkommen (Impressum, Datenschutz, Belehrung, E-Mails), möglichst an einer Stelle im Code ablegen, damit sie nur einmal ergänzt werden. Geschäftliche Entscheidungen wie Laufzeit, Kündigungsfrist oder Rücksendekosten gehören auch dazu.
- **Der Betreiber ist nicht automatisch der Nutzer.** Viele Projekte sind Kundenseiten. Im Impressum steht, wer die Seite betreibt, nicht wer sie gebaut hat.
- **Datenschutzerklärung und Code müssen übereinstimmen.** Jeder Dienst im Code steht im Text, und kein Dienst steht im Text, der nicht im Code ist. Mustertexte „auf Vorrat“ sind falsch.
- **Umkehrbar arbeiten.** Vor der ersten Änderung `git status` ansehen und fremde, nicht committete Änderungen nicht anfassen. Auf einem Branch `rechtliches` arbeiten. Ohne Git vor dem Löschen eine Kopie der betroffenen Dateien außerhalb des Projekts sichern. Änderungen am Ende nicht committet lassen und das sagen, außer der Nutzer möchte Commits. Nicht pushen, nicht deployen, nichts in einer echten Datenbank löschen, solange der Nutzer das nicht verlangt.
- **Zum Projekt passen.** Vorhandene Texte, Komponenten, Farben, Anrede (du/Sie) und Benennung weiterverwenden. Vorhandenes anpassen statt daneben neu bauen. `CLAUDE.md` und `AGENTS.md` des Projekts beachten.

## Ablauf

Diese Schritte als Aufgabenliste anlegen, damit keiner untergeht.

### 1. Bestandsaufnahme

```sh
node <skill-ordner>/scripts/scan.mjs <projekt>
```

Der Scan verändert nichts und listet Stack, Dienste, fremde Hosts, Speicherzugriffe, Schriften, Formulare, Bilder mit Herkunftshinweisen, Bewertungen, Shop- und Abo-Spuren sowie vorhandene Rechtsseiten. Er arbeitet mit Textmustern: Treffer im Code ansehen, und selbst nach dem suchen, was er nicht kennen kann (Server-Aktionen, E-Mail-Versand, Hosting-Konfiguration, Inhalte aus CMS oder Datenbank).

Dann festhalten: Wer betreibt die Seite? Richtet sie sich an Verbraucher? Wird online ein Vertrag geschlossen? Gibt es Abos? Sind Teile nur intern?

### 2. Betreiberdaten

In dieser Reihenfolge suchen: vorhandenes Impressum und Inhalte des Projekts, dann `betreiber/*.md` in diesem Skill-Ordner (eigene Daten des Nutzers, nur lokal, Aufbau in `betreiber/VORLAGE.md`). Die Betreiberdatei nur für Projekte verwenden, die der Nutzer erkennbar selbst betreibt. Ist das unklar, einmal fragen. Kann niemand antworten, Platzhalter setzen.

Neue Daten, die der Nutzer nennt, in seiner Betreiberdatei ergänzen. Sie ist per `.gitignore` ausgeschlossen, weil das Skill-Repo öffentlich ist. Daten von Kunden gehören nur in deren Projekt.

### 3. Umsetzen

| Bereich | Vorher lesen |
|---|---|
| Impressum, Datenschutzerklärung | `references/rechtstexte.md` |
| Google Fonts lokal, Cookie-Banner, eingebettete Inhalte | `references/cookies-und-schriften.md` |
| Alternativtexte, Kontraste, Tastatur, Formulare | `references/barrierefreiheit.md` |
| Bildlizenzen, Bewertungen | `references/bilder-und-bewertungen.md` |
| Online-Shop, Buchung, Abo, jeder Kauf | `references/shop.md` (nur wenn es etwas zu kaufen gibt) |

Reihenfolge: erst Schriften und Dienste bereinigen, dann Banner, dann Bilder und Bewertungen, dann Shop, dann Barrierefreiheit. Die Datenschutzerklärung zuletzt, weil sie den fertigen Stand beschreibt. Dienste, die niemand mehr braucht, lieber ausbauen als beschreiben, aber nur, wenn sie erkennbar tot sind. Test-IDs (`G-TEST…`), Demo-Videos und `.example`-Adressen korrekt absichern, drinlassen und zur Bestätigung melden.

Impressum und Datenschutzerklärung müssen von jeder Seite erreichbar sein, auch mit offenem Banner, dazu „Cookie-Einstellungen“, wenn es einen Banner gibt.

**Rechtsstand:** Die Referenzen sind auf dem Stand Dezember 2026. Liegt das länger als etwa sechs Monate zurück, die verwendeten Paragrafen auf gesetze-im-internet.de gegenprüfen. Dort steht der geltende Wortlaut, Blogartikel sind oft veraltet.

### 4. Nachweisen

Code lesen reicht nicht, ob ein Banner blockiert, zeigt nur der Browser. Projekt bauen, lokal starten, dann:

```sh
npm i --prefix <temp-ordner> playwright axe-core && npx --prefix <temp-ordner> playwright install chromium
node <skill-ordner>/scripts/browser-check.mjs http://localhost:3000 --werkzeuge <temp-ordner> --seiten /,/impressum,/datenschutz
```

Das Skript prüft vor der Auswahl, nach „Ablehnen“ und nach „Akzeptieren“, welche fremden Server angesprochen und welche Cookies gesetzt werden. Dazu kommen axe (WCAG 2.1 AA), Tastaturfokus und Darstellung bei 320 px. Fremde Anfragen werden protokolliert, aber abgebrochen, damit keine Testbesuche in der echten Statistik landen.

Bei mehreren Seiten dauert das einige Minuten, also im Hintergrund oder mit langem Zeitlimit starten. Einträge, die Google Analytics oder YouTube selbst setzen, erscheinen erst mit `--echt` und in fremden iframes gar nicht. Dafür die Angaben des Anbieters verwenden.

Bestanden heißt: vor der Auswahl und nach dem Ablehnen keine fremde Anfrage und kein nicht notwendiger Speicher, nach dem Akzeptieren laden die Dienste. Alle wichtigen Seitentypen prüfen, nicht nur die Startseite. Danach Build, Lint und vorhandene Tests des Projekts laufen lassen. Was sich nicht prüfen ließ, offen sagen.

### 5. Abschluss

`RECHTLICHES-OFFEN.md` im Projekt anlegen, aber nicht unter `public/`, und im Chat zusammenfassen:

```markdown
# Rechtliches: offene Punkte
Stand: <Datum>. Diese Prüfung ersetzt keine Rechtsberatung.

## Rechtlich klären lassen
1. **<Frage in einem Satz>**
   Fundstelle: <Datei oder Seite> · Warum unklar: <...> · Aktuell umgesetzt: <...>

## Du musst ergänzen oder bestätigen
- [ ] <Platzhalter, fehlende Lizenz, Vertrag zur Auftragsverarbeitung>

## Erledigt
| Bereich | Ergebnis |
```

Unter „Rechtlich klären lassen“ steht nur, was eine rechtliche Bewertung braucht und nicht aus dem Gesetz ablesbar ist. Fehlende Angaben und Belege kann der Nutzer selbst liefern, sie gehören in den zweiten Abschnitt. Was den Livegang verhindert, etwa ein nicht angeschlossener Mailversand, steht dort ganz oben. Ist der erste Abschnitt leer, das so schreiben statt ihn mit allgemeinen Warnungen zu füllen. Gelöschte Bilder und Bewertungen einzeln nennen.
