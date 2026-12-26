#!/usr/bin/env bash
# Pulisce ai_rate_limits oltre 30 giorni e il registro errori oltre 90. Non tocca ai_token_usage.
#
# crontab -e
#   # Ogni giorno alle 03:15 UTC
#   15 3 * * * /opt/bl-app/scripts/run-ai-rate-limits-cleanup-cron.sh >> /var/log/bl-ai-rate-limits-cleanup.log 2>&1

exec bash "$(dirname "$0")/cron-post.sh" /api/cron/ai-rate-limits-cleanup
