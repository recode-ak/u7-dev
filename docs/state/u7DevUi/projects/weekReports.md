<!-- dmg-core docs gen — не править -->

# Итоги недель

Вид: Экран (`screen`) · id: `u7DevUi/projects/weekReports`

Итог одной недели — о компании, проекте или цели: что сделано, что стоит и что мешает; соседние недели листают.

Код: `platform/ui/src/projects/see-projects/week-reports.screen.ts`, `frontend/projects/logic/src/see-projects/week-reports.scode.ts`, `frontend/projects/chat/src/see-projects/week-reports.view.ts`

## Связи

- → Читает UC: [Полис](../../u7-dev/polis/getPolis.md) (внешний модуль), [Проект](../../u7-dev/projects/getProject.md) (внешний модуль), [Недели дела](../../u7-dev/reports/listWeeks.md) (внешний модуль)
- ← Включает: [Дела компании](seeProjects.md)
- ← Ведёт на экран: [По неделям](daySummaries.md#weeks), [Открыть итог](reportParts.md#open), [Итог компании](weekReports.md#company), [Итог подразделения](weekReports.md#department), [« Раньше](weekReports.md#earlier), [Позже »](weekReports.md#later), [Итог проекта](weekReports.md#project), [На уровень выше](weekReports.md#upper)
- ← Ведёт на экран: [Итог недели](weekReport.md)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 11 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="company"></a>Итог компании `u7DevUi/projects/weekReports/company` | Итог компании за ту же неделю. |  | → Ведёт на экран: [Итоги недель](weekReports.md) |
| <a id="current"></a>Текущие `u7DevUi/projects/weekReports/current` | Открытые дела вне проектов; только у итога компании, где о них сказано. |  | → Ведёт на экран: [Текущие](currentDeeds.md) |
| <a id="days"></a>По дням `u7DevUi/projects/weekReports/days` | Итоги дней, с последнего дня этой недели. |  | → Ведёт на экран: [Итоги дней](daySummaries.md) |
| <a id="department"></a>Итог подразделения `u7DevUi/projects/weekReports/department` | Итог подразделения, где стоит цель, за ту же неделю. |  | → Ведёт на экран: [Итоги недель](weekReports.md) |
| <a id="earlier"></a>« Раньше `u7DevUi/projects/weekReports/earlier` | Предыдущая неделя. |  | → Ведёт на экран: [Итоги недель](weekReports.md) |
| <a id="goals"></a>Выбрать цель `u7DevUi/projects/weekReports/goals` | Цели этого итога: у каждой свой за ту же неделю. |  | → Ведёт на экран: [Итоги внутри](reportParts.md) |
| <a id="later"></a>Позже » `u7DevUi/projects/weekReports/later` | Следующая неделя. |  | → Ведёт на экран: [Итоги недель](weekReports.md) |
| <a id="project"></a>Итог проекта `u7DevUi/projects/weekReports/project` | Итог проекта, где стоит цель, за ту же неделю. |  | → Ведёт на экран: [Итоги недель](weekReports.md) |
| <a id="projects"></a>Выбрать проект `u7DevUi/projects/weekReports/projects` | Проекты этого итога: у каждого свой за ту же неделю. |  | → Ведёт на экран: [Итоги внутри](reportParts.md) |
| <a id="times"></a>Когда собирают `u7DevUi/projects/weekReports/times` | Расписание итогов; только у итогов компании. |  | → Ведёт на экран: [Когда собирают итоги](summaryTimes.md) |
| <a id="upper"></a>На уровень выше `u7DevUi/projects/weekReports/upper` | Итог того, внутри чего стоит это место, за ту же неделю; проект это или подразделение, неизвестно. |  | → Ведёт на экран: [Итоги недель](weekReports.md) |

## Свойства

- `examples`: company, project, companyDeeds, projectDeeds, goalDeeds, quietDeeds, rowless, insideDepartment, insideUpper, innerProjects, missing, countOnly, waiting, gathering, quiet, noData, untold, recordsOnly, empty, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectId` | string (uuid) | нет | Чей итог; нет ни его, ни полиса — всей компании |
| `polisId` | string (uuid) | нет | Чей итог, когда у проекта своя компания; назван и проект — берём его |
| `day` | string (date) | нет | Любой день недели; нет — последняя с итогом |
| `from` | string (date) | нет | Первый день недели, с которой перешли: открыть только её; нет — можно и соседнюю |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `name` | string | нет | Имя проекта или компании; нет — прежняя неделя компании или сейчас не прочитать |
| `week` | object (поля — в Def, отпечаток 8cd6) | нет | Неделя; нет — показать нечего |
| `empty` | boolean | да | Недель ещё нет; нет ни их, ни этого — polis не ответил |
| `missing` | string | нет | Дни недели, словами: перешли за её итогом, а его здесь нет; другая не открыта |
| `inside` | object (поля — в Def, отпечаток 116f) | нет | Чьи итоги внутри; нет — показать нечего |
| `above` | object (поля — в Def, отпечаток 211e) | нет | Чей итог ступенью выше; нет — выше некуда или неизвестно |
| `earlier` | string (date) | нет | День предыдущей недели |
| `later` | string (date) | нет | День следующей недели |
