<!-- dmg-core docs gen — не править -->

# Итоги внутри

Вид: Экран (`screen`) · id: `u7DevUi/projects/reportParts`

Проекты или цели из открытого итога; за каждой строкой — её итог за тот же день.

Код: `platform/ui/src/projects/see-projects/report-parts.screen.ts`, `frontend/projects/logic/src/see-projects/report-parts.scode.ts`, `frontend/projects/chat/src/see-projects/report-parts.view.ts`

## Связи

- → Читает UC: [Итоги дней](../../u7-dev/reports/listDaySummaries.md) (внешний модуль)
- ← Включает: [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [Выбрать цель](daySummaries.md#goals), [Выбрать проект](daySummaries.md#projects)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 1 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="open"></a>Открыть итог `u7DevUi/projects/reportParts/open` | Итог проекта или цели из строки за тот же день. | input: { id: string (uuid) } | → Ведёт на экран: [Итоги дней](daySummaries.md) |

## Свойства

- `examples`: projects, goals, none, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectId` | string (uuid) | нет | Чей итог открыт; нет ни его, ни полиса — всей компании |
| `polisId` | string (uuid) | нет | Чей итог, когда у проекта своя компания |
| `day` | string (date) | да | День |
| `summaryId` | string (uuid) | да | Идентификатор итога |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `name` | string | нет | Чей итог; нет — его сейчас не прочитать |
| `day` | string | да | За какой день, словами |
| `to` | integer | нет | Когда этот день кончился: итогов за день бывает два |
| `kind` | "projects" \| "goals" | нет | Что в строках; нет — строк нет |
| `parts` | object[] (поля — в Def, отпечаток db96) | нет | Строки в порядке итога; пусто — внутри ничего не двигалось; нет — сейчас не прочитать |
| `more` | number | нет | Сколько не поместилось в итог; нет — видны все |
