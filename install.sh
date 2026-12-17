#!/usr/bin/env bash
# Bringt die Skills aus diesem Repo in den Skill-Ordner von Claude Code.
# Läuft mit dem alten Bash 3.2 von macOS. Fremde Skills bleiben unberührt.
set -euo pipefail

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
QUELLE="$REPO/skills"
CLAUDE="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
ZIEL="$CLAUDE/skills"
SICHERUNG="$CLAUDE/skills-backup"

hilfe() {
  cat <<'E'
Aufruf: ./install.sh [Option] [Skill ...]

Ohne Skill-Namen gilt der Befehl für alle Skills im Repo.

  (ohne Option)  Symlinks anlegen, Änderungen im Repo wirken sofort
  --copy         Kopieren statt verlinken, nach jedem git pull wiederholen
  --status       Nur anzeigen, was installiert ist
  --remove       Symlinks und unveränderte Kopien wieder entfernen
  --replace      Vorhandenes mit gleichem Namen sichern und ersetzen
  --help         Diese Hilfe
E
}

modus=link
ersetzen=0
namen=()
while [ $# -gt 0 ]; do
  case "$1" in
    --copy) modus=copy ;;
    --status) modus=status ;;
    --remove) modus=remove ;;
    --replace) ersetzen=1 ;;
    -h|--help) hilfe; exit 0 ;;
    -*) echo "Unbekannte Option: $1" >&2; hilfe >&2; exit 2 ;;
    */*|.*|'') echo "Ungültiger Skill-Name: $1" >&2; exit 2 ;;
    *) namen+=("$1") ;;
  esac
  shift
done

if [ ${#namen[@]} -eq 0 ]; then
  for d in "$QUELLE"/*/; do
    if [ -f "$d/SKILL.md" ]; then namen+=("$(basename "$d")"); fi
  done
fi
if [ ${#namen[@]} -eq 0 ]; then echo "Keine Skills in $QUELLE gefunden." >&2; exit 1; fi

# fehlt | verlinkt | kaputt (Link ins Leere) | gleich (identische Kopie) | anders
zustand() {
  local q="$QUELLE/$1" z="$ZIEL/$1"
  if [ -L "$z" ]; then
    if [ "$(readlink "$z")" = "$q" ]; then echo verlinkt
    elif [ ! -e "$z" ]; then echo kaputt
    else echo anders; fi
  elif [ ! -e "$z" ]; then echo fehlt
  elif diff -rq -x .DS_Store "$q" "$z" >/dev/null 2>&1; then echo gleich
  else echo anders; fi
}

# Macht den Platz im Zielordner frei. Scheitert, wenn dort etwas Eigenes liegt.
platz_machen() {
  local n="$1" z="$ZIEL/$1"
  case "$(zustand "$n")" in
    fehlt) ;;
    verlinkt|kaputt) rm "$z" ;;
    gleich) rm -rf "$z" ;;
    anders)
      if [ "$ersetzen" -ne 1 ]; then
        echo "!  $n: existiert schon mit anderem Inhalt, übersprungen (--replace sichert und ersetzt)"
        return 1
      fi
      mkdir -p "$SICHERUNG"
      local b
      b="$SICHERUNG/$n-$(date +%Y%m%d-%H%M%S)"
      mv "$z" "$b"
      echo "   $n: bisheriger Stand gesichert in $b"
      ;;
  esac
}

fehler=0
for n in "${namen[@]}"; do
  if [ ! -f "$QUELLE/$n/SKILL.md" ]; then
    echo "!  $n: nicht im Repo gefunden"; fehler=1; continue
  fi
  z="$(zustand "$n")"
  case "$modus" in
    status)
      case "$z" in
        verlinkt) echo "✓  $n: verlinkt" ;;
        gleich) echo "✓  $n: kopiert, aktuell" ;;
        fehlt) echo "-  $n: nicht installiert" ;;
        kaputt) echo "!  $n: Symlink zeigt ins Leere, ./install.sh repariert ihn" ;;
        anders) echo "!  $n: anderer Stand als im Repo" ;;
      esac ;;
    link)
      if [ "$z" = verlinkt ]; then echo "✓  $n: schon verlinkt"; continue; fi
      mkdir -p "$ZIEL"
      if platz_machen "$n"; then ln -s "$QUELLE/$n" "$ZIEL/$n"; echo "✓  $n: verlinkt"; else fehler=1; fi ;;
    copy)
      if [ "$z" = gleich ]; then echo "✓  $n: Kopie ist aktuell"; continue; fi
      mkdir -p "$ZIEL"
      if platz_machen "$n"; then cp -R "$QUELLE/$n" "$ZIEL/$n"; echo "✓  $n: kopiert"; else fehler=1; fi ;;
    remove)
      case "$z" in
        verlinkt|kaputt|gleich) platz_machen "$n"; echo "✓  $n: entfernt" ;;
        fehlt) echo "-  $n: war nicht installiert" ;;
        anders) echo "!  $n: anderer Stand als im Repo, bleibt liegen"; fehler=1 ;;
      esac ;;
  esac
done
exit $fehler
