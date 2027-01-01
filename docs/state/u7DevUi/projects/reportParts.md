<!-- dmg-core docs gen — не править -->

# Итоги внутри

Вид: Экран (`screen`) · id: `u7DevUi/projects/reportParts`

Проекты или цели из открытого итога; за каждой строкой — её итог за тот же день или ту же неделю.

Код: `platform/ui/src/projects/see-projects/report-parts.screen.ts`, `frontend/projects/logic/src/see-projects/report-parts.scode.ts`, `frontend/projects/chat/src/see-projects/report-parts.view.ts`

## Связи

- → Читает UC: [Полис](../../u7-dev/polis/getPolis.md) (внешний модуль), [Проект](../../u7-dev/projects/getProject.md) (внешний модуль), [Итоги дней](../../u7-dev/reports/listDaySummaries.md) (внешний модуль), [Недели дела](../../u7-dev/reports/listWeeks.md) (внешний модуль)
- ← Включает: [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [Выбрать цель](daySummaries.md#goals), [Выбрать проект](daySummaries.md#projects), [Выбрать цель](weekReports.md#goals), [Выбрать проект](weekReports.md#projects)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 1 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="open"></a>Открыть итог `u7DevUi/projects/reportParts/open` | Итог проекта или цели из строки за тот же день или ту же неделю. | input: { id: string (uuid) } | → Ведёт на экран: [Итоги дней](daySummaries.md), [Итоги недель](weekReports.md) |

## Свойства

- `examples`: projects, goals, week, none, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectId` | string (uuid) | нет | Чей итог открыт; нет ни его, ни полиса — всей компании |
| `polisId` | string (uuid) | нет | Чей итог, когда у проекта своя компания |
| `day` | string (date) | да | День итога, а у недели — любой её день |
| `summaryId` | string (uuid) | да | Идентификатор итога |
| `week` | true | нет | Итог — недели; нет — дня |
| `kind` | "projects" \| "goals" | нет | Что выбирают, когда внутри и проекты, и цели |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `name` | string | нет | Чей итог; нет — его сейчас не прочитать |
| `week` | true | нет | Итог — недели; нет — дня |
| `day` | string | да | За какой день или какую неделю, словами |
| `to` | integer | нет | Когда этот день кончился: итогов за день бывает два |
| `from` | string (date) | нет | Первый день недели; нет — итог дня или его нет |
| `kind` | "projects" \| "goals" | нет | Что в строках; нет — строк нет |
| `parts` | object[] (поля — в Def, отпечаток db96) | нет | Строки в порядке итога; пусто — внутри показать нечего; нет — сейчас не прочитать |
| `more` | number | нет | Сколько не поместилось в итог; нет — видны все |
