<!-- dmg-core docs gen — не править -->

# Итоги дней

Вид: Экран (`screen`) · id: `u7DevUi/projects/daySummaries`

Итог одного дня — что сделано, кто, что мешает, срок и сколько принято; соседние дни листают.

Код: `platform/ui/src/projects/see-projects/day-summaries.screen.ts`, `frontend/projects/logic/src/see-projects/day-summaries.scode.ts`, `frontend/projects/chat/src/see-projects/day-summaries.view.ts`

## Связи

- → Читает UC: [Проект](../../u7-dev/projects/getProject.md) (внешний модуль), [Час итога дня](../../u7-dev/reports/getSummaryTime.md) (внешний модуль), [Итоги дней](../../u7-dev/reports/listDaySummaries.md) (внешний модуль)
- ← Включает: [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [« Раньше](daySummaries.md#earlier), [Позже »](daySummaries.md#later), [Итоги дней](projectCard.md#days)
- ← Ведёт на экран: [Итог дня](daySummary.md)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 2 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="earlier"></a>« Раньше `u7DevUi/projects/daySummaries/earlier` | Предыдущий день, за который есть итог. |  | → Ведёт на экран: [Итоги дней](daySummaries.md) |
| <a id="later"></a>Позже » `u7DevUi/projects/daySummaries/later` | Следующий день, за который есть итог. |  | → Ведёт на экран: [Итоги дней](daySummaries.md) |

## Свойства

- `examples`: project, company, listed, twice, first, quiet, unknownTime, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectId` | string (uuid) | нет | Чей итог; нет — всей компании |
| `day` | string (date) | нет | Нет — последний собранный |
| `summaryId` | string (uuid) | нет | Идентификатор итога |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `name` | string | нет | Имя проекта или компании; нет — сейчас не прочитать |
| `summary` | object (поля — в Def, отпечаток b75e) | нет | Итог; нет — показать нечего |
| `empty` | object (поля — в Def, отпечаток ed1d) | нет | Итогов нет; нет ни их, ни этого — polis не ответил |
| `earlier` | object (поля — в Def, отпечаток d9e6) | нет | Собранный день раньше; нет — раньше не собирали |
| `later` | object (поля — в Def, отпечаток d9e6) | нет | Собранный день позже; нет — это последний |
