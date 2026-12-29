<!-- dmg-core docs gen — не править -->

# Недели

Вид: UC (`useCase`) · id: `u7-dev/reports/listWeeks` · открыт человеку · внешний модуль

Черновик по договору недели.

## Связи

- → Отказывает ошибкой: [Полиса нет](../polis/errors.md#polis/POLIS_NOT_FOUND) (внешний модуль), [Проекта нет](../projects/errors.md#project/PROJECT_NOT_FOUND) (внешний модуль)
- → Работает с агрегатом: [Неделя компании](companyWeek.md) (внешний модуль)
- ← Вызывает UC: [Сказать об итоге дня или недели](../company/index.md#announceSummary)
- ← Читает UC: [Итог недели](../../u7DevUi/projects/weekReport.md), [Итоги недель](../../u7DevUi/projects/weekReports.md)

## Свойства

- `type`: query
- `callers`: guest, user, system
- `policy`: без ограничений

### `input`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `goalId` | string (uuid) | нет | Идентификатор цели |
| `polisId` | string (uuid) | нет | Идентификатор полиса |
| `from` | string (date) | да | С |
| `to` | string (date) | да | По |

Незнакомые поля — отказ.

### `output`

| Поле | Тип | Обязательное | Описание | Метка |
|---|---|---|---|---|
| `weeks` | object[] (поля — в Def, отпечаток 802e) | да |  | внутри: чувствительное |
| `timeZone` | string | да |  |  |
