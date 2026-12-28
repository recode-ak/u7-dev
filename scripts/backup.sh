#!/usr/bin/env bash
# Снимок текстов компании — контракт бэкапа (backup.contract), SDK — server-ops.
# Копия людей, закладка событий и журнал операций не входят: люди наберутся из
# open-users, без закладки бот сверится сам.
#
#   bash scripts/backup.sh [причина]   # scheduled, pre-deploy, manual…
#
# Коды: 0 — снимок создан, 10 — тексты те же, 1 — ошибка.
set -euo pipefail
umask 077 # в текстах — телефон руководителя

cd "$(dirname "${BASH_SOURCE[0]}")/.."
# shellcheck source=/dev/null
source "${BACKUP_SDK_DIR:-${HOME}/server-ops}/lib/backup-contract.sh"

TEXTS="data/company.company.json"

fail() {
  echo "❌ $*" >&2
  exit 1
}

bc_begin --service u7-dev --type files --backup-dir db-backups \
  --reason "${1:-manual}" --trigger "${BC_TRIGGER:-service}"
LAST="$(bc_latest_snapshot)"

if [ ! -e "$TEXTS" ]; then
  # Тексты не удаляют: были и пропали — потеря, а не «ещё не правили».
  if [ -n "$(find db-backups -path "*/$TEXTS" -print -quit)" ]; then
    fail "пропал $TEXTS, а в снимках он есть: docs/guides/deploy.md, «Вернуть тексты»"
  fi
  # Пустой снимок — один: без него проверка восстановления сочла бы вынос сломанным.
  if [ -n "$LAST" ]; then
    echo "⏭️  Тексты ещё не правили"
    exit 10
  fi
elif [ -n "$LAST" ] && cmp -s "$TEXTS" "$LAST/$TEXTS"; then
  echo "⏭️  Тексты те же, что в снимке $LAST"
  exit 10
fi

SNAP="$(bc_new_snapshot)"
# Недоделанный снимок не остаётся: его приняли бы за настоящий.
trap 'rm -rf "${SNAP:?}"' EXIT
# Файл заменяется целиком (rename), поэтому копия на ходу целая.
if [ -e "$TEXTS" ]; then cp -p "$TEXTS" "$SNAP/$TEXTS"; fi
bc_finalize "$SNAP" >/dev/null
# Проверка SDK читает и сам JSON: испорченный файл снимком не станет.
bc_verify_snapshot "$SNAP" || fail "тексты не читаются, снимка нет: $TEXTS"
trap - EXIT
echo "✅ Снимок: $SNAP"
