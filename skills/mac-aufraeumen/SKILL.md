---
name: mac-aufraeumen
description: Prüft den Mac auf Speicherfresser, listet sie mit Größe und Empfehlung auf und löscht erst auf ausdrückliches Kommando. Nutzen bei „Mac aufräumen“, „Speicher voll“, „Systemdaten zu groß“ oder der Frage, welche großen Dateien weg können.
---

# Mac aufräumen

## Ablauf

1. **Gerätedatei lesen.** Sie liegt in `geraete/` in diesem Skill-Ordner und enthält die Sperrliste, bekannte Kandidaten und das Protokoll dieses Macs. Die passende Datei finden:
   `grep -lF "$(scutil --get ComputerName)" geraete/*.md`
   Gibt es keine, nach dem Scan aus `geraete/VORLAGE.md` eine neue anlegen. Sperrlisten anderer Geräte gelten hier nicht.
2. **Nur lesend prüfen.** `scripts/scan.sh` ausführen (Zeitlimit mindestens 5 Minuten), dann Docker prüfen. Auch nach neuen großen Brocken suchen, die noch nirgends stehen.
3. **Auflisten.** Pro Posten: Größe in GB, letzte Nutzung, ob er neu erzeugt wird oder endgültig weg ist, dazu eine Empfehlung.
4. **Auf das Kommando warten.** Ohne ausdrückliches Ja wird nichts gelöscht. Eine Zusage gilt nur für die genannten Posten und nur für dieses Mal.
5. **Löschen**, aber nur das Freigegebene. Vorher prüfen, ob die Dateien gerade benutzt werden.
6. **Kontrollieren.** Freier Platz vorher und nachher, alles von der Sperrliste noch da, Werkzeuge laufen.
7. **Protokoll in der Gerätedatei ergänzen.** Sie ist per `.gitignore` ausgeschlossen und bleibt lokal. Nie committen und keine Gerätedaten in andere Dateien schreiben, denn das Repo ist öffentlich.

## Docker prüfen

Docker zeigt seine Belegung nur, wenn es läuft. Falls es aus war, danach wieder beenden.

```sh
docker desktop start
docker ps -a                         # Container von der Sperrliste vollständig?
docker system df -v                  # Images, Volumes, Build-Cache
docker volume ls -qf dangling=true   # Volumes ohne Container
docker desktop stop
```

- `docker builder prune -a -f` löscht den Build-Cache. Er wächst mit jedem Build nach und ist oft der größte Posten.
- `docker image prune -a -f` löscht Images ohne Container. Nur verwenden, wenn alle Container der Sperrliste da sind, sonst verschwinden auch deren Images.
- Volumes **nur einzeln mit Namen** löschen (`docker volume rm NAME`), nachdem die Liste gezeigt wurde. Darin liegen Datenbanken.
- **Nicht verwenden:** `docker system prune` und `docker container prune` (löschen auch gestoppte Container), `docker volume prune`, `docker network prune`.
- `Docker.raw` zeigt mehr an, als sie belegt. Sie schrumpft nach dem Löschen von selbst, oft erst beim Beenden von Docker.
- Beim Start lädt Docker eventuell ein Update (zeitweise über 2 GB), das es selbst wieder aufräumt.

## Was sich neu erzeugt

| Was | Wo oder womit | Hinweis |
|---|---|---|
| Docker-Build-Cache, Images ohne Container | siehe oben | Nächster Build dauert länger |
| Notion-Cache | `Service Worker` und `Cache` in `~/Library/Application Support/Notion/Partitions/notion` | Notion schließen |
| Notion-Updates | `~/Library/Application Support/Caches/notion-updater` | |
| Zen-Cache | `~/Library/Caches/zen` | Zen schließen |
| Spotify-Cache und Updates | `~/Library/Caches/com.spotify.client`, `~/Library/Application Support/Spotify/PersistentCache/Update` | Spotify schließen, `Users` behalten |
| npm, npx, bun, pnpm-Metadaten, node-gyp | `~/.npm/_cacache`, `~/.npm/_npx`, `~/.bun/install/cache`, `~/Library/Caches/pnpm`, `~/Library/Caches/node-gyp` | |
| pnpm-Store | `pnpm store prune` | Gewinn vorab unbekannt |
| Homebrew | `brew cleanup --prune=all` | Vorschau mit `-n` |
| Alte Playwright-Browser | ältere Versionsnummern in `~/Library/Caches/ms-playwright` | Neueste behalten |
| Alte Codex-Version | Ordner in `~/.codex/packages/app-server-daemon/releases`, auf den `current` nicht zeigt | |
| Gradle, Clang-Cache | `~/.gradle`, `clang/ModuleCache` im Benutzer-Cache | `gradle.properties` vorher prüfen |
| `.next`-Ordner | `rm -rf` je Projekt | Nur ohne laufenden Dev-Server und wenn nicht in Git |
| `node_modules` ruhender Projekte | `rm -rf` je Projekt | Per Installation wieder da |

## Grenzen

- macOS-Bereiche in Ruhe lassen: Preboot, Recovery, `/private/var/db`, `~/Library/Metadata`. `/Library/Updates` ist durch SIP geschützt.
- Die Fotos-Mediathek nur vom Nutzer selbst in der Fotos-App aufräumen lassen.
- **iCloud Drive:** Löschen entfernt Dateien auf allen Geräten. Lokal freigeben geht im Finder per Rechtsklick auf „Download entfernen“, vorher „Mac-Speicher optimieren“ einschalten. Nur Größe und Datum abfragen, denn Lesen kann einen Download auslösen.
- Keine offenen Programme beenden. Läuft die App, den Posten auslassen und melden.
- `sudo` braucht das Passwort. Solche Befehle nennen, der Nutzer führt sie im Terminal aus.
- `du -h` rechnet in GiB, die Systemeinstellungen in GB (1 GiB = 1,074 GB). Immer in GB angeben.
- pnpm und bun teilen sich Speicher mit `node_modules`. Darum immer den freien Platz messen statt Ordnergrößen zu addieren.
- „Zuletzt geöffnet“ ist bei macOS ungenau, also nur ein Hinweis.
- ZIP-Archive nie ungeprüft als Kopie einstufen, sondern den Inhalt vergleichen.
