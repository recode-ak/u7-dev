<!-- dmg-core docs gen — не править -->

# Закрытые

Вид: Экран (`screen`) · id: `u7DevUi/projects/closedDeeds`

Закрытые цели и задачи внутри проекта или цели на любой глубине, последние — первыми.

Код: `platform/ui/src/projects/see-projects/closed-deeds.screen.ts`, `frontend/projects/logic/src/see-projects/closed-deeds.scode.ts`, `frontend/projects/chat/src/see-projects/closed-deeds.view.ts`

## Связи

- → Читает UC: [Вложенные цели](../../u7-dev/projects/listNestedGoals.md) (внешний модуль), [Задачи полиса](../../u7-dev/projects/listTasks.md) (внешний модуль)
- ← Включает: [Дела компании](seeProjects.md)
- ← Ведёт на экран: [К началу списка](closedDeeds.md#first), [Ещё дела](closedDeeds.md#more), [Закрытые](goalCard.md#closed), [Закрытые](projectCard.md#closed)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 6 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="all"></a>Все дела `u7DevUi/projects/closedDeeds/all` | К списку того, чем занята компания. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="first"></a>К началу списка `u7DevUi/projects/closedDeeds/first` | Первая страница закрытых. |  | → Ведёт на экран: [Закрытые](closedDeeds.md) |
| <a id="more"></a>Ещё дела `u7DevUi/projects/closedDeeds/more` | Следующая страница закрытых. |  | → Ведёт на экран: [Закрытые](closedDeeds.md) |
| <a id="open"></a>Открыть дело `u7DevUi/projects/closedDeeds/open` | Карточка закрытой цели или задачи из строки списка. | input: { id: string (uuid) } | → Ведёт на экран: [Цель](goalCard.md), [Задача](taskCard.md) |
| <a id="toGoal"></a>К цели `u7DevUi/projects/closedDeeds/toGoal` | Карточка цели, внутри которой смотрят; цель из «Текущих» открывает карточка проекта. |  | → Ведёт на экран: [Цель](goalCard.md), [Проект](projectCard.md) |
| <a id="toProject"></a>К проекту `u7DevUi/projects/closedDeeds/toProject` | Карточка проекта, внутри которого смотрят. |  | → Ведёт на экран: [Проект](projectCard.md) |

## Свойства

- `examples`: several, inGoal, nextPage, none, tasksSilent, restSilent, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectsOrder` | "priority" \| "since" \| "due" | нет | Порядок проектов в «Делах»; нет — по приоритету |
| `projectsClosed` | boolean | нет | Видны ли в «Делах» закрытые проекты; нет — только открытые |
| `goalId` | string (uuid) | нет | Внутри чего стоит цель; нет — смотрят проект или цель из «Текущих» |
| `projectId` | string (uuid) | да | Идентификатор проекта или цели, внутри которой смотрят |
| `current` | true | нет | Это цель из «Текущих»; нет — не она |
| `page` | integer | нет | Страница закрытых, с единицы; нет — первая |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `place` | object (поля — в Def, отпечаток be85) | да | Внутри чего смотрят |
| `deeds` | object[] (поля — в Def, отпечаток de56) | да | Закрытое, последнее первым; ступень у всех одна |
| `page` | number | нет | Какая это страница, с единицы; нет — она одна |
| `more` | true | нет | Есть и следующая страница |
| `unread` | "goals" \| "tasks"[] | нет | Что внутри сейчас не прочитать; нет — прочитано всё |
