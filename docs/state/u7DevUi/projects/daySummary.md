<!-- dmg-core docs gen — не править -->

# Итог дня

Вид: Уведомление (`notification`) · id: `u7DevUi/projects/daySummary`

Что сделано в компании за день и что мешает.

Код: `platform/ui/src/projects/see-projects/day-summary.notification.ts`, `frontend/projects/logic/src/see-projects/day-summary.ncode.ts`, `frontend/projects/chat/src/see-projects/day-summary.view.ts`

## Получатели

Кому: Организаторам компании, и руководителю

из payload события, поля `personId`

## Связи

- → Ведёт на экран: [Итоги дней](daySummaries.md)
- → Уведомляется событием: [Пора сказать об итоге дня](../../u7-dev/company/events.md#company/summaryAnnounced)
- → Читает UC: [Итоги дней](../../u7-dev/reports/listDaySummaries.md) (внешний модуль)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)

## Свойства

- `examples`: usual, blocked, clear, deeds, unread

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `day` | string | да | За какой день, словами |
| `words` | object (поля — в Def, отпечаток 24c0) | нет | Рассказ и что мешает; нет — итог из дел или не прочлось |
| `deeds` | object (поля — в Def, отпечаток 076c) | нет | Итог из дел; нет ни его, ни рассказа — polis не ответил |

### `linkLabels`

```json
{"u7DevUi/projects/daySummaries":"Подробнее"}
```
