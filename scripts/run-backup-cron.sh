#!/usr/bin/env bash
# Copia di sicurezza quotidiana, cifrata, di database e file. Le copie restano 30 giorni,
# come promette l'informativa, poi si cancellano. Preparazione e ripristino: DEPLOYMENT.md, «Backups».
#
# crontab -e
#   40 2 * * * /opt/bl-app/scripts/run-backup-cron.sh >> /var/log/bl-backup.log 2>&1
#
# In $BACKUP_DIR servono due file, leggibili solo da root:
#   db.env      PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE (connessione diretta o «session pooler»)
#   public.pem  chiave pubblica: il server può cifrare ma non rileggere. La privata sta altrove.

set -euo pipefail
umask 077

APP_DIR="${APP_DIR:-/opt/bl-app}"
CONTAINER="${CONTAINER:-bl-app}"
BACKUP_DIR="${BACKUP_DIR:-/opt/bl-backup}"
PG_IMAGE="${PG_IMAGE:-postgres:17-alpine}"
KEEP_DAYS=30
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
WORK="$BACKUP_DIR/.incomplete-$STAMP"
REMOTE="/tmp/bl-storage-$STAMP"

log() { echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*"; }

for needed in "$BACKUP_DIR/db.env" "$BACKUP_DIR/public.pem"; do
  [[ -s "$needed" ]] || { log "ERROR: missing $needed"; exit 1; }
done

finish() {
  local code=$?
  docker exec "$CONTAINER" rm -rf "$REMOTE" >/dev/null 2>&1 || true
  if [[ $code -ne 0 ]]; then
    rm -rf "$WORK"
    log "ERROR: backup failed, previous copies untouched"
  fi
}
trap finish EXIT
mkdir -p "$WORK"

# Una chiave nuova a ogni copia, chiusa con la chiave pubblica.
KEY="$(openssl rand -hex 32)"
printf '%s' "$KEY" | openssl pkeyutl -encrypt -pubin -inkey "$BACKUP_DIR/public.pem" \
  -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 -out "$WORK/key.enc"
encrypt() { BL_KEY="$KEY" openssl enc -aes-256-cbc -pbkdf2 -salt -pass env:BL_KEY -out "$1"; }

docker run --rm --env-file "$BACKUP_DIR/db.env" "$PG_IMAGE" \
  pg_dump --format=custom --no-owner --schema=public --schema=auth --schema=storage --schema=supabase_migrations \
  | encrypt "$WORK/database.dump.enc"

docker exec -i -e BACKUP_OUT="$REMOTE" "$CONTAINER" node - < "$APP_DIR/scripts/backup-storage.cjs"
docker exec "$CONTAINER" tar -cf - -C "$REMOTE" . | encrypt "$WORK/storage.tar.enc"

# Un dump vuoto o troncato non deve contare come copia.
for file in database.dump.enc storage.tar.enc; do
  size="$(wc -c < "$WORK/$file")"
  [[ "$size" -gt 100000 ]] || { log "ERROR: $file is only $size bytes"; exit 1; }
done
(cd "$WORK" && sha256sum key.enc database.dump.enc storage.tar.enc > SHA256SUMS)

mv "$WORK" "$BACKUP_DIR/$STAMP"
find "$BACKUP_DIR" -mindepth 1 -maxdepth 1 -type d -name '20??????T??????Z' -mtime "+$((KEEP_DAYS - 1))" -exec rm -rf {} +
find "$BACKUP_DIR" -mindepth 1 -maxdepth 1 -type d -name '.incomplete-*' -mtime +1 -exec rm -rf {} +
log "OK: $STAMP $(du -sh "$BACKUP_DIR/$STAMP" | cut -f1), copies kept: $(find "$BACKUP_DIR" -mindepth 1 -maxdepth 1 -type d -name '20*Z' | wc -l | tr -d ' ')"
