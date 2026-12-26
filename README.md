# Claude Skills

Meine eigenen Skills für Claude Code. Auf jedem Rechner per Symlink eingebunden.

| Skill | Wofür |
|---|---|
| [mac-aufraeumen](skills/mac-aufraeumen/SKILL.md) | Speicherfresser finden, auflisten, auf Kommando löschen |
| [website-rechtlich-pruefen](skills/website-rechtlich-pruefen/SKILL.md) | Webprojekt auf deutsche Rechtspflichten prüfen und umsetzen, offene Punkte für den Anwalt auflisten |

## Auf einem neuen Rechner einrichten

```sh
git clone https://github.com/Kzumelvin/claude-skills.git ~/Projekte/claude-skills
cd ~/Projekte/claude-skills
./install.sh
```

Danach Claude Code neu starten. Skills startest du mit `/name`, zum Beispiel `/mac-aufraeumen`.

## install.sh

| Befehl | Wirkung |
|---|---|
| `./install.sh` | Alle Skills nach `~/.claude/skills` verlinken |
| `./install.sh mac-aufraeumen` | Nur diesen Skill |
| `./install.sh --copy` | Kopieren statt verlinken |
| `./install.sh --status` | Zeigen, was installiert ist |
| `./install.sh --remove` | Wieder entfernen |
| `./install.sh --replace` | Gleichnamige Skills sichern und ersetzen |

**Symlink ist die bessere Wahl:** Nach `git pull` ist alles sofort aktuell, und Änderungen landen direkt im Repo. `--copy` ist für Rechner, auf denen Symlinks nicht gehen, etwa Windows mit Git Bash. Dort nach jedem `git pull` noch einmal ausführen, mit `--replace`.

Das Skript fasst nur Skills an, die in diesem Repo liegen. Ersetztes landet in `~/.claude/skills-backup`.

## Neuen Skill anlegen

1. Ordner `skills/<name>/` mit einer `SKILL.md` anlegen:

   ```markdown
   ---
   name: mein-skill
   description: Was der Skill tut und wann Claude ihn nutzen soll.
   ---

   Anleitung für Claude
   ```

2. `./install.sh` ausführen.
3. Zeile in der Tabelle oben ergänzen, committen, pushen.

An der `description` erkennt Claude, wann der Skill passt. Lange Details und Skripte gehören in eigene Dateien im Skill-Ordner.

## Was nicht ins Repo gehört

Das Repo ist öffentlich. Keine Passwörter, API-Schlüssel oder persönlichen Daten committen.

Gerätedaten liegen in `skills/<name>/geraete/` und sind per `.gitignore` ausgeschlossen, nur die `VORLAGE.md` ist dabei. Genauso ist es mit den Betreiberdaten für Impressum und Datenschutz in `skills/<name>/betreiber/`. Beides bleibt also auf dem jeweiligen Rechner. Nach `--copy --replace` liegen die Dateien in `~/.claude/skills-backup` und müssen zurückkopiert werden.
