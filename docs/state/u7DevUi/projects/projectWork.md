<!-- dmg-core docs gen — не править -->

# Что сделано

Вид: Экран (`screen`) · id: `u7DevUi/projects/projectWork`

Сделанное по темам, помехи и время людей и агентов.

Код: `platform/ui/src/projects/see-projects/project-work.screen.ts`, `frontend/projects/logic/src/see-projects/project-work.scode.ts`, `frontend/projects/chat/src/see-projects/project-work.view.ts`

## Связи

- → Читает UC: [Что сделано по проекту](../../u7-dev/labor/getProjectWork.md) (внешний модуль), [Проект](../../u7-dev/projects/getProject.md) (внешний модуль)
- ← Включает: [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [Что сделано](projectCard.md#work), [За неделю](projectWork.md#week), [За вчера](projectWork.md#yesterday)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 2 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="week"></a>За неделю `u7DevUi/projects/projectWork/week` | То же за неделю. |  | → Ведёт на экран: [Что сделано](projectWork.md) |
| <a id="yesterday"></a>За вчера `u7DevUi/projects/projectWork/yesterday` | То же за вчерашний день. |  | → Ведёт на экран: [Что сделано](projectWork.md) |

## Свойства

- `examples`: busyWeek, manyTopics, quietWeek, notStarted, pastMidnight, freshToday, agentsOnly, workSilent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectId` | string (uuid) | да | Идентификатор проекта |
| `period` | "week" \| "yesterday" | да | За неделю — сегодня и шесть дней до него; за вчера |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `period` | "week" \| "yesterday" | да | За неделю — сегодня и шесть дней до него; за вчера |
| `name` | string | нет | Имя проекта; нет — сейчас не прочитать |
| `work` | object (поля — в Def, отпечаток 9f8b) | нет | Работа за промежуток; нет — сейчас не прочитать |
