#!/usr/bin/env bash
# Bonifica lavori di analisi scaduti (screening / controllo finale).
# Interrompe i lavori 'running' oltre la soglia e, per lo screening di
# pubblicazione, instrada la scheda in coda umana.
# Il tempo massimo di cron-post.sh, 9 minuti, evita che due giri si accavallino.
#
# crontab -e
#   */10 * * * * /opt/bl-app/scripts/run-analysis-jobs-cron.sh >> /var/log/bl-analysis-jobs.log 2>&1

exec bash "$(dirname "$0")/cron-post.sh" /api/cron/analysis-jobs
