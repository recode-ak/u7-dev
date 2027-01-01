<!-- dmg-core docs gen — не править -->

# Итоги недель

Вид: Экран (`screen`) · id: `u7DevUi/projects/weekReports`

Итог одной недели — о проекте рассказом, о компании по проектам; соседние недели листают.

Код: `platform/ui/src/projects/see-projects/week-reports.screen.ts`, `frontend/projects/logic/src/see-projects/week-reports.scode.ts`, `frontend/projects/chat/src/see-projects/week-reports.view.ts`

## Связи

- → Читает UC: [Проект](../../u7-dev/projects/getProject.md) (внешний модуль), [Недели дела](../../u7-dev/reports/listWeeks.md) (внешний модуль)
- ← Включает: [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [По неделям](daySummaries.md#weeks), [« Раньше](weekReports.md#earlier), [Позже »](weekReports.md#later)
- ← Ведёт на экран: [Итог недели](weekReport.md)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 4 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="days"></a>По дням `u7DevUi/projects/weekReports/days` | Итоги дней, с последнего дня этой недели. |  | → Ведёт на экран: [Итоги дней](daySummaries.md) |
| <a id="earlier"></a>« Раньше `u7DevUi/projects/weekReports/earlier` | Предыдущая неделя. |  | → Ведёт на экран: [Итоги недель](weekReports.md) |
| <a id="later"></a>Позже » `u7DevUi/projects/weekReports/later` | Следующая неделя. |  | → Ведёт на экран: [Итоги недель](weekReports.md) |
| <a id="times"></a>Когда собирают `u7DevUi/projects/weekReports/times` | Расписание итогов; только у итогов компании. |  | → Ведёт на экран: [Когда собирают итоги](summaryTimes.md) |

## Свойства

- `examples`: company, project, countOnly, waiting, gathering, quiet, noData, untold, recordsOnly, empty, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectId` | string (uuid) | нет | Чей итог; нет — всей компании |
| `day` | string (date) | нет | Любой день недели; нет — последняя с итогом |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `name` | string | нет | Имя проекта; нет — о компании или сейчас не прочитать |
| `week` | object (поля — в Def, отпечаток 9f3d) | нет | Неделя; нет — показать нечего |
| `empty` | boolean | да | Недель ещё нет; нет ни их, ни этого — polis не ответил |
| `earlier` | string (date) | нет | День предыдущей недели |
| `later` | string (date) | нет | День следующей недели |
