#!/usr/bin/env bash
# Apre una copia di sicurezza su un computer fidato, con la chiave privata. Non tocca il database:
#   scripts/open-backup.sh CARTELLA_DELLA_COPIA private.pem CARTELLA_DI_USCITA
set -euo pipefail
umask 077
[[ $# -eq 3 ]] || { echo "usage: $0 BACKUP_FOLDER PRIVATE_KEY OUTPUT_FOLDER"; exit 1; }
mkdir -p "$3"
(cd "$1" && shasum -a 256 -c SHA256SUMS)
KEY="$(openssl pkeyutl -decrypt -inkey "$2" -pkeyopt rsa_padding_mode:oaep -pkeyopt rsa_oaep_md:sha256 -in "$1/key.enc")"
open_file() { BL_KEY="$KEY" openssl enc -d -aes-256-cbc -pbkdf2 -pass env:BL_KEY -in "$1" -out "$2"; }
open_file "$1/database.dump.enc" "$3/database.dump"
open_file "$1/storage.tar.enc" "$3/storage.tar"
echo "OK: $3/database.dump (pg_restore) and $3/storage.tar"
