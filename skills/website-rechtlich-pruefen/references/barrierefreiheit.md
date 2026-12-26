# Barrierefreiheit

Maßstab: WCAG 2.1 AA (über EN 301 549). Immer umsetzen, unabhängig davon, ob eine Pflicht besteht.

## Besteht eine Pflicht? (BFSG)

Betroffen sind Dienstleistungen im elektronischen Geschäftsverkehr, also Seiten, auf denen Verbraucher Verträge schließen oder anbahnen: Shop, Buchung, oft auch Terminvereinbarung. Ausgenommen sind Kleinstunternehmen, die Dienstleistungen erbringen: weniger als 10 Beschäftigte **und** höchstens 2 Mio. € Jahresumsatz oder Bilanzsumme. Reine B2B-Seiten und reine Darstellung fallen nicht darunter.

Bei Pflicht eine Seite „Barrierefreiheit“ anlegen (§ 14 und Anlage 3 BFSG): Beschreibung der Dienstleistung, wie die Anforderungen erfüllt werden, bekannte Lücken, Kontakt, zuständige Marktüberwachungsbehörde. Keine vollständige Konformität behaupten, denn automatische Tests finden nur einen Teil. Ohne Pflicht keine solche Erklärung erzeugen. Größe unbekannt: beim Nutzer erfragen oder unter „Du musst ergänzen“.

## Prüfen und beheben

**Alternativtexte**
- Jedes Bild ansehen, bevor der Text geschrieben wird. Beschreiben, was für den Zweck an dieser Stelle zählt, ohne „Bild von“.
- Schmuck: `alt=""`. Verlinktes Bild: Ziel des Links. Logo: Name. Bild mit Text: dieser Text. Diagramm: Aussage.
- Vorhandene Texte prüfen: Dateinamen, „image“ oder Schlüsselwortketten ersetzen. Icon-Knöpfe brauchen `aria-label`, Icons darin `aria-hidden="true"`. Bei Inhalten aus einem CMS das Feld dort pflegbar machen.

**Kontraste**
- Text 4,5:1, großer Text (ab 24 px oder 18,66 px fett) 3:1, Bedienelemente und Fokusrahmen 3:1.
- An der Quelle ändern (Farbvariable, Tailwind-Theme), möglichst gleicher Farbton, nur dunkler oder heller. Hell- und Dunkelmodus prüfen, ebenso Hover, Fehler, Platzhalter und Text auf Fotos, das axe nicht beurteilen kann.
- Farbe nie als einziges Zeichen: Links im Fließtext unterstreichen, Fehler mit Text.

**Tastatur**
- Alles mit Tab, Umschalt+Tab, Enter, Leertaste, Esc und Pfeiltasten bedienen, auch Menü, Karussell, Dialog und Banner.
- `<div onClick>` wird `<button>` oder `<a href>`. Fokus immer sichtbar, `outline: none` nur mit Ersatz. Reihenfolge wie im Bild, kein positives `tabindex`.
- Dialoge: Fokus hinein, darin halten, Esc schließt, Fokus zurück. Natives `<dialog>` mit `showModal()` kann das bereits.
- Sprunglink „Zum Inhalt“ als erstes Element. Fokussiertes nicht hinter festem Kopf oder Banner verstecken.

**Formulare**
- Sichtbares `<label for>` je Feld, Platzhalter ersetzt kein Label. Passendes `type` und `autocomplete`.
- Pflichtfelder im Text kennzeichnen. Gruppen mit `fieldset` und `legend`.
- Fehler: konkret am Feld, `aria-describedby`, `aria-invalid`, Fokus auf das erste fehlerhafte Feld. Status mit `role="status"`, Fehler mit `role="alert"`. Eingaben bleiben erhalten.
- Einmal komplett nur mit der Tastatur absenden, mit Fehler und mit Erfolg. Keine echten Mails auslösen.

**Struktur und Verhalten**
- `lang="de"`, eindeutiger Seitentitel, eine `h1`, keine übersprungenen Ebenen, `header`, `nav`, `main`, `footer`.
- Zoom nicht sperren (`maximum-scale`, `user-scalable=no` entfernen). Nutzbar bei 320 px Breite und 200 % Zoom.
- `prefers-reduced-motion` beachten. Automatisch Bewegtes über 5 Sekunden lässt sich anhalten. Videos mit Ton brauchen Untertitel, fehlende auf die Liste.
- Aussagekräftige Linktexte statt „hier“. PDFs nennen und als ungeprüft aufführen.
- Overlay-Werkzeuge, die Barrierefreiheit per Skript versprechen, nicht einbauen.
