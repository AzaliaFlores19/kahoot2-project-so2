#!/usr/bin/env bash
set -euo pipefail
umask 002

APP=/opt/kahoot

cd "$APP"
git fetch origin
git reset --hard origin/main
echo "==> version: $(git log -1 --oneline)"

set -a
. /etc/kahoot/kahoot.env
set +a

if [ -f "$APP/frontend/.env.local" ]; then
  echo "ERROR: frontend/.env.local no debe existir en produccion"
  exit 1
fi

echo "==> API"
cd "$APP/backend"
pnpm install --frozen-lockfile
pnpm exec prisma generate
pnpm exec prisma migrate deploy
pnpm build

echo "==> WEB"
cd "$APP/frontend"
pnpm install --frozen-lockfile
pnpm build

# .next queda compartido entre el build (operador) y el runtime (kahoot)
chgrp -R kahoot "$APP/frontend/.next"
chmod -R g+rwX "$APP/frontend/.next"
find "$APP/frontend/.next" -type d -exec chmod g+s {} +

chmod -R g+rX "$APP"

echo "==> reinicio"
sudo systemctl restart kahoot-api
sudo systemctl restart kahoot-web
sleep 3
curl -fsS http://127.0.0.1:4000/api/health >/dev/null && echo "API OK"
curl -fsS -o /dev/null http://127.0.0.1:3000/ && echo "WEB OK"
