<!-- dmg-core docs gen — не править -->

# Итоги дней

Вид: Экран (`screen`) · id: `u7DevUi/projects/daySummaries`

Итог одного дня — что сделано, кто, что мешает, срок и сколько принято; соседние дни листают.

Код: `platform/ui/src/projects/see-projects/day-summaries.screen.ts`, `frontend/projects/logic/src/see-projects/day-summaries.scode.ts`, `frontend/projects/chat/src/see-projects/day-summaries.view.ts`

## Связи

- → Читает UC: [Полис](../../u7-dev/polis/getPolis.md) (внешний модуль), [Проект](../../u7-dev/projects/getProject.md) (внешний модуль), [Час итога дня](../../u7-dev/reports/getSummaryTime.md) (внешний модуль), [Итоги дней](../../u7-dev/reports/listDaySummaries.md) (внешний модуль)
- ← Включает: [Дела компании](seeProjects.md)
- ← Ведёт на экран: [Итог компании](daySummaries.md#company), [Итог подразделения](daySummaries.md#department), [« Раньше](daySummaries.md#earlier), [Позже »](daySummaries.md#later), [Итог проекта](daySummaries.md#project), [На уровень выше](daySummaries.md#upper), [Итоги дней](projectCard.md#days), [Открыть итог](reportParts.md#open), [По дням](weekReports.md#days)
- ← Ведёт на экран: [Итог дня](daySummary.md), [Итог недели](weekReport.md)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 11 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="company"></a>Итог компании `u7DevUi/projects/daySummaries/company` | Итог компании за тот же день. |  | → Ведёт на экран: [Итоги дней](daySummaries.md) |
| <a id="current"></a>Текущие `u7DevUi/projects/daySummaries/current` | Открытые дела вне проектов; только у итога компании, где о них сказано. |  | → Ведёт на экран: [Текущие](currentDeeds.md) |
| <a id="department"></a>Итог подразделения `u7DevUi/projects/daySummaries/department` | Итог подразделения, где стоит цель, за тот же день. |  | → Ведёт на экран: [Итоги дней](daySummaries.md) |
| <a id="earlier"></a>« Раньше `u7DevUi/projects/daySummaries/earlier` | Предыдущий день, за который есть итог. |  | → Ведёт на экран: [Итоги дней](daySummaries.md) |
| <a id="goals"></a>Выбрать цель `u7DevUi/projects/daySummaries/goals` | Цели этого итога: у каждой свой за тот же день. |  | → Ведёт на экран: [Итоги внутри](reportParts.md) |
| <a id="later"></a>Позже » `u7DevUi/projects/daySummaries/later` | Следующий день, за который есть итог. |  | → Ведёт на экран: [Итоги дней](daySummaries.md) |
| <a id="project"></a>Итог проекта `u7DevUi/projects/daySummaries/project` | Итог проекта, где стоит цель, за тот же день. |  | → Ведёт на экран: [Итоги дней](daySummaries.md) |
| <a id="projects"></a>Выбрать проект `u7DevUi/projects/daySummaries/projects` | Проекты этого итога: у каждого свой за тот же день. |  | → Ведёт на экран: [Итоги внутри](reportParts.md) |
| <a id="times"></a>Когда собирают `u7DevUi/projects/daySummaries/times` | Расписание итогов; только у итогов компании. |  | → Ведёт на экран: [Когда собирают итоги](summaryTimes.md) |
| <a id="upper"></a>На уровень выше `u7DevUi/projects/daySummaries/upper` | Итог того, внутри чего стоит это место, за тот же день; проект это или подразделение, неизвестно. |  | → Ведёт на экран: [Итоги дней](daySummaries.md) |
| <a id="weeks"></a>По неделям `u7DevUi/projects/daySummaries/weeks` | Итоги недель: та, в которой этот день, или последняя. |  | → Ведёт на экран: [Итоги недель](weekReports.md) |

## Свойства

- `examples`: project, company, listed, twice, oldest, newest, first, quiet, unknownTime, silent, goalTasks, agentLeft, agentTopics, accepted, acceptedEarlier, goalTopics, yours, submitted, nested, ownCompany, currentLeft, unknownStep, companyDeeds, insideProject, insideGoal, insideDepartment, insideUpper, innerProjects, missing, noData

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectId` | string (uuid) | нет | Чей итог; нет ни его, ни полиса — всей компании |
| `polisId` | string (uuid) | нет | Чей итог, когда у проекта своя компания; назван и проект — берём его |
| `day` | string (date) | нет | Нет — последний собранный |
| `summaryId` | string (uuid) | нет | Идентификатор итога |
| `near` | integer | нет | Конец итога, с которого перешли: открыть ближайший к нему и только за этот день; нет — можно и соседний |
| `seek` | "earlier" \| "later" | нет | Открыть не этот день, а ближайший итог раньше или позже |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `name` | string | нет | Имя проекта или компании; нет — сейчас не прочитать |
| `summary` | object \| object \| object (поля — в Def, отпечаток ea34) | нет | Итог; нет — показать нечего |
| `iso` | string (date) | нет | День показанного итога: отсюда идут к его неделе |
| `to` | integer | нет | Когда этот день кончился: итогов за день бывает два |
| `missing` | string | нет | День, словами: перешли за его итогом, а его здесь нет; другой не открыт |
| `inside` | object (поля — в Def, отпечаток 116f) | нет | Чьи итоги внутри; нет — показать нечего |
| `above` | object (поля — в Def, отпечаток 211e) | нет | Чей итог ступенью выше; нет — выше некуда или неизвестно |
| `empty` | object (поля — в Def, отпечаток ed1d) | нет | Итогов нет; нет ни их, ни этого — polis не ответил |
| `earlier` | object (поля — в Def, отпечаток 6cff) | нет | Собранный день раньше или откуда его искать |
| `later` | object (поля — в Def, отпечаток 6cff) | нет | То же позже; нет — это последний |
| `end` | "earlier" \| "later" | нет | Искали соседа в эту сторону и не нашли; раньше — за год |
