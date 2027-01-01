<!-- dmg-core docs gen — не править -->

# Итог недели

Вид: Уведомление (`notification`) · id: `u7DevUi/projects/weekReport`

Что сделано за неделю по проектам компании и что мешает.

Код: `platform/ui/src/projects/see-projects/week-report.notification.ts`, `frontend/projects/logic/src/see-projects/week-report.ncode.ts`, `frontend/projects/chat/src/see-projects/week-report.view.ts`

## Получатели

Кому: Организаторам компании, и руководителю

из payload события, поля `personId`

## Связи

- → Ведёт на экран: [Итоги дней](daySummaries.md), [Итоги недель](weekReports.md)
- → Уведомляется событием: [Пора сказать об итоге недели](../../u7-dev/company/events.md#company/weekAnnounced)
- → Читает UC: [Недели дела](../../u7-dev/reports/listWeeks.md) (внешний модуль)
- ← Включает: [Бот компании u7-dev](../../index.md#u7DevBot)

## Свойства

- `examples`: usual, carried, deeds, unread

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `words` | string | да | Дни недели, словами |
| `report` | object (поля — в Def, отпечаток 0572) | нет | Итог; нет — polis не ответил |
| `carried` | object (поля — в Def, отпечаток b921) | да | Что мешает с прошлых недель; в эту о нём молчали |

### `linkLabels`

```json
{"u7DevUi/projects/weekReports":"Подробнее","u7DevUi/projects/daySummaries":"Итог дня"}
```
