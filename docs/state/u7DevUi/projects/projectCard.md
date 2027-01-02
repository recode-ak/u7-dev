<!-- dmg-core docs gen — не править -->

# Проект

Вид: Экран (`screen`) · id: `u7DevUi/projects/projectCard`

Результат, заказчик, кто ведёт, срок, открытые цели и задачи со словом, чей ход.

Код: `platform/ui/src/projects/shared/project-card.screen.ts`, `frontend/projects/logic/src/shared/project-card.scode.ts`, `frontend/projects/chat/src/shared/project-card.view.ts`

## Связи

- → Читает UC: [Права на проекты](../../u7-dev/company/getProjectRights.md), [Проект](../../u7-dev/projects/getProject.md) (внешний модуль), [Вложенные цели](../../u7-dev/projects/listNestedGoals.md) (внешний модуль), [Проекты компании](../../u7-dev/projects/listProjects.md) (внешний модуль), [Задачи полиса](../../u7-dev/projects/listTasks.md) (внешний модуль)
- ← Включает: [Проект из задачи](openProject.md), [Ведение проектов](runProjects.md), [Дела компании](seeProjects.md)
- ← Ведёт на экран: [К проекту](index.md#acceptGoalTask/project), [Открыть дело](currentDeeds.md#open), [Заказчик](editProject.md#customer), [Срок](editProject.md#due), [Срок](editProject.md#dueAgain), [Срок](editProject.md#firstDue), [Имя](editProject.md#name), [Результат](editProject.md#result), [К проекту](editProject.md#toProject), [К цели](goalCard.md#toGoal), [К проекту](goalCard.md#toProject), [К цели](goalList.md#toGoal), [К проекту](goalList.md#toProject), [Начать](newProject.md#start), [К началу списка](projectCard.md#first), [Ещё целей](projectCard.md#more), [Открыть проект](projectList.md#open), [К проекту](projectMore.md#toProject), [К проекту](index.md#reworkGoalTask/project), [К цели](taskCard.md#toGoal), [К проекту](taskCard.md#toProject), [К цели](wholeTree.md#toGoal), [К проекту](wholeTree.md#toProject)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 10 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="about"></a>Ещё о проекте `u7DevUi/projects/projectCard/about` | Работы, история, все цели и правка. |  | → Ведёт на экран: [Ещё о проекте](projectMore.md) |
| <a id="current"></a>К «Текущим» `u7DevUi/projects/projectCard/current` | Дела вне проектов: эта цель среди них. |  | → Ведёт на экран: [Текущие](currentDeeds.md) |
| <a id="days"></a>Итоги дней `u7DevUi/projects/projectCard/days` | Что сделали за последний день; прежние листают. |  | → Ведёт на экран: [Итоги дней](daySummaries.md) |
| <a id="first"></a>К началу списка `u7DevUi/projects/projectCard/first` | Первая страница целей. |  | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="list"></a>Все дела `u7DevUi/projects/projectCard/list` | К списку того, чем занята компания; там же заводят новый. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="more"></a>Ещё целей `u7DevUi/projects/projectCard/more` | Следующая страница целей. |  | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="open"></a>Открыть дело `u7DevUi/projects/projectCard/open` | Карточка задачи или цели из строки списка. | input: { id: string (uuid) } | → Ведёт на экран: [Цель](goalCard.md), [Задача](taskCard.md) |
| <a id="start"></a>Завести проект `u7DevUi/projects/projectCard/start` | Первый проект компании; кнопку видит координатор. |  | → Ведёт на экран: [Новый проект](newProject.md) |
| <a id="wantOrder"></a>Хочу заказать `u7DevUi/projects/projectCard/wantOrder` | С чем приходят и с кем говорить; сотрудник кнопку не видит; только пока проекта на странице нет. |  | → Ведёт на экран: [Хочу заказать](../reception/haveTask.md) |
| <a id="wholeTree"></a>Всё дерево `u7DevUi/projects/projectCard/wholeTree` | Все открытые цели и задачи с номерами; кнопка видна, когда на карточку они не поместились. |  | → Ведёт на экран: [Всё дерево](wholeTree.md) |

## Свойства

- `examples`: going, firstPage, nextPage, moved, fresh, outside, outsideDone, outsideStopped, allDone, completed, stopped, dueDropped, goalsSilent, tasksSilent, projectSilent, noProjects, noneForMember, firstToStart

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "since" \| "due" | нет | Порядок проектов; нет — по приоритету |
| `closed` | boolean | нет | Показывать ли и закрытые проекты; нет — только открытые |
| `projectId` | string (uuid) | нет | Идентификатор проекта |
| `page` | integer | нет | Страница целей проекта, с единицы; нет — первая |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `canStart` | boolean | да | Может ли человек заводить проекты |
| `isMember` | boolean | да | Сотрудник ли это; не узнать — нет |
| `empty` | boolean | да | Проектов ещё не заводили |
| `projectId` | string (uuid) | нет | Какой проект открыт; нет — никакой |
| `project` | object (поля — в Def, отпечаток 545f) | нет | Проект; нет — сейчас не прочитать |
| `current` | true | нет | Это цель из «Текущих»; нет — проект |
| `deeds` | object[] (поля — в Def, отпечаток 1277) | нет | Открытые задачи прямо в проекте, за ними страница открытых целей; нет — их нет |
| `moreTasks` | number | нет | Сколько ещё открытых задач прямо в проекте; нет — показаны все |
| `page` | number | нет | Какая это страница целей, с единицы; нет — она одна |
| `more` | true | нет | Есть и следующая страница целей |
| `finished` | object (поля — в Def, отпечаток 482a) | нет | Сколько целей проекта и задач в нём и в этих целях закрыто; снятые не в счёт; нуля нет |
| `beyond` | true | нет | Открыто больше, чем помещается на одну карточку, или есть открытое глубже целей проекта; нет — видно всё или не прочитать |
| `unread` | "goals" \| "tasks"[] | нет | Что внутри сейчас не прочитать; нет — прочитано всё |
