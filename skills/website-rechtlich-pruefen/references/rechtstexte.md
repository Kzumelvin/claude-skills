# Impressum und Datenschutzerklärung

## Impressum (§ 5 DDG)

Pflicht für praktisch jede geschäftliche Website, auch Vereine und Freiberufler. Rein private Seiten ohne Geschäftsbezug brauchen keines, im Zweifel anlegen. Muss „Impressum“ heißen und von jeder Seite direkt erreichbar sein.

| Angabe | Wann |
|---|---|
| Name und ladungsfähige Anschrift (kein Postfach) | immer |
| Rechtsform und Vertretungsberechtigte | juristische Personen, auch e. V. (Vorstand nach § 26 BGB) |
| E-Mail und ein zweiter schneller Kontaktweg, meist Telefon | immer |
| Register und Nummer | wenn eingetragen |
| USt-IdNr. oder Wirtschafts-IdNr. | wenn vorhanden. Nie die Steuernummer |
| Aufsichtsbehörde | erlaubnispflichtige Tätigkeit, z. B. Makler, Gastronomie |
| Kammer, Berufsbezeichnung mit Staat, Berufsregeln mit Link | reglementierte Berufe, z. B. Hebammen, Ärzte, Handwerksmeister |
| Kapital, Abwicklung | nur bei Kapitalgesellschaften, wenn angegeben oder zutreffend |
| Verantwortlich nach § 18 Abs. 2 MStV: Name und Anschrift | journalistisch-redaktionelle Inhalte, z. B. Blog, Vereinsnachrichten |
| Verbraucherschlichtung (§ 36 VSBG) | Unternehmer mit Verbrauchern und mehr als 10 Beschäftigten am 31.12. des Vorjahres. Wer freiwillig teilnimmt oder verpflichtet ist, muss es immer angeben, mit Anschrift und Website der Stelle |

Satz bei Nichtteilnahme: „Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.“ Nur einsetzen, wenn der Betreiber das so entschieden hat, sonst Platzhalter.

**Veraltetes ersetzen:**
- „§ 5 TMG“ wird „§ 5 DDG“, „TTDSG“ wird „TDDDG“, „§ 55 RStV“ wird „§ 18 Abs. 2 MStV“.
- Hinweis und Link auf die EU-Plattform zur Online-Streitbeilegung (`ec.europa.eu/consumers/odr`) überall entfernen, auch in AGB und E-Mail-Vorlagen. Die Plattform ist seit 20.07.2025 abgeschaltet.
- Disclaimer wie „keine Abmahnung ohne vorherigen Kontakt“ entfernen, sie sind wirkungslos. Haftungs- und Urheberrechtshinweise sind keine Pflicht, vorhandene dürfen bleiben.

## Datenschutzerklärung (Art. 13 DSGVO)

Aufbau, nur zutreffende Abschnitte:

1. Verantwortlicher mit Kontakt, Datenschutzbeauftragter nur falls bestellt
2. Hosting und Server-Logfiles
3. Je Funktion: Kontaktformular, E-Mail, Konto, Bestellung, Buchung, Newsletter, Bewerbung
4. Cookies und lokaler Speicher: Tabelle mit Name, Zweck, Anbieter, Dauer, notwendig oder Einwilligung
5. Je Dienst ein eigener Abschnitt
6. Schriften: lokal ausgeliefert
7. Rechte: Art. 15 bis 18, 20, Widerspruch nach Art. 21 hervorgehoben, Widerruf der Einwilligung nach Art. 7 Abs. 3
8. Beschwerderecht mit zuständiger Behörde des Bundeslands (Bayern, privat: BayLDA, Promenade 18, 91522 Ansbach)
9. Pflicht zur Bereitstellung und automatisierte Entscheidungen, soweit zutreffend
10. Stand (Monat, Jahr)

**Jeder Dienst braucht:** Anbieter mit Anschrift, Zweck, verarbeitete Daten, Rechtsgrundlage, Empfänger, Übermittlung in Drittländer, Speicherdauer, Hinweis auf Widerruf oder Widerspruch, Link zur Datenschutzerklärung des Anbieters. Anschrift, Cookie-Namen und Laufzeiten beim Anbieter nachschlagen, nicht aus dem Gedächtnis schreiben. Die tatsächliche Laufzeit im eigenen Code oder im Browser prüfen.

**Rechtsgrundlagen:**

| Fall | Grundlage |
|---|---|
| Logfiles, Sicherheit, allgemeine Anfragen | Art. 6 Abs. 1 lit. f DSGVO, berechtigtes Interesse konkret benennen |
| Bestellung, Konto, Anfrage zu einem Vertrag | lit. b |
| Aufbewahrung | lit. c mit § 147 AO, § 257 HGB: Buchungsbelege und Rechnungen 8 Jahre, Geschäftsbriefe 6 Jahre. Melden, wenn der Code danach nichts löscht |
| Analyse, Marketing, externe Medien, Newsletter | lit. a, bei Zugriff auf das Endgerät zusätzlich § 25 Abs. 1 TDDDG |
| Notwendiger Speicher | § 25 Abs. 2 Nr. 2 TDDDG |
| Gesundheitsdaten, z. B. Hebamme, Praxis | zusätzlich Art. 9 Abs. 2. Auf die Klärungsliste, wenn ein Formular sie abfragt |

**USA:** Angemessenheitsbeschluss (EU-US Data Privacy Framework) nur nennen, wenn der Anbieter auf dataprivacyframework.gov zertifiziert ist, sonst Standardvertragsklauseln. Nicht belegbar: Platzhalter.

**Nicht behaupten, was der Code nicht zeigt.** Ein Vertrag zur Auftragsverarbeitung (Art. 28 DSGVO), Löschfristen und Serverstandort sind Tatsachen beim Betreiber. Ohne Beleg Platzhalter setzen und unter „Du musst ergänzen“ aufführen.

**Oft übersehen:** Schriften und Skripte von CDNs, Karten, Videos, reCAPTCHA, Gravatar, Fehlerdienste wie Sentry, SMTP- und Mailversand-Dienste, Supabase oder andere Datenbanken, KI-Schnittstellen, Zahlungsanbieter, Bilder von fremden Servern, `localStorage` von Themenwechslern und Warenkörben.

**Formulare:** Datenschutzhinweis mit Link am Formular. Eine Pflicht-Checkbox „Ich stimme der Datenschutzerklärung zu“ ist nicht nötig und irreführend, denn die Grundlage ist meist lit. b oder f. Nur nötige Felder sind Pflichtfelder. Newsletter: eigenes, nicht vorangekreuztes Feld, Double-Opt-in, Abmeldelink in jeder Mail.
