<!-- dmg-core docs gen — не править -->

# Всё дерево

Вид: Экран (`screen`) · id: `u7DevUi/projects/wholeTree`

Открытые цели и задачи проекта на любой глубине, по плану и с номерами.

Код: `platform/ui/src/projects/see-projects/whole-tree.screen.ts`, `frontend/projects/logic/src/see-projects/whole-tree.scode.ts`, `frontend/projects/chat/src/see-projects/whole-tree.view.ts`

## Связи

- → Читает UC: [Проект](../../u7-dev/projects/getProject.md) (внешний модуль), [Вложенные цели](../../u7-dev/projects/listNestedGoals.md) (внешний модуль), [Задачи полиса](../../u7-dev/projects/listTasks.md) (внешний модуль)
- ← Включает: [Дела компании](seeProjects.md)
- ← Ведёт на экран: [Всё дерево](projectCard.md#wholeTree), [К началу списка](wholeTree.md#first), [Ещё дела](wholeTree.md#more)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 6 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="all"></a>Все дела `u7DevUi/projects/wholeTree/all` | К списку того, чем занята компания. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="first"></a>К началу списка `u7DevUi/projects/wholeTree/first` | Первая страница дерева. |  | → Ведёт на экран: [Всё дерево](wholeTree.md) |
| <a id="more"></a>Ещё дела `u7DevUi/projects/wholeTree/more` | Следующая страница дерева. |  | → Ведёт на экран: [Всё дерево](wholeTree.md) |
| <a id="open"></a>Открыть дело `u7DevUi/projects/wholeTree/open` | Карточка цели или задачи из строки списка. | input: { id: string (uuid) } | → Ведёт на экран: [Цель](goalCard.md), [Задача](taskCard.md) |
| <a id="toGoal"></a>К цели `u7DevUi/projects/wholeTree/toGoal` | Карточка этой же цели: у цели из «Текущих» она та же, что у проекта. |  | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="toProject"></a>К проекту `u7DevUi/projects/wholeTree/toProject` | Карточка этого же проекта. |  | → Ведёт на экран: [Проект](projectCard.md) |

## Свойства

- `examples`: threeSteps, nextPage, outside, none, completed, outsideStopped, projectSilent, projectSilentEmpty, goalsSilent, tasksSilent, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "since" \| "due" | нет | Порядок проектов; нет — по приоритету |
| `closed` | boolean | нет | Показывать ли и закрытые проекты; нет — только открытые |
| `projectId` | string (uuid) | да | Идентификатор проекта |
| `page` | integer | нет | Страница «Всего дерева», с единицы; нет — первая |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `name` | string | нет | Имя проекта; нет — проекта не прочитать |
| `current` | true | нет | Это цель из «Текущих»; нет — проект |
| `closed` | "completed" \| "stopped" | нет | Проект выполнен или остановлен; нет — идёт |
| `deeds` | object[] (поля — в Def, отпечаток 3ce8) | да | Страница дел сверху вниз: задачи — перед целями той же ступени; закрытая цель — только когда внутри неё есть открытое |
| `inside` | object[] (поля — в Def, отпечаток 14f7) | нет | Внутри каких целей стоит первое дело не первой страницы, сверху вниз; нет — прямо в проекте или страница первая |
| `page` | number | нет | Какая это страница, с единицы; нет — она одна |
| `more` | true | нет | Есть и следующая страница |
| `unread` | "goals" \| "tasks"[] | нет | Что внутри сейчас не прочитать; нет — прочитано всё |
