#!/usr/bin/env bash
# Chiama un lavoro pianificato con CRON_SECRET e scrive l'esito in una riga. Lo usano i run-*-cron.sh:
# il crontab del server chiama quelli, quindi i loro nomi non cambiano.
#
# Uso: [MAX_TIME=secondi] cron-post.sh PERCORSO_O_INDIRIZZO [CORPO_JSON]

set -euo pipefail

APP_DIR="${APP_DIR:-/opt/bl-app}"
ENV_FILE="${ENV_FILE:-$APP_DIR/.env}"
APP_URL="${APP_URL:-https://app.biographylibrary.org}"
URL="$1"
[[ "$URL" == /* ]] && URL="$APP_URL$URL"

log() { echo "$(date -u +"%Y-%m-%dT%H:%M:%SZ") $*"; }

if [[ ! -f "$ENV_FILE" ]]; then
  log "ERROR: missing $ENV_FILE"
  exit 1
fi

# Solo la chiave che serve: `source .env` fallisce sui valori senza virgolette.
# grep returns 1 when the key is absent — must not abort under pipefail.
CRON_SECRET="$(grep -E '^CRON_SECRET=' "$ENV_FILE" | head -1 | cut -d= -f2- | sed 's/^"\(.*\)"$/\1/' | sed "s/^'\(.*\)'$/\1/" || true)"
if [[ -z "$CRON_SECRET" ]]; then
  log "ERROR: CRON_SECRET not set in $ENV_FILE"
  exit 1
fi

log "POST $URL${2:+ $2}"
if ! response="$(curl -sS --max-time "${MAX_TIME:-540}" -w "\n%{http_code}" -X POST "$URL" \
  -H "Authorization: Bearer $CRON_SECRET" \
  -H "Content-Type: application/json" \
  ${2:+-d "$2"})"; then
  log "ERROR: no answer from $URL"
  exit 1
fi

code="${response##*$'\n'}"
log "HTTP $code body: ${response%$'\n'*}"
[[ "$code" == "200" ]]
