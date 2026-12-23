# Команды и гейт

**Назначение:** какой командой что проверяется в проекте и как подготовить свежую копию репозитория.

| Команда | Что делает |
|---|---|
| `bun run check` | гейт любой правки: линтер, типы, архитектура, тесты, документы, снимок состояния, `bun.lock` |
| `bun run docs:check` | проверка документов |
| `bun run docs:gen` | пересборка состояния из графа — после правки манифестов |
| `bun run lock:check` | `bun.lock` не отстал от `package.json` |
| `bun run format` | правка форматирования и порядка импортов |
| `bun run graph` | граф приложения — `.dmg/graph.json`, в git не идёт |
| `bunx dmg-core launch --check` | готов ли продукт к работе |

Сверх гейта каркаса — `lock:check`.

## Свежая копия

`bun install`, затем `bun run check`. Так и для копии ветки, и для стенда проб.

`node_modules` ссылкой на другую копию не подставлять. Пакеты проекта (`@u7-dev/*`) в нём — ссылки на исходники той копии: проверки идут по чужому коду, а `bun install` в новой копии переписывает ссылки в старой. Так случилось 2026-12-22 на пробах входа.

## Запуск бота

`APP_DATA_DIR=data BOT_TOKEN=… bun runners/bot/src/main.ts`; остановка — Ctrl+C. Один токен — один процесс: второй остановится сам и скажет почему. Токен в файлы проекта и в git не пишем.

| Переменная | Что задаёт |
|---|---|
| `BOT_TOKEN` | токен бота; обязателен |
| `APP_DATA_DIR` | каталог данных; обязателен |
| `USERS_URL` | адрес сервиса open-users; обязателен в `production`, без него люди — в файле `users-bot.json` каталога данных |
| `APP_MODE` | `development` (по умолчанию), `test` или `production` |

Неверная переменная — одна строка с её именем и код выхода 3. Прочий отказ Telegram — код 1.

## Подъём `dmg-core`

1. Прочитай «Что сломано» и «Подъём» решений выпуска — `docs/decisions.md` пакета.
2. Новый тег — в `package.json` корня: `dependencies` и `overrides`; диапазон версии — в `package.json` пакетов `platform/*` и `runners/*`.
3. `bun install`, `bun run check`, `bunx dmg-core launch --check project`.
4. Коммит: тег и SHA пакета, гейт до и после.

## Подъём `dmg-ui` и `open-users`

1. Прочитай «Что сломано» выпуска пакета; `dmg-ui` поднимают в паре с нужным ему `dmg-core`.
2. Новый тег — во всех `package.json`, где пакет назван: `grep -rln "dmg-ui.git\|open-users.git" --include=package.json . --exclude-dir=node_modules`.
3. `bun install`, `bun run docs:gen`, `bun run check`.

## Выпуск

Пока не выпускаем; живых данных нет.
