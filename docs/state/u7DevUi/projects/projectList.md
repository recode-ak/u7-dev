<!-- dmg-core docs gen — не править -->

# Дела

Вид: Экран (`screen`) · id: `u7DevUi/projects/projectList`

Кого ждут дела, что есть вне проектов и проекты компании со счётом целей; закрытые — когда их включили или открытых нет.

Код: `platform/ui/src/projects/shared/project-list.screen.ts`, `frontend/projects/logic/src/shared/project-list.scode.ts`, `frontend/projects/chat/src/shared/project-list.view.ts`

## Связи

- → Читает UC: [Права на проекты](../../u7-dev/company/getProjectRights.md), [Полис](../../u7-dev/polis/getPolis.md) (внешний модуль), [«Текущие» полиса](../../u7-dev/projects/getCurrent.md) (внешний модуль), [Вложенные цели, что ждут людей](../../u7-dev/projects/listAwaitingGoals.md) (внешний модуль), [Вложенные цели](../../u7-dev/projects/listNestedGoals.md) (внешний модуль), [Проекты компании](../../u7-dev/projects/listProjects.md) (внешний модуль), [Задачи полиса](../../u7-dev/projects/listTasks.md) (внешний модуль)
- ← Включает: [Ведение проектов](runProjects.md), [Дела компании](seeProjects.md)
- ← Ведёт на экран: [Все дела](currentDeeds.md#all), [Заказчик](editProject.md#customer), [Срок](editProject.md#due), [Срок](editProject.md#dueAgain), [Срок](editProject.md#firstDue), [Имя](editProject.md#name), [Результат](editProject.md#result), [Принять](goalCard.md#accept), [Принять](goalCard.md#acceptOrdered), [Все дела](goalCard.md#all), [Вернуть](goalCard.md#giveBack), [Все дела](goalList.md#all), [Начать](newProject.md#start), [Все дела](projectCard.md#list), [К началу списка](projectList.md#first), [Ещё проектов](projectList.md#more), [Все дела](projectMore.md#all), [По сроку](projectOptions.md#due), [Скрыть закрытые](projectOptions.md#hideClosed), [По приоритету](projectOptions.md#priority), [Показать закрытые](projectOptions.md#showClosed), [Как заводили](projectOptions.md#since), [Все дела](taskCard.md#all), [Все дела](waitingDeeds.md#all), [Все дела](wholeTree.md#all), [Дела](../reception/aboutCompany.md#projects), [Дела](../reception/haveTask.md#projects), [Дела](../reception/lobby.md#projects), [Дела](../reception/welcome.md#projects), [Дела](../reception/workWithUs.md#projects)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 8 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="current"></a>Текущие `u7DevUi/projects/projectList/current` | Мелкое вне проектов; число в подписи ставит показ. |  | → Ведёт на экран: [Текущие](currentDeeds.md) |
| <a id="first"></a>К началу списка `u7DevUi/projects/projectList/first` | Первая страница проектов. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="more"></a>Ещё проектов `u7DevUi/projects/projectList/more` | Следующая страница проектов. |  | → Ведёт на экран: [Дела](projectList.md) |
| <a id="open"></a>Открыть проект `u7DevUi/projects/projectList/open` | Страница проекта из строки списка. | input: { projectId: string (uuid) } | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="options"></a>Опции `u7DevUi/projects/projectList/options` | Порядок проектов и показ закрытых. |  | → Ведёт на экран: [Опции](projectOptions.md) |
| <a id="start"></a>Завести проект `u7DevUi/projects/projectList/start` | Новый проект компании; кнопку видит координатор. |  | → Ведёт на экран: [Новый проект](newProject.md) |
| <a id="waiting"></a>Кого ждут дела `u7DevUi/projects/projectList/waiting` | Все дела, которых ждут, по группам; число в подписи ставит показ. |  | → Ведёт на экран: [Кого ждут дела](waitingDeeds.md) |
| <a id="wantOrder"></a>Хочу заказать `u7DevUi/projects/projectList/wantOrder` | С чем приходят и с кем говорить; сотрудник кнопку не видит. |  | → Ведёт на экран: [Хочу заказать](../reception/haveTask.md) |

## Свойства

- `examples`: several, awaited, oneAwaited, partly, placesSilent, withClosed, nextPage, noProjects, seenByMember, silent, projectsSilent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "since" \| "due" | нет | Порядок проектов; нет — по приоритету |
| `closed` | boolean | нет | Показывать ли и закрытые проекты; нет — только открытые |
| `page` | integer | нет | Страница проектов, с единицы; нет — первая |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `canStart` | boolean | да | Может ли человек заводить проекты |
| `isMember` | boolean | да | Сотрудник ли это; не узнать — нет |
| `readable` | boolean | да | Ответил ли open-polis; нет — проекты сейчас не прочитать |
| `company` | string | нет | Чьи дела; нет — имени компании не прочитать |
| `projects` | object[] (поля — в Def, отпечаток f52e) | да | Страница проектов по порядку; пусто — ещё не заводили |
| `page` | number | нет | Какая это страница, с единицы; нет — она одна |
| `more` | true | нет | Есть и следующая страница |
| `waiting` | object (поля — в Def, отпечаток 8a58) | нет | Дела, которых ждут: приёмки или исполнителя; нет — таких нет или не прочитать |
| `current` | number | нет | Сколько открытых дел в «Текущих»; нет — ни одного или не прочитать |
| `unread` | "waiting" \| "places" \| "current"[] | нет | Чего сейчас не прочитать: кого ждут, где эти дела стоят, «Текущих»; нет — прочитано всё |
