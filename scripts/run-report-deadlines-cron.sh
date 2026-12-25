#!/usr/bin/env bash
# Promemoria segnalazioni, scadenza revisione, cancellazione dati del segnalante senza account.
# Comunica anche la data dell'ultima copia di sicurezza: se è vecchia, l'app scrive agli
# amministratori. Il controllo sta qui, e non in run-backup-cron.sh, perché deve accorgersi
# anche di una copia che non è mai partita.
#
# crontab -e
#   20 8 * * * /opt/bl-app/scripts/run-report-deadlines-cron.sh >> /var/log/bl-report-deadlines.log 2>&1

set -euo pipefail

APP_DIR="${APP_DIR:-/opt/bl-app}"
ENV_FILE="${ENV_FILE:-$APP_DIR/.env}"
APP_URL="${APP_URL:-https://app.biographylibrary.org}"
BACKUP_DIR="${BACKUP_DIR:-/opt/bl-backup}"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "$(date -u +"%Y-%m-%dT%H:%M:%SZ") ERROR: missing $ENV_FILE"
  exit 1
fi

# grep returns 1 when the key is absent — must not abort under pipefail.
CRON_SECRET="$(grep -E '^CRON_SECRET=' "$ENV_FILE" | head -1 | cut -d= -f2- | sed 's/^"\(.*\)"$/\1/' | sed "s/^'\(.*\)'$/\1/" || true)"

if [[ -z "$CRON_SECRET" ]]; then
  echo "$(date -u +"%Y-%m-%dT%H:%M:%SZ") ERROR: CRON_SECRET not set in $ENV_FILE"
  exit 1
fi

# Solo cartelle complete: quelle interrotte si chiamano .incomplete-*. Nessuna copia: null.
LAST_BACKUP="$(ls -1 "$BACKUP_DIR" 2>/dev/null | grep -E '^[0-9]{8}T[0-9]{6}Z$' | sort | tail -1 || true)"
PAYLOAD="{\"lastBackup\":$([[ -n "$LAST_BACKUP" ]] && echo "\"$LAST_BACKUP\"" || echo null)}"

echo "$(date -u +"%Y-%m-%dT%H:%M:%SZ") POST $APP_URL/api/cron/report-deadlines $PAYLOAD"

response="$(curl -sS -w "\n%{http_code}" -X POST "$APP_URL/api/cron/report-deadlines" \
  -H "Authorization: Bearer $CRON_SECRET" \
  -H "Content-Type: application/json" \
  -d "$PAYLOAD")"

body="${response%$'\n'*}"
code="${response##*$'\n'}"

echo "$(date -u +"%Y-%m-%dT%H:%M:%SZ") HTTP $code body: $body"
if [[ "$code" != "200" ]]; then
  exit 1
fi
