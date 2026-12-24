#!/usr/bin/env bash
# Выкатка бота: код → зависимости → перезапуск → проверка. Запускается на
# сервере в каталоге бота, только с «да» владельца; docs/guides/deploy.md.
#
#   bash scripts/deploy.sh <хеш коммита main>
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
NAME="u7-dev-bot"
BUN="${HOME}/.bun/bin/bun"

fail() {
  echo "❌ $*" >&2
  exit 1
}

field() {
  pm2 jlist 2>/dev/null | python3 -c '
import json, sys
apps = json.loads(sys.stdin.read().strip().split("\n")[-1])
print(*(a["pm2_env"][sys.argv[2]] for a in apps if a["name"] == sys.argv[1]))' "$NAME" "$1"
}

COMMIT="${1:-}"
[[ "$COMMIT" =~ ^[0-9a-f]{7,40}$ ]] || fail "нужен хеш коммита main: «$COMMIT»"
grep -qE '^BOT_TOKEN=[0-9]+:[A-Za-z0-9_-]+$' .env.production || fail "в .env.production нет токена — бот не тронут"
grep -qE '^INVITATION_AUTHOR_ID=[0-9a-fA-F-]{36}$' .env.production || fail "в .env.production нет INVITATION_AUTHOR_ID — бот не тронут"
git fetch -q origin main || fail "GitHub не ответил — бот не тронут"
git merge-base --is-ancestor "$COMMIT" origin/main || fail "коммит не из main: $COMMIT"

echo "Было: $(git rev-parse --short HEAD)"
git checkout -q --detach "$COMMIT"
"$BUN" install --frozen-lockfile
mkdir -p data && chmod 700 data && chmod 600 .env.production
pm2 startOrRestart pm2.config.cjs >/dev/null

# Нет связи или занят токен — бот вышел бы за эти секунды, и pm2 начал бы заново.
sleep 5
BEFORE="$(field restart_time)"
sleep 15
if [ "$(field status)" != "online" ] || [ "$(field restart_time)" != "$BEFORE" ]; then
  pm2 logs "$NAME" --lines 15 --nostream >&2 || true
  fail "бот не держится — причина выше"
fi
echo "✅ $NAME: $(git log --oneline -1)"
