# Bildlizenzen und Bewertungen

## Bilder

Eine Lizenz lässt sich an der Datei meist nicht ablesen. Deshalb jedes Bild einordnen und die Belege nennen, statt zu raten. Hinweise: Metadaten und Dateiname aus dem Scan, Git-Historie (wer, wann, welche Nachricht), README, Bildnachweise, Lizenzdateien, Wasserzeichen beim Ansehen, sichtbare Marken und Personen.

| Einordnung | Beispiele | Vorgehen |
|---|---|---|
| **Belegt** | eigene Fotos laut Metadaten oder Nutzer, Lizenzdatei, CC0, Icons aus Paketen mit Lizenz | behalten, Pflichten erfüllen (Namensnennung bei CC BY, MIT-Text) |
| **Eindeutig nicht erlaubt** | Vorschau mit Wasserzeichen, fremdes Bild direkt von fremdem Server eingebunden ohne Erlaubnis, fremder Rechtevermerk ohne Lizenz, Platzhalter mit fremder Marke | aus Code und Projekt entfernen |
| **Unklar** | keine Herkunft erkennbar, Stockname ohne Lizenzbeleg | behalten, unter „Du musst bestätigen“ einzeln aufführen |

Unklare Bilder nicht löschen: Oft sind es die eigenen Fotos des Kunden, die beim Export nur ihre Metadaten verloren haben. Sagt der Nutzer ausdrücklich, dass alles ohne Beleg weg soll, auch diese entfernen.

- **Ersatz** so, dass das Layout hält: vorhandenes belegtes Bild, CSS-Fläche oder neutrales SVG. Keine neuen Fotos aus dem Netz holen. Ein gelöschtes Bild bleibt in der Git-Historie, das genügt für die Website, bei öffentlichem Repo erwähnen.
- Alle Orte prüfen: `public`, CSS-Hintergründe, Open-Graph-Bilder, Favicons, CMS, fremde URLs, `next.config` (`remotePatterns`).
- **Unsplash, Pexels, Pixabay:** Nutzung erlaubt, Bilder lokal ausliefern. Rechte abgebildeter Personen und Marken sind damit nicht geklärt.
- **Freepik, Adobe Stock, iStock, Shutterstock, Getty:** Lizenz ist an ein Konto gebunden, Beleg anfordern.
- **Erkennbare Personen** (§ 22 KUG, DSGVO): Einwilligung bestätigen lassen, bei Kindern die der Eltern.
- **KI-Bilder:** kein Lizenzproblem an sich, aber fremde Figuren, Marken und reale Personen prüfen. Täuschend echte Darstellungen kennzeichnen (Art. 50 KI-VO). Ein KI-Bild darf keine echten Kunden, Mitarbeiter oder Ergebnisse vortäuschen.
- **Schriften, Icons, Videos und Musik** genauso behandeln.

Ergebnis als Tabelle: Datei, wo verwendet, Einordnung, Beleg, Aktion.

## Bewertungen

Erfundene Bewertungen sind stets unzulässig (Anhang Nr. 23c zu § 3 Abs. 3 UWG).

**Löschen**, wenn sie nachweislich zum Testen oder Füllen erzeugt wurden: Seed-, Mock- oder Fixture-Dateien, Kommentare wie „Platzhalter“, Faker, Lorem ipsum, Musternamen, Avatare von `pravatar` oder `randomuser`, Commit-Nachrichten wie „Beispieltexte“, feste Sternwerte ohne Quelle.

Immer mit entfernen: Durchschnitt und Anzahl („4,9 von 5 bei 200 Kunden“), `aggregateRating` und `review` in JSON-LD, erfundene Kundenzahlen, Kundenlogos und Siegel. Dann den leeren Abschnitt samt Navigation und totem Code entfernen. Bewertungsfunktion mit echten Daten bleibt, mit sauberem Leerzustand.

**Nicht löschen, sondern bestätigen lassen,** wenn sie echt sein könnten (konkrete Namen, Bezug zum Betrieb, Google-Rezension). Rufnamen und Fotos echter Kunden brauchen deren Einverständnis.

Testdaten für automatische Tests dürfen bleiben, wenn sie nicht ausgeliefert werden. In einer echten Datenbank nichts löschen: verdächtige Einträge auflisten und den Löschbefehl zum Freigeben vorlegen.

Bleiben Bewertungen stehen, muss dabeistehen, ob und wie sichergestellt wird, dass sie von echten Kunden stammen (§ 5b Abs. 3 UWG).
