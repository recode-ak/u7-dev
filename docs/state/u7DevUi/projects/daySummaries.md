<!-- dmg-core docs gen — не править -->

# Итоги дней

Вид: Экран (`screen`) · id: `u7DevUi/projects/daySummaries`

Итог одного дня — что сделано, кто, что мешает, срок и сколько принято; соседние дни листают.

Код: `platform/ui/src/projects/see-projects/day-summaries.screen.ts`, `frontend/projects/logic/src/see-projects/day-summaries.scode.ts`, `frontend/projects/chat/src/see-projects/day-summaries.view.ts`

## Связи

- → Читает UC: [Проект](../../u7-dev/projects/getProject.md) (внешний модуль), [Час итога дня](../../u7-dev/reports/getSummaryTime.md) (внешний модуль), [Итоги дней](../../u7-dev/reports/listDaySummaries.md) (внешний модуль)
- ← Включает: [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [« Раньше](daySummaries.md#earlier), [Позже »](daySummaries.md#later), [Итоги дней](projectCard.md#days), [По дням](weekReports.md#days)
- ← Ведёт на экран: [Итог дня](daySummary.md), [Итог недели](weekReport.md)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 4 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="earlier"></a>« Раньше `u7DevUi/projects/daySummaries/earlier` | Предыдущий день, за который есть итог. |  | → Ведёт на экран: [Итоги дней](daySummaries.md) |
| <a id="later"></a>Позже » `u7DevUi/projects/daySummaries/later` | Следующий день, за который есть итог. |  | → Ведёт на экран: [Итоги дней](daySummaries.md) |
| <a id="times"></a>Когда собирают `u7DevUi/projects/daySummaries/times` | Расписание итогов; только у итогов компании. |  | → Ведёт на экран: [Когда собирают итоги](summaryTimes.md) |
| <a id="weeks"></a>По неделям `u7DevUi/projects/daySummaries/weeks` | Итоги недель: та, в которой этот день, или последняя. |  | → Ведёт на экран: [Итоги недель](weekReports.md) |

## Свойства

- `examples`: project, company, listed, twice, oldest, newest, first, quiet, unknownTime, silent, goalTasks, agentLeft, agentTopics, accepted, acceptedEarlier, goalTopics, yours, submitted, nested, ownCompany, currentLeft, unknownStep, noData

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectId` | string (uuid) | нет | Чей итог; нет — всей компании |
| `day` | string (date) | нет | Нет — последний собранный |
| `summaryId` | string (uuid) | нет | Идентификатор итога |
| `seek` | "earlier" \| "later" | нет | Открыть не этот день, а ближайший итог раньше или позже |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `name` | string | нет | Имя проекта или компании; нет — сейчас не прочитать |
| `summary` | object \| object \| object (поля — в Def, отпечаток db74) | нет | Итог; нет — показать нечего |
| `iso` | string (date) | нет | День показанного итога: отсюда идут к его неделе |
| `empty` | object (поля — в Def, отпечаток ed1d) | нет | Итогов нет; нет ни их, ни этого — polis не ответил |
| `earlier` | object (поля — в Def, отпечаток 6cff) | нет | Собранный день раньше или откуда его искать |
| `later` | object (поля — в Def, отпечаток 6cff) | нет | То же позже; нет — это последний |
| `end` | "earlier" \| "later" | нет | Искали соседа в эту сторону и не нашли; раньше — за год |
