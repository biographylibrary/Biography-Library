#!/usr/bin/env bash
# Promemoria segnalazioni, scadenza revisione, cancellazione dati del segnalante senza account.
# Comunica anche la data dell'ultima copia di sicurezza: se è vecchia, l'app scrive agli
# amministratori. Il controllo sta qui, e non in run-backup-cron.sh, perché deve accorgersi
# anche di una copia che non è mai partita.
#
# crontab -e
#   20 8 * * * /opt/bl-app/scripts/run-report-deadlines-cron.sh >> /var/log/bl-report-deadlines.log 2>&1

set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-/opt/bl-backup}"

# Solo cartelle complete: quelle interrotte si chiamano .incomplete-*. Nessuna copia: null.
LAST_BACKUP="$(ls -1 "$BACKUP_DIR" 2>/dev/null | grep -E '^[0-9]{8}T[0-9]{6}Z$' | sort | tail -1 || true)"
PAYLOAD="{\"lastBackup\":$([[ -n "$LAST_BACKUP" ]] && echo "\"$LAST_BACKUP\"" || echo null)}"

exec bash "$(dirname "$0")/cron-post.sh" /api/cron/report-deadlines "$PAYLOAD"
