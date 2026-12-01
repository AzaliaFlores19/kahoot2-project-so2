#!/usr/bin/env bash
set -euo pipefail

set -a
. /etc/kahoot/kahoot.env
set +a

# Quita ?schema=public: libpq no lo entiende.
URL="${DATABASE_URL%%\?*}"
STAMP=$(date +%F_%H%M)
DEST=/var/backups/kahoot

pg_dump -Fc "$URL" > "$DEST/kahoot_db_$STAMP.dump"
find "$DEST" -type f -mtime +14 -delete
echo "Backup: $DEST/kahoot_db_$STAMP.dump"
