<!-- dmg-core docs gen — не править -->

# Задача

Вид: Экран (`screen`) · id: `u7DevUi/projects/taskCard`

Где стоит задача, кто её делает, кто и когда поставил.

Код: `platform/ui/src/projects/see-projects/task-card.screen.ts`, `frontend/projects/logic/src/see-projects/task-card.scode.ts`, `frontend/projects/chat/src/see-projects/task-card.view.ts`

## Связи

- → Читает UC: [Список полисов](../../u7-dev/polis/listPolises.md) (внешний модуль), [Проект](../../u7-dev/projects/getProject.md) (внешний модуль), [Задача](../../u7-dev/projects/getTask.md) (внешний модуль)
- ← Включает: [Дела компании](seeProjects.md)
- ← Ведёт на экран: [Открыть дело](closedDeeds.md#open), [Открыть дело](currentDeeds.md#open), [Открыть дело](goalCard.md#open), [Открыть дело](projectCard.md#open), [Открыть дело](projectList.md#open), [Открыть дело](waitingDeeds.md#open)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 5 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="act"></a>Действия `u7DevUi/projects/taskCard/act` | Взять, сделать, отказаться или отменить — что можно тебе. |  | → Ведёт на экран: [Поручение](../polisTasks/task.md) |
| <a id="all"></a>Все дела `u7DevUi/projects/taskCard/all` | К списку того, чем занята компания. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="current"></a>К «Текущим» `u7DevUi/projects/taskCard/current` | Дела вне проектов: эта задача среди них. |  | → Ведёт на экран: [Текущие](currentDeeds.md) |
| <a id="toGoal"></a>К цели `u7DevUi/projects/taskCard/toGoal` | Карточка цели, в которой стоит задача. |  | → Ведёт на экран: [Цель](goalCard.md), [Проект](projectCard.md) |
| <a id="toProject"></a>К проекту `u7DevUi/projects/taskCard/toProject` | Карточка проекта, в котором стоит задача. |  | → Ведёт на экран: [Проект](projectCard.md) |

## Свойства

- `examples`: offered, mine, given, seen, deep, inProject, inCurrent, deepInCurrent, apart, closed, unread, gone, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectsOrder` | "priority" \| "since" \| "due" | нет | Порядок проектов в «Делах»; нет — по приоритету |
| `projectsClosed` | boolean | нет | Видны ли в «Делах» закрытые проекты; нет — только открытые |
| `taskId` | string (uuid) | да | Идентификатор задачи |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `gone` | true | нет | Задачи больше нет; нет — она есть или не прочиталась |
| `task` | object (поля — в Def, отпечаток af34) | нет | Задача; нет — показывать нечего |
| `path` | object[] (поля — в Def, отпечаток ba26) | нет | Где стоит; нет — вне целей или не прочитать |
| `pathUnread` | true | нет | Стоит в цели, но какой она сейчас, не прочитать |
| `above` | object (поля — в Def, отпечаток 2f61) | нет | Цель или проект выше; нет — задача вне целей или не прочитать |
| `actions` | "some" \| "none" \| "unread" | да | Может ли человек что-то сделать с задачей здесь; unread — сейчас не узнать |
