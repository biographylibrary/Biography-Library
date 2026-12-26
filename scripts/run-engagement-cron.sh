#!/usr/bin/env bash
# Daily engagement emails (G1 chapter + G2 PDF draft reminder).
# Install on Jelastic server crontab (runs inside the host, not inside Docker):
#
#   crontab -e
#   # Every day at 08:00 UTC (09:00 CET / 10:00 CEST)
#   0 8 * * * /opt/bl-app/scripts/run-engagement-cron.sh >> /opt/bl-app/engagement-cron.log 2>&1
#
# Chiama la Edge Function del progetto in NEXT_PUBLIC_SUPABASE_URL (/opt/bl-app/.env).
# CRON_SECRET deve avere lo stesso valore del segreto delle Edge Function.

set -euo pipefail

ENV_FILE="${ENV_FILE:-${APP_DIR:-/opt/bl-app}/.env}"
# grep returns 1 when the key is absent — must not abort under pipefail.
SUPABASE_URL="$(grep -E '^NEXT_PUBLIC_SUPABASE_URL=' "$ENV_FILE" | head -1 | cut -d= -f2- | tr -d "\"'" || true)"

exec bash "$(dirname "$0")/cron-post.sh" "${FUNCTION_URL:-${SUPABASE_URL%/}/functions/v1/send-engagement-emails}"
