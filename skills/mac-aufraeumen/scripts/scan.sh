#!/usr/bin/env bash
# Zeigt Speicherfresser auf dem Mac. Liest nur, löscht nichts. Dauert gut 2 Minuten.
export LC_ALL=C
cd "$HOME" || exit 1
AS="Library/Application Support"
gb() { awk -F'\t' -v min="${1:-0}" '{g=$1*1024/1e9; if (g>=min) printf "%8.2f GB  %s\n", g, $2}' | sort -rn; }
groesse() { for p in "$@"; do [ -e "$p" ] && du -skx "$p" 2>/dev/null; done | gb 0.01; }

echo "== Platz (GB)"
df -k /System/Volumes/Data | tail -1 | awk '{printf "frei %.1f, belegt %.1f\n", $4*1024/1e9, $3*1024/1e9}'
tmutil listlocalsnapshots /System/Volumes/Data

echo "== Große Ordner (ab 0,5 GB)"
for d in /System/Volumes/Data "$HOME" "$HOME/Library" "$HOME/Library/Containers" "$HOME/$AS" "$HOME/Library/Caches" /Library /opt/homebrew /private/var; do
  echo "-- $d"; du -xkd1 "$d" 2>/dev/null | awk -F'\t' -v d="$d" '$2!=d' | gb 0.5
done

echo "== Bekannte Kandidaten"
groesse "$AS/Notion/Partitions/notion/Service Worker" "$AS/Notion/Partitions/notion/Cache" \
  "$AS/Caches/notion-updater" "$AS/Spotify/PersistentCache/Update" "$AS/com.docker.install" \
  Library/Caches/{pnpm,com.spotify.client,zen,node-gyp,Homebrew,colima} \
  .npm/_cacache .npm/_npx .bun/install/cache .gradle .nvm .colima .Trash \
  Library/pnpm/store/* Library/pnpm/package-manager-store Library/Caches/ms-playwright/* \
  .codex/packages/app-server-daemon/releases/* \
  Projekte/*/.pnpm-store "$(getconf DARWIN_USER_CACHE_DIR)clang/ModuleCache" \
  "$(getconf DARWIN_USER_TEMP_DIR)DockerDesktopUpdates" "/System/Volumes/Data/macOS Install Data"
echo "Codex aktiv: $(readlink .codex/packages/app-server-daemon/current)"

echo "== .next-Ordner"
find Projekte -type d -name .next -not -path '*/node_modules/*' -prune -exec du -skx {} + 2>/dev/null | gb

echo "== Projekte: node_modules und letzter Commit"
for p in Projekte/*/; do
  [ -d "$p/node_modules" ] && printf '%s  Commit %s  %s\n' "$(du -skx "$p/node_modules" | awk '{printf "%6.2f GB", $1*1024/1e9}')" "$(git -C "$p" log -1 --format=%cs 2>/dev/null || echo unbekannt)" "$p"
done

echo "== Dateien ab 300 MB (belegt, erstellt, Pfad)"
find "$HOME" -xdev -type f -size +300M -exec stat -f '%b %SB %N' -t '%Y-%m-%d' {} + 2>/dev/null | awk '{g=$1*512/1e9; if (g>=0.3) {$1=""; printf "%8.2f GB %s\n", g, $0}}' | sort -rn

echo "== Laufende Apps"
ps -axo comm | grep '^/Applications' | cut -d/ -f3 | sort -u
