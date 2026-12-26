#!/usr/bin/env bash
# Versa i pacchetti d'archivio dovuti.
# Autobiografie già pubblicate senza pacchetto: v1.
# Memorial: v1 solo se provisional_until è passato.
#
# crontab -e
#   15 8 * * * /opt/bl-app/scripts/run-archive-package-cron.sh >> /var/log/bl-archive-package.log 2>&1

MAX_TIME=3600 exec bash "$(dirname "$0")/cron-post.sh" /api/cron/archive-packages
