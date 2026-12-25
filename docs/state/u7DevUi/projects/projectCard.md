<!-- dmg-core docs gen — не править -->

# Проект

Вид: Экран (`screen`) · id: `u7DevUi/projects/projectCard`

Результат, заказчик, кто ведёт, срок и части проекта.

Код: `platform/ui/src/projects/shared/project-card.screen.ts`, `frontend/projects/logic/src/shared/project-card.scode.ts`, `frontend/projects/chat/src/shared/project-card.view.ts`

## Связи

- → Читает UC: [Права на проекты](../../u7-dev/company/getProjectRights.md), [Проект](../../u7-dev/projects/getProject.md) (внешний модуль), [Проекты компании](../../u7-dev/projects/listProjects.md) (внешний модуль)
- ← Включает: [Ведение проектов](runProjects.md), [Проекты компании](seeProjects.md)
- ← Ведёт на экран: [Заказчик](editProject.md#customer), [Срок](editProject.md#due), [Срок](editProject.md#firstDue), [Имя](editProject.md#name), [Результат](editProject.md#result), [Начать](newProject.md#start), [След. »](projectCard.md#next), [« Пред.](projectCard.md#previous), [Открыть проект](projectList.md#open), [Проекты](../reception/aboutCompany.md#projects), [Проекты](../reception/haveTask.md#projects), [Проекты](../reception/lobby.md#projects), [Проекты](../reception/welcome.md#projects), [Проекты](../reception/workWithUs.md#projects)

## Состав

| Вид | Узлов |
|---|---|
| Действие экрана | 8 |

## Действие экрана

| Узел | Описание | Свойства | Связи |
|---|---|---|---|
| <a id="edit"></a>Изменить `u7DevUi/projects/projectCard/edit` | Имя, результат, заказчик или срок; кнопку видит тот, кому можно. |  | → Ведёт на экран: [Что меняем?](editProject.md) |
| <a id="history"></a>История изменений `u7DevUi/projects/projectCard/history` | Что меняли в проекте и почему. |  | → Ведёт на экран: [История изменений](projectHistory.md) |
| <a id="list"></a>Все проекты `u7DevUi/projects/projectCard/list` | Список; там же заводят новый и заказывают. |  | → Ведёт на экран: [Проекты](projectList.md) |
| <a id="next"></a>След. » `u7DevUi/projects/projectCard/next` | Следующий проект. |  | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="previous"></a>« Пред. `u7DevUi/projects/projectCard/previous` | Предыдущий проект. |  | → Ведёт на экран: [Проект](projectCard.md) |
| <a id="start"></a>Завести проект `u7DevUi/projects/projectCard/start` | Первый проект компании; кнопку видит координатор. |  | → Ведёт на экран: [Новый проект](newProject.md) |
| <a id="wantOrder"></a>Хочу заказать `u7DevUi/projects/projectCard/wantOrder` | С чем приходят и с кем говорить; сотрудник кнопку не видит; только пока проекта на странице нет. |  | → Ведёт на экран: [Хочу заказать](../reception/haveTask.md) |
| <a id="work"></a>Работы по датам `u7DevUi/projects/projectCard/work` | Работа по проекту за неделю. |  | → Ведёт на экран: [Работы по датам](projectWork.md) |

## Свойства

- `examples`: going, mine, moved, fresh, completed, stopped, dueDropped, projectSilent, noProjects, noneForMember, firstToStart

### `params`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `projectId` | string (uuid) | нет | Идентификатор проекта |

Незнакомые поля — отказ.

### `data`

| Поле | Тип | Обязательное | Описание |
|---|---|---|---|
| `canStart` | boolean | да | Может ли человек заводить проекты |
| `isMember` | boolean | да | Сотрудник ли это; не узнать — нет |
| `canEdit` | boolean | да | Может ли человек менять этот проект |
| `empty` | boolean | да | Проектов ещё не заводили |
| `projectId` | string (uuid) | нет | Какой проект открыт; нет — никакой |
| `previous` | string (uuid) | нет | Проект перед этим; нет — этот первый |
| `next` | string (uuid) | нет | Проект после этого; нет — этот последний |
| `project` | object (поля — в Def, отпечаток 76e2) | нет | Проект; нет — сейчас не прочитать |
