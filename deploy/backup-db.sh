#!/usr/bin/env bash
# Consistent SQLite backup for the deployed platform.
#
# The database runs in WAL mode, so a plain `cp` (and by extension an ECS
# snapshot) can capture a half-written file. `sqlite3 .backup` uses the online
# backup API instead: it waits for in-flight writes and produces a file that is
# guaranteed to open.
#
# Install on the server:
#   sudo apt-get install -y sqlite3
#   sudo install -m 755 deploy/backup-db.sh /usr/local/bin/koreamate-backup
#   sudo crontab -l 2>/dev/null | { cat; echo '20 19 * * * /usr/local/bin/koreamate-backup'; } | sudo crontab -
#
# Off-site copy (optional, strongly recommended): without it every backup sits on
# the same disk as the database it protects, so one dead disk or one deleted
# instance takes the original and all 30 copies together.
#   curl https://gosspublic.alicdn.com/ossutil/install.sh | sudo bash
#   sudo ossutil config          # credentials land in root's home, where cron reads them
#   printf 'OSS_TARGET=oss://your-bucket/koreamate\n' | sudo tee /etc/koreamate-backup.env
#   sudo chmod 600 /etc/koreamate-backup.env
# Leave the file out and the local backup runs exactly as before.
#
# Restore (stop the app first so nothing writes during the swap):
#   docker compose -f deploy/compose.yaml down
#   gunzip -c /var/backups/koreamate/platform-YYYYmmdd-HHMMSS.sqlite.gz \
#     > /var/lib/docker/volumes/deploy_platform-data/_data/platform.sqlite
#   rm -f /var/lib/docker/volumes/deploy_platform-data/_data/platform.sqlite-wal \
#         /var/lib/docker/volumes/deploy_platform-data/_data/platform.sqlite-shm
#   docker compose -f deploy/compose.yaml up -d
set -euo pipefail

DB="${KOREAMATE_DB:-/var/lib/docker/volumes/deploy_platform-data/_data/platform.sqlite}"
OUT="${KOREAMATE_BACKUP_DIR:-/var/backups/koreamate}"
KEEP_DAYS="${KOREAMATE_KEEP_DAYS:-30}"
LOG="$OUT/backup.log"

log() { printf '%s %s\n' "$(date '+%F %T')" "$*" >> "$LOG"; }

mkdir -p "$OUT"
touch "$LOG"

if [ ! -f "$DB" ]; then
  log "FAIL database not found at $DB"
  exit 1
fi

stamp="$(date '+%Y%m%d-%H%M%S')"
# Two runs in the same second would collide, and gzip refusing to overwrite would
# abort the script before it could write a single line of log saying why.
[ -e "$OUT/platform-$stamp.sqlite.gz" ] && stamp="$stamp-$$"
tmp="$OUT/platform-$stamp.sqlite"

# .backup copies through SQLite itself, so WAL contents are folded in.
if ! sqlite3 "$DB" ".backup '$tmp'" 2>>"$LOG"; then
  log "FAIL .backup failed"
  rm -f "$tmp"
  exit 1
fi

# A backup that cannot be opened is worse than no backup, so verify before
# rotating anything out.
if [ "$(sqlite3 "$tmp" 'PRAGMA integrity_check;' 2>>"$LOG")" != "ok" ]; then
  log "FAIL integrity_check on $tmp"
  rm -f "$tmp"
  exit 1
fi

gzip -9 "$tmp"
chmod 600 "$tmp.gz"

find "$OUT" -name 'platform-*.sqlite.gz' -mtime "+$KEEP_DAYS" -delete

log "OK $(basename "$tmp.gz") $(du -h "$tmp.gz" | cut -f1) ($(find "$OUT" -name 'platform-*.sqlite.gz' | wc -l) kept)"

# The local backup is already safe on disk at this point. Nothing below may undo
# that, so an off-site copy that cannot be made is reported and never fatal to it.
CONF="${KOREAMATE_BACKUP_CONF:-/etc/koreamate-backup.env}"
# shellcheck disable=SC1090
[ -r "$CONF" ] && . "$CONF"

if [ -z "${OSS_TARGET:-}" ]; then
  log "SKIP off-site copy not configured ($CONF)"
  exit 0
fi

OSSUTIL="${OSSUTIL:-ossutil}"
if ! command -v "$OSSUTIL" >/dev/null 2>&1; then
  log "FAIL off-site copy: $OSSUTIL not installed"
  exit 2
fi

name="$(basename "$tmp.gz")"
if out="$("$OSSUTIL" cp "$tmp.gz" "${OSS_TARGET%/}/$name" 2>&1)"; then
  log "OSS $name -> ${OSS_TARGET%/}/$name"
  exit 0
fi

# Keep the reason, not just the fact: at 4am nobody is watching the terminal.
log "FAIL off-site copy: $(printf '%s' "$out" | tr '\n' ' ' | tail -c 300)"
exit 2
