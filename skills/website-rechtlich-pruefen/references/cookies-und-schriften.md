# Schriften, Cookie-Banner, eingebettete Inhalte

## Google Fonts lokal

Entscheidend ist, ob der **Browser des Besuchers** Google kontaktiert.

| Fund | Vorgehen |
|---|---|
| `next/font/google` | Bereits in Ordnung: Next lädt beim Build herunter und liefert selbst aus. Nicht umbauen |
| `next/font/local`, `@fontsource/*` | in Ordnung |
| `<link>` oder `@import` auf `fonts.googleapis.com`, `fonts.gstatic.com` | ersetzen, auch `preconnect` und `dns-prefetch` |
| Fonts über Bunny, Adobe, Typekit, Font Awesome CDN | gleiche Frage, ebenfalls lokal, sofern die Lizenz es erlaubt. Adobe Fonts erlaubt kein Selbsthosten, dann Alternative wählen |
| Karten, reCAPTCHA, Videos | laden Google Fonts selbst nach, deshalb erst nach Einwilligung |

Ersetzen: In Next.js `next/font/google`. Mit Bundler `@fontsource-variable/<name>`. Statisch: die WOFF2-Dateien mit genau den genutzten Schnitten (`latin`, bei Bedarf `latin-ext`) laden, unter `fonts/` ablegen, `@font-face` mit `font-display: swap`, Lizenzdatei (meist OFL) dazulegen. CSS von `fonts.googleapis.com/css2` liefert WOFF2 nur mit aktuellem Browser-User-Agent. Danach prüfen, dass die Schrift sichtbar dieselbe ist.

Auch alle anderen CDN-Dateien (jsDelivr, unpkg, cdnjs) lokal ausliefern.

## Braucht die Seite einen Banner?

§ 25 TDDDG gilt für jeden Zugriff auf das Endgerät: Cookies, `localStorage`, `sessionStorage`, IndexedDB, Fingerprinting.

- **Ohne Einwilligung:** nur, was für den ausdrücklich gewünschten Dienst unbedingt erforderlich ist. Login, Warenkorb, Sprache, gewähltes Farbschema, die Banner-Auswahl selbst, Betrugsschutz beim Bezahlen im Bezahlvorgang.
- **Mit Einwilligung:** Analyse, Marketing, A/B-Tests, Heatmaps, externe Medien, Google Tag Manager (VG Hannover, 10 A 5385/22), reCAPTCHA.
- **Cookielose Analyse** (Plausible, Umami, Matomo ohne Cookies): selbst gehostet und ohne Endgerätezugriff nach verbreiteter Ansicht ohne Banner vertretbar. Das ist eine Bewertung, also auf die Klärungsliste, wenn darauf verzichtet wird. In der Datenschutzerklärung steht sie trotzdem.

Gibt es nach der Bereinigung nichts Einwilligungspflichtiges, **keinen Banner bauen**: Er wäre eine Einwilligung ohne Gegenstand. Das im Abschluss sagen und die notwendigen Speicher in der Datenschutzerklärung auflisten.

## Anforderungen an den Banner

- „Alles ablehnen“ steht auf der ersten Ebene neben „Alles akzeptieren“, gleich groß, gleich auffällig, gleich viele Klicks. Kein grauer Textlink neben einem farbigen Knopf.
- „Einstellungen“ zeigt Kategorien und darin jeden Dienst mit Anbieter, Zweck, gespeicherten Einträgen und Laufzeit. Optionale Kategorien sind aus.
- **Vor der Einwilligung wird nichts geladen.** Kein Skript, kein `preconnect`, kein Consent Mode mit vorab geladenem `gtag.js`, denn schon das ist eine Verbindung zu Google.
- Ablehnen und Schließen zählen als Nein. Weitersurfen ist keine Zustimmung. Die Auswahl wird gemerkt und nicht bei jedem Aufruf neu abgefragt, spätestens nach 12 Monaten oder bei neuen Diensten (Version hochzählen).
- Widerruf so einfach wie Zustimmung: Link „Cookie-Einstellungen“ in jedem Footer. Beim Widerruf Cookies des Dienstes löschen und die Seite neu laden, da laufende Skripte sich nicht entladen lassen.
- Zeitpunkt, Version und Auswahl speichern (Art. 7 Abs. 1 DSGVO).
- Impressum und Datenschutzerklärung bleiben mit offenem Banner lesbar.
- Bedienbar per Tastatur, sichtbarer Fokus, als `dialog` oder `section` mit Namen, Kontrast mindestens 4,5:1. Auf dem Handy verdeckt er nicht den Ablehnen-Knopf.

## Umsetzung

Hat das Projekt schon einen Banner, diesen gegen die Liste prüfen und nachbessern.

**Statische Seiten:** `assets/consent.js` übernehmen, `DIENSTE` ausfüllen, an das Design anpassen. Gesperrte Skripte: `<script type="text/plain" data-consent="statistik" data-src="…">`. Eingebettete Inhalte: `<iframe data-consent="medien" data-src="…" data-anbieter="YouTube" title="…">`.

**React/Next.js:** dieselbe Logik als ein Modul (`lib/consent.ts`: Dienste, Lesen, Speichern, Ereignis) und Client-Komponenten mit `useSyncExternalStore`, damit der Server nichts Falsches rendert. Dienste erst mounten, wenn die Kategorie erlaubt ist, etwa `if (!erlaubt('statistik')) return null`. `@next/third-parties`, `<Analytics />` und `<Script>` nie ungeschützt im Layout. Ein Tor für eingebettete Inhalte zeigt bis zur Zustimmung einen Hinweis mit Knopf.

**WordPress und Baukästen:** vorhandenes Consent-Plugin richtig einstellen statt eigenes Skript.

**Eingebettet, aber ersetzbar:** Karte durch eigenes Bild (OpenStreetMap mit Quellenangabe) und Link, YouTube durch Vorschaubild vom eigenen Server mit Klick. `youtube-nocookie.com` allein genügt nicht, die IP-Adresse geht trotzdem an Google.
