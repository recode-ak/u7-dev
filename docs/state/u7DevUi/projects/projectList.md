<!-- dmg-core docs gen — не править -->

# Дела

Вид: Экран (`screen`) · id: `u7DevUi/projects/projectList`

«Текущие», проекты компании и открытые дела в них; закрытые проекты — когда их включили или открытых нет.

Код: `platform/ui/src/projects/shared/project-list.screen.ts`, `frontend/projects/logic/src/shared/project-list.scode.ts`, `frontend/projects/chat/src/shared/project-list.view.ts`

## Связи

- → Читает UC: [Права на проекты](../../u7-dev/company/getProjectRights.md), [Полис](../../u7-dev/polis/getPolis.md) (внешний модуль), [«Текущие» полиса](../../u7-dev/projects/getCurrent.md) (внешний модуль), [Вложенные цели, что ждут людей](../../u7-dev/projects/listAwaitingGoals.md) (внешний модуль), [Вложенные цели](../../u7-dev/projects/listNestedGoals.md) (внешний модуль), [Проекты компании](../../u7-dev/projects/listProjects.md) (внешний модуль), [Задачи полиса](../../u7-dev/projects/listTasks.md) (внешний модуль)
- ← Включает: [Ведение проектов](runProjects.md), [Дела компании](seeProjects.md)
- ← Ведёт на экран: [Все дела](closedDeeds.md#all), [Все дела](currentDeeds.md#all), [Заказчик](editProject.md#customer), [Срок](editProject.md#due), [Срок](editProject.md#dueAgain), [Срок](editProject.md#firstDue), [Имя](editProject.md#name), [Результат](editProject.md#result), [Принять](goalCard.md#accept), [Принять](goalCard.md#acceptOrdered), [Все дела](goalCard.md#all), [Вернуть](goalCard.md#giveBack), [Все дела](goalList.md#all), [Начать](newProject.md#start), [Все дела](projectCard.md#list), [К началу списка](projectList.md#first), [Ещё дела](projectList.md#more), [Все дела](projectMore.md#all), [По сроку](projectOptions.md#due), [Скрыть закрытые](projectOptions.md#hideClosed), [По приоритету](projectOptions.md#priority), [Показать закрытые](projectOptions.md#showClosed), [Как заводили](projectOptions.md#since), [Все дела](taskCard.md#all), [Все дела](waitingDeeds.md#all), [Дела](../reception/aboutCompany.md#projects), [Дела](../reception/haveTask.md#projects), [Дела](../reception/lobby.md#projects), [Дела](../reception/welcome.md#projects), [Дела](../reception/workWithUs.md#projects)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 7 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="first"></a>К началу списка `u7DevUi/projects/projectList/first` | Первая страница дел. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="more"></a>Ещё дела `u7DevUi/projects/projectList/more` | Следующая страница дел. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="open"></a>Открыть дело `u7DevUi/projects/projectList/open` | Карточка проекта, цели или задачи из строки дерева; «Текущие» — своим экраном. | input: { id: string (uuid) } | → Ведёт на экран: [Текущие](currentDeeds.md), [Цель](goalCard.md), [Проект](projectCard.md), [Задача](taskCard.md) |
| <a id="options"></a>Опции `u7DevUi/projects/projectList/options` | Порядок проектов и показ закрытых. |  | → Ведёт на экран: [Опции](projectOptions.md) |
| <a id="start"></a>Завести проект `u7DevUi/projects/projectList/start` | Новый проект компании; кнопку видит координатор. |  | → Ведёт на экран: [Новый проект](newProject.md) |
| <a id="waiting"></a>Кого ждут дела `u7DevUi/projects/projectList/waiting` | Все дела, которых ждут, по группам; число в подписи ставит показ. |  | → Ведёт на экран: [Кого ждут дела](waitingDeeds.md) |
| <a id="wantOrder"></a>Хочу заказать `u7DevUi/projects/projectList/wantOrder` | С чем приходят и с кем говорить; сотрудник кнопку не видит. |  | → Ведёт на экран: [Хочу заказать](../reception/haveTask.md) |

## Свойства

- `examples`: several, folded, nextPage, withClosed, noProjects, onlyCurrent, insideSilent, projectsSilent, silent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "since" \| "due" | нет | Порядок проектов; нет — по приоритету |
| `closed` | boolean | нет | Показывать ли и закрытые проекты; нет — только открытые |
| `page` | integer | нет | Страница дел, с единицы; нет — первая |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `canStart` | boolean | да | Может ли человек заводить проекты |
| `isMember` | boolean | да | Сотрудник ли это; не узнать — нет |
| `readable` | boolean | да | Ответил ли open-polis; нет — проекты сейчас не прочитать |
| `company` | string | нет | Чьи дела; нет — имени компании не прочитать |
| `deeds` | object[] (поля — в Def, отпечаток de56) | нет | Открытое сверху вниз, цели раньше задач; пусто — его нет; нет поля — не прочитать |
| `page` | number | нет | Какая это страница, с единицы; нет — она одна |
| `more` | true | нет | Есть и следующая страница |
| `waiting` | number | нет | Сколько дел ждут приёмки или исполнителя; нет — ни одного или не сосчитать |
| `unread` | "waiting" \| "current" \| "goals" \| "tasks"[] | нет | Чего сейчас не прочитать: сколько ждут, «Текущих», целей или задач внутри; нет — прочитано всё |
