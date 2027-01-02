<!-- dmg-core docs gen — не править -->

# Проекты

Вид: Экран (`screen`) · id: `u7DevUi/projects/projectList`

Все проекты компании, и закрытые тоже.

Код: `platform/ui/src/projects/shared/project-list.screen.ts`, `frontend/projects/logic/src/shared/project-list.scode.ts`, `frontend/projects/chat/src/shared/project-list.view.ts`

## Связи

- → Читает UC: [Права на проекты](../../u7-dev/company/getProjectRights.md), [Проекты компании](../../u7-dev/projects/listProjects.md) (внешний модуль)
- ← Включает: [Ведение проектов](runProjects.md), [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [Заказчик](editProject.md#customer), [Срок](editProject.md#due), [Срок](editProject.md#dueAgain), [Срок](editProject.md#firstDue), [Имя](editProject.md#name), [Результат](editProject.md#result), [Принять](goalCard.md#accept), [Принять](goalCard.md#acceptOrdered), [Все дела](goalCard.md#all), [Вернуть](goalCard.md#giveBack), [Все дела](goalList.md#all), [Начать](newProject.md#start), [Все дела](projectCard.md#list), [Все дела](projectMore.md#all), [Все дела](taskCard.md#all)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 3 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="open"></a>Открыть проект `u7DevUi/projects/projectList/open` | Страница проекта из строки списка. | input: { projectId: string (uuid) } | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="start"></a>Завести проект `u7DevUi/projects/projectList/start` | Новый проект компании; кнопку видит координатор. |  | → Ведёт на экран: [Новый проект](newProject.md) |
| <a id="wantOrder"></a>Хочу заказать `u7DevUi/projects/projectList/wantOrder` | С чем приходят и с кем говорить; сотрудник кнопку не видит. |  | → Ведёт на экран: [Хочу заказать](../reception/haveTask.md) |

## Свойства

- `examples`: several, noProjects, seenByMember, projectsSilent

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `order` | "priority" \| "since" \| "due" | нет | Порядок проектов; нет — по приоритету |
| `closed` | boolean | нет | Листать ли и закрытые проекты; нет — только открытые |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `canStart` | boolean | да | Может ли человек заводить проекты |
| `isMember` | boolean | да | Сотрудник ли это; не узнать — нет |
| `readable` | boolean | да | Ответил ли open-polis; нет — проекты сейчас не прочитать |
| `projects` | object[] (поля — в Def, отпечаток 4744) | да | Проекты компании; пусто — ещё не заводили |
